#!/usr/bin/env node
/**
 * build-tooth.mjs
 * ---------------------------------------------------------------------------
 * 程序化生成上下颌各 14 颗恒牙（上颌 7 + 下颌 7，左右对称）并离线烘焙渲染属性：
 *
 *   每颗牙 SDF（切牙/尖牙：轮廓驱动牙冠 + 单根；前磨牙/磨牙：圆角牙冠 + 牙尖 +
 *             中央沟 + 1–3 根椭圆截面扫掠根）
 *     → Surface Nets 等值面提取（0.22–0.30 mm 自适应网格）
 *     → 阻尼投影到等值面 + 四面体差分法线
 *     → 烘焙厚度（内法线弦长 ∩ 唇舌向弦长取小值 → 邻接 Laplacian 平滑）、
 *       环境遮蔽 AO（沿法线多点采样 SDF）、牙冠/牙根分区坐标 zone
 *     → 按牙弓曲线排布、刚体变换后合并
 *     → 输出 ToothSSS/assets/teeth.bin（TEETH v2：pos3 + nrm3 + thickness + ao + zone + uint32 索引）
 *
 * 世界坐标（单位 mm）：x 左右（+右），y 上下（+上，咬合平面约 y=0），z 唇舌向（+唇/颊侧，前牙唇面约 z=+18）。
 *
 * 用法：node scripts/build-tooth.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(HERE, '..', 'assets', 'teeth.bin');

/* ========================================================================== */
/*  数学工具                                                                   */
/* ========================================================================== */
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a, b, k) => -smin(-a, -b, k);

/** IQ 椭球近似距离 */
function sdEllipsoid(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
  const k0 = Math.sqrt(px * px + py * py + pz * pz);
  const k1 = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2);
  if (k1 < 1e-9) return -Math.min(rx, ry, rz);
  return (k0 * (k0 - 1)) / k1;
}

/** 单调三次 Hermite 插值（PCHIP）：用解剖标志点定义光滑轮廓曲线 */
function makeProfile(pts) {
  const n = pts.length;
  const ys = pts.map((p) => p[0]);
  const vs = pts.map((p) => p[1]);
  const d = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) d[i] = (vs[i + 1] - vs[i]) / (ys[i + 1] - ys[i]);
  const m = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      const h0 = ys[i] - ys[i - 1], h1 = ys[i + 1] - ys[i];
      const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return function (y) {
    if (y <= ys[0]) return vs[0];
    if (y >= ys[n - 1]) return vs[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (ys[mid] <= y) lo = mid; else hi = mid;
    }
    const h = ys[hi] - ys[lo], t = (y - ys[lo]) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * vs[lo] + (t3 - 2 * t2 + t) * h * m[lo]
         + (-2 * t3 + 3 * t2) * vs[hi] + (t3 - t2) * h * m[hi];
  };
}

/** 可复现伪随机数（牙位微扰） */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ========================================================================== */
/*  前牙（切牙 / 尖牙）：轮廓驱动牙冠 + 单根，可按比例缩放 / 缩放牙冠高度       */
/* ========================================================================== */
const Y_CEJ = 3.0;
const BASE_TOP = 12.6;
const BASE_BOT = 2.3;
const BASE_ROUND = 3.35;
const BASE_ROOT_TOP = 3.6;
const BASE_ROOT_TIP = -11.7;
const BASE_ROOT_CAP_START = -9.1;
const BASE_ROOT_CAP_LEN = BASE_ROOT_CAP_START - BASE_ROOT_TIP;

const profSideX = makeProfile([
  [3.0, 2.78], [4.4, 3.02], [5.8, 3.44], [7.2, 3.86],
  [8.8, 4.20], [10.2, 4.34], [11.3, 4.31], [12.0, 4.16], [12.6, 3.98],
]);
const profLabial = makeProfile([
  [2.2, 2.60], [3.0, 2.85], [3.8, 3.08], [5.0, 3.26], [6.4, 3.24],
  [7.8, 3.00], [9.2, 2.60], [10.5, 2.05], [11.6, 1.42], [12.6, 0.88],
]);
const profLingual = makeProfile([
  [2.2, -2.62], [3.0, -2.86], [4.4, -3.00], [5.8, -3.00], [7.2, -2.85],
  [8.6, -2.52], [9.8, -1.98], [11.0, -1.40], [11.9, -1.02], [12.6, -0.86],
]);
const rootXC = makeProfile([
  [BASE_ROOT_TIP, 1.40], [-9.5, 1.16], [-6.5, 0.60], [-3.0, 0.16], [0.0, 0.03], [BASE_ROOT_TOP, 0.02],
]);
const rootZC = makeProfile([
  [BASE_ROOT_TIP, -0.64], [-9.5, -0.58], [-6.5, -0.34], [-3.0, -0.10], [0.0, 0.02], [BASE_ROOT_TOP, 0.08],
]);
const rootAX = makeProfile([
  [BASE_ROOT_TIP, 0.80], [-9.1, 0.98], [-6.5, 1.36], [-3.0, 1.82], [0.0, 2.10], [BASE_ROOT_TOP, 2.06],
]);
const rootAZ = makeProfile([
  [BASE_ROOT_TIP, 0.88], [-9.1, 1.10], [-6.5, 1.54], [-3.0, 2.06], [0.0, 2.38], [BASE_ROOT_TOP, 2.34],
]);

