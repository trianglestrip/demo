/**
 * @layer unique
 * @file lut-plugin.js
 * @size 2519 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class LUTPlugin extends GenericExtensionPlugin {
  _getUiConfig(e) {
    var t, r;
    const n = {
      type: "folder",
      label: "LUT",
      children: [{
        type: "checkbox",
        label: "Enabled",
        get value() {
          var t, r;
          return null === (r = null === (t = e.materialObject.userData[LUTPlugin
            .PluginType]) || void 0 === t ? void 0 : t.enable) || void 0 === r || r
        },
        set value(t) {
          var r;
          const i = e.materialObject.userData[LUTPlugin.PluginType];
          t !== (null == i ? void 0 : i.enable) && (i || addLUTData(e.materialObject), e
            .materialObject.userData[LUTPlugin.PluginType].enable = t, null === (r = n
              .uiRefresh) || void 0 === r || r.call(n, "postFrame", !0))
        },
        onChange: null === (t = this._extension) || void 0 === t ? void 0 : t.setDirty
      }, {
        type: "dropdown",
        children: [
          ["LUT 0", 0],
          ["LUT 1", 1],
          ["LUT 2", 2]
        ].map((e => ({
          label: e[0],
          value: e[1]
        }))),
        label: "index",
        hidden: () => {
          const t = e.materialObject.userData[LUTPlugin.PluginType];
          return !!t && !t.enable
        },
        get value() {
          var t, r;
          return null !== (r = null === (t = e.materialObject.userData[LUTPlugin
            .PluginType]) || void 0 === t ? void 0 : t.index) && void 0 !== r ? r : 0
        },
        set value(t) {
          var r;
          e.materialObject.userData[LUTPlugin.PluginType] || addLUTData(e.materialObject),
            e.materialObject.userData[LUTPlugin.PluginType].index = t, null === (r = n
              .uiRefresh) || void 0 === r || r.call(n, "postFrame", !0)
        },
        onChange: null === (r = this._extension) || void 0 === r ? void 0 : r.setDirty
      }]
    };
    return n
  }
  constructor() {
    super(), this.materialExtension = {
      uuid: esm_browser_v4(),
      getUiConfig: e => {
        if (e.__uiConfigs || (e.__uiConfigs = {}), e.__uiConfigs[this.materialExtension.uuid])
          return e.__uiConfigs[this.materialExtension.uuid];
        const t = this._getUiConfig(e);
        return e.__uiConfigs[this.materialExtension.uuid] = t, t
      },
      computeCacheKey: e => {
        var t;
        return (this.enabled ? "1" : "0") + ((null === (t = e.materialObject.userData[
          LUTPlugin.PluginType]) || void 0 === t ? void 0 : t.enable) ? "1" : "0")
      },
      isCompatible: e => !0
    }, this.updateGBuffer = this.updateGBuffer.bind(this)
  }
  async onAdded(e) {
    var t, r;
    await super.onAdded(e), null === (t = e.getPlugin(GBufferPlugin)) || void 0 === t || t
      .registerGBufferUpdater(this.updateGBuffer);
    const n = e.getPlugin(AssetManagerPlugin);
    null === (r = null == n ? void 0 : n.materials) || void 0 === r || r
      .registerMaterialExtension(this.materialExtension)
  }
  generateExtension(e) {
    return new LUTExtension(e)
  }
  updateGBuffer(e, t) {
    var r, n;
    if (e instanceof three_module.Mesh /* eaF */ && (null === (r = e.material) || void 0 === r ? void 0 : r
        .userData)) {
      const r = null === (n = e.material) || void 0 === n ? void 0 : n.userData[LUTPlugin
        .PluginType];
      if (r) {
        const e = !1 === r.enable ? 0 : 1;
        t.w = updateBit(t.w, 0, e);
        for (let e = 0; e < 3; e++) t.y = clearBit(t.y, e);
        let n = r.enable ? r.index : 0;
        n = Math.min(n, 7), t.y = t.y | n
      } else t.w = updateBit(t.w, 0, 1)
    }
  }
}
LUTPlugin.PluginType = "LUTPlugin1";

