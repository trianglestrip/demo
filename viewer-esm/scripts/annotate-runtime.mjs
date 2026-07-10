/**
 * runtime/ 引导代码可读化：注释 webpack 流程、生成 WebGI 导出清单、锚点目录
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { UNIQUE_EXPORT_SUFFIXES, UNIQUE_SYMBOLS } from './bundle-layers.mjs';
import { extractAppRuntime } from './extract-bundle-core.mjs';

const THREE_CONSTANT_RE =
  /(?:Equation|Operation|Blending|Factor|Compare|Depth|Stencil(?:Func|Op)?|Format|Mapping|Wrapping|Filter|Type|ToneMapping|ColorSpace|Transfer|Primaries|Usage|DrawMode|Ending|Encoding|BindMode|ShadowMap|Side|AnimationBlendMode|CoordinateSystem)$/;

const THREE_LITERALS = new Set([
  'MOUSE',
  'TOUCH',
  'REVISION',
  'TYPED_ARRAYS',
  'GLSL1',
  'GLSL3',
  'NoBlending',
  'NoColorSpace',
  'NoToneMapping',
  'LoopOnce',
  'LoopRepeat',
  'LoopPingPong',
]);

/** 解析 export 名 → 混淆键 映射（位于应用运行时末尾） */
export function parseExportNameMapping(appRuntimeBody) {
  const map = new Map();
  const re = /__webpackgi_exports__(\w+)=__webpackgi_exports__\.(\w+)/g;
  for (const m of appRuntimeBody.matchAll(re)) {
    map.set(m[1], m[2]);
  }
  return map;
}

/** 解析 webpack-bootstrap 内 __webpackgi_exports__ 绑定表（混淆键 → return 表达式） */
export function parseWebpackExportBindings(webpackBootstrap) {
  const map = new Map();
  const block = webpackBootstrap.match(
    /__webpackgi_require__\.d\(__webpackgi_exports__,\s*\{([\s\S]*)\}\),\s*\n\s*function\(e\)/
  );
  if (!block) return map;
  const re = /(\w+):\s*function\(\)\s*\{\s*return\s+([^}\n]+)/g;
  for (const m of block[1].matchAll(re)) {
    map.set(m[1], m[2].trim());
  }
  return map;
}

/** 解析 export-bootstrap 的 ESM 导出名 */
export function parseExportNames(exportBootstrap) {
  const names = [];
  for (const m of exportBootstrap.matchAll(/__webpackgi_exports__(\w+) as (\w+)/g)) {
    names.push({ key: m[1], exportName: m[2] });
  }
  return names;
}

function isThreeConstant(name) {
  if (THREE_LITERALS.has(name)) return true;
  return THREE_CONSTANT_RE.test(name);
}

function isWebGiSymbol(name) {
  if (UNIQUE_SYMBOLS.includes(name)) return true;
  if (UNIQUE_EXPORT_SUFFIXES.some((s) => name.endsWith(s))) return true;
  if (name.endsWith('Plugin')) return true;
  if (/Material2$/.test(name)) return true;
  if (/Controls[23]$/.test(name)) return true;
  if (/Loader2$|Exporter2$|Writer2$|Composer2$/.test(name)) return true;
  if (name.endsWith('PresetGroup') || name.endsWith('Recorder') || name.endsWith('RecorderPlugin')) return true;
  if (/^(add|setup|ui)[A-Z]/.test(name)) return true;
  if (name.endsWith('App') || name === 'ViewerState') return true;
  if (name.endsWith('Pass') && !isThreeConstant(name)) return true;
  if (/^[a-z]/.test(name) && !isThreeConstant(name)) return true;
  return false;
}

function classifyExport(exportName, bindingReturn) {
  if (bindingReturn && /three_module\./.test(bindingReturn)) {
    return 'three-reexport';
  }
  if (isThreeConstant(exportName)) return 'three-constant';
  if (isWebGiSymbol(exportName)) return 'webgi';
  if (/^[a-z]/.test(exportName)) return 'webgi-utility';
  if (bindingReturn && /^[A-Z]\w*$/.test(bindingReturn) && !bindingReturn.includes('.')) {
    return 'webgi';
  }
  return 'ambiguous';
}

function categorizeWebGi(name) {
  if (name.endsWith('Plugin')) return 'plugins';
  if (/Material2$/.test(name) || name.endsWith('Material')) return 'materials';
  if (name.endsWith('App') || name === 'ViewerState') return 'apps';
  if (/^(add|setup)/.test(name)) return 'setup';
  if (/^ui[A-Z]/.test(name)) return 'ui';
  if (/^[a-z]/.test(name)) return 'utilities';
  return 'other';
}

