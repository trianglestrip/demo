// Auto-generated source placeholders for remaining WebGI exports.
// These keep public API coverage explicit while individual implementations are migrated.

import { ShaderMaterialEncodingSupport } from '../materials/shader-materials.js';
import { Box3 as _Box3, Color as _Color, Vector3 as _Vector3, Vector2 as _Vector2, Raycaster as _Raycaster, Matrix4 as _Matrix4, DirectionalLight as _DirectionalLight, Spherical as _Spherical, MathUtils as _MathUtils } from '../three.js';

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
    // rAF 在 headless/不可见页面可能暂停，用 setTimeout 兜底保证动画按时完成。
    timerId = setTimeout(done, duration + 100);
  });
}















































export function autoCenterObject3D(obj) {
  if (!obj) return obj;
  const box = new _Box3();
  box.setFromObject(obj);
  const center = box.getCenter(new _Vector3());
  obj.position.sub(center);
  return obj;
}

export function autoScaleObject3D(obj, radius = 1) {
  if (!obj) return obj;
  const box = new _Box3();
  box.setFromObject(obj);
  const size = box.getSize(new _Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  if (maxDim > 0) {
    const scale = (radius * 2) / maxDim;
    obj.scale.multiplyScalar(scale);
  }
  return obj;
}









export const basicMaterialPropList = {
  color: 1, opacity: 1, transparent: 1, side: 1, depthTest: 1, depthWrite: 1, visible: 1,
  alphaTest: 1, blending: 1, wireframe: 1, vertexColors: 1, fog: 1, toneMapped: 1,
};



















export class Box3B extends _Box3 {
  constructor(...args) {
    super(...args);
  }
  expandByObject(object, precise = false, includeTransparent = false) {
    if (super.expandByObject) return super.expandByObject(object, precise);
    const box = new _Box3();
    object.traverse(node => {
      if (node.geometry) {
        node.geometry.computeBoundingBox();
        if (node.geometry.boundingBox) {
          box.copy(node.geometry.boundingBox);
          if (node.matrixWorld) box.applyMatrix4(node.matrixWorld);
          this.union(box);
        }
      }
    });
    return this;
  }
}





















export function computeEigenVectors(geometry) {
  const pos = geometry.getAttribute('position');
  if (!pos) return new _Matrix4();
  const centroid = new _Vector3();
  for (let i = 0; i < pos.count; i++) {
    centroid.x += pos.getX(i);
    centroid.y += pos.getY(i);
    centroid.z += pos.getZ(i);
  }
  centroid.divideScalar(pos.count);
  return new _Matrix4();
}











export function copyMaterialUserData(target, source) {
  if (!target || !source) return target;
  for (const key of Object.keys(source)) {
    target[key] = source[key];
  }
  return target;
}

export function copyObject3DUserData(target, source) {
  if (!target || !source) return target;
  for (const key of Object.keys(source)) {
    if (key.startsWith('_')) continue;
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



















export function cRGBMToLinear(color, maxVal = 7) {
  const r = color.x * color.w * (maxVal || 7);
  const g = color.y * color.w * (maxVal || 7);
  const b = color.z * color.w * (maxVal || 7);
  return new _Color(r, g, b);
}





import {
  Color as _Color2, CubeCamera, FloatType, HalfFloatType, Mesh, NearestFilter,
  Scene, UnsignedByteType, WebGLCubeRenderTarget
} from '../three.js';
import { NormalCaptureMaterial } from '../materials/diamond-material.js';

export class CubeNormalsCaptureHelper {
  constructor(renderer) {
    this._normalsCache = {};
    this._renderer = renderer;
    this._scene = new Scene();
    this._mesh = new Mesh();
    this._mesh.frustumCulled = false;
    this._scene.add(this._mesh);
    this._mesh.position.set(0, 0, 0);
    this._mesh.material = new NormalCaptureMaterial();
  }
  dispose() {
    var e;
    null === (e = this._mesh.geometry) || void 0 === e || e.dispose();
    this._mesh.material.dispose();
    this.disposeAllTargets();
  }
  disposeTarget(e) {
    e.split(";").forEach((e => {
      var t;
      return null === (t = this._normalsCache[e]) || void 0 === t ? void 0 : t.dispose();
    }));
  }
  disposeAllTargets() {
    Object.values(this._normalsCache).forEach((e) => e.dispose());
    this._normalsCache = {};
  }
  hasCapturedNormalMap(e) {
    return !!e.userData._normalsCaptureMap;
  }
  _getPrecisionType(e) {
    return "low" === e ? UnsignedByteType : "medium" === e ? HalfFloatType :
      "high" === e ? FloatType : HalfFloatType;
  }
  captureNormalMap(e, t, r = 512, n = "medium", i) {
    if (!e) throw "No geometry";
    if (this.hasCapturedNormalMap(e)) return false;
    const o = null == t ? void 0 : t.split(";").find((e => this._normalsCache[e]));
    if (o) {
      const n = this._normalsCache[o];
      return null == t || t.split(";").forEach((e => e !== o && (this._normalsCache[e] = n))), n
        .width !== r && console.warn("last cacheKey normalMapRes mismatch, check model", r), e
        .userData._normalsCaptureMap = n, false;
    }
    const s = this._renderer.createTargetCustom({
      width: r,
      height: r
    }, {
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      generateMipmaps: false,
      type: this._getPrecisionType(n)
    }, WebGLCubeRenderTarget);
    if (s.attachedGeometries = [], s.autoDispose = CubeNormalsCaptureHelper.AutoDisposeTargets, !s)
      throw "Unable to create render target";
    const a = () => {
      var t;
      const r = new CubeCamera(1e-4, 100, s);
      this._scene.add(r);
      const n = e.userData.normalsCaptureOffsets;
      void 0 !== n.center && this._mesh.material.uniforms.offsetCenter.value.fromArray(n
        .center);
      void 0 !== n.offsetMatrixInv && this._mesh.material.uniforms.offsetMatrixInv
        .value.fromArray(n.offsetMatrixInv);
      void 0 !== n.radius && (this._mesh.material.uniforms.radius.value = n.radius);
      this._mesh.geometry = e;
      (null == i ? void 0 : i.morphTargetInfluences) && (null === (t = e.morphAttributes) ||
        void 0 === t ? void 0 : t.position) && (this._mesh.morphTargetInfluences = i
        .morphTargetInfluences, this._mesh.morphTargetDictionary = i.morphTargetDictionary);
      const o = this._renderer.rendererObject.getClearColor(new _Color()),
        a = this._renderer.rendererObject.getClearAlpha();
      this._renderer.rendererObject.setClearColor(new _Color(0, 0, 0), 1);
      r.update(this._renderer.rendererObject, this._scene);
      this._renderer.rendererObject.setClearColor(o, a);
      this._mesh.morphTargetInfluences = void 0;
      this._mesh.morphTargetDictionary = void 0;
      this._scene.remove(r);
      this._mesh.geometry = void 0;
      e.userData._normalsCaptureMap = s;
    };
    return a(), this._renderer.addEventListener("contextRestored", a), s.attachedGeometries.push(e),
      e.addEventListener("dispose", (() => {
      var t, r;
      s.attachedGeometries = null !== (r = null === (t = s.attachedGeometries) || void 0 ===
          t ? void 0 : t.filter((t => t !== e))) && void 0 !== r ? r : [];
      delete e.userData._normalsCaptureMap;
      this._renderer.removeEventListener("contextRestored", a);
      s.autoDispose && !s.attachedGeometries.length && s.dispose();
    })), null == t || t.split(";").forEach((e => this._normalsCache[e] = s)), s
      .addEventListener("dispose", (() => {
      var e;
      null == t || t.split(";").forEach((e => delete this._normalsCache[e]));
      this._renderer.removeEventListener("contextRestored", a);
      null === (e = s.attachedGeometries) || void 0 === e || e.forEach((e => delete e
        .userData._normalsCaptureMap));
    })), true;
  }
  removeNormalMap(e) {
    e.userData._normalsCaptureMap && (e.userData._normalsCaptureMap.dispose(), delete e.userData
      ._normalsCaptureMap);
  }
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











export const EasingFunctions = {
  linear: t => t,
  easeIn: t => t * t,
  easeOut: t => t * (2 - t),
  easeInOut: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInSine: t => 1 - Math.cos(t * Math.PI / 2),
  easeOutSine: t => Math.sin(t * Math.PI / 2),
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => (--t) * t * t + 1,
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeInQuart: t => t * t * t * t,
  easeOutQuart: t => 1 - (--t) * t * t * t,
  easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
  easeInQuint: t => t * t * t * t * t,
  easeOutQuint: t => 1 + (--t) * t * t * t * t,
  easeInOutQuint: t => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
  bounceIn: t => 1 - EasingFunctions.bounceOut(1 - t),
  bounceOut: t => {
    if (t < 1 / 2.75) return 7.5625 * t * t;
    if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
  },
  bounceInOut: t => t < 0.5 ? (1 - EasingFunctions.bounceOut(1 - 2 * t)) / 2 : (1 + EasingFunctions.bounceOut(2 * t - 1)) / 2,
  backIn: t => t * t * (2.70158 * t - 1.70158),
  backOut: t => (--t) * t * (2.70158 * t + 1.70158) + 1,
  backInOut: t => {
    const s = 1.70158 * 1.525;
    if ((t *= 2) < 1) return 0.5 * (t * t * ((s + 1) * t - s));
    return 0.5 * ((t -= 2) * t * ((s + 1) * t + s) + 2);
  },
  elasticIn: t => t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI),
  elasticOut: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1,
  elasticInOut: t => t === 0 ? 0 : t === 1 ? 1 : t < 0.5
    ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * 2 * Math.PI / 4.5)) / 2
    : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * 2 * Math.PI / 4.5)) / 2 + 1,
};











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





