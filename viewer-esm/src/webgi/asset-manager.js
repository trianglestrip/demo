import { AssetManagerPlugin } from './public-api.js';

export function getAssetManager(viewer) {
  return viewer.getPlugin(AssetManagerPlugin) || viewer.getManager?.();
}

export async function importSingleAsset(viewer, assetPath) {
  return getAssetManager(viewer)?.importer?.importSingle(assetPath);
}

export async function addAssetFromPath(viewer, assetPath) {
  const assetManager = getAssetManager(viewer);

  if (typeof assetManager?.addFromPath === 'function') {
    return assetManager.addFromPath(assetPath);
  }

  return viewer.load(assetPath);
}
