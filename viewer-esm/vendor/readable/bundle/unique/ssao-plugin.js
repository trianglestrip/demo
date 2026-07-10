/**
 * @layer unique
 * @file ssao-plugin.js
 * @size 3405 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/ssao.js
 */

/**
 * SSAO 渲染管线（对照 chunk-202/ssao.js + bundle SSAOPass）
 *
 * makeFilter(viewer, filterDesc, updateShaderDeps)
 *   passId: "ssao"
 *   after: ["gbuffer"]     — 排在 gbuffer pass 之后
 *   before: ["render"]      — 排在 render pass 之前
 *   required: ["render", "gbuffer"]
 *   passObject: SSAOPass
 *   update(): 每帧更新 projScale、bilateralPass shader 属性
 * updateShaderDeps: () => [GBufferPlugin, activeCamera, renderer, scene]
 *
 * SSAOPass uniforms:
 *   tLastThis, tNormalDepth, tGBufferFlags, screenSize, saoData, frameCount,
 *   cameraNearFar, projection, saoBiasEpsilon, sceneBoundingRadius
 * SSAOPass defines:
 *   LINEAR_DEPTH, NUM_SAMPLES, NUM_SPIRAL_TURNS, DEPTH_NORMAL_TEXTURE,
 *   DEPTH_PACKING_MODE, PERSPECTIVE_CAMERA, CHECK_GBUFFER_FLAG
 * materialExtension.extraUniforms: tSSAOMap
 */

class BilateralFilterPass extends ShaderPass2 {
  constructor(target, unpackSnippet, srcAccessor = "rgba") {
    super({
      vertexShader: CopyShader.vertexShader,
      fragmentShader: unpackSnippet + ssaoBilateral,
      uniforms: {
        bilDirection: { value: new three_module.Vector2 /* I9Y */(1, 0) },
        tNormalDepth: { value: null },
        tDiffuse: { value: target.texture },
        tDiffuseSize: { value: new three_module.Vector2 /* I9Y */ }
      },
      defines: { B_SRC_ACCESSOR: srcAccessor }
    }, "tDiffuse");
    this.smoothEnabled = !0;
    this.edgeSharpness = .1;
    this._target = target;
    this.clear = !1;
    this.needsSwap = !1;
  }
  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (!this.enabled) return;
    const tex = this.uniforms.tDiffuse.value;
    this.uniforms.bilDirection.value.set(1, 0);
    this.uniforms.tDiffuse.value = this._target.texture;
    this.uniforms.tDiffuseSize.value.set(tex?.image.width || 0, tex?.image.height || 0);
    super.render(renderer, writeBuffer, this._target, delta, maskActive);
    this.uniforms.bilDirection.value.set(0, 1);
    this.uniforms.tDiffuse.value = writeBuffer.texture;
    this.uniforms.tDiffuseSize.value.set(tex?.image.width || 0, tex?.image.height || 0);
    super.render(renderer, this._target, writeBuffer, delta, maskActive);
  }
}

