/**
 * @layer unique
 * @file material-configurator-plugin.js
 * @size 8485 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class MaterialConfiguratorBasePlugin extends AViewerPlugin {
  constructor() {
    super(), this.enabled = !0, this._uiNeedRefresh = !1, this.applyOnLoad = !0, this
      .applyOnLoadForce = !1, this._refreshUiConfig = () => {
        var e, t;
        this.enabled && !Fe(this.uiConfig.hidden) && (null === (t = (e = this.uiConfig)
          .uiRefresh) || void 0 === t || t.call(e, "postFrame", !0, 100))
      }, this.dependencies = [AssetManagerPlugin], this.variations = [], this._selectedMaterial =
      () => {
        var e, t;
        return (null === (t = null === (e = this._picking) || void 0 === e ? void 0 : e
          .getSelectedObject()) || void 0 === t ? void 0 : t.material) || void 0
      }, this._uicShowAllVariations = !1, this.uiConfig = {
        label: "Material Configurator",
        type: "folder",
        children: [() => {
          var e;
          return [{
              type: "input",
              label: "uuid",
              property: [this._selectedMaterial(), "uuid"],
              hidden: () => !this._selectedMaterial(),
              disabled: !0
            }, null !== (e = this.createVariationsUiConfig(this.getSelectedVariation())) &&
            void 0 !== e ? e : this._uicShowAllVariations ? {} : {
              type: "button",
              label: "Select a material to see or add variations",
              readOnly: !0
            },
            this._uicShowAllVariations && !this._selectedMaterial() ? this.variations.map((
              e => this.createVariationsUiConfig(e))) : [], {
              type: "button",
              label: "Clear variations",
              hidden: () => !this.getSelectedVariation(),
              value: async () => {
                const e = this.getSelectedVariation();
                e && await this._viewer.confirm(
                    "Material configurator: Remove all variations for this material?") &&
                  (e.materials = []), this.refreshUi()
              }
            }, {
              type: "button",
              label: "Remove completely",
              hidden: () => !this.getSelectedVariation(),
              value: async () => {
                const e = this.getSelectedVariation();
                e && await this._viewer.confirm(
                    "Material configurator: Remove this variation?") && this
                  .removeVariation(e)
              }
            }, {
              type: "button",
              label: "Add Variation",
              hidden: () => !this._selectedMaterial(),
              value: async () => {
                var e;
                const t = this._selectedMaterial();
                t && (t.name || await (null === (e = this._viewer) || void 0 === e ?
                    void 0 : e.confirm(
                      "Material configurator: Material has no name. Use uuid instead?")
                    )) && this.addVariation(t)
              }
            }, {
              type: "button",
              label: "Refresh Ui",
              value: () => this.refreshUi()
            }, {
              type: "button",
              label: "Apply All",
              value: () => {
                this.variations.forEach((async e => this.applyVariation(e, e.materials[0]
                  .uuid)))
              }
            }, {
              type: "checkbox",
              label: "Show All",
              hidden: () => this._selectedMaterial(),
              property: () => [this, "_uicShowAllVariations"],
              onChange: async () => {
                var e, t;
                return null === (t = null === (e = this.uiConfig) || void 0 === e ?
                  void 0 : e.uiRefresh) || void 0 === t ? void 0 : t.call(e)
              }
            }
          ]
        }]
      }, this.addEventListener("deserialize", this.refreshUi), this.refreshUi = this.refreshUi
      .bind(this), this._refreshUi = this._refreshUi.bind(this)
  }
  async onAdded(e) {
    var t, r;
    await super.onAdded(e), this._picking = null === (t = this._viewer) || void 0 === t ? void 0 :
      t.getPluginByType("Picking"), this._previewGenerator = new MaterialPreviewGenerator(this
        ._viewer), null === (r = this._picking) || void 0 === r || r.addEventListener(
        "selectedObjectChanged", this._refreshUiConfig), e.addEventListener("preFrame", this
        ._refreshUi)
  }
  reapplyAll() {
    this.variations.forEach((async e => {
      void 0 !== e.selectedIndex && this.applyVariation(e, e.selectedIndex)
    }))
  }
  fromJSON(e, t) {
    return this.variations = [], super.fromJSON(e, t) ? ((this.applyOnLoadForce && !1 !== e
        .applyOnLoad || void 0 !== e.applyOnLoad && this.applyOnLoad) && this.reapplyAll(),
      this) : null
  }
  async onRemove(e) {
    var t, r;
    return null === (t = this._previewGenerator) || void 0 === t || t.dispose(), this
      ._previewGenerator = void 0, null === (r = this._picking) || void 0 === r || r
      .removeEventListener("selectedObjectChanged", this._refreshUiConfig), this
      .removeEventListener("deserialize", this.refreshUi), e.removeEventListener("preFrame", this
        ._refreshUi), this._picking = void 0, super.onRemove(e)
  }
  findVariation(e) {
    return e ? this.variations.find((t => {
      var r;
      return null === (r = t.regex) || void 0 === r || r ? null !== e.match("string" ==
        typeof t.uuid ? "^" + t.uuid + "$" : t.uuid) : t.uuid === e
    })) : void 0
  }
  getSelectedVariation() {
    const e = this._selectedMaterial();
    if (!e) return;
    const t = this.findVariation(e.uuid) || this.findVariation(e.name);
    return t && void 0 === t.regex && (t.regex = !0), t
  }
  applyVariation(e, t) {
    var r, n, i;
    const o = null === (n = null === (r = this._viewer) || void 0 === r ? void 0 : r
    .getManager()) || void 0 === n ? void 0 : n.materials;
    if (!o) return !1;
    const s = "string" == typeof t ? e.materials.find((e => e.uuid === t)) : e.materials[t];
    return !!s && (e.selectedIndex = e.materials.indexOf(s), o.applyMaterial(s, e.uuid, null === (
      i = e.regex) || void 0 === i || i))
  }
  getPreview(e, t, r = !0) {
    if (!this._viewer) return "";
    const n = e;
    if (!n) return "";
    let i = "";
    if (t.startsWith("generate:")) i = this._previewGenerator.generate(n, t.split(":")[1]);
    else {
      const e = n[t] || "#ff00ff";
      i = e.image ? ot(e.image, 100) : "", i.length || (i = ht(e.isColor ? e.getHexString() : e))
    }
    return r && this._viewer.setDirty(), i
  }
  refreshUi() {
    this.enabled && this._viewer && (this._uiNeedRefresh = !0)
  }
  async _refreshUi() {
    return !(!this.enabled || !this._viewer || !this._uiNeedRefresh || (this._uiNeedRefresh = !1,
      this._refreshUiConfig(), 0))
  }
  createVariationsUiConfig(e) {
    if (e) return {
      type: "folder",
      label: e.title,
      uuid: e.uuid,
      children: [{
        type: "input",
        label: "mapping",
        property: () => [e, "uuid"],
        onChange: async () => this.refreshUi()
      }, {
        type: "input",
        label: "title",
        property: () => [e, "title"],
        onChange: async () => this.refreshUi()
      }, {
        type: "dropdown",
        label: "Preview Type",
        property: () => [e, "preview"],
        onChange: async () => this.refreshUi(),
        children: ["generate:sphere", "generate:cube", "color", "map", "emissive", ...Object
          .keys(standardMaterialPropList).filter((e => e.endsWith("Map")))
        ].map((e => ({
          label: e,
          value: e
        })))
      }, {
        type: "checkbox",
        label: "regex mapping",
        property: () => [e, "regex"],
        onChange: async () => this.refreshUi()
      }, ...e.materials.map((e => e.uiConfig ? Object.assign(e.uiConfig, {
        expanded: !1
      }) : {}))]
    }
  }
  removeVariationForMaterial(e) {
    let t = this.findVariation(e.uuid);
    !t && e.name.length > 0 && (t = this.findVariation(e.name)), t && this.removeVariation(t)
  }
  removeVariation(e) {
    e && (this.variations.splice(this.variations.indexOf(e), 1), this.refreshUi())
  }
  addVariation(e, t, r = !0) {
    const n = r && (null == e ? void 0 : e.clone) ? e.clone() : e;
    if (e && n) {
      let r = this.findVariation(null != t ? t : e.uuid);
      !r && !t && e.name.length > 0 && (r = this.findVariation(e.name)), r || (r = this
        .createVariation(e, t)), r.materials.push(n), this.refreshUi()
    }
  }
  createVariation(e, t) {
    return this.variations.push({
      uuid: (null != t ? t : e.name.length > 0) ? e.name.replace(/[.*+?^${}()|[\]/\\=!:]/g,
        "\\$&") : e.uuid,
      title: e.name.length > 0 ? e.name : "No Name",
      preview: "generate:sphere",
      materials: [],
      regex: !0
    }), this.variations[this.variations.length - 1]
  }
}
class MaterialConfiguratorPlugin extends MaterialConfiguratorBasePlugin {
  constructor() {
    super(...arguments), this.enableEditContextMenus = !1
  }
  async _refreshUi() {
    var e;
    if (!await super._refreshUi()) return !1;
    CustomContextGrid.RemoveAll(MaterialConfiguratorPlugin.PluginType);
    for (const e of this.variations) CustomContextGrid.Create(MaterialConfiguratorPlugin
      .PluginType, e.title + (this.enableEditContextMenus ? " (" + e.uuid + ")" : ""), 5, 20, 0,
      e.materials.map((t => {
        let r;
        if (e.preview.startsWith("generate:")) r = this._previewGenerator.generate(t, e
          .preview.split(":")[1]);
        else {
          const n = t[e.preview] || "#ff00ff";
          r = n.image ? ot(n.image, 100) : void 0, r || (r = ht((null == n ? void 0 : n
            .isColor) ? n.getHexString() : n))
        }
        return {
          id: t.uuid,
          image: r,
          onClick: t => this.applyVariation(e, t),
          tooltip: t.name || t.uuid
        }
      })), ((t, r, n) => {
        tippy_esm(t, {
          placement: "bottom",
          content: r.tooltip
        }), t.oncontextmenu = t => {
          if (!this.enableEditContextMenus) return;
          t.preventDefault(), t.stopPropagation();
          const n = CustomContextMenu.Create({
            Remove: async () => {
              var t;
              await (null === (t = this._viewer) || void 0 === t ? void 0 : t.confirm(
                "Remove material: Remove material from this variation list?")) && (e
                .materials = e.materials.filter((e => e.uuid !== r.id)), this
                .refreshUi(), CustomContextMenu.Remove())
            },
            "Remove All": async () => {
              var t;
              await (null === (t = this._viewer) || void 0 === t ? void 0 : t.confirm(
                "Remove all: Remove all materials from this variation list?")) && (e
                .materials = [], this.refreshUi(), CustomContextMenu.Remove())
            }
          }, t.clientX, t.clientY);
          document.body.appendChild(n)
        }, n.oncontextmenu = t => {
          if (!this.enableEditContextMenus) return;
          t.preventDefault(), t.stopPropagation();
          const r = CustomContextMenu.Create({
            "Rename mapping": async () => {
              var t;
              const r = await (null === (t = this._viewer) || void 0 === t ? void 0 :
                t.prompt("Change name: New material name to map to", e.uuid, !0));
              r && (e.uuid = r, this.refreshUi())
            },
            "Rename title": async () => {
              var t;
              const r = await (null === (t = this._viewer) || void 0 === t ? void 0 :
                t.prompt("Change name: New material name to map to", e.title, !0));
              r && (e.title = r, this.refreshUi())
            },
            "Remove Section": async () => {
              var t;
              await (null === (t = this._viewer) || void 0 === t ? void 0 : t.confirm(
                "Remove variations: Remove this category of variations?")) && (this
                .removeVariation(e), CustomContextMenu.Remove())
            }
          }, t.clientX, t.clientY);
          document.body.appendChild(r)
        }
      }));
    return CustomContextGrid.RebuildUi(null === (e = this._viewer) || void 0 === e ? void 0 : e
      .container), !0
  }
}

