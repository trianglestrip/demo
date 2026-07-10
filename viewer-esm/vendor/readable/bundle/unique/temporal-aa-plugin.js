/**
 * @layer unique
 * @file temporal-aa-plugin.js
 * @size 3924 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class TAAPass extends ShaderPass2 {
  constructor(e, t, r = !1) {
    super({
        vertexShader: CopyShader.vertexShader,
        fragmentShader: t + "\n" + cameraHelpers + "\n" + taa,
        uniforms: {
          currentRT: {
            value: null
          },
          previousRT: {
            value: null
          },
          previousRTSize: {
            value: new three_module.Vector2 /* I9Y */
          },
          cameraNearFar: {
            value: new three_module.Vector2 /* I9Y */
          },
          lastProjectionViewMatrix: {
            value: new three_module.Matrix4 /* kn4 */
          },
          currentProjectionViewMatrix: {
            value: new three_module.Matrix4 /* kn4 */
          },
          projection: {
            value: new three_module.Matrix4 /* kn4 */
          },
          inverseViewMatrix: {
            value: new three_module.Matrix4 /* kn4 */
          },
          jitterSample: {
            value: new three_module.Vector2 /* I9Y */
          },
          firstFrame: {
            value: !0
          },
          tNormalDepth: {
            value: null
          },
          tVelocity: {
            value: null
          }
        },
        defines: {
          HAS_VELOCITY_BUFFER: 0,
          QUALITY: 1,
          UNJITTER: 0,
          BACKGROUND_TAA: r ? 1 : 0
        }
      }, "currentRT", "previousRT"), this.taaEnabled = !0, this.feedBack = new three_module.Vector2 /* I9Y */(
        .88, .97), this.uiConfig = {
        type: "folder",
        label: "Temporal AA",
        children: [{
          type: "checkbox",
          label: "Enabled",
          property: [this, "enabled"],
          onChange: () => this.onSizeUpdate()
        }, {
          type: "input",
          label: "Feedback",
          stepSize: 1e-4,
          property: [this, "feedBack"],
          onChange: this.setDirty
        }]
      }, this.onSizeUpdate = this.onSizeUpdate.bind(this), this.target = e, this.clear = !1, this
      .needsSwap = !0
  }
  render(e, t, r, n, i) {
    var o, s;
    if (!this.taaEnabled || !this.enabled) return void(this.needsSwap = !1);
    this.needsSwap = !0;
    const a = this.uniforms.tVelocity.value ? 1 : 0;
    a !== this.material.defines.HAS_VELOCITY_BUFFER && (this.material.defines
        .HAS_VELOCITY_BUFFER = a, this.material.needsUpdate = !0), this.uniforms.previousRT
      .value = null !== (s = null === (o = Fe(this.target)) || void 0 === o ? void 0 : o
      .texture) && void 0 !== s ? s : null, super.render(e, t, r, n, i), this.uniforms
      .lastProjectionViewMatrix.value.copy(this.uniforms.currentProjectionViewMatrix.value), this
      .uniforms.firstFrame.value = !1
  }
  updateCameraProperties(e) {
    e && (this.uniforms.currentProjectionViewMatrix.value.multiplyMatrices(e.projectionMatrix, e
      .matrixWorldInverse), this.uniforms.inverseViewMatrix.value.copy(e.matrixWorld))
  }
  onSizeUpdate() {
    this.uniforms.firstFrame.value = !0, this.setDirty()
  }
  setSize(e, t) {
    super.setSize(e, t), this.onSizeUpdate()
  }
}
TAAPass_decorate([serialize(), uniform()], TAAPass.prototype, "feedBack", void 0);
class TemporalAAPlugin extends GenericFilterPlugin {
  constructor() {
    super(...arguments), this.passId = "taa", this._beforeFilters = ["progressive"], this
      ._afterFilters = [], this._requiredFilters = ["render", "progressive"], this
      .dependencies = [GBufferPlugin], this._stableNoise = !0, this._stableNoiseConfig = {
        label: "Stable Noise (Use Total Frame Count)",
        type: "checkbox",
        property: [this, "stableNoise"]
      }
  }
  passCtor(e) {
    if (!e.getPlugin(ProgressivePlugin)) throw "Add ProgressivePlugin before TAA";
    const t = e.isAntialiased,
      r = new TAAPass((() => {
        var t;
        return null === (t = e.getPlugin(ProgressivePlugin)) || void 0 === t ? void 0 : t
          .lastFrame
      }), e.getPlugin(GBufferPlugin).getUnpackSnippet(), t);
    return e.renderer.addEventListener("resize", r.onSizeUpdate), r
  }
  setDirty() {
    var e;
    null === (e = this._viewer) || void 0 === e || e.setDirty()
  }
  async onDispose(e) {
    return this.pass && e.renderer.removeEventListener("resize", this.pass.passObject
      .onSizeUpdate), super.onDispose(e)
  }
  _update(e) {
    if (!super._update(e)) return !1;
    const t = e.renderer.frameCount,
      r = this._pass.passObject;
    if (r.taaEnabled = t <= 1 && e.scene.renderCamera === e.scene.activeCamera, !r.taaEnabled)
      return !1;
    const n = e.scene.renderCamera;
    return r.updateShaderProperties([e.getPlugin(GBufferPlugin), n, e.getPluginByType(
        "VelocityBuffer")]), r.target = e.getPlugin(ProgressivePlugin).lastFrame, r
      .updateCameraProperties(null == n ? void 0 : n.cameraObject), !0
  }
  async onAdded(e) {
    await super.onAdded(e), this.stableNoise = this._stableNoise
  }
  get stableNoise() {
    var e, t;
    return null !== (t = null === (e = this._viewer) || void 0 === e ? void 0 : e.renderer
      .stableNoise) && void 0 !== t ? t : this._stableNoise
  }
  set stableNoise(e) {
    this._viewer && (this._viewer.renderer.stableNoise = e), this._stableNoise = e
  }
  get uiConfig() {
    var e;
    const t = null === (e = this.pass) || void 0 === e ? void 0 : e.passObject.uiConfig;
    if (t && t.children) return t.children.includes(this._stableNoiseConfig) || t.children.push(
      this._stableNoiseConfig), t
  }
}
TemporalAAPlugin.PluginType = "TAA";

