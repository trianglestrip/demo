/**
 * reverse-viewer — 用 reverse-skill js-reverse 方法论对 webgi-bundle.mjs 做五阶段反编译
 *
 * 阶段：Observe → Capture → Rebuild → (Patch) → DeepDive
 * 输入：viewer-esm/vendor/webgi-bundle.mjs
 * 输出：
 *   report/01-OBSERVE.md   结构观察报告
 *   report/02-CAPTURE.md   提取清单
 *   report/03-REBUILD.md   可读模块索引
 *   report/04-SYMBOLS.md   类/函数符号表
 *   modules/{generic,three,unique,runtime}/  可读模块源码
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import {
  extractAllModules,
  extractModule848,
  extractAppRuntime,
  extractAnchoredSlices,
} from '../../viewer-esm/scripts/extract-bundle-core.mjs';
import {
  classifyModule,
  slugify,
} from '../../viewer-esm/scripts/bundle-layers.mjs';

const require = createRequire(import.meta.url);
const beautify = require('../../viewer/node_modules/js-beautify/js/index.js').js;
const acorn = require('../../viewer-esm/node_modules/acorn');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = path.join(ROOT, '..', 'viewer-esm', 'vendor', 'webgi-bundle.mjs');
const MODULES = path.join(ROOT, 'modules');
const REPORT = path.join(ROOT, 'report');

const BEAUTIFY = { indent_size: 2, wrap_line_length: 100, max_preserve_newlines: 2, end_with_newline: true };

function mkdirs() {
  for (const d of ['generic', 'three', 'unique', 'runtime']) {
    fs.mkdirSync(path.join(MODULES, d), { recursive: true });
  }
  fs.mkdirSync(REPORT, { recursive: true });
}

/** DeepDive：acorn 提取类/函数符号 */
function collectSymbols(code) {
  const symbols = { classes: [], functions: [] };
  try {
    const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'ClassDeclaration' && node.id) symbols.classes.push(node.id.name);
      if (node.type === 'FunctionDeclaration' && node.id) symbols.functions.push(node.id.name);
      if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression') {
        const prop = node.left.property;
        if (prop && prop.type === 'Identifier' && (prop.name === 'PluginType' || prop.name.endsWith('_decorate'))) {
          // handled elsewhere
        }
      }
      for (const key of Object.keys(node)) {
        const val = node[key];
        if (Array.isArray(val)) val.forEach(walk);
        else if (val && typeof val.type === 'string') walk(val);
      }
    };
    walk(ast);
  } catch (e) {
    /* minified/unparseable — skip */
  }
  return symbols;
}

function header(layer, meta) {
  return [
    '/**',
    ` * @layer ${layer}`,
    ...Object.entries(meta).map(([k, v]) => ` * @${k} ${v}`),
    ' * reverse-viewer 产物 — 仅供阅读',
    ' */',
    '',
  ].join('\n');
}

