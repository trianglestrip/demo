import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE_READABLE = path.join(ROOT, 'vendor', 'readable', 'bundle');
const UNIQUE_DIR = path.join(BUNDLE_READABLE, 'unique');
const DOCS_DIR = path.join(ROOT, 'docs');
const STATUS_DOC = path.join(DOCS_DIR, 'DECOMPILE-STATUS.md');
const PUBLIC_API = path.join(ROOT, 'src', 'webgi', 'public-api.js');
const DECOMPILED_ENTRY = path.join(ROOT, 'src', 'webgi', 'decompiled', 'index.js');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readText(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
}

function listFiles(dir, ext = '.js') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((file) => file.endsWith(ext)).sort();
}

function collectDeclaredSymbols(file) {
  const code = readText(file);
  const symbols = new Set();
  for (const match of code.matchAll(/\bclass\s+([A-Za-z_$][\w$]*)\b/g)) symbols.add(match[1]);
  for (const match of code.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\b/g)) symbols.add(match[1]);
  for (const match of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*class\b/g)) symbols.add(match[1]);
  return symbols;
}

function pct(part, total) {
  if (!total) return '0.0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

const registry = readJson(path.join(BUNDLE_READABLE, 'registry.json'));
const aliases = readJson(path.join(BUNDLE_READABLE, 'three-aliases.json'));
const webgiOnly = readJson(path.join(BUNDLE_READABLE, 'runtime', 'webgi-only-exports.json'));
const uniqueFiles = listFiles(UNIQUE_DIR);
const publicApiSource = readText(PUBLIC_API);
const decompiledEntrySource = readText(DECOMPILED_ENTRY);

const declared = new Map();
for (const file of uniqueFiles) {
  const symbols = collectDeclaredSymbols(path.join(UNIQUE_DIR, file));
  for (const symbol of symbols) {
    if (!declared.has(symbol)) declared.set(symbol, []);
    declared.get(symbol).push(file);
  }
}

const webgiExports = webgiOnly.webgiOnly ?? [];
const coveredExports = webgiExports.filter((name) => declared.has(name));
const missingExports = webgiExports.filter((name) => !declared.has(name));
const runtimeUsesBundle = /from\s+['"]webgi['"]|webgi-bundle\.mjs|vendor\/webgi-bundle\.mjs/.test(publicApiSource);
const decompiledExports = [...decompiledEntrySource.matchAll(/export\s+\{([^}]+)\}/g)]
  .flatMap((match) => match[1].split(',').map((name) => name.trim()).filter(Boolean));

const highPriorityMissing = missingExports.filter((name) => (
  /Plugin$|Material2$|Material$|Renderer$|ViewerApp$|Loader2$|Exporter2$|Manager$|Pass$/.test(name)
));

fs.mkdirSync(DOCS_DIR, { recursive: true });

const lines = [
  '# 完全反编译状态',
  '',
  `生成时间：${new Date().toISOString()}`,
  '',
  '## 当前结论',
  '',
  runtimeUsesBundle
    ? '- 当前运行时仍依赖本机 `webgi` importmap，也就是 `/runtime/webgi-bundle.mjs`。尚未完全源码化。'
    : '- 当前 `src/webgi/public-api.js` 未直接依赖 `webgi` bundle。',
  `- WebGI 专属导出：${coveredExports.length}/${webgiExports.length} 已在 unique readable 切片中找到同名声明，覆盖率 ${pct(coveredExports.length, webgiExports.length)}。`,
  `- unique readable 切片：${uniqueFiles.length} 个。`,
  `- registry 锚点切片：${registry.anchoredSlices?.length ?? 0} 个。`,
  `- Three alias：${aliases.meta?.resolvedCount ?? 0}/${aliases.meta?.exportCount ?? 0} 已解析，未解析 ${aliases.meta?.unresolvedCount ?? 0}。`,
  `- WebGI-only exports meta：total=${webgiOnly.meta?.totalExports}, webgi=${webgiOnly.meta?.webgiCount}, filteredThree=${webgiOnly.meta?.filteredThreeReexports}, ambiguous=${webgiOnly.meta?.ambiguousCount}。`,
  '',
  '## 完全反编译验收定义',
  '',
  '- `src/webgi/public-api.js` 不再从 `webgi` 或 `webgi-bundle.mjs` re-export。',
  '- `runtime/webgi-bundle.mjs` 不再是页面启动的必需运行时代码。',
  '- `webgi-only-exports.json` 中所有 WebGI 专属导出都有本机源码模块或明确标记为废弃/不需要导出。',
  '- 所有本机源码模块能被静态 import，不能只停留在 readable 切片。',
  '- Three.js 可替换为明确版本的本机/npm Three，WebGI 对 Three 的 patch 都有源码实现。',
  '- jewel/diamond 渲染、loader/exporter、material manager、renderer pass pipeline 有页面级验证。',
  '',
  '## 高优先级缺口',
  '',
  ...highPriorityMissing.slice(0, 160).map((name) => `- ${name}`),
  highPriorityMissing.length > 160 ? `- ... 另有 ${highPriorityMissing.length - 160} 个高优先级缺口未展示` : '',
  '',
  '## 已有同名声明的 WebGI 导出样例',
  '',
  ...coveredExports.slice(0, 120).map((name) => `- ${name}: ${declared.get(name).join(', ')}`),
  coveredExports.length > 120 ? `- ... 另有 ${coveredExports.length - 120} 个已覆盖导出未展示` : '',
  '',
  '## 下一批建议',
  '',
  '1. 先迁移 `plugin-base-class`、`webgl-renderer-core`、`webgl-postprocessing-core`、`material-core`，形成本机核心运行层。',
  '2. 再迁移 `asset-manager-plugin`、`three-material-loader`、loader/exporter 扩展，确保模型和材质导入闭环。',
  '3. 再迁移 jewel 相关：`diamond-material`、`cube-normals-capture-helper`、`diamond-plugin`、`gem-refraction-plugin`。',
  '4. 最后迁移后处理插件和 UI/loader 插件，逐步缩小 `webgi-bundle.mjs` 使用面。',
  '',
  '## 本机源码化进展',
  '',
  `- 本机源码导出入口：${fs.existsSync(DECOMPILED_ENTRY) ? '`src/webgi/decompiled/index.js`' : '未创建'}。`,
  `- 当前本机源码导出：${decompiledExports.length ? decompiledExports.join(', ') : '无'}。`,
  '- 第一批目标是先源码化底层核心，暂不切换页面运行时，避免破坏现有 bundle 加载。',
  '',
].filter(Boolean);

fs.writeFileSync(STATUS_DOC, `${lines.join('\n')}\n`, 'utf8');

console.log(`unique files: ${uniqueFiles.length}`);
console.log(`webgi exports covered: ${coveredExports.length}/${webgiExports.length} (${pct(coveredExports.length, webgiExports.length)})`);
console.log(`three aliases resolved: ${aliases.meta?.resolvedCount ?? 0}/${aliases.meta?.exportCount ?? 0}`);
console.log(`runtime uses bundle: ${runtimeUsesBundle ? 'yes' : 'no'}`);
console.log(`decompiled exports: ${decompiledExports.length}`);
console.log(`wrote ${path.relative(ROOT, STATUS_DOC)}`);
