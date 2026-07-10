import { Color, Vector2 } from '../three.js';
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
    },
    vertexShader: defaultVertex(),
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D colorTexture;
      uniform sampler2D blendTexture;
      uniform float intensity;
      void main() {
        vec4 base = texture2D(colorTexture, vUv);
        vec4 blend = texture2D(blendTexture, vUv) * intensity;
        gl_FragColor = ${mode === 'add' ? 'base + blend' : 'mix(base, blend, clamp(intensity, 0.0, 1.0))'};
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
