import {
  Color,
  EquirectangularReflectionMapping,
  LinearMipmapLinearFilter,
  Matrix4,
  Vector3,
} from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { DiamondMaterial } from '../materials/diamond-material.js';
import { MeshStandardMaterial2 } from '../materials/mesh-materials.js';
import { copyMaterialUserData } from '../materials/material-utils.js';
import { computeEigenVectors, CubeNormalsCaptureHelper } from '../generated/remaining-stubs.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { ThreeMaterialLoader } from '../assets/asset-io.js';
import { PickingPlugin } from './plugin-stubs.js';
import { autoGPUInstanceMeshes } from '../rendering/base-renderer.js';

let _ktStore = {};
function kt(key) {
  try { return localStorage.getItem(key); } catch { return _ktStore[key] ?? null; }
}

const diamondMaterialGLTFExportExtension = {
  name: 'WEBGI_materials_diamond',
  exportMaterial: (material) => {
    if (!material?.isDiamondMaterial) return null;
    return { isDiamond: true };
  },
};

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

  get envMapRotation() { return this.envMap?.rotation ?? 0; }
  set envMapRotation(rotation) {
    for (const envMap of [this.envMap, this.envMap2, this.envMap3]) if (envMap) { envMap.rotation = rotation; this._viewer?.scene?.setDirty?.(); }
  }

  _cloneEnvMap(source) {
    if (!source) return null;
    const saved = source.userData;
    source.userData = {};
    const cloned = source.clone();
    source.userData = saved;
    cloned.mapping = EquirectangularReflectionMapping;
    return cloned;
  }

  refreshEnvMaps() {
    if (!this._viewer) return;
    const envMaps = this.getEnvMaps();
    for (const envMap of envMaps) if (envMap) { envMap.generateMipmaps = true; envMap.minFilter = LinearMipmapLinearFilter; envMap.needsUpdate = true; }
    const materials = this._viewer.getPlugin(AssetManagerPlugin)?.materials?.getMaterialsOfType(DiamondMaterial.TypeSlug) || [];
    for (const material of materials) if (material) material.envMaps = envMaps;
    this._viewer?.scene?.setDirty?.();
  }

  constructor() {
    super();
    this.offsetCache = {};
    this.enabled = true;
    this.envMap = null;
    this.envMap2 = null;
    this.envMap3 = null;
    this.forceSceneEnvMap = false;
    this.getEnvMaps = () => {
      if (!this.forceSceneEnvMap && this.envMap) return [this.envMap, this.envMap2, this.envMap3];
      const sceneEnv = this._viewer?.scene?.environment ?? null;
      const gemPlugin = this._viewer?.getPluginByType?.('GemRefractionPlugin');
      if (gemPlugin && !gemPlugin.hasInclusionMaterials) return [sceneEnv, sceneEnv, sceneEnv];
      if (sceneEnv) {
        if (this._clonedEnv) {
          if (sceneEnv.uuid !== this._oldId) { this._clonedEnv.dispose(); this._clonedEnv = this._cloneEnvMap(sceneEnv); this._oldId = sceneEnv.uuid; }
        } else { this._clonedEnv = this._cloneEnvMap(sceneEnv); this._oldId = sceneEnv.uuid; }
      }
      return [this._clonedEnv, this._clonedEnv, this._clonedEnv];
    };
    this._modelProcessor = {
      forAssetType: 'model',
      processAsync: async (modelAsset, _ctx) => {
        const pendingMaterials = [];
        const meshByMaterial = new Map();
        const root = modelAsset.modelObject ?? modelAsset;
        root.traverse?.((node) => {
          const meshExt = node.userData?.gltfExtensions?.[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
          if (meshExt && node.geometry) { this.prepareDiamondMesh(node, meshExt); delete node.userData.gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION]; }
          if (node.material) {
            if (!node.material.materialObject) node.material.materialObject = node.material;
            const matExt = node.material.userData?.gltfExtensions?.[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
            if (matExt) {
              if (!pendingMaterials.includes(node.material)) pendingMaterials.push(node.material);
              const list = meshByMaterial.get(node.material) ?? [];
              list.push(node);
              meshByMaterial.set(node.material, list);
            }
          }
        });
        pendingMaterials.forEach((material) => {
          const ext = material.userData.gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
          if (ext) {
            const generated = this._convertToDiamondMaterial(material, ext, false);
            if (generated) {
              for (const mesh of meshByMaterial.get(material) ?? []) {
                if (mesh.setMaterial) mesh.setMaterial(generated);
                else mesh.material = generated.materialObject || generated;
                this.prepareDiamondMesh(mesh, ext);
              }
            }
          }
        });
        return modelAsset;
      },
    };
    this.uiConfig = {
      type: 'folder', label: 'Diamonds',
      children: [
        { type: 'checkbox', label: 'Use Scene Environment', property: [this, 'forceSceneEnvironment'], limitedUi: true },
        { type: 'image', label: 'Environment', hidden: () => this.forceSceneEnvMap, property: [this, 'envMap'], limitedUi: true },
        { type: 'slider', bounds: [0, 2 * Math.PI], hidden: () => this.forceSceneEnvMap, label: 'Env Rotation', property: [this, 'envMapRotation'], limitedUi: true },
        { type: 'image', label: 'Environment 2', hidden: () => this.forceSceneEnvMap, property: [this, 'envMap2'] },
        { type: 'image', label: 'Environment 3', hidden: () => this.forceSceneEnvMap, property: [this, 'envMap3'] },
        {
          type: 'button', label: 'Make Diamond',
          hidden: () => { const m = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject()?.material; return Array.isArray(m) || m?.typeSlug !== MeshStandardMaterial2.TypeSlug; },
          value: async () => {
            const obj = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject();
            if (!obj?.material) return;
            const cacheKey = await this._viewer?.prompt?.('Cache key: Enter optional cache key unique to the diamond shape.', '', false);
            const sizeInput = (await this._viewer?.prompt?.('Cache size: Enter size of the cache [64-1024]', '512', false) || '512').toLowerCase();
            const normalMapPrecision = sizeInput.endsWith('high') ? 'high' : sizeInput.endsWith('low') ? 'low' : 'medium';
            let normalMapRes = parseInt(sizeInput);
            if (!isFinite(normalMapRes)) normalMapRes = 512;
            if (normalMapRes < 64) normalMapRes = 64;
            const params = { cacheKey: cacheKey || undefined, normalMapRes, normalMapPrecision };
            (obj.material.userData?.__appliedMeshes?.size > 1 && await this._viewer?.confirm?.('Convert all: Apply diamond material to all the meshes with the same material?'))
              ? this.makeDiamond(obj.material, params, {}) : this.makeDiamondMesh(obj, params, {});
            this.refreshUi();
          },
          limitedUi: true,
        },
        {
          type: 'button', label: 'Make Standard',
          hidden: () => { const m = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject()?.material; return Array.isArray(m) || m?.typeSlug !== DiamondMaterial.TypeSlug; },
          value: async () => {
            const obj = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject();
            const mat = obj?.material;
            if (!mat) return;
            const baseUuid = mat.userData.__baseMaterial;
            let stdMat = this._viewer?.getManager?.()?.materials?.findMaterial(baseUuid);
            if (!stdMat || stdMat.isDiamondMaterial) stdMat = this._viewer?.createPhysicalMaterial?.({ color: mat.color }) ?? null;
            if (stdMat) {
              const targets = mat.userData.__appliedMeshes.size > 1 && await this._viewer?.confirm?.('Convert all with this material?')
                ? Array.from(mat.userData.__appliedMeshes) : [obj];
              for (const mesh of targets) { mesh?.setMaterial?.(stdMat); this.unprepareDiamondMesh(mesh); }
            }
            this.refreshUi();
          },
          limitedUi: true,
        },
        {
          type: 'button', label: 'Auto Instance Diamonds (dev)',
          hidden: () => { const m = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject()?.material; return Array.isArray(m) || m?.typeSlug !== DiamondMaterial.TypeSlug || (m?.userData.__appliedMeshes?.size ?? 0) < 2; },
          value: async () => { const obj = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject(); if (obj) { const m = obj.material; if (m && !Array.isArray(m)) autoGPUInstanceMeshes(m); } },
        },
        { type: 'button', label: 'Clear Cache', value: () => { this.disposeAllCacheMaps(); } },
      ],
    };
    this.refreshEnvMaps = this.refreshEnvMaps.bind(this);
    this.refreshUi = this.refreshUi.bind(this);
  }

  refreshUi() {
    this._viewer?.setDirty?.();
    this.uiConfig?.uiRefresh?.('postFrame', true);
  }

  async onAdded(viewer) {
    this._normalCapture = new CubeNormalsCaptureHelper(viewer.renderer);
    this.offsetCache = {};
    viewer.scene?.addEventListener?.('materialChanged', (event) => {
      if (!event.material?.isDiamondMaterial) return;
      const mat = event.material;
      const mesh = event.mesh || event.object;
      if (mesh?.geometry && !this._normalCapture?.hasCapturedNormalMap?.(mesh.geometry) && mesh.isMesh && !mesh.isLine && mesh.visible) {
        const ext = mat?.userData?.gltfExtensions?.[DiamondPlugin.DIAMOND_GLTF_EXTENSION] ?? {};
        if (ext.cacheKey === undefined && !mesh.userData._diamondCacheKey && mat?.name) ext.cacheKey = mat.name;
        this.prepareDiamondMesh(mesh, ext);
      }
      if (mat) mat.envMaps = this.getEnvMaps();
    });
    viewer.scene?.addEventListener?.('environmentChanged', this.refreshEnvMaps);
    const assetPlugin = viewer.getPlugin(AssetManagerPlugin);
    assetPlugin?.importer?.processors?.add?.('model', this._modelProcessor);
    viewer.getPlugin(PickingPlugin)?.addEventListener?.('selectedObjectChanged', this.refreshUi);
    assetPlugin?.importer?.Importers?.find?.((imp) => imp.cls === ThreeMaterialLoader)?.ext?.push?.(DiamondMaterial.TypeSlug);
    assetPlugin?.exporter?.getExporter?.('gltf', 'glb')?.extensions?.push?.(diamondMaterialGLTFExportExtension);
    assetPlugin?.materials?.registerMaterialTemplate?.({
      name: 'diamond',
      materialType: DiamondMaterial.TYPE,
      isDiamondMaterialParameters: true,
      generator: (manager, params) => {
        const legacyColor = !params?.metadata || !params.isDiamondMaterialParameters || params.metadata.version <= 4.5;
        const savedColor = params?.color;
        if (legacyColor && typeof params?.color === 'number') params.color = new Color().setHex(params.color).getHex();
        const diamondMat = new DiamondMaterial(manager);
        diamondMat.envMaps = this.getEnvMaps();
        if (params && !params.isMeshStandardMaterial && !params.isMeshPhysicalMaterial) diamondMat.copyProps(params);
        params.color = savedColor;
        return diamondMat;
      },
    });
    await super.onAdded(viewer);
  }

  async onRemove(viewer) {
    this._normalCapture?.dispose?.();
    this._normalCapture = undefined;
    this.offsetCache = {};
    viewer.getPlugin(AssetManagerPlugin)?.importer?.processors?.remove?.('model', this._modelProcessor);
    viewer.getPlugin(PickingPlugin)?.removeEventListener?.('selectedObjectChanged', this.refreshUi);
    await super.onRemove(viewer);
  }

  unprepareDiamondMesh(mesh) {
    if (!mesh?.userData) return;
    delete mesh.userData._diamondCacheKey;
    delete mesh.userData._diamondNormalMapRes;
    delete mesh.userData._diamondNormalMapPrecision;
    if (mesh.geometry) { this._removeOffsets(mesh.geometry); this._normalCapture?.removeNormalMap?.(mesh.geometry); }
  }

  prepareDiamondMesh(mesh, { cacheKey, normalMapRes, normalMapPrecision } = {}) {
    this.use();
    mesh.userData ||= {};
    mesh.userData._diamondCacheKey = cacheKey ?? mesh.userData._diamondCacheKey;
    mesh.userData._diamondNormalMapRes = normalMapRes ?? mesh.userData._diamondNormalMapRes;
    mesh.userData._diamondNormalMapPrecision = normalMapPrecision ?? mesh.userData._diamondNormalMapPrecision;
    cacheKey = cacheKey && cacheKey.length > 0
      ? cacheKey.includes(';' + mesh.geometry.uuid) ? cacheKey : cacheKey + ';' + mesh.geometry.uuid
      : mesh.geometry.uuid;
    this._computeOffsets(mesh.geometry, mesh.geometry.uuid);
    this._normalCapture?.captureNormalMap?.(mesh.geometry, cacheKey, normalMapRes, normalMapPrecision, mesh);
  }

  makeDiamond(material, params, gltfParams) {
    Array.from(material?.userData?.__appliedMeshes ?? []).forEach((mesh) => { if (mesh?.isMesh && mesh.geometry) this.prepareDiamondMesh(mesh, params); });
    this._convertToDiamondMaterial(material, gltfParams);
    this._viewer?.setDirty?.();
  }

  makeDiamondMesh(meshObj, params, gltfParams) {
    if (!meshObj?.modelObject?.isMesh || !meshObj.geometry || !meshObj.setMaterial) return;
    this.prepareDiamondMesh(meshObj.modelObject, params);
    const src = Array.isArray(meshObj.material) ? meshObj.material[0] : meshObj.material;
    const diamond = this._convertToDiamondMaterial(src, gltfParams, false);
    meshObj.setMaterial(diamond);
  }

  _convertToDiamondMaterial(material, params = { isDiamond: true }, applyToMeshes = true) {
    let diamondParams = { ...(params ?? {}) };
    if (diamondParams.isDiamond || diamondParams.isDiamondMaterialParameters) {
      if (Array.isArray(diamondParams.boostFactors)) diamondParams.boostFactors = new Vector3().fromArray(diamondParams.boostFactors);
    } else {
      diamondParams = { isDiamondMaterialParameters: true };
    }
    diamondParams.color = diamondParams.color ?? material?.color ?? new Color(1, 1, 1);
    diamondParams.name = diamondParams.name ?? material?.name ?? 'diamond';
    const generated = this._viewer?.getManager?.()?.materials?.generateFromTemplate?.('diamond', diamondParams);
    if (generated && material && !material.isDiamondMaterial) {
      copyMaterialUserData(generated.userData, material.userData);
      generated.userData.__baseMaterial = material.uuid;
    }
    if (applyToMeshes) {
      const setMat = (mesh) => mesh.setMaterial ?? ((mat) => { mesh.material = mat.materialObject; });
      Array.from(material?.userData?.__appliedMeshes ?? []).forEach((mesh) => { setMat(mesh)(generated); this.prepareDiamondMesh(mesh, params); });
    }
    return generated;
  }

  _computeOffsets(geometry, uuid, forceRecompute = false) {
    if (geometry.userData?.normalsCaptureOffsets) {
      if (kt('recomputeOffsets') === null) return geometry.userData.normalsCaptureOffsets;
      console.warn('WebGi DiamondPlugin: recomputeOffsets', geometry.userData.normalsCaptureOffsets);
    }
    let savedMorph;
    if (geometry.morphAttributes?.position) { savedMorph = geometry.morphAttributes; geometry.morphAttributes = {}; }
    geometry.computeBoundingBox();
    const center = geometry.boundingBox?.getCenter(new Vector3()).toArray() ?? [0, 0, 0];
    const offsetMatrix = computeEigenVectors(geometry).toArray();
    const offsetMatrixInv = new Matrix4().fromArray(offsetMatrix).invert().toArray();
    const centerOffset = new Vector3().fromArray(center).applyMatrix4(new Matrix4().fromArray(offsetMatrix).invert()).toArray();
    const offsets = { center, offsetMatrix, offsetMatrixInv, radius: 1, centerOffset };
    geometry.userData.normalsCaptureOffsets = offsets;
    if (savedMorph) { geometry.morphAttributes = savedMorph; geometry.computeBoundingBox(); }
    if (kt('recomputeOffsets') !== null) console.warn('WebGi DiamondPlugin: recomputeOffsets', offsets);
    return offsets;
  }

  _removeOffsets(geometry) { delete geometry.userData?.normalsCaptureOffsets; }

  getAllCacheMaps() {
    const maps = new Set();
    this._viewer?.scene?.modelObject?.traverse?.((node) => { if (node.geometry?.userData._normalsCaptureMap) maps.add(node.geometry.userData._normalsCaptureMap); });
    return [...maps];
  }

  disposeCacheMap(cacheMap) { this._normalCapture?.disposeTarget?.(cacheMap); }
  disposeAllCacheMaps() { this._normalCapture?.disposeAllTargets?.(); }
}

