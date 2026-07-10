import {
  Color,
  DoubleSide,
  Euler,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  Vector2,
  Vector3,
} from '../three.js';
import { serializeObject } from '../core/serialization.js';
import { MaterialExtender } from './material-extender.js';
import { diamond_frag, diamond_vert, cubeNormalFrag, cubeNormalVert } from './diamond-shaders.js';
import { cleanUndefined, copyMaterialUserData, copyProps, diamondMaterialPropList, iMaterialIgnoredUserData } from './material-utils.js';

export class NormalCaptureMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: cubeNormalVert,
      fragmentShader: cubeNormalFrag,
      side: DoubleSide,
      clipping: false,
      uniforms: {
        radius: { value: 1 },
        offsetMatrixInv: { value: new Matrix4().identity() },
        offsetCenter: { value: new Vector3() },
      },
    });
  }
}

export class DiamondMaterial extends ShaderMaterial {
  static TYPE = 'DiamondMaterial';
  static TypeSlug = 'dMat';

  get materialObject() { return this; }

  constructor(parameters) {
    super({
      side: DoubleSide,
      defines: {
        DIA_ORIENT_ENVMAP: 0,
        RAY_BOUNCES: 5,
        ENV_MAP_TYPE: 0,
        PI: 3.1428,
      },
      vertexShader: diamond_vert,
      fragmentShader: diamond_frag,
      uniforms: {
        envMap: { value: parameters?.envMap || null },
        envMapRotation: { value: 0 },
        envMapRotationQuat: { value: new Quaternion() },
        transmission: { value: 0 },
        transmissionSamplerMap: { value: null },
        transmissionSamplerSize: { value: new Vector2() },
        screenSize: { value: new Vector2() },
        normalOffset: { value: 0 },
        distanceOffset: { value: 0 },
        colorCorrection: { value: new Vector3(1, 1, 1) },
        transmissionMode: { value: 2 },
      },
    });
    this.typeSlug = DiamondMaterial.TypeSlug;
    this.assetType = 'material';
    this.__envMap = [];
    this.isDiamondMaterial = true;
    this.color = new Color(1, 1, 1);
    this.envMapIntensity = 1;
    this.envMapRotationOffset = 0;
    this.envMapRotationOffsetX = 0;
    this.envMapRotationOffsetY = 0;
    this.envMapRotationOffsetZ = 0;
    this.transmissionMode = 2;
    this.dispersion = 0.012;
    this.absorptionFactor = 1;
    this.refractiveIndex = 2.4;
    this.squashFactor = 0.98;
    this.geometryFactor = 0.5;
    this.gammaFactor = 1;
    this.boostFactors = new Vector3(0.892, 0.892, 0.98595025);
    this.transmission = 0;
    this.reflectivity = 0.5;
    this.rayBounces = 5;
    this.diamondOrientedEnvMap = 0;
    this.normalsCaptureMap = null;
    this.extraUniformsToUpload = {
      inverseModelMatrix: { value: new Matrix4().identity() },
      radius: { value: 1 },
      centerOffset: { value: new Vector3(0, 0, 0) },
      modelOffsetMatrix: { value: new Matrix4().identity() },
      modelOffsetMatrixInv: { value: new Matrix4().identity() },
    };
    this.envMapIndex = 0;
    this.setDirty = this.setDirty.bind(this);
    this.userData.setDirty = (event) => {
      console.warn('WebGi DiamondMaterial: userData.setDirty is deprecated. Use setDirty instead.');
      this.setDirty(event);
    };
    this.userData.separateEnvMapIntensity = true;
    if (parameters) this.setValues(parameters);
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
    shader.vertexShader = shader.vertexShader.replaceAll('#glMarker', '// ');
    super.onBeforeCompile(shader, renderer);
  }

  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this.materialExtensions);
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
    this.uniforms.envMapRotation.value = (this.envMap?.rotation || 0) + this.envMapRotationOffset;
    this.uniforms.envMapRotationQuat.value.setFromEuler(new Euler(this.envMapRotationOffsetX, this.envMapRotationOffsetY, this.envMapRotationOffsetZ));
    const baseRenderer = renderer.baseRenderer;
    if (baseRenderer) this.uniforms.screenSize.value.copy(baseRenderer.renderSize);
    if (object?.matrixWorld) this.extraUniformsToUpload.inverseModelMatrix.value.copy(object.matrixWorld).invert();
    const offsets = geometry?.userData?.normalsCaptureOffsets;
    if (offsets) {
      this.extraUniformsToUpload.centerOffset.value.fromArray(offsets.centerOffset);
      this.extraUniformsToUpload.modelOffsetMatrix.value.fromArray(offsets.offsetMatrix).premultiply(object.matrixWorld);
      this.extraUniformsToUpload.modelOffsetMatrixInv.value.copy(this.extraUniformsToUpload.modelOffsetMatrix.value).invert();
      this.extraUniformsToUpload.radius.value = offsets.radius;
    }
    const normalMap = geometry?.userData?._normalsCaptureMap?.texture;
    if (this.normalsCaptureMap !== normalMap) this.normalsCaptureMap = normalMap;
    this.uniforms.transmissionMode.value = this.transmissionMode;
    this.dispatchEvent({ type: 'beforeRender', renderer, scene, camera, geometry, object });
  }

  onAfterRender(renderer, scene, camera, geometry, object) {
    super.onAfterRender(renderer, scene, camera, geometry, object);
    if (this.userData.__envIntensity !== undefined) {
      this.envMapIntensity = this.userData.__envIntensity;
      delete this.userData.__envIntensity;
    }
    this.transmissionMode = 2;
    this.dispatchEvent({ type: 'afterRender', renderer, scene, camera, geometry, object });
  }

  setDirty(event) {
    this.needsUpdate = true;
    this.dispatchEvent({ ...event, type: 'materialUpdate', frameFade: event?.last });
    if (event?.last !== false) this._uiConfig?.uiRefresh?.('postFrame', true, 1);
  }

  set envMaps(value) {
    this.__envMap = value;
    this.refreshEnvUniform();
  }

  get envMap() {
    return this.__envMap[this.envMapIndex] ?? this.__envMap[0] ?? null;
  }

  set envMap(_value) {
    console.error('Setting separate envmap for individual diamond material not supported yet.');
  }

  refreshEnvUniform() {
    this.uniforms.envMap.value = this.envMap;
    this.defines.ENV_MAP_TYPE = this.uniforms.envMap.value?.isCubeTexture ? 0 : 1;
    this.needsUpdate = true;
  }

  get uiConfig() {
    this._uiConfig ??= { type: 'folder', label: 'Diamond Material', expanded: true, children: [], limitedUi: true };
    return this._uiConfig;
  }

  toJSON(meta, clean = false) {
    const json = {
      metadata: { version: 4.6001, type: 'DiamondMaterial', generator: 'DiamondMaterial.toJSON' },
      name: this.name,
      uuid: this.uuid,
      color: this.color.getHex(),
      envMapIntensity: this.envMapIntensity,
      envMapIndex: this.envMapIndex,
      envMapRotationOffset: this.envMapRotationOffset,
      dispersion: this.dispersion,
      squashFactor: this.squashFactor,
      geometryFactor: this.geometryFactor,
      gammaFactor: this.gammaFactor,
      absorptionFactor: this.absorptionFactor,
      reflectivity: this.reflectivity,
      refractiveIndex: this.refractiveIndex,
      rayBounces: this.rayBounces,
      diamondOrientedEnvMap: this.diamondOrientedEnvMap,
      boostFactors: { x: this.boostFactors.x, y: this.boostFactors.y, z: this.boostFactors.z, isVector3: true },
      transmission: this.transmission,
      isDiamondMaterialParameters: true,
      userData: {},
      type: DiamondMaterial.TYPE,
    };
    const userData = { ...this.userData };
    if (clean) {
      for (const [key, value] of Object.entries(userData)) {
        if (!value || typeof value === 'function' || value.isObject3D || value.isTexture || value.isMaterial || value.assetType != null || key.startsWith('_') || key === 'gltfExtensions' || (key !== 'uuid' && iMaterialIgnoredUserData.includes(key))) delete userData[key];
      }
    }
    copyMaterialUserData(json.userData, userData);
    json.userData.uuid = this.userData.uuid;
    if (json.userData.gltfExtensions) delete json.userData.gltfExtensions;
    json.userData = serializeObject(json.userData, false, meta);
    return cleanUndefined(json);
  }

  copyProps(source, force = false, cleanUserData = true) {
    if (!(force || source.isDiamondMaterialParameters || source.isDiamondMaterial || source.isDiamond || source.type === DiamondMaterial.TYPE)) {
      console.warn('WebGi DiamondMaterial: Material type is not supported', source);
      return this;
    }
    const props = copyProps(source, {}, Object.keys(diamondMaterialPropList));
    const userData = props.userData;
    delete props.userData;
    this.setValues(props);
    if (cleanUserData) {
      const kept = {};
      for (const key of iMaterialIgnoredUserData) if (this.userData[key] !== undefined) kept[key] = this.userData[key];
      this.userData = kept;
    }
    copyMaterialUserData(this.userData, userData);
    this.setDirty();
    return this;
  }

  fromJSON(json, _meta, force = false) {
    return this.copyProps(json, force);
  }
}
