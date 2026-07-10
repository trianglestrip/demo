/**
 * @layer unique
 * @file normal-buffer-plugin.js
 * @size 2893 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let NormalRenderPass = class extends RenderPass {
  constructor(e, t, r) {
    super(e, t, null != r ? r : new NormalMaterial, new three_module.Color /* Q1f */(0, 0, 0), 1), this
      .enabled = !0, this._firstCall = !0
  }
  render(e, t, r, n, i) {
    this.enabled && super.render(e, t, r, n, i)
  }
};
NormalRenderPass = NormalRenderPass_decorate([uiFolder("High Precision Normal Buffer")],
  NormalRenderPass);
class NormalMaterial extends three_module.MeshNormalMaterial /* qBx */ {
  constructor() {
    super()
  }
  onBeforeRender(e, t, r, n, i) {
    var o, s, a;
    let l = i.material;
    Array.isArray(l) && (l = l[0]), this.normalMap = null !== (o = null == l ? void 0 : l
        .normalMap) && void 0 !== o ? o : null, this.bumpMap = null !== (s = null == l ?
        void 0 : l.bumpMap) && void 0 !== s ? s : null, this.bumpScale = null == l ? void 0 : l
      .bumpScale, (null == l ? void 0 : l.normalScale) && this.normalScale.copy(null == l ?
        void 0 : l.normalScale), this.needsUpdate = !0, this.side = null !== (a = l.side) &&
      void 0 !== a ? a : three_module.$EB
  }
}
class NormalBufferPlugin extends GenericFilterPlugin {
  passCtor(e) {
    this._normalTarget = e.renderer.createTarget({
        depthBuffer: !0,
        type: three_module.HalfFloatType /* ix0 */,
        minFilter: three_module.NearestFilter /* hxR */,
        magFilter: three_module.NearestFilter /* hxR */,
        generateMipmaps: !1
      }), this._normalTarget.texture.name = "normalBuffer", this._normalTarget.texture
      .generateMipmaps = !1;
    const t = this._normalTarget,
      r = new Set,
      n = new Set;
    return new class extends NormalRenderPass {
      render(e, i, o, s, a) {
        const l = e.getRenderTarget(),
          c = e.getActiveCubeFace(),
          u = e.getActiveMipmapLevel();
        this.scene && (this.scene.traverse((({
          material: e
        }) => {
          e && ((e.transparent && e.userData.renderToDepth || !e.transparent && 0 ===
              e.transmission && !1 === e.userData.renderToDepth) && (r.add(e), e
              .transparent = !e.transparent), Math.abs(e.transmission || 0) > 0 && e
            .userData.renderToDepth && (n.add([e, e.transmission]), e.transmission =
              0))
        })), setThreeRendererMode(e, {
          shadowMapRender: !1,
          backgroundRender: !1,
          opaqueRender: !0,
          transparentRender: !1,
          transmissionRender: !1,
          mainRenderPass: !1
        }, (() => super.render(e, i, t, s, a))), r.forEach((e => e.transparent = !e
          .transparent)), r.clear(), n.forEach((([e, t]) => e.transmission = t)), n
        .clear(), e.setRenderTarget(l, c, u))
      }
    }
  }
  _update(e) {
    if (!super._update(e)) return !1;
    const t = this.pass.passObject;
    return t.scene = e.scene.modelObject, t.camera = e.scene.activeCamera.cameraObject, !0
  }
  constructor(e = !0) {
    super(), this.passId = "normalBuffer", this._beforeFilters = ["render"], this
      ._afterFilters = [], this._requiredFilters = ["render"], this.enabled = e
  }
  getNormalBuffer() {
    return this._normalTarget
  }
  async onDispose(e) {}
  async onRemove(e) {
    var t, r;
    return e.renderer.disposeTarget(null === (r = null === (t = this._normalTarget) || void 0 ===
      t ? void 0 : t.dispose) || void 0 === r ? void 0 : r.call(t)), super.onRemove(e)
  }
  updateShaderProperties(e) {
    var t, r;
    return e.uniforms.tNormalBuffer ? e.uniforms.tNormalBuffer.value = this.enabled && null !== (
        r = null === (t = this.getNormalBuffer()) || void 0 === t ? void 0 : t.texture) &&
      void 0 !== r ? r : null : console.warn("BaseRenderer: no uniform: tNormalBuffer"), this
  }
  get uiConfig() {
    var e;
    return null === (e = this.pass) || void 0 === e ? void 0 : e.passObject.uiConfig
  }
}
NormalBufferPlugin.PluginType = "NormalBufferPlugin";

