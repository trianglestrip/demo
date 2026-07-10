/**
 * @layer unique
 * @file layered-material-plugin.js
 * @size 8544 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let LayeredMaterialPlugin = class extends AViewerPlugin {
  addLayeredMaterial(e) {
    var t;
    const r = null === (t = e.materialObject) || void 0 === t ? void 0 : t.userData;
    return !!r && (r._layeredMaterial || (r._layeredMaterial = {}), r._layeredMaterial
      .enable = !0, void 0 === r._layeredMaterial.cutoff && (r._layeredMaterial.cutoff = -
      .65), void 0 === r._layeredMaterial.cavityColor && (r._layeredMaterial.cavityColor =
        new three_module.Color /* Q1f */(5789527)), void 0 === r._layeredMaterial.cavityRoughness && (r
        ._layeredMaterial.cavityRoughness = .5), void 0 === r._layeredMaterial
      .cavityMetalness && (r._layeredMaterial.cavityMetalness = .5), void 0 === r
      ._layeredMaterial.cavityScale && (r._layeredMaterial.cavityScale = 1), void 0 === r
      ._layeredMaterial.stepSize && (r._layeredMaterial.stepSize = 5), e.materialObject
      .needsUpdate = !0, !0)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFLayeredMaterialsExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this._uniforms = {
      cutoff: {
        value: 0
      },
      cavityColor: {
        value: new three_module.Color /* Q1f */
      },
      cavityRoughness: {
        value: 0
      },
      cavityMetalness: {
        value: 0
      },
      cavityScale: {
        value: 1
      },
      stepSize: {
        value: 1
      }
    }, this.materialExtension = {
      shaderExtender: (e, t, r) => {
        var n, i;
        if (!this.enabled || !(null === (i = null === (n = t.materialObject.userData) ||
              void 0 === n ? void 0 : n._layeredMaterial) || void 0 === i ? void 0 : i
            .enable)) return;
        const o = ze`
                ${sscurvature}
            `;
        e.fragmentShader = shaderReplaceString(e.fragmentShader, "#include <common>", o, {
          prepend: !0
        });
        const s = ze`
                material.roughness = min( material.roughness, 1.0 );
                float curvature = getSSCurvature(vViewPosition, normal);
                float smoothCurvature = smoothstep(0., 1., curvature - cutoff);
                material.roughness = min( material.roughness, 1.0 );
                curvature = curvature * cavityScale;
                smoothCurvature = smoothCurvature * cavityScale;
                smoothCurvature = min(smoothCurvature, 1.);
                vec3 finalCavityColor = mix(cavityColor, cavityColor*0.5, vec3(smoothCurvature));
                material.roughness = mix(cavityRoughness, material.roughness, smoothCurvature);
                material.diffuseColor = mix(finalCavityColor, material.diffuseColor, smoothCurvature);
            `,
          a = ze`
                material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
                material.specularColor = mix(material.specularColor, finalCavityColor, (1. - smoothCurvature) * cavityMetalness);
            `;
        let l = three_module.ShaderChunk /* vxI */.lights_physical_fragment.replace(
          "material.roughness = min( material.roughness, 1.0 );", s);
        l = l.replace(
          "material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );",
          a), e.fragmentShader = shaderReplaceString(e.fragmentShader,
          "#include <lights_physical_fragment>", l);
        const c = ze`
                vec3 debugCurvatureColor = vec3(0., 0., 1.);
                float _epsilon = 1e-4;
                vec3 green = vec3(0., 0., 0.);
                vec3 red = vec3(1., 1., 1.);
                //if(curvature > cutoff)debugCurvatureColor = green;
                //if(curvature < cutoff)debugCurvatureColor = red;
                // curvature /= 2.;
                // curvature = curvature * 0.5 + 0.5;
                debugCurvatureColor = smoothstep(green, red, vec3(curvature - cutoff));
                //debugCurvatureColor = step(red, vec3(curvature - cutoff));
                //debugCurvatureColor = step(green, vec3(curvature - cutoff));
                //gl_FragColor = vec4(vec3(curvature), 1./16.);
            `;
        e.fragmentShader = shaderReplaceString(e.fragmentShader,
          "#include <dithering_fragment>", c), e.vertexUvs = !0
      },
      onObjectRender: (e, t) => {
        var r, n, i, o, s, a, l;
        const c = t.materialObject.userData;
        if (!(null === (r = null == c ? void 0 : c._layeredMaterial) || void 0 === r ?
            void 0 : r.enable)) return;
        const u = e;
        u.isMesh && u.geometry && (this._uniforms.cutoff.value = null === (n = c
            ._layeredMaterial) || void 0 === n ? void 0 : n.cutoff, this._uniforms
          .cavityRoughness.value = null === (i = c._layeredMaterial) || void 0 === i ?
          void 0 : i.cavityRoughness, this._uniforms.cavityMetalness.value = null === (o =
            c._layeredMaterial) || void 0 === o ? void 0 : o.cavityMetalness, this
          ._uniforms.cavityScale.value = null === (s = c._layeredMaterial) || void 0 ===
          s ? void 0 : s.cavityScale, this._uniforms.stepSize.value = null === (a = c
            ._layeredMaterial) || void 0 === a ? void 0 : a.stepSize, this._uniforms
          .cavityColor.value.copy(null === (l = c._layeredMaterial) || void 0 === l ?
            void 0 : l.cavityColor))
      },
      extraUniforms: {
        ...this._uniforms
      },
      computeCacheKey: e => {
        var t, r;
        return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
            .userData) || void 0 === t ? void 0 : t._layeredMaterial) || void 0 === r ?
          void 0 : r.enable) ? "1" : "0")
      },
      isCompatible: e => e.isMeshStandardMaterial2,
      updaters: () => {
        var e;
        return [null === (e = this._viewer) || void 0 === e ? void 0 : e.renderer]
      },
      getUiConfig: e => {
        const t = this._viewer,
          r = this.addLayeredMaterial,
          n = {
            type: "folder",
            label: "LayeredMaterial",
            children: [{
              type: "checkbox",
              label: "Enabled",
              get value() {
                var t;
                return (null === (t = e.materialObject.userData._layeredMaterial) ||
                  void 0 === t ? void 0 : t.enable) || !1
              },
              set value(i) {
                var o, s;
                i !== (null === (o = e.materialObject.userData._layeredMaterial) ||
                  void 0 === o ? void 0 : o.enable) && (i ? r(e) || t.alert(
                  "Cannot add Triplanar mapping.") : (e.materialObject.userData
                  ._layeredMaterial.enable = !1, e.materialObject.needsUpdate = !0
                  ), null === (s = n.uiRefresh) || void 0 === s || s.call(n,
                  "postFrame", !0))
              },
              onChange: this.setDirty
            }, () => ({
              type: "slider",
              bounds: [-1, 1],
              stepSize: .001,
              label: "cutoff",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._layeredMaterial) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._layeredMaterial, "cutoff"],
              onChange: this.setDirty
            }), () => ({
              type: "color",
              label: "color",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._layeredMaterial) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._layeredMaterial, "cavityColor"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              bounds: [0, 1],
              stepSize: .01,
              label: "roughness",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._layeredMaterial) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._layeredMaterial,
                "cavityRoughness"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              bounds: [.1, 20],
              stepSize: .01,
              label: "Scale",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._layeredMaterial) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._layeredMaterial, "cavityScale"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              bounds: [.1, 100],
              stepSize: .01,
              label: "StepSize",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._layeredMaterial) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._layeredMaterial, "stepSize"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              bounds: [0, 1],
              stepSize: .01,
              label: "metalness",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData
                  ._layeredMaterial) || void 0 === t ? void 0 : t.enable)
              },
              property: [e.materialObject.userData._layeredMaterial,
                "cavityMetalness"],
              onChange: this.setDirty
            })]
          };
        return n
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
      void 0 === o || o.push(glTFLayeredMaterialsExtensionExport)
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
LayeredMaterialPlugin.PluginType = "LayeredMaterialPlugin", LayeredMaterialPlugin
  .LAYERED_MATERIAL_GLTF_EXTENSION = "WEBGI_materials_layered", LayeredMaterialPlugin_decorate([
    uiToggle("Enabled", (e => ({
      onChange: e.setDirty
    }))), serialize()
  ], LayeredMaterialPlugin.prototype, "enabled", void 0), LayeredMaterialPlugin =
  LayeredMaterialPlugin_decorate([uiFolder("Layered Metal")], LayeredMaterialPlugin);

