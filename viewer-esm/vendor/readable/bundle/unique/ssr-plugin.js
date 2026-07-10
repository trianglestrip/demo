/**
 * @layer unique
 * @file ssr-plugin.js
 * @size 1683 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/ssreflection.js
 */

/**
 * SSR 渲染管线（对照 chunk-202/ssreflection.js + bundle SSRPass）
 *
 * makeFilter(viewer, filterDesc, updateShaderDeps)
 *   passId: "ssr"
 *   after: ["gbuffer"], before: ["render"]
 *   required: ["render", "gbuffer", "progressive"]
 *   passObject: SSRPass(renderer, ssrTarget, unpackSnippet, inlineSSR)
 * updateShaderDeps: () => [GBufferPlugin, ProgressivePlugin, activeCamera, renderer, scene]
 *
 * SSRPass uniforms:
 *   tLastThis, tDiffuse, tNormalDepth, tLastFrame, opacity, intensity, boost,
 *   objectRadius, autoRadius, power, maskFrontFactor, tolerance, frameCount,
 *   projection, cameraPositionWorld, cameraNearFar, sceneBoundingRadius
 * SSRPass defines:
 *   PERSPECTIVE_CAMERA, SSR_STEP_COUNT, SSR_LOW_QUALITY_FRAMES,
 *   SSR_MASK_FRONT_RAYS, SSR_INLINE, SSR_NON_PHYSICAL
 * materialExtension.extraUniforms:
 *   tSSRMap, ssrPower, ssrIntensity, ssrMaskFrontFactor, ssrBoost,
 *   tNormalDepth, tLastFrame, objectRadius, autoRadius, tolerance,
 *   frameCount, projection, cameraPositionWorld, cameraNearFar, sceneBoundingRadius
 */

