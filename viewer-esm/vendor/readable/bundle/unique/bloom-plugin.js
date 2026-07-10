/**
 * @layer unique
 * @file bloom-plugin.js
 * @size 2156 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/bloom.js
 */

/** HDR Bloom 片元着色器（PASS_STEP 0–4 多阶段） */
const hdrBloom = `uniform float intensity;uniform float opacity;uniform vec2 tDiffuseSize;varying vec2 vUv;uniform float weight;
#if PASS_STEP == 0
uniform vec4 prefilter;vec4 Prefilter(vec4 c){if(getDepth(vUv)>0.999){return vec4(0.);}float brightness=max(c.r,max(c.g,c.b));float soft=brightness+prefilter.x*(prefilter.y-1.);soft=clamp(soft,0.,prefilter.z);soft=soft*soft*prefilter.w;float contribution=max(soft,brightness-prefilter.x);contribution/=max(brightness,0.001);return vec4(c.rgb*contribution,c.a);}
#endif
vec4 Sample(vec2 uv){return min(vec4(MAX_INTENSITY,MAX_INTENSITY,MAX_INTENSITY,1.),tDiffuseTexelToLinear(texture2D(tDiffuse,uv)));}vec4 SampleBox(vec2 uv,float delta){vec4 o=vec2(-delta,delta).xxyy/tDiffuseSize.xyxy;vec4 s=Sample(uv+o.xy)+Sample(uv+o.zy)+Sample(uv+o.xw)+Sample(uv+o.zw);return s*0.25;}int getBloomBit(in int number){
#ifdef WebGL2Context
return(number/4)%2;
#else
return int(mod(floor(float(number)/4.),2.));
#endif
}void main(){
#if PASS_STEP == 0
int doBloom=getBloomBit(getGBufferFlags(vUv).a);gl_FragColor=float(doBloom)*weight*Prefilter(SampleBox(vUv,1.));gl_FragColor.a=1.;
#elif PASS_STEP == 1
gl_FragColor=weight*(SampleBox(vUv,1.));gl_FragColor.a=1.;
#elif PASS_STEP == 2
gl_FragColor=(SampleBox(vUv,0.5));gl_FragColor.a=1.;
#elif PASS_STEP == 3
vec4 texel=tSourceTexelToLinear(texture2D(tSource,vUv));vec4 bloom=intensity*SampleBox(vUv,0.5).rgba;float brightness=max(bloom.r,max(bloom.g,bloom.b));texel.rgb+=bloom.rgb;texel.a=min(1.,texel.a+brightness);gl_FragColor=texel;
#elif PASS_STEP == 4
vec4 texel=vec4(0.);texel.rgb+=intensity*SampleBox(vUv,0.5).rgb;texel.a=1.;gl_FragColor=texel;
#endif
#include <colorspace_fragment>
}`;

class BloomPass extends ShaderPass2 {
  constructor(maxHDRIntensity = 16) {
    super({
      vertexShader: CopyShader.vertexShader,
      defines: {
        PASS_STEP: 1,
        MAX_INTENSITY: Math.min(maxHDRIntensity, 16)
      },
      uniforms: {
        tSource: { value: null },
        tDiffuse: { value: null },
        opacity: { value: 1 },
        tDiffuseSize: { value: new three_module.Vector2 /* I9Y */ },
        weight: { value: 1 },
        tNormalDepth: { value: null },
        tGBufferFlags: { value: null }
      },
      fragmentShader: unpackGbuffer + "\n" + hdrBloom
    }, "tDiffuse", "tSource");
    this.uiConfig = void 0;
    this.prefilter = new three_module.Vector4 /* IUQ */(2, .5, 0, 0);
    this.threshold = 2;
    this.softThreshold = .5;
    this.intensity = .2;
    this.bloomIterations = 4;
    this.radius = .6;
    this.power = 1;
    this.bloomDebug = !1;
    this._weights = [];
    this._updateWeights = this._updateWeights.bind(this);
    this._thresholdsUpdated = this._thresholdsUpdated.bind(this);
    this._updateWeights();
    this._thresholdsUpdated();
    this.clear = !0;
    this.userData = { setDirty: () => { this.setDirty() } };
  }
  _thresholdsUpdated() {
    this.prefilter.x = this.threshold;
    this.prefilter.y = this.softThreshold;
    this.prefilter.z = 2 * this.prefilter.x * this.prefilter.y;
    this.prefilter.w = .125 / (this.uniforms.prefilter.value.z + 1e-5);
  }
  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    const baseRenderer = renderer.baseRenderer;
    this.material.defines.PASS_STEP = 0;
    this.clear = !0;
    const sourceBuffer = readBuffer;
    let sizeMultiplier = .5,
      w = sourceBuffer.width * sizeMultiplier,
      h = sourceBuffer.height * sizeMultiplier;
    const tempTargets = [];
    let tempTarget = baseRenderer.getTempTarget({
      sizeMultiplier: 1,
      type: three_module.HalfFloatType /* ix0 */
    });
    tempTargets.push(tempTarget);
    let readTarget = sourceBuffer;
    this.material.needsUpdate = !0;
    this.material.uniforms.weight.value = this._weights[0];
    super.render(renderer, tempTarget, readTarget, deltaTime, maskActive);
    readTarget = tempTarget;
    let iter = 1;
    for (; iter < this.bloomIterations && (w /= 2, h /= 2, sizeMultiplier /= 2, !(h < 2 || w < 2)); iter++) {
      tempTarget = baseRenderer.getTempTarget({
        sizeMultiplier,
        type: three_module.HalfFloatType /* ix0 */
      });
      tempTargets.push(tempTarget);
      this.material.defines.PASS_STEP = 1;
      let weight = this._weights[iter];
      weight = 0 !== this._weights[iter - 1] ? this._weights[iter] / this._weights[iter - 1] : this._weights[iter];
      this.material.uniforms.weight.value = weight;
      this.material.needsUpdate = !0;
      super.render(renderer, tempTarget, readTarget, deltaTime, maskActive);
      readTarget = tempTarget;
    }
    this.clear = !1;
    const prevAutoClear = renderer.autoClear;
    for (renderer.autoClear = !1, iter -= 2; iter >= 0; iter--)
      tempTarget = tempTargets[iter], tempTargets[iter] = void 0,
        this.material.defines.PASS_STEP = 2,
        this.material.transparent = !0,
        this.material.blending = three_module.SubtractiveBlending /* EZo */,
        this.material.needsUpdate = !0,
        renderer.autoClear = !1,
        super.render(renderer, tempTarget, readTarget, deltaTime, maskActive),
        this.material.blending = three_module.NormalBlending /* XIg */,
        baseRenderer.releaseTempTarget(readTarget),
        readTarget = tempTarget;
    this.clear = !0;
    renderer.autoClear = prevAutoClear;
    renderer.autoClear = !0;
    this.bloomDebug
      ? (this.material.defines.PASS_STEP = 4, this.material.needsUpdate = !0, super.render(renderer, writeBuffer, readTarget, deltaTime, maskActive))
      : (this.uniforms.tSource.value = sourceBuffer.texture,
        this.material.defines.PASS_STEP = 3,
        this.material.needsUpdate = !0,
        super.render(renderer, writeBuffer, readTarget, deltaTime, maskActive),
        this.uniforms.tSource.value = null);
    baseRenderer.releaseTempTarget(readTarget);
  }
  _updateWeights() {
    if (!this._weights) return;
    const radiusClamped = Math.max(Math.min(this.radius, 1), 0),
      step = 1 / (this.bloomIterations - 1);
    for (let i = 0; i < this.bloomIterations; i++) {
      let lo = i * step + .1, hi = 1.2 - lo;
      lo = Math.pow(lo, this.power);
      hi = Math.pow(hi, this.power);
      this._weights[i] = hi * (1 - radiusClamped) + lo * radiusClamped;
    }
    this.setDirty();
  }
}

