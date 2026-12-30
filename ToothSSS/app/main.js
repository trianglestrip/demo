/**
 * main.js — Tooth SSS 交互主程序
 *
 *  · 加载 assets/teeth.bin（Tooth-mode 扫描重建的上下牙列 + 牙龈，SDF → Surface Nets 离线烘焙：位置/法线/顶点色/厚度/AO）
 *  · WebGL2 多通道管线：光照 / 数据 / 属性 三个几何 Pass → 可分离 SSS 模糊 → 合成
 *  · OrbitControls 轨道相机 + 程序化影棚灯光 + 背光透射灯（相机相对，始终位于牙列后方）
 *  · 参数面板、视角模式切换、预设、URL 参数深链、快捷键
 */
import * as THREE from 'three';
import { OrbitControls } from '../vendor/addons/controls/OrbitControls.js';
import {
  GEOM_VERT, LIGHT_FRAG, DATA_FRAG, ATTR_FRAG,
  FS_VERT, BLUR_FRAG, COMPOSITE_FRAG,
} from './shaders.js';

const DEG = Math.PI / 180;
const clamp = (x, a, b) => Math.min(Math.max(x, a), b);

/* ========================================================================== */
/*  预设与参数                                                                 */
/* ========================================================================== */
const PRESETS = {
  natural: {
    label: '自然牙釉质',
    colCervical: '#e9dbc2', colBody: '#f6f1e6', colIncisal: '#d5e6f2', colRoot: '#dbc4a2',
    cool: 0.86, transTint: '#ffedcd', absorb: [0.10, 0.30, 0.64], opal: 0.36,
  },
  warm: {
    label: '暖黄牙本质',
    colCervical: '#e0bd88', colBody: '#f0dbb2', colIncisal: '#ecd0a0', colRoot: '#cca274',
    cool: 0.28, transTint: '#ffdfb0', absorb: [0.085, 0.27, 0.60], opal: 0.24,
  },
  cool: {
    label: '冷白美白',
    colCervical: '#ece2d2', colBody: '#faf6ef', colIncisal: '#d2e6f4', colRoot: '#d9c6aa',
    cool: 0.98, transTint: '#fff0d8', absorb: [0.115, 0.32, 0.62], opal: 0.40,
  },
};

const VIEW_MODES = [
  {
    id: 'final', label: '成片', name: '成片 · 完整管线',
    desc: '屏幕空间扩散让光从受光面渗入暗部；背光穿过牙体后按厚度衰减，从切缘与薄壁透出通透光，牙龈薄缘红润透光。',
    stages: [1, 1, 1, 1],
  },
  {
    id: 'raw', label: '关闭 SSS', name: '对照 · 关闭 SSS',
    desc: '关闭次表面散射与背光透射，仅保留直接光照、环境光与表面高光，用于对比。',
    stages: [1, 0, 0, 1],
  },
  {
    id: 'scatter', label: '散射缓冲', name: '散射缓冲 · SSS 模糊结果',
    desc: '高斯扩散后的辐照度（暖色温映射）：R / G / B 扩散半径不同，光从受光面向暗部渗透并偏向暖色。',
    stages: [1, 1, 0, 0],
  },
  {
    id: 'thickness', label: '厚度图', name: '厚度图 · 局部厚度（mm）',
    desc: '离线烘焙的局部厚度：沿内法线穿越实体的弦长。越薄处越易透光——牙冠切端最薄（亮暖色），牙龈与厚牙体呈深色。',
    stages: [0, 0, 0, 0],
  },
];

const STAGE_LABELS = ['辐照度', 'SSS 扩散', '透射 / 清漆', '成片'];

const PARAM_DEFAULTS = {
  view: 'final',
  preset: 'natural',
  // 次表面散射
  sss: 0.9,
  radius: 1.25,
  chroma: 0.75,
  trans: 1.8,
  // 材质（预设字段也会写入这里）
  colCervical: PRESETS.natural.colCervical,
  colBody: PRESETS.natural.colBody,
  colIncisal: PRESETS.natural.colIncisal,
  colRoot: PRESETS.natural.colRoot,
  cool: PRESETS.natural.cool,
  transTint: PRESETS.natural.transTint,
  absorb: PRESETS.natural.absorb.slice(),
  opal: PRESETS.natural.opal,
  gloss: 1.0,
  rough: 0.16,
  // 灯光 / 相机
  keyAz: 0,
  back: 1.8,
  backAz: 26,
  backEl: 9,
  exposure: 0.9,
  autoRotate: true,
  backAuto: true,
};

const params = {
  ...PARAM_DEFAULTS,
  absorb: PARAM_DEFAULTS.absorb.slice(),
};

/* ========================================================================== */
/*  URL 参数（深链 / 截图测试）                                                 */
/* ========================================================================== */
const qs = new URLSearchParams(location.search);
const qNum = (key, fallback) => {
  if (!qs.has(key)) return fallback;
  const v = Number(qs.get(key));
  return Number.isFinite(v) ? v : fallback;
};
const qBool = (key, fallback) => {
  if (!qs.has(key)) return fallback;
  const v = (qs.get(key) || '').toLowerCase();
  return !(v === '0' || v === 'false' || v === 'off');
};

const VIEW_DEFAULTS = { rot: -10, yaw: 12, pitch: 5, dist: 62 };

