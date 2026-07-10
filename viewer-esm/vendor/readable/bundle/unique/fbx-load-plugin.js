/**
 * @layer unique
 * @file fbx-load-plugin.js
 * @size 647 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class FBXLoadPlugin extends AViewerPlugin /* minified: H */ {
  constructor() {
    super(...arguments), this.dependencies = [AssetManagerPlugin], this._importer = new Importer(
      FBXLoader2, ["fbx"], !0)
  }
  async onAdded(e) {
    var t, r;
    null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r || r.Importers.push(this._importer)
  }
  async onDispose(e) {}
  async onRemove(e) {
    var t, r, n, i;
    (null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r ? void 0 : r.Importers) && (null === (i = null === (n = e.getManager()) ||
      void 0 === n ? void 0 : n.importer) || void 0 === i || i.Importers.splice(e.getManager()
      .importer.Importers.indexOf(this._importer), 1))
  }
}
FBXLoadPlugin.PluginType = "FBXLoadPlugin";