/** 生成 webgi-only-exports.json */
export function buildWebGiOnlyExports(webpackBootstrap, exportBootstrap, appRuntimeBody = '') {
  const bindings = parseWebpackExportBindings(webpackBootstrap);
  const nameToKey = parseExportNameMapping(appRuntimeBody);
  const exports = parseExportNames(exportBootstrap);
  const webgiOnly = [];
  const filtered = { threeReexport: [], threeConstant: [], ambiguous: [] };
  const byCategory = {};

  for (const { exportName } of exports) {
    const minKey = nameToKey.get(exportName) ?? null;
    const bindingReturn = minKey ? (bindings.get(minKey) ?? null) : null;
    const kind = classifyExport(exportName, bindingReturn);
    if (kind === 'webgi' || kind === 'webgi-utility') {
      webgiOnly.push(exportName);
      const cat = categorizeWebGi(exportName);
      (byCategory[cat] ??= []).push(exportName);
    } else if (kind === 'three-reexport') {
      filtered.threeReexport.push(exportName);
    } else if (kind === 'three-constant') {
      filtered.threeConstant.push(exportName);
    } else {
      filtered.ambiguous.push(exportName);
    }
  }

  for (const k of Object.keys(byCategory)) {
    byCategory[k].sort();
  }

  return {
    meta: {
      totalExports: exports.length,
      webgiCount: webgiOnly.length,
      filteredThreeReexports: filtered.threeReexport.length,
      filteredThreeConstants: filtered.threeConstant.length,
      ambiguousCount: filtered.ambiguous.length,
    },
    webgiOnly: webgiOnly.sort(),
    byCategory,
    filtered,
  };
}

