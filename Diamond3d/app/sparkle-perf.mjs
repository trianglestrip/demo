/**
 * Diamond3d — runtime performance optimization (no bundle / GLB edits, visual-identical).
 *
 * 1. Cross-parent instancing for diamonds:
 *    - 350 diamond meshes sit under 350 distinct empty parent nodes, so the stock
 *      `autoGPUInstanceMeshes` (groups by parent + geometry + material) only merges 1 group.
 *    - Group by geometry.uuid + material.uuid ignoring parents -> 66 groups; the 4 big groups
 *      (157 / 55 / 41 / 35 instances = 288 meshes) become 4 `InstancedMesh`es (+62 singles).
 *    - Instance matrices are baked relative to scene.modelObject; DiamondMaterial's
 *      USE_INSTANCING branch + inverseModelMatrix uniform already handle per-instance offsets.
 *
 * 2. Static merge for non-diamond meshes sharing the same material + attribute layout:
 *    - 833 platinum meshes share one material (832 unique geometries) -> merged into 1 mesh
 *      (positions/normals transformed into scene.modelObject space, indices merged Uint32).
 *
 * Expected draw calls: ~1186 -> ~70. Output image is visually identical (same geometry/material).
 *
 * URL switches: ?perf=0 disables all; ?instancing=0 / ?mergeStatic=0 disable parts.
 * Runtime API: window.__sparklePerf = { apply, revert, isApplied, stats } (used by bench A/B).
 */
import {
  InstancedMesh, Mesh, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Matrix4, Matrix3,
} from './viewer-readable.mjs';

export const SPARKLE_PERF_DEFAULTS = {
  instancing: true,
  mergeStatic: true,
};

function readConfigFromUrl(defaults) {
  const cfg = { ...defaults };
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('perf') === '0') return { ...cfg, disabled: true };
    if (q.has('instancing')) cfg.instancing = q.get('instancing') !== '0';
    if (q.has('mergeStatic')) cfg.mergeStatic = q.get('mergeStatic') !== '0';
  } catch { /* ignore */ }
  return cfg;
}

function attrSignature(geometry) {
  const parts = [];
  for (const name of Object.keys(geometry.attributes).sort()) {
    const a = geometry.attributes[name];
    parts.push(`${name}:${a.itemSize}:${a.normalized ? 1 : 0}`);
  }
  return parts.join(',') + (geometry.index ? '|idx' : '|noidx');
}

function canMergeGeometry(mesh) {
  if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh) return false;
  const g = mesh.geometry;
  if (!g || !g.attributes || !g.attributes.position || !g.attributes.normal) return false;
  if (g.morphAttributes && Object.keys(g.morphAttributes).length) return false;
  if (Array.isArray(mesh.material)) return false;
  // only float attributes (glTF standard mesh attributes)
  for (const a of Object.values(g.attributes)) {
    if (!(a.array instanceof Float32Array)) return false;
  }
  // ignore special drawRange / multiple groups
  if (g.groups && g.groups.length > 1) return false;
  return true;
}

function getSet(owner) {
  const ud = owner && owner.userData;
  if (!ud) return null;
  return ud.__appliedMeshes instanceof Set ? ud.__appliedMeshes : null;
}

function updateAppliedSets(removeMeshes, addObject) {
  for (const m of removeMeshes) {
    for (const owner of [m.material]) {
      const set = getSet(owner);
      if (set) { set.delete(m); if (addObject) set.add(addObject); }
    }
    for (const owner of [m]) {
      const set = getSet(owner);
      if (set) { set.delete(m); if (addObject) set.add(addObject); }
    }
  }
  // geometry.userData.__appliedMeshes is shared across materials/instances
  const seenGeo = new Set();
  for (const m of removeMeshes) {
    const geo = m.geometry;
    if (!geo || seenGeo.has(geo)) continue;
    seenGeo.add(geo);
    const set = getSet(geo);
    if (set) {
      // remove only the instances from this group (all in removeMeshes)
      for (const rm of removeMeshes) set.delete(rm);
      if (addObject) set.add(addObject);
    }
  }
}

