import { ShaderPass } from './postprocessing.js';

export class ShaderPass2 extends ShaderPass {
  static DEFAULT_TEX_ID = 'tDiffuse';

  constructor(shader, ...textureIds) {
    super(shader.isMaterial ? shader : patchShaderEncodingSupport(shader, ...textureIds), textureIds.length < 1 ? ShaderPass2.DEFAULT_TEX_ID : textureIds[0]);
    this.onDirty = [];
    this.isShaderPass2 = true;
    this.enabled = true;
    this.setDirty = this.setDirty.bind(this);
  }

  dispose() {
    this.material?.dispose?.();
    this.fsQuad?.dispose?.();
    this.onDirty = [];
  }

  setDirty() {
    this.onDirty.forEach((listener) => listener());
  }

  updateShaderProperties(plugins) {
    if (!plugins) return;
    const list = Array.isArray(plugins) ? plugins : [plugins];
    list.forEach((plugin) => plugin?.updateShaderProperties?.(this.material));
  }

  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    if (this.enabled) super.render(renderer, writeBuffer || null, readBuffer, deltaTime, maskActive);
  }
}

function patchShaderEncodingSupport(shader) {
  // Placeholder matching the current readable boundary. The full implementation
  // is part of the material/color-space migration batch.
  return shader;
}