const runtime = {
  rot: qNum('rot', VIEW_DEFAULTS.rot) * DEG,
  yaw: qNum('yaw', VIEW_DEFAULTS.yaw) * DEG,
  pitch: qNum('pitch', VIEW_DEFAULTS.pitch) * DEG,
  dist: qs.has('dist') ? qNum('dist', VIEW_DEFAULTS.dist) : null, // null = 按视口自动取景
  paused: qBool('paused', false),
  time: qNum('t', 0),
  scale: clamp(qNum('scale', 1), 0.5, 1.5),
  ui: qBool('ui', true),
  panel: qs.has('panel') ? qBool('panel', true) : null,
  msaa: clamp(Math.round(qNum('msaa', 4)), 0, 8),
  debug: qs.get('debug') || '',
};

(function applyQueryParams() {
  const numKeys = ['sss', 'radius', 'chroma', 'trans', 'gloss', 'rough', 'cool', 'keyAz', 'back', 'backAz', 'backEl', 'exposure'];
  for (const k of numKeys) {
    if (qs.has(k)) {
      const v = Number(qs.get(k));
      if (Number.isFinite(v)) params[k] = v;
    }
  }
  if (qs.has('view')) {
    const v = qs.get('view');
    const byId = VIEW_MODES.find((m) => m.id === v);
    if (byId) params.view = byId.id;
    else if (['0', '1', '2', '3'].includes(v)) params.view = VIEW_MODES[Number(v)].id;
  }
  if (qs.has('preset') && PRESETS[qs.get('preset')]) {
    params.preset = qs.get('preset');
    applyPresetFields(params.preset);
  }
  // preset 之后允许单独覆盖 cool 等（上方已写入，这里以显式参数优先）
  if (qs.has('cool')) params.cool = clamp(qNum('cool', params.cool), 0, 1);
  if (qs.has('sway')) params.backAuto = qBool('sway', true);
  if (qs.has('spin')) params.autoRotate = qBool('spin', true);
})();

function applyPresetFields(id) {
  const p = PRESETS[id];
  if (!p) return;
  params.colCervical = p.colCervical;
  params.colBody = p.colBody;
  params.colIncisal = p.colIncisal;
  params.colRoot = p.colRoot;
  params.cool = p.cool;
  params.transTint = p.transTint;
  params.absorb = p.absorb.slice();
  params.opal = p.opal;
}

/* ========================================================================== */
/*  DOM 引用                                                                   */
/* ========================================================================== */
const $ = (sel) => document.querySelector(sel);
const canvas = $('#gl');
const panelBody = $('#panel-body');
const panelEl = $('#panel');
const loaderEl = $('#loader');
const fatalEl = $('#fatal');
const fatalMsgEl = $('#fatal-msg');
const hudEl = $('#hud');
const brandEl = $('#brand');
const fabEl = $('#panel-fab');

function showFatal(msg) {
  if (fatalMsgEl) fatalMsgEl.textContent = msg;
  if (fatalEl) fatalEl.hidden = false;
  document.body.classList.add('is-fatal');
}

/* ========================================================================== */
/*  应用状态                                                                   */
/* ========================================================================== */
const state = {
  simTime: runtime.time,
  paused: runtime.paused,
  started: false,
  dragging: false,
  frames: 0,
  fps: 60,
  fpsTimer: 0,
  rtW: 0,
  rtH: 0,
  scale: runtime.scale,
  autoFrame: !qs.has('dist'),
};

let renderer, camera, controls, scene, toothGroup, mesh;
let toothInfo = null;
let rtLight, rtData, rtAttr, rtBlurH, rtBlurV;
let matLight, matData, matAttr, matBlur, matComposite;
let fsScene, fsCam, fsMesh;

const BACK_GLOW_COLOR = new THREE.Color('#ffb35f');

