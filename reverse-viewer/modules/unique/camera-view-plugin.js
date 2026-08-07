/**
 * @layer unique
 * @file camera-view-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class CameraViewPlugin extends AViewerPlugin {
  get animationLooping() {
    return this._animationLooping
  }
  get animating() {
    return this._animating
  }
  constructor() {
    super(), this.enabled = !0, this._cameraViews = [], this.viewLooping = !1, this.viewPauseTime =
      200, this.animEase = "easeInOutSine", this.animDuration = 1e3, this.rotationOffset = .25, this
      .interpolateMode = "spherical", this.splineCurve = "chordal", this.animateOnScroll = !1, this
      .seekOnScroll = !1, this._animating = !1, this.dependencies = [], this._scrollAnimationState =
      0, this.scrollAnimationDamping = .1, this._updaters = [], this._lastFrameTime = 0, this
      ._fadeDisabled = !1, this._viewQueue = [], this._animationLooping = !1, this
      ._infiniteLooping = !0, this._driver = e => ({
        start: () => this._updaters.push({
          u: e,
          time: 0
        }),
        stop: () => this._updaters.splice(this._updaters.findIndex((t => t.u === e)), 1)
      }), this.focusNext = (e = !0) => {
        if (this._animating) return;
        if (this._cameraViews.length < 2) return;
        let t = this._cameraViews.findIndex((e => e === this._currentView));
        t < 0 && (t = -1), t += 1, e ? t %= this._cameraViews.length : t = Math.min(t, this
          ._cameraViews.length - 1), this.focusView(this._cameraViews[t])
      }, this.focusPrevious = (e = !0) => {
        if (this._animating) return;
        if (this._cameraViews.length < 2 || !this._currentView) return;
        let t = this._cameraViews.findIndex((e => e === this._currentView));
        t < 0 && (t = 0), t -= 1, t = e ? (t + this._cameraViews.length) % this._cameraViews
          .length : Math.max(t, 0), this.focusView(this._cameraViews[t])
      }, this._popAnimations = [], this.uiConfig = {
        type: "folder",
        label: "Camera Views",
        children: [() => [...this._cameraViews.map((e => e.uiConfig))], ...generateUiConfig(this)]
      }, this.addCurrentView = this.addCurrentView.bind(this), this.animateAllViews = this
      .animateAllViews.bind(this), this.recordAllViews = this.recordAllViews.bind(this), this
      .resetToFirstView = this.resetToFirstView.bind(this), this._wheel = this._wheel.bind(this),
      this._pointerMove = this._pointerMove.bind(this), this._postFrame = this._postFrame.bind(this)
  }
  get camViews() {
    return this._cameraViews
  }
  _wheel(e) {
    this.enabled && (this.seekOnScroll && !this._animating || Math.abs(e.deltaY) > .001 && (this
      ._scrollAnimationState = -1 * Math.sign(e.deltaY)))
  }
  _pointerMove(e) {
    var t;
    if (this.enabled && !this._animating && this.seekOnScroll) {
      const r = null === (t = this._viewer) || void 0 === t ? void 0 : t.scene.activeCamera;
      if (!r) return;
      const n = new three_module.YHV,
        i = r.position,
        o = r.target,
        s = (new three_module.PTz).setFromUnitVectors(r.cameraObject.up, new three_module.Pq0(0, 1,
          0)),
        a = s.clone().invert(),
        l = i.clone().sub(o);
      l.applyQuaternion(s), n.setFromVector3(l), n.theta += this.rotationOffset * e.movementX / this
        ._viewer.canvas.clientWidth, n.phi += this.rotationOffset * e.movementY / this._viewer
        .canvas.clientHeight, n.makeSafe(), l.setFromSpherical(n), l.applyQuaternion(a), i.copy(o)
        .add(l), r.positionUpdated(!1), r.targetUpdated()
    }
  }
  async onAdded(e) {
    await super.onAdded(e), e.addEventListener("preFrame", (e => {
      this.seekOnScroll || this._animating ? this._viewer.scene.activeCamera
        .setInteractions(!1, CameraViewPlugin.PluginType) : this._viewer.scene.activeCamera
        .setInteractions(!0, CameraViewPlugin.PluginType)
    })), e.addEventListener("postFrame", this._postFrame), window.addEventListener("wheel", this
      ._wheel), window.addEventListener("pointermove", this._pointerMove)
  }
  _postFrame() {
    var e, t;
    if (!this._viewer) return;
    if (!this.enabled || !this._animating) return this._lastFrameTime = 0, void(this
      ._fadeDisabled && (null === (e = this._viewer.getPluginByType("FrameFade")) || void 0 ===
        e || e.enable(CameraViewPlugin.PluginType), this._fadeDisabled = !1));
    const r = _() / 1e3;
    this._lastFrameTime < 1 && (this._lastFrameTime = r - 1 / 60);
    let n = r - this._lastFrameTime;
    this._lastFrameTime = r, n *= this.animateOnScroll ? this._scrollAnimationState : 1;
    const i = null === (t = this._viewer.getPluginByType("Progressive")) || void 0 === t ? void 0 :
      t.postFrameConvergedRecordingDelta();
    if (i && i > 0 && (n = i), 0 !== i && (n *= 1e3, !(n <= 0 || (this._updaters.forEach((e => {
          let t = n;
          e.time + t < 0 && (t = -e.time), e.time += t, Math.abs(t) > .001 && e.u(t)
        })), this._scrollAnimationState < .001 ? this._scrollAnimationState = 0 : this
        ._scrollAnimationState *= 1 - this.scrollAnimationDamping, this._fadeDisabled)))) {
      const e = this._viewer.getPluginByType("FrameFade");
      e && (e.disable(CameraViewPlugin.PluginType), this._fadeDisabled = !0)
    }
  }
  async onRemove(e) {
    return e.removeEventListener("postFrame", this._postFrame), window.removeEventListener(
        "wheel", this._wheel), window.removeEventListener("pointermove", this._pointerMove), super
      .onRemove(e)
  }
  async _animationLoop() {
    if (!this._animationLooping) {
      for (this._animationLooping = !0;
        (this.viewLooping || !this._infiniteLooping) && this.enabled && !(this._cameraViews
          .length < 1);) {
        if (0 === this._viewQueue.length) {
          if (!this._infiniteLooping) break;
          this._viewQueue.push(...this._cameraViews)
        }
        await this.animateToView(this._viewQueue.shift()), await pe(2 + this.viewPauseTime)
      }
      this._animationLooping = !1
    }
  }
  async animateAllViews() {
    if (this.enabled && !(this.viewLooping || this._cameraViews.length < 2)) {
      for (; this._viewQueue.length > 0;) this._viewQueue.pop();
      this._viewQueue.push(...this._cameraViews), this._viewQueue.push(this._viewQueue.shift()),
        this._infiniteLooping = !1, await this._animationLoop(), this._infiniteLooping = !0
    }
  }
  async resetToFirstView(e = 100) {
    this.enabled && (this._currentView = void 0, await this.animateToView(this._cameraViews[0],
      e), await pe(2))
  }
  async recordAllViews(e, t = !0) {
    var r;
    if (!this.enabled) return;
    const n = null === (r = this._viewer) || void 0 === r ? void 0 : r.getPluginByType(
      "CanvasRecorder");
    if (!n || !n.enabled) return;
    if (this._cameraViews.length < 1) return;
    if (n.isRecording()) return void console.error("CanvasRecorderPlugin is already recording");
    let i = !1;
    return this.viewLooping && (i = !0, this.viewLooping = !1), await this.resetToFirstView(),
      new Promise(((r, o) => {
        const s = () => {
            n.removeEventListener("start", a), n.removeEventListener("stop", s), n
              .removeEventListener("error", l)
          },
          a = async () => {
            var o;
            s(), null == e || e(), await this.animateAllViews();
            const a = await n.stopRecording();
            if (i && (this.viewLooping = !0), t) {
              const e = await (null === (o = this._viewer) || void 0 === o ? void 0 : o
                .prompt("Canvas Recorder: Save file as", "recording.mp4"));
              null !== e && a && await this._downloadBlob(a, e || "recording.mp4")
            }
            r(a)
          }, l = async () => {
            s(), o()
          };
        n.addEventListener("start", a), n.addEventListener("stop", s), n.addEventListener(
          "error", l), n.startRecording() || console.error("cannot start recording")
      }))
  }
  async addCurrentView() {
    if (!this.enabled) return;
    const e = this.getCurrentCameraView();
    this.addView(e)
  }
  addView(e) {
    var t, r;
    this._cameraViews.push(e), null === (r = (t = this.uiConfig).uiRefresh) || void 0 === r || r
      .call(t), this.dispatchEvent({
        type: "viewAdd",
        view: e
      })
  }
  getCurrentCameraView(e, t = !0, r) {
    var n, i, o;
    if (e || (e = null === (n = this._viewer) || void 0 === n ? void 0 : n.scene.activeCamera), !e)
      return new CameraView;
    const s = new three_module.Pq0;
    e.cameraObject.updateWorldMatrix(!0, !1);
    const a = e.cameraObject.matrixWorld;
    s.x = a.elements[4], s.y = a.elements[5], s.z = a.elements[6], s.normalize();
    const l = e.target.clone(),
      c = e.position.clone(),
      u = e.cameraObject.parent;
    u && (t ? c.applyMatrix4(u.matrixWorld) : s.transformDirection(u.matrixWorld.clone().invert()));
    const d = t ? e.cameraObject.getWorldQuaternion(new three_module.PTz) : e.cameraObject
      .quaternion.clone();
    return r ? (r.position.copy(c), r.target.copy(l), r.up.copy(s), r.quaternion.copy(d)) : ((r =
        new CameraView(c, l, s, d, 1)).focusView = async () => r && this.focusView(r), r
        .deleteView = () => r && this.deleteView(r), r.updateView = () => this
        .getCurrentCameraView(e, t, r)), null === (o = (i = r.uiConfig).uiRefresh) || void 0 ===
      o || o.call(i, "postFrame", !0), r
  }
  setCurrentCameraView(e) {
    var t;
    const r = null === (t = this._viewer) || void 0 === t ? void 0 : t.scene.activeCamera;
    r && (r.position.copy(e.position), r.target.copy(e.target), r.cameraObject.quaternion.copy(e
      .quaternion), r.positionUpdated())
  }
  async focusView(e) {
    return this.animateToView(e)
  }
  deleteView(e) {
    var t, r;
    const n = this._cameraViews.indexOf(e);
    n >= 0 && this._cameraViews.splice(n, 1), null === (r = (t = this.uiConfig).uiRefresh) ||
      void 0 === r || r.call(t), this.dispatchEvent({
        type: "viewDelete",
        view: e
      })
  }
  async stopAllAnimations() {
    for (this.viewLooping = !1, this._popAnimations.forEach((e => {
        var t;
        return null === (t = null == e ? void 0 : e.stop) || void 0 === t ? void 0 : t.call(e)
      })), this._popAnimations = []; this._animating || this._animationLooping;) await pe(100)
  }
  async animateToView(e, t, r, n = !1) {
    var i, o, s;
    const a = null === (i = this._viewer) || void 0 === i ? void 0 : i.scene.activeCamera;
    if (!a) return;
    if (this._animating) {
      this._popAnimations.forEach((e => (null == e ? void 0 : e.stop) && e.stop())), this
        ._popAnimations = [];
      let e = 0;
      for (; this._animating && (await pe(100), !(e++ > 20)););
      if (this._animating) return void console.warn(
        "Unable to stop all animations, maybe because of viewLooping?")
    }
    const l = null === (o = this._viewer) || void 0 === o ? void 0 : o.getPlugin(
      InteractionPromptPlugin);
    l && l.animationRunning && await l.stopAnimation({
      reset: !0
    }), this._currentView = e, this._animating = !0, this.dispatchEvent({
      type: "startViewChange",
      view: e
    }), void 0 === t && (t = this.animDuration), t = Math.max(10, t);
    const c = "function" == typeof r ? r : EasingFunctions[r || this.animEase],
      u = this._driver,
      d = [];
    this._popAnimations = [];
    const p = this._popAnimations,
      h = this.camViews.indexOf(e);
    let m = this.interpolateMode;
    if (h < 0 && "spline" === m && (console.warn(
        "CameraViewPlugin - Cannot animate along a spline with external camera view, fallback to spherical"
        ), m = "spherical"), "spherical" === m) d.push(animateCameraToViewSpherical(a, e, t * e
      .duration, c, u, p));
    else if ("linear" === m) {
      d.push(animateAsync({
        from: a.position.clone(),
        to: e.position.clone(),
        duration: t * e.duration,
        ease: c,
        driver: u,
        onUpdate: e => a.position = e,
        onComplete: () => a.position = e.position,
        onStop: () => {
          throw new Error("Animation stopped")
        }
      }, p)), d.push(animateAsync({
        from: a.target.clone(),
        to: e.target.clone(),
        duration: t * e.duration,
        ease: c,
        driver: u,
        onUpdate: e => {
          a.target = e, a.targetUpdated()
        },
        onComplete: () => {
          a.target = e.target, a.targetUpdated()
        }
      }, p));
      const r = a.cameraObject.quaternion.clone(),
        n = new three_module.PTz;
      d.push(animateAsync({
        from: 0,
        to: 1,
        duration: t * e.duration,
        ease: c,
        driver: u,
        onUpdate: t => {
          n.copy(r).slerp(e.quaternion, t), a.cameraObject.quaternion.copy(n), a
            .cameraObject.updateProjectionMatrix()
        },
        onComplete: () => {
          a.cameraObject.quaternion.copy(e.quaternion), a.cameraObject
            .updateProjectionMatrix()
        }
      }, p))
    } else if ("spline" === m) {
      const r = this.camViews.map((e => e.position.clone())),
        n = new three_module.B6O(r, !0, this.splineCurve, .75),
        i = e => {
          const t = new three_module.Pq0,
            i = 1 / r.length,
            o = ((0 === h ? r.length : h) - 1) * i;
          return n.getPointAt(o + e * i, t), t
        },
        o = this.camViews.map((e => e.target.clone())),
        s = new three_module.B6O(o, !0, this.splineCurve, .75),
        l = e => {
          const t = new three_module.Pq0,
            r = 1 / o.length,
            n = ((0 === h ? o.length : h) - 1) * r;
          return s.getPointAt(n + e * r, t), t
        };
      d.push(animateAsync({
        from: 0,
        to: 1,
        duration: t * e.duration,
        ease: c,
        driver: u,
        onUpdate: e => a.position = i(e),
        onComplete: () => a.position = i(1),
        onStop: () => {
          throw new Error("Animation stopped")
        }
      }, p)), d.push(animateAsync({
        from: 0,
        to: 1,
        duration: t * e.duration,
        ease: c,
        driver: u,
        onUpdate: e => {
          a.target = l(e), a.targetUpdated()
        },
        onComplete: () => {
          a.target = l(1), a.targetUpdated()
        }
      }, p))
    }
    await Promise.allSettled(d).catch((e => {
        if (n) throw e
      })), null === (s = this._viewer) || void 0 === s || s.setDirty(), this._animating = !1, this
      .dispatchEvent({
        type: "viewChange",
        view: e
      }), await pe(10)
  }
  fromJSON(e, t) {
    var r, n;
    return this._cameraViews.forEach((e => this.deleteView(e))), super.fromJSON(e, t) ? (this
      ._cameraViews.forEach((e => e.focusView = async () => this.focusView(e))), this._cameraViews
      .forEach((e => e.deleteView = () => this.deleteView(e))), this._cameraViews.forEach((e => e
        .updateView = () => this.getCurrentCameraView(void 0, void 0, e))), null === (n = (r =
        this.uiConfig).uiRefresh) || void 0 === n || n.call(r), this) : null
  }
  async animateToObject(e, t = 4, r, n, i = {
    min: .5,
    max: 5
  }) {
    if (!this._viewer) return;
    const o = (new Box3B).expandByObject(e || this._viewer.scene.modelRoot.modelObject, !1, !0),
      s = o.getCenter(new three_module.Pq0),
      a = o.getSize(new three_module.Pq0).length() / 2;
    await this.animateToTarget(Math.min(i.max, Math.max(i.min, a * t)), s, r, n)
  }
  async animateToFitObject(e, t = 1.5, r = 1e3, n, i = {
    min: .5,
    max: 50
  }) {
    if (!this._viewer) return;
    const o = (new Box3B).expandByObject(e || this._viewer.scene.modelRoot.modelObject, !1, !0),
      s = o.getCenter(new three_module.Pq0),
      a = this._viewer.scene.activeCamera.getFittingDistance(o);
    await this.animateToTarget(Math.min(i.max, Math.max(i.min, a * t)), s, r, n)
  }
  async animateToTarget(e, t, r, n) {
    const i = this.getCurrentCameraView();
    i.target.copy(t);
    const o = (new three_module.Pq0).subVectors(i.target, i.position).normalize();
    i.position.copy(o.multiplyScalar(-e).add(i.target)), await this.animateToView(i, r, n)
  }
  async _downloadBlob(e, t) {
    var r, n;
    const i = null === (r = this._viewer) || void 0 === r ? void 0 : r.getPluginByType(
      "FileTransferPlugin");
    i ? await i.exportFile(e, t) : null === (n = this._viewer) || void 0 === n || n.console.error(
      "FileTransferPlugin required to export/download file")
  }
}

