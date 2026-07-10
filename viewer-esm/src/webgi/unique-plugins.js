/**
 * 仅注册 WebGI 独有插件（不含 Three.js 底层）
 * 插件定义见 plugin-registry.js，源码见 vendor/readable/bundle/unique/
 */
import { resolvePluginCacheStorage } from './cache-storage.js';
import { addPluginByName } from './plugins/factory.js';
import { MINIMAL_PLUGIN_NAMES } from './plugin-registry.js';

/**
 * 按 plugin-registry 顺序注册 minimal 插件栈
 * @param {import('webgi').ViewerApp} viewer
 * @param {{ caching?: boolean }} [options]
 */
export async function registerUniquePlugins(viewer, options = {}) {
  const storage = await resolvePluginCacheStorage(options, window);

  for (const name of MINIMAL_PLUGIN_NAMES) {
    await addPluginByName(viewer, name, { storage });
  }

  viewer.renderer.refreshPipeline();
  viewer.enabled = true;
}
