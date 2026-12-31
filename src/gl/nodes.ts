import { BufferAttribute, BufferGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three'
import { BILLBOARD, glass, light, metal } from './materials'
import { NODE } from './particles'
import { U, lerp, smooth, type Frame, type Sculpture } from './shared'

const ARCS = 8, STEPS = 90

/** Chapter 02. Two phones become two suns. Between them, light that never stops moving, and one bolt: barq. */
export class Nodes implements Sculpture {
  readonly group = new Group()
  private pair: Group[] = []
  private rings: Mesh[] = []
  private arcs: ShaderMaterial
  private fade: ShaderMaterial[] = []
  private at = new Vector3()

  constructor() {
    const ball = new SphereGeometry(0.36, 48, 32), shell = new SphereGeometry(0.47, 48, 32), halo = new PlaneGeometry(1, 1)
    const sun = light({
      body: `vec3 V=normalize(cameraPosition-vW); float nv=sat(dot(normalize(vN),V));
             float n=vnoise(vO*7.+uTime*.8)*.6+vnoise(vO*17.-uTime*1.3)*.4;
             float hot=pow(nv,2.2)*smoothstep(.25,.95,n+.18*sin(uTime*2.1)); float edge=pow(1.-nv,2.4);
             col=uA*(.16+.42*n)+uB*hot*.75+uC*pow(hot,3.)*1.5+uA*edge*1.1;`,
    })
    const crystal = glass({ bend: 0.16, tint: 0.1, body: 0.0, extra: 'a=.42+f*.58;' })
    const glow = light({
      vertex: BILLBOARD,
      uniforms: { uSize: { value: new Vector2(3.4, 3.4) } },
      body: `float r=length(vUv-.5)*2.; float g=exp(-r*r*11.)*.13+exp(-r*4.)*.055; col=mix(uA,uB,.35)*g*smoothstep(1.,.6,r);`,
    })
    const gold = metal({ base: 'vec3(1.,.74,.36)', tint: 0.2, gain: 1.5, glow: 0.22 })
    this.fade.push(sun, crystal, glow, gold)
    for (let s = 0; s < 2; s++) {
      const g = new Group()
      const inner = new Mesh(ball, sun), outer = new Mesh(shell, crystal), h = new Mesh(halo, glow)
      h.renderOrder = -1
      outer.renderOrder = 3
      g.add(inner, outer, h)
      ;[0.62, 0.74, 0.88].forEach((r, i) => {
        const ring = new Mesh(new TorusGeometry(r, 0.013 - i * 0.002, 10, 120), gold)
        this.rings.push(ring)
        g.add(ring)
      })
      this.pair.push(g)
      this.group.add(g)
    }

    // ribbons along the arcs, always turned to the camera
    const n = ARCS * STEPS * 2
    const pos = new Float32Array(n * 3), idx: number[] = []
    for (let a = 0; a < ARCS; a++)
      for (let i = 0; i < STEPS; i++) {
        const v = (a * STEPS + i) * 2
        pos.set([i / (STEPS - 1), -1, a, i / (STEPS - 1), 1, a], v * 3)
        if (i < STEPS - 1) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
      }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setIndex(idx)
    this.arcs = light({
      uniforms: { uNode: { value: this.at }, uDrive: { value: 0 }, uOpen: { value: 0 } },
      vertex: /* glsl */ `
        uniform vec3 uNode; uniform float uTime,uOpen; varying vec3 vN,vW,vO; varying vec2 vUv;
        float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
        float jag(float x,float s){ float i=floor(x),f=fract(x); return mix(h1(i+s),h1(i+1.+s),f)-.5; }
        vec3 at(float u,float k){
          vec3 mid; float bolt=step(6.5,k);
          float q=k/7.*6.28318+.6; mid=vec3(-.35*sin(q),1.25*cos(q)*(1.+.2*sin(k*3.)),1.25*sin(q))*uOpen*(1.-bolt*.86);
          vec3 p=mix(mix(-uNode,mid,u),mix(mid,uNode,u),u);
          if(bolt>.5){ float s=floor(uTime*11.)*7.3; float w=sin(3.14159*u);
            p+=vec3(0.,jag(u*13.,s)*.62+jag(u*31.,s+40.)*.22,jag(u*13.,s+90.)*.5)*w*uOpen; }
          return p;
        }
        void main(){
          float u=position.x,k=position.z; vO=vec3(u,k,0.); vUv=vec2(u,position.y); vN=vec3(0.);
          vec4 a=modelViewMatrix*vec4(at(u,k),1.),b=modelViewMatrix*vec4(at(min(u+.012,1.),k),1.),c=modelViewMatrix*vec4(at(max(u-.012,0.),k),1.);
          vec2 d=normalize(b.xy-c.xy+1e-5); float w=k>6.5?.052:.030;
          a.xy+=vec2(-d.y,d.x)*position.y*w; vW=a.xyz; gl_Position=projectionMatrix*a;
        }`,
      decl: 'uniform float uDrive;',
      body: /* glsl */ `
        float u=vO.x,k=vO.y; float e=exp(-vUv.y*vUv.y*5.); float core=exp(-vUv.y*vUv.y*60.); float ends=smoothstep(.02,.2,u)*smoothstep(.98,.8,u);
        if(k<6.5){
          float dir=mod(k,2.)<.5?1.:-1.; float x=fract(u*1.4*dir-uTime*(.75+.2*hash1(k))*(.3+.7*uDrive)+k*.37);
          float pulse=pow(x,9.)*step(x,.995); col=uA*core*.42+(uB*e*.9+uC*core*4.2)*pulse*(.5+uDrive);
        } else {
          float s=floor(uTime*11.); float on=step(.30,hash1(s*1.7))*(.35+.65*hash1(s*3.1)); col=(uA*e*.5+uC*core*3.4)*on*uDrive;
        }
        col*=ends;`,
    })
    const m = new Mesh(g, this.arcs)
    m.frustumCulled = false
    m.renderOrder = 2
    this.group.add(m)
    void U
  }

  update(f: Frame) {
    const come = smooth(1.42, 1.98, f.t), go = smooth(2.04, 2.62, f.t)
    this.group.visible = come > 0 && go < 1
    if (!this.group.visible) return
    // born from the parted folder, end by meeting in the middle, where the lens opens
    this.at.copy(NODE).multiplyScalar(lerp(1.35, 1, come) * (1 - go * go))
    const pulse = f.still ? 1 : 1 + Math.sin(f.time * 2.1) * 0.02
    this.pair.forEach((g, i) => {
      g.position.copy(this.at).multiplyScalar(i ? -1 : 1)
      g.scale.setScalar(lerp(0.1, 1, come) * pulse * (1 - go * 0.75))
    })
    this.rings.forEach((r, i) => {
      const k = (i % 3) + 1, s = i < 3 ? 1 : -1
      r.rotation.set(f.time * 0.34 * k * s + i, f.time * 0.27 * (4 - k) + i * 1.7, 0)
    })
    const a = come * (1 - smooth(0.55, 1, go))
    this.fade.forEach((m) => (m.uniforms.uAlpha!.value = a))
    this.arcs.uniforms.uAlpha!.value = a
    this.arcs.uniforms.uOpen!.value = come * (1 - go)
    this.arcs.uniforms.uDrive!.value = f.still ? 0.6 : smooth(0.1, 0.7, f.local[2]!)
  }
}