/** 基准上颌中切牙 SDF（cusp > 0 时切端收成尖牙牙尖） */
function anteriorBaseSDF(x, y, z, cusp) {
  // 牙冠正面轮廓（x,y）
  let bf = 1.0;
  if (y < BASE_ROUND) {
    const s = clamp((BASE_ROUND - y) / (BASE_ROUND - BASE_BOT), 0, 1);
    bf = Math.sqrt(Math.max(0, 1 - s * s));
  }
  const yc = clamp(y, 3.0, BASE_TOP);
  const hw = profSideX(yc) * bf;
  const dSide = Math.abs(x) - hw;
  const topX = BASE_TOP - cusp * Math.pow(clamp(Math.abs(x) / 4.1, 0, 1), 1.55);
  const dTop = y - topX;
  const dFront = Math.max(smax(dSide, dTop, 1.30), BASE_BOT - y);

  // 牙冠侧面轮廓（y,z：唇面发育沟 + 舌面）
  const yy = clamp(y, 2.2, BASE_TOP);
  const gx = Math.abs(Math.abs(x) - 0.98);
  const groove = (1 - sstep(0.0, 0.30, gx)) * sstep(4.4, 6.6, y) * (1 - sstep(11.5, 12.6, y));
  const dLab = z - (profLabial(yy) - 0.085 * groove);
  const dLing = profLingual(yy) - z;
  const dSideY = smax(dLab, dLing, 0.85);
  let d = smax(dFront, dSideY, 1.95);

  // 舌侧窝 + 舌隆突
  const fossa = sdEllipsoid(x, y, z, 0, 7.25, -4.35, 2.05, 3.05, 2.20);
  d = smax(d, -fossa, 1.10);
  const cing = sdEllipsoid(x, y, z, 0, 3.75, -2.25, 1.95, 1.32, 1.35);
  d = smin(d, cing, 0.90);

  // 牙根：沿弯曲脊线的椭圆截面扫掠体 + 椭圆弧根尖帽
  let dr;
  if (y <= BASE_ROOT_TIP) {
    dr = BASE_ROOT_TIP - y;
  } else {
    const ry = Math.min(y, BASE_ROOT_TOP);
    const cx = rootXC(ry), cz = rootZC(ry);
    let rx = rootAX(ry), rz = rootAZ(ry);
    if (ry < BASE_ROOT_CAP_START) {
      const s = clamp((BASE_ROOT_CAP_START - ry) / BASE_ROOT_CAP_LEN, 0, 1);
      const f = Math.sqrt(Math.max(0, 1 - s * s));
      rx *= f; rz *= f;
    }
    rx = Math.max(rx, 1e-4); rz = Math.max(rz, 1e-4);
    const dx = (x - cx) / rx, dz = (z - cz) / rz;
    dr = (Math.sqrt(dx * dx + dz * dz) - 1) * Math.min(rx, rz) * 1.06;
    if (y > BASE_ROOT_TOP) dr = smax(dr, y - BASE_ROOT_TOP, 0.5);
  }
  return smin(d, dr, 1.15);
}

/** 生成前牙（切牙 / 尖牙）形状工厂 */
function makeAnteriorShape(cfg) {
  const sx = cfg.sx ?? 1, sz = cfg.sz ?? 1;
  const crownScale = cfg.crownScale ?? 1, rootScale = cfg.rootScale ?? 1;
  const cusp = cfg.cusp ?? 0;
  const top = Y_CEJ + (BASE_TOP - Y_CEJ) * crownScale;
  const tip = Y_CEJ + (BASE_ROOT_TIP - Y_CEJ) * rootScale;
  const invSx = 1 / sx, invSz = 1 / sz;
  const sdf = (x, y, z) => {
    const by = y >= Y_CEJ ? Y_CEJ + (y - Y_CEJ) / crownScale : Y_CEJ + (y - Y_CEJ) / rootScale;
    return anteriorBaseSDF(x * invSx, by, z * invSz, cusp);
  };
  const zone = (y) => (y >= Y_CEJ
    ? clamp((y - Y_CEJ) / (top - Y_CEJ), 0, 1)
    : -clamp((Y_CEJ - y) / (Y_CEJ - tip), 0, 1));
  const bounds = {
    min: [-5.3 * sx - 0.45, tip - 0.55, -5.3 * sz - 0.45],
    max: [5.3 * sx + 0.45, top + 0.55, 5.3 * sz + 0.45],
  };
  return { sdf, zone, bounds, top, tip };
}

/* ========================================================================== */
/*  后牙（前磨牙 / 磨牙）：圆角牙冠 + 牙尖 + 沟 + 1–3 根扫掠根                  */
/* ========================================================================== */
/** 单根扫掠体：从牙颈部到根尖，椭圆截面渐变 + 圆润根尖帽，可侧向弯曲 */
function makeRootSweep(r) {
  const { x0 = 0, z0 = 0, x1 = 0, z1 = 0, yTop = 3.8, yTip, rx, rz, cap = 2.4, curve = 1.3 } = r;
  const len = yTop - yTip;
  const capS = len - cap;
  return (x, y, z) => {
    if (y <= yTip) return Math.sqrt((x - x1) ** 2 + (z - z1) ** 2 + (y - yTip) ** 2);
    const depth = yTop - y;
    if (depth < 0) {
      // 根颈以上（埋入牙冠内）：横向距离 + 垂直抬升，避免远离根部的空间出现假零点
      const dx = (x - x0) / rx, dz = (z - z0) / rz;
      const dLat = (Math.sqrt(dx * dx + dz * dz) - 1) * Math.min(rx, rz) * 1.06;
      return Math.max(dLat, 0) + (y - yTop);
    }
    const t = clamp(depth / len, 0, 1);
    const ct = Math.pow(t, curve);
    const cx = mix(x0, x1, ct), cz = mix(z0, z1, ct);
    let f = 1 - 0.52 * t;
    if (depth > capS) {
      const s = clamp((depth - capS) / cap, 0, 1);
      f *= Math.sqrt(Math.max(0, 1 - s * s));
    }
    const ax = Math.max(rx * f, 1e-4), az = Math.max(rz * f, 1e-4);
    const dx = (x - cx) / ax, dz = (z - cz) / az;
    return (Math.sqrt(dx * dx + dz * dz) - 1) * Math.min(ax, az) * 1.06;
  };
}

function makePosteriorShape(cfg) {
  const { halfX, buc, ling, H, cusps, carvers, roots } = cfg;
  const bodyTop = Y_CEJ + H * 0.78;
  const topLocal = Y_CEJ + H + 0.32;
  const yBot = 2.35, yRound = 3.95;

  // 牙冠水平截面缩放曲线（颈部略收 → 外形高点 → 合面略收）
  const prof = makeProfile([
    [3.0, 0.84], [4.3, 0.93], [bodyTop - 2.2, 0.995], [bodyTop, 0.94],
  ]);

  const rootFns = roots.map(makeRootSweep);
  const tipMin = Math.min(...roots.map((r) => r.yTip));

  function crownSDF(x, y, z) {
    let bf = 1.0;
    if (y < yRound) {
      const s = clamp((yRound - y) / (yRound - yBot), 0, 1);
      bf = Math.sqrt(Math.max(0, 1 - s * s));
    }
    const yc = clamp(y, 3.0, bodyTop);
    const k = prof(yc);
    // 正面轮廓（x,y）
    const dSide = Math.abs(x) - k * halfX * bf;
    const dTop = y - bodyTop;
    const dFront = Math.max(smax(dSide, dTop, 1.55), yBot - y);
    // 侧面轮廓（y,z：颊侧 / 舌侧）
    const yy = clamp(y, 3.0, bodyTop);
    const ky = prof(yy);
    const dLab = z - ky * buc;
    const dLing = -ky * ling - z;
    const dSideY = smax(dLab, dLing, 0.95);
    let d = smax(dFront, dSideY, 1.65);

    // 牙尖 / 边缘嵴
    for (const c of cusps) {
      d = smin(d, sdEllipsoid(x, y, z, c.x, c.y, c.z, c.rx, c.ry, c.rz), 0.72);
    }
    // 中央沟 / 发育沟
    for (const g of carvers) {
      d = smax(d, -sdEllipsoid(x, y, z, g.x, g.y, g.z, g.rx, g.ry, g.rz), 0.40);
    }
    // 牙根
    for (const rf of rootFns) {
      d = smin(d, rf(x, y, z), 0.95);
    }
    return d;
  }

  const zone = (y) => (y >= Y_CEJ
    ? clamp((y - Y_CEJ) / (topLocal - Y_CEJ), 0, 1)
    : -clamp((Y_CEJ - y) / (Y_CEJ - tipMin), 0, 1));
  const bounds = {
    min: [-halfX - 1.45, tipMin - 0.55, -Math.max(buc, ling) - 1.45],
    max: [halfX + 1.45, topLocal + 0.55, Math.max(buc, ling) + 1.45],
  };
  return { sdf: crownSDF, zone, bounds, top: topLocal, tip: tipMin };
}

