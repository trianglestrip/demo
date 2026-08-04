import { Vector2 } from '../three.js';

export const combineDofShader = {
  uniforms: {
    colorTexture: { value: null },
    tNormalDepth: { value: null },
    blurTexture: { value: null },
    cocTexture: { value: null },
    cocTextureSize: { value: new Vector2() },
    cameraNearFar: { value: new Vector2() },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    uniform sampler2D colorTexture;
    uniform sampler2D blurTexture;
    uniform sampler2D cocTexture;
    void main() {
      vec4 color = texture2D(colorTexture, vUv);
      vec4 blur = texture2D(blurTexture, vUv);
      float coc = texture2D(cocTexture, vUv).a;
      gl_FragColor = mix(color, blur, clamp(coc, 0.0, 1.0));
    }
  `,
};
