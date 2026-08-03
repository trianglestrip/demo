import { addAssetFromPath, importSingleAsset } from './asset-manager.js';
import { resolveEnvironmentAsset } from './environment-catalog.js';

function timeoutExecutor(ms) {
  let timer;
  const promise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Asset load timed out after ${ms}ms`)), ms);
  });
  return { promise, cancel: () => clearTimeout(timer) };
}

async function loadWithTimeout(promise, ms = 15000) {
  const { promise: timeout, cancel } = timeoutExecutor(ms);
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    cancel();
  }
}

export async function loadEnvironment(viewer, environment) {
  if (!environment) return null;

  const environmentAsset = resolveEnvironmentAsset(environment);
  const environmentMap = await loadWithTimeout(
    importSingleAsset(viewer, environmentAsset),
    10000
  ).catch((err) => {
    console.warn('WebGi: Failed to load environment, continuing without:', err.message);
    return null;
  });

  if (environmentMap && typeof viewer.scene?.setEnvironment === 'function') {
    viewer.scene.setEnvironment(environmentMap);
    return environmentMap;
  }

  return null;
}

export async function loadModel(viewer, modelPath) {
  if (!modelPath) return null;
  return addAssetFromPath(viewer, modelPath);
}

export async function loadViewerAssets(viewer, assetOptions) {
  await loadEnvironment(viewer, assetOptions.environment);
  const model = await loadModel(viewer, assetOptions.modelPath);
  if (model) {
    await loadGemEnvironment(viewer, assetOptions.gemEnvironment);
  }
  return model;
}

export async function loadGemEnvironment(viewer, gemEnvironment) {
  if (!gemEnvironment) return null;
  try {
    const gemEnvAsset = resolveEnvironmentAsset(gemEnvironment);
    const gemEnvMap = await loadWithTimeout(importSingleAsset(viewer, gemEnvAsset), 10000);
    if (!gemEnvMap) return null;
    const diamond = viewer.getPluginByType?.('Diamond');
    if (diamond) {
      diamond.envMap = gemEnvMap;
      if (typeof diamond.refreshEnvMaps === 'function') diamond.refreshEnvMaps();
      else viewer.scene?.setDirty?.();
    }
    return gemEnvMap;
  } catch (err) {
    console.warn('WebGi: Failed to load gem environment, continuing without:', err.message);
    return null;
  }
}
