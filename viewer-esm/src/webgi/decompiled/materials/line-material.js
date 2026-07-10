import { Color, ShaderMaterial, UniformsUtils, Vector2 } from '../three.js';

const lineShader = {
  uniforms: {
    diffuse: { value: new Color(0xffffff) },
    opacity: { value: 1 },
    linewidth: { value: 1 },
    resolution: { value: new Vector2(1, 1) },
    dashOffset: { value: 0 },
    dashScale: { value: 1 },
    dashSize: { value: 1 },
    gapSize: { value: 1 },
  },
  vertexShader: `
    uniform float linewidth;
    uniform vec2 resolution;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 diffuse;
    uniform float opacity;
    varying vec2 vUv;

    void main() {
      gl_FragColor = vec4(diffuse, opacity);
    }
  `,
};

export class LineMaterial extends ShaderMaterial {
  constructor(parameters) {
    super({
      type: 'LineMaterial',
      uniforms: UniformsUtils.clone(lineShader.uniforms),
      vertexShader: lineShader.vertexShader,
      fragmentShader: lineShader.fragmentShader,
      clipping: true,
    });
    this.isLineMaterial = true;
    this.setValues(parameters);
  }

  get color() { return this.uniforms.diffuse.value; }
  set color(value) { this.uniforms.diffuse.value = value; }
  get worldUnits() { return 'WORLD_UNITS' in this.defines; }
  set worldUnits(value) { if (value === true) this.defines.WORLD_UNITS = ''; else delete this.defines.WORLD_UNITS; }
  get linewidth() { return this.uniforms.linewidth.value; }
  set linewidth(value) { if (this.uniforms.linewidth) this.uniforms.linewidth.value = value; }
  get dashed() { return 'USE_DASH' in this.defines; }
  set dashed(value) { if (value === true !== this.dashed) this.needsUpdate = true; if (value === true) this.defines.USE_DASH = ''; else delete this.defines.USE_DASH; }
  get dashScale() { return this.uniforms.dashScale.value; }
  set dashScale(value) { this.uniforms.dashScale.value = value; }
  get dashSize() { return this.uniforms.dashSize.value; }
  set dashSize(value) { this.uniforms.dashSize.value = value; }
  get dashOffset() { return this.uniforms.dashOffset.value; }
  set dashOffset(value) { this.uniforms.dashOffset.value = value; }
  get gapSize() { return this.uniforms.gapSize.value; }
  set gapSize(value) { this.uniforms.gapSize.value = value; }
  get opacity() { return this.uniforms.opacity.value; }
  set opacity(value) { if (this.uniforms) this.uniforms.opacity.value = value; }
  get resolution() { return this.uniforms.resolution.value; }
  set resolution(value) { this.uniforms.resolution.value.copy(value); }
  get alphaToCoverage() { return 'USE_ALPHA_TO_COVERAGE' in this.defines; }
  set alphaToCoverage(value) {
    if (!this.defines) return;
    if (value === true !== this.alphaToCoverage) this.needsUpdate = true;
    if (value === true) {
      this.defines.USE_ALPHA_TO_COVERAGE = '';
      this.extensions.derivatives = true;
    } else {
      delete this.defines.USE_ALPHA_TO_COVERAGE;
      this.extensions.derivatives = false;
    }
  }
}
