import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUNTIME = path.join(ROOT, 'vendor', 'readable', 'bundle', 'runtime', 'app-runtime.full.js');
const MATRIX_JSON = path.join(ROOT, 'docs', 'DECOMPILE-MATRIX.json');
const OUT_JSON = path.join(ROOT, 'docs', 'DECOMPILE-ANCHORS.json');
const OUT_MD = path.join(ROOT, 'docs', 'DECOMPILE-ANCHORS.md');

function lineOf(source, index) {
  if (index < 0) return null;
  let line = 1;
  for (let i = 0; i < index; i += 1) if (source.charCodeAt(i) === 10) line += 1;
  return line;
}

function findDefinition(source, symbol) {
  const escaped = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    { kind: 'class', re: new RegExp(`\\bclass\\s+${escaped}\\b`) },
    { kind: 'function', re: new RegExp(`\\bfunction\\s+${escaped}\\b`) },
    { kind: 'const-class', re: new RegExp(`\\b(?:const|let|var)\\s+${escaped}\\s*=\\s*class\\b`) },
    { kind: 'const-function', re: new RegExp(`\\b(?:const|let|var)\\s+${escaped}\\s*=\\s*(?:async\\s*)?function\\b`) },
    { kind: 'const-arrow', re: new RegExp(`\\b(?:const|let|var)\\s+${escaped}\\s*=\\s*(?:async\\s*)?(?:\\([^)]*\\)|[A-Za-z_$][\\w$]*)\\s*=>`) },
    { kind: 'assignment', re: new RegExp(`\\b${escaped}\\s*=`) },
  ];
  const matches = patterns
    .map((pattern) => {
      const match = source.match(pattern.re);
      return match ? { kind: pattern.kind, index: match.index, line: lineOf(source, match.index) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.index - b.index);
  return matches[0] ?? null;
}

function parseExportReturns(source) {
  const map = new Map();
  const blockStart = source.indexOf('__webpackgi_require__.d(__webpackgi_exports__');
  const blockEnd = source.indexOf('});', blockStart);
  const block = source.slice(blockStart, blockEnd);
  for (const match of block.matchAll(/([A-Za-z_$][\w$]*)\s*:\s*function\(\)\s*\{\s*return\s+([^\n}]+?)\s*\}/g)) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

function parsePublicToInternal(source) {
  const map = new Map();
  const tail = source.slice(source.indexOf('var __webpackgi_exports__AAssetManagerProcessStatePlugin'));
  for (const match of tail.matchAll(/__webpackgi_exports__([A-Za-z_$][\w$]*)\s*=\s*__webpackgi_exports__\.([A-Za-z_$][\w$]*)/g)) {
    map.set(match[1], match[2]);
  }
  return map;
}

const source = fs.readFileSync(RUNTIME, 'utf8');
const matrix = JSON.parse(fs.readFileSync(MATRIX_JSON, 'utf8')).matrix;
const exportReturns = parseExportReturns(source);
const publicToInternal = parsePublicToInternal(source);

const anchors = matrix.map((row) => {
  const internalAlias = publicToInternal.get(row.name) ?? null;
  const returnExpr = internalAlias ? exportReturns.get(internalAlias) ?? null : null;
  const symbol = returnExpr && !returnExpr.startsWith('three_module.') ? returnExpr.replace(/[,;].*$/, '').trim() : null;
  const definition = symbol ? findDefinition(source, symbol) : null;
  return {
    ...row,
    internalAlias,
    returnExpr,
    runtimeSymbol: symbol,
    runtimeDefinitionKind: definition?.kind ?? null,
    runtimeDefinitionLine: definition?.line ?? null,
    runtimeDefinitionIndex: definition?.index ?? null,
    anchorStatus: definition ? 'located' : returnExpr?.startsWith('three_module.') ? 'three-reexport' : 'unlocated',
  };
});

const counts = anchors.reduce((acc, row) => {
  acc[row.anchorStatus] = (acc[row.anchorStatus] ?? 0) + 1;
  return acc;
}, {});

fs.writeFileSync(OUT_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), counts, anchors }, null, 2) + '\n', 'utf8');

const focus = anchors
  .filter((row) => row.status !== 'source-ready')
  .sort((a, b) => a.priority - b.priority || a.anchorStatus.localeCompare(b.anchorStatus) || a.name.localeCompare(b.name));

const lines = [
  '# 导出锚点定位',
  '',
  `生成时间：${new Date().toISOString()}`,
  '',
  '## 统计',
  '',
  `- located: ${counts.located ?? 0}`,
  `- three-reexport: ${counts['three-reexport'] ?? 0}`,
  `- unlocated: ${counts.unlocated ?? 0}`,
  '',
  '## 待源码化导出',
  '',
  '| Priority | Export | Matrix | Anchor | Symbol | Line | Readable |',
  '|---:|---|---|---|---|---:|---|',
  ...focus.map((row) => `| ${row.priority} | \`${row.name}\` | ${row.status}/${row.kind} | ${row.anchorStatus} | ${row.runtimeSymbol ? `\`${row.runtimeSymbol}\`` : ''} | ${row.runtimeDefinitionLine ?? ''} | ${row.readableFiles.map((file) => `\`${file}\``).join('<br>')} |`),
  '',
];
fs.writeFileSync(OUT_MD, `${lines.join('\n')}\n`, 'utf8');

console.log(`located: ${counts.located ?? 0}`);
console.log(`three-reexport: ${counts['three-reexport'] ?? 0}`);
console.log(`unlocated: ${counts.unlocated ?? 0}`);
console.log(`wrote ${path.relative(ROOT, OUT_JSON)}`);
console.log(`wrote ${path.relative(ROOT, OUT_MD)}`);
