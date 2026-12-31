import { BufferAttribute, BufferGeometry, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, Scene, ShaderMaterial, Vector2, WebGLRenderTarget, type WebGLRenderer } from 'three'
import { U } from './shared'

const VERT = `varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`

/** Bloom (progressive down and up sampling), an anamorphic streak, soft exposure, grain. */
export class Post {
  main!: WebGLRenderTarget
  back!: WebGLRenderTarget
  private chain: WebGLRenderTarget[] = []
  private scene = new Scene()
  private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private tri: Mesh
  private down: ShaderMaterial
  private up: ShaderMaterial
  private final: ShaderMaterial
  streak = 0
  /** How far light spills. White ink needs less of it than gold and glass. */
  spill = 0.42
  fade = 1

  constructor(private r: WebGLRenderer) {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    const base = { depthTest: false, depthWrite: false, vertexShader: VERT }
    this.down = new ShaderMaterial({
      ...base,
      uniforms: { uT: { value: null }, uPx: { value: new Vector2() }, uFirst: { value: 0 } },
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform sampler2D uT; uniform vec2 uPx; uniform float uFirst;
        vec3 s(float x,float y){ return min(texture2D(uT,vUv+uPx*vec2(x,y)).rgb,vec3(24.)); }
        vec3 k(vec3 c){ float m=max(c.r,max(c.g,c.b)); return c/(1.+m); }
        void main(){
          vec3 a=s(-1.,-1.),b=s(1.,-1.),c=s(-1.,1.),d=s(1.,1.);
          vec3 o=s(0.,0.)*.125+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625+(a+b+c+d)*.125;
          if(uFirst>.5){ // tame fireflies, then keep what is bright
            vec3 w=(k(a)+k(b)+k(c)+k(d))*.25; float m=max(w.r,max(w.g,w.b)); w=w/max(1.-m,.04);
            float l=max(w.r,max(w.g,w.b)); o=w*smoothstep(.32,1.3,l);
          }
          gl_FragColor=vec4(o,1.);
        }`,
    })
    this.up = new ShaderMaterial({
      ...base,
      transparent: true,
      blending: 2, // additive onto the finer level
      uniforms: { uT: { value: null }, uPx: { value: new Vector2() }, uK: { value: 1 } },
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform sampler2D uT; uniform vec2 uPx; uniform float uK;
        vec3 s(float x,float y){ return texture2D(uT,vUv+uPx*vec2(x,y)).rgb; }
        void main(){
          vec3 o=s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))*2.+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.);
          gl_FragColor=vec4(o/16.*uK,1.);
        }`,
    })
    this.final = new ShaderMaterial({
      ...base,
      uniforms: { uT: { value: null }, uBloom: { value: null }, uWide: { value: null }, uStreak: { value: 0 }, uSpill: { value: 0.42 }, uTint: U.uB, uTime: U.uTime, uRes: U.uRes, uFade: { value: 1 }, uBg: U.uBg },
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform sampler2D uT,uBloom,uWide; uniform float uStreak,uTime,uFade,uSpill; uniform vec2 uRes; uniform vec3 uTint,uBg;
        float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
        vec3 enc(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
        void main(){
          vec2 e=(vUv-.5); float r2=dot(e,e);
          vec2 ca=e*r2*.0055;
          vec3 c=vec3(texture2D(uT,vUv-ca).r,texture2D(uT,vUv).g,texture2D(uT,vUv+ca).b);
          c+=texture2D(uBloom,vUv).rgb*uSpill;
          if(uStreak>.001){
            vec3 s=vec3(0.); float w=0.;
            for(int i=-14;i<=14;i++){ float x=float(i)/14.; float k=exp(-abs(x)*3.2); s+=texture2D(uWide,vUv+vec2(x*.42,0.)).rgb*k; w+=k; }
            float l=dot(s/w,vec3(.33)); c+=uTint*min(l*l*2.4,.5)*uStreak;
          }
          c=1.-exp(-c*1.04);
          c=enc(mix(uBg,c,uFade));
          c+=(h(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.022*(1.-.5*dot(c,vec3(.33)));
          gl_FragColor=vec4(c,1.);
        }`,
    })
    this.tri = new Mesh(g, this.final)
    this.tri.frustumCulled = false
    this.scene.add(this.tri)
  }

  size(w: number, h: number, samples: number) {
    this.main?.dispose()
    this.back?.dispose()
    this.chain.forEach((c) => c.dispose())
    this.main = new WebGLRenderTarget(w, h, { type: HalfFloatType, samples, minFilter: LinearFilter, magFilter: LinearFilter })
    this.back = new WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), { type: HalfFloatType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true })
    this.chain = []
    let cw = w, ch = h
    for (let i = 0; i < 6; i++) {
      cw = Math.max(2, cw >> 1)
      ch = Math.max(2, ch >> 1)
      this.chain.push(new WebGLRenderTarget(cw, ch, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter }))
    }
    U.uRes.value.set(w, h)
    U.uBack.value = this.back.texture
  }

  private pass(m: ShaderMaterial, to: WebGLRenderTarget | null) {
    this.tri.material = m
    this.r.setRenderTarget(to)
    this.r.render(this.scene, this.cam)
  }

  render() {
    const auto = this.r.autoClear
    this.r.autoClear = false
    let src = this.main
    this.chain.forEach((to, i) => {
      this.down.uniforms.uT!.value = src.texture
      this.down.uniforms.uPx!.value.set(1 / src.width, 1 / src.height)
      this.down.uniforms.uFirst!.value = i === 0 ? 1 : 0
      this.pass(this.down, to)
      src = to
    })
    this.final.uniforms.uWide!.value = this.chain[3]!.texture
    for (let i = this.chain.length - 1; i > 0; i--) {
      const s = this.chain[i]!
      this.up.uniforms.uT!.value = s.texture
      this.up.uniforms.uPx!.value.set(1 / s.width, 1 / s.height)
      this.up.uniforms.uK!.value = 0.92
      this.pass(this.up, this.chain[i - 1]!)
    }
    this.final.uniforms.uT!.value = this.main.texture
    this.final.uniforms.uBloom!.value = this.chain[0]!.texture
    this.final.uniforms.uStreak!.value = this.streak
    this.final.uniforms.uSpill!.value = this.spill
    this.final.uniforms.uFade!.value = this.fade
    this.pass(this.final, null)
    this.r.autoClear = auto
  }
}
