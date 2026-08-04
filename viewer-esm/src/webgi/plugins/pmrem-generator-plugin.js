import { AViewerPlugin } from '../core/plugin-base.js';

export class PMREMGeneratorPlugin extends AViewerPlugin {
    constructor() {
        super();
        this.processor = {
            forAssetType: 'texture',
            process: (asset, options) => asset
        };
    }
    async onAdded(viewer) {}
    async onDispose(viewer) {}
    async onRemove(viewer) {
        this._pmrem = undefined;
    }
}
PMREMGeneratorPlugin.PluginType = 'PMREMGenerator';
