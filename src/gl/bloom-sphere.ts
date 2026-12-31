import { Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, Vector2, Vector3 } from 'three'
import { COMMON, GLASS, STUDIO } from './glsl'
import { BILLBOARD, light } from './materials'
import { LIGHT, U, lerp, smooth, type Frame, type Sculpture } from './shared'

const DAYS = 28

/** Chapter 04. A soft body that breathes. The light walks around it like a moon phase, and 28 days circle it. */
export class BloomSphere implements Sculpture {
  readonly group = new Group()
  readonly orbit = new Group()
  private skin: ShaderMaterial
  private ripple: ShaderMaterial
  private bead: ShaderMaterial
  private halo: ShaderMaterial
  private beads: InstancedMesh
  private sun = new Vector3()

  constructor() {
    this.skin = new ShaderMaterial({
      transparent: true,
      uniforms: { ...LIGHT, uTime: U.uTime, uRes: U.uRes, uBack: U.uBack, uAlpha: { value: 1 }, uMelt: { value: 0 }, uBreath: { value: 0 }, uSun: { value: this.sun } },
      vertexShader: /* glsl */ `
        uniform float uTime,uMelt,uBreath; varying vec3 vN,vW,vO; varying float vH; ${COMMON}
        // long, slow swells: skin, not rock
        float hgt(vec3 n){
          float a=sin(n.x*1.9+uTime*.37+1.3*sin(n.y*1.3+uTime*.21)), b=sin(n.y*2.3-uTime*.29+1.1*sin(n.z*1.7+uTime*.17)), c=sin(n.z*2.1+uTime*.33+1.2*sin(n.x*1.5-uTime*.19));
          float m=sin(n.x*4.3+uTime*.9)*sin(n.y*3.9-uTime*.8)*sin(n.z*4.1+uTime*.7);
          return (a+b+c)*(.018+uMelt*.10)+m*(.004+uMelt*.16)+uBreath*.045; }
        void main(){
          vec3 n=normalize(position); vec3 t=normalize(abs(n.y)>.9?cross(n,vec3(1.,0.,0.)):cross(n,vec3(0.,1.,0.))),b=cross(n,t); float e=.035;
          float h=hgt(n); vec3 p=n*(1.+h), pt=normalize(n+t*e),pb=normalize(n+b*e); pt*=1.+hgt(pt); pb*=1.+hgt(pb);
          vec3 N=normalize(cross(pt-p,pb-p)); if(dot(N,n)<0.) N=-N;
          vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*N); vO=n; vH=h; gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN,vW,vO; varying float vH; uniform float uTime,uAlpha; uniform vec3 uSun; ${COMMON}${STUDIO}${GLASS}
        void main(){
          vec3 V=normalize(cameraPosition-vW),N=normalize(vN); float nv=sat(dot(N,V)); float d=dot(N,uSun);
          float wrap=smoothstep(-.42,1.,d); float term=exp(-pow((d+.04)*3.4,2.));
          float k=vnoise(vO*1.3+uTime*.05);
          vec3 skin=mix(uA,uB,smoothstep(.15,.95,wrap*.75+k*.35)); skin=mix(skin,uC*1.1,smoothstep(.52,.95,k)*.55*(1.-wrap*.4));
          skin=mix(skin,skin*uA*1.5,.35); vec3 col=skin*(wrap*.80+.022)+uA*vec3(1.2,.55,.5)*term*.34; // blood warmth where light turns to shade
          float rim=pow(1.-nv,3.); col+=mix(uB,uC,.35)*rim*(.16+.62*sat(d+.55));
          col+=studio(reflect(-V,N))*(.008+.20*rim);
          vec3 thru=behind(mat3(viewMatrix)*N,.10,2.5); col+=thru*.35*(1.-wrap);
          gl_FragColor=vec4(col,uAlpha);
        }`,
    })
    const body = new Mesh(new IcosahedronGeometry(1, 40), this.skin)
    body.frustumCulled = false

    this.ripple = light({
      uniforms: { uBreath: { value: 0 } },
      decl: 'uniform float uBreath;',
      body: /* glsl */ `
        vec2 p=(vUv-.5)*8.; float r=length(p); float x=(r-1.35)*2.05-uTime*.26; float w=fwidth(x)*1.1;
        float l=abs(fract(x)-.5); float line=1.-smoothstep(.0,w+.012,abs(l-.0)); float soft=exp(-l*9.)*.16;
        float a=atan(p.y,p.x); float fall=smoothstep(1.3,1.6,r)*exp(-(r-1.5)*1.7)*smoothstep(3.1,2.2,r);
        col=mix(uB,uC,smoothstep(1.6,3.2,r))*(line*.55+soft)*fall*(.7+.3*sin(a*2.+uTime*.2));`,
    })
    const water = new Mesh(new PlaneGeometry(8, 8), this.ripple)
    water.rotation.x = -Math.PI / 2
    water.position.y = -0.28

    this.bead = new ShaderMaterial({
      transparent: true,
      uniforms: { ...LIGHT, uTime: U.uTime, uAlpha: { value: 1 }, uDay: { value: 0 } },
      vertexShader: /* glsl */ `varying vec3 vN,vW; varying float vI; void main(){ vI=float(gl_InstanceID); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */ `varying vec3 vN,vW; varying float vI; uniform float uAlpha,uDay; ${COMMON}${STUDIO}
        void main(){ vec3 V=normalize(cameraPosition-vW),N=normalize(vN); float f=pow(1.-sat(dot(N,V)),3.);
          float past=smoothstep(.5,-.5,vI-uDay); float now=exp(-pow((vI-uDay)*1.1,2.));
          vec3 c=mix(uC*.16,mix(uA,uB,vI/28.),past); vec3 col=c*(.35+.5*sat(N.y*.5+.5))+studio(reflect(-V,N))*(.10+.5*f)+uB*now*1.6; gl_FragColor=vec4(col,uAlpha); }`,
    })
    this.beads = new InstancedMesh(new SphereGeometry(1, 20, 14), this.bead, DAYS)
    this.beads.frustumCulled = false

    this.halo = light({
      vertex: BILLBOARD,
      uniforms: { uSize: { value: new Vector2(6.4, 6.4) } },
      body: `float r=length(vUv-.5)*2.; col=mix(uA,uB,.4)*(exp(-r*r*8.)*.13+exp(-r*3.4)*.035)*smoothstep(1.,.5,r);`,
    })
    const halo = new Mesh(new PlaneGeometry(1, 1), this.halo)
    halo.renderOrder = -2
    this.group.add(halo, body)
    this.orbit.add(water, this.beads)
    this.orbit.rotation.set(0.42, 0, -0.16)
  }

  update(f: Frame) {
    const come = smooth(3.4, 3.98, f.t), go = smooth(4.04, 4.7, f.t)
    this.group.visible = come > 0 && f.t < 5.5
    this.orbit.visible = come > 0 && go < 1
    if (!this.group.visible) return
    const l = f.local[4]!
    const breath = f.still ? 0 : Math.sin(f.time * 0.78)
    const seed = smooth(4.35, 4.95, f.t) // shrinks to the pearl the growth curves start from
    const gone = smooth(5.05, 5.45, f.t)
    this.group.scale.setScalar(lerp(0.35, 1.24, come) * lerp(1, 0.13, seed) * (1 - gone))
    this.group.position.set(0, lerp(0, -1.95, seed), 0)
    this.skin.uniforms.uMelt!.value = (1 - come) * 0.9 + Math.sin(go * Math.PI) * 0.35
    this.skin.uniforms.uBreath!.value = breath
    this.skin.uniforms.uAlpha!.value = smooth(0, 0.6, come)
    const a = -2.5 + l * 4.4
    this.sun.set(Math.sin(a) * 0.95, 0.42, Math.cos(a)).normalize()
    this.halo.uniforms.uAlpha!.value = come * (1 - gone)
    this.ripple.uniforms.uAlpha!.value = come * (1 - go)
    this.ripple.uniforms.uBreath!.value = breath

    const day = 1 + l * 26
    this.bead.uniforms.uDay!.value = day
    this.bead.uniforms.uAlpha!.value = come * (1 - go)
    const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3()
    for (let i = 0; i < DAYS; i++) {
      const ang = (i / DAYS) * Math.PI * 2 + 0.6 + (f.still ? 0 : f.time * 0.02)
      const near = Math.exp(-Math.pow((i - day) * 0.9, 2))
      const r = 1.86 + (1 - come) * 1.2 + go * 0.9
      p.set(Math.cos(ang) * r, -0.05, Math.sin(ang) * r)
      s.setScalar((0.034 + 0.018 * Math.sin((i / DAYS) * Math.PI)) * (1 + near * 1.5) * come * (1 - go))
      this.beads.setMatrixAt(i, m.compose(p, q, s))
    }
    this.beads.instanceMatrix.needsUpdate = true
  }
}
