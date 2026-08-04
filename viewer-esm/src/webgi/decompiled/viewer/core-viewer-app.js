import { ViewerApp } from './viewer-app.js';
import { addBasePlugins } from './add-base-plugins.js';
import { PresetLibraryPlugin } from '../plugins/preset-library-plugin.js';
import { SwitchNodePlugin } from '../plugins/switch-node-plugin.js';
import { DebugPlugin } from '../plugins/debug-plugin.js';
import { MaterialConfiguratorPlugin } from '../plugins/material-configurator-plugin.js';
import { MaterialLibraryPlugin } from '../plugins/material-library-plugin.js';
import { DiamondPlugin, GemRefractionPlugin } from '../plugins/jewel-plugins.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';

export class CoreViewerApp extends ViewerApp {
  constructor(options) {
    super({
      ...options,
      stopPointerEventPropagation: options.stopPointerEventPropagation ?? true
    })
  }
  async initialize({
    caching = !0,
    ground = !0,
    bloom = !0,
    depthTonemap = !0,
    enableDrop = !1,
    importPopup = !0,
    debug = !1,
    interactionPrompt = !0
  } = {}) {
    return debug && await this.addPlugin(DebugPlugin), this.getPlugin(AssetManagerPlugin) || this
      .addPluginSync(AssetManagerPlugin, void 0, void 0, {
        storage: caching && window.caches ? await caches.open("webgi-cache-storage") : void 0
      }), await addBasePlugins(this, {
        ground, bloom, depthTonemap, enableDrop, importPopup, interactionPrompt
      }), await this.getOrAddPlugin(PresetLibraryPlugin), await this.getOrAddPlugin(DiamondPlugin),
      await this.getOrAddPlugin(GemRefractionPlugin), await this.addPlugin(
        MaterialConfiguratorPlugin), await this.addPlugin(SwitchNodePlugin), await this.addPlugin(
        MaterialLibraryPlugin), this
  }
}
