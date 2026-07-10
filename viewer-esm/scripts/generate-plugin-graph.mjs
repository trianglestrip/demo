/**
 * 从 unique/ 与 add-base-plugins.js 提取插件注册顺序与依赖，生成 plugin-graph.json / .md
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE_DIR = path.join(ROOT, 'vendor', 'readable', 'bundle');
const UNIQUE_DIR = path.join(BUNDLE_DIR, 'unique');
const BUNDLE_SRC = path.join(ROOT, 'vendor', 'webgi-bundle.mjs');
const OUT_JSON = path.join(BUNDLE_DIR, 'plugin-graph.json');
const OUT_MD = path.join(BUNDLE_DIR, 'plugin-graph.md');

const REGISTER_RE =
  /(?:getOrAddPlugin|addPluginSync|addPlugin)\s*\(\s*(?:new\s+)?([A-Z][A-Za-z0-9]*(?:Plugin|Extension|LoadPlugin|Shadows))/g;
const PLUGIN_TYPE_RE = /(\w+(?:Plugin|Extension))\.PluginType\s*=\s*["']([^"']+)["']/g;
const DEPS_ARRAY_RE = /this\.dependencies\s*=\s*\[([^\]]*)\]/g;
const DEPS_PUSH_RE = /\.dependencies\.push\((\w+(?:Plugin|Extension|LoadPlugin|Shadows))\)/g;

/** @type {Map<string, string>} className → runtime PluginType */
const pluginTypes = new Map();
/** @type {Map<string, string[]>} className → dependency class names */
const pluginDeps = new Map();
/** @type {Map<string, string>} className → unique filename */
const uniqueFiles = new Map();

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function normalizeClassName(name) {
  return name.replace(/Extension$/, 'Plugin');
}

function collectPluginTypesFromSource(source, fileLabel) {
  for (const match of source.matchAll(PLUGIN_TYPE_RE)) {
    const className = normalizeClassName(match[1]);
    pluginTypes.set(className, match[2]);
    if (fileLabel) uniqueFiles.set(className, fileLabel);
  }
}

function collectDependenciesFromSource(source, ownerClass) {
  const owner = normalizeClassName(ownerClass);
  for (const match of source.matchAll(DEPS_ARRAY_RE)) {
    const deps = [...match[1].matchAll(/\b([A-Z][A-Za-z0-9]*(?:Plugin|Extension|LoadPlugin|Shadows))\b/g)].map(
      (m) => normalizeClassName(m[1]),
    );
    if (deps.length) pluginDeps.set(owner, deps);
  }
  for (const match of source.matchAll(DEPS_PUSH_RE)) {
    const dep = normalizeClassName(match[1]);
    const existing = pluginDeps.get(owner) ?? [];
    if (!existing.includes(dep)) existing.push(dep);
    pluginDeps.set(owner, existing);
  }
}

function inferOwnerClass(source, fileName) {
  const classMatch = source.match(/class\s+(\w+(?:Plugin|Extension))\s+extends/);
  if (classMatch) return normalizeClassName(classMatch[1]);
  return null;
}

function resolvePluginType(className) {
  const normalized = normalizeClassName(className);
  if (pluginTypes.has(normalized)) return pluginTypes.get(normalized);
  return normalized.replace(/Plugin$/, '');
}

function mermaidId(pluginType) {
  return pluginType.replace(/[^A-Za-z0-9_]/g, '_');
}

function detectConditional(source, index) {
  const window = source.slice(Math.max(0, index - 200), index);
  const segmentStart = Math.max(window.lastIndexOf(','), window.lastIndexOf('('), window.lastIndexOf('{'));
  const segment = window.slice(segmentStart + 1);
  const match = segment.match(/([\w.]+)\s*&&\s*(?:await|this)/);
  return match ? match[1] : null;
}

