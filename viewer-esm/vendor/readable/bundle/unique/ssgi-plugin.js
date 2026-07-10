/**
 * @layer unique
 * @file ssgi-plugin.js
 * @size 7463 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class SSRTAOPass extends ShaderPass2 {
  get ssgiEnabled() {
    return parseInt(this.material.defines.SSGI_ENABLED) > .5
  }
  set ssgiEnabled(e) {
    e = e && this._giActivated, this.material.defines.SSGI_ENABLED = e ? 1 : 0, this.material
      .needsUpdate = !0
  }
  constructor(e, t, r, n = !1) {
    super({
        vertexShader: defaultVertex,
        fragmentShader: `\n\n${basicHelpers}\n${cameraHelpers}\n${randomHelpers}\n${samplePointHelpers}\n${r}\n\n${ssrt}\n\n${ssrtao}\n\n            `,
        uniforms: {
          tLastThis: {
            value: null
          },
          tDiffuse: {
            value: null
          },
          tNormalDepth: {
            value: null
          },
          tLastFrame: {
            value: null
          },
          opacity: {
            value: 1
          },
          intensity: {
            value: 2.14
          },
          rayCount: {
            value: .1
          },
          objectRadius: {
            value: 1
          },
          autoRadius: {
            value: !n
          },
          power: {
            value: 1.1
          },
          bias: {
            value: .015
          },
          falloff: {
            value: .7
          },
          tolerance: {
            value: 1.5
          },
          frameCount: {
            value: 0
          },
          frameCount2: {
            value: 0
          },
          projection: {
            value: new three_module.Matrix4 /* kn4 */
          },
          screenSize: {
            value: new three_module.Vector2 /* I9Y */
          },
          cameraPositionWorld: {
            value: new three_module.Vector3 /* Pq0 */
          },
          cameraNearFar: {
            value: new three_module.Vector2 /* I9Y */(.1, 1e3)
          }
        },
        defines: {
          PERSPECTIVE_CAMERA: 1,
          SSGI_ENABLED: n ? 1 : 0
        }
      }, "tDiffuse", "tLastFrame", "tLastThis"), this.materialExtension = {
        shaderExtender: (e, t, r) => {
          var n;
          if (!e.defines.SSRTAO_ENABLED) return;
          this.materialExtension.extraUniforms.tSSGIMap.value = null === (n = this._target) ||
            void 0 === n ? void 0 : n.texture;
          const i = t.materialObject;
          let o = this.material.defines.SSGI_ENABLED;
          i.defines.SSGI_ENABLED !== o && (i.defines.SSGI_ENABLED = o, i.needsUpdate = !0), o =
            this._target.texture, this.materialExtension.extraUniforms.tSSGIMap.value !== o && (
              this.materialExtension.extraUniforms.tSSGIMap.value = o, i.needsUpdate = !0);
          const s = "vec3 totalDiffuse =",
            a =
            `\n            \n            ${giPatch}\n            \n            // reflectedLight.directDiffuse = vec3(0.);\n            // reflectedLight.indirectDiffuse = vec3(0.);\n            // reflectedLight.directSpecular = vec3(0.);\n            // reflectedLight.indirectSpecular = vec3(0.);\n            \n            `;
          e.fragmentShader = e.fragmentShader.replace(s, `\n${a}\n${s}`), e.fragmentShader = e
            .fragmentShader.replace("#include <aomap_fragment>", ""), e.defines.USE_UV = ""
        },
        onObjectRender: (e, t, r) => {
          var n, i, o;
          const s = t.materialObject,
            a = !s.transparent && s.transmission < .001,
            l = this.enabled && a && (this.renderWithCamera || this._renderer.frameCount > 1) && !
            1 !== r.userData.screenSpaceRendering && !(null === (n = s.userData) || void 0 === n ?
              void 0 : n.ssrtaoDisabled) && !(null === (i = s.userData) || void 0 === i ? void 0 :
              i.ssaoDisabled) && !(null === (o = s.userData) || void 0 === o ? void 0 : o
              .pluginsDisabled) ? 1 : 0;
          s.defines.SSRTAO_ENABLED !== l && (s.defines.SSRTAO_ENABLED = l, s.needsUpdate = !0)
        },
        parsFragmentSnippet: e => {
          var t;
          return ze`
            uniform float ssaoPower;
            uniform float ssgiIntensity;
            uniform sampler2D tSSGIMap;
            ${getTexelDecoding("tSSGIMap",null===(t=this._target)||void 0===t?void 0:t.texture.colorSpace)}

            ${simpleCameraHelpers}

        `
        },
        extraUniforms: {
          tSSGIMap: {
            value: null
          },
          ssaoPower: this.material.uniforms.power,
          ssgiIntensity: this.material.uniforms.intensity
        },
        computeCacheKey: e => {
          var t, r, n, i;
          return this.enabled ? "1" : "0" + (null === (r = null === (t = this._target) ||
            void 0 === t ? void 0 : t.texture) || void 0 === r ? void 0 : r.colorSpace) + (
            null === (i = null === (n = this._target) || void 0 === n ? void 0 : n.texture) ||
            void 0 === i ? void 0 : i.uuid) + this.material.defines.SSGI_ENABLED
        },
        isCompatible: e => {
          var t;
          return !(null === (t = e.materialObject.userData) || void 0 === t ? void 0 : t
            .ssaoDisabled) && e.isMeshStandardMaterial2
        }
      }, this.intensity = 2, this.power = 1.1, this.autoRadius = !0, this.objectRadius = 2, this
      .tolerance = 1, this.bias = .15, this.falloff = .7, this.rayCount = 2, this.stepCount = 4,
      this.smoothEnabled = !0, this.renderWithCamera = !0, this.uiConfig = {
        type: "folder",
        label: "SS Global illumination (Dev)",
        children: [...generateUiConfig(this), {
          type: "checkbox",
          label: "GI Enabled",
          hidden: () => !this._giActivated,
          property: [this, "ssgiEnabled"]
        }]
      }, this._renderer = e, this._target = t, this.needsSwap = !0, this._giActivated = n, this
      .ssgiEnabled = n, this.bilateralPass = new BilateralFilterPass(this._target, r, "rgba")
  }
  render(e, t, r, n, i) {
    this.needsSwap = !1, !this.renderWithCamera && this._renderer.frameCount < 2 || (this._renderer
      .blit(this._target.texture, t), this.uniforms.tLastThis.value = t.texture, super.render(e,
        this._target, r, n, i), this.smoothEnabled && this.bilateralPass.render(e, t, r, n, i))
  }
}
SSRTAOPass_decorate([serialize()], SSRTAOPass.prototype, "bilateralPass", void 0),
  SSRTAOPass_decorate([uiSlider("Intensity", [0, 4]), serialize(), uniform()], SSRTAOPass.prototype,
    "intensity", void 0), SSRTAOPass_decorate([uiSlider("Power", [0, 3]), serialize(), uniform()],
    SSRTAOPass.prototype, "power", void 0), SSRTAOPass_decorate([uiToggle("Auto radius"),
  serialize(), uniform()], SSRTAOPass.prototype, "autoRadius", void 0), SSRTAOPass_decorate([
    uiSlider("Object Radius", [.01, 10]), serialize(), uniform()
  ], SSRTAOPass.prototype, "objectRadius", void 0), SSRTAOPass_decorate([uiSlider("Tolerance", [.1,
    5
  ]), serialize(), uniform()], SSRTAOPass.prototype, "tolerance", void 0), SSRTAOPass_decorate([
    uiSlider("Bias", [-.3, .3]), serialize(), uniform()
  ], SSRTAOPass.prototype, "bias", void 0), SSRTAOPass_decorate([uiSlider("Falloff", [1e-4, 4]),
    serialize(), uniform()
  ], SSRTAOPass.prototype, "falloff", void 0), SSRTAOPass_decorate([uiSlider("Ray Count", [1, 5],
    1), serialize(), uniform()
  ], SSRTAOPass.prototype, "rayCount", void 0), SSRTAOPass_decorate([uiSlider("Step count", [1, 16],
    1), serialize(), matDefine("RTAO_STEP_COUNT")], SSRTAOPass.prototype, "stepCount", void 0),
  SSRTAOPass_decorate([uiToggle("Smooth Enabled"), serialize()], SSRTAOPass.prototype,
    "smoothEnabled", void 0), SSRTAOPass_decorate([uiToggle("Render with Camera")], SSRTAOPass
    .prototype, "renderWithCamera", void 0);
