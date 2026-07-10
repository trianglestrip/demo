/**
 * @layer unique
 * @file debug-plugin.js
 * @size 1931 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class DebugPlugin extends AViewerPlugin /* minified: H */ {
  constructor() {
    super(...arguments), this.dirty = !1, this.counters = {}, this._generators = new Map, this
      ._preRender = () => this._showDebug("preRender"), this._postRender = () => this._showDebug(
        "postRender")
  }
  async onAdded(e) {
    this._viewer = e, e.addEventListener("preRender", this._preRender), e.addEventListener(
      "postFrame", this._postRender)
  }
  addTexture(e, t, r, n, i, o = "postRender", s = !1) {
    var a;
    this._generators.has(o) || this._generators.set(o, []), null === (a = this._generators.get(
      o)) || void 0 === a || a.push({
        key: e,
        fn: t,
        rect: r ? [...r] : void 0,
        frag: i || n || s ? new three_module.ShaderMaterial /* BKk */({
          vertexShader: CopyShader.vertexShader,
          uniforms: {
            tDiffuse: {
              value: null
            },
            opacity: {
              value: 1
            }
          },
          fragmentShader: null != i ? i :
            `\n        #include <common>\n        #include <packing>\n        uniform float opacity;\n\t\tuniform ${s?"samplerCube":"sampler2D"} tDiffuse;\n\t\tvarying vec2 vUv;\n\t\tvoid main() {\n\t\t\tvec4 texel = ${s?"textureCube( tDiffuse, vec3(cos(vUv.y * PI2) * cos(vUv.x * PI2), sin(vUv.y * PI2), cos(vUv.y * PI2) * sin(vUv.x * PI2)) )":"texture2D( tDiffuse, vUv )"};\n\t\t\t${null!=n?n:""}\n\t\t\tgl_FragColor = opacity * texel;\n\t\t}\n            `
        }) : void 0
      })
  }
  removeTexture(e, t = "postRender") {
    var r, n;
    this._generators.set(t, null !== (n = null === (r = this._generators.get(t)) || void 0 === r ?
      void 0 : r.filter((t => t.key !== e))) && void 0 !== n ? n : [])
  }
  async onDispose(e) {
    return Promise.resolve(void 0)
  }
  async onRemove(e) {
    return e.removeEventListener("preRender", this._preRender), e.removeEventListener(
      "postRender", this._postRender), this._viewer = void 0, Promise.resolve(void 0)
  }
  _showDebug(e) {
    var t;
    const r = this._viewer,
      n = null == r ? void 0 : r.renderer;
    n && r && (null === (t = this._generators.get(e)) || void 0 === t || t.forEach((({
      key: e,
      fn: t,
      rect: i,
      frag: o
    }) => {
      const s = t(r);
      if (s) {
        if (s.image && i) {
          const e = s.image.width / s.image.height;
          i[2] < 1 && i[3] < 1 && (i[2] = 200), i[2] < 1 && (i[2] = i[3] * e), i[3] < 1 &&
            (i[3] = i[2] / e)
        }
        n.blit(s, void 0, {
          viewport: i,
          clear: !1,
          material: o
        })
      }
    })))
  }
}
DebugPlugin.PluginType = "debug";

