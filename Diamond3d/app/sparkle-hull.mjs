/**
 * Diamond3d — convex-hull facet tracer for the centre stone (runtime module).
 *
 * WebGI's stock diamond shader intersects a sphere + two support planes baked into a 512²
 * normal/distance cubemap (2 textureCube lookups per bounce). That approximation blurs facet
 * edges and caps internal path accuracy. This module extracts the exact convex-hull facet
 * planes of the largest diamond mesh (the centre stone) in the shader's normalised
 * offset space at runtime and uploads them as a `vec4 uHullPlanes[112]` uniform array
 * (xyz = outward unit normal, w = plane distance from CENTER_OFFSET). The fragment shader
 * then does exact ray/convex-polyhedron intersection per bounce, keeping the same Fresnel /
 * TIR / Beer-Lambert absorption / exit-facet RGB dispersion as the stock trace.
 *
 * - Only the target material is patched (the centre stone's material is unique in this GLB).
 * - `?hull=0` disables; `?hull=1` forces on (default on when the centre stone is found).
 * - `window.__sparkleHull.setEnabled(bool)` toggles the `uHullOn` uniform at runtime for
 *   same-page A/B capture / perf without shader recompiles.
 * - Planes are computed with an incremental 3D convex hull (QuickHull-style, ~2 ms for 264
 *   vertices); the stock cubemap trace stays available as the fallback switch path.
 */
import { Vector3, Vector4 } from './viewer-readable.mjs';

export const HULL_MAX_PLANES = 112;

