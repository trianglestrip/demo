/**
 * @layer unique
 * @file ktx2-load-plugin.js
 * @size 1600 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class KTX2LoadPlugin extends AViewerPlugin /* minified: H */ {
  constructor() {
    super(...arguments), this.dependencies = [AssetManagerPlugin]
  }
  async onAdded(e) {
    var t, r, n, i, o, s;
    this._importer || (this._importer = new Importer(class extends KTX2Loader {
      constructor(t) {
        super(t), this.setTranscoderPath(KTX2LoadPlugin.TRANSCODER_LIBRARY_PATH)
          .detectSupport(e.renderer.rendererObject)
      }
      async createTexture(e, t) {
        const r = KTX2LoadPlugin.SAVE_SOURCE_BLOBS ? new Uint8Array(e.slice(0)) : void 0,
          n = await super.createTexture(e, t);
        return KTX2LoadPlugin.SAVE_SOURCE_BLOBS && r && (n.source._sourceImgBuffer = r, n
          .userData.mimeType = "image/ktx2", n.source._canSerialize = !0, n.toJSON =
          e => serializeTextureInExtras(n, e, n.name, "image/ktx2"), n.clone = () => {
            throw new Error("ktx2 texture cloning not supported")
          }), n
      }
    }, ["ktx2"], !1)), null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t
      .importer) || void 0 === r || r.Importers.push(this._importer), null === (s = null === (
        o = null === (i = null === (n = e.getManager()) || void 0 === n ? void 0 : n
        .exporter) || void 0 === i ? void 0 : i.getExporter("gltf", "glb")) || void 0 === o ?
      void 0 : o.extensions) || void 0 === s || s.push(glTFTextureBasisUExtensionExport)
  }
  async onDispose(e) {
    this._importer = void 0
  }
  async onRemove(e) {
    var t, r;
    this._importer && (null === (r = null === (t = e.getManager()) || void 0 === t ? void 0 : t
        .importer) || void 0 === r ? void 0 : r.Importers) && e.getManager().importer.Importers
      .splice(e.getManager().importer.Importers.indexOf(this._importer), 1), this._importer =
      void 0
  }
}
KTX2LoadPlugin.PluginType = "KTX2LoadPlugin", KTX2LoadPlugin.TRANSCODER_LIBRARY_PATH =
  "https://cdn.jsdelivr.net/gh/BinomialLLC/basis_universal@master/webgl/transcoder/build/",
  KTX2LoadPlugin.SAVE_SOURCE_BLOBS = !1;

