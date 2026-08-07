/**
 * @layer unique
 * @file pmrem-generator-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class PMREMGeneratorPlugin extends H {
  constructor() {
    super(...arguments), this.processor = {
      forAssetType: "texture",
      process: (e, t) => e
    }
  }
  async onAdded(e) {}
  async onDispose(e) {}
  async onRemove(e) {
    this._pmrem = void 0
  }
}
PMREMGeneratorPlugin.PluginType = "PMREMGenerator";

