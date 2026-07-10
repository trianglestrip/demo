/**
 * @layer unique
 * @file plugin-base-class.js
 * @size 3246 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/plugin-base-class.js
 */

class H {
  constructor() {
    this._eventListeners = {}, this.dispatchEvent = this.dispatchEvent.bind(this), this
      .addEventListener = this.addEventListener.bind(this), this.removeEventListener = this
      .removeEventListener.bind(this), this.hasEventListener = this.hasEventListener.bind(this)
  }
  addEventListener(e, t) {
    const r = this._eventListeners;
    void 0 === r[e] && (r[e] = []), r[e].includes(t) || r[e].push(t)
  }
  hasEventListener(e, t) {
    const r = this._eventListeners;
    return void 0 !== r[e] && r[e].includes(t)
  }
  removeEventListener(e, t) {
    const r = this._eventListeners[e];
    if (void 0 !== r) {
      const e = r.indexOf(t); - 1 !== e && r.splice(e, 1)
    }
  }
  dispatchEvent(e) {
    const t = this._eventListeners[e.type];
    if (void 0 !== t) {
      e.target = this;
      const r = t.slice(0);
      for (let t = 0, n = r.length; t < n; t++) r[t].call(this, e)
    }
  }
}
class AViewerPlugin extends H /* minified: SimpleEventDispatcher */ /* minified: SimpleEventDispatcher */ {
  constructor() {
    super(...arguments), this._dirty = !1
  }
  get dirty() {
    return this.enabled && this._dirty
  }
  set dirty(e) {
    this._dirty = e
  }
  get viewer() {
    return this._viewer
  }
  async onAdded(e) {
    this._viewer = e
  }
  async onDispose(e) {}
  async onRemove(e) {
    this._viewer !== e && console.error("Wrong viewer"), this._viewer = void 0
  }
  toJSON(e) {
    const t = serializeObject(this, !0, e);
    return t.type = this.constructor.PluginType, this.dispatchEvent({
      type: "serialize",
      data: t
    }), t
  }
  fromJSON(e, t) {
    return e.type !== this.constructor.PluginType ? null : (deserializeObject(e, this, !0, t),
      this.dispatchEvent({
        type: "deserialize",
        data: e,
        meta: t
      }), this)
  }
  _storeKey(e) {
    return (null != e ? e : "webgi") + "_" + (this.constructor.PluginType || this.constructor
      .name)
  }
  exportState() {
    var e, t, r, n;
    return null !== (r = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
        .getPluginByType("AssetManager")) || void 0 === t ? void 0 : t.exportPluginPreset(
      this)) && void 0 !== r ? r : null === (n = this.toJSON) || void 0 === n ? void 0 : n.call(
        this)
  }
  async importState(e) {
    var t, r;
    const n = null === (t = this._viewer) || void 0 === t ? void 0 : t.getPluginByType(
      "AssetManager");
    n ? await n.importPluginPreset(e, this) : null === (r = this.fromJSON) || void 0 === r || r
      .call(this, e)
  }
  storeState(e, t, r) {
    (t = t || (window ? window.localStorage : void 0)) ? (void 0 === r && (r = this
    .exportState()), r && t.setItem(this._storeKey(e), JSON.stringify(r))) : console.warn(
      "Unable to store state")
  }
  async loadState(e, t) {
    if (!(t = t || (window ? window.localStorage : void 0))) return void console.warn(
      "Unable to load state");
    const r = t.getItem(this._storeKey(e));
    r && await this.importState(JSON.parse(r))
  }
}

function makeFilter(e, t, r) {
  return {
    ...t,
    get dirty() {
      return t.dirty || !1
    },
    set dirty(e) {
      D(t, "dirty", e, !0)
    },
    update() {
      var e, n, i;
      this.passObject.enabled && (null === (n = (e = this.passObject).updateShaderProperties) ||
        void 0 === n || n.call(e, Fe(r)), null === (i = t.update) || void 0 === i || i.call(this))
    },
    onRegister(r) {
      var n, i, o;
      this.passObject.materialExtension && (null === (i = null === (n = e.getPluginByType(
          "AssetManager")) || void 0 === n ? void 0 : n.materials) || void 0 === i || i
        .registerMaterialExtension(this.passObject.materialExtension)), null === (o = t
        .onRegister) || void 0 === o || o.call(this, r)
    },
    onUnregister(r) {
      var n, i, o;
      this.passObject.materialExtension && (null === (i = null === (n = e.getPluginByType(
          "AssetManager")) || void 0 === n ? void 0 : n.materials) || void 0 === i || i
        .unregisterMaterialExtension(this.passObject.materialExtension)), null === (o = t
        .onUnregister) || void 0 === o || o.call(this, r)
    },
    dispose() {
      var e, r, n;
      null === (r = (e = this.passObject).dispose) || void 0 === r || r.call(e), null === (n = t
        .dispose) || void 0 === n || n.call(this)
    }
  }
}

