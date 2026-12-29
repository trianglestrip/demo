#!/usr/bin/env node
/**
 * build-from-glb.mjs
 * ---------------------------------------------------------------------------
 * 把真实牙齿 / 牙龈模型（assets/human-gums-and-teeth.glb）离线烘焙：
 *
 *   GLB 三角网格（保留原模型几何细节 + 贴图 UV）
 *     → 体素化有符号距离场（窄带精确点-三角形距离 + 符号传播 + 快速扫描）
 *     → 用 SDF 烘焙：厚度（内法线弦长 ∩ 唇舌向弦长，Laplacian 平滑）、AO
 *     → assets/teeth.bin（TOOT v3：pos3 + nrm3 + uv2 + thickness + ao + uint32 索引）
 *
 * 前端在 ATTR / LIGHT 通道逐像素采样离线清理过的贴图（model_tex_0_clean.jpg），
 * 厚度 / AO 则来自这里的 SDF 烘焙。
 *
 * 用法：node scripts/build-from-glb.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GLB = resolve(HERE, '..', 'assets', 'human-gums-and-teeth.glb');
const OUT = resolve(HERE, '..', 'assets', 'teeth.bin');

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/* ========================================================================== */
/*  GLB 解析                                                                   */
/* ========================================================================== */
function parseGlb(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not glb');
  let off = 12;
  const chunks = [];
  while (off + 8 <= buf.length) {
    const len = dv.getUint32(off, true);
    const type = dv.getUint32(off + 4, true);
    chunks.push({ type, data: buf.slice(off + 8, off + 8 + len) });
    off += 8 + len;
  }
  const json = JSON.parse(chunks.find(c => c.type === 0x4E4F534A).data.toString('utf8'));
  const bin = chunks.find(c => c.type === 0x004E4942).data;
  return { json, bin };
}

function readAccessor(json, bin, index) {
  const acc = json.accessors[index];
  const bv = json.bufferViews[acc.bufferView];
  const off = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const compCount = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[acc.type];
  const Ctor = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[acc.componentType];
  const stride = bv.byteStride ? bv.byteStride / Ctor.BYTES_PER_ELEMENT : compCount;
  if (stride === compCount) {
    return { data: new Ctor(bin.buffer, bin.byteOffset + off, acc.count * compCount), count: acc.count, compCount };
  }
  const out = new Ctor(acc.count * compCount);
  const src = new Ctor(bin.buffer, bin.byteOffset + off, (acc.count - 1) * stride + compCount);
  for (let i = 0; i < acc.count; i++) for (let c = 0; c < compCount; c++) out[i * compCount + c] = src[i * stride + c];
  return { data: out, count: acc.count, compCount };
}

/* ========================================================================== */
/*  点-三角形最近点                                                            */
/* ========================================================================== */
const CP = { u: 0, v: 0, w: 0, qx: 0, qy: 0, qz: 0, d2: 0 };
function closestPointTri(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz) {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const acx = cx - ax, acy = cy - ay, acz = cz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  let u, v, w;
  if (d1 <= 0 && d2 <= 0) {
    u = 1; v = 0; w = 0;
  } else {
    const bpx = px - bx, bpy = py - by, bpz = pz - bz;
    const d3 = abx * bpx + aby * bpy + abz * bpz;
    const d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) {
      u = 0; v = 1; w = 0;
    } else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) {
        const vv = d1 / (d1 - d3); u = 1 - vv; v = vv; w = 0;
      } else {
        const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
        const d5 = abx * cpx + aby * cpy + abz * cpz;
        const d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) {
          u = 0; v = 0; w = 1;
        } else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) {
            const ww = d2 / (d2 - d6); u = 1 - ww; v = 0; w = ww;
          } else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) {
              const ww = (d4 - d3) / ((d4 - d3) + (d5 - d6)); u = 0; v = 1 - ww; w = ww;
            } else {
              const denom = 1 / (va + vb + vc);
              v = vb * denom; w = vc * denom; u = 1 - v - w;
            }
          }
        }
      }
    }
  }
  const qx = ax * u + bx * v + cx * w;
  const qy = ay * u + by * v + cy * w;
  const qz = az * u + bz * v + cz * w;
  CP.u = u; CP.v = v; CP.w = w; CP.qx = qx; CP.qy = qy; CP.qz = qz;
  const dx = px - qx, dy = py - qy, dz = pz - qz;
  CP.d2 = dx * dx + dy * dy + dz * dz;
  return CP;
}

