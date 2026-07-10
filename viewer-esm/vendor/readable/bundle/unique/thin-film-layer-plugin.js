/**
 * @layer unique
 * @file thin-film-layer-plugin.js
 * @size 5543 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let ThinFilmLayerPlugin = class extends AViewerPlugin {
  addThinFilmLayer(e) {
    return addThinFilmLayer(e.materialObject)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsThinFilmLayerExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this._defines = {},
      this._uniforms = {
        thinBaseLayerFactors: {
          value: new three_module.Vector4 /* IUQ */
        },
        thinNoiseLayerFactors: {
          value: new three_module.Vector4 /* IUQ */
        },
        thinColorNoiseParams: {
          value: new three_module.Vector4 /* IUQ */
        },
        thinFilmFactor: {
          value: .8
        }
      }, this.materialExtension = {
        parsFragmentSnippet: (e, t) => {
          var r;
          return this.enabled && (null === (r = null == t ? void 0 : t.materialObject.userData
              ._thinFilmLayer) || void 0 === r ? void 0 : r.hasThinFilm) ? randomHelpers +
            "\n" + voronoise + "\n" + hsvHelpers +
            "\nuniform vec4 thinBaseLayerFactors;\nuniform vec4 thinNoiseLayerFactors;\nuniform vec4 thinColorNoiseParams;\nuniform float thinFilmFactor;\n        " :
            ""
        },
        shaderExtender: (e, t, r) => {
          var n;
          if (!this.enabled || !(null === (n = t.materialObject.userData._thinFilmLayer) ||
              void 0 === n ? void 0 : n.hasThinFilm)) return;
          const i = "#glMarker beforeAccumulation";
          e.fragmentShader = e.fragmentShader.replace(i, thinFilmLayer + i), e.defines
            .USE_UV = ""
        },
        onObjectRender: (e, t) => {
          var r;
          const n = null === (r = t.materialObject.userData) || void 0 === r ? void 0 : r
            ._thinFilmLayer;
          if (!(null == n ? void 0 : n.hasThinFilm)) return;
          this._uniforms.thinBaseLayerFactors.value.fromArray(n.baseLayerFactors), this
            ._uniforms.thinNoiseLayerFactors.value.fromArray(n.noiseLayerFactors), this
            ._uniforms.thinColorNoiseParams.value.fromArray(n.colorNoiseParams), this
            ._uniforms.thinFilmFactor.value = n.filmFactor;
          const i = this.enabled ? 1 : 0;
          t.materialObject.defines.THIN_FILM_LAYER_ENABLED !== i && (t.materialObject.defines
            .THIN_FILM_LAYER_ENABLED = i, t.materialObject.needsUpdate = !0)
        },
        extraUniforms: {
          ...this._uniforms
        },
        computeCacheKey: e => {
          var t, r;
          return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
              .userData) || void 0 === t ? void 0 : t._thinFilmLayer) || void 0 === r ?
            void 0 : r.hasThinFilm) ? "1" : "0")
        },
        isCompatible: e => e.isMeshStandardMaterial2 || e.isDiamondMaterial,
        updaters: () => [],
        getUiConfig: e => {
          const t = this._viewer,
            r = {
              type: "folder",
              label: "ThinFilmLayer",
              children: [{
                type: "checkbox",
                label: "Enabled",
                get value() {
                  var t;
                  return (null === (t = e.materialObject.userData._thinFilmLayer) ||
                    void 0 === t ? void 0 : t.hasThinFilm) || !1
                },
                set value(n) {
                  var i, o;
                  n !== (null === (i = e.materialObject.userData._thinFilmLayer) ||
                    void 0 === i ? void 0 : i.hasThinFilm) && (n ? addThinFilmLayer(e
                      .materialObject) || t.alert("Cannot add thin film.") : e
                    .materialObject.userData._thinFilmLayer && (e.materialObject
                      .userData._thinFilmLayer.hasThinFilm = !1, e.materialObject
                      .needsUpdate = !0), null === (o = r.uiRefresh) || void 0 ===
                    o || o.call(r, "postFrame", !0))
                },
                onChange: this.setDirty
              }, () => ({
                type: "slider",
                bounds: [0, 1],
                label: "Intensity",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._thinFilmLayer) ||
                    void 0 === t ? void 0 : t.hasThinFilm)
                },
                property: [e.materialObject.userData._thinFilmLayer, "filmFactor"],
                onChange: this.setDirty
              }), () => ({
                type: "vec4",
                label: "Base Layer",
                bounds: [0, 1],
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._thinFilmLayer) ||
                    void 0 === t ? void 0 : t.hasThinFilm)
                },
                property: [e.materialObject.userData._thinFilmLayer,
                  "baseLayerFactors"],
                onChange: this.setDirty
              }), () => ({
                type: "vec4",
                label: "Noise Layer",
                bounds: [0, 1],
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._thinFilmLayer) ||
                    void 0 === t ? void 0 : t.hasThinFilm)
                },
                property: [e.materialObject.userData._thinFilmLayer,
                  "noiseLayerFactors"],
                onChange: this.setDirty
              }), () => ({
                type: "vec4",
                label: "Noise Params",
                bounds: [0, 1],
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._thinFilmLayer) ||
                    void 0 === t ? void 0 : t.hasThinFilm)
                },
                property: [e.materialObject.userData._thinFilmLayer,
                  "colorNoiseParams"],
                onChange: this.setDirty
              })]
            };
          return r
        }
      }, this.setDirty = () => {
        var e;
        null === (e = this._viewer) || void 0 === e || e.setDirty()
      }, this._loaderCreate = this._loaderCreate.bind(this)
  }
  async onAdded(e) {
    var t, r, n, i, o;
    await super.onAdded(e);
    const s = e.getPlugin(AssetManagerPlugin);
    null === (t = null == s ? void 0 : s.materials) || void 0 === t || t
      .registerMaterialExtension(this.materialExtension), null === (r = null == s ? void 0 : s
        .importer) || void 0 === r || r.addEventListener("loaderCreate", this._loaderCreate),
      null === (o = null === (i = null === (n = null == s ? void 0 : s.exporter) || void 0 ===
        n ? void 0 : n.getExporter("gltf", "glb")) || void 0 === i ? void 0 : i.extensions) ||
      void 0 === o || o.push(glTFMaterialsThinFilmLayerExtensionExport)
  }
  async onRemove(e) {
    var t, r, n, i;
    return null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ?
      void 0 : t.materials) || void 0 === r || r.unregisterMaterialExtension(this
      .materialExtension), null === (i = null === (n = e.getPlugin(AssetManagerPlugin)) ||
      void 0 === n ? void 0 : n.importer) || void 0 === i || i.removeEventListener(
      "loaderCreate", this._loaderCreate), super.onRemove(e)
  }
};