class SSAOPass extends ShaderPass2 {
  constructor(renderer, aoTarget, unpackSnippet) {
    super({
      defines: {
        LINEAR_DEPTH: 1,
        NUM_SAMPLES: 11,
        NUM_SPIRAL_TURNS: 3,
        DEPTH_NORMAL_TEXTURE: 1,
        DEPTH_PACKING_MODE: 2,
        PERSPECTIVE_CAMERA: 1,
        CHECK_GBUFFER_FLAG: 0
      },
      uniforms: {
        tLastThis: { value: null },
        tNormalDepth: { value: null },
        tGBufferFlags: { value: null },
        screenSize: { value: new three_module.Vector2 /* I9Y */(512, 512) },
        saoData: { value: new three_module.Vector4 /* IUQ */ },
        frameCount: { value: 0 },
        cameraNearFar: { value: new three_module.Vector2 /* I9Y */(.1, 1e3) },
        projection: { value: new three_module.Matrix4 /* kn4 */ },
        saoBiasEpsilon: { value: new three_module.Vector4 /* IUQ */(1, 1, 1, 1) },
        sceneBoundingRadius: { value: 0 }
      },
      vertexShader: defaultVertex,
      fragmentShader: `\n\n${randomHelpers}\n\n${unpackSnippet}\n\n${ssao}\n\n            `
    }, "tDiffuse");
    this.parameters = {
      intensity: .25,
      occlusionWorldRadius: 1,
      bias: .001,
      falloff: 1.3,
      useSmallScaleAO: !1,
      intensitySmallAO: .2,
      autoRadius: !1,
      projScale: 1
    };
    this._smoothEnabled = !0;
    this.materialExtension = {
      shaderExtender: (shader, material, mesh) => {
        if (shader.defines?.SSAO_ENABLED) {
          shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
            "#include <aomap_fragment>", ssaoPatch);
        }
      },
      onObjectRender: (_shader, material, mesh) => {
        this.materialExtension.extraUniforms.tSSAOMap.value = this._target?.texture;
        const mat = material.materialObject;
        let enabled = this.enabled && mesh.userData.screenSpaceRendering !== !1 &&
          !material.userData?.ssaoDisabled ? 1 : 0;
        if (mat.defines.SSAO_ENABLED !== enabled) {
          mat.defines.SSAO_ENABLED = enabled;
          mat.needsUpdate = !0;
        }
        const tex = this._target.texture;
        if (this.materialExtension.extraUniforms.tSSAOMap.value !== tex) {
          this.materialExtension.extraUniforms.tSSAOMap.value = tex;
          mat.needsUpdate = !0;
        }
      },
      parsFragmentSnippet: () => glsl`
             uniform sampler2D tSSAOMap;
             ${getTexelDecoding("tSSAOMap", this._target?.texture?.colorSpace)}
            ${simpleCameraHelpers}
        `,
      extraUniforms: { tSSAOMap: { value: null } },
      computeCacheKey: () => (this.enabled ? "1" : "0") + this._target?.texture?.colorSpace,
      isCompatible: (ctx) => !ctx.materialObject.userData?.ssaoDisabled && ctx.isMeshStandardMaterial2
    };
    this._renderer = renderer;
    this._target = aoTarget;
    this.needsSwap = !1;
    this.clear = !0;
    this.bilateralPass = new BilateralFilterPass(this._target, unpackSnippet, "rrrr");
  }
  get smoothEnabled() { return this._smoothEnabled; }
  set smoothEnabled(value) {
    this._smoothEnabled = value;
    this.bilateralPass.enabled = value;
    this.bilateralPass.uniforms.smoothEnabled.value = value;
  }
  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (!this.enabled) return;
    this._updateParameters();
    this._renderer.blit(this._target.texture, writeBuffer, {});
    this.uniforms.tLastThis.value = writeBuffer.texture;
    super.render(renderer, this._target, readBuffer, delta, maskActive);
    if (this._smoothEnabled) {
      this.bilateralPass.render(renderer, writeBuffer, readBuffer, delta, maskActive);
    }
  }
  _updateParameters() {
    const saoData = this.material.uniforms.saoData.value;
    saoData.x = this.parameters.intensitySmallAO;
    saoData.y = this.parameters.intensity;
    saoData.z = this.parameters.occlusionWorldRadius;
    saoData.w = this.parameters.useSmallScaleAO;
    saoData.z *= this.parameters.projScale;
    const biasEpsilon = this.material.uniforms.saoBiasEpsilon.value;
    biasEpsilon.x = this.parameters.bias;
    biasEpsilon.y = .001;
    biasEpsilon.z = this.parameters.falloff;
    biasEpsilon.w = this.parameters.autoRadius
      ? this.material.uniforms.sceneBoundingRadius.value
      : 1;
  }
}

