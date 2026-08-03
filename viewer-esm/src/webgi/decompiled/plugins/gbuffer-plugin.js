import { Color, FrontSide, GLSL1, GLSL3, UnsignedByteType, Vector2, Vector4 } from '../three.js';
import { ShaderMaterial2 } from '../materials/shader-materials.js';
import { GenericFilterPlugin } from './generic-filter-plugin.js';
import { RenderPass } from '../rendering/postprocessing.js';
import { setThreeRendererMode } from '../rendering/renderer-mode.js';

const unpackGbuffer_vert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const unpackGbuffer_frag = `#ifndef UNPACK_GBUFFER_SNIPPET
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

export const unpackGbuffer = { vertex: unpackGbuffer_vert, fragment: unpackGbuffer_frag };

const gbufferDepthVert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const gbufferDepthFrag = `
varying vec2 vUv;
uniform float cameraNear;
uniform float cameraFar;
uniform float opacity;
uniform vec3 color;
void main() {
  float d = gl_FragCoord.z;
  float linear = 2.0 * cameraNear * cameraFar / (cameraFar + cameraNear - d * 2.0 - 1.0 * (cameraFar - cameraNear));
  gl_FragColor = vec4(vec3(linear), 1.0);
}
`;

export class DepthNormalMaterial extends ShaderMaterial2 {
  constructor() {
    super({
      uniforms: {
        opacity: { value: 1.0 },
        color: { value: new Color(0xffffff) },
      },
      vertexShader: gbufferDepthVert,
      fragmentShader: gbufferDepthFrag,
    });
  }
}

const gbufferMaterialVertexShader = `#ifdef USE_ALPHAMAP
#define USE_UV 
#endif
#include <uv_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#if IS_GLSL3 > 0
out vec3 vViewPosition;
#else
varying vec3 vViewPosition;
#endif
void main(){
#include <uv_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition=-mvPosition.xyz;}`;

const gbufferMaterialFragmentShader = `#ifdef USE_ALPHAMAP
#define USE_UV 
#include <packing>
uniform float alphaTest;
#endif
#if IS_GLSL3 > 0
#ifndef gl_FragColor 
layout(location=0)out vec4 A;layout(location=1)out vec4 B;
#endif
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <alphamap_pars_fragment>
uniform vec2 cameraNearFar;uniform vec4 flags;
#if IS_GLSL3 > 0
in vec3 vViewPosition;
#else
varying vec3 vViewPosition;
#endif
vec2 pack16(float value){float f=clamp(value,0.,1.)*255.;float digitLow=fract(f);float digitHigh=floor(f)/255.;return vec2(digitHigh,digitLow);}vec2 packNormal(vec3 n){float p=sqrt(n.z*8.+8.);return vec2(n.xy/p+0.5);}float linstep(float edge0,float edge1,float value){return clamp((value-edge0)/(edge1-edge0),0.,1.);}void main(){
#glMarker mainStart
#ifdef USE_ALPHAMAP
#ifdef ALPHA_I_RGBA_PACKING
if(1.-unpackRGBAToDepth(texture2D(alphaMap,vAlphaMapUv))<alphaTest)
#else
if(texture2D(alphaMap,vAlphaMapUv).g<alphaTest)
#endif
discard;
#endif
#include <normal_fragment_begin>
#ifdef FORCED_LINEAR_DEPTH
float linearZ=float(FORCED_LINEAR_DEPTH);
#else
float linearZ=linstep(-cameraNearFar.x,-cameraNearFar.y,-vViewPosition.z);
#endif
vec2 packedZ=pack16(pow(linearZ,0.5));vec2 packedNormal=packNormal(normal);
#if IS_GLSL3 > 0
#ifndef gl_FragColor 
A=vec4(packedZ.x,packedZ.y,packedNormal.x,packedNormal.y);B=flags;
#else
gl_FragColor=vec4(packedZ.x,packedZ.y,packedNormal.x,packedNormal.y);
#endif
#else
gl_FragColor=vec4(packedZ.x,packedZ.y,packedNormal.x,packedNormal.y);
#endif
}`;

export class GBufferMaterial extends ShaderMaterial2 {
  constructor(useWebGL2 = true) {
    super({
      vertexShader: gbufferMaterialVertexShader,
      fragmentShader: gbufferMaterialFragmentShader,
      uniforms: {
        cameraNearFar: { value: new Vector2(0.1, 1000) },
        alphaMap: { value: null },
        alphaTest: { value: null },
        flags: { value: new Vector4(255, 255, 255, 255) },
      },
      defines: { IS_GLSL3: useWebGL2 ? '1' : '0' },
      glslVersion: useWebGL2 ? GLSL3 : GLSL1,
    });
    this._updaters = [];
  }

  onBeforeRender(renderer, scene, camera, geometry, object) {
    super.onBeforeRender(renderer, scene, camera, geometry, object);
    let material = object?.material;
    if (!material) return;
    Array.isArray(material) && (material = material[0]);
    this.uniforms.alphaMap.value = material.alphaMap ?? null;
    this.uniforms.alphaTest.value = !material.alphaTest || material.alphaTest < 1e-7 ? 0.001 : material.alphaTest;
    this.uniforms.flags.value.set(255, 255, 255, 255);
    this.uniforms.flags.value.z = (material.userData.matId ? material.userData.matId : 0) / 255;
    this._updaters.forEach((updater) => updater(object, this.uniforms.flags.value));
    this.uniforms.flags.value.y /= 255;
    this.uniforms.flags.value.w /= 255;
    this.uniformsNeedUpdate = true;

    let define = this.uniforms.alphaMap.value ? 1 : undefined;
    if (define !== this.defines.USE_ALPHAMAP) {
      if (define === undefined) {
        delete this.defines.USE_ALPHAMAP;
        delete this.defines.ALPHAMAP_UV;
      } else {
        this.defines.USE_ALPHAMAP = define;
        this.defines.ALPHAMAP_UV = 'uv';
      }
      this.needsUpdate = true;
    }
    define = material.userData.ALPHA_I_RGBA_PACKING ? 1 : undefined;
    if (define !== this.defines.ALPHA_I_RGBA_PACKING) {
      if (define === undefined) delete this.defines.ALPHA_I_RGBA_PACKING;
      else this.defines.ALPHA_I_RGBA_PACKING = define;
      this.needsUpdate = true;
    }
    define = material.userData.forcedLinearDepth ?? undefined;
    if (define !== this.defines.FORCED_LINEAR_DEPTH) {
      if (define === undefined) delete this.defines.FORCED_LINEAR_DEPTH;
      else this.defines.FORCED_LINEAR_DEPTH = define;
      this.needsUpdate = true;
    }
    this.side = material.side ?? FrontSide;
  }

  addGBufferUpdater(updater) {
    this._updaters.push(updater);
  }

  removeGBufferUpdater(updater) {
    const index = this._updaters.indexOf(updater);
    if (index !== -1) this._updaters.splice(index, 1);
  }
}

export class GBufferRenderPass extends RenderPass {
  constructor(target, overrideMaterial, clearColor = new Color(1, 1, 1), clearAlpha = 1) {
    super(undefined, undefined, overrideMaterial, clearColor, clearAlpha);
    this.target = target;
    this._transparentMats = new Set();
    this._transmissiveMats = new Set();
  }

  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    const prevTarget = renderer.getRenderTarget();
    const prevCubeFace = renderer.getActiveCubeFace();
    const prevMipmapLevel = renderer.getActiveMipmapLevel();

    this.scene?.traverse(({ material }) => {
      if (!material) return;
      if ((material.transparent && material.userData.renderToDepth) || (!material.transparent && material.transmission === 0 && material.userData.renderToDepth === false)) {
        this._transparentMats.add(material);
        material.transparent = !material.transparent;
      }
      if (Math.abs(material.transmission || 0) > 0 && material.userData.renderToDepth) {
        this._transmissiveMats.add([material, material.transmission]);
        material.transmission = 0;
      }
    });

    setThreeRendererMode(renderer, {
      shadowMapRender: false,
      backgroundRender: false,
      opaqueRender: true,
      transparentRender: false,
      transmissionRender: false,
      mainRenderPass: false,
    }, () => super.render(renderer, writeBuffer, this.target, deltaTime, maskActive));

    this._transparentMats.forEach((mat) => { mat.transparent = !mat.transparent; });
    this._transparentMats.clear();
    this._transmissiveMats.forEach(([mat, transmission]) => { mat.transmission = transmission; });
    this._transmissiveMats.clear();

    renderer.setRenderTarget(prevTarget, prevCubeFace, prevMipmapLevel);
  }
}