/** 前磨牙：颊 / 舌两个牙尖 + 中央发育沟 */
function makePremolar(cfg) {
  const { halfX, buc, ling, H, roots } = cfg;
  const yTop = Y_CEJ + H;
  const cusps = [
    { x: 0, y: yTop - 0.95, z: 0.42 * buc, rx: 0.47 * halfX, ry: 1.55, rz: 0.54 * buc },
    { x: 0, y: yTop - 1.30, z: -0.40 * ling, rx: 0.46 * halfX, ry: 1.32, rz: 0.50 * ling },
  ];
  const carvers = [
    { x: 0, y: yTop - 0.06, z: (0.42 * buc - 0.40 * ling) / 2, rx: 0.78 * halfX, ry: 0.92, rz: 0.60 },
  ];
  return makePosteriorShape({ halfX, buc, ling, H, cusps, carvers, roots });
}

/** 磨牙：四牙尖 + 边缘嵴 + 十字发育沟 */
function makeMolar(cfg) {
  const { halfX, buc, ling, H, roots } = cfg;
  const yTop = Y_CEJ + H;
  const cx = 0.46 * halfX;
  const zMid = (0.42 * buc - 0.40 * ling) / 2;
  const avgZ = (buc + ling) / 2;
  const cusps = [
    { x: +cx, y: yTop - 1.05, z: 0.42 * buc, rx: 0.43 * halfX, ry: 1.50, rz: 0.50 * buc },
    { x: -cx, y: yTop - 1.05, z: 0.42 * buc, rx: 0.43 * halfX, ry: 1.50, rz: 0.50 * buc },
    { x: +cx, y: yTop - 1.30, z: -0.40 * ling, rx: 0.44 * halfX, ry: 1.35, rz: 0.48 * ling },
    { x: -cx, y: yTop - 1.30, z: -0.40 * ling, rx: 0.44 * halfX, ry: 1.35, rz: 0.48 * ling },
    // 近远中边缘嵴
    { x: +0.60 * halfX, y: yTop - 0.95, z: zMid, rx: 0.28 * halfX, ry: 0.85, rz: 0.36 * avgZ },
    { x: -0.60 * halfX, y: yTop - 0.95, z: zMid, rx: 0.28 * halfX, ry: 0.85, rz: 0.36 * avgZ },
  ];
  const carvers = [
    // 中央沟（近远中向）
    { x: 0, y: yTop - 0.10, z: zMid, rx: 0.72 * halfX, ry: 0.88, rz: 0.58 },
    // 颊舌向发育沟
    { x: 0, y: yTop - 0.08, z: zMid, rx: 0.55, ry: 0.95, rz: 0.62 * avgZ },
  ];
  return makePosteriorShape({ halfX, buc, ling, H, cusps, carvers, roots });
}

/* ========================================================================== */
/*  Surface Nets 网格提取（按单颗牙局部包围盒采样）                             */
/* ========================================================================== */
function buildMesh(sdf, bounds, cell) {
  const [x0, y0, z0] = bounds.min;
  const [x1, y1, z1] = bounds.max;
  const nx = Math.round((x1 - x0) / cell) + 1;
  const ny = Math.round((y1 - y0) / cell) + 1;
  const nz = Math.round((z1 - z0) / cell) + 1;
  const hx = (x1 - x0) / (nx - 1), hy = (y1 - y0) / (ny - 1), hz = (z1 - z0) / (nz - 1);

  const field = new Float32Array(nx * ny * nz);
  const idx = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) {
    const z = z0 + k * hz;
    for (let j = 0; j < ny; j++) {
      const y = y0 + j * hy;
      for (let i = 0; i < nx; i++) {
        field[idx(i, j, k)] = sdf(x0 + i * hx, y, z);
      }
    }
  }

  const CX = [0, 1, 0, 1, 0, 1, 0, 1];
  const CY = [0, 0, 1, 1, 0, 0, 1, 1];
  const CZ = [0, 0, 0, 0, 1, 1, 1, 1];
  const EDGES = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  const positions = [];
  const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cIdx = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);

  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const v = field[idx(i + CX[c], j + CY[c], k + CZ[c])];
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
        positions.push(x0 + (i + px / cnt) * hx, y0 + (j + py / cnt) * hy, z0 + (k + pz / cnt) * hz);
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
    if (dot >= 0) {
      indices.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    } else {
      indices.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]);
    }
  };

  const getCell = (i, j, k) => cellVert[cIdx(i, j, k)];

  for (let k = 1; k < nz - 1; k++) {
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const v0 = field[idx(i, j, k)];
        const neg0 = v0 < 0;
        // x 棱
        {
          const v1 = field[idx(i + 1, j, k)];
          if (neg0 !== (v1 < 0)) {
            const a = getCell(i, j - 1, k - 1), b = getCell(i, j, k - 1);
            const c = getCell(i, j, k), d = getCell(i, j - 1, k);
            if (a >= 0 && b >= 0 && c >= 0 && d >= 0) {
              tmp[0] = a; tmp[1] = b; tmp[2] = c; tmp[3] = d;
              emitQuad(tmp, 1, 0, 0, neg0);
            }
          }
        }
        // y 棱
        {
          const v1 = field[idx(i, j + 1, k)];
          if (neg0 !== (v1 < 0)) {
            const a = getCell(i - 1, j, k - 1), b = getCell(i - 1, j, k);
            const c = getCell(i, j, k), d = getCell(i, j, k - 1);
            if (a >= 0 && b >= 0 && c >= 0 && d >= 0) {
              tmp[0] = a; tmp[1] = b; tmp[2] = c; tmp[3] = d;
              emitQuad(tmp, 0, 1, 0, neg0);
            }
          }
        }
        // z 棱
        {
          const v1 = field[idx(i, j, k + 1)];
          if (neg0 !== (v1 < 0)) {
            const a = getCell(i - 1, j - 1, k), b = getCell(i, j - 1, k);
            const c = getCell(i, j, k), d = getCell(i - 1, j, k);
            if (a >= 0 && b >= 0 && c >= 0 && d >= 0) {
              tmp[0] = a; tmp[1] = b; tmp[2] = c; tmp[3] = d;
              emitQuad(tmp, 0, 0, 1, neg0);
            }
          }
        }
      }
    }
  }

  return {
    positions: new Float32Array(positions),
    indices: new Uint32Array(indices),
  };
}

