import { ExtrudeGeometry, Group, Mesh, Shape, type ShaderMaterial } from 'three'
import { glass } from './materials'
import { clamp01, lerp, smooth, type Frame, type Sculpture } from './shared'

const rounded = (w: number, h: number, r: number, tab = false) => {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  if (tab) {
    const tw = w * 0.4, th = 0.24
    s.lineTo(x + tw + 0.24, y + h)
    s.bezierCurveTo(x + tw + 0.08, y + h, x + tw + 0.1, y + h + th, x + tw - 0.08, y + h + th)
    s.lineTo(x + r, y + h + th)
    s.quadraticCurveTo(x, y + h + th, x, y + h + th - r)
  } else {
    s.lineTo(x + r, y + h)
    s.quadraticCurveTo(x, y + h, x, y + h - r)
  }
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}
const slab = (s: Shape, depth: number, bevel: number) => {
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14 })
  g.translate(0, 0, -depth / 2)
  return g
}

/** Chapter 01. A folder of clear crystal that opens as you read, and lets its pages rise. */
export class Vault implements Sculpture {
  readonly group = new Group()
  private plates: { mesh: Mesh; mat: ShaderMaterial; kind: 'back' | 'page' | 'front'; k: number }[] = []

  constructor() {
    const cover = { bend: 0.1, tint: 0.42, body: 0.035 }
    const add = (g: ExtrudeGeometry, mat: ShaderMaterial, kind: 'back' | 'page' | 'front', k: number) => {
      const mesh = new Mesh(g, mat)
      mat.uniforms.uSeed!.value = k * 3.1
      this.plates.push({ mesh, mat, kind, k })
      this.group.add(mesh)
    }
    add(slab(rounded(2.7, 1.95, 0.17, true), 0.07, 0.035), glass(cover), 'back', 0)
    const page = slab(rounded(2.32, 1.78, 0.11), 0.018, 0.014)
    for (let i = 0; i < 4; i++) {
      add(
        page,
        glass({
          bend: 0.05,
          frost: 1.6,
          tint: 0.3,
          body: 0.03,
          // lines of writing, lit from inside
          extra: /* glsl */ `
            if(abs(N.z)>-1.){ vec2 q=vec2(vO.x+1.16,.89-vO.y); float row=floor((q.y-.26)/.17); float inrow=abs(fract((q.y-.26)/.17)-.5);
              float len=mix(.55,1.86,hash1(row*3.7+uSeed)); float on=step(0.,row)*step(row,7.)*smoothstep(.17,.11,inrow)*smoothstep(.0,.02,q.x-.24)*smoothstep(.02,.0,q.x-.24-len);
              float run=exp(-pow((fract(uTime*.16+uSeed*.21)-(row+q.x/2.3)/9.)*7.,2.)); col+=(uB*.34+uC*run*.9)*on; }
            a=.8;`,
        }),
        'page',
        i + 1,
      )
    }
    add(slab(rounded(2.7, 1.62, 0.17), 0.07, 0.035), glass({ ...cover, extra: 'a=.9;' }), 'front', 5)
  }

  update(f: Frame) {
    const come = smooth(0.5, 1, f.t), go = smooth(1.02, 1.62, f.t)
    this.group.visible = come > 0 && go < 1
    if (!this.group.visible) return
    const open = smooth(0.2, 0.85, f.local[1]!)
    const sway = f.still ? 0 : Math.sin(f.time * 0.7) * 0.03
    for (const p of this.plates) {
      const c = clamp01(come * 1.5 - p.k * 0.09)
      const ease = 1 - Math.pow(1 - c, 3)
      const m = p.mesh
      const side = p.k % 2 ? 1 : -1
      const spread = (1 - ease) * 2.4
      if (p.kind === 'back') {
        m.position.set(0, 0, -0.26 - open * 0.12)
        m.rotation.set(-open * 0.1, 0, 0)
      } else if (p.kind === 'front') {
        // hinged along its lower edge
        const a = open * 0.62 + sway * open
        m.rotation.set(a, 0, 0)
        m.position.set(0, -0.165 - 0.81 * (1 - Math.cos(a)), 0.27 + Math.sin(a) * 0.81 + open * 0.06)
      } else {
        const k = p.k - 1
        const rise = open * (0.24 + k * -0.0) * (4 - k) * 0.42
        m.position.set(open * (k - 1.5) * 0.05, -0.03 + rise + sway * (k + 1) * 0.5, -0.17 + k * 0.1 + open * k * 0.07)
        m.rotation.set(open * (0.02 + k * 0.1), 0, open * (k - 1.5) * -0.035)
      }
      // arrive from a spread stack; leave by parting left and right, toward Barq's two nodes
      m.position.z += (p.k - 2.5) * spread * 0.55
      m.position.x += side * go * go * 2.1
      m.position.y += side * go * go * 0.8 + spread * 0.12 * side
      m.rotation.y = side * go * 1.5 + (1 - ease) * 0.7
      m.scale.setScalar(lerp(0.72, 1, ease) * (1 - go * 0.85))
      p.mat.uniforms.uAlpha!.value = ease * (1 - smooth(0.45, 1, go))
    }
  }
}
