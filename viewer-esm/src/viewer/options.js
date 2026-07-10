export function createViewerOptionsFromConfig(config) {
  return {
    canvasId: config.canvasId || 'canvas',
    pluginMode: config.pluginMode || 'minimal',
    renderer: config.renderer || {},
    plugins: config.plugins || {},
    diamond: config.diamond !== false,
    exposeGlobal: config.exposeGlobal !== false,
    showLogo: config.showLogo !== false,
    showCard: config.showCard !== false,
  };
}

export function normalizeViewerOptions(options = {}) {
  return {
    canvasId: options.canvasId || 'canvas',
    pluginMode: options.pluginMode || 'minimal',
    renderer: options.renderer || {},
    plugins: options.plugins || {},
    diamond: options.diamond !== false,
    exposeGlobal: options.exposeGlobal !== false,
    showLogo: options.showLogo !== false,
    showCard: options.showCard !== false,
  };
}
