import { AdditiveBlending, BoxGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three'
import { COMMON, STUDIO } from './glsl'
import { BILLBOARD, light } from './materials'
import { LIGHT, U, smooth, type Frame, type Sculpture } from './shared'

interface Rod { a: Vector3; b: Vector3; w: number; level: number }

/**
 * Chapter 00. A gold monolith of eight-pointed stars, the khatam of carved screens:
 * five tiers, one for each app, around a warm core.
 */
export function monolithRods(): Rod[] {
  const rods: Rod[] = []
  const W = 1.44, R = W / 4, r = R * 0.7654, H = 5 * 2 * R, Z = W / 2
  const faces = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2)
  const put = (face: number, a: [number, number, number], b: [number, number, number], w: number, level: number) => {
    const y = new Vector3(0, 1, 0)
    rods.push({ a: new Vector3(...a).applyAxisAngle(y, face), b: new Vector3(...b).applyAxisAngle(y, face), w, level })
  }
  for (const f of faces) {
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 2; col++) {
        const cx = (col - 0.5) * 2 * R, cy = -H / 2 + (row + 0.5) * 2 * R
        const pt = (k: number, s: number, z: number): [number, number, number] => {
          const q = (k * Math.PI) / 8, rad = (k % 2 ? r : R) * s
          return [cx + Math.cos(q) * rad, cy + Math.sin(q) * rad, z]
        }
        for (let k = 0; k < 16; k++) {
          put(f, pt(k, 1, Z), pt(k + 1, 1, Z), 0.0165, row)
          put(f, pt(k, 0.5, Z - 0.13), pt(k + 1, 0.5, Z - 0.13), 0.0095, row)
          if (k % 2) put(f, pt(k, 1, Z), pt(k, 0.5, Z - 0.13), 0.007, row)
        }
        for (const k of [2, 6, 10, 14]) {
          const q = (k * Math.PI) / 8
          put(f, pt(k, 1, Z), [cx + Math.sign(Math.cos(q)) * R, cy + Math.sign(Math.sin(q)) * R, Z], 0.009, row)
        }
      }
    for (let i = 0; i <= 5; i++) {
      const y = -H / 2 + i * 2 * R
      put(f, [-Z, y, Z], [Z, y, Z], i === 0 || i === 5 ? 0.026 : 0.012, Math.min(i, 4))
      if (i < 5) put(f, [Z, y, Z], [Z, y + 2 * R, Z], 0.026, i)
    }
  }
  return rods
}

export class Monolith implements Sculpture {
  readonly group = new Group()
  private mat: ShaderMaterial
  private core: ShaderMaterial

  constructor(rods: Rod[]) {
    const box = new BoxGeometry(1, 1, 1)
    const g = new InstancedBufferGeometry()
    g.index = box.index
    g.setAttribute('position', box.getAttribute('position'))
    g.setAttribute('normal', box.getAttribute('normal'))
    const A = new Float32Array(rods.length * 3), B = new Float32Array(rods.length * 3), P = new Float32Array(rods.length * 4)
    rods.forEach((q, i) => {
      q.a.toArray(A, i * 3)
      q.b.toArray(B, i * 3)
      P.set([q.w, Math.random(), q.level, Math.random()], i * 4)
    })
    g.setAttribute('iA', new InstancedBufferAttribute(A, 3))
    g.setAttribute('iB', new InstancedBufferAttribute(B, 3))
    g.setAttribute('iP', new InstancedBufferAttribute(P, 4))
    g.instanceCount = rods.length
    this.mat = new ShaderMaterial({
      uniforms: { ...LIGHT, uTime: U.uTime, uOut: { value: 0 }, uIn: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec3 iA,iB; attribute vec4 iP; uniform float uTime,uOut,uIn;
        varying vec3 vN,vW; varying float vY,vE;
        ${COMMON}
        void main(){
          float go=sat((uOut*1.5-(.42*(1.-iP.z/4.)+iP.y*.5))/.5); go*=go;
          float come=sat((uIn*1.7-(iP.z*.14+iP.y*.35))/.55); come=1.-pow(1.-come,3.);
          float k=come*(1.-go);
          vec3 d=iB-iA; float L=length(d); vec3 y=d/L; vec3 ref=abs(y.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.);
          vec3 x=normalize(cross(ref,y)), z=cross(x,y);
          float spin=(1.-come)*2.+go*5.*(iP.w-.5);
          vec2 q=rot(spin)*(position.xz*iP.x);
          vec3 c=(iA+iB)*.5;
          vec3 off=normalize(vec3(c.x,0.,c.z)+1e-3);
          c+=off*((1.-come)*.7+go*(.6+iP.w*1.1))+flow(c*1.3+iP.w*4.,uTime*.4)*go*.8+vec3(0.,go*.5-(1.-come)*.35,0.);
          vec3 p=c+x*q.x+z*q.y+y*position.y*(L+iP.x*.6)*k;
          vec3 n=x*normal.x+z*normal.z+y*normal.y; 
          vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=mat3(modelMatrix)*n; vY=c.y; vE=go;
          gl_Position=projectionMatrix*viewMatrix*w; if(k<.01) gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN,vW; varying float vY,vE; uniform float uTime;
        ${COMMON}${STUDIO}
        void main(){
          vec3 V=normalize(cameraPosition-vW), N=normalize(vN);
          float f=pow(1.-sat(dot(N,V)),5.);
          vec3 F0=mix(vec3(1.,.70,.30),uA,.22);
          vec3 col=studio(reflect(-V,N))*(F0+(1.-F0)*f)*1.05;
          col+=F0*uKey*(.055+.16*pow(sat(dot(N,normalize(vec3(-.5,.55,.75)))),2.)); // a soft fill, so the near face reads as gold
          vec3 toCore=normalize(vec3(-vW.x,0.,-vW.z)+1e-4);
          float g=sat(dot(N,toCore)*.75+.25);
          float wave=exp(-pow((fract(vY*.18-uTime*.07)-.5)*7.,2.));
          col+=uA*g*g*(.55+1.5*wave)+uB*wave*.10;
          col+=uB*vE*.5;
          gl_FragColor=vec4(col,1.);
        }`,
    })
    const mesh = new Mesh(g, this.mat)
    mesh.frustumCulled = false
    this.core = light({
      vertex: BILLBOARD,
      uniforms: { uSize: { value: new Vector2(2.4, 4.6) } },
      body: `vec2 p=(vUv-.5)*2.; float r=length(p*vec2(1.6,1.)); float w=vnoise(vec3(p*3.,uTime*.5));
             float cut=smoothstep(1.,.55,abs(p.y))*smoothstep(1.,.5,abs(p.x));
             col=(uA*exp(-r*r*6.)*(.09+.07*w)+uB*exp(-pow(abs(p.x)*11.,1.6))*exp(-p.y*p.y*3.6)*(.26+.24*w))*cut;`,
    })
    this.core.blending = AdditiveBlending
    const glow = new Mesh(new PlaneGeometry(1, 1), this.core)
    glow.frustumCulled = false
    this.group.add(mesh, glow)
  }

  update(f: Frame) {
    const out = smooth(0.0, 0.62, f.t)
    this.group.visible = f.t < 0.64
    if (!this.group.visible) return
    this.mat.uniforms.uOut!.value = out
    this.mat.uniforms.uIn!.value = f.intro
    this.core.uniforms.uAlpha!.value = f.intro * (1 - smooth(0.1, 0.5, f.t))
  }
}
