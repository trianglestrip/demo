import {
  Vector2, Vector3, Color, NoColorSpace, UnsignedByteType, HalfFloatType,
  LinearMipmapLinearFilter, LinearFilter, LinearSRGBColorSpace,
  CanvasTexture, Object3D
} from '../three.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';
import { serializeObject, deserializeObject } from '../core/serialization.js';
import { BaseRenderer } from '../rendering/base-renderer.js';
import { RenderPass2 } from '../rendering/postprocessing.js';
import { RootScene } from '../scene/root-scene.js';
import { CameraController } from '../plugins/plugin-stubs.js';
import { DropzonePlugin } from '../plugins/dropzone-plugin.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { RGBM16ColorSpace_, cRGBMToLinear } from '../core/color-utils.js';
import { Box3B } from '../scene/box3b.js';
import { envMapBackground } from '../generated/remaining-stubs.js';
import { ShaderPass2 } from '../rendering/shader-pass2.js';
import { CopyShader } from '../rendering/copy-shader.js';

export const ViewerState = { None: "none", Loading: "loading", Ready: "ready", Error: "error" };

export class ViewerApp extends SimpleEventDispatcher {
  static VERSION = "decompiled";

  get useRgbm() { return this._useRgbm }
  get screenShader() { return this._screenShader }
  get useGBufferDepth() { return this._useGBufferDepth }
  get isAntialiased() { return this._isAntialiased }

