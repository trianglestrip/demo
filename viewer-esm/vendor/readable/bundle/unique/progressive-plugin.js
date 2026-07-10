/**
 * @layer unique
 * @file progressive-plugin.js
 * @size 4118 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/progressive.js
 */

/**
 * 相机抖动偏移序列（Halton 风格子像素 jitter，16 帧循环）
 * 对照 chunk-202/progressive.js const c
 */
const PROGRESSIVE_JITTER_OFFSETS = [
  { x: 0, y: 0 },
  { x: -.5, y: 0 },
  { x: -.375, y: -.25 },
  { x: -.1875, y: -.125 },
  { x: -.125, y: -.375 },
  { x: .0625, y: -.0625 },
  { x: .125, y: -.3125 },
  { x: .375, y: -.4375 },
  { x: .3125, y: -.1875 },
  { x: .25, y: .0625 },
  { x: .4375, y: .25 },
  { x: .1875, y: .3125 },
  { x: 0, y: .4375 },
  { x: -.0625, y: .1875 },
  { x: -.25, y: .375 },
  { x: -.4375, y: .5 },
  { x: -.3125, y: .125 }
];

/**
 * Progressive 渲染插件 — 多帧累积抗锯齿
 *
 * filter 链（MultiFilterPlugin.createPasses → makeFilter）：
 *   passId:     "progressive"
 *   after:      ["render"]
 *   before:     ["combinedPost", "screen"]
 *   required:   ["render"]
 *   passObject: AddBlendPass 子类（累积混合上一帧到 lastFrame）
 *
 * 事件：
 *   preRender  → _jitterCamera（子像素 viewOffset + 阴影相机抖动）
 *   postRender → _resetCameraJitter
 *   addSceneObject → 追踪阴影相机
 */
class ProgressivePlugin extends MultiFilterPlugin {
  constructor(maxFrameCount = 2 * PROGRESSIVE_JITTER_OFFSETS.length) {
    super();
    this._lastFrames = new Map;
    this.enabled = !0;
    this.jitter = !0;
    this._hasSetOffset = !1;
    this.trackedJitterCameras = new Set;
    this._addSceneObject = event => {
      const sceneObject = event.object;
      (sceneObject.modelObject || sceneObject.lightObject) && (sceneObject.modelObject || sceneObject.lightObject)
        .traverse(node => {
          node?.shadow?.camera && node.shadow.mapSize && this.trackedJitterCameras
            .add([node.shadow.camera, node.shadow.mapSize]);
        });
    };
    this._jitterCamera = event => {
      const viewer = event.target;
      if (this.jitter && viewer.renderer.frameCount > 1) {
        const applyOffset = (camera, size) => {
          const offset = {
            ...PROGRESSIVE_JITTER_OFFSETS[viewer.renderer.frameCount % PROGRESSIVE_JITTER_OFFSETS.length]
          };
          camera.setViewOffset(size.width, size.height, offset.x, offset.y, size.width, size.height);
        };
        const activeCamera = viewer.scene.activeCamera.cameraObject;
        applyOffset(activeCamera, {
          width: viewer.canvas.clientWidth * viewer.renderer.displayCanvasScaling,
          height: viewer.canvas.clientHeight * viewer.renderer.displayCanvasScaling
        });
        this.trackedJitterCameras.forEach(pair => applyOffset(...pair));
        this._hasSetOffset = !0;
        this._viewer?.renderer.resetShadows();
      }
    };
    this._resetCameraJitter = event => {
      const viewer = event.target;
      this._hasSetOffset && (viewer.scene.activeCamera.cameraObject.clearViewOffset(), this._hasSetOffset = !1);
    };
    this.uiConfig = generateUiFolder("Progressive", this);
    this.maxFrameCount = maxFrameCount;
  }
  async onAdded(viewer) {
    return await super.onAdded(viewer);
  }
  async onRemove(viewer) {
    viewer.removeEventListener("preRender", this._jitterCamera);
    viewer.removeEventListener("postRender", this._resetCameraJitter);
    viewer.scene.removeEventListener("addSceneObject", this._addSceneObject);
    this._lastFrames.forEach(target => viewer.renderer.disposeTarget(target));
    this._lastFrames.clear();
    await super.onRemove(viewer);
  }
  get lastFrame() {
    return this._lastFrames.get(this._viewer?.scene.renderCamera.cameraObject.uuid);
  }
  getLastFrame(renderCamera) {
    return renderCamera ? this._lastFrames.get(renderCamera.cameraObject.uuid) : this.lastFrame;
  }
  createPasses(viewer) {
    viewer.addEventListener("preRender", this._jitterCamera);
    viewer.addEventListener("postRender", this._resetCameraJitter);
    viewer.scene.addEventListener("addSceneObject", this._addSceneObject);
    const plugin = this;
    const progressivePass = makeFilter(viewer, {
      passId: "progressive",
      get dirty() {
        return plugin.jitter && (plugin._viewer?.renderer.frameCount || 0) < plugin.maxFrameCount;
      },
      after: ["render"],
      before: ["combinedPost", "screen"],
      required: ["render"],
      passObject: new class extends AddBlendPass {
        render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
          if (plugin.lastFrame) {
            if (viewer.renderer.frameCount < 1) {
              this.needsSwap = !1;
              readBuffer?.texture && viewer.renderer.blit(readBuffer.texture, plugin.lastFrame, {});
              return;
            }
            this.needsSwap = !0;
            super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
            viewer.renderer.blit(writeBuffer.texture, plugin.lastFrame, {});
          } else {
            viewer.console.error("lastFrame render target undefined");
          }
        }
      }(void 0, viewer.renderer.maxHDRIntensity || 120),
      update() {
        if (!plugin.lastFrame && viewer.scene.renderCamera) {
          plugin._lastFrames.set(
            viewer.scene.renderCamera.cameraObject.uuid,
            viewer.renderer.composerTarget.clone(!0)
          );
        }
        if (!plugin.lastFrame) {
          console.error("lastFrame render target undefined");
          return;
        }
        let weight = 1 / (Math.max(viewer.renderer.frameCount, 0) + 1);
        this.passObject.weights1.set(weight, weight, weight, weight);
        weight = 1 - weight;
        this.passObject.weights2.set(weight, weight, weight, weight);
        this.passObject.blendTexture = plugin.lastFrame.texture;
        this.passObject.material.uniformsNeedUpdate = !0;
      }
    });
    return [progressivePass];
  }
  isConverged(includeExtraFrame = !1) {
    return (this._viewer?.renderer.frameCount || 0) >= this.maxFrameCount - 1 + (includeExtraFrame ? 1 : 0);
  }
  updateShaderProperties(material) {
    material.uniforms.tLastFrame && (material.uniforms.tLastFrame.value = this.lastFrame?.texture ?? void 0);
    return this;
  }
  postFrameConvergedRecordingDelta(recorderType = "CanvasRecorder") {
    const recorder = this._viewer.getPluginByType(recorderType);
    return recorder && recorder.isRecording() && recorder.convergeMode
      ? this.isConverged(!0) ? 1 / recorder.videoFrameRate : 0
      : -1;
  }
}
// UI: serialize() + uiInput("Frame count") on maxFrameCount
// UI: serialize() + uiToggle("Jitter") on jitter
ProgressivePlugin.PluginType = "Progressive";
