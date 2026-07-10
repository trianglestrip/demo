/**
 * @layer unique
 * @file depth-of-field-plugin.js
 * @size 18023 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class DepthOfFieldPass extends ShaderPass2 {
  constructor() {
    super(combineDofShader, "colorTexture", "cocTexture", "blurTexture"), this.dofBlurMaterial =
      dofBlurMaterialPoisson, this.nearFarBlurScale = new three_module.Vector2 /* I9Y */(.25, .25), this
      .focalDepthRange = new three_module.Vector2 /* I9Y */(.5, 1.5), this.crossCenter = new three_module.Vector2 /* I9Y */(
        .5, .5), this.crossRadius = .04, this.crossAlpha = 1, this.crossColor = new three_module
      .Q1f(16750848), this.uiConfig = {
        type: "folder",
        label: "Depth of Field",
        children: [{
          type: "checkbox",
          label: "Enabled",
          limitedUi: !0,
          property: [this, "enabled"]
        }, {
          type: "slider",
          label: "Depth Range",
          bounds: [.5, 3],
          property: [this.focalDepthRange, "y"]
        }, {
          type: "slider",
          label: "Near Blur scale",
          bounds: [0, 1],
          property: [this.nearFarBlurScale, "x"]
        }, {
          type: "slider",
          label: "Far Blur scale",
          bounds: [0, 1],
          property: [this.nearFarBlurScale, "y"]
        }]
      }, this.material.extensions.derivatives = !0, this.computeCocMaterial =
      patchShaderEncodingSupport({
        uniforms: {
          colorTexture: {
            value: null
          },
          tNormalDepth: this.uniforms.tNormalDepth,
          cameraNearFar: this.uniforms.cameraNearFar,
          nearFarBlurScale: this.uniforms.nearFarBlurScale,
          focalDepthRange: this.uniforms.focalDepthRange
        },
        vertexShader: defaultVertex,
        fragmentShader: unpackGbuffer + "\n" + computeCoCDoF
      }, "colorTexture"), this.expandCocMaterial = patchShaderEncodingSupport({
        uniforms: {
          colorTexture: {
            value: null
          },
          colorTextureSize: {
            value: new three_module.Vector2 /* I9Y */
          },
          direction: {
            value: new three_module.Vector2 /* I9Y */
          },
          tNormalDepth: this.uniforms.tNormalDepth,
          nearFarBlurScale: this.uniforms.nearFarBlurScale
        },
        vertexShader: defaultVertex,
        fragmentShader: unpackGbuffer + "\n" + expandCoCDoF
      }, "colorTexture")
  }
  render(e, t, r, n, i) {
    if (!this.enabled) return;
    const o = e.baseRenderer,
      s = {
        minFilter: three_module.NearestFilter /* hxR */,
        magFilter: three_module.NearestFilter /* hxR */,
        type: three_module.HalfFloatType /* ix0 */,
        colorSpace: three_module.LinearSRGBColorSpace /* Zr2 */,
        sizeMultiplier: .5,
        format: three_module.RGBAFormat /* GWd */,
        depthBuffer: !1,
        generateMipmaps: !1
      },
      a = o.getTempTarget(s),
      l = o.getTempTarget(s);
    if (this.computeCocMaterial.uniforms.colorTexture.value = r.texture, o.blit(void 0, a, {
        material: this.computeCocMaterial
      }), this.expandCocMaterial.uniforms.colorTexture.value = a.texture, this.expandCocMaterial
      .uniforms.direction.value.set(1, 0), o.blit(void 0, l, {
        material: this.expandCocMaterial
      }), this.expandCocMaterial.uniforms.colorTexture.value = l.texture, this.expandCocMaterial
      .uniforms.direction.value.set(0, 1), o.blit(void 0, a, {
        material: this.expandCocMaterial
      }), this.dofBlurMaterial.uniforms.frameCount) this.dofBlurMaterial.uniforms.colorTexture
      .value = a.texture, o.blit(void 0, l, {
        material: this.dofBlurMaterial
      });
    else {
      const e = o.getTempTarget(s);
      this.dofBlurMaterial.uniforms.cocTexture.value = a.texture, this.dofBlurMaterial.uniforms
        .colorTexture.value = a.texture, this.dofBlurMaterial.uniforms.direction.value.set(1, 0),
        o.blit(void 0, e, {
          material: this.dofBlurMaterial
        }), this.dofBlurMaterial.uniforms.colorTexture.value = e.texture, this.dofBlurMaterial
        .uniforms.direction.value.set(0, 1), o.blit(void 0, l, {
          material: this.dofBlurMaterial
        }), o.releaseTempTarget(e)
    }
    this.material.uniforms.blurTexture.value = l.texture, this.material.uniforms.cocTexture
      .value = a.texture, super.render(e, t, r, n, i), o.releaseTempTarget(a), o
      .releaseTempTarget(l)
  }
}
DepthOfFieldPass_decorate([serialize(), uniform()], DepthOfFieldPass.prototype, "nearFarBlurScale",
  void 0), DepthOfFieldPass_decorate([serialize(), uniform()], DepthOfFieldPass.prototype,
  "focalDepthRange", void 0), DepthOfFieldPass_decorate([uniform()], DepthOfFieldPass.prototype,
  "crossCenter", void 0), DepthOfFieldPass_decorate([uniform()], DepthOfFieldPass.prototype,
  "crossRadius", void 0), DepthOfFieldPass_decorate([uniform()], DepthOfFieldPass.prototype,
  "crossAlpha", void 0), DepthOfFieldPass_decorate([uniform()], DepthOfFieldPass.prototype,
  "crossColor", void 0);
