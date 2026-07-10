/**
 * @layer unique
 * @file filmic-grain-plugin.js
 * @size 606 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class FilmicGrainPlugin extends GenericExtensionPlugin {
  constructor() {
    super()
  }
  generateExtension(e) {
    return new FilmicGrainExtension(e)
  }
  get intensity() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e
      .grainIntensity) && void 0 !== t ? t : 1
  }
  set intensity(e) {
    this._extension && (this._extension.grainIntensity = e, this._extension.setDirty())
  }
  get multiply() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e
      .grainMultiply) && void 0 !== t && t
  }
  set multiply(e) {
    this._extension && (this._extension.grainMultiply = e, this._extension.setDirty())
  }
}
FilmicGrainPlugin.PluginType = "FilmicGrain";

