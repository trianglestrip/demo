import {
  Color,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  NearestFilter,
  NormalBlending,
  RGBAFormat,
  SubtractiveBlending,
  Vector2,
  Vector3,
  Vector4,
} from '../three.js';
import { ShaderPass2 } from './shader-pass2.js';
import { CopyShader } from './copy-shader.js';
import {
  basicHelpers,
  cameraHelpers,
  computeCoCDoF,
  defaultVertex,
  expandCoCDoF,
  getTexelDecoding,
  hdrBloom,
  randomHelpers,
  samplePointHelpers,
  simpleCameraHelpers,
  ssao,
  ssaoBilateral,
  ssaoPatch,
  ssrPatch,
  ssrt,
  ssrtao,
  ssreflection,
  ssreflectionMain,
  giPatch,
  taa,
  unpackGbuffer,
} from './pp-shaders.js';

export class BloomPass extends ShaderPass2 {
  constructor(maxHDRIntensity = 16) {
    super({
      vertexShader: CopyShader.vertexShader,
      defines: {
        PASS_STEP: 1,
        MAX_INTENSITY: Math.min(maxHDRIntensity, 16),
      },
      uniforms: {
        prefilter: { value: new Vector4(2, 0.5, 0, 0) },
        tSource: { value: null },
        tDiffuse: { value: null },
        opacity: { value: 1 },
        tDiffuseSize: { value: new Vector2() },
        weight: { value: 1 },
        tNormalDepth: { value: null },
        tGBufferFlags: { value: null },
      },
      fragmentShader: unpackGbuffer + '\n' + hdrBloom,
    }, 'tDiffuse', 'tSource');
    this.uiConfig = undefined;
    this.prefilter = new Vector4(2, 0.5, 0, 0);
    this.threshold = 2;
    this.softThreshold = 0.5;
    this.intensity = 0.2;
    this.bloomIterations = 4;
    this.radius = 0.6;
    this.power = 1;
    this.bloomDebug = false;
    this._weights = [];
    this._updateWeights = this._updateWeights.bind(this);
    this._thresholdsUpdated = this._thresholdsUpdated.bind(this);
    this._updateWeights();
    this._thresholdsUpdated();
    this.clear = true;
    this.userData = { setDirty: () => { this.setDirty(); } };
  }

  _thresholdsUpdated() {
    this.prefilter.x = this.threshold;
    this.prefilter.y = this.softThreshold;
    this.prefilter.z = 2 * this.prefilter.x * this.prefilter.y;
    this.prefilter.w = 0.125 / (this.uniforms.prefilter.value.z + 1e-5);
  }

  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    const baseRenderer = renderer.baseRenderer;
    this.material.defines.PASS_STEP = 0;
    this.clear = true;
    const sourceBuffer = readBuffer;
    let sizeMultiplier = 0.5;
    let w = sourceBuffer.width * sizeMultiplier;
    let h = sourceBuffer.height * sizeMultiplier;
    const tempTargets = [];
    let tempTarget = baseRenderer.getTempTarget({
      sizeMultiplier: 1,
      type: HalfFloatType,
    });
    tempTargets.push(tempTarget);
    let readTarget = sourceBuffer;
    this.material.needsUpdate = true;
    this.material.uniforms.weight.value = this._weights[0];
    super.render(renderer, tempTarget, readTarget, deltaTime, maskActive);
    readTarget = tempTarget;
    let iter = 1;
    for (; iter < this.bloomIterations && (w /= 2, h /= 2, sizeMultiplier /= 2, !(h < 2 || w < 2)); iter++) {
      tempTarget = baseRenderer.getTempTarget({
        sizeMultiplier,
        type: HalfFloatType,
      });
      tempTargets.push(tempTarget);
      this.material.defines.PASS_STEP = 1;
      let weight = this._weights[iter];
      weight = 0 !== this._weights[iter - 1] ? this._weights[iter] / this._weights[iter - 1] : this._weights[iter];
      this.material.uniforms.weight.value = weight;
      this.material.needsUpdate = true;
      super.render(renderer, tempTarget, readTarget, deltaTime, maskActive);
      readTarget = tempTarget;
    }
    this.clear = false;
    const prevAutoClear = renderer.autoClear;
    for (renderer.autoClear = false, iter -= 2; iter >= 0; iter--)
      tempTarget = tempTargets[iter], tempTargets[iter] = undefined,
        this.material.defines.PASS_STEP = 2,
        this.material.transparent = true,
        this.material.blending = SubtractiveBlending,
        this.material.needsUpdate = true,
        renderer.autoClear = false,
        super.render(renderer, tempTarget, readTarget, deltaTime, maskActive),
        this.material.blending = NormalBlending,
        baseRenderer.releaseTempTarget(readTarget),
        readTarget = tempTarget;
    this.clear = true;
    renderer.autoClear = prevAutoClear;
    renderer.autoClear = true;
    if (this.bloomDebug) {
      this.material.defines.PASS_STEP = 4;
      this.material.needsUpdate = true;
      super.render(renderer, writeBuffer, readTarget, deltaTime, maskActive);
    } else {
      this.uniforms.tSource.value = sourceBuffer.texture;
      this.material.defines.PASS_STEP = 3;
      this.material.needsUpdate = true;
      super.render(renderer, writeBuffer, readTarget, deltaTime, maskActive);
      this.uniforms.tSource.value = null;
    }
    baseRenderer.releaseTempTarget(readTarget);
  }

  _updateWeights() {
    if (!this._weights) return;
    const radiusClamped = Math.max(Math.min(this.radius, 1), 0);
    const step = 1 / (this.bloomIterations - 1);
    for (let i = 0; i < this.bloomIterations; i++) {
      let lo = i * step + 0.1, hi = 1.2 - lo;
      lo = Math.pow(lo, this.power);
      hi = Math.pow(hi, this.power);
      this._weights[i] = hi * (1 - radiusClamped) + lo * radiusClamped;
    }
    this.setDirty();
  }
}