function updateBit(value, bit, set) {
  return set ? value | (1 << bit) : value & ~(1 << bit);
}

function addGemInclusions(material) {
  const ud = material?.userData;
  if (!ud) return false;
  ud._gemInclusions ||= {};
  const gi = ud._gemInclusions;
  gi.hasInclusions = true;
  gi.blurRadius ??= 0;
  gi.clampFlag ??= false;
  gi.useInclusion ??= false;
  gi.surfaceScale ??= 1;
  gi.bumpScale ??= 1;
  gi.normalScale ??= 1;
  gi.inclusionScale ??= 1;
  gi.variableBlur ??= 0;
  gi.variableParam1 ??= 5;
  gi.variableParam2 ??= 5;
  gi.variableParam3 ??= 5;
  gi.surfaceRoughness ??= 0;
  gi._inclusionMap ??= null;
  gi._roughnessMap ??= null;
  gi._normalMap ??= null;
  gi._inclusionNormalMap ??= null;
  gi._incRoughnessMap ??= null;
  if (material.isMaterial) material.needsUpdate = true;
  return true;
}

function updateMapProps(tex) {
  if (!tex) return;
  tex.minFilter = 1006;
  tex.magFilter = 9729;
  tex.wrapS = 10497;
  tex.wrapT = 10497;
  tex.needsUpdate = true;
}

