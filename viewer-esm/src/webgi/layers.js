/**
 * Vendor 三层划分（viewer-esm 与 viewer 共用策略）
 *
 * 1. three    — Three.js，由 importmap 的 `webgi` 包提供
 * 2. generic  — zlib / draco / tweakpane 等通用依赖，由 `webgi` 包提供
 * 3. unique   — WebGI 插件与渲染管线，可读拆解 + src/webgi 显式注册
 */
export const LAYERS = {
  three: {
    label: 'Three.js',
    action: '由 importmap 的 `webgi` ESM 包提供，不在应用层拆解',
    examples: ['Scene', 'WebGLRenderer', 'Mesh', 'ShaderMaterial'],
  },
  generic: {
    label: '通用三方库',
    action: '由 `webgi` ESM 包提供，不在应用层拆解',
    examples: ['zlib', 'draco', 'tweakpane', 'tippy', 'glTF 解析'],
  },
  unique: {
    label: 'WebGI 独有',
    action: 'src/webgi/ 用 import 按名注册；阅读副本由反编译任务产物维护',
    examples: [
      'ViewerApp',
      'DiamondPlugin',
      'BloomPlugin',
      'SSAOPlugin',
      'SSRPlugin',
      'BaseGroundPlugin',
      'GroundPlugin',
      'AssetManagerPlugin',
    ],
  },
  app: {
    label: '业务源码',
    action: 'src/app/ 完全可读 ES6',
    examples: ['config', 'url-params', 'model-path', 'main'],
  },
};
