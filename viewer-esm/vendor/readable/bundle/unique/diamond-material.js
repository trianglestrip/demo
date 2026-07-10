/**
 * @layer unique
 * @file diamond-material.js
 * @size 8786 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class DiamondMaterial extends three_module.ShaderMaterial /* BKk */ {
  get materialObject() {
    return this
  }
  onBeforeRender(e, t, r, n, i) {
    var o, s;
    super.onBeforeRender(e, t, r, n, i), void 0 === this.envMapIntensity || this.userData
      .separateEnvMapIntensity || void 0 === t.envMapIntensity || (this.userData.__envIntensity =
        this.envMapIntensity, this.envMapIntensity = t.envMapIntensity), void 0 !== this.envMap &&
      void 0 !== t.fixedEnvMapDirection && (t.fixedEnvMapDirection ? this.defines
        .FIX_ENV_DIRECTION || (this.defines.FIX_ENV_DIRECTION = "1", this.needsUpdate = !0) :
        void 0 !== this.defines.FIX_ENV_DIRECTION && (delete this.defines.FIX_ENV_DIRECTION, this
          .needsUpdate = !0)), this.uniforms.envMapRotation.value = ((null === (o = this
        .envMap) || void 0 === o ? void 0 : o.rotation) || 0) + this.envMapRotationOffset, this
      .uniforms.envMapRotationQuat.value.setFromEuler(new three_module.Euler /* O9p */(this
        .envMapRotationOffsetX, this.envMapRotationOffsetY, this.envMapRotationOffsetZ));
    const a = e.baseRenderer;
    this.uniforms.screenSize.value.copy(a.renderSize), this.extraUniformsToUpload
      .inverseModelMatrix.value.copy(i.matrixWorld).invert();
    const l = n.userData.normalsCaptureOffsets;
    l && (this.extraUniformsToUpload.centerOffset.value.fromArray(l.centerOffset), this
      .extraUniformsToUpload.modelOffsetMatrix.value.fromArray(l.offsetMatrix).premultiply(i
        .matrixWorld), this.extraUniformsToUpload.modelOffsetMatrixInv.value.copy(this
        .extraUniformsToUpload.modelOffsetMatrix.value).invert(), this.extraUniformsToUpload
      .radius.value = l.radius);
    const c = null === (s = n.userData._normalsCaptureMap) || void 0 === s ? void 0 : s.texture;
    this.normalsCaptureMap !== c && (this.normalsCaptureMap = c), this.uniforms.transmissionMode
      .value = this.transmissionMode, this.dispatchEvent({
        type: "beforeRender",
        renderer: e,
        scene: t,
        camera: r,
        geometry: n,
        object: i
      })
  }
  onAfterRender(e, t, r, n, i) {
    super.onAfterRender(e, t, r, n, i), void 0 !== this.userData.__envIntensity && (this
        .envMapIntensity = this.userData.__envIntensity, delete this.userData.__envIntensity),
      this.transmissionMode = 2, this.dispatchEvent({
        type: "afterRender",
        renderer: e,
        scene: t,
        camera: r,
        geometry: n,
        object: i
      })
  }
  constructor(e) {
    var t;
    super({
        side: three_module.$EB,
        defines: {
          DIA_ORIENT_ENVMAP: 0,
          RAY_BOUNCES: 5,
          ENV_MAP_TYPE: 0,
          PI: 3.1428
        },
        vertexShader: diamond_vert,
        fragmentShader: diamond_frag,
        uniforms: {
          envMap: {
            value: (null == e ? void 0 : e.envMap) || null
          },
          envMapRotation: {
            value: 0
          },
          envMapRotationQuat: {
            value: new three_module.Quaternion /* PTz */
          },
          transmission: {
            value: 0
          },
          transmissionSamplerMap: {
            value: null
          },
          transmissionSamplerSize: {
            value: new three_module.Vector2 /* I9Y */
          },
          screenSize: {
            value: new three_module.Vector2 /* I9Y */
          },
          normalOffset: {
            value: 0
          },
          distanceOffset: {
            value: 0
          },
          colorCorrection: {
            value: new three_module.Vector3 /* Pq0 */(1, 1, 1)
          },
          transmissionMode: {
            value: 2
          }
        }
      }), this.typeSlug = DiamondMaterial.TypeSlug, this.assetType = "material", this
      .__envMap = [], this.isDiamondMaterial = !0, this.color = new three_module.Color /* Q1f */(1, 1, 1),
      this.envMapIntensity = 1, this.envMapRotationOffset = 0, this.envMapRotationOffsetX = 0,
      this.envMapRotationOffsetY = 0, this.envMapRotationOffsetZ = 0, this.transmissionMode = 2,
      this.dispersion = .012, this.absorptionFactor = 1, this.refractiveIndex = 2.4, this
      .squashFactor = .98, this.geometryFactor = .5, this.gammaFactor = 1, this.boostFactors =
      new three_module.Vector3 /* Pq0 */(.892, .892, .98595025), this.transmission = 0, this.reflectivity = .5,
      this.rayBounces = 5, this.diamondOrientedEnvMap = 0, this.normalsCaptureMap = null, this
      .extraUniformsToUpload = {
        inverseModelMatrix: {
          value: (new three_module.Matrix4 /* kn4 */).identity()
        },
        radius: {
          value: 1
        },
        centerOffset: {
          value: new three_module.Vector3 /* Pq0 */(0, 0, 0)
        },
        modelOffsetMatrix: {
          value: (new three_module.Matrix4 /* kn4 */).identity()
        },
        modelOffsetMatrixInv: {
          value: (new three_module.Matrix4 /* kn4 */).identity()
        }
      }, this.envMapIndex = 0, this.setDirty = this.setDirty.bind(this), this.userData.setDirty =
      e => {
        console.warn(
            "WebGi DiamondMaterial: userData.setDirty is deprecated. Use setDirty instead."), this
          .setDirty(e)
      }, this.userData.separateEnvMapIntensity = !0, e && this.setValues(e), this
      .materialExtensions = MaterialExtender.RegisterExtensions(this, null !== (t = null == e ?
        void 0 : e.customMaterialExtensions) && void 0 !== t ? t : [])
  }
  registerMaterialExtensions(e) {
    this.materialExtensions = [...this.materialExtensions, ...MaterialExtender.RegisterExtensions(
      this, e)]
  }
  unregisterMaterialExtensions(e) {}
  onBeforeCompile(e, t) {
    MaterialExtender.ApplyMaterialExtensions(this, e, this.materialExtensions, t), this
      .dispatchEvent({
        type: "beforeCompile",
        shader: e,
        renderer: t
      }), e.fragmentShader = e.fragmentShader.replaceAll("#glMarker", "// "), e.vertexShader = e
      .vertexShader.replaceAll("#glMarker", "// "), super.onBeforeCompile(e, t)
  }
  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this
      .materialExtensions)
  }
  setDirty(e) {
    var t, r;
    this.needsUpdate = !0, this.dispatchEvent({
      ...e,
      type: "materialUpdate",
      frameFade: null == e ? void 0 : e.last
    }), !1 !== (null == e ? void 0 : e.last) && (null === (r = null === (t = this._uiConfig) ||
      void 0 === t ? void 0 : t.uiRefresh) || void 0 === r || r.call(t, "postFrame", !0, 1))
  }
  set envMaps(e) {
    this.__envMap = e, this.refreshEnvUniform()
  }
  refreshEnvUniform() {
    var e;
    this.uniforms.envMap.value = this.envMap, this.defines.ENV_MAP_TYPE = (null === (e = this
        .uniforms.envMap.value) || void 0 === e ? void 0 : e.isCubeTexture) ? 0 : 1, this
      .needsUpdate = !0
  }
  get envMap() {
    var e, t;
    return null !== (t = null !== (e = this.__envMap[this.envMapIndex]) && void 0 !== e ? e :
      this.__envMap[0]) && void 0 !== t ? t : null
  }
  set envMap(e) {
    console.error("Setting separate envmap for individual diamond material not supported yet.")
  }
  clone() {
    return super.clone()
  }
  toJSON(e, t = !1) {
    var r, n;
    const i = {
      metadata: {
        version: 4.6001,
        type: "DiamondMaterial",
        generator: "DiamondMaterial.toJSON"
      }
    };
    i.name = this.name, i.uuid = this.uuid, i.color = this.color.getHex(), i.envMapIntensity =
      this.envMapIntensity, i.envMapIndex = this.envMapIndex, i.envMapRotationOffset = this
      .envMapRotationOffset, i.dispersion = this.dispersion, i.squashFactor = this.squashFactor, i
      .geometryFactor = this.geometryFactor, i.gammaFactor = this.gammaFactor, i
      .absorptionFactor = this.absorptionFactor, i.reflectivity = this.reflectivity, i
      .refractiveIndex = this.refractiveIndex, i.rayBounces = this.rayBounces, i
      .diamondOrientedEnvMap = this.diamondOrientedEnvMap, i.boostFactors = {
        x: this.boostFactors.x,
        y: this.boostFactors.y,
        z: this.boostFactors.z,
        isVector3: !0
      }, i.transmission = this.transmission, i.isDiamondMaterialParameters = !0, i.userData = {};
    const o = {
      ...this.userData
    };
    t && Object.entries(o).forEach((([e, t]) => {
        (!t || "function" == typeof t || t.isObject3D || t.isTexture || t.isMaterial ||
          null != t.assetType || e.startsWith("_") || "gltfExtensions" == e || "uuid" !== e &&
          iMaterialIgnoredUserData.includes(e)) && delete o[e]
      })), copyMaterialUserData(i.userData, o), i.userData.uuid = this.userData.uuid, i.userData
      .gltfExtensions && delete i.userData.gltfExtensions;
    const s = e || {
      textures: Object.fromEntries((null === (r = i.textures) || void 0 === r ? void 0 : r.map((
        e => [e.uuid, e]))) || []),
      images: Object.fromEntries((null === (n = i.images) || void 0 === n ? void 0 : n.map((
        e => [e.uuid, e]))) || [])
    };
    i.userData = serializeObject(i.userData, !1, s), e || (Object.keys(s.textures).length > 0 && (
      i.textures = Object.values(s.textures)), Object.keys(s.images).length > 0 && (i.images =
      Object.values(s.images))), i.type = DiamondMaterial.TYPE;
    for (const e of Object.keys(i)) void 0 === i[e] && delete i[e];
    return i
  }
  get uiConfig() {
    const e = this;
    return this._uiConfigChildren || (this._uiConfigChildren = [{
      type: "input",
      property: [this, "name"]
    }, {
      type: "checkbox",
      property: [this, "wireframe"]
    }, {
      type: "dropdown",
      label: "Environment",
      property: [this, "envMapIndex"],
      children: [0, 1, 2].map((e => ({
        label: "env" + (e + 1),
        value: e
      })))
    }, ...generateUiConfig(this), {
      type: "input",
      label: "Mesh count",
      get value() {
        var t, r, n;
        return null !== (n = null === (r = null === (t = e.userData) || void 0 === t ?
            void 0 : t.__appliedMeshes) || void 0 === r ? void 0 : r.size) && void 0 !==
          n ? n : 0
      },
      set value(e) {},
      disabled: !0
    }, {
      type: "input",
      label: "uuid",
      get value() {
        return e.uuid
      },
      set value(e) {},
      disabled: !0
    }, {
      type: "checkbox",
      label: "Render to Depth",
      hidden: () => 0 === this.transmission,
      get value() {
        return !0 === e.userData.renderToDepth
      },
      set value(t) {
        e.userData.renderToDepth = t || void 0
      }
    }, {
      type: "button",
      label: "Download .dmat",
      value: () => {
        G(new Blob([JSON.stringify(serializeObject(this, !1), null, 2)], {
          type: "application/json"
        }), "diamond-material.dmat")
      }
    }]), this._uiConfig || (this._uiConfig = {
      type: "folder",
      label: "Diamond Material",
      expanded: !0,
      children: this._uiConfigChildren,
      limitedUi: !0
    }), this._uiConfig.children = [...this._uiConfigChildren, ...this.materialExtensions.map((
      e => {
        var t;
        return null === (t = e.getUiConfig) || void 0 === t ? void 0 : t.call(e, this)
      }))].filter((e => e)), this._uiConfig
  }
  copyProps(e, t = !1, r = !0) {
    if (!(t || e.isDiamondMaterialParameters || e.isDiamondMaterial || e.isDiamond || e.type ===
        DiamondMaterial.TYPE)) return console.warn(
      "WebGi DiamondMaterial: Material type is not supported", e), this;
    const n = {};
    qe(e, n, Array.from(Object.keys(diamondMaterialPropList)));
    const i = n.userData;
    if (delete n.userData, this.setValues(n), r) {
      const e = {};
      for (const t of iMaterialIgnoredUserData) void 0 !== this.userData[t] && (e[t] = this
        .userData[t]);
      this.userData = e
    }
    return copyMaterialUserData(this.userData, i), this.setDirty(), this
  }
  fromJSON(e, t, r = !1) {
    return this.copyProps(e, r)
  }
}

