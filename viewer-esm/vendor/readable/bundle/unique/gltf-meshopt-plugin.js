/**
 * @layer unique
 * @file gltf-meshopt-plugin.js
 * @size 625 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class GLTFMeshOptPlugin extends AViewerPlugin /* minified: H */ {
  constructor() {
    super(...arguments), this.dependencies = [AssetManagerPlugin]
  }
  async onAdded(e) {
    const t = document.createElement("script");
    t.type = "module", t.innerHTML =
      `\nimport { MeshoptDecoder } from ${JSON.stringify(GLTFMeshOptPlugin.DECODER_URL)};\nwindow.MeshoptDecoder = MeshoptDecoder\n`,
      document.head.appendChild(t), this._script = t
  }
  async onDispose(e) {}
  async onRemove(e) {
    this._script && (document.head.removeChild(this._script), this._script = void 0)
  }
}
GLTFMeshOptPlugin.PluginType = "GLTFMeshOptPlugin", GLTFMeshOptPlugin.DECODER_URL =
  "https://unpkg.com/meshoptimizer@0.20.0/meshopt_decoder.module.js";

