import { MeshDepthMaterial } from '../three.js';

export class FSShadowMaterial extends MeshDepthMaterial {
  constructor(...args) {
    super(...args);
    this.typeSlug = 'fsShadow';
    this.assetType = 'material';
    this._uniforms = {};
    this.lastFrameTexture = null;
  }

  get materialObject() { return this; }

  onBeforeCompile(shader, renderer) {
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', '\n#include <project_vertex>\ngl_Position = vec4(uv*2.-1., 0, 1.);\n');
    shader.vertexShader = shader.vertexShader.replace('void main() {', '\nvarying vec2 vUv;\nvoid main() {\n  vUv = uv;\n');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', '\nvarying vec2 vUv;\nuniform sampler2D tLastThis;\nvoid main() {\n');
    Object.assign(shader.uniforms, this._uniforms);
    super.onBeforeCompile(shader, renderer);
  }

  toJSON() { throw new Error('Method not supported for this material.'); }
  fromJSON() { throw new Error('Method not supported for this material.'); }
  copyProps() { throw new Error('Method not supported for this material.'); }

  setDirty(event) {
    this.needsUpdate = true;
    this.dispatchEvent({ ...event, type: 'materialUpdate' });
  }
}
