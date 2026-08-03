export const defaultVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const simpleCameraHelpers = `
uniform vec2 cameraNearFar;
uniform vec4 projection;
uniform vec3 cameraPositionWorld;
uniform float sceneBoundingRadius;
`;

export const basicHelpers = `
#define PI 3.14159265358979323846
#define HALF_PI 1.5707963267948966

float saturate(float x) { return clamp(x, 0.0, 1.0); }

vec4 clearBit(vec4 v, int bit) {
  float mask = 1.0 - pow(2.0, float(bit));
  return v * mask;
}

float clearBit(float v, int bit) {
  float mask = 1.0 - pow(2.0, float(bit));
  return v * mask;
}

vec4 updateBit(vec4 v, int bit, float value) {
  float mask = pow(2.0, float(bit));
  return clearBit(v, bit) + vec4(value * mask, 0.0, 0.0, 0.0);
}

float updateBit(float v, int bit, float value) {
  float mask = pow(2.0, float(bit));
  return clearBit(v, bit) + value * mask;
}

int getBloomBit(int number) {
  return (number / 4) % 2;
}
`;

export const cameraHelpers = `
#ifndef BASIC_CAMERA_HELPERS
#define BASIC_CAMERA_HELPERS 
uniform vec2 cameraNearFar;
uniform vec3 cameraPositionWorld;
uniform mat4 projection;
#ifndef THREE_PACKING_INCLUDED
#define THREE_PACKING_INCLUDED 
#include <packing>
#endif
float linstep(float edge0,float edge1,float value){return clamp((value-edge0)/(edge1-edge0),0.,1.);}float depthToViewZ(const in float depth){return(depth>0.999)?-cameraNearFar.y*1000.:-mix(cameraNearFar.x,cameraNearFar.y,depth);}float viewZToDepth(const in float viewZ){return linstep(-cameraNearFar.x,-cameraNearFar.y,viewZ);}vec4 viewToScreen3(const in vec3 pos){vec4 projected=projection*vec4(pos,1.);projected.z=pos.z;projected.w=1./projected.w;projected.xyz*=projected.w;projected.xy=0.5+0.5*projected.xy;return projected;}vec3 screenToView(const in vec2 uv,const in float viewZ){vec2 uv_=2.*uv-1.;float xe=-(uv_.x+projection[2][0])*viewZ/projection[0][0];float ye=-(uv_.y+projection[2][1])*viewZ/projection[1][1];return vec3(xe,ye,viewZ);}
#endif
`;

export const randomHelpers = `
uniform float frameCount;

float interleavedGradientNoise(vec2 pos, float frame) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(pos, magic.xy / vec2(frame + 1.0, 1.0))));
}

float interleavedGradientNoise2(vec2 uv) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(uv, magic.xy)));
}
`;

export const samplePointHelpers = `
struct Ray {
  vec3 origin;
  vec3 dir;
};

struct TraceResult {
  vec3 position;
  float hit;
  float iterations;
};

float traceRay(vec3 origin, vec3 dir, float maxDist, inout vec3 state, float steps) {
  float t = state.x;
  float stepSize = maxDist / steps;
  for (float i = 0.0; i < steps; i++) {
    vec3 p = origin + dir * t;
    float d = length(p);
    if (d < t * 0.001) {
      state.z = t / maxDist;
      return 1.0;
    }
    t += stepSize * (1.0 + i * 0.1);
  }
  state.z = 1.0;
  return 0.0;
}
`;

