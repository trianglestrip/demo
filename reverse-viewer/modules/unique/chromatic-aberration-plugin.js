/**
 * @layer unique
 * @file chromatic-aberration-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class ChromaticAberrationPlugin extends GenericExtensionPlugin {
  constructor() {
    super()
  }
  generateExtension(e) {
    return new ChromaticAberrationExtension(e)
  }
  get intensity() {
    var e, t;
    return null !== (t = null === (e = this._extension) || void 0 === e ? void 0 : e
      .aberrationIntensity) && void 0 !== t ? t : 1
  }
  set intensity(e) {
    this._extension && (this._extension.aberrationIntensity = e, this._extension.setDirty())
  }
}
ChromaticAberrationPlugin.PluginType = "ChromaticAberration";