/* ========================================================================== */
/*  模型加载                                                                   */
/* ========================================================================== */
async function loadTooth(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`加载牙列网格失败（HTTP ${res.status}）`);
  const buf = await res.arrayBuffer();
  const dv = new DataView(buf);
  const magic = dv.getUint32(0, true);
  const version = dv.getUint32(4, true);
  if (buf.byteLength < 16 || magic !== 0x544f4f54 || (version !== 2 && version !== 3 && version !== 4)) {
    throw new Error('teeth.bin 文件头 / 版本不匹配（需要 v2/v3/v4）');
  }
  const vertexCount = dv.getUint32(8, true);
  const indexCount = dv.getUint32(12, true);
  const STRIDE = version === 4 ? 11 : version === 3 ? 10 : 9;
  const f32 = new Float32Array(buf, 16, vertexCount * STRIDE);

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = version === 3 ? new Float32Array(vertexCount * 2) : null;
  const colors = version === 4 ? new Float32Array(vertexCount * 3) : null;
  const thickness = new Float32Array(vertexCount);
  const ao = new Float32Array(vertexCount);
  const zone = new Float32Array(vertexCount);
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];

  for (let i = 0; i < vertexCount; i++) {
    const o = i * STRIDE;
    const x = f32[o], y = f32[o + 1], z = f32[o + 2];
    positions[i * 3] = x; positions[i * 3 + 1] = y; positions[i * 3 + 2] = z;
    normals[i * 3] = f32[o + 3]; normals[i * 3 + 1] = f32[o + 4]; normals[i * 3 + 2] = f32[o + 5];
    if (version === 4) {
      // 顶点色（linear RGB）+ 厚度 + AO
      colors[i * 3] = f32[o + 6]; colors[i * 3 + 1] = f32[o + 7]; colors[i * 3 + 2] = f32[o + 8];
      thickness[i] = f32[o + 9];
      ao[i] = f32[o + 10];
      zone[i] = 0.5;
    } else if (version === 3) {
      uvs[i * 2] = f32[o + 6]; uvs[i * 2 + 1] = f32[o + 7];
      thickness[i] = f32[o + 8];
      ao[i] = f32[o + 9];
      zone[i] = 0.5; // textured model: treat as generic crown-like for SSS tinting
    } else {
      thickness[i] = f32[o + 6];
      ao[i] = f32[o + 7];
      zone[i] = f32[o + 8];
    }
    if (x < mn[0]) mn[0] = x; if (x > mx[0]) mx[0] = x;
    if (y < mn[1]) mn[1] = y; if (y > mx[1]) mx[1] = y;
    if (z < mn[2]) mn[2] = z; if (z > mx[2]) mx[2] = z;
  }

  const center = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  let fitR = 0, fitY = 0;
  for (let i = 0; i < vertexCount; i++) {
    const dx = positions[i * 3] - center[0], dy = positions[i * 3 + 1] - center[1], dz = positions[i * 3 + 2] - center[2];
    const r = Math.hypot(dx, dz);
    if (r > fitR) fitR = r;
    const ay = Math.abs(dy);
    if (ay > fitY) fitY = ay;
  }

  const indexOffset = 16 + vertexCount * STRIDE * 4;
  const indices = new Uint32Array(buf.slice(indexOffset, indexOffset + indexCount * 4));

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (uvs) geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) geom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geom.setAttribute('aThickness', new THREE.BufferAttribute(thickness, 1));
  geom.setAttribute('aAo', new THREE.BufferAttribute(ao, 1));
  geom.setAttribute('aZone', new THREE.BufferAttribute(zone, 1));
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.computeBoundingSphere();

  return {
    geometry: geom,
    vertexCount,
    triangleCount: indexCount / 3,
    center,
    fitR,
    fitY,
    version,
  };
}

/* ========================================================================== */
/*  渲染器 / 场景 / 管线                                                        */
/* ========================================================================== */
function makeRT(w, h, opts = {}) {
  const rt = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: !!opts.depth,
    stencilBuffer: false,
    generateMipmaps: false,
    samples: opts.samples || 0,
  });
  rt.texture.colorSpace = THREE.NoColorSpace;
  return rt;
}

function disposeTargets() {
  for (const rt of [rtLight, rtData, rtAttr, rtBlurH, rtBlurV]) {
    if (rt) rt.dispose();
  }
  rtLight = rtData = rtAttr = rtBlurH = rtBlurV = null;
}

function initRenderer() {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!renderer.capabilities.isWebGL2) {
    throw new Error('当前浏览器不支持 WebGL2，无法运行本演示。');
  }
  const hasFloat =
    renderer.extensions.has('EXT_color_buffer_float') ||
    renderer.extensions.has('EXT_color_buffer_half_float');
  if (!hasFloat) {
    throw new Error('当前设备不支持浮点渲染目标（EXT_color_buffer_float），无法运行本演示。');
  }
  renderer.extensions.get('EXT_color_buffer_float');
  renderer.autoClear = true;
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NoToneMapping;
}

function initMaterials() {
  matLight = new THREE.ShaderMaterial({
    vertexShader: GEOM_VERT,
    fragmentShader: LIGHT_FRAG,
    side: THREE.DoubleSide,
    uniforms: {
      uKeyDir: { value: new THREE.Vector3() },
      uKeyColor: { value: new THREE.Color() },
      uFillDir: { value: new THREE.Vector3() },
      uFillColor: { value: new THREE.Color() },
      uRimDir: { value: new THREE.Vector3() },
      uRimColor: { value: new THREE.Color() },
      uSkyColor: { value: new THREE.Color() },
      uGroundColor: { value: new THREE.Color() },
      uWrap: { value: 0.26 },
      uUseUv: { value: 0.0 },
      tAlbedo: { value: null },
    },
  });

  matData = new THREE.ShaderMaterial({
    vertexShader: GEOM_VERT,
    fragmentShader: DATA_FRAG,
    side: THREE.DoubleSide,
  });

  matAttr = new THREE.ShaderMaterial({
    vertexShader: GEOM_VERT,
    fragmentShader: ATTR_FRAG,
    side: THREE.DoubleSide,
    uniforms: { uUseUv: { value: 0.0 }, tAlbedo: { value: null } },
  });

  matBlur = new THREE.ShaderMaterial({
    vertexShader: FS_VERT,
    fragmentShader: BLUR_FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tLight: { value: null },
      tDepth: { value: null },
      uTexel: { value: new THREE.Vector2() },
      uDir: { value: new THREE.Vector2(1, 0) },
      uSigma: { value: new THREE.Vector3(20, 14, 10) },
      uDepthFalloff: { value: 0.22 },
    },
  });

  matComposite = new THREE.ShaderMaterial({
    vertexShader: FS_VERT,
    fragmentShader: COMPOSITE_FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tRaw: { value: null },
      tBlur: { value: null },
      tData: { value: null },
      tAttr: { value: null },
      tAlbedo: { value: null },
      uHasAlbedoMap: { value: 0.0 },
      uDebugAlbedo: { value: 0.0 },
      uViewMode: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uTanHalfFov: { value: Math.tan(15 * DEG) },
      uCamRot: { value: new THREE.Matrix3() },
      uExposure: { value: 1 },

      uColCervical: { value: new THREE.Color() },
      uColBody: { value: new THREE.Color() },
      uColIncisal: { value: new THREE.Color() },
      uColRoot: { value: new THREE.Color() },
      uCool: { value: 0.7 },
      uSssStrength: { value: 0.88 },
      uTransStrength: { value: 1.25 },
      uTransPhase: { value: 2.2 },
      uAbsorb: { value: new THREE.Vector3(0.24, 0.55, 0.88) },
      uTransTint: { value: new THREE.Color() },
      uOpalStrength: { value: 0.15 },

      uF0: { value: 0.045 },
      uSpecBroad: { value: 0.18 },
      uSpecCoat: { value: 0.6 },
      uGlossExp: { value: 100 },
      uCoatExp: { value: 800 },
      uRough: { value: 0.3 },
      uEnvStrength: { value: 1.0 },

      uKeyDir: { value: new THREE.Vector3() },
      uKeyColor: { value: new THREE.Color() },
      uBackDir: { value: new THREE.Vector3() },
      uBackColor: { value: new THREE.Color() },
      uBackIntensity: { value: 1 },
      uBackGlowColor: { value: new THREE.Color() },
      uBackGlow: { value: 1 },
      uBackUv: { value: new THREE.Vector2(0.5, 0.5) },
    },
  });
}

