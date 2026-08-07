/**
 * @layer unique
 * @file viewer-app.js
 * reverse-viewer 产物 — 仅供阅读
 */

class ViewerApp extends H {
  get useRgbm() {
    return this._useRgbm
  }
  get screenShader() {
    return this._screenShader
  }
  get useGBufferDepth() {
    return this._useGBufferDepth
  }
  get isAntialiased() {
    return this._isAntialiased
  }
  constructor({
    isAntialiased: e = !1,
    useRgbm: t = !0,
    useGBufferDepth: r = !1,
    screenShader: n = "",
    maxHDRIntensity: i,
    ...o
  }) {
    var s, a;
    super(), this.console = console, this._state = ViewerState.None, this.plugins = {}, this
      ._needsResize = !1, this.resizeObserver = window.ResizeObserver ? new window.ResizeObserver((
        e => this.resize())) : void 0, this._stopPropagation = e => {
        this.scene.activeCamera.interactionsEnabled && e.stopPropagation()
      }, this._lastSize = new three_module.I9Y, this._onContextRestore = e => {
        this.enabled = !0, this._canvas.width = this._lastSize.width, this._canvas.height = this
          ._lastSize.height, this.resize(), this.scene.setDirty({
            sceneUpdate: !0,
            frameFade: !1
          })
      }, this._onContextLost = e => {
        this._lastSize.set(this._canvas.width, this._canvas.height), this._canvas.width = 2, this
          ._canvas.height = 2, this.resize(), this.enabled = !1
      }, this.resize = () => {
        this._needsResize = !0, this.setDirty()
      }, this._needsReset = !0, this.enabled = !0, this.renderEnabled = !0, this
      ._isRenderingFrame = !1, this.maxFramePerLoop = 1, this.rendersPerFrame = 1, this
      ._rawBackground = null, this._sceneEnvironmentChanged = () => {
        this._rawBackground === envMapBackground && this.scene.setBackground(this.scene
          .getEnvironment())
      }, this._addSceneObject = e => {
        var t, r;
        if (!e || !e.object) return;
        if (e.options && !1 === e.options.importConfig) return;
        const n = e.object.__importedViewerConfig || (null === (t = e.object.modelObject) ||
          void 0 === t ? void 0 : t.__importedViewerConfig);
        if (!n) return;
        const i = this.getManager();
        legacySeparateMapSamplerUVFix(n, (null === (r = e.options) || void 0 === r ? void 0 : r
          .allImported) ? e.options.allImported : [e.object]), i ? i.applyViewerConfig(n, n
          .resources) : this.fromJSON(n, n.resources)
      }, this.serializePluginsIgnored = [], this.alert = async e => alert(e), this.confirm =
      async e => confirm(e), this.prompt = async (e, t, r = !0) => prompt(e, t), this._useRgbm =
          t, this._useGBufferDepth = r, this._screenShader = n, this._canvas = o.canvas || we();
    let l = o.container;
    if (l && !o.canvas && l.appendChild(this._canvas), l || (l = null !== (s = this._canvas
        .parentElement) && void 0 !== s ? s : void 0), !l) throw new Error("No container.");
    this._container = l, this._animationLoop = this._animationLoop.bind(this), this.setDirty = this
      .setDirty.bind(this), this._setActiveCameraView = this._setActiveCameraView.bind(this), window
      .webGiViewers || (window.webGiViewers = []), window.webGiViewers.push(this), checkVersion();
    const c = new CameraController(void 0, void 0, this._canvas);
    c.autoLookAtTarget = !0, this.addEventListener("postFrame", (() => {
        var e, t;
        const r = d.scene.activeCamera;
        if (r && r.interactionsEnabled) {
          const n = null === (e = this.getPluginByType("Progressive")) || void 0 === e ?
            void 0 : e.postFrameConvergedRecordingDelta();
          if (void 0 !== n && 0 === n) return;
          null === (t = r.controls) || void 0 === t || t.update()
        }
      })), this.scene = new RootScene(c), this.scene.addEventListener("environmentChanged", this
        ._sceneEnvironmentChanged), this.scene.addEventListener("addSceneObject", this
        ._addSceneObject), this.scene.addEventListener("setView", this._setActiveCameraView), this
      .scene.addEventListener("activateMain", this._setActiveCameraView), this.scene.modelRoot
      .modelObject.scale.setScalar(null !== (a = o.modelRootScale) && void 0 !== a ? a : 1), this
      ._renderer = new BaseRenderer({
        canvas: this._canvas,
        animationLoop: this._animationLoop,
        targetOptions: {
          samples: e ? 4 : 0,
          colorSpace: t ? RGBM16ColorSpace_ : three_module.jf0,
          type: t ? three_module.OUM : three_module.ix0,
          depthBuffer: !r,
          generateMipmaps: !!e,
          minFilter: e ? three_module.NZq : three_module.k6q
        },
        maxHDRIntensity: i || (t ? 16 : 80)
      }), this._isAntialiased = e && this._renderer.isWebGL2;
    let u = !0;
    this._renderer.rendererObject.userData || (u = !1, this._renderer.rendererObject.userData = {}),
      this._renderer.rendererObject.userData.renderTransmissionPass = !u;
    const d = this;
    this.renderFilter = {
      passId: "render",
      passObject: new RenderPass2(this, u),
      update() {
        const e = this.passObject;
        e.scene = d.scene.modelObject, e.camera = d.scene.renderCamera.cameraObject
      }
    };
    const p = {
      passId: "screen",
      after: ["render"],
      required: ["render"],
      passObject: buildScreenShader(n)
    };
    [this.renderFilter, p].forEach((e => this._renderer.registerPass(e))), this._renderer
      .pipeline = ["render", "screen"], this.scene.addEventListener("textureUpdate", (e => this
        .setDirty(this.scene, e))), this.scene.addEventListener("sceneMaterialUpdate", (e => this
        .setDirty(this.scene, e))), this.scene.addEventListener("sceneUpdate", (e => {
        this.setDirty(this.scene, e), !1 !== e.geometryChanged && this.renderer.resetShadows()
      })), this.scene.addEventListener("update", (e => this.setDirty(this.scene, e))), this
      ._renderer.addEventListener("update", (e => this.setDirty(this._renderer, e))), this
      .resizeObserver && this.resizeObserver.observe(this._canvas), window && window
      .addEventListener("resize", this.resize), this._canvas.addEventListener(
        "webglcontextrestored", this._onContextRestore, !1), this._canvas.addEventListener(
        "webglcontextlost", this._onContextLost, !1), this.renderer.addEventListener("resize", (
      () => {
          this.scene.activeCamera.refreshAspect()
        })), this.scene.setBackgroundColor("#ffffff"), o.assetManager && this.addPluginSync(
        new AssetManagerPlugin(void 0, void 0, "boolean" == typeof o.assetManager ? {} : o
          .assetManager)), o.dropzone && this.addPluginSync(new DropzonePlugin), o
      .stopPointerEventPropagation && (this._canvas.addEventListener("pointerdown", this
          ._stopPropagation), this._canvas.addEventListener("touchstart", this._stopPropagation),
        this._canvas.addEventListener("mousedown", this._stopPropagation)), this.console.log(
        "WebGi Viewer instance initialized, version: ", ViewerApp.VERSION)
  }
  setDirty(e, t) {
    this._needsReset = !0, e = null != e ? e : this, this.dispatchEvent({
      ...null != t ? t : {},
      type: "update",
      source: e
    })
  }
  get renderer() {
    return this._renderer
  }
  dispose() {
    var e;
    for (const e of [...Object.values(this.plugins)]) this.removePlugin(e, !0);
    this.scene.dispose(), this.renderer.dispose(), this._canvas.removeEventListener(
        "webglcontextrestored", this._onContextRestore, !1), this._canvas.removeEventListener(
        "webglcontextlost", this._onContextLost, !1), this._canvas.addEventListener("pointerdown",
        this._stopPropagation), this._canvas.addEventListener("touchstart", this._stopPropagation),
      this._canvas.addEventListener("mousedown", this._stopPropagation), null === (e = window
        .webGiViewers) || void 0 === e || e.splice(window.webGiViewers.indexOf(this), 1), this
      .resizeObserver ? this.resizeObserver.unobserve(this._canvas) : window.removeEventListener(
        "resize", this.resize), this.dispatchEvent({
        type: "dispose"
      })
  }
  _renderEnabledChanged() {
    this.dispatchEvent({
      type: this.renderEnabled ? "renderEnabled" : "renderDisabled"
    })
  }
  _animationLoop({
    time: e,
    deltaTime: t,
    xrFrame: r
  }) {
    var n, i;
    if (this.enabled && this.renderEnabled)
      if (this._isRenderingFrame) this.console.warn("animation loop: frame skip");
      else {
        this._isRenderingFrame = !0;
        for (let o = 0; o < this.maxFramePerLoop; o++) {
          if (this._needsReset && (this._renderer.reset(), this._needsReset = !1), this
            ._needsResize) {
            const e = [this._canvas.clientWidth, this._canvas.clientHeight];
            if (r) {
              const t = null === (i = null === (n = this._renderer.rendererObject.xr.getCamera()) ||
                void 0 === n ? void 0 : n.cameras[0]) || void 0 === i ? void 0 : i.viewport;
              t ? (0 === t.x && 0 === t.y || this.console.warn("x and y must be 0?"), e[0] = t
                  .width, e[1] = t.height, this.console.log("resize for xr", e)) : this
                ._needsResize = !1
            }
            this._needsResize && (this._renderer.setSize(...e), this._needsResize = !1)
          }
          this.dispatchEvent({
            type: "preFrame",
            target: this,
            time: e,
            deltaTime: t,
            xrFrame: r
          });
          const o = Object.values(this.plugins).filter((e => e.dirty));
          if (o.length > 0 && this.setDirty(o), this._needsReset && (this._renderer.reset(), this
              ._needsReset = !1), this._renderer.updateDirty(), this._renderer.dirty)
            for (let e = 0; e < this.rendersPerFrame; e++) {
              this.dispatchEvent({
                type: "preRender",
                target: this
              });
              try {
                this.scene.renderCamera = this.scene.activeCamera, this._renderer.render(this
                  ._renderer.defaultRenderToScreen)
              } catch (e) {
                this.console.error(e), this.enabled = !1
              }
              this.dispatchEvent({
                type: "postRender",
                target: this
              })
            }
          this.dispatchEvent({
            type: "postFrame",
            target: this
          })
        }
        this._isRenderingFrame = !1
      }
  }
  get state() {
    return this._state
  }
  get container() {
    return this._canvas.parentElement !== this._container && this.console.error(
        "ViewerApp: Canvas is not in the container, this might cause issues with some plugins."),
      this._container
  }
  get canvas() {
    return this._canvas
  }
  get canvasTexture() {
    if (!this._canvas) throw new Error("Canvas not found");
    return this._canvasTexture || (this._canvasTexture = new three_module.GOR(this._canvas), this
      ._canvasTexture.flipY = !1, this._canvasTexture.needsUpdate = !0), this._canvasTexture
  }
  getPlugin(e) {
    return "string" == typeof e ? this.getPluginByType(e) : this.plugins[e.PluginType]
  }
  getPluginByType(e) {
    return this.plugins[e]
  }
  async getOrAddPlugin(e, ...t) {
    return this.getPlugin(e) || this.addPlugin(e, ...t)
  }
  getOrAddPluginSync(e, ...t) {
    return this.getPlugin(e) || this.addPluginSync(e, ...t)
  }
  async addPlugin(e, ...t) {
    let r;
    if (e.prototype) {
      const n = this.getPlugin(e);
      if (n) return console.error(
        `Plugin of type ${getPluginType(n)} already exists, no new plugin created`, n), n;
      r = new e(...t)
    } else r = e;
    const n = getPluginType(r);
    if (!n) return this.console.error("PluginType is not defined for", r), r;
    for (const e of r.dependencies || []) await this.getOrAddPlugin(e);
    return this.plugins[n] && (this.console.error(
        `Plugin of type ${n} already exists, old plugin will be removed and disposed`, this
        .plugins[n], r), await this.removePlugin(this.plugins[n], !0)), this.plugins[n] = r,
      await r.onAdded(this), this.dispatchEvent({
        type: "addPlugin",
        target: this,
        plugin: r
      }), this.setDirty(r), r
  }
  addPluginSync(e, ...t) {
    let r;
    if (e.prototype) {
      const n = this.getPlugin(e);
      if (n) return console.error(
        `Plugin of type ${getPluginType(n)} already exists, no new plugin created`, n), n;
      r = new e(...t)
    } else r = e;
    const n = getPluginType(r);
    if (!n) return this.console.error("PluginType is not defined for", r), r;
    for (const e of r.dependencies || []) this.getOrAddPluginSync(e);
    return this.plugins[n] && (this.console.error(
        `Plugin of type ${n} already exists, old plugin will be removed and disposed`, this
        .plugins[n], r), this.removePluginSync(this.plugins[n], !0)), this.plugins[n] = r, r
      .onAdded(this), this.dispatchEvent({
        type: "addPlugin",
        target: this,
        plugin: r
      }), this.setDirty(r), r
  }
  async addPlugins(e) {
    for (const t of e) await this.addPlugin(t)
  }
  async addPluginsSync(e) {
    for (const t of e) this.addPluginSync(t)
  }
  async removePlugin(e, t = !0) {
    const r = getPluginType(e);
    this.plugins[r] && (await e.onRemove(this), delete this.plugins[r], t && e.onDispose &&
      await e.onDispose(this), this.setDirty(e))
  }
  removePluginSync(e, t = !0) {
    const r = getPluginType(e);
    this.plugins[r] && (e.onRemove(this), delete this.plugins[r], t && e.onDispose && e.onDispose(
      this), this.setDirty(e))
  }
  createCamera(e) {
    var t;
    const r = null !== (t = e.userData.iCamera) && void 0 !== t ? t : new CameraController(e, {
      controlsMode: "",
      aspect: "auto"
    }, this._canvas);
    return void 0 === e.userData.autoLookAtTarget ? (r.autoLookAtTarget = !1, e.userData
      .autoLookAtTarget = !1) : r.autoLookAtTarget = e.userData.autoLookAtTarget, r
  }
  setSize(e) {
    this._canvas.style.width = (null == e ? void 0 : e.width) ? e.width + "px" : "100%", this
      ._canvas.style.height = (null == e ? void 0 : e.height) ? e.height + "px" : "100%", this
      ._canvas.offsetHeight, this.resize()
  }
  async doOnce(e, t) {
    return new Promise((r => {
      const n = async (...i) => {
        this.removeEventListener(e, n), r(await (null == t ? void 0 : t(...i)))
      };
      this.addEventListener(e, n)
    }))
  }
  setBackgroundColor(e) {
    return console.warn(
        "viewer.setBackground is deprecated, use viewer.scene.setBackgroundColor instead."), this
      .setBackgroundColor(e)
  }
  setBackground(e) {
    if (console.warn("viewer.setBackground is deprecated, use viewer.scene.setBackground instead."),
      this._rawBackground = e, null == e || "string" != typeof e && "number" != typeof e && !e
      .isColor) !e && this.useRgbm && this.console.error(
      "Transparent background not supported with HDR RGBM rendering mode");
    else if (e === envMapBackground) return this.scene.setBackground("environment");
    !e || (null == e ? void 0 : e.isTexture) ? (this.scene.setBackground(e), e || this.scene
      .setBackgroundColor(e)) : this.scene.setBackgroundColor(e)
  }
  getBackground(e = !1) {
    var t;
    if (console.warn("viewer.getBackground is deprecated, use viewer.scene.background instead."), e)
      return this._rawBackground;
    let r = null !== (t = this._rawBackground) && void 0 !== t ? t : this.scene.getBackground();
    return r ? ((null == r ? void 0 : r.isVector4) && (r = cRGBMToLinear(r, 7).getHexString()), (
        null == r ? void 0 : r.isColor) ? r.getHexString() : this._rawBackground ===
      envMapBackground ? this.scene.getEnvironment() : r) : null
  }
  getManager() {
    return this.getPluginByType("AssetManager") || this.addPluginSync(AssetManagerPlugin)
  }
  resetCamera({
    rootObject: e,
    centerOffset: t = new three_module.Pq0(1, 1, 1),
    targetOffset: r = new three_module.Pq0(0, 0, 0),
    ...n
  } = {}) {
    if (this.scene.activeCamera) {
      this.scene.matrixWorldNeedsUpdate = !0, this.scene.updateMatrixWorld(!0);
      const n = e ? (new Box3B).expandByObject(e, !0, !0) : this.scene.getBounds(!0),
        i = n.getCenter(new three_module.Pq0),
        o = .5 * n.getSize(new three_module.Pq0).length();
      i.add(r.clone().multiplyScalar(o)), this.scene.activeCamera.position = new three_module.Pq0(i
          .x + t.x * o, i.y + t.y * o, i.z + t.z * o), this.scene.activeCamera.target = i, this
        .setDirty()
    }
  }
  async fitToView(e, t = 1.5, r, n) {
    var i, o;
    const s = this.getPluginByType("CameraViews");
    s ? await (null == s ? void 0 : s.animateToFitObject(e, t, r, n, {
      min: (null !== (o = null === (i = this.scene.activeCamera.getControls()) || void 0 ===
        i ? void 0 : i.minDistance) && void 0 !== o ? o : .5) + .5,
      max: 1e3
    })) : this.console.error("CameraViews plugin is required for fitToView to work")
  }
  async createObject3D(e, t = !1) {
    var r;
    return null === (r = this.getManager()) || void 0 === r ? void 0 : r.addImportedSingle(e ||
      new three_module.B69, {
        autoScale: !1,
        pseudoCenter: !1,
        addToRoot: t
      })
  }
  createPhysicalMaterial(e) {
    return this.createMaterial("standard", e)
  }
  createMaterial(e, t) {
    var r, n, i, o;
    if (null == t ? void 0 : t.isMaterial) {
      const e = null === (n = null === (r = this.getManager()) || void 0 === r ? void 0 : r
        .materials) || void 0 === n ? void 0 : n.findMaterial(t.uuid);
      if (e) return e
    }
    return null === (o = null === (i = this.getManager()) || void 0 === i ? void 0 : i.materials) ||
      void 0 === o ? void 0 : o.generateFromTemplate(e, t)
  }
  serializePlugins(e, t) {
    return Object.entries(this.plugins).map((r => {
      if ((!t || t.includes(r[1].constructor.PluginType)) && !this.serializePluginsIgnored
        .includes(r[1].constructor.PluginType)) return !1 !== r[1].serializeWithViewer &&
        "function" == typeof r[1].toJSON ? r[1].toJSON(e) : void 0
    })).filter((e => !!e))
  }
  deserializePlugins(e, t) {
    return e.forEach((e => {
      if (!e.type) return void this.console.warn("Invalid plugin to import ", e);
      if (this.serializePluginsIgnored.includes(e.type)) return;
      const r = this.getPluginByType(e.type);
      r && r.fromJSON && r.fromJSON(e, t)
    })), this
  }
  traverseSceneObjects(e) {
    this.scene.modelRoot.modelObject.traverse(e)
  }
  toJSON(e, t) {
    const r = Object.assign({
      version: ViewerApp.VERSION,
      type: "ViewerApp",
      metadata: {
        generator: "WebGiViewerApp",
        version: 1
      },
      plugins: this.serializePlugins(e, t)
    }, serializeObject(this, !0, e));
    return r.backgroundIntensity = this.scene.backgroundIntensity, r.useLegacyLights = this.renderer
      .useLegacyLights, r.background = r.scene.background || r.scene.backgroundColor,
      "environment" === r.background && (r.background = "envMapBackground"), r
  }
  fromJSON(e, t) {
    var r, n, i, o, s;
    const a = {
      ...e
    };
    return void 0 !== a.backgroundIntensity && void 0 === (null === (r = a.scene) || void 0 === r ?
        void 0 : r.backgroundIntensity) && (this.console.warn(
          "old file format, backgroundIntensity moved to RootScene"), this.scene
        .backgroundIntensity = a.backgroundIntensity, delete a.backgroundIntensity), void 0 !== a
      .useLegacyLights && void 0 === (null === (n = a.renderManager) || void 0 === n ? void 0 : n
        .useLegacyLights) && (this.console.warn(
          "old file format, useLegacyLights moved to BaseRenderer"), this.renderer.useLegacyLights =
        a.useLegacyLights, delete a.useLegacyLights), void 0 !== a.background && void 0 === (
        null === (i = a.scene) || void 0 === i ? void 0 : i.background) && (this.console.warn(
          "old file format, background moved to RootScene"), "envMapBackground" === a.background ? a
        .background = "environment" : "number" == typeof a.background ? a.background = (
          new three_module.Q1f).setHex(a.background, three_module.Zr2) : "string" == typeof a
        .background ? a.background = (new three_module.Q1f).setStyle(a.background, three_module
        .Zr2) : (null === (o = a.background) || void 0 === o ? void 0 : o.isColor) && (a
          .background = new three_module.Q1f(a.background)), (null === (s = a.background) ||
          void 0 === s ? void 0 : s.isColor) ? (this.scene.backgroundColor = a.background, this
          .scene.background = null) : a.background ? (this.scene.backgroundColor = new three_module
          .Q1f("#ffffff"), a.scene.background = a.background) : (this.scene.backgroundColor = null,
          this.scene.background = null), delete a.background), deserializeObject(a, this, !0, t),
      Array.isArray(a.plugins) && this.deserializePlugins(a.plugins, t), this
  }
  get renderManager() {
    return this._renderer
  }
  get assetManager() {
    return this.getManager()
  }
  async load(e, t) {
    if (e) return await this.assetManager.addAssetSingle(e, t)
  }
  async setEnvironmentMap(e, {
    setBackground: t = !1,
    ...r
  } = {}) {
    return this.scene.environment = e && !e.isTexture ? await this.assetManager.importer
      .importSingle(e, r) || null : e || null, t ? this.setBackgroundMap(this.scene.environment) :
      this.scene.environment
  }
  async setBackgroundMap(e, {
    setEnvironment: t = !1,
    ...r
  } = {}) {
    return this.scene.background = e && !e.isTexture ? await this.assetManager.importer
      .importSingle(e, r) || null : e || null, t ? this.setEnvironmentMap(this.scene.background) :
      this.scene.background
  }
  _setActiveCameraView(e = {}) {
    if ("setView" === e.type) {
      if (!e.camera) return void this.console.warn("Cannot find camera", e);
      this.scene.activeCamera.copyFromCamera(e.camera)
    } else "activateMain" === e.type && (this.scene.activeCamera = e.camera ? this.createCamera(e
      .camera) : void 0)
  }
}

