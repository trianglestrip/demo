import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OTHER_DIR = path.join(ROOT, 'vendor', 'readable', 'bundle', 'other');
const INDEX_PATH = path.join(OTHER_DIR, 'index.json');

const KNOWN_ROLES = new Map([
  ['333', ['ui-lib', 'CSS keyframe helper bundle with nested ndarray/cwise modules']],
  ['364', ['css-runtime', 'css-loader list runtime']],
  ['645', ['css-runtime', 'css-loader runtime with @supports/@layer']],
  ['537', ['css-runtime', 'css-loader source-map stringifier']],
  ['49', ['math-lib', 'ndarray-ops entry']],
  ['101', ['math-lib', 'cwise entry']],
  ['151', ['math-lib', 'cwise compiler']],
  ['161', ['math-lib', 'uniq helper']],
  ['872', ['math-lib', 'is-buffer helper']],
  ['881', ['math-lib', 'ndarray core']],
  ['981', ['math-lib', 'iota helper']],
  ['986', ['math-lib', 'cwise thunk']],
]);

function readModule(file) {
  const p = path.join(OTHER_DIR, file);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}

function returnedSymbol(code) {
  const match = code.match(/return\s+([A-Za-z_$][\w$]*)\s*[;}]/);
  return match?.[1] || '';
}

function classify(module, code) {
  const known = KNOWN_ROLES.get(String(module.id));
  if (known) return { role: known[0], note: known[1] };

  const ret = returnedSymbol(code);
  const lower = code.toLowerCase();

  if (ret && !/insertStyleElement|styleTagTransform|createElement\("style"\)|cssText|sourceMappingURL|t\.i\s*=\s*function|@supports/.test(code)) {
    return { role: 'webgi-alias', note: `alias wrapper returning ${ret}` };
  }

  if (/insertStyleElement|styleTagTransform|createElement\("style"\)|cssText|sourceMappingURL/.test(code)) {
    return { role: 'style-runtime', note: 'style-loader DOM/CSP/update helper' };
  }
  if (/t\.i\s*=\s*function|css-loader|@supports/.test(code)) {
    return { role: 'css-runtime', note: 'css-loader runtime helper' };
  }
  if (/tweakpane|\.tp-|class Pane|registerPlugin/.test(code)) {
    return { role: 'ui-lib', note: 'Tweakpane or Tweakpane plugin code' };
  }
  if (/GLTFLoader|KTXLoadPlugin|OrbitControls|LineSegmentsGeometry|FFMPEGRecorder/.test(code)) {
    return { role: 'loader-or-3d-support', note: `returns or wraps ${ret || '3D loader/support symbol'}` };
  }
  if (/ndarray|cwise|typedarray|is-buffer/.test(lower)) {
    return { role: 'math-lib', note: 'ndarray/cwise numeric helper' };
  }
  return { role: 'unknown', note: 'needs manual cross-reference against app-runtime.full.js' };
}

function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const k = item[key];
    (acc[k] ||= []).push(item);
    return acc;
  }, {});
}

export function annotateOther() {
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const rows = index.modules.map((module) => {
    const code = readModule(module.file);
    const info = classify(module, code);
    return {
      id: module.id,
      file: module.file,
      role: info.role,
      note: info.note,
      dependencies: module.dependencies || [],
      returned: returnedSymbol(code),
      exists: !!code,
    };
  });

  const grouped = groupBy(rows, 'role');
  const lines = [
    '# other 模块标注',
    '',
    '> 自动生成自 `scripts/annotate-other.mjs`。`other/` 包含 runtime helper、vendor helper、嵌套 webpack 局部模块以及 WebGI 符号别名。',
    '',
    `- index 记录：${index.count} 条`,
    `- 已分类：${rows.length} 条`,
    `- 实际文件存在：${rows.filter((r) => r.exists).length} 条`,
    '',
    '## 分类统计',
    '',
    '| role | count |',
    '|------|------:|',
    ...Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([role, items]) => `| ${role} | ${items.length} |`),
    '',
  ];

  for (const [role, items] of Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`## ${role}`, '', '| id | file | returned | deps | note |', '|----|------|----------|------|------|');
    for (const row of items.sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
      lines.push(`| ${row.id} | \`${row.file}\` | ${row.returned || ''} | ${row.dependencies.join(', ')} | ${row.note} |`);
    }
    lines.push('');
  }

  const outPath = path.join(OTHER_DIR, 'README.md');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  return { outPath, rows };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = annotateOther();
  console.log(`other README → ${result.outPath}`);
  console.log(`modules: ${result.rows.length}`);
}