class AddBlendPass extends ShaderPass2 {
  constructor(e, t = 120) {
    super({
      vertexShader: CopyShader.vertexShader,
      fragmentShader: ze`
                uniform vec4 weight;
                uniform vec4 weight2;
                varying vec2 vUv;
                void main() {
                    vec4 texel = clamp(weight * tDiffuseTexelToLinear ( texture2D( tDiffuse, vUv ) ) + weight2 * tDiffuse2TexelToLinear ( texture2D( tDiffuse2, vUv ) ), vec4(0), vec4(MAX_INTENSITY));
                    gl_FragColor = texel;
                    #include <colorspace_fragment>
                }
            `,
      uniforms: {
        tDiffuse: {
          value: null
        },
        tDiffuse2: {
          value: e
        },
        weight: {
          value: new three_module.Vector4 /* IUQ */(1, 1, 1, 1)
        },
        weight2: {
          value: new three_module.Vector4 /* IUQ */(1, 1, 1, 1)
        }
      },
      defines: {
        MAX_INTENSITY: t
      }
    }, "tDiffuse", "tDiffuse2"), this.clear = !1, this.needsSwap = !0
  }
  set weights2(e) {
    this.uniforms.weight2.value.copy(e)
  }
  get weights2() {
    return this.uniforms.weight2.value
  }
  set weights1(e) {
    this.uniforms.weight.value.copy(e)
  }
  get weights1() {
    return this.uniforms.weight.value
  }
  set blendTexture(e) {
    this.uniforms.tDiffuse2.value = e
  }
}
var ProgressivePlugin_decorate = function(e, t, r, n) {
  var i, o = arguments.length,
    s = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, r) : n;
  if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) s = Reflect.decorate(e,
    t, r, n);
  else
    for (var a = e.length - 1; a >= 0; a--)(i = e[a]) && (s = (o < 3 ? i(s) : o > 3 ? i(t, r, s) :
      i(t, r)) || s);
  return o > 3 && s && Object.defineProperty(t, r, s), s
};
const offsets = [{
  x: 0,
  y: 0
}, {
  x: -.5,
  y: 0
}, {
  x: -.375,
  y: -.25
}, {
  x: -.1875,
  y: -.125
}, {
  x: -.125,
  y: -.375
}, {
  x: .0625,
  y: -.0625
}, {
  x: .125,
  y: -.3125
}, {
  x: .375,
  y: -.4375
}, {
  x: .3125,
  y: -.1875
}, {
  x: .25,
  y: .0625
}, {
  x: .4375,
  y: .25
}, {
  x: .1875,
  y: .3125
}, {
  x: 0,
  y: .4375
}, {
  x: -.0625,
  y: .1875
}, {
  x: -.25,
  y: .375
}, {
  x: -.4375,
  y: .5
}, {
  x: -.3125,
  y: .125
}];
class ProgressivePlugin extends MultiFilterPlugin {
  constructor(e = 2 * offsets.length) {
    super(), this._lastFrames = new Map, this.enabled = !0, this.jitter = !0, this
      ._hasSetOffset = !1, this.trackedJitterCameras = new Set, this._addSceneObject = e => {
        const t = e.object;
        (t.modelObject || t.lightObject) && (t.modelObject || t.lightObject).traverse((e => {
          var t;
          (null === (t = null == e ? void 0 : e.shadow) || void 0 === t ? void 0 : t
          .camera) && e.shadow.mapSize && this.trackedJitterCameras.add([e.shadow.camera, e
            .shadow.mapSize
          ])
        }))
      }, this._jitterCamera = e => {
        var t;
        const r = e.target;
        if (this.jitter && r.renderer.frameCount > 1) {
          const e = (e, t) => {
              const n = {
                ...offsets[r.renderer.frameCount % offsets.length]
              };
              e.setViewOffset(t.width, t.height, n.x, n.y, t.width, t.height)
            },
            n = r.scene.activeCamera.cameraObject;
          e(n, {
              width: r.canvas.clientWidth * r.renderer.displayCanvasScaling,
              height: r.canvas.clientHeight * r.renderer.displayCanvasScaling
            }), this.trackedJitterCameras.forEach((t => e(...t))), this._hasSetOffset = !0,
            null === (t = this._viewer) || void 0 === t || t.renderer.resetShadows()
        }
      }, this._resetCameraJitter = e => {
        const t = e.target;
        this._hasSetOffset && (t.scene.activeCamera.cameraObject.clearViewOffset(), this
          ._hasSetOffset = !1)
      }, this.uiConfig = generateUiFolder("Progressive", this), this.maxFrameCount = e
  }
  async onAdded(e) {
    return await super.onAdded(e)
  }
  async onRemove(e) {
    e.removeEventListener("preRender", this._jitterCamera), e.removeEventListener("postRender",
        this._resetCameraJitter), e.scene.removeEventListener("addSceneObject", this
        ._addSceneObject), this._lastFrames.forEach((t => e.renderer.disposeTarget(t))), this
      ._lastFrames.clear(), await super.onRemove(e)
  }
  get lastFrame() {
    var e;
    return this._lastFrames.get(null === (e = this._viewer) || void 0 === e ? void 0 : e.scene
      .renderCamera.cameraObject.uuid)
  }
  getLastFrame(e) {
    return e ? this._lastFrames.get(e.cameraObject.uuid) : this.lastFrame
  }
  createPasses(e) {
    e.addEventListener("preRender", this._jitterCamera), e.addEventListener("postRender", this
      ._resetCameraJitter), e.scene.addEventListener("addSceneObject", this._addSceneObject);
    const t = this,
      r = makeFilter(e, {
        passId: "progressive",
        get dirty() {
          var e;
          return t.jitter && ((null === (e = t._viewer) || void 0 === e ? void 0 : e.renderer
            .frameCount) || 0) < t.maxFrameCount
        },
        after: ["render"],
        before: ["combinedPost", "screen"],
        required: ["render"],
        passObject: new class extends AddBlendPass {
          render(r, n, i, o, s) {
            if (t.lastFrame) {
              if (e.renderer.frameCount < 1) return this.needsSwap = !1, void((null == i ?
                void 0 : i.texture) && e.renderer.blit(i.texture, t.lastFrame, {}));
              this.needsSwap = !0, super.render(r, n, i, o, s), e.renderer.blit(n.texture, t
                .lastFrame, {})
            } else e.console.error("lastFrame render target undefined")
          }
        }(void 0, e.renderer.maxHDRIntensity || 120),
        update() {
          if (!t.lastFrame && e.scene.renderCamera && t._lastFrames.set(e.scene.renderCamera
              .cameraObject.uuid, e.renderer.composerTarget.clone(!0)), !t.lastFrame)
          return void console.error("lastFrame render target undefined");
          let r = 1 / (Math.max(e.renderer.frameCount, 0) + 1);
          this.passObject.weights1.set(r, r, r, r), r = 1 - r, this.passObject.weights2.set(r,
              r, r, r), this.passObject.blendTexture = t.lastFrame.texture, this.passObject
            .material.uniformsNeedUpdate = !0
        }
      });
    return [r]
  }
  isConverged(e = !1) {
    var t;
    return ((null === (t = this._viewer) || void 0 === t ? void 0 : t.renderer.frameCount) ||
      0) >= this.maxFrameCount - 1 + (e ? 1 : 0)
  }
  updateShaderProperties(e) {
    var t, r;
    return e.uniforms.tLastFrame && (e.uniforms.tLastFrame.value = null !== (r = null === (t =
      this.lastFrame) || void 0 === t ? void 0 : t.texture) && void 0 !== r ? r : void 0), this
  }
  postFrameConvergedRecordingDelta(e = "CanvasRecorder") {
    const t = this._viewer.getPluginByType(e);
    return t && t.isRecording() && t.convergeMode ? this.isConverged(!0) ? 1 / t.videoFrameRate :
      0 : -1
  }
}
ProgressivePlugin.PluginType = "Progressive", ProgressivePlugin_decorate([serialize(), uiInput(
    "Frame count")], ProgressivePlugin.prototype, "maxFrameCount", void 0),
  ProgressivePlugin_decorate([serialize(), uiToggle("Jitter")], ProgressivePlugin.prototype,
    "jitter", void 0);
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
FrameFadePlugin.PluginType = "FrameFade";
var DepthOfFieldPlugin_decorate = function(e, t, r, n) {
  var i, o = arguments.length,
    s = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, r) : n;
  if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) s = Reflect.decorate(e,
    t, r, n);
  else
    for (var a = e.length - 1; a >= 0; a--)(i = e[a]) && (s = (o < 3 ? i(s) : o > 3 ? i(t, r, s) :
      i(t, r)) || s);
  return o > 3 && s && Object.defineProperty(t, r, s), s
};
class DepthOfFieldPlugin extends GenericFilterPlugin {
  passCtor(e) {
    return new DepthOfFieldPass
  }
  constructor(e = !0, t = !1) {
    super(), this.passId = "depthOfField", this._beforeFilters = ["progressive", "tonemap",
        "screen"
      ], this._afterFilters = ["render"], this._requiredFilters = ["render"], this
      .dependencies = [GBufferPlugin], this.enableEdit = !1, this._focalPointHit =
      new three_module.Vector3 /* Pq0 */(0, 0, 0), this.crossFadeTime = 200, this._focalPointHitTime = 0, this
      ._tempVec = new three_module.Vector3 /* Pq0 */, this.enabled = e, this.enableEdit = t, this._onObjectHit =
      this._onObjectHit.bind(this), this.setDirty = this.setDirty.bind(this)
  }
  setFocalPoint(e, t = !0, r = !1) {
    var n, i;
    this._focalPointHit.copy(e), t && (null === (i = null === (n = this._viewer) || void 0 === n ?
      void 0 : n.getPlugin(FrameFadePlugin)) || void 0 === i || i.startTransition(this
      ._frameFadeTime)), r && (this._focalPointHitTime = _()), this.setDirty()
  }
  getFocalPoint() {
    return this._focalPointHit
  }
  get depthRange() {
    var e, t;
    return null !== (t = null === (e = this.pass) || void 0 === e ? void 0 : e.passObject
      .focalDepthRange.y) && void 0 !== t ? t : 0
  }
  set depthRange(e) {
    this.pass && (this.pass.passObject.focalDepthRange.y = e), this.setDirty()
  }
  get nearBlurScale() {
    var e, t;
    return null !== (t = null === (e = this.pass) || void 0 === e ? void 0 : e.passObject
      .nearFarBlurScale.x) && void 0 !== t ? t : 0
  }
  set nearBlurScale(e) {
    this.pass && (this.pass.passObject.nearFarBlurScale.x = e), this.setDirty()
  }
  get farBlurScale() {
    var e, t;
    return null !== (t = null === (e = this.pass) || void 0 === e ? void 0 : e.passObject
      .nearFarBlurScale.y) && void 0 !== t ? t : 0
  }
  set farBlurScale(e) {
    this.pass && (this.pass.passObject.nearFarBlurScale.y = e), this.setDirty()
  }
  get _frameFadeTime() {
    return 2.5 * this.crossFadeTime
  }
  _onObjectHit(e) {
    var t, r;
    this._pass && e.intersects.intersect && this.enabled && this.enableEdit && (this
      ._focalPointHit.copy(e.intersects.intersect.point), this._focalPointHitTime = e.time, e
      .intersects.selectedObject = null, null === (r = null === (t = this._viewer) || void 0 ===
        t ? void 0 : t.getPlugin(FrameFadePlugin)) || void 0 === r || r.startTransition(this
        ._frameFadeTime), this.setDirty())
  }
  async onAdded(e) {
    var t;
    await super.onAdded(e), null === (t = e.getPluginByType("Picking")) || void 0 === t || t
      .addEventListener("hitObject", this._onObjectHit)
  }
  async onRemove(e) {
    var t;
    return null === (t = e.getPluginByType("Picking")) || void 0 === t || t.removeEventListener(
      "hitObject", this._onObjectHit), super.onRemove(e)
  }
  setDirty() {
    var e;
    null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  _update(e) {
    var t, r;
    if (!super._update(e)) return !1;
    const n = null === (t = this.pass) || void 0 === t ? void 0 : t.passObject;
    if (!n) return !1;
    const i = e.getPlugin(GBufferPlugin);
    null == i || i.updateShaderProperties(n.material), n.dofBlurMaterial.uniforms.frameCount && (
      null === (r = e.renderer) || void 0 === r || r.updateShaderProperties(n.dofBlurMaterial));
    const o = e.scene.renderCamera;
    if (!o) return !1;
    o.cameraObject.updateMatrixWorld(!0), o.updateShaderProperties(n.material), o.cameraObject
      .getWorldPosition(this._tempVec), this._tempVec.subVectors(this._focalPointHit, this
        ._tempVec), n.focalDepthRange.x = this._tempVec.length(), n.focalDepthRange.x *= o
      .cameraObject.getWorldDirection(new three_module.Vector3 /* Pq0 */).dot(this._tempVec.normalize());
    let s = (_() - this._focalPointHitTime) / this.crossFadeTime;
    if (s = 1 - Math.min(1, Math.max(0, s)), Math.abs(s - n.crossAlpha) > .01 && (n.crossAlpha =
        s, this.setDirty()), s > 0) {
      const e = this._tempVec.copy(this._focalPointHit).project(o.cameraObject).addScalar(1)
        .divideScalar(2);
      n.crossCenter.set(e.x, e.y), n.computeCocMaterial.uniformsNeedUpdate = !0, n
        .expandCocMaterial.uniformsNeedUpdate = !0
    }
    return !0
  }
  get uiConfig() {
    var e, t, r, n, i;
    if (this._uiConfig) return this._uiConfig;
    const o = null === (t = null === (e = this._pass) || void 0 === e ? void 0 : e.passObject) ||
      void 0 === t ? void 0 : t.uiConfig;
    return o ? (null === (n = null === (r = o.children) || void 0 === r ? void 0 : r.map((e => Fe(
        e)))) || void 0 === n || n.flat(2).forEach((e => e && (e.onChange = this.setDirty))),
      null === (i = o.children) || void 0 === i || i.push({
        type: "checkbox",
        label: "Enable Edit",
        limitedUi: !0,
        property: [this, "enableEdit"]
      }), this._uiConfig = o, o) : {}
  }
}
DepthOfFieldPlugin.PluginType = "DepthOfField", DepthOfFieldPlugin_decorate([serialize()],
    DepthOfFieldPlugin.prototype, "enableEdit", void 0), DepthOfFieldPlugin_decorate([serialize(
    "focalPoint")], DepthOfFieldPlugin.prototype, "_focalPointHit", void 0),
  DepthOfFieldPlugin_decorate([serialize()], DepthOfFieldPlugin.prototype, "crossFadeTime", void 0);