/* ========================================================================== */
/*  法线 / 厚度 / AO 烘焙                                                       */
/* ========================================================================== */
const GRAD_EPS = 0.03;

function gradient(x, y, z, sdf, out) {
  const e = GRAD_EPS;
  const a = sdf(x + e, y - e, z - e);
  const b = sdf(x - e, y - e, z + e);
  const c = sdf(x - e, y + e, z - e);
  const d = sdf(x + e, y + e, z + e);
  const inv = 1 / (4 * e);
  out[0] = (a - b - c + d) * inv;
  out[1] = (-a - b + c + d) * inv;
  out[2] = (-a + b - c + d) * inv;
  return out;
}

/** 从内部点沿方向行进，返回离开牙体表面的距离（固定步长 + 二分细化） */
function exitDistance(sdf, x, y, z, dx, dy, dz, maxD) {
  const STEP = 0.08;
  let a = 0.015, b = -1;
  for (let t = 0.015; t <= maxD; t += STEP) {
    const f = sdf(x + dx * t, y + dy * t, z + dz * t);
    if (f > 0) { b = t; break; }
    a = t;
  }
  if (b < 0) return maxD;
  for (let k = 0; k < 8; k++) {
    const m = (a + b) * 0.5;
    if (sdf(x + dx * m, y + dy * m, z + dz * m) < 0) a = m; else b = m;
  }
  return (a + b) * 0.5;
}

/** 沿网格邻接关系对逐顶点标量做 Laplacian 平滑（只保留邻接，不加入环） */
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

function bakeAttributes(positions, indices, sdf) {
  const n = positions.length / 3;
  const normals = new Float32Array(n * 3);
  const thickness = new Float32Array(n);
  const ao = new Float32Array(n);

  const g = [0, 0, 0];
  let tSum = 0, aoSum = 0, tMin = 1e9, tMax = 0, aoMin = 1;

  for (let i = 0; i < n; i++) {
    let x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];

    // ① 沿梯度方向阻尼投影到等值面 + 法线
    for (let it = 0; it < 2; it++) {
      const f = sdf(x, y, z);
      gradient(x, y, z, sdf, g);
      const gl = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]) || 1;
      const step = clamp(f / gl, -0.35, 0.35);
      x -= (g[0] / gl) * step;
      y -= (g[1] / gl) * step;
      z -= (g[2] / gl) * step;
    }
    gradient(x, y, z, sdf, g);
    const gl = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]) || 1;
    const nx = g[0] / gl, ny = g[1] / gl, nz = g[2] / gl;

    positions[i * 3] = x; positions[i * 3 + 1] = y; positions[i * 3 + 2] = z;
    normals[i * 3] = nx; normals[i * 3 + 1] = ny; normals[i * 3 + 2] = nz;

    // ② 厚度：min(内法线弦长, 唇舌向截面宽度)；起点沿内法线进入 eps
    const eps = 0.06;
    const sx = x - nx * eps, sy = y - ny * eps, sz = z - nz * eps;
    const thickN = eps + exitDistance(sdf, sx, sy, sz, -nx, -ny, -nz, 15);
    const thickZ = exitDistance(sdf, sx, sy, sz, 0, 0, 1, 8.5) + exitDistance(sdf, sx, sy, sz, 0, 0, -1, 8.5);
    const thick = clamp(smin(thickN, thickZ, 0.9), 0.4, 20);
    thickness[i] = thick;
    tSum += thick; tMin = Math.min(tMin, thick); tMax = Math.max(tMax, thick);

    // ③ SDF 环境遮蔽
    let occ = 0, w = 1, wsum = 0;
    const AO_D = [0.35, 0.9, 1.8, 3.1, 5.0];
    for (const s of AO_D) {
      const d = sdf(x + nx * s, y + ny * s, z + nz * s) / gl * 0.78;
      occ += Math.max(0, 1 - d / s) * w;
      wsum += w;
      w *= 0.62;
    }
    const aoV = clamp(1 - 0.62 * (occ / wsum), 0.3, 1);
    ao[i] = aoV;
    aoSum += aoV; aoMin = Math.min(aoMin, aoV);
  }

  // 厚度沿邻接做 2 次 Laplacian 平滑
  if (indices.length) {
    const sm = smoothScalar(thickness, indices, n, 2, 0.5);
    thickness.set(sm);
    tMin = 1e9; tMax = 0; tSum = 0;
    for (let i = 0; i < n; i++) { const v = thickness[i]; tSum += v; tMin = Math.min(tMin, v); tMax = Math.max(tMax, v); }
  }
  return { normals, thickness, ao, stats: { tMin, tMax, tAvg: tSum / n, aoMin, aoAvg: aoSum / n } };
}

/* ========================================================================== */
/*  牙位定义（上颌 7 + 下颌 7，每侧各一套）                                     */
/* ========================================================================== */
const antWidth = (sx) => 8.68 * sx;

function premolarRoots(halfX, buc, ling, len, twoRoots) {
  const avgZ = (buc + ling) / 2;
  if (!twoRoots) {
    return [{
      x0: 0, z0: 0.12, x1: 0, z1: -0.18, yTip: Y_CEJ - len,
      rx: 0.62 * halfX, rz: 0.60 * avgZ,
    }];
  }
  return [
    { x0: 0.05, z0: 0.30 * buc, x1: 0.20, z1: 0.30 * buc + 0.75, yTip: Y_CEJ - len, rx: 0.40 * halfX, rz: 0.38 * avgZ },
    { x0: -0.05, z0: -0.30 * ling, x1: -0.20, z1: -0.30 * ling - 0.55, yTip: Y_CEJ - len * 0.96, rx: 0.38 * halfX, rz: 0.36 * avgZ },
  ];
}

