import { readFileSync } from 'fs';

function getMethods(source, className) {
  // 找到类定义块
  const re = new RegExp(`(?:class|let ${className} = class)[^{]*\\{([\\s\\S]*?)\\n  \\}`, '');
  const m = source.match(re);
  if (!m) return [];
  const block = m[1];
  const methods = [];
  const methodRe = /^\s{2}(get |set )?([\w$]+)\s*(?:\(|get |set |\=)/gm;
  let mm;
  while ((mm = methodRe.exec(block)) !== null) {
    methods.push((mm[1] || '') + mm[2]);
  }
  return [...new Set(methods)];
}

const base = 'F:/project/diamond3d/viewer-esm/';
const unique = readFileSync(base + 'vendor/readable/bundle/unique/webgl-renderer-core.js', 'utf8');
const decomp = readFileSync(base + 'src/webgi/decompiled/rendering/base-renderer.js', 'utf8');

const uniMethods = getMethods(unique, 'BaseRenderer');
const decompMethods = getMethods(decomp, 'BaseRenderer');
const missing = uniMethods.filter(m => !decompMethods.includes(m));
console.log('unique BaseRenderer methods:', uniMethods.length);
console.log('decompiled BaseRenderer methods:', decompMethods.length);
console.log('MISSING in decompiled:', missing);
