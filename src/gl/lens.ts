import { BufferAttribute, BufferGeometry, CircleGeometry, DoubleSide, Group, LatheGeometry, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2 } from 'three'
import { BILLBOARD, glass, light, metal } from './materials'
import { lerp, smooth, type Frame, type Sculpture } from './shared'

/** Chapter 03. A cinema lens. The iris opens as you scroll, the beam comes out at 2.39 : 1, the subtitles arrive. */
export class Lens implements Sculpture {
  readonly group = new Group()
  readonly subs: Mesh
  /** On a phone the words sit over the picture, as they do on a screen. With more room they hang below it. */
  upright = false
  private barrel: Mesh
  private ring: Mesh
  private front: Mesh
  private rear: Mesh
  private iris: ShaderMaterial
  private rays: ShaderMaterial
  private subMat: ShaderMaterial
  private fade: ShaderMaterial[] = []

  constructor() {
    const prof = (p: [number, number][]) => new LatheGeometry(p.map(([r, z]) => new Vector2(r, z)), 128).rotateX(Math.PI / 2)
    // outside and inside of the barrel, front rim at z .55
    const body = prof([[1.22, -1.15], [1.34, -1.12], [1.36, -0.8], [1.44, -0.76], [1.46, -0.42], [1.4, -0.38], [1.4, -0.26], [1.52, -0.2], [1.55, 0.36], [1.6, 0.42], [1.61, 0.56], [1.57, 0.6], [1.42, 0.58], [1.36, 0.42], [1.3, 0.36], [1.28, 0.2], [1.18, 0.14], [1.16, -0.02], [1.04, -0.08], [1.0, -0.24], [0.84, -0.3]])
    const black = metal({
      base: 'vec3(.20,.19,.20)',
      tint: 0.06,
      gain: 0.8,
      extra: /* glsl */ `
        float ang=atan(vO.y,vO.x)/TAU+.5; float rr=length(vO.xy);
        float grip=step(1.42,rr)*step(vO.z,-.42)*step(-.77,vO.z)+step(1.5,rr)*step(-.18,vO.z)*step(vO.z,.34);
        float teeth=.5+.5*sin(ang*TAU*110.); col*=mix(1.,.35+teeth*.9,grip*.75);
        float marks=step(1.38,rr)*step(rr,1.43)*step(-.37,vO.z)*step(vO.z,-.27); float tick=fract(ang*60.); 
        col+=uKey*marks*step(tick,.10)*.5;
        float inside=1.-smoothstep(1.22,1.4,rr)*1.; col+=uA*inside*step(-.35,vO.z)*pow(sat(1.-abs(N.z)),2.)*.10;`,
    })
    black.side = DoubleSide
    this.barrel = new Mesh(body, black)
    const red = metal({ base: 'vec3(1.,.2,.28)', tint: 0.85, gain: 1.5, glow: 0.5 })
    this.ring = new Mesh(new TorusGeometry(1.49, 0.022, 12, 160), red)
    this.ring.position.z = 0.595

    // the iris: nine blades, and the lamp behind them
    this.iris = light({
      uniforms: { uOpen: { value: 0 } },
      decl: 'uniform float uOpen;',
      body: /* glsl */ `
        vec2 p=(vUv-.5)*2.; float a=atan(p.y,p.x)+uOpen*1.1; float seg=TAU/9.; float k=mod(a,seg)-seg*.5;
        float R=mix(.035,.60,uOpen); float d=length(p)*cos(k)/cos(seg*.5)*.97; float r=length(p);
        float hole=1.-smoothstep(R-.012,R+.012,d);
        float blade=.5+.5*sin(k*7.+1.2); float edge=smoothstep(.02,.0,abs(d-R))*.8;
        float hot=exp(-r*r*2.2);
        col=hole*(uC*.75*hot+mix(uB,uA,sat(r*1.5))*.55)*(1.25-.45*uOpen)+(1.-hole)*(uA*(.018+.05*blade*(1.-r))+uB*edge*.55)*step(r,1.);`,
    })
    const iris = new Mesh(new CircleGeometry(1.0, 72), this.iris)
    iris.position.z = -0.26

    const cap = (radius: number, sag: number) => {
      const curve = (radius * radius + sag * sag) / (2 * sag)
      return new SphereGeometry(curve, 72, 24, 0, Math.PI * 2, 0, Math.asin(radius / curve)).rotateX(Math.PI / 2).translate(0, 0, -(curve - sag))
    }
    const coated = glass({ bend: 0.2, tint: 0.06, body: 0.0, coat: 1, extra: 'a=.32+.68*sat(max(rf.r,max(rf.g,rf.b))*.9+f);' })
    const coated2 = glass({ bend: 0.1, tint: 0.1, body: 0.0, coat: 0.8, extra: 'a=.18+.6*sat(max(rf.r,max(rf.g,rf.b)));' })
    this.front = new Mesh(cap(1.36, 0.36), coated)
    this.rear = new Mesh(cap(1.02, 0.2), coated2)
    this.front.renderOrder = 4
    this.rear.renderOrder = 3

    // god rays: long soft blades from the iris to a 2.39 : 1 frame
    const N = 46
    const pos = new Float32Array(N * 4 * 3), seed = new Float32Array(N * 4 * 3), idx: number[] = []
    for (let i = 0; i < N; i++) {
      const s = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]
      ;[[0, -1], [0, 1], [1, -1], [1, 1]].forEach((c, j) => {
        pos.set([c[0]!, c[1]!, 0], (i * 4 + j) * 3)
        seed.set(s, (i * 4 + j) * 3)
      })
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2)
    }
    const rg = new BufferGeometry()
    rg.setAttribute('position', new BufferAttribute(pos, 3))
    rg.setAttribute('aS', new BufferAttribute(seed, 3))
    rg.setIndex(idx)
    this.rays = light({
      uniforms: { uOpen: { value: 0 } },
      vertex: /* glsl */ `
        attribute vec3 aS; uniform float uTime,uOpen; varying vec3 vN,vW,vO; varying vec2 vUv;
        void main(){
          vec2 q=aS.xy+vec2(sin(uTime*.21+aS.z*30.),cos(uTime*.17+aS.z*20.))*.12;
          vec3 a=vec3(q*vec2(.5,.36)*uOpen,-.1), b=vec3(q*vec2(3.1,1.3),5.4);
          vec4 A=modelViewMatrix*vec4(a,1.),B=modelViewMatrix*vec4(b,1.); vec4 p=mix(A,B,position.x);
          vec2 d=normalize(B.xy/B.z*A.z-A.xy+1e-4); float w=mix(.03,.42,position.x)*(.5+aS.z);
          p.xy+=vec2(-d.y,d.x)*position.y*w; vW=p.xyz; vN=vec3(0.); vO=vec3(position.x,aS.z,aS.x); vUv=vec2(position.x,position.y);
          gl_Position=projectionMatrix*p;
        }`,
      decl: 'uniform float uOpen;',
      body: /* glsl */ `
        float e=1.-vUv.y*vUv.y; e*=e; float fl=.55+.45*sin(uTime*(.35+vO.y)+vO.y*50.);
        col=mix(uB,uC,.35)*e*exp(-vUv.x*3.4)*smoothstep(0.,.05,vUv.x)*fl*.13*uOpen;`,
    })
    const rays = new Mesh(rg, this.rays)
    rays.frustumCulled = false
    rays.renderOrder = 5
    this.group.add(this.barrel, this.ring, iris, this.rear, this.front, rays)

    // two lines of subtitles, words as soft bars; the text changes every few seconds
    this.subMat = light({
      vertex: BILLBOARD,
      uniforms: { uSize: { value: new Vector2(3.5, 0.72) }, uOn: { value: 0 } },
      decl: `uniform float uOn;
        float words(vec2 p,float w,float s,float shown){ // p in units, centred line
          float x=p.x+w*.5,o=0.,cur=0.;
          for(int i=0;i<6;i++){ float l=.18+.42*fract(sin((s+float(i))*91.7)*4375.5); if(cur+l>w) l=max(w-cur,0.);
            if(l>.08){ vec2 q=vec2(abs(x-cur-l*.5)-l*.5+.062,abs(p.y)-.0); float d=length(max(q,0.))-.062; float vis=smoothstep(0.,.12,shown*w-cur);
              o+=(smoothstep(.014,-.006,d)+exp(-max(d,0.)*17.)*.20)*vis; }
            cur+=l+.085; }
          return o; }`,
      body: /* glsl */ `
        vec2 p=(vUv-.5)*vec2(3.5,.72); float T=uTime/3.4; float s=floor(T),q=fract(T);
        float shown=smoothstep(.0,.22,q), gone=smoothstep(.98,.9,q);
        float a=words(p-vec2(0.,.15),mix(1.7,2.5,hash1(s)),s*7.,shown);
        float b=words(p+vec2(0.,.15),mix(1.2,2.0,hash1(s+.5)),s*7.+3.,smoothstep(.1,.36,q));
        col=(uC*a*.62+uB*b*.55)*gone*uOn;`,
    })
    this.subs = new Mesh(new PlaneGeometry(1, 1), this.subMat)
    this.subs.frustumCulled = false
    this.fade.push(black, red, this.iris, coated, coated2, this.rays, this.subMat)
  }

  update(f: Frame) {
    const come = smooth(2.42, 2.98, f.t), go = smooth(3.03, 3.55, f.t)
    this.group.visible = this.subs.visible = come > 0 && go < 1
    if (!this.group.visible) return
    const open = f.still ? 0.8 : smooth(0.12, 0.62, f.local[3]!) * (1 - go)
    const apart = (1 - come) * 1.6 + go * 0.9
    this.front.position.z = 0.36 + apart * 1.1
    this.rear.position.z = 0.02 + apart * 0.45
    this.ring.position.z = 0.595 + apart * 0.7
    this.barrel.position.z = -apart * 0.5
    this.barrel.rotation.z = open * 0.5
    this.group.scale.setScalar(lerp(0.42, 1, come) * (1 - go * 0.35))
    this.iris.uniforms.uOpen!.value = this.rays.uniforms.uOpen!.value = open
    const a = smooth(0, 0.7, come) * (1 - smooth(0.35, 1, go))
    this.fade.forEach((m) => (m.uniforms.uAlpha!.value = a))
    this.subMat.uniforms.uOn!.value = f.still ? 1 : smooth(0.4, 0.6, f.local[3]!)
    this.subs.position.set(0, (this.upright ? -0.62 : -2.12) + (f.still ? 0 : Math.sin(f.time * 0.6) * 0.03), this.upright ? 1.9 : 0.6)
    this.subs.renderOrder = 6
  }
}
