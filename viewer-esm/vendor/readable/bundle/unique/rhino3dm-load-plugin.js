/**
 * @layer unique
 * @file rhino3dm-load-plugin.js
 * @size 2035 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let Rhino3dmLoadPlugin = class extends H {
  constructor() {
    super(...arguments), this.dependencies = [AssetManagerPlugin], this._importer =
      new Importer(Rhino3dmLoader2, ["3dm"], !0), this.importMaterials = !0, this
      .forceLayerMaterials = !1, this.replaceWithInstancedMesh = !1, this.hideLineMesh = !1,
      this.hidePointMesh = !0, this.loadUserDataStrings = !0
  }
  _refresh() {
    Rhino3dmLoader2.ImportMaterials = this.importMaterials, Rhino3dmLoader2
      .ForceLayerMaterials = this.forceLayerMaterials, Rhino3dmLoader2
      .ReplaceWithInstancedMesh = this.replaceWithInstancedMesh, Rhino3dmLoader2.HideLineMesh =
      this.hideLineMesh, Rhino3dmLoader2.HidePointMesh = this.hidePointMesh, Rhino3dmLoader2
      .LoadUserDataStrings = this.loadUserDataStrings, Rhino3dmLoader2.LoadUserDataWarnings = !1
  }
  async onAdded(e) {
    var t, r;
    null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r || r.Importers.push(this._importer), this._refresh()
  }
  async onDispose(e) {}
  async onRemove(e) {
    var t, r;
    (null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t.importer) ||
      void 0 === r ? void 0 : r.Importers) && e.getManager().importer.Importers.splice(e
      .getManager().importer.Importers.indexOf(this._importer), 1)
  }
};
Rhino3dmLoadPlugin.PluginType = "Rhino3dmLoadPlugin", rhino3dm_decorate([I(Rhino3dmLoadPlugin
    .prototype._refresh), uiToggle()], Rhino3dmLoadPlugin.prototype, "importMaterials", void 0),
  rhino3dm_decorate([I(Rhino3dmLoadPlugin.prototype._refresh), uiToggle()], Rhino3dmLoadPlugin
    .prototype, "forceLayerMaterials", void 0), rhino3dm_decorate([I(Rhino3dmLoadPlugin.prototype
    ._refresh), uiToggle()], Rhino3dmLoadPlugin.prototype, "replaceWithInstancedMesh", void 0),
  rhino3dm_decorate([I(Rhino3dmLoadPlugin.prototype._refresh), uiToggle()], Rhino3dmLoadPlugin
    .prototype, "hideLineMesh", void 0), rhino3dm_decorate([I(Rhino3dmLoadPlugin.prototype
    ._refresh), uiToggle()
  ], Rhino3dmLoadPlugin.prototype, "hidePointMesh", void 0), rhino3dm_decorate([I(Rhino3dmLoadPlugin
      .prototype._refresh), uiToggle()], Rhino3dmLoadPlugin.prototype, "loadUserDataStrings",
    void 0), Rhino3dmLoadPlugin = rhino3dm_decorate([uiFolder("Rhino 3dm loader")],
    Rhino3dmLoadPlugin);

