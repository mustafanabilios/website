import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three'
import { SIGNATURE } from '../content/signature'
import { COMMON, STUDIO } from './glsl'
import { BILLBOARD, light } from './materials'
import { LIGHT, U, clamp01, smooth, type Frame, type Sculpture } from './shared'

/** World units per pixel of the drawing. The whole signature is four units wide. */
const UNIT = 0.0064
const SIDES = 12
/** Share of the writing time kept for the gold line at the end, and the rests between strokes. */
const LINE = 0.17, REST = 26

interface Ring { c: Vector3; n: Vector2; r: number; at: number; gold: number }

/** Pen strokes to rings: centre, sideways direction, half width, and the moment the pen passes. */
function rings(): Ring[][] {
  const strokes = SIGNATURE.map((s, i) => {
    const pts: Vector3[] = [], w: number[] = []
    for (let k = 0; k < s.length; k += 3) { pts.push(new Vector3(s[k]!, s[k + 1]!, 0)); w.push(s[k + 2]!) }
    const curve = new CatmullRomCurve3(pts, false, 'centripetal')
    return { curve, w, len: curve.getLength(), gold: i === SIGNATURE.length - 1 ? 1 : 0 }
  })
  const ink = strokes.filter((s) => !s.gold).reduce((a, s) => a + s.len + REST, 0)
  let pen = 0
  return strokes.map((s) => {
    const n = Math.max(6, Math.round(s.len / (s.gold ? 5 : 2.1)))
    const list: Ring[] = []
    for (let i = 0; i <= n; i++) {
      const u = i / n
      const c = s.curve.getPoint(u), t = s.curve.getTangent(u)
      const k = u * (s.w.length - 1), a = Math.floor(k)
      const r = s.w[a]! + ((s.w[Math.min(a + 1, s.w.length - 1)]! - s.w[a]!) * (k - a))
      const at = s.gold ? 1 - LINE + u * LINE : ((pen + u * s.len) / ink) * (1 - LINE)
      list.push({ c: c.multiplyScalar(UNIT), n: new Vector2(-t.y, t.x).normalize(), r: r * UNIT * (s.gold ? 1 : 1.12), at, gold: s.gold })
    }
    pen += s.len + REST
    // round both ends like a pen would leave them
    if (!s.gold) for (const [end, dir] of [[0, -1], [list.length - 1, 1]] as const) {
      const e = list[end]!, out: Ring[] = []
      for (const q of [0.38, 0.7, 0.92, 1]) out.push({ ...e, c: e.c.clone().add(new Vector3(e.n.y, -e.n.x, 0).multiplyScalar(dir * e.r * q)), r: e.r * Math.sqrt(Math.max(0, 1 - q * q)) })
      if (dir < 0) list.unshift(...out.reverse())
      else list.push(...out)
    }
    return list
  })
}

/** Dust starts on the ink itself, so the name can come apart into the constellation. */
export function signatureDust(n: number): Float32Array {
  const all = rings().flat()
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const q = all[Math.floor(Math.random() * all.length)]!
    const side = (Math.random() * 2 - 1) * q.r * 1.1
    out.set([q.c.x + q.n.x * side, q.c.y + q.n.y * side, (Math.random() - 0.5) * 0.08], i * 3)
  }
  return out
}

/** Chapter 00. His own signature: written in front of you, solid enough to walk around, underlined in gold. */
export class Signature implements Sculpture {
  readonly group = new Group()
  /** How much is written, 0 to 1. Runs on its own clock once the curtain is up. */
  written = 0
  private mat: ShaderMaterial
  private tip: ShaderMaterial
  private spark: Mesh
  private path: Ring[]