export const unpackGbuffer = `#ifndef UNPACK_GBUFFER_SNIPPET
#define UNPACK_GBUFFER_SNIPPET 
uniform sampler2D tNormalDepth;float unpack16(vec2 value){return value.x+value.y/255.;}vec3 unpackNormal(vec2 enc){vec2 fenc=enc*4.-2.;float f=dot(fenc,fenc);float g=sqrt(1.-f/4.);return vec3(fenc*g,1.-f/2.);}float unpackDepth(vec2 uncodedDepth){float x=unpack16(uncodedDepth.xy);return x*x;}float getDepth(vec2 uv){vec4 uncodedDepth=texture2D(tNormalDepth,uv);return unpackDepth(uncodedDepth.xy);}void getDepthNormal(const in vec2 uv,out float depth,out vec3 normal){vec4 uncodedDepth=texture2D(tNormalDepth,uv);depth=unpackDepth(uncodedDepth.xy);normal=unpackNormal(uncodedDepth.zw);}vec3 getViewNormal(const in vec2 uv){return unpackNormal(texture2D(tNormalDepth,uv).zw);}
#if defined(GBUFFER_HAS_FLAGS) && GBUFFER_HAS_FLAGS == 1
uniform sampler2D tGBufferFlags;
#endif
ivec4 getGBufferFlags(const in vec2 uv){
#if defined(GBUFFER_HAS_FLAGS) && GBUFFER_HAS_FLAGS == 1
return ivec4(texture2D(tGBufferFlags,uv)*255.);
#else
return ivec4(1);
#endif
}
#endif
`;

const hdrBloomCommon = `
uniform float intensity;
uniform float opacity;
uniform vec2 tDiffuseSize;
varying vec2 vUv;
uniform float weight;

vec4 Sample(vec2 uv) {
  return min(vec4(MAX_INTENSITY, MAX_INTENSITY, MAX_INTENSITY, 1.0), tDiffuseTexelToLinear(texture2D(tDiffuse, uv)));
}

vec4 SampleBox(vec2 uv, float delta) {
  vec4 o = vec2(-delta, delta).xxyy / tDiffuseSize.xyxy;
  vec4 s = Sample(uv + o.xy) + Sample(uv + o.zy) + Sample(uv + o.xw) + Sample(uv + o.zw);
  return s * 0.25;
}

int getBloomBit(int number) {
  return (number / 4) % 2;
}
`;

export const hdrBloom = hdrBloomCommon + `
#if PASS_STEP == 0
uniform vec4 prefilter;
vec4 Prefilter(vec4 c) {
  if (getDepth(vUv) > 0.999) return vec4(0.0);
  float brightness = max(c.r, max(c.g, c.b));
  float soft = brightness + prefilter.x * (prefilter.y - 1.0);
  soft = clamp(soft, 0.0, prefilter.z);
  soft = soft * soft * prefilter.w;
  float contribution = max(soft, brightness - prefilter.x);
  contribution /= max(brightness, 0.001);
  return vec4(c.rgb * contribution, c.a);
}
#endif
void main() {
#if PASS_STEP == 0
  int doBloom = getBloomBit(int(getGBufferFlags(vUv).a));
  gl_FragColor = float(doBloom) * weight * Prefilter(SampleBox(vUv, 1.0));
  gl_FragColor.a = 1.0;
#elif PASS_STEP == 1
  gl_FragColor = weight * (SampleBox(vUv, 1.0));
  gl_FragColor.a = 1.0;
#elif PASS_STEP == 2
  gl_FragColor = (SampleBox(vUv, 0.5));
  gl_FragColor.a = 1.0;
#elif PASS_STEP == 3
  vec4 texel = tSourceTexelToLinear(texture2D(tSource, vUv));
  vec4 bloom = intensity * SampleBox(vUv, 0.5).rgba;
  float brightness = max(bloom.r, max(bloom.g, bloom.b));
  texel.rgb += bloom.rgb;
  texel.a = min(1.0, texel.a + brightness);
  gl_FragColor = texel;
#elif PASS_STEP == 4
  vec4 texel = vec4(0.0);
  texel.rgb += intensity * SampleBox(vUv, 0.5).rgb;
  texel.a = 1.0;
  gl_FragColor = texel;
#endif
#include <colorspace_fragment>
}
`;

