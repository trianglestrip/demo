/**
 * @layer unique
 * @file material-library-plugin.js
 * @size 2203 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class MaterialLibraryPlugin extends MaterialLibraryBasePlugin {
  constructor() {
    super(...arguments), this.replaceMaterial = !1, this.uiConfig = {
      type: "folder",
      label: "Material Library",
      uuid: esm_browser_v4(),
      children: [...generateUiConfig(this), () => ({
        type: "dropdown",
        label: "Apply Material",
        limitedUi: !0,
        hidden: () => !this._selectedObject(),
        children: [{
            label: "select one",
            value: ""
          },
          [...this._viewer.getPlugin(AssetManagerPlugin).materials.getAllMaterials()
            .map((e => ({
              label: e.name || e.uuid,
              value: e.uuid
            }))) || []
          ]
        ],
        getValue: () => {
          var e;
          return null === (e = this._selectedMaterial()) || void 0 === e ? void 0 : e
            .uuid
        },
        setValue: e => {
          var t, r, n, i, o;
          const s = null === (n = null === (r = null === (t = this._viewer) ||
              void 0 === t ? void 0 : t.getPlugin(AssetManagerPlugin)) || void 0 ===
            r ? void 0 : r.materials) || void 0 === n ? void 0 : n.findMaterial(e);
          if (s)
            if (this.replaceMaterial) null === (o = null === (i = this
              ._selectedObject()) || void 0 === i ? void 0 : i.setMaterial) ||
              void 0 === o || o.call(i, s);
            else {
              const e = this._selectedMaterial();
              if (e) {
                const t = e.name,
                  r = e.uuid;
                e.copyProps(s), e.name = t, e.uuid = r, e.userData.uuid && (e.userData
                  .uuid = r)
              }
            } this._refreshUi()
        }
      })]
    }
  }
  async _refreshUi() {
    var e, t, r;
    if (!await super._refreshUi()) return !1;
    const n = [MeshStandardMaterial2.TypeSlug, DiamondMaterial.TypeSlug],
      i = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e.getPlugin(
        AssetManagerPlugin)) || void 0 === t ? void 0 : t.materials,
      o = n.map((e => [e, null == i ? void 0 : i.getMaterialsOfType(e)]));
    CustomContextGrid.RemoveAll(MaterialLibraryPlugin.PluginType);
    for (const [e, t] of o) CustomContextGrid.Create(MaterialLibraryPlugin.PluginType, e, 5, 20,
      0, null == t ? void 0 : t.filter((e => !e.userData.runtimeMaterial)).map((e => {
        let t;
        const r = "generate:sphere";
        if (r.startsWith("generate:")) t = this._previewGenerator.generate(e, r.split(":")[
          1]);
        else {
          const n = e[r] || "#ff00ff";
          t = n.image ? ot(n.image, 100) : void 0, t || (t = ft(n))
        }
        return {
          id: e.uuid,
          image: t,
          onClick: e => {
            const t = null == i ? void 0 : i.findMaterial(e);
            if (t) {
              const e = t.userData.__appliedMeshes;
              if (null == e ? void 0 : e.size) {
                const t = e.keys().next().value;
                null == t || t.dispatchEvent({
                  type: "select",
                  value: t
                })
              }
            }
          },
          tooltip: e.name || e.uuid
        }
      })), ((e, t) => tippy_esm(e, {
        placement: "bottom",
        content: t.tooltip
      })));
    return CustomContextGrid.RebuildUi(null === (r = this._viewer) || void 0 === r ? void 0 : r
      .container), !0
  }
}

