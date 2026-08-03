import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = 'F:/project/diamond3d';
const UNIQUE_DIR = join(ROOT, 'viewer-esm/vendor/readable/bundle/unique');
const DECOMPILED_DIR = join(ROOT, 'viewer-esm/src/webgi/decompiled');

const modules = readdirSync(UNIQUE_DIR).filter(f => f.endsWith('.js'));
const decompiledFiles = [];
function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.js')) decompiledFiles.push(p);
  }
}
walk(DECOMPILED_DIR);

// 每个 unique 模块名 => 查找 decompiled 中同名或近似文件
function findDecompiled(moduleName) {
  const base = moduleName.replace(/\.js$/, '');
  // 精确匹配
  const exact = decompiledFiles.find(p => p.endsWith('/' + moduleName));
  if (exact) return { file: exact, type: 'exact' };
  // 目录名匹配（diamond-plugin -> plugins/diamond-plugin 不存在但可能有）
  // 检查 decompiled 文件内容是否 import 或引用该模块
  const candidates = [];
  for (const p of decompiledFiles) {
    try {
      const c = readFileSync(p, 'utf8');
      if (c.includes(base) && c.length < 200000) candidates.push(p);
    } catch {}
  }
  return { file: candidates[0] || null, type: candidates.length ? 'referenced' : 'none' };
}

const rows = modules.map(m => {
  const r = findDecompiled(m);
  return { module: m, bytes: existsSync(join(UNIQUE_DIR, m)) ? (readFileSync(join(UNIQUE_DIR, m)).length) : 0, ...r };
});

// 输出为 markdown 表
console.log('| Unique 模块 | 大小 | decompiled 对应 | 类型 |');
console.log('|---|---|---|---|');
for (const r of rows) {
  const f = r.file ? r.file.replace(DECOMPILED_DIR + '/', '') : '-';
  console.log(`| ${r.module} | ${r.bytes} | ${f} | ${r.type} |`);
}
