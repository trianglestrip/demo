/** 查看器配置 */
export const config = {
  canvasId: 'canvas',
  model: 'assets/collibriring.glb',
  /** 宝石环境贴图别名，对应 assets/gem_2.hdr，与原版 viewer 保持一致 */
  environment: 'gem_2',

  /**
   * minimal — 仅注册 WebGI 独有插件（推荐）
   * full    — 官方 addBasePlugins（含编辑器 UI 等）
   */
  pluginMode: 'minimal',

  renderer: {
    useRgbm: true,
    isAntialiased: false,
    useGBufferDepth: true,
  },

  plugins: {
    debug: false,
    depthTonemap: true,
    caching: true,
    importPopup: false,
    ground: true,
    bloom: true,
  },

  diamond: true,
  exposeGlobal: true,
};
