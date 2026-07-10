/**
 * @layer unique
 * @file combined-post-plugin.js
 * @size 2327 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/combined-post.js
 */

class CombinedPostPlugin extends GenericFilterPlugin {
  get renderToScreen() {
    return this._renderToScreen
  }
  constructor(e = !0, t = !0) {
    super(), this.depthTonemap = e, this.passId = "combinedPost", this.dependencies = [
        GBufferPlugin], this.toJSON = void 0, this._beforeFilters = [], this._afterFilters = [
        "render", "screen"
      ], this._requiredFilters = ["render"], this._renderToScreen = !0, this._postFrame = () => {
        var e, t;
        this._needsReRender && this._renderToScreen && this._viewer && this.pass && (this
          ._needsReRender = !1, null === (t = (e = this.pass).update) || void 0 === t || t.call(
          e), this.pass.passObject.reRender(this._viewer.renderer.rendererObject, null))
      }, this._needsReRender = !1, this._setDirty = this._setDirty.bind(this), this
      ._renderToScreen = t
  }
  async onAdded(e) {
    var t, r;
    return (null === (r = null === (t = this._viewer) || void 0 === t ? void 0 : t
        .screenShader) || void 0 === r ? void 0 : r.isShaderPass2) && (this._renderToScreen = !1),
      this._renderToScreen && D(e.renderer.passes.find((e => "screen" === e.passId)), "enabled", !
        1, !0, !0), e.addEventListener("postFrame", this._postFrame), super.onAdded(e)
  }
  async onRemove(e) {
    return this._renderToScreen && D(e.renderer.passes.find((e => "screen" === e.passId)),
      "enabled", !0, !0, !0), super.onRemove(e)
  }
  passCtor(e) {
    var t, r;
    const n = e.screenShader,
      i = ["", ""];
    this._renderToScreen && !n.isShaderPass2 && (i[0] = Array.isArray(n) ? n[0] : (null == n ?
      void 0 : n.pars) || "", i[1] = Array.isArray(n) ? n[1] : "string" == typeof n ? n : (
      null == n ? void 0 : n.main) || "");
    const o = new CombinedPostPass(i);
    return D(null === (r = null === (t = o.uiConfig) || void 0 === t ? void 0 : t.children) ||
      void 0 === r ? void 0 : r.find((e => "Enabled" === (null == e ? void 0 : e.label))),
      "hidden", !0, !0), o
  }
  _update(e) {
    var t, r, n;
    return !!super._update(e) && (this._pass.passObject.updateShaderProperties(null === (t = this
        ._viewer) || void 0 === t ? void 0 : t.getPlugin(GBufferPlugin)), this._pass.passObject
      .material.uniforms.tTransparent.value = (null === (n = null === (r = this._viewer) ||
          void 0 === r ? void 0 : r.renderFilter.passObject.transparentTarget) || void 0 === n ?
        void 0 : n.texture) || null, !0)
  }
  _setDirty() {
    this.pass && (this.pass.dirty = !0)
  }
  get uiConfig() {
    var e, t, r;
    return null !== (r = null === (t = null === (e = this.pass) || void 0 === e ? void 0 : e
      .passObject) || void 0 === t ? void 0 : t.uiConfig) && void 0 !== r ? r : {}
  }
  addExtension(e) {
    this.pass.passObject.material.registerMaterialExtensions([e])
  }
  reRender() {
    this._renderToScreen ? this._needsReRender = !0 : this._setDirty()
  }
}
CombinedPostPlugin.PluginType = "CombinedPostPlugin";

