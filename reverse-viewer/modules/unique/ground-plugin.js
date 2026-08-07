/**
 * @layer unique
 * @file ground-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class GroundPlugin extends BaseGroundPlugin {
  get shadowBaker() {
    return this._shadowBaker
  }
  bakeShadows() {
    var e;
    null === (e = this._shadowBaker) || void 0 === e || e.reset()
  }
  constructor(e = {}, t = !1) {
    super(e), this.bakedShadows = !0, this.groundReflection = !1, this.physicalReflections = !1,
      this.autoFrustumSize = !0, this.autoBakeShadows = !0, this._showDebug = t, t && this
      .dependencies.push(DebugPlugin), this._onSceneUpdate = this._onSceneUpdate.bind(this)
  }
  _createMesh() {
    const e = new Reflector2(this._geometry, this._viewer.renderer.createTarget({
        type: three_module.OUM,
        format: three_module.GWd,
        colorSpace: three_module.jf0,
        size: {
          width: 1024,
          height: 1024
        },
        generateMipmaps: !0,
        depthBuffer: !0,
        minFilter: three_module.$_I,
        magFilter: three_module.k6q
      })),
      t = e.onBeforeRender;
    return e.onBeforeRender = (...e) => {
      var r, n, i, o, s;
      let a = null === (n = null === (r = this._viewer) || void 0 === r ? void 0 : r
        .getPluginByType("SSReflection")) || void 0 === n ? void 0 : n.passes.ssr.passObject;
      a && !a.enabled && (a = void 0), a && (a.enabled = !1);
      let l = null === (s = null === (o = null === (i = this._viewer) || void 0 === i ? void 0 : i
          .getPluginByType("SSBevelPlugin")) || void 0 === o ? void 0 : o.pass) || void 0 === s ?
        void 0 : s.passObject;
      l && !l.enabled && (l = void 0), l && (l.enabled = !1), t(...e), a && (a.enabled = !0), l &&
        (l.enabled = !0)
    }, e
  }
  async onAdded(e) {
    var t, r;
    await super.onAdded(e), this._showDebug && (null === (t = e.getPlugin(DebugPlugin)) ||
      void 0 === t || t.addTexture("bake_ground_1", (() => {
        var e, t;
        return null === (t = null === (e = this._shadowBaker) || void 0 === e ? void 0 : e
          .light.shadow.map) || void 0 === t ? void 0 : t.texture
      }), [100, 100, 200, 200]), null === (r = e.getPlugin(DebugPlugin)) || void 0 === r || r
      .addTexture("bake_ground_2", (() => {
        var e, t;
        return null === (t = null === (e = this._shadowBaker) || void 0 === e ? void 0 : e
          .target) || void 0 === t ? void 0 : t.texture
      }), [100, 400, 400, 400], "texel = vec4(vec3(unpackRGBAToDepth(texel)), 1.0);"))
  }
  _postFrame() {
    super._postFrame(), this._viewer && this.enabled && this._shadowBaker && this.bakedShadows &&
      this._shadowBaker.autoUpdateShadow()
  }
  _preRender() {
    super._preRender(), this._viewer && (this._mesh.reflectionTargetNeedsUpdate = this._viewer
      .renderer.frameCount < 1)
  }
  async onDispose(e) {
    return super.onDispose(e)
  }
  async onRemove(e) {
    return super.onRemove(e)
  }
  _removeMaterial() {
    var e, t, r, n;
    if (this._material) {
      if (this._shadowBaker && this._material.groundMatExtension && (null === (t = (e = this
          ._material).unregisterMaterialExtensions) || void 0 === t || t.call(e, [this
          ._shadowBaker.materialExtension
        ]), delete this._material.groundMatExtension), this._material.reflectorMatExtension) {
        const e = this._mesh.materialExtension;
        e || console.warn("WebGi GroundPlugin: unable to find the extension to unregister"),
          null === (n = (r = this._material).unregisterMaterialExtensions) || void 0 === n || n
          .call(r, [e]), delete this._material.reflectorMatExtension
      }
      super._removeMaterial()
    }
  }
  _onSceneUpdate(e) {
    var t;
    super._onSceneUpdate(e), !1 !== e.geometryChanged && this.autoBakeShadows && (null === (t = this
      ._shadowBaker) || void 0 === t || t.reset())
  }
  refreshOptions() {
    if (!this._viewer) return;
    this.bakedShadows && !this._shadowBaker ? (this._shadowBaker = new ShadowMapBaker(this._viewer),
      this._shadowBaker.attachedMesh = this._mesh) : !this.bakedShadows && this._shadowBaker && (
      this._shadowBaker.reset(), this._shadowBaker.cleanupMaterial());
    const e = this._mesh;
    e.isReflector2 && (e.enabled = this.groundReflection, e.reflectorModePhysical = this
      .physicalReflections), super.refreshOptions(), this._viewer.setDirty(this)
  }
  _refreshTransform() {
    if (this.autoFrustumSize) {
      const e = this.shadowBaker;
      if (e) {
        const t = this.size / 2;
        t !== e.light.shadowParams.frustumSize && (e.light.shadowParams.frustumSize = t, e.light
          .updateShadowParams(), e.reset())
      }
    }
    super._refreshTransform()
  }
  fromJSON(e, t) {
    return super.fromJSON(e, t) ? (void 0 === e.autoFrustumSize && (this.autoFrustumSize = !1),
      this) : null
  }
  _refreshMaterial() {
    var e, t, r, n;
    if (!this._viewer) return !1;
    const i = super._refreshMaterial();
    if (!this._material) return i;
    if (this.groundReflection && this._mesh.isReflector2 && !this._material.reflectorMatExtension) {
      const r = this._mesh.materialExtension;
      r.updaters = [this._viewer.scene, this._viewer.renderer], null === (t = (e = this._material)
          .registerMaterialExtensions) || void 0 === t || t.call(e, [r]), this._material
        .reflectorMatExtension = !0
    }
    return this.bakedShadows && this._shadowBaker && !this._material.groundMatExtension && (null ===
        (n = (r = this._material).registerMaterialExtensions) || void 0 === n || n.call(r, [this
          ._shadowBaker.materialExtension
        ]), this._material.groundMatExtension = !0), this._material.materialObject.userData
      .ssreflDisabled = this.groundReflection, this._material.materialObject.userData
      .ssreflNonPhysical = !this.physicalReflections, this._viewer.setDirty(this), i
  }
  _extraUiConfig() {
    var e, t, r, n, i, o, s, a, l, c, u, d, p, h, m, _, f, g, v, y, b, A, x, w, S, E, T, C, M, P;
    return [{
      label: "Baked Shadows",
      type: "checkbox",
      property: [this, "bakedShadows"]
    }, {
      label: "Shadow Frames",
      type: "input",
      hidden: () => !this._shadowBaker,
      stepSize: 1,
      bounds: [1, 1e3],
      property: [this._shadowBaker, "maxFrameNumber"]
    }, {
      label: "Alpha Vignette",
      type: "checkbox",
      hidden: () => !this._material || this._material.transmission < 1e-4 && !this._material
        .transparent,
      property: [this._shadowBaker, "alphaVignette"],
      limitedUi: !0,
      onChange: () => {
        var e, t;
        return null === (t = null === (e = this._uiConfig) || void 0 === e ? void 0 : e
          .uiRefresh) || void 0 === t ? void 0 : t.call(e, "postFrame", !0)
      }
    }, {
      label: "Alpha Vignette Axis",
      type: "dropdown",
      hidden: () => {
        var e;
        return !(null === (e = this._shadowBaker) || void 0 === e ? void 0 : e
          .alphaVignette) || !this._material || this._material.transmission < 1e-4 && !this
          ._material.transparent
      },
      property: [this._shadowBaker, "alphaVignetteAxis"],
      children: ["x", "y", "xy"].map((e => ({
        label: e,
        value: e
      }))),
      limitedUi: !0
    }, {
      label: "Planar Reflections",
      type: "checkbox",
      property: [this, "groundReflection"]
    }, {
      label: "Auto Frustum Size",
      type: "checkbox",
      property: [this, "autoFrustumSize"]
    }, {
      label: "Physical Reflections",
      type: "checkbox",
      property: [this, "physicalReflections"],
      limitedUi: !0
    }, {
      label: "Shadow type",
      type: "dropdown",
      hidden: () => !this._shadowBaker,
      property: [this._shadowBaker, "groundMapMode"],
      children: [{
        label: "aoMap"
      }, {
        label: "map"
      }, {
        label: "alphaMap"
      }],
      limitedUi: !0
    }, {
      label: "Smooth Shadow",
      type: "checkbox",
      property: [this._shadowBaker, "smoothShadow"]
    }, {
      label: "Baked shadow type",
      type: "dropdown",
      children: [
        ["Basic", three_module.bTm],
        ["PCF", three_module.QP0],
        ["PCFSoft", three_module.Wk7],
        ["VSM", three_module.RyA]
      ].map((e => ({
        label: e[0].toString(),
        value: e[1]
      }))),
      property: [this._shadowBaker, "shadowMapType"]
    }, {
      type: "folder",
      label: "Randomized Light",
      hidden: () => !this._shadowBaker,
      limitedUi: !0,
      children: [{
        type: "color",
        label: "Color",
        property: [null === (e = this._shadowBaker) || void 0 === e ? void 0 : e.light,
          "color"
        ]
      }, {
        type: "slider",
        label: "Intensity",
        bounds: [0, 100],
        property: [null === (t = this._shadowBaker) || void 0 === t ? void 0 : t.light,
          "intensity"
        ]
      }, {
        type: "checkbox",
        label: "Shadow Enabled",
        property: [null === (n = null === (r = this._shadowBaker) || void 0 === r ? void 0 :
          r.light) || void 0 === n ? void 0 : n.shadowParams, "enabled"],
        onChange: [null === (o = null === (i = this._shadowBaker) || void 0 === i ? void 0 :
          i.light) || void 0 === o ? void 0 : o.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [null === (a = null === (s = this._shadowBaker) || void 0 === s ? void 0 :
          s.light) || void 0 === a ? void 0 : a.randomParams, "focus"],
        onChange: [this._onSceneUpdate]
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [null === (c = null === (l = this._shadowBaker) || void 0 === l ? void 0 :
          l.light) || void 0 === c ? void 0 : c.randomParams, "spread"],
        onChange: [this._onSceneUpdate],
        limitedUi: !0
      }, {
        type: "slider",
        bounds: [.01, 60],
        property: [null === (d = null === (u = this._shadowBaker) || void 0 === u ? void 0 :
          u.light) || void 0 === d ? void 0 : d.randomParams, "distanceScale"],
        onChange: [null === (h = null === (p = this._shadowBaker) || void 0 === p ? void 0 :
          p.light) || void 0 === h ? void 0 : h.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "vec3",
        bounds: [-1, 1],
        property: [null === (_ = null === (m = this._shadowBaker) || void 0 === m ? void 0 :
          m.light) || void 0 === _ ? void 0 : _.randomParams, "direction"],
        onChange: [this._onSceneUpdate],
        limitedUi: !0
      }, {
        type: "vec3",
        bounds: [-1, 1],
        property: [null === (g = null === (f = this._shadowBaker) || void 0 === f ? void 0 :
          f.light) || void 0 === g ? void 0 : g.randomParams, "normalDirection"],
        onChange: [this._onSceneUpdate],
        limitedUi: !0
      }, {
        type: "slider",
        bounds: [.01, 10],
        property: [null === (y = null === (v = this._shadowBaker) || void 0 === v ? void 0 :
          v.light) || void 0 === y ? void 0 : y.shadowParams, "radius"],
        onChange: [null === (A = null === (b = this._shadowBaker) || void 0 === b ? void 0 :
          b.light) || void 0 === A ? void 0 : A.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "input",
        property: [null === (w = null === (x = this._shadowBaker) || void 0 === x ? void 0 :
          x.light) || void 0 === w ? void 0 : w.shadowParams, "frustumSize"],
        hidden: () => this.autoFrustumSize,
        onChange: [null === (E = null === (S = this._shadowBaker) || void 0 === S ? void 0 :
          S.light) || void 0 === E ? void 0 : E.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "slider",
        bounds: [-.1, .1],
        property: [null === (C = null === (T = this._shadowBaker) || void 0 === T ? void 0 :
          T.light) || void 0 === C ? void 0 : C.shadowParams, "bias"],
        onChange: [null === (P = null === (M = this._shadowBaker) || void 0 === M ? void 0 :
          M.light) || void 0 === P ? void 0 : P.updateShadowParams, this._onSceneUpdate]
      }]
    }, ...super._extraUiConfig()]
  }
}

