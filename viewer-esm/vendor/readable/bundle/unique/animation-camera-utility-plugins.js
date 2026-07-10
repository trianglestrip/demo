/**
 * @layer unique
 * @file animation-camera-utility-plugins.js
 * @size 5262 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class TransformAnimationPlugin extends AViewerPlugin {
  constructor() {
    super(), this.toJSON = void 0, this.enabled = !0, this._addSceneObject = e => {
      const t = e.object;
      (null == t ? void 0 : t.traverse) && t.traverse((e => {
        var t, r;
        if (e.isWidget) return;
        const n = {
          type: "folder",
          label: "Transform Animation",
          children: [{
            type: "button",
            label: "Add Current Transform",
            value: () => {
              var t;
              this.addTransform(e), null === (t = null == n ? void 0 : n
                .uiRefresh) || void 0 === t || t.call(n)
            }
          }, () => {
            var t, r;
            return null === (r = null === (t = e.userData[TransformAnimationPlugin
                .PluginType]) || void 0 === t ? void 0 : t.transforms) || void 0 ===
              r ? void 0 : r.map(((t, r) => ({
                type: "folder",
                label: `Transform ${r}`,
                children: [{
                  type: "vec3",
                  label: "Position",
                  property: [t, "position"]
                }, {
                  type: "vec3",
                  label: "Quaternion",
                  property: [t, "quaternion"]
                }, {
                  type: "vec3",
                  label: "Scale",
                  property: [t, "scale"]
                }, {
                  type: "button",
                  label: "Set",
                  value: () => {
                    this.setTransform(e, t)
                  }
                }, {
                  type: "button",
                  label: "Animate",
                  value: () => {
                    this.animateTransform(e, t)
                  }
                }]
              })))
          }]
        };
        null === (r = null === (t = e.uiConfig) || void 0 === t ? void 0 : t.children) ||
          void 0 === r || r.push(n)
      }))
    }
  }
  async onAdded(e) {
    await super.onAdded(e), e.scene.addEventListener("addSceneObject", this._addSceneObject)
  }
  async onRemove(e) {
    return e.scene.removeEventListener("addSceneObject", this._addSceneObject), super.onRemove(e)
  }
  addTransform(e) {
    void 0 === e.userData[TransformAnimationPlugin.PluginType] && (e.userData[
      TransformAnimationPlugin.PluginType] = {
      transforms: []
    }), e.userData[TransformAnimationPlugin.PluginType].transforms.push({
      position: e.position.clone(),
      quaternion: e.quaternion.clone(),
      scale: e.scale.clone()
    })
  }
  setTransform(e, t) {
    var r, n, i, o;
    e.position.copy(t.position), e.quaternion.copy(t.quaternion), e.scale.copy(t.scale), null ===
      (n = (r = e.userData).setDirty) || void 0 === n || n.call(r), null === (o = null === (i = e
        .uiConfig) || void 0 === i ? void 0 : i.uiRefresh) || void 0 === o || o.call(i)
  }
  animateTransform(e, t, r = 2e3) {
    var n, i;
    const o = null === (n = this._viewer) || void 0 === n ? void 0 : n.getPluginByType(
      "PopmotionPlugin");
    o || null === (i = this._viewer) || void 0 === i || i.console.error(
      "PopmotionPlugin required for animation");
    const s = "number" == typeof t ? e.userData[TransformAnimationPlugin.PluginType].transforms[
      t] : t,
      a = new three_module.Vector3 /* Pq0 */,
      l = new three_module.Quaternion /* PTz */,
      c = new three_module.Vector3 /* Pq0 */,
      u = e.position.clone(),
      d = e.quaternion.clone(),
      p = e.scale.clone(),
      h = s.position,
      m = s.quaternion,
      _ = s.scale;
    return null == o ? void 0 : o.animate({
      from: 0,
      to: 1,
      duration: r,
      onUpdate: t => {
        var r, n;
        a.lerpVectors(u, h, t), l.slerpQuaternions(d, m, t), c.lerpVectors(p, _, t), e
          .position.copy(a), e.quaternion.copy(l), e.scale.copy(c), null === (r = this
            ._viewer) || void 0 === r || r.setDirty(), null === (n = this._viewer) ||
          void 0 === n || n.renderer.resetShadows()
      },
      onStop: () => {
        var t, r, n, i;
        e.position.copy(s.position), e.quaternion.copy(s.quaternion), e.scale.copy(s.scale),
          null === (r = (t = e.userData).setDirty) || void 0 === r || r.call(t), null === (
            i = null === (n = e.uiConfig) || void 0 === n ? void 0 : n.uiRefresh) ||
          void 0 === i || i.call(n)
      }
    })
  }
}
TransformAnimationPlugin.PluginType = "TransformAnimationPlugin";
var VirtualCamerasPlugin_decorate = function(e, t, r, n) {
  var i, o = arguments.length,
    s = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, r) : n;
  if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) s = Reflect.decorate(e,
    t, r, n);
  else
    for (var a = e.length - 1; a >= 0; a--)(i = e[a]) && (s = (o < 3 ? i(s) : o > 3 ? i(t, r, s) :
      i(t, r)) || s);
  return o > 3 && s && Object.defineProperty(t, r, s), s
};
let VirtualCamerasPlugin = class extends AViewerPlugin {
  constructor(e = !0) {
    super(), this.enabled = !0, this.toJSON = void 0, this.cameras = [], this._preRender =
  () => {
      if (this.enabled && this._viewer)
        for (const e of this.cameras) {
          if (!e.enabled) continue;
          const t = this._viewer,
            r = e.camera;
          try {
            this.dispatchEvent({
              type: "preRenderCamera",
              camera: e
            }), t.scene.renderCamera = r, t.renderer.render(!1);
            const n = t.renderer.composer.readBuffer;
            this.dispatchEvent({
              type: "preBlitCamera",
              camera: e,
              readBuffer: n
            }), t.renderer.blit(n.texture, e.target), this.dispatchEvent({
              type: "postRenderCamera",
              camera: e
            })
          } catch (t) {
            console.error(t), e.enabled = !1
          }
        }
    }, this.enabled = e
  }
  async onAdded(e) {
    await super.onAdded(e), e.addEventListener("preRender", this._preRender)
  }
  addCamera(e) {
    if (!this._viewer) throw "Plugin not added to viewer";
    const t = {
      camera: e,
      target: this._viewer.renderer.composerTarget.clone(!0),
      enabled: !0
    };
    return this.cameras.push(t), t
  }
};

