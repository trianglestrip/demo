/**
 * @layer unique
 * @file tonemap-plugin.js
 * @size 6072 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/tonemap.js
 */

/**
 * ToneMapping 片元着色器片段（CombinedPost 扩展注入）
 * bundle: var tonemapping=…；对照 chunk-202/tonemap.js parsFragmentSnippet
 */
const tonemapping = `int getToneMapBit(in int number){
#ifdef WebGL2Context
return(number/2)%2;
#else
return int(mod(floor(float(number)/2.),2.));
#endif
}vec3 TonemappingSaturation(vec3 rgb){const vec3 W=vec3(0.2125,0.7154,0.0721);vec3 intensity=vec3(dot(rgb,W));return mix(intensity,rgb,toneMappingSaturation);}vec3 TonemappingContrast(vec3 color){return(color-vec3(0.5))*toneMappingContrast+vec3(0.5);}vec4 ToneMapping(in vec4 color){vec4 outColor=opacity*color;
#if USE_DEPTH_TONEMAP > 0
bool doTonemap=getToneMapBit(getGBufferFlags(vUv).a)>0;float depth=getDepth(vUv);vec4 transparentCol=tTransparentTexelToLinear(texture2D(tTransparent,vUv));
#if TONEMAP_BACKGROUND < 1 || TRANSPARENT_BACKGROUND > 0
bool isBackground=depth>0.99&&transparentCol.a<0.001;if(isBackground)doTonemap=false;
#endif
if(doTonemap){
#endif
#if defined( TONE_MAPPING )
outColor.rgb=toneMapping(outColor.rgb);outColor.rgb=TonemappingContrast(outColor.rgb);outColor.rgb=TonemappingSaturation(outColor.rgb);
#endif
#if USE_DEPTH_TONEMAP > 0
}
#if TRANSPARENT_BACKGROUND > 0
if(isBackground)outColor.a=0.;if(depth>0.99&&transparentCol.a>=0.001)outColor.a=transparentCol.a;
#endif
if(depth<0.00001)outColor.a=0.;
#if defined(DEBUG_DEPTH) && DEBUG_DEPTH > 0
outColor.rgb=vec3(sRGBToLinear(vec4((1.-depth))).x);
#endif
#endif
return outColor;}`;

const Uncharted2Tonemapping = three_module.Uncharted2ToneMapping /* g7M */;

/**
 * Tonemap CombinedPost 扩展
 * 对照 chunk-202/tonemap.js class g
 *
 * shaderExtender: gl_FragColor = ToneMapping(gl_FragColor)
 * onObjectRender: 设置 toneMapping / exposure / defines(TONEMAP_BACKGROUND, TRANSPARENT_BACKGROUND, DEBUG_DEPTH)
 */
class TonemapExtension {
  constructor(viewer, depthTonemap = !0) {
    this.depthTonemap = depthTonemap;
    this.toneMapping = three_module.ACESFilmicToneMapping /* FV */;
    this.tonemapBackground = !0;
    this.clipBackground = !1;
    this.exposure = 1;
    this.saturation = 1;
    this.contrast = 1;
    this.renderDepth = !1;
    this.enabled = !0;
    this._rendererState = {};
    this.extraUniforms = {
      opacity: { value: 1 },
      toneMappingContrast: { value: 1 },
      toneMappingSaturation: { value: 1 }
    };
    this.parsFragmentSnippet = (material, defines) => this.enabled ? ze`
            ${this.depthTonemap ? unpackGbuffer : ""}
            #define USE_DEPTH_TONEMAP ${this.depthTonemap ? "1" : "0"}
            uniform float opacity;
            uniform float toneMappingContrast;
            uniform float toneMappingSaturation;
            ${tonemapping}
        ` : "";
    this._combinedPostPlugin = viewer.getPlugin(CombinedPostPlugin);
    this._setDirty = this._setDirty.bind(this);
    this.depthTonemap = depthTonemap;
  }
  shaderExtender(shader, material, renderer) {
    this.enabled && (shader.fragmentShader = shaderReplaceString(shader.fragmentShader, "#glMarker",
      "\ngl_FragColor = ToneMapping(gl_FragColor);\n", { prepend: !0 }));
  }
  onObjectRender(viewer, renderObject, renderer) {
    if (!this.enabled) return;
    const { toneMapping, toneMappingExposure, outputColorSpace } = renderer;
    this._rendererState.toneMapping = toneMapping;
    this._rendererState.toneMappingExposure = toneMappingExposure;
    this._rendererState.outputColorSpace = outputColorSpace;
    let defineVal = this.tonemapBackground ? "1" : "0";
    renderObject.materialObject.defines.TONEMAP_BACKGROUND !== defineVal && (
      renderObject.materialObject.defines.TONEMAP_BACKGROUND = defineVal,
      renderObject.materialObject.needsUpdate = !0
    );
    defineVal = this.clipBackground ? "1" : "0";
    renderObject.materialObject.defines.TRANSPARENT_BACKGROUND !== defineVal && (
      renderObject.materialObject.defines.TRANSPARENT_BACKGROUND = defineVal,
      renderObject.materialObject.needsUpdate = !0
    );
    defineVal = this.renderDepth ? "1" : "0";
    renderObject.materialObject.defines.DEBUG_DEPTH !== defineVal && (
      renderObject.materialObject.defines.DEBUG_DEPTH = defineVal,
      renderObject.materialObject.needsUpdate = !0
    );
    renderer.toneMapping = this.toneMapping;
    renderer.toneMappingExposure = this.exposure;
    renderer.outputColorSpace = three_module.SRGBColorSpace /* er$ */;
    renderObject.materialObject.toneMapped = !0;
    renderObject.materialObject.needsUpdate = !0;
    this.extraUniforms.toneMappingContrast.value = this.contrast;
    this.extraUniforms.toneMappingSaturation.value = this.saturation;
  }
  onAfterRender(viewer, renderObject, renderer) {
    renderer.toneMapping = this._rendererState.toneMapping;
    renderer.toneMappingExposure = this._rendererState.toneMappingExposure;
    renderer.outputColorSpace = this._rendererState.outputColorSpace;
  }
  getUiConfig() {
    return this.uiConfig;
  }
  computeCacheKey(material) {
    return this.enabled ? "1" : "0";
  }
  isCompatible(material) {
    return !0;
  }
  _setDirty() {
    this._combinedPostPlugin && (this._combinedPostPlugin.pass.dirty = !0);
  }
  setDirty() {
    this.__setDirty?.();
    this._setDirty();
  }
}
TonemapExtension.PluginType = "Tonemap";
// UI decorators on TonemapExtension:
//   toneMapping:     uiDropdown Mode [Linear, Reinhard, Cineon, ACESFilmic, Uncharted2, AgX]
//   tonemapBackground, clipBackground, exposure, saturation, contrast, renderDepth
//   uiFolder("Tonemapping")

