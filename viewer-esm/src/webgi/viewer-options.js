import { isEnabled, isEnabledUnlessOff } from '../app/url-params.js';
import { resolveModelPath } from '../app/model-path.js';

export function resolvePluginMode(userConfig) {
  return userConfig.pluginMode || 'minimal';
}

export function resolveViewerOptions(userConfig) {
  const renderer = userConfig.renderer || {};
  return {
    useRgbm: isEnabled('rgbm', renderer.useRgbm !== false ? 'yes' : 'no'),
    isAntialiased: isEnabled('msaa', renderer.isAntialiased ? 'yes' : 'no'),
    useGBufferDepth: isEnabledUnlessOff(
      'depthPrepass',
      renderer.useGBufferDepth !== false ? 'yes' : 'no'
    ),
  };
}

export function resolveBasePluginOptions(userConfig) {
  const plugins = userConfig.plugins || {};
  return {
    debug: isEnabled('debug', plugins.debug ? 'yes' : 'no'),
    depthTonemap: isEnabledUnlessOff('depthTonemap', plugins.depthTonemap !== false ? 'yes' : 'no'),
    caching: isEnabled('cache', plugins.caching !== false ? 'yes' : 'no'),
    importPopup: plugins.importPopup === true,
    ground: plugins.ground !== false,
    bloom: plugins.bloom !== false,
    interactionPrompt: plugins.interactionPrompt !== false,
  };
}

export function resolveAssetOptions(userConfig, getParam) {
  return {
    environment: userConfig.environment,
    gemEnvironment: userConfig.gemEnvironment,
    modelPath: resolveModelPath(getParam, userConfig.model),
  };
}

export function resolveSetupOptions(userConfig, getParam) {
  return {
    mode: resolvePluginMode(userConfig),
    viewer: resolveViewerOptions(userConfig),
    basePlugins: resolveBasePluginOptions(userConfig),
    assets: resolveAssetOptions(userConfig, getParam),
    diamond: userConfig.diamond !== false,
    exposeGlobal: userConfig.exposeGlobal !== false,
  };
}
