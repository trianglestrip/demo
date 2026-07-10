import { BufferGeometry } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';

export const iGeometryIgnoredUserData = ['__appliedMeshes'];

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
