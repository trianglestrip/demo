/**
 * @layer unique
 * @file stl-load-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class STLLoadPlugin extends H {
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

