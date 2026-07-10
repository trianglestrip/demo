/**
 * @layer unique
 * @file parallax-camera-controller-plugin.js
 * @size 7876 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let ParallaxCameraControllerPlugin = ParallaxCameraControllerPlugin_1 =
class extends AViewerPlugin {
  constructor() {
    super(), this.enabled = !1, this.enableEdit = !1, this.invert = !1, this.sensitivity = .5,
      this.focalPointHit = new three_module.Vector3 /* Pq0 */(0, 0, 0), this.damping = .5, this.cameraView =
      "", this._target = new three_module.Vector3 /* Pq0 */, this._center = new three_module.Vector3 /* Pq0 */, this
      ._pointerDown = !1, this._focalDistance = 100, this._updateProjectionMatrix = () => {
        var e, t;
        if (!this.enabled) return void(null === (t = (e = this._object)
          ._updateProjectionMatrixParallax) || void 0 === t || t.call(e));
        const r = this._object,
          n = r.near;
        let i = n * Math.tan(.5 * three_module.MathUtils /* cj9 */.DEG2RAD * r.fov) / r.zoom,
          o = 2 * i,
          s = r.aspect * o,
          a = -.5 * s;
        if (null !== r.view && r.view.enabled) {
          const e = r.view.fullWidth,
            t = r.view.fullHeight;
          a += r.view.offsetX * s / e, i -= r.view.offsetY * o / t, s *= r.view.width / e, o *=
            r.view.height / t
        }
        a -= this._offX * n / this._focalDistance, i -= this._offY * n / this._focalDistance;
        const l = r.filmOffset;
        0 !== l && (a += n * l / r.getFilmWidth()), r.projectionMatrix.makePerspective(a, a + s,
          i, i - o, n, r.far), r.projectionMatrixInverse.copy(r.projectionMatrix).invert()
      }, this._preFrame = e => {
        this.update(e.deltaTime)
      }, this._offX = 0, this._offY = 0, this._xDamper = new M, this._yDamper = new M, this
      ._onEnabledChange = this._onEnabledChange.bind(this), this._onDampingChange = this
      ._onDampingChange.bind(this), this._onObjectHit = this._onObjectHit.bind(this), this
      ._onActiveCameraChange = this._onActiveCameraChange.bind(this)
  }
  async onAdded(e) {
    var t, r, n;
    await super.onAdded(e), GyroInputDevice.IsCompatible() ? this._input = new GyroInputDevice(
        e) : this._input = new MouseInputDevice, e.scene.addEventListener("activeCameraChange",
        this._onActiveCameraChange), this.addIndicator(), e.addEventListener("preFrame", this
        ._preFrame), null === (t = this._viewer) || void 0 === t || t.container
      .addEventListener("pointerdown", this.onPointerDown.bind(this)), null === (r = this
        ._viewer) || void 0 === r || r.container.addEventListener("pointerup", this.onPointerUp
        .bind(this)), null === (n = e.getPluginByType("Picking")) || void 0 === n || n
      .addEventListener("hitObject", this._onObjectHit), this._onEnabledChange()
  }
  _onActiveCameraChange() {
    var e, t, r, n;
    this._object && (null === (e = this._object) || void 0 === e ? void 0 : e
        ._updateProjectionMatrixParallax) && (this._object.updateProjectionMatrix = this._object
        ._updateProjectionMatrixParallax, delete this._object._updateProjectionMatrixParallax),
      this._focalDistance = .01, this._object = null === (t = this._viewer) || void 0 === t ?
      void 0 : t.scene.activeCamera.cameraObject, (null === (r = this._object) || void 0 === r ?
        void 0 : r.isOrthographicCamera) ? null === (n = this._viewer) || void 0 === n || n
      .console.warn("ParallaxCameraControllerPlugin: Orthographic camera is not supported") :
      this.enabled && (this._object._updateProjectionMatrixParallax = this._object
        .updateProjectionMatrix, this._object.updateProjectionMatrix = this
        ._updateProjectionMatrix)
  }
  addIndicator() {
    var e;
    this._viewer && (this._indicator && this._indicator.remove(), this._indicator = document
      .createElement("div"), this._indicator.style.width = "40px", this._indicator.style
      .height = "40px", this._indicator.style.borderRadius = "100%", this._indicator.style
      .border = "4px solid #ff4444", this._indicator.style.transform =
      "translate(-50%, -50%)", this._indicator.style.position = "absolute", this._indicator
      .style.top = "0", this._indicator.style.left = "0", this._indicator.style.zIndex =
      "10000", this._indicator.style.opacity = "0", this._indicator.style.transition =
      "opacity 0.5s", this._indicator.style.pointerEvents = "none", null === (e = this
        ._viewer) || void 0 === e || e.container.appendChild(this._indicator))
  }
  onPointerDown(e) {
    this.enabled && this._viewer && (this._pointerDown = !0, this.enableEdit && this
      ._indicator && (this._indicator.style.top = e.clientY - this._viewer.container
        .offsetTop + "px", this._indicator.style.left = e.clientX - this._viewer.container
        .offsetLeft + "px"))
  }
  onPointerUp() {
    this._pointerDown = !1
  }
  update(e) {
    if (!this.enabled || this._pointerDown || !this._input || !this._object || !this._viewer)
      return;
    this._viewer.scene.activeCamera.setInteractions(!1, ParallaxCameraControllerPlugin_1
      .PluginType), this._updateFocalDistance();
    const t = this._object.matrixWorld.elements,
      r = new three_module.Vector3 /* Pq0 */(t[0], t[1], t[2]),
      n = new three_module.Vector3 /* Pq0 */(t[4], t[5], t[6]);
    this._object.position.copy(this._center), this._viewer.scene.activeCamera.positionUpdated();
    let i = this.sensitivity;
    this.invert && (i *= -1), this._offX = this._xDamper.update(this._offX, this._input
      .getOffsetFromCenter().x * i, e, 1), this._offY = this._yDamper.update(this._offY, this
      ._input.getOffsetFromCenter().y * i, e, 1);
    const o = this._object;
    o.position.add(n.multiplyScalar(this._offY)).add(r.multiplyScalar(this._offX)), o
      .updateProjectionMatrix(), o.updateMatrixWorld(), this._dirty = !0
  }
  _onObjectHit(e) {
    var t, r;
    e.intersects.intersect && this.enableEdit && (this.focalPointHit.copy(e.intersects.intersect
      .point), e.intersects.selectedObject = null, null === (r = null === (t = this
      .uiConfig) || void 0 === t ? void 0 : t.uiRefresh) || void 0 === r || r.call(t,
      "postFrame", !0), this._indicator && (this._indicator.style.display = "block", this
      ._indicator.style.opacity = "1", setTimeout((() => {
        var e, t;
        this._indicator.style.opacity = "0", setTimeout((() => this._indicator.style
          .display = "none"), 600), null === (t = null === (e = this.uiConfig) ||
          void 0 === e ? void 0 : e.uiRefresh) || void 0 === t || t.call(e,
          "postFrame", !0)
      }), 200)))
  }
  _updateFocalDistance() {
    if (!this._object) return;
    const e = this._object,
      t = new three_module.Vector3 /* Pq0 */;
    e.getWorldDirection(t), t.normalize(), this._focalDistance = this.focalPointHit.clone().sub(
      e.position).dot(t)
  }
  _onEnabledChange() {
    var e, t, r;
    if (this._viewer) {
      if (this.enabled) {
        if (null === (e = this._input) || void 0 === e || e.connect(), this
          ._onActiveCameraChange(), !this._object) return;
        this._viewer.scene.activeCamera.setInteractions(!1, ParallaxCameraControllerPlugin_1
          .PluginType);
        const t = this._viewer.getPluginByType("CameraViews"),
          r = null == t ? void 0 : t.camViews.find((e => e.name === this.cameraView));
        t && r && t.setCurrentCameraView(r), this._updateFocalDistance(), this._center.copy(this
          ._object.position), this._object.lookAt(this._viewer.scene.activeCamera.target)
      } else if (this._object) {
        this._onActiveCameraChange(), this._viewer.scene.activeCamera.setInteractions(!0,
          ParallaxCameraControllerPlugin_1.PluginType), this._object.position.copy(this
          ._center), this._object.lookAt(this._viewer.scene.activeCamera.target);
        const e = this._object;
        e.updateProjectionMatrix(), e.updateMatrixWorld()
      }
      null === (r = null === (t = this.uiConfig) || void 0 === t ? void 0 : t.uiRefresh) ||
        void 0 === r || r.call(t, "postFrame", !0)
    }
  }
  _onDampingChange() {
    this._xDamper && this._yDamper && (this._xDamper.setDecayTime(100 * this.damping), this
      ._yDamper.setDecayTime(100 * this.damping))
  }
  dispose() {
    var e;
    null === (e = this._input) || void 0 === e || e.disconnect()
  }
};
ParallaxCameraControllerPlugin.PluginType = "ParallaxCameraControllerPlugin",
  ParallaxCameraControllerPlugin_decorate([I(ParallaxCameraControllerPlugin.prototype
      ._onEnabledChange), serialize(), uiToggle("Enabled")], ParallaxCameraControllerPlugin
    .prototype, "enabled", void 0), ParallaxCameraControllerPlugin_decorate([serialize(), uiToggle(
    "enableEdit")], ParallaxCameraControllerPlugin.prototype, "enableEdit", void 0),
  ParallaxCameraControllerPlugin_decorate([serialize(), uiToggle("Invert")],
    ParallaxCameraControllerPlugin.prototype, "invert", void 0),
  ParallaxCameraControllerPlugin_decorate([serialize(), uiSlider("Sensitivity", [.1, 2], .01)],
    ParallaxCameraControllerPlugin.prototype, "sensitivity", void 0),
  ParallaxCameraControllerPlugin_decorate([serialize("focalPoint"), uiVector("Focal Point Hit",
    void 0, .001)], ParallaxCameraControllerPlugin.prototype, "focalPointHit", void 0),
  ParallaxCameraControllerPlugin_decorate([I(ParallaxCameraControllerPlugin.prototype
      ._onDampingChange), serialize(), uiSlider("Damping", [0, 1], .001)],
    ParallaxCameraControllerPlugin.prototype, "damping", void 0),
  ParallaxCameraControllerPlugin_decorate([serialize(), uiInput("Camera View")],
    ParallaxCameraControllerPlugin.prototype, "cameraView", void 0),
  ParallaxCameraControllerPlugin = ParallaxCameraControllerPlugin_1 =
  ParallaxCameraControllerPlugin_decorate([uiFolder("Parallax Camera Controller")],
    ParallaxCameraControllerPlugin);

