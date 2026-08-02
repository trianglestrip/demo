import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';

const root = 'src/webgi/decompiled';
const stubsContent = readFileSync(root + '/generated/remaining-stubs.js', 'utf-8');
const stubs = new Set([...stubsContent.matchAll(/export function (\w+)\(\.\.\.args\)/g)].map(m => m[1]));

const files = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.name.endsWith('.js') && !p.includes('remaining-stubs')) files.push(p);
  }
}
walk(root);

const usedStubs = new Map();
for (const fp of files) {
  const content = readFileSync(fp, 'utf-8');
  for (const stub of stubs) {
    if (content.includes(stub)) {
      const line = content.split('\n').findIndex(l => l.includes(stub));
      const lineContent = content.split('\n')[line];
      if (lineContent && !lineContent.includes('export function ' + stub)) {
        usedStubs.set(stub, (usedStubs.get(stub) || 0) + 1);
      }
    }
  }
}

const sorted = [...usedStubs.entries()].sort((a, b) => b[1] - a[1]);
console.log('=== Most-used stubs in decompiled code ===');
sorted.forEach(([name, count]) => console.log(name + ': ' + count + ' files'));
