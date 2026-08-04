import { MeshBasicMaterial, MeshPhysicalMaterial } from '../three.js';
import { serializeObject } from '../core/serialization.js';
import { MaterialExtender } from './material-extender.js';
import { shaderReplaceString } from './shader-utils.js';
import {
  basicMaterialPropList,
  cleanUndefined,
  copyMaterialUserData,
  copyProps,
  iMaterialIgnoredUserData,
  physicalMaterialPropList,
} from './material-utils.js';

class Material2Mixin {
  setDirty(event) {
    this.needsUpdate = true;
    this.dispatchEvent({ ...event, type: 'materialUpdate', frameFade: event?.last });
    if (event?.last !== false) this._uiConfig?.uiRefresh?.('postFrame', true, 1);
  }

  registerMaterialExtensions(extensions) {
    this.materialExtensions = [...this.materialExtensions, ...MaterialExtender.RegisterExtensions(this, extensions)];
  }

  unregisterMaterialExtensions(_extensions) {}
}

export class MeshStandardMaterial2 extends MeshPhysicalMaterial {
  static TYPE = 'MeshStandardMaterial2';
  static TypeSlug = 'pMat';

  constructor(parameters) {
    super(parameters);
    this.typeSlug = MeshStandardMaterial2.TypeSlug;
    this.assetType = 'material';
    this.materialObject = this;
    this.isMeshStandardMaterial2 = true;
    this.extraUniformsToUpload = {};
    this.setDirty = Material2Mixin.prototype.setDirty.bind(this);
    this.registerMaterialExtensions = Material2Mixin.prototype.registerMaterialExtensions.bind(this);
    this.unregisterMaterialExtensions = Material2Mixin.prototype.unregisterMaterialExtensions.bind(this);
    this.userData.setDirty = (event) => {
      console.warn('userData.setDirty is deprecated. Use setDirty instead.');
      this.setDirty(event);
    };
    this.fog = false;
    this.attenuationDistance = this.attenuationDistance || 0;
    this.materialExtensions = MaterialExtender.RegisterExtensions(this, parameters?.customMaterialExtensions ?? []);
  }

  get uiConfig() {
    this._uiConfig ??= { type: 'folder', label: 'Physical Material', expanded: true, children: [], uuid: `MSM2_${this.uuid}`, limitedUi: true };
    return this._uiConfig;
  }

  onBeforeCompile(shader, renderer) {
    for (const [needle, marker] of [['#include <uv_vertex>', 'mainStart']]) {
      shader.vertexShader = shaderReplaceString(shader.vertexShader, needle, `#glMarker ${marker}\n${needle}`);
    }
    for (const [needle, marker] of [
      ['vec3 totalDiffuse = ', 'afterModulation'],
      ['#include <aomap_fragment>', 'beforeModulation'],
      ['#include <lights_physical_fragment>', 'beforeAccumulation'],
      ['#include <clipping_planes_fragment>', 'mainStart'],
    ]) {
      shader.fragmentShader = shaderReplaceString(shader.fragmentShader, needle, `#glMarker ${marker}\n${needle}`);
    }
    MaterialExtender.ApplyMaterialExtensions(this, shader, this.materialExtensions, renderer);
    shader.fragmentShader = shader.fragmentShader.replaceAll('#glMarker', '// ');
    shader.vertexShader = shader.vertexShader.replaceAll('#glMarker', '// ');
    shader.defines.INVERSE_ALPHAMAP = this.userData.inverseAlphaMap ? 1 : 0;
    super.onBeforeCompile(shader, renderer);
  }

  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this.materialExtensions) + this.userData.inverseAlphaMap;
  }

  onBeforeRender(renderer, scene, camera, geometry, object) {
    super.onBeforeRender(renderer, scene, camera, geometry, object);
    if (this.envMapIntensity !== undefined && !this.userData.separateEnvMapIntensity && scene.envMapIntensity !== undefined) {
      this.userData.__envIntensity = this.envMapIntensity;
      this.envMapIntensity = scene.envMapIntensity;
    }
    if (this.envMap !== undefined && scene.fixedEnvMapDirection !== undefined) {
      if (scene.fixedEnvMapDirection && !this.defines.FIX_ENV_DIRECTION) {
        this.defines.FIX_ENV_DIRECTION = '1';
        this.needsUpdate = true;
      } else if (!scene.fixedEnvMapDirection && this.defines.FIX_ENV_DIRECTION !== undefined) {
        delete this.defines.FIX_ENV_DIRECTION;
        this.needsUpdate = true;
      }
    }
    this.dispatchEvent({ type: 'beforeRender', renderer, scene, camera, geometry, object });
    const inverseAlphaMap = this.userData.inverseAlphaMap ? 1 : 0;
    if (inverseAlphaMap !== this.defines.INVERSE_ALPHAMAP) {
      this.defines.INVERSE_ALPHAMAP = inverseAlphaMap;
      this.needsUpdate = true;
    }
  }

  onAfterRender(renderer, scene, camera, geometry, object) {
    super.onAfterRender(renderer, scene, camera, geometry, object);
    if (this.userData.__envIntensity !== undefined) {
      this.envMapIntensity = this.userData.__envIntensity;
      delete this.userData.__envIntensity;
    }
    this.dispatchEvent({ type: 'afterRender', renderer, scene, camera, geometry, object });
  }

  copyProps(source, force = false, cleanUserData = true) {
    if (!force && !['MeshStandardMaterial', MeshStandardMaterial2.TYPE, 'MeshPhysicalMaterial'].includes(source.type)) {
      console.error('Material type is not supported:', source.type);
      return this;
    }
    const props = copyProps(source, {}, Object.keys(physicalMaterialPropList));
    const userData = props.userData;
    delete props.userData;
    cleanUndefined(props);
    this.setValues(props);
    if (cleanUserData) {
      const kept = {};
      for (const key of iMaterialIgnoredUserData) if (this.userData[key] !== undefined) kept[key] = this.userData[key];
      this.userData = kept;
    }
    if (userData) copyMaterialUserData(this.userData, userData);
    if (!isFinite(this.attenuationDistance)) this.attenuationDistance = 0;
    this.setDirty();
    return this;
  }

  toJSON(meta) {
    const userData = this.userData;
    this.userData = {};
    const json = super.toJSON(meta);
    this.userData = userData;
    json.userData = copyMaterialUserData({}, userData);
    json.userData.uuid = this.userData.uuid;
    json.userData = serializeObject(json.userData, false, meta);
    json.type = MeshStandardMaterial2.TYPE;
    return cleanUndefined(json);
  }

  fromJSON(json, _meta, force = false) {
    return this.copyProps(json, force);
  }
}

