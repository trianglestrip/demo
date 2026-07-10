/**
 * @layer unique
 * @file velocity-buffer-plugin.js
 * @size 3050 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let SSVelocityPass = class extends RenderPass {
  constructor(e, t, r) {
    super(e, t, null != r ? r : new SSVelocityMaterial, new three_module.Color /* Q1f */(.5, .5, .5), 1),
      this.enabled = !0, this._firstCall = !0
  }
  render(e, t, r, n, i) {
    if (!this.enabled || !this.camera) return;
    const o = this.overrideMaterial;
    o.uniforms.currentProjectionViewMatrix.value.copy(this.camera.projectionMatrix).multiply(
        this.camera.matrixWorldInverse), this._firstCall && (o.uniforms.lastProjectionViewMatrix
        .value.copy(o.uniforms.currentProjectionViewMatrix.value), this._firstCall = !1), super
      .render(e, t, r, n, i), o.uniforms.lastProjectionViewMatrix.value.copy(o.uniforms
        .currentProjectionViewMatrix.value)
  }
}
class VelocityBufferPlugin extends GenericFilterPlugin {
  passCtor(e) {
    const t = e.renderer.createTarget({
      depthBuffer: !0,
      type: three_module.UnsignedByteType /* OUM */
    });
    t.texture.name = "velocityBuffer", this._velocityBuffers.push(t), e.getPluginByType("debug");
    const r = new Set,
      n = new Set;
    return new class extends SSVelocityPass {
      render(i, o, s, a, l) {
        var c;
        if (e.renderer.frameCount > 0) return;
        const u = i.getRenderTarget(),
          d = i.getActiveCubeFace(),
          p = i.getActiveMipmapLevel();
        null === (c = this.scene) || void 0 === c || c.traverse((({
            material: e
          }) => {
            var t, i;
            if (!e) return;
            const o = e.userData.renderToDepth && !e.userData.pluginsDisabled && !(
                null === (t = e.userData[VelocityBufferPlugin.PluginType]) || void 0 ===
                t ? void 0 : t.disabled),
              s = !1 === e.userData.renderToDepth || e.userData.pluginsDisabled || (
                null === (i = e.userData[VelocityBufferPlugin.PluginType]) || void 0 ===
                i ? void 0 : i.disabled);
            (e.transparent && o || !e.transparent && !e.transmission && s) && (r.add(e), e
              .transparent = !e.transparent), Math.abs(e.transmission || 0) > 0 && o && (n
              .add([e, e.transmission]), e.transmission = 0)
          })), setThreeRendererMode(i, {
            shadowMapRender: !1,
            backgroundRender: !1,
            opaqueRender: !0,
            transparentRender: !1,
            transmissionRender: !1,
            mainRenderPass: !1
          }, (() => super.render(i, o, t, a, l))), r.forEach((e => e.transparent = !e
            .transparent)), r.clear(), n.forEach((([e, t]) => e.transmission = t)), n.clear(),
          i.setRenderTarget(u, d, p)
      }
    }
  }
  _update(e) {
    if (!super._update(e)) return !1;
    if (e.renderer.frameCount > 0) return !1;
    const t = this.pass.passObject;
    return t.scene = e.scene.modelObject, e.scene.renderCamera.updateShaderProperties(t
      .overrideMaterial), t.camera = e.scene.renderCamera.cameraObject, !0
  }
  constructor(e = !0) {
    super(), this.passId = "velocityBuffer", this._beforeFilters = ["render"], this
      ._afterFilters = [], this._requiredFilters = ["render"], this._velocityBuffers = [], this
      .enabled = e
  }
  getVelocityBuffer() {
    return this._velocityBuffers.length > 0 ? this._velocityBuffers[0] : void 0
  }
  async onDispose(e) {}
  async onRemove(e) {
    return this._velocityBuffers.forEach((t => {
      var r;
      return e.renderer.disposeTarget(null === (r = null == t ? void 0 : t.dispose) ||
        void 0 === r ? void 0 : r.call(t))
    })), super.onRemove(e)
  }
  updateShaderProperties(e) {
    var t, r;
    return e.uniforms.tVelocity ? e.uniforms.tVelocity.value = this.enabled && null !== (r =
        null === (t = this.getVelocityBuffer()) || void 0 === t ? void 0 : t.texture) &&
      void 0 !== r ? r : null : console.warn("BaseRenderer: no uniform: tVelocity"), this
  }
  get uiConfig() {
    var e;
    return null === (e = this.pass) || void 0 === e ? void 0 : e.passObject.uiConfig
  }
}
VelocityBufferPlugin.PluginType = "VelocityBuffer";