export class BilateralFilterPass extends ShaderPass2 {
  constructor(target, unpackSnippet, srcAccessor = 'rgba') {
    super({
      vertexShader: CopyShader.vertexShader,
      fragmentShader: unpackSnippet + '\n' + ssaoBilateral,
      uniforms: {
        bilDirection: { value: new Vector2(1, 0) },
        tNormalDepth: { value: null },
        tDiffuse: { value: target.texture },
        tDiffuseSize: { value: new Vector2() },
      },
      defines: { B_SRC_ACCESSOR: srcAccessor },
    }, 'tDiffuse');
    this.smoothEnabled = true;
    this.edgeSharpness = 0.1;
    this._target = target;
    this.clear = false;
    this.needsSwap = false;
  }

  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (!this.enabled) return;
    const tex = this.uniforms.tDiffuse.value;
    this.uniforms.bilDirection.value.set(1, 0);
    this.uniforms.tDiffuse.value = this._target.texture;
    this.uniforms.tDiffuseSize.value.set(tex?.image?.width || 0, tex?.image?.height || 0);
    super.render(renderer, writeBuffer, this._target, delta, maskActive);
    this.uniforms.bilDirection.value.set(0, 1);
    this.uniforms.tDiffuse.value = writeBuffer.texture;
    this.uniforms.tDiffuseSize.value.set(tex?.image?.width || 0, tex?.image?.height || 0);
    super.render(renderer, this._target, writeBuffer, delta, maskActive);
  }
}

export class SSRTAOPass extends ShaderPass2 {
  get ssgiEnabled() {
    return parseInt(this.material.defines.SSGI_ENABLED) > 0.5;
  }
  set ssgiEnabled(e) {
    e = e && this._giActivated;
    this.material.defines.SSGI_ENABLED = e ? 1 : 0;
    this.material.needsUpdate = true;
  }

