// Auto-generated source placeholders for remaining WebGI exports.
// These keep public API coverage explicit while individual implementations are migrated.

import { ShaderMaterialEncodingSupport } from '../materials/shader-materials.js';
import { Box3 as _Box3, Color as _Color, Vector3 as _Vector3, Vector2 as _Vector2, Raycaster as _Raycaster, Matrix4 as _Matrix4, DirectionalLight as _DirectionalLight } from '../three.js';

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

export function absMax(...args) { return defaultStub('absMax', args); }

export function addEditorPlugins(...args) { return defaultStub('addEditorPlugins', args); }

export function addSSBevel(...args) { return defaultStub('addSSBevel', args); }

export function aesGcmDecrypt(...args) { return defaultStub('aesGcmDecrypt', args); }

export function aesGcmEncrypt(...args) { return defaultStub('aesGcmEncrypt', args); }

export function afterMain(...args) { return defaultStub('afterMain', args); }

export function afterRead(...args) { return defaultStub('afterRead', args); }

export function afterWrite(...args) { return defaultStub('afterWrite', args); }

export class ALL_WEBGI_EXTENSIONS extends RemainingStub {
  constructor(...args) { super('ALL_WEBGI_EXTENSIONS', ...args); }
}

export class AmbientLight2 extends RemainingStub {
  constructor(...args) { super('AmbientLight2', ...args); }
}

export function angle(...args) { return defaultStub('angle', args); }

export function animate(...args) { return defaultStub('animate', args); }