/* ========================================================================== */
/*  体素 SDF：窄带精确距离 → 符号传播 → 快速扫描                                 */
/* ========================================================================== */
function buildSDF(positions, normals, indices) {
  const nv = positions.length / 3;
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) {
    const v = positions[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v;
  }
  const H = 0.32;
  const PAD = 3.0;
  const gmin = [mn[0] - PAD, mn[1] - PAD, mn[2] - PAD];
  const gmax = [mx[0] + PAD, mx[1] + PAD, mx[2] + PAD];
  const nx = Math.ceil((gmax[0] - gmin[0]) / H) + 1;
  const ny = Math.ceil((gmax[1] - gmin[1]) / H) + 1;
  const nz = Math.ceil((gmax[2] - gmin[2]) / H) + 1;
  const N = nx * ny * nz;
  const idx3 = (i, j, k) => i + nx * (j + ny * k);
  console.log(`[sdf] grid ${nx}×${ny}×${nz} = ${(N / 1e6).toFixed(2)}M voxels · cell ${H} mm`);

  const absD = new Float32Array(N).fill(1e9); // |signed distance|, exact in band
  const known = new Uint8Array(N);
  const sgn = new Int8Array(N);
  const BAND = 2;

  // 1) 窄带：每个三角形覆盖的体素 → 精确距离 + 伪法线定号
  const t0 = Date.now();
  const triCount = indices.length / 3;
  for (let t = 0; t < triCount; t++) {
    const ia = indices[t * 3] * 3, ib = indices[t * 3 + 1] * 3, ic = indices[t * 3 + 2] * 3;
    const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
    const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
    const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];
    const tx0 = Math.min(ax, bx, cx), tx1 = Math.max(ax, bx, cx);
    const ty0 = Math.min(ay, by, cy), ty1 = Math.max(ay, by, cy);
    const tz0 = Math.min(az, bz, cz), tz1 = Math.max(az, bz, cz);
    const i0 = Math.max(0, Math.floor((tx0 - BAND * H - gmin[0]) / H));
    const i1 = Math.min(nx - 1, Math.ceil((tx1 + BAND * H - gmin[0]) / H));
    const j0 = Math.max(0, Math.floor((ty0 - BAND * H - gmin[1]) / H));
    const j1 = Math.min(ny - 1, Math.ceil((ty1 + BAND * H - gmin[1]) / H));
    const k0 = Math.max(0, Math.floor((tz0 - BAND * H - gmin[2]) / H));
    const k1 = Math.min(nz - 1, Math.ceil((tz1 + BAND * H - gmin[2]) / H));
    for (let k = k0; k <= k1; k++) {
      const pz = gmin[2] + k * H;
      for (let j = j0; j <= j1; j++) {
        const py = gmin[1] + j * H;
        for (let i = i0; i <= i1; i++) {
          const px = gmin[0] + i * H;
          const c = closestPointTri(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz);
          const d = Math.sqrt(c.d2);
          const id = idx3(i, j, k);
          if (d < absD[id]) {
            const u = c.u, v = c.v, w = c.w;
            let nx2 = normals[ia] * u + normals[ib] * v + normals[ic] * w;
            let ny2 = normals[ia + 1] * u + normals[ib + 1] * v + normals[ic + 1] * w;
            let nz2 = normals[ia + 2] * u + normals[ib + 2] * v + normals[ic + 2] * w;
            const nl = Math.hypot(nx2, ny2, nz2) || 1;
            nx2 /= nl; ny2 /= nl; nz2 /= nl;
            const side = (px - c.qx) * nx2 + (py - c.qy) * ny2 + (pz - c.qz) * nz2;
            absD[id] = d;
            sgn[id] = side < 0 ? -1 : 1;
            known[id] = 1;
          }
        }
      }
    }
  }
  console.log(`[sdf] narrow band ${(Date.now() - t0) / 1000}s`);

  // 2) 符号传播：从边界洪泛外部，未到达的未知体素视为内部
  const outside = new Uint8Array(N);
  const queue = new Int32Array(N);
  let qh = 0, qt = 0;
  const push = (id) => { if (!outside[id] && !known[id]) { outside[id] = 1; queue[qt++] = id; } };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (const i of [0, nx - 1]) push(idx3(i, j, k));
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) for (const j of [0, ny - 1]) push(idx3(i, j, k));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const k of [0, nz - 1]) push(idx3(i, j, k));
  const sx = 1, sy = nx, sz = nx * ny;
  while (qh < qt) {
    const id = queue[qh++];
    const i = id % nx, j = ((id / nx) | 0) % ny, k = (id / (nx * ny)) | 0;
    if (i > 0) push(id - sx);
    if (i < nx - 1) push(id + sx);
    if (j > 0) push(id - sy);
    if (j < ny - 1) push(id + sy);
    if (k > 0) push(id - sz);
    if (k < nz - 1) push(id + sz);
  }
  // 设置未知体素符号与初始距离（大值）
  const BIG = 9.0;
  const u = new Float32Array(N);
  for (let id = 0; id < N; id++) {
    if (known[id]) {
      u[id] = absD[id];
    } else if (outside[id]) {
      sgn[id] = 1; u[id] = BIG;
    } else {
      sgn[id] = -1; u[id] = BIG;
    }
  }
  // 3) 快速扫描（轴向前向/后向松弛，同号邻域内传播距离）
  const relaxLine = (len, stride, start, step) => {
    let prevId = start - step * stride;
    for (let q = 0; q < len; q++) {
      const id = start + q * step * stride;
      if (q > 0 && sgn[id] === sgn[prevId]) {
        const cand = u[prevId] + H;
        if (cand < u[id]) u[id] = cand;
      }
      prevId = id;
    }
  };
  for (let pass = 0; pass < 3; pass++) {
    // x 轴
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const base = idx3(0, j, k);
      relaxLine(nx, sx, base, 1);
      relaxLine(nx, sx, idx3(nx - 1, j, k), -1);
    }
    // y 轴
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      relaxLine(ny, sy, idx3(i, 0, k), 1);
      relaxLine(ny, sy, idx3(i, ny - 1, k), -1);
    }
    // z 轴
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      relaxLine(nz, sz, idx3(i, j, 0), 1);
      relaxLine(nz, sz, idx3(i, j, nz - 1), -1);
    }
  }
  const sdf = new Float32Array(N);
  for (let id = 0; id < N; id++) sdf[id] = sgn[id] * u[id];
  console.log(`[sdf] swept field ${(Date.now() - t0) / 1000}s`);

  const sdfAt = (x, y, z) => {
    let fx = (x - gmin[0]) / H, fy = (y - gmin[1]) / H, fz = (z - gmin[2]) / H;
    let i = Math.floor(fx), j = Math.floor(fy), k = Math.floor(fz);
    i = clamp(i, 0, nx - 2); j = clamp(j, 0, ny - 2); k = clamp(k, 0, nz - 2);
    const tx = clamp(fx - i, 0, 1), ty = clamp(fy - j, 0, 1), tz = clamp(fz - k, 0, 1);
    const c000 = sdf[idx3(i, j, k)], c100 = sdf[idx3(i + 1, j, k)];
    const c010 = sdf[idx3(i, j + 1, k)], c110 = sdf[idx3(i + 1, j + 1, k)];
    const c001 = sdf[idx3(i, j, k + 1)], c101 = sdf[idx3(i + 1, j, k + 1)];
    const c011 = sdf[idx3(i, j + 1, k + 1)], c111 = sdf[idx3(i + 1, j + 1, k + 1)];
    const x00 = mix(c000, c100, tx), x10 = mix(c010, c110, tx);
    const x01 = mix(c001, c101, tx), x11 = mix(c011, c111, tx);
    return mix(mix(x00, x10, ty), mix(x01, x11, ty), tz);
  };

  return { sdf, gmin, nx, ny, nz, H, sdfAt };
}

