/**
 * 从 webgi-bundle.mjs 模块 848 的 webpack 导出表解析 three_module 混淆名 → Three.js 符号
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractModule848 } from './extract-bundle-core.mjs';
import { FALLBACK_ALIASES as MANUAL_ALIASES, CROSS_REF } from './rename-readable.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUNDLE_PATH = path.join(__dirname, '..', 'vendor', 'webgi-bundle.mjs');
const OUT_DIR = path.join(__dirname, '..', 'vendor', 'readable', 'bundle');
const ALIASES_PATH = path.join(OUT_DIR, 'three-aliases.json');
const CROSS_REF_PATH = path.join(OUT_DIR, 'cross-ref.json');

/** Three.js r160 常量名序列 — 与 bundle 内 const 声明顺序对应 */
const CONST_SEQUENCES = [
  { names: ['CullFaceNone', 'CullFaceBack', 'CullFaceFront', 'CullFaceFrontBack'] },
  { names: ['BasicShadowMap', 'PCFShadowMap', 'PCFSoftShadowMap', 'VSMShadowMap'] },
  { names: ['FrontSide', 'BackSide', 'DoubleSide'] },
  { names: ['NoBlending', 'NormalBlending', 'AdditiveBlending', 'SubtractiveBlending', 'MultiplyBlending', 'CustomBlending'] },
  { names: ['AddEquation', 'SubtractEquation', 'ReverseSubtractEquation', 'MinEquation', 'MaxEquation'] },
  { names: ['ZeroFactor', 'OneFactor', 'SrcColorFactor', 'OneMinusSrcColorFactor', 'SrcAlphaFactor', 'OneMinusSrcAlphaFactor', 'DstAlphaFactor', 'OneMinusDstAlphaFactor', 'DstColorFactor', 'OneMinusDstColorFactor', 'SrcAlphaSaturateFactor', 'ConstantColorFactor', 'OneMinusConstantColorFactor', 'ConstantAlphaFactor', 'OneMinusConstantAlphaFactor'] },
  { names: ['NoToneMapping', 'LinearToneMapping', 'ReinhardToneMapping', 'CineonToneMapping', 'ACESFilmicToneMapping', 'CustomToneMapping', 'AgXToneMapping'] },
  { names: ['AttachedBindMode', 'DetachedBindMode'] },
];

