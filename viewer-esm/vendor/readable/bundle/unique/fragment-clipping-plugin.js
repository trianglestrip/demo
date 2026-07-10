/**
 * @layer unique
 * @file fragment-clipping-plugin.js
 * @size 10152 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let FragmentClippingExtensionPlugin = FragmentClippingExtensionPlugin_1 =
  class extends AViewerPlugin {
    static AddFragmentClipping(e, t, r, n, i) {
      var o, s, a;
      const l = null === (o = e.materialObject) || void 0 === o ? void 0 : o.userData;
      if (!l) return !1;
      l._fragmentClippingExt || (l._fragmentClippingExt = {});
      const c = l._fragmentClippingExt;
      return c.clipEnabled = !0, void 0 === c.clipPosition && (c.clipPosition = null !== (s =
          null == t ? void 0 : t.toArray()) && void 0 !== s ? s : [0, 0, 0, 0]), void 0 === c
        .clipParams && (c.clipParams = null !== (a = null == r ? void 0 : r.toArray()) &&
          void 0 !== a ? a : [1, 0, 0, 0]), void 0 === c.clipMode && (c.clipMode = null != n ? n :
          FragmentClippingMode.Circle), void 0 === c.clipInvert && (c.clipInvert = null != i &&
        i), e.materialObject.isMaterial && (e.needsUpdate = !0), !0
    }
    _loaderCreate({
      loader: e
    }) {
      e.isGLTFLoader2 && e.register((e => new GLTFMaterialsFragmentClippingExtensionImport(e)))
    }
    constructor() {
      super(), this.enabled = !0, this.dependencies = [AssetManagerPlugin, GBufferPlugin], this
        ._plane = new three_module.Plane /* Zcv */, this._viewNormalMatrix = new three_module.Matrix3 /* dwI */, this
        ._defines = {
          FRAG_CLIPPING_DEBUG: !1
        }, this._uniforms = {
          fragClippingPosition: {
            value: new three_module.Vector4 /* IUQ */
          },
          fragClippingParams: {
            value: new three_module.Vector4 /* IUQ */
          },
          fragClippingCamAspect: {
            value: 1
          }
        }, this.materialExtension = {
          parsFragmentSnippet: (e, t) => {
            var r;
            return this.enabled && (null === (r = null == t ? void 0 : t.materialObject.userData
                ._fragmentClippingExt) || void 0 === r ? void 0 : r.clipEnabled) ?
              simpleCameraHelpers + ze`
uniform vec4 fragClippingPosition;
uniform vec4 fragClippingParams;
uniform float fragClippingCamAspect;
#if FRAG_CLIPPING_MODE == ${FragmentClippingMode.Circle}
float fragClippingCircle(){
    vec2 pos = viewToScreen(vViewPosition.xyz).xy;
    float radius = fragClippingParams.x;
    vec2 center = fragClippingPosition.xy;
    pos.y /= fragClippingCamAspect;
    center.y /= fragClippingCamAspect;
    return length(pos - center) - radius;
}
#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Ellipse}
float fragClippingEllipse(){
    vec2 pos = viewToScreen(vViewPosition.xyz).xy;
    vec2 radius = fragClippingParams.xy;
    vec2 center = fragClippingPosition.xy;
    pos.y /= fragClippingCamAspect;
    center.y /= fragClippingCamAspect;
    return length((pos - center) / radius) - 1.0;
}
#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Rectangle}
float fragClippingRectangle(){
    vec2 pos = viewToScreen(vViewPosition.xyz).xy;
    vec2 radius = fragClippingParams.xy;
    vec2 center = fragClippingPosition.xy;
    pos.y /= fragClippingCamAspect;
    center.y /= fragClippingCamAspect;
    vec2 d = abs(pos - center) - radius;
    return min(max(d.x,d.y),0.0) + length(max(d,0.0));
}
#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Plane}
float fragClippingPlane(){
    vec3 pos = vViewPosition.xyz;
    vec3 normal = fragClippingParams.xyz;
    float d = dot(pos, normal) - fragClippingParams.w;
    return d;
}
#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Sphere}
float fragClippingSphere(){
    vec3 pos = vViewPosition.xyz;
    vec3 center = fragClippingPosition.xyz;
    float radius = fragClippingParams.x;
    pos.y /= fragClippingCamAspect;
    center.y /= fragClippingCamAspect;
    return length(pos - center) - radius;
}
#endif
        ` : ""
          },
          shaderExtender: (e, t, r) => {
            var n;
            this.enabled && (null === (n = t.materialObject.userData._fragmentClippingExt) ||
              void 0 === n ? void 0 : n.clipEnabled) && (e.fragmentShader =
              shaderReplaceString(e.fragmentShader, "#glMarker mainStart", ze`
    float fragClippingDist = 0.0;
    #if FRAG_CLIPPING_MODE == ${FragmentClippingMode.Circle}
    fragClippingDist = fragClippingCircle();
    #elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Ellipse}
    fragClippingDist = fragClippingEllipse();
    #elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Rectangle}
    fragClippingDist = fragClippingRectangle();
    #elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Plane}
    fragClippingDist = fragClippingPlane();
    #elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Sphere}
    fragClippingDist = fragClippingSphere();
    #endif
    #if FRAG_CLIPPING_DEBUG
    gl_FragColor = vec4(max(fragClippingDist, 0.0), 0.0, 0.0, 1.0); 
//    gl_FragColor = vec4(vViewPosition.xyz, 1.0);
    #include <colorspace_fragment>
    return;
    #endif
    
    #if FRAG_CLIPPING_INVERSE == 1
    if (fragClippingDist > 0.0) discard;
    #else
    if (fragClippingDist < 0.0) discard;
    #endif
            `, {
                append: !0
              }))
          },
          onObjectRender: (e, t) => {
            var r, n, i, o, s, a;
            let l = null === (r = t.materialObject.userData) || void 0 === r ? void 0 : r
              ._fragmentClippingExt;
            if (t.materialObject.userData.isGBufferMaterial && e && (l = null === (i = null ===
                  (n = e.material) || void 0 === n ? void 0 : n.userData) || void 0 === i ?
                void 0 : i._fragmentClippingExt), !(null == l ? void 0 : l.clipEnabled)) return;
            if (this._uniforms.fragClippingPosition.value.fromArray(l.clipPosition), l
              .clipMode === FragmentClippingMode.Plane) {
              const e = null === (o = this._viewer) || void 0 === o ? void 0 : o.scene
                .activeCamera.cameraObject.matrixWorldInverse;
              this._plane.normal.set(l.clipParams[0], l.clipParams[1], l.clipParams[2]), this
                ._plane.constant = l.clipParams[3], this._viewNormalMatrix.getNormalMatrix(e),
                this._plane.applyMatrix4(e, this._viewNormalMatrix), this._uniforms
                .fragClippingParams.value.set(this._plane.normal.x, this._plane.normal.y, this
                  ._plane.normal.z, this._plane.constant)
            } else this._uniforms.fragClippingParams.value.fromArray(l.clipParams);
            (null === (s = this._viewer) || void 0 === s ? void 0 : s.scene.activeCamera
              .cameraObject) instanceof three_module.PerspectiveCamera /* ubm */ ? this._uniforms.fragClippingCamAspect
              .value = null === (a = this._viewer) || void 0 === a ? void 0 : a.scene
              .activeCamera.cameraObject.aspect : this._uniforms.fragClippingCamAspect.value =
              1;
            let c = this.enabled ? 1 : 0;
            c = +this._defines.FRAG_CLIPPING_DEBUG, t.materialObject.defines
              .FRAG_CLIPPING_DEBUG !== c && (t.materialObject.defines.FRAG_CLIPPING_DEBUG = c, t
                .materialObject.needsUpdate = !0), c = +l.clipMode, t.materialObject.defines
              .FRAG_CLIPPING_MODE !== c && (t.materialObject.defines.FRAG_CLIPPING_MODE = c, t
                .materialObject.needsUpdate = !0), c = +l.clipInvert, t.materialObject.defines
              .FRAG_CLIPPING_INVERSE !== c && (t.materialObject.defines.FRAG_CLIPPING_INVERSE =
                c, t.materialObject.needsUpdate = !0)
          },
          extraUniforms: {
            ...this._uniforms
          },
          computeCacheKey: e => {
            var t, r;
            return (this.enabled ? "1" : "0") + ((null === (r = null === (t = e.materialObject
                .userData) || void 0 === t ? void 0 : t._fragmentClippingExt) || void 0 ===
              r ? void 0 : r.clipEnabled) ? "1" : "0")
          },
          isCompatible: e => e.isMeshStandardMaterial2 || e.userData.isGBufferMaterial,
          updaters: () => [],
          getUiConfig: e => {
            const t = this._viewer,
              r = {
                type: "folder",
                label: "FragmentClipping",
                children: [{
                  type: "checkbox",
                  label: "Enabled",
                  getValue: () => {
                    var t;
                    return (null === (t = e.materialObject.userData
                        ._fragmentClippingExt) || void 0 === t ? void 0 : t.clipEnabled
                        ) || !1
                  },
                  setValue: n => {
                    var i, o;
                    n !== (null === (i = e.materialObject.userData
                        ._fragmentClippingExt) || void 0 === i ? void 0 : i.clipEnabled
                        ) && (n ? FragmentClippingExtensionPlugin_1.AddFragmentClipping(e
                          .materialObject) || t.alert(
                          "Cannot add fragment clipping extension.") : e.materialObject
                        .userData._fragmentClippingExt && (e.materialObject.userData
                          ._fragmentClippingExt.clipEnabled = !1, e.materialObject
                          .needsUpdate = !0), null === (o = r.uiRefresh) || void 0 ===
                        o || o.call(r, "postFrame", !0))
                  },
                  onChange: this.setDirty
                }, () => ({
                  type: "dropdown",
                  label: "Mode",
                  children: Object.entries(FragmentClippingMode).map((e => ({
                    label: e[0],
                    value: e[1]
                  }))),
                  hidden: () => {
                    var t;
                    return !(null === (t = e.materialObject.userData
                        ._fragmentClippingExt) || void 0 === t ? void 0 : t
                      .clipEnabled)
                  },
                  property: [e.materialObject.userData._fragmentClippingExt, "clipMode"],
                  onChange: this.setDirty
                }), () => ({
                  type: "vec4",
                  label: "Position",
                  hidden: () => {
                    var t;
                    return !(null === (t = e.materialObject.userData
                        ._fragmentClippingExt) || void 0 === t ? void 0 : t
                      .clipEnabled)
                  },
                  property: [e.materialObject.userData._fragmentClippingExt,
                    "clipPosition"
                  ],
                  onChange: this.setDirty
                }), () => ({
                  type: "vec4",
                  label: "Params",
                  hidden: () => {
                    var t;
                    return !(null === (t = e.materialObject.userData
                        ._fragmentClippingExt) || void 0 === t ? void 0 : t
                      .clipEnabled)
                  },
                  property: [e.materialObject.userData._fragmentClippingExt,
                    "clipParams"],
                  onChange: this.setDirty
                }), () => ({
                  type: "toggle",
                  label: "Invert",
                  hidden: () => {
                    var t;
                    return !(null === (t = e.materialObject.userData
                        ._fragmentClippingExt) || void 0 === t ? void 0 : t
                      .clipEnabled)
                  },
                  property: [e.materialObject.userData._fragmentClippingExt,
                    "clipInvert"],
                  onChange: this.setDirty
                })]
              };
            return r
          }
        }, this.setDirty = () => {
          var e, t, r;
          null === (t = (e = this.materialExtension).setDirty) || void 0 === t || t.call(e),
            null === (r = this._viewer) || void 0 === r || r.setDirty()
        }, this._loaderCreate = this._loaderCreate.bind(this)
    }
    async onAdded(e) {
      var t, r, n, i, o, s, a;
      await super.onAdded(e);
      const l = e.getPlugin(AssetManagerPlugin);
      null === (t = null == l ? void 0 : l.materials) || void 0 === t || t
        .registerMaterialExtension(this.materialExtension), null === (r = null == l ? void 0 : l
          .importer) || void 0 === r || r.addEventListener("loaderCreate", this._loaderCreate),
        null === (o = null === (i = null === (n = null == l ? void 0 : l.exporter) || void 0 ===
          n ? void 0 : n.getExporter("gltf", "glb")) || void 0 === i ? void 0 : i.extensions) ||
        void 0 === o || o.push(glTFMaterialsFragmentClippingExtensionExport), null === (a =
          null === (s = e.getPlugin(GBufferPlugin)) || void 0 === s ? void 0 : s.material) ||
        void 0 === a || a.registerMaterialExtensions([this.materialExtension])
    }
    async onRemove(e) {
      var t, r, n, i;
      return null === (r = null === (t = e.getPlugin(AssetManagerPlugin)) || void 0 === t ?
        void 0 : t.materials) || void 0 === r || r.unregisterMaterialExtension(this
        .materialExtension), null === (i = null === (n = e.getPlugin(AssetManagerPlugin)) ||
        void 0 === n ? void 0 : n.importer) || void 0 === i || i.removeEventListener(
        "loaderCreate", this._loaderCreate), super.onRemove(e)
    }
  };
var FragmentClippingMode;
FragmentClippingExtensionPlugin.PluginType = "FragmentClippingExtensionPlugin1",
  FragmentClippingExtensionPlugin.FRAGMENT_CLIPPING_EXTENSION_GLTF_EXTENSION =
  "WEBGI_materials_fragment_clipping_extension", FragmentClippingExtensionPlugin_decorate([uiToggle(
    "Enabled", (e => ({
      onChange: e.setDirty
    }))), serialize()], FragmentClippingExtensionPlugin.prototype, "enabled", void 0),
  FragmentClippingExtensionPlugin = FragmentClippingExtensionPlugin_1 =
  FragmentClippingExtensionPlugin_decorate([uiFolder("FragmentClipping Materials")],
    FragmentClippingExtensionPlugin),
  function(e) {
    e[e.Circle = 0] = "Circle", e[e.Ellipse = 1] = "Ellipse", e[e.Rectangle = 2] = "Rectangle", e[e
      .Plane = 3] = "Plane", e[e.Sphere = 4] = "Sphere"
  }(FragmentClippingMode || (FragmentClippingMode = {}));

