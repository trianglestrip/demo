import {
  AssetManagerPlugin,
  BloomPlugin,
  CameraViewPlugin,
  DiamondPlugin,
  GBufferPlugin,
  GroundPlugin,
  ProgressivePlugin,
  SSAOPlugin,
  SSRPlugin,
  TonemapPlugin,
} from '../public-api.js';

const PLUGIN_CLASSES = {
  AssetManagerPlugin,
  GBufferPlugin,
  ProgressivePlugin,
  TonemapPlugin,
  SSAOPlugin,
  SSRPlugin,
  BloomPlugin,
  GroundPlugin,
  DiamondPlugin,
  CameraViewPlugin,
};

export function getPluginClass(name) {
  return PLUGIN_CLASSES[name];
}

export function hasPlugin(viewer, name) {
  const PluginClass = getPluginClass(name);
  return PluginClass ? !!viewer.getPlugin(PluginClass) : false;
}

export async function addPluginByName(viewer, name, options = {}) {
  const PluginClass = getPluginClass(name);
  if (!PluginClass || hasPlugin(viewer, name)) return null;

  if (name === 'AssetManagerPlugin') {
    return viewer.addPlugin(AssetManagerPlugin, undefined, undefined, { storage: options.storage });
  }

  if (name === 'ProgressivePlugin') {
    return viewer.addPlugin(new ProgressivePlugin(32));
  }

  if (name === 'TonemapPlugin') {
    return viewer.addPlugin(new TonemapPlugin(false));
  }

  return viewer.addPlugin(PluginClass);
}

export async function ensureDiamondPlugin(viewer) {
  if (!viewer.getPlugin(DiamondPlugin)) {
    return viewer.addPlugin(DiamondPlugin);
  }
  return viewer.getPlugin(DiamondPlugin);
}