/** 数值 / 字符串 → Three 常量名（唯一映射） */
const THREE_UNIQUE_VALUES = {
  300: 'UVMapping',
  301: 'CubeReflectionMapping',
  302: 'CubeRefractionMapping',
  303: 'EquirectangularReflectionMapping',
  304: 'EquirectangularRefractionMapping',
  306: 'CubeUVReflectionMapping',
  1000: 'RepeatWrapping',
  1001: 'ClampToEdgeWrapping',
  1002: 'MirroredRepeatWrapping',
  1003: 'NearestFilter',
  1004: 'NearestMipmapNearestFilter',
  1005: 'NearestMipmapLinearFilter',
  1006: 'LinearFilter',
  1007: 'LinearMipmapNearestFilter',
  1008: 'LinearMipmapLinearFilter',
  1009: 'UnsignedByteType',
  1010: 'ByteType',
  1011: 'ShortType',
  1012: 'UnsignedShortType',
  1013: 'IntType',
  1014: 'UnsignedIntType',
  1015: 'FloatType',
  1016: 'HalfFloatType',
  1017: 'UnsignedShort4444Type',
  1018: 'UnsignedShort5551Type',
  1020: 'UnsignedInt248Type',
  1021: 'AlphaFormat',
  1022: 'RGBFormat',
  1023: 'RGBAFormat',
  1024: 'LuminanceFormat',
  1025: 'LuminanceAlphaFormat',
  1026: 'DepthFormat',
  1027: 'DepthStencilFormat',
  1028: 'RedFormat',
  1029: 'RedIntegerFormat',
  1030: 'RGFormat',
  1031: 'RGIntegerFormat',
  1033: 'RGBAIntegerFormat',
  1035: '_SRGBAFormat',
  2000: 'WebGLCoordinateSystem',
  2001: 'WebGPUCoordinateSystem',
  2200: 'LoopOnce',
  2201: 'LoopRepeat',
  2202: 'LoopPingPong',
  2300: 'InterpolateDiscrete',
  2301: 'InterpolateLinear',
  2302: 'InterpolateSmooth',
  2400: 'ZeroCurvatureEnding',
  2401: 'ZeroSlopeEnding',
  2402: 'WrapAroundEnding',
  2500: 'NormalAnimationBlendMode',
  2501: 'AdditiveAnimationBlendMode',
  3000: 'LinearEncoding',
  3001: 'sRGBEncoding',
  3200: 'BasicDepthPacking',
  3201: 'RGBADepthPacking',
  3202: 'RGBDepthPacking',
  3203: 'RGDepthPacking',
  33776: 'RGB_S3TC_DXT1_Format',
  33777: 'RGBA_S3TC_DXT1_Format',
  33778: 'RGBA_S3TC_DXT3_Format',
  33779: 'RGBA_S3TC_DXT5_Format',
  35840: 'RGB_PVRTC_4BPPV1_Format',
  35841: 'RGB_PVRTC_2BPPV1_Format',
  35842: 'RGBA_PVRTC_4BPPV1_Format',
  35843: 'RGBA_PVRTC_2BPPV1_Format',
  36196: 'RGB_ETC1_Format',
  36283: 'RED_RGTC1_Format',
  36284: 'SIGNED_RED_RGTC1_Format',
  36285: 'RED_GREEN_RGTC2_Format',
  36286: 'SIGNED_RED_GREEN_RGTC2_Format',
  36492: 'RGBA_BPTC_Format',
  36494: 'RGB_BPTC_SIGNED_Format',
  36495: 'RGB_BPTC_UNSIGNED_Format',
  37492: 'RGB_ETC2_Format',
  37496: 'RGBA_ETC2_EAC_Format',
  37808: 'RGBA_ASTC_4x4_Format',
  37809: 'RGBA_ASTC_5x4_Format',
  37810: 'RGBA_ASTC_5x5_Format',
  37811: 'RGBA_ASTC_6x5_Format',
  37812: 'RGBA_ASTC_6x6_Format',
  37813: 'RGBA_ASTC_8x5_Format',
  37814: 'RGBA_ASTC_8x6_Format',
  37815: 'RGBA_ASTC_8x8_Format',
  37816: 'RGBA_ASTC_10x5_Format',
  37817: 'RGBA_ASTC_10x6_Format',
  37818: 'RGBA_ASTC_10x8_Format',
  37819: 'RGBA_ASTC_10x10_Format',
  37820: 'RGBA_ASTC_12x10_Format',
  37821: 'RGBA_ASTC_12x12_Format',
  34055: 'IncrementWrapStencilOp',
  34056: 'DecrementWrapStencilOp',
  35040: 'StreamDrawUsage',
  35041: 'StreamReadUsage',
  35042: 'StreamCopyUsage',
  35044: 'StaticDrawUsage',
  35045: 'StaticReadUsage',
  35046: 'StaticCopyUsage',
  35048: 'DynamicDrawUsage',
  35049: 'DynamicReadUsage',
  35050: 'DynamicCopyUsage',
  5386: 'InvertStencilOp',
  7680: 'KeepStencilOp',
  7681: 'ReplaceStencilOp',
  7682: 'IncrementStencilOp',
  7683: 'DecrementStencilOp',
  '': 'NoColorSpace',
  srgb: 'SRGBColorSpace',
  'srgb-linear': 'LinearSRGBColorSpace',
  'display-p3': 'DisplayP3ColorSpace',
  'display-p3-linear': 'LinearDisplayP3ColorSpace',
  'rgbm-16': 'RGBM16ColorSpace',
  linear: 'LinearTransfer',
  rec709: 'Rec709Primaries',
  p3: 'P3Primaries',
  attached: 'AttachedBindMode',
  detached: 'DetachedBindMode',
  '160': 'REVISION',
  '100': 'GLSL1',
  '300 es': 'GLSL3',
};

