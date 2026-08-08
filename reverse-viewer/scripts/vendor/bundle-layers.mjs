/**
 * bundle 0.17 ESM 分层（与 viewer/scripts/vendor-layers.mjs 策略一致）
 */

export const THREE_MARKERS = [
  'three_module',
  'THREE.',
  '#include <',
  'ShaderChunk',
  'WebGLRenderer',
  'MeshStandardMaterial',
];

export const GENERIC_MARKERS = [
  '.push([e.id',
  'tippy-box',
  'gunzip',
  'gzipSync',
  'zlib',
  'draco',
  'tweakpane',
  'Tweakpane',
];

export const UNIQUE_EXPORT_SUFFIXES = ['Plugin', 'PluginPass', 'PluginTarget', 'Material2'];
export const UNIQUE_SYMBOLS = [
  'ViewerApp',
  'addBasePlugins',
  'addEditorPlugins',
  'DiamondPlugin',
  'DiamondMaterial',
  'ShaderMaterial2',
  'MeshStandardMaterial2',
];

export const PUBLIC_API_EXPORTS = [
  'ViewerApp',
  'addBasePlugins',
  'DiamondPlugin',
  'AssetManagerPlugin',
  'GroundPlugin',
  'GBufferPlugin',
  'BloomPlugin',
  'SSAOPlugin',
  'SSRPlugin',
  'ProgressivePlugin',
  'TonemapPlugin',
  'CameraViewPlugin',
  'LoadingScreenPlugin',
  'BaseGroundPlugin',
];

export function classifyModule(body, assignedExports, pluginType) {
  if (pluginType) return 'unique';
  if (assignedExports.some((n) => UNIQUE_SYMBOLS.includes(n))) return 'unique';
  if (assignedExports.some((n) => UNIQUE_EXPORT_SUFFIXES.some((s) => n.endsWith(s)))) return 'unique';
  if (assignedExports.some((n) => n.endsWith('Plugin'))) return 'unique';
  if (THREE_MARKERS.some((m) => body.includes(m))) return 'three';
  if (GENERIC_MARKERS.some((m) => body.includes(m))) return 'generic';
  if (/\.PluginType\s*=/.test(body)) return 'unique';
  return 'other';
}

export function slugify(name) {
  return name
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
