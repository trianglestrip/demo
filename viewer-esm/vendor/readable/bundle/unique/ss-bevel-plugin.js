/**
 * @layer unique
 * @file ss-bevel-plugin.js
 * @size 3558 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class SSBevelPlugin extends GenericFilterPlugin {
  get bevelTarget() {
    return this._bevelTarget
  }
  constructor(e = !0) {
    super(), this.passId = "ssBevel", this._beforeFilters = ["render"], this._afterFilters = [
        "gbuffer", "normalBuffer"
      ], this._requiredFilters = ["render", "gbuffer", "normalBuffer"], this._lastEnabled = !1, this
      .dependencies = [AssetManagerPlugin, GBufferPlugin, NormalBufferPlugin], this.enabled = e,
      this.setDirty = this.setDirty.bind(this), this._loaderCreate = this._loaderCreate.bind(this),
      this.updateGBuffer = this.updateGBuffer.bind(this)
  }
  _loaderCreate({
    loader: e
  }) {
    e.isGLTFLoader2 && e.register((e => new GLTFMaterialsSSBevelExtensionImport(e)))
  }
  passCtor(e) {
    var t, r;
    return this._bevelTarget = e.renderer.createTarget({
        depthBuffer: !0,
        type: three_module.HalfFloatType /* ix0 */,
        minFilter: three_module.NearestFilter /* hxR */,
        magFilter: three_module.NearestFilter /* hxR */,
        generateMipmaps: !1
      }), this._bevelTarget.texture.name = "bevelBuffer", this._bevelTarget.texture
      .generateMipmaps = !1, e.getPluginByType("debug"), new SSBevelPass(e.renderer, this
        ._bevelTarget, null !== (r = null === (t = e.getPlugin(GBufferPlugin)) || void 0 === t ?
          void 0 : t.getUnpackSnippet()) && void 0 !== r ? r : "", e)
  }
  async onAdded(e) {
    var t, r, n, i, o, s, a, l;
    await super.onAdded(e);
    const c = e.getPlugin(AssetManagerPlugin);
    return (null === (t = this.pass) || void 0 === t ? void 0 : t.passObject.materialExtension) &&
      (null === (r = null == c ? void 0 : c.materials) || void 0 === r || r
        .registerMaterialExtension(null === (n = this.pass) || void 0 === n ? void 0 : n
          .passObject.materialExtension)), null === (i = null == c ? void 0 : c.importer) ||
      void 0 === i || i.addEventListener("loaderCreate", this._loaderCreate), null === (a =
        null === (s = null === (o = null == c ? void 0 : c.exporter) || void 0 === o ? void 0 : o
          .getExporter("gltf", "glb")) || void 0 === s ? void 0 : s.extensions) || void 0 === a ||
      a.push(glTFMaterialsSSBevelExtensionExport), null === (l = e.getPlugin(GBufferPlugin)) ||
      void 0 === l || l.registerGBufferUpdater(this.updateGBuffer), super.onAdded(e)
  }
  async onRemove(e) {
    return e.renderer.disposeTarget(this._bevelTarget), super.onRemove(e)
  }
  setDirty() {
    var e, t, r, n;
    null === (e = this._viewer) || void 0 === e || e.setDirty(), null === (n = null === (t = this
        .pass) || void 0 === t ? void 0 : (r = t.passObject.materialExtension).setDirty) ||
      void 0 === n || n.call(r)
  }
  _update(e) {
    var t, r;
    let n = this.enabled;
    if (n && !this._lastEnabled) {
      const e = null === (t = this._viewer) || void 0 === t ? void 0 : t.getPluginByType(
        "NormalBufferPlugin");
      e && !e.enabled && (e.enabled = !0), e || null === (r = this._viewer) || void 0 === r || r
        .console.error("SSBevelPlugin needs NormalBufferPlugin")
    }
    return this._lastEnabled = n, n
  }
  get uiConfig() {
    var e, t, r, n, i;
    const o = null !== (r = null === (t = null === (e = this.pass) || void 0 === e ? void 0 : e
      .passObject) || void 0 === t ? void 0 : t.uiConfig) && void 0 !== r ? r : {};
    return null === (i = null === (n = o.children) || void 0 === n ? void 0 : n.map((e => Fe(
      e)))) || void 0 === i || i.flat(2).forEach((e => e && (e.onChange = this.setDirty))), o
  }
  updateGBuffer(e, t) {
    var r, n, i, o;
    if ((null === (r = this._pass) || void 0 === r ? void 0 : r.passObject) && e.isMesh && (null ===
        (n = e.material) || void 0 === n ? void 0 : n.userData)) {
      for (let e = 3; e < 8; e++) t.y = clearBit(t.y, e);
      const r = null === (o = null === (i = e.material) || void 0 === i ? void 0 : i.userData) ||
        void 0 === o ? void 0 : o._ssBevel;
      let n = this._pass.passObject.sceneBevel && !(null == r ? void 0 : r.hasSSBevel) ? this._pass
        .passObject.sceneBevelRadius : (null == r ? void 0 : r.radius) || 0;
      n = Math.min(n, 31), n <<= 3, t.y = t.y | n
    }
  }
  getBevelMaterials() {
    var e;
    const t = new Set;
    return null === (e = this._viewer) || void 0 === e || e.scene.modelRoot.traverse((e => {
      var r, n;
      (null === (n = null === (r = e.material) || void 0 === r ? void 0 : r.userData) ||
        void 0 === n ? void 0 : n._ssBevel.hasSSBevel) && t.add(e.material)
    })), Array.from(t)
  }
}
SSBevelPlugin.PluginType = "SSBevelPlugin", SSBevelPlugin.SSBEVEL_GLTF_EXTENSION =
  "WEBGI_materials_ssbevel";

