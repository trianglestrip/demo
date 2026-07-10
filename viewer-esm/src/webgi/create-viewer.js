/**
 * 组装查看器
 *
 * 分层：
 * - 业务：src/app/
 * - 插件注册：src/webgi/unique-plugins.js + plugin-registry.js
 * - 引擎：importmap 中的 `webgi` ESM 包
 */
import { ViewerApp } from './public-api.js';
import { getUrlQueryParam } from '../app/url-params.js';
import { loadViewerAssets } from './assets.js';
import { exposeViewerGlobals } from './debug-globals.js';
import { installViewerPlugins } from './plugins/install.js';
import { resolveSetupOptions } from './viewer-options.js';

/**
 * @param {import('../app/config.js').config} userConfig
 */
export async function createViewer(userConfig) {
  const setupOptions = resolveSetupOptions(userConfig, getUrlQueryParam);

  const canvas = document.getElementById(userConfig.canvasId || 'canvas');
  if (!canvas) {
    throw new Error(`找不到 canvas: ${userConfig.canvasId}`);
  }

  const viewer = new ViewerApp({ canvas, ...setupOptions.viewer });

  await installViewerPlugins(viewer, setupOptions);
  await loadViewerAssets(viewer, setupOptions.assets);

  if (typeof viewer.fitToView === 'function') {
    viewer.fitToView();
  }

  exposeViewerGlobals(viewer, setupOptions);

  return viewer;
}