  constructor(renderer, target, unpackSnippet, giEnabled = false) {
    super({
      vertexShader: defaultVertex,
      fragmentShader: `
${basicHelpers}
${cameraHelpers}
${randomHelpers}
${samplePointHelpers}
${unpackSnippet}
${ssrt}
${ssrtao}
      `,
      uniforms: {
        tLastThis: { value: null },
        tDiffuse: { value: null },
        tNormalDepth: { value: null },
        tLastFrame: { value: null },
        opacity: { value: 1 },
        intensity: { value: 2.14 },
        rayCount: { value: 0.1 },
        objectRadius: { value: 1 },
        autoRadius: { value: !giEnabled },
        power: { value: 1.1 },
        bias: { value: 0.015 },
        falloff: { value: 0.7 },
        tolerance: { value: 1.5 },
        frameCount: { value: 0 },
        frameCount2: { value: 0 },
        projection: { value: new Matrix4() },
        screenSize: { value: new Vector2() },
        cameraPositionWorld: { value: new Vector3() },
        cameraNearFar: { value: new Vector2(0.1, 1000) },
      },
      defines: {
        PERSPECTIVE_CAMERA: 1,
        SSGI_ENABLED: giEnabled ? 1 : 0,
      },
    }, 'tDiffuse', 'tLastFrame', 'tLastThis');
    this.materialExtension = {
      shaderExtender: (shader, material, mesh) => {
        let ssrtaoEnabled = this.enabled && !mesh.userData?.screenSpaceRendering === false &&
          !material.materialObject.userData?.ssrtaoDisabled &&
          !material.materialObject.userData?.ssaoDisabled &&
          !material.materialObject.userData?.pluginsDisabled ? 1 : 0;
        if (material.materialObject.defines.SSRTAO_ENABLED !== ssrtaoEnabled) {
          material.materialObject.defines.SSRTAO_ENABLED = ssrtaoEnabled;
          material.materialObject.needsUpdate = true;
        }
      },
      parsFragmentSnippet: () => `
uniform float ssaoPower;
uniform float ssgiIntensity;
uniform sampler2D tSSGIMap;
      `,
      extraUniforms: {
        tSSGIMap: { value: null },
        ssaoPower: this.material.uniforms.power,
        ssgiIntensity: this.material.uniforms.intensity,
      },
      computeCacheKey: () => (this.enabled ? '1' : '0'),
      isCompatible: (ctx) => !ctx.materialObject.userData?.ssaoDisabled && ctx.isMeshStandardMaterial2,
    };
    this.intensity = 2;
    this.power = 1.1;
    this.autoRadius = true;
    this.objectRadius = 2;
    this.tolerance = 1;
    this.bias = 0.15;
    this.falloff = 0.7;
    this.rayCount = 2;
    this.stepCount = 4;
    this.smoothEnabled = true;
    this.renderWithCamera = true;
    this.uiConfig = {
      type: 'folder',
      label: 'SS Global illumination (Dev)',
      children: [],
    };
    this._renderer = renderer;
    this._target = target;
    this.needsSwap = true;
    this._giActivated = giEnabled;
    this.ssgiEnabled = giEnabled;
    this.bilateralPass = new BilateralFilterPass(this._target, unpackSnippet, 'rgba');
  }

  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    this.needsSwap = false;
    if (!this.renderWithCamera && this._renderer.frameCount < 2) return;
    this._renderer.blit(this._target.texture, writeBuffer);
    this.uniforms.tLastThis.value = writeBuffer.texture;
    super.render(renderer, this._target, readBuffer, delta, maskActive);
    if (this.smoothEnabled) this.bilateralPass.render(renderer, writeBuffer, readBuffer, delta, maskActive);
  }
}

