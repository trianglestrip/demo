import { ViewerApp } from './viewer-app.js';
import { addBasePlugins } from './add-base-plugins.js';

export class CoreViewerApp extends ViewerApp {
  constructor(options = {}) {
    super({
      ...options,
      stopPointerEventPropagation: options.stopPointerEventPropagation ?? true,
    });
  }

  async initialize({
    caching = true,
    ground = true,
    bloom = true,
    depthTonemap = true,
    enableDrop = false,
    importPopup = true,
    debug = false,
    interactionPrompt = true,
  } = {}) {
    await addBasePlugins(this, { ground, bloom, depthTonemap, enableDrop, importPopup, interactionPrompt, caching, debug });
    return this;
  }
}
