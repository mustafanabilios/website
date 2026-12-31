import { BufferAttribute, BufferGeometry, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, Shape, Vector3, Euler } from 'three'
import { GROWTH_GLSL } from './particles'
import { light, metal } from './materials'
import { clamp01, smooth, type Frame, type Sculpture } from './shared'

const LINES = 8, STEPS = 170 // five curves, three quiet orbits

/** Milestones: which curve, how far along it, how big. */
const STARS = [
  [2, 0.09, 0.085], [3, 0.18, 0.085], [1, 0.26, 0.11], [2, 0.35, 0.1], [4, 0.42, 0.095], [2, 0.5, 0.135], [0, 0.57, 0.095],
  [3, 0.64, 0.125], [1, 0.71, 0.105], [2, 0.79, 0.16], [4, 0.86, 0.12], [2, 0.96, 0.23],
] as const

const growth = (k: number, u: number, out: Vector3) => {
  const a = -0.9 + u * 7.4 + k * 0.13, r = 0.1 + Math.pow(u, 0.7) * (0.86 + k * 0.21)
  return out.set(Math.cos(a) * r, -1.95 + 3.6 * Math.pow(u, 0.66) + (k - 2) * 0.17 * u, Math.sin(a) * r)
}

/** Chapter 05. The five percentile curves of a growth chart, wound into a climb, with a star for every first. */
export class Growth implements Sculpture {
  readonly group = new Group()
  private lines: ShaderMaterial
  private gold: ShaderMaterial
  private stars: InstancedMesh

  constructor() {
    const pos = new Float32Array(LINES * STEPS * 2 * 3), idx: number[] = []
    for (let k = 0; k < LINES; k++)
      for (let i = 0; i < STEPS; i++) {
        const v = (k * STEPS + i) * 2
        pos.set([i / (STEPS - 1), -1, k, i / (STEPS - 1), 1, k], v * 3)
        if (i < STEPS - 1) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
      }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setIndex(idx)
    this.lines = light({
      uniforms: { uDraw: { value: 0 }, uHead: { value: 0 } },
      vertex: /* glsl */ `varying vec3 vN,vW,vO; varying vec2 vUv; ${GROWTH_GLSL}
        vec3 at(float k,float u){ if(k<4.5) return growth(k,u); float i=k-5.; float a=u*6.28319; float r=.72+i*.52; return vec3(cos(a)*r,-.85+i*.92+sin(a+i*2.)*.10,sin(a)*r); }
        void main(){ float u=position.x,k=position.z; vO=vec3(u,k,0.); vUv=vec2(u,position.y); vN=vec3(0.);
          vec4 a=modelViewMatrix*vec4(at(k,u),1.),b=modelViewMatrix*vec4(at(k,u+.008),1.),c=modelViewMatrix*vec4(at(k,u-.008),1.);
          vec2 d=normalize(b.xy-c.xy+1e-5); a.xy+=vec2(-d.y,d.x)*position.y*(abs(k-2.)<.5?.032:k>4.5?.013:.021); vW=a.xyz; gl_Position=projectionMatrix*a; }`,
      decl: 'uniform float uDraw,uHead;',
      body: /* glsl */ `
        float u=vO.x,k=vO.y; float mid=1.-smoothstep(.2,.8,abs(k-2.)); float core=exp(-vUv.y*vUv.y*26.),e=exp(-vUv.y*vUv.y*4.);
        float on=smoothstep(uDraw+.002,uDraw-.02,u); float near=clamp((9.4+vW.z)*.42+.5,.25,1.);
        float head=exp(-pow((u-uHead)*16.,2.)); float run=exp(-pow((fract(uTime*.07+k*.2)-u)*22.,2.));
        if(k>4.5){ float i=k-5.; float lit=smoothstep(i*.3+.1,i*.3+.35,uHead); float bead=exp(-pow((fract(u-uTime*(.05-.012*i)+i*.37)-.5)*90.,2.)); col=(uA*core*.34+uC*core*bead*5.)*near*lit; }
        else { vec3 c=mix(uA,uB,smoothstep(.15,.95,u)); col=(c*core*(.42+.75*mid)+c*e*.10+uC*core*(head*mid*2.2+run*.8))*on*near; }`,
    })
    const m = new Mesh(g, this.lines)
    m.frustumCulled = false

    const s = new Shape()
    const P = Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.56 : 1
      return [Math.cos(a) * r, Math.sin(a) * r] as const
    })
    // rounded points: cut each corner and curve through it
    P.forEach((c, i) => {
      const p = P[(i + 9) % 10]!, n = P[(i + 1) % 10]!, q = i % 2 ? 0.22 : 0.3
      const a = [c[0] + (p[0] - c[0]) * q, c[1] + (p[1] - c[1]) * q] as const, b = [c[0] + (n[0] - c[0]) * q, c[1] + (n[1] - c[1]) * q] as const
      if (i === 0) s.moveTo(a[0], a[1])
      else s.lineTo(a[0], a[1])
      s.quadraticCurveTo(c[0], c[1], b[0], b[1])
    })
    const star = new ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.24, bevelSize: 0.16, bevelSegments: 6, curveSegments: 6 })
    star.translate(0, 0, -0.06)
    star.scale(0.86, 0.86, 0.86)
    this.gold = metal({ base: 'vec3(1.,.93,.80)', tint: 0.02, gain: 0.7, extra: 'float up=.5+.5*dot(N,normalize(vec3(-.35,.8,.5))); col+=vec3(1.,.70,.30)*(.30+.75*up*up)+vec3(1.,.86,.62)*pow(1.-sat(dot(N,V)),2.5)*.7;' })
    this.stars = new InstancedMesh(star, this.gold, STARS.length)
    this.stars.frustumCulled = false
    this.group.add(m, this.stars)
  }

  update(f: Frame) {
    const come = smooth(4.5, 5, f.t), go = smooth(5.04, 5.6, f.t)
    this.group.visible = come > 0 && go < 1
    if (!this.group.visible) return
    const l = f.still ? 1 : f.local[5]!
    const head = clamp01(0.16 + smooth(0.08, 0.8, l) * 0.9)
    this.lines.uniforms.uDraw!.value = come * 1.02
    this.lines.uniforms.uHead!.value = head
    this.lines.uniforms.uAlpha!.value = come * (1 - go)
    this.gold.uniforms.uAlpha!.value = come * (1 - smooth(0.5, 1, go))
    const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3(), e = new Euler()
    const face = -this.group.rotation.y
    STARS.forEach(([k, u, size], i) => {
      const on = clamp01((head - u) * 14 + 0.5)
      const pop = on < 1 ? on * (1 + Math.sin(on * Math.PI) * 0.45) : 1
      growth(k, u, p)
      p.y -= go * go * (1.2 + (i % 4) * 0.5)
      const w = f.still ? 0 : Math.sin(f.time * 0.6 + i * 1.7)
      q.setFromEuler(e.set(w * 0.16, face + w * 0.42, w * 0.12))
      s.setScalar(size * (0.0001 + pop) * come * (1 - go))
      this.stars.setMatrixAt(i, m.compose(p, q, s))
    })
    this.stars.instanceMatrix.needsUpdate = true
  }
}
