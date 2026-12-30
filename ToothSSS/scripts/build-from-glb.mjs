#!/usr/bin/env node
/**
 * build-from-glb.mjs
 * ---------------------------------------------------------------------------
 * 把 ClassPick「Permanent dentition · 32 颗恒牙」模型（assets/classpick-permanent-32.glb，
 * CC BY 4.0）重建为 SDF 等值面并离线烘焙：
 *
 *   GLB（32 颗恒牙 × 3 层，取第 01 层「Enamel and root surface」外表面 + 顶点色 COLOR_0）
 *     → 合并、按牙位平移、缩放到约 64 mm 宽并居中
 *     → 体素化有符号距离场（窄带精确点-三角形距离 + 符号传播 + 快速扫描，0.32 mm）
 *     → Surface Nets 重建平滑网格（约 12 万顶点，消除低模面片）
 *     → SDF 梯度法线
 *     → 基于 SDF 烘焙：厚度（内法线弦长 ∩ 唇舌向弦长，Laplacian 平滑）、AO
 *     → 投影原模型顶点色（最近三角面重心坐标插值）
 *     → assets/teeth.bin（TOOT v4：pos3 + nrm3 + color3(linear) + thickness + ao + uint32 索引）
 *
 * 用法：node scripts/build-from-glb.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GLB = resolve(HERE, '..', 'assets', 'classpick-permanent-32.glb');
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
    return { data: new Ctor(bin.buffer, bin.byteOffset + off, acc.count * compCount), count: acc.count, compCount, acc };
  }
  const out = new Ctor(acc.count * compCount);
  const src = new Ctor(bin.buffer, bin.byteOffset + off, (acc.count - 1) * stride + compCount);
  for (let i = 0; i < acc.count; i++) for (let c = 0; c < compCount; c++) out[i * compCount + c] = src[i * stride + c];
  return { data: out, count: acc.count, compCount, acc };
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
/*  体素 SDF                                                                   */
/* ========================================================================== */
function buildSDF(positions, normals, indices, H) {
  const nv = positions.length / 3;
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) {
    const v = positions[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v;
  }
  const PAD = 3.0;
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

  // 符号传播：从边界洪泛外部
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
  for (let id = 0; id < N; id++) sdf[id] = sgn[id] * u[id];
  console.log(`[sdf] swept field ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  const sdfAt = (x, y, z) => {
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
  return { sdf, sdfAt, nx, ny, nz, gmin };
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
/*  原模型三角网格索引 + 顶点色投影                                              */
/* ========================================================================== */
function buildTriGrid(positions, indices, targetCell) {
  const triCount = indices.length / 3;
  const bmin = [Infinity, Infinity, Infinity], bmax = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = positions[i + k]; if (v < bmin[k]) bmin[k] = v; if (v > bmax[k]) bmax[k] = v;
    }
  }
  for (let k = 0; k < 3; k++) { bmin[k] -= 1; bmax[k] += 1; }
  const size = [bmax[0] - bmin[0], bmax[1] - bmin[1], bmax[2] - bmin[2]];
  const dims = size.map(s => Math.max(1, Math.ceil(s / targetCell)));
  const cell = [size[0] / dims[0], size[1] / dims[1], size[2] / dims[2]];
  const buckets = Array(dims[0] * dims[1] * dims[2]).fill(null).map(() => []);
  const clampi = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  for (let t = 0; t < triCount; t++) {
    const a = indices[t * 3] * 3, b = indices[t * 3 + 1] * 3, c = indices[t * 3 + 2] * 3;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const i of [a, b, c]) {
      const x = positions[i], y = positions[i + 1], z = positions[i + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    const ix0 = clampi(Math.floor((x0 - bmin[0]) / cell[0]), 0, dims[0] - 1);
    const ix1 = clampi(Math.floor((x1 - bmin[0]) / cell[0]), 0, dims[0] - 1);
    const iy0 = clampi(Math.floor((y0 - bmin[1]) / cell[1]), 0, dims[1] - 1);
    const iy1 = clampi(Math.floor((y1 - bmin[1]) / cell[1]), 0, dims[1] - 1);
    const iz0 = clampi(Math.floor((z0 - bmin[2]) / cell[2]), 0, dims[2] - 1);
    const iz1 = clampi(Math.floor((z1 - bmin[2]) / cell[2]), 0, dims[2] - 1);
    for (let iz = iz0; iz <= iz1; iz++) for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) {
      buckets[ix + dims[0] * (iy + dims[1] * iz)].push(t);
    }
  }
  return { bmin, dims, cell, buckets, positions, indices };
}

function projectColor(grid, colors, x, y, z) {
  const { bmin, dims, cell, buckets, positions, indices } = grid;
  const cx = clamp(Math.floor((x - bmin[0]) / cell[0]), 0, dims[0] - 1);
  const cy = clamp(Math.floor((y - bmin[1]) / cell[1]), 0, dims[1] - 1);
  const cz = clamp(Math.floor((z - bmin[2]) / cell[2]), 0, dims[2] - 1);
  let best = Infinity, bu = 0, bv = 0, bw = 0, btri = -1;
  for (let r = 0; r <= 3; r++) {
    for (let iz = Math.max(0, cz - r); iz <= Math.min(dims[2] - 1, cz + r); iz++) {
      for (let iy = Math.max(0, cy - r); iy <= Math.min(dims[1] - 1, cy + r); iy++) {
        for (let ix = Math.max(0, cx - r); ix <= Math.min(dims[0] - 1, cx + r); ix++) {
          if (r > 0 && ix > cx - r && ix < cx + r && iy > cy - r && iy < cy + r && iz > cz - r && iz < cz + r) continue;
          const b = buckets[ix + dims[0] * (iy + dims[1] * iz)];
          for (let q = 0; q < b.length; q++) {
            const t = b[q];
            const a = indices[t * 3] * 3, bb = indices[t * 3 + 1] * 3, c = indices[t * 3 + 2] * 3;
            const cp = closestPointTri(x, y, z, positions[a], positions[a + 1], positions[a + 2], positions[bb], positions[bb + 1], positions[bb + 2], positions[c], positions[c + 1], positions[c + 2]);
            if (cp.d2 < best) { best = cp.d2; bu = cp.u; bv = cp.v; bw = cp.w; btri = t; }
          }
        }
      }
    }
    if (btri >= 0) {
      const rmin = Math.min(cell[0], cell[1], cell[2]) * r;
      if (best <= rmin * rmin) break;
    }
  }
  const a = indices[btri * 3] * 3, bb = indices[btri * 3 + 1] * 3, c = indices[btri * 3 + 2] * 3;
  return [
    colors[a] * bu + colors[bb] * bv + colors[c] * bw,
    colors[a + 1] * bu + colors[bb + 1] * bv + colors[c + 1] * bw,
    colors[a + 2] * bu + colors[bb + 2] * bv + colors[c + 2] * bw,
  ];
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

  // 收集第 01 层「Enamel and root surface」全部 32 颗牙（应用牙位节点平移）
  const parts = [];
  for (const nd of json.nodes) {
    if (nd.mesh === undefined || !/ \| 01 \| /.test(nd.name)) continue;
    const ni = json.nodes.indexOf(nd);
    let tr = [0, 0, 0], fdi = nd.name;
    for (const p of json.nodes) if (p.children && p.children.includes(ni)) { if (p.translation) tr = p.translation; fdi = p.name; break; }
    const prim = json.meshes[nd.mesh].primitives[0];
    parts.push({ fdi, tr, prim });
  }
  console.log(`[glb] ${parts.length} teeth (layer 01 outer surface)`);

  // 第一次统计 bounds（单位换算：原模型米 → 缩放基准）
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  const readPart = (part, out) => {
    const { prim, tr } = part;
    const posA = readAccessor(json, bin, prim.attributes.POSITION);
    const nrmA = readAccessor(json, bin, prim.attributes.NORMAL);
    const colA = readAccessor(json, bin, prim.attributes.COLOR_0);
    const idxA = readAccessor(json, bin, prim.indices);
    const nv = posA.count;
    const P = posA.data, Nn = nrmA.data, Cc = colA.data;
    const cdiv = colA.acc.componentType === 5123 ? 65535 : colA.acc.componentType === 5121 ? 255 : 1;
    const base = out.positions.length / 3;
    for (let i = 0; i < nv; i++) {
      const x = (P[i * 3] + tr[0]) * 1000, y = (P[i * 3 + 1] + tr[1]) * 1000, z = (P[i * 3 + 2] + tr[2]) * 1000;
      out.positions.push(x, y, z);
      const nx = Nn[i * 3], ny = Nn[i * 3 + 1], nz = Nn[i * 3 + 2];
      const nl = Math.hypot(nx, ny, nz) || 1;
      out.normals.push(nx / nl, ny / nl, nz / nl);
      out.colors.push(Cc[i * 4] / cdiv, Cc[i * 4 + 1] / cdiv, Cc[i * 4 + 2] / cdiv);
    }
    for (let k = 0; k < idxA.count; k++) out.indices.push(base + idxA.data[k]);
  };
  const raw = { positions: [], normals: [], colors: [], indices: [] };
  for (const part of parts) {
    readPart(part, raw);
  }
  const rn = raw.positions.length / 3;
  for (let i = 0; i < rn; i++) for (let k = 0; k < 3; k++) {
    const v = raw.positions[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v;
  }
  const size = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
  const center = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  const scale = 64.0 / size[0];
  const oPos = new Float32Array(rn * 3), oNrm = new Float32Array(rn * 3), oCol = new Float32Array(rn * 3);
  for (let i = 0; i < rn; i++) for (let k = 0; k < 3; k++) {
    oPos[i * 3 + k] = (raw.positions[i * 3 + k] - center[k]) * scale;
    oNrm[i * 3 + k] = raw.normals[i * 3 + k];
    oCol[i * 3 + k] = raw.colors[i * 3 + k];
  }
  const oIdx = new Uint32Array(raw.indices);
  console.log(`[glb] merged ${rn.toLocaleString()} verts · ${(oIdx.length / 3).toLocaleString()} tris · scaled size ${size.map(v => +(v * scale).toFixed(2)).join('×')} mm`);

  // 1) 体素 SDF
  const H = 0.32;
  const { sdf, sdfAt, nx, ny, nz, gmin } = buildSDF(oPos, oNrm, oIdx, H);

  // 2) Surface Nets 重建平滑网格
  const { positions: P, indices: I } = surfaceNets(sdf, nx, ny, nz, gmin, H);
  const vn = P.length / 3;

  // 3) SDF 梯度法线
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

  // 4) SDF 烘焙厚度（内法线弦长 ∩ 唇舌向弦长）+ AO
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

  // 5) 顶点色投影：最近原模型三角面重心坐标插值 COLOR_0
  const t2 = Date.now();
  const grid = buildTriGrid(oPos, oIdx, 0.8);
  const colorsOut = new Float32Array(vn * 3);
  for (let i = 0; i < vn; i++) {
    const c = projectColor(grid, oCol, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    colorsOut[i * 3] = c[0]; colorsOut[i * 3 + 1] = c[1]; colorsOut[i * 3 + 2] = c[2];
  }
  console.log(`[color] projected ${((Date.now() - t2) / 1000).toFixed(1)}s`);

  // 6) 写出 v4：pos3 + nrm3 + color3(linear) + thickness + ao
  const strideFloats = 11;
  const headerBytes = 16;
  const buf = new ArrayBuffer(headerBytes + vn * strideFloats * 4 + I.length * 4);
  const dv = new DataView(buf);
  dv.setUint32(0, 0x544f4f54, true);
  dv.setUint32(4, 4, true);
  dv.setUint32(8, vn, true);
  dv.setUint32(12, I.length, true);
  const f32 = new Float32Array(buf, headerBytes, vn * strideFloats);
  for (let i = 0; i < vn; i++) {
    const o = i * strideFloats;
    f32[o] = P[i * 3]; f32[o + 1] = P[i * 3 + 1]; f32[o + 2] = P[i * 3 + 2];
    f32[o + 3] = N[i * 3]; f32[o + 4] = N[i * 3 + 1]; f32[o + 5] = N[i * 3 + 2];
    f32[o + 6] = colorsOut[i * 3]; f32[o + 7] = colorsOut[i * 3 + 1]; f32[o + 8] = colorsOut[i * 3 + 2];
    f32[o + 9] = thickness[i]; f32[o + 10] = ao[i];
  }
  new Uint32Array(buf, headerBytes + vn * strideFloats * 4, I.length).set(I);
  writeFileSync(OUT, Buffer.from(buf));
  console.log(`[out] ${OUT} · ${(buf.byteLength / 1024).toFixed(0)} KB · total ${((Date.now() - T0) / 1000).toFixed(1)}s`);
}

main();
