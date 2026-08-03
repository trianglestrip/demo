import { readFileSync, writeFileSync } from 'fs';

const file = 'src/webgi/decompiled/rendering/pp-shaders.js';
const src = readFileSync(file, 'utf8');

// 找到 184 行（computeCoCDoF 前）和 435 行（taa 前）的锚点
const startAnchor = 'export const computeCoCDoF = `';
const endAnchor = 'export const taa = `';
const startIdx = src.indexOf(startAnchor);
const endIdx = src.indexOf(endAnchor);
if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
  console.error('anchors not found', startIdx, endIdx);
  process.exit(1);
}

// 保留 taa 之后的所有内容
const tail = src.slice(endIdx);

// 新头部：原 1-183 行 + re-export
const head = src.slice(0, startIdx);

const reexports = `export { ssaoRandomHelpers, ssao, ssaoBilateral, ssaoPatch } from './ssao-shader.js';
export { ssrt, ssrtao, ssreflection, ssreflectionMain, ssrPatch, giPatch } from './ssr-shader.js';
export { computeCoCDoF, expandCoCDoF } from './dof-shaders-full.js';

`;

writeFileSync(file, head + reexports + tail);
console.log('pp-shaders.js rewritten: replaced lines with re-exports');
