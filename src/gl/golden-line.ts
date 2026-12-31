import { BufferAttribute, BufferGeometry, DataTexture, DataUtils, DoubleSide, Group, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Mesh, PlaneGeometry, RedFormat, ShaderMaterial, Vector2 } from 'three'
import { SENTENCE } from '../content/site'
import type { Lang } from '../content/apps'
import { COMMON, STUDIO } from './glsl'
import { BILLBOARD, light } from './materials'
import { LIGHT, U, lerp, smooth, type Frame, type Sculpture } from './shared'

/** When each act happens inside the chapter. The dust in particles.ts follows the same clock. */
export const FOLD = [0.38, 0.6] as const
export const OPEN = [0.57, 0.71] as const
export const SAY = [0.64, 0.79] as const

/** The tower: rows either side of the one that matters. */
export const ROWS = 13, PITCH = 0.129, RADIUS = 1.42
const AROUND = Math.PI * 2 * RADIUS
/** Length of the last line, and the size of the sheet the sentence is drawn on. */
const LONG = 3.84, SHEET_H = 0.86, PX = 256

/** How far a row has fallen into the middle one. Near rows go first, and every fall speeds up. */
export const FALL_GLSL = /* glsl */ `
float fall(float n,float fold){ float k=smoothstep(n*.5,n*.5+.5,fold); return k*k*(1.6-.6*k); }`

/** Distance to the nearest edge of the lettering, in world units, below zero inside. */
function field(text: string, font: string, rtl: boolean): { data: Uint16Array<ArrayBuffer>; w: number; h: number } {
  const w = Math.round((LONG + 0.3) * PX), h = Math.round(SHEET_H * PX)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d', { willReadFrequently: true })!
  x.direction = rtl ? 'rtl' : 'ltr'
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  x.fillStyle = '#fff'
  // the Latin face leaves a gap before a full stop; at this size it has to be tucked in
  const parts = rtl ? [text] : text.split(/(?=\.)/)
  /** Sets the line at a size, and draws it when it is told where to start. Gives back the edges of the ink. */
  const set = (size: number, x0 = 0, y0?: number) => {
    x.font = font.replace('$', size.toFixed(1))
    let pen = x0, left = Infinity, right = -Infinity, up = 0, down = 0
    parts.forEach((t, i) => {
      if (i) pen -= size * 0.075
      const m = x.measureText(t)
      left = Math.min(left, pen - m.actualBoundingBoxLeft)
      right = Math.max(right, pen + m.actualBoundingBoxRight)
      up = Math.max(up, m.actualBoundingBoxAscent)
      down = Math.max(down, m.actualBoundingBoxDescent)
      if (y0 !== undefined) x.fillText(t, pen, y0)
      pen += m.width
    })
    return { left, right, up, down }
  }
  const m = set(100)
  const size = Math.min((100 * LONG * PX) / (m.right - m.left), h * 0.6)
  const n = set(size)
  set(size, w / 2 - (n.left + n.right) / 2, h / 2 + (n.up - n.down) / 2)
  const px = x.getImageData(0, 0, w, h).data
  const FAR = 1e12
  const out = new Float64Array(w * h), inn = new Float64Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3]! / 255
    out[i] = a === 1 ? 0 : a === 0 ? FAR : Math.max(0, 0.5 - a) ** 2
    inn[i] = a === 1 ? FAR : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2
  }
  const L = Math.max(w, h), f = new Float64Array(L), v = new Uint16Array(L), z = new Float64Array(L + 1)
  // exact distance, one line at a time (Felzenszwalb and Huttenlocher)
  const line = (g: Float64Array, o: number, step: number, len: number) => {
    v[0] = 0
    z[0] = -FAR
    z[1] = FAR
    f[0] = g[o]!
    for (let q = 1, k = 0, s = 0; q < len; q++) {
      f[q] = g[o + q * step]!
      do {
        const r = v[k]!
        s = (f[q]! - f[r]! + q * q - r * r) / (q - r) / 2
      } while (s <= z[k]! && --k > -1)
      k++
      v[k] = q
      z[k] = s
      z[k + 1] = FAR
    }
    for (let q = 0, k = 0; q < len; q++) {
      while (z[k + 1]! < q) k++
      const r = v[k]!
      g[o + q * step] = f[r]! + (q - r) ** 2
    }
  }
  for (const g of [out, inn]) {
    for (let i = 0; i < w; i++) line(g, i, w, h)
    for (let j = 0; j < h; j++) line(g, j * w, 1, w)
  }
  const data = new Uint16Array(w * h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[(h - 1 - j) * w + i] = DataUtils.toHalfFloat((Math.sqrt(out[j * w + i]!) - Math.sqrt(inn[j * w + i]!)) / PX)
  return { data, w, h }
}