function molarRoots(halfX, buc, ling, len, upper) {
  const avgZ = (buc + ling) / 2;
  if (upper) {
    // 上颌磨牙：近中颊根 + 远中颊根 + 腭根
    return [
      { x0: 0.42 * halfX, z0: 0.32 * buc, x1: 0.42 * halfX + 0.85, z1: 0.32 * buc + 0.65, yTip: Y_CEJ - len, rx: 0.36 * halfX, rz: 0.34 * avgZ },
      { x0: -0.42 * halfX, z0: 0.32 * buc, x1: -0.42 * halfX - 0.85, z1: 0.32 * buc + 0.65, yTip: Y_CEJ - len * 0.96, rx: 0.36 * halfX, rz: 0.34 * avgZ },
      { x0: 0, z0: -0.34 * ling, x1: 0, z1: -0.34 * ling - 0.95, yTip: Y_CEJ - len * 1.06, rx: 0.42 * halfX, rz: 0.36 * avgZ },
    ];
  }
  // 下颌磨牙：近中根 + 远中根（颊舌向宽、近远中向扁）
  return [
    { x0: 0.42 * halfX, z0: 0.04, x1: 0.42 * halfX + 0.50, z1: 0.12, yTip: Y_CEJ - len, rx: 0.33 * halfX, rz: 0.46 * avgZ },
    { x0: -0.42 * halfX, z0: 0.04, x1: -0.42 * halfX - 0.50, z1: 0.12, yTip: Y_CEJ - len * 0.96, rx: 0.35 * halfX, rz: 0.46 * avgZ },
  ];
}

const ARCH_UPPER = {
  label: 'upper', A: 26, B: 39.5, p: 3.45, zFront: 15.0, midGap: 0.36, gap: 0.30, flip: true,
  teeth: [
    { label: 'U1', width: antWidth(0.93), edgeY: -0.85, tilt: 0.135, cell: 0.31,
      shape: makeAnteriorShape({ sx: 0.93, sz: 0.95, crownScale: 1.00, rootScale: 0.46, cusp: 0.0 }) },
    { label: 'U2', width: antWidth(0.70), edgeY: -0.45, tilt: 0.150, cell: 0.31,
      shape: makeAnteriorShape({ sx: 0.70, sz: 0.84, crownScale: 0.88, rootScale: 0.45, cusp: 0.55 }) },
    { label: 'U3', width: antWidth(0.84), edgeY: -1.25, tilt: 0.100, cell: 0.31,
      shape: makeAnteriorShape({ sx: 0.84, sz: 1.02, crownScale: 1.00, rootScale: 0.55, cusp: 2.7 }) },
    { label: 'U4', width: 6.8, edgeY: -0.28, tilt: 0.06, cell: 0.38,
      shape: makePremolar({ halfX: 3.4, buc: 4.5, ling: 4.1, H: 8.3, roots: premolarRoots(3.4, 4.5, 4.1, 5.4, true) }) },
    { label: 'U5', width: 6.3, edgeY: -0.22, tilt: 0.06, cell: 0.38,
      shape: makePremolar({ halfX: 3.15, buc: 4.4, ling: 4.0, H: 7.8, roots: premolarRoots(3.15, 4.4, 4.0, 5.2, false) }) },
    { label: 'U6', width: 9.45, edgeY: -0.30, tilt: 0.07, cell: 0.44,
      shape: makeMolar({ halfX: 4.75, buc: 5.5, ling: 5.1, H: 7.3, roots: molarRoots(4.75, 5.5, 5.1, 5.2, true) }) },
    { label: 'U7', width: 8.45, edgeY: -0.22, tilt: 0.07, cell: 0.44,
      shape: makeMolar({ halfX: 4.25, buc: 5.1, ling: 4.8, H: 6.8, roots: molarRoots(4.25, 5.1, 4.8, 4.9, true) }) },
  ],
};

const ARCH_LOWER = {
  label: 'lower', A: 24, B: 38.5, p: 3.4, zFront: 12.5, midGap: 0.32, gap: 0.30, flip: false,
  teeth: [
    { label: 'L1', width: antWidth(0.60), edgeY: 0.32, tilt: 0.035, cell: 0.31,
      shape: makeAnteriorShape({ sx: 0.60, sz: 0.74, crownScale: 0.86, rootScale: 0.46, cusp: 0.16 }) },
    { label: 'L2', width: antWidth(0.67), edgeY: 0.40, tilt: 0.035, cell: 0.31,
      shape: makeAnteriorShape({ sx: 0.67, sz: 0.79, crownScale: 0.88, rootScale: 0.46, cusp: 0.28 }) },
    { label: 'L3', width: antWidth(0.78), edgeY: 0.88, tilt: 0.050, cell: 0.31,
      shape: makeAnteriorShape({ sx: 0.78, sz: 0.92, crownScale: 0.93, rootScale: 0.52, cusp: 2.1 }) },
    { label: 'L4', width: 6.5, edgeY: 0.28, tilt: -0.015, cell: 0.38,
      shape: makePremolar({ halfX: 3.25, buc: 4.1, ling: 3.9, H: 8.0, roots: premolarRoots(3.25, 4.1, 3.9, 5.2, false) }) },
    { label: 'L5', width: 6.9, edgeY: 0.26, tilt: -0.015, cell: 0.38,
      shape: makePremolar({ halfX: 3.45, buc: 4.3, ling: 4.05, H: 7.6, roots: premolarRoots(3.45, 4.3, 4.05, 5.2, false) }) },
    { label: 'L6', width: 10.35, edgeY: 0.28, tilt: -0.02, cell: 0.44,
      shape: makeMolar({ halfX: 5.2, buc: 5.2, ling: 5.0, H: 7.1, roots: molarRoots(5.2, 5.2, 5.0, 5.0, false) }) },
    { label: 'L7', width: 9.55, edgeY: 0.24, tilt: -0.02, cell: 0.44,
      shape: makeMolar({ halfX: 4.8, buc: 4.9, ling: 4.75, H: 6.7, roots: molarRoots(4.8, 4.9, 4.75, 4.8, false) }) },
  ],
};

