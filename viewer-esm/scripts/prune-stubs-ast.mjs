/**
 * prune-stubs-ast.mjs — 用 acorn AST 精确删除 remaining-stubs.js 中的 stub 节点（不破坏括号结构）
 * 删除：未引用的 defaultStub 函数 + 重复 RemainingStub 子类（真实实现在别处）
 */
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'acorn';

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUB = join(__dirname, '..', 'src', 'webgi', 'decompiled', 'generated', 'remaining-stubs.js');
const src = readFileSync(STUB, 'utf8');
const ast = parse(src, { ecmaVersion: 2022, sourceType: 'module' });

// 删除名单：defaultStub 函数（重复/未用/误匹配）
const dropFns = new Set(['getOrCall', 'randomHelpers', 'setupObject3dModel', 'matDefine', 'uniform', 'auto', 'main', 'zlib']);
// 删除名单：RemainingStub 子类（真实实现在别处）
const dropClasses = new Set(['Object3DModel', 'Reflector2', 'RootScene', 'ShadowMapBaker']);

const dropNodes = [];
for (const node of ast.body) {
  if (node.type !== 'ExportNamedDeclaration' || !node.declaration) continue;
  const d = node.declaration;
  if (d.type === 'FunctionDeclaration' && d.id && dropFns.has(d.id.name)) {
    // 只删 defaultStub 占位（函数体是 return defaultStub(...)）
    if (d.body.body.some((s) => s.type === 'ReturnStatement' && s.argument?.callee?.name === 'defaultStub')) {
      dropNodes.push(node);
    }
  }
  if (d.type === 'ClassDeclaration' && d.id && dropClasses.has(d.id.name)) {
    dropNodes.push(node);
  }
}

let out = src;
const sorted = [...new Set(dropNodes)].sort((a, b) => b.start - a.start);
for (const node of sorted) {
  out = out.slice(0, node.start) + out.slice(node.end);
}
writeFileSync(STUB, out, 'utf8');
console.log('dropped nodes:', dropNodes.length);
