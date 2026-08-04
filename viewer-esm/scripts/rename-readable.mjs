/**
 * 为 unique/ 可读切片做符号注释与重命名（仅阅读副本，不影响 bundle 运行）
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'vendor', 'readable', 'bundle');
const UNIQUE_DIR = path.join(ROOT, 'unique');
const ALIASES_JSON = path.join(ROOT, 'three-aliases.json');

/** 手工兜底（extract-three-aliases 未运行时的最小集） */
const FALLBACK_ALIASES = {
  I9Y: 'Vector2',
  Pq0: 'Vector3',
  PTz: 'Quaternion',
  IUQ: 'Vector4',
  eaF: 'Mesh',
  NZq: 'LinearMipmapLinearFilter',
  UTZ: 'EquirectangularReflectionMapping',
  kyO: 'LinearToneMapping',
  OUM: 'UnsignedByteType',
  GWd: 'RGBAFormat',
  jf0: 'NoColorSpace',
  k6q: 'LinearFilter',
  bTm: 'BasicShadowMap',
  QP0: 'PCFShadowMap',
  Wk7: 'PCFSoftShadowMap',
  RyA: 'VSMShadowMap',
  l2R: 'Cache',
  cj9: 'MathUtils',
  bkx: 'UnsignedIntType',
  YHV: 'Spherical',
  B6O: 'CatmullRomCurve3',
  Q1f: 'Color',
  Zr2: 'LinearSRGBColorSpace',
  kn4: 'Matrix4',
};

export function loadThreeAliases() {
  if (fs.existsSync(ALIASES_JSON)) {
    const data = JSON.parse(fs.readFileSync(ALIASES_JSON, 'utf8'));
    return data.aliases ?? FALLBACK_ALIASES;
  }
  return FALLBACK_ALIASES;
}

export { FALLBACK_ALIASES };
export const THREE_MODULE_ALIASES = loadThreeAliases();

/** 璺ㄩ」鐩鐓э細viewer-esm unique 鈫?viewer chunk 鎷嗚В */
export const CROSS_REF = {
  'viewer-app.js': 'viewer/vendor/webgi/readable/unique/chunk-639/viewer-app.js',
  'add-base-plugins.js': 'viewer/vendor/webgi/readable/unique/chunk-639/viewer-app.js',
  'diamond-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/diamond.js',
  'asset-manager-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/asset-manager.js',
  'ground-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-639/contact-shadow-ground.js',
  'bloom-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/bloom.js',
  'ssao-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/ssao.js',
  'ssr-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/ssreflection.js',
  'gbuffer-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/gbuffer.js',
  'progressive-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/progressive.js',
  'tonemap-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/tonemap.js',
  'camera-view-plugin.js': 'viewer/vendor/webgi/readable/chunk-202/3036-camera-views.js',
  'plugin-base-class.js': 'viewer/vendor/webgi/readable/unique/chunk-202/plugin-base-class.js',
  'dropzone-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/dropzone.js',
  'combined-post-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/combined-post.js',
  'picking-plugin.js': 'viewer/vendor/webgi/readable/unique/chunk-202/picking.js',
  'chunk-412/asset-manager-loading-bar.js': 'viewer/vendor/webgi/readable/unique/chunk-412/asset-manager-loading-bar.js',
  'chunk-412/asset-manager-basic-popup.js': 'viewer/vendor/webgi/readable/unique/chunk-412/asset-manager-basic-popup.js',
  'chunk-412/depth-of-field.js': 'viewer/vendor/webgi/readable/unique/chunk-412/depth-of-field.js',
  'chunk-412/noise-bump-material.js': 'viewer/vendor/webgi/readable/unique/chunk-412/noise-bump-material.js',
  'chunk-412/ssgi.js': 'viewer/vendor/webgi/readable/unique/chunk-412/ssgi.js',
  'chunk-412/velocity-buffer.js': 'viewer/vendor/webgi/readable/unique/chunk-412/velocity-buffer.js',
  'chunk-412/chromatic-aberration.js': 'viewer/vendor/webgi/readable/unique/chunk-412/chromatic-aberration.js',
  'chunk-412/filmic-grain.js': 'viewer/vendor/webgi/readable/unique/chunk-412/filmic-grain.js',
  'chunk-202/plugin-base-class.js': 'viewer/vendor/webgi/readable/unique/chunk-202/plugin-base-class.js',
  'chunk-202/asset-catalog.js': 'viewer/vendor/webgi/readable/unique/chunk-202/asset-catalog.js',
  'chunk-639/extras-ui.js': 'viewer/vendor/webgi/readable/unique/chunk-639/extras-ui.js',
  'chunk-639/editor-setup-ui.js': 'viewer/vendor/webgi/readable/unique/chunk-639/editor-setup-ui.js',
};

