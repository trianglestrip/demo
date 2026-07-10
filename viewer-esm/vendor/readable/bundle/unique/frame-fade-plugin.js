/**
 * @layer unique
 * @file frame-fade-plugin.js
 * @size 4271 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class FrameFadePlugin extends GenericFilterPlugin {
  async startTransition(e) {
    this._viewer && this._pass && !this.isDisabled() && (this._target || (this._target = this
        ._viewer.renderer.getTempTarget({
          sizeMultiplier: 1,
          minFilter: three_module.LinearFilter /* k6q */,
          magFilter: three_module.LinearFilter /* k6q */,
          colorSpace: this._viewer.renderer.composerTarget.texture.colorSpace
        })), this._fadeTimeState < 500 && (this._toSaveFrame = !0), this._fadeTimeState = Math
      .max(e, this._fadeTimeState), this._fadeTime = this._fadeTimeState, this.setDirty(),
      await pe(e))
  }
  stopTransition() {
    this._fadeTimeState = 0
  }
  constructor() {
    super(), this.passId = "frameFade", this._fadeTime = 0, this._fadeTimeState = 0, this
      ._toSaveFrame = !1, this._beforeFilters = ["progressive", "taa"], this._afterFilters = [
        "render"
      ], this._requiredFilters = ["render", "progressive"], this.dependencies = [
        ProgressivePlugin], this.isEditor = !1, this.fadeOnActiveCameraChange = !0, this
      .fadeOnMaterialUpdate = !0, this.fadeOnSceneUpdate = !0, this.pointerEnabled = !0, this
      ._fadeCam = e => !1 !== e.frameFade && !this.isEditor && this.fadeOnActiveCameraChange &&
      this.startTransition(e.fadeDuration || 1e3), this._fadeMat = e => {
        !1 !== e.frameFade && !this.isEditor && this.fadeOnMaterialUpdate && this.startTransition(
          e.fadeDuration || 200)
      }, this._fadeScene = e => {
        !1 !== e.frameFade && !this.isEditor && this.fadeOnSceneUpdate && this.startTransition(e
          .fadeDuration || 500)
      }, this._onPointerMove = e => {
        var t;
        const r = null === (t = this._viewer) || void 0 === t ? void 0 : t.canvas;
        if (!r) return void(this.pointerEnabled = !1);
        if (!e.buttons || e.target !== r) return void(this.pointerEnabled = !0);
        const n = r.getBoundingClientRect(),
          i = (e.clientX - n.left) / n.width,
          o = (e.clientY - n.top) / n.height;
        this.pointerEnabled = i < 0 || i > 1 || o < 0 || o > 1
      }, this._disabledBy = [], this.startTransition = this.startTransition.bind(this), this
      .stopTransition = this.stopTransition.bind(this), this._fadeCam = this._fadeCam.bind(this),
      this._fadeMat = this._fadeMat.bind(this)
  }
  async onAdded(e) {
    await super.onAdded(e), e.scene.addEventListener("activeCameraChange", this._fadeCam), e.scene
      .addEventListener("activeCameraUpdate", this.stopTransition), e.scene.addEventListener(
        "sceneMaterialUpdate", this._fadeMat), e.scene.addEventListener("sceneUpdate", this
        ._fadeScene), window.addEventListener("pointermove", this._onPointerMove)
  }
  async onRemove(e) {
    return e.scene.removeEventListener("activeCameraChange", this._fadeCam), e.scene
      .removeEventListener("activeCameraUpdate", this.stopTransition), e.scene
      .removeEventListener("sceneMaterialUpdate", this._fadeMat), e.scene.removeEventListener(
        "sceneUpdate", this._fadeScene), window.removeEventListener("pointermove", this
        ._onPointerMove), super.onRemove(e)
  }
  passCtor(e) {
    const t = this,
      r = e.getPlugin(ProgressivePlugin),
      n = new class extends AddBlendPass {
        constructor() {
          super(...arguments), this._lastTime = 0, this._saveNextFrame = !1, this.uiConfig =
            generateUiFolder("Frame Fade", this)
        }
        render(n, i, o, s, a) {
          this.needsSwap = !1;
          const l = t._target;
          if (!l || !t.pointerEnabled || !this.enabled || !t.dirty || t._fadeTimeState < .001 ||
            e.scene.renderCamera !== e.scene.activeCamera) return;
          t._toSaveFrame && (this._saveNextFrame = !0, t._toSaveFrame = !1), this
            ._saveNextFrame && r.lastFrame && (e.renderer.blit(r.lastFrame.texture, l), this
              ._lastTime = 0, this._saveNextFrame = !1), this.blendTexture = null == l ?
            void 0 : l.texture;
          const c = t._fadeTimeState / t._fadeTime;
          this.weights2.setScalar(c), this.weights2.w = 1, this.weights1.setScalar(1 - c), this
            .weights1.w = 1, super.render(n, i, o, s, a), this.needsSwap = !0;
          const u = _();
          this._lastTime < 10 && (this._lastTime = u - 10);
          const d = u - this._lastTime;
          this._lastTime = u, t._fadeTimeState -= d
        }
      }(void 0, e.renderer.maxHDRIntensity);
    return n.enabled = !0, n
  }
  setDirty() {
    var e;
    this.enabled && (null === (e = this._viewer) || void 0 === e || e.setDirty())
  }
  get dirty() {
    return this.enabled && this._fadeTimeState > 0
  }
  set dirty(e) {
    console.warn("FrameFadePlugin.dirty is readonly")
  }
  _update(e) {
    return !!super._update(e) && (this.isDisabled() && this.stopTransition(), this
      ._fadeTimeState < 1 && (this._toSaveFrame = !1, this._target && this._viewer && (this
        ._viewer.renderer.releaseTempTarget(this._target), this._target = void 0)), !0)
  }
  get uiConfig() {
    var e, t;
    return null === (t = null === (e = this.pass) || void 0 === e ? void 0 : e.passObject) ||
      void 0 === t ? void 0 : t.uiConfig
  }
  disable(e) {
    this._disabledBy.includes(e) || this._disabledBy.push(e)
  }
  enable(e) {
    const t = this._disabledBy.indexOf(e);
    t >= 0 && this._disabledBy.splice(t, 1)
  }
  isDisabled() {
    return !this.pointerEnabled || this._disabledBy.length > 0 || !this.enabled
  }
}