/* ========================================================================== */
/*  牙弓曲线与牙位排布                                                         */
/* ========================================================================== */
/** 超椭圆牙弓曲线（x = A·sin^(2/p)，z = zFront − B + B·cos^(2/p)），按弧长定位 */
function makeArchCurve({ A, B, p, zFront }) {
  const zc = zFront - B;
  const N = 2400;
  const xs = new Float64Array(N + 1), zs = new Float64Array(N + 1), ss = new Float64Array(N + 1);
  let s = 0, px = 0, pz = zFront;
  for (let i = 0; i <= N; i++) {
    const t = (Math.PI / 2) * (i / N);
    const x = A * Math.pow(Math.sin(t), 2 / p);
    const z = zc + B * Math.pow(Math.cos(t), 2 / p);
    if (i > 0) s += Math.hypot(x - px, z - pz);
    xs[i] = x; zs[i] = z; ss[i] = s; px = x; pz = z;
  }
  return {
    total: s,
    place(dist) {
      let lo = 0, hi = N;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (ss[m] <= dist) lo = m; else hi = m;
      }
      const f = clamp((dist - ss[lo]) / Math.max(ss[hi] - ss[lo], 1e-9), 0, 1);
      const x = mix(xs[lo], xs[hi], f);
      const z = mix(zs[lo], zs[hi], f);
      const zRel = Math.max(z - zc, 1e-4);
      const gx = x > 1e-6 ? Math.pow(x / A, p - 1) / A : 0;
      const gz = Math.pow(zRel / B, p - 1) / B;
      const gl = Math.hypot(gx, gz) || 1;
      return { x, z, phi: Math.atan2(gx / gl, gz / gl) };
    },
  };
}

/** 刚体旋转：先绕 x 轴倾斜（牙冠唇倾），上颌再 180° 翻转（牙冠朝下），最后绕 y 轴贴合牙弓切向 */
function makeRigid(phi, tilt, flip) {
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const cp = Math.cos(phi), sp = Math.sin(phi);
  return (x, y, z) => {
    let ax = x, ay = y * ct - z * st, az = y * st + z * ct;
    if (flip) { ax = -ax; ay = -ay; }
    return [ax * cp + az * sp, ay, -ax * sp + az * cp];
  };
}

function planArch(arch, rng) {
  const curve = makeArchCurve(arch);
  const placed = [];
  let info = '';
  for (const side of [1, -1]) {
    let s = arch.midGap / 2;
    for (const spec of arch.teeth) {
      const sMid = s + spec.width / 2;
      const at = curve.place(sMid);
      const jRot = (rng() - 0.5) * 0.045;
      const jTilt = (rng() - 0.5) * 0.020;
      const jY = (rng() - 0.5) * 0.16;
      const jX = (rng() - 0.5) * 0.10;
      const phi = side * (at.phi + jRot);
      const tilt = spec.tilt + jTilt;
      const R = makeRigid(phi, tilt, arch.flip);
      const relTop = R(0, spec.shape.top, 0);
      const relCej = R(0, Y_CEJ, 0);
      const edgeY = spec.edgeY + jY;
      const target = [side * (at.x + jX), 0, at.z];
      target[1] = edgeY - (relTop[1] - relCej[1]);
      const T = [target[0] - relCej[0], target[1] - relCej[1], target[2] - relCej[2]];
      placed.push({ label: spec.label, side, spec, R, T });
      s += spec.width + arch.gap;
    }
    if (side === 1) info = `distal s=${(s - arch.gap).toFixed(1)} / curve ${curve.total.toFixed(1)}`;
  }
  console.log(`[layout] ${arch.label}: ${info}`);
  return placed;
}


/* ========================================================================== */
/*  牙龈（程序化）：沿牙弓的圆角壳体，挖出牙槽窝                               */
/* ========================================================================== */
function distPointPolyline2D(x, z, pts) {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
    const abx = bx - ax, abz = bz - az;
    const t = clamp(((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz + 1e-9), 0, 1);
    const dx = x - (ax + abx * t), dz = z - (az + abz * t);
    const d = Math.hypot(dx, dz);
    if (d < best) best = d;
  }
  return best;
}

function buildArchPolyline(arch, samples = 220) {
  // full arch polyline including both sides (x mirrored)
  const curve = makeArchCurve(arch);
  const ptsR = [];
  for (let i = 0; i <= samples; i++) {
    const d = (curve.total * i) / samples;
    const p = curve.place(d);
    ptsR.push([p.x, p.z]);
  }
  // build left-to-right polyline
  const pts = [];
  for (let i = ptsR.length - 1; i >= 1; i--) pts.push([-ptsR[i][0], ptsR[i][1]]);
  for (let i = 0; i < ptsR.length; i++) pts.push([ptsR[i][0], ptsR[i][1]]);
  return pts;
}