export const computeCoCDoF = `
varying vec2 vUv;
uniform sampler2D colorTexture;
uniform vec2 nearFarBlurScale;
uniform vec2 focalDepthRange;

void main() {
  float depth = getDepth(vUv);
  float coc = (depth - focalDepthRange.x) / focalDepthRange.y;
  coc = clamp(coc, -1.0, 1.0);
  coc *= coc > 0.0 ? nearFarBlurScale.y : nearFarBlurScale.x;
  vec4 color = texture2D(colorTexture, vUv);
  gl_FragColor = vec4(color.rgb, coc * 0.5 + 0.5);
}
`;

export const expandCoCDoF = `
varying vec2 vUv;
uniform sampler2D colorTexture;
uniform vec2 colorTextureSize;
uniform vec2 direction;

void main() {
  vec2 texel = 1.0 / colorTextureSize;
  float coc = texture2D(colorTexture, vUv).a;
  float maxCoc = coc;
  for (float i = -3.0; i <= 3.0; i += 1.0) {
    vec2 uv = vUv + direction * texel * i;
    float c = texture2D(colorTexture, uv).a;
    maxCoc = max(maxCoc, c);
  }
  vec4 color = texture2D(colorTexture, vUv);
  gl_FragColor = vec4(color.rgb, maxCoc);
}
`;

export const ssaoRandomHelpers = `
float interleavedGradientNoise(vec2 pos, float frame) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(pos, magic.xy / vec2(frame + 1.0, 1.0))));
}
`;

export const ssao = `
varying vec2 vUv;
#ifndef UNPACK_GBUFFER_SNIPPET
uniform sampler2D tNormalDepth;
#endif
uniform vec2 screenSize;
uniform vec4 saoData;
uniform vec2 cameraNearFar;
uniform mat4 projection;
uniform vec4 saoBiasEpsilon;
uniform float sceneBoundingRadius;

float getSAODepth(vec2 uv) {
  vec4 uncoded = texture2D(tNormalDepth, uv);
  float x = uncoded.x + uncoded.y / 255.;
  return x * x;
}

vec3 getSAONormal(vec2 uv) {
  vec2 enc = texture2D(tNormalDepth, uv).zw;
  enc = enc * 4.0 - 2.0;
  float f = dot(enc, enc);
  float g = sqrt(1.0 - f / 4.0);
  return vec3(enc * g, 1.0 - f / 2.0);
}

void main() {
  float depth = getSAODepth(vUv);
  if (depth > 0.999) { gl_FragColor = vec4(1.0); return; }
  vec3 normal = getSAONormal(vUv);
  vec2 noiseScale = screenSize / 64.0;
  float noise = interleavedGradientNoise(gl_FragCoord.xy, frameCount);
  float ao = 1.0;
  float intensity = saoData.y;
  float radius = saoData.z;
  float bias = saoBiasEpsilon.x;
  float falloff = saoBiasEpsilon.z;
  int numSamples = int(saoData.w > 0.5 ? 11 : 8);
  for (int i = 0; i < 11; i++) {
    if (i >= numSamples) break;
    float angle = 6.2831853 * float(i) / float(numSamples) + noise;
    float dist = float(i + 1) / float(numSamples);
    vec2 offset = vec2(cos(angle), sin(angle)) * dist * radius / depth;
    vec2 uv = vUv + offset;
    float sampleDepth = getSAODepth(uv);
    if (sampleDepth > 0.999) continue;
    float diff = sampleDepth - depth;
    float atten = max(0.0, 1.0 - abs(diff) / falloff);
    ao -= atten * intensity / float(numSamples);
  }
  gl_FragColor = vec4(vec3(clamp(ao, 0.0, 1.0)), 1.0);
}
`;

