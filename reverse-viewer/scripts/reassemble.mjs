/**
 * reverse-viewer reassemble — 重建可运行产物
 *
 * reverse-viewer/modules/ 是"反编译切片"（不连续、无 import），不能直接运行。
 * 本脚本从原始 webgi-bundle.mjs 重建一份完整、可运行的 bundle：
 *   - 保留原始 webpack 结构（模块表 + bootstrap + 应用运行时 + export 表）
 *   - 对 29 个 loader 模块做 js-beautify 可读化
 *   - 848(Three) 与应用运行时保持原文（避免破坏）
 * 输出：reverse-viewer/rebuilt/viewer-readable.mjs（浏览器可加载）
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import {
  extractAllModules,
  findModulesObjectEnd,
} from '../../viewer-esm/scripts/extract-bundle-core.mjs';

const require = createRequire(import.meta.url);
const beautify = require('../../viewer/node_modules/js-beautify/js/index.js').js;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = path.join(ROOT, '..', 'viewer-esm', 'vendor', 'webgi-bundle.mjs');
const OUT_DIR = path.join(ROOT, 'rebuilt');
const OUT_BUNDLE = path.join(OUT_DIR, 'viewer-readable.mjs');

const BEAUTIFY = { indent_size: 2, wrap_line_length: 100, max_preserve_newlines: 2, end_with_newline: true };

fs.mkdirSync(OUT_DIR, { recursive: true });

const source = fs.readFileSync(BUNDLE, 'utf8');
const moduleTableStart = source.indexOf('__webpackgi_modules__=');
const objEnd = findModulesObjectEnd(source);
const exportStart = source.lastIndexOf('export{');
if (moduleTableStart < 0 || objEnd < 0 || exportStart < 0) {
  throw new Error('无法定位 bundle 关键结构');
}

const header = source.slice(0, moduleTableStart);
const moduleTableRaw = source.slice(moduleTableStart, objEnd + 1);
const middle = source.slice(objEnd + 1, exportStart); // bootstrap + 应用运行时
const exportBlock = source.slice(exportStart);

// 对 loader 模块 beautify（安全替换）
let table = moduleTableRaw;
const loaderModules = extractAllModules(source);
for (const mod of loaderModules) {
  const formatted = `${mod.id}:${beautify(mod.body.replace(/^\d+:/, ''), BEAUTIFY)}`;
  if (table.includes(mod.body)) {
    table = table.replace(mod.body, formatted);
  }
}

const rebuilt = `${header}${table}${middle}${exportBlock}`;
fs.writeFileSync(OUT_BUNDLE, rebuilt, 'utf8');

console.log('=== reassemble 完成 ===');
console.log('  header:', header.length, 'bytes');
console.log('  module table:', table.length, 'bytes (', loaderModules.length, 'loader 模块 beautify )');
console.log('  middle (bootstrap+runtime):', middle.length, 'bytes');
console.log('  export block:', exportBlock.length, 'bytes (', (exportBlock.match(/as \w+/g) || []).length, 'exports )');
console.log('  total:', rebuilt.length, 'bytes');
console.log('  out:', OUT_BUNDLE);
