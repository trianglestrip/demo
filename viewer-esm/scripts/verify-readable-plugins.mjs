/**
 * 验证 unique/ 插件深度还原关键符号
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const UNIQUE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'vendor', 'readable', 'bundle', 'unique');
const CHUNK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'viewer', 'vendor', 'webgi', 'readable', 'unique', 'chunk-202');

const CHECKS = {
  'bloom-plugin.js': [
    'class BloomPass extends ShaderPass2',
    'passCtor(viewer)',
    'combinedPost", "screen',
    'render", "progressive',
    'filter 链',
    'updateGBuffer',
    'super._update(viewer)',
    'getBloomBit',
    'BloomPass(viewer.renderer.maxHDRIntensity)',
  ],
  'gbuffer-plugin.js': [
    'class DepthNormalMaterial extends ShaderMaterial2',
    'class GBufferRenderPass extends RenderPass',
    'passCtor(viewer)',
    '_beforeFilters = ["render"]',
    '_afterFilters = []',
    'filter 链',
    'registerGBufferUpdater',
    'getUnpackSnippet',
    'renderFlagsBuffer',
    'GBufferRenderPass(target, this._material)',
  ],
};

let ok = true;
for (const [file, markers] of Object.entries(CHECKS)) {
  const code = fs.readFileSync(path.join(UNIQUE, file), 'utf8');
  console.log(`--- ${file} (${code.length} bytes) ---`);
  for (const m of markers) {
    const found = code.includes(m);
    console.log(found ? '  OK' : '  MISSING', m);
    if (!found) ok = false;
  }
}

// chunk-202 filter 链对照
const bloomChunk = fs.readFileSync(path.join(CHUNK, 'bloom.js'), 'utf8');
const gbufChunk = fs.readFileSync(path.join(CHUNK, 'gbuffer.js'), 'utf8');
const bloomReadable = fs.readFileSync(path.join(UNIQUE, 'bloom-plugin.js'), 'utf8');
const gbufReadable = fs.readFileSync(path.join(UNIQUE, 'gbuffer-plugin.js'), 'utf8');

const parity = [
  ['bloom passId', 'passId = "bloom"', bloomChunk, bloomReadable],
  ['bloom before', 'combinedPost", "screen', bloomChunk, bloomReadable],
  ['bloom after', 'render", "progressive', bloomChunk, bloomReadable],
  ['gbuffer passId', 'passId = "gbuffer"', gbufChunk, gbufReadable],
  ['gbuffer before', '_beforeFilters = ["render"]', gbufChunk, gbufReadable],
];
console.log('\n--- chunk-202 对照 ---');
for (const [label, needle, chunk, readable] of parity) {
  const match = chunk.includes(needle) && readable.includes(needle);
  console.log(match ? '  OK' : '  WARN', label);
  if (!match) ok = false;
}

console.log(ok ? '\n验证通过' : '\n验证失败');
process.exit(ok ? 0 : 1);
