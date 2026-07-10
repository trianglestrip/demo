/**
 * 从 webgi-bundle.mjs 模块 848 按锚点切出可读片段：
 *   three-core.frag.js   — webpack Re-exports 摘要（含 three-aliases 注释）
 *   draco.frag.js        — DRACOLoader + Draco 解码器
 *   shader-chunks.index.json — ShaderChunk (#include) 块索引
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { extractModule848, findMatchingBrace } from './extract-bundle-core.mjs';
import { parseExports } from './extract-three-aliases.mjs';

const require = createRequire(import.meta.url);
const beautify = require('../../viewer/node_modules/js-beautify/js/index.js').js;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = path.join(ROOT, 'vendor', 'webgi-bundle.mjs');
const OUT_DIR = path.join(ROOT, 'vendor', 'readable', 'bundle', 'three');
const ALIASES_PATH = path.join(ROOT, 'vendor', 'readable', 'bundle', 'three-aliases.json');

const BEAUTIFY = { indent_size: 2, wrap_line_length: 100, max_preserve_newlines: 2, end_with_newline: true };

const DRACO_ANCHOR = /class \w+ extends [\w.$]+\{constructor\(e\)\{super\(e\),this\.decoderPath=""/;
const SHADER_OBJ_ANCHOR = /(\w+)=\{alphahash_fragment:/;

function writeHeader(meta) {
  return [
    '/**',
    ...Object.entries(meta).map(([k, v]) => ` * @${k} ${v}`),
    ' * 仅供阅读 — 运行时用 vendor/webgi-bundle.mjs',
    ' */',
    '',
  ].join('\n');
}

function loadAliases() {
  if (!fs.existsSync(ALIASES_PATH)) {
    console.warn(`  警告: 未找到 ${ALIASES_PATH}，请先运行 npm run extract-three-aliases`);
    return { meta: {}, aliases: {}, unresolved: [] };
  }
  return JSON.parse(fs.readFileSync(ALIASES_PATH, 'utf8'));
}

function extractExportBlock(body) {
  const start = body.indexOf('r.d(t,{');
  if (start < 0) throw new Error('未找到 r.d(t,{ 导出块');
  const end = body.indexOf('});', start);
  if (end < 0) throw new Error('导出块未闭合');
  return { start, end: end + 3, block: body.slice(start, end + 3) };
}

function buildThreeCoreFrag(body, aliasesDoc) {
  const { block } = extractExportBlock(body);
  const exports = parseExports(body);
  const { aliases, meta, unresolved } = aliasesDoc;
  const unresolvedSet = new Set((unresolved ?? []).map((u) => u.alias));

  const lines = [
    writeHeader({
      layer: 'three',
      section: 'three-core',
      webpackModule: '848',
      note: 'webpack Re-exports 摘要（含 three-aliases 阅读注释）',
      exportCount: String(exports.length),
      resolvedAliases: String(Object.keys(aliases).length),
    }),
    '// webpack: r.d(t, { alias: function() { return var } })',
    '',
  ];

  for (const { alias, var: v } of exports) {
    const name = aliases[alias];
    if (name) {
      lines.push(`/* ${alias} → ${name} (return ${v}) */`);
    } else if (unresolvedSet.has(alias)) {
      lines.push(`/* ${alias} → ? (return ${v}) */`);
    } else {
      lines.push(`/* ${alias} (return ${v}) */`);
    }
    lines.push(`${alias}: function() { return ${v} },`);
    lines.push('');
  }

  lines.push(`// 原始导出块 ${block.length} 字符，上方为带别名注释的摘要`);
  if (meta?.generatedAt) {
    lines.push(`// three-aliases.json 生成于 ${meta.generatedAt}`);
  }

  return { content: lines.join('\n') + '\n', exportCount: exports.length };
}

function extractDracoSection(body) {
  const m = body.match(DRACO_ANCHOR);
  if (!m) throw new Error('未找到 DRACOLoader 锚点');
  const start = m.index;
  const content = body.slice(start);
  return { start, size: content.length, content };
}

function annotateDracoCode(code, aliases) {
  const used = Object.entries(aliases).filter(([alias]) => code.includes(alias));
  if (!used.length) return code;

  const legend = [
    '/* three-aliases 阅读注释（本节出现的混淆名）:',
    ...used.map(([alias, name]) => ` *   ${alias} → ${name}`),
    ' */',
    '',
  ].join('\n');

  return legend + code;
}

function buildDracoFrag(body, aliasesDoc) {
  const { start, size, content } = extractDracoSection(body);
  const beautified = beautify(content, BEAUTIFY);
  const annotated = annotateDracoCode(beautified, aliasesDoc.aliases ?? {});

  const header = writeHeader({
    layer: 'three',
    section: 'draco',
    webpackModule: '848',
    anchor: 'DRACOLoader (this.decoderPath)',
    offset: String(start),
    size: `${size} bytes`,
    note: 'DRACOLoader + Draco WASM 解码器',
  });

  return { content: `${header}${annotated}\n`, start, size };
}

