/**
 * @layer unique
 * @file ssr-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class SSRPlugin extends MultiFilterPlugin {
  get ssrTarget() {
    return this._ssrTarget
  }
  constructor() {
    super(), this.dependencies = [AssetManagerPlugin, GBufferPlugin, ProgressivePlugin], this
      .inlineSSR = !0, this.setDirty = this.setDirty.bind(this)
  }
  get enabled() {
    var e, t;
    return (null === (t = null === (e = this.passes.ssr) || void 0 === e ? void 0 : e
      .passObject) || void 0 === t ? void 0 : t.enabled) || !1
  }
  set enabled(e) {
    var t;
    (null === (t = this.passes.ssr) || void 0 === t ? void 0 : t.passObject) && (this.passes.ssr
      .passObject.enabled = e)
  }
  async onAdded(e) {
    var t, r;
    e.getPluginByType("Ground") && console.error("GroundPlugin must be added after SSRPlugin"),
      await super.onAdded(e), null === (r = (t = this.uiConfig).uiRefresh) || void 0 === r || r
      .call(t, "postFrame", !0)
  }
  createPasses(e) {
    var t, r;
    return this._ssrTarget = this.inlineSSR ? void 0 : e.renderer.createTarget({
      sizeMultiplier: 1
    }), [makeFilter(e, {
      passId: "ssr",
      after: ["gbuffer"],
      before: ["render"],
      required: ["render", "gbuffer", "progressive"],
      passObject: new SSRPass(e.renderer, this._ssrTarget, null !== (r = null === (t = e
          .getPlugin(GBufferPlugin)) || void 0 === t ? void 0 : t.getUnpackSnippet()) &&
        void 0 !== r ? r : "", this.inlineSSR)
    }, (() => [e.getPlugin(GBufferPlugin), e.getPlugin(ProgressivePlugin), e.scene
      .activeCamera, e.renderer, e.scene
    ]))]
  }
  async onRemove(e) {
    return this._ssrTarget && e.renderer.disposeTarget(this._ssrTarget), super.onRemove(e)
  }
  setDirty() {
    var e;
    null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  get uiConfig() {
    var e, t, r, n, i;
    const o = null !== (r = null === (t = null === (e = this.passes.ssr) || void 0 === e ?
      void 0 : e.passObject) || void 0 === t ? void 0 : t.uiConfig) && void 0 !== r ? r : {};
    return null === (i = null === (n = o.children) || void 0 === n ? void 0 : n.map((e => Fe(
      e)))) || void 0 === i || i.flat(2).forEach((e => e && (e.onChange = this.setDirty))), o
  }
}