class SSAOPlugin extends MultiFilterPlugin {
  get aoTarget() { return this._aoTarget; }
  constructor() {
    super();
    this.dependencies = [AssetManagerPlugin, GBufferPlugin];
    this.setDirty = this.setDirty.bind(this);
    this.updateGBuffer = this.updateGBuffer.bind(this);
  }
  async onAdded(viewer) {
    if (viewer.getPluginByType("Ground")) {
      console.error("GroundPlugin must be added after SSAOPlugin");
    }
    viewer.getPlugin(GBufferPlugin)?.registerGBufferUpdater(this.updateGBuffer);
    return super.onAdded(viewer);
  }
  updateGBuffer(mesh, flags) {
    if (!(mesh instanceof three_module.Mesh /* eaF */) || !mesh.material?.userData) return;
    const castDisabled = mesh.material.userData.ssaoCastDisabled || mesh.material.userData.pluginsDisabled;
    const bit = castDisabled ? 0 : 1;
    flags.w = updateBit(flags.w, 3, bit);
    const pass = this.passes.ssao?.passObject;
    if (castDisabled && pass && pass.material.defines.CHECK_GBUFFER_FLAG !== 1) {
      pass.material.defines.CHECK_GBUFFER_FLAG = 1;
      pass.material.needsUpdate = !0;
    }
  }
  createPasses(viewer) {
    const gbufferPlugin = viewer.getPlugin(GBufferPlugin);
    const unpackSnippet = gbufferPlugin?.getUnpackSnippet() ?? "";
    this._aoTarget = viewer.renderer.createTarget({ sizeMultiplier: 1 });
    return [makeFilter(viewer, {
      passId: "ssao",
      after: ["gbuffer"],
      before: ["render"],
      required: ["render", "gbuffer"],
      passObject: new SSAOPass(viewer.renderer, this._aoTarget, unpackSnippet),
      update() {
        const fov = Math.max(1, viewer.scene.activeCamera.modelObject.fov ?? 1);
        const projScale = (viewer.canvas.height || 1) / (2 * Math.tan(.5 * fov *
          three_module.MathUtils /* cj9 */.DEG2RAD));
        this.passObject.parameters.projScale = projScale;
        this.passObject.bilateralPass.updateShaderProperties([viewer.getPlugin(GBufferPlugin)]);
      }
    }, () => [viewer.getPlugin(GBufferPlugin), viewer.scene.activeCamera, viewer.renderer, viewer.scene])];
  }
  async onRemove(viewer) {
    viewer.renderer.disposeTarget(this._aoTarget);
    return super.onRemove(viewer);
  }
  setDirty() { this._viewer?.setDirty(); }
  get enabled() { return this.passes.ssao?.passObject?.enabled || !1; }
  set enabled(value) {
    if (this.passes.ssao?.passObject) this.passes.ssao.passObject.enabled = value;
  }
  get uiConfig() {
    if (this._uiConfig) return this._uiConfig;
    const plugin = this;
    const pass = plugin.passes.ssao.passObject;
    return this._uiConfig = {
      type: "folder",
      label: "SS Ambient Occlusion",
      children: [
        { type: "checkbox", label: "Enabled", property: [pass, "enabled"], onChange: plugin.setDirty },
        { type: "checkbox", label: "Enable Cavity", property: [pass.parameters, "useSmallScaleAO"], onChange: plugin.setDirty },
        { type: "slider", label: "Cavity Brightness", bounds: [0, .5], stepSize: .01,
          property: [pass.parameters, "intensitySmallAO"], onChange: plugin.setDirty },
        { type: "slider", label: "Intensity", bounds: [0, 5],
          property: [pass.parameters, "intensity"], onChange: plugin.setDirty },
        { type: "slider", label: "Radius", bounds: [.1, 20],
          property: [pass.parameters, "occlusionWorldRadius"], onChange: plugin.setDirty },
        { type: "slider", label: "Bias", bounds: [1e-5, .01],
          property: [pass.parameters, "bias"], onChange: plugin.setDirty },
        { type: "slider", label: "Falloff", bounds: [.01, 3],
          property: [pass.parameters, "falloff"], onChange: plugin.setDirty },
        { type: "slider", label: "Num samples", stepSize: 1, bounds: [1, 11],
          property: [pass.material?.defines, "NUM_SAMPLES"],
          onChange: [() => { pass.material.needsUpdate = !0; }, plugin.setDirty] },
        { type: "checkbox", property: [pass.bilateralPass, "smoothEnabled"], onChange: plugin.setDirty },
        { type: "checkbox", property: [pass.parameters, "autoRadius"], onChange: plugin.setDirty },
        { type: "vec4", property: [pass.bilateralPass, "edgeSharpness"], onChange: plugin.setDirty }
      ]
    };
  }
}
SSAOPlugin.PluginType = "SSAO";
