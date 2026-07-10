/**
 * @layer unique
 * @file ss-contact-shadows-plugin.js
 * @size 6495 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let SSContactShadows = SSContactShadows_1 = class extends AViewerPlugin {
  constructor(e = !0) {
    super(), this.enabled = !0, this.radius = .015, this.intensity = 1, this.tolerance = 1.5,
      this._defines = {}, this.onlySSCSDebug = !1, this.stepCount = 2, this.dependencies = [
        GBufferPlugin, AssetManagerPlugin
      ], this.materialExtension = {
        shaderExtender: (e, t, r) => {
          if (!e.defines.SSCS_ENABLED) return;
          const n = ze`
                #ifndef D_sceneBoundingRadius
                #define D_sceneBoundingRadius
                uniform float sceneBoundingRadius;
                #endif
                float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, vec3 lightDirection ) {
                    vec3 ray_origin_view = -vViewPosition;
                    float rnd = interleavedGradientNoise(gl_FragCoord.xy, frameCount+34.);
                    float cameraDist = length(cameraPositionWorld);
//                    float radius = mix((cameraNearFar.y) + ray_origin_view.z, -ray_origin_view.z - cameraNearFar.x, rnd * 0.5 + 0.5)*sscsRadius;
                    float radius = mix((cameraDist + sceneBoundingRadius) + ray_origin_view.z, -ray_origin_view.z - max(0.0, cameraDist - sceneBoundingRadius), rnd * 0.5 + 0.5)*sscsRadius;
                    vec3 state = vec3(1.,(rnd+0.5)/float(SSCS_STEP_COUNT),2.);
                    traceRay(ray_origin_view, normalize(lightDirection) * radius, sscsTolerance * radius * 2., state, SSCS_STEP_COUNT);
                    state.z = state.z > 0.99 ? 1. : max(0.,min(state.z * state.z * (1.-sscsIntensity), 1.));
                    
                #if defined(SSCS_DEBUG) && SSCS_DEBUG > 0
                    return state.z;
                #endif
            `,
            i =
            `\n#if SSCS_ENABLED\n\n    uniform float sscsIntensity;\n    uniform float sscsRadius;\n    uniform float sscsTolerance;\n\n    ${basicHelpers}\n    \n    #define THREE_PACKING_INCLUDED\n    ${cameraHelpers}\n    \n    ${unpackGbuffer}\n    ${randomHelpers}\n    \n    ${ssrt}\n\n#endif\n            \n            ` +
            three_module.ShaderChunk /* vxI */.shadowmap_pars_fragment.replace(
              "float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {",
              `${n}\n`).replace("return shadow;", "return min(shadow, state.z);");
          e.fragmentShader = e.fragmentShader.replace("#include <shadowmap_pars_fragment>",
            i), e.fragmentShader = e.fragmentShader.replace(
              "#include <lights_fragment_begin>", three_module.ShaderChunk /* vxI */.lights_fragment_begin), e
            .fragmentShader = shaderReplaceString(e.fragmentShader,
              "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;",
              "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ], directLight.direction ) : 1.0;"
              ), e.fragmentShader = shaderReplaceString(e.fragmentShader,
              "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;",
              "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ], directLight.direction ) : 1.0;"
              )
        },
        onObjectRender: (e, t, r) => {
          var n, i;
          const o = t.materialObject;
          let s = !this.enabled || !1 === r.userData.screenSpaceRendering || (null === (n = o
            .userData) || void 0 === n ? void 0 : n.sscsDisabled) || (null === (i = o
            .userData) || void 0 === i ? void 0 : i.pluginsDisabled) ? 0 : 1;
          o.defines.SSCS_ENABLED !== s && (o.defines.SSCS_ENABLED = s, o.needsUpdate = !0),
            s = this._defines.SSCS_STEP_COUNT, o.defines.SSCS_STEP_COUNT !== s && (o.defines
              .SSCS_STEP_COUNT = s, o.needsUpdate = !0), s = +this._defines.SSCS_DEBUG, o
            .defines.SSCS_DEBUG !== s && (o.defines.SSCS_DEBUG = s, o.needsUpdate = !0)
        },
        parsFragmentSnippet: () => "\n",
        extraUniforms: {
          ...SSContactShadows_1._uniforms
        },
        computeCacheKey: e => this.enabled ? "1" : "0",
        isCompatible: e => e.isMeshStandardMaterial2,
        updaters: () => {
          var e, t, r, n, i;
          return [null === (e = this._viewer) || void 0 === e ? void 0 : e.getPlugin(
              GBufferPlugin), null === (t = this._viewer) || void 0 === t ? void 0 : t
            .getPlugin(ProgressivePlugin), null === (r = this._viewer) || void 0 === r ?
            void 0 : r.scene.renderCamera, null === (n = this._viewer) || void 0 === n ?
            void 0 : n.renderer, null === (i = this._viewer) || void 0 === i ? void 0 : i
            .scene
          ]
        }
      }, this.enabled = e, this.userData = {
        setDirty: () => {
          var e;
          null === (e = this._viewer) || void 0 === e || e.setDirty()
        }
      }
  }
  async onAdded(e) {
    var t, r;
    await super.onAdded(e), null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) ||
      void 0 === t ? void 0 : t.materials) || void 0 === r || r.registerMaterialExtension(this
      .materialExtension)
  }
  async onRemove(e) {
    var t, r;
    return null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ?
      void 0 : t.materials) || void 0 === r || r.unregisterMaterialExtension(this
      .materialExtension), super.onRemove(e)
  }
};
SSContactShadows.PluginType = "SSContactShadows", SSContactShadows._uniforms = {
    tNormalDepth: {
      value: null
    },
    frameCount: {
      value: 0
    },
    projection: {
      value: new three_module.Matrix4 /* kn4 */
    },
    cameraPositionWorld: {
      value: new three_module.Vector3 /* Pq0 */
    },
    cameraNearFar: {
      value: new three_module.Vector2 /* I9Y */(.1, 1e3)
    },
    sceneBoundingRadius: {
      value: 0
    }
  }, SSContactShadows_decorate([uiToggle("Enabled"), serialize()], SSContactShadows.prototype,
    "enabled", void 0), SSContactShadows_decorate([uniform({
      uniforms: SSContactShadows._uniforms,
      propKey: "sscsRadius"
    }), uiSlider("Radius", [1e-4, .1], 1e-4), serialize()], SSContactShadows.prototype, "radius",
    void 0), SSContactShadows_decorate([uniform({
      uniforms: SSContactShadows._uniforms,
      propKey: "sscsIntensity"
    }), uiSlider("Intensity", [1e-4, 1], 1e-4), serialize()], SSContactShadows.prototype,
    "intensity", void 0), SSContactShadows_decorate([uniform({
      uniforms: SSContactShadows._uniforms,
      propKey: "sscsTolerance"
    }), uiSlider("Tolerance", [.1, 5]), serialize()], SSContactShadows.prototype, "tolerance",
    void 0), SSContactShadows_decorate([matDefine("SSCS_DEBUG", void 0, !0), uiToggle(
    "Debug only SSCS"), serialize()], SSContactShadows.prototype, "onlySSCSDebug", void 0),
  SSContactShadows_decorate([matDefine("SSCS_STEP_COUNT", void 0, !0), uiSlider("Step count", [1,
    8], 1), serialize()], SSContactShadows.prototype, "stepCount", void 0), SSContactShadows =
  SSContactShadows_1 = SSContactShadows_decorate([uiFolder("Screen Space Contact Shadows")],
    SSContactShadows);

