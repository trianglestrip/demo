/**
 * @layer unique
 * @file gbuffer-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class GBufferPlugin extends GenericFilterPlugin {
  get material() {
    return this._material
  }
  passCtor(e) {
    var t, r, n;
    const i = (null === (t = this._viewer) || void 0 === t ? void 0 : t.renderer.isWebGL2) && this
      .renderFlagsBuffer,
      o = e.renderer.createTarget({
        depthBuffer: !0,
        samples: (null === (r = this._viewer) || void 0 === r ? void 0 : r.useGBufferDepth) && (
          null === (n = this._viewer) || void 0 === n ? void 0 : n.renderer.composerTarget
          .samples) || 0,
        type: three_module.OUM,
        textureCount: i ? 2 : 1,
        depthTexture: this.renderDepthTexture,
        depthTextureType: this.depthTextureType
      });
    return Array.isArray(o.texture) ? (o.texture[0].name = "gbufferDepthNormal", o.texture[1].name =
        "gbufferFlags", this._gbufferTextures = o.texture) : (o.texture.name = "gbufferDepthNormal",
        this._gbufferTextures.push(o.texture)), this._gbufferTarget = o, this._material =
      new DepthNormalMaterial(i), this._material.userData.isGBufferMaterial = !0,
      new GBufferRenderPass(o, this._material)
  }
  _update(e) {
    if (!super._update(e)) return !1;
    const t = this.pass.passObject;
    return t.scene = e.scene.modelObject, e.scene.renderCamera.updateShaderProperties(t
      .overrideMaterial), t.camera = e.scene.renderCamera.cameraObject, !0
  }
  constructor(e = !0, t = !1, r = three_module.bkx) {
    super(), this.renderFlagsBuffer = e, this.renderDepthTexture = t, this.depthTextureType = r,
      this.passId = "gbuffer", this._beforeFilters = ["render"], this._afterFilters = [], this
      ._requiredFilters = ["render"], this._gbufferTextures = []
  }
  getDepthNormal() {
    return this._gbufferTextures.length > 0 ? this._gbufferTextures[0] : void 0
  }
  getFlagsTexture() {
    return this._gbufferTextures.length > 1 ? this._gbufferTextures[1] : void 0
  }
  async onDispose(e) {}
  async onRemove(e) {
    return this._gbufferTarget && (e.renderer.disposeTarget(this._gbufferTarget), this
      ._gbufferTarget = void 0), super.onRemove(e)
  }
  getTarget() {
    return this._gbufferTarget
  }
  getDepthTexture() {
    var e;
    return null === (e = this._gbufferTarget) || void 0 === e ? void 0 : e.depthTexture
  }
  getUnpackSnippet() {
    return unpackGbuffer
  }
  updateShaderProperties(e) {
    var t, r, n;
    if (e.uniforms.tNormalDepth ? e.uniforms.tNormalDepth.value = null !== (t = this
      .getDepthNormal()) && void 0 !== t ? t : void 0 : null === (r = this._viewer) || void 0 ===
      r || r.console.warn("BaseRenderer: no uniform: tNormalDepth"), e.uniforms.tGBufferFlags) {
      e.uniforms.tGBufferFlags.value = null !== (n = this.getFlagsTexture()) && void 0 !== n ? n :
        void 0;
      const t = e.uniforms.tGBufferFlags.value ? 1 : 0;
      t !== e.defines.GBUFFER_HAS_FLAGS && (e.defines.GBUFFER_HAS_FLAGS = t, e.needsUpdate = !0)
    }
    return this
  }
  registerGBufferUpdater(e) {
    this._material && this._material.addGBufferUpdater(e)
  }
}