function addBloomData(material) {
  const userData = material?.userData;
  return !!userData && (
    userData[BloomPlugin.PluginType] || (userData[BloomPlugin.PluginType] = {}),
    userData[BloomPlugin.PluginType].enable = !0,
    material.isMaterial && (material.needsUpdate = !0),
    !0
  );
}

/**
 * Bloom 后处理插件
 *
 * filter 链（GenericFilterPlugin.onAdded → makeFilter → registerPass）：
 *   passId:     "bloom"
 *   before:     ["combinedPost", "screen"]
 *   after:      ["render", "progressive"]
 *   required:   ["render"]
 */
class BloomPlugin extends GenericFilterPlugin {
  constructor() {
    super(...arguments);
    this.passId = "bloom";
    this._beforeFilters = ["combinedPost", "screen"];
    this._afterFilters = ["render", "progressive"];
    this._requiredFilters = ["render"];
    this.materialExtension = {
      uuid: esm_browser_v4(),
      getUiConfig: material => {
        if (material.__uiConfigs || (material.__uiConfigs = {}), material.__uiConfigs[this.materialExtension.uuid])
          return material.__uiConfigs[this.materialExtension.uuid];
        const uiConfig = this._getUiConfig(material);
        return material.__uiConfigs[this.materialExtension.uuid] = uiConfig, uiConfig;
      },
      isCompatible: () => !0
    };
  }
  setDirty() {
    this.pass.dirty = !0;
  }
  _getUiConfig(material) {
    const uiConfig = {
      type: "folder",
      label: "Bloom",
      children: [{
        type: "checkbox",
        label: "Enabled",
        get value() {
          return material.materialObject.userData[BloomPlugin.PluginType]?.enable ?? !0;
        },
        set value(enabled) {
          const bloomData = material.materialObject.userData[BloomPlugin.PluginType];
          enabled !== bloomData?.enable && (
            bloomData || addBloomData(material.materialObject),
            material.materialObject.userData[BloomPlugin.PluginType].enable = enabled,
            uiConfig.uiRefresh?.call(uiConfig, "postFrame", !0)
          );
        },
        onChange: this.setDirty
      }]
    };
    return uiConfig;
  }
  passCtor(viewer) {
    const bloomPass = new BloomPass(viewer.renderer.maxHDRIntensity);
    return this.updateGBuffer = this.updateGBuffer.bind(this),
      this.setDirty = this.setDirty.bind(this),
      bloomPass;
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPlugin(GBufferPlugin)?.registerGBufferUpdater(this.updateGBuffer);
    const assetManager = viewer.getPlugin(AssetManagerPlugin);
    assetManager?.materials?.registerMaterialExtension(this.materialExtension);
  }
  updateGBuffer(mesh, flags) {
    if (mesh instanceof three_module.Mesh /* eaF */ && mesh.material?.userData) {
      const enabled = mesh.material.userData[BloomPlugin.PluginType]?.enable !== !1
        && !mesh.material.userData.pluginsDisabled;
      flags.w = updateBit(flags.w, 2, enabled ? 1 : 0);
    }
  }
  _update(viewer) {
    viewer.getPlugin(GBufferPlugin)?.updateShaderProperties(this.pass?.passObject.material);
    return super._update(viewer);
  }
  get uiConfig() {
    return this.pass?.passObject.uiConfig;
  }
}
BloomPlugin.PluginType = "Bloom";
