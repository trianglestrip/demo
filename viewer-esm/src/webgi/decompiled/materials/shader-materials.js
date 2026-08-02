import { NoColorSpace, ShaderMaterial } from '../three.js';
import { MaterialExtender } from './material-extender.js';
import { getTexelDecoding } from './shader-utils.js';

export class AShaderMaterial2 extends ShaderMaterial {
  constructor(parameters, raw = false) {
    super(parameters);
    this.typeSlug = 'shaderMat';
    this.assetType = 'material';
    this.materialObject = this;
    this.materialExtensions = [];
    this.isRawShaderMaterial = false;
    this.extraUniformsToUpload = {};
    if (raw) {
      this.isRawShaderMaterial = true;
      this.type = 'RawShaderMaterial';
    }
    this.materialExtensions = MaterialExtender.RegisterExtensions(this, parameters?.customMaterialExtensions ?? []);
  }

  registerMaterialExtensions(extensions) {
    this.materialExtensions = [...this.materialExtensions, ...MaterialExtender.RegisterExtensions(this, extensions)];
  }

  unregisterMaterialExtensions(_extensions) {}

  onBeforeCompile(shader, renderer) {
    MaterialExtender.ApplyMaterialExtensions(this, shader, this.materialExtensions, renderer);
    this.dispatchEvent({ type: 'beforeCompile', shader, renderer });
    shader.fragmentShader = shader.fragmentShader.replaceAll('#glMarker', '// ');
    super.onBeforeCompile(shader, renderer);
  }

  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this.materialExtensions);
  }

  onBeforeRender(renderer, scene, camera, geometry, object) {
    super.onBeforeRender(renderer, scene, camera, geometry, object);
    this.dispatchEvent({ type: 'beforeRender', renderer, scene, camera, geometry, object });
  }

  onAfterRender(renderer, scene, camera, geometry, object) {
    super.onAfterRender(renderer, scene, camera, geometry, object);
    this.dispatchEvent({ type: 'afterRender', renderer, scene, camera, geometry, object });
  }

  setDirty(event) {
    this.needsUpdate = true;
    this.dispatchEvent({ ...event, type: 'materialUpdate' });
  }
}

export class ShaderMaterial2 extends AShaderMaterial2 {
  constructor(...args) {
    super(...args);
    this.typeSlug = 'shaderMat';
  }

  toJSON() {
    throw new Error('Method not supported for this material.');
  }

  fromJSON() {
    throw new Error('Method not supported for this material.');
  }

  copyProps() {
    throw new Error('Method not supported for this material.');
  }
}

export class ShaderMaterialEncodingSupport extends ShaderMaterial2 {
  constructor(parameters, textureIds = []) {
    super(parameters);
    this.typeSlug = 'shaderMat';
    this.textures = [];
    this.setTextureIds(textureIds);
  }

  setTextureIds(textureIds) {
    if (this.textures.map((texture) => texture.id).join(';') === textureIds.join(';')) return;
    this.textures = textureIds.map((id) => ({ id, colorSpace: NoColorSpace }));
    this.setDirty();
  }

  _setUniformTexSize(uniform, texture) {
    if (!texture || !uniform) return;
    const width = texture.image?.width ?? 512;
    const height = texture.image?.height ?? 512;
    const value = uniform.value;
    if (!value?.isVector2) console.warn('uniform is not a Vector2');
    if (value && Math.abs(value.x - width) + Math.abs(value.y - height) > 0.1) {
      value.x = width;
      value.y = height;
      this.uniformsNeedUpdate = true;
    }
  }

  onBeforeRender(renderer, scene, camera, geometry, object) {
    this._setUniformTexSize(this.uniforms.screenSize, renderer.getRenderTarget()?.texture);
    for (const textureInfo of this.textures) {
      const texture = this.uniforms[textureInfo.id]?.value;
      if (!texture) continue;
      this._setUniformTexSize(this.uniforms[`${textureInfo.id}Size`], texture);
      if (texture.colorSpace !== textureInfo.colorSpace) {
        textureInfo.colorSpace = texture.colorSpace;
        this.needsUpdate = true;
      }
    }
    super.onBeforeRender(renderer, scene, camera, geometry, object);
  }

  onBeforeCompile(shader, renderer) {
    const uniformDeclRe = /uniform\s+sampler2D\s+(\w+)/g;
    const existingUniforms = new Set();
    let m;
    while ((m = uniformDeclRe.exec(shader.fragmentShader)) !== null) existingUniforms.add(m[1]);
    shader.fragmentShader = this.textures.map((texture) => {
      const decl = existingUniforms.has(texture.id) ? '' : `uniform sampler2D ${texture.id}; \n`;
      return decl + getTexelDecoding(texture.id ?? 'input', texture.colorSpace ?? NoColorSpace);
    }).join('\n') + shader.fragmentShader;
    super.onBeforeCompile(shader, renderer);
  }

  customProgramCacheKey() {
    return super.customProgramCacheKey() + this.textures.map((texture) => texture.id + texture.colorSpace).join(';');
  }
}
