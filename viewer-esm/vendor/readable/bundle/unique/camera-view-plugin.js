/**
 * @layer unique
 * @file camera-view-plugin.js
 * @size 12384 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/chunk-202/3036-camera-views.js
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
      ._infiniteLooping = !0, this._driver = driverFn => ({
        start: () => this._updaters.push({
          u: driverFn,
          time: 0
        }),
        stop: () => this._updaters.splice(this._updaters.findIndex((entry => entry.u === driverFn)), 1)
      }), this.focusNext = (loopForward = !0) => {
        if (this._animating) return;
        if (this._cameraViews.length < 2) return;
        let viewIndex = this._cameraViews.findIndex((view => view === this._currentView));
        viewIndex < 0 && (viewIndex = -1), viewIndex += 1, loopForward ? viewIndex %= this._cameraViews
          .length : viewIndex = Math.min(viewIndex, this._cameraViews.length - 1), this.focusView(this
            ._cameraViews[viewIndex])
      }, this.focusPrevious = (loopForward = !0) => {
        if (this._animating) return;
        if (this._cameraViews.length < 2 || !this._currentView) return;
        let viewIndex = this._cameraViews.findIndex((view => view === this._currentView));
        viewIndex < 0 && (viewIndex = 0), viewIndex -= 1, viewIndex = loopForward ? (viewIndex + this
          ._cameraViews.length) % this._cameraViews.length : Math.max(viewIndex, 0), this.focusView(this
          ._cameraViews[viewIndex])
      }, this._popAnimations = [], this.uiConfig = {
        type: "folder",
        label: "Camera Views",
        children: [() => [...this._cameraViews.map((view => view.uiConfig))], ...generateUiConfig(this)]
      }, this.addCurrentView = this.addCurrentView.bind(this), this.animateAllViews = this
      .animateAllViews.bind(this), this.recordAllViews = this.recordAllViews.bind(this), this
      .resetToFirstView = this.resetToFirstView.bind(this), this._wheel = this._wheel.bind(this),
      this._pointerMove = this._pointerMove.bind(this), this._postFrame = this._postFrame.bind(this)
  }
  get camViews() {
    return this._cameraViews
  }
  _wheel(wheelEvent) {
    this.enabled && (this.seekOnScroll && !this._animating || Math.abs(wheelEvent.deltaY) > .001 && (this
      ._scrollAnimationState = -1 * Math.sign(wheelEvent.deltaY)))
  }
  _pointerMove(pointerEvent) {
    if (this.enabled && !this._animating && this.seekOnScroll) {
      const activeCamera = this._viewer?.scene.activeCamera;
      if (!activeCamera) return;
      const spherical = new three_module.Spherical /* YHV */,
        cameraPosition = activeCamera.position,
        cameraTarget = activeCamera.target,
        upAlignQuat = (new three_module.Quaternion /* PTz */).setFromUnitVectors(activeCamera.cameraObject.up,
          new three_module.Vector3 /* Pq0 */(0, 1, 0)),
        inverseQuat = upAlignQuat.clone().invert(),
        offset = cameraPosition.clone().sub(cameraTarget);
      offset.applyQuaternion(upAlignQuat), spherical.setFromVector3(offset), spherical.theta += this
        .rotationOffset * pointerEvent.movementX / this._viewer.canvas.clientWidth, spherical.phi += this
        .rotationOffset * pointerEvent.movementY / this._viewer.canvas.clientHeight, spherical.makeSafe(),
        offset.setFromSpherical(spherical), offset.applyQuaternion(inverseQuat), cameraPosition.copy(
          cameraTarget).add(offset), activeCamera.positionUpdated(!1), activeCamera.targetUpdated()
    }
  }
  async onAdded(viewer) {
    await super.onAdded(viewer), viewer.addEventListener("preFrame", (() => {
      this.seekOnScroll || this._animating ? this._viewer.scene.activeCamera.setInteractions(!1,
        CameraViewPlugin.PluginType) : this._viewer.scene.activeCamera.setInteractions(!0,
        CameraViewPlugin.PluginType)
    })), viewer.addEventListener("postFrame", this._postFrame), window.addEventListener("wheel", this
      ._wheel), window.addEventListener("pointermove", this._pointerMove)
  }
  _postFrame() {
    if (!this._viewer) return;
    if (!this.enabled || !this._animating) return this._lastFrameTime = 0, void(this._fadeDisabled && (this
      ._viewer.getPluginByType("FrameFade")?.enable(CameraViewPlugin.PluginType), this._fadeDisabled = !
      1));
    const nowSeconds = now() / 1e3;
    this._lastFrameTime < 1 && (this._lastFrameTime = nowSeconds - 1 / 60);
    let deltaMs = nowSeconds - this._lastFrameTime;
    this._lastFrameTime = nowSeconds, deltaMs *= this.animateOnScroll ? this._scrollAnimationState : 1;
    const convergedDelta = this._viewer.getPluginByType("Progressive")?.postFrameConvergedRecordingDelta();
    if (convergedDelta && convergedDelta > 0 && (deltaMs = convergedDelta), 0 !== convergedDelta && (
        deltaMs *= 1e3, !(deltaMs <= 0 || (this._updaters.forEach((updater => {
          let step = deltaMs;
          updater.time + step < 0 && (step = -updater.time), updater.time += step, Math.abs(step) > .001 &&
            updater.u(step)
        })), this._scrollAnimationState < .001 ? this._scrollAnimationState = 0 : this
          ._scrollAnimationState *= 1 - this.scrollAnimationDamping, this._fadeDisabled)))) {
      const frameFade = this._viewer.getPluginByType("FrameFade");
      frameFade && (frameFade.disable(CameraViewPlugin.PluginType), this._fadeDisabled = !0)
    }
  }
  async onRemove(viewer) {
    return viewer.removeEventListener("postFrame", this._postFrame), window.removeEventListener("wheel", this
        ._wheel), window.removeEventListener("pointermove", this._pointerMove), super.onRemove(viewer)
  }
  async _animationLoop() {
    if (!this._animationLooping) {
      for (this._animationLooping = !0;
        (this.viewLooping || !this._infiniteLooping) && this.enabled && !(this._cameraViews.length < 1);) {
        if (0 === this._viewQueue.length) {
          if (!this._infiniteLooping) break;
          this._viewQueue.push(...this._cameraViews)
        }
        await this.animateToView(this._viewQueue.shift()), await timeout(2 + this.viewPauseTime)
      }
      this._animationLooping = !1
    }
  }
  async animateAllViews() {
    if (this.enabled && !(this.viewLooping || this._cameraViews.length < 2)) {
      for (; this._viewQueue.length > 0;) this._viewQueue.pop();
      this._viewQueue.push(...this._cameraViews), this._viewQueue.push(this._viewQueue.shift()), this
        ._infiniteLooping = !1, await this._animationLoop(), this._infiniteLooping = !0
    }
  }
  async resetToFirstView(duration = 100) {
    this.enabled && (this._currentView = void 0, await this.animateToView(this._cameraViews[0], duration),
      await timeout(2))
  }
  async recordAllViews(onStart, savePrompt = !0) {
    if (!this.enabled) return;
    const recorder = this._viewer?.getPluginByType("CanvasRecorder");
    if (!recorder || !recorder.enabled) return;
    if (this._cameraViews.length < 1) return;
    if (recorder.isRecording()) return void console.error("CanvasRecorderPlugin is already recording");
    let restoreLooping = !1;
    return this.viewLooping && (restoreLooping = !0, this.viewLooping = !1), await this.resetToFirstView(),
      new Promise(((resolve, reject) => {
        const cleanup = () => {
            recorder.removeEventListener("start", onRecordStart), recorder.removeEventListener("stop",
              cleanup), recorder.removeEventListener("error", onError)
          },
          onRecordStart = async () => {
            cleanup(), onStart?.(), await this.animateAllViews();
            const blob = await recorder.stopRecording();
            if (restoreLooping && (this.viewLooping = !0), savePrompt) {
              const filename = await this._viewer?.prompt("Canvas Recorder: Save file as", "recording.mp4");
              null !== filename && blob && await this._downloadBlob(blob, filename || "recording.mp4")
            }
            resolve(blob)
          }, onError = async () => {
            cleanup(), reject()
          };
        recorder.addEventListener("start", onRecordStart), recorder.addEventListener("stop", cleanup), recorder
          .addEventListener("error", onError), recorder.startRecording() || console.error(
            "cannot start recording")
      }))
  }
  async addCurrentView() {
    if (!this.enabled) return;
    const view = this.getCurrentCameraView();
    this.addView(view)
  }
  addView(view) {
    this._cameraViews.push(view), this.uiConfig.uiRefresh?.(), this.dispatchEvent({
      type: "viewAdd",
      view: view
    })
  }
  getCurrentCameraView(camera, worldSpace = !0, reuseView) {
    if (camera || (camera = this._viewer?.scene.activeCamera), !camera) return new CameraView;
    const up = new three_module.Vector3 /* Pq0 */;
    camera.cameraObject.updateWorldMatrix(!0, !1);
    const matrixWorld = camera.cameraObject.matrixWorld;
    up.x = matrixWorld.elements[4], up.y = matrixWorld.elements[5], up.z = matrixWorld.elements[6], up
      .normalize();
    const target = camera.target.clone(),
      position = camera.position.clone(),
      parent = camera.cameraObject.parent;
    parent && (worldSpace ? position.applyMatrix4(parent.matrixWorld) : up.transformDirection(parent
      .matrixWorld.clone().invert()));
    const quaternion = worldSpace ? camera.cameraObject.getWorldQuaternion(new three_module.Quaternion /* PTz */) :
      camera.cameraObject.quaternion.clone();
    return reuseView ? (reuseView.position.copy(position), reuseView.target.copy(target), reuseView.up.copy(up),
        reuseView.quaternion.copy(quaternion)) : ((reuseView = new CameraView(position, target, up, quaternion,
          1)).focusView = async () => reuseView && this.focusView(reuseView), reuseView.deleteView = () =>
        reuseView && this.deleteView(reuseView), reuseView.updateView = () => this.getCurrentCameraView(camera,
          worldSpace, reuseView)), reuseView.uiConfig.uiRefresh?.("postFrame", !0), reuseView
  }
  setCurrentCameraView(view) {
    const activeCamera = this._viewer?.scene.activeCamera;
    activeCamera && (activeCamera.position.copy(view.position), activeCamera.target.copy(view.target), activeCamera
      .cameraObject.quaternion.copy(view.quaternion), activeCamera.positionUpdated())
  }
  async focusView(view) {
    return this.animateToView(view)
  }
  deleteView(view) {
    const index = this._cameraViews.indexOf(view);
    index >= 0 && this._cameraViews.splice(index, 1), this.uiConfig.uiRefresh?.(), this.dispatchEvent({
      type: "viewDelete",
      view: view
    })
  }
  async stopAllAnimations() {
    for (this.viewLooping = !1, this._popAnimations.forEach((anim => anim?.stop?.())), this._popAnimations = [];
      this._animating || this._animationLooping;) await timeout(100)
  }
  async animateToView(view, duration, easeOrFn, throwOnStop = !1) {
    const activeCamera = this._viewer?.scene.activeCamera;
    if (!activeCamera) return;
    if (this._animating) {
      this._popAnimations.forEach((anim => (null == anim ? void 0 : anim.stop) && anim.stop())), this
        ._popAnimations = [];
      let waitCount = 0;
      for (; this._animating && (await timeout(100), !(waitCount++ > 20)););
      if (this._animating) return void console.warn(
        "Unable to stop all animations, maybe because of viewLooping?")
    }
    const interactionPrompt = this._viewer?.getPlugin(InteractionPromptPlugin);
    interactionPrompt && interactionPrompt.animationRunning && await interactionPrompt.stopAnimation({
      reset: !0
    }), this._currentView = view, this._animating = !0, this.dispatchEvent({
      type: "startViewChange",
      view: view
    }), void 0 === duration && (duration = this.animDuration), duration = Math.max(10, duration);
    const easeFn = "function" == typeof easeOrFn ? easeOrFn : EasingFunctions[easeOrFn || this.animEase],
      driver = this._driver,
      animations = [];
    this._popAnimations = [];
    const popAnimations = this._popAnimations,
      viewIndex = this.camViews.indexOf(view);
    let interpolateMode = this.interpolateMode;
    if (viewIndex < 0 && "spline" === interpolateMode && (console.warn(
        "CameraViewPlugin - Cannot animate along a spline with external camera view, fallback to spherical"
        ), interpolateMode = "spherical"), "spherical" === interpolateMode) animations.push(
      animateCameraToViewSpherical(activeCamera, view, duration * view.duration, easeFn, driver, popAnimations));
    else if ("linear" === interpolateMode) {
      animations.push(animateAsync({
        from: activeCamera.position.clone(),
        to: view.position.clone(),
        duration: duration * view.duration,
        ease: easeFn,
        driver: driver,
        onUpdate: position => activeCamera.position = position,
        onComplete: () => activeCamera.position = view.position,
        onStop: () => {
          throw new Error("Animation stopped")
        }
      }, popAnimations)), animations.push(animateAsync({
        from: activeCamera.target.clone(),
        to: view.target.clone(),
        duration: duration * view.duration,
        ease: easeFn,
        driver: driver,
        onUpdate: target => {
          activeCamera.target = target, activeCamera.targetUpdated()
        },
        onComplete: () => {
          activeCamera.target = view.target, activeCamera.targetUpdated()
        }
      }, popAnimations));
      const startQuat = activeCamera.cameraObject.quaternion.clone(),
        slerpQuat = new three_module.Quaternion /* PTz */;
      animations.push(animateAsync({
        from: 0,
        to: 1,
        duration: duration * view.duration,
        ease: easeFn,
        driver: driver,
        onUpdate: t => {
          slerpQuat.copy(startQuat).slerp(view.quaternion, t), activeCamera.cameraObject.quaternion.copy(
            slerpQuat), activeCamera.cameraObject.updateProjectionMatrix()
        },
        onComplete: () => {
          activeCamera.cameraObject.quaternion.copy(view.quaternion), activeCamera.cameraObject
            .updateProjectionMatrix()
        }
      }, popAnimations))
    } else if ("spline" === interpolateMode) {
      const positionSamples = this.camViews.map((v => v.position.clone())),
        positionCurve = new three_module.CatmullRomCurve3 /* B6O */(positionSamples, !0, this.splineCurve, .75),
        samplePosition = t => {
          const point = new three_module.Vector3 /* Pq0 */,
            segment = 1 / positionSamples.length,
            start = ((0 === viewIndex ? positionSamples.length : viewIndex) - 1) * segment;
          return positionCurve.getPointAt(start + t * segment, point), point
        },
        targetSamples = this.camViews.map((v => v.target.clone())),
        targetCurve = new three_module.CatmullRomCurve3 /* B6O */(targetSamples, !0, this.splineCurve, .75),
        sampleTarget = t => {
          const point = new three_module.Vector3 /* Pq0 */,
            segment = 1 / targetSamples.length,
            start = ((0 === viewIndex ? targetSamples.length : viewIndex) - 1) * segment;
          return targetCurve.getPointAt(start + t * segment, point), point
        };
      animations.push(animateAsync({
        from: 0,
        to: 1,
        duration: duration * view.duration,
        ease: easeFn,
        driver: driver,
        onUpdate: t => activeCamera.position = samplePosition(t),
        onComplete: () => activeCamera.position = samplePosition(1),
        onStop: () => {
          throw new Error("Animation stopped")
        }
      }, popAnimations)), animations.push(animateAsync({
        from: 0,
        to: 1,
        duration: duration * view.duration,
        ease: easeFn,
        driver: driver,
        onUpdate: t => {
          activeCamera.target = sampleTarget(t), activeCamera.targetUpdated()
        },
        onComplete: () => {
          activeCamera.target = sampleTarget(1), activeCamera.targetUpdated()
        }
      }, popAnimations))
    }
    await Promise.allSettled(animations).catch((err => {
      if (throwOnStop) throw err
    })), this._viewer?.setDirty(), this._animating = !1, this.dispatchEvent({
      type: "viewChange",
      view: view
    }), await timeout(10)
  }
  fromJSON(data, options) {
    return this._cameraViews.forEach((view => this.deleteView(view))), super.fromJSON(data, options) ? (this
      ._cameraViews.forEach((view => view.focusView = async () => this.focusView(view))), this._cameraViews
      .forEach((view => view.deleteView = () => this.deleteView(view))), this._cameraViews.forEach((view =>
        view.updateView = () => this.getCurrentCameraView(void 0, void 0, view))), this.uiConfig.uiRefresh
      ?.(), this) : null
  }
  async animateToObject(object, distanceScale = 4, duration, ease, bounds = {
    min: .5,
    max: 5
  }) {
    if (!this._viewer) return;
    const box = (new Box3B).expandByObject(object || this._viewer.scene.modelRoot.modelObject, !1, !0),
      center = box.getCenter(new three_module.Vector3 /* Pq0 */),
      radius = box.getSize(new three_module.Vector3 /* Pq0 */).length() / 2;
    await this.animateToTarget(Math.min(bounds.max, Math.max(bounds.min, radius * distanceScale)), center,
      duration, ease)
  }
  async animateToFitObject(object, fitScale = 1.5, duration = 1e3, ease, bounds = {
    min: .5,
    max: 50
  }) {
    if (!this._viewer) return;
    const box = (new Box3B).expandByObject(object || this._viewer.scene.modelRoot.modelObject, !1, !0),
      center = box.getCenter(new three_module.Vector3 /* Pq0 */),
      fitDistance = this._viewer.scene.activeCamera.getFittingDistance(box);
    await this.animateToTarget(Math.min(bounds.max, Math.max(bounds.min, fitDistance * fitScale)), center,
      duration, ease)
  }
  async animateToTarget(distance, target, duration, ease) {
    const view = this.getCurrentCameraView();
    view.target.copy(target);
    const direction = (new three_module.Vector3 /* Pq0 */).subVectors(view.target, view.position).normalize();
    view.position.copy(direction.multiplyScalar(-distance).add(view.target)), await this.animateToView(view,
      duration, ease)
  }
  async _downloadBlob(blob, filename) {
    const fileTransfer = this._viewer?.getPluginByType("FileTransferPlugin");
    fileTransfer ? await fileTransfer.exportFile(blob, filename) : this._viewer?.console.error(
      "FileTransferPlugin required to export/download file")
  }
}
CameraViewPlugin.PluginType = "CameraViews";
