/**
 * @layer unique
 * @file tonemap-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

var TonemapPlugin_decorate = function(e, t, r, n) {
  var i, o = arguments.length,
    s = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, r) : n;
  if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) s = Reflect.decorate(e,
    t, r, n);
  else
    for (var a = e.length - 1; a >= 0; a--)(i = e[a]) && (s = (o < 3 ? i(s) : o > 3 ? i(t, r, s) :
      i(t, r)) || s);
  return o > 3 && s && Object.defineProperty(t, r, s), s
};
const Uncharted2Tonemapping = three_module.g7M;
let TonemapExtension = class {
  constructor(e, t = !0) {
    this.depthTonemap = t, this.toneMapping = three_module.FV, this.tonemapBackground = !0, this
      .clipBackground = !1, this.exposure = 1, this.saturation = 1, this.contrast = 1, this
      .renderDepth = !1, this.enabled = !0, this._rendererState = {}, this.extraUniforms = {
        opacity: {
          value: 1
        },
        toneMappingContrast: {
          value: 1
        },
        toneMappingSaturation: {
          value: 1
        }
      }, this.parsFragmentSnippet = (e, t) => this.enabled ? ze`
            ${this.depthTonemap?unpackGbuffer:""}
            #define USE_DEPTH_TONEMAP ${this.depthTonemap?"1":"0"}
            uniform float opacity;
            uniform float toneMappingContrast;
            uniform float toneMappingSaturation;
            ${tonemapping}
        ` : "", this._combinedPostPlugin = e.getPlugin(CombinedPostPlugin), this._setDirty = this
      ._setDirty.bind(this), this.depthTonemap = t
  }
  shaderExtender(e, t, r) {
    this.enabled && (e.fragmentShader = shaderReplaceString(e.fragmentShader, "#glMarker",
      "\ngl_FragColor = ToneMapping(gl_FragColor);\n", {
        prepend: !0
      }))
  }
  onObjectRender(e, t, r) {
    if (!this.enabled) return;
    const {
      toneMapping: n,
      toneMappingExposure: i,
      outputColorSpace: o
    } = r;
    this._rendererState.toneMapping = n, this._rendererState.toneMappingExposure = i, this
      ._rendererState.outputColorSpace = o;
    let s = this.tonemapBackground ? "1" : "0";
    t.materialObject.defines.TONEMAP_BACKGROUND !== s && (t.materialObject.defines
        .TONEMAP_BACKGROUND = s, t.materialObject.needsUpdate = !0), s = this.clipBackground ?
      "1" : "0", t.materialObject.defines.TRANSPARENT_BACKGROUND !== s && (t.materialObject
        .defines.TRANSPARENT_BACKGROUND = s, t.materialObject.needsUpdate = !0), s = this
      .renderDepth ? "1" : "0", t.materialObject.defines.DEBUG_DEPTH !== s && (t.materialObject
        .defines.DEBUG_DEPTH = s, t.materialObject.needsUpdate = !0), r.toneMapping = this
      .toneMapping, r.toneMappingExposure = this.exposure, r.outputColorSpace = three_module
      .er$, t.materialObject.toneMapped = !0, t.materialObject.needsUpdate = !0, this
      .extraUniforms.toneMappingContrast.value = this.contrast, this.extraUniforms
      .toneMappingSaturation.value = this.saturation
  }
  onAfterRender(e, t, r) {
    r.toneMapping = this._rendererState.toneMapping, r.toneMappingExposure = this._rendererState
      .toneMappingExposure, r.outputColorSpace = this._rendererState.outputColorSpace
  }
  getUiConfig() {
    return this.uiConfig
  }
  computeCacheKey(e) {
    return this.enabled ? "1" : "0"
  }
  isCompatible(e) {
    return !0
  }
  _setDirty() {
    this._combinedPostPlugin && (this._combinedPostPlugin.pass.dirty = !0)
  }
  setDirty() {
    var e;
    null === (e = this.__setDirty) || void 0 === e || e.call(this), this._setDirty()
  }
};
TonemapExtension.PluginType = "Tonemap", TonemapPlugin_decorate([uiDropdown("Mode", [
    ["Linear", three_module.kyO],
    ["Reinhard", three_module.Mjd],
    ["Cineon", three_module.nNL],
    ["ACESFilmic", three_module.FV],
    ["Uncharted2", Uncharted2Tonemapping],
    ["AgX", three_module.LAk]
  ].map((e => ({
    label: e[0],
    value: e[1]
  }))), {
    limitedUi: !0
  }), I(TonemapExtension.prototype._setDirty), serialize()], TonemapExtension.prototype,
  "toneMapping", void 0), TonemapPlugin_decorate([I(TonemapExtension.prototype._setDirty),
  uiToggle("Tonemap Background", {
    limitedUi: !0
  }), serialize()
], TonemapExtension.prototype, "tonemapBackground", void 0), TonemapPlugin_decorate([I(
    TonemapExtension.prototype._setDirty), uiToggle("Clip Background"), serialize()],
  TonemapExtension.prototype, "clipBackground", void 0), TonemapPlugin_decorate([I(
  TonemapExtension.prototype._setDirty), uiSlider("Exposure", [0, 2 * Math.PI], .01, {
  limitedUi: !0
}), serialize()], TonemapExtension.prototype, "exposure", void 0), TonemapPlugin_decorate([I(
  TonemapExtension.prototype._setDirty), uiSlider("Saturation", [0, 2], .01, {
  limitedUi: !0
}), serialize()], TonemapExtension.prototype, "saturation", void 0), TonemapPlugin_decorate([I(
  TonemapExtension.prototype._setDirty), uiSlider("Contrast", [0, 2], .01, {
  limitedUi: !0
}), serialize()], TonemapExtension.prototype, "contrast", void 0), TonemapPlugin_decorate([I(
    TonemapExtension.prototype._setDirty), uiToggle("Render Depth")], TonemapExtension.prototype,
  "renderDepth", void 0), TonemapExtension = TonemapPlugin_decorate([uiFolder("Tonemapping")],
  TonemapExtension);
class TonemapPlugin extends GenericExtensionPlugin {
  constructor(e = !0) {
    super(), this.depthTonemap = e, this.depthTonemap = e, this.updateGBuffer = this.updateGBuffer
      .bind(this)
  }
  fromJSON(e, t) {
    return e.pass && ((e = {
      ...e
    }).extension = {
      ...e.pass
    }, delete e.extension.enabled, delete e.pass), super.fromJSON(e, t)
  }
  async onAdded(e) {
    var t;
    await super.onAdded(e), null === (t = e.getPlugin(GBufferPlugin)) || void 0 === t || t
      .registerGBufferUpdater(this.updateGBuffer)
  }
  generateExtension(e) {
    return new TonemapExtension(e, this.depthTonemap)
  }
  get exposure() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e.exposure) &&
      void 0 !== t ? t : 1
  }
  set exposure(e) {
    this._extension && (this._extension.exposure = e, this._extension.setDirty())
  }
  get saturation() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e
      .saturation) && void 0 !== t ? t : 1
  }
  set saturation(e) {
    this._extension && (this._extension.saturation = e, this._extension.setDirty())
  }
  get contrast() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e.contrast) &&
      void 0 !== t ? t : 1
  }
  set contrast(e) {
    this._extension && (this._extension.contrast = e, this._extension.setDirty())
  }
  get toneMapping() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e
      .toneMapping) && void 0 !== t ? t : three_module.kyO
  }
  set toneMapping(e) {
    this._extension && (this._extension.toneMapping = e, this._extension.setDirty())
  }
  updateGBuffer(e, t) {
    var r, n;
    if (e instanceof three_module.eaF && (null === (r = e.material) || void 0 === r ? void 0 : r
        .userData)) {
      const r = !1 === (null === (n = e.material) || void 0 === n ? void 0 : n.userData
        .postTonemap) ? 0 : 1;
      t.w = updateBit(t.w, 1, r)
    }
  }
}
TonemapPlugin.PluginType = "Tonemap", three_module.vxI.tonemapping_pars_fragment = three_module.vxI
  .tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color;

