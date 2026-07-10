/**
 * @layer unique
 * @file picking-plugin.js
 * @size 4384 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/picking.js
 */

class PickingPlugin extends AViewerPlugin {
  get widgetEnabled() {
    return this._enableWidget
  }
  get picker() {
    return this._picker
  }
  setDirty() {
    var e;
    null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  constructor(e = BoxSelectionWidget, t = !1, r = !0, n = !1) {
    super(), this.enabled = !0, this._enableWidget = !0, this.autoFocus = !1, this._onObjectHit =
      e => {
        this._viewer && (this.enabled ? this.dispatchEvent(e) : e.intersects.selectedObject = null)
      }, this._uiConfigChildren = [{
        label: "Enabled",
        type: "checkbox",
        property: [this, "enabled"]
      }, {
        label: "AutoFocus",
        type: "checkbox",
        property: [this, "autoFocus"],
        onChange: () => {
          const e = this.getSelectedObject();
          this.autoFocus && e && this.setSelectedObject(e, !0)
        }
      }], e && (this._widget = new e), t && console.error(
        "PickingPlugin - controls removed. Use the new TransformControlsPlugin"), this._pickUi = r,
      this.autoFocus = n
  }
  getSelectedObject() {
    var e;
    if (this.enabled) return (null === (e = this._picker) || void 0 === e ? void 0 : e
      .selectedObject) || void 0
  }
  setSelectedObject(e, t = !1) {
    if (!this.enabled) return;
    if (!this._picker) return;
    const r = this.autoFocus;
    this.autoFocus = !1, this._picker.selectedObject = e || null, this.autoFocus = r, (r || t) &&
      this.focusObject(e)
  }
  async onAdded(e) {
    await super.onAdded(e), this._picker = new ObjectPicker(e.scene, e.canvas, void 0, (e => {
        var t, r;
        if (!e.material) return !1;
        let n = e,
          i = !1;
        for (; n;) {
          if (!n.visible) return !1;
          if ("model" === (null !== (t = n.userData.iModel) && void 0 !== t ? t : n)
            .assetType && (i = !0), "widget" === (null !== (r = n.userData.iModel) &&
              void 0 !== r ? r : n).assetType) return !1;
          if (!1 === n.userData.userSelectable) return !1;
          if (!1 === n.userData.bboxVisible) return !1;
          n = n.parent
        }
        return i
      })), this._widget && e.scene.addWidget(this._widget), this._picker.addEventListener(
        "selectedObjectChanged", (t => {
          var r, n;
          this.dispatchEvent(t);
          const i = (null === (r = this._picker) || void 0 === r ? void 0 : r.selectedObject) ||
            void 0;
          if (this._pickUi) {
            const e = null == i ? void 0 : i.uiConfig,
              t = this.uiConfig;
            t.children = [...this._uiConfigChildren], e && t.children.push(e), null === (n = t
              .uiRefresh) || void 0 === n || n.call(t)
          }
          const o = this._widget;
          o && this._enableWidget && (i ? o.attach(i) : o.detach()), e.setDirty(), this
            .autoFocus && this.focusObject(i)
        })), this._picker.addEventListener("hoverObjectChanged", this.dispatchEvent), this._picker
      .addEventListener("hitObject", this._onObjectHit), e.scene.addEventListener("select", (
      e => {
        void 0 === e.value ? console.warn(
            "WebGi: e.value must be set for picking, can be null to unselect") : e.value
          .isObject3D && this.setSelectedObject(e.value, this.autoFocus || e.focusCamera)
      })), e.scene.addEventListener("addSceneObject", (async t => {
        var r, n, i;
        const o = t.object,
          s = this.getSelectedObject();
        if (s && "material" === (null == o ? void 0 : o.assetType) && "function" == typeof(
            null == s ? void 0 : s.setMaterial) && (null === (r = null == s ? void 0 : s
            .modelObject) || void 0 === r ? void 0 : r.isMesh) && await e.confirm(
            "Applying material: Apply material to the selected object?")) {
          const t = s.material;
          if (Array.isArray(t)) console.warn(
            "WebGi: Dropping on material array not yet fully supported."), s.setMaterial(
            o);
          else {
            let r = Array.from(null !== (n = null == t ? void 0 : t.userData
              .__appliedMeshes) && void 0 !== n ? n : []);
            (r.length > 1 ? !await e.confirm(
                "Applying material: Apply to all objects using this material?") : r.length <
              1) && (r = [s]);
            for (const e of r) e && (null === (i = e.setMaterial) || void 0 === i || i.call(
              e, o))
          }
        }
      })), e.scene.addEventListener("sceneUpdate", (t => {
        if (!t.hierarchyChanged) return;
        const r = this.getSelectedObject();
        let n = !1;
        null == r || r.traverseAncestors((t => {
          t === e.scene.modelObject && (n = !0)
        })), n || this.setSelectedObject(void 0)
      }))
  }
  async focusObject(e) {
    var t, r, n, i;
    const o = null === (t = this._viewer) || void 0 === t ? void 0 : t.getPluginByType(
      "CameraViews");
    await (null == o ? void 0 : o.animateToFitObject(e, 1.25, 1e3, "easeOut", {
      min: (null !== (i = null === (n = null === (r = this._viewer) || void 0 === r ? void 0 :
          r.scene.activeCamera.getControls()) || void 0 === n ? void 0 : n.minDistance) &&
        void 0 !== i ? i : .5) + .5,
      max: 50
    }))
  }
  enableWidget(e) {
    var t, r, n;
    if (this._enableWidget = e, e) {
      const e = (null === (t = this._picker) || void 0 === t ? void 0 : t.selectedObject) || void 0;
      e && (null === (r = this._widget) || void 0 === r || r.attach(e))
    } else null === (n = this._widget) || void 0 === n || n.detach()
  }
  get uiConfig() {
    return this._pickUi ? this._uiConfig ? this._uiConfig : this._uiConfig = {
      type: "panel",
      label: "Picker",
      expanded: !0,
      children: [...this._uiConfigChildren]
    } : {}
  }
  get widget() {
    return this._widget
  }
}
PickingPlugin.PluginType = "Picking", PickingPlugin_decorate([serialize()], PickingPlugin.prototype,
  "enabled", void 0), PickingPlugin_decorate([serialize()], PickingPlugin.prototype, "autoFocus",
  void 0);