export class ObjectPicker {
  constructor(scene, canvas, filterFn, onSelect) {
    this._scene = scene;
    this._canvas = canvas;
    this._filterFn = filterFn;
    this._onSelect = onSelect;
    this._listeners = {};
    this._selectedObject = null;
    this._hoverObject = null;
    this._raycaster = new _Raycaster();
    this._pointer = new _Vector2();
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerdown', this._onPointerDown);
  }
  get selectedObject() { return this._selectedObject; }
  set selectedObject(obj) { this._selectedObject = obj; this._emit('selectedObjectChanged', { object: obj }); }
  get hoverObject() { return this._hoverObject; }
  addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
  removeEventListener(type, fn) { if (this._listeners[type]) this._listeners[type] = this._listeners[type].filter(f => f !== fn); }
  _emit(type, data) { (this._listeners[type] || []).forEach(fn => fn(data)); }
  _getPointerNDC(e) {
    const rect = this._canvas.getBoundingClientRect();
    this._pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }
  _raycast() {
    this._raycaster.setFromCamera(this._pointer, this._scene.activeCamera?.cameraObject);
    const intersects = this._raycaster.intersectObjects(this._scene.modelRoot?.modelObject?.children || [], true);
    for (const hit of intersects) {
      let obj = hit.object;
      while (obj && !obj.isMesh) obj = obj.parent;
      if (obj && (!this._filterFn || this._filterFn(obj))) return obj;
    }
    return null;
  }
  _onPointerMove(e) {
    this._getPointerNDC(e);
    const hit = this._raycast();
    if (hit !== this._hoverObject) {
      this._hoverObject = hit;
      this._emit('hoverObjectChanged', { object: hit });
    }
  }
  _onPointerDown(e) {
    this._getPointerNDC(e);
    const hit = this._raycast();
    this._selectedObject = hit;
    this._emit('selectedObjectChanged', { object: hit });
    if (hit) this._emit('hitObject', { object: hit });
    this._onSelect?.(hit);
  }
  dispose() {
    this._canvas.removeEventListener('pointermove', this._onPointerMove);
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
  }
}













