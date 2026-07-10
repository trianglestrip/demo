/**
 * @layer unique
 * @file triplanar-uv-mapping-plugin.js
 * @size 8141 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let TriplanarUVMappingPlugin = class extends AViewerPlugin {
  addTriplanarMapping(e) {
    var t;
    const r = null === (t = e.materialObject) || void 0 === t ? void 0 : t.userData;
    return !!r && (r._triplanarMapping || (r._triplanarMapping = {}), r._triplanarMapping
      .enable = !0, void 0 === r._triplanarMapping.scaleFactor && (r._triplanarMapping
        .scaleFactor = 1), void 0 === r._triplanarMapping.blendFactor && (r._triplanarMapping
        .blendFactor = 1), void 0 === r._triplanarMapping.offsetFactor && (r._triplanarMapping
        .offsetFactor = 0), e.materialObject.needsUpdate = !0, !0)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsTriplanarMappingExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this._uniforms = {
      triplanarScale: {
        value: 1
      },
      triplanarBlend: {
        value: 1
      },
      triplanarOffset: {
        value: 0
      }
    }, this.materialExtension = {
      shaderExtender: (e, t, r) => {
        var n, i;
        if (!this.enabled || !(null === (i = null === (n = t.materialObject.userData) ||
              void 0 === n ? void 0 : n._triplanarMapping) || void 0 === i ? void 0 : i
            .enable)) return;
        const o = ze`
                #ifndef USE_TRANSMISSION
                    varying vec3 vWorldPosition;
                #endif
                varying vec3 vWorldNormal;
            `;
        e.vertexShader = shaderReplaceString(e.vertexShader, "#include <common>", o, {
          prepend: !0
        });
        const s = ze`
                // same as worldpos_vertex.glsl.js but added a !
                #if !(defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0)
                vec4 worldPosition = vec4( transformed, 1.0 );
                #ifdef USE_INSTANCING
                worldPosition = instanceMatrix * worldPosition;
                #endif
                worldPosition = modelMatrix * worldPosition;
                #endif
                
                #ifndef USE_TRANSMISSION
                    vWorldPosition = worldPosition.xyz; 
                #endif
                vWorldNormal = normalize((modelMatrix * vec4(objectNormal, 0.)).xyz);
            `;
        e.vertexShader = shaderReplaceString(e.vertexShader, "#include <worldpos_vertex>",
          s, {
            append: !0
          });
        const a = ze`
                ${triplanarmapping}
                #ifndef USE_TRANSMISSION
                    varying vec3 vWorldPosition;
                #endif
                varying vec3 vWorldNormal;
            `;
        e.fragmentShader = shaderReplaceString(e.fragmentShader, "#include <common>", a, {
          prepend: !0
        });
        const l = ze`
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
`,
          c = ze`
        vec3 normal_ = normalize(vWorldNormal);
        float Hll = bumpScale * textureTriplanar( bumpMap, vWorldPosition, normal_ ).x;
        float dBx = bumpScale * textureTriplanar( bumpMap, vWorldPosition + dSTdx, normal_ ).x - Hll;
        float dBy = bumpScale * textureTriplanar( bumpMap, vWorldPosition + dSTdy, normal_ ).x - Hll;
`;
        e.fragmentShader = shaderReplaceString(e.fragmentShader,
          "#include <bumpmap_pars_fragment>", shaderReplaceString(shaderReplaceString(
            shaderReplaceString(three_module.ShaderChunk /* vxI */.bumpmap_pars_fragment, l, c),
            "vec2 dST", "vec3 dST", {
              replaceAll: !0
            }), "( vBumpMapUv )", "( vWorldPosition )", {
            replaceAll: !0
          }));
        let u = shaderReplaceString(three_module.ShaderChunk /* vxI */.map_fragment,
          "texture2D( map, vMapUv );",
          "textureTriplanar( map, vWorldPosition, normalize(vWorldNormal) );");
        e.fragmentShader = shaderReplaceString(e.fragmentShader, "#include <map_fragment>",
            u), u = shaderReplaceString(three_module.ShaderChunk /* vxI */.roughnessmap_fragment,
            "texture2D( roughnessMap, vRoughnessMapUv );",
            "textureTriplanar( roughnessMap, vWorldPosition, normalize(vWorldNormal));"), e
          .fragmentShader = shaderReplaceString(e.fragmentShader,
            "#include <roughnessmap_fragment>", u), u = shaderReplaceString(three_module.ShaderChunk /* vxI */
            .metalnessmap_fragment, "texture2D( metalnessMap, vMetalnessMapUv );",
            "textureTriplanar( metalnessMap, vWorldPosition, normalize(vWorldNormal));"), e
          .fragmentShader = shaderReplaceString(e.fragmentShader,
            "#include <metalnessmap_fragment>", u), u = shaderReplaceString(three_module.ShaderChunk /* vxI */
            .normal_fragment_maps,
            "vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;",
            "vec3 mapN = textureTriplanar( normalMap, vWorldPosition, normalize(vWorldNormal) ).xyz * 2.0 - 1.0;"
            ), e.fragmentShader = shaderReplaceString(e.fragmentShader,
            "#include <normal_fragment_maps>", u), e.defines.USE_UV = ""
      },
      onObjectRender: (e, t) => {
        var r, n, i, o;
        const s = t.materialObject.userData;
        if (!(null === (r = null == s ? void 0 : s._triplanarMapping) || void 0 === r ?
            void 0 : r.enable)) return;
        const a = e;
        a.isMesh && a.geometry && (this._uniforms.triplanarScale.value = null === (n = s
            ._triplanarMapping) || void 0 === n ? void 0 : n.scaleFactor, this._uniforms
          .triplanarBlend.value = null === (i = s._triplanarMapping) || void 0 === i ?
          void 0 : i.blendFactor, this._uniforms.triplanarOffset.value = null === (o = s
            ._triplanarMapping) || void 0 === o ? void 0 : o.offsetFactor)
      },
      extraUniforms: {
        ...this._uniforms
      },
      computeCacheKey: e => {
        var t, r;
        return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
            .userData) || void 0 === t ? void 0 : t._triplanarMapping) || void 0 === r ?
          void 0 : r.enable) ? "1" : "0")
      },
      isCompatible: e => e.isMeshStandardMaterial2,
      updaters: () => {
        var e;
        return [null === (e = this._viewer) || void 0 === e ? void 0 : e.renderer]
      },
      getUiConfig: e => {
        const t = this._viewer,
          r = this.addTriplanarMapping,
          n = {
            type: "folder",
            label: "Triplanar",
            children: [{
              type: "checkbox",
              label: "Enabled",
              get value() {
                var t;
                return (null === (t = e.materialObject.userData._triplanarMapping) ||
                  void 0 === t ? void 0 : t.enable) || !1
              },
              set value(i) {
                var o, s;
                i !== (null === (o = e.materialObject.userData._triplanarMapping) ||
                  void 0 === o ? void 0 : o.enable) && (i ? r(e) || t.alert(
                    "Cannot add Triplanar mapping.") : e.materialObject.userData
                  ._triplanarMapping && (e.materialObject.userData._triplanarMapping
                    .enable = !1, e.materialObject.needsUpdate = !0), null === (s =
                    n.uiRefresh) || void 0 === s || s.call(n, "postFrame", !0))
              },
              onChange: this.setDirty
            }, () => ({
              type: "slider",
              bounds: [.1, 10],
              label: "Scale",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._triplanarMapping) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._triplanarMapping, "scaleFactor"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              bounds: [1, 10],
              label: "Blend",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._triplanarMapping) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._triplanarMapping, "blendFactor"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              bounds: [0, .5],
              stepSize: .01,
              label: "Offset",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._triplanarMapping) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._triplanarMapping, "offsetFactor"],
              onChange: this.setDirty
            })]
          };
        return n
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
      void 0 === o || o.push(glTFMaterialsTriplanarMappingExtensionExport)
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
TriplanarUVMappingPlugin.PluginType = "TriplanarUVMappingPlugin", TriplanarUVMappingPlugin
  .TRIPLANAR_GLTF_EXTENSION = "WEBGI_materials_triplanar", TriplanarUVMappingPlugin_decorate([
    uiToggle("Enabled", (e => ({
      onChange: e.setDirty
    }))), serialize()
  ], TriplanarUVMappingPlugin.prototype, "enabled", void 0), TriplanarUVMappingPlugin =
  TriplanarUVMappingPlugin_decorate([uiFolder("Triplanar Mapping")], TriplanarUVMappingPlugin);