function mergeStaticGroup(viewer, modelObjectInv, entries, material) {
  const first = entries[0];
  const firstAttrs = first.geometry.attributes;
  const attrNames = Object.keys(firstAttrs);
  let totalVerts = 0, totalIdx = 0;
  for (const mesh of entries) {
    const g = mesh.geometry;
    const n = g.attributes.position.count;
    totalVerts += n;
    totalIdx += g.index ? g.index.count : n;
  }
  const arrays = {};
  for (const name of attrNames) {
    arrays[name] = new Float32Array(totalVerts * firstAttrs[name].itemSize);
  }
  const outPos = arrays.position;
  const outNor = arrays.normal;
  const extraAttrs = [];
  for (const name of attrNames) {
    if (name !== 'position' && name !== 'normal') {
      extraAttrs.push({ name, size: firstAttrs[name].itemSize, out: arrays[name] });
    }
  }
  const indices = new Uint32Array(totalIdx);
  const rel = new Matrix4();
  const nMat = new Matrix3();
  let vOff = 0, iOff = 0;
  let castShadow = false, receiveShadow = false;
  for (const mesh of entries) {
    const g = mesh.geometry;
    const attrs = g.attributes;
    const posAttr = attrs.position, posArray = posAttr.array, pSize = posAttr.itemSize;
    const norAttr = attrs.normal, norArray = norAttr.array, nSize = norAttr.itemSize;
    const n = posAttr.count;
    rel.multiplyMatrices(modelObjectInv, mesh.matrixWorld);
    const e = rel.elements;
    const e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6];
    const e8 = e[8], e9 = e[9], e10 = e[10], e12 = e[12], e13 = e[13], e14 = e[14];
    const ne = nMat.getNormalMatrix(rel).elements;
    const n00 = ne[0], n01 = ne[1], n02 = ne[2];
    const n10 = ne[3], n11 = ne[4], n12 = ne[5];
    const n20 = ne[6], n21 = ne[7], n22 = ne[8];
    if (pSize === 3 && nSize === 3) {
      // Fast path for standard vec3 position/normal attributes: flat arrays, hoisted
      // matrix rows, sqrt reciprocal instead of per-vertex Math.hypot.
      let o = vOff * 3;
      for (let pi = 0, i = 0; i < n; i++, pi += 3, o += 3) {
        const x = posArray[pi], y = posArray[pi + 1], z = posArray[pi + 2];
        outPos[o] = e0 * x + e4 * y + e8 * z + e12;
        outPos[o + 1] = e1 * x + e5 * y + e9 * z + e13;
        outPos[o + 2] = e2 * x + e6 * y + e10 * z + e14;
        const nx = norArray[pi], ny = norArray[pi + 1], nz = norArray[pi + 2];
        const tx = n00 * nx + n10 * ny + n20 * nz;
        const ty = n01 * nx + n11 * ny + n21 * nz;
        const tz = n02 * nx + n12 * ny + n22 * nz;
        const l2 = tx * tx + ty * ty + tz * tz;
        const inv = l2 > 0 ? 1 / Math.sqrt(l2) : 1;
        outNor[o] = tx * inv; outNor[o + 1] = ty * inv; outNor[o + 2] = tz * inv;
      }
    } else {
      let o = vOff * 3, pi = 0, ni = 0;
      for (let i = 0; i < n; i++, pi += pSize, ni += nSize, o += 3) {
        const x = posArray[pi], y = posArray[pi + 1], z = posArray[pi + 2];
        outPos[o] = e0 * x + e4 * y + e8 * z + e12;
        outPos[o + 1] = e1 * x + e5 * y + e9 * z + e13;
        outPos[o + 2] = e2 * x + e6 * y + e10 * z + e14;
        const nx = norArray[ni], ny = norArray[ni + 1], nz = norArray[ni + 2];
        const tx = n00 * nx + n10 * ny + n20 * nz;
        const ty = n01 * nx + n11 * ny + n21 * nz;
        const tz = n02 * nx + n12 * ny + n22 * nz;
        const l2 = tx * tx + ty * ty + tz * tz;
        const inv = l2 > 0 ? 1 / Math.sqrt(l2) : 1;
        outNor[o] = tx * inv; outNor[o + 1] = ty * inv; outNor[o + 2] = tz * inv;
      }
    }
    for (let a = 0; a < extraAttrs.length; a++) {
      const ex = extraAttrs[a];
      ex.out.set(attrs[ex.name].array, vOff * ex.size);
    }
    if (g.index) {
      const ia = g.index.array;
      const len = ia.length;
      if (vOff === 0) {
        indices.set(ia, iOff);
      } else {
        for (let k = 0; k < len; k++) indices[iOff + k] = ia[k] + vOff;
      }
      iOff += len;
    } else {
      for (let k = 0; k < n; k++) indices[iOff++] = vOff + k;
    }
    vOff += n;
    castShadow = castShadow || !!mesh.castShadow;
    receiveShadow = receiveShadow || !!mesh.receiveShadow;
  }
  const mergedGeo = new BufferGeometry();
  for (const name of attrNames) {
    mergedGeo.setAttribute(name, new Float32BufferAttribute(arrays[name], firstAttrs[name].itemSize));
  }
  mergedGeo.setIndex(new Uint32BufferAttribute(indices, 1));
  mergedGeo.computeBoundingBox();
  mergedGeo.computeBoundingSphere();
  const merged = new Mesh(mergedGeo, material);
  merged.name = `Merged_${material.name || 'material'}_${entries.length}`;
  merged.castShadow = castShadow;
  merged.receiveShadow = receiveShadow;
  merged.layers.mask = first.layers.mask;
  merged.frustumCulled = true;
  merged.renderOrder = first.renderOrder || 0;
  merged.userData = { ...(first.userData || {}), __sparklePerfMerged: true };
  viewer.scene.modelRoot.modelObject.add(merged);
  return merged;
}

