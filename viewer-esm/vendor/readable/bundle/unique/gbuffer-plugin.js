/**
 * @layer unique
 * @file gbuffer-plugin.js
 * @size 2433 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/gbuffer.js
 */

/** G-Buffer 深度/法线顶点着色器（bundle: depthNormalVert） */
const depthNormalVert = `#define DEPTH_NORMAL
#if IS_GLSL3 > 0
out vec3 vViewPosition;
#else
varying vec3 vViewPosition;
#endif
#ifdef USE_ALPHAMAP
#define USE_UV
#endif
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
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

/** G-Buffer 深度/法线/曲率片元着色器（bundle: depthNormalFrag） */
const depthNormalFrag = `#define DEPTH_NORMAL
#if IS_GLSL3 > 0
in vec3 vViewPosition;
#else
varying vec3 vViewPosition;
#endif
#ifdef USE_ALPHAMAP
#define USE_UV
#include <packing>
#endif
#if IS_GLSL3 > 0
#ifndef gl_FragColor
layout(location=0)out vec4 A;layout(location=1)out vec4 B;
#endif
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
uniform vec2 cameraNearFar;uniform vec4 flags;
vec2 pack16(float value){float f=clamp(value,0.,1.)*255.;float digitLow=fract(f);float digitHigh=floor(f)/255.;return vec2(digitHigh,digitLow);}
vec2 packNormal(vec3 n){float p=sqrt(n.z*8.+8.);return vec2(n.xy/p+0.5);}
float linstep(float edge0,float edge1,float value){return clamp((value-edge0)/(edge1-edge0),0.,1.);}
float getSSCurvature(in vec3 normal){vec3 n=normalize(normal);vec3 dx=dFdx(n);vec3 dy=dFdy(n);vec3 xneg=n-dx;vec3 xpos=n+dx;vec3 yneg=n-dy;vec3 ypos=n+dy;float curvature=(cross(xneg,xpos).y-cross(yneg,ypos).x);return curvature;}
void main(){
#glMarker mainStart
#include <clipping_planes_fragment>
vec4 diffuseColor=vec4(1.);
#include <map_fragment>
#ifdef USE_ALPHAMAP
float alphaMapValue=
#ifdef ALPHA_I_RGBA_PACKING
1.-unpackRGBAToDepth(texture2D(alphaMap,vAlphaMapUv));
#else
texture2D(alphaMap,vAlphaMapUv).g;
#endif
#if defined(INVERSE_ALPHAMAP) && INVERSE_ALPHAMAP >= 1
diffuseColor.a*=1.-alphaMapValue;
#else
diffuseColor.a*=alphaMapValue;
#endif
#endif
#include <alphatest_fragment>
#include <logdepthbuf_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#ifdef FORCED_LINEAR_DEPTH
float linearZ=float(FORCED_LINEAR_DEPTH);
#else
float linearZ=linstep(-cameraNearFar.x,-cameraNearFar.y,-vViewPosition.z);
#endif
vec2 packedZ=pack16(pow(max(0.,linearZ),0.5));vec2 packedNormal=packNormal(normal);
#if IS_GLSL3 > 0
#ifndef gl_FragColor
A=vec4(packedZ.x,packedZ.y,packedNormal.x,packedNormal.y);B=flags;B.x=getSSCurvature(normal)*0.5+0.5;
#else
gl_FragColor=vec4(packedZ.x,packedZ.y,packedNormal.x,packedNormal.y);
#endif
#else
gl_FragColor=vec4(packedZ.x,packedZ.y,packedNormal.x,packedNormal.y);
#endif
}`;

class DepthNormalMaterial extends ShaderMaterial2 {
  constructor(useWebGL2 = !0) {
    super({
      vertexShader: depthNormalVert,
      fragmentShader: depthNormalFrag,
      uniforms: three_module.UniformsUtils /* LlO */.merge([
        three_module.ShaderChunk /* fCn */.common,
        three_module.ShaderChunk.bumpmap,
        three_module.ShaderChunk.normalmap,
        three_module.ShaderChunk.displacementmap,
        {
          cameraNearFar: { value: new three_module.Vector2 /* I9Y */(.1, 1e3) },
          flags: { value: new three_module.Vector4 /* IUQ */(255, 255, 255, 255) }
        }
      ]),
      defines: { IS_GLSL3: useWebGL2 ? "1" : "0" },
      glslVersion: useWebGL2 ? three_module.GLSL3 /* Wdf */ : three_module.GLSL1 /* Wyr */
    });
    this.normalMapType = three_module.TangentSpaceNormalMap /* bI3 */;
    this.flatShading = !1;
    this._updaters = [];
  }
  onBeforeRender(renderer, scene, camera, geometry, mesh) {
    super.onBeforeRender(renderer, scene, camera, geometry, mesh);
    let mat = mesh.material;
    Array.isArray(mat) && (mat = mat[0]);
    this.uniforms.map.value = mat?.map ?? null;
    this.uniforms.map.value && renderer.materials.refreshTransformUniform(this.uniforms.map.value, this.uniforms.mapTransform);
    this.uniforms.alphaMap.value = mat?.alphaMap ?? null;
    this.uniforms.alphaMap.value && renderer.materials.refreshTransformUniform(this.uniforms.alphaMap.value, this.uniforms.alphaMapTransform);
    this.alphaTest = !mat || !mat.alphaTest || mat.alphaTest < 1e-7 ? .001 : mat.alphaTest;
    this.uniforms.alphaTest.value = this.alphaTest;
    this.uniforms.displacementMap.value = mat?.displacementMap ?? null;
    this.uniforms.displacementMap.value && renderer.materials.refreshTransformUniform(this.uniforms.displacementMap.value, this.uniforms.displacementMapTransform);
    this.uniforms.displacementScale.value = mat?.displacementScale ?? 1;
    this.uniforms.displacementBias.value = mat?.displacementBias ?? 0;
    this.uniforms.bumpMap.value = mat?.bumpMap ?? null;
    this.uniforms.bumpMap.value && renderer.materials.refreshTransformUniform(this.uniforms.bumpMap.value, this.uniforms.bumpMapTransform);
    this.uniforms.bumpScale.value = mat?.bumpScale ?? 1;
    this.uniforms.normalMap.value = mat?.normalMap ?? null;
    this.uniforms.normalMap.value && renderer.materials.refreshTransformUniform(this.uniforms.normalMap.value, this.uniforms.normalMapTransform);
    this.uniforms.normalScale.value?.copy(mat?.normalScale ?? new three_module.Vector2 /* I9Y */(1, 1));
    this.normalMapType = mat?.normalMapType ?? three_module.TangentSpaceNormalMap /* bI3 */;
    this.flatShading = mat?.flatShading ?? !1;
    this.uniforms.flags.value.set(255, 255, 255, 255);
    this.uniforms.flags.value.z = (mat?.userData.matId ?? 0) / 255;
    this._updaters.forEach(updater => updater(mesh, this.uniforms.flags.value));
    this.uniforms.flags.value.y /= 255;
    this.uniforms.flags.value.w /= 255;
    this.uniformsNeedUpdate = !0;
    let defineVal = this.uniforms.alphaMap.value ? 1 : void 0;
    defineVal !== this.defines.USE_ALPHAMAP && (
      void 0 === defineVal ? (delete this.defines.USE_ALPHAMAP, delete this.defines.ALPHAMAP_UV)
        : (this.defines.USE_ALPHAMAP = defineVal, this.defines.ALPHAMAP_UV = "uv"),
      this.needsUpdate = !0
    );
    defineVal = this.uniforms.map.value ? 1 : void 0;
    defineVal !== this.defines.USE_MAP && (
      void 0 === defineVal ? (delete this.defines.USE_MAP, delete this.defines.MAP_UV)
        : (this.defines.USE_MAP = defineVal, this.defines.MAP_UV = "uv"),
      this.needsUpdate = !0
    );
    defineVal = this.uniforms.bumpMap.value ? 1 : void 0;
    defineVal !== this.defines.USE_BUMPMAP && (
      void 0 === defineVal ? (delete this.defines.USE_BUMPMAP, delete this.defines.BUMPMAP_UV)
        : (this.defines.USE_BUMPMAP = defineVal, this.defines.BUMPMAP_UV = "uv"),
      this.needsUpdate = !0
    );
    defineVal = this.uniforms.normalMap.value ? 1 : void 0;
    defineVal !== this.defines.USE_NORMALMAP && (
      void 0 === defineVal ? (delete this.defines.USE_NORMALMAP, delete this.defines.NORMALMAP_UV)
        : (this.defines.USE_NORMALMAP = defineVal, this.defines.NORMALMAP_UV = "uv"),
      this.needsUpdate = !0
    );
    defineVal = this.uniforms.displacementMap.value ? 1 : void 0;
    defineVal !== this.defines.USE_DISPLACEMENTMAP && (
      void 0 === defineVal ? (delete this.defines.USE_DISPLACEMENTMAP, delete this.defines.DISPLACEMENTMAP_UV)
        : (this.defines.USE_DISPLACEMENTMAP = defineVal, this.defines.DISPLACEMENTMAP_UV = "uv"),
      this.needsUpdate = !0
    );
    defineVal = mat.userData.ALPHA_I_RGBA_PACKING ? 1 : void 0;
    defineVal !== this.defines.ALPHA_I_RGBA_PACKING && (
      void 0 === defineVal ? delete this.defines.ALPHA_I_RGBA_PACKING : this.defines.ALPHA_I_RGBA_PACKING = defineVal,
      this.needsUpdate = !0
    );
    defineVal = mat.userData.forcedLinearDepth ?? void 0;
    defineVal !== this.defines.FORCED_LINEAR_DEPTH && (
      void 0 === defineVal ? delete this.defines.FORCED_LINEAR_DEPTH : this.defines.FORCED_LINEAR_DEPTH = defineVal,
      this.needsUpdate = !0
    );
    this.side = mat.side ?? three_module.DoubleSide /* $EB */;
  }
  addGBufferUpdater(updater) {
    this._updaters.push(updater);
  }
  removeGBufferUpdater(updater) {
    const idx = this._updaters.indexOf(updater);
    idx !== -1 && this._updaters.splice(idx, 1);
  }
}

class GBufferRenderPass extends RenderPass {
  constructor(target, overrideMaterial, clearColor = new three_module.Color /* Q1f */(1, 1, 1), clearAlpha = 1) {
    super(void 0, void 0, overrideMaterial, clearColor, clearAlpha);
    this.target = target;
    this._transparentMats = new Set;
    this._transmissiveMats = new Set;
  }
  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    const prevTarget = renderer.getRenderTarget(),
      prevCubeFace = renderer.getActiveCubeFace(),
      prevMipmapLevel = renderer.getActiveMipmapLevel();
    this.scene?.traverse(({ material }) => {
      material && (
        (material.transparent && material.userData.renderToDepth
          || !material.transparent && 0 === material.transmission && !1 === material.userData.renderToDepth)
          && (this._transparentMats.add(material), material.transparent = !material.transparent),
        Math.abs(material.transmission || 0) > 0 && material.userData.renderToDepth
          && (this._transmissiveMats.add([material, material.transmission]), material.transmission = 0)
      );
    });
    setThreeRendererMode(renderer, {
      shadowMapRender: !1,
      backgroundRender: !1,
      opaqueRender: !0,
      transparentRender: !1,
      transmissionRender: !1,
      mainRenderPass: !1
    }, () => super.render(renderer, writeBuffer, this.target, deltaTime, maskActive));
    this._transparentMats.forEach(mat => mat.transparent = !mat.transparent);
    this._transparentMats.clear();
    this._transmissiveMats.forEach(([mat, transmission]) => mat.transmission = transmission);
    this._transmissiveMats.clear();
    renderer.setRenderTarget(prevTarget, prevCubeFace, prevMipmapLevel);
  }
}

/**
 * G-Buffer 预通道插件
 *
 * filter 链（GenericFilterPlugin.onAdded → makeFilter → registerPass）：
 *   passId:     "gbuffer"
 *   before:     ["render"]
 *   after:      []
 *   required:   ["render"]
 */
class GBufferPlugin extends GenericFilterPlugin {
  get material() {
    return this._material;
  }
  passCtor(viewer) {
    const useFlagsBuffer = this._viewer?.renderer.isWebGL2 && this.renderFlagsBuffer;
    const target = viewer.renderer.createTarget({
      depthBuffer: !0,
      samples: this._viewer?.useGBufferDepth && this._viewer.renderer.composerTarget.samples || 0,
      type: three_module.UnsignedByteType /* OUM */,
      textureCount: useFlagsBuffer ? 2 : 1,
      depthTexture: this.renderDepthTexture,
      depthTextureType: this.depthTextureType
    });
    Array.isArray(target.texture)
      ? (target.texture[0].name = "gbufferDepthNormal",
        target.texture[1].name = "gbufferFlags",
        this._gbufferTextures = target.texture)
      : (target.texture.name = "gbufferDepthNormal",
        this._gbufferTextures.push(target.texture));
    this._gbufferTarget = target;
    this._material = new DepthNormalMaterial(useFlagsBuffer);
    this._material.userData.isGBufferMaterial = !0;
    return new GBufferRenderPass(target, this._material);
  }
  _update(viewer) {
    if (!super._update(viewer)) return !1;
    const passObject = this.pass.passObject;
    passObject.scene = viewer.scene.modelObject;
    viewer.scene.renderCamera.updateShaderProperties(passObject.overrideMaterial);
    passObject.camera = viewer.scene.renderCamera.cameraObject;
    return !0;
  }
  constructor(renderFlagsBuffer = !0, renderDepthTexture = !1, depthTextureType = three_module.UnsignedIntType /* bkx */) {
    super();
    this.renderFlagsBuffer = renderFlagsBuffer;
    this.renderDepthTexture = renderDepthTexture;
    this.depthTextureType = depthTextureType;
    this.passId = "gbuffer";
    this._beforeFilters = ["render"];
    this._afterFilters = [];
    this._requiredFilters = ["render"];
    this._gbufferTextures = [];
  }
  getDepthNormal() {
    return this._gbufferTextures.length > 0 ? this._gbufferTextures[0] : void 0;
  }
  getFlagsTexture() {
    return this._gbufferTextures.length > 1 ? this._gbufferTextures[1] : void 0;
  }
  async onDispose(viewer) {}
  async onRemove(viewer) {
    this._gbufferTarget && (viewer.renderer.disposeTarget(this._gbufferTarget), this._gbufferTarget = void 0);
    return super.onRemove(viewer);
  }
  getTarget() {
    return this._gbufferTarget;
  }
  getDepthTexture() {
    return this._gbufferTarget?.depthTexture;
  }
  getUnpackSnippet() {
    return unpackGbuffer;
  }
  updateShaderProperties(material) {
    if (material.uniforms.tNormalDepth) {
      material.uniforms.tNormalDepth.value = this.getDepthNormal() ?? void 0;
    } else {
      this._viewer?.console.warn("BaseRenderer: no uniform: tNormalDepth");
    }
    if (material.uniforms.tGBufferFlags) {
      material.uniforms.tGBufferFlags.value = this.getFlagsTexture() ?? void 0;
      const hasFlags = material.uniforms.tGBufferFlags.value ? 1 : 0;
      hasFlags !== material.defines.GBUFFER_HAS_FLAGS && (
        material.defines.GBUFFER_HAS_FLAGS = hasFlags,
        material.needsUpdate = !0
      );
    }
    return this;
  }
  registerGBufferUpdater(updater) {
    this._material && this._material.addGBufferUpdater(updater);
  }
}
GBufferPlugin.PluginType = "GBuffer";
