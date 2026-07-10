/**
 * @layer unique
 * @file stl-load-plugin.js
 * @size 659 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class STLLoadPlugin extends AViewerPlugin /* minified: H */ {
  constructor() {
    super(...arguments), this.dependencies = [AssetManagerPlugin]
  }
  async onAdded(e) {
    var t, r;
    this._importer || (this._importer = new Importer(STLLoader, ["stl"], !0)), null === (r =
        null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) || void 0 === r || r
      .Importers.push(this._importer)
  }
  async onDispose(e) {
    this._importer = void 0
  }
  async onRemove(e) {
    var t, r;
    this._importer && (null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t
        .importer) || void 0 === r ? void 0 : r.Importers) && e.getManager().importer.Importers
      .splice(e.getManager().importer.Importers.indexOf(this._importer), 1), this._importer =
      void 0
  }
}
STLLoadPlugin.PluginType = "STLLoadPlugin";

