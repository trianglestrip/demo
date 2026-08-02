import { AssetManagerPlugin } from './public-api.js';

export function getAssetManager(viewer) {
  return viewer.getPlugin(AssetManagerPlugin) || viewer.getManager?.();
}

export async function importSingleAsset(viewer, assetPath) {
  const manager = getAssetManager(viewer);
  if (!manager) return null;
  if (typeof manager.importer?.importSinglePath === 'function') {
    return manager.importer.importSinglePath(assetPath);
  }
  return null;
}

export async function addAssetFromPath(viewer, assetPath) {
  const assetManager = getAssetManager(viewer);

  if (typeof assetManager?.addFromPath === 'function') {
    return assetManager.addFromPath(assetPath);
  }

  return null;
}