const sheet = (data: Uint16Array<ArrayBuffer>, w: number, h: number) => {
  const t = new DataTexture(data, w, h, RedFormat, HalfFloatType)
  t.minFilter = t.magFilter = LinearFilter
  t.unpackAlignment = 1
  t.needsUpdate = true
  return t
}

/** One word: a soft bar that bends with its row. x is the rounded end, `aS` says which end it belongs to. */
function pill() {
  const SIDES = 10, CAP = 4
  const pos: number[] = [], nor: number[] = [], end: number[] = [], idx: number[] = []
  const rings: [number, number, number][] = [] // stretch, offset, radius
  for (let i = 0; i <= CAP; i++) { const a = (i / CAP) * (Math.PI / 2); rings.push([-1, -Math.cos(a), Math.sin(a)]) }
  rings.push([0, 0, 1])
  for (let i = CAP; i >= 0; i--) { const a = (i / CAP) * (Math.PI / 2); rings.push([1, Math.cos(a), Math.sin(a)]) }
  rings.forEach(([s, x, r], i) => {
    for (let k = 0; k < SIDES; k++) {
      const a = (k / SIDES) * Math.PI * 2
      pos.push(x, Math.cos(a) * r, Math.sin(a) * r)
      nor.push(x, Math.cos(a) * r, Math.sin(a) * r)
      end.push(s)
      const b = (k + 1) % SIDES
      if (i < rings.length - 1) idx.push(i * SIDES + k, i * SIDES + b, (i + 1) * SIDES + k, i * SIDES + b, (i + 1) * SIDES + b, (i + 1) * SIDES + k)
    }
  })
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  g.setAttribute('aS', new BufferAttribute(new Float32Array(end), 1))
  g.setIndex(idx)
  return g
}

/**
 * Chapter 06. Everything long, standing as a tower of writing, with one gold line already in it.
 * The rest falls into that line. It melts, unrolls, and turns out to be a sentence you can read.
 */
export class GoldenLine implements Sculpture {
  readonly group = new Group()
  /** Where the last horizon is, in this group's own units, and how wide the screen is. */
  floor = -1.5
  span = 12
  /** On a phone the words stand under the tower, so it is built shorter. */
  low = false
  private words: ShaderMaterial
  private gold: ShaderMaterial
  private mirrored: ShaderMaterial
  private halo: ShaderMaterial
  private sheets: Partial<Record<Lang, DataTexture>> = {}
  private lang: Lang | null = null

