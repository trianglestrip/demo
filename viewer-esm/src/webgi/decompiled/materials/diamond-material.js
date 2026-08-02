import {
  Color,
  DoubleSide,
  Euler,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
} from '../three.js';
import { serializeObject } from '../core/serialization.js';
import { downloadBlob } from '../core/download.js';
import { MaterialExtender } from './material-extender.js';
import { diamond_frag, diamond_vert, cubeNormalFrag, cubeNormalVert } from './diamond-shaders.js';
import { cleanUndefined, copyMaterialUserData, copyProps, diamondMaterialPropList, iMaterialIgnoredUserData } from './material-utils.js';
import { generateUiConfig } from '../ui/presets.js';

export class NormalCaptureMaterial extends ShaderMaterial {
  constructor() {
    super({
      vertexShader: `varying vec3 vNormal;varying vec3 vecPosition;uniform mat4 offsetMatrixInv;uniform vec3 offsetCenter;void main(){vNormal=normalize((offsetMatrixInv*vec4(normal,0.)).xyz);vecPosition=(modelMatrix*offsetMatrixInv*vec4(position-offsetCenter,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*offsetMatrixInv*vec4(position-offsetCenter,1.);}`,
      fragmentShader: `varying vec3 vNormal;varying vec3 vecPosition;uniform float radius;void main(){vec3 color=normalize(vNormal);color=color*0.5+0.5;gl_FragColor=vec4(color.x,color.y,color.z,length(vecPosition)/radius);}`,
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
        color: { value: new Color(1, 1, 1) },
        envMapIntensity: { value: 1 },
        reflectivity: { value: 0.5 },
        transmission: { value: 0 },
        refractiveIndex: { value: 2.17 },
        gammaFactor: { value: 1 },
        boostFactors: { value: new Vector3(0.892, 0.892, 0.98595025) },
        rIndexDelta: { value: 0.0098 },
        absorptionFactor: { value: 1 },
        squashFactor: { value: 0.98 },
        geometryFactor: { value: 0.5 },
        tCubeMapNormals: { value: null },
        thinBaseLayerFactors: { value: new Vector4() },
        thinNoiseLayerFactors: { value: new Vector4() },
        thinColorNoiseParams: { value: new Vector4() },
        thinFilmFactor: { value: 0 },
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
    this.rIndexDelta = 0.0098;
    this.absorptionFactor = 1;
    this.squashFactor = 0.98;
    this.geometryFactor = 0.5;
    this.thinFilmFactor = 0.8;
    this.thinBaseLayerFactors = new Vector4();
    this.thinNoiseLayerFactors = new Vector4();
    this.thinColorNoiseParams = new Vector4();
    this.extraUniformsToUpload = {
      inverseModelMatrix: { value: new Matrix4().identity() },
      radius: { value: 1 },
      centerOffset: { value: new Vector3(0, 0, 0) },
      modelOffsetMatrix: { value: new Matrix4().identity() },
      modelOffsetMatrixInv: { value: new Matrix4().identity() },
      offsetMatrixInv: { value: new Matrix4().identity() },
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
    this.uniforms.color.value.copy(this.color ?? new Color(1, 1, 1));
    this.uniforms.envMapIntensity.value = this.envMapIntensity ?? 1;
    this.uniforms.reflectivity.value = this.reflectivity ?? 0.5;
    this.uniforms.transmission.value = this.transmission ?? 0;
    this.uniforms.refractiveIndex.value = this.refractiveIndex ?? 2.17;
    this.uniforms.gammaFactor.value = this.gammaFactor ?? 1;
    this.uniforms.rIndexDelta.value = this.rIndexDelta ?? 0.0098;
    this.uniforms.absorptionFactor.value = this.absorptionFactor ?? 1;
    this.uniforms.squashFactor.value = this.squashFactor ?? 0.98;
    this.uniforms.geometryFactor.value = this.geometryFactor ?? 0.5;
    if (this.boostFactors) this.uniforms.boostFactors.value.copy(this.boostFactors);
    if (this.normalsCaptureMap) this.uniforms.tCubeMapNormals.value = this.normalsCaptureMap;
    if (this.thinBaseLayerFactors) this.uniforms.thinBaseLayerFactors.value.copy(this.thinBaseLayerFactors);
    if (this.thinNoiseLayerFactors) this.uniforms.thinNoiseLayerFactors.value.copy(this.thinNoiseLayerFactors);
    if (this.thinColorNoiseParams) this.uniforms.thinColorNoiseParams.value.copy(this.thinColorNoiseParams);
    this.uniforms.thinFilmFactor.value = this.thinFilmFactor ?? 0;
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
      this.extraUniformsToUpload.offsetMatrixInv.value.copy(this.extraUniformsToUpload.modelOffsetMatrixInv.value);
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

  clone() {
    return super.clone();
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
    const self = this;
    this._uiConfigChildren ??= [
      { type: 'input', property: [this, 'name'] },
      { type: 'checkbox', property: [this, 'wireframe'] },
      { type: 'dropdown', label: 'Environment', property: [this, 'envMapIndex'], children: [0, 1, 2].map((i) => ({ label: 'env' + (i + 1), value: i })) },
      ...generateUiConfig(this),
      { type: 'input', label: 'Mesh count', get value() { return self.userData?.__appliedMeshes?.size ?? 0; }, set value(v) {}, disabled: true },
      { type: 'input', label: 'uuid', get value() { return self.uuid; }, set value(v) {}, disabled: true },
      { type: 'checkbox', label: 'Render to Depth', hidden: () => this.transmission === 0, get value() { return self.userData?.renderToDepth === true; }, set value(v) { self.userData.renderToDepth = v || undefined; } },
      { type: 'button', label: 'Download .dmat', value: () => { downloadBlob(new Blob([JSON.stringify(serializeObject(this, false), null, 2)], { type: 'application/json' }), 'diamond-material.dmat'); } },
    ];
    this._uiConfig ??= { type: 'folder', label: 'Diamond Material', expanded: true, children: this._uiConfigChildren, limitedUi: true };
    this._uiConfig.children = [...this._uiConfigChildren, ...(this.materialExtensions?.map((ext) => ext.getUiConfig?.(this))?.filter(Boolean) ?? [])];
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
