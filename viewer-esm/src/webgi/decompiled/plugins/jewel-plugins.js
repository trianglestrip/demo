import { Color } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { DiamondMaterial } from '../materials/diamond-material.js';

export class BaseIJewel3DKeyPlugin extends AViewerPlugin {
  constructor() {
    super();
    this._checking = 0;
    this._licenseInUse = false;
    this._autoKey = true;
    this._errMessage = 'iJewel3D evaluation runtime.';
  }

  setKey(_key) {
    this._checking = Date.now();
    this._checkPromise = Promise.resolve(true).then(() => { this._checkPromise = undefined; });
  }

  use() {
    if (!this._licenseInUse) {
      this._licenseInUse = true;
      if (this._autoKey && !this._checking) this.setKey('auto');
    }
  }

  unuse() {}
}

export class DiamondPlugin extends BaseIJewel3DKeyPlugin {
  static PluginType = 'Diamond';
  static DIAMOND_GLTF_EXTENSION = 'WEBGI_materials_diamond';

  constructor() {
    super();
    this.enabled = true;
    this.envMap = null;
    this.envMap2 = null;
    this.envMap3 = null;
    this.forceSceneEnvMap = false;
    this.offsetCache = {};
    this.refreshEnvMaps = this.refreshEnvMaps.bind(this);
  }

  get envMapRotation() { return this.envMap?.rotation ?? 0; }
  set envMapRotation(rotation) {
    for (const envMap of [this.envMap, this.envMap2, this.envMap3]) if (envMap) envMap.rotation = rotation;
    this._viewer?.scene?.setDirty?.();
  }

  getEnvMaps() {
    if (!this.forceSceneEnvMap && this.envMap) return [this.envMap, this.envMap2, this.envMap3];
    const sceneEnv = this._viewer?.scene?.environment ?? null;
    return [sceneEnv, sceneEnv, sceneEnv];
  }

  refreshEnvMaps() {
    const envMaps = this.getEnvMaps();
    for (const envMap of envMaps) {
      if (!envMap) continue;
      envMap.generateMipmaps = true;
      envMap.needsUpdate = true;
    }
    const materials = this._viewer?.getPluginByType?.('AssetManager')?.materials?.getMaterialsOfType?.(DiamondMaterial.TypeSlug) || [];
    for (const material of materials) if (material) material.envMaps = envMaps;
    this._viewer?.scene?.setDirty?.();
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.scene?.addEventListener?.('environmentChanged', this.refreshEnvMaps);
    viewer.getPluginByType?.('AssetManager')?.materials?.registerMaterialTemplate?.({
      name: 'diamond',
      materialType: DiamondMaterial.TYPE,
      isDiamondMaterialParameters: true,
      generator: (_manager, params = {}) => {
        const material = new DiamondMaterial(params);
        material.envMaps = this.getEnvMaps();
        return material;
      },
    });
  }

  async onRemove(viewer) {
    viewer.scene?.removeEventListener?.('environmentChanged', this.refreshEnvMaps);
    await super.onRemove(viewer);
  }

  prepareDiamondMesh(mesh, { cacheKey, normalMapRes, normalMapPrecision } = {}) {
    this.use();
    mesh.userData ||= {};
    mesh.userData._diamondCacheKey = cacheKey ?? mesh.userData._diamondCacheKey;
    mesh.userData._diamondNormalMapRes = normalMapRes ?? mesh.userData._diamondNormalMapRes;
    mesh.userData._diamondNormalMapPrecision = normalMapPrecision ?? mesh.userData._diamondNormalMapPrecision;
    if (mesh.geometry) this._computeOffsets(mesh.geometry);
  }

  unprepareDiamondMesh(mesh) {
    if (!mesh?.userData) return;
    delete mesh.userData._diamondCacheKey;
    delete mesh.userData._diamondNormalMapRes;
    delete mesh.userData._diamondNormalMapPrecision;
    if (mesh.geometry) this._removeOffsets(mesh.geometry);
  }

  makeDiamond(material, params, gltfParams) {
    Array.from(material?.userData?.__appliedMeshes ?? []).forEach((mesh) => {
      if (mesh?.isMesh && mesh.geometry) this.prepareDiamondMesh(mesh, params);
    });
    const generated = this._convertToDiamondMaterial(material, gltfParams);
    this._viewer?.setDirty?.();
    return generated;
  }

