/**
 * @layer unique
 * @file clearcoat-tint-plugin.js
 * @size 5860 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let ClearcoatTintPlugin = class extends AViewerPlugin {
  addClearcoatTint(e) {
    return addClearcoatTint(e.materialObject)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsClearcoatTintExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this._defines = {},
      this._uniforms = {
        ccTintColor: {
          value: new three_module.Color /* Q1f */
        },
        ccThickness: {
          value: 0
        },
        ccIor: {
          value: 0
        }
      }, this.materialExtension = {
        parsFragmentSnippet: (e, t) => {
          var r;
          return this.enabled && (null === (r = null == t ? void 0 : t.materialObject.userData
              ._clearcoatTint) || void 0 === r ? void 0 : r.enableTint) && t.materialObject
            .clearcoat > 0 ?
            "\nuniform vec3 ccTintColor;\nuniform float ccThickness;\nuniform float ccIor;\nvec3 clearcoatTint(const in float dotNV, const in float dotNL, const in float clearcoat) {\n    vec3 tint = ( ccThickness > 0. ? 1. - ccTintColor : ccTintColor); // Set thickness < 0 for glow.\n    tint = exp(tint * -(ccThickness * ((dotNL + dotNV) / max(dotNL * dotNV, 1e-3)))); // beer's law\n    return mix(vec3(1.0), tint, clearcoat);\n}\n        " :
            ""
        },
        shaderExtender: (e, t, r) => {
          var n;
          if (!(this.enabled && (null === (n = null == t ? void 0 : t.materialObject.userData
                ._clearcoatTint) || void 0 === n ? void 0 : n.enableTint) && t.materialObject
              .clearcoat > 0)) return;
          const i =
            "outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + clearcoatSpecular * material.clearcoat;",
            o =
            "float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );";
          e.fragmentShader.includes(o) && e.fragmentShader.includes(i) || console.error(
              "ClearcoatTintPlugin: shaderExtender cannot patch shader, version changed?"), e
            .fragmentShader = e.fragmentShader.replace(o,
              "\n            float dotNVcc = saturate( dot( geometryClearcoatNormal, -refract(geometryViewDir, geometryClearcoatNormal, 1./ccIor) ) );\n            "
              ), e.fragmentShader = e.fragmentShader.replace(i,
              "\n            outgoingLight *= clearcoatTint(dotNVcc, dotNVcc, material.clearcoat);\n            " +
              i), e.defines.USE_UV = ""
        },
        onObjectRender: (e, t) => {
          var r;
          const n = null === (r = t.materialObject.userData) || void 0 === r ? void 0 : r
            ._clearcoatTint;
          if (!(null == n ? void 0 : n.enableTint)) return;
          this._uniforms.ccTintColor.value.set(n.tintColor), this._uniforms.ccThickness
            .value = n.thickness, this._uniforms.ccIor.value = n.ior;
          const i = this.enabled ? 1 : 0;
          t.materialObject.defines.CLEARCOAT_TINT_ENABLED !== i && (t.materialObject.defines
            .CLEARCOAT_TINT_ENABLED = i, t.materialObject.needsUpdate = !0)
        },
        extraUniforms: {
          ...this._uniforms
        },
        computeCacheKey: e => {
          var t, r;
          return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
              .userData) || void 0 === t ? void 0 : t._clearcoatTint) || void 0 === r ?
            void 0 : r.enableTint) ? "1" : "0") + (e.materialObject.clearcoat > 0 ? "1" :
            "0")
        },
        isCompatible: e => e.isMeshStandardMaterial2,
        updaters: () => [],
        getUiConfig: e => {
          const t = this._viewer,
            r = {
              type: "folder",
              label: "ClearcoatTint",
              children: [{
                type: "checkbox",
                label: "Enabled",
                get value() {
                  var t;
                  return (null === (t = e.materialObject.userData._clearcoatTint) ||
                    void 0 === t ? void 0 : t.enableTint) || !1
                },
                set value(n) {
                  var i, o;
                  n !== (null === (i = e.materialObject.userData._clearcoatTint) ||
                    void 0 === i ? void 0 : i.enableTint) && (n ? addClearcoatTint(e
                      .materialObject) || t.alert("Cannot add clearcoat tint.") : e
                    .materialObject.userData._clearcoatTint && (e.materialObject
                      .userData._clearcoatTint.enableTint = !1, e.materialObject
                      .needsUpdate = !0), null === (o = r.uiRefresh) || void 0 ===
                    o || o.call(r, "postFrame", !0))
                },
                onChange: this.setDirty
              }, () => ({
                type: "color",
                label: "Tint color",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._clearcoatTint) ||
                    void 0 === t ? void 0 : t.enableTint)
                },
                property: [e.materialObject.userData._clearcoatTint, "tintColor"],
                onChange: this.setDirty
              }), () => ({
                type: "input",
                label: "Thickness",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._clearcoatTint) ||
                    void 0 === t ? void 0 : t.enableTint)
                },
                property: [e.materialObject.userData._clearcoatTint, "thickness"],
                onChange: this.setDirty
              }), () => ({
                type: "slider",
                bounds: [.8, 2.5],
                label: "IOR",
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._clearcoatTint) ||
                    void 0 === t ? void 0 : t.enableTint)
                },
                property: [e.materialObject.userData._clearcoatTint, "ior"],
                onChange: this.setDirty
              })]
            };
          return r
        }
      }, this.setDirty = () => {
        var e, t, r;
        null === (t = (e = this.materialExtension).setDirty) || void 0 === t || t.call(e),
          null === (r = this._viewer) || void 0 === r || r.setDirty()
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
      void 0 === o || o.push(glTFMaterialsClearcoatTintExtensionExport)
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

function addClearcoatTint(e) {
  const t = null == e ? void 0 : e.userData;
  if (!t) return !1;
  t._clearcoatTint || (t._clearcoatTint = {});
  const r = t._clearcoatTint;
  return r.enableTint = !0, void 0 === r.tintColor && (r.tintColor = 16777215), void 0 === r
    .thickness && (r.thickness = .1), void 0 === r.ior && (r.ior = 1.5), e.isMaterial && (e
      .needsUpdate = !0), !0
}
ClearcoatTintPlugin.PluginType = "ClearcoatTintPlugin", ClearcoatTintPlugin
  .CLEARCOAT_TINT_GLTF_EXTENSION = "WEBGI_materials_clearcoat_tint", ClearcoatTintPlugin_decorate([
    uiToggle("Enabled", (e => ({
      onChange: e.setDirty
    }))), serialize()
  ], ClearcoatTintPlugin.prototype, "enabled", void 0), ClearcoatTintPlugin =
  ClearcoatTintPlugin_decorate([uiFolder("ClearcoatTint Materials")], ClearcoatTintPlugin);

