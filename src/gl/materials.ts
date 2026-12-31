import { AdditiveBlending, DoubleSide, FrontSide, ShaderMaterial, type Side } from 'three'
import { COMMON, GLASS, STUDIO } from './glsl'
import { LIGHT, U } from './shared'

const VERT = /* glsl */ `
varying vec3 vN,vW,vO; varying vec2 vUv;
void main(){
  #ifdef USE_INSTANCING
    mat4 m=modelMatrix*instanceMatrix;
  #else
    mat4 m=modelMatrix;
  #endif
  vec4 w=m*vec4(position,1.); vW=w.xyz; vO=position; vUv=uv;
  vN=normalize(mat3(m)*normal);
  gl_Position=projectionMatrix*viewMatrix*w;
}`

/** Polished metal lit by the studio. `base` is its own colour, `tint` how much of the chapter accent it takes. */
export function metal(o: { base?: string; tint?: number; gain?: number; glow?: number; extra?: string; uniforms?: Record<string, { value: unknown }> } = {}) {
  return new ShaderMaterial({
    transparent: true,
    uniforms: { ...LIGHT, uTime: U.uTime, uAlpha: { value: 1 }, uGlow: { value: o.glow ?? 0 }, ...o.uniforms },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      varying vec3 vN,vW,vO; varying vec2 vUv; uniform float uTime,uAlpha,uGlow;
      ${COMMON}${STUDIO}
      ${o.uniforms ? Object.keys(o.uniforms).map((k) => `uniform float ${k};`).join('') : ''}
      void main(){
        vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N;
        float f=pow(1.-sat(dot(N,V)),5.);
        vec3 F0=mix(${o.base ?? 'vec3(.9,.88,.86)'},uA,${(o.tint ?? 0.2).toFixed(2)});
        vec3 col=studio(reflect(-V,N))*(F0+(1.-F0)*f)*${(o.gain ?? 1).toFixed(2)};
        col+=uA*uGlow;
        ${o.extra ?? ''}
        gl_FragColor=vec4(col,uAlpha);
      }`,
  })
}

/** Clear glass: bends what is behind it, reflects the studio, takes colour with depth. */
export function glass(o: { bend?: number; frost?: number; tint?: number; body?: number; coat?: number; extra?: string; side?: Side } = {}) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: o.side ?? FrontSide,
    uniforms: { ...LIGHT, uTime: U.uTime, uRes: U.uRes, uBack: U.uBack, uAlpha: { value: 1 }, uSeed: { value: 0 } },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      varying vec3 vN,vW,vO; varying vec2 vUv; uniform float uTime,uAlpha,uSeed;
      ${COMMON}${STUDIO}${GLASS}
      void main(){
        vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N;
        N=normalize(N+(vnoise(vO*2.3+uSeed)-.5)*.05+(vnoise(vO.zxy*2.1-uSeed)-.5)*vec3(.05,-.05,.0));
        float nv=sat(dot(N,V)); float f=.045+.955*pow(1.-nv,4.2);
        vec3 vn=mat3(viewMatrix)*N;
        vec3 thru=behind(vn,${(o.bend ?? 0.12).toFixed(3)},${(o.frost ?? 0).toFixed(1)});
        thru*=mix(vec3(1.),uB*1.25,${(o.tint ?? 0.25).toFixed(2)});
        vec3 rf=studio(reflect(-V,N));
        ${o.coat ? `vec3 film=.5+.5*cos(TAU*(vec3(.0,.33,.62)+nv*1.35+.1)); rf*=mix(vec3(1.),film*uB*2.4+uA*.4,${o.coat.toFixed(2)});` : ''}
        vec3 col=thru*(1.-f)+rf*(f*1.15+.05);
        col+=uA*${(o.body ?? 0.02).toFixed(3)}+uB*pow(1.-nv,3.)*.16;
        float a=1.;
        ${o.extra ?? ''}
        gl_FragColor=vec4(col,a*uAlpha);
      }`,
  })
}

/** Light itself. `body` sets `vec3 col`, which is added to the picture. */
export function light(o: { vertex?: string; body: string; uniforms?: Record<string, { value: unknown }>; decl?: string }) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    uniforms: { ...LIGHT, uTime: U.uTime, uAlpha: { value: 1 }, ...o.uniforms },
    vertexShader: o.vertex ?? VERT,
    fragmentShader: /* glsl */ `
      varying vec3 vN,vW,vO; varying vec2 vUv; uniform float uTime,uAlpha; uniform vec3 uA,uB,uC,uBg;
      ${COMMON}
      ${o.decl ?? ''}
      void main(){ vec3 col=vec3(0.); ${o.body} gl_FragColor=vec4(col*uAlpha,1.); }`,
  })
}

/** A quad that always faces the camera. */
export const BILLBOARD = /* glsl */ `
varying vec3 vN,vW,vO; varying vec2 vUv; uniform vec2 uSize;
void main(){
  vUv=uv; vO=position; vN=vec3(0.,0.,1.);
  float s=length(modelMatrix[0].xyz);
  vec4 c=viewMatrix*vec4(modelMatrix[3].xyz,1.); c.xy+=position.xy*uSize*s; vW=c.xyz;
  gl_Position=projectionMatrix*c;
}`