  makeDiamondMesh(meshObj, params, gltfParams) {
    const mesh = meshObj.modelObject ?? meshObj;
    if (!mesh?.isMesh || !mesh.geometry) return undefined;
    this.prepareDiamondMesh(mesh, params);
    const source = Array.isArray(meshObj.material) ? meshObj.material[0] : meshObj.material ?? mesh.material;
    const diamond = this._convertToDiamondMaterial(source, gltfParams, false);
    meshObj.setMaterial?.(diamond);
    if (!meshObj.setMaterial) mesh.material = diamond.materialObject;
    return diamond;
  }

  _convertToDiamondMaterial(material, params = { isDiamond: true }, applyToMeshes = true) {
    const diamondParams = params?.isDiamond || params?.isDiamondMaterialParameters ? { ...params } : { isDiamondMaterialParameters: true };
    diamondParams.color ??= material?.color ?? new Color(1, 1, 1);
    diamondParams.name ??= material?.name ?? 'diamond';
    const manager = this._viewer?.getManager?.()?.materials ?? this._viewer?.getPluginByType?.('AssetManager')?.materials;
    const generated = manager?.generateFromTemplate?.('diamond', diamondParams) ?? new DiamondMaterial(diamondParams);
    generated.envMaps = this.getEnvMaps();
    if (material?.userData && !material.isDiamondMaterial) generated.userData.__baseMaterial = material.uuid;
    if (applyToMeshes) {
      Array.from(material?.userData?.__appliedMeshes ?? []).forEach((mesh) => {
        mesh?.setMaterial?.(generated);
        if (!mesh?.setMaterial && mesh) mesh.material = generated.materialObject;
        if (mesh) this.prepareDiamondMesh(mesh, params);
      });
    }
    return generated;
  }

  _computeOffsets(geometry) {
    geometry.computeBoundingBox?.();
    const center = geometry.boundingBox?.getCenter?.({ toArray: () => [0, 0, 0] })?.toArray?.() ?? [0, 0, 0];
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    geometry.userData ||= {};
    geometry.userData.normalsCaptureOffsets = { center, offsetMatrix: identity, offsetMatrixInv: identity, radius: 1, centerOffset: center };
    return geometry.userData.normalsCaptureOffsets;
  }

  _removeOffsets(geometry) {
    delete geometry.userData.normalsCaptureOffsets;
  }

  getAllCacheMaps() { return []; }
  disposeCacheMap(cacheMap) { cacheMap?.dispose?.(); }
  disposeAllCacheMaps() {}
}

export class GemRefractionPlugin extends AViewerPlugin {
  static PluginType = 'GemRefractionPlugin';
  static dependencies = [DiamondPlugin];

  constructor() {
    super();
    this.enabled = true;
    this.hasInclusionMaterials = false;
  }
}

export class RainbowDiamondPlugin extends AViewerPlugin {
  static PluginType = 'RainbowDiamondPlugin';

  constructor() {
    super();
    this.enabled = true;
    this.prefix = '';
    this.count = 50;
    this.loops = 1;
    this.color = new Color().setHSL(0, 0.8, 0.5);
  }

  colorItems() {
    const root = this._viewer?.scene?.modelRoot;
    if (!root?.traverse) return;
    const baseHsl = this.color.getHSL({ h: 0, s: 0, l: 0 });
    let total = 0;
    root.traverse((object) => {
      const isDiamond = object.material?.isDiamondMaterial;
      const shouldColor = isDiamond && object.name?.startsWith(this.prefix);
      if (!shouldColor) return;
      let index = object.name.replace(this.prefix, '');
      index = parseFloat(index) / this.count;
      const color = new Color().setHSL((this.loops * index + baseHsl.h) % 1, baseHsl.s, baseHsl.l);
      object.material = object.material.userData.isColoredClone ? object.material : object.material.clone();
      object.material.color.set(color);
      object.material.boostFactors.set(1, 1, 1);
      object.material.userData.isColoredClone = true;
      total += 1;
    });
    console.log('total', total);
    this._viewer?.setDirty?.();
  }
}

export class GemEnvironmentPresetGroup {
  constructor(key = 'envMap') {
    this.key = key;
    this.name = `GemEnvironment${key.split('Map')[1] ?? ''}`;
  }

  async apply(viewer, preset) {
    const texture = Array.isArray(preset) ? preset[0] : preset?.texture ?? preset;
    const diamond = viewer.getPluginByType?.('Diamond');
    if (diamond) diamond[this.key] = texture;
    return texture;
  }
}