export class GBufferPlugin extends GenericFilterPlugin {
  get material() { return this._material; }

  constructor(renderFlagsBuffer = true) {
    super();
    this.renderFlagsBuffer = renderFlagsBuffer;
    this.passId = 'gbuffer';
    this._beforeFilters = ['render'];
    this._afterFilters = [];
    this._requiredFilters = ['render'];
    this._gbufferTextures = [];
  }

  passCtor(viewer) {
    const useWebGL2 = this._viewer?.renderer.isWebGL2 && this.renderFlagsBuffer;
    const target = viewer.renderer.createTarget({
      depthBuffer: true,
      samples: this._viewer?.renderer.composerTarget.samples || 0,
      type: UnsignedByteType,
      textureCount: useWebGL2 ? 2 : 1,
    });
    if (Array.isArray(target.texture)) {
      target.texture[0].name = 'gbufferDepthNormal';
      target.texture[1].name = 'gbufferFlags';
      this._gbufferTextures = target.texture;
    } else {
      target.texture.name = 'gbufferDepthNormal';
      this._gbufferTextures.push(target.texture);
    }
    this._gbufferTarget = target;
    const debugPlugin = this._viewer?.getPluginByType('debug');
    if (debugPlugin) {
      debugPlugin.addTexture('gbuffer depth normal', () => this.getDepthNormal(), [40, 110, 300, 200]);
      if (this._gbufferTextures.length > 1) {
        debugPlugin.addTexture('gbuffer flags', () => this.getFlagsTexture(), [40, 310, 200, 100]);
      }
    }
    this._material = new GBufferMaterial(useWebGL2);
    this._material.userData.isGBufferMaterial = true;
    return new GBufferRenderPass(target, this._material);
  }

