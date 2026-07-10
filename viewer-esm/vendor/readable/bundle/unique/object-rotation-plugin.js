/**
 * @layer unique
 * @file object-rotation-plugin.js
 * @size 3080 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

function rotateDuplicatedMesh(e, t, r, n = "x") {
  var i;
  if (e.userData.rotationCount > 1 && !e.userData.rotationRoot) return e;
  const o = e.parent;
  if (!o) throw new Error("No parent");
  if (e.userData.cloneParent) {
    const t = e.userData.cloneParent;
    if (e = o.children.find((e => t === e.uuid)), !e) return console.error(
      "Couldn't find clone root, cannot rotate. maybe a serialization issue?", t, o), e
  }
  let s = o.children.filter((t => {
    var r;
    return (null === (r = t.userData) || void 0 === r ? void 0 : r.cloneParent) === e.uuid
  })).sort(((e, t) => e.userData.cloneRotI - t.userData.cloneRotI));
  if (e.userData.rotationCount === t && t === s.length && void 0 === r && e.userData
    .rotationAxis === n) return e;
  if (null == r && (r = null !== (i = e.userData.rotationSkips) && void 0 !== i ? i : []), r !== e
    .userData.rotationSkips && (e.userData.rotationSkips = [...r]), setRotI(e, 0, t, n), e.userData
    .rotationRoot = !0, e.visible = !0, t <= s.length) {
    for (let e = t - 1; e < s.length; e++) o.remove(s[e]), s[e].traverse((e => e.userData = {
      __disposed: !0
    }));
    s = s.slice(0, t)
  }
  for (let i = 1; i < t; i++) {
    const a = i <= s.length ? s[i - 1] : e.clone();
    a.rotation.copy(e.rotation), a.rotation[n] += i / t * Math.PI * 2, setRotI(a, i, t, n), i > s
      .length && o.add(a), a.visible = !r.includes(i)
  }
  return e.visible = !r.includes(0), e
}
let ObjectRotationPlugin = class extends AViewerPlugin {
  async onAdded(e) {
    var t;
    await super.onAdded(e), null === (t = e.getPluginByType("Picking")) || void 0 === t || t
      .addEventListener("selectedObjectChanged", this._selectedObjectChanged)
  }
  constructor(e = !0) {
    super(), this.rotations = 1, this.axis = "x", this.skips = "", this._selectedObjectChanged =
      this._selectedObjectChanged.bind(this), this.enabled = e
  }
  _selectedObjectChanged() {
    var e, t, r, n, i, o, s, a, l;
    if (!this.enabled) return;
    const c = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
      .getPluginByType("Picking")) || void 0 === t ? void 0 : t.getSelectedObject();
    if (!c) return void(null === (n = (r = this.uiConfig).uiRefresh) || void 0 === n || n.call(
      r, "postFrame", !0));
    const u = c.userData.rotationRoot && null !== (i = c.userData.rotationCount) && void 0 !==
      i ? i : 1;
    this.rotations = u, this.skips = null !== (s = null === (o = c.userData.rotationSkips) ||
        void 0 === o ? void 0 : o.join(",")) && void 0 !== s ? s : "", this.axis = c.userData
      .rotationAxis || "x", null === (l = (a = this.uiConfig).uiRefresh) || void 0 === l || l
      .call(a, "postFrame", !0)
  }
  _paramsChanged() {
    var e, t, r, n, i, o;
    if (!this.enabled) return;
    const s = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
      .getPluginByType("Picking")) || void 0 === t ? void 0 : t.getSelectedObject();
    if (s) {
      if (this.rotations > 1 || s.userData.rotationCount) {
        const e = s.userData.rotationCount,
          t = rotateDuplicatedMesh(s, this.rotations, this.skips.split(",").map((e => parseInt(
            e))).filter((e => isFinite(e))), this.axis),
          o = null == t ? void 0 : t.userData.rotationCount;
        if (o && o !== e) {
          const e = [];
          null == t || t.traverseAncestors((t => {
            e.push(t)
          }));
          for (const t of e)
            if (t.userData.autoScaled) {
              autoScaleObject3D(t), null === (r = this._viewer) || void 0 === r || r
                .resetCamera({
                  rootObject: t,
                  centerOffset: new three_module.Vector3 /* Pq0 */(4, 4, 4)
                });
              break
            }
        }
        s.parent && !s.userData.__disposed || null === (i = null === (n = this._viewer) ||
            void 0 === n ? void 0 : n.getPluginByType("Picking")) || void 0 === i || i
          .setSelectedObject(t, !0)
      }
      null === (o = this._viewer) || void 0 === o || o.scene.setDirty({
        frameFade: !1,
        sceneUpdate: !0
      })
    }
  }
}