function initScene(tooth) {
  scene = new THREE.Scene();
  toothGroup = new THREE.Group();
  toothGroup.rotation.y = runtime.rot;
  scene.add(toothGroup);

  mesh = new THREE.Mesh(tooth.geometry, matLight);
  mesh.position.set(-tooth.center[0], -tooth.center[1], -tooth.center[2]);
  mesh.frustumCulled = false;
  toothGroup.add(mesh);

  camera = new THREE.PerspectiveCamera(30, 1, 1, 600);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minDistance = 30;
  controls.maxDistance = 420;
  controls.minPolarAngle = 0.06 * Math.PI;
  controls.maxPolarAngle = 0.94 * Math.PI;
  controls.rotateSpeed = 0.75;
  controls.zoomSpeed = 0.8;
  controls.target.set(0, 0, 0);
  setInitialView();

  controls.addEventListener('start', () => { state.dragging = true; state.autoFrame = false; });
  controls.addEventListener('end', () => { state.dragging = false; });

  // 全屏 Pass 场景
  fsScene = new THREE.Scene();
  fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  fsMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matComposite);
  fsMesh.frustumCulled = false;
  fsScene.add(fsMesh);
}

/** 自动取景距离：横屏按整副牙列外接半径取景；竖屏按高度取景（聚焦前牙牙列） */
function defaultDistFor(aspect) {
  const tanHalf = Math.tan((camera.fov * DEG) / 2);
  const fitY = toothInfo.fitY / tanHalf;
  const fitX = toothInfo.fitR / (tanHalf * Math.max(aspect, 0.2));
  if (aspect >= 1.05) return Math.max(fitX, fitY) * 1.42;
  return fitY * 1.85;
}

function setInitialView() {
  const yaw = runtime.yaw, pitch = runtime.pitch;
  const dist = runtime.dist ?? defaultDistFor(camera.aspect);
  const cp = Math.cos(pitch);
  camera.position.set(
    dist * Math.sin(yaw) * cp,
    dist * Math.sin(pitch),
    dist * Math.cos(yaw) * cp
  );
  camera.lookAt(0, 0, 0);
  controls.update();
}

function resetView() {
  runtime.rot = VIEW_DEFAULTS.rot * DEG;
  runtime.yaw = VIEW_DEFAULTS.yaw * DEG;
  runtime.pitch = VIEW_DEFAULTS.pitch * DEG;
  state.autoFrame = !qs.has('dist');
  runtime.dist = qs.has('dist') ? qNum('dist', VIEW_DEFAULTS.dist) : null;
  if (toothGroup) toothGroup.rotation.y = runtime.rot;
  if (camera) setInitialView();
}

/* ========================================================================== */
/*  尺寸与渲染目标                                                              */
/* ========================================================================== */
function applySize() {
  const cssW = canvas.clientWidth || window.innerWidth;
  const cssH = canvas.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(cssW, cssH, false);

  const bw = renderer.domElement.width;
  const bh = renderer.domElement.height;
  const rw = Math.max(2, Math.round(bw * state.scale));
  const rh = Math.max(2, Math.round(bh * state.scale));
  state.rtW = rw; state.rtH = rh;

  disposeTargets();
  const samples = runtime.msaa;
  rtLight = makeRT(rw, rh, { depth: true, samples });
  rtData = makeRT(rw, rh, { depth: true, samples });
  rtAttr = makeRT(rw, rh, { depth: true, samples });
  rtBlurH = makeRT(rw, rh);
  rtBlurV = makeRT(rw, rh);

  camera.aspect = cssW / cssH;
  camera.updateProjectionMatrix();

  // 未手动缩放时，视口变化（横竖屏切换 / 窗口缩放）自动重新取景
  if (state.autoFrame && toothInfo && controls) {
    const d = defaultDistFor(camera.aspect);
    const offset = _v1.copy(camera.position).sub(controls.target);
    if (offset.lengthSq() > 1e-6) {
      offset.normalize().multiplyScalar(d);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    }
  }
}

/* ========================================================================== */
/*  每帧 Uniform 更新                                                           */
/* ========================================================================== */
const UP = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _c1 = new THREE.Color();
const _m4 = new THREE.Matrix4();

