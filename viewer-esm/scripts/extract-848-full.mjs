/**
 * 从 webgi-bundle.mjs 生成全量 beautify 可读文件：
 *   three/webpack-module-848.full.js   — 模块 848 完整格式化（~679KB 源码 → ~2MB+）
 *   runtime/app-runtime.full.js        — 应用运行时完整格式化（~2.5MB 源码 → ~6MB+）
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { extractModule848, extractAppRuntime } from './extract-bundle-core.mjs';
import { buildAnchorIndex, formatAnchorIndexComment } from './annotate-runtime.mjs';

const require = createRequire(import.meta.url);
const beautify = require('../../viewer/node_modules/js-beautify/js/index.js').js;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = path.join(ROOT, 'vendor', 'webgi-bundle.mjs');
const OUT = path.join(ROOT, 'vendor', 'readable', 'bundle');

const BEAUTIFY = { indent_size: 2, wrap_line_length: 100, max_preserve_newlines: 2, end_with_newline: true };

function writeHeader(meta) {
  return [
    '/**',
    ...Object.entries(meta).map(([k, v]) => ` * @${k} ${v}`),
    ' * 仅供阅读 — 运行时用 vendor/webgi-bundle.mjs',
    ' */',
    '',
  ].join('\n');
}

function updateRegistry(entries) {
  const registryPath = path.join(OUT, 'registry.json');
  const doc = fs.existsSync(registryPath)
    ? JSON.parse(fs.readFileSync(registryPath, 'utf8'))
    : { loaderModules: 0, module848Size: 0, appRuntimeSize: 0, anchoredSlices: [], registry: [] };

  doc.registry = (doc.registry ?? []).filter((r) => !r.file?.endsWith('.full.js'));
  doc.registry.push(...entries);

  for (const e of entries) {
    if (e.file === 'three/webpack-module-848.full.js') {
      doc.module848FullSize = e.size;
      doc.module848Size = e.sourceSize ?? doc.module848Size;
    }
    if (e.file === 'runtime/app-runtime.full.js') {
      doc.appRuntimeFullSize = e.size;
      doc.appRuntimeSize = e.sourceSize ?? doc.appRuntimeSize;
    }
  }

  fs.writeFileSync(registryPath, JSON.stringify(doc, null, 2) + '\n');
  return doc;
}

export function extractFullBeautify(source, { slices = [] } = {}) {
  const mod848 = extractModule848(source);
  if (!mod848) throw new Error('未找到模块 848');

  const appRuntime = extractAppRuntime(source);
  const code848 = mod848.body.replace(/^848:function/, 'function');

  console.log('  beautify 848…');
  const beautified848 = beautify(code848, BEAUTIFY);

  console.log('  beautify app-runtime…');
  const beautifiedRuntime = beautify(appRuntime.body, BEAUTIFY);

  const anchorIndex = buildAnchorIndex(appRuntime.body, slices);
  const anchorComment = formatAnchorIndexComment(anchorIndex, appRuntime.size);

  const file848 = {
    rel: 'three/webpack-module-848.full.js',
    header: writeHeader({
      layer: 'three',
      webpackModule: '848',
      sourceSize: `${mod848.size} bytes`,
      note: 'Three.js + Draco + Shader（全量 beautify）',
    }),
    body: beautified848,
    sourceSize: mod848.size,
  };

  const fileRuntime = {
    rel: 'runtime/app-runtime.full.js',
    header: writeHeader({
      layer: 'runtime',
      sourceSize: `${appRuntime.size} bytes`,
      note: '应用运行时（全量 beautify）',
    }),
    body: `${anchorComment}${beautifiedRuntime}`,
    sourceSize: appRuntime.size,
  };

  return { mod848, appRuntime, file848, fileRuntime };
}

export function writeFullBeautify(result) {
  fs.mkdirSync(path.join(OUT, 'three'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'runtime'), { recursive: true });

  const paths = {};

  for (const file of [result.file848, result.fileRuntime]) {
    const outPath = path.join(OUT, file.rel);
    const content = `${file.header}${file.body}\n`;
    fs.writeFileSync(outPath, content, 'utf8');
    paths[file.rel] = { path: outPath, size: Buffer.byteLength(content, 'utf8'), sourceSize: file.sourceSize };
  }

  const registryEntries = Object.entries(paths).map(([rel, info]) => {
    const entry = {
      layer: rel.startsWith('three/') ? 'three' : 'runtime',
      file: rel,
      size: info.size,
      sourceSize: info.sourceSize,
      full: true,
    };
    if (rel.includes('848')) entry.id = '848';
    return entry;
  });

  updateRegistry(registryEntries);
  return paths;
}

function loadSlices() {
  const registryPath = path.join(OUT, 'registry.json');
  if (!fs.existsSync(registryPath)) return [];
  const doc = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  return (doc.registry ?? []).filter((r) => r.layer === 'unique' && r.anchor);
}

function main() {
  console.log('=== 生成全量 beautify 可读文件 ===\n');

  const source = fs.readFileSync(BUNDLE, 'utf8');
  const slices = loadSlices();
  const result = extractFullBeautify(source, { slices });
  const paths = writeFullBeautify(result);

  for (const [rel, info] of Object.entries(paths)) {
    console.log(`  ${rel}`);
    console.log(`    源码: ${(info.sourceSize / 1024).toFixed(0)} KB`);
    console.log(`    输出: ${(info.size / 1024).toFixed(0)} KB (${info.size.toLocaleString()} bytes)`);
  }

  console.log('\n  registry.json 已更新');
  console.log('\n完成。');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
