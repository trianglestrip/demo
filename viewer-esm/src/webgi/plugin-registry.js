/**
 * WebGI 插件注册表
 * 运行时符号 ↔ vendor/readable/bundle/unique/ 可读源码
 */
export const PLUGIN_REGISTRY = {
  AssetManagerPlugin: {
    readable: 'vendor/readable/bundle/unique/asset-manager-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/asset-manager.js',
    pluginType: 'AssetManager',
    minimal: true,
    order: 10,
    description: '模型/材质/纹理加载与缓存',
  },
  GBufferPlugin: {
    readable: 'vendor/readable/bundle/unique/gbuffer-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/gbuffer.js',
    pluginType: 'GBuffer',
    minimal: true,
    order: 20,
    description: 'G-Buffer 深度/法线预通道',
  },
  ProgressivePlugin: {
    readable: 'vendor/readable/bundle/unique/progressive-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/progressive.js',
    pluginType: 'Progressive',
    minimal: true,
    order: 30,
    description: '渐进式采样抗锯齿',
  },
  TonemapPlugin: {
    readable: 'vendor/readable/bundle/unique/tonemap-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/tonemap.js',
    pluginType: 'Tonemap',
    minimal: true,
    order: 40,
    description: '色调映射',
  },
  SSAOPlugin: {
    readable: 'vendor/readable/bundle/unique/ssao-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/ssao.js',
    pluginType: 'SSAO',
    minimal: true,
    order: 50,
    description: '屏幕空间环境光遮蔽',
  },
  SSRPlugin: {
    readable: 'vendor/readable/bundle/unique/ssr-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/ssreflection.js',
    pluginType: 'SSR',
    minimal: true,
    order: 60,
    description: '屏幕空间反射',
  },
  BloomPlugin: {
    readable: 'vendor/readable/bundle/unique/bloom-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/bloom.js',
    pluginType: 'Bloom',
    minimal: true,
    order: 70,
    description: '泛光',
  },
  GroundPlugin: {
    readable: 'vendor/readable/bundle/unique/ground-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-639/contact-shadow-ground.js',
    pluginType: 'Ground',
    minimal: true,
    order: 80,
    description: '地面与接触阴影',
  },
  DiamondPlugin: {
    readable: 'vendor/readable/bundle/unique/diamond-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-202/diamond.js',
    pluginType: 'Diamond',
    minimal: true,
    order: 90,
    description: '钻石折射/材质扩展',
  },
  CameraViewPlugin: {
    readable: 'vendor/readable/bundle/unique/camera-view-plugin.js',
    viewerChunk: 'viewer/vendor/webgi/readable/chunk-202/3036-camera-views.js',
    pluginType: 'CameraView',
    minimal: true,
    order: 100,
    description: '相机视角与运镜',
  },
  ViewerApp: {
    readable: 'vendor/readable/bundle/unique/viewer-app.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-639/viewer-app.js',
    minimal: false,
    order: 0,
    description: '查看器主类',
  },
  addBasePlugins: {
    readable: 'vendor/readable/bundle/unique/add-base-plugins.js',
    viewerChunk: 'viewer/vendor/webgi/readable/unique/chunk-639/viewer-app.js',
    minimal: false,
    order: 0,
    description: '官方完整插件栈（含编辑器 UI）',
  },
};

/** 钻石戒指 minimal 模式注册顺序 */
export const MINIMAL_PLUGIN_NAMES = Object.entries(PLUGIN_REGISTRY)
  .filter(([, meta]) => meta.minimal)
  .sort((a, b) => a[1].order - b[1].order)
  .map(([name]) => name);