/* ========================================================================== */
/*  逐顶点标量 Laplacian 平滑                                                   */
/* ========================================================================== */
function smoothScalar(values, indices, n, iters, lambda = 0.5) {
  const deg = new Uint32Array(n);
  for (let i = 0; i < indices.length; i += 3) {
    deg[indices[i]] += 2; deg[indices[i + 1]] += 2; deg[indices[i + 2]] += 2;
  }
  const off = new Uint32Array(n + 1);
  for (let i = 0; i < n; i++) off[i + 1] = off[i] + deg[i];
  const adj = new Uint32Array(off[n]);
  const cur = off.slice(0, n);
  const add = (a, b) => { adj[cur[a]++] = b; };
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    add(a, b); add(a, c); add(b, c); add(b, a); add(c, a); add(c, b);
  }
  let src = Float32Array.from(values);
  let dst = new Float32Array(n);
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < n; i++) {
      const s = off[i], e = off[i + 1];
      let sum = 0;
      for (let k = s; k < e; k++) sum += src[adj[k]];
      const avg = e > s ? sum / (e - s) : src[i];
      dst[i] = src[i] + lambda * (avg - src[i]);
    }
    const t = src; src = dst; dst = t;
  }
  return src;
}

/* ========================================================================== */
/*  主流程                                                                     */
/* ========================================================================== */
function main() {
  const T0 = Date.now();
  const glb = readFileSync(GLB);
  const { json, bin } = parseGlb(glb);
  const prim = json.meshes[0].primitives[0];
  const posA = readAccessor(json, bin, prim.attributes.POSITION);
  const nrmA = readAccessor(json, bin, prim.attributes.NORMAL);
  const uvA = readAccessor(json, bin, prim.attributes.TEXCOORD_0);
  const idxA = readAccessor(json, bin, prim.indices);
  const n = posA.count;
  const oPos = new Float32Array(posA.data);
  const oNrm = new Float32Array(nrmA.data);
  const oUv = new Float32Array(uvA.data);
  const oIdx = new Uint32Array(idxA.data);

  // 居中 + 缩放到宽 64mm
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const v = oPos[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v;
  }
  const size = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
  const center = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  const scale = 64.0 / size[0];
  for (let i = 0; i < n; i++) {
    oPos[i * 3] = (oPos[i * 3] - center[0]) * scale;
    oPos[i * 3 + 1] = (oPos[i * 3 + 1] - center[1]) * scale;
    oPos[i * 3 + 2] = (oPos[i * 3 + 2] - center[2]) * scale;
    const l = Math.hypot(oNrm[i * 3], oNrm[i * 3 + 1], oNrm[i * 3 + 2]) || 1;
    oNrm[i * 3] /= l; oNrm[i * 3 + 1] /= l; oNrm[i * 3 + 2] /= l;
  }
  console.log(`[glb] ${n} verts · ${oIdx.length / 3} tris · scaled size ${size.map(v => +(v * scale).toFixed(2)).join('×')} mm`);

  // 1) 体素 SDF（真实模型三角网格 → 有符号距离场，供厚度 / AO 烘焙）
  const { sdfAt } = buildSDF(oPos, oNrm, oIdx);

  // 2) 网格仍使用原模型（保留细节与贴图 UV；法线沿用模型自带平滑法线）
  const P = oPos, N = oNrm, I = oIdx;
  const vn = n;

  // 3) 从 SDF 烘焙厚度：内法线弦长 ∩ 唇舌向（±z）弦长
  function exitDist(px, py, pz, dx, dy, dz, maxT) {
    let t = 0.03, prev = 0;
    for (let s = 0; s < 96; s++) {
      if (t > maxT) return maxT;
      const f = sdfAt(px + dx * t, py + dy * t, pz + dz * t);
      if (f >= 0) {
        let a = prev, b = t;
        for (let k = 0; k < 10; k++) {
          const m = (a + b) * 0.5;
          if (sdfAt(px + dx * m, py + dy * m, pz + dz * m) < 0) a = m; else b = m;
        }
        return (a + b) * 0.5;
      }
      prev = t;
      t += Math.max(-f, 0.08);
    }
    return maxT;
  }
  const thickness = new Float32Array(vn);
  const ao = new Float32Array(vn);
  const AO_D = [0.5, 1.0, 1.7, 2.6, 3.8, 5.2];
  let tMin = 1e9, tMax = 0, tSum = 0, aoSum = 0;
  const t1 = Date.now();
  for (let i = 0; i < vn; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const nxv = N[i * 3], nyv = N[i * 3 + 1], nzv = N[i * 3 + 2];
    const eps0 = 0.06;
    const sx = x - nxv * eps0, sy = y - nyv * eps0, sz = z - nzv * eps0;
    const thickN = eps0 + exitDist(sx, sy, sz, -nxv, -nyv, -nzv, 18);
    const thickZ = exitDist(sx, sy, sz, 0, 0, 1, 12) + exitDist(sx, sy, sz, 0, 0, -1, 12);
    const th = clamp(smin(thickN, thickZ, 0.9), 0.25, 20);
    thickness[i] = th; tSum += th; if (th < tMin) tMin = th; if (th > tMax) tMax = th;
    // AO（SDF 采样）
    let occ = 0, w = 1, wsum = 0;
    for (const s of AO_D) {
      const d = sdfAt(x + nxv * s, y + nyv * s, z + nzv * s);
      occ += clamp((s - d) / s, 0, 1) * w;
      wsum += w; w *= 0.72;
    }
    const aov = clamp(1 - 1.15 * (occ / wsum), 0.25, 1.0);
    ao[i] = aov; aoSum += aov;
  }
  console.log(`[bake] thickness ${tMin.toFixed(2)}–${tMax.toFixed(2)} (avg ${(tSum / vn).toFixed(2)}) · ao avg ${(aoSum / vn).toFixed(2)} · ${((Date.now() - t1) / 1000).toFixed(1)}s`);
  // 厚度邻接平滑
  thickness.set(smoothScalar(thickness, I, vn, 2, 0.5));

  // 5) UV 直接使用原模型 UV
  const uvsOut = oUv;

  // 6) 写出 v3
  const strideFloats = 10;
  const headerBytes = 16;
  const buf = new ArrayBuffer(headerBytes + vn * strideFloats * 4 + I.length * 4);
  const dv = new DataView(buf);
  dv.setUint32(0, 0x544f4f54, true);
  dv.setUint32(4, 3, true);
  dv.setUint32(8, vn, true);
  dv.setUint32(12, I.length, true);
  const f32 = new Float32Array(buf, headerBytes, vn * strideFloats);
  for (let i = 0; i < vn; i++) {
    const o = i * strideFloats;
    f32[o] = P[i * 3]; f32[o + 1] = P[i * 3 + 1]; f32[o + 2] = P[i * 3 + 2];
    f32[o + 3] = N[i * 3]; f32[o + 4] = N[i * 3 + 1]; f32[o + 5] = N[i * 3 + 2];
    f32[o + 6] = uvsOut[i * 2]; f32[o + 7] = uvsOut[i * 2 + 1];
    f32[o + 8] = thickness[i]; f32[o + 9] = ao[i];
  }
  new Uint32Array(buf, headerBytes + vn * strideFloats * 4, I.length).set(I);
  writeFileSync(OUT, Buffer.from(buf));
  console.log(`[out] ${OUT} · ${(buf.byteLength / 1024).toFixed(0)} KB · total ${((Date.now() - T0) / 1000).toFixed(1)}s`);
}

main();
