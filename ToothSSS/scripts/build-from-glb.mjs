#!/usr/bin/env node
/**
 * build-from-glb.mjs
 * ---------------------------------------------------------------------------
 * 把真实口腔扫描模型「Tooth-mode」（assets/tooth-mode/scene.gltf + scene.bin，
 * Thunk3D scanner，CC BY 4.0）做成完整的上下两排牙列 + 牙龈，离线烘焙渲染属性：
 *
 *   glTF（12 片 / 74 万顶点 / 118 万三角形，含牙冠、牙龈与打印底托）
 *     → 合并 + 根节点矩阵变换 → 拟合底托平面并找平（底托朝下）→ 缩放居中
 *     → 切掉打印底托：SDF 与半空间 { y ≥ cut } 求交（自动封闭平底）
 *     → 体素 SDF（窄带点-三角形距离 + 符号传播 + 快速扫描，0.36 mm）
 *     → Surface Nets 重建平滑网格（保留最大连通体，去除扫描噪点）
 *     → SDF 梯度法线；SDF 烘焙厚度（沿内法线弦长，Laplacian 平滑）与 AO
 *     → 牙冠 / 牙龈分割（以牙尖为种子沿表面测地距离扩散）与线性空间顶点色（釉质 / 牙龈 + 低频色斑）
 *     → 沿咬合面镜像出上颌牙列（覆盖咬合 + 前牙覆盖），合并为完整牙列
 *     → assets/teeth.bin（TOOT v4：pos3 + nrm3 + color3(linear) + thickness + ao + uint32 索引）
 *
 * 用法：node scripts/build-from-glb.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GLTF_FILE = resolve(HERE, '..', 'assets', 'tooth-mode', 'scene.gltf');
const BIN_FILE = resolve(HERE, '..', 'assets', 'tooth-mode', 'scene.bin');
const OUT = resolve(HERE, '..', 'assets', 'teeth.bin');

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/* ========================================================================== */
/*  glTF 解析                                                                  */
/* ========================================================================== */
function readAccessor(gltf, bin, index) {
  const acc = gltf.accessors[index];
  const bv = gltf.bufferViews[acc.bufferView];
  const off = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const compCount = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[acc.type];
  const Ctor = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[acc.componentType];
  const stride = bv.byteStride ? bv.byteStride / Ctor.BYTES_PER_ELEMENT : compCount;
  if (stride === compCount) {
    return { data: new Ctor(bin.buffer, bin.byteOffset + off, acc.count * compCount), count: acc.count };
  }
  const out = new Ctor(acc.count * compCount);
  const src = new Ctor(bin.buffer, bin.byteOffset + off, (acc.count - 1) * stride + compCount);
  for (let i = 0; i < acc.count; i++) for (let c = 0; c < compCount; c++) out[i * compCount + c] = src[i * stride + c];
  return { data: out, count: acc.count };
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
  if (d1 <= 0 && d2 <= 0) { u = 1; v = 0; w = 0; }
  else {
    const bpx = px - bx, bpy = py - by, bpz = pz - bz;
    const d3 = abx * bpx + aby * bpy + abz * bpz;
    const d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) { u = 0; v = 1; w = 0; }
    else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { const vv = d1 / (d1 - d3); u = 1 - vv; v = vv; w = 0; }
      else {
        const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
        const d5 = abx * cpx + aby * cpy + abz * cpz;
        const d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) { u = 0; v = 0; w = 1; }
        else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) { const ww = d2 / (d2 - d6); u = 1 - ww; v = 0; w = ww; }
          else {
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
/*  体素 SDF（带半空间裁剪 y ≥ clipY）                                           */
/* ========================================================================== */
function buildSDF(positions, normals, indices, H, clipY) {
  const nv = positions.length / 3;
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) {
    const v = positions[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v;
  }
  const PAD = 2.5;
  const gmin = [mn[0] - PAD, mn[1] - PAD, mn[2] - PAD];
  const gmax = [mx[0] + PAD, mx[1] + PAD, mx[2] + PAD];
  const nx = Math.ceil((gmax[0] - gmin[0]) / H) + 1;
  const ny = Math.ceil((gmax[1] - gmin[1]) / H) + 1;
  const nz = Math.ceil((gmax[2] - gmin[2]) / H) + 1;
  const N = nx * ny * nz;
  const idx3 = (i, j, k) => i + nx * (j + ny * k);
  console.log(`[sdf] grid ${nx}×${ny}×${nz} = ${(N / 1e6).toFixed(2)}M voxels · cell ${H} mm`);

  const absD = new Float32Array(N).fill(1e9);
  const known = new Uint8Array(N);
  const sgn = new Int8Array(N);
  const BAND = 2;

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
  console.log(`[sdf] narrow band ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  // 符号传播：从边界洪泛外部（clip 面以下的体素视为外部）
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
  const BIG = 9.0;
  const u = new Float32Array(N);
  for (let id = 0; id < N; id++) {
    if (known[id]) { u[id] = absD[id]; }
    else if (outside[id]) { sgn[id] = 1; u[id] = BIG; }
    else { sgn[id] = -1; u[id] = BIG; }
  }
  // 快速扫描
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
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      relaxLine(nx, sx, idx3(0, j, k), 1);
      relaxLine(nx, sx, idx3(nx - 1, j, k), -1);
    }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      relaxLine(ny, sy, idx3(i, 0, k), 1);
      relaxLine(ny, sy, idx3(i, ny - 1, k), -1);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      relaxLine(nz, sz, idx3(i, j, 0), 1);
      relaxLine(nz, sz, idx3(i, j, nz - 1), -1);
    }
  }
  const sdf = new Float32Array(N);
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      const y = gmin[1] + j * H;
      for (let i = 0; i < nx; i++) {
        const id = idx3(i, j, k);
        let v = sgn[id] * u[id];
        if (y < clipY) v = Math.max(v, clipY - y);
        sdf[id] = v;
      }
    }
  }
  console.log(`[sdf] swept field ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  const sdfRaw = (x, y, z) => {
    const fx = (x - gmin[0]) / H, fy = (y - gmin[1]) / H, fz = (z - gmin[2]) / H;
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
  const sdfAt = (x, y, z) => Math.max(sdfRaw(x, y, z), clipY - y);
  return { sdf, sdfAt, nx, ny, nz, gmin, H };
}

/* ========================================================================== */
/*  Surface Nets                                                               */
/* ========================================================================== */
function surfaceNets(sdf, nx, ny, nz, gmin, H) {
  const CX = [0, 1, 0, 1, 0, 1, 0, 1];
  const CY = [0, 0, 1, 1, 0, 0, 1, 1];
  const CZ = [0, 0, 0, 0, 1, 1, 1, 1];
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const idx = (i, j, k) => i + nx * (j + ny * k);
  const positions = [];
  const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cIdx = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const cv = new Float32Array(8);
  const t0 = Date.now();

  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const v = sdf[idx(i + CX[c], j + CY[c], k + CZ[c])];
          cv[c] = v;
          if (v < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let px = 0, py = 0, pz = 0, cnt = 0;
        for (const [a, b] of EDGES) {
          const va = cv[a], vb = cv[b];
          if ((va < 0) === (vb < 0)) continue;
          const t = va / (va - vb);
          px += CX[a] + t * (CX[b] - CX[a]);
          py += CY[a] + t * (CY[b] - CY[a]);
          pz += CZ[a] + t * (CZ[b] - CZ[a]);
          cnt++;
        }
        cellVert[cIdx(i, j, k)] = positions.length / 3;
        positions.push(gmin[0] + (i + px / cnt) * H, gmin[1] + (j + py / cnt) * H, gmin[2] + (k + pz / cnt) * H);
      }
    }
  }
  const indices = [];
  const tmp = [0, 0, 0, 0];
  const emitQuad = (ids, dirx, diry, dirz, insideFirst) => {
    const ax = positions[ids[0] * 3], ay = positions[ids[0] * 3 + 1], az = positions[ids[0] * 3 + 2];
    const bx = positions[ids[1] * 3], by = positions[ids[1] * 3 + 1], bz = positions[ids[1] * 3 + 2];
    const cx = positions[ids[2] * 3], cy = positions[ids[2] * 3 + 1], cz = positions[ids[2] * 3 + 2];
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    const nx2 = uy * vz - uz * vy, ny2 = uz * vx - ux * vz, nz2 = ux * vy - uy * vx;
    const s = insideFirst ? 1 : -1;
    const dot = (nx2 * dirx + ny2 * diry + nz2 * dirz) * s;
    if (dot >= 0) indices.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    else indices.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]);
  };
  const getCell = (i, j, k) => cellVert[cIdx(i, j, k)];
  for (let k = 1; k < nz - 1; k++) {
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const v0 = sdf[idx(i, j, k)];
        const neg0 = v0 < 0;
        {
          const v1 = sdf[idx(i + 1, j, k)];
          if (neg0 !== (v1 < 0)) {
            const a = getCell(i, j - 1, k - 1), b = getCell(i, j, k - 1);
            const c = getCell(i, j, k), d = getCell(i, j - 1, k);
            if (a >= 0 && b >= 0 && c >= 0 && d >= 0) { tmp[0] = a; tmp[1] = b; tmp[2] = c; tmp[3] = d; emitQuad(tmp, 1, 0, 0, neg0); }
          }
        }
        {
          const v1 = sdf[idx(i, j + 1, k)];
          if (neg0 !== (v1 < 0)) {
            const a = getCell(i - 1, j, k - 1), b = getCell(i - 1, j, k);
            const c = getCell(i, j, k), d = getCell(i, j, k - 1);
            if (a >= 0 && b >= 0 && c >= 0 && d >= 0) { tmp[0] = a; tmp[1] = b; tmp[2] = c; tmp[3] = d; emitQuad(tmp, 0, 1, 0, neg0); }
          }
        }
        {
          const v1 = sdf[idx(i, j, k + 1)];
          if (neg0 !== (v1 < 0)) {
            const a = getCell(i - 1, j - 1, k), b = getCell(i, j - 1, k);
            const c = getCell(i, j, k), d = getCell(i - 1, j, k);
            if (a >= 0 && b >= 0 && c >= 0 && d >= 0) { tmp[0] = a; tmp[1] = b; tmp[2] = c; tmp[3] = d; emitQuad(tmp, 0, 0, 1, neg0); }
          }
        }
      }
    }
  }
  console.log(`[mesh] surface nets: ${(positions.length / 3).toLocaleString()} verts · ${(indices.length / 3).toLocaleString()} tris · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) };
}

/* ========================================================================== */
/*  去除小连通体（扫描噪点）                                                     */
/* ========================================================================== */
function keepLargestComponent(positions, indices) {
  const n = positions.length / 3;
  const parent = new Int32Array(n);
  for (let i = 0; i < n; i++) parent[i] = i;
  const find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
  const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
  for (let i = 0; i < indices.length; i += 3) { union(indices[i], indices[i + 1]); union(indices[i], indices[i + 2]); }
  const size = new Map();
  for (let i = 0; i < n; i++) { const r = find(i); size.set(r, (size.get(r) || 0) + 1); }
  let best = -1, bestN = 0;
  for (const [r, c] of size) if (c > bestN) { bestN = c; best = r; }
  const remap = new Int32Array(n).fill(-1);
  const outP = [];
  for (let i = 0; i < n; i++) if (find(i) === best) { remap[i] = outP.length / 3; outP.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]); }
  const outI = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    if (remap[a] >= 0 && remap[b] >= 0 && remap[c] >= 0) outI.push(remap[a], remap[b], remap[c]);
  }
  console.log(`[clean] components ${size.size} · largest ${bestN.toLocaleString()} / ${n.toLocaleString()} verts`);
  return { positions: new Float32Array(outP), indices: new Uint32Array(outI) };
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
  const gltf = JSON.parse(readFileSync(GLTF_FILE, 'utf8'));
  const bin = readFileSync(BIN_FILE);
  const rootNode = gltf.nodes.find(nd => nd.matrix);
  const M = (rootNode && rootNode.matrix) || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

  // ---- 1) 合并全部 primitive（应用根节点矩阵） ----
  const rawPos = [], rawNrm = [], rawIdx = [];
  for (const mesh of gltf.meshes) {
    for (const prim of mesh.primitives) {
      const posA = readAccessor(gltf, bin, prim.attributes.POSITION);
      const nrmA = readAccessor(gltf, bin, prim.attributes.NORMAL);
      const idxA = readAccessor(gltf, bin, prim.indices);
      const base = rawPos.length / 3;
      const P = posA.data, Nn = nrmA.data;
      for (let i = 0; i < posA.count; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        rawPos.push(
          M[0] * x + M[4] * y + M[8] * z + M[12],
          M[1] * x + M[5] * y + M[9] * z + M[13],
          M[2] * x + M[6] * y + M[10] * z + M[14],
        );
        const nx = Nn[i * 3], ny = Nn[i * 3 + 1], nz = Nn[i * 3 + 2];
        let rx = M[0] * nx + M[4] * ny + M[8] * nz;
        let ry = M[1] * nx + M[5] * ny + M[9] * nz;
        let rz = M[2] * nx + M[6] * ny + M[10] * nz;
        const nl = Math.hypot(rx, ry, rz) || 1;
        rawNrm.push(rx / nl, ry / nl, rz / nl);
      }
      for (let k = 0; k < idxA.count; k++) rawIdx.push(base + idxA.data[k]);
    }
  }
  const rn = rawPos.length / 3;
  console.log(`[gltf] merged ${rn.toLocaleString()} verts · ${(rawIdx.length / 3).toLocaleString()} tris`);

  // ---- 2) 拟合打印底托平面 → 找平（底托朝下） ----
  const G = 3;
  const cellMin = new Map();
  for (let i = 0; i < rn; i++) {
    const k = Math.floor(rawPos[i * 3] / G) + ',' + Math.floor(rawPos[i * 3 + 2] / G);
    const y = rawPos[i * 3 + 1];
    const cur = cellMin.get(k);
    if (cur === undefined || y < cur) cellMin.set(k, y);
  }
  const cellKeys = [...cellMin.keys()];
  let pts = cellKeys.map(k => {
    // 取该格最小 y 对应位置近似：用格中心
    const [gx, gz] = k.split(',').map(Number);
    return [(gx + 0.5) * G, (gz + 0.5) * G, cellMin.get(k)];
  }).sort((a, b) => a[2] - b[2]);
  const fitPlane = (arr) => {
    let sx = 0, sz = 0, sy = 0, sxx = 0, szz = 0, sxz = 0, sxy = 0, szy = 0, N = arr.length;
    for (const [x, z, y] of arr) { sx += x; sz += z; sy += y; sxx += x * x; szz += z * z; sxz += x * z; sxy += x * y; szy += z * y; }
    const A = [[sxx, sxz, sx], [sxz, szz, sz], [sx, sz, N]];
    const B = [sxy, szy, sy];
    for (let i = 0; i < 3; i++) {
      let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]];
      for (let r = i + 1; r < 3; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < 3; c++) A[r][c] -= f * A[i][c]; B[r] -= f * B[i]; }
    }
    const sol = [0, 0, 0];
    for (let i = 2; i >= 0; i--) { let s = B[i]; for (let c = i + 1; c < 3; c++) s -= A[i][c] * sol[c]; sol[i] = s / A[i][i]; }
    return sol;
  };
  let use = pts.slice(0, Math.max(20, Math.floor(pts.length * 0.35)));
  let [pa, pb, pc] = fitPlane(use);
  for (let it = 0; it < 3; it++) {
    use = pts.filter(([x, z, y]) => Math.abs(y - (pa * x + pb * z + pc)) < 1.0);
    [pa, pb, pc] = fitPlane(use);
  }
  let lnx = -pa, lny = 1, lnz = -pb;
  const ll = Math.hypot(lnx, lny, lnz); lnx /= ll; lny /= ll; lnz /= ll;
  // Rodrigues：n → +Y
  const c0 = lny, s0 = Math.hypot(lnx, lnz);
  let kx = 0, kz = 0;
  if (s0 > 1e-9) { kx = -lnz / s0; kz = lnx / s0; }
  const KK = [[0, -kz, 0], [kz, 0, -kx], [0, kx, 0]];
  const kv = [kx, 0, kz];
  const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i][j] = (i === j ? c0 : 0) + s0 * KK[i][j] + (1 - c0) * kv[i] * kv[j];
  console.log(`[level] bottom-plane tilt ${(Math.acos(clamp(c0, -1, 1)) * 180 / Math.PI).toFixed(1)}° · plane pts ${use.length}`);

  // 旋转所有顶点与法线
  const rotPos = new Float32Array(rn * 3), rotNrm = new Float32Array(rn * 3);
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < rn; i++) {
    const x = rawPos[i * 3], y = rawPos[i * 3 + 1], z = rawPos[i * 3 + 2];
    const X = R[0][0] * x + R[0][1] * y + R[0][2] * z;
    const Y = R[1][0] * x + R[1][1] * y + R[1][2] * z;
    const Z = R[2][0] * x + R[2][1] * y + R[2][2] * z;
    rotPos[i * 3] = X; rotPos[i * 3 + 1] = Y; rotPos[i * 3 + 2] = Z;
    const nx0 = rawNrm[i * 3], ny0 = rawNrm[i * 3 + 1], nz0 = rawNrm[i * 3 + 2];
    rotNrm[i * 3] = R[0][0] * nx0 + R[0][1] * ny0 + R[0][2] * nz0;
    rotNrm[i * 3 + 1] = R[1][0] * nx0 + R[1][1] * ny0 + R[1][2] * nz0;
    rotNrm[i * 3 + 2] = R[2][0] * nx0 + R[2][1] * ny0 + R[2][2] * nz0;
    if (X < mn[0]) mn[0] = X; if (X > mx[0]) mx[0] = X;
    if (Y < mn[1]) mn[1] = Y; if (Y > mx[1]) mx[1] = Y;
    if (Z < mn[2]) mn[2] = Z; if (Z > mx[2]) mx[2] = Z;
  }
  const sizeX = mx[0] - mn[0], sizeY = mx[1] - mn[1], sizeZ = mx[2] - mn[2];
  const cx0 = (mn[0] + mx[0]) / 2, cz0 = (mn[2] + mx[2]) / 2;
  const scale = 64.0 / sizeX;
  // 平移使底面 y=0，x/z 居中
  const oPos = new Float32Array(rn * 3), oNrm = new Float32Array(rn * 3);
  for (let i = 0; i < rn; i++) {
    oPos[i * 3] = (rotPos[i * 3] - cx0) * scale;
    oPos[i * 3 + 1] = (rotPos[i * 3 + 1] - mn[1]) * scale;
    oPos[i * 3 + 2] = (rotPos[i * 3 + 2] - cz0) * scale;
    oNrm[i * 3] = rotNrm[i * 3]; oNrm[i * 3 + 1] = rotNrm[i * 3 + 1]; oNrm[i * 3 + 2] = rotNrm[i * 3 + 2];
  }
  const oIdx = new Uint32Array(rawIdx);
  console.log(`[gltf] scaled size ${(sizeX * scale).toFixed(1)}×${(sizeY * scale).toFixed(1)}×${(sizeZ * scale).toFixed(1)} mm (scale ${scale.toFixed(4)})`);

  // ---- 3) 找打印底托顶面高度 → 裁剪平面 ----
  const hn = Math.round((sizeY * scale) / 0.25);
  const hist = new Uint32Array(hn + 1);
  for (let i = 0; i < rn; i++) {
    const b = Math.min(hn, Math.max(0, Math.round(oPos[i * 3 + 1] / 0.25)));
    hist[b]++;
  }
  const totalH = sizeY * scale;
  let plateBin = 0, plateCnt = 0;
  for (let b = Math.round(0.5 / 0.25); b <= Math.round(totalH * 0.45 / 0.25); b++) {
    if (hist[b] > plateCnt) { plateCnt = hist[b]; plateBin = b; }
  }
  const plateTop = plateBin * 0.25;
  const cutY = plateTop + 1.0;
  console.log(`[cut] plate top ≈ ${plateTop.toFixed(2)} mm → clip y ≥ ${cutY.toFixed(2)} mm`);

  // ---- 4) 单颌 SDF（裁掉底托）→ Surface Nets → 去噪 ----
  const H = 0.36;
  const { sdf, sdfAt, nx, ny, nz, gmin } = buildSDF(oPos, oNrm, oIdx, H, cutY);
  let arch = surfaceNets(sdf, nx, ny, nz, gmin, H);
  arch = keepLargestComponent(arch.positions, arch.indices);
  const P = arch.positions, I = arch.indices;
  const vn = P.length / 3;
  let topY = -1e9;
  for (let i = 0; i < vn; i++) if (P[i * 3 + 1] > topY) topY = P[i * 3 + 1];
  const Harch = topY - cutY;
  console.log(`[arch] ${vn.toLocaleString()} verts · y ${cutY.toFixed(1)}..${topY.toFixed(1)} (height ${Harch.toFixed(1)} mm)`);

  // ---- 5) 法线（SDF 梯度） ----
  const N = new Float32Array(vn * 3);
  const eps = H * 0.75;
  for (let i = 0; i < vn; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const gx = sdfAt(x + eps, y, z) - sdfAt(x - eps, y, z);
    const gy = sdfAt(x, y + eps, z) - sdfAt(x, y - eps, z);
    const gz = sdfAt(x, y, z + eps) - sdfAt(x, y, z - eps);
    const l = Math.hypot(gx, gy, gz) || 1;
    N[i * 3] = gx / l; N[i * 3 + 1] = gy / l; N[i * 3 + 2] = gz / l;
  }

  // ---- 6) 牙冠 / 牙龈分割：牙尖测地距离（从牙尖沿表面扩散，~7mm 内为牙冠） ----
  const toothMask = new Float32Array(vn);
  {
    // 简易 Dijkstra：按三角边长度扩展
    const adj = Array.from({ length: vn }, () => []);
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2];
      adj[a].push(b, c); adj[b].push(a, c); adj[c].push(a, b);
    }
    const dist = new Float32Array(vn).fill(1e9);
    const heap = [];
    const push = (d, i) => {
      heap.push([d, i]); let k = heap.length - 1;
      while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last; let k = 0;
        for (;;) {
          const l = 2 * k + 1, r = l + 1; let m = k;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === k) break;
          [heap[m], heap[k]] = [heap[k], heap[m]]; k = m;
        }
      }
      return top;
    };
    let seedN = 0;
    for (let i = 0; i < vn; i++) if (P[i * 3 + 1] > topY - 1.2) { dist[i] = 0; push(0, i); seedN++; }
    while (heap.length) {
      const [d, u] = pop();
      if (d > dist[u]) continue;
      for (const v of adj[u]) {
        const w = Math.hypot(P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]);
        if (d + w < dist[v]) { dist[v] = d + w; push(dist[v], v); }
      }
    }
    const d0 = 6.4, d1 = 8.2;
    let crownCnt = 0;
    for (let i = 0; i < vn; i++) {
      const s = 1 - clamp((dist[i] - d0) / (d1 - d0), 0, 1);
      toothMask[i] = s * s * (3 - 2 * s);
      if (toothMask[i] > 0.5) crownCnt++;
    }
    console.log(`[seg] cusp seeds ${seedN} · crown verts ${crownCnt.toLocaleString()} / ${vn.toLocaleString()} (${(100 * crownCnt / vn).toFixed(1)}%)`);
  }

  // ---- 7) 顶点色：牙釉质 / 牙龈（线性空间） ----
  const hash3 = (x, y, z) => {
    let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const vnoise3 = (x, y, z) => {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    let fx = x - ix, fy = y - iy, fz = z - iz;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    let v = 0;
    for (let dz = 0; dz <= 1; dz++) for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
      const w = (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy) * (dz ? fz : 1 - fz);
      v += w * hash3(ix + dx, iy + dy, iz + dz);
    }
    return v;
  };
  const toothFrac = 0.62;
  const yTooth = cutY + Harch * toothFrac;
  const colors = new Float32Array(vn * 3);
  for (let i = 0; i < vn; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const s = clamp(toothMask[i], 0, 1);
    // 牙冠：切端偏亮冷白，颈部偏暖象牙
    const tipK = clamp((y - yTooth) / (Harch * (1 - toothFrac) + 1e-3), 0, 1);
    const eR = mix(0.79, 0.87, tipK), eG = mix(0.735, 0.84, tipK), eB = mix(0.655, 0.80, tipK);
    // 牙龈：基底附着龈深红 → 龈脊浅珊瑚 → 龈缘（邻牙）粉白
    const gumK = clamp((y - (cutY + 1.0)) / (Harch * 0.46), 0, 1);
    const mott1 = vnoise3(x * 0.85 + 3.1, y * 0.85, z * 0.85 - 1.7) - 0.5;
    const mott2 = vnoise3(x * 2.7 - 4.2, y * 2.7 + 1.3, z * 2.7) - 0.5;
    const gm = 1 + mott1 * 0.14 + mott2 * 0.07;
    let gR = mix(0.375, 0.60, gumK), gG = mix(0.052, 0.165, gumK), gB = mix(0.062, 0.160, gumK);
    const marginK = clamp((s - 0.015) / 0.42, 0, 1) * (0.35 + 0.65 * gumK);
    gR = mix(gR, 0.67, marginK * 0.52) * gm;
    gG = mix(gG, 0.27, marginK * 0.52) * gm;
    gB = mix(gB, 0.25, marginK * 0.52) * gm;
    const en = 1 + mott1 * 0.025;
    colors[i * 3] = mix(gR, eR * en, s);
    colors[i * 3 + 1] = mix(gG, eG * en, s);
    colors[i * 3 + 2] = mix(gB, eB * en, s);
  }

  // ---- 8) 从 SDF 烘焙厚度 + AO ----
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
    const th = clamp(thickN, 0.25, 20);
    thickness[i] = th; tSum += th; if (th < tMin) tMin = th; if (th > tMax) tMax = th;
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
  thickness.set(smoothScalar(thickness, I, vn, 2, 0.5));

  // ---- 8) 镜像上颌：以 y = Ym 为对称面（轻微覆盖咬合 + 前牙覆盖） ----
  const overlap = 0.55;           // 上颌牙尖低于下颌牙尖 2*overlap
  const zOverjet = 1.1;           // 上前牙略靠前（overjet）
  const Ym = topY - overlap;
  const V2 = vn * 2;
  const full = {
    pos: new Float32Array(V2 * 3), nrm: new Float32Array(V2 * 3),
    col: new Float32Array(V2 * 3), th: new Float32Array(V2), ao: new Float32Array(V2),
    idx: new Uint32Array(I.length * 2),
  };
  for (let i = 0; i < vn; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    // 下颌
    full.pos[i * 3] = x; full.pos[i * 3 + 1] = y; full.pos[i * 3 + 2] = z;
    full.nrm[i * 3] = N[i * 3]; full.nrm[i * 3 + 1] = N[i * 3 + 1]; full.nrm[i * 3 + 2] = N[i * 3 + 2];
    for (let c = 0; c < 3; c++) full.col[i * 3 + c] = colors[i * 3 + c];
    full.th[i] = thickness[i]; full.ao[i] = ao[i];
    // 上颌（镜像 y）
    const j = i + vn;
    full.pos[j * 3] = x; full.pos[j * 3 + 1] = 2 * Ym - y; full.pos[j * 3 + 2] = z + zOverjet;
    full.nrm[j * 3] = N[i * 3]; full.nrm[j * 3 + 1] = -N[i * 3 + 1]; full.nrm[j * 3 + 2] = N[i * 3 + 2];
    for (let c = 0; c < 3; c++) full.col[j * 3 + c] = colors[i * 3 + c];
    full.th[j] = thickness[i]; full.ao[j] = ao[i];
  }
  for (let k = 0; k < I.length; k += 3) {
    full.idx[k] = I[k]; full.idx[k + 1] = I[k + 1]; full.idx[k + 2] = I[k + 2];
    full.idx[I.length + k] = I[k] + vn; full.idx[I.length + k + 1] = I[k + 2] + vn; full.idx[I.length + k + 2] = I[k + 1] + vn;
  }
  // 居中：x/z 居中，y 居中（咬合面对称中心）
  let bmn = [1e9, 1e9, 1e9], bmx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < V2; i++) for (let k = 0; k < 3; k++) {
    const v = full.pos[i * 3 + k]; if (v < bmn[k]) bmn[k] = v; if (v > bmx[k]) bmx[k] = v;
  }
  const bc = [(bmn[0] + bmx[0]) / 2, (bmn[1] + bmx[1]) / 2, (bmn[2] + bmx[2]) / 2];
  for (let i = 0; i < V2; i++) { full.pos[i * 3] -= bc[0]; full.pos[i * 3 + 1] -= bc[1]; full.pos[i * 3 + 2] -= bc[2]; }
  console.log(`[full] ${V2.toLocaleString()} verts · ${(full.idx.length / 3).toLocaleString()} tris · bounds x ${(bmn[0] - bc[0]).toFixed(1)}..${(bmx[0] - bc[0]).toFixed(1)} · y ${(bmn[1] - bc[1]).toFixed(1)}..${(bmx[1] - bc[1]).toFixed(1)} · z ${(bmn[2] - bc[2]).toFixed(1)}..${(bmx[2] - bc[2]).toFixed(1)}`);

  // ---- 9) 写出 v4：pos3 + nrm3 + color3 + thickness + ao ----
  const strideFloats = 11;
  const headerBytes = 16;
  const buf = new ArrayBuffer(headerBytes + V2 * strideFloats * 4 + full.idx.length * 4);
  const dv = new DataView(buf);
  dv.setUint32(0, 0x544f4f54, true);
  dv.setUint32(4, 4, true);
  dv.setUint32(8, V2, true);
  dv.setUint32(12, full.idx.length, true);
  const f32 = new Float32Array(buf, headerBytes, V2 * strideFloats);
  for (let i = 0; i < V2; i++) {
    const o = i * strideFloats;
    f32[o] = full.pos[i * 3]; f32[o + 1] = full.pos[i * 3 + 1]; f32[o + 2] = full.pos[i * 3 + 2];
    f32[o + 3] = full.nrm[i * 3]; f32[o + 4] = full.nrm[i * 3 + 1]; f32[o + 5] = full.nrm[i * 3 + 2];
    f32[o + 6] = full.col[i * 3]; f32[o + 7] = full.col[i * 3 + 1]; f32[o + 8] = full.col[i * 3 + 2];
    f32[o + 9] = full.th[i]; f32[o + 10] = full.ao[i];
  }
  new Uint32Array(buf, headerBytes + V2 * strideFloats * 4, full.idx.length).set(full.idx);
  writeFileSync(OUT, Buffer.from(buf));
  console.log(`[out] ${OUT} · ${(buf.byteLength / 1024).toFixed(0)} KB · total ${((Date.now() - T0) / 1000).toFixed(1)}s`);
}

main();