const BASE_KEY_DIR = new THREE.Vector3(-0.50, 0.64, 0.58).normalize();
const FILL_DIR = new THREE.Vector3(0.72, 0.05, 0.55).normalize();
const RIM_DIR = new THREE.Vector3(0.15, 0.80, -0.58).normalize();

function computeBackDir(out) {
  // 背光始终位于牙体后方（相机相对），带方位 / 俯仰摆动
  camera.getWorldDirection(out); // 相机朝向（指向牙体及更远处）
  const right = _v2.setFromMatrixColumn(camera.matrixWorld, 0);
  const up = _v3.setFromMatrixColumn(camera.matrixWorld, 1);
  let az = params.backAz;
  let el = params.backEl;
  if (params.backAuto && !state.paused) {
    az += 19 * Math.sin(state.simTime * 0.48);
    el += 4 * Math.sin(state.simTime * 0.31 + 0.8);
  }
  out.addScaledVector(right, Math.tan(az * DEG)).addScaledVector(up, Math.tan(el * DEG));
  return out.normalize();
}

function updateUniforms() {
  /* ---------- 灯光方向 ---------- */
  const keyDir = _v1.copy(BASE_KEY_DIR).applyAxisAngle(UP, params.keyAz * DEG).normalize();

  const keyColor = _c1.setRGB(1.0, 0.96, 0.90).multiplyScalar(1.06);
  matLight.uniforms.uKeyDir.value.copy(keyDir);
  matLight.uniforms.uKeyColor.value.copy(keyColor);
  matLight.uniforms.uFillDir.value.copy(FILL_DIR);
  matLight.uniforms.uFillColor.value.setRGB(0.40, 0.58, 0.74).multiplyScalar(0.075);
  matLight.uniforms.uRimDir.value.copy(RIM_DIR);
  matLight.uniforms.uRimColor.value.setRGB(0.58, 0.82, 0.95).multiplyScalar(0.24);
  matLight.uniforms.uSkyColor.value.setRGB(0.032, 0.048, 0.060);
  matLight.uniforms.uGroundColor.value.setRGB(0.013, 0.011, 0.010);
  matLight.uniforms.uWrap.value = 0.15;

  /* ---------- 背光方向（相机相对，牙体后方） ---------- */
  const backDir = computeBackDir(new THREE.Vector3());
  const backColor = _c1.setRGB(1.0, 0.86, 0.70);

  /* ---------- 可分离 SSS 模糊参数 ---------- */
  const dist = camera.position.distanceTo(controls.target);
  const pxPerMM = state.rtH / (2 * Math.tan((camera.fov * DEG) / 2) * dist);
  let sigmaR = clamp(params.radius * pxPerMM, 0.5, 72);
  const chroma = clamp(params.chroma, 0, 1);
  const sigmaG = Math.max(0.5, sigmaR * (1 - 0.40 * chroma));
  const sigmaB = Math.max(0.5, sigmaR * (1 - 0.58 * chroma));
  matBlur.uniforms.uTexel.value.set(1 / state.rtW, 1 / state.rtH);
  matBlur.uniforms.uSigma.value.set(sigmaR, sigmaG, sigmaB);

  /* ---------- 合成 Uniform ---------- */
  const u = matComposite.uniforms;
  const viewIdx = Math.max(0, VIEW_MODES.findIndex((m) => m.id === params.view));
  u.uViewMode.value = viewIdx;
  u.uTime.value = state.simTime;
  u.uAspect.value = renderer.domElement.width / renderer.domElement.height;
  u.uTanHalfFov.value = Math.tan((camera.fov * DEG) / 2);
  u.uExposure.value = params.exposure;
  u.uDebugAlbedo.value = runtime.debug === 'albedo' ? 1 : 0;
  u.uCamRot.value.setFromMatrix4(camera.matrixWorld);

  u.uColCervical.value.set(params.colCervical);
  u.uColBody.value.set(params.colBody);
  u.uColIncisal.value.set(params.colIncisal);
  u.uColRoot.value.set(params.colRoot);
  u.uCool.value = params.cool;
  u.uSssStrength.value = params.sss;
  u.uTransStrength.value = params.trans;
  u.uTransTint.value.set(params.transTint);
  u.uAbsorb.value.set(params.absorb[0], params.absorb[1], params.absorb[2]);
  u.uOpalStrength.value = params.opal;

  const rough = clamp(params.rough, 0, 1);
  u.uRough.value = rough;
  u.uGlossExp.value = THREE.MathUtils.lerp(170, 14, rough);
  u.uCoatExp.value = THREE.MathUtils.lerp(1500, 140, rough);
  u.uSpecBroad.value = 0.30 * params.gloss;
  u.uSpecCoat.value = 0.85 * params.gloss;
  u.uEnvStrength.value = 1.0;

  u.uKeyDir.value.copy(keyDir);
  u.uKeyColor.value.copy(keyColor);
  u.uBackDir.value.copy(backDir);
  u.uBackColor.value.copy(backColor);
  u.uBackIntensity.value = params.back;

  // 背景背光光晕：把背光光源位置投影到屏幕
  _v1.copy(controls.target).addScaledVector(backDir, 46).project(camera);
  let glow = params.back * 0.92;
  if (_v1.z > 1 || _v1.z < -1) glow = 0;
  u.uBackUv.value.set(_v1.x * 0.5 + 0.5, _v1.y * 0.5 + 0.5);
  u.uBackGlow.value = glow;
  u.uBackGlowColor.value.copy(BACK_GLOW_COLOR);
}