const IS_FLAG_TO_NAME = {
  Vector2: 'Vector2',
  Vector3: 'Vector3',
  Vector4: 'Vector4',
  Quaternion: 'Quaternion',
  Matrix2: 'Matrix2',
  Matrix3: 'Matrix3',
  Matrix4: 'Matrix4',
  Euler: 'Euler',
  Mesh: 'Mesh',
  Line: 'Line',
  Points: 'Points',
  Sprite: 'Sprite',
  Scene: 'Scene',
  PerspectiveCamera: 'PerspectiveCamera',
  OrthographicCamera: 'OrthographicCamera',
  WebGLRenderer: 'WebGLRenderer',
  Texture: 'Texture',
  Material: 'Material',
  BufferGeometry: 'BufferGeometry',
  Object3D: 'Object3D',
  Group: 'Group',
  Light: 'Light',
  DirectionalLight: 'DirectionalLight',
  PointLight: 'PointLight',
  SpotLight: 'SpotLight',
  AmbientLight: 'AmbientLight',
  HemisphereLight: 'HemisphereLight',
  Color: 'Color',
  Raycaster: 'Raycaster',
  Clock: 'Clock',
  CatmullRomCurve3: 'CatmullRomCurve3',
  Curve: 'Curve',
  CurvePath: 'CurvePath',
  Path: 'Path',
  Shape: 'Shape',
  Box3: 'Box3',
  Sphere: 'Sphere',
  Plane: 'Plane',
  Frustum: 'Frustum',
  Spherical: 'Spherical',
  Cylindrical: 'Cylindrical',
  Layers: 'Layers',
  Fog: 'Fog',
  FogExp2: 'FogExp2',
  InstancedMesh: 'InstancedMesh',
  SkinnedMesh: 'SkinnedMesh',
  Skeleton: 'Skeleton',
  Bone: 'Bone',
  AnimationMixer: 'AnimationMixer',
  AnimationClip: 'AnimationClip',
  AudioListener: 'AudioListener',
  Audio: 'Audio',
  ShaderMaterial: 'ShaderMaterial',
  KeyframeTrack: 'KeyframeTrack',
  BooleanKeyframeTrack: 'BooleanKeyframeTrack',
  ColorKeyframeTrack: 'ColorKeyframeTrack',
  NumberKeyframeTrack: 'NumberKeyframeTrack',
  QuaternionKeyframeTrack: 'QuaternionKeyframeTrack',
  StringKeyframeTrack: 'StringKeyframeTrack',
  VectorKeyframeTrack: 'VectorKeyframeTrack',
  PropertyBinding: 'PropertyBinding',
  PropertyMixer: 'PropertyMixer',
  AnimationAction: 'AnimationAction',
  EventDispatcher: 'EventDispatcher',
  Ray: 'Ray',
  AudioAnalyser: 'AudioAnalyser',
  PositionalAudio: 'PositionalAudio',
  ImageLoader: 'ImageLoader',
  FileLoader: 'FileLoader',
  CompressedTextureLoader: 'CompressedTextureLoader',
  Loader: 'Loader',
  PMREMGenerator: 'PMREMGenerator',
  Interpolant: 'Interpolant',
  CubicBezierCurve: 'CubicBezierCurve',
  InstancedMesh: 'InstancedMesh',
  RingGeometry: 'RingGeometry',
  HemisphereLight: 'HemisphereLight',
};

export function parseExports(body) {
  const start = body.indexOf('r.d(t,{');
  if (start < 0) throw new Error('未找到 r.d(t,{ 导出块');
  const end = body.indexOf('});', start);
  if (end < 0) throw new Error('导出块未闭合');
  const block = body.slice(start, end + 3);
  return [...block.matchAll(/([A-Za-z_$][\w$]*):function\(\)\{return ([\w$]+)\}/g)].map((m) => ({
    alias: m[1],
    var: m[2],
  }));
}

/** 语义覆盖：数值相同或 bundle 内用法与 Three 常量表不完全一致 */
const ALIAS_OVERRIDES = {
  UTZ: 'EquirectangularReflectionMapping',
  sPf: 'REVISION',
  h_9: 'DefaultLoadingManager',
};

/**
 * 模块 848 混淆变量名 → Three 符号（同值多义时常量需按变量名区分）
 * 来源：three.js r160 constants.js 与 bundle 首段 const 声明对照
 */