export const ssaoBilateral = `
varying vec2 vUv;
uniform vec2 bilDirection;
uniform vec2 tDiffuseSize;
#ifndef UNPACK_GBUFFER_SNIPPET
uniform sampler2D tNormalDepth;
#endif

void main() {
  vec2 texel = 1.0 / tDiffuseSize;
  vec4 center = texture2D(tDiffuse, vUv);
  float centerDepth = texture2D(tNormalDepth, vUv).a;
  vec4 sum = center * 0.5;
  float total = 0.5;
  for (float i = 1.0; i <= 3.0; i += 1.0) {
    vec2 uv = vUv + bilDirection * texel * i;
    vec4 samp = texture2D(tDiffuse, uv);
    float sampDepth = texture2D(tNormalDepth, uv).a;
    float w = exp(-abs(sampDepth - centerDepth) * 10.0);
    sum += samp * w;
    total += w;
    uv = vUv - bilDirection * texel * i;
    samp = texture2D(tDiffuse, uv);
    sampDepth = texture2D(tNormalDepth, uv).a;
    w = exp(-abs(sampDepth - centerDepth) * 10.0);
    sum += samp * w;
    total += w;
  }
  gl_FragColor = sum / total;
}
`;

export const ssaoPatch = `
float ssao = texture2D(tSSAOMap, vUv).r;
totalAmbientOcclusion = min(totalAmbientOcclusion, ssao);
`;

export const ssrt = `
uniform float sceneBoundingRadius;

struct Ray {
  vec3 origin;
  vec3 dir;
};

struct HitResult {
  vec3 position;
  bool hit;
  float iterations;
};

float getSceneDepth(vec3 pos) {
  return length(pos);
}

HitResult traceScreenSpaceRay(vec3 origin, vec3 dir, float maxDist, float steps, float tolerance) {
  HitResult result;
  result.hit = false;
  result.iterations = steps;
  float t = 0.0;
  float stepSize = maxDist / steps;
  for (float i = 0.0; i < 64.0; i++) {
    if (i >= steps) break;
    vec3 p = origin + dir * t;
    float sceneDepth = getSceneDepth(p);
    float rayDepth = length(p);
    float diff = sceneDepth - rayDepth;
    if (diff > 0.0 && diff < tolerance * maxDist) {
      result.hit = true;
      result.position = p;
      result.iterations = i;
      return result;
    }
    t += stepSize * (1.0 + i * 0.05);
    if (t > maxDist) break;
  }
  result.position = origin + dir * min(t, maxDist);
  return result;
}

float traceRay(vec3 origin, vec3 dir, float maxDist, inout vec3 state, float steps) {
  float t = state.x;
  float stepSize = maxDist / steps;
  for (float i = 0.0; i < 64.0; i++) {
    if (i >= steps) break;
    vec3 p = origin + dir * t;
    float sceneDepth = getSceneDepth(p);
    float rayDepth = length(p);
    float diff = sceneDepth - rayDepth;
    if (diff > 0.0 && diff < 0.1) {
      state.z = t / maxDist;
      return 1.0;
    }
    t += stepSize * (1.0 + i * 0.05);
    if (t > maxDist) break;
  }
  state.z = 1.0;
  return 0.0;
}
`;

export const ssrtao = `
uniform float intensity;
uniform float power;
uniform float bias;
uniform float falloff;
uniform float tolerance;
uniform float objectRadius;
uniform bool autoRadius;
uniform float rayCount;
uniform vec2 screenSize;

void main() {
  vec4 color = texture2D(tDiffuse, vUv);
  gl_FragColor = color;
}
`;

export const ssreflection = `
uniform float ssrPower;
uniform float ssrIntensity;
uniform float ssrMaskFrontFactor;
uniform vec3 ssrBoost;
uniform float objectRadius;
uniform bool autoRadius;
uniform float tolerance;
uniform float stepCount;
uniform float sceneBoundingRadius;

vec3 getPosition(vec2 uv, float depth) {
  vec4 clip = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 world = inverse(projection) * clip;
  return world.xyz / world.w;
}
`;

export const ssreflectionMain = `
void main() {
  vec4 color = texture2D(tDiffuse, vUv);
  gl_FragColor = color;
}
`;

