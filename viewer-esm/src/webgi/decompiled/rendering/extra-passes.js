import { Color, Vector2, Vector4 } from '../three.js';
import { ShaderPass2 } from './shader-pass2.js';
import { combineDofShader } from './dof-shaders.js';

export class GenericBlendTexturePass extends ShaderPass2 {
  constructor(shader = blendShader(), ...textureIds) {
    super(shader, ...(textureIds.length ? textureIds : ['colorTexture', 'blendTexture']));
    this.intensity = 1;
  }
}

export class AddBlendPass extends GenericBlendTexturePass {
  constructor() {
    super(blendShader('add'), 'colorTexture', 'blendTexture');
    Object.defineProperty(this, 'weights1', {
      get() { return this.material?.uniforms?.weight?.value; },
      set(v) { if (this.material?.uniforms?.weight?.value) this.material.uniforms.weight.value.copy(v); },
    });
    Object.defineProperty(this, 'weights2', {
      get() { return this.material?.uniforms?.weight2?.value; },
      set(v) { if (this.material?.uniforms?.weight2?.value) this.material.uniforms.weight2.value.copy(v); },
    });
    Object.defineProperty(this, 'blendTexture', {
      get() { return this.material?.uniforms?.blendTexture?.value; },
      set(v) { if (this.material?.uniforms?.blendTexture) this.material.uniforms.blendTexture.value = v; },
    });
  }
}

export class DepthOfFieldPass extends ShaderPass2 {
  constructor() {
    super(combineDofShader, 'colorTexture', 'cocTexture', 'blurTexture');
    this.nearFarBlurScale = new Vector2(0.25, 0.25);
    this.focalDepthRange = new Vector2(0.5, 1.5);
    this.crossCenter = new Vector2(0.5, 0.5);
    this.crossRadius = 0.04;
    this.crossAlpha = 1;
    this.crossColor = new Color(0xff9900);
    this.uiConfig = { type: 'folder', label: 'Depth of Field', children: [] };
    if (this.material?.extensions) this.material.extensions.derivatives = true;
  }
}

export class SSBevelPass extends ShaderPass2 {
  constructor() {
    super(bevelShader(), 'colorTexture');
    this.intensity = 1;
    this.radius = 1;
  }
}

function blendShader(mode = 'mix') {
  return {
    uniforms: {
      colorTexture: { value: null },
      blendTexture: { value: null },
      intensity: { value: 1 },
      weight: { value: new Vector4(1, 1, 1, 1) },
      weight2: { value: new Vector4(0, 0, 0, 0) },
    },
    vertexShader: defaultVertex(),
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D colorTexture;
      uniform sampler2D blendTexture;
      uniform float intensity;
      uniform vec4 weight;
      uniform vec4 weight2;
      void main() {
        vec4 base = colorTextureTexelToLinear(texture2D(colorTexture, vUv));
        vec4 blend = blendTextureTexelToLinear(texture2D(blendTexture, vUv)) * intensity;
        vec4 result = ${mode === 'add' ? 'base + blend' : 'base * weight + blend * weight2'};
        gl_FragColor = linearToOutputTexel(result);
      }
    `,
  };
}

function bevelShader() {
  return {
    uniforms: {
      colorTexture: { value: null },
      intensity: { value: 1 },
    },
    vertexShader: defaultVertex(),
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D colorTexture;
      uniform float intensity;
      void main() {
        vec4 color = texture2D(colorTexture, vUv);
        gl_FragColor = vec4(color.rgb + vec3(0.02 * intensity), color.a);
      }
    `,
  };
}

function defaultVertex() {
  return `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
}
