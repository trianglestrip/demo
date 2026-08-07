/**
 * @layer unique
 * @file diamond-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class DiamondPlugin extends BaseIJewel3DKeyPlugin {
  get envMapRotation() {
    var e, t;
    return null !== (t = null === (e = this.envMap) || void 0 === e ? void 0 : e.rotation) &&
      void 0 !== t ? t : 0
  }
  set envMapRotation(e) {
    var t;
    const r = [this.envMap, this.envMap2, this.envMap3];
    for (const n of r) n && (n.rotation = e, null === (t = this._viewer) || void 0 === t || t.scene
      .setDirty())
  }
  _cloneEnvMap(e) {
    if (!e) return null;
    const t = e.userData;
    e.userData = {};
    const r = e.clone();
    return e.userData = t, r.mapping = three_module.UTZ, r
  }
  refreshEnvMaps() {
    var e, t, r;
    if (!this._viewer) return;
    const n = this.getEnvMaps();
    for (const e of n) e && (e.generateMipmaps = !0, e.minFilter = three_module.NZq, e
      .needsUpdate = !0);
    const i = (null === (t = null === (e = this._viewer.getPlugin(AssetManagerPlugin)) || void 0 ===
      e ? void 0 : e.materials) || void 0 === t ? void 0 : t.getMaterialsOfType(DiamondMaterial
      .TypeSlug)) || [];
    for (const e of i) e && (e.envMaps = n);
    null === (r = this._viewer) || void 0 === r || r.scene.setDirty()
  }
  constructor() {
    super(), this.offsetCache = {}, this.enabled = !0, this.envMap = null, this.envMap2 = null, this
      .envMap3 = null, this.forceSceneEnvMap = !1, this.getEnvMaps = () => {
        var e, t;
        if (!this.forceSceneEnvMap && this.envMap) return [this.envMap, this.envMap2, this.envMap3];
        const r = (null === (e = this._viewer) || void 0 === e ? void 0 : e.scene.environment) ||
          null,
          n = null === (t = this._viewer) || void 0 === t ? void 0 : t.getPluginByType(
            "GemRefractionPlugin");
        return n && !n.hasInclusionMaterials ? [r, r, r] : (r && (this._clonedEnv ? (null == r ?
          void 0 : r.uuid) !== this._oldId && (this._clonedEnv.dispose(), this._clonedEnv =
          this._cloneEnvMap(r), this._oldId = null == r ? void 0 : r.uuid) : (this
          ._clonedEnv = this._cloneEnvMap(r), this._oldId = null == r ? void 0 : r.uuid)), [this
          ._clonedEnv, this._clonedEnv, this._clonedEnv
        ])
      }, this._modelProcessor = {
        forAssetType: "model",
        processAsync: async (e, t) => {
          const r = [];
          return e.modelObject.traverse((e => {
            var t, n, i, o;
            const s = null === (n = null === (t = e.userData) || void 0 === t ? void 0 : t
              .gltfExtensions) || void 0 === n ? void 0 : n[DiamondPlugin
              .DIAMOND_GLTF_EXTENSION];
            s && e.geometry && (this.prepareDiamondMesh(e, s), delete e.userData
                .gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION]), e.material && !r
              .includes(e.material) && (null === (o = null === (i = e.material.userData) ||
                void 0 === i ? void 0 : i.gltfExtensions) || void 0 === o ? void 0 : o[
                DiamondPlugin.DIAMOND_GLTF_EXTENSION]) && (e.material.materialObject ||
                console.warn("WebGi DiamondPlugin: material not processed", e.material), r
                .push(e.material))
          })), r.forEach((e => {
            const t = e.userData.gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
            t && this._convertToDiamondMaterial(e, t)
          })), e
        }
      }, this.uiConfig = {
        type: "folder",
        label: "Diamonds",
        children: [{
          type: "checkbox",
          label: "Use Scene Environment",
          property: [this, "forceSceneEnvironment"],
          limitedUi: !0
        }, {
          type: "image",
          label: "Environment",
          hidden: () => this.forceSceneEnvMap,
          property: [this, "envMap"],
          limitedUi: !0
        }, {
          type: "slider",
          bounds: [0, 2 * Math.PI],
          hidden: () => this.forceSceneEnvMap,
          label: "Env Rotation",
          property: [this, "envMapRotation"],
          limitedUi: !0
        }, {
          type: "image",
          label: "Environment 2",
          hidden: () => this.forceSceneEnvMap,
          property: [this, "envMap2"]
        }, {
          type: "image",
          label: "Environment 3",
          hidden: () => this.forceSceneEnvMap,
          property: [this, "envMap3"]
        }, {
          type: "button",
          label: "Make Diamond",
          hidden: () => {
            var e, t, r;
            const n = null === (r = null === (t = null === (e = this._viewer) || void 0 ===
                e ? void 0 : e.getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t
              .getSelectedObject()) || void 0 === r ? void 0 : r.material;
            return !!Array.isArray(n) || (null == n ? void 0 : n.typeSlug) !==
              MeshStandardMaterial2.TypeSlug
          },
          value: async () => {
            var e, t, r, n, i, o;
            const s = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
              .getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t.getSelectedObject();
            if (!(null == s ? void 0 : s.material)) return;
            const a = await (null === (r = this._viewer) || void 0 === r ? void 0 : r.prompt(
                "Cache key: Enter optional cache key unique to the diamond shape.", "", !1)),
              l = (await (null === (n = this._viewer) || void 0 === n ? void 0 : n.prompt(
                "Cache size: Enter size of the cache [64-1024]", "512", !1)) || "512")
              .toLowerCase(),
              c = l.endsWith("high") ? "high" : l.endsWith("low") ? "low" : "medium";
            let u = parseInt(l);
            isFinite(u) || (u = 512), u < 64 && (u = 64), (null === (i = s.material
              .userData) || void 0 === i ? void 0 : i.__appliedMeshes.size) > 1 && await (
              null === (o = this._viewer) || void 0 === o ? void 0 : o.confirm(
                "Convert all: Apply diamond material to all the meshes with the same material?"
                )) ? this.makeDiamond(s.material, {
              cacheKey: a || void 0,
              normalMapRes: u,
              normalMapPrecision: c
            }, {}) : this.makeDiamondMesh(s, {
              cacheKey: a || void 0,
              normalMapRes: u,
              normalMapPrecision: c
            }, {}), this.refreshUi()
          },
          limitedUi: !0
        }, {
          type: "button",
          label: "Make Standard",
          hidden: () => {
            var e, t, r;
            const n = null === (r = null === (t = null === (e = this._viewer) || void 0 ===
                e ? void 0 : e.getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t
              .getSelectedObject()) || void 0 === r ? void 0 : r.material;
            return !!Array.isArray(n) || (null == n ? void 0 : n.typeSlug) !== DiamondMaterial
              .TypeSlug
          },
          value: async () => {
            var e, t, r, n, i, o, s, a;
            const l = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
                .getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t.getSelectedObject(),
              c = null == l ? void 0 : l.material;
            if (!c) return;
            const u = c.userData.__baseMaterial;
            let d = null === (i = null === (n = null === (r = this._viewer) || void 0 === r ?
                void 0 : r.getManager()) || void 0 === n ? void 0 : n.materials) || void 0 ===
              i ? void 0 : i.findMaterial(u);
            if (d && !d.isDiamondMaterial || (d = null === (o = this._viewer) || void 0 ===
                o ? void 0 : o.createPhysicalMaterial({
                  color: c.color
                })), d) {
              const e = c.userData.__appliedMeshes.size > 1 && await (null === (s = this
                  ._viewer) || void 0 === s ? void 0 : s.confirm(
                  "Convert all with this material?")) ? Array.from(c.userData
                .__appliedMeshes) : [l];
              for (const t of e) null === (a = null == t ? void 0 : t.setMaterial) ||
                void 0 === a || a.call(t, d), this.unprepareDiamondMesh(t)
            }
            this.refreshUi()
          },
          limitedUi: !0
        }, {
          type: "button",
          label: "Auto Instance Diamonds (dev)",
          hidden: () => {
            var e, t, r, n;
            const i = null === (r = null === (t = null === (e = this._viewer) || void 0 ===
                e ? void 0 : e.getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t
              .getSelectedObject()) || void 0 === r ? void 0 : r.material;
            return !!Array.isArray(i) || (null == i ? void 0 : i.typeSlug) !== DiamondMaterial
              .TypeSlug || (null === (n = i.userData.__appliedMeshes) || void 0 === n ?
                void 0 : n.size) < 2
          },
          value: async () => {
            var e, t;
            const r = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
              .getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t.getSelectedObject();
            if (!r) return;
            const n = r.material;
            n && !Array.isArray(n) && autoGPUInstanceMeshes(n)
          }
        }, {
          type: "button",
          label: "Clear Cache",
          value: () => {
            this.disposeAllCacheMaps()
          }
        }]
      }, this.refreshEnvMaps = this.refreshEnvMaps.bind(this), this.refreshUi = this.refreshUi.bind(
        this)
  }
  refreshUi() {
    var e, t, r;
    null === (e = this._viewer) || void 0 === e || e.setDirty(), null === (r = null === (t = this
      .uiConfig) || void 0 === t ? void 0 : t.uiRefresh) || void 0 === r || r.call(t, "postFrame",
      !0)
  }
  async onAdded(e) {
    var t, r, n, i, o, s, a, l;
    this._normalCapture = new CubeNormalsCaptureHelper(e.renderer), this.offsetCache = {}, e.scene
      .addEventListener("materialChanged", (e => {
        var t, r, n, i, o;
        if (null === (t = e.material) || void 0 === t ? void 0 : t.isDiamondMaterial) {
          const t = e.material,
            s = e.mesh || e.object;
          if (s.geometry && !(null === (r = this._normalCapture) || void 0 === r ? void 0 : r
              .hasCapturedNormalMap(s.geometry)) && s.isMesh && !s.isLine && s.visible) {
            const e = null !== (o = null === (i = null === (n = null == t ? void 0 : t
                .userData) || void 0 === n ? void 0 : n.gltfExtensions) || void 0 === i ?
              void 0 : i[DiamondPlugin.DIAMOND_GLTF_EXTENSION]) && void 0 !== o ? o : {};
            void 0 === e.cacheKey && !s.userData._diamondCacheKey && (null == t ? void 0 : t
              .name) && (e.cacheKey = t.name), this.prepareDiamondMesh(s, e)
          }
          const a = this.getEnvMaps();
          t.envMaps = a
        }
      })), e.scene.addEventListener("environmentChanged", this.refreshEnvMaps);
    const c = e.getPlugin(AssetManagerPlugin);
    return null === (t = null == c ? void 0 : c.importer) || void 0 === t || t.processors.add(
        "model", this._modelProcessor), null === (r = e.getPlugin(PickingPlugin)) || void 0 ===
      r || r.addEventListener("selectedObjectChanged", this.refreshUi), null === (i = null === (
        n = null == c ? void 0 : c.importer) || void 0 === n ? void 0 : n.Importers.find((e => e
        .cls === ThreeMaterialLoader))) || void 0 === i || i.ext.push(DiamondMaterial.TypeSlug),
      null === (a = null === (s = null === (o = null == c ? void 0 : c.exporter) || void 0 === o ?
        void 0 : o.getExporter("gltf", "glb")) || void 0 === s ? void 0 : s.extensions) ||
      void 0 === a || a.push(diamondMaterialGLTFExportExtension), null === (l = null == c ?
        void 0 : c.materials) || void 0 === l || l.registerMaterialTemplate({
        name: "diamond",
        materialType: DiamondMaterial.TYPE,
        isDiamondMaterialParameters: !0,
        generator: (e, t) => {
          const r = !((null == t ? void 0 : t.metadata) || !t.isDiamondMaterialParameters) ||
            (null == t ? void 0 : t.metadata) && (null == t ? void 0 : t.metadata.version) <=
            4.5,
            n = null == t ? void 0 : t.color;
          r && "number" == typeof t.color && (t.color = (new three_module.Q1f).setHex(t.color,
            three_module.Zr2).getHex());
          const i = new DiamondMaterial(e);
          return i.envMaps = this.getEnvMaps(), !t || t.isMeshStandardMaterial || t
            .isMeshPhysicalMaterial || i.copyProps(t), t.color = n, i
        }
      }), super.onAdded(e)
  }
  async onRemove(e) {
    var t, r, n, i;
    return null === (t = this._normalCapture) || void 0 === t || t.dispose(), this
      ._normalCapture = void 0, this.offsetCache = {}, null === (n = null === (r = e.getPlugin(
        AssetManagerPlugin)) || void 0 === r ? void 0 : r.importer) || void 0 === n || n
      .processors.remove("model", this._modelProcessor), null === (i = e.getPlugin(
      PickingPlugin)) || void 0 === i || i.removeEventListener("selectedObjectChanged", this
        .refreshUi), super.onRemove(e)
  }
  unprepareDiamondMesh(e) {
    var t;
    e.userData && (delete e.userData._diamondCacheKey, delete e.userData._diamondNormalMapRes,
      delete e.userData._diamondNormalMapPrecision, e.geometry && (this._removeOffsets(e
        .geometry), null === (t = this._normalCapture) || void 0 === t || t.removeNormalMap(e
          .geometry)))
  }
  prepareDiamondMesh(e, {
    cacheKey: t,
    normalMapRes: r,
    normalMapPrecision: n
  }) {
    var i, o, s;
    this.use(), e.userData._diamondCacheKey = null != t ? t : e.userData._diamondCacheKey, e
      .userData._diamondNormalMapRes = null != r ? r : e.userData._diamondNormalMapRes, e.userData
      ._diamondNormalMapPrecision = null != n ? n : e.userData._diamondNormalMapPrecision, t = t &&
      t.length > 0 ? t.includes(";" + e.geometry.uuid) ? t : t + ";" + e.geometry.uuid : e.geometry
      .uuid, this._computeOffsets(e.geometry, e.geometry.uuid);
    const a = null !== (o = null === (i = this._normalCapture) || void 0 === i ? void 0 : i
        .captureNormalMap(e.geometry, t, r, n, e)) && void 0 !== o ? o : [void 0, !1],
      l = null === (s = this._viewer) || void 0 === s ? void 0 : s.getPluginByType("debug");
    l && a && (l.counters.normalsCapture || (l.counters.normalsCapture = 0), l.counters
      .normalsCapture++, console.log("DEBUG: new normal map captured", l.counters.normalsCapture,
        t), l.addTexture("normal" + l.counters.normalsCapture, (() => {
          var t, r;
          return null === (r = null === (t = e.geometry) || void 0 === t ? void 0 : t.userData
            ._normalsCaptureMap) || void 0 === r ? void 0 : r.texture
        }), [40, 110 * l.counters.normalsCapture - 100, 200, 100], void 0, void 0, "postRender", !
        0))
  }
  makeDiamond(e, t, r) {
    var n, i;
    Array.from(null !== (n = null == e ? void 0 : e.userData.__appliedMeshes) && void 0 !== n ? n :
        []).forEach((e => {
        (null == e ? void 0 : e.isMesh) && e.geometry && this.prepareDiamondMesh(e, t)
      })), this._convertToDiamondMaterial(e, r), null === (i = this._viewer) || void 0 === i || i
      .setDirty()
  }
  makeDiamondMesh(e, t, r) {
    if (!e.modelObject.isMesh || !e.geometry || !e.setMaterial) return;
    this.prepareDiamondMesh(e.modelObject, t);
    const n = Array.isArray(e.material) ? e.material[0] : e.material,
      i = this._convertToDiamondMaterial(n, r, !1);
    e.setMaterial(i)
  }
  _convertToDiamondMaterial(e, t = {
    isDiamond: !0
  }, r = !0) {
    var n, i, o, s, a, l, c, u;
    let d = {
      ...null != t ? t : {}
    };
    d.isDiamond || d.isDiamondMaterialParameters ? Array.isArray(d.boostFactors) && (d
        .boostFactors = (new three_module.Pq0).fromArray(d.boostFactors)) : d = {
        isDiamondMaterialParameters: !0
      }, d.color = null !== (i = null !== (n = d.color) && void 0 !== n ? n : null == e ? void 0 : e
        .color) && void 0 !== i ? i : new three_module.Q1f(1, 1, 1), d.name = null !== (s = null !==
        (o = d.name) && void 0 !== o ? o : null == e ? void 0 : e.name) && void 0 !== s ? s :
      "diamond";
    const p = null === (c = null === (l = null === (a = this._viewer) || void 0 === a ? void 0 : a
        .getManager()) || void 0 === l ? void 0 : l.materials) || void 0 === c ? void 0 : c
      .generateFromTemplate("diamond", d);
    if (p && e && !e.isDiamondMaterial && (e.userData && copyMaterialUserData(p.userData, e
        .userData), p.userData.__baseMaterial = e.uuid), r) {
      const r = e => {
        var t;
        return null !== (t = e.setMaterial) && void 0 !== t ? t : t => {
          e.material = t.materialObject
        }
      };
      Array.from(null !== (u = null == e ? void 0 : e.userData.__appliedMeshes) && void 0 !== u ?
        u : []).forEach((e => {
        r(e)(p), this.prepareDiamondMesh(e, t)
      }))
    }
    return p
  }
  _computeOffsets(e, t, r = !1) {
    var n;
    if (e.userData.normalsCaptureOffsets) {
      if (null === kt("recomputeOffsets")) return e.userData.normalsCaptureOffsets;
      console.warn("WebGi DiamondPlugin: recomputeOffsets", e.userData.normalsCaptureOffsets)
    }
    let i;
    (null === (n = e.morphAttributes) || void 0 === n ? void 0 : n.position) && (i = e
      .morphAttributes, e.morphAttributes = {}), e.computeBoundingBox();
    const o = e.boundingBox.getCenter(new three_module.Pq0).toArray(),
      s = computeEigenVectors(e).toArray(),
      a = (new three_module.kn4).fromArray(s).invert(),
      l = (new three_module.Pq0).fromArray(o).applyMatrix4(a).toArray(),
      c = {
        center: o,
        offsetMatrix: s,
        offsetMatrixInv: a.toArray(),
        radius: 1,
        centerOffset: l
      };
    return e.userData.normalsCaptureOffsets = c, i && (e.morphAttributes = i, e
    .computeBoundingBox()), null !== kt("recomputeOffsets") && console.warn(
      "WebGi DiamondPlugin: recomputeOffsets", c), c
  }
  _removeOffsets(e) {
    delete e.userData.normalsCaptureOffsets
  }
  getAllCacheMaps() {
    var e;
    const t = new Set;
    return null === (e = this._viewer) || void 0 === e || e.scene.modelObject.traverse((e => {
      e.geometry && e.geometry.userData._normalsCaptureMap && t.add(e.geometry.userData
        ._normalsCaptureMap)
    })), [...t]
  }
  disposeCacheMap(e) {
    var t;
    null === (t = this._normalCapture) || void 0 === t || t.disposeTarget(e)
  }
  disposeAllCacheMaps() {
    var e;
    null === (e = this._normalCapture) || void 0 === e || e.disposeAllTargets()
  }
}

