/**
 * @layer unique
 * @file shader-pass2.js
 * @size 695 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class ShaderPass2 extends ShaderPass {
  constructor(e, ...t) {
    super(e.isMaterial ? e : patchShaderEncodingSupport(e, ...t), t.length < 1 ? ShaderPass2
        .DEFAULT_TEX_ID : t[0]), this.onDirty = [], this.isShaderPass2 = !0, this.enabled = !0,
      this.setDirty = this.setDirty.bind(this)
  }
  dispose() {
    var e, t, r, n;
    null === (t = null === (e = this.material) || void 0 === e ? void 0 : e.dispose) || void 0 ===
      t || t.call(e), null === (n = null === (r = this.fsQuad) || void 0 === r ? void 0 : r
        .dispose) || void 0 === n || n.call(r), this.onDirty = []
  }
  setDirty() {
    this.onDirty.forEach((e => e()))
  }
  updateShaderProperties(e) {
    e && (Array.isArray(e) || (e = [e]), e.forEach((e => null == e ? void 0 : e
      .updateShaderProperties(this.material))))
  }
  render(e, t, r, n, i) {
    this.enabled && super.render(e, t || null, r, n, i)
  }
}

