/**
 * @layer unique
 * @file model-stage-plugin.js
 * @size 6401 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let ModelStagePlugin = class extends AViewerPlugin {
  constructor() {
    super(...arguments), this.enabled = !0, this.model = "", this.dependencies = [
        AssetManagerPlugin
      ], this._sceneUpdate = e => {
        e.hierarchyChanged && this.refreshTransform()
      }, this._lastPhysicalGroundProps = void 0, this._animationStep = e => {}, this
      ._animationStep2 = e => {
        this._animationStep(e)
      }, this.groundBelowModel = !1
  }
  async promptLoadModel() {
    if (!this._viewer) return void console.warn("ModelStagePlugin: No viewer");
    const e = await Pe(!1, !1);
    if (!e.length) return;
    const t = e[0];
    await this.setModel(t)
  }
  async promptLoadModelUrl() {
    if (!this._viewer) return void console.warn("ModelStagePlugin: No viewer");
    const e = await this._viewer.prompt(
      "Model Stage Plugin: Enter URL for the 3d model (glb, gltf, obj, fbx, etc)");
    e && await this.setModel(e)
  }
  async setModel(e) {
    var t, r, n;
    if (!this._viewer) return void console.warn("ModelStagePlugin: No viewer");
    const i = this.modelRef,
      o = e ? await this._viewer.load("string" == typeof e ? e : {
        path: e.name,
        file: e
      }, {
        autoCenter: !1,
        autoScale: !1,
        addToRoot: !0,
        importConfig: !1
      }) : void 0;
    if (!o && e) return void console.warn("ModelStagePlugin: Unable to load stage model");
    this.model = e || "", this.modelRef = o, i && i.modelObject !== (null === (t = this
        .modelRef) || void 0 === t ? void 0 : t.modelObject) && i.dispose(), this
      .refreshTransform();
    const s = this._viewer.getPlugin(LoadingScreenPlugin);
    return (null == s ? void 0 : s.visible) && await s.hideWithDelay(), null === (n = (r = this
      .uiConfig).uiRefresh) || void 0 === n || n.call(r, "postRender", !0, 1), this.model
  }
  refreshTransform() {
    var e, t, r, n, i, o;
    const s = this.modelRef;
    if (!s || !this._viewer) return;
    const a = this._viewer.getPluginByType("Ground");
    if (a) {
      a.useModelBounds = this.groundBelowModel;
      const t = this._viewer.getPlugin(GroundPlugin);
      t && (this.groundBelowModel ? (this._lastPhysicalGroundProps = {
          renderToDepth: t.renderToDepth,
          physicalReflections: t.physicalReflections,
          groundReflection: t.groundReflection,
          material: {
            transparent: null === (e = t.material) || void 0 === e ? void 0 : e.transparent
          }
        }, t.renderToDepth = !1, t.physicalReflections = !1, t.groundReflection = !1, t
        .material && (t.material.transparent = !0)) : this._lastPhysicalGroundProps && (t
        .renderToDepth = this._lastPhysicalGroundProps.renderToDepth, t
        .physicalReflections = this._lastPhysicalGroundProps.physicalReflections, t
        .groundReflection = this._lastPhysicalGroundProps.groundReflection, t.material &&
        this._lastPhysicalGroundProps.material && (t.material.transparent = this
          ._lastPhysicalGroundProps.material.transparent), this._lastPhysicalGroundProps =
        void 0))
    }
    const l = this._getPlaceholders(),
      c = l[0];
    if (l.forEach((e => e.visible = !1)), !c) return void console.warn(
      "ModelStagePlugin: No placeholder found");
    const u = this._viewer.scene.modelRoot.children[0];
    if (!u) return void console.warn("ModelStagePlugin: No object in scene");
    const d = (new Box3B).expandByObject(u, !0, !0),
      p = (new Box3B).expandByObject(c, !0, !1),
      h = d.getSize(new three_module.Vector3 /* Pq0 */),
      m = p.getSize(new three_module.Vector3 /* Pq0 */),
      _ = d.getCenter(new three_module.Vector3 /* Pq0 */),
      f = p.getCenter(new three_module.Vector3 /* Pq0 */),
      g = Math.max(h.x / m.x, h.y / m.y, h.z / m.z);
    if (isFinite(g) && 0 !== g) {
      s.modelObject.scale.multiplyScalar(g), f.multiplyScalar(g), s.modelObject.position.add(_)
        .sub(f), s.modelObject.position.y += (m.y * g - h.y) / 2, null === (r = (t = s
          .modelObject).setDirty) || void 0 === r || r.call(t);
      for (let e = 1; e < this._viewer.scene.modelRoot.children.length; e++) {
        if (e > l.length - 1) continue;
        const t = l[e % l.length],
          r = this._viewer.scene.modelRoot.children[e];
        t.updateMatrixWorld(!0), r.updateMatrixWorld(!0);
        const o = t.getWorldQuaternion(new three_module.Quaternion /* PTz */);
        r.applyQuaternion(o), r.updateMatrixWorld(!0);
        const s = (new Box3B).expandByObject(t, !0, !1),
          a = (new Box3B).expandByObject(r, !0, !0),
          c = s.getSize(new three_module.Vector3 /* Pq0 */),
          u = a.getSize(new three_module.Vector3 /* Pq0 */),
          d = s.getCenter(new three_module.Vector3 /* Pq0 */),
          p = a.getCenter(new three_module.Vector3 /* Pq0 */),
          h = Math.min(c.x / u.x, c.y / u.y, c.z / u.z);
        isFinite(h) && 0 !== h && (r.scale.multiplyScalar(h), p.multiplyScalar(h), r.position
          .add(d).sub(p), r.position.y += (u.y * h - c.y) / 2, null === (i = (n = r)
          .setDirty) || void 0 === i || i.call(n))
      }
      if (c.updateMatrixWorld(!0), s.modelObject.animations.length) {
        let e = c.matrixWorld.clone();
        this._animationStep = () => {
          const t = c.matrixWorld.clone(),
            r = e.invert().premultiply(t);
          u.applyMatrix4(r), e = t
        }
      } else this._animationStep = () => {};
      if (!this.groundBelowModel) {
        const e = this._viewer.getPluginByType("Ground");
        if ((null === (o = null == e ? void 0 : e.mesh) || void 0 === o ? void 0 : o
            .modelObject) && e) {
          const t = (new Box3B).expandByObject(s.modelObject, !0, !1).getSize(new three_module
              .Pq0),
            r = Math.max(t.x, t.z);
          e.autoFrustumSize = !1, e.size = r;
          const n = e.shadowBaker;
          n && (n.light.shadowParams.frustumSize = 2 * r, n.light.updateShadowParams())
        }
      }
    }
  }
  _getPlaceholders(e) {
    var t;
    const r = [];
    return null === (t = null != e ? e : this.modelRef) || void 0 === t || t.modelObject
      .traverse((e => {
        e.name.toLowerCase().startsWith("placeholder") && r.push(e)
      })), r
  }
  async onAdded(e) {
    var t;
    await super.onAdded(e), e.scene.addEventListener("sceneUpdate", this._sceneUpdate), null ===
      (t = e.getPlugin(GLTFAnimationPlugin)) || void 0 === t || t.addEventListener(
        "animationStep", this._animationStep2)
  }
  async onRemove(e) {
    var t;
    return this.modelRef && this.modelRef.dispose(), e.scene.removeEventListener("sceneUpdate",
        this._sceneUpdate), null === (t = e.getPlugin(GLTFAnimationPlugin)) || void 0 === t || t
      .removeEventListener("animationStep", this._animationStep2), super.onRemove(e)
  }
  fromJSON(e, t) {
    return void 0 !== e.model && this.setModel(e.model), super.fromJSON(e, t)
  }
  loadSampleModel() {
    this.setModel(
      "https://cors-proxy.r2cache.com/https://assets.demodrive.ijewel3d.com/test-stage/stage-placeholder4.glb"
      )
  }
  togglePlaceholders() {
    var e;
    this._getPlaceholders().forEach((e => {
      e.material && (e.material.opacity = Math.min(.75, e.material.opacity || 1), e
        .material.transparent = !0), e.visible = !e.visible
    })), null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  importStageViewerConfig() {
    var e, t, r;
    const n = (null === (e = this.modelRef) || void 0 === e ? void 0 : e.modelObject)
      .__importedViewerConfig;
    if (!n || "object" != typeof n || !this._viewer) return;
    const i = this._viewer.scene.activeCamera.toJSON(),
      o = this._viewer.serializePluginsIgnored;
    this._viewer.serializePluginsIgnored = [...o, LoadingScreenPlugin.PluginType,
        InteractionPromptPlugin.PluginType, "ReliefParallaxMapping", "RendererParamsUiPlugin",
        CameraViewPlugin.PluginType, "MaterialConfiguratorPlugin", "SwitchNodePlugin",
        "FrameFade", "GLTFAnimationPlugin", "ModelStagePlugin", SnowFallPlugin.PluginType
      ], null === (r = null === (t = this._viewer) || void 0 === t ? void 0 : t.assetManager) ||
      void 0 === r || r.applyViewerConfig(n, n.resources), this._viewer
      .serializePluginsIgnored = o, this._viewer.scene.activeCamera.fromJSON(i)
  }
}

