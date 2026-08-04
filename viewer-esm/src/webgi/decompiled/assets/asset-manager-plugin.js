import { AViewerPlugin } from '../core/plugin-base.js';
import { MaterialManager } from '../materials/material-manager.js';
import { AssetExporter, AssetImporter, Importer } from './asset-io.js';
import { MeshStandardMaterial2 } from '../materials/mesh-materials.js';
import { addGLTFLoader, addGLTFExporter, addRGBELoader, addDracoLoader } from './asset-io.js';

export class AssetManagerPlugin extends AViewerPlugin {
  static PluginType = 'AssetManager';

  constructor(_viewer, _container, options = {}) {
    super();
    this.enabled = true;
    this.options = options;
    this._materials = new MaterialManager();
    this._exporter = new AssetExporter(undefined, options);
  }

  get importer() {
    return this._importer;
  }

  get materials() {
    return this._materials;
  }

  get exporter() {
    return this._exporter;
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    this._viewer = viewer;
    if (!this._importer) {
      this._importer = new AssetImporter(viewer, { debug: !!viewer.getPluginByType?.('debug') });
      addGLTFLoader(this._importer);
      addRGBELoader(this._importer);
      addDracoLoader(this._importer);
    }
    addGLTFExporter(this._exporter);
  }

  async onRemove(viewer) {
    this._importer?.dispose();
    this._importer = undefined;
    await super.onRemove(viewer);
  }

  async addFromPath(path, options = {}) {
    if (!this._importer || !this._viewer) return [];
    const imported = await this._importer.importPath(path, options);
    if (imported) {
      for (const asset of imported) {
        this._viewer.scene.addSceneObject(asset, { ...options, allImported: imported });
      }
      return imported;
    }
    if (path && !path.split('?')[0].endsWith('.vjson')) {
      console.warn('WebGi AssetManager: Unable to import', path, imported);
    }
    return [];
  }

  async addAssetSingle(asset, options = {}) {
    if (!asset) return;
    const imported = typeof asset === 'string'
      ? await this.addFromPath(asset, options)
      : await this._importer?.importAsset?.(asset, options);
    return Array.isArray(imported) ? imported[0] : imported;
  }

  addProcessedAssets(processed, options = {}) {
    return processed.map((asset) => this._viewer?.scene.addSceneObject(asset, { ...options, allImported: processed }));
  }

  async addImported(object, options = {}) {
    return this._importer?.processImported(object, options).then((processed) => {
      this.addProcessedAssets(processed, options);
      return processed;
    });
  }

  async addImportedSingle(object, options = {}) {
    return this.addImported(object, options).then((processed) => processed?.[0]);
  }

  applyViewerConfig(config = {}, resources) {
    const viewer = this._viewer;
    if (!viewer) return this;
    const sceneCfg = config.scene || {};
    const configResources = resources || config.resources || {};
    const defaultCamera = sceneCfg.defaultCamera;
    if (defaultCamera) {
      const cam = viewer.scene?.activeCamera;
      if (cam) {
        const camOptions = defaultCamera.camOptions || {};
        const cameraObject = cam.cameraObject;
        if (cameraObject) {
          if (typeof camOptions.fov === 'number') cameraObject.fov = camOptions.fov;
          if (typeof camOptions.zoom === 'number') cameraObject.zoom = camOptions.zoom;
          if (typeof camOptions.near === 'number') cameraObject.near = camOptions.near;
          if (typeof camOptions.far === 'number') cameraObject.far = camOptions.far;
          if (camOptions.type === 'OrthographicCamera') {
            cameraObject.isPerspectiveCamera = false;
            cameraObject.isOrthographicCamera = true;
            if (typeof camOptions.frustumSize === 'number') cameraObject.frustumSize = camOptions.frustumSize;
          }
          cameraObject.updateProjectionMatrix();
        }
        if (defaultCamera.position) cam.position = defaultCamera.position;
        if (defaultCamera.target) {
          cam.target = defaultCamera.target;
          cameraObject?.lookAt?.(defaultCamera.target.x ?? 0, defaultCamera.target.y ?? 0, defaultCamera.target.z ?? 0);
        }
        cam.positionUpdated?.();
        cam.targetUpdated?.();
      }
    }
    if (typeof sceneCfg.envMapIntensity === 'number' && viewer.scene?.environment) {
      viewer.scene.environmentIntensity = sceneCfg.envMapIntensity;
    }
    this._applyConfigGround(viewer, config, configResources);
    this._applyConfigEnvironment(viewer, sceneCfg, configResources);
    this._applyConfigDiamondEnvMap(viewer, config, configResources);
    viewer.setDirty?.();
    return this;
  }

  _applyConfigGround(viewer, config, configResources) {
    const groundConfig = (config.plugins || []).find((plugin) => plugin?.type === 'Ground');
    const ground = viewer.getPluginByType?.('Ground');
    if (!groundConfig || !ground) return;

    for (const key of [
      'bakedShadows',
      'groundReflection',
      'physicalReflections',
      'visible',
      'size',
      'yOffset',
      'renderToDepth',
      'tonemapGround',
      'limitCameraAboveGround',
    ]) {
      if (groundConfig[key] !== undefined) ground[key] = groundConfig[key];
    }

    ground.refreshOptions?.();

    const materialRef = groundConfig.material;
    const materialConfig = materialRef?.resource === 'materials'
      ? configResources.materials?.[materialRef.uuid]
      : null;
    if (materialConfig && ground.material?.copyProps) {
      ground.material.copyProps(materialConfig, true);
      ground.material.name = materialConfig.name || ground.material.name;
      ground.material.setDirty?.();
    }
  }

  async _loadConfigTexture(viewer, configResources, ref) {
    if (!ref || ref.resource !== 'textures') return null;
    const texJson = configResources.textures?.[ref.uuid];
    if (!texJson?.userData?.rootPath) return null;
    const loaded = await viewer.assetManager?.importer?.importSinglePath?.(texJson.userData.rootPath);
    if (loaded) {
      if (typeof texJson.mapping === 'number') loaded.mapping = texJson.mapping;
      if (typeof texJson.rotation === 'number') loaded.rotation = texJson.rotation;
    }
    return loaded;
  }

  async _applyConfigEnvironment(viewer, sceneCfg, configResources) {
    const envRef = sceneCfg.environment;
    if (!envRef) return;
    try {
      const tex = await this._loadConfigTexture(viewer, configResources, envRef);
      if (tex) viewer.scene?.setEnvironment?.(tex);
    } catch (err) {
      console.warn('WebGi: Failed to load environment from viewer config:', err?.message ?? err);
    }
  }

  async _applyConfigDiamondEnvMap(viewer, config, configResources) {
    const diamondCfg = (config.plugins || []).find((p) => p?.type === 'Diamond');
    if (!diamondCfg?.envMap) return;
    const dp = viewer.getPluginByType?.('Diamond');
    if (!dp) return;
    try {
      const tex = await this._loadConfigTexture(viewer, configResources, diamondCfg.envMap);
      if (tex) {
        dp.envMap = tex;
        dp.refreshEnvMaps?.();
      }
    } catch (err) {
      console.warn('WebGi: Failed to load diamond envMap from viewer config:', err?.message ?? err);
    }
  }
}