let SSRPass = class extends ShaderPass2 {
  constructor(renderer, ssrTarget, unpackSnippet, inlineSSR = !0) {
    super({
      vertexShader: defaultVertex,
      fragmentShader: `\n\nvarying vec2 vUv;\n\n${basicHelpers}\n${cameraHelpers}\n${randomHelpers}\n${samplePointHelpers}\n${unpackSnippet}\n\n${ssrt}\n\n${ssreflection}\n\n${ssreflectionMain}\n\n\n            `,
      uniforms: {
        tLastThis: { value: null },
        tDiffuse: { value: null },
        tNormalDepth: { value: null },
        tLastFrame: { value: null },
        opacity: { value: 1 },
        intensity: { value: 0 },
        boost: { value: new three_module.Vector3 /* Pq0 */(0, 0, 0) },
        objectRadius: { value: 0 },
        autoRadius: { value: !1 },
        power: { value: 0 },
        maskFrontFactor: { value: -.1 },
        tolerance: { value: 0 },
        frameCount: { value: 0 },
        projection: { value: new three_module.Matrix4 /* kn4 */ },
        cameraPositionWorld: { value: new three_module.Vector3 /* Pq0 */ },
        cameraNearFar: { value: new three_module.Vector2 /* I9Y */(.1, 1e3) },
        sceneBoundingRadius: { value: 0 }
      },
      defines: {
        PERSPECTIVE_CAMERA: 1,
        SSR_STEP_COUNT: 16,
        SSR_LOW_QUALITY_FRAMES: 2,
        SSR_MASK_FRONT_RAYS: !0,
        SSR_INLINE: inlineSSR ? "1" : "0",
        SSR_NON_PHYSICAL: "0"
      }
    }, "tDiffuse", "tLastThis", "tLastFrame");
    this.uiConfig = void 0;
    this.materialExtension = {
      shaderExtender: (shader, material, mesh) => {
        const mat = material.materialObject;
        let ssrEnabled = this.enabled && mesh.userData.screenSpaceRendering !== !1 &&
          !mat.userData?.pluginsDisabled && !mat.userData?.ssreflDisabled ? 1 : 0;
        if (mat.defines.SSR_ENABLED !== ssrEnabled) {
          mat.defines.SSR_ENABLED = ssrEnabled;
          mat.needsUpdate = !0;
        }
        if (!shader.defines.SSR_ENABLED) return;
        const syncDefine = (key) => {
          const val = this.material.defines[key];
          if (mat.defines[key] !== val) { mat.defines[key] = val; mat.needsUpdate = !0; }
        };
        syncDefine("SSR_STEP_COUNT");
        syncDefine("SSR_LOW_QUALITY_FRAMES");
        syncDefine("PERSPECTIVE_CAMERA");
        syncDefine("SSR_INLINE");
        const maskRays = this.material.defines.SSR_MASK_FRONT_RAYS ? 1 : 0;
        if (mat.defines.SSR_MASK_FRONT_RAYS !== maskRays) {
          mat.defines.SSR_MASK_FRONT_RAYS = maskRays;
          mat.needsUpdate = !0;
        }
        const nonPhysical = mat.userData?.ssreflNonPhysical ? "1" : "0";
        if (mat.defines.SSR_NON_PHYSICAL !== nonPhysical) {
          mat.defines.SSR_NON_PHYSICAL = nonPhysical;
          mat.needsUpdate = !0;
        }
        const tex = this._target?.texture ?? null;
        if (this.materialExtension.extraUniforms.tSSRMap.value !== tex) {
          this.materialExtension.extraUniforms.tSSRMap.value = tex;
          mat.needsUpdate = !0;
        }
        const marker = "#glMarker beforeModulation";
        shader.fragmentShader = shader.fragmentShader.replace(marker,
          `\n\n            \n            ${ssrPatch}\n            \n${marker}`);
      },
      onObjectRender: (_shader, material, mesh) => {
        const mat = material.materialObject;
        const ssrEnabled = this.enabled && mesh.userData.screenSpaceRendering !== !1 &&
          !mat.userData?.pluginsDisabled && !mat.userData?.ssreflDisabled ? 1 : 0;
        if (mat.defines.SSR_ENABLED !== ssrEnabled) {
          mat.defines.SSR_ENABLED = ssrEnabled;
          mat.needsUpdate = !0;
        }
      },
      parsFragmentSnippet: (mesh, material) => {
        if (!this.enabled || mesh.userData.screenSpaceRendering === !1 ||
          material?.materialObject.userData?.ssreflDisabled ||
          material?.materialObject.userData?.pluginsDisabled) return "";
        return "\nuniform float ssrPower;\nuniform float ssrIntensity;\nuniform float ssrMaskFrontFactor;\nuniform vec3 ssrBoost;\nuniform sampler2D tSSRMap;\nuniform sampler2D tLastFrame;\n" +
          getTexelDecoding("tSSRMap", this._target?.texture?.colorSpace) +
          getTexelDecoding("tLastFrame", this.materialExtension.extraUniforms.tLastFrame.value?.colorSpace) +
          (this._inline ? `\n#if 1\n// #if SSR_INLINE\n    ${basicHelpers}\n    #define THREE_PACKING_INCLUDED\n    ${cameraHelpers}\n    ${randomHelpers}\n    ${samplePointHelpers}\n    ${unpackGbuffer}\n    ${ssrt}\n    ${ssreflection}\n// #endif // SSR_INLINE\n#endif\n` : "") +
          `\n${simpleCameraHelpers}\n        `;
      },
      extraUniforms: {
        tSSRMap: { value: null },
        ssrPower: this.material.uniforms.power,
        ssrIntensity: this.material.uniforms.intensity,
        ssrMaskFrontFactor: this.material.uniforms.maskFrontFactor,
        ssrBoost: this.material.uniforms.boost,
        tNormalDepth: this.material.uniforms.tNormalDepth,
        tLastFrame: this.material.uniforms.tLastFrame,
        objectRadius: this.material.uniforms.objectRadius,
        autoRadius: this.material.uniforms.autoRadius,
        tolerance: this.material.uniforms.tolerance,
        frameCount: this.material.uniforms.frameCount,
        projection: this.material.uniforms.projection,
        cameraPositionWorld: this.material.uniforms.cameraPositionWorld,
        cameraNearFar: this.material.uniforms.cameraNearFar,
        sceneBoundingRadius: this.material.uniforms.sceneBoundingRadius
      },
      computeCacheKey: (ctx) => (this.enabled ? "1" : "0") + this._target?.texture?.colorSpace +
        (this.enabled && !ctx.materialObject.userData?.ssreflDisabled ? 1 : 0) +
        Object.values(this.material.defines).map((v) => v + "").join(","),
      isCompatible: (ctx) => !ctx.materialObject.userData?.ssreflDisabled && ctx.isMeshStandardMaterial2
    };
    this.intensity = 1;
    this.boost = new three_module.Vector3 /* Pq0 */(1, 1, 1);
    this.objectRadius = 1;
    this.autoRadius = !0;
    this.power = 1.1;
    this.tolerance = .5;
    this.stepCount = 16;
    this.lowQualityFrames = 0;
    this.maskFrontRays = !0;
    this.maskFrontFactor = -.2;
    this._renderer = renderer;
    this._target = ssrTarget;
    this.needsSwap = !1;
    this._inline = inlineSSR;
  }
  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (this._inline) {
      this.needsSwap = !1;
      return;
    }
    if (!this._target) throw "Target must be set when inline = false";
    this._renderer.blit(this._target.texture, writeBuffer, {});
    this.uniforms.tLastThis.value = writeBuffer.texture;
    super.render(renderer, this._target, readBuffer, delta, maskActive);
    this.needsSwap = !1;
  }
};
SSRPass_decorate([uiSlider("Intensity", [0, 4]), serialize(), uniform()], SSRPass.prototype, "intensity", void 0);
SSRPass_decorate([uiVector("Boost"), serialize(), uniform()], SSRPass.prototype, "boost", void 0);
SSRPass_decorate([uiSlider("Object Radius", [.01, 2]), serialize(), uniform()], SSRPass.prototype, "objectRadius", void 0);
SSRPass_decorate([uiToggle("Auto radius"), serialize(), uniform()], SSRPass.prototype, "autoRadius", void 0);
SSRPass_decorate([uiSlider("Power", [0, 3]), serialize(), uniform()], SSRPass.prototype, "power", void 0);
SSRPass_decorate([uiSlider("Tolerance", [.1, 5]), serialize(), uniform()], SSRPass.prototype, "tolerance", void 0);
SSRPass_decorate([uiSlider("Step count", [1, 32], 1), serialize(), matDefine("SSR_STEP_COUNT")], SSRPass.prototype, "stepCount", void 0);
SSRPass_decorate([uiSlider("Low Quality Frames", [0, 4], 1), serialize(), matDefine("SSR_LOW_QUALITY_FRAMES")], SSRPass.prototype, "lowQualityFrames", void 0);
SSRPass_decorate([uiToggle("Ignore front rays"), serialize(), matDefine("SSR_MASK_FRONT_RAYS")], SSRPass.prototype, "maskFrontRays", void 0);
SSRPass_decorate([uiSlider("Mask front rays factor", [-1, 1], .01, (pass) => ({
  hidden: () => !pass.maskFrontRays
})), serialize(), uniform()], SSRPass.prototype, "maskFrontFactor", void 0);
SSRPass = SSRPass_decorate([uiFolder("Screen Space Reflections")], SSRPass);

