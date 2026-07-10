/**
 * @layer unique
 * @file randomized-directional-light-plugin.js
 * @size 3241 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class RandomizedDirectionalLightPlugin extends AViewerPlugin {
  get cameraHelper() {
    return this._cameraHelper
  }
  constructor(e = !0) {
    super(), this.enabled = !0, this.light = new RandomizedDirectionalLight("#cceeff", 1), this
      .lightLayers = 1, this._preRender = () => {
        var e, t, r;
        if (!this.enabled) return void(this.light.layers.mask = 0);
        const n = null !== (t = null === (e = this._viewer) || void 0 === e ? void 0 : e.renderer
          .frameCount) && void 0 !== t ? t : 0;
        this.light.randomizePosition(n < 5 ? 0 : n), this.light.layers.mask = this.lightLayers, this
          .light.updateShadowParams(), null === (r = this._cameraHelper) || void 0 === r || r
          .update()
      }, this._setDirty = this._setDirty.bind(this), this.enabled = e
  }
  async onAdded(e) {
    await super.onAdded(e), this._cameraHelper = new three_module.CameraHelper /* WTh */(this.light.shadow.camera),
      this._cameraHelper.visible = !1, this._cameraHelper.userData.bboxVisible = !1, e.scene.add(
        this._cameraHelper), e.scene.addLight(this.light, {
        addToRoot: !0
      }), e.addEventListener("preRender", this._preRender)
  }
  async onRemove(e) {
    return e.removeEventListener("preRender", this._preRender), this.light.removeFromParent(),
      super.onRemove(e)
  }
  _setDirty(e = !1) {
    var t, r;
    e ? null === (t = this._viewer) || void 0 === t || t.scene.setDirty() : null === (r = this
      ._viewer) || void 0 === r || r.setDirty()
  }
  get uiConfig() {
    return this._uiConfig ? this._uiConfig : this._uiConfig = {
      type: "folder",
      label: "Progressive Shadow",
      children: [{
        type: "checkbox",
        label: "Enabled",
        property: [this, "enabled"],
        onChange: this._setDirty
      }, {
        type: "folder",
        label: "Directional Light",
        children: [{
          type: "checkbox",
          label: "Visible",
          property: [this.light, "visible"],
          onChange: this._setDirty
        }, {
          type: "slider",
          label: "Intensity",
          bounds: [0, 50],
          property: [this.light, "intensity"],
          onChange: this._setDirty
        }, {
          type: "color",
          label: "Color",
          property: [this.light, "color"],
          onChange: this._setDirty
        }, {
          type: "checkbox",
          label: "Shadow Enabled",
          property: [this.light.shadowParams, "enabled"],
          onChange: [this.light.updateShadowParams, this._setDirty]
        }, {
          type: "slider",
          bounds: [0, 1],
          property: [this.light.randomParams, "focus"],
          onChange: this._setDirty
        }, {
          type: "slider",
          bounds: [0, 1],
          property: [this.light.randomParams, "spread"],
          onChange: this._setDirty
        }, {
          type: "slider",
          bounds: [.01, 60],
          property: [this.light.randomParams, "distanceScale"],
          onChange: this._setDirty
        }, {
          type: "vec3",
          bounds: [-5, 5],
          property: [this.light.randomParams, "direction"],
          onChange: this._setDirty
        }, {
          type: "slider",
          bounds: [.01, 10],
          property: [this.light.shadowParams, "radius"],
          onChange: [this.light.updateShadowParams, this._setDirty]
        }, {
          type: "slider",
          bounds: [.01, 30],
          property: [this.light.shadowParams, "frustumSize"],
          onChange: [this.light.updateShadowParams, this._setDirty]
        }, {
          type: "slider",
          bounds: [-.01, .01],
          property: [this.light.shadowParams, "bias"],
          onChange: [this.light.updateShadowParams, this._setDirty]
        }, {
          type: "slider",
          bounds: [-.05, .05],
          property: [this.light.shadowParams, "normalBias"],
          onChange: [this.light.updateShadowParams, this._setDirty]
        }]
      }]
    }
  }
}
RandomizedDirectionalLightPlugin.PluginType = "RandomizedDirectionalLight",
  RandomizedDirectionalLightPlugin_decorate([serialize()], RandomizedDirectionalLightPlugin
    .prototype, "enabled", void 0), RandomizedDirectionalLightPlugin_decorate([serialize(
    "rdLight")], RandomizedDirectionalLightPlugin.prototype, "light", void 0),
  RandomizedDirectionalLightPlugin_decorate([serialize()], RandomizedDirectionalLightPlugin
    .prototype, "lightLayers", void 0);

