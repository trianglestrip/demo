/**
 * @layer unique
 * @file gltf-meshopt-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class GLTFMeshOptPlugin extends H {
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