class SSRPlugin extends MultiFilterPlugin {
  get ssrTarget() { return this._ssrTarget; }
  constructor() {
    super();
    this.dependencies = [AssetManagerPlugin, GBufferPlugin, ProgressivePlugin];
    this.inlineSSR = !0;
    this.setDirty = this.setDirty.bind(this);
  }
  get enabled() { return this.passes.ssr?.passObject?.enabled || !1; }
  set enabled(value) {
    if (this.passes.ssr?.passObject) this.passes.ssr.passObject.enabled = value;
  }
  async onAdded(viewer) {
    if (viewer.getPluginByType("Ground")) {
      console.error("GroundPlugin must be added after SSRPlugin");
    }
    await super.onAdded(viewer);
    this.uiConfig.uiRefresh?.("postFrame", !0);
  }
  createPasses(viewer) {
    const gbufferPlugin = viewer.getPlugin(GBufferPlugin);
    const unpackSnippet = gbufferPlugin?.getUnpackSnippet() ?? "";
    this._ssrTarget = this.inlineSSR ? void 0 : viewer.renderer.createTarget({ sizeMultiplier: 1 });
    return [makeFilter(viewer, {
      passId: "ssr",
      after: ["gbuffer"],
      before: ["render"],
      required: ["render", "gbuffer", "progressive"],
      passObject: new SSRPass(viewer.renderer, this._ssrTarget, unpackSnippet, this.inlineSSR)
    }, () => [viewer.getPlugin(GBufferPlugin), viewer.getPlugin(ProgressivePlugin),
      viewer.scene.activeCamera, viewer.renderer, viewer.scene])];
  }
  async onRemove(viewer) {
    if (this._ssrTarget) viewer.renderer.disposeTarget(this._ssrTarget);
    return super.onRemove(viewer);
  }
  setDirty() { this._viewer?.setDirty(); }
  get uiConfig() {
    const passUi = this.passes.ssr?.passObject?.uiConfig ?? {};
    passUi.children?.map((child) => getOrCall(child))?.flat(2)
      .forEach((item) => { if (item) item.onChange = this.setDirty; });
    return passUi;
  }
}
SSRPlugin.PluginType = "SSReflection";
