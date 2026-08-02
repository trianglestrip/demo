/**
 * prune-unreferenced-stubs.mjs
 * 删除 remaining-stubs.js 中未被任何业务代码引用的占位导出（stub）。
 * 引用检测：词边界匹配，排除 remaining-stubs.js 自身与 decompiled/index.js（聚合）。
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'acorn';

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUB = join(__dirname, '..', 'src', 'webgi', 'decompiled', 'generated', 'remaining-stubs.js');
const DECOMPILED = join(__dirname, '..', 'src', 'webgi', 'decompiled');
const SRC = join(__dirname, '..', 'src');

// 收集所有 js 文件（除 remaining-stubs.js 与各 index.js）
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.js')) files.push(p);
  }
})(DECOMPILED);
files.push(...(function walk2(d, out = []) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk2(p, out);
    else if (f.endsWith('.js')) out.push(p);
  }
  return out;
})(SRC));

const searchable = files.filter((p) => !p.includes('remaining-stubs.js') && !p.endsWith('index.js'));
const corpus = searchable.map((p) => readFileSync(p, 'utf8'));

const src = readFileSync(STUB, 'utf8');
const ast = parse(src, { ecmaVersion: 2022, sourceType: 'module' });

const exportedNames = [];
for (const node of ast.body) {
  if (node.type === 'ExportNamedDeclaration' && node.declaration) {
    const d = node.declaration;
    if (d.type === 'VariableDeclaration') {
      for (const decl of d.declarations) {
        if (decl.id.type === 'Identifier') exportedNames.push({ name: decl.id.name, node });
        else if (decl.id.type === 'ObjectPattern') {
          for (const p of decl.id.properties) if (p.type === 'Property' && p.key.type === 'Identifier') exportedNames.push({ name: p.key.name, node });
        }
      }
    } else if (d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') {
      if (d.id) exportedNames.push({ name: d.id.name, node });
    }
  } else if (node.type === 'ExportNamedDeclaration' && node.specifiers.length) {
    for (const spec of node.specifiers) {
      if (spec.type === 'ExportSpecifier' && spec.local.type === 'Identifier') exportedNames.push({ name: spec.local.name, node });
    }
  }
}

const used = new Set();
const uniqNames = [...new Set(exportedNames.map((e) => e.name))];
for (const name of uniqNames) {
  // 只有出现在 import 语句中才算真实引用（词边界误匹配太多：main/uniform/html 等）
  const re = new RegExp(`import[^;]*\\b${name}\\b`);
  if (corpus.some((c) => re.test(c))) used.add(name);
}

// 需要删除的节点（按名字去重，保留未引用的）
const dropNames = uniqNames.filter((n) => !used.has(n));
const dropNodes = new Set();
for (const e of exportedNames) {
  if (dropNames.includes(e.name)) dropNodes.add(e.node);
}

// 按 start 排序，从后往前删除
const sorted = [...dropNodes].sort((a, b) => b.start - a.start);
let out = src;
for (const node of sorted) {
  out = out.slice(0, node.start) + out.slice(node.end);
}

writeFileSync(STUB, out, 'utf8');
console.log('exports total:', uniqNames.length);
console.log('referenced (kept):', uniqNames.length - dropNames.length);
console.log('unreferenced (removed):', dropNames.length);
console.log('new file size:', out.length);
