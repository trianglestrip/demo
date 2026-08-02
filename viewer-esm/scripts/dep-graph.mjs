import { readFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';

const root = 'src/webgi/decompiled';
const files = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.name.endsWith('.js')) files.push(p);
  }
}
walk(root);

const graph = {};

for (const fp of files) {
  const rel = fp.replace(/\\/g, '/').replace(root + '/', '');
  const content = readFileSync(fp, 'utf-8');
  const deps = [];
  for (const m of content.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    let target = m[1];
    if (target.startsWith('./') || target.startsWith('../')) {
      const base = dirname(fp);
      const resolved = resolve(base, target);
      const relTarget = resolved.replace(/\\/g, '/').replace(root + '/', '');
      deps.push(relTarget);
    }
  }
  graph[rel] = { deps, level: -1 };
}

// Topological sort by level
let changed = true;
while (changed) {
  changed = false;
  for (const [file, info] of Object.entries(graph)) {
    if (info.level >= 0) continue;
    const depLevels = info.deps
      .filter(d => graph[d] && graph[d].level >= 0)
      .map(d => graph[d].level);
    const allResolved = info.deps.every(d => !graph[d] || graph[d].level >= 0);
    if (allResolved) {
      info.level = depLevels.length > 0 ? Math.max(...depLevels) + 1 : 0;
      changed = true;
    }
  }
}

// Group by level
const byLevel = {};
for (const [file, info] of Object.entries(graph)) {
  (byLevel[info.level] ||= []).push(file);
}

console.log('=== DEPENDENCY LEVELS ===');
const maxLv = Math.max(...Object.keys(byLevel).filter(k => k >= 0).map(Number));
for (let lv = 0; lv <= maxLv; lv++) {
  if (!byLevel[lv]) continue;
  console.log(`\nLevel ${lv}:`);
  for (const f of byLevel[lv].sort()) {
    const internalDeps = graph[f].deps.filter(d => graph[d]);
    if (internalDeps.length > 0) {
      console.log(`  ${f}  ←  [${internalDeps.join(', ')}]`);
    } else {
      console.log(`  ${f}`);
    }
  }
}
