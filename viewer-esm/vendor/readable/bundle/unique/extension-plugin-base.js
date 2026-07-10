/**
 * @layer unique
 * @file extension-plugin-base.js
 * @size 1716 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class GenericExtensionPlugin extends AViewerPlugin {
  constructor() {
    super(...arguments), this.enabled = !0, this.dependencies = [CombinedPostPlugin]
  }
  get uiConfig() {
    var e;
    return null === (e = this._extension) || void 0 === e ? void 0 : e.uiConfig
  }
  get config() {
    return this._extension
  }
  disposeExtension() {}
  async onAdded(e) {
    var t;
    await super.onAdded(e), this._extension = this.generateExtension(e), null === (t = e
      .getPlugin(CombinedPostPlugin)) || void 0 === t || t.addExtension(this._extension)
  }
  async onRemove(e) {
    this.disposeExtension(), this._extension = void 0, await super.onRemove(e)
  }
}
class MultiFilterPlugin extends AViewerPlugin {
  get passes() {
    if (!this._passes) throw "Plugin not yet added to the viewer";
    return this._passes
  }
  get pipeline() {
    return this._pipeline
  }
  set pipeline(e) {
    this._pipeline = e
  }
  constructor() {
    super(), this._pipeline = []
  }
  async onAdded(e) {
    await super.onAdded(e);
    const t = this.createPasses(e);
    this._passes = Object.fromEntries(t.map((t => (t.passId || (console.warn(
      "no id found for pass", t), t.passId = esm_browser_v4()), e.renderer.registerPass(
      t, !0), [t.passId, t]))))
  }
  async onRemove(e) {
    var t;
    if (this._passes) {
      for (const r of [...Object.values(this._passes)]) {
        const n = r;
        e.renderer.unregisterPass(n), null === (t = null == n ? void 0 : n.dispose) || void 0 ===
          t || t.call(n)
      }
      this._passes = void 0
    }
    await super.onRemove(e)
  }
  toJSON(e) {
    var t;
    const r = super.toJSON(e);
    if (!r.type) return r;
    const n = Object.entries(this.passes);
    r.passes = {};
    for (const [i, o] of n) r.passes[i] = serializeObject(null !== (t = null == o ? void 0 : o
      .passObject) && void 0 !== t ? t : o, !1, e);
    return r
  }
  fromJSON(e, t) {
    var r;
    if (!super.fromJSON(e, t)) return null;
    if (e.passes) {
      const n = Object.entries(this.passes);
      for (const [i, o] of n) deserializeObject(e.passes[i], null !== (r = null == o ? void 0 : o
        .passObject) && void 0 !== r ? r : o, !1, t)
    }
    return this
  }
}