/* ========================================================================== */
/*  渲染一帧                                                                   */
/* ========================================================================== */
function renderFrame() {
  if (runtime.debug === 'plain') {
    // 调试：单 Pass 直接输出编码法线 + 厚度（R 通道）等原始数据
    renderer.setRenderTarget(null);
    mesh.material = matAttr;
    renderer.render(scene, camera);
    return;
  }
  // ① 三个几何 Pass
  renderer.setRenderTarget(rtLight);
  mesh.material = matLight;
  renderer.render(scene, camera);

  renderer.setRenderTarget(rtData);
  mesh.material = matData;
  renderer.render(scene, camera);

  renderer.setRenderTarget(rtAttr);
  mesh.material = matAttr;
  renderer.render(scene, camera);

  // ② 可分离 SSS 模糊：水平 → 垂直
  fsMesh.material = matBlur;
  matBlur.uniforms.tDepth.value = rtData.texture;

  matBlur.uniforms.tLight.value = rtLight.texture;
  matBlur.uniforms.uDir.value.set(1, 0);
  renderer.setRenderTarget(rtBlurH);
  renderer.render(fsScene, fsCam);

  matBlur.uniforms.tLight.value = rtBlurH.texture;
  matBlur.uniforms.uDir.value.set(0, 1);
  renderer.setRenderTarget(rtBlurV);
  renderer.render(fsScene, fsCam);

  // ③ 合成到画布
  const u = matComposite.uniforms;
  u.tRaw.value = rtLight.texture;
  u.tBlur.value = rtBlurV.texture;
  u.tData.value = rtData.texture;
  u.tAttr.value = rtAttr.texture;
  fsMesh.material = matComposite;
  renderer.setRenderTarget(null);
  renderer.render(fsScene, fsCam);
}

/* ========================================================================== */
/*  UI 构建                                                                    */
/* ========================================================================== */
const ui = {
  ranges: {},
  toggles: {},
  viewButtons: {},
  presetChips: {},
  modeDesc: null,
  legend: null,
  stageEls: [],
  hudMode: null,
  hudDesc: null,
  fpsEl: null,
  trisEl: null,
};