  constructor({ isAntialiased = !1, useRgbm = !0, useGBufferDepth = !1, screenShader = "",
    maxHDRIntensity, ...options } = {}) {
    var s, a;
    super(), this.console = console, this._state = ViewerState.None, this.plugins = {}, this
      ._needsResize = !1, this.resizeObserver = window.ResizeObserver ? new window.ResizeObserver((
        e => this.resize())) : void 0, this._stopPropagation = e => {
      this.scene.activeCamera.interactionsEnabled && e.stopPropagation()
    }, this._lastSize = new Vector2, this._onContextRestore = e => {
      this.enabled = !0, this._canvas.width = this._lastSize.width, this._canvas.height = this
        ._lastSize.height, this.resize(), this.scene.setDirty({ sceneUpdate: !0, frameFade: !1 })
    }, this._onContextLost = e => {
      this._lastSize.set(this._canvas.width, this._canvas.height), this._canvas.width = 2, this
        ._canvas.height = 2, this.resize(), this.enabled = !1
    }, this.resize = () => { this._needsResize = !0, this.setDirty() }, this._needsReset = !0,
      this.enabled = !0, this.renderEnabled = !0, this._isRenderingFrame = !1, this
      .maxFramePerLoop = 1, this.rendersPerFrame = 1, this._rawBackground = null, this
      ._sceneEnvironmentChanged = () => {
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
      useRgbm, this._useGBufferDepth = useGBufferDepth, this._screenShader = screenShader, this
      ._canvas = options.canvas || createCanvas();
    let containerEl = options.container;
    if (containerEl && !options.canvas && containerEl.appendChild(this._canvas), containerEl || (
        containerEl = null !== (s = this._canvas.parentElement) && void 0 !== s ? s : void 0), !
      containerEl) throw new Error("No container.");
    this._container = containerEl, this._animationLoop = this._animationLoop.bind(this), this
      .setDirty = this.setDirty.bind(this), this._setActiveCameraView = this
      ._setActiveCameraView.bind(this), window.webGiViewers || (window.webGiViewers = []), window
      .webGiViewers.push(this), checkVersion();
    const c = new CameraController(void 0, void 0, this._canvas);
    c.autoLookAtTarget = !0, this.addEventListener("postFrame", (() => {
      var e, t;
      const r = this.scene.activeCamera;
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
      .modelObject.scale.setScalar(null !== (a = options.modelRootScale) && void 0 !== a ? a : 1),
      this._renderer = new BaseRenderer({
      canvas: this._canvas,
      animationLoop: this._animationLoop,
      targetOptions: {
        samples: isAntialiased ? 4 : 0,
        colorSpace: useRgbm ? RGBM16ColorSpace_ : NoColorSpace,
        type: useRgbm ? UnsignedByteType : HalfFloatType,
        depthBuffer: !useGBufferDepth,
        generateMipmaps: !!isAntialiased,
        minFilter: isAntialiased ? LinearMipmapLinearFilter : LinearFilter
      },
      maxHDRIntensity: maxHDRIntensity || (useRgbm ? 16 : 80)
    }), this._isAntialiased = isAntialiased && this._renderer.isWebGL2;
    this._renderer.rendererObject.userData ||= {};
    this._renderer.rendererObject.userData.renderTransmissionPass = false;
    const d = this;
    this.renderFilter = {
      passId: "render",
      get dirty() { return true; },
      set dirty(_) {},
      passObject: new RenderPass2(this, true),
      update() {
        const e = this.passObject;
        e.scene = d.scene.modelObject, e.camera = d.scene.renderCamera.cameraObject
      }
    };
    const p = {
      passId: "screen",
      after: ["render"],
      required: ["render"],
      passObject: buildScreenShader(screenShader)
    };
    [this.renderFilter, p].forEach((e => this._renderer.registerPass(e))), this._renderer
      .pipeline = ["render", "screen"], this.scene.addEventListener("textureUpdate", (e => this
      .setDirty(this.scene, e))), this.scene.addEventListener("sceneMaterialUpdate", (e => this
      .setDirty(this.scene, e))), this.scene.addEventListener("sceneUpdate", (e => {
      this.setDirty(this.scene, e), !1 !== e.geometryChanged && this.renderer.resetShadows()
    })), this.scene.addEventListener("update", (e => this.setDirty(this.scene, e))), this._renderer
      .addEventListener("update", (e => this.setDirty(this._renderer, e))), this.resizeObserver &&
      this.resizeObserver.observe(this._canvas), window && window.addEventListener("resize", this
      .resize), this._canvas.addEventListener("webglcontextrestored", this._onContextRestore, !1),
      this._canvas.addEventListener("webglcontextlost", this._onContextLost, !1), this.renderer
      .addEventListener("resize", (() => { this.scene.activeCamera.refreshAspect() })),
      this.scene.setBackgroundColor("#ffffff"), options.assetManager && this.addPluginSync(
        new AssetManagerPlugin(void 0, void 0, "boolean" == typeof options.assetManager ? {} :
          options.assetManager)), options.dropzone && this.addPluginSync(new DropzonePlugin),
      options.stopPointerEventPropagation && (this._canvas.addEventListener("pointerdown", this
          ._stopPropagation), this._canvas.addEventListener("touchstart", this._stopPropagation),
        this._canvas.addEventListener("mousedown", this._stopPropagation)), this.console.log(
        "WebGi Viewer instance initialized, version: ", ViewerApp.VERSION)
  }
  setDirty(source, eventDetail) {
    this._needsReset = !0, source = source ?? this, this.dispatchEvent({ ...eventDetail ?? {},
      type: "update", source })
  }
  get renderer() { return this._renderer }
  get materials() { return this.getManager().materials }
  get importer() { return this.getManager().importer }
  get exporter() { return this.getManager().exporter }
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
        "resize", this.resize), this.dispatchEvent({ type: "dispose" })
  }
  _renderEnabledChanged() {
    this.dispatchEvent({ type: this.renderEnabled ? "renderEnabled" : "renderDisabled" })
  }
  _animationLoop({ time, deltaTime, xrFrame }) {
    var xrManager, xrCamera;
    if (this.enabled && this.renderEnabled)
      if (this._isRenderingFrame) this.console.warn("animation loop: frame skip");
      else {
        this._isRenderingFrame = !0;
        for (let o = 0; o < this.maxFramePerLoop; o++) {
          if (this._needsReset && (this._renderer.reset(), this._needsReset = !1), this
            ._needsResize) {
            const size = [this._canvas.clientWidth, this._canvas.clientHeight];
            if (xrFrame) {
              const viewport = null === (xrCamera = null === (xrManager = this._renderer.rendererObject.xr.getCamera()) ||
                  void 0 === xrManager ? void 0 : xrManager.cameras[0]) || void 0 === xrCamera ? void 0 : xrCamera.viewport;
              viewport ? (0 === viewport.x && 0 === viewport.y || this.console.warn("x and y must be 0?"), size[0] =
                    viewport.width, size[1] = viewport.height, this.console.log("resize for xr",
                      size)) : this._needsResize = !1
            }
            if (this._needsResize) {
              this._renderer.setSize(...size);
              this.scene.activeCamera.refreshAspect();
              this._needsResize = !1;
            }
          }
          this.dispatchEvent({ type: "preFrame", target: this, time, deltaTime, xrFrame });
          const o = Object.values(this.plugins).filter((e => e.dirty));
          if (o.length > 0) this.setDirty(o);
          this._needsReset && (this._renderer.reset(), this._needsReset = !1);
          this._renderer.updateDirty();
          if (this._renderer.dirty)
            for (let e = 0; e < this.rendersPerFrame; e++) {
              this.dispatchEvent({ type: "preRender", target: this });
              try {
                this.scene.renderCamera = this.scene.activeCamera, this._renderer.render(this
                  ._renderer.defaultRenderToScreen)
              } catch (e) {
                this.console.error(e), this.enabled = !1
              }
              this.dispatchEvent({ type: "postRender", target: this })
            }
          this.dispatchEvent({ type: "postFrame", target: this })
        }
        this._isRenderingFrame = !1
      }
  }
  get state() { return this._state }
  get container() {
    return this._canvas.parentElement !== this._container && this.console.error(
        "ViewerApp: Canvas is not in the container, this might cause issues with some plugins."),
      this._container
  }
  get canvas() { return this._canvas }
  get canvasTexture() {
    if (!this._canvas) throw new Error("Canvas not found");
    return this._canvasTexture || (this._canvasTexture = new CanvasTexture(this._canvas), this
      ._canvasTexture.flipY = !1, this._canvasTexture.needsUpdate = !0), this._canvasTexture
  }
  getPlugin(pluginClassOrType) {
    return "string" == typeof pluginClassOrType ? this.getPluginByType(pluginClassOrType) : this
      .plugins[pluginClassOrType.PluginType]
  }
  getPluginByType(type) { return this.plugins[type] }
  async getOrAddPlugin(PluginClass, ...args) {
    return this.getPlugin(PluginClass) || this.addPlugin(PluginClass, ...args)
  }
  getOrAddPluginSync(PluginClass, ...args) {
    return this.getPlugin(PluginClass) || this.addPluginSync(PluginClass, ...args)
  }
  async addPlugin(PluginClass, ...args) {
    let plugin;
    if (PluginClass.prototype) {
      const existing = this.getPlugin(PluginClass);
      if (existing) return console.error(
        `Plugin of type ${getPluginType(existing)} already exists, no new plugin created`,
        existing), existing;
      plugin = new PluginClass(...args)
    } else plugin = PluginClass;
    const pluginType = getPluginType(plugin);
    if (!pluginType) return this.console.error("PluginType is not defined for", plugin), plugin;
    for (const dep of plugin.dependencies || []) await this.getOrAddPlugin(dep);
    return this.plugins[pluginType] && (this.console.error(
        `Plugin of type ${pluginType} already exists, old plugin will be removed and disposed`,
        this.plugins[pluginType], plugin), await this.removePlugin(this.plugins[pluginType], !0)),
      this.plugins[pluginType] = plugin, await plugin.onAdded(this), this.dispatchEvent({
        type: "addPlugin", target: this, plugin
      }), this.setDirty(plugin), plugin
  }
  addPluginSync(PluginClass, ...args) {
    let plugin;
    if (PluginClass.prototype) {
      const existing = this.getPlugin(PluginClass);
      if (existing) return console.error(
        `Plugin of type ${getPluginType(existing)} already exists, no new plugin created`,
        existing), existing;
      plugin = new PluginClass(...args)
    } else plugin = PluginClass;
    const pluginType = getPluginType(plugin);
    if (!pluginType) return this.console.error("PluginType is not defined for", plugin), plugin;
    for (const dep of plugin.dependencies || []) this.getOrAddPluginSync(dep);
    return this.plugins[pluginType] && (this.console.error(
        `Plugin of type ${pluginType} already exists, old plugin will be removed and disposed`,
        this.plugins[pluginType], plugin), this.removePluginSync(this.plugins[pluginType], !0)),
      this.plugins[pluginType] = plugin, plugin.onAdded(this), this.dispatchEvent({
        type: "addPlugin", target: this, plugin
      }), this.setDirty(plugin), plugin
  }
  async addPlugins(plugins) {
    for (const plugin of plugins) await this.addPlugin(plugin)
  }
  addPluginsSync(plugins) {
    for (const plugin of plugins) this.addPluginSync(plugin)
  }
  async removePlugin(plugin, dispose = !0) {
    const pluginType = getPluginType(plugin);
    this.plugins[pluginType] && (await plugin.onRemove(this), delete this.plugins[pluginType],
      dispose && plugin.onDispose && await plugin.onDispose(this), this.setDirty(plugin))
  }
  removePluginSync(plugin, dispose = !0) {
    const pluginType = getPluginType(plugin);
    this.plugins[pluginType] && (plugin.onRemove(this), delete this.plugins[pluginType], dispose &&
      plugin.onDispose && plugin.onDispose(this), this.setDirty(plugin))
  }
  createCamera(e) {
    var t;
    const r = null !== (t = e.userData.iCamera) && void 0 !== t ? t : new CameraController(e, {
      controlsMode: "", aspect: "auto"
    }, this._canvas);
    return void 0 === e.userData.autoLookAtTarget ? (r.autoLookAtTarget = !1, e.userData
      .autoLookAtTarget = !1) : r.autoLookAtTarget = e.userData.autoLookAtTarget, r
  }
  setSize(e) {
    this._canvas.style.width = (null == e ? void 0 : e.width) ? e.width + "px" : "100%", this
      ._canvas.style.height = (null == e ? void 0 : e.height) ? e.height + "px" : "100%", this
      ._canvas.offsetHeight, this.resize()
  }
  async doOnce(eventName, handler) {
    return new Promise((resolve => {
      const listener = async (...args) => {
        this.removeEventListener(eventName, listener), resolve(await (null == handler ? void 0 :
          handler(...args)))
      };
      this.addEventListener(eventName, listener)
    }))
  }
  setBackgroundColor(color) {
    return console.warn(
        "viewer.setBackground is deprecated, use viewer.scene.setBackgroundColor instead."), this
      .setBackgroundColor(e)
  }
  setBackground(background) {
    if (console.warn("viewer.setBackground is deprecated, use viewer.scene.setBackground instead."),
      this._rawBackground = background, null == e || "string" != typeof e && "number" != typeof e &&
      !e.isColor) !e && this.useRgbm && this.console.error(
      "Transparent background not supported with HDR RGBM rendering mode");
    else if (background === envMapBackground) return this.scene.setBackground("environment");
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
  resetCamera({ rootObject, centerOffset = new Vector3(1, 1, 1), targetOffset = new Vector3(0, 0,
      0), ...rest } = {}) {
    if (this.scene.activeCamera) {
      const target = rootObject || this.scene.modelRoot?.modelObject;
      if (!target || !target.children || target.children.length === 0) return;
      this.scene.matrixWorldNeedsUpdate = !0, this.scene.updateMatrixWorld(!0);
      const n = rootObject ? (new Box3B).expandByObject(rootObject, !0, !0) : this.scene
          .getBounds(!0),
        i = n.getCenter(new Vector3),
        o = .5 * n.getSize(new Vector3).length();
      i.add(centerOffset.clone().multiplyScalar(o)), this.scene.activeCamera.position =
        new Vector3(i.x + targetOffset.x * o, i.y + targetOffset.y * o, i.z + targetOffset.z * o),
        this.scene.activeCamera.target = i, this.setDirty()
    }
  }
  async fitToView(object, padding = 1.5, axis, duration) {
    var controls, minDistance;
    const cameraViews = this.getPluginByType("CameraViews");
    cameraViews ? await (null == cameraViews ? void 0 : cameraViews.animateToFitObject(object,
      padding, axis, duration, {
        min: (null !== (minDistance = null === (controls = this.scene.activeCamera.getControls()) ||
            void 0 === controls ? void 0 : controls.minDistance) && void 0 !== minDistance ?
          minDistance : .5) + .5,
        max: 1e3
      })) : this.console.error("CameraViews plugin is required for fitToView to work")
  }
  async createObject3D(e, t = !1) {
    var r;
    return null === (r = this.getManager()) || void 0 === r ? void 0 : r.addImportedSingle(e ||
      new Object3D, { autoScale: !1, pseudoCenter: !1, addToRoot: t })
  }
  createPhysicalMaterial(e) { return this.createMaterial("standard", e) }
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
  traverseSceneObjects(e) { this.scene.modelRoot.modelObject.traverse(e) }
  toJSON(e, t) {
    const r = Object.assign({
      version: ViewerApp.VERSION,
      type: "ViewerApp",
      metadata: { generator: "WebGiViewerApp", version: 1 },
      plugins: this.serializePlugins(e, t)
    }, serializeObject(this, !0, e));
    return r.backgroundIntensity = this.scene.backgroundIntensity, r.useLegacyLights = this.renderer
      .useLegacyLights, r.background = r.scene.background || r.scene.backgroundColor,
      "environment" === r.background && (r.background = "envMapBackground"), r
  }
  fromJSON(e, t) {
    var r, n, i, o, s;
    const a = { ...e };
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
          new Color).setHex(a.background, LinearSRGBColorSpace) : "string" == typeof a.background ?
        a.background = (new Color).setStyle(a.background, LinearSRGBColorSpace) : (null === (o = a
            .background) || void 0 === o ? void 0 : o.isColor) && (a.background = new Color(a
            .background)), (null === (s = a.background) || void 0 === s ? void 0 : s.isColor) ? (
          this.scene.backgroundColor = a.background, this.scene.background = null) : a.background ?
        (this.scene.backgroundColor = new Color("#ffffff"), a.scene.background = a.background) : (
          this.scene.backgroundColor = null, this.scene.background = null), delete a.background),
      deserializeObject(a, this, !0, t), Array.isArray(a.plugins) && this.deserializePlugins(a
        .plugins, t), this
  }
  get renderManager() { return this._renderer }
  get assetManager() { return this.getManager() }
  async load(url, options) {
    if (url) return await this.assetManager.addAssetSingle(url, options)
  }
  async setEnvironmentMap(e, { setBackground: t = !1, ...r } = {}) {
    return this.scene.environment = e && !e.isTexture ? await this.assetManager.importer
      .importSingle(e, r) || null : e || null, t ? this.setBackgroundMap(this.scene.environment) :
      this.scene.environment
  }
  async setBackgroundMap(e, { setEnvironment: t = !1, ...r } = {}) {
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

function getPluginType(plugin) {
  return plugin?.constructor?.PluginType || plugin?.PluginType || plugin?.type;
}

function createCanvas() {
  const canvas = document.createElement("canvas");
  return canvas.style.width = "100%", canvas.style.height = "100%", canvas
}

function legacySeparateMapSamplerUVFix(e, t) {
  const r = (e.version ? e.version : "0.0.0").split(".").map((e => parseInt(e)));
  if ("ViewerApp" !== e.type || 0 !== r[0] || !(r[1] < 7 || 7 === r[1] && r[2].toString()[0] < "6"))
    return;
  const n = new Set;
  t.forEach((e => e.traverse((e => { e.material && n.add(e.material) })))), n.forEach((e => {
    const t = e.map;
    if (!t) return;
    const r = t.repeat,
      n = t.offset,
      i = t.center,
      o = t.rotation;
    ["alphaMap", "aoMap", "bumpMap", "displacementMap", "emissiveMap", "lightMap",
      "metalnessMap", "normalMap", "roughnessMap", "transmissionMap"
    ].forEach((t => {
      const s = e[t];
      s && (s.repeat.copy(r), s.offset.copy(n), s.center.copy(i), s.rotation = o, s
        .needsUpdate = !0)
    })), e.needsUpdate = !0
  }))
}

function buildScreenShader(e) {
  return (null == e ? void 0 : e.isShaderPass2) ? e : new ShaderPass2({
    ...CopyShader,
    fragmentShader:
      `\n                       varying vec2 vUv;\n                       \n                       ${Array.isArray(e) ? e[0] : (null == e ? void 0 : e.pars) || ""}\n                       \n                       void main() {\n\n                            gl_FragColor = tDiffuseTexelToLinear (texture2D(tDiffuse, vUv));\n                            \n                            ${Array.isArray(e) ? e[1] : "string" == typeof e ? e : (null == e ? void 0 : e.main) || ""}\n                            \n                        }`,
    uniforms: { tDiffuse: { value: null } }
  }, "tDiffuse")
}

async function checkVersion() {
  var e;
  const t = window.location.href,
    r = "https://dev-sandbox.pixotronics.com/webgi/";
  if (!t.startsWith(r)) return !0;
  if (null !== new URLSearchParams(window.location.search).get("noUpdate")) return !0;
  const n = null === (e = t.match(/\/webgi\/([0-9.a-zA-Z-]+)/)) || void 0 === e ? void 0 : e[1],
    i = (await (await fetch(r + "version.txt")).text()).split("\n")[0];
  if (n && n !== i) {
    if (confirm(`New version ${i} is available, do you want to open?`)) {
      const e = window.location.href.replace(n, i);
      return window.location.href = e, !1
    }
    window.location.href.includes("noUpdate") || (window.location.href += (window.location.href
      .includes("?") ? "&" : "?") + "noUpdate")
  }
  return !0
}
