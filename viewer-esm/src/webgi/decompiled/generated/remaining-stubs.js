// Auto-generated source placeholders for remaining WebGI exports.
// These keep public API coverage explicit while individual implementations are migrated.

export { autoCenterObject3D, autoScaleObject3D, copyObject3DUserData, pivotToBBoxCenter, textureDataToImageData } from '../core/object-utils.js';
export { patchShaderEncodingSupport } from '../rendering/shader-utils.js';
export { Box3B } from '../scene/box3b.js';
export { RGBM16ColorSpace_, cRGBMToLinear } from '../core/color-utils.js';
export { RandomizedDirectionalLight } from '../core/lights.js';
export { ObjectPicker } from '../core/object-picker.js';
export { EasingFunctions, animateCameraToViewSpherical, generateUiConfig } from '../scene/camera-utils.js';
export { computeEigenVectors, CubeNormalsCaptureHelper } from '../geometry/geometry-tools.js';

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

























export function animateAsync(options, popAnimations) {
  const { from, to, duration = 300, ease, onUpdate, onComplete, onStop, driver } = options;
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const easeFn = typeof ease === 'function' ? ease : (t => t);
    let stopped = false;
    let rafId = null;
    let timerId = null;
    if (popAnimations) popAnimations.push(() => { stopped = true; if (rafId !== null) cancelAnimationFrame(rafId); if (timerId !== null) clearTimeout(timerId); });
    function done() {
      onComplete?.();
      resolve();
    }
    function tick() {
      if (stopped) { onStop?.(); reject(new Error('stopped')); return; }
      const elapsed = performance.now() - start;
      let t = Math.min(elapsed / duration, 1);
      t = easeFn(t);
      if (from && to && typeof from.lerp === 'function') {
        onUpdate?.(from.clone().lerp(to, t));
      } else if (from !== undefined && to !== undefined) {
        onUpdate?.(from + (to - from) * t);
      }
      if (t >= 1) { done(); return; }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    // rAF 鍦?headless/涓嶅彲瑙侀〉闈㈠彲鑳芥殏鍋滐紝鐢?setTimeout 鍏滃簳淇濊瘉鍔ㄧ敾鎸夋椂瀹屾垚銆?
    timerId = setTimeout(done, duration + 100);
  });
}























































export const basicMaterialPropList = {
  color: 1, opacity: 1, transparent: 1, side: 1, depthTest: 1, depthWrite: 1, visible: 1,
  alphaTest: 1, blending: 1, wireframe: 1, vertexColors: 1, fog: 1, toneMapped: 1,
};









































export function copyMaterialUserData(target, source) {
  if (!target || !source) return target;
  for (const key of Object.keys(source)) {
    target[key] = source[key];
  }
  return target;
}

export function copyProps(source, target, props) {
  if (!source || !target) return target;
  if (props) {
    for (const key of props) if (source[key] !== undefined) target[key] = source[key];
  } else {
    Object.assign(target, source);
  }
  return target;
}











export function createDiv(options = {}) {
  const el = document.createElement('div');
  if (options.classList) el.classList.add(...options.classList);
  if (options.id) el.id = options.id;
  if (options.addToBody !== false) document.body.appendChild(el);
  return el;
}





























export class Damper {
  constructor(decayTime = 50) {
    this._decayTime = decayTime;
    this._lastValue = undefined;
  }
  setDecayTime(ms) { this._decayTime = ms; }
  update(current, target, deltaTime, speed = 1) {
    if (this._lastValue === undefined) {
      this._lastValue = current;
      return target;
    }
    const dt = Math.min(deltaTime / 1000, 0.064);
    const factor = this._decayTime > 0 ? 1 - Math.exp(-dt * 1000 / (this._decayTime * speed)) : 1;
    const result = current + (target - current) * factor;
    this._lastValue = result;
    return result;
  }
}

































export const diamondMaterialPropList = {
  color: 1, envMapIntensity: 1, reflectivity: 1, transmission: 1, refractiveIndex: 1,
  gammaFactor: 1, boostFactors: 1, absorptionFactor: 1, rIndexDelta: 1, squashFactor: 1,
  geometryFactor: 1, thinFilmFactor: 1, rayBounces: 1, envMapRotationOffset: 1,
};





export { downloadBlob } from '../core/download.js';






















export const envMapBackground = Symbol('envMapBackground');





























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






























export const iMaterialIgnoredUserData = [
  'pluginsDisabled', 'ssaoCastDisabled', 'ssreflDisabled', 'bloomDisabled', 'lutIndex',
  'postTonemap', 'separateEnvMapIntensity', 'castShadow', 'doubleSided', 'alphaMode',
];





























export function khrMaterialsVariantsGLTF() { return 'KHR_materials_variants'; }



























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

























export function now() { return performance.now(); }


















export const physicalMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: 1, clearcoatMap: 1,
  envMapIntensity: 1, opacity: 1, transparent: 1, side: 1, depthWrite: 1, reflectivity: 1,
  sheen: 1, iridescence: 1, transmission: 1, ior: 1, thickness: 1, attenuationColor: 1,
};






















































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

























export const standardMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, envMapIntensity: 1, opacity: 1, transparent: 1,
  side: 1, depthWrite: 1, emissive: 1, emissiveIntensity: 1, flatShading: 1, wireframe: 1,
};




















export function timeout(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }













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
































































export class CustomContextGrid extends RemainingStub {
  constructor(...args) { super('CustomContextGrid', ...args); }
}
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