class SSGIPlugin extends MultiFilterPlugin {
  get rtgiTarget() {
    return this._rtgiTarget
  }
  constructor(e = !0) {
    super(), this.dependencies = [AssetManagerPlugin, GBufferPlugin, ProgressivePlugin], this
      ._initEnabled = !1, this.setDirty = this.setDirty.bind(this), this._initEnabled = e
  }
  async onAdded(e) {
    var t, r;
    await super.onAdded(e), this.enabled = this._initEnabled, null === (r = (t = this.uiConfig)
      .uiRefresh) || void 0 === r || r.call(t, "postFrame", !0)
  }
  get enabled() {
    var e, t;
    return (null === (t = null === (e = this.passes.ssrtgi) || void 0 === e ? void 0 : e
      .passObject) || void 0 === t ? void 0 : t.enabled) || !1
  }
  set enabled(e) {
    var t;
    (null === (t = this.passes.ssrtgi) || void 0 === t ? void 0 : t.passObject) && (this.passes
      .ssrtgi.passObject.enabled = e)
  }
  createPasses(e) {
    var t, r, n;
    return this._rtgiTarget = e.renderer.createTarget({
      sizeMultiplier: 1
    }), null === (t = this._viewer) || void 0 === t || t.getPluginByType("debug"), [makeFilter(
    e, {
      passId: "ssrtgi",
      after: ["gbuffer"],
      before: ["render"],
      required: ["render", "gbuffer", "progressive"],
      passObject: new SSRTAOPass(e.renderer, this._rtgiTarget, null !== (n = null === (r = e
          .getPlugin(GBufferPlugin)) || void 0 === r ? void 0 : r.getUnpackSnippet()) &&
        void 0 !== n ? n : "", !0),
      update: () => {
        var t;
        const r = this.enabled;
        if (r) {
          const e = null === (t = this._viewer) || void 0 === t ? void 0 : t
            .getPluginByType("SSAO");
          (null == e ? void 0 : e.enabled) && (e.enabled = !1)
        }
        r && this.passes.ssrtgi.passObject.bilateralPass.updateShaderProperties([e
          .getPlugin(GBufferPlugin)
        ])
      }
    }, (() => [e.getPlugin(GBufferPlugin), e.getPlugin(ProgressivePlugin), e.scene
      .activeCamera, e.renderer
    ]))]
  }
  async onRemove(e) {
    return e.renderer.disposeTarget(this._rtgiTarget), super.onRemove(e)
  }
  setDirty() {
    var e;
    null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  get uiConfig() {
    var e, t, r, n, i;
    const o = null !== (r = null === (t = null === (e = this.passes.ssrtgi) || void 0 === e ?
      void 0 : e.passObject) || void 0 === t ? void 0 : t.uiConfig) && void 0 !== r ? r : {};
    return null === (i = null === (n = o.children) || void 0 === n ? void 0 : n.map((e => Fe(
      e)))) || void 0 === i || i.flat(2).forEach((e => e && (e.onChange = this.setDirty))), o
  }
}
SSGIPlugin.PluginType = "SSGI";

