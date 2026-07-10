/**
 * @layer unique
 * @file pmrem-generator-plugin.js
 * @size 253 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class PMREMGeneratorPlugin extends AViewerPlugin /* minified: H */ {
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