  constructor() {
    const strokes = rings()
    this.path = strokes.flat()
    const count = this.path.length
    const pos = new Float32Array(count * SIDES * 3), nor = new Float32Array(count * SIDES * 3), info = new Float32Array(count * SIDES * 3)
    const idx: number[] = []
    let v = 0
    for (const list of strokes) {
      list.forEach((q, i) => {
        for (let k = 0; k < SIDES; k++) {
          const a = (k / SIDES) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
          // ink is nearly round; the gold line is a flat blade
          const d = q.gold ? 0.34 : 0.92
          pos.set([q.c.x + q.n.x * c * q.r, q.c.y + q.n.y * c * q.r, q.c.z + s * q.r * d], v * 3)
          const nx = c * d, l = Math.hypot(nx, s)
          nor.set([(q.n.x * nx) / l, (q.n.y * nx) / l, s / l], v * 3)
          info.set([q.at, q.gold, Math.random()], v * 3)
          if (i < list.length - 1) {
            const b = v - k + ((k + 1) % SIDES)
            idx.push(v, b, v + SIDES, b, b + SIDES, v + SIDES)
          }
          v++
        }
      })
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('normal', new BufferAttribute(nor, 3))
    g.setAttribute('aI', new BufferAttribute(info, 3))
    g.setIndex(idx)
    this.mat = new ShaderMaterial({
      side: 2,
      uniforms: { ...LIGHT, uTime: U.uTime, uPen: { value: 0 }, uOut: { value: 0 }, uSway: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec3 aI; uniform float uTime,uOut,uSway; varying vec3 vN,vW,vO,vI; ${COMMON}
        // the name hangs in the air like a ribbon: a shallow curve, and a slow swell through it
        float lift(vec2 p){ return -.055*p.x*p.x+uSway*(.075*sin(p.x*1.35-uTime*.55+p.y*.8)+.035*sin(p.x*2.7+uTime*.4)); }
        void main(){
          vO=position; vI=aI; vec3 p=position; float e=.02;
          float h=lift(p.xy); vec2 g=vec2(lift(p.xy+vec2(e,0.))-h,lift(p.xy+vec2(0.,e))-h)/e;
          p.z+=h+aI.y*.05; vec3 n=normalize(vec3(normal.xy-g*normal.z,normal.z+dot(g,normal.xy)));
          float go=uOut*uOut; p+=flow(position*1.5+2.,uTime*.4)*go*.55+vec3(0.,go*.25,0.);
          vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN,vW,vO,vI; uniform float uTime,uPen,uOut; ${COMMON}${STUDIO}
        void main(){
          if(vI.x>uPen) discard;
          float grain=vnoise(vO*9.)*.65+vnoise(vO*31.)*.35; float burn=grain*.72+vI.x*.28-(uOut*1.25-.12); if(burn<0.) discard;
          vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(dot(N,V)<0.) N=-N;
          float nv=sat(dot(N,V)), f=pow(1.-nv,4.); vec3 R=studio(reflect(-V,N));
          float key=sat(dot(N,normalize(vec3(-.45,.65,.62))));
          // white ink, glazed: bright enough to read as the logo, with warm light in its edges
          vec3 ink=vec3(1.,.955,.875)*(.50+.74*key)+R*(.10+.5*f)+uA*pow(1.-nv,2.2)*.40;
          // the line, in metal
          vec3 gold=vec3(1.,.58,.12)*(.26+.50*key)+R*vec3(1.,.66,.22)*.85+vec3(1.,.74,.32)*f*.5;
          vec3 col=mix(ink,gold,vI.y);
          // now and then a light runs along the whole name
          float x=vO.x*.5+vO.y*.22; float run=exp(-pow((x-(fract(uTime*.085)*5.-2.))*5.5,2.)); col+=mix(vec3(.55,.42,.22),vec3(1.4,.95,.4),vI.y)*run*(.35+key*.8);
          // fresh ink is still glowing
          float fresh=exp(-(uPen-vI.x)*30.)*step(uPen,1.6); col=mix(col,vec3(3.2,1.9,.62),sat(fresh)*.92);
          col+=vec3(2.6,1.35,.30)*smoothstep(.10,0.,burn)*step(.001,uOut);
          gl_FragColor=vec4(col,1.);
        }`,
    })
    const ink = new Mesh(g, this.mat)
    ink.frustumCulled = false
    this.tip = light({
      vertex: BILLBOARD,
      uniforms: { uSize: { value: new Vector2(1.5, 1.5) } },
      body: 'float r=length(vUv-.5)*2.; col=(uC*exp(-r*r*160.)*4.+uB*exp(-r*r*26.)*.7+uA*exp(-r*4.5)*.22)*smoothstep(1.,.5,r);',
    })
    this.spark = new Mesh(new PlaneGeometry(1, 1), this.tip)
    this.spark.frustumCulled = false
    this.spark.renderOrder = 4
    this.group.add(ink, this.spark)
  }

  update(f: Frame) {
    this.group.visible = f.t < 0.6
    if (f.intro > 0) this.written = f.still ? 1 : Math.min(1, this.written + f.dt / 3.4)
    if (!this.group.visible) return
    // a hand speeds up through the long strokes and slows into the last one
    const w = this.written, k = w < 0.84 ? (1 - LINE) * (0.5 - 0.5 * Math.cos((w / 0.84) * Math.PI)) * 0.55 + (1 - LINE) * (w / 0.84) * 0.45 : 1 - LINE + LINE * (1 - Math.pow(1 - (w - 0.84) / 0.16, 2.4))
    const pen = w >= 1 ? 9 : k
    this.mat.uniforms.uPen!.value = pen
    this.mat.uniforms.uOut!.value = clamp01(smooth(0.03, 0.56, f.t))
    this.mat.uniforms.uSway!.value = f.still ? 0 : 1
    this.spark.visible = w > 0 && w < 1
    if (this.spark.visible) {
      let q = this.path[0]!
      for (const r of this.path) if (r.at <= pen && r.at >= q.at) q = r
      this.spark.position.set(q.c.x, q.c.y, 0.06 - 0.055 * q.c.x * q.c.x)
      this.tip.uniforms.uAlpha!.value = Math.min(1, w * 12, (1 - w) * 9)
    }
  }
}