export class MeshBasicMaterial2 extends MeshBasicMaterial {
  static TYPE = 'MeshBasicMaterial2';
  static TypeSlug = 'bMat';

  constructor(parameters) {
    super(parameters);
    this.typeSlug = MeshBasicMaterial2.TypeSlug;
    this.assetType = 'material';
    this.materialObject = this;
    this.isMeshBasicMaterial2 = true;
    this.extraUniformsToUpload = {};
    this.defines ||= {};
    this.fog = false;
    this.setDirty = Material2Mixin.prototype.setDirty.bind(this);
    this.registerMaterialExtensions = Material2Mixin.prototype.registerMaterialExtensions.bind(this);
    this.unregisterMaterialExtensions = Material2Mixin.prototype.unregisterMaterialExtensions.bind(this);
    this.userData.setDirty = (event) => {
      console.warn('WebGi: userData.setDirty is deprecated. Use setDirty instead.');
      this.setDirty(event);
    };
    this.materialExtensions = MaterialExtender.RegisterExtensions(this, parameters?.customMaterialExtensions ?? []);
  }

  get uiConfig() {
    this._uiConfig ??= { type: 'folder', label: 'Unlit Material', expanded: true, children: [], uuid: `MBM2_${this.uuid}`, limitedUi: true };
    return this._uiConfig;
  }

  onBeforeCompile(shader, renderer) {
    for (const [needle, marker] of [['#include <uv_vertex>', 'mainStart']]) {
      shader.vertexShader = shaderReplaceString(shader.vertexShader, needle, `#glMarker ${marker}\n${needle}`);
    }
    for (const [needle, marker] of [
      ['vec3 outgoingLight = ', 'afterModulation'],
      ['#include <aomap_fragment>', 'beforeModulation'],
      ['ReflectedLight reflectedLight = ', 'beforeAccumulation'],
      ['#include <clipping_planes_fragment>', 'mainStart'],
    ]) {
      shader.fragmentShader = shaderReplaceString(shader.fragmentShader, needle, `#glMarker ${marker}\n${needle}`);
    }
    MaterialExtender.ApplyMaterialExtensions(this, shader, this.materialExtensions, renderer);
    this.dispatchEvent({ type: 'beforeCompile', shader, renderer });
    shader.fragmentShader = shader.fragmentShader.replaceAll('#glMarker', '// ');
    shader.vertexShader = shader.vertexShader.replaceAll('#glMarker', '// ');
    super.onBeforeCompile(shader, renderer);
  }

  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this.materialExtensions) + this.userData.inverseAlphaMap;
  }

  onBeforeRender(renderer, scene, camera, geometry, object) {
    super.onBeforeRender(renderer, scene, camera, geometry, object);
    this.dispatchEvent({ type: 'beforeRender', renderer, scene, camera, geometry, object });
  }

  onAfterRender(renderer, scene, camera, geometry, object) {
    super.onAfterRender(renderer, scene, camera, geometry, object);
    this.dispatchEvent({ type: 'afterRender', renderer, scene, camera, geometry, object });
  }

  copyProps(source, force = false) {
    if (!force && !['MeshBasicMaterial', MeshBasicMaterial2.TYPE].includes(source.type)) {
      console.error('Material type is not supported:', source.type);
      return this;
    }
    const props = copyProps(source, {}, Object.keys(basicMaterialPropList));
    const userData = props.userData;
    delete props.userData;
    cleanUndefined(props);
    this.setValues(props);
    if (userData) copyMaterialUserData(this.userData, userData);
    this.setDirty();
    return this;
  }

  toJSON(meta) {
    const userData = this.userData;
    this.userData = {};
    const json = super.toJSON(meta);
    this.userData = userData;
    json.userData = copyMaterialUserData({}, userData);
    json.userData.uuid = this.userData.uuid;
    json.userData = serializeObject(json.userData, false, meta);
    json.type = MeshBasicMaterial2.TYPE;
    return cleanUndefined(json);
  }

  fromJSON(json, _meta, force = false) {
    return this.copyProps(json, force);
  }
}
