import { PLUGIN_REGISTRY } from './plugin-registry.js';

export function exposeViewerGlobals(viewer, options = {}, globalObject = window) {
  if (options.exposeGlobal === false) return;
  globalObject.viewer = viewer;
  globalObject.__webgiReadable = PLUGIN_REGISTRY;
}
