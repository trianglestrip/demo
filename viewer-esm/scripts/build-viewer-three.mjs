/**
 * build-viewer-three.mjs
 * 从 viewer/vendor/webgi 的 webpack chunk（原版 viewer 实际运行的代码）解包 three（模块 2988），
 * 生成可 import 的 ESM：runtime/three.viewer.mjs
 */
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'acorn';

const __dirname = dirname(fileURLToPath(import.meta.url));
const VIEWER = join(__dirname, '..', '..', 'viewer', 'vendor', 'webgi');
const OUT = join(__dirname, '..', 'runtime', 'three.viewer.mjs');

// 1. webpack runtime 主体（去掉外层 IIFE 包装，保留辅助定义）
const runtimeSrc = readFileSync(join(VIEWER, 'webpack-runtime.js'), 'utf8');
const runtimeInner = runtimeSrc.replace(/^[\s\S]*?!\s*function\s*\(\)\s*\{\s*"use strict";/, '');
const closeIdx = runtimeInner.lastIndexOf('}(), __webpack_require__');
if (closeIdx < 0) throw new Error('runtime IIFE close not found');
let runtimeTail = runtimeInner.slice(closeIdx + 4);
runtimeTail = runtimeTail.replace(/\}\(\);\s*$/, '');
let runtimeBody = runtimeInner.slice(0, closeIdx) + runtimeTail;
// patch: 动态 import 的模块没有 document.currentScript，publicPath 检测会 throw。固定一个默认值。
runtimeBody = runtimeBody.replace(
  'if (!e) throw new Error("Automatic publicPath is not supported in this browser");',
  'if (!e) e = "webgi/";'
);

// 2. 收集所有 chunk 的模块表（acorn 解析 push 调用的第二参数对象）
function extractModules(src, label) {
  const ast = parse(src, { ecmaVersion: 2022 });
  let found = null;
  (function walk(node) {
    if (found) return;
    if (node.type === 'CallExpression' && node.callee.type === 'MemberExpression' &&
      node.callee.property.type === 'Identifier' && node.callee.property.name === 'push' &&
      node.arguments[0] && node.arguments[0].type === 'ArrayExpression' &&
      node.arguments[0].elements.length >= 2) {
      const mods = node.arguments[0].elements[1];
      if (mods.type === 'ObjectExpression') {
        found = src.slice(mods.start + 1, mods.end - 1);
        return;
      }
    }
    for (const key in node) {
      if (key === 'start' || key === 'end' || key === 'loc' || key === 'range' || key === 'parent') continue;
      const v = node[key];
      if (v && typeof v === 'object') {
        if (Array.isArray(v)) { for (const c of v) if (c && typeof c === 'object') walk(c); }
        else walk(v);
      }
    }
  })(ast);
  if (!found) throw new Error(`no push modules in ${label}`);
  return found;
}

const chunkFiles = [
  'three-bundle.js',
  ...readdirSync(VIEWER).filter((f) => /^chunk-\d+-.*\.js$/.test(f) && !f.includes('.map')).sort(),
].filter((f) => readFileSync(join(VIEWER, f), 'utf8').includes('.push(['));

const tables = [];
for (const f of chunkFiles) {
  const src = readFileSync(join(VIEWER, f), 'utf8');
  tables.push(extractModules(src, f));
}
const mergedModules = tables.join(',\n');

// 3. 组装（把运行时模块表 i = {} 替换为合并的模块表）
const out = `// three.viewer.mjs — extracted from viewer/vendor/webgi webpack chunks (module 2988 = three)
${runtimeBody.replace('i = {},', `i = {\n${mergedModules}\n},`)}
`;

// 4. three 命名导出（模块 2988 的 d() 导出 + aliases 映射）
const threeSrc = readFileSync(join(VIEWER, 'three-bundle.js'), 'utf8');
const dStart = threeSrc.indexOf('n.d(e, {');
const dEnd = threeSrc.indexOf('})', dStart);
const dBlock = threeSrc.slice(dStart + 8, dEnd);
const exportedKeys = [...dBlock.matchAll(/([A-Za-z_$][A-Za-z0-9_$]*): function\(\)/g)].map((m) => m[1]);

let aliases = {};
try {
  aliases = JSON.parse(readFileSync(join(VIEWER, 'readable', 'three-webpack-aliases.json'), 'utf8')).aliases || {};
} catch {}

const named = [];
const unMapped = [];
for (const key of exportedKeys) {
  const std = aliases[key] || key;
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(std)) continue;
  named.push(`var ${std} = __webpack_require__(2988).${key};`);
  if (!aliases[key]) unMapped.push(`${key} -> ${std}`);
}
named.push(`export default __webpack_require__(2988);`);

const exportNames = [...new Set(named.map((l) => { const m = l.match(/var (\w+) =/); return m ? m[1] : null; }).filter(Boolean))];

const finalOut = `${out}
// ===== three (module 2988) exports =====
${named.join('\n')}
export { ${exportNames.join(', ')} };
`;

writeFileSync(OUT, finalOut, 'utf8');
console.log('written', OUT, finalOut.length, 'bytes; exports:', named.length - 1, '; unMapped:', unMapped.length);
if (unMapped.length) console.log('unMapped sample:', unMapped.slice(0, 10));
