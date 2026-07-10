/**
 * @layer unique
 * @file webgl-postprocessing-core.js
 * @size 6162 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class ShaderPass extends Pass {
  constructor(e, t) {
    super(), this.textureID = void 0 !== t ? t : "tDiffuse", e instanceof three_module.ShaderMaterial /* BKk */ ? (this
      .uniforms = e.uniforms, this.material = e) : e && (this.uniforms = three_module.UniformsUtils /* LlO */.clone(
      e.uniforms), this.material = new three_module.ShaderMaterial /* BKk */({
      name: void 0 !== e.name ? e.name : "unspecified",
      defines: Object.assign({}, e.defines),
      uniforms: this.uniforms,
      vertexShader: e.vertexShader,
      fragmentShader: e.fragmentShader
    })), this.fsQuad = new FullScreenQuad(this.material), this.useExistingRenderTarget = !1
  }
  render(e, t, r) {
    this.uniforms[this.textureID] && r && (this.uniforms[this.textureID].value = r.texture), this
      .fsQuad.material = this.material, this.renderToScreen ? (e.setRenderTarget(null), this
        .fsQuad.render(e)) : (this.useExistingRenderTarget || e.setRenderTarget(t || null), this
        .clear && e.clear(e.autoClearColor, e.autoClearDepth, e.autoClearStencil), this.fsQuad
        .render(e))
  }
  dispose() {
    this.material.dispose(), this.fsQuad.dispose()
  }
}
class MaskPass extends Pass {
  constructor(e, t) {
    super(), this.scene = e, this.camera = t, this.clear = !0, this.needsSwap = !1, this
      .inverse = !1
  }
  render(e, t, r) {
    const n = e.getContext(),
      i = e.state;
    let o, s;
    i.buffers.color.setMask(!1), i.buffers.depth.setMask(!1), i.buffers.color.setLocked(!0), i
      .buffers.depth.setLocked(!0), this.inverse ? (o = 0, s = 1) : (o = 1, s = 0), i.buffers
      .stencil.setTest(!0), i.buffers.stencil.setOp(n.REPLACE, n.REPLACE, n.REPLACE), i.buffers
      .stencil.setFunc(n.ALWAYS, o, 4294967295), i.buffers.stencil.setClear(s), i.buffers.stencil
      .setLocked(!0), e.setRenderTarget(r), this.clear && e.clear(), e.render(this.scene, this
        .camera), e.setRenderTarget(t), this.clear && e.clear(), e.render(this.scene, this
      .camera), i.buffers.color.setLocked(!1), i.buffers.depth.setLocked(!1), i.buffers.color
      .setMask(!0), i.buffers.depth.setMask(!0), i.buffers.stencil.setLocked(!1), i.buffers
      .stencil.setFunc(n.EQUAL, 1, 4294967295), i.buffers.stencil.setOp(n.KEEP, n.KEEP, n.KEEP), i
      .buffers.stencil.setLocked(!0)
  }
}
class ClearMaskPass extends Pass {
  constructor() {
    super(), this.needsSwap = !1
  }
  render(e) {
    e.state.buffers.stencil.setLocked(!1), e.state.buffers.stencil.setTest(!1)
  }
}
class EffectComposer {
  constructor(e, t) {
    if (this.renderer = e, this._pixelRatio = e.getPixelRatio(), void 0 === t) {
      const r = e.getSize(new three_module.Vector2 /* I9Y */);
      this._width = r.width, this._height = r.height, (t = new three_module.WebGLRenderTarget /* nWS */(this._width * this
        ._pixelRatio, this._height * this._pixelRatio, {
          type: three_module.HalfFloatType /* ix0 */
        })).texture.name = "EffectComposer.rt1"
    } else this._width = t.width, this._height = t.height;
    this.renderTarget1 = t, this.renderTarget2 = t.clone(), this.renderTarget2.texture.name =
      "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this
      .renderTarget2, this.renderToScreen = !0, this.passes = [], this.copyPass = new ShaderPass(
        CopyShader), this.copyPass.material.blending = three_module.NormalBlending /* XIg */, this.clock =
      new three_module.Clock /* zD7 */
  }
  swapBuffers() {
    const e = this.readBuffer;
    this.readBuffer = this.writeBuffer, this.writeBuffer = e
  }
  addPass(e) {
    this.passes.push(e), e.setSize(this._width * this._pixelRatio, this._height * this
      ._pixelRatio)
  }
  insertPass(e, t) {
    this.passes.splice(t, 0, e), e.setSize(this._width * this._pixelRatio, this._height * this
      ._pixelRatio)
  }
  removePass(e) {
    const t = this.passes.indexOf(e); - 1 !== t && this.passes.splice(t, 1)
  }
  isLastEnabledPass(e) {
    for (let t = e + 1; t < this.passes.length; t++)
      if (this.passes[t].enabled) return !1;
    return !0
  }
  render(e) {
    void 0 === e && (e = this.clock.getDelta());
    const t = this.renderer.getRenderTarget();
    let r = !1;
    for (let t = 0, n = this.passes.length; t < n; t++) {
      const n = this.passes[t];
      if (!1 !== n.enabled) {
        if (n.renderToScreen = this.renderToScreen && this.isLastEnabledPass(t), n.render(this
            .renderer, this.writeBuffer, this.readBuffer, e, r), n.needsSwap) {
          if (r) {
            const t = this.renderer.getContext(),
              r = this.renderer.state.buffers.stencil;
            r.setFunc(t.NOTEQUAL, 1, 4294967295), this.copyPass.render(this.renderer, this
              .writeBuffer, this.readBuffer, e), r.setFunc(t.EQUAL, 1, 4294967295)
          }
          this.swapBuffers()
        }
        void 0 !== MaskPass && (n instanceof MaskPass ? r = !0 : n instanceof ClearMaskPass && (
          r = !1))
      }
    }
    this.renderer.setRenderTarget(t)
  }
  reset(e) {
    if (void 0 === e) {
      const t = this.renderer.getSize(new three_module.Vector2 /* I9Y */);
      this._pixelRatio = this.renderer.getPixelRatio(), this._width = t.width, this._height = t
        .height, (e = this.renderTarget1.clone()).setSize(this._width * this._pixelRatio, this
          ._height * this._pixelRatio)
    }
    this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.renderTarget1 = e, this
      .renderTarget2 = e.clone(), this.writeBuffer = this.renderTarget1, this.readBuffer = this
      .renderTarget2
  }
  setSize(e, t) {
    this._width = e, this._height = t;
    const r = this._width * this._pixelRatio,
      n = this._height * this._pixelRatio;
    this.renderTarget1.setSize(r, n), this.renderTarget2.setSize(r, n);
    for (let e = 0; e < this.passes.length; e++) this.passes[e].setSize(r, n)
  }
  setPixelRatio(e) {
    this._pixelRatio = e, this.setSize(this._width, this._height)
  }
  dispose() {
    this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.copyPass.dispose()
  }
}
class EffectComposer2 extends EffectComposer {
  constructor(e, t) {
    super(e, t)
  }
  setPixelRatio(e, t = !0) {
    const r = this.setSize;
    t || (this.setSize = () => {}), super.setPixelRatio(e), t || (this.setSize = r)
  }
}
class RenderPass extends Pass {
  constructor(e, t, r = null, n = null, i = null) {
    super(), this.scene = e, this.camera = t, this.overrideMaterial = r, this.clearColor = n, this
      .clearAlpha = i, this.clear = !0, this.clearDepth = !1, this.needsSwap = !1, this
      ._oldClearColor = new three_module.Color /* Q1f */
  }
  render(e, t, r, n, i, o) {
    if (!this.scene || !this.camera) return;
    const s = e.autoClear;
    let a, l;
    if (e.autoClear = !1, null !== this.overrideMaterial && (l = this.scene.overrideMaterial, this
        .scene.overrideMaterial = this.overrideMaterial), null !== this.clearColor && (e
        .getClearColor(this._oldClearColor), e.setClearColor(this.clearColor)), null !== this
      .clearAlpha && (a = e.getClearAlpha(), e.setClearAlpha(this.clearAlpha)), 1 == this
      .clearDepth && e.clearDepth(), e.setRenderTarget(this.renderToScreen ? null : r), o) {
      const t = e.getContext();
      t.framebufferRenderbuffer(t.FRAMEBUFFER, t.DEPTH_ATTACHMENT, t.RENDERBUFFER, o)
    }
    if (!0 === this.clear && e.clear(e.autoClearColor, e.autoClearDepth, e.autoClearStencil), e
      .render(this.scene, this.camera), o) {
      const t = e.getContext();
      t.framebufferRenderbuffer(t.FRAMEBUFFER, t.DEPTH_ATTACHMENT, t.RENDERBUFFER, null)
    }
    null !== this.clearColor && e.setClearColor(this._oldClearColor), null !== this.clearAlpha &&
      e.setClearAlpha(a), null !== this.overrideMaterial && (this.scene.overrideMaterial = l), e
      .autoClear = s
  }
}