async function main() {
  mkdirs();
  const source = fs.readFileSync(BUNDLE, 'utf8');
  const loaderModules = extractAllModules(source);
  const mod848 = extractModule848(source);
  const appRuntime = extractAppRuntime(source);
  const slices = extractAnchoredSlices(appRuntime.body);

  // ---- 01 OBSERVE ----
  const observe = [
    '# 01-Observe — bundle 结构观察',
    '',
    `输入：\`vendor/webgi-bundle.mjs\`（${(source.length / 1024 / 1024).toFixed(2)} MB）`,
    '',
    '## webpack 模块分布',
    '',
    `| 类别 | 数量 | 大小 |`,
    `|------|------|------|`,
    `| loader 模块 | ${loaderModules.length} | — |`,
    `| 848 模块 (Three/Draco) | 1 | ${((mod848?.size ?? 0) / 1024).toFixed(0)} KB |`,
    `| 应用运行时 | 1 | ${(appRuntime.size / 1024 / 1024).toFixed(2)} MB |`,
    `| 锚点切片 (unique) | ${slices.length} | — |`,
    '',
    '## 分层规则',
    '',
    '来自 `bundle-layers.mjs`：`classifyModule` 按 THREE_MARKERS / GENERIC_MARKERS / UNIQUE_SYMBOLS / PluginType 判定层。',
    '',
    '## 关键观察',
    '',
    '- webgi v0 bundle = webpack loader 模块 + Three.js(848) + 应用运行时 + ESM 导出表',
    '- Three.js 是 fork（渲染器 userData 门控 / extraUniformsToUpload / rgbm-16）',
    '- 钻石渲染链：ViewerApp → addBasePlugins → GBuffer→SSR/SSAO→RenderPass2→Progressive',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(REPORT, '01-OBSERVE.md'), observe, 'utf8');

  // ---- 02/03 CAPTURE + REBUILD ----
  const registry = [];
  for (const mod of loaderModules) {
    const code = mod.body.replace(/^\d+:function/, 'function');
    const file = `loader-module-${mod.id}.js`;
    fs.writeFileSync(path.join(MODULES, 'generic', file), `${header('generic', { webpackModule: mod.id })}\n${beautify(code, BEAUTIFY)}\n`, 'utf8');
    registry.push({ layer: 'generic', file: `generic/${file}`, id: mod.id, size: mod.size });
  }

  if (mod848) {
    const file = 'three-module-848.js';
    const code = mod848.body.replace(/^848:function/, 'function');
    fs.writeFileSync(path.join(MODULES, 'three', file), `${header('three', { webpackModule: '848' })}\n${beautify(code.slice(0, 60000), BEAUTIFY)}\n/* …省略… */\n`, 'utf8');
    registry.push({ layer: 'three', file: `three/${file}`, id: '848', size: mod848.size });
  }

  for (const slice of slices) {
    fs.writeFileSync(path.join(MODULES, 'unique', slice.file), `${header('unique', { file: slice.file })}\n${beautify(slice.content, BEAUTIFY)}\n`, 'utf8');
    registry.push({ layer: 'unique', file: `unique/${slice.file}`, size: slice.size, anchor: true });
  }

  const bootstrapEnd = appRuntime.body.indexOf('class ');
  const webpackBootstrap = bootstrapEnd > 0 ? appRuntime.body.slice(0, bootstrapEnd) : appRuntime.body.slice(0, 15000);
  fs.writeFileSync(path.join(MODULES, 'runtime', 'webpack-bootstrap.js'), `${header('runtime', { role: 'webpack require 引导' })}\n${beautify(webpackBootstrap, BEAUTIFY)}\n`, 'utf8');
  registry.push({ layer: 'runtime', file: 'runtime/webpack-bootstrap.js', size: webpackBootstrap.length });

  // 层统计
  const byLayer = {};
  for (const r of registry) {
    byLayer[r.layer] = (byLayer[r.layer] ?? 0) + 1;
  }

  const rebuild = [
    '# 03-Rebuild — 可读模块索引',
    '',
    '## 层统计',
    '',
    '```json',
    JSON.stringify(byLayer, null, 2),
    '```',
    '',
    '## 模块清单',
    '',
    '| 层 | 文件 | webpack id | 大小 (B) |',
    '|----|------|-----------|---------|',
    ...registry.map((r) => `| ${r.layer} | \`${r.file}\` | ${r.id ?? '-'} | ${r.size ?? '-'} |`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(REPORT, '03-REBUILD.md'), rebuild, 'utf8');
  fs.writeFileSync(path.join(MODULES, 'module-index.json'), JSON.stringify(registry, null, 2) + '\n', 'utf8');

  // ---- 02 CAPTURE 清单 ----
  const capture = [
    '# 02-Capture — 提取清单',
    '',
    `共提取 ${registry.length} 个模块/切片 → \`modules/\`（js-beautify 可读化）。`,
    '',
    '| 层 | 文件数 |',
    '|----|--------|',
    ...Object.entries(byLayer).map(([l, n]) => `| ${l} | ${n} |`),
    '',
    '详细索引见 03-REBUILD.md。',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(REPORT, '02-CAPTURE.md'), capture, 'utf8');

  // ---- 04 DEEP DIVE 符号表 ----
  const symbolRows = [];
  const classSet = new Set();
  const fnSet = new Set();
  for (const r of registry) {
    const file = path.join(MODULES, r.file);
    if (!fs.existsSync(file)) continue;
    const code = fs.readFileSync(file, 'utf8');
    const sym = collectSymbols(code);
    for (const c of sym.classes) classSet.add(c);
    for (const f of sym.functions) fnSet.add(f);
    if (sym.classes.length > 0 || sym.functions.length > 0) {
      symbolRows.push(`| ${r.layer} | \`${r.file}\` | ${sym.classes.join(', ') || '-'} | ${sym.functions.slice(0, 6).join(', ') || '-'} |`);
    }
  }
  const deepdive = [
    '# 04-DeepDive — 符号表（acorn AST 提取）',
    '',
    `唯一类名 ${classSet.size}，函数名 ${fnSet.size}（跨模块去重）。`,
    '',
    '## 模块符号',
    '',
    '| 层 | 文件 | 类 | 函数(前6) |',
    '|----|------|----|----------|',
    ...symbolRows,
    '',
    '## 顶层类清单',
    '',
    '```',
    [...classSet].sort().join('\n'),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(REPORT, '04-SYMBOLS.md'), deepdive, 'utf8');

  console.log('=== reverse-viewer 反编译完成 ===');
  console.log('  loader modules:', loaderModules.length);
  console.log('  three module 848:', mod848 ? 'ok' : 'none');
  console.log('  unique anchors:', slices.length);
  console.log('  layers:', JSON.stringify(byLayer));
  console.log('  symbols: classes', classSet.size, 'functions', fnSet.size);
  console.log('  输出 → reverse-viewer/modules/ + report/');
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