// Detach/attach without the per-mesh WebGi objectUpdate cascade to the scene root.
// Calling parent.remove(mesh) on 800+ meshes fires a parent-propagated objectUpdate for
// each mesh (~1.3ms each, dominating startup batching). Temporarily blanking the mesh's
// autoParentDispatchEvents keeps the stock removed/added listeners (parentRoot cleanup,
// third-party listeners) while suppressing only the root UI cascade; the caller marks the
// view dirty once at the end via viewer.setDirty().
function withParentDispatchSuppressed(mesh, fn) {
  const ud = mesh.userData;
  if (!ud) { fn(); return; }
  const had = Object.prototype.hasOwnProperty.call(ud, '__autoParentDispatchEvents');
  const saved = ud.__autoParentDispatchEvents;
  ud.__autoParentDispatchEvents = [];
  try { fn(); } finally {
    if (had) ud.__autoParentDispatchEvents = saved;
    else delete ud.__autoParentDispatchEvents;
  }
}

function detachMeshQuietly(mesh) {
  const parent = mesh.parent;
  if (!parent) return null;
  withParentDispatchSuppressed(mesh, () => parent.remove(mesh));
  return parent;
}

function attachMeshQuietly(mesh, parent) {
  if (!parent || mesh.parent === parent) return;
  if (mesh.parent) detachMeshQuietly(mesh);
  withParentDispatchSuppressed(mesh, () => parent.add(mesh));
}

