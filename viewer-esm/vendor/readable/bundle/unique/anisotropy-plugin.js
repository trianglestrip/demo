/**
 * @layer unique
 * @file anisotropy-plugin.js
 * @size 10682 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let AnisotropyPlugin = class extends AViewerPlugin {
  makeAnisotropic(e) {
    var t;
    const r = null === (t = e.materialObject) || void 0 === t ? void 0 : t.userData;
    if (!r) return !1;
    if (void 0 === r._isAnisotropic) {
      const e = r.__appliedMeshes;
      let t = !0;
      if (e)
        for (const {
            geometry: r
          }
          of e) !r || r.index && r.attributes.position && r.attributes.normal && r.attributes
          .uv || (t = !1), t && !r.attributes.tangent && r.computeTangents();
      if (!t) return !1
    }
    return r._isAnisotropic = !0, void 0 === r._anisotropyFactor && (r._anisotropyFactor = 1),
      void 0 === r._anisotropyNoise && (r._anisotropyNoise = 0), void 0 === r
      ._anisotropyDirectionMode && (r._anisotropyDirectionMode = "DIRECTION"), e.materialObject
      .needsUpdate = !0, !0
  }
  tryComputeTangents(e, t) {
    if (e.geometry && !e.geometry.attributes.tangent) {
      let r = !0;
      e.geometry.index && e.geometry.attributes.position && e.geometry.attributes.normal && e
        .geometry.attributes.uv || (r = !1), r ? e.geometry.computeTangents() : t.map((e => {
          var t;
          (null === (t = null == e ? void 0 : e.userData) || void 0 === t ? void 0 : t
            ._isAnisotropic) && (e.userData._isAnisotropic = !1)
        }))
    }
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsAnisotropyExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this._defines = {
      ANISOTROPY_DEBUG: !1
    }, this._uniforms = {
      anisotropyFactor: {
        value: 1
      },
      anisotropyNoise: {
        value: 1
      },
      anisotropyDirection: {
        value: 1
      },
      anisotropyDirectionMap: {
        value: null
      },
      anisotropy2MapUvTransform: {
        value: new three_module.Matrix3 /* dwI */
      },
      frameCount: {
        value: 0
      }
    }, this.materialExtension = {
      shaderExtender: (e, t, r) => {
        var n;
        if (!this.enabled || !t.materialObject.userData._isAnisotropic) return;
        const i = null === (n = t.materialObject.userData) || void 0 === n ? void 0 : n
          ._anisotropyDirectionMap,
          o = ze`
                //#if ANISOTROPY_ENABLED
                ${randomHelpers}
            ` + (i ? getTexelDecoding("anisotropyDirectionMap", i.colorSpace) : "") + "\n";
        e.fragmentShader = shaderReplaceString(e.fragmentShader, "#include <common>", o, {
            append: !0
          }), e.fragmentShader = e.fragmentShader.replace(
            "#include <lights_fragment_begin>", three_module.ShaderChunk /* vxI */.lights_fragment_begin), e
          .fragmentShader = shaderReplaceString(shaderReplaceString(e.fragmentShader,
              "IncidentLight directLight;", anisotropyTBN, {
                prepend: !0
              }),
            "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight )",
            "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight, anisotropicT, anisotropicB )", {
              replaceAll: !0
            });
        let s = shaderReplaceString(three_module.ShaderChunk /* vxI */.lights_physical_pars_fragment,
          "void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {",
          "void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight, const in vec3 anisotropicT, const in vec3 anisotropicB ) {"
          );
        s = shaderReplaceString(s,
            "vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {",
            anisotropyBsdf + "\n", {
              prepend: !0
            }), s = shaderReplaceString(s,
            "BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )",
            "BRDF_GGX_Anisotropy( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularF90, material.roughness, anisotropicT, anisotropicB )"
            ), e.fragmentShader = shaderReplaceString(e.fragmentShader,
            "#include <lights_physical_pars_fragment>", s), e.fragmentShader =
          shaderReplaceString(e.fragmentShader, "#include <normal_fragment_begin>",
            three_module.ShaderChunk /* vxI */.normal_fragment_begin), e.fragmentShader = shaderReplaceString(
            e.fragmentShader,
            "#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )",
            "#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) || defined( USE_TANGENT )"
            );
        let a = ze`
                #if defined( USE_ENVMAP )
                vec3 anisotropyBentNormal = indirectAnisotropyBentNormal(geometryNormal, geometryViewDir, material.roughness, anisotropicT, anisotropicB);
                #endif
            ` + three_module.ShaderChunk /* vxI */.lights_fragment_maps;
        a = shaderReplaceString(a, "getIBLIrradiance( geometryNormal )",
            "getIBLIrradiance( anisotropyBentNormal )"), a = shaderReplaceString(a,
            "getIBLRadiance( geometryViewDir, geometryNormal, material.roughness )",
            "getIBLRadiance( geometryViewDir, anisotropyBentNormal, material.roughness )"),
          e.fragmentShader = shaderReplaceString(e.fragmentShader,
            "#include <lights_fragment_maps>", a), e.vertexShader = shaderReplaceString(e
            .vertexShader, "#include <uv_pars_vertex>",
            "\n#if defined(ANISOTROPY_ENABLED) && ANISOTROPY_ENABLED > 0\n    varying vec2 vAnisotropy2MapUv;\n    uniform mat3 anisotropy2MapUvTransform;\n#endif\n                ", {
              prepend: !0
            }), e.vertexShader = shaderReplaceString(e.vertexShader, "#include <uv_vertex>",
            "\n#if defined(ANISOTROPY_ENABLED) && ANISOTROPY_ENABLED > 0\n    vAnisotropy2MapUv = ( anisotropy2MapUvTransform * vec3( uv, 1 ) ).xy;\n#endif\n                ", {
              prepend: !0
            }), e.defines.USE_ANISOTROPY_BRDF = "", e.defines.USE_UV = "", e
          .vertexTangents = !0
      },
      onObjectRender: (e, t) => {
        var r;
        const n = t.materialObject.userData;
        if (!(null == n ? void 0 : n._isAnisotropic)) return;
        const i = e;
        if (!i.isMesh || !i.geometry) return;
        i.geometry.attributes.tangent ? i.geometry.userData.__forceUseTangent = !0 : console
          .error(
            "WebGi AnisotropyPlugin - No tangents on the geometry, cannot use anisotropy. Make sure the tangents are computed before rendering the model. The model will render as black.",
            i), this._uniforms.anisotropyFactor.value = n._anisotropyFactor, this._uniforms
          .anisotropyNoise.value = n._anisotropyNoise, this._uniforms.anisotropyDirection
          .value = n._anisotropyDirection;
        const o = (null === (r = n._anisotropyDirectionMap) || void 0 === r ? void 0 : r
          .isTexture) ? n._anisotropyDirectionMap : null;
        this._uniforms.anisotropyDirectionMap.value = o, o && (o.updateMatrix(), this
          ._uniforms.anisotropy2MapUvTransform.value.copy(o.matrix));
        let s = this.enabled ? 1 : 0;
        t.materialObject.defines.ANISOTROPY_ENABLED !== s && (t.materialObject.defines
            .ANISOTROPY_ENABLED = s, t.materialObject.needsUpdate = !0), s = +this._defines
          .ANISOTROPY_DEBUG, t.materialObject.defines.ANISOTROPY_DEBUG !== s && (t
            .materialObject.defines.ANISOTROPY_DEBUG = s, t.materialObject.needsUpdate = !0
            ), s = n._anisotropyDirectionMode, this._uniforms.anisotropyDirectionMap
          .value || (s = "CONSTANT"), s = "DIRECTION" === s ? 2 : "ROTATION" === s ? 1 : 0,
          t.materialObject.defines.ANISOTROPY_TEX_MODE !== s && (t.materialObject.defines
            .ANISOTROPY_TEX_MODE = s, t.materialObject.needsUpdate = !0)
      },
      extraUniforms: {
        ...this._uniforms
      },
      computeCacheKey: e => {
        var t, r, n;
        return (this.enabled ? "1" : "0") + ((null === (t = e.materialObject.userData) ||
          void 0 === t ? void 0 : t._isAnisotropic) ? "1" : "0") + (null === (n = null ===
          (r = e.materialObject.userData) || void 0 === r ? void 0 : r
          ._anisotropyDirectionMap) || void 0 === n ? void 0 : n.uuid)
      },
      isCompatible: e => e.isMeshStandardMaterial2,
      updaters: () => {
        var e;
        return [null === (e = this._viewer) || void 0 === e ? void 0 : e.renderer]
      },
      getUiConfig: e => {
        const t = this._viewer,
          r = this.makeAnisotropic,
          n = {
            type: "folder",
            label: "Anisotropy",
            children: [{
              type: "checkbox",
              label: "Enabled",
              get value() {
                return e.materialObject.userData._isAnisotropic || !1
              },
              set value(i) {
                var o;
                i !== e.materialObject.userData._isAnisotropic && (i ? r(e) || t
                  .alert("One or more geometries cannot be made anisotropic.") : (e
                    .materialObject.userData._isAnisotropic = !1, e.materialObject
                    .needsUpdate = !0), null === (o = n.uiRefresh) || void 0 ===
                  o || o.call(n, "postFrame", !0))
              },
              onChange: this.setDirty
            }, {
              type: "slider",
              label: "Factor",
              bounds: [-2, 2],
              hidden: () => !e.materialObject.userData._isAnisotropic,
              property: [e.materialObject.userData, "_anisotropyFactor"],
              onChange: this.setDirty
            }, {
              type: "slider",
              label: "Noise",
              bounds: [0, 2],
              hidden: () => !e.materialObject.userData._isAnisotropic,
              property: [e.materialObject.userData, "_anisotropyNoise"],
              onChange: this.setDirty
            }, {
              type: "image",
              label: "Texture",
              hidden: () => !e.materialObject.userData._isAnisotropic,
              property: [e.materialObject.userData, "_anisotropyDirectionMap"],
              onChange: () => {
                e.materialObject.needsUpdate = !0, this.setDirty()
              }
            }, makeSamplerUi(e.materialObject.userData, "_anisotropyDirectionMap",
              "Sampler", (() => !e.materialObject.userData._isAnisotropic ||
                "CONSTANT" === e.materialObject.userData._anisotropyDirectionMode), (
              () => e.setDirty && e.setDirty())), {
              type: "dropdown",
              label: "Mode",
              hidden: () => !e.materialObject.userData._isAnisotropic,
              property: [e.materialObject.userData, "_anisotropyDirectionMode"],
              children: ["CONSTANT", "ROTATION", "DIRECTION"].map((e => ({
                label: e
              }))),
              onChange: () => {
                e.materialObject.needsUpdate = !0, this.setDirty()
              }
            }]
          };
        return n
      },
      onMaterialUpdate: e => {
        var t, r;
        (null === (t = e.userData) || void 0 === t ? void 0 : t._isAnisotropic) && (null ===
          (r = e.userData.__appliedMeshes) || void 0 === r || r.forEach((t => this
            .tryComputeTangents(t, [e]))))
      },
      onRegister: e => {
        var t, r;
        (null === (t = e.userData) || void 0 === t ? void 0 : t._isAnisotropic) && (null ===
          (r = e.userData.__appliedMeshes) || void 0 === r || r.forEach((t => this
            .tryComputeTangents(t, [e]))))
      },
      onAddToMesh: e => {
        const t = e,
          r = Array.isArray(t.material) ? t.material : [t.material];
        r.find((e => {
          var t;
          return null === (t = null == e ? void 0 : e.userData) || void 0 === t ?
            void 0 : t._isAnisotropic
        })) && this.tryComputeTangents(t, r)
      }
    }, this.setDirty = () => {
      var e, t, r;
      null === (t = (e = this.materialExtension).setDirty) || void 0 === t || t.call(e),
        null === (r = this._viewer) || void 0 === r || r.setDirty()
    }, this.makeSelectedAnisotropic = () => {
      var e, t, r;
      const n = null === (r = null === (t = null === (e = this._viewer) || void 0 === e ?
          void 0 : e.getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t
        .getSelectedObject()) || void 0 === r ? void 0 : r.material;
      return "material" === (null == n ? void 0 : n.assetType) && this.makeAnisotropic(n)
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
      void 0 === o || o.push(glTFMaterialsAnisotropyExtensionExport)
  }
  async onRemove(e) {
    var t, r, n, i;
    return null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ?
      void 0 : t.materials) || void 0 === r || r.unregisterMaterialExtension(this
      .materialExtension), null === (i = null === (n = e.getPlugin(AssetManagerPlugin)) ||
      void 0 === n ? void 0 : n.importer) || void 0 === i || i.removeEventListener(
      "loaderCreate", this._loaderCreate), super.onRemove(e)
  }
}

