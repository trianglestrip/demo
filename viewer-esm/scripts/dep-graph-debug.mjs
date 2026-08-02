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

// Find unresolved
const unresolved = Object.entries(graph).filter(([, info]) => info.level < 0);
if (unresolved.length > 0) {
  console.log('=== UNRESOLVED (' + unresolved.length + ' files) ===');
  for (const [file, info] of unresolved) {
    const missing = info.deps.filter(d => !graph[d]);
    const circular = info.deps.filter(d => graph[d] && graph[d].level < 0);
    if (missing.length > 0) console.log('  ' + file + '\n    MISSING: [' + missing.join(', ') + ']');
    if (circular.length > 0) console.log('  ' + file + '\n    CIRCULAR: [' + circular.join(', ') + ']');
  }
}

// Show levels summary
const byLevel = {};
for (const [file, info] of Object.entries(graph)) {
  if (info.level >= 0) (byLevel[info.level] ||= []).push(file);
}
const maxLv = Math.max(...Object.keys(byLevel).filter(k => k >= 0).map(Number));
console.log('\n=== LEVEL SUMMARY ===');
for (let lv = 0; lv <= maxLv; lv++) {
  if (!byLevel[lv]) continue;
  console.log('Level ' + lv + ': ' + byLevel[lv].length + ' files');
}
console.log('\nTotal: ' + files.length + ' files, ' + (files.length - unresolved.length) + ' resolved, ' + unresolved.length + ' unresolved');