function applyPerf(viewer, userCfg = {}) {
  let state = window.__sparklePerfState;
  if (state && state.applied) return state.stats;
  const tApply0 = performance.now();
  const cfg = { ...SPARKLE_PERF_DEFAULTS, ...userCfg };
  // Scene.modelObject is the root Scene; the pickable model group is scene.modelRoot.modelObject
  // ("Scene" Group inside it). Add instanced/merged meshes there so Picking (and other plugins
  // traversing modelRoot) still find them.
  const modelObject = viewer.scene.modelRoot && viewer.scene.modelRoot.modelObject
    ? viewer.scene.modelRoot.modelObject
    : viewer.scene.modelObject;
  modelObject.updateMatrixWorld(true);
  const modelObjectInv = modelObject.matrixWorld.clone().invert();

  const removed = [];     // { mesh, parent }
  const added = [];       // Object3D added to modelObject
  const stats = { instancing: { groups: 0, meshesMerged: 0, instancedMeshes: 0, savedDraws: 0 }, mergeStatic: { groups: 0, meshesMerged: 0, mergedMeshes: 0, savedDraws: 0 } };

  const meshes = [];
  modelObject.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const modelRootDia = meshes.filter((o) => o.material && o.material.isDiamondMaterial);

  // ---------- 1) cross-parent diamond instancing ----------
  if (cfg.instancing) {
    const groups = new Map();
    for (const mesh of modelRootDia) {
      if (mesh.isInstancedMesh || !mesh.geometry || Array.isArray(mesh.material)) continue;
      const key = mesh.geometry.uuid + '|' + mesh.material.uuid;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(mesh);
    }
    let groupIndex = 0;
    const instMat = new Matrix4();
    for (const arr of groups.values()) {
      if (arr.length < 2) continue;
      const first = arr[0];
      const inst = new InstancedMesh(first.geometry, first.material, arr.length);
      inst.name = `Instanced_${first.material.name || 'diamond'}_${arr.length}_${groupIndex++}`;
      inst.castShadow = first.castShadow;
      inst.receiveShadow = first.receiveShadow;
      inst.frustumCulled = true;
      inst.layers.mask = first.layers.mask;
      inst.renderOrder = first.renderOrder || 0;
      inst.userData = { ...(first.userData || {}), __sparklePerfInstanced: true };
      for (let i = 0; i < arr.length; i++) {
        instMat.multiplyMatrices(modelObjectInv, arr[i].matrixWorld);
        inst.setMatrixAt(i, instMat);
        arr[i].updateMatrix && arr[i].updateMatrix();
      }
      inst.instanceMatrix.needsUpdate = true;
      if (typeof inst.computeBoundingSphere === 'function') inst.computeBoundingSphere();
      modelObject.add(inst);
      added.push(inst);
      for (const m of arr) {
        removed.push({ mesh: m, parent: detachMeshQuietly(m) });
      }
      updateAppliedSets(arr, inst);
      stats.instancing.groups++;
      stats.instancing.meshesMerged += arr.length;
      stats.instancing.savedDraws += arr.length - 1;
    }
    stats.instancing.instancedMeshes = stats.instancing.groups;
  }

  // ---------- 2) static merge for non-diamond meshes ----------
  if (cfg.mergeStatic) {
    const tMerge0 = performance.now();
    const groups = new Map();
    for (const mesh of meshes) {
      if (!mesh.parent || mesh.material?.isDiamondMaterial || !canMergeGeometry(mesh)) continue;
      const key = mesh.material.uuid + '|' + attrSignature(mesh.geometry);
      if (!groups.has(key)) groups.set(key, { material: mesh.material, entries: [] });
      groups.get(key).entries.push(mesh);
    }
    for (const { material, entries } of groups.values()) {
      if (entries.length < 2) continue;
      const merged = mergeStaticGroup(viewer, modelObjectInv, entries, material);
      added.push(merged);
      for (const mesh of entries) {
        removed.push({ mesh, parent: detachMeshQuietly(mesh) });
      }
      updateAppliedSets(entries, null);
      const set = getSet(material);
      if (set) set.add(merged);
      stats.mergeStatic.groups++;
      stats.mergeStatic.meshesMerged += entries.length;
      stats.mergeStatic.savedDraws += entries.length - 1;
    }
    stats.mergeStatic.mergedMeshes = stats.mergeStatic.groups;
    stats.mergeStatic.mergeMs = +(performance.now() - tMerge0).toFixed(2);
  }

  stats.totalSavedDraws = stats.instancing.savedDraws + stats.mergeStatic.savedDraws;
  stats.applyMs = +(performance.now() - tApply0).toFixed(2);
  state = { applied: true, cfg, removed, added, stats, container: modelObject };
  window.__sparklePerfState = state;
  viewer.setDirty && viewer.setDirty();
  return stats;
}

function revertPerf(viewer) {
  const state = window.__sparklePerfState;
  if (!state || !state.applied) return false;
  const modelObject = state.container;
  for (const obj of state.added) {
    if (obj.parent) obj.parent.remove(obj);
    if (obj.isInstancedMesh) {
      if (typeof obj.dispose === 'function') obj.dispose();
    } else if (obj.geometry) {
      obj.geometry.dispose();
    }
  }
  for (const { mesh, parent } of state.removed) {
    attachMeshQuietly(mesh, parent);
  }
  // restore applied-meshes bookkeeping best-effort
  for (const obj of state.added) {
    const setOwner = obj.isInstancedMesh ? obj.material : null;
    if (setOwner) {
      const set = getSet(setOwner);
      if (set) set.delete(obj);
    }
  }
  for (const { mesh } of state.removed) {
    const matSet = getSet(mesh.material);
    if (matSet) matSet.add(mesh);
    const geoSets = getSet(mesh.geometry);
    if (geoSets) geoSets.add(mesh);
  }
  state.applied = false;
  window.__sparklePerfState = null;
  viewer.setDirty && viewer.setDirty();
  return true;
}

export function installSparklePerf(viewer, options = {}) {
  const cfg = readConfigFromUrl({ ...SPARKLE_PERF_DEFAULTS, ...options });
  const api = {
    apply: (overrides = {}) => applyPerf(viewer, { ...SPARKLE_PERF_DEFAULTS, ...options, ...overrides }),
    revert: () => revertPerf(viewer),
    isApplied: () => !!(window.__sparklePerfState && window.__sparklePerfState.applied),
    stats: () => (window.__sparklePerfState ? window.__sparklePerfState.stats : null),
    config: cfg,
  };
  window.__sparklePerf = api;
  if (cfg.disabled) {
    console.info('[sparkle-perf] disabled by ?perf=0');
    return { enabled: false };
  }
  const stats = applyPerf(viewer, cfg);
  console.info('[sparkle-perf]', JSON.stringify({ cfg, stats }));
  return { enabled: true, stats };
}