const BASE_RENAMES = [
  [/class ViewerApp extends H\b/g, 'class ViewerApp extends CoreViewerBase /* minified: H */'],
  [/class AViewerPlugin extends H\b/g, 'class AViewerPlugin extends H /* minified: SimpleEventDispatcher */'],
  [/class (?!AViewerPlugin)(\w+Plugin) extends H\b/g, 'class $1 extends AViewerPlugin /* minified: H */'],
];

/** 鎻掍欢鐢熷懡鍛ㄦ湡鏂规硶涓?viewer 鍙傛暟鍚?*/
const VIEWER_LIFECYCLE_METHODS = ['onAdded', 'onRemove', 'onDispose', 'createPasses', 'passCtor', '_update'];

/** viewer 瀹炰緥涓婂父瑙佹垚鍛橈紙e 涓?viewer 鏃跺彲瀹夊叏鏇挎崲锛?*/
const VIEWER_MEMBER_PROPS = [
  'renderer', 'getPlugin', 'getPluginByType', 'scene', 'canvas', 'console',
  'addEventListener', 'removeEventListener', 'useGBufferDepth', 'useRgbm', 'enabled', 'container',
];

function applyRules(code, rules) {
  let out = code;
  for (const rule of rules) {
    if (typeof rule === 'function') {
      out = rule(out);
    } else {
      const [re, rep] = rule;
      out = out.replace(re, rep);
    }
  }
  return out;
}

