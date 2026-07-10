/**
 * @layer unique
 * @file ground-plugin.js
 * @size 8843 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-639/contact-shadow-ground.js
 */

class GroundPlugin extends BaseGroundPlugin {
  get shadowBaker() {
    return this._shadowBaker
  }
  bakeShadows() {
    this._shadowBaker?.reset()
  }
  constructor(options = {}, showDebug = !1) {
    super(options), this.bakedShadows = !0, this.groundReflection = !1, this.physicalReflections = !1,
      this.autoFrustumSize = !0, this.autoBakeShadows = !0, this._showDebug = showDebug, showDebug && this
      .dependencies.push(DebugPlugin), this._onSceneUpdate = this._onSceneUpdate.bind(this)
  }
  _createMesh() {
    const reflector = new Reflector2(this._geometry, this._viewer.renderer.createTarget({
        type: three_module.UnsignedByteType /* OUM */,
        format: three_module.RGBAFormat /* GWd */,
        colorSpace: three_module.NoColorSpace /* jf0 */,
        size: {
          width: 1024,
          height: 1024
        },
        generateMipmaps: !0,
        depthBuffer: !0,
        minFilter: three_module.LinearMipmapLinearFilter /* $_I */,
        magFilter: three_module.LinearFilter /* k6q */
      })),
      originalOnBeforeRender = reflector.onBeforeRender;
    return reflector.onBeforeRender = (...renderArgs) => {
      let ssrPass = this._viewer?.getPluginByType("SSReflection")?.passes.ssr.passObject;
      ssrPass && !ssrPass.enabled && (ssrPass = void 0), ssrPass && (ssrPass.enabled = !1);
      let ssBevelPass = this._viewer?.getPluginByType("SSBevelPlugin")?.pass?.passObject;
      ssBevelPass && !ssBevelPass.enabled && (ssBevelPass = void 0), ssBevelPass && (ssBevelPass.enabled = !1),
        originalOnBeforeRender(...renderArgs), ssrPass && (ssrPass.enabled = !0), ssBevelPass && (ssBevelPass
          .enabled = !0)
    }, reflector
  }
  async onAdded(viewer) {
    await super.onAdded(viewer), this._showDebug && (viewer.getPlugin(DebugPlugin)?.addTexture(
      "bake_ground_1", (() => this._shadowBaker?.light.shadow.map?.texture), [100, 100, 200, 200]), viewer
      .getPlugin(DebugPlugin)?.addTexture("bake_ground_2", (() => this._shadowBaker?.target?.texture), [100,
        400, 400, 400
      ],
      /* debug shader: uniform unpackRGBAToDepth(texel) */
      "texel = vec4(vec3(unpackRGBAToDepth(texel)), 1.0);"))
  }
  _postFrame() {
    super._postFrame(), this._viewer && this.enabled && this._shadowBaker && this.bakedShadows && this
      ._shadowBaker.autoUpdateShadow()
  }
  _preRender() {
    super._preRender(), this._viewer && (this._mesh.reflectionTargetNeedsUpdate = this._viewer.renderer
      .frameCount < 1)
  }
  async onDispose(viewer) {
    return super.onDispose(viewer)
  }
  async onRemove(viewer) {
    return super.onRemove(viewer)
  }
  _removeMaterial() {
    if (this._material) {
      if (this._shadowBaker && this._material.groundMatExtension && (this._material.unregisterMaterialExtensions
          ?.([this._shadowBaker.materialExtension]), delete this._material.groundMatExtension), this._material
        .reflectorMatExtension) {
        const reflectorExt = this._mesh.materialExtension;
        reflectorExt || console.warn("WebGi GroundPlugin: unable to find the extension to unregister"), this
          ._material.unregisterMaterialExtensions?.([reflectorExt]), delete this._material.reflectorMatExtension
      }
      super._removeMaterial()
    }
  }
  _onSceneUpdate(event) {
    super._onSceneUpdate(event), !1 !== event.geometryChanged && this.autoBakeShadows && this._shadowBaker
      ?.reset()
  }
  refreshOptions() {
    if (!this._viewer) return;
    this.bakedShadows && !this._shadowBaker ? (this._shadowBaker = new ShadowMapBaker(this._viewer), this
      ._shadowBaker.attachedMesh = this._mesh) : !this.bakedShadows && this._shadowBaker && (this
      ._shadowBaker.reset(), this._shadowBaker.cleanupMaterial());
    const mesh = this._mesh;
    mesh.isReflector2 && (mesh.enabled = this.groundReflection, mesh.reflectorModePhysical = this
      .physicalReflections), super.refreshOptions(), this._viewer.setDirty(this)
  }
  _refreshTransform() {
    if (this.autoFrustumSize) {
      const baker = this.shadowBaker;
      if (baker) {
        const halfSize = this.size / 2;
        halfSize !== baker.light.shadowParams.frustumSize && (baker.light.shadowParams.frustumSize = halfSize,
          baker.light.updateShadowParams(), baker.reset())
      }
    }
    super._refreshTransform()
  }
  fromJSON(data, options) {
    return super.fromJSON(data, options) ? (void 0 === data.autoFrustumSize && (this.autoFrustumSize = !1),
      this) : null
  }
  _refreshMaterial() {
    if (!this._viewer) return !1;
    const refreshed = super._refreshMaterial();
    if (!this._material) return refreshed;
    if (this.groundReflection && this._mesh.isReflector2 && !this._material.reflectorMatExtension) {
      const reflectorExt = this._mesh.materialExtension;
      reflectorExt.updaters = [this._viewer.scene, this._viewer.renderer], this._material
        .registerMaterialExtensions?.([reflectorExt]), this._material.reflectorMatExtension = !0
    }
    /* ShadowMapBaker materialExtension — shader uniform transitionOpacity, groundMapMode: aoMap|map|alphaMap */
    return this.bakedShadows && this._shadowBaker && !this._material.groundMatExtension && (this._material
      .registerMaterialExtensions?.([this._shadowBaker.materialExtension]), this._material
      .groundMatExtension = !0), this._material.materialObject.userData.ssreflDisabled = this
      .groundReflection, this._material.materialObject.userData.ssreflNonPhysical = !this
      .physicalReflections, this._viewer.setDirty(this), refreshed
  }
  _extraUiConfig() {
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
      hidden: () => !this._material || this._material.transmission < 1e-4 && !this._material.transparent,
      property: [this._shadowBaker, "alphaVignette"],
      limitedUi: !0,
      onChange: () => this._uiConfig?.uiRefresh?.("postFrame", !0)
    }, {
      label: "Alpha Vignette Axis",
      type: "dropdown",
      hidden: () => !this._shadowBaker?.alphaVignette || !this._material || this._material.transmission <
        1e-4 && !this._material.transparent,
      property: [this._shadowBaker, "alphaVignetteAxis"],
      children: ["x", "y", "xy"].map((axis => ({
        label: axis,
        value: axis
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
        ["Basic", three_module.BasicShadowMap /* bTm */],
        ["PCF", three_module.PCFShadowMap /* QP0 */],
        ["PCFSoft", three_module.PCFSoftShadowMap /* Wk7 */],
        ["VSM", three_module.VSMShadowMap /* RyA */]
      ].map((entry => ({
        label: entry[0].toString(),
        value: entry[1]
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
        property: [this._shadowBaker?.light, "color"]
      }, {
        type: "slider",
        label: "Intensity",
        bounds: [0, 100],
        property: [this._shadowBaker?.light, "intensity"]
      }, {
        type: "checkbox",
        label: "Shadow Enabled",
        property: [this._shadowBaker?.light?.shadowParams, "enabled"],
        onChange: [this._shadowBaker?.light?.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [this._shadowBaker?.light?.randomParams, "focus"],
        onChange: [this._onSceneUpdate]
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [this._shadowBaker?.light?.randomParams, "spread"],
        onChange: [this._onSceneUpdate],
        limitedUi: !0
      }, {
        type: "slider",
        bounds: [.01, 60],
        property: [this._shadowBaker?.light?.randomParams, "distanceScale"],
        onChange: [this._shadowBaker?.light?.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "vec3",
        bounds: [-1, 1],
        property: [this._shadowBaker?.light?.randomParams, "direction"],
        onChange: [this._onSceneUpdate],
        limitedUi: !0
      }, {
        type: "vec3",
        bounds: [-1, 1],
        property: [this._shadowBaker?.light?.randomParams, "normalDirection"],
        onChange: [this._onSceneUpdate],
        limitedUi: !0
      }, {
        type: "slider",
        bounds: [.01, 10],
        property: [this._shadowBaker?.light?.shadowParams, "radius"],
        onChange: [this._shadowBaker?.light?.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "input",
        property: [this._shadowBaker?.light?.shadowParams, "frustumSize"],
        hidden: () => this.autoFrustumSize,
        onChange: [this._shadowBaker?.light?.updateShadowParams, this._onSceneUpdate]
      }, {
        type: "slider",
        bounds: [-.1, .1],
        property: [this._shadowBaker?.light?.shadowParams, "bias"],
        onChange: [this._shadowBaker?.light?.updateShadowParams, this._onSceneUpdate]
      }]
    }, ...super._extraUiConfig()]
  }
}
GroundPlugin.PluginType = "Ground";