const UI_SECTIONS = [
  {
    id: 'sss', title: '次表面散射', tag: 'SUBSURFACE',
    items: [
      { type: 'range', key: 'sss', label: '散射强度', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { type: 'range', key: 'radius', label: '扩散半径', min: 0.2, max: 2.6, step: 0.01, fmt: (v) => `${v.toFixed(2)} mm` },
      { type: 'range', key: 'chroma', label: '色散扩散', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { type: 'range', key: 'trans', label: '背光透射', min: 0, max: 2.2, step: 0.01, fmt: (v) => v.toFixed(2) },
    ],
  },
  {
    id: 'material', title: '牙体材质', tag: 'MATERIAL',
    items: [
      { type: 'presets' },
      { type: 'range', key: 'cool', label: '切端冷调', min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
      { type: 'range', key: 'gloss', label: '釉质光泽', min: 0, max: 1.4, step: 0.01, fmt: (v) => v.toFixed(2) },
      { type: 'range', key: 'rough', label: '表面粗糙度', min: 0.04, max: 0.9, step: 0.01, fmt: (v) => v.toFixed(2) },
    ],
  },
  {
    id: 'light', title: '光照', tag: 'LIGHTING',
    items: [
      { type: 'range', key: 'keyAz', label: '主光方位', min: -75, max: 75, step: 1, fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}°` },
      { type: 'range', key: 'backAz', label: '背光方位', min: -65, max: 65, step: 1, fmt: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}°` },
      { type: 'range', key: 'back', label: '背光强度', min: 0, max: 2.4, step: 0.01, fmt: (v) => v.toFixed(2) },
      { type: 'range', key: 'exposure', label: '曝光', min: 0.5, max: 1.8, step: 0.01, fmt: (v) => v.toFixed(2) },
      { type: 'toggle', key: 'backAuto', label: '背光自动摆动' },
      { type: 'toggle', key: 'autoRotate', label: '牙列自动旋转' },
    ],
  },
];

function h(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v === null || v === undefined) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

function buildUI() {
  panelBody.innerHTML = '';

  /* ---------- 观察模式 ---------- */
  const viewSec = h('section', { class: 'sec sec-view' },
    h('div', { class: 'sec-head' }, h('span', { class: 'sec-title' }, '观察模式'), h('span', { class: 'sec-tag' }, 'VIEW')),
    h('div', { class: 'segmented', role: 'tablist' },
      VIEW_MODES.map((m) => {
        const btn = h('button', {
          class: 'seg-btn', type: 'button', 'data-view': m.id, role: 'tab',
          text: m.label,
          onclick: () => setParam('view', m.id),
        });
        ui.viewButtons[m.id] = btn;
        return btn;
      })
    ),
    (ui.modeDesc = h('p', { class: 'mode-desc' })),
    (ui.legend = h('div', { class: 'legend', hidden: true },
      h('div', { class: 'legend-bar' }),
      h('div', { class: 'legend-labels' },
        h('span', null, '0 mm · 薄'),
        h('span', null, '4 mm'),
        h('span', null, '8 mm · 厚'),
      ),
    )),
  );
  panelBody.append(viewSec);

  /* ---------- 其余分组 ---------- */
  for (const sec of UI_SECTIONS) {
    const body = h('div', { class: 'sec-body' });
    const secEl = h('section', { class: `sec sec-${sec.id}` },
      h('div', { class: 'sec-head' }, h('span', { class: 'sec-title' }, sec.title), h('span', { class: 'sec-tag' }, sec.tag)),
      body,
    );

    for (const item of sec.items) {
      if (item.type === 'range') {
        const input = h('input', {
          type: 'range', min: item.min, max: item.max, step: item.step,
          value: params[item.key], 'aria-label': item.label,
        });
        const val = h('span', { class: 'val' });
        const row = h('div', { class: 'ctl' },
          h('div', { class: 'ctl-head' }, h('label', null, item.label), val),
          input,
        );
        input.addEventListener('input', () => setParam(item.key, Number(input.value)));
        ui.ranges[item.key] = { input, val, fmt: item.fmt, min: item.min, max: item.max };
        body.append(row);
      } else if (item.type === 'toggle') {
        const input = h('input', { type: 'checkbox', 'aria-label': item.label });
        input.checked = !!params[item.key];
        input.addEventListener('change', () => setParam(item.key, input.checked));
        const row = h('label', { class: 'toggle-row' },
          h('span', null, item.label), input, h('i', { class: 'switch' }),
        );
        ui.toggles[item.key] = input;
        body.append(row);
      } else if (item.type === 'presets') {
        const wrap = h('div', { class: 'presets' },
          Object.entries(PRESETS).map(([id, p]) => {
            const chip = h('button', {
              class: 'chip', type: 'button', 'data-preset': id, text: p.label,
              onclick: () => setParam('preset', id),
            });
            ui.presetChips[id] = chip;
            return chip;
          }),
        );
        body.append(wrap);
      }
    }
    panelBody.append(secEl);
  }

  /* ---------- 底部快捷键提示 ---------- */
  panelBody.append(h('div', { class: 'panel-foot' },
    h('span', null, '拖拽旋转 · 滚轮缩放'),
    h('span', null, '1–4 切换模式 · 空格 暂停旋转'),
  ));

  /* ---------- HUD（左下角说明卡） ---------- */
  if (hudEl) {
    hudEl.innerHTML = '';
    const pipeline = h('div', { class: 'hud-pipeline' },
      STAGE_LABELS.map((label, i) => {
        const span = h('span', { class: 'stage', text: label });
        ui.stageEls.push(span);
        return [i > 0 ? h('i', { class: 'arrow', text: '→' }) : null, span];
      }),
    );
    hudEl.append(
      h('div', { class: 'hud-top' },
        h('span', { class: 'hud-dot' }),
        (ui.hudMode = h('span', { class: 'hud-mode' })),
      ),
      (ui.hudDesc = h('p', { class: 'hud-desc' })),
      pipeline,
      h('div', { class: 'hud-stats' },
        (ui.fpsEl = h('span', { text: '— FPS' })),
        h('span', { class: 'sep', text: '·' }),
        (ui.trisEl = h('span', { text: '— tris' })),
        h('span', { class: 'sep', text: '·' }),
        h('span', { text: 'WebGL2 · HalfFloat' }),
      ),
    );
  }
}

/* ========================================================================== */
/*  UI 同步                                                                    */
/* ========================================================================== */
function refreshUI() {
  for (const m of VIEW_MODES) {
    const btn = ui.viewButtons[m.id];
    if (btn) btn.classList.toggle('active', params.view === m.id);
  }
  const mode = VIEW_MODES.find((m) => m.id === params.view) || VIEW_MODES[0];
  if (ui.modeDesc) ui.modeDesc.textContent = mode.desc;
  if (ui.legend) ui.legend.hidden = params.view !== 'thickness';
  if (ui.hudMode) ui.hudMode.textContent = mode.name;
  if (ui.hudDesc) ui.hudDesc.textContent = mode.desc;
  ui.stageEls.forEach((el, i) => el.classList.toggle('on', !!mode.stages[i]));

  for (const [key, r] of Object.entries(ui.ranges)) {
    const v = params[key];
    if (document.activeElement !== r.input) r.input.value = v;
    const pct = ((v - r.min) / (r.max - r.min)) * 100;
    r.input.style.setProperty('--p', `${clamp(pct, 0, 100)}%`);
    r.val.textContent = r.fmt(v);
  }
  for (const [key, input] of Object.entries(ui.toggles)) {
    input.checked = !!params[key];
  }
  for (const [id, chip] of Object.entries(ui.presetChips)) {
    chip.classList.toggle('active', params.preset === id);
  }
}

function setParam(key, value) {
  if (key === 'preset') {
    params.preset = value;
    applyPresetFields(value);
  } else if (key === 'view') {
    params.view = value;
  } else if (key === 'sss' || key === 'radius' || key === 'chroma' || key === 'trans' ||
             key === 'cool' || key === 'gloss' || key === 'rough' || key === 'keyAz' ||
             key === 'back' || key === 'backAz' || key === 'backEl' || key === 'exposure') {
    const meta = ui.ranges[key];
    params[key] = meta ? clamp(value, meta.min, meta.max) : value;
  } else {
    params[key] = value;
  }
  refreshUI();
}

function resetParams() {
  const keepView = params.view;
  for (const [k, v] of Object.entries(PARAM_DEFAULTS)) {
    params[k] = Array.isArray(v) ? v.slice() : v;
  }
  params.view = keepView;
  applyPresetFields(params.preset);
  refreshUI();
}

/* ========================================================================== */
/*  面板交互                                                                   */
/* ========================================================================== */
function initPanel() {
  const collapseBtn = $('#btn-collapse');
  const resetBtn = $('#btn-reset');
  const viewBtn = $('#btn-view');

  const setCollapsed = (c) => {
    panelEl.classList.toggle('collapsed', c);
    document.body.classList.toggle('panel-collapsed', c);
  };

  collapseBtn?.addEventListener('click', () => setCollapsed(!panelEl.classList.contains('collapsed')));
  resetBtn?.addEventListener('click', () => resetParams());
  viewBtn?.addEventListener('click', () => resetView());
  fabEl?.addEventListener('click', () => setCollapsed(false));

  // 默认折叠状态：移动端默认收起
  const isNarrow = window.matchMedia('(max-width: 880px)').matches;
  if (runtime.panel !== null) setCollapsed(!runtime.panel);
  else setCollapsed(isNarrow);

  if (!runtime.ui) {
    document.body.classList.add('ui-hidden');
  }
}

/* ========================================================================== */
/*  快捷键                                                                     */
/* ========================================================================== */
function initHotkeys() {
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '4') {
      setParam('view', VIEW_MODES[Number(e.key) - 1].id);
    } else if (e.key === ' ') {
      e.preventDefault();
      params.autoRotate = !params.autoRotate;
      refreshUI();
    } else if (e.key === 'h' || e.key === 'H') {
      document.body.classList.toggle('ui-hidden');
    } else if (e.key === 'r' || e.key === 'R') {
      $('#btn-view')?.click();
    } else if (e.key === 'p' || e.key === 'P') {
      state.paused = !state.paused;
    }
  });
}

