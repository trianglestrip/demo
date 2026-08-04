import { Matrix3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsCustomBumpMapExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsCustomBumpMapExtensionExport } from './plugin-stubs.js';
import { customBumpMat } from '../rendering/pp-shaders.js';
import { shaderReplaceString } from '../materials/shader-utils.js';
import { makeSamplerUi } from '../ui/presets.js';
import { PickingPlugin } from './picking-plugin.js';

let CustomBumpMapPlugin = class extends AViewerPlugin {
  enableCustomBump(material, map, scale) {
    const userData = material?.materialObject?.userData;
    if (!userData) return false;
    if (userData._hasCustomBump === undefined) {
      const meshes = userData.__appliedMeshes;
      let ok = true;
      if (meshes) {
        for (const { geometry } of meshes) {
          if (!geometry || (geometry.attributes.position && geometry.attributes.normal && geometry.attributes.uv)) continue;
          ok = false;
        }
      }
      if (!ok) return false;
    }
    userData._hasCustomBump = true;
    userData._customBumpScale = scale ?? userData._customBumpScale ?? 0.001;
    userData._customBumpMap = map ?? userData._customBumpMap;
    material.materialObject.needsUpdate = true;
    return true;
  }
  _loaderCreate({ loader }) {
    loader.isGLTFLoader2 && loader.register((l) => new GLTFMaterialsCustomBumpMapExtensionImport(l));
  }
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
    this.bicubicFiltering = true;
    this._defines = { CUSTOM_BUMP_MAP_DEBUG: false, CUSTOM_BUMP_MAP_BICUBIC: true };
    this._uniforms = {
      customBumpUvTransform: { value: new Matrix3() },
      customBumpScale: { value: 0.001 },
      customBumpMap: { value: null },
    };
    this.materialExtension = {
      parsFragmentSnippet: (renderer, material) => this.enabled && material?.materialObject?.userData?._hasCustomBump
        ? customBumpMat
        : '',
      shaderExtender: (shader, material, renderer) => {
        const userData = material?.materialObject?.userData;
        if (!(this.enabled && userData?._hasCustomBump && userData._customBumpMap)) return;
        shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
          '#glMarker beforeAccumulation',
          '\n#if defined(CUSTOM_BUMP_MAP_ENABLED) && CUSTOM_BUMP_MAP_ENABLED > 0\n    normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd_cb(), faceDirection );\n#endif\n                ',
          { prepend: true });
        shader.vertexShader = shaderReplaceString(shader.vertexShader,
          '#include <uv_pars_vertex>',
          '\n#if defined(CUSTOM_BUMP_MAP_ENABLED) && CUSTOM_BUMP_MAP_ENABLED > 0\n                varying vec2 vCustomBumpUv;\n                uniform mat3 customBumpUvTransform;\n#endif\n                ',
          { prepend: true });
        shader.vertexShader = shaderReplaceString(shader.vertexShader,
          '#include <uv_vertex>',
          '\n#if defined(CUSTOM_BUMP_MAP_ENABLED) && CUSTOM_BUMP_MAP_ENABLED > 0\n                vCustomBumpUv = ( customBumpUvTransform * vec3( uv, 1 ) ).xy;\n#endif\n                ',
          { prepend: true });
        shader.defines.USE_UV = '';
      },
      onObjectRender: (object, material, renderer) => {
        const userData = material?.materialObject?.userData;
        if (!userData?._hasCustomBump) return;
        if (!object.isMesh || !object.geometry) return;
        const map = userData._customBumpMap?.isTexture ? userData._customBumpMap : null;
        this._uniforms.customBumpMap.value = map;
        this._uniforms.customBumpScale.value = map ? userData._customBumpScale : 0;
        if (map) {
          map.updateMatrix();
          this._uniforms.customBumpUvTransform.value.copy(map.matrix);
        }
        let val = this.enabled && map ? 1 : 0;
        if (material.materialObject.defines.CUSTOM_BUMP_MAP_ENABLED !== val) {
          material.materialObject.defines.CUSTOM_BUMP_MAP_ENABLED = val;
          material.materialObject.needsUpdate = true;
        }
        val = +this._defines.CUSTOM_BUMP_MAP_DEBUG;
        if (material.materialObject.defines.CUSTOM_BUMP_MAP_DEBUG !== val) {
          material.materialObject.defines.CUSTOM_BUMP_MAP_DEBUG = val;
          material.materialObject.needsUpdate = true;
        }
        val = +this._defines.CUSTOM_BUMP_MAP_BICUBIC;
        if (material.materialObject.defines.CUSTOM_BUMP_MAP_BICUBIC !== val) {
          material.materialObject.defines.CUSTOM_BUMP_MAP_BICUBIC = val;
          material.materialObject.needsUpdate = true;
        }
      },
      extraUniforms: { ...this._uniforms },
      computeCacheKey: (material) => (this.enabled ? '1' : '0')
        + (material.materialObject.userData?._hasCustomBump ? '1' : '0')
        + (material.materialObject.userData?._customBumpMap?.uuid ?? ''),
      isCompatible: (material) => material.isMeshStandardMaterial2,
      updaters: () => [],
      getUiConfig: (material) => {
        const viewer = this._viewer;
        const enableFn = this.enableCustomBump;
        const userData = material.materialObject.userData;
        const config = {
          type: 'folder',
          label: 'CustomBumpMap',
          children: [
            {
              type: 'checkbox',
              label: 'Enabled',
              get value() { return userData._hasCustomBump || false; },
              set value(v) {
                if (v !== userData._hasCustomBump) {
                  if (v) enableFn(material) || viewer.alert('One or more geometries cannot be made anisotropic.');
                  else { userData._hasCustomBump = false; material.materialObject.needsUpdate = true; }
                  config.uiRefresh?.('postFrame', true);
                }
              },
              onChange: this.setDirty,
            },
            { type: 'slider', label: 'Bump Scale', bounds: [-1, 1], hidden: () => !userData._hasCustomBump, property: [userData, '_customBumpScale'], onChange: this.setDirty },
            { type: 'image', label: 'Bump Map', hidden: () => !userData._hasCustomBump, property: [userData, '_customBumpMap'], onChange: () => { material.materialObject.needsUpdate = true; this.setDirty(); } },
            makeSamplerUi(userData, '_customBumpMap'),
          ],
        };
        return config;
      },
    };
    this.setDirty = () => {
      this.materialExtension.setDirty?.();
      this._viewer?.setDirty();
    };
    this.enableCustomBumpSelected = () => {
      const selected = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject();
      const material = selected?.material;
      return material?.assetType === 'material' && this.enableCustomBump(material);
    };
    this._loaderCreate = this._loaderCreate.bind(this);
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.registerMaterialExtension(this.materialExtension);
    manager?.importer?.addEventListener('loaderCreate', this._loaderCreate);
    manager?.exporter?.getExporter('gltf', 'glb')?.extensions?.push(glTFMaterialsCustomBumpMapExtensionExport);
  }
  async onRemove(viewer) {
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.unregisterMaterialExtension(this.materialExtension);
    manager?.importer?.removeEventListener('loaderCreate', this._loaderCreate);
    const exporter = manager?.exporter?.getExporter('gltf', 'glb');
    const idx = exporter?.extensions?.indexOf(glTFMaterialsCustomBumpMapExtensionExport);
    if (idx !== undefined && idx !== -1) exporter.extensions.splice(idx, 1);
    return super.onRemove(viewer);
  }
};
CustomBumpMapPlugin.PluginType = 'CustomBumpMapPlugin';
export { CustomBumpMapPlugin };