export class SSRPass extends ShaderPass2 {
  constructor(renderer, ssrTarget, unpackSnippet, inlineSSR = true) {
    super({
      vertexShader: defaultVertex,
      fragmentShader: `
varying vec2 vUv;
${basicHelpers}
${cameraHelpers}
${randomHelpers}
${samplePointHelpers}
${unpackSnippet}
${ssrt}
${ssreflection}
${ssreflectionMain}
      `,
      uniforms: {
        tLastThis: { value: null },
        tDiffuse: { value: null },
        tNormalDepth: { value: null },
        tLastFrame: { value: null },
        opacity: { value: 1 },
        intensity: { value: 0 },
        boost: { value: new Vector3(0, 0, 0) },
        objectRadius: { value: 0 },
        autoRadius: { value: false },
        power: { value: 0 },
        maskFrontFactor: { value: -0.1 },
        tolerance: { value: 0 },
        frameCount: { value: 0 },
        projection: { value: new Matrix4() },
        cameraPositionWorld: { value: new Vector3() },
        cameraNearFar: { value: new Vector2(0.1, 1000) },
        sceneBoundingRadius: { value: 0 },
      },
      defines: {
        PERSPECTIVE_CAMERA: 1,
        SSR_STEP_COUNT: 16,
        SSR_LOW_QUALITY_FRAMES: 2,
        SSR_MASK_FRONT_RAYS: true,
        SSR_INLINE: inlineSSR ? '1' : '0',
        SSR_NON_PHYSICAL: '0',
      },
    }, 'tDiffuse', 'tLastThis', 'tLastFrame');
    this.uiConfig = undefined;
    this.materialExtension = {
      shaderExtender: (shader, material, mesh) => {
        const mat = material.materialObject;
        let ssrEnabled = this.enabled && mesh.userData?.screenSpaceRendering !== false &&
          !mat.userData?.pluginsDisabled && !mat.userData?.ssreflDisabled ? 1 : 0;
        if (mat.defines.SSR_ENABLED !== ssrEnabled) {
          mat.defines.SSR_ENABLED = ssrEnabled;
          mat.needsUpdate = true;
        }
        if (!shader.defines.SSR_ENABLED) return;
        const syncDefine = (key) => {
          const val = this.material.defines[key];
          if (mat.defines[key] !== val) { mat.defines[key] = val; mat.needsUpdate = true; }
        };
        syncDefine('SSR_STEP_COUNT');
        syncDefine('SSR_LOW_QUALITY_FRAMES');
        syncDefine('PERSPECTIVE_CAMERA');
        syncDefine('SSR_INLINE');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker beforeModulation',
          `\n${ssrPatch}\n#glMarker beforeModulation`);
      },
      onObjectRender: (_shader, material, mesh) => {
        const mat = material.materialObject;
        const ssrEnabled = this.enabled && mesh.userData?.screenSpaceRendering !== false &&
          !mat.userData?.pluginsDisabled && !mat.userData?.ssreflDisabled ? 1 : 0;
        if (mat.defines.SSR_ENABLED !== ssrEnabled) {
          mat.defines.SSR_ENABLED = ssrEnabled;
          mat.needsUpdate = true;
        }
      },
      parsFragmentSnippet: (mesh, material) => {
        if (!this.enabled || mesh.userData?.screenSpaceRendering === false ||
          material?.materialObject.userData?.ssreflDisabled ||
          material?.materialObject.userData?.pluginsDisabled) return '';
        return `
uniform float ssrPower;
uniform float ssrIntensity;
uniform float ssrMaskFrontFactor;
uniform vec3 ssrBoost;
uniform sampler2D tSSRMap;
uniform sampler2D tLastFrame;
${getTexelDecoding('tSSRMap', this._target?.texture?.colorSpace)}
${getTexelDecoding('tLastFrame', this.materialExtension.extraUniforms.tLastFrame.value?.colorSpace)}
#if 1
#ifndef BASIC_HELPERS
#define BASIC_HELPERS 
float saturate2(float v,float mx){return max(0.,min(mx,v));}vec3 saturate2(vec3 v){return max(vec3(0.),min(vec3(1.),v));}
#endif
#define THREE_PACKING_INCLUDED
${cameraHelpers}
${randomHelpers}
${samplePointHelpers}
${unpackGbuffer}
${ssrt}
${ssreflection}
#endif
${simpleCameraHelpers}
        `;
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
        sceneBoundingRadius: this.material.uniforms.sceneBoundingRadius,
      },
      computeCacheKey: () => (this.enabled ? '1' : '0'),
      isCompatible: (ctx) => !ctx.materialObject.userData?.ssreflDisabled && ctx.isMeshStandardMaterial2,
    };
    this.intensity = 1;
    this.boost = new Vector3(1, 1, 1);
    this.objectRadius = 1;
    this.autoRadius = true;
    this.power = 1.1;
    this.tolerance = 0.5;
    this.stepCount = 16;
    this.lowQualityFrames = 0;
    this.maskFrontRays = true;
    this.maskFrontFactor = -0.2;
    this._renderer = renderer;
    this._target = ssrTarget;
    this.needsSwap = false;
    this._inline = inlineSSR;
  }

  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (this._inline) {
      this.needsSwap = false;
      return;
    }
    if (!this._target) throw new Error('Target must be set when inline = false');
    this._renderer.blit(this._target.texture, writeBuffer);
    this.uniforms.tLastThis.value = writeBuffer.texture;
    super.render(renderer, this._target, readBuffer, delta, maskActive);
    this.needsSwap = false;
  }
}