const WEBPACK_SECTION_COMMENTS = [
  {
    pattern: /^= \{\}, leafPrototypes/m,
    comment: [
      '/* ═══════════════════════════════════════════════════════════════',
      ' * Webpack 运行时引导（webgi-bundle.mjs 入口逻辑）',
      ' *',
      ' * 全局状态：模块表 __webpackgi_modules__、缓存 __webpackgi_module_cache__',
      ' * 下列变量为 chunk 加载与命名空间辅助（leafPrototypes / inProgress 等）',
      ' * ═══════════════════════════════════════════════════════════════ */',
    ].join('\n'),
  },
  {
    pattern: /^function __webpackgi_require__/m,
    comment: [
      '/* ── 1. 模块加载核心 ──',
      ' * __webpackgi_require__(moduleId)',
      ' *   → 查缓存 __webpackgi_module_cache__[id]',
      ' *   → 未命中则创建 { id, exports } 并执行 __webpackgi_modules__[id]',
      ' *   → 返回 module.exports',
      ' */',
    ].join('\n'),
  },
  {
    pattern: /^__webpackgi_require__\.m = __webpackgi_modules__/m,
    comment: [
      '/* ── 2. 运行时辅助方法 ──',
      ' * .m   模块表引用',
      ' * .n   默认导出包装（__esModule → .default）',
      ' * .t   命名空间 / 动态 import 兼容',
      ' * .d   Object.defineProperty getter 批量定义',
      ' * .f   chunk 加载函数表',
      ' * .e   Promise.all 并行拉取 chunk',
      ' * .u   chunk 文件名：{id}.mjs',
      ' * .o   hasOwnProperty',
      ' * .l   动态插入 <script type="module"> 加载 chunk',
      ' * .r   标记 __esModule + Symbol.toStringTag',
      ' */',
    ].join('\n'),
  },
  {
    pattern: /^\s*function\(\) \{\s*\n\s*var e;\s*\n\s*if \("string" == typeof import\.meta\.url/m,
    comment: [
      '/* ── 3. publicPath ──',
      ' * 从 import.meta.url 去掉 hash/query/文件名，追加 "../../"',
      ' * 结果写入 __webpackgi_require__.p，供 .l() 拼接 chunk URL',
      ' */',
    ].join('\n'),
  },
  {
    pattern: /^\s*function\(\) \{\s*\n\s*var e = \{\s*\n\s*573: 0/m,
    comment: [
      '/* ── 4. 异步 chunk 加载 ──',
      ' * __webpackgi_require__.f.j：按 chunk id 创建 Promise，调用 .l() 拉取 .mjs',
      ' * self.webpackChunkwebgi 队列：push 时合并模块并 resolve 等待中的 Promise',
      ' * chunk 573 为初始已加载块（状态 0 = ready）',
      ' */',
    ].join('\n'),
  },
  {
    pattern: /^var __webpackgi_exports__ = \{\}/m,
    comment: [
      '/* ── 5. 公共导出表 ──',
      ' * __webpackgi_exports__：混淆键 → getter，映射到应用符号或 three_module.*',
      ' * 末尾 export { … } 再导出为 ESM（见 export-bootstrap.js）',
      ' * WebGI 专属符号清单 → runtime/webgi-only-exports.json',
      ' */',
    ].join('\n'),
  },
];

function stripRuntimeAnnotations(code) {
  return code
    .replace(/\/\* ═+[\s\S]*?═+ \*\/\n*/g, '')
    .replace(/\/\* ── \d+\.[\s\S]*?\*\/\n*/g, '');
}

/** 为 webpack-bootstrap.js 注入分段注释 */
export function annotateWebpackBootstrap(code) {
  let out = stripRuntimeAnnotations(code);
  for (const { pattern, comment } of [...WEBPACK_SECTION_COMMENTS].reverse()) {
    if (pattern.test(out)) {
      out = out.replace(pattern, `${comment}\n$&`);
    }
  }
  return out;
}

const SLICE_PATTERNS = {
  'viewer-app.js': /class ViewerApp extends \w+/,
  'add-base-plugins.js': /async function addBasePlugins\(/,
  'diamond-plugin.js': /PluginType="Diamond"/,
  'asset-manager-plugin.js': /class AssetManagerPlugin extends/,
  'ground-plugin.js': /PluginType="Ground"/,
  'bloom-plugin.js': /class BloomPlugin extends \w+/,
  'ssao-plugin.js': /class SSAOPlugin extends \w+/,
  'ssr-plugin.js': /class SSRPlugin extends \w+/,
  'gbuffer-plugin.js': /class GBufferPlugin extends \w+/,
  'progressive-plugin.js': /class ProgressivePlugin extends \w+/,
  'tonemap-plugin.js': /class TonemapPlugin extends \w+/,
  'camera-view-plugin.js': /class CameraViewPlugin extends \w+/,
};

const EXTRA_ANCHORS = [
  { label: 'CoreViewerApp', pattern: /class CoreViewerApp extends/ },
  { label: 'ShaderMaterial2', pattern: /class ShaderMaterial2 extends/ },
  { label: 'MeshStandardMaterial2', pattern: /class MeshStandardMaterial2 extends/ },
  { label: 'setupCoreWebGiViewer', pattern: /function setupCoreWebGiViewer\(/ },
  { label: 'addEditorPlugins', pattern: /async function addEditorPlugins\(/ },
  { label: 'DiamondMaterial', pattern: /class DiamondMaterial extends/ },
  { label: 'MaterialManager', pattern: /class MaterialManager extends/ },
  { label: 'RootScene', pattern: /class RootScene extends/ },
];

/** 扫描应用运行时，生成锚点目录 */
export function buildAnchorIndex(appRuntimeBody, slices = []) {
  const entries = [];
  const seen = new Set();

  for (const slice of slices) {
    const baseFile = path.basename(slice.file);
    const pattern = SLICE_PATTERNS[baseFile];
    if (!pattern) continue;
    const offset = appRuntimeBody.search(pattern);
    if (offset < 0) continue;
    const key = slice.file.startsWith('unique/') ? slice.file : `unique/${slice.file}`;
    seen.add(key);
    entries.push({
      target: key,
      offset,
      size: slice.size,
      symbol: pattern.source.replace(/\\/g, ''),
    });
  }

  for (const { label, pattern } of EXTRA_ANCHORS) {
    const offset = appRuntimeBody.search(pattern);
    if (offset < 0 || seen.has(label)) continue;
    seen.add(label);
    entries.push({
      target: '(未切片)',
      offset,
      symbol: label,
    });
  }

  return entries.sort((a, b) => a.offset - b.offset);
}

function formatOffset(n) {
  return n.toLocaleString('en-US').padStart(10);
}

/** 为 app-runtime.frag.js 生成锚点目录注释块 */
export function formatAnchorIndexComment(index, totalSize) {
  const lines = [
    '/* ── 锚点目录（应用运行时内字节偏移） ──',
    ` * 总大小: ${totalSize.toLocaleString()} bytes`,
    ' *',
    ' *   offset      size        目标                     符号',
    ' *   ──────────  ──────────  ───────────────────────  ─────────────────────────',
  ];

  for (const e of index) {
    const size = e.size ? String(e.size).padStart(10) : '        — ';
    lines.push(
      ` *   ${formatOffset(e.offset)}  ${size}  ${e.target.padEnd(23)}  ${e.symbol}`
    );
  }

  lines.push(' */', '');
  return lines.join('\n');
}

/** 写入 runtime/ 可读化产物 */
export function annotateRuntimeDir({
  runtimeDir,
  webpackBootstrap,
  exportBootstrap,
  appRuntimeBody,
  appRuntimeSize,
  slices = [],
  appRuntimeHeader = '',
}) {
  const annotatedWebpack = annotateWebpackBootstrap(webpackBootstrap);
  const anchorIndex = buildAnchorIndex(appRuntimeBody, slices);
  const webgiExports = buildWebGiOnlyExports(webpackBootstrap, exportBootstrap, appRuntimeBody);

  fs.writeFileSync(path.join(runtimeDir, 'webpack-bootstrap.js'), annotatedWebpack, 'utf8');

  fs.writeFileSync(
    path.join(runtimeDir, 'webgi-only-exports.json'),
    JSON.stringify(webgiExports, null, 2) + '\n',
    'utf8'
  );

  const anchorComment = formatAnchorIndexComment(anchorIndex, appRuntimeSize);
  const fragBody = `/* 首 6000 字符 */\n${appRuntimeBody.slice(0, 6000)}\n\n/* ... 省略 ${appRuntimeSize - 6000} 字符 ... */\n`;

  if (appRuntimeHeader) {
    const fragPath = path.join(runtimeDir, 'app-runtime.frag.js');
    const header = appRuntimeHeader.endsWith('\n') ? appRuntimeHeader : `${appRuntimeHeader}\n`;
    fs.writeFileSync(fragPath, `${header}${anchorComment}${fragBody}`, 'utf8');
  }

  return { annotatedWebpack, anchorIndex, webgiExports, anchorComment, fragBody };
}

/** 独立运行：对已有 runtime/ 文件重新标注（无需完整 extract-bundle） */
export function annotateRuntimeFromDisk(runtimeDir, bundlePath = null) {
  const webpackPath = path.join(runtimeDir, 'webpack-bootstrap.js');
  const exportPath = path.join(runtimeDir, 'export-bootstrap.js');
  const fragPath = path.join(runtimeDir, 'app-runtime.frag.js');

  if (!fs.existsSync(webpackPath) || !fs.existsSync(exportPath)) {
    throw new Error(`缺少 runtime 文件: ${runtimeDir}`);
  }

  const webpackBootstrap = fs.readFileSync(webpackPath, 'utf8');
  const exportBootstrap = fs.readFileSync(exportPath, 'utf8');

  let appRuntimeBody = '';
  let appRuntimeSize = 0;

  const resolvedBundle =
    bundlePath ?? path.join(path.dirname(path.dirname(runtimeDir)), 'webgi-bundle.mjs');
  if (fs.existsSync(resolvedBundle)) {
    const source = fs.readFileSync(resolvedBundle, 'utf8');
    const app = extractAppRuntime(source);
    appRuntimeBody = app.body;
    appRuntimeSize = app.size;
  } else if (fs.existsSync(fragPath)) {
    const frag = fs.readFileSync(fragPath, 'utf8');
    const sizeMatch = frag.match(/@size (\d+) bytes/);
    appRuntimeSize = sizeMatch ? Number(sizeMatch[1]) : 0;
    const bodyMatch = frag.match(/\/\* 首 \d+ 字符 \*\/\n([\s\S]*?)\n\n\/\* \.\.\./);
    appRuntimeBody = bodyMatch ? bodyMatch[1] : '';
  }

  const registryPath = path.join(path.dirname(runtimeDir), 'registry.json');
  let slices = [];
  if (fs.existsSync(registryPath)) {
    const reg = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    slices = (reg.registry ?? []).filter((r) => r.layer === 'unique' && r.anchor);
  }

  let appRuntimeHeader = '';
  if (fs.existsSync(fragPath)) {
    const frag = fs.readFileSync(fragPath, 'utf8');
    const headerEnd = frag.indexOf('*/');
    if (headerEnd >= 0) appRuntimeHeader = frag.slice(0, headerEnd + 2);
  }

  return annotateRuntimeDir({
    runtimeDir,
    webpackBootstrap,
    exportBootstrap,
    appRuntimeBody,
    appRuntimeSize,
    slices,
    appRuntimeHeader,
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const runtimeDir = path.join(ROOT, 'vendor', 'readable', 'bundle', 'runtime');
  const bundlePath = path.join(ROOT, 'vendor', 'webgi-bundle.mjs');
  const { webgiExports, anchorIndex } = annotateRuntimeFromDisk(runtimeDir, bundlePath);
  console.log(`annotate-runtime: ${anchorIndex.length} 锚点, ${webgiExports.meta.webgiCount} WebGI 导出`);
}