function updateAttribute(e, t, r, n, i) {
  const o = e.getAttribute(t),
    s = n.length / r;
  return o && o.count === s ? (o.set(n), o.needsUpdate = !0) : e.setAttribute(t, new(null != i ? i :
    three_module.Float32BufferAttribute /* qtW */)(n, r)), o
}

function updateIndices(e, t) {
  const r = e.index;
  r && r.count === t.length ? (r.set(t), r.needsUpdate = !0) : e.setIndex(t)
}

function updateUi(e, t) {
  var r, n, i;
  if (!e.uiConfig) return;
  let o = null === (r = e.uiConfig.children) || void 0 === r ? void 0 : r.find((e => {
    var t;
    return null === (t = e.tags) || void 0 === t ? void 0 : t.includes("generatedGeometry")
  }));
  o || (o = {
      type: "folder",
      label: "Generation Params",
      tags: ["generatedGeometry"],
      children: []
    }, null === (n = e.uiConfig.children) || void 0 === n || n.push(o)), e.userData
    .__generationParamsUiType !== e.userData.generationParams.type && (o.children = t(), e.userData
      .__generationParamsUiType = e.userData.generationParams.type, null === (i = o.uiRefresh) ||
      void 0 === i || i.call(o, "postFrame", !0))
}
VirtualCamerasPlugin.PluginType = "VirtualCamerasPlugin", VirtualCamerasPlugin_decorate([
  uiToggle()], VirtualCamerasPlugin.prototype, "enabled", void 0), VirtualCamerasPlugin =
  VirtualCamerasPlugin_decorate([uiFolder("Virtual Cameras")], VirtualCamerasPlugin);