function extractRegistrationCalls(source, sourceFile) {
  const calls = [];
  let match;
  const re = new RegExp(REGISTER_RE.source, 'g');
  while ((match = re.exec(source)) !== null) {
    const className = normalizeClassName(match[1]);
    const method = source.slice(match.index, match.index + 30).includes('getOrAddPlugin')
      ? 'getOrAddPlugin'
      : source.slice(match.index, match.index + 30).includes('addPluginSync')
        ? 'addPluginSync'
        : 'addPlugin';
    calls.push({
      className,
      method,
      order: calls.length + 1,
      line: source.slice(0, match.index).split('\n').length,
      source: sourceFile,
      conditional: detectConditional(source, match.index),
      isNew: source.slice(match.index, match.index + match[0].length).includes('new '),
    });
  }
  return calls;
}

function extractViewerAppConstructorRegs(source) {
  const marker = 'this.scene.setBackgroundColor("#ffffff")';
  const markerIdx = source.indexOf(marker);
  if (markerIdx < 0) return [];
  const endMarker = 'this.console.log(\n        "WebGi Viewer instance initialized';
  const endIdx = source.indexOf(endMarker, markerIdx);
  const slice = source.slice(markerIdx, endIdx > markerIdx ? endIdx : markerIdx + 800);
  const regs = extractRegistrationCalls(slice, 'viewer-app.js');
  const lineOffset = source.slice(0, markerIdx).split('\n').length - 1;
  return regs.map((r) => ({ ...r, line: r.line + lineOffset }));
}

function scanUniqueDir() {
  for (const file of fs.readdirSync(UNIQUE_DIR)) {
    if (!file.endsWith('.js')) continue;
    const source = readText(path.join(UNIQUE_DIR, file));
    collectPluginTypesFromSource(source, file);
    const owner = inferOwnerClass(source, file);
    if (owner) collectDependenciesFromSource(source, owner);
  }
}

function scanBundleForPluginTypes() {
  if (!fs.existsSync(BUNDLE_SRC)) return;
  collectPluginTypesFromSource(readText(BUNDLE_SRC));
}

