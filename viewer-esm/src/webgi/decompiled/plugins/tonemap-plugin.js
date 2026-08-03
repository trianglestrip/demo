import { ACESFilmicToneMapping, SRGBColorSpace, NoToneMapping, NoColorSpace, Mesh } from '../three.js';
import { CombinedPostPlugin, GenericExtensionPlugin } from './pp-plugins.js';
import { unpackGbuffer } from './gbuffer-plugin.js';
import { shaderReplaceString } from '../materials/shader-utils.js';

function updateBit(value, bit, bitValue) {
  const mask = 1 << bit;
  return (value & ~mask) | ((bitValue << bit) & mask);
}

export const tonemapping = `
int getToneMapBit(in int number){
#ifdef WebGL2Context
return(number/2)%2;
#else
return int(mod(floor(float(number)/2.),2.));
#endif
}vec3 TonemappingSaturation(vec3 rgb){const vec3 W=vec3(0.2125,0.7154,0.0721);vec3 intensity=vec3(dot(rgb,W));return mix(intensity,rgb,toneMappingSaturation);}vec3 TonemappingContrast(vec3 color){return(color-vec3(0.5))*toneMappingContrast+vec3(0.5);}vec4 ToneMapping(in vec4 color){vec4 outColor=opacity*color;
#if USE_DEPTH_TONEMAP > 0
bool doTonemap=getToneMapBit(getGBufferFlags(vUv).a)>0;float depth=getDepth(vUv);vec4 transparentCol=tTransparentTexelToLinear(texture2D(tTransparent,vUv));
#if TONEMAP_BACKGROUND < 1 || TRANSPARENT_BACKGROUND > 0
bool isBackground=depth>0.99&&transparentCol.a<0.001;if(isBackground)doTonemap=false;
#endif
if(doTonemap){
#endif
#if defined( TONE_MAPPING )
outColor.rgb=toneMapping(outColor.rgb);outColor.rgb=TonemappingContrast(outColor.rgb);outColor.rgb=TonemappingSaturation(outColor.rgb);
#endif
#if USE_DEPTH_TONEMAP > 0
}
#if TRANSPARENT_BACKGROUND > 0
if(isBackground)outColor.a=0.;if(depth>0.99&&transparentCol.a>=0.001)outColor.a=transparentCol.a;
#endif
if(depth<0.00001)outColor.a=0.;
#if defined(DEBUG_DEPTH) && DEBUG_DEPTH > 0
outColor.rgb=vec3(sRGBToLinear(vec4((1.-depth))).x);
#endif
#endif
return outColor;}`;

export class TonemapExtension {
  constructor(viewer, depthTonemap = true) {
    this.depthTonemap = depthTonemap;
    this.toneMapping = ACESFilmicToneMapping;
    this.tonemapBackground = true;
    this.clipBackground = false;
    this.exposure = 1;
    this.saturation = 1;
    this.contrast = 1;
    this.renderDepth = false;
    this.enabled = true;
    this._rendererState = {};
    this.extraUniforms = {
      opacity: { value: 1 },
      toneMappingContrast: { value: 1 },
      toneMappingSaturation: { value: 1 },
    };
    this.parsFragmentSnippet = (material, defines) =>
      this.enabled
        ? `
${this.depthTonemap ? unpackGbuffer.fragment : ''}
#define USE_DEPTH_TONEMAP ${this.depthTonemap ? '1' : '0'}
uniform float opacity;
uniform float toneMappingContrast;
uniform float toneMappingSaturation;
${tonemapping}
`
        : '';
    this._viewer = viewer || null;
    this._combinedPostPlugin = viewer?.getPluginByType?.(CombinedPostPlugin.PluginType);
    this._setDirty = this._setDirty.bind(this);
    if (viewer) {
      this._restoreRendererState = this._restoreRendererState.bind(this);
      viewer.addEventListener?.('preRender', this._restoreRendererState);
    }
  }

  _restoreRendererState() {
    const renderer = this._viewer?.renderer?.rendererObject;
    if (!renderer) return;
    renderer.toneMapping = NoToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = NoColorSpace;
  }

  shaderExtender(shader, material, renderer) {
    if (!this.enabled) return;
    shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#glMarker', '\ngl_FragColor = ToneMapping(gl_FragColor);\n', { prepend: true });
  }

  onBeforeRender(material, event) {
    if (!this.enabled) return;
    const renderer = event?.renderer;
    if (!renderer) return;
    const { toneMapping, toneMappingExposure, outputColorSpace } = renderer;
    this._rendererState.toneMapping = toneMapping;
    this._rendererState.toneMappingExposure = toneMappingExposure;
    this._rendererState.outputColorSpace = outputColorSpace;
    const setDefine = (key, value) => {
      if (material.defines[key] !== value) {
        material.defines[key] = value;
        material.needsUpdate = true;
      }
    };
    setDefine('TONEMAP_BACKGROUND', this.tonemapBackground ? '1' : '0');
    setDefine('TRANSPARENT_BACKGROUND', this.clipBackground ? '1' : '0');
    setDefine('DEBUG_DEPTH', this.renderDepth ? '1' : '0');
    renderer.toneMapping = this.toneMapping;
    renderer.toneMappingExposure = this.exposure;
    renderer.outputColorSpace = SRGBColorSpace;
    material.toneMapped = true;
    material.needsUpdate = true;
    this.extraUniforms.toneMappingContrast.value = this.contrast;
    this.extraUniforms.toneMappingSaturation.value = this.saturation;
  }

  onAfterRender(material, event) {
    const renderer = event?.renderer;
    if (!renderer) return;
    renderer.toneMapping = this._rendererState.toneMapping;
    renderer.toneMappingExposure = this._rendererState.toneMappingExposure;
    renderer.outputColorSpace = this._rendererState.outputColorSpace;
  }

  computeCacheKey(material) {
    return this.enabled ? '1' : '0';
  }

  isCompatible(material) {
    return true;
  }

  _setDirty() {
    if (this._combinedPostPlugin) this._combinedPostPlugin.pass.dirty = true;
  }

  setDirty() {
    this.__setDirty?.();
    this._setDirty();
  }
}

export class TonemapPlugin extends GenericExtensionPlugin {
  constructor(depthTonemap = true) {
    super();
    this.depthTonemap = depthTonemap;
    this.updateGBuffer = this.updateGBuffer.bind(this);
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPluginByType?.('GBuffer')?.registerGBufferUpdater?.(this.updateGBuffer);
  }
  updateGBuffer(mesh, flags) {
    if (mesh instanceof Mesh && mesh.material?.userData) {
      const postTonemap = mesh.material.userData.postTonemap === false ? 0 : 1;
      flags.w = updateBit(flags.w, 1, postTonemap);
    }
  }
  generateExtension(viewer) {
    return new TonemapExtension(viewer, this.depthTonemap);
  }
}
TonemapPlugin.PluginType = 'Tonemap';
