import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, LineSegments, Matrix3, Points, ShaderMaterial, Vector3 } from 'three'
import { HUES, LAST } from '../content/palette'
import { COMMON } from './glsl'
import { FALL_GLSL, FOLD, OPEN, PITCH, RADIUS, ROWS } from './golden-line'
import { LINEAR } from './palette'
import { U, smooth, type Frame, type Sculpture } from './shared'

/** Shared with the solid sculptures, so dust and objects agree on where things are. */
export const NODE = new Vector3(1.4, 0.74, 0.35)

export const GROWTH_GLSL = /* glsl */ `
vec3 growth(float k,float u){ // five percentile curves, wound upward around one axis
  float a=-.9+u*7.4+k*.13; float r=.10+pow(u,.7)*(.86+k*.21);
  return vec3(cos(a)*r,-1.95+3.6*pow(u,.66)+(k-2.)*.17*u,sin(a)*r);
}`

const SHAPES = /* glsl */ `
uniform float uTime,uT,uView,uAspect,uFloor,uName,uLow; uniform float uLocal[${LAST + 1}]; uniform mat3 uRot[${LAST + 1}]; uniform vec3 uNode;
${COMMON}${GROWTH_GLSL}${FALL_GLSL}
vec3 bez(vec3 a,vec3 b,vec3 c,float u){ return mix(mix(a,b,u),mix(b,c,u),u); }
vec3 arcMid(float k){ float q=k/7.*TAU+.6; return vec3(-.35*sin(q),1.25*cos(q)*(1.+.2*sin(k*3.)),1.25*sin(q)); }
// xyz: position, w: strength. m picks the colour: 0 accent, 1 second, 2 pale.
vec4 shape(int i,vec4 r,vec3 home,out float m){
  float t=uTime; m=r.z; vec3 p=vec3(0.); float s=1.;
  if(i==0){ // gold dust hanging about the name
    float far=pow(r.w,7.); p=home*uName+flow(home*1.7+r.xyz*5.,t*.22)*(.03+far*.75); s=.10+.34*far+.10*r.x; m=r.z*1.5; }
  else if(i==1){ // files on their way into the folder
    if(r.w<.78){
      float k=floor(r.x*3.); float u=fract(r.y+t*(.050+.014*k));
      float dive=smoothstep(.74,1.,u); float a=u*5.4+k*2.094;
      float rad=(1.86+.26*sin(k*2.1+u*4.))*(1.-dive*.93);
      p=vec3(cos(a)*rad,-1.55+3.75*u-dive*1.75,sin(a)*rad*.82);
      p+=(vec3(r.z,fract(r.z*17.3),fract(r.z*41.7))-.5)*mix(.05+.26*pow(fract(r.z*7.7),3.),.05,dive);
      s=smoothstep(0.,.08,u)*smoothstep(1.,.93,u)*(1.+dive*1.3); m=1.+dive*.8;
    } else { p=normalize(r.xyz-.5)*(1.6+2.4*fract(r.y*9.7)); s=.35; }
  }
  else if(i==2){ // light, both ways, fast
    if(r.w<.72){
      float k=floor(r.x*7.); float dir=mod(k,2.)<.5?1.:-1.; float u=fract(r.y+dir*t*(.42+.38*r.z)*(.35+.65*uLocal[2]));
      p=bez(-uNode,arcMid(k),uNode,u); float w=sin(PI*u);
      p+=(vec3(fract(r.z*13.1),fract(r.z*31.7),fract(r.z*57.3))-.5)*(.03+.10*w); s=.55+w*.8; m=.6+r.z*1.2;
    } else {
      float q=r.x*TAU+t*(.5+r.z); float e=acos(2.*r.y-1.); float R=.5+.34*r.z*r.z;
      p=vec3(sin(e)*cos(q),cos(e),sin(e)*sin(q))*R+(r.w<.86?uNode:-uNode); s=.6; 
    }
  }
  else if(i==3){ // dust in a projector beam, cut to 2.39 : 1
    if(r.w<.7){
      float u=pow(fract(r.x+t*.012),.8); float w=.55+u*2.3;
      p=vec3((r.y-.5)*w*1.55,(r.z-.5)*w*.65,.7+u*4.2); p+=flow(p*.8+r.xyz*6.,t*.25)*.10;
      s=(1.-u)*1.15*smoothstep(0.,.1,u)*uLocal[3]*1.3; m=fract(r.z*7.)*2.;
    } else { float a=r.x*TAU+t*.03; float R=1.72+.07*r.y; p=vec3(cos(a)*R,sin(a)*R,.2+(r.z-.5)*.1); s=.4; }
  }
  else if(i==4){ // breath and ripples
    float br=.5+.5*sin(t*.78);
    if(r.w<.42){ float y=1.-2.*r.x; float q=r.y*TAU+t*.04; float R=sqrt(1.-y*y); p=vec3(R*cos(q),y,R*sin(q))*(1.32+.07*br+.22*pow(r.z,6.)); s=.45; m=.4+r.z; }
    else { float k=floor(r.x*6.); float R=1.62+fract((k+r.z*.05)/6.+t*.022)*1.35; float q=r.y*TAU;
      p=vec3(cos(q)*R,-.26+.04*sin(q*3.+t),sin(q)*R); s=.75*(1.-smoothstep(1.9,2.95,R))*smoothstep(1.62,1.8,R); m=fract(r.z*3.)<.35?2.:.9; }
  }
  else if(i==5){ // up the growth curves, under a night sky
    if(r.w<.6){ float k=floor(r.x*5.); float u=fract(r.y+t*.018); p=growth(k,u)+(vec3(r.z,fract(r.z*17.),fract(r.z*43.))-.5)*.05; s=smoothstep(0.,.05,u)*smoothstep(1.,.85,u)*.8; m=.2+u*1.2; }
    else { p=normalize(r.xyz-.5)*(2.4+3.*fract(r.x*7.7)); s=.55*(.5+.5*sin(t*(1.+r.z*2.)+r.y*40.)); m=2.; }
  }
  else if(i==6){ // letters come loose, fall into the gold, and rise off it as sparks
    float l=uLocal[6],fo=smoothstep(${FOLD[0]},${FOLD[1]},l),op=smoothstep(${OPEN[0]},${OPEN[1]},l);
    if(r.w<.62){
      float row=floor(r.x*${ROWS * 2 + 1}.)-${ROWS}.; float k=fall(abs(row)/${ROWS}.,fo); float loose=pow(fract(r.z*7.7),3.);
      float a=r.y*TAU+t*(.10+.06*r.z)+k*k*3.; float R=${RADIUS}+.10+loose*.75*(1.-k)+.45*sin(PI*k)*abs(row)/${ROWS}.;
      vec3 ring=vec3(sin(a)*R,row*${PITCH}*(1.-uLow*.38)*(1.-k)+(fract(r.z*17.)-.5)*.16-loose*.10*sin(t*.6+r.x*40.),cos(a)*R);
      float up=fract(r.z+t*(.05+.07*r.x)); float v=(r.y+fract(r.y*37.7+r.x)-1.); float x=v*2.5; float sway=sin(t*.8+r.x*50.)*.14*up; float tall=(1.-v*v)*(.20+1.25*pow(fract(r.x*31.),2.));
      vec3 rise=vec3(x+sway,(fract(r.z*17.)-.5)*.24+up*tall,(fract(r.z*43.)-.5)*.7);
      p=mix(ring,rise,op); p.y+=uLow*(.10+.26*(1.-op)); s=mix(mix(.34,.95,k)*(.45+.55*smoothstep(-1.,1.,cos(a))),(1.-up)*(1.-up)*smoothstep(0.,.10,up)*(.35+.6*r.x)*(1.-v*v),op); m=k>.6?1.+r.z*.35:(r.z<.6?.02:2.);
    } else { p=normalize(r.xyz-.5)*(2.1+2.8*fract(r.y*9.7)); s=.32*(.5+.5*sin(t*(.5+r.z)+r.x*40.)); m=r.z<.5?.02:2.; }
  }
  else { // settled over the horizon
    float x=(r.x-.5)*uAspect*1.05; float h=pow(r.y,5.)*.34+.002;
    h+=fract(r.z+t*.01)*.05*r.w; float R=8.;
    p=vec3(x,uFloor-R+sqrt(R*R-x*x)+h,(r.z-.5)*.02)*uView; s=(1.-r.y*r.y*.75)*.9*(.6+.4*sin(t*(1.+r.w)+r.x*60.)); m=3.;
  }
  return vec4(uRot[i]*p,s);
}
vec3 scatter(vec3 p,vec4 r,float e,float i){
  float b=sin(PI*e); b*=b;
  return p+flow(p*.85+r.xyz*2.6,uTime*.35)*b*(i<.5?1.15:.55)+normalize(p+.001)*b*(i<.5?.95:.22);
}`

