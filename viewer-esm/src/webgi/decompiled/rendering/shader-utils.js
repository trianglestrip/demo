import { ShaderMaterialEncodingSupport } from '../materials/shader-materials.js';

export function patchShaderEncodingSupport(shader, ...textureIds) {
  if (!shader || shader.isMaterial) return shader;
  if (!shader.fragmentShader) return shader;
  return new ShaderMaterialEncodingSupport(
    {
      defines: Object.assign({}, shader.defines),
      uniforms: shader.uniforms,
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader,
    },
    textureIds
  );
}