export const ssrPatch = `
vec3 ssr = texture2D(tSSRMap, vUv).rgb;
float ssrAmount = length(ssr);
reflectedLight.indirectSpecular += ssr * ssrIntensity * ssrBoost;
`;

export const giPatch = `
vec3 gi = texture2D(tSSGIMap, vUv).rgb;
totalDiffuse += gi * ssgiIntensity;
`;

export const taa = `
#include <common>
varying vec2 vUv;uniform vec2 previousRTSize;uniform mat4 lastProjectionViewMatrix;uniform mat4 currentProjectionViewMatrix;uniform mat4 inverseViewMatrix;uniform vec2 jitterSample;uniform vec2 feedBack;uniform bool firstFrame;
#if HAS_VELOCITY_BUFFER == 1
uniform sampler2D tVelocity;
#endif
vec3 find_closest_fragment_3x3(const in vec2 uv){const vec3 offset=vec3(-1.,1.,0.);vec2 texelSize=1./previousRTSize;vec3 dtr=vec3(1,1,getDepth(uv+offset.yy*texelSize));vec3 dtc=vec3(0,1,getDepth(uv+offset.zy*texelSize));vec3 dtl=vec3(-1,1,getDepth(uv+offset.xy*texelSize));vec3 dml=vec3(-1,0,getDepth(uv+offset.xz*texelSize));vec3 dmc=vec3(0,0,getDepth(uv));vec3 dmr=vec3(1,0,getDepth(uv+offset.yz*texelSize));vec3 dbl=vec3(-1,-1,getDepth(uv+offset.xx*texelSize));vec3 dbc=vec3(0,-1,getDepth(uv+offset.zx*texelSize));vec3 dbr=vec3(1,-1,getDepth(uv+offset.yx*texelSize));vec3 dmin=dtl;if(dmin.z>dtc.z)dmin=dtc;if(dmin.z>dtr.z)dmin=dtr;if(dmin.z>dml.z)dmin=dml;if(dmin.z>dmc.z)dmin=dmc;if(dmin.z>dmr.z)dmin=dmr;if(dmin.z>dbl.z)dmin=dbl;if(dmin.z>dbc.z)dmin=dbc;if(dmin.z>dbr.z)dmin=dbr;return vec3(uv+texelSize.xy*dmin.xy,dmin.z);}vec3 find_closest_fragment_5tap(const in vec2 uv){vec2 texelSize=1./previousRTSize;vec2 offset=vec2(1.,-1.);vec3 dtl=vec3(-1,1,getDepth(uv+offset.yx*texelSize));vec3 dtr=vec3(1,1,getDepth(uv+offset.xx*texelSize));vec3 dmc=vec3(0,0,getDepth(uv));vec3 dbl=vec3(-1,-1,getDepth(uv+offset.yy*texelSize));vec3 dbr=vec3(1,-1,getDepth(uv+offset.xy*texelSize));vec3 dmin=dtl;if(dmin.z>dtr.z)dmin=dtr;if(dmin.z>dmc.z)dmin=dmc;if(dmin.z>dbl.z)dmin=dbl;if(dmin.z>dbr.z)dmin=dbr;return vec3(uv+dmin.xy*texelSize,dmin.z);}vec4 clip_aabb(const in vec4 aabb_min,const in vec4 aabb_max,vec4 p){const float FLT_EPS=1e-8;vec4 p_clip=0.5*(aabb_max+aabb_min);vec4 e_clip=0.5*(aabb_max-aabb_min)+FLT_EPS;vec4 v_clip=p-p_clip;vec4 v_unit=abs(v_clip/e_clip);float ma_unit=max(v_unit.x,max(v_unit.y,v_unit.z));if(ma_unit>1.)return p_clip+v_clip/ma_unit;else return p;}
#if HAS_VELOCITY_BUFFER == 0
vec2 computeScreenSpaceVelocity(const in vec3 worldPosition){vec4 currentPositionClip=currentProjectionViewMatrix*vec4(worldPosition,1.);vec4 prevPositionClip=lastProjectionViewMatrix*vec4(worldPosition,1.);vec2 currentPositionNDC=currentPositionClip.xy/currentPositionClip.w;vec2 prevPositionNDC=prevPositionClip.xy/prevPositionClip.w;if(prevPositionNDC.x>=1.||prevPositionNDC.x<=-1.||prevPositionNDC.x>=1.||prevPositionNDC.y<=-1.){return vec2(0.);}return 0.5*(currentPositionNDC-prevPositionNDC);}
#endif
vec4 computeTAA(const in vec2 uv,const in vec2 screenSpaceVelocity,const in float feedbackScale){vec2 uvUnJitter=uv;vec4 currentColor=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter));vec4 previousColor=previousRTTexelToLinear(texture2D(previousRT,uv-screenSpaceVelocity));const vec3 offset=vec3(1.,-1.,0.);vec2 texelSize=1./previousRTSize;float texelSpeed=length(screenSpaceVelocity);vec4 tl=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.yx*texelSize));vec4 tc=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.zx*texelSize));vec4 tr=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.xx*texelSize));vec4 ml=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.yz*texelSize));vec4 mc=currentColor;vec4 mr=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.xz*texelSize));vec4 bl=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.yy*texelSize));vec4 bc=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.zy*texelSize));vec4 br=currentRTTexelToLinear(texture2D(currentRT,uvUnJitter+offset.xy*texelSize));vec4 corners=2.*(tr+bl+br+tl)-2.*mc;mc+=(mc-(corners*0.166667))*2.718282*0.3;mc=max(vec4(0.),mc);vec4 min5=min(tc,min(ml,min(mc,min(mr,bc))));vec4 max5=max(tc,max(ml,max(mc,max(mr,bc))));vec4 cmin=min(min5,min(tl,min(tr,min(bl,br))));vec4 cmax=max(min5,max(tl,max(tr,max(bl,br))));;cmin=0.5*(cmin+min5);cmax=0.5*(cmax+max5);previousColor=clip_aabb(cmin,cmax,previousColor);float lum0=luminance(currentColor.rgb);float lum1=luminance(previousColor.rgb);float unbiased_diff=abs(lum0-lum1)/max(lum0,max(lum1,0.2));float unbiased_weight=1.-unbiased_diff;float unbiased_weight_sqr=unbiased_weight*unbiased_weight;float k_feedback=mix(feedBack.x,feedBack.y,unbiased_weight_sqr);return mix(currentColor,previousColor,clamp(k_feedback*feedbackScale,0.,1.));}vec3 getWorldPositionFromViewZ(const in vec2 uv,const in float viewDepth){vec2 uv_=2.*uv-1.;float xe=-(uv_.x+projection[2][0])*viewDepth/projection[0][0];float ye=-(uv_.y+projection[2][1])*viewDepth/projection[1][1];return(inverseViewMatrix*vec4(xe,ye,viewDepth,1.)).xyz;}void main(){
#if HAS_VELOCITY_BUFFER == 0
#if QUALITY == 1
vec3 c_frag=find_closest_fragment_3x3(vUv);
#else
vec3 c_frag=find_closest_fragment_5tap(vUv);
#endif
#else
vec3 c_frag=vec3(vUv,0.);
#endif
bool bg=firstFrame;
#if BACKGROUND_TAA 
float d=c_frag.z;float edgef=min(1.,max(0.,1.-(d*100.-99.)));
#else
bg=bg||c_frag.z>0.999;
#endif
if(bg){gl_FragColor=currentRTTexelToLinear(texture2D(currentRT,vUv));}else{
#if HAS_VELOCITY_BUFFER == 0
float sampleViewZ=mix(-cameraNearFar.x,-cameraNearFar.y,c_frag.z);vec3 worldPosition=getWorldPositionFromViewZ(c_frag.xy,sampleViewZ);vec2 screenSpaceVelocity=computeScreenSpaceVelocity(worldPosition);
#else
vec2 screenSpaceVelocity=texture2D(tVelocity,c_frag.xy).xy*2.-1.;screenSpaceVelocity=sign(screenSpaceVelocity)*pow(abs(screenSpaceVelocity),vec2(4.));
#endif
#if BACKGROUND_TAA
gl_FragColor=computeTAA(vUv,screenSpaceVelocity*edgef,edgef);
#else
gl_FragColor=computeTAA(vUv,screenSpaceVelocity,1.);
#endif
}
#include <colorspace_fragment>
#ifdef DEBUG_VELOCITY
float sampleViewZ=mix(-cameraNearFar.x,-cameraNearFar.y,c_frag.z);vec3 worldPosition=getWorldPositionFromViewZ(c_frag.xy,sampleViewZ);vec2 screenSpaceVelocity=computeScreenSpaceVelocity(worldPosition);gl_FragColor=vec4(10.*length(screenSpaceVelocity),0.,0.,1.);
#endif
}
`;

