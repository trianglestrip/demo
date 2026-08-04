import { ShadowMaterial } from '../three.js';

export class FSShadowMaterial extends ShadowMaterial {
  constructor(...args) {
    super(...args);
    this.typeSlug = 'fsShadow';
    this.assetType = 'material';
    this._uniforms = {};
    this._lastFrameTexture = null;
  }

  get materialObject() { return this; }

  get lastFrameTexture() {
    return this._lastFrameTexture;
  }

  set lastFrameTexture(texture) {
    this._lastFrameTexture = texture;
    this._uniforms.tLastThis ||= { value: null };
    this._uniforms.tLastThis.value = texture;
  }

  onBeforeCompile(shader, renderer) {
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', '\n#include <project_vertex>\ngl_Position = vec4(uv*2.-1., 0, 1.);\n');
    shader.vertexShader = shader.vertexShader.replace('void main() {', '\nvarying vec2 vUv;\nvoid main() {\n  vUv = uv;\n');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', '\nvarying vec2 vUv;\nuniform sampler2D tLastThis;\nvoid main() {\n');
    shader.fragmentShader = shader.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', `
float shadow = getShadowMask();

//shift the color by dither_shift
shadow = clamp(shadow + mix(-1./512., 1./512., rand( gl_FragCoord.xy )), 0., 1.);

float last = unpackRGBAToDepth(texture2D(tLastThis, vUv));
gl_FragColor = packDepthToRGBA(mix(last, shadow, opacity));
        `);
    this._uniforms.tLastThis ||= { value: null };
    this._uniforms.tLastThis.value = this._lastFrameTexture;
    Object.assign(shader.uniforms, this._uniforms);
    super.onBeforeCompile(shader, renderer);
  }

  customProgramCacheKey() {
    return super.customProgramCacheKey();
  }

  toJSON() { throw new Error('Method not supported for this material.'); }
  fromJSON() { throw new Error('Method not supported for this material.'); }
  copyProps() { throw new Error('Method not supported for this material.'); }

  setDirty(event) {
    this.needsUpdate = true;
    this.dispatchEvent({ ...event, type: 'materialUpdate' });
  }
}