export class SSAOPass extends ShaderPass2 {
  constructor(renderer, aoTarget, unpackSnippet) {
    super({
      defines: {
        LINEAR_DEPTH: 1,
        NUM_SAMPLES: 11,
        NUM_SPIRAL_TURNS: 3,
        DEPTH_NORMAL_TEXTURE: 1,
        DEPTH_PACKING_MODE: 2,
        PERSPECTIVE_CAMERA: 1,
        CHECK_GBUFFER_FLAG: 0,
      },
      uniforms: {
        tLastThis: { value: null },
        tNormalDepth: { value: null },
        tGBufferFlags: { value: null },
        screenSize: { value: new Vector2(512, 512) },
        saoData: { value: new Vector4() },
        frameCount: { value: 0 },
        cameraNearFar: { value: new Vector2(0.1, 1000) },
        projection: { value: new Matrix4() },
        saoBiasEpsilon: { value: new Vector4(1, 1, 1, 1) },
        sceneBoundingRadius: { value: 0 },
      },
      vertexShader: defaultVertex,
      fragmentShader: `
${randomHelpers}
${unpackSnippet}
${ssao}
      `,
    }, 'tDiffuse');
    this.parameters = {
      intensity: 0.25,
      occlusionWorldRadius: 1,
      bias: 0.001,
      falloff: 1.3,
      useSmallScaleAO: false,
      intensitySmallAO: 0.2,
      autoRadius: false,
      projScale: 1,
    };
    this._smoothEnabled = true;
    this.materialExtension = {
      shaderExtender: (shader, material, mesh) => {
        if (shader.defines?.SSAO_ENABLED) {
          shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
            '#include <aomap_fragment>', ssaoPatch);
        }
      },
      onObjectRender: (_shader, material, mesh) => {
        this.materialExtension.extraUniforms.tSSAOMap.value = this._target?.texture;
        const mat = material.materialObject;
        let enabled = this.enabled && mesh.userData?.screenSpaceRendering !== false &&
          !material.userData?.ssaoDisabled ? 1 : 0;
        if (mat.defines.SSAO_ENABLED !== enabled) {
          mat.defines.SSAO_ENABLED = enabled;
          mat.needsUpdate = true;
        }
        const tex = this._target?.texture;
        if (this.materialExtension.extraUniforms.tSSAOMap.value !== tex) {
          this.materialExtension.extraUniforms.tSSAOMap.value = tex;
          mat.needsUpdate = true;
        }
      },
      parsFragmentSnippet: () => `
uniform sampler2D tSSAOMap;
${simpleCameraHelpers}
      `,
      extraUniforms: { tSSAOMap: { value: null } },
      computeCacheKey: () => (this.enabled ? '1' : '0'),
      isCompatible: (ctx) => !ctx.materialObject.userData?.ssaoDisabled && ctx.isMeshStandardMaterial2,
    };
    this._renderer = renderer;
    this._target = aoTarget;
    this.needsSwap = false;
    this.clear = true;
    this.bilateralPass = new BilateralFilterPass(this._target, unpackSnippet, 'rrrr');
  }

  get smoothEnabled() { return this._smoothEnabled; }
  set smoothEnabled(value) {
    this._smoothEnabled = value;
    this.bilateralPass.enabled = value;
  }

  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (!this.enabled) return;
    this._updateParameters();
    this._renderer.blit(this._target.texture, writeBuffer);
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
    saoData.w = this.parameters.useSmallScaleAO ? 1 : 0;
    saoData.z *= this.parameters.projScale;
    const biasEpsilon = this.material.uniforms.saoBiasEpsilon.value;
    biasEpsilon.x = this.parameters.bias;
    biasEpsilon.y = 0.001;
    biasEpsilon.z = this.parameters.falloff;
    biasEpsilon.w = this.parameters.autoRadius
      ? this.material.uniforms.sceneBoundingRadius.value
      : 1;
  }
}