  _update(viewer) {
    if (!super._update(viewer)) return false;
    const pass = this.pass.passObject;
    const cameraModel = viewer.scene.activeCamera;
    pass.scene = viewer.scene.modelObject;
    if (cameraModel) {
      if (typeof cameraModel.updateShaderProperties === 'function') {
        cameraModel.updateShaderProperties(pass.overrideMaterial);
      } else {
        const cam = cameraModel.cameraObject;
        if (cam && pass.overrideMaterial?.uniforms?.cameraNearFar) {
          const nearFar = pass.overrideMaterial.uniforms.cameraNearFar.value;
          if (nearFar.x !== cam.near || nearFar.y !== cam.far) {
            nearFar.set(cam.near, cam.far);
            pass.overrideMaterial.uniformsNeedUpdate = true;
          }
        }
      }
      pass.camera = cameraModel.cameraObject;
    }
    return true;
  }

  getDepthNormal() {
    return this._gbufferTextures.length > 0 ? this._gbufferTextures[0] : undefined;
  }

  getFlagsTexture() {
    return this._gbufferTextures.length > 1 ? this._gbufferTextures[1] : undefined;
  }

  async onDispose(viewer) {}

  async onRemove(viewer) {
    if (this._gbufferTarget) {
      viewer.renderer.disposeTarget(this._gbufferTarget);
      this._gbufferTarget = undefined;
    }
    return super.onRemove(viewer);
  }

  getTarget() {
    return this._gbufferTarget;
  }

  getUnpackSnippet() {
    return unpackGbuffer.fragment;
  }

  updateShaderProperties(material) {
    if (material.uniforms.tNormalDepth) {
      material.uniforms.tNormalDepth.value = this.getDepthNormal() ?? undefined;
    } else {
      this._viewer?.console.warn('BaseRenderer: no uniform: tNormalDepth');
    }
    if (material.uniforms.tGBufferFlags) {
      material.uniforms.tGBufferFlags.value = this.getFlagsTexture() ?? undefined;
      const hasFlags = material.uniforms.tGBufferFlags.value ? 1 : 0;
      if (hasFlags !== material.defines.GBUFFER_HAS_FLAGS) {
        material.defines.GBUFFER_HAS_FLAGS = hasFlags;
        material.needsUpdate = true;
      }
    }
    return this;
  }

  registerGBufferUpdater(updater) {
    if (this._material) this._material.addGBufferUpdater(updater);
  }
}
GBufferPlugin.PluginType = 'GBuffer';
