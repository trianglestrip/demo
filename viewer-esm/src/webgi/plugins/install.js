import { addBasePlugins } from '../public-api.js';
import { registerUniquePlugins } from '../unique-plugins.js';
import { ensureDiamondPlugin } from './factory.js';

export async function installViewerPlugins(viewer, setupOptions) {
  if (setupOptions.mode === 'full') {
    await addBasePlugins(viewer, setupOptions.basePlugins);
    if (setupOptions.diamond) {
      await ensureDiamondPlugin(viewer);
    }
    return;
  }

  await registerUniquePlugins(viewer, { caching: setupOptions.basePlugins.caching });
}
