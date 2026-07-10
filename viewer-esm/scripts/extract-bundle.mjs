/**
 * 拆解 webgi-bundle.mjs
 * A. webpack loader 模块 (774–957) → generic/
 * B. 848 模块 (Three.js/Draco) → three/
 * C. 应用运行时锚点切片 (ViewerApp/Diamond…) → unique/
 * D. webpack 引导 + export → runtime/
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import {
  extractAllModules,
  findModulesObjectEnd,
  extractModule848,
  extractAppRuntime,
  extractAnchoredSlices,
} from './extract-bundle-core.mjs';
import { PUBLIC_API_EXPORTS } from './bundle-layers.mjs';
import { renameReadableDir } from './rename-readable.mjs';
import { annotateRuntimeDir } from './annotate-runtime.mjs';

const require = createRequire(import.meta.url);
const beautify = require('../../viewer/node_modules/js-beautify/js/index.js').js;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = path.join(ROOT, 'vendor', 'webgi-bundle.mjs');
const OUT = path.join(ROOT, 'vendor', 'readable', 'bundle');

const BEAUTIFY = { indent_size: 2, wrap_line_length: 100, max_preserve_newlines: 2, end_with_newline: true };

function parseExportMap(source) {
  const map = new Map();
  for (const m of source.slice(source.lastIndexOf('export{')).matchAll(/__webpackgi_exports__(\w+) as (\w+)/g)) {
    map.set(m[1], m[2]);
  }
  return map;
}

function writeEs6Header(meta) {
  return [
    '/**',
    ...Object.entries(meta).map(([k, v]) => ` * @${k} ${v}`),
    ' * 仅供阅读 — 运行时用 src/webgi/public-api.js',
    ' */',
    '',
  ].join('\n');
}

function generatePublicApi(exportMap) {
  const names = PUBLIC_API_EXPORTS.filter((n) => [...exportMap.values()].includes(n));
  const body = [
    '/**',
    ' * WebGI 公共 API — ES6 再导出',
    ' * 引擎仍由 vendor/webgi-bundle.mjs 提供',
    ' * 拆解源码见 vendor/readable/bundle/unique/',
    ' */',
    '',
    'export {',
    ...names.map((n) => `  ${n},`),
    "} from '../../vendor/webgi-bundle.mjs';",
    '',
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'src', 'webgi', 'public-api.js'), body, 'utf8');
  return names;
}

function clearDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) clearDir(p);
    else if (f.endsWith('.full.js')) continue;
    else if (f.endsWith('.js') || f.endsWith('.json')) fs.unlinkSync(p);
  }
}

console.log('=== 拆解 webgi-bundle.mjs ===\n');

const source = fs.readFileSync(BUNDLE, 'utf8');
const exportMap = parseExportMap(source);
const loaderModules = extractAllModules(source);
const mod848 = extractModule848(source);
const appRuntime = extractAppRuntime(source);
const objEnd = findModulesObjectEnd(source);
const exportIdx = source.lastIndexOf('export{');
const exportBootstrap = source.slice(exportIdx);

if (objEnd < 0) throw new Error('无法定位 __webpackgi_modules__ 结尾');

console.log(`  webpack loader 模块: ${loaderModules.length}`);
console.log(`  848 模块 (Three/Draco): ${mod848 ? (mod848.size / 1024).toFixed(0) + ' KB' : '未找到'}`);
console.log(`  应用运行时: ${(appRuntime.size / 1024 / 1024).toFixed(2)} MB`);
console.log(`  公共导出: ${exportMap.size}\n`);

for (const sub of ['generic', 'unique', 'runtime', 'three']) {
  fs.mkdirSync(path.join(OUT, sub), { recursive: true });
  clearDir(path.join(OUT, sub));
}

const registry = [];

for (const mod of loaderModules) {
  const file = `loader-module-${mod.id}.js`;
  const header = writeEs6Header({
    layer: 'generic',
    webpackModule: mod.id,
    role: 'webpack loader / css / runtime helper',
  });
  const code = mod.body.replace(/^\d+:function/, 'function');
  fs.writeFileSync(
    path.join(OUT, 'generic', file),
    `${header}\n${beautify(code, BEAUTIFY)}\n`,
    'utf8'
  );
  registry.push({ layer: 'generic', file: `generic/${file}`, id: mod.id, size: mod.size });
}