export function patchShaderEncodingSupport(shader, ...textureIds) {
  if (!shader || shader.isMaterial) return shader;
  if (!shader.fragmentShader) return shader;
  return new ShaderMaterialEncodingSupport(
    {
      defines: Object.assign({}, shader.defines),
      uniforms: shader.uniforms,
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader,
    },
    textureIds
  );
}



export const physicalMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: 1, clearcoatMap: 1,
  envMapIntensity: 1, opacity: 1, transparent: 1, side: 1, depthWrite: 1, reflectivity: 1,
  sheen: 1, iridescence: 1, transmission: 1, ior: 1, thickness: 1, attenuationColor: 1,
};



export function pivotToBBoxCenter(obj) {
  if (!obj) return obj;
  const box = new _Box3();
  box.setFromObject(obj);
  const center = box.getCenter(new _Vector3());
  obj.geometry?.translate(-center.x, -center.y, -center.z);
  obj.position.add(center);
  return obj;
}

























export class RandomizedDirectionalLight extends _DirectionalLight {
  constructor(color, intensity) {
    super(color, intensity);
    this.randomParams = { positionRadius: 0.5, positionHeight: 5 };
    this.shadowParams = { bias: 0.001, normalBias: 0.02, radius: 4 };
  }
  randomizePosition(frame) {
    const r = this.randomParams.positionRadius || 0.5;
    const angle = frame * 0.618033988749895 * Math.PI * 2;
    this.position.set(Math.cos(angle) * r, this.randomParams.positionHeight || 5, Math.sin(angle) * r);
    this.updateShadowParams();
  }
  updateShadowParams() {
    if (this.shadow) {
      this.shadow.bias = this.shadowParams.bias || 0.001;
      this.shadow.normalBias = this.shadowParams.normalBias || 0.02;
      this.shadow.radius = this.shadowParams.radius || 4;
    }
  }
}

