export function getTexelDecoding(texName, colorSpace) {
  if (!colorSpace || colorSpace === 'srgb') return '';
  if (colorSpace === 'rgbm-16') return `
vec4 ${texName}TexelToLinear(vec4 texel) { return vec4(texel.rgb * texel.a * 16.0, 1.0); }
vec4 linearTo${texName}Texel(vec4 texel) { return texel; }
`;
  return `
vec4 ${texName}TexelToLinear(vec4 texel) { return texel; }
vec4 linearTo${texName}Texel(vec4 texel) { return texel; }
`;
}

export const poissonDiskSamples = `
vec2 poisson_disk_samples[16];
void setPds() {
  poisson_disk_samples[0]=vec2(-0.399691779231,0.728591545584);
  poisson_disk_samples[1]=vec2(-0.48622557676,-0.84016533712);
  poisson_disk_samples[2]=vec2(0.770309468987,-0.24906070432);
  poisson_disk_samples[3]=vec2(0.556596796154,0.820359876432);
  poisson_disk_samples[4]=vec2(-0.933902004071,0.0600539051593);
  poisson_disk_samples[5]=vec2(0.330144964342,0.207477293384);
  poisson_disk_samples[6]=vec2(0.289013230975,-0.686749271417);
  poisson_disk_samples[7]=vec2(-0.0832470893559,-0.187351643125);
  poisson_disk_samples[8]=vec2(-0.296314525615,0.254474834305);
  poisson_disk_samples[9]=vec2(-0.850977666059,0.484642744689);
  poisson_disk_samples[10]=vec2(0.829287915319,0.2345063545);
  poisson_disk_samples[11]=vec2(-0.773042143899,-0.543741521254);
  poisson_disk_samples[12]=vec2(0.0561133030864,0.928419742597);
  poisson_disk_samples[13]=vec2(-0.205799249508,-0.562072714492);
  poisson_disk_samples[14]=vec2(-0.526991665882,-0.193690188118);
  poisson_disk_samples[15]=vec2(-0.051789270667,-0.935374050821);
}
`;

export const seperableShadowBlur = `
#include <packing>
uniform sampler2D colorTexture;
uniform vec2 size;
uniform vec2 direction;
uniform float step;
varying vec2 vUv;
void main() {
  float sum = 0.;
  vec2 uvDelta = step * direction / size;
  sum += unpackRGBAToDepth(texture2D(colorTexture, vUv - 1. * uvDelta)) * 0.3333;
  sum += unpackRGBAToDepth(texture2D(colorTexture, vec2(vUv.x, vUv.y))) * 0.3333;
  sum += unpackRGBAToDepth(texture2D(colorTexture, vUv + 1. * uvDelta)) * 0.3333;
  gl_FragColor = packDepthToRGBA(sum);
}
`;

export function shaderReplaceString(str, search, replace) {
  return str.replace(search, replace);
}