export class Particles implements Sculpture {
  readonly points: Points
  readonly web: LineSegments
  readonly rot = Array.from({ length: LAST + 1 }, () => new Matrix3())
  readonly uniforms

  constructor(home: Float32Array, count: number) {
    const R = new Float32Array(count * 4).map(() => Math.random())
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(home, 3))
    g.setAttribute('aR', new BufferAttribute(R, 4))
    const col = (k: 'a' | 'b' | 'c') => LINEAR.map((p) => new Color().copy(p[k]))
    this.uniforms = {
      ...U,
      uT: { value: 0 },
      uLocal: { value: new Array<number>(LAST + 1).fill(0) },
      uRot: { value: this.rot },
      uNode: { value: NODE },
      uPx: { value: 900 },
      uDot: { value: 0.017 },
      uFocus: { value: 9 },
      uView: { value: 5.6 },
      uAspect: { value: 1.6 },
      uFloor: { value: -0.27 },
      uName: { value: 1 },
      uLow: { value: 0 },
      uShow: { value: 0 },
      uCa: { value: col('a') },
      uCb: { value: col('b') },
      uCc: { value: col('c') },
    }
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: this.uniforms,
      vertexShader: /* glsl */ `
        attribute vec4 aR; uniform float uPx,uDot,uFocus,uShow; uniform vec3 uCa[${LAST + 1}],uCb[${LAST + 1}],uCc[${LAST + 1}],uHues[${HUES.length}];
        varying vec3 vC; ${SHAPES}
        vec3 tone(int i,float m,float x){
          if(i==${LAST}) return uHues[int(clamp(x*${HUES.length}.,0.,${HUES.length - 1}.))];
          return m<1.?mix(uCa[i],uCb[i],m):mix(uCb[i],uCc[i],m-1.);
        }
        void main(){
          int i=int(min(floor(uT),${LAST - 1}.)); float f=uT-float(i);
          float d=aR.w*.34; float e=smoothstep(d,d+.66,f);
          float ma,mb; vec4 A=shape(i,aR,position,ma),B=shape(i+1,aR,position,mb);
          vec3 p=scatter(mix(A.xyz,B.xyz,e),aR,e,float(i));
          float s=mix(A.w,B.w,e)+sin(PI*e)*.35;
          vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
          float z=-mv.z; float coc=abs(z-uFocus)*.42; float k=1.+coc;
          float big=mix(.55,1.65,pow(fract(aR.x*91.7),5.));
          gl_PointSize=max(uDot*uPx*big*k/z*length(modelMatrix[0].xyz),1.2);
          vC=mix(tone(i,ma,aR.x),tone(i+1,mb,aR.x),smoothstep(.42,.58,e))*s/pow(k,1.7)*uShow*1.25;
          if(s<.004) gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vC;
        void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float a=exp(-d*d*4.2)*(1.-d*d*d); gl_FragColor=vec4(vC*a,1.); }`,
    })
    this.points = new Points(g, mat)
    this.points.frustumCulled = false
    this.web = this.weave(home)
  }

  /** The constellation between chapters 00 and 01: near neighbours, joined. */
  private weave(home: Float32Array): LineSegments {
    const n = 190
    const pts: Vector3[] = []
    for (let i = 0; i < n; i++) {
      const j = Math.floor(Math.random() * (home.length / 3)) * 3
      const v = new Vector3(home[j], home[j + 1], home[j + 2])
      pts.push(v.multiply(new Vector3(0.95, 1.5, 1)).add(new Vector3().randomDirection().multiplyScalar(0.35 + Math.random() * 1.1)))
    }
    const pos: number[] = [], seed: number[] = []
    const seen = new Set<string>()
    pts.forEach((p, i) => {
      const near = pts.map((q, j) => [p.distanceTo(q), j] as const).sort((x, y) => x[0] - y[0]).slice(1, 4)
      for (const [d, j] of near) {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`
        if (d > 0.95 || seen.has(key)) continue
        seen.add(key)
        const q = pts[j]!, k = Math.random()
        pos.push(p.x, p.y, p.z, q.x, q.y, q.z)
        seed.push(k, 0, k, 1)
      }
    })
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    g.setAttribute('aS', new BufferAttribute(new Float32Array(seed), 2))
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { ...U, uT: this.uniforms.uT, uFrom: { value: LINEAR[0]!.a }, uTo: { value: LINEAR[1]!.b } },
      vertexShader: /* glsl */ `attribute vec2 aS; uniform float uTime,uT; varying vec2 vS; varying float vK; ${COMMON}
        void main(){ vS=aS; vK=smoothstep(.12+aS.x*.12,.42,uT)*(1.-smoothstep(.62,.92-aS.x*.1,uT));
          vec3 p=position+flow(position*1.1,uTime*.35)*.16; p*=1.12-.35*smoothstep(.5,1.,uT); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: /* glsl */ `varying vec2 vS; varying float vK; uniform vec3 uFrom,uTo; uniform float uTime,uT;
        void main(){ float run=exp(-pow((fract(uTime*.35+vS.x*7.)-vS.y)*6.,2.)); vec3 c=mix(uFrom,uTo,step(vS.x*.5+.25,uT)); gl_FragColor=vec4((c*.42+(c+.35)*run*.8)*vK,1.); }`,
    })
    const l = new LineSegments(g, mat)
    l.frustumCulled = false
    return l
  }

  update(f: Frame) {
    this.uniforms.uT.value = f.t
    f.local.forEach((v, i) => (this.uniforms.uLocal.value[i] = v))
    this.uniforms.uShow.value = smooth(0.35, 1, f.intro)
    this.web.visible = f.t > 0.1 && f.t < 0.95
  }
}