function parseShaderChunkKeys(body) {
  const m = body.match(SHADER_OBJ_ANCHOR);
  if (!m) throw new Error('未找到 ShaderChunk (ws) 对象锚点');

  const varName = m[1];
  const objStart = m.index + m[1].length + 1; // points to {
  const objEnd = findMatchingBrace(body, objStart);
  if (objEnd < 0) throw new Error('ShaderChunk 对象未闭合');

  const objBody = body.slice(objStart + 1, objEnd);
  const chunks = [];
  const keyRe = /([a-z][a-z0-9_]*(?:_(?:fragment|vertex|pars_fragment|pars_vertex))):/g;
  let km;
  while ((km = keyRe.exec(objBody))) {
    const name = km[1];
    const valueStart = km.index + km[0].length;
    let valueEnd = valueStart;
    let inString = true;
    let escape = false;
    if (objBody[valueStart] !== '"') continue;
    for (let i = valueStart + 1; i < objBody.length; i++) {
      const c = objBody[i];
      if (escape) {
        escape = false;
        continue;
      }
      if (c === '\\') {
        escape = true;
        continue;
      }
      if (c === '"') {
        valueEnd = i + 1;
        break;
      }
    }
    const raw = objBody.slice(valueStart, valueEnd);
    let glsl = '';
    try {
      glsl = JSON.parse(raw);
    } catch {
      glsl = raw;
    }
    chunks.push({
      name,
      include: `#include <${name}>`,
      varName,
      offsetInModule: objStart + 1 + km.index,
      glslLength: typeof glsl === 'string' ? glsl.length : 0,
      glslPreview: typeof glsl === 'string' ? glsl.slice(0, 80).replace(/\s+/g, ' ') : '',
    });
  }

  return { varName, objStart, objEnd, size: objEnd - objStart, chunks };
}

function buildShaderChunksIndex(body, aliasesDoc) {
  const { varName, objStart, objEnd, size, chunks } = parseShaderChunkKeys(body);
  const shaderAlias = Object.entries(aliasesDoc.aliases ?? {}).find(([, v]) => v === 'ShaderChunk');

  const index = {
    meta: {
      generatedAt: new Date().toISOString(),
      moduleId: '848',
      shaderChunkVar: varName,
      shaderChunkAlias: shaderAlias?.[0] ?? 'vxI',
      objectOffset: objStart,
      objectSize: size,
      chunkCount: chunks.length,
      aliasesSource: path.relative(ROOT, ALIASES_PATH).replace(/\\/g, '/'),
    },
    chunks: chunks.sort((a, b) => a.name.localeCompare(b.name)),
  };

  return index;
}

export function extract848Sections(source, aliasesDoc = loadAliases()) {
  const mod = extractModule848(source);
  if (!mod) throw new Error('未找到模块 848');

  const threeCore = buildThreeCoreFrag(mod.body, aliasesDoc);
  const draco = buildDracoFrag(mod.body, aliasesDoc);
  const shaderIndex = buildShaderChunksIndex(mod.body, aliasesDoc);

  return { mod, threeCore, draco, shaderIndex };
}

export function write848Sections(result) {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const files = {
    threeCore: path.join(OUT_DIR, 'three-core.frag.js'),
    draco: path.join(OUT_DIR, 'draco.frag.js'),
    shaderIndex: path.join(OUT_DIR, 'shader-chunks.index.json'),
  };

  fs.writeFileSync(files.threeCore, result.threeCore.content, 'utf8');
  fs.writeFileSync(files.draco, result.draco.content, 'utf8');
  fs.writeFileSync(files.shaderIndex, JSON.stringify(result.shaderIndex, null, 2) + '\n', 'utf8');

  return files;
}

function main() {
  console.log('=== 拆解模块 848 锚点切片 ===\n');

  const source = fs.readFileSync(BUNDLE, 'utf8');
  const aliasesDoc = loadAliases();
  const result = extract848Sections(source, aliasesDoc);
  const files = write848Sections(result);

  console.log(`  模块 848: ${(result.mod.size / 1024).toFixed(0)} KB`);
  console.log(`  Re-exports: ${result.threeCore.exportCount} 条`);
  console.log(`  DRACOLoader: ${(result.draco.size / 1024).toFixed(1)} KB @ offset ${result.draco.start}`);
  console.log(`  ShaderChunk: ${result.shaderIndex.chunks.length} 个 #include 块`);
  console.log('');
  console.log('  输出:');
  for (const f of Object.values(files)) {
    console.log(`    ${path.relative(ROOT, f)}`);
  }
  console.log('\n完成。');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