/** 灏嗘彃浠舵柟娉曠鍚嶄腑鐨?e 鏀逛负 viewer锛屽苟鏇挎崲 e.<viewerMember> */
function renamePluginViewerContext(code) {
  let out = code;
  for (const method of VIEWER_LIFECYCLE_METHODS) {
    out = out.replace(new RegExp(`(async )?${method}\\(e\\)`, 'g'), `$1${method}(viewer)`);
  }
  for (const prop of VIEWER_MEMBER_PROPS) {
    out = out.replace(new RegExp(`\\be\\.${prop}\\b`, 'g'), `viewer.${prop}`);
  }
  out = out
    .replace(/\bmakeFilter\(e,/g, 'makeFilter(viewer,')
    .replace(/\(t = e\.getPlugin/g, '(t = viewer.getPlugin')
    .replace(/\(t = e\n/g, '(t = viewer\n')
    .replace(/null == e \? void 0 : viewer\./g, 'null == viewer ? void 0 : viewer.');
  return out;
}


function ensurePluginType(code, className, pluginType) {
  if (new RegExp(`${className}\\.PluginType\\s*=`).test(code)) return code;
  return code.replace(/\}\s*$/, `}\n${className}.PluginType = "${pluginType}";\n`);
}

/**
 * 各 unique 切片专用符号还原（对照 cross-ref.json 中 viewer chunk）
 * 规则顺序：签名 → 成员访问 → 构造函数参数 → PluginType
 */
const FILE_SPECIFIC = {
  'add-base-plugins.js': [
    [/async function addBasePlugins\(e,/g, 'async function addBasePlugins(viewer,'],
    [/\{ground:t=!0,bloom:r=!0,depthTonemap:n=!0,enableDrop:i=!1,importPopup:o=!1,interactionPrompt:s=!0\}/g,
      '{ ground = !0, bloom = !0, depthTonemap = !0, enableDrop = !1, importPopup = !1, interactionPrompt = !0 }'],
    [/\{\s*ground: t =/g, '{ ground ='],
    [/ground: t =/g, 'ground ='],
    [/bloom: r =/g, 'bloom ='],
    [/depthTonemap: n =/g, 'depthTonemap ='],
    [/enableDrop: i =/g, 'enableDrop ='],
    [/importPopup: o =/g, 'importPopup ='],
    [/interactionPrompt: s =/g, 'interactionPrompt ='],
    [/TonemapPlugin\(n \|\|/g, 'TonemapPlugin(depthTonemap ||'],
    [/new TonemapPlugin\(n\|\|/g, 'new TonemapPlugin(depthTonemap||'],
    [/, o &&/g, ', importPopup &&'],
    [/, i &&/g, ', enableDrop &&'],
    [/, s &&/g, ', interactionPrompt &&'],
    [/r&&await e\.getOrAddPlugin\(BloomPlugin\)/g, 'bloom && await e.getOrAddPlugin(BloomPlugin)'],
    [/t&&await e\.getOrAddPlugin\(GroundPlugin\)/g, 'ground && await e.getOrAddPlugin(GroundPlugin)'],
    [/r && await viewer\.getOrAddPlugin\(BloomPlugin\)/g, 'bloom && await viewer.getOrAddPlugin(BloomPlugin)'],
    [/t && await viewer\.getOrAddPlugin\(GroundPlugin\)/g, 'ground && await viewer.getOrAddPlugin(GroundPlugin)'],
    [/await e\n/g, 'await viewer\n'],
    [/await e /g, 'await viewer '],
    [/\be\.getOrAddPlugin/g, 'viewer.getOrAddPlugin'],
    [/\be\.addPlugin/g, 'viewer.addPlugin'],
    [/\be\.useRgbm/g, 'viewer.useRgbm'],
    [/\be\.renderer/g, 'viewer.renderer'],
  ],

  'asset-manager-plugin.js': [
    [/constructor\(e, t, \{\s*simpleCache: r = !1,\s*storage: n\s*\}\s*=\s*\{\}\)/g,
      'constructor(importer, materialsManager, { simpleCache = !1, storage } = {})'],
    [/constructor\(e,t,\{simpleCache:r=!1,storage:n\}=\{\}\)/g,
      'constructor(importer,materialsManager,{simpleCache=!1,storage}={})'],
    ['(r || n) && (r &&', '(simpleCache || storage) && (simpleCache &&'],
    ['this._importer = e', 'this._importer = importer'],
    ['this._materials = t', 'this._materials = materialsManager'],
    ['this.storage = n', 'this.storage = storage'],
    [/onAdded\(e\)/g, 'onAdded(viewer)'],
    [/onRemove\(e\)/g, 'onRemove(viewer)'],
    [/this\._viewer = e,/g, 'this._viewer = viewer,'],
    [/\be === this\._viewer\b/g, 'viewer === this._viewer'],
    [/\bxe\(/g, 'arrayBufferToBase64('],
    [/\bke\(/g, 'base64ToArrayBuffer('],
    [/\bEe\(/g, 'getTypedArray('],
    (code) => code.replace(/\be\.getPluginByType\("debug"\)/g, 'viewer.getPluginByType("debug")')
      .replace(/\bnew AssetImporter\(e,/g, 'new AssetImporter(viewer,')
      .replace(/\bn\.match\(/g, 'storage.match(')
      .replace(/\bn\.delete\(/g, 'storage.delete(')
      .replace(/await n\.put/g, 'await storage.put')
      .replace(/\bn && window\.Cache/g, 'storage && window.Cache')
      .replace(/\bn instanceof window\.Cache/g, 'storage instanceof window.Cache'),
  ],

  'ground-plugin.js': [
    [/constructor\(e = \{\}, t = !1\)/g, 'constructor(options = {}, showDebug = !1)'],
    [/constructor\(e=\{\},t=!1\)/g, 'constructor(options={},showDebug=!1)'],
    ['super(e)', 'super(options)'],
    ['this._showDebug = t', 'this._showDebug = showDebug'],
    ['t && this.dependencies', 'showDebug && this.dependencies'],
    ['this._showDebug = showDebug, t && this', 'this._showDebug = showDebug, showDebug && this'],
    (code) => renamePluginViewerContext(code),
    (code) => ensurePluginType(code, 'GroundPlugin', 'Ground'),
  ],

  'bloom-plugin.js': [
    (code) => renamePluginViewerContext(code),
    (code) => ensurePluginType(code, 'BloomPlugin', 'Bloom'),
  ],

  'ssao-plugin.js': [
    (code) => renamePluginViewerContext(code),
    [/updateGBuffer\(e, t\)/g, 'updateGBuffer(mesh, flags)'],
    [/updateGBuffer\(viewer, t\)/g, 'updateGBuffer(mesh, flags)'],
    [/new SSAOPass\(viewer\.renderer, this\._aoTarget/g, 'new SSAOPass(viewer.renderer, this._aoTarget'],
    (code) => ensurePluginType(code, 'SSAOPlugin', 'SSAO'),
  ],

  'ssr-plugin.js': [
    (code) => renamePluginViewerContext(code),
    [/new SSRPass\(viewer\.renderer, this\._ssrTarget/g, 'new SSRPass(viewer.renderer, this._ssrTarget'],
    [/\.map\(\(e => Fe\(/g, '.map((child => getOrCall('],
    (code) => ensurePluginType(code, 'SSRPlugin', 'SSReflection'),
  ],

  'gbuffer-plugin.js': [
    [/constructor\(e = !0, t = !1, r = three_module\.(?:NoBlending|UnsignedIntType|bkx)/g,
      'constructor(renderFlagsBuffer = !0, renderDepthTexture = !1, depthTextureType = three_module.NoBlending /* bkx */'],
    [/constructor\(e=!0,t=!1,r=three_module\.(?:bkx|NoBlending|UnsignedIntType)/g,
      'constructor(renderFlagsBuffer=!0,renderDepthTexture=!1,depthTextureType=three_module.NoBlending'],
    ['this.renderFlagsBuffer = e', 'this.renderFlagsBuffer = renderFlagsBuffer'],
    ['this.renderDepthTexture = t', 'this.renderDepthTexture = renderDepthTexture'],
    ['this.depthTextureType = r', 'this.depthTextureType = depthTextureType'],
    (code) => renamePluginViewerContext(code),
    (code) => ensurePluginType(code, 'GBufferPlugin', 'GBuffer'),
  ],

  'progressive-plugin.js': [
    [/constructor\(e = 2 \* offsets\.length\)/g, 'constructor(maxFrameCount = 2 * offsets.length)'],
    [/constructor\(e=2\*offsets\.length\)/g, 'constructor(maxFrameCount=2*offsets.length)'],
    ['this.maxFrameCount = e', 'this.maxFrameCount = maxFrameCount'],
    [/\(null===(e=t\._viewer)\|\|void 0===e\?void 0:e\.renderer/g,
      '(null===(frameViewer=t._viewer)||void 0===frameViewer?void 0:frameViewer.renderer'],
    [/\(null === \(e = t\._viewer\) \|\| void 0 === e \? void 0 : e\.renderer/g,
      '(null === (frameViewer = t._viewer) || void 0 === frameViewer ? void 0 : frameViewer.renderer'],
    [/\(null === \(e = t\._viewer\) \|\| void 0 === e \? void 0 : viewer\.renderer/g,
      '(null === (frameViewer = t._viewer) || void 0 === frameViewer ? void 0 : frameViewer.renderer'],
    [/\(null===(e=t\._viewer)\|\|void 0===e\?void 0:viewer\.renderer/g,
      '(null===(frameViewer=t._viewer)||void 0===frameViewer?void 0:frameViewer.renderer'],
    (code) => renamePluginViewerContext(code),
    (code) => ensurePluginType(code, 'ProgressivePlugin', 'Progressive'),
  ],

  'tonemap-plugin.js': [
    [/constructor\(e = !0\)/g, 'constructor(depthTonemap = !0)'],
    [/constructor\(e=!0\)/g, 'constructor(depthTonemap=!0)'],
    ['this.depthTonemap = e', 'this.depthTonemap = depthTonemap'],
    (code) => renamePluginViewerContext(code),
    (code) => ensurePluginType(code, 'TonemapPlugin', 'Tonemap'),
  ],

  'camera-view-plugin.js': [
    (code) => renamePluginViewerContext(code),
    (code) => ensurePluginType(code, 'CameraViewPlugin', 'CameraViews'),
  ],
};

function applyThreeAliases(code) {
  const aliases = loadThreeAliases();
  let out = code;
  for (const [min, readable] of Object.entries(aliases)) {
    const re = new RegExp(`three_module\\.${min}\\b`, 'g');
    out = out.replace(re, `three_module.${readable} /* ${min} */`);
  }
  // 已带注释的别名保持 idempotent
  for (const [min, readable] of Object.entries(aliases)) {
    const re = new RegExp(`three_module\\.${readable} /\\* ${min} \\*/`, 'g');
    out = out.replace(re, `three_module.${readable} /* ${min} */`);
  }
  return out;
}

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const DIAMOND_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'diamond-plugin.body.js');
const ASSET_MANAGER_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'asset-manager-plugin.body.js');
const BLOOM_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'bloom-plugin.body.js');
const GBUFFER_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'gbuffer-plugin.body.js');
const GROUND_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'ground-plugin.body.js');
const CAMERA_VIEW_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'camera-view-plugin.body.js');
const SSAO_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'ssao-plugin.body.js');
const SSR_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'ssr-plugin.body.js');
const VIEWER_APP_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'viewer-app.body.js');
const PROGRESSIVE_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'progressive-plugin.body.js');
const TONEMAP_BODY_PATH = path.join(SCRIPTS_DIR, 'templates', 'tonemap-plugin.body.js');
/** 已还原标记：prepareDiamondMesh 使用语义参数名 */
const DIAMOND_READABLE_MARKER = 'prepareDiamondMesh(mesh, {';
/** 已还原标记：onAdded 内正确绑定 viewer */
const ASSET_MANAGER_READABLE_MARKER = 'async addAsset(asset, options = {})';
/** 已还原标记：BloomPass 完整类 + filter 链注释 */
const BLOOM_READABLE_MARKER = 'class BloomPass extends ShaderPass2';
/** 已还原标记：DepthNormalMaterial + GBufferRenderPass + filter 链注释 */
const GBUFFER_READABLE_MARKER = 'class DepthNormalMaterial extends ShaderMaterial2';
/** 已还原标记：_createMesh 中 reflector / ssrPass 语义名 */
const GROUND_READABLE_MARKER = 'const reflector = new Reflector2';
/** 已还原标记：_wheel(wheelEvent) 与 timeout() 语义名 */
const CAMERA_VIEW_READABLE_MARKER = '_wheel(wheelEvent)';
/** 已还原标记：抖动偏移表 + filter 链注释 */
const PROGRESSIVE_READABLE_MARKER = 'const PROGRESSIVE_JITTER_OFFSETS';
/** 已还原标记：TonemapExtension + tonemapping shader + Uncharted2 注入 */
const TONEMAP_READABLE_MARKER = 'class TonemapExtension';
/** 已还原标记：SSAOPass 构造函数语义参数名 */
const SSAO_READABLE_MARKER = 'constructor(renderer, aoTarget, unpackSnippet)';
/** 已还原标记：SSRPass 构造函数语义参数名 */
const SSR_READABLE_MARKER = 'constructor(renderer, ssrTarget, unpackSnippet)';
/** 已还原标记：SSAO 管线文档头（防重复拼接） */
const SSAO_PIPELINE_MARKER = '* SSAO 渲染管线（对照 chunk-202/ssao.js + bundle SSAOPass）';
/** 已还原标记：SSR 管线文档头（防重复拼接） */
const SSR_PIPELINE_MARKER = '* SSR 渲染管线（对照 chunk-202/ssreflection.js + bundle SSRPass）';
/** 已还原标记：ViewerApp 核心方法使用语义参数名 */
const VIEWER_APP_READABLE_MARKER = 'async addPlugin(PluginClass, ...args)';

function spliceDiamondReadable(code) {
  const marker = code.indexOf('class DiamondPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(DIAMOND_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function spliceBloomReadable(code) {
  const marker = code.indexOf('class BloomPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(BLOOM_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function spliceGbufferReadable(code) {
  const marker = code.indexOf('class GBufferPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(GBUFFER_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function spliceGroundReadable(code) {
  const marker = code.indexOf('class GroundPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(GROUND_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function spliceCameraViewReadable(code) {
  const marker = code.indexOf('class CameraViewPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(CAMERA_VIEW_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function findProgressiveSpliceStart(code) {
  if (code.includes(PROGRESSIVE_READABLE_MARKER)) {
    const dup = code.match(/const offsets\s*=\s*\[/);
    if (dup) return dup.index;
    return -1;
  }
  const re = /const offsets\s*=\s*\[/;
  const m = code.match(re);
  if (m) return m.index;
  const markers = ['var ProgressivePlugin_decorate', 'class ProgressivePlugin'];
  for (const marker of markers) {
    const idx = code.indexOf(marker);
    if (idx >= 0) return idx;
  }
  return -1;
}

function spliceProgressiveReadable(code) {
  const marker = findProgressiveSpliceStart(code);
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(PROGRESSIVE_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function findTonemapSpliceStart(code) {
  const markers = ['/** ToneMapping 片元', 'var TonemapPlugin_decorate', 'var tonemapping', 'let TonemapExtension', 'class TonemapExtension', 'class TonemapPlugin'];
  for (const marker of markers) {
    const idx = code.indexOf(marker);
    if (idx >= 0) return idx;
  }
  const re = /var tonemapping\s*=\s*["`]/;
  const m = code.match(re);
  return m ? m.index : -1;
}

function spliceTonemapReadable(code) {
  const marker = findTonemapSpliceStart(code);
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(TONEMAP_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

/**
 * diamond-plugin.js 符号还原（对照 chunk-202/diamond.js）
 * extract 产物整类替换为 templates/diamond-plugin.body.js（已含 three_module 别名注释）
 */
function applyDiamondRenames(code) {
  if (code.includes(DIAMOND_READABLE_MARKER)) return code;
  return spliceDiamondReadable(code);
}

function spliceReadableBody(code, classMarker, bodyPath, readableMarker) {
  if (code.includes(readableMarker)) return code;
  const marker = code.indexOf(classMarker);
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(bodyPath, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function applySsaoRenames(code) {
  if (code.includes(SSAO_PIPELINE_MARKER)) return code;
  const marker = code.indexOf('class BilateralFilterPass') >= 0
    ? code.indexOf('class BilateralFilterPass')
    : code.indexOf('class SSAOPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(SSAO_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function applySsrRenames(code) {
  if (code.includes(SSR_PIPELINE_MARKER)) return code;
  const ssrPassIdx = code.indexOf('let SSRPass');
  const pluginIdx = code.indexOf('class SSRPlugin');
  const marker = ssrPassIdx >= 0 ? ssrPassIdx : pluginIdx;
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(SSR_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

function spliceAssetManagerReadable(code) {
  const marker = code.indexOf('class AssetManagerPlugin');
  if (marker < 0) return code;
  const header = code.slice(0, marker).replace(/^\uFEFF/, '');
  const body = fs.readFileSync(ASSET_MANAGER_BODY_PATH, 'utf8').replace(/^\uFEFF/, '');
  return header + body.trimEnd() + '\n';
}

/**
 * asset-manager-plugin.js 深度还原（对照 chunk-202/asset-manager.js class P）
 * extract 产物整类替换为 templates/asset-manager-plugin.body.js
 */
function applyAssetManagerRenames(code) {
  if (code.includes(ASSET_MANAGER_READABLE_MARKER)) return code;
  return spliceAssetManagerReadable(code);
}

/**
 * bloom-plugin.js 深度还原（对照 chunk-202/bloom.js）
 * extract 产物整段替换为 templates/bloom-plugin.body.js（含 BloomPass + filter 链）
 */
function applyBloomRenames(code) {
  if (code.includes(BLOOM_READABLE_MARKER)) return code;
  return spliceBloomReadable(code);
}

/**
 * gbuffer-plugin.js 深度还原（对照 chunk-202/gbuffer.js）
 * extract 产物整段替换为 templates/gbuffer-plugin.body.js（含 DepthNormalMaterial + GBufferRenderPass）
 */
function applyGbufferRenames(code) {
  if (code.includes(GBUFFER_READABLE_MARKER)) return code;
  return spliceGbufferReadable(code);
}

/**
 * ground-plugin.js 深度还原（ShadowMapBaker transitionOpacity / groundMapMode；
 * 对照 cross-ref contact-shadow-ground.js 中接触阴影 blur uniform h/v）
 */
function applyGroundRenames(code) {
  if (code.includes(GROUND_READABLE_MARKER)) return code;
  return spliceGroundReadable(code);
}

/**
 * camera-view-plugin.js 深度还原（对照 chunk-202/camera-views.js）
 */
function applyCameraViewRenames(code) {
  if (code.includes(CAMERA_VIEW_READABLE_MARKER)) return code;
  return spliceCameraViewReadable(code);
}

/**
 * progressive-plugin.js 深度还原（对照 chunk-202/progressive.js）
 */
function applyProgressiveRenames(code) {
  if (code.includes(PROGRESSIVE_READABLE_MARKER) && !/const offsets\s*=\s*\[/.test(code)) return code;
  return spliceProgressiveReadable(code);
}

/**
 * tonemap-plugin.js 深度还原（对照 chunk-202/tonemap.js）
 */
function applyTonemapRenames(code) {
  if (code.includes(TONEMAP_READABLE_MARKER) && !code.includes('var TonemapPlugin_decorate') && !/var tonemapping\s*=\s*["`]/.test(code)) return code;
  return spliceTonemapReadable(code);
}

/**
 * viewer-app.js 深度还原（对照 chunk-639 / bundle 运行时切片）
 * extract 产物整类替换为 templates/viewer-app.body.js
 */
function applyViewerAppRenames(code) {
  if (code.includes(VIEWER_APP_READABLE_MARKER)) return code;
  return spliceReadableBody(code, 'class ViewerApp', VIEWER_APP_BODY_PATH, VIEWER_APP_READABLE_MARKER);
}

function applyRenames(code, file) {
  let out = code;
  for (const [re, rep] of BASE_RENAMES) {
    out = out.replace(re, rep);
  }
  if (file === 'asset-manager-plugin.js') {
    out = applyAssetManagerRenames(out);
  }
  if (FILE_SPECIFIC[file]) {
    out = applyRules(out, FILE_SPECIFIC[file]);
  }
  if (file === 'diamond-plugin.js') {
    out = applyDiamondRenames(out);
  }
  if (file === 'viewer-app.js') {
    out = applyViewerAppRenames(out);
  }
  if (file === 'bloom-plugin.js') {
    out = applyBloomRenames(out);
  }
  if (file === 'gbuffer-plugin.js') {
    out = applyGbufferRenames(out);
  }
  if (file === 'ground-plugin.js') {
    out = applyGroundRenames(out);
  }
  if (file === 'camera-view-plugin.js') {
    out = applyCameraViewRenames(out);
  }
  if (file === 'ssao-plugin.js') {
    out = applySsaoRenames(out);
  }
  if (file === 'ssr-plugin.js') {
    out = applySsrRenames(out);
  }
  if (file === 'progressive-plugin.js') {
    out = applyProgressiveRenames(out);
  }
  if (file === 'tonemap-plugin.js') {
    out = applyTonemapRenames(out);
  }
  return applyThreeAliases(out);
}

function enrichHeader(content, file) {
  const cross = CROSS_REF[file];
  if (!cross || content.includes('@crossRef')) return content;
  return content.replace(' */', ` * @crossRef ${cross}\n */`);
}

export function renameReadableDir(dir = UNIQUE_DIR) {
  const results = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const filePath = path.join(dir, file);
    let code = fs.readFileSync(filePath, 'utf8');
    code = enrichHeader(code, file);
    code = applyRenames(code, file);
    fs.writeFileSync(filePath, code, 'utf8');
    results.push(file);
  }
  const aliases = loadThreeAliases();
  fs.writeFileSync(
    path.join(path.dirname(dir), 'cross-ref.json'),
    JSON.stringify({ aliases, files: CROSS_REF }, null, 2) + '\n'
  );
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = renameReadableDir();
  console.log(`已重命名 ${files.length} 个 unique 文件`);
  console.log('  cross-ref.json 已更新');
}
