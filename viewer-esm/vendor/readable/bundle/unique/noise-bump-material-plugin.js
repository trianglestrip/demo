/**
 * @layer unique
 * @file noise-bump-material-plugin.js
 * @size 8778 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let NoiseBumpMaterialPlugin = class extends AViewerPlugin {
  addNoiseBumpMaterial(e) {
    return addNoiseBumpMaterial(e.materialObject)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsNoiseBumpMaterialExtensionImport(e)))
  }
  constructor() {
    super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin], this._uniforms = {
      noiseBumpParams: {
        value: new three_module.Vector2 /* I9Y */
      },
      noiseBumpScale: {
        value: .05
      },
      noiseBumpFlakeScale: {
        value: 1e3
      },
      noiseFlakeClamp: {
        value: 1
      },
      noiseFlakeRadius: {
        value: .5
      },
      flakeParams: {
        value: new three_module.Vector4 /* IUQ */(0, 1, 3, 0)
      },
      flakeFallOffParams: {
        value: new three_module.Vector3 /* Pq0 */(0, 1, 0)
      },
      useColorFlakes: {
        value: !1
      }
    }, this.materialExtension = {
      parsFragmentSnippet: (e, t) => {
        var r;
        return this.enabled && (null === (r = null == t ? void 0 : t.materialObject.userData
            ._noiseBumpMat) || void 0 === r ? void 0 : r.hasBump) ? randomHelpers + "\n" +
          voronoi + "\n" + noiseBumpMatPars + "\n" : ""
      },
      shaderExtender: (e, t, r) => {
        var n;
        if (!this.enabled || !(null === (n = t.materialObject.userData._noiseBumpMat) ||
            void 0 === n ? void 0 : n.hasBump)) return;
        const i = "#glMarker beforeAccumulation",
          o = noiseBumpMat;
        e.fragmentShader = e.fragmentShader.replace(i, o + "\n" + i), e.defines.USE_UV = "",
          e.extensionDerivatives = !0
      },
      onObjectRender: (e, t) => {
        var r;
        const n = null === (r = t.materialObject.userData) || void 0 === r ? void 0 : r
          ._noiseBumpMat;
        if (!(null == n ? void 0 : n.hasBump)) return;
        this._uniforms.noiseBumpParams.value.fromArray(n.bumpNoiseParams), this._uniforms
          .noiseBumpScale.value = n.bumpScale, this._uniforms.noiseBumpFlakeScale.value = n
          .flakeScale, this._uniforms.noiseFlakeClamp.value = n.flakeClamp, this._uniforms
          .noiseFlakeRadius.value = n.flakeRadius, n.flakeParams && this._uniforms
          .flakeParams.value.copy(n.flakeParams), n.flakeFallOffParams && this._uniforms
          .flakeFallOffParams.value.copy(n.flakeFallOffParams), this._uniforms
          .useColorFlakes.value = n.useColorFlakes;
        const i = this.enabled ? 1 : 0;
        t.materialObject.defines.NOISE_BUMP_MATERIAL_ENABLED !== i && (t.materialObject
          .defines.NOISE_BUMP_MATERIAL_ENABLED = i, t.materialObject.needsUpdate = !0)
      },
      extraUniforms: {
        ...this._uniforms
      },
      computeCacheKey: e => {
        var t, r;
        return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
            .userData) || void 0 === t ? void 0 : t._noiseBumpMat) || void 0 === r ?
          void 0 : r.hasBump) ? "1" : "0")
      },
      isCompatible: e => e.isMeshStandardMaterial2,
      updaters: () => [],
      getUiConfig: e => {
        const t = this._viewer,
          r = {
            type: "folder",
            label: "SparkleBump (NoiseBump)",
            children: [{
              type: "checkbox",
              label: "Enabled",
              get value() {
                var t;
                return (null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump) || !1
              },
              set value(n) {
                var i, o;
                n !== (null === (i = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === i ? void 0 : i.hasBump) && (n ? addNoiseBumpMaterial(e
                    .materialObject) || t.alert("Cannot add noise bump.") : e
                  .materialObject.userData._noiseBumpMat && (e.materialObject
                    .userData._noiseBumpMat.hasBump = !1, e.materialObject
                    .needsUpdate = !0), null === (o = r.uiRefresh) || void 0 ===
                  o || o.call(r, "postFrame", !0))
              },
              onChange: this.setDirty
            }, () => ({
              type: "vec4",
              label: "Bump Noise Params",
              bounds: [0, 1],
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump)
              },
              property: [e.materialObject.userData._noiseBumpMat, "bumpNoiseParams"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              label: "Bump Scale",
              bounds: [0, .001],
              stepSize: 1e-5,
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump)
              },
              property: [e.materialObject.userData._noiseBumpMat, "bumpScale"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              label: "Flake Scale",
              bounds: [100, 1e4],
              stepSize: 1e-4,
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump)
              },
              property: [e.materialObject.userData._noiseBumpMat, "flakeScale"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              label: "Flake Clamp",
              bounds: [0, 1],
              stepSize: 1,
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump)
              },
              property: [e.materialObject.userData._noiseBumpMat, "flakeClamp"],
              onChange: this.setDirty
            }), () => ({
              type: "slider",
              label: "Flake Radius",
              bounds: [.01, 1],
              stepSize: .001,
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump)
              },
              property: [e.materialObject.userData._noiseBumpMat, "flakeRadius"],
              onChange: this.setDirty
            }), () => {
              var t;
              return {
                type: "slider",
                label: "Flake Roughness",
                bounds: [0, 1],
                stepSize: .01,
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeParams, "x"
                ],
                onChange: this.setDirty
              }
            }, () => {
              var t;
              return {
                type: "slider",
                label: "Flake Metalness",
                bounds: [0, 1],
                stepSize: .01,
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeParams, "y"
                ],
                onChange: this.setDirty
              }
            }, () => {
              var t;
              return {
                type: "slider",
                label: "Flake Strength",
                bounds: [0, 100],
                stepSize: .001,
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeParams, "z"
                ],
                onChange: this.setDirty
              }
            }, () => {
              var t;
              return {
                type: "slider",
                label: "Flake Threshold",
                bounds: [.1, 10],
                stepSize: .001,
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeParams, "w"
                ],
                onChange: this.setDirty
              }
            }, () => {
              var t;
              return {
                type: "slider",
                label: "Falloff",
                stepSize: 1,
                bounds: [0, 1],
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeFallOffParams, "x"
                ],
                onChange: this.setDirty
              }
            }, () => {
              var t;
              return {
                type: "slider",
                label: "Linear falloff factor",
                bounds: [0, 10],
                stepSize: .001,
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeFallOffParams, "y"
                ],
                onChange: this.setDirty
              }
            }, () => {
              var t;
              return {
                type: "slider",
                label: "Quadratic falloff factor",
                bounds: [0, 10],
                stepSize: .001,
                hidden: () => {
                  var t;
                  return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                    void 0 === t ? void 0 : t.hasBump)
                },
                property: [null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.flakeFallOffParams, "z"
                ],
                onChange: this.setDirty
              }
            }, () => ({
              type: "checkbox",
              label: "Colored Flakes",
              hidden: () => {
                var t;
                return !(null === (t = e.materialObject.userData._noiseBumpMat) ||
                  void 0 === t ? void 0 : t.hasBump)
              },
              property: [e.materialObject.userData._noiseBumpMat, "useColorFlakes"],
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
      void 0 === o || o.push(glTFMaterialsNoiseBumpMaterialExtensionExport)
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

function addNoiseBumpMaterial(e) {
  const t = null == e ? void 0 : e.userData;
  if (!t) return !1;
  t._noiseBumpMat || (t._noiseBumpMat = {});
  const r = t._noiseBumpMat;
  return r.hasBump = !0, void 0 === r.bumpNoiseParams && (r.bumpNoiseParams = [.5, .5]), void 0 ===
    r.bumpScale && (r.bumpScale = .05), void 0 === r.flakeScale && (r.flakeScale = .05), void 0 ===
    r.flakeClamp && (r.flakeClamp = 1), void 0 === r.flakeRadius && (r.flakeRadius = .3), void 0 ===
    r.useColorFlakes && (r.useColorFlakes = !1), void 0 === r.flakeParams && (r.flakeParams =
      new three_module.Vector4 /* IUQ */(0, 1, 3, 0)), void 0 === r.flakeFallOffParams && (r.flakeFallOffParams =
      new three_module.Vector3 /* Pq0 */(0, 1, 0)), e.isMaterial && (e.needsUpdate = !0), !0
}
NoiseBumpMaterialPlugin.PluginType = "NoiseBumpMaterialPlugin", NoiseBumpMaterialPlugin
  .NOISE_BUMP_MATERIAL_GLTF_EXTENSION = "WEBGI_materials_noise_bump",
  NoiseBumpMaterialPlugin_decorate([uiToggle("Enabled", (e => ({
    onChange: e.setDirty
  }))), serialize()], NoiseBumpMaterialPlugin.prototype, "enabled", void 0),
  NoiseBumpMaterialPlugin = NoiseBumpMaterialPlugin_decorate([uiFolder("NoiseBump Materials")],
    NoiseBumpMaterialPlugin);

