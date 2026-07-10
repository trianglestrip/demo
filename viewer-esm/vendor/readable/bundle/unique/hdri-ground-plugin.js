/**
 * @layer unique
 * @file hdri-ground-plugin.js
 * @size 3178 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let HDRiGroundPlugin = class extends AViewerPlugin {
  constructor(e = !1) {
    super(), this.enabled = !1, this.worldRadius = 100, this.tripodHeight = 10, this
      .originPosition = new three_module.Vector3 /* Pq0 */(0, 0, 0), this._paramsChanged = this._paramsChanged
      .bind(this), this.enabled = e, this.addEventListener("deserialize", this._paramsChanged)
  }
  _paramsChanged() {
    var e, t, r, n;
    if (!this._viewer) return;
    const i = this._viewer.scene.background;
    if (this.enabled && i !== this._viewer.scene.environment && "environment" !== i)
      if (i && i.isDataTexture) i.mapping = three_module.EquirectangularReflectionMapping /* wfO */;
      else if (confirm("Background must be same as environment, do you want to change it?")) {
      const r = this._viewer.getPluginByType("SimpleBackgroundEnvUiPlugin1");
      r ? (r.envmapBg = !0, null === (t = (e = r.uiConfig).uiRefresh) || void 0 === t || t.call(
        e, "postFrame", !0)) : this._viewer.scene.setBackground("environment")
    } else this.enabled = !1;
    const o = null === (r = this._viewer.renderer.rendererObject.background.getBoxMesh2()) ||
      void 0 === r ? void 0 : r.material,
      s = null !== (n = null == o ? void 0 : o.uniforms) && void 0 !== n ? n : three_module.ShaderLib /* zkh */
      .backgroundCube.uniforms;
    s.tripodHeight || (s.tripodHeight = {
        value: 1
      }), s.worldRadius || (s.worldRadius = {
        value: 1
      }), s.originPosition || (s.originPosition = {
        value: new three_module.Vector3 /* Pq0 */
      }), s.tripodHeight.value = this.tripodHeight, s.worldRadius.value = this.worldRadius, s
      .originPosition.value.copy(this.originPosition), o && (!this.enabled && o.defines
        .HDRi_GROUND_PROJ ? delete o.defines.HDRi_GROUND_PROJ : this.enabled && (o.defines
          .HDRi_GROUND_PROJ = "1"), o.needsUpdate = !0), this._viewer.setDirty()
  }
  async onAdded(e) {
    var t, r, n;
    await super.onAdded(e), (null === (n = null === (r = null === (t = this._viewer) ||
          void 0 === t ? void 0 : t.renderer) || void 0 === r ? void 0 : r.rendererObject) ||
        void 0 === n ? void 0 : n.background.getBoxMesh()) && e.console.error(
        "HDRi Ground Plugin must be added before setting any cube or env map"), three_module.ShaderLib /* zkh */
      .backgroundCube.fragmentShader.includes("#ifdef HDRi_GROUND_PROJ") || (three_module.ShaderLib /* zkh */
        .backgroundCube.fragmentShader = shaderReplaceString(three_module.ShaderLib /* zkh */.backgroundCube
          .fragmentShader, "void main() {", hdriGroundProj, {
            prepend: !0
          }), three_module.ShaderLib /* zkh */.backgroundCube.fragmentShader = shaderReplaceString(three_module
          .zkh.backgroundCube.fragmentShader, "vec3 vReflect = vWorldDirection;",
          "\nvec3 vReflect = \n#ifdef HDRi_GROUND_PROJ\nhdriProject()\n#else\nvWorldDirection\n#endif\n;\n"
          )), e.scene.addEventListener("environmentChanged", this._paramsChanged)
  }
};
HDRiGroundPlugin.PluginType = "HDRiGroundPlugin", HDRiGroundPlugin_decorate([serialize(), I(
      HDRiGroundPlugin.prototype._paramsChanged), uiToggle("Enabled")], HDRiGroundPlugin.prototype,
    "enabled", void 0), HDRiGroundPlugin_decorate([serialize(), I(HDRiGroundPlugin.prototype
      ._paramsChanged), uiSlider("World Radius", [1, 1e3], .01)], HDRiGroundPlugin.prototype,
    "worldRadius", void 0), HDRiGroundPlugin_decorate([serialize(), I(HDRiGroundPlugin.prototype
      ._paramsChanged), uiSlider("Tripod height", [0, 50], .01)], HDRiGroundPlugin.prototype,
    "tripodHeight", void 0), HDRiGroundPlugin_decorate([serialize(), I(HDRiGroundPlugin.prototype
    ._paramsChanged), uiVector("Origin Position", void 0, .001, (e => ({
    onChange: e._paramsChanged
  })))], HDRiGroundPlugin.prototype, "originPosition", void 0), HDRiGroundPlugin =
  HDRiGroundPlugin_decorate([uiFolder("HDRi Ground")], HDRiGroundPlugin);

