/**
 * @layer unique
 * @file obj-mtl-load-plugin.js
 * @size 870 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class ObjMtlLoadPlugin extends AViewerPlugin /* minified: H */ {
  constructor() {
    super(...arguments), this.dependencies = [AssetManagerPlugin], this._importer1 = new Importer(
      OBJLoader2, ["obj"], !0), this._importer2 = new Importer(MTLLoader2, ["mtl"], !1)
  }
  async onAdded(e) {
    var t, r, n, i;
    null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r || r.Importers.push(this._importer1), null === (i = null === (n = e
      .getManager()) || void 0 === n ? void 0 : n.importer) || void 0 === i || i.Importers.push(
        this._importer2)
  }
  async onDispose(e) {}
  async onRemove(e) {
    var t, r;
    (null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r ? void 0 : r.Importers) && (e.getManager().importer.Importers.splice(e
        .getManager().importer.Importers.indexOf(this._importer1), 1), e.getManager().importer
      .Importers.splice(e.getManager().importer.Importers.indexOf(this._importer2), 1))
  }
}
ObjMtlLoadPlugin.PluginType = "ObjMtlLoadPlugin";

