/**
 * @layer unique
 * @file vignette-plugin.js
 * @size 575 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class VignettePlugin extends GenericExtensionPlugin {
  constructor() {
    super()
  }
  generateExtension(e) {
    return new VignetteExtension(e)
  }
  get power() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e.power) &&
      void 0 !== t ? t : 1
  }
  set power(e) {
    this._extension && (this._extension.power = e, this._extension.setDirty())
  }
  get color() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e.bgcolor) &&
      void 0 !== t ? t : new three_module.Color /* Q1f */
  }
  set color(e) {
    this._extension && (this._extension.bgcolor.set(e), this._extension.setDirty())
  }
}
VignettePlugin.PluginType = "Vignette";