function makeGumSDF(arch, placed) {
  const poly = buildArchPolyline(arch, 240);
  // gums: upper (flip=true) sits above CEJ (larger y) wrapping roots; lower sits below.
  const isUpper = !!arch.flip;
  let yCejMin = 1e9, yCejMax = -1e9, yTipMin = 1e9, yTipMax = -1e9;
  for (const t of placed) {
    const cej = t.R(0, Y_CEJ, 0); const tip = t.R(0, t.spec.shape.tip, 0);
    const cejY = cej[1] + t.T[1];
    const tipY = tip[1] + t.T[1];
    yCejMin = Math.min(yCejMin, cejY); yCejMax = Math.max(yCejMax, cejY);
    yTipMin = Math.min(yTipMin, tipY); yTipMax = Math.max(yTipMax, tipY);
  }
  // upper: roots extend to +y (tipY larger), crown toward -y. gum covers from just below CEJ to beyond tips.
  // lower: roots extend to -y (tipY smaller). gum covers from just above CEJ down to beyond tips.
  let y0, y1, ySeal;
  if (isUpper) {
    ySeal = yCejMin - 1.2;            // gingival margin level (toward crown)
    y0 = ySeal - 0.6;
    y1 = yTipMax + 2.2;               // above root tips
  } else {
    ySeal = yCejMax + 1.2;
    y0 = yTipMin - 2.2;
    y1 = ySeal + 0.6;
  }

  const halfW = isUpper ? 7.8 : 7.2;
  const outerRound = 2.6;

  // precompute socket info in world coords
  const sockets = placed.map((t) => {
    const cejW = t.R(0, Y_CEJ, 0);
    const cx = t.T[0] + cejW[0];
    const cz = t.T[2] + cejW[2];
    const cy = t.T[1] + cejW[1];
    const zAxis = t.R(0, 0, 1);
    const xAxis = t.R(1, 0, 0);
    const b = t.spec.shape.bounds;
    const rx = (b.max[0] - b.min[0]) * 0.285;
    const rz = (b.max[2] - b.min[2]) * 0.265;
    return { cx, cy, cz, rx, rz, zAxis, xAxis, tipY: t.T[1] + t.R(0, t.spec.shape.tip, 0)[1] };
  });

  const sdf = (x, y, z) => {
    const dLine = distPointPolyline2D(x, z, poly);
    let dPlan = dLine - halfW;

    // Scalloped gingival margin: papilla rises between teeth, dips at tooth center.
    let margin = ySeal;
    let papilla = 0;
    for (let i = 0; i < sockets.length; i++) {
      const s = sockets[i];
      const dx = x - s.cx, dz = z - s.cz;
      const lx = dx * s.xAxis[0] + dz * s.xAxis[2];
      const lz = dx * s.zAxis[0] + dz * s.zAxis[2];
      const nx = lx / (s.rx + 0.9);
      const nz = lz / (s.rz + 0.9);
      // dip at tooth center (scallop), rise between teeth
      const g = Math.exp(-(nx * nx) * 1.1 - (nz * nz) * 0.9);
      if (isUpper) margin = Math.min(margin, ySeal - 1.25 * g); // dip downward toward crown at tooth center
      else margin = Math.max(margin, ySeal + 1.25 * g);          // dip upward toward crown
      // papilla bump between adjacent teeth (approx via side lobes)
      const side = Math.exp(-(Math.abs(nx) - 1.05) * (Math.abs(nx) - 1.05) * 2.2 - nz * nz * 1.2);
      papilla = Math.max(papilla, side);
    }
    if (isUpper) margin += papilla * 0.9; else margin -= papilla * 0.9;

    let dy;
    if (isUpper) {
      const dBelow = margin - y; // outside below scalloped margin
      const dAbove = y - y1;
      dy = Math.max(dBelow, dAbove);
    } else {
      const dAbove = y - margin;
      const dBelow = y0 - y;
      dy = Math.max(dAbove, dBelow);
    }

    const ox = Math.max(dPlan, 0);
    const oy = Math.max(dy, 0);
    let d = Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(dPlan, dy), 0);
    d -= outerRound;

    // subtle buccal bulge (root eminence) / palatal body
    // (kept mild to avoid self-intersections)

    // carve tooth sockets
    for (let i = 0; i < sockets.length; i++) {
      const s = sockets[i];
      const dx = x - s.cx, dz = z - s.cz;
      const lx = dx * s.xAxis[0] + dz * s.xAxis[2];
      const lz = dx * s.zAxis[0] + dz * s.zAxis[2];
      const ex = lx / (s.rx + 0.45);
      const ez = lz / (s.rz + 0.60);
      const dSock = (Math.sqrt(ex * ex + ez * ez) - 1.0) * Math.min(s.rx + 0.45, s.rz + 0.60);
      let dSockY;
      if (isUpper) dSockY = (s.cy - 0.9) - y;
      else dSockY = y - (s.cy + 0.9);
      const dSock3 = Math.max(dSock, dSockY);
      d = Math.max(d, -dSock3);
    }

    // upper palate vault (thin shell) to read as a real mouth
    if (isUpper) {
      const px = x / 18.0;
      const pz = (z + 8.0) / 18.0;
      const pal = (px * px + pz * pz);
      const palY = y1 - 1.8 - 5.5 * (1.0 - clamp(pal, 0, 1));
      const dPal = Math.abs(y - palY) - 1.6; // thin shell
      const dPalRim = pal - 1.0;
      const dPalate = Math.max(dPal, dPalRim);
      // only keep palate inside arch interior
      d = Math.min(d, dPalate);
    }
    return d;
  };

  // bounds
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of poly) { if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0]; if (p[1] < minZ) minZ = p[1]; if (p[1] > maxZ) maxZ = p[1]; }
  const bounds = {
    min: [minX - halfW - 3.5, y0 - 1.0, minZ - halfW - 3.5],
    max: [maxX + halfW + 3.5, y1 + 1.0, maxZ + halfW + 3.5],
  };
  return { sdf, bounds, isUpper, ySeal, y0, y1 };
}

function buildGumMesh(arch, placed, cell) {
  const g = makeGumSDF(arch, placed);
  const { positions, indices } = buildMesh(g.sdf, g.bounds, cell);
  const n = positions.length / 3;
  // normals by gradient
  const normals = new Float32Array(n * 3);
  const ao = new Float32Array(n);
  const thickness = new Float32Array(n);
  const zone = new Float32Array(n);
  const gv = [0,0,0];
  let aoSum=0;
  for (let i=0;i<n;i++){
    let x=positions[i*3], y=positions[i*3+1], z=positions[i*3+2];
    for(let it=0;it<2;it++){
      const f=g.sdf(x,y,z);
      gradient(x,y,z,g.sdf,gv);
      const gl=Math.sqrt(gv[0]*gv[0]+gv[1]*gv[1]+gv[2]*gv[2])||1;
      const step = clamp(f/gl, -0.35, 0.35);
      x-= (gv[0]/gl)*step; y-=(gv[1]/gl)*step; z-=(gv[2]/gl)*step;
    }
    gradient(x,y,z,g.sdf,gv);
    const gl=Math.sqrt(gv[0]*gv[0]+gv[1]*gv[1]+gv[2]*gv[2])||1;
    const nx=gv[0]/gl, ny=gv[1]/gl, nz=gv[2]/gl;
    positions[i*3]=x; positions[i*3+1]=y; positions[i*3+2]=z;
    normals[i*3]=nx; normals[i*3+1]=ny; normals[i*3+2]=nz;
    // simple AO
    let occ=0,w=1,wsum=0; const AO_D=[0.4,1.0,2.0,3.5,5.5];
    for(const s of AO_D){ const d=g.sdf(x+nx*s,y+ny*s,z+nz*s)/gl*0.75; occ+=Math.max(0,1-d/s)*w; wsum+=w; w*=0.6; }
    const aoV = clamp(1 - 0.55*(occ/wsum), 0.35, 1);
    ao[i]=aoV; aoSum+=aoV;
    // thickness: distance inward until exit (gum is fairly thin shell-ish in places)
    const eps=0.06; const sx=x-nx*eps, sy=y-ny*eps, sz=z-nz*eps;
    thickness[i]=clamp(eps + exitDistance(g.sdf,sx,sy,sz,-nx,-ny,-nz,18), 0.6, 20);
    // zone sentinel for gum
    // encode upper/lower gum via zone: -2.0 upper gum, -3.0 lower gum (both < -1.5 => gum)
    zone[i] = g.isUpper ? -2.0 : -3.0;
  }
  console.log(`[gum] ${arch.label}: ${n.toLocaleString()} verts · ${(indices.length/3).toLocaleString()} tris · ao avg ${(aoSum/n).toFixed(2)}`);
  return { positions, indices, normals, ao, thickness, zone };
}
/* ========================================================================== */
/*  主流程                                                                     */
/* ========================================================================== */
const Y_OFFSET = 0;

