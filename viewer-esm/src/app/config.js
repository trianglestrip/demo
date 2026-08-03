/** 查看器配置 */
export const config = {
  canvasId: 'canvas',
  model: 'assets/collibriring.glb',
  /** 宝石环境贴图别名，对应 assets/gem_2.hdr，与原版 viewer 保持一致 */
  environment: 'gem_2',

  /**
   * 宝石专用环境贴图（GemEnvironment 预设）。原版通过环境预设从
   * https://demo-assets.pixotronics.com/pixo/presets/environment/env-gem-1.hdr
   * 加载并设置到 DiamondPlugin.envMap，供宝石 ray-tracing 反射采样。
   */
  gemEnvironment: 'https://demo-assets.pixotronics.com/pixo/presets/environment/env-gem-1.hdr',

  /**
   * minimal — 仅注册 WebGI 独有插件（推荐）
   * full    — 官方 addBasePlugins（含编辑器 UI 等）
   */
  pluginMode: 'full',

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
    /**
     * 与原版 baseline（test-baseline.html）一致：不注册 InteractionPromptPlugin。
     * 该插件的自动相机漂移动画会持续调用 positionUpdated -> scene.setDirty ->
     * renderer.reset，导致 frameCount 永久停留在 1-7，progressive 永远无法收敛。
     */
    interactionPrompt: false,
  },

  diamond: true,
  exposeGlobal: true,
};