export const SPARKLE_HULL_DEFAULTS = {
  enabled: true,
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const dist2 = (a, b) => { const d = sub(a, b); return dot(d, d); };

/** Incremental 3D convex hull -> unique outward facet planes { n:[x,y,z], d }. */
export function convexHullPlanes(points) {
  const P = points;
  const n = P.length;
  if (n < 4) return [];
  let i0 = 0;
  for (let i = 1; i < n; i++) if (P[i][0] < P[i0][0]) i0 = i;
  let i1 = -1, best = -1;
  for (let i = 0; i < n; i++) { const d = dist2(P[i], P[i0]); if (d > best) { best = d; i1 = i; } }
  const d01 = sub(P[i1], P[i0]);
  const l01 = len(d01);
  if (l01 < 1e-9) return [];
  const u01 = d01.map((x) => x / l01);
  let i2 = -1; best = -1;
  for (let i = 0; i < n; i++) {
    const v = sub(P[i], P[i0]);
    const pj = u01.map((x) => x * dot(v, u01));
    const perp = sub(v, pj);
    const d = dot(perp, perp);
    if (d > best) { best = d; i2 = i; }
  }
  const nrm = cross(sub(P[i1], P[i0]), sub(P[i2], P[i0]));
  const ln = len(nrm);
  if (ln < 1e-9) return [];
  const un = nrm.map((x) => x / ln);
  let i3 = -1; best = -1;
  for (let i = 0; i < n; i++) {
    const d = Math.abs(dot(sub(P[i], P[i0]), un));
    if (d > best) { best = d; i3 = i; }
  }
  if (best < 1e-7) return [];
  const cen = [0, 0, 0];
  for (const p of P) { cen[0] += p[0]; cen[1] += p[1]; cen[2] += p[2]; }
  cen[0] /= n; cen[1] /= n; cen[2] /= n;
  const faces = [];
  const addFace = (a, b, c) => {
    let nn = cross(sub(P[b], P[a]), sub(P[c], P[a]));
    const L = len(nn);
    if (L < 1e-12) return;
    nn = nn.map((x) => x / L);
    let d = dot(nn, P[a]);
    if (dot(nn, cen) - d > 0) { nn = nn.map((x) => -x); d = -d; const t = b; b = c; c = t; }
    faces.push({ a, b, c, n: nn, d, dead: false });
  };
  addFace(i0, i1, i2);
  addFace(i0, i1, i3);
  addFace(i0, i2, i3);
  addFace(i1, i2, i3);
  const init = new Set([i0, i1, i2, i3]);
  for (let pi = 0; pi < n; pi++) {
    if (init.has(pi)) continue;
    const p = P[pi];
    const vis = [];
    for (let fi = 0; fi < faces.length; fi++) {
      const f = faces[fi];
      if (!f.dead && dot(f.n, p) - f.d > 1e-6) vis.push(fi);
    }
    if (!vis.length) continue;
    const edgeCount = new Map();
    const addEdge = (a, b) => { const k = a + ',' + b; edgeCount.set(k, (edgeCount.get(k) || 0) + 1); };
    for (const fi of vis) { const f = faces[fi]; f.dead = true; addEdge(f.a, f.b); addEdge(f.b, f.c); addEdge(f.c, f.a); }
    for (const fi of vis) {
      const f = faces[fi];
      for (const [a, b] of [[f.a, f.b], [f.b, f.c], [f.c, f.a]]) {
        if (!edgeCount.has(b + ',' + a)) addFace(a, b, pi);
      }
    }
  }
  // merge coplanar triangles into unique facet planes
  const planes = [];
  for (const f of faces) {
    if (f.dead) continue;
    let found = false;
    for (const pl of planes) {
      if (dot(pl.n, f.n) > 1 - 1e-5 && Math.abs(pl.d - f.d) < 1e-4) { pl.tris++; found = true; break; }
    }
    if (!found) planes.push({ n: f.n, d: f.d, tris: 1 });
  }
  return planes;
}

/** Extract facet planes of a diamond geometry in the shader's offset space (centered at CENTER_OFFSET). */
export function extractGeometryHullPlanes(geometry) {
  const off = geometry && geometry.userData && geometry.userData.normalsCaptureOffsets;
  if (!off || !off.offsetMatrixInv || !off.centerOffset) return null;
  const pos = geometry.attributes && geometry.attributes.position;
  if (!pos) return null;
  const m = off.offsetMatrixInv, c = off.centerOffset;
  const pts = [];
  const seen = new Set();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // offset space = offsetMatrixInv * local - centerOffset (same centered coords as shader)
    const ox = x * m[0] + y * m[4] + z * m[8] - c[0];
    const oy = x * m[1] + y * m[5] + z * m[9] - c[1];
    const oz = x * m[2] + y * m[6] + z * m[10] - c[2];
    const k = `${Math.round(ox * 1e5)},${Math.round(oy * 1e5)},${Math.round(oz * 1e5)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    pts.push([ox, oy, oz]);
  }
  const planes = convexHullPlanes(pts);
  if (!planes.length) return null;
  let maxViol = 0;
  for (const p of pts) for (const pl of planes) {
    const v = pl.n[0] * p[0] + pl.n[1] * p[1] + pl.n[2] * p[2] - pl.d;
    if (v > maxViol) maxViol = v;
  }
  return { planes, verts: pts.length, maxViol };
}

/** Fresh local-space bounding radius (bbox center -> farthest vertex); cache on geometry.userData. */
function localRadius(geometry) {
  const cached = geometry.userData.__sparkleHullRadius;
  if (cached) return cached;
  const pos = geometry.attributes && geometry.attributes.position;
  if (!pos) return 0;
  let minx = 1e9, miny = 1e9, minz = 1e9, maxx = -1e9, maxy = -1e9, maxz = -1e9;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (x < minx) minx = x; if (x > maxx) maxx = x;
    if (y < miny) miny = y; if (y > maxy) maxy = y;
    if (z < minz) minz = z; if (z > maxz) maxz = z;
  }
  const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, cz = (minz + maxz) / 2;
  let r2 = 0;
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - cx, dy = pos.getY(i) - cy, dz = pos.getZ(i) - cz;
    const d = dx * dx + dy * dy + dz * dz;
    if (d > r2) r2 = d;
  }
  const r = Math.sqrt(r2);
  geometry.userData.__sparkleHullRadius = r;
  return r;
}

function pickCentreStone(viewer) {
  const stats = new Map();
  const root = viewer.scene && viewer.scene.modelObject;
  if (!root) return null;
  root.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.isDiamondMaterial || !o.geometry) return;
    if (!o.geometry.userData || !o.geometry.userData.normalsCaptureOffsets) return;
    const key = o.geometry.uuid;
    let s = stats.get(key);
    if (!s) {
      s = { geometry: o.geometry, count: 0, instanced: false, mesh: o, mats: [] };
      stats.set(key, s);
    }
    s.count++;
    if (o.isInstancedMesh) s.instanced = true;
    if (!s.mats.includes(o.material)) s.mats.push(o.material);
  });
  if (!stats.size) return null;
  const candidates = [];
  for (const s of stats.values()) {
    const radius = localRadius(s.geometry);
    const color = s.mats[0].color ? [s.mats[0].color.r, s.mats[0].color.g, s.mats[0].color.b] : [1, 1, 1];
    candidates.push({ mesh: s.mesh, geometry: s.geometry, radius, instanced: s.instanced, materialCount: s.mats.length, color });
  }
  // largest cut by fresh local radius; prefer non-instanced on ties
  candidates.sort((a, b) => (b.radius - a.radius) || (Number(a.instanced) - Number(b.instanced)));
  return candidates[0];
}

const HULL_FN = `
uniform vec4 uHullPlanes[${HULL_MAX_PLANES}];
uniform int uHullCount;
uniform float uHullOn;
uniform vec3 uHullPleoColor;
uniform float uHullPleoAmount;

vec3 getRefractionColorHull(vec3 origin, vec3 direction, vec3 normal) {
  const float n1 = 1.0;
  const float epsilon = 1e-4;
  float f0 = (refractiveIndex - n1) / (refractiveIndex + n1);
  f0 *= f0;
  vec3 attenuationFactor = vec3(1.0);
  vec3 ndW = refract(direction, normal, n1 / refractiveIndex);
  if (dot(ndW, ndW) < epsilon) return vec3(0.0);
  vec3 brdfEntry = BRDF_Specular_GGX_Environment(ndW, -normal, vec3(f0), 0.0);
  attenuationFactor *= (vec3(1.0) - min(vec3(1.0), brdfEntry));
  mat4 invM = INV_MODEL_OFFSET_MATRIX;
  vec3 pos = (invM * vec4(origin, 1.0)).xyz - CENTER_OFFSET;
  vec3 nd = normalize((invM * vec4(ndW, 0.0)).xyz);
  vec3 viewDirW = normalize(cameraPosition - vWorldPosition);
  float pleoMix = clamp(0.5 + 0.5 * dot(normalize(vWorldNormal), viewDirW), 0.0, 1.0) * uHullPleoAmount;
  vec3 absorbTint = mix(color, uHullPleoColor, pleoMix);
  vec3 outColor = vec3(0.0);
  for (int i = 0; i < RAY_BOUNCES; i++) {
    float bestT = 1e9;
    vec3 hitNormal = vec3(0.0, 1.0, 0.0);
    for (int j = 0; j < ${HULL_MAX_PLANES}; j++) {
      if (j >= uHullCount) break;
      vec4 pl = uHullPlanes[j];
      float denom = dot(pl.xyz, nd);
      if (denom > 1e-5) {
        float t = (pl.w - dot(pl.xyz, pos)) / denom;
        if (t > 1e-4 && t < bestT) { bestT = t; hitNormal = pl.xyz; }
      }
    }
    if (bestT > 1e8) break;
    vec3 hitPos = pos + nd * bestT;
    vec3 dist = hitPos - pos;
    float r = length(dist) / radius * absorptionFactor;
    attenuationFactor *= exp(-r * (vec3(1.0) - absorbTint));
    pos = hitPos;
    vec3 oldDir = nd;
    vec3 newDir = refract(oldDir, hitNormal, refractiveIndex / n1);
    bool tir = dot(newDir, newDir) < epsilon;
    if (tir) {
      nd = reflect(oldDir, hitNormal);
      if (i == RAY_BOUNCES - 1) {
        vec3 brdfReflected = BRDF_Specular_GGX_Environment(-oldDir, hitNormal, vec3(f0), 0.0);
        outColor += SampleSpecularContribution(oldDir, 0.0).rgb * attenuationFactor * colorCorrection * boostFactors * (vec3(1.0) - min(vec3(1.0), brdfReflected));
      }
    } else {
      vec3 brdfRefracted = vec3(1.0) - min(vec3(1.0), BRDF_Specular_GGX_Environment(newDir, -hitNormal, vec3(f0), 0.0));
      vec3 dirR = refract(oldDir, hitNormal, (refractiveIndex - rIndexDelta) / n1);
      vec3 dirB = refract(oldDir, hitNormal, (refractiveIndex + rIndexDelta) / n1);
      vec3 sampleCol = vec3(
        SampleSpecularContribution(dirR, 0.0).r,
        SampleSpecularContribution(newDir, 0.0).g,
        SampleSpecularContribution(dirB, 0.0).b
      );
      outColor += sampleCol * brdfRefracted * attenuationFactor * colorCorrection * boostFactors;
      nd = reflect(oldDir, hitNormal);
      vec3 brdfReflected = BRDF_Specular_GGX_Environment(nd, hitNormal, vec3(f0), 0.0);
      attenuationFactor *= brdfReflected;
    }
  }
  return outColor;
}
`;

function patchShader(src) {
  const start = src.indexOf('vec3 getRefractionColor(');
  const end = src.indexOf('float getRoughnessModifier(');
  if (start < 0 || end < 0 || end <= start) return { src, ok: false };
  const head = src.slice(0, start) + 'vec3 getRefractionColorStock(' + src.slice(start + 'vec3 getRefractionColor('.length, end);
  const dispatch = '\nvec3 getRefractionColor(vec3 origin, vec3 direction, vec3 normal) {\n  if (uHullOn > 0.5) return getRefractionColorHull(origin, direction, normal);\n  return getRefractionColorStock(origin, direction, normal);\n}\n';
  return { src: head + HULL_FN + dispatch + src.slice(end), ok: true };
}

export function installSparkleHull(viewer, options = {}) {
  const cfg = { ...SPARKLE_HULL_DEFAULTS, ...options };
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('hull')) cfg.enabled = q.get('hull') !== '0';
  } catch { /* ignore */ }

  const result = { enabled: false, cfg, target: null, planes: 0, verts: 0, maxViol: 0, extractMs: 0, patched: false };
  const target = pickCentreStone(viewer);
  if (!target) {
    console.info('[sparkle-hull] no diamond mesh found');
    return result;
  }
  const t0 = performance.now();
  const hull = extractGeometryHullPlanes(target.geometry);
  result.extractMs = +(performance.now() - t0).toFixed(1);
  if (!hull || hull.planes.length > HULL_MAX_PLANES) {
    console.warn('[sparkle-hull] hull extraction failed or exceeds max planes', hull && hull.planes.length);
    return result;
  }
  result.target = { mesh: target.mesh.name || '(unnamed)', material: target.mesh.material.name, color: target.color.map((v) => +v.toFixed(3)), radius: +target.radius.toFixed(4), instanced: target.instanced, uuid: target.geometry.uuid };
  result.planes = hull.planes.length;
  result.verts = hull.verts;
  result.maxViol = +hull.maxViol.toFixed(6);

  const planeVecs = new Array(HULL_MAX_PLANES);
  for (let i = 0; i < HULL_MAX_PLANES; i++) {
    if (i < hull.planes.length) {
      const pl = hull.planes[i];
      planeVecs[i] = new Vector4(pl.n[0], pl.n[1], pl.n[2], pl.d);
    } else {
      planeVecs[i] = new Vector4(0, 0, 0, 0);
    }
  }

  const rawMat = target.mesh.material;
  const material = rawMat.materialObject || rawMat;
  const key = 'sparkle-hull-v1';
  const ext = {
    uuid: key,
    customCacheKey: key,
    isCompatible: (m) => m.isDiamondMaterial,
    extraUniforms: {
      uHullPlanes: { value: planeVecs },
      uHullCount: { value: hull.planes.length },
      uHullOn: { value: cfg.enabled ? 1 : 0 },
      uHullPleoColor: { value: new Vector3(0.32, 0.16, 0.72) },
      uHullPleoAmount: { value: 0 },
    },
    shaderExtender(shader) {
      const r = patchShader(shader.fragmentShader);
      if (r.ok) {
        shader.fragmentShader = r.src;
        window.__sparkleHullShaderOk = true;
      }
    },
    onObjectRender(object, mat) {
      const m = (mat && mat.materialObject) || mat;
      const ud = (m && m.userData) || {};
      const pc = ud.__sparkleRealPleoColor;
      if (pc) ext.extraUniforms.uHullPleoColor.value.set(pc[0], pc[1], pc[2]);
      ext.extraUniforms.uHullPleoAmount.value = ud.__sparkleRealPleoAmount || 0;
    },
  };
  if (!Array.isArray(material.materialExtensions)) material.materialExtensions = [];
  if (!material.materialExtensions.some((e) => e.uuid === ext.uuid)) {
    if (typeof material.registerMaterialExtensions === 'function') material.registerMaterialExtensions([ext]);
    else material.materialExtensions.push(ext);
  }
  material.needsUpdate = true;
  result.patched = true;
  result.enabled = true;

  const api = {
    setEnabled(v) {
      ext.extraUniforms.uHullOn.value = v ? 1 : 0;
      result.enabled = !!v;
      viewer.setDirty && viewer.setDirty();
    },
    getEnabled() { return ext.extraUniforms.uHullOn.value > 0.5; },
    stats: result,
    ext,
    material,
  };
  window.__sparkleHull = api;
  viewer.setDirty && viewer.setDirty();
  console.info('[sparkle-hull]', JSON.stringify({ enabled: cfg.enabled, target: result.target, planes: result.planes, verts: result.verts, maxViol: result.maxViol, extractMs: result.extractMs }));
  return result;
}