/**
 * Tonemap 插件 — GenericExtensionPlugin 包装
 * 对照 chunk-202/tonemap.js class v
 */
class TonemapPlugin extends GenericExtensionPlugin {
  constructor(depthTonemap = !0) {
    super();
    this.depthTonemap = depthTonemap;
    this.updateGBuffer = this.updateGBuffer.bind(this);
  }
  fromJSON(json, meta) {
    if (json.pass) {
      json = { ...json };
      json.extension = { ...json.pass };
      delete json.extension.enabled;
      delete json.pass;
    }
    return super.fromJSON(json, meta);
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPlugin(GBufferPlugin)?.registerGBufferUpdater(this.updateGBuffer);
  }
  generateExtension(viewer) {
    return new TonemapExtension(viewer, this.depthTonemap);
  }
  get exposure() {
    return this._extension?.exposure ?? 1;
  }
  set exposure(value) {
    this._extension && (this._extension.exposure = value, this._extension.setDirty());
  }
  get saturation() {
    return this._extension?.saturation ?? 1;
  }
  set saturation(value) {
    this._extension && (this._extension.saturation = value, this._extension.setDirty());
  }
  get contrast() {
    return this._extension?.contrast ?? 1;
  }
  set contrast(value) {
    this._extension && (this._extension.contrast = value, this._extension.setDirty());
  }
  get toneMapping() {
    return this._extension?.toneMapping ?? three_module.LinearToneMapping /* kyO */;
  }
  set toneMapping(value) {
    this._extension && (this._extension.toneMapping = value, this._extension.setDirty());
  }
  updateGBuffer(mesh, flags) {
    if (mesh instanceof three_module.Mesh /* eaF */ && mesh.material?.userData) {
      const bit = mesh.material.userData.postTonemap === !1 ? 0 : 1;
      flags.w = updateBit(flags.w, 1, bit);
    }
  }
}
TonemapPlugin.PluginType = "Tonemap";

/** 注入 Uncharted2 filmic tonemapping 到 Three.js ShaderChunk */
three_module.ShaderChunk /* vxI */.tonemapping_pars_fragment = three_module.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  `

// source: http://filmicworlds.com/blog/filmic-tonemapping-operators/
#define Uncharted2Helper( x ) max( ( ( x * ( 0.15 * x + 0.10 * 0.50 ) + 0.20 * 0.02 ) / ( x * ( 0.15 * x + 0.50 ) + 0.20 * 0.30 ) ) - 0.02 / 0.30, vec3( 0.0 ) )
vec3 Uncharted2ToneMapping( vec3 color ) {

	// John Hable's filmic operator from Uncharted 2 video game
	color *= toneMappingExposure;
	return saturate( Uncharted2Helper( color ) / Uncharted2Helper( vec3( 1.0 ) ) );

}

vec3 CustomToneMapping( vec3 color ) { return Uncharted2ToneMapping( color ); }

`
);
