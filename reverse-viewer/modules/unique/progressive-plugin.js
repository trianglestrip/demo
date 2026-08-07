/**
 * @layer unique
 * @file progressive-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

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