const VAR_NAME_OVERRIDES = {
  // Lane C: unresolved 848 exports resolved from full module semantics.
  Ao: 'Int16BufferAttribute',
  bo: 'Uint8ClampedBufferAttribute',
  Co: 'Float64BufferAttribute',
  Eh: 'AudioContext',
  Ep: 'LinearInterpolant',
  fh: 'LoaderUtils',
  Fp: 'LoadingManager',
  Gp: 'Loader',
  Hd: 'TextureLoader',
  Ih: 'Clock',
  Ip: 'QuaternionLinearInterpolant',
  nm: 'Uniform',
  pm: 'Cylindrical',
  rc: 'WebGL1Renderer',
  So: 'Uint32BufferAttribute',
  Sp: 'CubicInterpolant',
  Ti: 'Layers',
  To: 'Float32BufferAttribute',
  Tp: 'DiscreteInterpolant',
  vm: 'Line3',
  vo: 'Int8BufferAttribute',
  wo: 'Int32BufferAttribute',
  xo: 'Uint16BufferAttribute',
  yo: 'Uint8BufferAttribute',

  // 纹理 / 压缩格式
  $e: 'RGB_S3TC_DXT1_Format',
  Je: 'RGBA_S3TC_DXT1_Format',
  Ze: 'RGBA_S3TC_DXT3_Format',
  et: 'RGBA_S3TC_DXT5_Format',
  tt: 'RGB_PVRTC_4BPPV1_Format',
  rt: 'RGB_PVRTC_2BPPV1_Format',
  nt: 'RGBA_PVRTC_4BPPV1_Format',
  it: 'RGBA_PVRTC_2BPPV1_Format',
  ot: 'RGB_ETC1_Format',
  st: 'RGB_ETC2_Format',
  at: 'RGBA_ETC2_EAC_Format',
  lt: 'RGBA_ASTC_4x4_Format',
  ct: 'RGBA_ASTC_5x4_Format',
  ut: 'RGBA_ASTC_5x5_Format',
  dt: 'RGBA_ASTC_6x5_Format',
  pt: 'RGBA_ASTC_6x6_Format',
  ht: 'RGBA_ASTC_8x5_Format',
  mt: 'RGBA_ASTC_8x6_Format',
  _t: 'RGBA_ASTC_8x8_Format',
  ft: 'RGBA_ASTC_10x5_Format',
  gt: 'RGBA_ASTC_10x6_Format',
  vt: 'RGBA_ASTC_10x8_Format',
  yt: 'RGBA_ASTC_10x10_Format',
  bt: 'RGBA_ASTC_12x10_Format',
  At: 'RGBA_ASTC_12x12_Format',
  xt: 'RGBA_BPTC_Format',
  wt: 'RGB_BPTC_SIGNED_Format',
  St: 'RGB_BPTC_UNSIGNED_Format',
  Et: 'RED_RGTC1_Format',
  Tt: 'SIGNED_RED_RGTC1_Format',
  Ct: 'RED_GREEN_RGTC2_Format',
  Mt: 'SIGNED_RED_GREEN_RGTC2_Format',
  Ve: 'LuminanceFormat',
  ze: 'LuminanceAlphaFormat',
  Ke: 'RGIntegerFormat',
  Ye: 'RGBAIntegerFormat',
  Gr: '_SRGBAFormat',
  // 颜色空间 / 色调
  le: 'AttachedBindMode',
  ce: 'DetachedBindMode',
  er: 'RGBM16ColorSpace',
  Zt: 'LinearDisplayP3ColorSpace',
  nr: 'Rec709Primaries',
  ir: 'P3Primaries',
  Ur: 'GLSL3',
  Fr: 'GLSL1',
  zt: 'LinearEncoding',
  Ht: 'sRGBEncoding',
  // 动画
  Pt: 'LoopOnce',
  Rt: 'LoopRepeat',
  It: 'LoopPingPong',
  Bt: 'InterpolateDiscrete',
  Dt: 'InterpolateLinear',
  Ot: 'InterpolateSmooth',
  Lt: 'ZeroCurvatureEnding',
  kt: 'ZeroSlopeEnding',
  Nt: 'WrapAroundEnding',
  Ft: 'NormalAnimationBlendMode',
  Ut: 'AdditiveAnimationBlendMode',
  // 模板测试 / 深度比较（同值双表）
  hr: 'NeverStencilFunc',
  mr: 'LessStencilFunc',
  _r: 'EqualStencilFunc',
  fr: 'LessEqualStencilFunc',
  gr: 'GreaterStencilFunc',
  vr: 'NotEqualStencilFunc',
  yr: 'GreaterEqualStencilFunc',
  br: 'AlwaysStencilFunc',
  Ar: 'NeverCompare',
  xr: 'LessCompare',
  wr: 'EqualCompare',
  Sr: 'LessEqualCompare',
  Er: 'GreaterCompare',
  Tr: 'NotEqualCompare',
  Cr: 'GreaterEqualCompare',
  Mr: 'AlwaysCompare',
  // 模板操作
  or: 'ZeroStencilOp',
  sr: 'KeepStencilOp',
  ar: 'ReplaceStencilOp',
  lr: 'IncrementStencilOp',
  cr: 'DecrementStencilOp',
  ur: 'IncrementWrapStencilOp',
  dr: 'DecrementWrapStencilOp',
  pr: 'InvertStencilOp',
  // Buffer usage
  Pr: 'StaticDrawUsage',
  Rr: 'DynamicDrawUsage',
  Ir: 'StreamDrawUsage',
  Br: 'StaticReadUsage',
  Dr: 'DynamicReadUsage',
  Or: 'StreamReadUsage',
  Lr: 'StaticCopyUsage',
  kr: 'DynamicCopyUsage',
  Nr: 'StreamCopyUsage',
  // 绘制 / 法线 / 坐标
  J: 'TrianglesDrawMode',
  Z: 'TriangleStripDrawMode',
  ee: 'TriangleFanDrawMode',
  Gt: 'TrianglesDrawMode',
  jt: 'TriangleStripDrawMode',
  Vt: 'TriangleFanDrawMode',
  qt: 'TangentSpaceNormalMap',
  Xt: 'ObjectSpaceNormalMap',
  jr: 'WebGLCoordinateSystem',
  Vr: 'WebGPUCoordinateSystem',
  te: 'NoBlending',
  ne: 'AdditiveBlending',
  ie: 'SubtractiveBlending',
  oe: 'MultiplyBlending',
  se: 'CustomBlending',
  ae: 'AgXToneMapping',
  // 对象字面量（首段 const 块）
  i: 'MOUSE',
  o: 'TOUCH',
};

