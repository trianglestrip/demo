import { createViewer } from '../webgi/create-viewer.js';
import { dispatchViewerError, dispatchViewerReady } from './events.js';
import { normalizeProject } from './project.js';
import { normalizeViewerOptions } from './options.js';

export class Viewer {
  constructor(container, project = {}, options = {}) {
    this.container = container;
    this.project = normalizeProject(project);
    this.options = normalizeViewerOptions(options);
    this.ready = this.init();
  }

  async init() {
    try {
      const viewer = await createViewer(this.toWebGiConfig());
      this.viewer = viewer;
      dispatchViewerReady(viewer);
      return viewer;
    } catch (error) {
      dispatchViewerError(error);
      throw error;
    }
  }

  toWebGiConfig() {
    return {
      canvasId: this.options.canvasId,
      model: this.project.modelUrl,
      environment: this.project.environment,
      basePath: this.project.basePath,
      pluginMode: this.options.pluginMode,
      renderer: this.options.renderer,
      plugins: this.options.plugins,
      diamond: this.options.diamond,
      exposeGlobal: this.options.exposeGlobal,
    };
  }
}
