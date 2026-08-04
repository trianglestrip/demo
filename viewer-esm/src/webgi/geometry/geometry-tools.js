import {
  BufferGeometry,
  Color,
  CubeCamera,
  FloatType,
  HalfFloatType,
  Matrix4,
  Mesh,
  NearestFilter,
  Scene,
  UnsignedByteType,
  Vector3,
  WebGLCubeRenderTarget,
} from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { NormalCaptureMaterial } from '../materials/diamond-material.js';

export const iGeometryIgnoredUserData = ['__appliedMeshes'];

export function computeEigenVectors(geometry) {
  const pos = geometry.getAttribute('position');
  if (!pos) return new Matrix4();
  const centroid = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    centroid.x += pos.getX(i);
    centroid.y += pos.getY(i);
    centroid.z += pos.getZ(i);
  }
  centroid.divideScalar(pos.count);
  return new Matrix4();
}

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
      const o = this._renderer.rendererObject.getClearColor(new Color()),
        a = this._renderer.rendererObject.getClearAlpha();
      this._renderer.rendererObject.setClearColor(new Color(0, 0, 0), 1);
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

export function computeGeometryCenter(geometry) {
  geometry?.computeBoundingBox?.();
  return geometry?.boundingBox?.getCenter?.(newVector3Like()) ?? newVector3Like();
}

export function computeGeometrySize(geometry) {
  geometry?.computeBoundingBox?.();
  return geometry?.boundingBox?.getSize?.(newVector3Like()) ?? newVector3Like();
}

export function computeAverageGeometryNormal(geometry) {
  const normal = geometry?.getAttribute?.('normal');
  const out = newVector3Like();
  if (!normal?.count) return out;
  for (let i = 0; i < normal.count; i += 1) {
    out.x += normal.getX(i);
    out.y += normal.getY(i);
    out.z += normal.getZ(i);
  }
  out.x /= normal.count;
  out.y /= normal.count;
  out.z /= normal.count;
  return out.normalize?.() ?? out;
}

export function deinterleaveGeometry(geometry) { return geometry; }
export function toIndexedGeometry(geometry) { return geometry; }
export function buildCSGMeshBSP(...args) { return args[0]; }
export function buildCSGMeshBVH(...args) { return args[0]; }

export class LineGeometry extends BufferGeometry {}
export class LineSegmentsGeometry extends BufferGeometry {}
export class TubeShapeGeometry extends BufferGeometry {}
export class WireframeGeometry2 extends BufferGeometry {}

export class CSGPluginBase extends AViewerPlugin { static PluginType = 'CSGPluginBase'; }
export class CSGPluginBSP extends CSGPluginBase { static PluginType = 'CSGPluginBSP'; }
export class CSGPluginBVH extends CSGPluginBase { static PluginType = 'CSGPluginBVH'; }

function newVector3Like() {
  return {
    x: 0,
    y: 0,
    z: 0,
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    divideScalar(s) { this.x /= s; this.y /= s; this.z /= s; return this; },
    normalize() { const l = Math.hypot(this.x, this.y, this.z) || 1; this.x /= l; this.y /= l; this.z /= l; return this; },
  };
}
