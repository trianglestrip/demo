/**
 * @layer unique
 * @file webgi-viewer-element.js
 * @size 6304 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class WebGiViewerElement extends HTMLElement {
  constructor() {
    super(), this._initialized = !1, this._state = {
        src: "",
        environment: ""
      }, this._models = {}, this._refreshingModels = !1, this._refreshingEnvironment = !1, this
      ._environmentFromSource = null, this.viewerIndex = id++, this.canvasId = "webgi-viewer-" +
      this.viewerIndex, window.freeViewers || (window.freeViewers = []), this.attachShadow({
        mode: "open"
      }), this.wrapper = document.createElement("div"), this.wrapper.style.width = "100%", this
      .wrapper.style.height = "100%", this.wrapper.style.display = "block";
    const e = window.freeViewers.pop(),
      t = document.createElement("style");
    t.textContent = K`
            #${this.canvasId}{
              width: 100%; height: 100%; z-index: 1;
              display: block;
            }
            //.tippy-box[data-theme~='editor']{
            //    margin: 0.25rem !important;
            //    background-color: hsla(230, 10%, 30%, 1.00) !important;
            //    font-size: 0.9rem !important;
            //    color: hsla(230, 5%, 90%, 1.00) !important;
            //}
        `, tippy_js_dist_tippy.use({
        target: this.wrapper
      }), tippy_esm.setDefaultProps({
        duration: 300,
        arrow: !0,
        appendTo: () => this.wrapper
      }), this.shadowRoot.append(t, this.wrapper), this._initialized = !0, this._initialize(e)
      .then((async () => this.refreshAll()))
  }
  async refreshAll() {
    this.viewer && (this.viewer.renderer.displayCanvasScaling = parseFloat(this.getAttribute(
        "renderScale") || this.getAttribute("renderscale") || this.viewer.renderer
      .displayCanvasScaling.toString())), await Promise.all([this.refreshModelSource(), this
      .refreshEnvironment()
    ])
  }
  async _initialize(e) {
    (null == e ? void 0 : e._lastState) && (this._state.src = e._lastState.src || this._state.src,
      this._state.environment = e._lastState.environment || this._state.environment, delete e
      ._lastState), (null == e ? void 0 : e.__models) && (this._models = {
      ...this._models,
      ...e.__models
    }, delete e.__models), this.canvas = (null == e ? void 0 : e.canvas) || we(), this.canvas
      .setAttribute("id", this.canvasId), this.wrapper.append(this.canvas), this.viewer = null !=
      e ? e : new CoreViewerApp({
        canvas: this.canvas,
        useRgbm: "true" === this._getAttr("rgbm", "true"),
        useGBufferDepth: "true" === this._getAttr("depth-prepass", "true"),
        assetManager: {
          storage: window.caches ? await caches.open("webgi-cache-storage") : void 0
        }
      }), this.viewer && (this.viewer.renderer.displayCanvasScaling = parseFloat(this
        .getAttribute("renderScale") || this.getAttribute("renderscale") || this.viewer.renderer
        .displayCanvasScaling.toString())), e || await this.viewer.initialize({
        debug: "true" === this._getAttr("debug", "false"),
        ground: "baked" === this._getAttr("ground", "baked"),
        bloom: "true" === this._getAttr("bloom", "true"),
        depthTonemap: !0
      }), this.dispatchEvent(new Event("initialized"))
  }
  connectedCallback() {
    this._initialized && this.viewer && (this.viewer.resize(), this.viewer.enabled = !0, this
      .dispatchEvent(new Event("connected")))
  }
  disconnectedCallback() {
    var e, t;
    this.viewer && ("true" === this.getAttribute("disposeOnRemove") || "true" === this
      .getAttribute("disposeonremove") ? (null === (e = this.canvas) || void 0 === e || e
        .remove(), this.clearViewer(), this.viewer.dispose(), this.viewer = void 0, this
        .canvas = void 0, this._initialized = !1) : "true" === this.getAttribute(
        "autoManageViewers") || "true" === this.getAttribute("automanageviewers") ? (null === (
        t = this.canvas) || void 0 === t || t.remove(), this.viewer._lastState = {
        ...this._state
      }, this.viewer._lastState.src = "", this.clearViewer(), window.freeViewers.push(this
        .viewer), this.viewer = void 0, this.canvas = void 0, this._initialized = !1) : this
      .viewer.enabled = !1, this.dispatchEvent(new Event("disconnected")))
  }
  adoptedCallback() {
    this.viewer && (this.viewer.resize(), this.viewer.enabled = !0)
  }
  static get observedAttributes() {
    return ["src", "environment", "renderScale"]
  }
  attributeChangedCallback(e, t, r) {
    this.refreshAll()
  }
  clearViewer() {
    var e, t;
    null === (e = this.viewer) || void 0 === e || e.scene.disposeSceneModels(), null === (t = this
        .viewer) || void 0 === t || t.scene.setEnvironment(null), Object.values(this._models)
      .forEach((async e => e.then((e => e.forEach((e => e.dispose && e.dispose())))))), this
      ._models = {}
  }
  async refreshModelSource() {
    if (!this.viewer) return;
    const e = this._getAttr("src", placeholderModel);
    if (e === this._state.src) return;
    if (this._refreshingModels) return;
    this._refreshingModels = !0;
    const t = [e],
      r = [],
      n = [],
      i = this.viewer.scene.environment;
    this.viewer.scene.environment = null, this._environmentFromSource = null;
    for (const e of t) !this._models[e] && e && (this._models[e] = this.viewer.getManager()
      .importer.importPath(e, {
        autoScale: "true" === this._getAttr("auto-scale", "true"),
        autoCenter: "true" === this._getAttr("auto-center", "true"),
        processImported: !0,
        pathOverride: this._getAttr("filename", "") || void 0
      }));
    const o = this.viewer.scene.environment;
    o ? this._environmentFromSource = o : this.viewer.scene.environment = i;
    for (const [e, i] of Object.entries(this._models)) t.includes(e) ? r.push(i.then((t => [e,
      t]))) : n.push(i);
    await Promise.all([Promise.all(r).then((async e => Promise.all(e.map((async e => (this
      ._models[e[0]] = this.viewer.getManager().importer.processImported(e[
      1]), this._models[e[0]])))))).then((e => {
      for (const t of e)
        for (const e of t) e && "model" === e.assetType && this.viewer.scene
          .addSceneObject(e)
    })), Promise.all(n).then((e => {
      for (const t of e)
        for (const e of t) e && "model" === e.assetType && e.modelObject
          .removeFromParent()
    }))]), this._state.src = e, this._refreshingModels = !1
  }
  async refreshEnvironment() {
    if (!this.viewer) return;
    if (!this.hasAttribute("environment")) return void(this._state.environment = null);
    if (this._environmentFromSource) return void this.viewer.console.warn(
      "Environment is already set by model source, ignoring environment attribute.");
    const e = this._getAttr("environment", placeholderEnvironment);
    if (e === this._state.src) return;
    if (this._refreshingEnvironment) return;
    this._refreshingEnvironment = !0;
    const t = this.viewer.scene.getEnvironment(),
      r = e ? await this.viewer.getManager().importer.importSinglePath(e) : void 0;
    this._environmentFromSource ? this.viewer.console.warn(
      "Environment is already set by model source, ignoring environment attribute.") : (r &&
      "texture" !== r.assetType || await this.viewer.scene.setEnvironment(r), null == t || t
      .dispose(), this.dispatchEvent(new CustomEvent("environment-loaded", {
        detail: {
          src: e
        }
      })), this._state.environment = e, this._refreshingEnvironment = !1)
  }
  _getAttr(e, t) {
    return this.hasAttribute(e) ? this.getAttribute(e) : t
  }
  addEventListener(e, t, r) {
    super.addEventListener(e, t, r), "initialized" === e && this._initialized && this
      .dispatchEvent(new Event("initialized"))
  }
}