  constructor() {
    // the writing: words of every length, lines that end early where a paragraph does
    const at: number[] = []
    for (let row = -ROWS; row <= ROWS; row++) {
      const stop = row && (row + ROWS) % 6 === 4 ? 0.55 + Math.random() * 0.2 : 1
      let s = 0
      const from = Math.random() * AROUND
      while (s < AROUND * stop - 0.16) {
        const long = Math.min(0.07 + Math.pow(Math.random(), 1.5) * 0.4, AROUND * stop - s - 0.045)
        if (long > 0.06) at.push(row, from + s + long / 2, long, s / AROUND)
        s += long + 0.05
      }
    }
    const g = pill()
    g.setAttribute('aW', new InstancedBufferAttribute(new Float32Array(at), 4))
    g.instanceCount = at.length / 4
    this.words = new ShaderMaterial({
      transparent: true,
      uniforms: { ...LIGHT, uTime: U.uTime, uAlpha: { value: 1 }, uCome: { value: 0 }, uFold: { value: 0 }, uWay: { value: 1 }, uTurn: { value: 0 }, uLow: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute float aS; attribute vec4 aW; uniform float uTime,uCome,uFold,uWay,uTurn,uLow;
        varying vec3 vN,vW; varying vec4 vI; ${COMMON}${FALL_GLSL}
        void main(){
          float row=aW.x,n=abs(row)/${ROWS}.; float k=fall(n,uFold); float mine=step(abs(row),.5);
          // written from the top line down, word after word
          float order=(${ROWS}.-row)/${ROWS * 2 + 1}.; float on=smoothstep(0.,1.,clamp((uCome*1.75-order*.95-aW.w*.22)/.42,0.,1.));
          float R=${RADIUS.toFixed(2)}+.05*sin(row*2.4)+(1.-on)*(.5+.4*n)+.42*sin(PI*k)*n-.02*mine;
          float thick=.0285*on*(1.-uLow*(.08+.92*step(10.5,abs(row))))*(1.-smoothstep(.72,1.,k)*(1.-mine))*(1.+.45*mine)*(1.-mine*smoothstep(.25,.6,uFold)); float half_=max(aW.z*.5*on*(1.+k*1.8*(1.-mine))-thick,0.);
          float a=uWay*(aW.y/${RADIUS.toFixed(2)}+uTime*(.085+.03*sin(row*1.7))*(1.-mine*.3)+uTurn+k*k*(2.2+n))+(1.-on)*1.1;
          float x=aS*half_+position.x*thick; float b=a+x/R; vec3 T=vec3(cos(b),0.,-sin(b)),O=vec3(sin(b),0.,cos(b));
          vec3 p=O*(R+position.z*thick*.42)+vec3(0.,row*${PITCH}*(1.-uLow*.2)*(1.-k)*(1.+(1.-on)*.4)+position.y*thick*(1.-.45*k*(1.-mine)),0.);
          vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*(T*normal.x+vec3(0.,normal.y,0.)+O*normal.z/.42));
          vI=vec4(row,max(mine,smoothstep(.55,.95,k)),O.z,fract(aW.y*7.3)); gl_Position=projectionMatrix*viewMatrix*w;
          if(thick<.0015) gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN,vW; varying vec4 vI; uniform float uTime,uAlpha,uFold; ${COMMON}${STUDIO}
        void main(){
          vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(dot(N,V)<0.) N=-N; float f=pow(1.-sat(dot(N,V)),4.);
          vec3 R=studio(reflect(-V,N)); float key=sat(dot(N,normalize(vec3(-.4,.7,.6)))); float near=smoothstep(-1.1,.9,vI.z);
          // paper-white on the side you read, deep blue on the far side
          vec3 c=mix(uA*.30,mix(uA,uC,.86),near*near)*(.10+1.02*key*near)+R*(.03+.40*f)*mix(.2,1.,near);
          c*=.72+.5*vI.w;
          // eyes moving down the page
          float eye=${ROWS + 4}.-mod(uTime*2.4,${ROWS * 2 + 14}.); c+=mix(uA,uC,.5)*exp(-pow((vI.x-eye)*.85,2.))*(.10+.55*near)*(1.-uFold);
          float lum=dot(R,vec3(.4,.4,.2)); vec3 gold=vec3(1.,.42,.05)*(.42+.80*key)+vec3(1.,.66,.26)*(lum*.8+f*.5+.10);
          c=mix(c,gold*mix(.34,1.15,near),vI.y);
          gl_FragColor=vec4(c,uAlpha);
        }`,
    })
    const tower = new Mesh(g, this.words)
    tower.frustumCulled = false

    // the gold: a stack of thin sheets, each cut to the same outline, so the letters have sides
    const blank = sheet(new Uint16Array(4).fill(DataUtils.toHalfFloat(1)), 2, 2)
    const shared = {
      ...LIGHT, uTime: U.uTime, uText: { value: blank }, uBend: { value: 1 / RADIUS }, uFront: { value: RADIUS }, uLong: { value: AROUND }, uThick: { value: 0 },
      uSay: { value: 0 }, uWay: { value: 1 }, uHeat: { value: 1 }, uAlpha: { value: 1 },
    }
    const strip = (layers: number) => {
      const N = 180, p: number[] = [], idx: number[] = []
      for (let l = 0; l < layers; l++)
        for (let i = 0; i <= N; i++) {
          const o = p.length / 3
          p.push(i / N - 0.5, -0.5, layers > 1 ? l / (layers - 1) : 1, i / N - 0.5, 0.5, layers > 1 ? l / (layers - 1) : 1)
          if (i < N) idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3)
        }
      const b = new BufferGeometry()
      b.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
      b.setIndex(idx)
      return b
    }
    const vertex = (mirror: boolean) => /* glsl */ `
      uniform float uBend,uFront,uLong,uTime,uSay; varying vec3 vW,vT,vO; varying vec3 vQ;
      void main(){
        float s=position.x*(uLong+.24),a=s*uBend; vec3 O=vec3(sin(a),0.,cos(a)); vT=vec3(cos(a),0.,-sin(a));
        vec2 c=abs(uBend)<.004?vec2(s,-.5*s*a):vec2(sin(a),cos(a)-1.)/uBend; // a ring that opens into a straight line
        float y=position.y*${SHEET_H}; vQ=vec3(s,y,position.z);
        float d=mix(.075,.115,uSay); vec3 p=vec3(c.x,${mirror ? '-.50-y' : 'y'},c.y+uFront)+O*(position.z-.5)*d;
        vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vO=normalize(mat3(modelMatrix)*O); vT=normalize(mat3(modelMatrix)*vT); gl_Position=projectionMatrix*viewMatrix*w;
      }`
    const FIELD = /* glsl */ `
      uniform sampler2D uText; uniform float uLong,uThick,uSay,uWay,uTime,uHeat,uAlpha;
      float told(vec2 q){ float u=max(uWay*q.x/${LONG.toFixed(2)}+.5,0.); return smoothstep(0.,1.,sat(uSay*1.7-u*.7)); }
      float shape(vec2 q){
        float bar=length(vec2(max(abs(q.x)-uLong*.5+uThick,0.),q.y))-uThick;
        float m=told(q); bar+=(vnoise(vec3(q*vec2(3.2,5.),uTime*.55))-.5)*(.020+.075*m)*uHeat;
        if(m<.001) return bar; float text=texture2D(uText,q/vec2(${(LONG + 0.3).toFixed(2)},${SHEET_H})+.5).r;
        return mix(bar,text,m); // liquid gold finds the letters
      }`
    this.gold = new ShaderMaterial({
      transparent: true,
      side: DoubleSide,
      uniforms: shared,
      vertexShader: vertex(false),
      fragmentShader: /* glsl */ `
        varying vec3 vW,vT,vO,vQ; ${COMMON}${STUDIO}${FIELD}
        void main(){
          vec2 q=vQ.xy; float d=shape(q); float aa=fwidth(d)*.75; float a=1.-smoothstep(-aa,aa,d); if(a<.02) discard;
          float m=told(q),hot=uHeat*(1.-m*.92); vec3 V=normalize(cameraPosition-vW); float face=step(.97,vQ.z);
          float e=.006; vec2 g=vec2(0.); if(face>.5) g=vec2(shape(q+vec2(e,0.))-shape(q-vec2(e,0.)),shape(q+vec2(0.,e))-shape(q-vec2(0.,e)))/(2.*e);
          float bev=mix(uThick*1.1,.034,m); float t=sat(1.+d/bev); float lean=mix(t,t*t,m)*mix(1.25,.95,m);
          vec3 Y=normalize(cross(vO,vT)); if(Y.y<0.) Y=-Y; vec3 N=normalize(vO+(vT*g.x+Y*g.y)*lean); if(dot(N,V)<0.) N=-N;
          float f=pow(1.-sat(dot(N,V)),4.); vec3 R=studio(reflect(-V,N)); float key=sat(dot(N,normalize(vec3(-.35,.75,.55))));
          float lum=dot(R,vec3(.4,.4,.2)); float up=smoothstep(-.2,.2,q.y); // sky above, embers below
          vec3 metal=mix(vec3(1.,.36,.03),vec3(1.,.62,.20),up)*(.50+.85*key)+vec3(1.,.74,.38)*(lum*1.05+f*.5+.10*up);
          vec3 edge=vec3(.60,.20,.015)*(.35+.75*vQ.z)*(.5+.7*key);
          float n=vnoise(vec3(q.x*2.6-uTime*.5,q.y*7.,uTime*.4)); vec3 melt=mix(vec3(1.6,.52,.05),vec3(3.6,2.1,.72),smoothstep(.25,.85,n+.35*(1.-t)));
          vec3 c=mix(mix(edge,metal,face),melt,hot);
          float run=exp(-pow((q.x*uWay/${LONG.toFixed(2)}+.5-(fract(uTime*.11)*2.6-.8)-q.y*.18)*9.,2.)); c+=vec3(1.5,1.,.5)*run*m*face*.75;
          c*=mix(.34,1.,smoothstep(-.6,.5,vO.z)); // the far side of the ring
          gl_FragColor=vec4(c,a*uAlpha);
        }`,
    })
    const line = new Mesh(strip(14), this.gold)
    line.frustumCulled = false
    line.renderOrder = 2

    // the same line again on black water
    this.mirrored = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: 2,
      side: DoubleSide,
      uniforms: { ...shared, uAlpha: { value: 0 } },
      vertexShader: vertex(true),
      fragmentShader: /* glsl */ `
        varying vec3 vW,vT,vO,vQ; ${COMMON}${FIELD}
        void main(){ vec2 q=vQ.xy; q.x+=sin(q.y*46.+uTime*1.3)*.012*(q.y+.45); float d=shape(q); float soft=.018+.055*sat(.25-q.y);
          float a=exp(-max(d+.004,0.)/soft)*smoothstep(-.42,.24,q.y)*smoothstep(uLong*.5+.11,uLong*.5-.1,abs(q.x)); gl_FragColor=vec4(vec3(1.,.56,.16)*a*uAlpha,1.); }`,
    })
    const water = new Mesh(strip(1), this.mirrored)
    water.frustumCulled = false
    water.renderOrder = 1

    this.halo = light({
      vertex: BILLBOARD,
      uniforms: { uSize: { value: new Vector2(7.4, 4.2) } },
      body: `vec2 q=(vUv-.5)*2.; float r=length(q); col=uB*(exp(-dot(q*vec2(1.5,3.4),q*vec2(1.5,3.4))*2.2)*.22+exp(-r*3.6)*.05)*smoothstep(1.,.55,r);`,
    })
    const halo = new Mesh(new PlaneGeometry(1, 1), this.halo)
    halo.frustumCulled = false
    halo.renderOrder = -2
    this.group.add(halo, tower, water, line)
  }

  /** The sentence is drawn by the browser, so Arabic joins the way it should. */
  speak(lang: Lang) {
    if (lang === this.lang) return
    this.lang = lang
    this.words.uniforms.uWay!.value = this.gold.uniforms.uWay!.value = this.mirrored.uniforms.uWay!.value = lang === 'ar' ? -1 : 1
    const show = (t: DataTexture) => { if (this.lang === lang) this.gold.uniforms.uText!.value = this.mirrored.uniforms.uText!.value = t }
    const had = this.sheets[lang]
    if (had) return show(had)
    const text = SENTENCE[lang], font = lang === 'ar' ? '800 $px Cairo' : '800 $px Jakarta'
    const draw = () => {
      const { data, w, h } = field(text, font, lang === 'ar')
      show((this.sheets[lang] = sheet(data, w, h)))
    }
    document.fonts.load(font.replace('$', '40'), text).then(draw, draw)
  }

  update(f: Frame) {
    const come = smooth(5.36, 6, f.t), go = smooth(6.03, 6.72, f.t)
    this.group.visible = come > 0 && f.t < 6.98
    if (!this.group.visible) return
    const drop = smooth(0.08, 0.9, go)
    const l = f.still ? 0.36 : f.local[6]!
    const fold = smooth(FOLD[0], FOLD[1], l), open = smooth(OPEN[0], OPEN[1], l), say = smooth(SAY[0], SAY[1], l) * (1 - smooth(0, 0.34, go))
    const w = this.words.uniforms, g = this.gold.uniforms
    w.uCome!.value = come
    w.uLow!.value = this.low ? 1 : 0
    w.uFold!.value = fold
    w.uTurn!.value = l * 1.5
    w.uAlpha!.value = 1 - smooth(0.2, 0.6, go)
    ;(this.group.children[1] as Mesh).visible = fold < 1

    // ring, then line, then away to both edges of the screen: it becomes the horizon
    const long = lerp(lerp(AROUND * 1.012, LONG, 1 - Math.pow(1 - open, 2.2)), this.span, drop * drop)
    g.uLong!.value = long
    g.uBend!.value = (1 - open) / RADIUS
    g.uFront!.value = RADIUS * (1 - open)
    const full = smooth(0.18, 0.95, fold)
    g.uThick!.value = lerp(0.075 * full + 0.028 * open * (1 - open) * 4, 0.012, smooth(0.1, 0.8, go))
    g.uSay!.value = say
    g.uHeat!.value = lerp(1, 0.0, smooth(0.72, 1, say))
    g.uAlpha!.value = 1 - smooth(0.86, 1, go)
    this.group.children[2]!.visible = open > 0.4
    this.group.children[3]!.visible = full > 0.01
    this.mirrored.uniforms.uAlpha!.value = 0.34 * smooth(0.6, 1, open) * (1 - smooth(0, 0.5, go))
    this.halo.uniforms.uAlpha!.value = come * (0.25 + 0.75 * full) * (1 - go)
    const lift = this.low ? 0.26 * (1 - open) + 0.1 * (1 - drop) : 0
    this.group.scale.setScalar(this.low ? 1 : lerp(1, 0.93, open)) // clear of the words beside it
    this.group.position.y = lift + drop * this.floor + (f.still ? 0 : Math.sin(f.time * 0.7) * 0.03 * (1 - go))
  }
}
