/**
 * B1 RenderCore 块验收脚本
 * 验证渲染核心的所有关键方法/类是否已在 decompiled 中还原。
 * 用法: node scripts/verify-block-b1.mjs
 */
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = 'F:/project/diamond3d/viewer-esm';
const UNIQUE = join(ROOT, 'vendor/readable/bundle/unique');
const DECOMP = join(ROOT, 'src/webgi/decompiled');

const files = {
  'webgl-renderer-core.js': 'rendering/base-renderer.js',
  'webgl-postprocessing-core.js': 'rendering/postprocessing.js',
  'shader-pass2.js': 'rendering/shader-pass2.js',
  'plugin-base-class.js': 'core/plugin-base.js',
  'generic-filter-plugin.js': 'plugins/generic-filter-plugin.js',
};

let allOk = true;
for (const [uniqueFile, decompFile] of Object.entries(files)) {
  const uPath = join(UNIQUE, uniqueFile);
  const dPath = join(DECOMP, decompFile);
  if (!existsSync(uPath)) { console.log(`❌ ${uniqueFile}: unique 文件不存在`); allOk = false; continue; }
  if (!existsSync(dPath)) { console.log(`❌ ${uniqueFile}: decompiled ${decompFile} 不存在`); allOk = false; continue; }

  const u = readFileSync(uPath, 'utf8');
  const d = readFileSync(dPath, 'utf8');

  // 提取 unique 中的方法名
  const uMethods = [...new Set([...u.matchAll(/\b(get |set )?(\w+)\s*\([^)]*\)\s*\{/g)].map(m => (m[1]||'') + m[2]))].filter(m => m.length > 2);
  const missing = uMethods.filter(m => !d.includes(m.split(' ').pop()));

  // 提取类名（过滤单字母 minified 别名）
  const uClasses = [...new Set([...u.matchAll(/(?:class|let\s+\w+\s*=\s*class)\s+(\w+)/g)].map(m => m[1]))].filter(c => c.length > 1);
  const missingClasses = uClasses.filter(c => !d.includes(c));

  const status = (missing.length === 0 && missingClasses.length === 0) ? '✅' : '⚠️';
  if (status !== '✅') allOk = false;
  console.log(`${status} ${uniqueFile} → ${decompFile}`);
  console.log(`   类: ${uClasses.join(', ') || '-'}`);
  if (missing.length) console.log(`   缺失方法: ${missing.join(', ')}`);
  if (missingClasses.length) console.log(`   缺失类: ${missingClasses.join(', ')}`);
}

console.log(`\n=== B1 RenderCore ${allOk ? 'PASS ✅' : 'HAS GAPS ⚠️'} ===`);
process.exit(allOk ? 0 : 1);
