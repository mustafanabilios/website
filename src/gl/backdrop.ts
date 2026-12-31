import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector2 } from 'three'
import { HUES, LAST } from '../content/palette'
import { COMMON } from './glsl'
import { U, smooth, type Frame, type Sculpture } from './shared'

/** The air: a deep radial glow behind the sculpture, slow mist, and the horizon of the last chapter. */
export class Backdrop implements Sculpture {
  readonly center = new Vector2()
  readonly mesh: Mesh
  private mat: ShaderMaterial

  constructor() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    this.mat = new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { ...U, uCenter: { value: this.center }, uEnd: { value: 0 }, uFocusHue: { value: -1 }, uGlow: { value: 1 }, uFloor: { value: -0.27 } },
      vertexShader: `void main(){ gl_Position=vec4(position.xy,1.,1.); }`,
      fragmentShader: /* glsl */ `
        uniform vec2 uRes,uCenter; uniform float uTime,uEnd,uFocusHue,uGlow,uFloor;
        uniform vec3 uBg,uA,uB,uHues[${HUES.length}];
        ${COMMON}
        vec3 hueAt(float x){ // x 0..1 across the screen, one light for each app
          vec3 c=vec3(0.); float w=0.;
          for(int i=0;i<${HUES.length};i++){ float k=exp(-pow((x-(float(i)+.5)/${HUES.length}.)*${(HUES.length * 1.24).toFixed(2)},2.)); c+=uHues[i]*k*(abs(uFocusHue-float(i))<.5?2.2:1.); w+=k; }
          return c/max(w,.35);
        }
        void main(){
          vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
          vec2 q=p-uCenter;
          float d=length(q*vec2(1.,1.08));
          float mist=vnoise(vec3(p*2.1+vec2(uTime*.018,0.),uTime*.03))*.6+vnoise(vec3(p*5.2-vec2(0.,uTime*.02),uTime*.05+7.))*.4;
          vec3 c=uBg;
          float calm=1.-uEnd*.85; vec3 g=uA*vec3(1.,.80,1.); // deep amber turns olive, so lean it warm
          c+=g*.040*exp(-d*d*7.5)*(.55+.9*mist)*calm*uGlow;
          c+=g*.012*exp(-d*d*1.7)*(.4+1.2*mist)*calm*uGlow;
          c*=1.-.45*smoothstep(.45,1.25,length(p*vec2(.8,1.)))*calm;
          if(uEnd>.001){
            float R=8.; float h=length(p-vec2(0.,uFloor-R))-R; // the limb of a planet
            float x=gl_FragCoord.x/uRes.x;
            vec3 hue=hueAt(x);
            float line=exp(-abs(h)*190.)*1.1+exp(-abs(h)*46.)*.26;
            float air=h>0.?exp(-h*8.)*.17+exp(-h*2.4)*.030:exp(h*24.)*.07;
            vec3 end=uBg+hue*(line+air*(.75+.5*mist))*smoothstep(0.,.18,x)*smoothstep(1.,.82,x)*.9;
            end=mix(end,uBg*.55,step(h,0.)*(1.-exp(h*24.))*.9);
            c=mix(c,end,uEnd);
          }
          gl_FragColor=vec4(c,1.);
        }`,
    })
    this.mesh = new Mesh(g, this.mat)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = -1000
  }

  set hue(i: number) { this.mat.uniforms.uFocusHue!.value = i }
  set floor(y: number) { this.mat.uniforms.uFloor!.value = y }

  update(f: Frame) {
    this.mat.uniforms.uEnd!.value = smooth(LAST - 0.85, LAST - 0.05, f.t)
    this.mat.uniforms.uGlow!.value = f.intro * (0.5 + 0.5 * smooth(0.2, 0.8, f.t)) // the signature stands on near black
  }
}