if (mod848) {
  const file = 'webpack-module-848.frag.js';
  const header = writeEs6Header({
    layer: 'three',
    webpackModule: '848',
    size: `${mod848.size} bytes`,
    note: 'Three.js + Draco + Shader（未全量 beautify）',
  });
  const code = mod848.body.replace(/^848:function/, 'function');
  fs.writeFileSync(
    path.join(OUT, 'three', file),
    `${header}\n/* 片段首 12000 字符 */\n${beautify(code.slice(0, 12000), BEAUTIFY)}\n\n/* ... 省略 ${mod848.size - 12000} 字符 ... */\n`,
    'utf8'
  );
  registry.push({ layer: 'three', file: `three/${file}`, id: '848', size: mod848.size });
}

const slices = extractAnchoredSlices(appRuntime.body);
for (const slice of slices) {
  const header = writeEs6Header({
    layer: 'unique',
    file: slice.file,
    size: `${slice.size} bytes`,
    note: '从应用运行时按锚点切出',
  });
  fs.writeFileSync(
    path.join(OUT, 'unique', slice.file),
    `${header}\n${beautify(slice.content, BEAUTIFY)}\n`,
    'utf8'
  );
  registry.push({ layer: 'unique', file: `unique/${slice.file}`, size: slice.size, anchor: true });
}

console.log(`  锚点切片: ${slices.length} 个 → unique/`);

const bootstrapEnd = appRuntime.body.indexOf('class ');
const webpackBootstrap =
  bootstrapEnd > 0 ? appRuntime.body.slice(0, bootstrapEnd) : appRuntime.body.slice(0, 15000);

const webpackBootstrapCode = `${writeEs6Header({ layer: 'runtime', role: 'webpack require 引导' })}\n${beautify(webpackBootstrap, BEAUTIFY)}\n`;
const exportBootstrapCode = `${writeEs6Header({ layer: 'runtime', role: 'ESM 公共导出表' })}\n${beautify(exportBootstrap, BEAUTIFY)}\n`;

fs.writeFileSync(path.join(OUT, 'runtime', 'export-bootstrap.js'), exportBootstrapCode, 'utf8');

const { anchorIndex, webgiExports } = annotateRuntimeDir({
  runtimeDir: path.join(OUT, 'runtime'),
  webpackBootstrap: webpackBootstrapCode,
  exportBootstrap: exportBootstrapCode,
  appRuntimeBody: appRuntime.body,
  appRuntimeSize: appRuntime.size,
  slices,
  appRuntimeHeader: writeEs6Header({
    layer: 'runtime',
    size: `${appRuntime.size} bytes`,
    note: '应用运行时摘要',
  }),
});

const publicApi = generatePublicApi(exportMap);

fs.writeFileSync(
  path.join(OUT, 'registry.json'),
  JSON.stringify(
    {
      loaderModules: loaderModules.length,
      module848Size: mod848?.size ?? 0,
      appRuntimeSize: appRuntime.size,
      anchoredSlices: slices.map((s) => s.file),
      registry,
    },
    null,
    2
  ) + '\n'
);

fs.writeFileSync(
  path.join(OUT, 'exports.json'),
  JSON.stringify({ publicApi: [...exportMap.values()].sort() }, null, 2) + '\n'
);

const readme = [
  '# webgi-bundle.mjs 拆解',
  '',
  '## 结构',
  '',
  '```',
  '__webpackgi_modules__',
  '  ├─ 774…957  (29 个 loader)     → generic/',
  '  └─ 848       (Three.js/Draco)   → three/webpack-module-848.frag.js',
  'webpack 引导                      → runtime/webpack-bootstrap.js',
  '应用运行时 (ViewerApp 等)         → unique/ + runtime/app-runtime.frag.js',
  'export { ViewerApp, … }           → runtime/export-bootstrap.js',
  'WebGI 专属导出清单                → runtime/webgi-only-exports.json',
  '```',
  '',
  '## 业务 ES6 入口',
  '',
  '| 层 | 文件 |',
  '|----|------|',
  '| 业务 | `src/app/config.js`, `model-path.js`, `url-params.js` |',
  '| 插件 | `src/webgi/unique-plugins.js` |',
  '| 组装 | `src/webgi/create-viewer.js` |',
  '| API | `src/webgi/public-api.js` |',
  '',
  '## 重新生成',
  '',
  '```powershell',
  'cd viewer-esm',
  'npm run extract-bundle',
  '```',
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'README.md'), readme, 'utf8');

console.log('\n  generic:', loaderModules.length);
console.log('  three: 848 module');
console.log('  unique anchors:', slices.map((s) => s.file).join(', ') || '(无)');
console.log('  runtime anchors:', anchorIndex.length);
console.log('  webgi-only exports:', webgiExports.meta.webgiCount);
console.log('  public-api:', publicApi.join(', '));
console.log('\n完成。');

const renamed = renameReadableDir(path.join(OUT, 'unique'));
console.log(`  符号重命名: ${renamed.length} 个 unique 文件`);
