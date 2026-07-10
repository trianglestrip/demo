/**
 * @layer unique
 * @file generic-filter-plugin.js
 * @size 1519 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class GenericFilterPlugin extends AViewerPlugin {
  _update(e) {
    var t;
    return (null === (t = this._pass) || void 0 === t ? void 0 : t.enabled) && this.enabled || !1
  }
  get enabled() {
    var e, t, r;
    return null !== (r = null === (t = null === (e = this._pass) || void 0 === e ? void 0 : e
      .passObject) || void 0 === t ? void 0 : t.enabled) && void 0 !== r ? r : this._enabledTemp
  }
  set enabled(e) {
    var t;
    (null === (t = this._pass) || void 0 === t ? void 0 : t.passObject) && (this._pass.passObject
      .enabled = e), this._enabledTemp = e
  }
  constructor() {
    super(), this._enabledTemp = !0
  }
  async onAdded(e) {
    await super.onAdded(e);
    const t = {
      enabled: !0,
      passId: this.passId,
      passObject: this.passCtor(e),
      after: this._afterFilters,
      before: this._beforeFilters,
      required: this._requiredFilters,
      set dirty(t) {
        t && e.setDirty()
      },
      get dirty() {
        return !1
      },
      update: () => this._update(e)
    };
    this._pass = makeFilter(e, t), void 0 !== t.passObject.onDirty && t.passObject.onDirty.push((
    () => t.dirty = !0)), e.renderer.registerPass(this._pass), this.enabled = this._enabledTemp
  }
  async onRemove(e) {
    var t, r;
    this._pass && e.renderer.unregisterPass(this._pass), null === (r = null === (t = this
        ._pass) || void 0 === t ? void 0 : t.dispose) || void 0 === r || r.call(t), this._pass =
      void 0, await super.onRemove(e)
  }
  get pass() {
    return this._pass
  }
  toJSON(e) {
    var t;
    const r = super.toJSON(e);
    if (!r.type) return r;
    const n = this.pass;
    return n && (r.pass = serializeObject(null !== (t = null == n ? void 0 : n.passObject) &&
      void 0 !== t ? t : n, !1, e)), r
  }
  fromJSON(e, t) {
    var r;
    if (!super.fromJSON(e, t)) return null;
    if (e.pass) {
      const n = this.pass;
      n && deserializeObject(e.pass, null !== (r = null == n ? void 0 : n.passObject) &&
        void 0 !== r ? r : n, !1, t)
    }
    return this
  }
}

