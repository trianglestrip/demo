/**
 * @layer unique
 * @file ssao-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class SSAOPlugin extends MultiFilterPlugin {
  get aoTarget() {
    return this._aoTarget
  }
  constructor() {
    super(), this.dependencies = [AssetManagerPlugin, GBufferPlugin], this.setDirty = this.setDirty
      .bind(this), this.updateGBuffer = this.updateGBuffer.bind(this)
  }
  async onAdded(e) {
    var t;
    return e.getPluginByType("Ground") && console.error(
        "GroundPlugin must be added after SSAOPlugin"), null === (t = e.getPlugin(
      GBufferPlugin)) || void 0 === t || t.registerGBufferUpdater(this.updateGBuffer), super
      .onAdded(e)
  }
  updateGBuffer(e, t) {
    var r;
    if (e instanceof three_module.eaF && (null === (r = e.material) || void 0 === r ? void 0 : r
        .userData)) {
      const r = e.material.userData.ssaoCastDisabled || e.material.userData.pluginsDisabled,
        n = r ? 0 : 1;
      t.w = updateBit(t.w, 3, n), r && this.passes.ssao.passObject && 1 !== this.passes.ssao
        .passObject.material.defines.CHECK_GBUFFER_FLAG && (this.passes.ssao.passObject.material
          .defines.CHECK_GBUFFER_FLAG = 1, this.passes.ssao.passObject.material.needsUpdate = !0)
    }
  }
  createPasses(e) {
    var t, r;
    return this._aoTarget = e.renderer.createTarget({
      sizeMultiplier: 1
    }), [makeFilter(e, {
      passId: "ssao",
      after: ["gbuffer"],
      before: ["render"],
      required: ["render", "gbuffer"],
      passObject: new SSAOPass(e.renderer, this._aoTarget, null !== (r = null === (t = e
          .getPlugin(GBufferPlugin)) || void 0 === t ? void 0 : t.getUnpackSnippet()) &&
        void 0 !== r ? r : ""),
      update() {
        var t;
        const r = Math.max(1, null !== (t = (null == e ? void 0 : e.scene.activeCamera
            .modelObject).fov) && void 0 !== t ? t : 1),
          n = ((null == e ? void 0 : e.canvas.height) || 1) / (2 * Math.tan(.5 * r *
            three_module.cj9.DEG2RAD));
        this.passObject.parameters.projScale = n, this.passObject.bilateralPass
          .updateShaderProperties([e.getPlugin(GBufferPlugin)])
      }
    }, (() => [e.getPlugin(GBufferPlugin), e.scene.activeCamera, e.renderer, e.scene]))]
  }
  async onRemove(e) {
    return e.renderer.disposeTarget(this._aoTarget), super.onRemove(e)
  }
  setDirty() {
    var e;
    null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  get enabled() {
    var e, t;
    return (null === (t = null === (e = this.passes.ssao) || void 0 === e ? void 0 : e
      .passObject) || void 0 === t ? void 0 : t.enabled) || !1
  }
  set enabled(e) {
    var t;
    (null === (t = this.passes.ssao) || void 0 === t ? void 0 : t.passObject) && (this.passes.ssao
      .passObject.enabled = e)
  }
  get uiConfig() {
    var e;
    if (this._uiConfig) return this._uiConfig;
    const t = this,
      r = t.passes.ssao.passObject;
    return this._uiConfig = {
      type: "folder",
      label: "SS Ambient Occlusion",
      children: [{
        type: "checkbox",
        label: "Enabled",
        property: [r, "enabled"],
        onChange: t.setDirty
      }, {
        type: "checkbox",
        label: "Enable Cavity",
        property: [r.parameters, "useSmallScaleAO"],
        onChange: t.setDirty
      }, {
        type: "slider",
        label: "Cavity Brightness",
        bounds: [0, .5],
        stepSize: .01,
        property: [r.parameters, "intensitySmallAO"],
        onChange: t.setDirty
      }, {
        type: "slider",
        label: "Intensity",
        bounds: [0, 5],
        property: [r.parameters, "intensity"],
        onChange: t.setDirty
      }, {
        type: "slider",
        label: "Radius",
        bounds: [.1, 20],
        property: [r.parameters, "occlusionWorldRadius"],
        onChange: t.setDirty
      }, {
        type: "slider",
        label: "Bias",
        bounds: [1e-5, .01],
        property: [r.parameters, "bias"],
        onChange: t.setDirty
      }, {
        type: "slider",
        label: "Falloff",
        bounds: [.01, 3],
        property: [r.parameters, "falloff"],
        onChange: t.setDirty
      }, {
        type: "slider",
        label: "Num samples",
        stepSize: 1,
        bounds: [1, 11],
        property: [null === (e = r.material) || void 0 === e ? void 0 : e.defines,
          "NUM_SAMPLES"
        ],
        onChange: [() => r.material.needsUpdate = !0, t.setDirty]
      }, {
        type: "checkbox",
        property: [r.bilateralPass, "smoothEnabled"],
        onChange: t.setDirty
      }, {
        type: "checkbox",
        property: [r.parameters, "autoRadius"],
        onChange: t.setDirty
      }, {
        type: "vec4",
        property: [r.bilateralPass, "edgeSharpness"],
        onChange: t.setDirty
      }]
    }
  }
}

