/**
 * @layer unique
 * @file gltf-animation-plugin.js
 * @size 11765 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let GLTFAnimationPlugin = GLTFAnimationPlugin_1 = class extends AViewerPlugin {
  get animationState() {
    return this._animationState
  }
  get animationTime() {
    return this._animationTime
  }
  get animationDuration() {
    return this._animationDuration
  }
  setTime(e) {
    this._animationTime = Math.max(0, Math.min(e, this._animationDuration))
  }
  _wheel({
    deltaY: e
  }) {
    this.enabled && Math.abs(e) > .001 && (this._scrollAnimationState = -1 * Math.sign(e))
  }
  _drag(e) {
    this.enabled && this._viewer && ("x" === this.dragAxis ? this._dragAnimationState = e.delta
      .x * this._viewer.canvas.width / 4 : this._dragAnimationState = e.delta.y * this._viewer
      .canvas.height / 4)
  }
  _postFrame() {
    var e, t;
    if (!this._viewer) return;
    const r = this._viewer,
      n = this.animateOnScroll,
      i = this.animateOnDrag;
    if (!this.enabled || this.animations.length < 1 || "playing" !== this._animationState && !n &&
      !i) return this._lastFrameTime = 0, void(this._fadeDisabled && (null === (e = this._viewer
      .getPluginByType("FrameFade")) || void 0 === e || e.enable(GLTFAnimationPlugin_1
      .PluginType), this._fadeDisabled = !1));
    if (this._animationTime < 1e-4 && this.dispatchEvent({
        type: "checkpointBegin"
      }), this.autoIncrementTime) {
      const e = _() / 1e3;
      this._lastFrameTime < 1 && (this._lastFrameTime = e - 1 / 30);
      let r = e - this._lastFrameTime;
      if (r *= this.animationSpeed, this._lastFrameTime = e, n && i ? r *= yt(this
          ._scrollAnimationState, this._dragAnimationState) : n ? r *= this
        ._scrollAnimationState : i && (r *= this._dragAnimationState), Math.abs(r) < 1e-4) return;
      const o = null === (t = this._viewer.getPluginByType("Progressive")) || void 0 === t ?
        void 0 : t.postFrameConvergedRecordingDelta();
      if (o && o > 0 && (r = o), 0 === o) return;
      const s = Math.abs(this.timeScale);
      this._animationTime += r * (s > 0 ? s : 1)
    }
    const o = this._animationTime - this._lastAnimationTime;
    this._lastAnimationTime = this._animationTime;
    const s = this.timeScale < 0 ? (isFinite(this._animationDuration) ? this._animationDuration :
      0) - this._animationTime : this._animationTime;
    if (this.animations.map((e => {
        e.mixer.setTime(s)
      })), !(Math.abs(o) < 1e-5)) {
      if (Math.abs(this._scrollAnimationState) < .001 ? this._scrollAnimationState = 0 : this
        ._scrollAnimationState *= 1 - this.scrollAnimationDamping, Math.abs(this
          ._dragAnimationState) < .001 ? this._dragAnimationState = 0 : this
        ._dragAnimationState *= 1 - this.dragAnimationDamping, this.dispatchEvent({
          type: "animationStep",
          delta: o,
          time: s
        }), r.scene.activeCamera.cameraObject.userData.__animatingCamera && r.scene.activeCamera
        .setDirty(), r.scene.refreshActiveCameraNearFar(), r.renderer.resetShadows(), r
      .setDirty(), !this._fadeDisabled) {
        const e = this._viewer.getPluginByType("FrameFade");
        e && (e.disable(GLTFAnimationPlugin_1.PluginType), this._fadeDisabled = !0)
      }
      this._animationTime >= this._animationDuration && this.dispatchEvent({
        type: "checkpointEnd"
      })
    }
  }
  constructor() {
    super(), this.enabled = !0, this._lastAnimationTime = 0, this.autoIncrementTime = !0, this
      .animations = [], this.loopAnimations = !0, this.loopRepetitions = 1 / 0, this.timeScale =
      1, this.animationSpeed = 1, this.animateOnScroll = !1, this._scrollAnimationState = 0, this
      .scrollAnimationDamping = .1, this.animateOnDrag = !1, this.dragAxis = "y", this
      .autoplayOnLoad = !1, this.syncMaxDuration = !1, this._dragAnimationState = 0, this
      .dragAnimationDamping = .3, this.dependencies = [AssetManagerPlugin], this
      ._pointerDragHelper = new me, this._lastFrameTime = 0, this._fadeDisabled = !1, this
      ._objectAdded = e => {
        var t;
        const r = e.object;
        if ("model" !== r.assetType || !r.modelObject) return;
        if (!this._viewer) return;
        let n = !1;
        const i = null === (t = e.options) || void 0 === t ? void 0 : t.addToRoot;
        r.modelObject.traverse((e => {
          var t;
          const o = e.animations;
          if (o.length < 1) return;
          const s = Math.max(...o.map((e => e.duration)));
          (null !== (t = r.modelObject.userData.gltfAnim_SyncMaxDuration) && void 0 !== t ?
            t : this.syncMaxDuration) && (o.forEach((e => e.duration = s)), r.modelObject
            .userData.gltfAnim_SyncMaxDuration = !0);
          const a = new three_module.AnimationMixer /* Iw4 */(i ? this._viewer.scene.modelObject : this._viewer
              .scene.modelRoot.modelObject),
            l = o.map((e => a.clipAction(e).setLoop(this.loopAnimations ? three_module.LoopRepeat /* aMy */ :
              three_module.LoopOnce /* G3T */, this.loopRepetitions)));
          l.forEach((e => e.clampWhenFinished = !0)), this.animations.push({
            mixer: a,
            clips: o,
            actions: l,
            duration: s
          }), n = !0
        })), n && (this._onPropertyChange(!this.autoplayOnLoad), this.autoplayOnLoad && this
          .playAnimation())
      }, this._animationTime = 0, this._animationDuration = 0, this._animationState = "none", this
      .uiConfig = void 0, this._lastAnimId = "", this.timelineMarkers = [], this._postFrame = this
      ._postFrame.bind(this), this._wheel = this._wheel.bind(this), this.playClips = this
      .playClips.bind(this), this.playClip = this.playClip.bind(this), this.playAnimation = this
      .playAnimation.bind(this), this.playPauseAnimation = this.playPauseAnimation.bind(this),
      this.pauseAnimation = this.pauseAnimation.bind(this), this.stopAnimation = this
      .stopAnimation.bind(this), this.resetAnimation = this.resetAnimation.bind(this), this
      ._onPropertyChange = this._onPropertyChange.bind(this), this._loaderCreate = this
      ._loaderCreate.bind(this), this._pointerDragHelper.addEventListener("drag", this._drag.bind(
        this))
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFTimelineMarkersExtensionImport(e, this)))
  }
  async onAdded(e) {
    var t, r, n, i, o, s;
    null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ? void 0 : t
        .importer) || void 0 === r || r.addEventListener("loaderCreate", this._loaderCreate), e
      .scene.addEventListener("addSceneObject", this._objectAdded), null === (s = null === (o =
          null === (i = null === (n = e.getPlugin(AssetManagerPlugin)) || void 0 === n ?
            void 0 : n.exporter) || void 0 === i ? void 0 : i.getExporter("gltf", "glb")) ||
        void 0 === o ? void 0 : o.extensions) || void 0 === s || s.push(
        glTFTimelineMarkersExtensionExport), e.addEventListener("postFrame", this._postFrame),
      window.addEventListener("wheel", this._wheel), this._pointerDragHelper.element = e.canvas;
    let a = -1;
    return Object.defineProperty(e.scene.modelRoot, "currentTimelineMarker", {
      get: () => a,
      set: t => e.scene.modelRoot.dispatchEvent({
        type: "animationTimelineMarker",
        marker: this.timelineMarkers[a = t]
      })
    }), e.scene.modelRoot.addEventListener("animationTimelineMarker", (({
      marker: e
    }) => {
      var t;
      if (!this._viewer) return;
      if (!e) return this._viewer.scene.activeCamera = null === (t = this._viewer) ||
        void 0 === t ? void 0 : t.scene.defaultCamera, void this._viewer.setDirty();
      const r = e.camera;
      r && (r.userData.__animatingCamera = !0, this._viewer.scene.activeCamera = this
        ._viewer.createCamera(r))
    })), super.onAdded(e)
  }
  async onRemove(e) {
    for (var t, r; this.animations.length;) this.animations.pop();
    return e.scene.removeEventListener("addSceneObject", this._objectAdded), null === (r =
        null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r || r.addEventListener("loaderCreate", this._loaderCreate), e
      .removeEventListener("postFrame", this._postFrame), window.removeEventListener("wheel",
        this._wheel), this._pointerDragHelper.element = void 0, super.onRemove(e)
  }
  _onPropertyChange(e = !0) {
    this._animationDuration = Math.max(...this.animations.map((({
        duration: e
      }) => e))) * (this.loopAnimations ? this.loopRepetitions : 1), "playing" === this
      ._animationState && e && this.playAnimation()
  }
  onStateChange() {
    var e, t;
    null === (t = null === (e = this.uiConfig) || void 0 === e ? void 0 : e.children) ||
      void 0 === t || t.map((e => e && Fe(e))).flat(2).forEach((e => {
        var t;
        return null === (t = null == e ? void 0 : e.uiRefresh) || void 0 === t ? void 0 : t
          .call(e)
      }))
  }
  playPauseAnimation() {
    "playing" === this._animationState ? this.pauseAnimation() : this.playAnimation()
  }
  async playClip(e, t = !1) {
    return this.playClips([e], t)
  }
  async playClips(e, t = !1) {
    const r = [];
    return this.animations.forEach((({
      actions: t
    }) => {
      t.forEach((t => {
        e.includes(t.getClip().name) && r.push(t)
      }))
    })), this.playAnimation(t, r)
  }
  async playAnimation(e = !1, t) {
    var r;
    if (!this.enabled) return;
    let n = !1;
    "playing" === this._animationState && (this.stopAnimation(!1), n = !0);
    let i = 0;
    const o = !t;
    t || (t = [], this.animations.forEach((({
      mixer: e,
      actions: r,
      clips: n
    }) => {
      t.push(...r)
    }))), n ? this.resetAnimation() : "paused" !== this.animationState && (t.forEach((e => {
      e.reset()
    })), this._animationTime = 0);
    const s = esm_browser_v4();
    this._lastAnimId = s;
    for (const e of t) e.setLoop(this.loopAnimations ? three_module.LoopRepeat /* aMy */ : three_module.LoopOnce /* G3T */, this
      .loopRepetitions), e.play(), i = Math.max(i, e.getClip().duration / Math.abs(e
      .timeScale));
    if (this._animationState = "playing", null === (r = this._viewer) || void 0 === r || r
      .setDirty(), o) {
      if (!isFinite(this._animationDuration)) return;
      await new Promise(((e, t) => {
        const r = () => {
          this.removeEventListener("checkpointEnd", r), e()
        };
        this.addEventListener("checkpointEnd", r)
      }))
    } else {
      const e = this.loopAnimations ? this.loopRepetitions : 1;
      if (i *= e, !isFinite(i)) return;
      await new Promise(((e, t) => {
        const r = t => {
          t.time >= i && (this.removeEventListener("animationStep", r), e())
        };
        this.addEventListener("animationStep", r)
      }))
    }
    s === this._lastAnimId && this.stopAnimation(e)
  }
  pauseAnimation() {
    var e;
    "playing" === this._animationState ? (this._animationState = "paused", null === (e = this
      ._viewer) || void 0 === e || e.setDirty()) : console.warn(
      "pauseAnimation called when animation was not playing.")
  }
  resumeAnimation() {
    var e;
    "paused" === this._animationState ? (this._animationState = "playing", null === (e = this
      ._viewer) || void 0 === e || e.setDirty()) : console.warn(
      "resumeAnimation called when animation was not paused.")
  }
  stopAnimation(e = !1) {
    var t, r;
    this._animationState = "stopped", e ? this.resetAnimation() : null === (t = this._viewer) ||
      void 0 === t || t.setDirty(), this._lastAnimId = "", this._viewer && this._fadeDisabled && (
        null === (r = this._viewer.getPluginByType("FrameFade")) || void 0 === r || r.enable(
          GLTFAnimationPlugin_1.PluginType), this._fadeDisabled = !1)
  }
  resetAnimation() {
    var e;
    "stopped" === this._animationState || "none" === this._animationState ? (this.animations
        .forEach((({
          mixer: e,
          actions: t,
          clips: r
        }) => {
          e.stopAllAction(), e.setTime(0)
        })), this._animationTime = 0, null === (e = this._viewer) || void 0 === e || e.setDirty()
        ) : this.stopAnimation(!0)
  }
};
GLTFAnimationPlugin.PluginType = "GLTFAnimation", GLTFAnimationPlugin.AnimationMarkersExtension =
  "WEBGI_animation_markers", GLTFAnimationPlugin_decorate([serialize()], GLTFAnimationPlugin
    .prototype, "autoIncrementTime", void 0), GLTFAnimationPlugin_decorate([uiMonitor()],
    GLTFAnimationPlugin.prototype, "animationState", null), GLTFAnimationPlugin_decorate([
  uiMonitor()], GLTFAnimationPlugin.prototype, "animationTime", null), GLTFAnimationPlugin_decorate(
    [uiMonitor()], GLTFAnimationPlugin.prototype, "animationDuration", null),
  GLTFAnimationPlugin_decorate([Ke(GLTFAnimationPlugin.prototype._onPropertyChange), uiToggle(
    "Loop", {
      limitedUi: !0
    }), serialize()], GLTFAnimationPlugin.prototype, "loopAnimations", void 0),
  GLTFAnimationPlugin_decorate([Ke(GLTFAnimationPlugin.prototype._onPropertyChange), serialize()],
    GLTFAnimationPlugin.prototype, "loopRepetitions", void 0), GLTFAnimationPlugin_decorate([
    uiSlider("Timescale", [-2, 2], .01), serialize()
  ], GLTFAnimationPlugin.prototype, "timeScale", void 0), GLTFAnimationPlugin_decorate([uiSlider(
    "Speed", [.1, 4], .1, {
      limitedUi: !0
    }), serialize()], GLTFAnimationPlugin.prototype, "animationSpeed", void 0),
  GLTFAnimationPlugin_decorate([uiToggle(), serialize()], GLTFAnimationPlugin.prototype,
    "animateOnScroll", void 0), GLTFAnimationPlugin_decorate([uiToggle(), serialize()],
    GLTFAnimationPlugin.prototype, "animateOnDrag", void 0), GLTFAnimationPlugin_decorate([
    uiDropdown("Drag Axis", [{
      label: "x"
    }, {
      label: "y"
    }]), serialize()
  ], GLTFAnimationPlugin.prototype, "dragAxis", void 0), GLTFAnimationPlugin_decorate([uiToggle(),
    serialize()
  ], GLTFAnimationPlugin.prototype, "autoplayOnLoad", void 0), GLTFAnimationPlugin_decorate([
    uiToggle("syncMaxDuration(dev)"), serialize()
  ], GLTFAnimationPlugin.prototype, "syncMaxDuration", void 0), GLTFAnimationPlugin_decorate([I(
      GLTFAnimationPlugin.prototype.onStateChange)], GLTFAnimationPlugin.prototype,
    "_animationState", void 0), GLTFAnimationPlugin_decorate([uiButton("Play/Pause", (e => ({
    label: () => "playing" === e.animationState ? "Pause" : "Play",
    limitedUi: !0
  })))], GLTFAnimationPlugin.prototype, "playPauseAnimation", null), GLTFAnimationPlugin_decorate([
    uiButton("Stop", {
      limitedUi: !0
    })
  ], GLTFAnimationPlugin.prototype, "stopAnimation", null), GLTFAnimationPlugin_decorate([uiButton(
    "Reset", {
      limitedUi: !0
    })], GLTFAnimationPlugin.prototype, "resetAnimation", null), GLTFAnimationPlugin =
  GLTFAnimationPlugin_1 = GLTFAnimationPlugin_decorate([uiFolder("GLTF Animations")],
    GLTFAnimationPlugin);