export class TAAPass extends ShaderPass2 {
  constructor(targetFn, unpackSnippet, backgroundTAA = false) {
    super({
      vertexShader: CopyShader.vertexShader,
      fragmentShader: unpackSnippet + '\n' + cameraHelpers + '\n' + taa,
      uniforms: {
        currentRT: { value: null },
        previousRT: { value: null },
        previousRTSize: { value: new Vector2() },
        cameraNearFar: { value: new Vector2() },
        lastProjectionViewMatrix: { value: new Matrix4() },
        currentProjectionViewMatrix: { value: new Matrix4() },
        projection: { value: new Matrix4() },
        inverseViewMatrix: { value: new Matrix4() },
        jitterSample: { value: new Vector2() },
        firstFrame: { value: true },
        tNormalDepth: { value: null },
        tVelocity: { value: null },
      },
      defines: {
        HAS_VELOCITY_BUFFER: 0,
        QUALITY: 1,
        UNJITTER: 0,
        BACKGROUND_TAA: backgroundTAA ? 1 : 0,
      },
    }, 'currentRT', 'previousRT');
    this.taaEnabled = true;
    this.feedBack = new Vector2(0.88, 0.97);
    this.uiConfig = {
      type: 'folder',
      label: 'Temporal AA',
      children: [
        { type: 'checkbox', label: 'Enabled', property: [this, 'enabled'], onChange: () => this.onSizeUpdate() },
        { type: 'input', label: 'Feedback', stepSize: 1e-4, property: [this, 'feedBack'], onChange: this.setDirty },
      ],
    };
    this.onSizeUpdate = this.onSizeUpdate.bind(this);
    this.target = targetFn;
    this.clear = false;
    this.needsSwap = true;
  }

  render(renderer, writeBuffer, readBuffer, delta, maskActive) {
    if (!this.taaEnabled || !this.enabled) {
      this.needsSwap = false;
      return;
    }
    this.needsSwap = true;
    const hasVelocity = this.uniforms.tVelocity.value ? 1 : 0;
    if (hasVelocity !== this.material.defines.HAS_VELOCITY_BUFFER) {
      this.material.defines.HAS_VELOCITY_BUFFER = hasVelocity;
      this.material.needsUpdate = true;
    }
    this.uniforms.previousRT.value = this.target()?.texture ?? null;
    super.render(renderer, writeBuffer, readBuffer, delta, maskActive);
    this.uniforms.lastProjectionViewMatrix.value.copy(this.uniforms.currentProjectionViewMatrix.value);
    this.uniforms.firstFrame.value = false;
  }

  updateCameraProperties(camera) {
    if (camera) {
      this.uniforms.currentProjectionViewMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      this.uniforms.inverseViewMatrix.value.copy(camera.matrixWorld);
    }
  }

  onSizeUpdate() {
    this.uniforms.firstFrame.value = true;
    this.setDirty();
  }

  setSize(width, height) {
    super.setSize(width, height);
    this.onSizeUpdate();
  }
}

export class CombinedPostPass extends ShaderPass2 {
  constructor(screenShaderParts = ['', '']) {
    const pars = screenShaderParts[0] || '';
    const main = screenShaderParts[1] || '';
    super({
      vertexShader: defaultVertex,
      uniforms: {
        tDiffuse: { value: null },
        tNormalDepth: { value: null },
        tGBufferFlags: { value: null },
        tTransparent: { value: null },
      },
      defines: {},
      fragmentShader: `
varying vec2 vUv;
${pars}
void main() {
  gl_FragColor = tDiffuseTexelToLinear(texture2D(tDiffuse, vUv));
  #glMarker
  ${main}
  gl_FragColor.rgb *= gl_FragColor.a; // premultiply alpha
}
      `,
    }, 'tDiffuse', 'tTransparent');
    this.material.transparent = false;
  }

  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    this._lastReadBuffer = readBuffer;
    this.needsSwap = true;
  }

  reRender(renderer, writeBuffer, deltaTime, maskActive) {
    if (this._lastReadBuffer) {
      this.render(renderer, writeBuffer, this._lastReadBuffer, deltaTime, maskActive);
    }
  }

  dispose() {
    this._lastReadBuffer = undefined;
    super.dispose();
  }
}