function main() {
  const tStart = Date.now();
  const rng = mulberry32(20261228);
  const upperPlaced = planArch(ARCH_UPPER, rng);
  const lowerPlaced = planArch(ARCH_LOWER, rng);
  const plan = [...upperPlaced, ...lowerPlaced];
  console.log(`[build] ${plan.length} teeth · cell 0.31–0.44 mm`);

  const P = [], Nrm = [], Th = [], Ao = [], Zn = [], Idx = [];
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  let tMinAll = 1e9, tMaxAll = 0, tSumAll = 0, aoMinAll = 1, aoSumAll = 0;

  for (let ti = 0; ti < plan.length; ti++) {
    const { label, side, spec, R, T } = plan[ti];
    const shape = spec.shape;
    const t0 = Date.now();
    const { positions, indices } = buildMesh(shape.sdf, shape.bounds, spec.cell);
    const { normals, thickness, ao, stats } = bakeAttributes(positions, indices, shape.sdf);
    const n = positions.length / 3;
    const base = P.length / 3;

    for (let i = 0; i < n; i++) {
      const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
      const w = R(x, y, z);
      const wx = w[0] + T[0], wy = w[1] + T[1], wz = w[2] + T[2];
      P.push(wx, wy, wz);
      const nv = R(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
      Nrm.push(nv[0], nv[1], nv[2]);
      Th.push(thickness[i]);
      Ao.push(ao[i]);
      Zn.push(shape.zone(y));
      if (wx < mn[0]) mn[0] = wx; if (wx > mx[0]) mx[0] = wx;
      if (wy < mn[1]) mn[1] = wy; if (wy > mx[1]) mx[1] = wy;
      if (wz < mn[2]) mn[2] = wz; if (wz > mx[2]) mx[2] = wz;
    }
    for (let k = 0; k < indices.length; k++) Idx.push(base + indices[k]);

    tMinAll = Math.min(tMinAll, stats.tMin); tMaxAll = Math.max(tMaxAll, stats.tMax);
    tSumAll += stats.tAvg * n; aoMinAll = Math.min(aoMinAll, stats.aoMin); aoSumAll += stats.aoAvg * n;
    console.log(`[tooth ${String(ti + 1).padStart(2)}] ${label}${side > 0 ? 'R' : 'L'}  verts ${n.toLocaleString().padStart(6)}  tris ${(indices.length / 3).toLocaleString().padStart(6)}  thick ${stats.tMin.toFixed(2)}–${stats.tMax.toFixed(2)}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }

  // 牙龈（上/下各一块）
  for (const [arch, placed, cell] of [[ARCH_UPPER, upperPlaced, 0.65], [ARCH_LOWER, lowerPlaced, 0.65]]) {
    const t0 = Date.now();
    const g = buildGumMesh(arch, placed, cell);
    const n = g.positions.length / 3;
    const base = P.length / 3;
    for (let i = 0; i < n; i++) {
      const wx = g.positions[i * 3], wy = g.positions[i * 3 + 1], wz = g.positions[i * 3 + 2];
      P.push(wx, wy, wz);
      Nrm.push(g.normals[i * 3], g.normals[i * 3 + 1], g.normals[i * 3 + 2]);
      Th.push(g.thickness[i]); Ao.push(g.ao[i]); Zn.push(g.zone[i]);
      if (wx < mn[0]) mn[0] = wx; if (wx > mx[0]) mx[0] = wx;
      if (wy < mn[1]) mn[1] = wy; if (wy > mx[1]) mx[1] = wy;
      if (wz < mn[2]) mn[2] = wz; if (wz > mx[2]) mx[2] = wz;
    }
    for (let k = 0; k < g.indices.length; k++) Idx.push(base + g.indices[k]);
    console.log(`[gum  ${arch.label}] merged in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }

  const vertexCount = P.length / 3;
  const indexCount = Idx.length;
  console.log(`[mesh] total ${vertexCount.toLocaleString()} verts · ${(indexCount / 3).toLocaleString()} tris`);
  console.log(`[bbox] x ${mn[0].toFixed(2)}..${mx[0].toFixed(2)} · y ${mn[1].toFixed(2)}..${mx[1].toFixed(2)} · z ${mn[2].toFixed(2)}..${mx[2].toFixed(2)}`);
  console.log(`[bake] thickness mm: min ${tMinAll.toFixed(2)} · avg ${(tSumAll / vertexCount).toFixed(2)} · max ${tMaxAll.toFixed(2)} · ao min ${aoMinAll.toFixed(2)} avg ${(aoSumAll / vertexCount).toFixed(2)}`);

  /* ---- 二进制布局（小端） ------------------------------------------------
   * 0   uint32 magic  = 0x544f4f54 ('TOOT')
   * 4   uint32 version = 2
   * 8   uint32 vertexCount
   * 12  uint32 indexCount
   * 16  float32[9] × vertexCount:
   *       0..2 position xyz (mm, 世界坐标，y 已居中偏移 Y_OFFSET)
   *       3..5 normal xyz
   *       6    thickness (mm)
   *       7    ao (0..1)
   *       8    zone：>=0 牙冠高度参数（0 颈缘 → 1 切端/牙尖）；<0 牙根深度参数（0 → -1 根尖）
   *     uint32[indexCount] indices
   * ------------------------------------------------------------------------ */
  const headerBytes = 16;
  const vertexFloats = 9;
  const bytes = headerBytes + vertexCount * vertexFloats * 4 + indexCount * 4;
  const buf = new ArrayBuffer(bytes);
  const dv = new DataView(buf);
  dv.setUint32(0, 0x544f4f54, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, vertexCount, true);
  dv.setUint32(12, indexCount, true);

  let off = headerBytes;
  const f32 = new Float32Array(buf, off, vertexCount * vertexFloats);
  for (let i = 0; i < vertexCount; i++) {
    const o = i * vertexFloats;
    f32[o] = P[i * 3]; f32[o + 1] = P[i * 3 + 1] + Y_OFFSET; f32[o + 2] = P[i * 3 + 2];
    f32[o + 3] = Nrm[i * 3]; f32[o + 4] = Nrm[i * 3 + 1]; f32[o + 5] = Nrm[i * 3 + 2];
    f32[o + 6] = Th[i];
    f32[o + 7] = Ao[i];
    f32[o + 8] = Zn[i];
  }
  off += vertexCount * vertexFloats * 4;
  new Uint32Array(buf, off, indexCount).set(Idx);

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, new Uint8Array(buf));
  console.log(`[out] ${OUT_FILE} · ${(bytes / 1024).toFixed(0)} KB · ${((Date.now() - tStart) / 1000).toFixed(1)}s`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

export {
  anteriorBaseSDF, makeAnteriorShape, makePosteriorShape, makePremolar, makeMolar,
  makeArchCurve, buildMesh, bakeAttributes, ARCH_UPPER, ARCH_LOWER, planArch,
};