export function parseConstAssignments(body, exportEnd) {
  const slice = body.slice(exportEnd);
  const m = slice.match(/^const ([\s\S]+?);(?=\s*(?:var |let |const |class |function |\/\/))/);
  if (!m) return { ordered: [], byVar: new Map() };

  const decl = m[1];
  const ordered = [];
  const byVar = new Map();

  const re =
    /([a-zA-Z_$][\w$]*)\s*=\s*("(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:e[-+]?\d+)?)/g;
  let match;
  while ((match = re.exec(decl))) {
    const varName = match[1];
    let value = match[2];
    if (value.startsWith('"')) value = JSON.parse(value);
    else value = Number(value);
    ordered.push({ var: varName, value });
    byVar.set(varName, value);
  }

  return { ordered, byVar };
}

function applySequenceMappings(ordered, varToName) {
  let cursor = 0;
  for (const seq of CONST_SEQUENCES) {
    for (let attempt = 0; attempt < ordered.length && cursor < ordered.length; attempt++) {
      const slice = ordered.slice(cursor, cursor + seq.names.length);
      if (slice.length < seq.names.length) break;
      const nums = slice.map((s) => s.value);
      if (nums.every((v) => typeof v === 'number' && Number.isInteger(v))) {
        slice.forEach((item, idx) => {
          if (!varToName.has(item.var)) varToName.set(item.var, seq.names[idx]);
        });
        cursor += seq.names.length;
        break;
      }
      cursor += 1;
    }
  }
}

function escapeVar(varName) {
  return varName.replace('$', '\\$');
}

/** 导出变量在模块顶层的最终绑定类型（class/function 会覆盖首段 const 数值） */
function lastModuleBinding(body, exportEnd, varName) {
  const escaped = escapeVar(varName);
  let last = null;
  const patterns = [
    { type: 'class', re: new RegExp(`\\bclass ${escaped}\\b`, 'g') },
    { type: 'function', re: new RegExp(`\\bfunction ${escaped}\\b`, 'g') },
    { type: 'const', re: new RegExp(`\\bconst ${escaped}=`, 'g') },
  ];
  for (const { type, re } of patterns) {
    let m;
    while ((m = re.exec(body))) {
      if (m.index > exportEnd) last = { type, index: m.index };
    }
  }
  return last;
}

function classChunk(body, varName) {
  const idx = body.search(new RegExp(`\\bclass ${escapeVar(varName)}\\b`));
  if (idx < 0) return null;
  const braceStart = body.indexOf('{', idx);
  if (braceStart < 0) return body.slice(idx, idx + 2500);
  let depth = 0;
  for (let i = braceStart; i < body.length; i++) {
    const ch = body[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return body.slice(idx, i + 1);
    }
  }
  return body.slice(idx, idx + 2500);
}

function resolveByInheritance(chunk) {
  const ext = chunk.match(/class \w+ extends (\w+)/);
  if (!ext) return null;
  const parent = ext[1];

  if (/ValueTypeName="bool"/.test(chunk)) return 'BooleanKeyframeTrack';
  if (/ValueTypeName="color"/.test(chunk)) return 'ColorKeyframeTrack';
  if (/ValueTypeName="number"/.test(chunk)) return 'NumberKeyframeTrack';
  if (/ValueTypeName="quaternion"/.test(chunk)) return 'QuaternionKeyframeTrack';
  if (/ValueTypeName="string"/.test(chunk)) return 'StringKeyframeTrack';
  if (/ValueTypeName="vector"/.test(chunk)) return 'VectorKeyframeTrack';

  if (/extends Gp/.test(chunk)) {
    if (/un\("img"\)|createElementNS.*img|HTMLImageElement/.test(chunk)) return 'ImageLoader';
    if (/setResponseType\("arraybuffer"\)/.test(chunk) && /parse\(/.test(chunk) && /width.*height/.test(chunk)) {
      return 'CompressedTextureLoader';
    }
    if (/JSON\.parse/.test(chunk)) return 'FileLoader';
    if (/setResponseType\("arraybuffer"\)/.test(chunk)) return 'FileLoader';
    return 'Loader';
  }

  if (/crossOrigin/.test(chunk) && /loadAsync/.test(chunk) && /setPath/.test(chunk)) return 'Loader';
  if (/itemStart/.test(chunk) && /itemEnd/.test(chunk) && /onStart/.test(chunk)) return 'LoadingManager';

  if (/extends Fh/.test(chunk) && /createPanner/.test(chunk)) return 'PositionalAudio';
  if (/extends zr/.test(chunk) && /_bindAction/.test(chunk)) return 'AnimationMixer';
  if (/extends Cp/.test(chunk)) return 'KeyframeTrack';
  if (/extends Uu/.test(chunk) && /isCubicBezierCurve/.test(chunk)) return 'CubicBezierCurve';
  if (/extends Zo/.test(chunk) && /isInstancedMesh/.test(chunk)) return 'InstancedMesh';
  if (/extends Yp/.test(chunk) && /isHemisphereLight/.test(chunk)) return 'HemisphereLight';
  if (/extends Lo/.test(chunk) && /RingGeometry|innerRadius/.test(chunk)) return 'RingGeometry';

  return null;
}

function resolveBySemantics(chunk) {
  if (/addEventListener\(e,t\)/.test(chunk) && /dispatchEvent/.test(chunk)) return 'EventDispatcher';
  if (/this\.origin/.test(chunk) && /this\.direction/.test(chunk)) return 'Ray';
  if (/parsedPath/.test(chunk) && /findNode/.test(chunk)) return 'PropertyBinding';
  if (/binding=e/.test(chunk) && /valueSize=r/.test(chunk) && /_slerp/.test(chunk)) return 'PropertyMixer';
  if (/_mixer=e/.test(chunk) && /_clip=t/.test(chunk)) return 'AnimationAction';
  if (/createAnalyser/.test(chunk) && /fftSize/.test(chunk)) return 'AudioAnalyser';
  if (/_lodPlanes/.test(chunk) && /_cubemapMaterial/.test(chunk)) return 'PMREMGenerator';
  if (/parameterPositions=e/.test(chunk) && /evaluate\(e\)/.test(chunk)) return 'Interpolant';
  return null;
}

function resolveClassName(varName, chunk) {
  const typeMatch = chunk.match(/this\.type\s*=\s*"([^"]+)"/);
  if (typeMatch) return typeMatch[1];

  const inherit = resolveByInheritance(chunk);
  if (inherit) return inherit;

  const semantic = resolveBySemantics(chunk);
  if (semantic) return semantic;

  if (/this\.radius\s*=/.test(chunk) && /this\.phi\s*=/.test(chunk) && /this\.theta\s*=/.test(chunk)) {
    return 'Spherical';
  }

  const isMatch =
    chunk.match(/(?:prototype\.|this\.)(is[A-Z][A-Za-z0-9]*)\s*=\s*!0/) ||
    chunk.match(/(?:prototype\.|this\.)(is[A-Z][A-Za-z0-9]*)\s*=\s*true/);
  if (isMatch) {
    const flag = isMatch[1].replace(/^is/, '');
    return IS_FLAG_TO_NAME[flag] ?? flag;
  }

  const warn = chunk.match(/THREE\.([A-Za-z0-9_]+)/);
  if (warn) return warn[1];

  return null;
}

function buildClassMap(body) {
  const map = new Map();
  const re = /\bclass ([A-Za-z_$][\w$]*)\b/g;
  let m;
  while ((m = re.exec(body))) {
    const varName = m[1];
    const chunk = classChunk(body, varName);
    if (!chunk) continue;
    const name = resolveClassName(varName, chunk);
    if (name) map.set(varName, name);
  }
  return map;
}

function resolveObjectVar(varName, body) {
  const patterns = [
    { re: new RegExp(`\\bconst ${escapeVar(varName)}=\\{`), slice: 500 },
    { re: new RegExp(`(?:^|,|\\n)\\s*${escapeVar(varName)}=\\{`), slice: 500 },
  ];
  for (const { re, slice } of patterns) {
    const idx = body.search(re);
    if (idx < 0) continue;
    const head = body.slice(idx, idx + slice);
    if (head.includes('getKeyframeOrder') || head.includes('flattenJSON')) return 'AnimationUtils';
    if (head.includes('toHalfFloat')) return 'DataUtils';
    if (head.includes('clone:') && head.includes('merge:')) return 'UniformsUtils';
    if (head.includes('LEFT:0,MIDDLE:1,RIGHT:2') || head.includes('LEFT:0, MIDDLE:1')) return 'MOUSE';
    if (head.includes('ROTATE:0') && head.includes('DOLLY_PAN')) return 'TOUCH';
    if (head.includes('DEG2RAD')) return 'MathUtils';
    if (head.includes('alphahash_fragment') || head.includes('lights_fragment_begin')) return 'ShaderChunk';
    if (head.includes('enabled:!1,files:')) return 'Cache';
    if (head.includes('meshbasic_vert') || (head.includes('basic:{') && head.includes('vertexShader'))) return 'ShaderLib';
    if (head.includes('common:{') && head.includes('diffuse:')) return 'ShaderLib';
    if (head.includes('workingColorSpace') && head.includes('enabled:!0')) return 'ColorManagement';
  }
  return null;
}

function resolveSingletonVar(varName, body) {
  const m = body.match(new RegExp(`const ${escapeVar(varName)}=new ([A-Za-z_$][\\w$]*)`));
  if (!m) return null;
  const ctor = m[1];
  const chunk = classChunk(body, ctor);
  if (!chunk) return ctor === 'Fp' ? 'DefaultLoadingManager' : null;
  if (/crossOrigin/.test(chunk) && /resolveURL/.test(chunk)) return 'LoadingManager';
  if (/crossOrigin/.test(chunk) && /loadAsync/.test(chunk)) return 'Loader';
  return null;
}

function resolveFunctionVar(varName, body, exportEnd) {
  const idx = body.search(new RegExp(`\\bfunction ${escapeVar(varName)}\\b`));
  if (idx < 0 || idx < exportEnd) return null;
  const head = body.slice(idx, idx + 400);
  if (/un\("canvas"\)/.test(head) || /createElementNS.*canvas/.test(head)) return 'createCanvasElement';
  if (/getTransfer/.test(head) && /\.UNSIGNED_BYTE/.test(head)) return 'WebGLUtils';
  return null;
}

export function resolveThreeAliases(body) {
  const exportStart = body.indexOf('r.d(t,{');
  const exportEnd = body.indexOf('});', exportStart) + 3;
  const exports = parseExports(body);
  const { ordered, byVar } = parseConstAssignments(body, exportEnd);
  const classMap = buildClassMap(body);
  const varToName = new Map();

  const rebound = new Set();
  for (const { var: v } of exports) {
    const binding = lastModuleBinding(body, exportEnd, v);
    // 仅 class 覆盖首段 const；内层 function 与导出常量同名时不视为重绑定
    if (binding?.type === 'class') rebound.add(v);
  }

  applySequenceMappings(ordered, varToName);

  for (const [varName, name] of Object.entries(VAR_NAME_OVERRIDES)) {
    if (!varToName.has(varName)) varToName.set(varName, name);
  }

  for (const [varName, value] of byVar) {
    if (rebound.has(varName) || varToName.has(varName)) continue;
    if (typeof value === 'number' && THREE_UNIQUE_VALUES[value]) {
      varToName.set(varName, THREE_UNIQUE_VALUES[value]);
    } else if (typeof value === 'string' && THREE_UNIQUE_VALUES[value] !== undefined) {
      varToName.set(varName, THREE_UNIQUE_VALUES[value]);
    }
  }

  for (const [varName, name] of classMap) {
    if (!varToName.has(varName)) varToName.set(varName, name);
  }

  for (const { var: v } of exports) {
    if (!varToName.has(v)) {
      const fnName = resolveFunctionVar(v, body, exportEnd);
      if (fnName) varToName.set(v, fnName);
    }
  }

  for (const [varName, name] of Object.entries(MANUAL_ALIASES)) {
    const exp = exports.find((e) => e.alias === varName);
    if (exp && !varToName.has(exp.var)) varToName.set(exp.var, name);
  }

  for (const exp of exports) {
    if (!varToName.has(exp.var)) {
      const obj = resolveObjectVar(exp.var, body);
      if (obj) varToName.set(exp.var, obj);
    }
    if (!varToName.has(exp.var)) {
      const singleton = resolveSingletonVar(exp.var, body);
      if (singleton) varToName.set(exp.var, singleton);
    }
  }

  const aliases = {};
  const unresolved = [];
  for (const { alias, var: v } of exports) {
    const name = ALIAS_OVERRIDES[alias] ?? varToName.get(v);
    if (name) aliases[alias] = name;
    else unresolved.push({ alias, var: v });
  }

  return { aliases, unresolved, exports, varToName };
}

function compareWithManual(extracted, manual) {
  const manualKeys = Object.keys(manual);
  const extractedKeys = Object.keys(extracted);
  const same = [];
  const different = [];
  const onlyManual = [];
  const onlyExtracted = [];

  for (const k of manualKeys) {
    if (extracted[k] === manual[k]) same.push(k);
    else if (extracted[k]) different.push({ alias: k, manual: manual[k], extracted: extracted[k] });
    else onlyManual.push({ alias: k, manual: manual[k] });
  }
  for (const k of extractedKeys) {
    if (!manual[k]) onlyExtracted.push({ alias: k, extracted: extracted[k] });
  }

  return { same, different, onlyManual, onlyExtracted };
}

export function writeOutputs(result) {
  const meta = {
    generatedAt: new Date().toISOString(),
    moduleId: '848',
    exportCount: result.exports.length,
    resolvedCount: Object.keys(result.aliases).length,
    unresolvedCount: result.unresolved.length,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(
    ALIASES_PATH,
    JSON.stringify({ meta, aliases: result.aliases, unresolved: result.unresolved }, null, 2) + '\n'
  );

  const crossRef = {
    aliases: result.aliases,
    files: CROSS_REF,
    meta,
  };
  fs.writeFileSync(CROSS_REF_PATH, JSON.stringify(crossRef, null, 2) + '\n');

  return { aliasesPath: ALIASES_PATH, crossRefPath: CROSS_REF_PATH, meta };
}

function main() {
  const source = fs.readFileSync(BUNDLE_PATH, 'utf8');
  const mod = extractModule848(source);
  if (!mod) throw new Error('未找到模块 848');

  const result = resolveThreeAliases(mod.body);
  const { meta } = writeOutputs(result);
  const cmp = compareWithManual(result.aliases, MANUAL_ALIASES);

  console.log('=== three_module 别名提取完成 ===');
  console.log(`模块 848 导出: ${meta.exportCount} 条`);
  console.log(`已解析可读名: ${meta.resolvedCount} 条`);
  console.log(`未解析: ${meta.unresolvedCount} 条`);
  console.log(`输出: ${ALIASES_PATH}`);
  console.log(`更新: ${CROSS_REF_PATH}`);
  console.log('');
  console.log('--- 与手工表 THREE_MODULE_ALIASES 对比 ---');
  console.log(`一致: ${cmp.same.length} / ${Object.keys(MANUAL_ALIASES).length}`);
  if (cmp.different.length) {
    console.log(`不一致 (${cmp.different.length}):`);
    for (const d of cmp.different) console.log(`  ${d.alias}: 手工=${d.manual} 自动=${d.extracted}`);
  }
  if (cmp.onlyManual.length) {
    console.log(`仅手工有 (${cmp.onlyManual.length}):`);
    for (const d of cmp.onlyManual) console.log(`  ${d.alias} → ${d.manual}`);
  }
  console.log(`新增自动解析: ${cmp.onlyExtracted.length} 条`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
