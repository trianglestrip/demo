import { addAssetFromPath, importSingleAsset } from './asset-manager.js';
import { resolveEnvironmentAsset } from './environment-catalog.js';

export async function loadEnvironment(viewer, environment) {
  if (!environment) return null;

  const environmentAsset = resolveEnvironmentAsset(environment);
  const environmentMap = await importSingleAsset(viewer, environmentAsset);

  if (environmentMap && typeof viewer.scene?.setEnvironment === 'function') {
    await viewer.scene.setEnvironment(environmentMap);
    return environmentMap;
  }

  if (typeof viewer.setEnvironmentMap === 'function') {
    return viewer.setEnvironmentMap(environmentAsset);
  }

  return null;
}

export async function loadModel(viewer, modelPath) {
  return addAssetFromPath(viewer, modelPath);
}

export async function loadViewerAssets(viewer, assetOptions) {
  await loadEnvironment(viewer, assetOptions.environment);
  return loadModel(viewer, assetOptions.modelPath);
}