function buildGraph() {
  scanUniqueDir();
  scanBundleForPluginTypes();

  const addBaseSource = readText(path.join(UNIQUE_DIR, 'add-base-plugins.js'));
  const viewerAppSource = readText(path.join(UNIQUE_DIR, 'viewer-app.js'));

  const registrations = [
    ...extractRegistrationCalls(addBaseSource, 'add-base-plugins.js'),
    ...extractViewerAppConstructorRegs(viewerAppSource),
  ];

  const relevantClasses = new Set(registrations.map((r) => r.className));
  for (const className of uniqueFiles.keys()) relevantClasses.add(className);
  for (const [owner, deps] of pluginDeps) {
    if (relevantClasses.has(owner)) deps.forEach((d) => relevantClasses.add(d));
  }

  const nodeMap = new Map();

  function ensureNode(className) {
    const pluginType = resolvePluginType(className);
    if (!nodeMap.has(className)) {
      nodeMap.set(className, {
        id: pluginType,
        className,
        pluginType,
        uniqueFile: uniqueFiles.get(className) ?? null,
        dependencies: pluginDeps.get(className) ?? [],
        registrations: [],
      });
    }
    return nodeMap.get(className);
  }

  for (const reg of registrations) {
    const node = ensureNode(reg.className);
    node.registrations.push({
      order: reg.order,
      method: reg.method,
      source: reg.source,
      line: reg.line,
      conditional: reg.conditional,
      instantiate: reg.isNew ? 'new' : 'class',
    });
  }

  for (const className of relevantClasses) ensureNode(className);

  const nodes = [...nodeMap.values()]
    .filter((n) => relevantClasses.has(n.className))
    .sort((a, b) => {
      const aOrder = a.registrations[0]?.order ?? 9999;
      const bOrder = b.registrations[0]?.order ?? 9999;
      const aSrc = a.registrations[0]?.source ?? '';
      const bSrc = b.registrations[0]?.source ?? '';
      if (aSrc !== bSrc) return aSrc.localeCompare(bSrc);
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.id.localeCompare(b.id);
    });

  const edges = [];
  const edgeKeys = new Set();

  function addEdge(from, to, type, label) {
    const key = `${from}|${to}|${type}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ from, to, type, ...(label ? { label } : {}) });
  }

  const bySource = new Map();
  for (const reg of registrations) {
    if (!bySource.has(reg.source)) bySource.set(reg.source, []);
    bySource.get(reg.source).push(reg);
  }
  for (const [, regs] of bySource) {
    for (let i = 1; i < regs.length; i++) {
      addEdge(
        resolvePluginType(regs[i - 1].className),
        resolvePluginType(regs[i].className),
        'register_after',
        `${regs[i - 1].order}→${regs[i].order}`,
      );
    }
  }

  for (const node of nodes) {
    for (const depClass of node.dependencies) {
      addEdge(node.id, resolvePluginType(depClass), 'depends_on');
    }
  }

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      sources: [
        'vendor/readable/bundle/unique/add-base-plugins.js',
        'vendor/readable/bundle/unique/viewer-app.js (constructor)',
        'vendor/readable/bundle/unique/*-plugin.js (dependencies)',
        'vendor/webgi-bundle.mjs (PluginType 补充)',
      ],
      registrationCount: registrations.length,
      nodeCount: nodes.length,
      edgeCount: edges.length,
    },
    registrations,
    nodes,
    edges,
  };
}

function renderMarkdown(graph) {
  const { nodes, edges, registrations, meta } = graph;
  const depEdges = edges.filter((e) => e.type === 'depends_on');

  const lines = [
    '# WebGI 插件依赖图谱',
    '',
    `> 自动生成于 ${meta.generatedAt}`,
    '',
    `- 注册调用：${meta.registrationCount} 处`,
    `- 节点：${meta.nodeCount}`,
    `- 边：${meta.edgeCount}`,
    '',
    '## 注册顺序',
    '',
    '| 来源 | 序 | PluginType | 类名 | 方法 | 行 | 条件 |',
    '|---|---:|---|---|---|---:|---|',
  ];

  for (const reg of registrations) {
    const pluginType = resolvePluginType(reg.className);
    lines.push(
      `| ${reg.source} | ${reg.order} | ${pluginType} | ${reg.className} | ${reg.method} | ${reg.line} | ${reg.conditional ?? ''} |`,
    );
  }

  lines.push('', '## 依赖关系', '', '```mermaid', 'flowchart LR');
  for (const e of depEdges) {
    lines.push(`  ${mermaidId(e.from)}["${e.from}"] --> ${mermaidId(e.to)}["${e.to}"]`);
  }
  if (!depEdges.length) lines.push('  empty["无显式 dependencies"]');
  lines.push('```', '', '## 注册顺序图', '', '```mermaid', 'flowchart TD');

  const sources = [...new Set(registrations.map((r) => r.source))];
  for (const src of sources) {
    const srcRegs = registrations.filter((r) => r.source === src);
    const subgraphId = mermaidId(src.replace(/\./g, '_'));
    lines.push(`  subgraph ${subgraphId}["${src}"]`);
    lines.push('    direction TB');
    for (const reg of srcRegs) {
      const id = mermaidId(resolvePluginType(reg.className));
      const label = `${reg.order}. ${resolvePluginType(reg.className)}`;
      lines.push(`    ${id}["${label}"]`);
    }
    for (let i = 1; i < srcRegs.length; i++) {
      lines.push(
        `    ${mermaidId(resolvePluginType(srcRegs[i - 1].className))} --> ${mermaidId(resolvePluginType(srcRegs[i].className))}`,
      );
    }
    lines.push('  end');
  }
  lines.push('```', '');

  return lines.join('\n');
}

function main() {
  const graph = buildGraph();
  fs.writeFileSync(OUT_JSON, `${JSON.stringify(graph, null, 2)}\n`, 'utf8');
  fs.writeFileSync(OUT_MD, renderMarkdown(graph), 'utf8');
  console.log(`plugin-graph.json → ${OUT_JSON}`);
  console.log(`plugin-graph.md   → ${OUT_MD}`);
  console.log(`nodes: ${graph.nodes.length}, edges: ${graph.edges.length}`);
}

main();
