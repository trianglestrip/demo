/**
 * @layer unique
 * @file gltf-material-variants-plugin.js
 * @size 3387 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class GLTFKHRMaterialVariantsPlugin extends AViewerPlugin {
  constructor() {
    super(), this.enabled = !0, this.toJSON = void 0, this.dependencies = [AssetManagerPlugin],
      this.variants = {}, this.selectedVariant = "", this._objectAdded = e => {
        var t, r;
        const n = e.object;
        "model" === (null == n ? void 0 : n.assetType) && n.modelObject && this._viewer && (n
          .modelObject.traverse((e => {
            var t, r, n, i, o;
            if (e.userData._variantMaterials)
              for (const i of Object.values(e.userData._variantMaterials))(null == i ?
                void 0 : i.material) && (i.material = (null === (n = null === (r =
                  null === (t = this._viewer) || void 0 === t ? void 0 : t
                  .getManager()) || void 0 === r ? void 0 : r.materials) || void 0 ===
                n ? void 0 : n.processMaterial(i.material, {})) || i.material);
            const s = null === (o = null === (i = e.userData) || void 0 === i ? void 0 : i
              .__importData) || void 0 === o ? void 0 : o[khrMaterialsVariantsGLTF];
            if (!s) return;
            const a = s.names || [];
            for (const t of a) this.variants[t] || (this.variants[t] = []), this.variants[t]
              .push(e);
            delete e.userData.__importData[khrMaterialsVariantsGLTF]
          })), null === (r = (t = this.uiConfig).uiRefresh) || void 0 === r || r.call(t))
      }, this.uiConfig = {
        type: "folder",
        label: "KHR Material Variants",
        children: [() => ({
          children: [null, ...Object.keys(this.variants)].map((e => e ? {
            label: e
          } : {
            label: "none",
            value: ""
          })),
          type: "dropdown",
          label: "Variant",
          property: [this, "selectedVariant"]
        })]
      }, this._loaderCreate = this._loaderCreate.bind(this)
  }
  async onAdded(e) {
    var t, r, n, i;
    await super.onAdded(e), e.scene.addEventListener("addSceneObject", this._objectAdded);
    const o = e.getPlugin(AssetManagerPlugin);
    null === (t = null == o ? void 0 : o.importer) || void 0 === t || t.addEventListener(
      "loaderCreate", this._loaderCreate), null === (i = null === (n = null === (r = null == o ?
        void 0 : o.exporter) || void 0 === r ? void 0 : r.getExporter("gltf", "glb")) ||
      void 0 === n ? void 0 : n.extensions) || void 0 === i || i.push(
      gltfExporterMaterialsVariantsExtensionExport)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsVariantsExtensionImport(e)))
  }
  async onRemove(e) {
    var t, r, n, i, o, s;
    e.scene.removeEventListener("addSceneObject", this._objectAdded);
    const a = e.getPlugin(AssetManagerPlugin);
    null === (t = a.importer) || void 0 === t || t.removeEventListener("loaderCreate", this
      ._loaderCreate);
    const l = null === (i = null === (n = null === (r = a.exporter) || void 0 === r ? void 0 : r
        .getExporter("gltf", "glb")) || void 0 === n ? void 0 : n.extensions) || void 0 === i ?
      void 0 : i.indexOf(gltfExporterMaterialsVariantsExtensionExport);
    return void 0 !== l && -1 !== l && (null === (s = null === (o = a.exporter.getExporter("gltf",
        "glb")) || void 0 === o ? void 0 : o.extensions) || void 0 === s || s.splice(l, 1)), this
      .variants = {}, super.onRemove(e)
  }
  _variantChanged() {
    this.applyVariant(this.selectedVariant || "", !0)
  }
  applyVariant(e, t = !1, r, n = !0) {
    if (!t && !r && this.selectedVariant === e) return;
    if (!e) return;
    r || (this.selectedVariant = e);
    const i = r ? Array.isArray(r) ? r : [r] : e ? this.variants[e] || [] : Object.values(this
      .variants).flat();
    for (const t of i) {
      const r = new Set,
        i = t => {
          var n, i;
          if (!t.userData._variantMaterials || r.has(t)) return;
          const o = e ? null === (n = t.userData._variantMaterials[e]) || void 0 === n ? void 0 :
            n.material : t.userData._originalMaterial;
          o && (t.userData._originalMaterial || (t.userData._originalMaterial = t.material),
              null === (i = null == t ? void 0 : t.setMaterial) || void 0 === i || i.call(t, o)),
            r.add(t)
        };
      n ? t.traverse(i) : i(t)
    }
  }
}
GLTFKHRMaterialVariantsPlugin.PluginType = "GLTFKHRMaterialVariantsPlugin",
  GLTFKHRMaterialVariantsPlugin_decorate([I(GLTFKHRMaterialVariantsPlugin.prototype
    ._variantChanged)], GLTFKHRMaterialVariantsPlugin.prototype, "selectedVariant", void 0);