function addThinFilmLayer(e) {
  const t = null == e ? void 0 : e.userData;
  if (!t) return !1;
  t._thinFilmLayer || (t._thinFilmLayer = {});
  const r = t._thinFilmLayer;
  return r.hasThinFilm = !0, void 0 === r.baseLayerFactors && (r.baseLayerFactors = [.3, .6, 1,
    .9]), void 0 === r.noiseLayerFactors && (r.noiseLayerFactors = [.7, .5, .9, .7]), void 0 === r
    .colorNoiseParams && (r.colorNoiseParams = [.5, .5, .5, .7]), void 0 === r.filmFactor && (r
      .filmFactor = .3), e.isMaterial && (e.needsUpdate = !0), !0
}
ThinFilmLayerPlugin.PluginType = "ThinFilmLayerPlugin", ThinFilmLayerPlugin
  .THIN_FILM_LAYER_GLTF_EXTENSION = "WEBGI_materials_thin_film_layer", ThinFilmLayerPlugin_decorate(
    [uiToggle("Enabled", (e => ({
      onChange: e.setDirty
    }))), serialize()], ThinFilmLayerPlugin.prototype, "enabled", void 0), ThinFilmLayerPlugin =
  ThinFilmLayerPlugin_decorate([uiFolder("ThinFilmLayer Materials")], ThinFilmLayerPlugin);

