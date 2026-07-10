/**
 * @layer unique
 * @file core-viewer-app.js
 * @size 890 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class CoreViewerApp extends ViewerApp {
  constructor(e) {
    var t;
    super({
      ...e,
      stopPointerEventPropagation: null === (t = e.stopPointerEventPropagation) || void 0 ===
        t || t
    })
  }
  async initialize({
    caching: e = !0,
    ground: t = !0,
    bloom: r = !0,
    depthTonemap: n = !0,
    enableDrop: i = !1,
    importPopup: o = !0,
    debug: s = !1,
    interactionPrompt: a = !0
  } = {}) {
    return s && await this.addPlugin(DebugPlugin), this.getPlugin(AssetManagerPlugin) || this
      .addPluginSync(AssetManagerPlugin, void 0, void 0, {
        storage: e && window.caches ? await caches.open("webgi-cache-storage") : void 0
      }), await addBasePlugins(this, {
        ground: t,
        bloom: r,
        depthTonemap: n,
        enableDrop: i,
        importPopup: o,
        interactionPrompt: a
      }), await this.getOrAddPlugin(PresetLibraryPlugin), await this.getOrAddPlugin(
      DiamondPlugin), await this.getOrAddPlugin(GemRefractionPlugin), await this.addPlugin(
        MaterialConfiguratorPlugin), await this.addPlugin(SwitchNodePlugin), await this.addPlugin(
        MaterialLibraryPlugin), this
  }
}