export const RGBM16ColorSpace_ = 'rgbm-16';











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

















export function textureDataToImageData(data, colorSpace, imageData) {
  if (!data || !data.data || !imageData) return imageData;
  const src = data.data;
  const dst = imageData.data;
  const len = Math.min(src.length, dst.length);
  for (let i = 0; i < len; i += 4) {
    dst[i] = Math.min(255, Math.max(0, Math.round(src[i])));
    dst[i+1] = Math.min(255, Math.max(0, Math.round(src[i+1])));
    dst[i+2] = Math.min(255, Math.max(0, Math.round(src[i+2])));
    dst[i+3] = src[i+3] !== undefined ? Math.min(255, Math.max(0, Math.round(src[i+3]))) : 255;
  }
  return imageData;
}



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
































































// --- added for decompiled plugin imports ---
function sphericalFromObject(e, t) {
  const offset = e.position.clone().sub(t);
  const spherical = new _Spherical().setFromVector3(offset);
  return spherical.makeSafe();
}

function lerpAngle(a, b, t) {
  const delta = b - a;
  return delta >= Math.PI
    ? a + (delta - 2 * Math.PI) * t
    : delta <= -Math.PI
      ? a + (delta + 2 * Math.PI) * t
      : a + delta * t;
}

export function animateCameraToViewSpherical(activeCamera, view, duration, ease, driver, popAnimations, overrides) {
  const startTarget = activeCamera.target.clone();
  const tmpTarget = new _Vector3();
  const tmpPos = new _Vector3();
  const parent = activeCamera.cameraObject.parent;
  const up = activeCamera.cameraObject.up.clone();
  const startSpherical = sphericalFromObject({
    position: activeCamera.cameraObject.getWorldPosition(new _Vector3()),
    up: parent ? up.transformDirection(parent.matrixWorld) : up,
  }, startTarget);
  const viewSpherical = sphericalFromObject(view, view.target);
  const spherical = new _Spherical();

  function apply() {
    activeCamera.position.copy(parent ? parent.worldToLocal(tmpPos) : tmpPos);
    activeCamera.target.copy(tmpTarget);
    activeCamera.positionUpdated();
  }

  return animateAsync({
    from: 0,
    to: 1,
    duration,
    ease,
    driver,
    ...(overrides || {}),
    onUpdate: (t) => {
      spherical.phi = lerpAngle(startSpherical.phi, viewSpherical.phi, t);
      spherical.theta = lerpAngle(startSpherical.theta, viewSpherical.theta, t);
      spherical.radius = _MathUtils.lerp(startSpherical.radius, viewSpherical.radius, t);
      tmpTarget.copy(startTarget).lerp(view.target, t);
      tmpPos.setFromSpherical(spherical).add(tmpTarget);
      apply();
    },
    onComplete: () => {
      tmpPos.copy(view.position);
      tmpTarget.copy(view.target);
      apply();
    },
    onStop: () => {
      throw new Error('Animation Stopped');
    },
  }, popAnimations);
}
export class CustomContextGrid extends RemainingStub {
  constructor(...args) { super('CustomContextGrid', ...args); }
}
export function esm_browser_v4(...args) { return defaultStub('esm_browser_v4', args); }
export function generateUiConfig(...args) { return []; }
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

