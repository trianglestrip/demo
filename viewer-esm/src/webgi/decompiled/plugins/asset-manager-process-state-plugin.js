import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { createDiv } from '../generated/remaining-stubs.js';

export class AAssetManagerProcessStatePlugin extends AViewerPlugin {
  constructor(name, container) {
    super();
    this.container = container;
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
    this.processState = new Map();
    this._mainDiv = createDiv({ id: 'assetManager' + name, addToBody: false });
    this._contentDiv = createDiv({ id: 'assetManager' + name + 'Content', addToBody: false });
    if (!this.enabled) this._mainDiv.style.display = 'none';
    this._mainDiv.appendChild(this._contentDiv);
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    (this.container ?? viewer.container).appendChild(this._mainDiv);
    this._updateMainDiv(this.processState);

    const track = (path, e, state) => {
      if (e.state !== 'done') {
        this.processState.set(path, { state: e.state, progress: e.progress ? 100 * e.progress : undefined });
      } else {
        this.processState.delete(path);
      }
      this._updateMainDiv(this.processState);
    };
    const importer = viewer.getManager()?.importer;
    importer?.addEventListener?.('importFile', (e) => track(e.path, e));
    importer?.addEventListener?.('processFileStart', (e) => {
      this.processState.set(e.path, { state: 'processing', progress: undefined });
      this._updateMainDiv(this.processState);
    });
    importer?.addEventListener?.('processFileEnd', (e) => {
      this.processState.delete(e.path);
      this._updateMainDiv(this.processState);
    });
    viewer.getManager()?.exporter?.addEventListener?.('exportFile', (e) => track(e.obj?.name, e));
  }

  async onRemove(viewer) {
    this._mainDiv?.remove();
    this._contentDiv?.remove();
    this.processState.clear();
    return super.onRemove(viewer);
  }
}