export class GemRefractionPlugin extends AViewerPlugin {
  static PluginType = 'GemRefractionPlugin';
  static GEM_INCLUSIONS_GLTF_EXTENSION = 'WEBGI_materials_geminclusions';

  constructor(enabled = true) {
    super();
    this.passId = 'gemRefractionBuffer';
    this._beforeFilters = ['render'];
    this._afterFilters = ['gbuffer'];
    this._requiredFilters = ['render'];
    this.dependencies = [DiamondPlugin];
    this.hasInclusionMaterials = false;
    this.enabled = enabled;
    this._defines = { ROUGHNESS_MAP: 0, INCLUSION_MAP: 0, NORMAL_MAP: 0, MAP: 0 };
    this._uniforms = {
      blurRadius: { value: 0 },
      surfaceRoughness: { value: 0 },
      clampFlag: { value: false },
      useInclusion: { value: false },
      scaleParams: { value: new Color(1, 1, 1, 1) },
      noiseParams: { value: new Color(1, 1, 1, 1) },
      tIncRouhnessMap: { value: null },
      tInclusionMap: { value: null },
      tRoughnessMap: { value: null },
      tBumpMap: { value: null },
      tInclusionNormalMap: { value: null },
      refractionSamplerMap: { value: null },
    };
    this.setDirty = () => { this._viewer?.setDirty?.(); };
    this.materialExtension = {
      parsFragmentSnippet: (_renderer, material) => {
        return this.enabled && material?.materialObject?.userData?._gemInclusions?.hasInclusions ? '\n        ' : '';
      },
      shaderExtender: (shader, material, _renderer) => {
        if (!this.enabled || !(material?.materialObject?.userData?._gemInclusions?.hasInclusions)) return;
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker diamondFragFlag', '#glMarker diamondFragFlag');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker inclusionsColorNormalTag', '');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker inclusionsTag2', '');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker inclusionsTag3', '');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker modRougnessTag1', '');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker modRougnessTag2', '');
        shader.fragmentShader = shader.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor = LinearToRGBM16_1( gl_FragColor );');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker volumeRoughnessLodTag1', '');
        shader.fragmentShader = shader.fragmentShader.replace('#glMarker volumeRoughnessLodTag2', '');
      },
      onObjectRender: (_renderer, material) => {
        const ud = material?.materialObject?.userData?._gemInclusions;
        if (!ud?.hasInclusions) return;
        this._uniforms.blurRadius.value = ud.blurRadius;
        this._uniforms.clampFlag.value = ud.clampFlag;
        this._uniforms.useInclusion.value = ud.useInclusion;
        this._uniforms.scaleParams.value.x = ud.surfaceScale;
        this._uniforms.scaleParams.value.y = ud.bumpScale;
        this._uniforms.scaleParams.value.z = ud.normalScale;
        this._uniforms.scaleParams.value.w = ud.inclusionScale;
        this._uniforms.noiseParams.value.x = ud.variableBlur;
        this._uniforms.noiseParams.value.y = 1289 * ud.variableParam1;
        this._uniforms.noiseParams.value.z = 1289 * ud.variableParam2;
        this._uniforms.noiseParams.value.w = 34 * ud.variableParam3;
        this._uniforms.tInclusionMap.value = ud._inclusionMap;
        this._uniforms.tRoughnessMap.value = ud._roughnessMap;
        this._uniforms.surfaceRoughness.value = ud.surfaceRoughness;
        this._uniforms.tInclusionNormalMap.value = ud._inclusionNormalMap;
        this._uniforms.tBumpMap.value = ud._normalMap;
        this._uniforms.tIncRouhnessMap.value = ud._incRoughnessMap;
        const updateDefine = (key, val) => { if (material.materialObject.defines[key] !== val) { material.materialObject.defines[key] = val; material.materialObject.needsUpdate = true; } };
        updateDefine('ROUGHNESS_MAP', ud._roughnessMap ? 1 : 0);
        updateDefine('INCLUSION_MAP', ud._inclusionMap ? 1 : 0);
        updateDefine('NORMAL_MAP', ud._normalMap ? 1 : 0);
        updateDefine('INCLUSION_NORMAL_MAP', ud._inclusionNormalMap ? 1 : 0);
        updateDefine('INC_ROUGHNESS_MAP', ud._incRoughnessMap ? 1 : 0);
      },
      extraUniforms: { ...this._uniforms },
      computeCacheKey: (material) => (this.enabled ? '1' : '0') + (material?.materialObject?.userData?._gemInclusions?.hasInclusions ? '1' : '0'),
      isCompatible: (material) => material.isDiamondMaterial,
      updaters: () => [],
      getUiConfig: (material) => {
        const viewer = this._viewer;
        const config = {
          type: 'folder', label: 'Inclusions',
          children: [
            {
              type: 'checkbox', label: 'Enabled',
              get value() { return material?.materialObject?.userData?._gemInclusions?.hasInclusions || false; },
              set value(v) {
                const has = material?.materialObject?.userData?._gemInclusions?.hasInclusions;
                if (v !== has) {
                  if (v) addGemInclusions(material.materialObject) || viewer?.alert?.('Cannot add Gem inclusions.');
                  else if (material.materialObject.userData._gemInclusions) { material.materialObject.userData._gemInclusions.hasInclusions = false; material.materialObject.needsUpdate = true; }
                  config.uiRefresh?.('postFrame', true);
                }
              },
              onChange: this.setDirty,
            },
            ...[
              { key: 'variableBlur', label: 'VariableBlur', bounds: [0, 1] },
              { key: 'variableParam2', label: 'VariableParam1', bounds: [0, 10], step: 0.01 },
              { key: 'variableParam3', label: 'VariableParam2', bounds: [0, 10], step: 0.01 },
              { key: 'blurRadius', label: 'blurRadius', bounds: [0, 1] },
              { key: 'surfaceScale', label: 'SurfaceScale', bounds: [0, 10] },
              { key: 'bumpScale', label: 'BumpScale', bounds: [0, 10] },
              { key: 'inclusionScale', label: 'InclusionScale', bounds: [0, 10] },
              { key: 'normalScale', label: 'IncNormalScale', bounds: [0, 10] },
              { key: 'surfaceRoughness', label: 'Surface Roughness', bounds: [0, 1] },
            ].map(({ key, label, bounds, step }) => ({
              type: 'slider', bounds: bounds, stepSize: step ?? 0.01, label,
              hidden: () => !material?.materialObject?.userData?._gemInclusions?.hasInclusions,
              property: [material?.materialObject?.userData?._gemInclusions, key],
              onChange: this.setDirty,
            })),
            ...[
              { key: 'clampFlag', label: 'ClampHDR' },
              { key: 'useColorFlakes', label: 'Colored Flakes' },
            ].map(({ key, label }) => ({
              type: 'checkbox', label,
              hidden: () => !material?.materialObject?.userData?._gemInclusions?.hasInclusions,
              property: [material?.materialObject?.userData?._gemInclusions, key],
              onChange: this.setDirty,
            })),
            ...['_incRoughnessMap', '_inclusionMap', '_roughnessMap', '_normalMap', '_inclusionNormalMap'].map((key) => ({
              type: 'image', label: key.replace('_', ''),
              hidden: () => !material?.materialObject?.userData?._gemInclusions?.hasInclusions,
              property: [material?.materialObject?.userData?._gemInclusions, key],
              onChange: () => { material.materialObject.needsUpdate = true; const tex = material.materialObject.userData._gemInclusions[key]; if (tex) updateMapProps(tex); this.setDirty(); },
            })),
          ],
        };
        return config;
      },
    };
    this.updateGBuffer = this.updateGBuffer.bind(this);
    this._loaderCreate = this._loaderCreate.bind(this);
  }

  _loaderCreate({ loader }) {
    if (loader?.isGLTFLoader2) loader.register?.((loaderObj) => new (class {})(loaderObj));
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    const assetPlugin = viewer.getPlugin(AssetManagerPlugin);
    assetPlugin?.materials?.registerMaterialExtension?.(this.materialExtension);
    assetPlugin?.importer?.addEventListener?.('loaderCreate', this._loaderCreate);
    assetPlugin?.exporter?.getExporter?.('gltf', 'glb')?.extensions?.push?.({
      name: GemRefractionPlugin.GEM_INCLUSIONS_GLTF_EXTENSION,
      exportMaterial: () => null,
    });
  }

  async onRemove(viewer) {
    viewer.getPlugin(AssetManagerPlugin)?.materials?.unregisterMaterialExtension?.(this.materialExtension);
    viewer.getPlugin(AssetManagerPlugin)?.importer?.removeEventListener?.('loaderCreate', this._loaderCreate);
    await super.onRemove(viewer);
  }

  updateGBuffer(object, target) {
    if (object.material?.isDiamondMaterial) target.w = updateBit(target.w, 4, 0);
    else target.w = updateBit(target.w, 4, 1);
  }

  addGemInclusions(material) {
    return addGemInclusions(material?.materialObject);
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
