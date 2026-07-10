import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'docs', 'DECOMPILE-MATRIX.json');
const OUT = path.join(ROOT, 'src', 'webgi', 'decompiled', 'generated', 'remaining-stubs.js');

const matrix = JSON.parse(fs.readFileSync(MATRIX, 'utf8')).matrix;
const rows = matrix.filter((row) => row.status !== 'source-ready').sort((a, b) => a.name.localeCompare(b.name));

function isClassLike(name, kind) {
  return /^[A-Z]/.test(name) || kind === 'plugin' || kind === 'controls' || kind === 'recording' || kind === 'geometry-tools';
}

function classBody(name, row) {
  const pluginType = row.kind === 'plugin' ? `\n  static PluginType = '${name}';` : '';
  return `export class ${name} extends RemainingStub {${pluginType}\n  constructor(...args) { super('${name}', ...args); }\n}\n`;
}

function functionBody(name) {
  return `export function ${name}(...args) { return defaultStub('${name}', args); }\n`;
}

const lines = [
  '// Auto-generated source placeholders for remaining WebGI exports.',
  '// These keep public API coverage explicit while individual implementations are migrated.',
  '',
  'class RemainingStub {',
  '  constructor(type, ...args) {',
  '    this.type = type;',
  '    this.args = args;',
  '    this.enabled = true;',
  '  }',
  '  async onAdded(viewer) { this._viewer = viewer; }',
  '  async onRemove() { this._viewer = undefined; }',
  '  dispose() {}',
  '  toJSON() { return { type: this.type }; }',
  '}',
  '',
  'function defaultStub(name, args) {',
  '  if (args.length === 1) return args[0];',
  '  if (args.length > 1) return args;',
  '  return undefined;',
  '}',
  '',
];

for (const row of rows) {
  lines.push(isClassLike(row.name, row.kind) ? classBody(row.name, row) : functionBody(row.name));
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${lines.join('\n')}\n`, 'utf8');
console.log(`generated ${path.relative(ROOT, OUT)} with ${rows.length} exports`);
