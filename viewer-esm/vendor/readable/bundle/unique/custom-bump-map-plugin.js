/**
 * @layer unique
 * @file custom-bump-map-plugin.js
 * @size 6220 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let CustomBumpMapPlugin = class extends AViewerPlugin {
  enableCustomBump(e, t, r) {
    var n, i;
    const o = null === (n = e.materialObject) || void 0 === n ? void 0 : n.userData;
    if (!o) return !1;
    if (void 0 === o._hasCustomBump) {
      const e = o.__appliedMeshes;
      let t = !0;
      if (e)
        for (const {
            geometry: r
          }
          of e) !r || r.attributes.position && r.attributes.normal && r.attributes.uv || (t = !
          1);
      if (!t) return !1
    }
    return o._hasCustomBump = !0, o._customBumpScale = null !== (i = null != r ? r : o
        ._customBumpScale) && void 0 !== i ? i : .001, o._customBumpMap = null != t ? t : o
      ._customBumpMap, e.materialObject.needsUpdate = !0, !0
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsCustomBumpMapExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this
      .bicubicFiltering = !0, this._defines = {
        CUSTOM_BUMP_MAP_DEBUG: !1,
        CUSTOM_BUMP_MAP_BICUBIC: !0
      }, this._uniforms = {
        customBumpUvTransform: {
          value: new three_module.Matrix3 /* dwI */
        },
        customBumpScale: {
          value: .001
        },
        customBumpMap: {
          value: null
        }
      }, this.materialExtension = {
        parsFragmentSnippet: (e, t) => this.enabled && (null == t ? void 0 : t.materialObject
          .userData._hasCustomBump) ? customBumpMat : "",
        shaderExtender: (e, t, r) => {
          var n;
          this.enabled && t.materialObject.userData._hasCustomBump && (null === (n = t
            .materialObject.userData) || void 0 === n ? void 0 : n._customBumpMap) && (e
            .fragmentShader = shaderReplaceString(e.fragmentShader,
              "#glMarker beforeAccumulation",
              "\n#if defined(CUSTOM_BUMP_MAP_ENABLED) && CUSTOM_BUMP_MAP_ENABLED > 0\n    normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd_cb(), faceDirection );\n#endif\n                ", {
                prepend: !0
              }), e.vertexShader = shaderReplaceString(e.vertexShader,
              "#include <uv_pars_vertex>",
              "\n#if defined(CUSTOM_BUMP_MAP_ENABLED) && CUSTOM_BUMP_MAP_ENABLED > 0\n                varying vec2 vCustomBumpUv;\n                uniform mat3 customBumpUvTransform;\n#endif\n                ", {
                prepend: !0
              }), e.vertexShader = shaderReplaceString(e.vertexShader,
              "#include <uv_vertex>",
              "\n#if defined(CUSTOM_BUMP_MAP_ENABLED) && CUSTOM_BUMP_MAP_ENABLED > 0\n                vCustomBumpUv = ( customBumpUvTransform * vec3( uv, 1 ) ).xy;\n#endif\n                ", {
                prepend: !0
              }), e.defines.USE_UV = "")
        },
        onObjectRender: (e, t) => {
          var r;
          const n = t.materialObject.userData;
          if (!(null == n ? void 0 : n._hasCustomBump)) return;
          const i = e;
          if (!i.isMesh || !i.geometry) return;
          const o = (null === (r = n._customBumpMap) || void 0 === r ? void 0 : r.isTexture) ?
            n._customBumpMap : null;
          this._uniforms.customBumpMap.value = o, this._uniforms.customBumpScale.value = o ? n
            ._customBumpScale : 0, o && (o.updateMatrix(), this._uniforms
              .customBumpUvTransform.value.copy(o.matrix));
          let s = this.enabled && o ? 1 : 0;
          t.materialObject.defines.CUSTOM_BUMP_MAP_ENABLED !== s && (t.materialObject.defines
              .CUSTOM_BUMP_MAP_ENABLED = s, t.materialObject.needsUpdate = !0), s = +this
            ._defines.CUSTOM_BUMP_MAP_DEBUG, t.materialObject.defines
            .CUSTOM_BUMP_MAP_DEBUG !== s && (t.materialObject.defines.CUSTOM_BUMP_MAP_DEBUG =
              s, t.materialObject.needsUpdate = !0), s = +this._defines
            .CUSTOM_BUMP_MAP_BICUBIC, t.materialObject.defines.CUSTOM_BUMP_MAP_BICUBIC !==
            s && (t.materialObject.defines.CUSTOM_BUMP_MAP_BICUBIC = s, t.materialObject
              .needsUpdate = !0)
        },
        extraUniforms: {
          ...this._uniforms
        },
        computeCacheKey: e => {
          var t, r, n;
          return (this.enabled ? "1" : "0") + ((null === (t = e.materialObject.userData) ||
            void 0 === t ? void 0 : t._hasCustomBump) ? "1" : "0") + (null === (n = null ===
              (r = e.materialObject.userData) || void 0 === r ? void 0 : r._customBumpMap
              ) || void 0 === n ? void 0 : n.uuid)
        },
        isCompatible: e => e.isMeshStandardMaterial2,
        updaters: () => [],
        getUiConfig: e => {
          const t = this._viewer,
            r = this.enableCustomBump,
            n = {
              type: "folder",
              label: "CustomBumpMap",
              children: [{
                type: "checkbox",
                label: "Enabled",
                get value() {
                  return e.materialObject.userData._hasCustomBump || !1
                },
                set value(i) {
                  var o;
                  i !== e.materialObject.userData._hasCustomBump && (i ? r(e) || t
                    .alert("One or more geometries cannot be made anisotropic.") : (e
                      .materialObject.userData._hasCustomBump = !1, e.materialObject
                      .needsUpdate = !0), null === (o = n.uiRefresh) || void 0 ===
                    o || o.call(n, "postFrame", !0))
                },
                onChange: this.setDirty
              }, {
                type: "slider",
                label: "Bump Scale",
                bounds: [-1, 1],
                hidden: () => !e.materialObject.userData._hasCustomBump,
                property: [e.materialObject.userData, "_customBumpScale"],
                onChange: this.setDirty
              }, {
                type: "image",
                label: "Bump Map",
                hidden: () => !e.materialObject.userData._hasCustomBump,
                property: [e.materialObject.userData, "_customBumpMap"],
                onChange: () => {
                  e.materialObject.needsUpdate = !0, this.setDirty()
                }
              }, makeSamplerUi(e.materialObject.userData, "_customBumpMap")]
            };
          return n
        }
      }, this.setDirty = () => {
        var e, t, r;
        null === (t = (e = this.materialExtension).setDirty) || void 0 === t || t.call(e),
          null === (r = this._viewer) || void 0 === r || r.setDirty()
      }, this.enableCustomBumpSelected = () => {
        var e, t, r;
        const n = null === (r = null === (t = null === (e = this._viewer) || void 0 === e ?
            void 0 : e.getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t
          .getSelectedObject()) || void 0 === r ? void 0 : r.material;
        return "material" === (null == n ? void 0 : n.assetType) && this.enableCustomBump(n)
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
      void 0 === o || o.push(glTFMaterialsCustomBumpMapExtensionExport)
  }
  async onRemove(e) {
    var t, r, n, i, o, s, a, l, c, u, d, p;
    null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ? void 0 : t
        .materials) || void 0 === r || r.unregisterMaterialExtension(this.materialExtension),
      null === (i = null === (n = e.getPlugin(AssetManagerPlugin)) || void 0 === n ? void 0 : n
        .importer) || void 0 === i || i.removeEventListener("loaderCreate", this._loaderCreate);
    const h = null === (l = null === (a = null === (s = null === (o = e.getPlugin(
          AssetManagerPlugin)) || void 0 === o ? void 0 : o.exporter) || void 0 === s ?
        void 0 : s.getExporter("gltf", "glb")) || void 0 === a ? void 0 : a.extensions) ||
      void 0 === l ? void 0 : l.indexOf(glTFMaterialsCustomBumpMapExtensionExport);
    return void 0 !== h && -1 !== h && (null === (p = null === (d = null === (u = null === (c =
          e.getPlugin(AssetManagerPlugin)) || void 0 === c ? void 0 : c.exporter) ||
        void 0 === u ? void 0 : u.getExporter("gltf", "glb")) || void 0 === d ? void 0 : d
      .extensions) || void 0 === p || p.splice(h, 1)), super.onRemove(e)
  }
}

