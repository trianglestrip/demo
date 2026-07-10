import { AViewerPlugin } from '../core/plugin-base.js';
import { MaterialManager } from '../materials/material-manager.js';
import { AssetExporter, AssetImporter } from './asset-io.js';

export class AssetManagerPlugin extends AViewerPlugin {
  static PluginType = 'AssetManager';

  constructor(_viewer, _container, options = {}) {
    super();
    this.enabled = true;
    this.options = options;
    this.materials = new MaterialManager();
    this.importer = new AssetImporter(undefined, options);
    this.exporter = new AssetExporter(undefined, options);
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    this.importer.viewer = viewer;
    this.exporter.viewer = viewer;
  }

  exportPluginPreset(plugin) {
    return plugin?.toJSON?.();
  }

  async importPluginPreset(data, plugin) {
    return plugin?.fromJSON?.(data);
  }
}
