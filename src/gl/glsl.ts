/** Shared shader pieces. */

export const COMMON = /* glsl */ `
#define PI 3.14159265359
#define TAU 6.28318530718
float sat(float x){ return clamp(x,0.,1.); }
// smoothstep with edges in either order. The built-in one is undefined when they are reversed.
float ramp(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
vec2 ramp(vec2 a,vec2 b,vec2 x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
#define smoothstep ramp
float hash1(float n){ return fract(sin(n*127.1)*43758.5453); }
float hash3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){
  vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
// Smooth, cheap flow field. No textures, no derivatives.
vec3 flow(vec3 p,float t){
  return vec3(sin(p.y*1.7+t)+cos(p.z*1.3-t*.7), sin(p.z*1.5-t*.8)+cos(p.x*1.9+t*.6), sin(p.x*1.4+t*.9)+cos(p.y*1.6-t*.5))*.5;
}
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
`

/** The studio: softboxes on a dark stage. Metals and glass reflect it, so one rig lights every sculpture. */
export const STUDIO = /* glsl */ `
uniform vec3 uBg,uA,uB,uC,uKey;
uniform vec2 uTilt;
float softbox(vec3 d,vec3 n,vec3 u,vec2 s,float k){
  float z=dot(d,n); if(z<=.02) return 0.;
  vec3 r=normalize(cross(u,n)), v=cross(n,r);
  vec2 q=1.-smoothstep(s-k,s+k,abs(vec2(dot(d,r),dot(d,v))/z));
  return q.x*q.y;
}
vec3 studio(vec3 d){
  d.xz*=rot(uTilt.x*.5); d.yz*=rot(uTilt.y*.35);
  vec3 c=mix(uBg*.5,uA*.07,smoothstep(-1.,1.,d.y));
  c+=uKey*3.4*softbox(d,normalize(vec3(-.55,.75,.5)),vec3(0,0,1),vec2(.5,.26),.07);
  c+=uKey*1.1*softbox(d,normalize(vec3(.35,.1,1.)),vec3(0,1,0),vec2(.045,1.1),.03);
  c+=uA*3.*softbox(d,normalize(vec3(1.,.15,-.15)),vec3(0,1,0),vec2(.17,1.2),.06);
  c+=uB*2.2*softbox(d,normalize(vec3(-.95,-.1,-.3)),vec3(0,1,0),vec2(.1,1.5),.05);
  c+=uA*.7*softbox(d,normalize(vec3(.1,-1.,.2)),vec3(0,0,1),vec2(.9,.6),.35);
  return c;
}
`

/** Refraction of whatever stands behind, with a little dispersion. Needs uBack and uRes. */
export const GLASS = /* glsl */ `
uniform sampler2D uBack;
uniform vec2 uRes;
vec3 behind(vec3 viewN,float strength,float lod){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 o=viewN.xy*strength*vec2(uRes.y/uRes.x,1.);
  lod+=1.; return vec3(textureLod(uBack,uv-o*.95,lod).r,textureLod(uBack,uv-o,lod).g,textureLod(uBack,uv-o*1.05,lod).b);
}
`
