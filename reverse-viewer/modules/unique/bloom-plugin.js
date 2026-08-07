/**
 * @layer unique
 * @file bloom-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class BloomPlugin extends GenericFilterPlugin {
  constructor() {
    super(...arguments), this.passId = "bloom", this._beforeFilters = ["combinedPost", "screen"],
      this._afterFilters = ["render", "progressive"], this._requiredFilters = ["render"], this
      .materialExtension = {
        uuid: esm_browser_v4(),
        getUiConfig: e => {
          if (e.__uiConfigs || (e.__uiConfigs = {}), e.__uiConfigs[this.materialExtension.uuid])
            return e.__uiConfigs[this.materialExtension.uuid];
          const t = this._getUiConfig(e);
          return e.__uiConfigs[this.materialExtension.uuid] = t, t
        },
        isCompatible: e => !0
      }
  }
  setDirty() {
    this.pass.dirty = !0
  }
  _getUiConfig(e) {
    const t = {
      type: "folder",
      label: "Bloom",
      children: [{
        type: "checkbox",
        label: "Enabled",
        get value() {
          var t, r;
          return null === (r = null === (t = e.materialObject.userData[BloomPlugin
            .PluginType]) || void 0 === t ? void 0 : t.enable) || void 0 === r || r
        },
        set value(r) {
          var n;
          const i = e.materialObject.userData[BloomPlugin.PluginType];
          r !== (null == i ? void 0 : i.enable) && (i || addBloomData(e.materialObject), e
            .materialObject.userData[BloomPlugin.PluginType].enable = r, null === (n = t
              .uiRefresh) || void 0 === n || n.call(t, "postFrame", !0))
        },
        onChange: this.setDirty
      }]
    };
    return t
  }
  passCtor(e) {
    const t = new BloomPass(e.renderer.maxHDRIntensity);
    return this.updateGBuffer = this.updateGBuffer.bind(this), this.setDirty = this.setDirty.bind(
      this), t
  }
  async onAdded(e) {
    var t, r;
    await super.onAdded(e), null === (t = e.getPlugin(GBufferPlugin)) || void 0 === t || t
      .registerGBufferUpdater(this.updateGBuffer);
    const n = e.getPlugin(AssetManagerPlugin);
    null === (r = null == n ? void 0 : n.materials) || void 0 === r || r
      .registerMaterialExtension(this.materialExtension)
  }
  updateGBuffer(e, t) {
    var r, n, i, o;
    if (e instanceof three_module.eaF && (null === (r = e.material) || void 0 === r ? void 0 : r
        .userData)) {
      const r = !1 === (null === (i = null === (n = e.material) || void 0 === n ? void 0 : n
        .userData[BloomPlugin.PluginType]) || void 0 === i ? void 0 : i.enable) || (null === (
        o = e.material) || void 0 === o ? void 0 : o.userData.pluginsDisabled) ? 0 : 1;
      t.w = updateBit(t.w, 2, r)
    }
  }
  _update(e) {
    var t, r;
    return null === (t = e.getPlugin(GBufferPlugin)) || void 0 === t || t.updateShaderProperties(
      null === (r = this.pass) || void 0 === r ? void 0 : r.passObject.material), super._update(
      e)
  }
  get uiConfig() {
    var e;
    return null === (e = this.pass) || void 0 === e ? void 0 : e.passObject.uiConfig
  }
}

