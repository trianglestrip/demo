// Auto-generated source placeholders for remaining WebGI exports.
// These keep public API coverage explicit while individual implementations are migrated.

export { autoCenterObject3D, autoScaleObject3D, copyObject3DUserData, copyMaterialUserData, copyProps, pivotToBBoxCenter, textureDataToImageData } from './object-utils.js';
export { patchShaderEncodingSupport } from '../rendering/shader-utils.js';
export { Box3B } from '../scene/box3b.js';
export { RGBM16ColorSpace_, cRGBMToLinear } from './color-utils.js';
export { RandomizedDirectionalLight } from './lights.js';
export { ObjectPicker } from './object-picker.js';
export { EasingFunctions, animateCameraToViewSpherical, generateUiConfig } from '../scene/camera-utils.js';
export { computeEigenVectors, CubeNormalsCaptureHelper } from '../geometry/geometry-tools.js';
export { animateAsync, Damper, now, timeout } from './timing-utils.js';
export { createDiv } from './dom-utils.js';
export { basicMaterialPropList, diamondMaterialPropList, iMaterialIgnoredUserData, physicalMaterialPropList, standardMaterialPropList } from './material-props.js';
export { envMapBackground, khrMaterialsVariantsGLTF } from './constants.js';

class RemainingStub {
  constructor(type, ...args) {
    this.type = type;
    this.args = args;
    this.enabled = true;
  }
  async onAdded(viewer) { this._viewer = viewer; }
  async onRemove() { this._viewer = undefined; }
  dispose() {}
  toJSON() { return { type: this.type }; }
}

function defaultStub(name, args) {
  if (args.length === 1) return args[0];
  if (args.length > 1) return args;
  return undefined;
}
function noopDec() { return function(t, k, d) { return d || t; }; }








































































































































































































export { downloadBlob } from './download.js';



















































export function getTexelDecoding(name, colorSpace) {
  if (!colorSpace || colorSpace === 'srgb-linear' || colorSpace === '') return '';
  if (colorSpace === 'srgb') return `#define ${name}TexelToLinear(value)  vec4( mix( (value).rgb / 12.92, pow( (value).rgb + vec3(0.055) ) / vec3(1.055), vec3(2.4) ), (value).a )\n`;
  if (colorSpace === 'rgbm-16') return `#define ${name}TexelToLinear(value)  vec4( (value).rgb * (value).a * 16.0, 1.0 )\n`;
  return `#define ${name}TexelToLinear(value)  (value)\n`;
}





export function getUrlQueryParam(name, url = window.location?.search ?? '') {
  const params = new URLSearchParams(url.startsWith('?') || url.startsWith('http') ? url : '?' + url);
  return params.get(name);
}



export function glsl(strings, ...values) {
  return strings.reduce((result, str, i) => result + str + (values[i] ?? ''), '');
}






















































































export class MaterialPreviewGenerator {
  constructor(viewer) { this._viewer = viewer; }
  async generatePreview(material, options = {}) {
    const size = options.size || 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const color = material.color || { r: 0.5, g: 0.5, b: 0.5 };
    const r = Math.round((color.r || 0.5) * 255);
    const g = Math.round((color.g || 0.5) * 255);
    const b = Math.round((color.b || 0.5) * 255);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, size, size);
    return canvas.toDataURL();
  }
}

































































































export function serialize(...args) { return noopDec(); }















export function shaderReplaceString(source, search, replace, options = {}) {
  if (!source || typeof source !== 'string') return source;
  if (options.prepend) {
    return search + '\n' + source;
  }
  if (options.append) {
    return source + '\n' + search;
  }
  if (options.replaceAll) {
    return source.split(search).join(replace);
  }
  return source.replace(search, replace);
}


























































export function uiButton(...args) { return noopDec(); }
export function uiCheckbox(...args) { return noopDec(); }
export function uiColor(...args) { return noopDec(); }

export function uiDropdown(...args) { return noopDec(); }
export function uiFolder(...args) { return noopDec(); }
export function uiImage(...args) { return noopDec(); }
export function uiInput(...args) { return noopDec(); }
export function uiMonitor(...args) { return noopDec(); }

export function uiSlider(...args) { return noopDec(); }
export function uiToggle(...args) { return noopDec(); }
export function uiVector(...args) { return noopDec(); }
































































export { CustomContextGrid } from '../ui/custom-context-grid.js';
export function esm_browser_v4(...args) { return defaultStub('esm_browser_v4', args); }
export class GyroInputDevice {
  constructor() {}
  static IsCompatible() { return typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'; }
  getOffsetFromCenter() { return { x: 0, y: 0 }; }
}
export class MaterialLibraryBasePlugin extends RemainingStub {
  constructor(...args) { super('MaterialLibraryBasePlugin', ...args); }
}
export class MouseInputDevice {
  constructor() {
    this._offsetX = 0;
    this._offsetY = 0;
  }
  getOffsetFromCenter() { return { x: this._offsetX, y: this._offsetY }; }
}

export function tippy_esm(...args) { return defaultStub('tippy_esm', args); }