export function animateAsync(options, popAnimations) {
  const { from, to, duration = 300, ease, onUpdate, onComplete, onStop, driver } = options;
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const easeFn = typeof ease === 'function' ? ease : (t => t);
    let stopped = false;
    if (popAnimations) popAnimations.push(() => { stopped = true; });
    function tick(now) {
      if (stopped) { onStop?.(); reject(new Error('stopped')); return; }
      const elapsed = now - start;
      let t = Math.min(elapsed / duration, 1);
      t = easeFn(t);
      if (from && to && typeof from.lerp === 'function') {
        onUpdate?.(from.clone().lerp(to, t));
      } else if (from !== undefined && to !== undefined) {
        onUpdate?.(from + (to - from) * t);
      }
      if (t >= 1) { onComplete?.(); resolve(); return; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

export function animateObject(...args) { return defaultStub('animateObject', args); }

export function animateSet(...args) { return defaultStub('animateSet', args); }

export function animateTarget(...args) { return defaultStub('animateTarget', args); }

export function anticipate(...args) { return defaultStub('anticipate', args); }

export function applyOffset(...args) { return defaultStub('applyOffset', args); }

export function applyStyles(...args) { return defaultStub('applyStyles', args); }

export class ARPlacementBox extends RemainingStub {
  constructor(...args) { super('ARPlacementBox', ...args); }
}

export function arrayBufferToBase64(...args) { return defaultStub('arrayBufferToBase64', args); }

export function arrow(...args) { return defaultStub('arrow', args); }

export class ARTouchInputHelper extends RemainingStub {
  constructor(...args) { super('ARTouchInputHelper', ...args); }
}

export class AsyncCompress extends RemainingStub {
  constructor(...args) { super('AsyncCompress', ...args); }
}

export class AsyncDecompress extends RemainingStub {
  constructor(...args) { super('AsyncDecompress', ...args); }
}

export class AsyncDeflate extends RemainingStub {
  constructor(...args) { super('AsyncDeflate', ...args); }
}

export class AsyncGunzip extends RemainingStub {
  constructor(...args) { super('AsyncGunzip', ...args); }
}

export class AsyncGzip extends RemainingStub {
  constructor(...args) { super('AsyncGzip', ...args); }
}

export class AsyncInflate extends RemainingStub {
  constructor(...args) { super('AsyncInflate', ...args); }
}

export class AsyncUnzipInflate extends RemainingStub {
  constructor(...args) { super('AsyncUnzipInflate', ...args); }
}

export class AsyncUnzlib extends RemainingStub {
  constructor(...args) { super('AsyncUnzlib', ...args); }
}

export class AsyncZipDeflate extends RemainingStub {
  constructor(...args) { super('AsyncZipDeflate', ...args); }
}

export class AsyncZlib extends RemainingStub {
  constructor(...args) { super('AsyncZlib', ...args); }
}

export function attract(...args) { return defaultStub('attract', args); }

export function attractExpo(...args) { return defaultStub('attractExpo', args); }

export function auto(...args) { return defaultStub('auto', args); }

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

export function backIn(...args) { return defaultStub('backIn', args); }

export function backInOut(...args) { return defaultStub('backInOut', args); }

export function backOut(...args) { return defaultStub('backOut', args); }

export function basePlacements(...args) { return defaultStub('basePlacements', args); }

export function basicMaterialPropList(...args) { return defaultStub('basicMaterialPropList', args); }

export function beforeMain(...args) { return defaultStub('beforeMain', args); }

export function beforeRead(...args) { return defaultStub('beforeRead', args); }

export function beforeWrite(...args) { return defaultStub('beforeWrite', args); }

export class BeringRingAnimation extends RemainingStub {
  constructor(...args) { super('BeringRingAnimation', ...args); }
}

export function blobToDataURL(...args) { return defaultStub('blobToDataURL', args); }

export function bottom(...args) { return defaultStub('bottom', args); }

export function bounceIn(...args) { return defaultStub('bounceIn', args); }

export function bounceInOut(...args) { return defaultStub('bounceInOut', args); }

export function bounceOut(...args) { return defaultStub('bounceOut', args); }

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

export function circIn(...args) { return defaultStub('circIn', args); }

export function circInOut(...args) { return defaultStub('circInOut', args); }

export function circOut(...args) { return defaultStub('circOut', args); }

export function clamp(...args) { return defaultStub('clamp', args); }

export function cLinearToRGBM(...args) { return defaultStub('cLinearToRGBM', args); }

export function clippingParents(...args) { return defaultStub('clippingParents', args); }

export function colorToDataUrl(...args) { return defaultStub('colorToDataUrl', args); }

export function compress(...args) { return defaultStub('compress', args); }

export class Compress extends RemainingStub {
  constructor(...args) { super('Compress', ...args); }
}

export function compressSync(...args) { return defaultStub('compressSync', args); }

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

export function computeMikkTSpaceTangents(...args) { return defaultStub('computeMikkTSpaceTangents', args); }

export function computeMorphedAttributes(...args) { return defaultStub('computeMorphedAttributes', args); }

export function computeOffsetMatrix(...args) { return defaultStub('computeOffsetMatrix', args); }

export function computeScreenSpaceBoundingBox(...args) { return defaultStub('computeScreenSpaceBoundingBox', args); }

export function computeStyles(...args) { return defaultStub('computeStyles', args); }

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

export function copyProps(...args) { return defaultStub('copyProps', args); }

export function copyTextureUserData(...args) { return defaultStub('copyTextureUserData', args); }

export class CoreEditorApp extends RemainingStub {
  constructor(...args) { super('CoreEditorApp', ...args); }
}

export function createAnticipate(...args) { return defaultStub('createAnticipate', args); }

export function createAttractor(...args) { return defaultStub('createAttractor', args); }

export function createBackIn(...args) { return defaultStub('createBackIn', args); }

export function createDiv(...args) { return defaultStub('createDiv', args); }

export function createExpoIn(...args) { return defaultStub('createExpoIn', args); }

export function createGenericExtensionClass(...args) { return defaultStub('createGenericExtensionClass', args); }

export function createIFrameCSS3DObject(...args) { return defaultStub('createIFrameCSS3DObject', args); }

export function createImage(...args) { return defaultStub('createImage', args); }

export function createPopper(...args) { return defaultStub('createPopper', args); }

export function createPopperBase(...args) { return defaultStub('createPopperBase', args); }

export function createPopperLite(...args) { return defaultStub('createPopperLite', args); }

export function createScriptFromURL(...args) { return defaultStub('createScriptFromURL', args); }

export function createStyles(...args) { return defaultStub('createStyles', args); }

export function cRGBMToLinear(color, maxVal = 7) {
  const r = color.x * color.w * (maxVal || 7);
  const g = color.y * color.w * (maxVal || 7);
  const b = color.z * color.w * (maxVal || 7);
  return new _Color(r, g, b);
}

export function csgOperations(...args) { return defaultStub('csgOperations', args); }

export function css(...args) { return defaultStub('css', args); }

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

export function cubicBezier(...args) { return defaultStub('cubicBezier', args); }

export class CustomAnimationHelper extends RemainingStub {
  constructor(...args) { super('CustomAnimationHelper', ...args); }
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

export function dataTextureFromColor(...args) { return defaultStub('dataTextureFromColor', args); }

export function dataTextureFromVec4(...args) { return defaultStub('dataTextureFromVec4', args); }

export function decay(...args) { return defaultStub('decay', args); }

export class DecodeUTF8 extends RemainingStub {
  constructor(...args) { super('DecodeUTF8', ...args); }
}

export function decompress(...args) { return defaultStub('decompress', args); }

export class Decompress extends RemainingStub {
  constructor(...args) { super('Decompress', ...args); }
}

export function decompressSync(...args) { return defaultStub('decompressSync', args); }

export function deepAccessObject(...args) { return defaultStub('deepAccessObject', args); }

export function deepCloneAttribute(...args) { return defaultStub('deepCloneAttribute', args); }

export function deflate(...args) { return defaultStub('deflate', args); }

export class Deflate extends RemainingStub {
  constructor(...args) { super('Deflate', ...args); }
}

export function deflateSync(...args) { return defaultStub('deflateSync', args); }

export function degreesToRadians(...args) { return defaultStub('degreesToRadians', args); }

export function deinterleaveAttribute(...args) { return defaultStub('deinterleaveAttribute', args); }

export function deserializers(...args) { return defaultStub('deserializers', args); }

export function detectOverflow(...args) { return defaultStub('detectOverflow', args); }

export function diamondMaterialPropList(...args) { return defaultStub('diamondMaterialPropList', args); }

export class DirectionalLight2 extends RemainingStub {
  constructor(...args) { super('DirectionalLight2', ...args); }
}

export function distance(...args) { return defaultStub('distance', args); }

export { downloadBlob } from '../core/download.js';

export function downloadFile(...args) { return defaultStub('downloadFile', args); }

export class Dropzone extends RemainingStub {
  constructor(...args) { super('Dropzone', ...args); }
}

export function easeIn(...args) { return defaultStub('easeIn', args); }

export function easeInOut(...args) { return defaultStub('easeInOut', args); }

export function easeOut(...args) { return defaultStub('easeOut', args); }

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

export class EllipseCurve3D extends RemainingStub {
  constructor(...args) { super('EllipseCurve3D', ...args); }
}

export function embedUrlRefs(...args) { return defaultStub('embedUrlRefs', args); }

export class EncoderMethod extends RemainingStub {
  constructor(...args) { super('EncoderMethod', ...args); }
}

export class EncodeUTF8 extends RemainingStub {
  constructor(...args) { super('EncodeUTF8', ...args); }
}

export function end(...args) { return defaultStub('end', args); }

export const envMapBackground = Symbol('envMapBackground');

export function escapeRegExp(...args) { return defaultStub('escapeRegExp', args); }

export function estimateBytesUsed(...args) { return defaultStub('estimateBytesUsed', args); }

export function eventListeners(...args) { return defaultStub('eventListeners', args); }

export function extractAnimationKey(...args) { return defaultStub('extractAnimationKey', args); }

export function flip(...args) { return defaultStub('flip', args); }

export function fontFormatExtensionMap(...args) { return defaultStub('fontFormatExtensionMap', args); }

export class FragmentClippingMode extends RemainingStub {
  constructor(...args) { super('FragmentClippingMode', ...args); }
}

export class GammaCorrectionExtension extends RemainingStub {
  constructor(...args) { super('GammaCorrectionExtension', ...args); }
}

export function getFileHandle(...args) { return defaultStub('getFileHandle', args); }

export function getFilenameFromPath(...args) { return defaultStub('getFilenameFromPath', args); }

export function getKeyByValue(...args) { return defaultStub('getKeyByValue', args); }

export function getNewFileHandle(...args) { return defaultStub('getNewFileHandle', args); }

export function getOrCall(...args) { return defaultStub('getOrCall', args); }

export function getPropertyDescriptor(...args) { return defaultStub('getPropertyDescriptor', args); }

export function getTexelDecoding(name, colorSpace) {
  if (!colorSpace || colorSpace === 'srgb-linear' || colorSpace === '') return '';
  if (colorSpace === 'srgb') return `#define ${name}TexelToLinear(value)  vec4( mix( (value).rgb / 12.92, pow( (value).rgb + vec3(0.055) ) / vec3(1.055), vec3(2.4) ), (value).a )\n`;
  if (colorSpace === 'rgbm-16') return `#define ${name}TexelToLinear(value)  vec4( (value).rgb * (value).a * 16.0, 1.0 )\n`;
  return `#define ${name}TexelToLinear(value)  (value)\n`;
}

export function getTexelDecodingFunction(...args) { return defaultStub('getTexelDecodingFunction', args); }

export function getTypedArray(...args) { return defaultStub('getTypedArray', args); }

export function getUrlQueryParam(...args) { return defaultStub('getUrlQueryParam', args); }

export function glbEncryptionPreparser(...args) { return defaultStub('glbEncryptionPreparser', args); }

export function glsl(strings, ...values) {
  return strings.reduce((result, str, i) => result + str + (values[i] ?? ''), '');
}

export function gltfExporterMaterialsVariantsExtensionExport(...args) { return defaultStub('gltfExporterMaterialsVariantsExtensionExport', args); }

export class GLTFExporterMaterialsVariantsExtensionExport extends RemainingStub {
  constructor(...args) { super('GLTFExporterMaterialsVariantsExtensionExport', ...args); }
}


export function gunzip(...args) { return defaultStub('gunzip', args); }

export class Gunzip extends RemainingStub {
  constructor(...args) { super('Gunzip', ...args); }
}

export function gunzipSync(...args) { return defaultStub('gunzipSync', args); }

export function gzip(...args) { return defaultStub('gzip', args); }

export class Gzip extends RemainingStub {
  constructor(...args) { super('Gzip', ...args); }
}

export function gzipSync(...args) { return defaultStub('gzipSync', args); }

export function hide(...args) { return defaultStub('hide', args); }

export function html(...args) { return defaultStub('html', args); }

export function htmlToPng(...args) { return defaultStub('htmlToPng', args); }

export function htmlToSvg(...args) { return defaultStub('htmlToSvg', args); }

export function imageBitmapToBase64(...args) { return defaultStub('imageBitmapToBase64', args); }

export function imageUrlToImageData(...args) { return defaultStub('imageUrlToImageData', args); }

export function iMaterialIgnoredUserData(...args) { return defaultStub('iMaterialIgnoredUserData', args); }

export function iModelIgnoredUserData(...args) { return defaultStub('iModelIgnoredUserData', args); }

export function includesAll(...args) { return defaultStub('includesAll', args); }

export function inertia(...args) { return defaultStub('inertia', args); }

export function inflate(...args) { return defaultStub('inflate', args); }

export class Inflate extends RemainingStub {
  constructor(...args) { super('Inflate', ...args); }
}

export function inflateSync(...args) { return defaultStub('inflateSync', args); }

export function interleaveAttributes(...args) { return defaultStub('interleaveAttributes', args); }

export function interpolate(...args) { return defaultStub('interpolate', args); }

export function isPoint(...args) { return defaultStub('isPoint', args); }

export function isPoint3D(...args) { return defaultStub('isPoint3D', args); }

export function isPropertyWritable(...args) { return defaultStub('isPropertyWritable', args); }

export function iTextureIgnoredUserData(...args) { return defaultStub('iTextureIgnoredUserData', args); }

export function keyframes(...args) { return defaultStub('keyframes', args); }

export class KHR_TEXTURE_BASISU extends RemainingStub {
  constructor(...args) { super('KHR_TEXTURE_BASISU', ...args); }
}

export function khrMaterialsVariantsGLTF(...args) { return defaultStub('khrMaterialsVariantsGLTF', args); }

export function left(...args) { return defaultStub('left', args); }

export function lerpAngle(...args) { return defaultStub('lerpAngle', args); }

export function lerpAngle2(...args) { return defaultStub('lerpAngle2', args); }

export class Line2 extends RemainingStub {
  constructor(...args) { super('Line2', ...args); }
}

export function linear(...args) { return defaultStub('linear', args); }

export class LineSegments2 extends RemainingStub {
  constructor(...args) { super('LineSegments2', ...args); }
}

export function longestCommonPrefix(...args) { return defaultStub('longestCommonPrefix', args); }

export function main(...args) { return defaultStub('main', args); }

export function makeColorSvg(...args) { return defaultStub('makeColorSvg', args); }

export function makeColorSvgCircle(...args) { return defaultStub('makeColorSvgCircle', args); }

export function makeSetterFor(...args) { return defaultStub('makeSetterFor', args); }

export function makeTextSvg(...args) { return defaultStub('makeTextSvg', args); }

export function matDefine(...args) { return defaultStub('matDefine', args); }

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

export function mergeAttributes(...args) { return defaultStub('mergeAttributes', args); }

export function mergeBufferAttributes(...args) { return defaultStub('mergeBufferAttributes', args); }

export function mergeBufferGeometries(...args) { return defaultStub('mergeBufferGeometries', args); }

export function mergeGeometries(...args) { return defaultStub('mergeGeometries', args); }

export function mergeGroups(...args) { return defaultStub('mergeGroups', args); }

export function mergeVertices(...args) { return defaultStub('mergeVertices', args); }

export function mirrorEasing(...args) { return defaultStub('mirrorEasing', args); }

export function mix(...args) { return defaultStub('mix', args); }

export function mixColor(...args) { return defaultStub('mixColor', args); }

export function mixComplex(...args) { return defaultStub('mixComplex', args); }

export function mobileAndTabletCheck(...args) { return defaultStub('mobileAndTabletCheck', args); }

export function modifierPhases(...args) { return defaultStub('modifierPhases', args); }

export function now() { return performance.now(); }

export class Object3DModel extends RemainingStub {
  constructor(...args) { super('Object3DModel', ...args); }
}

export function objectHasOwn(...args) { return defaultStub('objectHasOwn', args); }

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

export class ObjectProcessorMap extends RemainingStub {
  constructor(...args) { super('ObjectProcessorMap', ...args); }
}

export function offset(...args) { return defaultStub('offset', args); }

export function onChange(...args) { return defaultStub('onChange', args); }

export function onChange2(...args) { return defaultStub('onChange2', args); }

export function onChange3(...args) { return defaultStub('onChange3', args); }

export function parseFileExtension(...args) { return defaultStub('parseFileExtension', args); }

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

export function pathJoin(...args) { return defaultStub('pathJoin', args); }

export function physicalMaterialPropList(...args) { return defaultStub('physicalMaterialPropList', args); }

export function pipe(...args) { return defaultStub('pipe', args); }

export function pivotToBBoxCenter(obj) {
  if (!obj) return obj;
  const box = new _Box3();
  box.setFromObject(obj);
  const center = box.getCenter(new _Vector3());
  obj.geometry?.translate(-center.x, -center.y, -center.z);
  obj.position.add(center);
  return obj;
}

export function pivotToPoint(...args) { return defaultStub('pivotToPoint', args); }

export function placements(...args) { return defaultStub('placements', args); }

export function pointFromVector(...args) { return defaultStub('pointFromVector', args); }

export class PointLight2 extends RemainingStub {
  constructor(...args) { super('PointLight2', ...args); }
}

export function popper(...args) { return defaultStub('popper', args); }

export function popperGenerator(...args) { return defaultStub('popperGenerator', args); }

export function popperOffsets(...args) { return defaultStub('popperOffsets', args); }

export function prettyScrollbar(...args) { return defaultStub('prettyScrollbar', args); }

export function preventOverflow(...args) { return defaultStub('preventOverflow', args); }

export function processViewer(...args) { return defaultStub('processViewer', args); }

export function progress(...args) { return defaultStub('progress', args); }

export function radiansToDegrees(...args) { return defaultStub('radiansToDegrees', args); }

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

export function read(...args) { return defaultStub('read', args); }

export function readFile(...args) { return defaultStub('readFile', args); }

export function reference(...args) { return defaultStub('reference', args); }

export class Reflector2 extends RemainingStub {
  constructor(...args) { super('Reflector2', ...args); }
}

export function remoteWorkerURL(...args) { return defaultStub('remoteWorkerURL', args); }

export function removeDuplicateGeometries(...args) { return defaultStub('removeDuplicateGeometries', args); }

export function replaceAll(...args) { return defaultStub('replaceAll', args); }

export function reverseEasing(...args) { return defaultStub('reverseEasing', args); }

export const RGBM16ColorSpace_ = 'rgbm-16';

export function right(...args) { return defaultStub('right', args); }

export class RootScene extends RemainingStub {
  constructor(...args) { super('RootScene', ...args); }
}

export function rotateDuplicatedMesh(...args) { return defaultStub('rotateDuplicatedMesh', args); }

export function safeSetProperty(...args) { return defaultStub('safeSetProperty', args); }

export function serializable(...args) { return defaultStub('serializable', args); }

export function serialize(...args) { return noopDec(); }

export function serializers(...args) { return defaultStub('serializers', args); }

export function serializeTextureInExtras(...args) { return defaultStub('serializeTextureInExtras', args); }

export function setupCoreWebGiViewer(...args) { return defaultStub('setupCoreWebGiViewer', args); }

export function setupModesStyles(...args) { return defaultStub('setupModesStyles', args); }

export function setupObject3dModel(...args) { return defaultStub('setupObject3dModel', args); }

export function setupSandboxWebGiEditor(...args) { return defaultStub('setupSandboxWebGiEditor', args); }

export function setUrlQueryParam(...args) { return defaultStub('setUrlQueryParam', args); }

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

export class ShadowMapBaker extends RemainingStub {
  constructor(...args) { super('ShadowMapBaker', ...args); }
}

export function sign2(...args) { return defaultStub('sign2', args); }

export class SimpleAssetList extends RemainingStub {
  constructor(...args) { super('SimpleAssetList', ...args); }
}

export class SimpleDataSource extends RemainingStub {
  constructor(...args) { super('SimpleDataSource', ...args); }
}

export function slerp(...args) { return defaultStub('slerp', args); }

export function smooth(...args) { return defaultStub('smooth', args); }

export function smoothFrame(...args) { return defaultStub('smoothFrame', args); }

export function snap(...args) { return defaultStub('snap', args); }

export function snapObject(...args) { return defaultStub('snapObject', args); }

export function sphericalFromObject(...args) { return defaultStub('sphericalFromObject', args); }

export class SpotLight2 extends RemainingStub {
  constructor(...args) { super('SpotLight2', ...args); }
}

export function spring(...args) { return defaultStub('spring', args); }

export function standardMaterialPropList(...args) { return defaultStub('standardMaterialPropList', args); }

export function start(...args) { return defaultStub('start', args); }

export function steps(...args) { return defaultStub('steps', args); }

export function strFromU8(...args) { return defaultStub('strFromU8', args); }

export function strToU8(...args) { return defaultStub('strToU8', args); }

export function supportsRequestStreams(...args) { return defaultStub('supportsRequestStreams', args); }

export function svgToPng(...args) { return defaultStub('svgToPng', args); }

export function svgUrl(...args) { return defaultStub('svgUrl', args); }

export class TextSVGOptions extends RemainingStub {
  constructor(...args) { super('TextSVGOptions', ...args); }
}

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

export function textureToDataUrl(...args) { return defaultStub('textureToDataUrl', args); }

export function timeout(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

export function toCreasedNormals(...args) { return defaultStub('toCreasedNormals', args); }

export function toDecimal(...args) { return defaultStub('toDecimal', args); }

export function top(...args) { return defaultStub('top', args); }

export function toTitleCase(...args) { return defaultStub('toTitleCase', args); }

export class TweakpaneWrapper extends RemainingStub {
  constructor(...args) { super('TweakpaneWrapper', ...args); }
}

export class UChartOptions extends RemainingStub {
  constructor(...args) { super('UChartOptions', ...args); }
}

export function uiButton(...args) { return noopDec(); }
export function uiCheckbox(...args) { return noopDec(); }
export function uiColor(...args) { return noopDec(); }
export function uiConfig(...args) { return noopDec(); }
export function uiDropdown(...args) { return noopDec(); }
export function uiFolder(...args) { return noopDec(); }
export function uiImage(...args) { return noopDec(); }
export function uiInput(...args) { return noopDec(); }
export function uiMonitor(...args) { return noopDec(); }
export function uiPanel(...args) { return noopDec(); }
export function uiSlider(...args) { return noopDec(); }
export function uiToggle(...args) { return noopDec(); }
export function uiVector(...args) { return noopDec(); }

export class Uncharted2Tonemapping extends RemainingStub {
  constructor(...args) { super('Uncharted2Tonemapping', ...args); }
}

export function uniform(...args) { return defaultStub('uniform', args); }

export function unzip(...args) { return defaultStub('unzip', args); }

export class Unzip extends RemainingStub {
  constructor(...args) { super('Unzip', ...args); }
}

export class UnzipInflate extends RemainingStub {
  constructor(...args) { super('UnzipInflate', ...args); }
}

export class UnzipPassThrough extends RemainingStub {
  constructor(...args) { super('UnzipPassThrough', ...args); }
}

export function unzipSync(...args) { return defaultStub('unzipSync', args); }

export function unzlib(...args) { return defaultStub('unzlib', args); }

export class Unzlib extends RemainingStub {
  constructor(...args) { super('Unzlib', ...args); }
}

export function unzlibSync(...args) { return defaultStub('unzlibSync', args); }

export class UPackOptions extends RemainingStub {
  constructor(...args) { super('UPackOptions', ...args); }
}

export function uploadFile(...args) { return defaultStub('uploadFile', args); }

export function variationPlacements(...args) { return defaultStub('variationPlacements', args); }

export function velocityPerFrame(...args) { return defaultStub('velocityPerFrame', args); }

export function velocityPerSecond(...args) { return defaultStub('velocityPerSecond', args); }

export function verifyPermission(...args) { return defaultStub('verifyPermission', args); }

export function viewport(...args) { return defaultStub('viewport', args); }

export function vRGBMToLinear(color, maxVal = 7) {
  return new _Color(color.x * color.w * (maxVal || 7), color.y * color.w * (maxVal || 7), color.z * color.w * (maxVal || 7));
}
export function vLinearToRGBM(color, maxVal = 7) {
  const m = Math.max(color.r, color.g, color.b) / (maxVal || 7);
  const m1 = m > 0 ? Math.ceil(m * 255) / 255 : 0;
  return { x: m1 > 0 ? color.r / m1 : 0, y: m1 > 0 ? color.g / m1 : 0, z: m1 > 0 ? color.b / m1 : 0, w: m1 };
}

export class VRPluginBasic extends RemainingStub {
  constructor(...args) { super('VRPluginBasic', ...args); }
}

export class Wireframe extends RemainingStub {
  constructor(...args) { super('Wireframe', ...args); }
}

export function wrap(...args) { return defaultStub('wrap', args); }

export function write(...args) { return defaultStub('write', args); }

export function writeFile(...args) { return defaultStub('writeFile', args); }

export function zip(...args) { return defaultStub('zip', args); }

export class Zip extends RemainingStub {
  constructor(...args) { super('Zip', ...args); }
}

export class ZipDeflate extends RemainingStub {
  constructor(...args) { super('ZipDeflate', ...args); }
}

export class ZipPassThrough extends RemainingStub {
  constructor(...args) { super('ZipPassThrough', ...args); }
}

export function zipSync(...args) { return defaultStub('zipSync', args); }

export function zlib(...args) { return defaultStub('zlib', args); }

export class Zlib extends RemainingStub {
  constructor(...args) { super('Zlib', ...args); }
}

export function zlibSync(...args) { return defaultStub('zlibSync', args); }

// --- added for decompiled plugin imports ---
export function animateCameraToViewSpherical(activeCamera, view, duration, ease, driver, popAnimations) {
  return animateAsync({
    from: activeCamera.position.clone(),
    to: view.position ? (view.position.clone ? view.position.clone() : new activeCamera.position.constructor(view.position.x, view.position.y, view.position.z)) : activeCamera.position.clone(),
    duration,
    ease,
    driver,
    onUpdate: pos => { activeCamera.position.copy(pos); },
    onComplete: () => {},
    onStop: () => {},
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
export function randomHelpers(...args) { return defaultStub('randomHelpers', args); }
export function tippy_esm(...args) { return defaultStub('tippy_esm', args); }