/* ========================================================================== */
/*  主循环                                                                     */
/* ========================================================================== */
let _lastNow = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(Math.max((now - _lastNow) / 1000, 0), 0.05);
  _lastNow = now;

  if (!state.paused) {
    state.simTime += dt;
    if (params.autoRotate && !state.dragging) {
      toothGroup.rotation.y += dt * 0.24;
    }
  }

  controls.update();
  updateUniforms();
  renderFrame();

  // 首帧完成 → 隐藏载入遮罩
  if (!state.started) {
    state.started = true;
    document.body.classList.add('is-ready');
    window.__ready = true;
  }

  // FPS 统计
  state.frames++;
  state.fpsTimer += dt;
  if (state.fpsTimer >= 0.5) {
    state.fps = Math.round(state.frames / state.fpsTimer);
    state.frames = 0;
    state.fpsTimer = 0;
    if (ui.fpsEl) ui.fpsEl.textContent = `${state.fps} FPS`;
  }
}

/* ========================================================================== */
/*  启动                                                                       */
/* ========================================================================== */
async function boot() {
  initRenderer();
  initMaterials();

  let tooth;
  try {
    tooth = await loadTooth('../assets/teeth.bin');
  } catch (err) {
    showFatal(`牙列网格加载失败：${err.message}`);
    return;
  }
  toothInfo = tooth;

  if (tooth.version === 4) {
    // v4：牙颌扫描（Tooth-mode）重建后的上下牙列 + 牙龈；固有色为离线的线性顶点色 aColor，
    // 不需要贴图；厚度 / AO 来自 SDF 烘焙。
    matAttr.uniforms.uUseUv.value = 2.0;
    matLight.uniforms.uUseUv.value = 2.0;
    matComposite.uniforms.uHasAlbedoMap.value = 1.0;
  } else if (tooth.version === 3) {
    // 兼容 v3：固有色贴图（原始 sRGB 值由着色器统一 pow 2.2 转线性）
    try {
      const tex = await new THREE.TextureLoader().loadAsync('../assets/model_tex_0_clean.jpg');
      tex.colorSpace = THREE.NoColorSpace;
      tex.flipY = false;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      matAttr.uniforms.tAlbedo.value = tex;
      matAttr.uniforms.uUseUv.value = 1.0;
      matLight.uniforms.tAlbedo.value = tex;
      matLight.uniforms.uUseUv.value = 1.0;
      matComposite.uniforms.uHasAlbedoMap.value = 1.0;
    } catch (e) {
      console.warn('albedo texture load failed', e);
    }
  }

  initScene(tooth);
  applySize();
  buildUI();
  initPanel();
  initHotkeys();
  refreshUI();
  if (ui.trisEl) ui.trisEl.textContent = `${tooth.triangleCount.toLocaleString()} tris`;

  window.addEventListener('resize', applySize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(applySize).observe(canvas);
  }

  // 调试 / 自动化测试接口
  window.__app = {
    params,
    runtime,
    state,
    tooth,
    toothInfo: tooth,
    camera,
    controls,
    toothGroup,
    setParam,
    refreshUI,
    resetParams,
    applySize,
    resetView,
    setView: (id) => setParam('view', id),
    renderNow: () => { updateUniforms(); renderFrame(); },
    setRotation: (deg) => { state.autoFrame = false; toothGroup.rotation.y = deg * DEG; },
    setCamera: (yawDeg, pitchDeg, dist) => {
      state.autoFrame = false;
      const yaw = yawDeg * DEG, pitch = pitchDeg * DEG, cp = Math.cos(pitch);
      camera.position.set(dist * Math.sin(yaw) * cp, dist * Math.sin(pitch), dist * Math.cos(yaw) * cp);
      camera.lookAt(0, 0, 0);
      controls.update();
    },
  };

  _lastNow = performance.now();
  requestAnimationFrame(tick);
}

boot().catch((err) => {
  console.error(err);
  showFatal(err && err.message ? err.message : String(err));
});
