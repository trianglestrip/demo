import { Vector2, Vector4, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsNoiseBumpMaterialExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsNoiseBumpMaterialExtensionExport } from './plugin-stubs.js';
import { randomHelpers, voronoi, noiseBumpMatPars, noiseBumpMat } from '../rendering/pp-shaders.js';

function addNoiseBumpMaterial(material) {
  const userData = material?.userData;
  if (!userData) return false;
  userData._noiseBumpMat ||= {};
  const bump = userData._noiseBumpMat;
  bump.hasBump = true;
  if (bump.bumpNoiseParams === undefined) bump.bumpNoiseParams = [0.5, 0.5];
  if (bump.bumpScale === undefined) bump.bumpScale = 0.05;
  if (bump.flakeScale === undefined) bump.flakeScale = 0.05;
  if (bump.flakeClamp === undefined) bump.flakeClamp = 1;
  if (bump.flakeRadius === undefined) bump.flakeRadius = 0.3;
  if (bump.useColorFlakes === undefined) bump.useColorFlakes = false;
  if (bump.flakeParams === undefined) bump.flakeParams = new Vector4(0, 1, 3, 0);
  if (bump.flakeFallOffParams === undefined) bump.flakeFallOffParams = new Vector3(0, 1, 0);
  if (material.isMaterial) material.needsUpdate = true;
  return true;
}

let NoiseBumpMaterialPlugin = class extends AViewerPlugin {
  addNoiseBumpMaterial(material) {
    return addNoiseBumpMaterial(material.materialObject);
  }
  _loaderCreate({ loader }) {
    loader.isGLTFLoader2 && loader.register((l) => new GLTFMaterialsNoiseBumpMaterialExtensionImport(l));
  }
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
    this._uniforms = {
      noiseBumpParams: { value: new Vector2() },
      noiseBumpScale: { value: 0.05 },
      noiseBumpFlakeScale: { value: 1e3 },
      noiseFlakeClamp: { value: 1 },
      noiseFlakeRadius: { value: 0.5 },
      flakeParams: { value: new Vector4(0, 1, 3, 0) },
      flakeFallOffParams: { value: new Vector3(0, 1, 0) },
      useColorFlakes: { value: false },
    };
    this.materialExtension = {
      parsFragmentSnippet: (renderer, material) => this.enabled && material?.materialObject?.userData?._noiseBumpMat?.hasBump
        ? randomHelpers + '\n' + voronoi + '\n' + noiseBumpMatPars + '\n'
        : '',
      shaderExtender: (shader, material, renderer) => {
        if (!this.enabled || !material?.materialObject?.userData?._noiseBumpMat?.hasBump) return;
        const marker = '#glMarker beforeAccumulation';
        shader.fragmentShader = shader.fragmentShader.replace(marker, noiseBumpMat + '\n' + marker);
        shader.defines.USE_UV = '';
        shader.extensionDerivatives = true;
      },
      onObjectRender: (object, material, renderer) => {
        const bump = material?.materialObject?.userData?._noiseBumpMat;
        if (!bump?.hasBump) return;
        this._uniforms.noiseBumpParams.value.fromArray(bump.bumpNoiseParams);
        this._uniforms.noiseBumpScale.value = bump.bumpScale;
        this._uniforms.noiseBumpFlakeScale.value = bump.flakeScale;
        this._uniforms.noiseFlakeClamp.value = bump.flakeClamp;
        this._uniforms.noiseFlakeRadius.value = bump.flakeRadius;
        if (bump.flakeParams) this._uniforms.flakeParams.value.copy(bump.flakeParams);
        if (bump.flakeFallOffParams) this._uniforms.flakeFallOffParams.value.copy(bump.flakeFallOffParams);
        this._uniforms.useColorFlakes.value = bump.useColorFlakes;
        const enabled = this.enabled ? 1 : 0;
        if (material.materialObject.defines.NOISE_BUMP_MATERIAL_ENABLED !== enabled) {
          material.materialObject.defines.NOISE_BUMP_MATERIAL_ENABLED = enabled;
          material.materialObject.needsUpdate = true;
        }
      },
      extraUniforms: { ...this._uniforms },
      computeCacheKey: (material) => (this.enabled ? '1' : '0')
        + (material.materialObject.userData?._noiseBumpMat?.hasBump ? '1' : '0'),
      isCompatible: (material) => material.isMeshStandardMaterial2,
      updaters: () => [],
      getUiConfig: (material) => {
        const viewer = this._viewer;
        const bump = () => material.materialObject.userData._noiseBumpMat;
        const hidden = () => !bump()?.hasBump;
        const config = {
          type: 'folder',
          label: 'SparkleBump (NoiseBump)',
          children: [
            {
              type: 'checkbox',
              label: 'Enabled',
              get value() { return bump()?.hasBump || false; },
              set value(v) {
                if (v !== bump()?.hasBump) {
                  if (v) addNoiseBumpMaterial(material.materialObject) || viewer.alert('Cannot add noise bump.');
                  else if (bump()) { bump().hasBump = false; material.materialObject.needsUpdate = true; }
                  config.uiRefresh?.('postFrame', true);
                }
              },
              onChange: this.setDirty,
            },
            () => ({ type: 'vec4', label: 'Bump Noise Params', bounds: [0, 1], hidden, property: [bump(), 'bumpNoiseParams'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Bump Scale', bounds: [0, 0.001], stepSize: 1e-5, hidden, property: [bump(), 'bumpScale'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Scale', bounds: [100, 1e4], stepSize: 1e-4, hidden, property: [bump(), 'flakeScale'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Clamp', bounds: [0, 1], stepSize: 1, hidden, property: [bump(), 'flakeClamp'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Radius', bounds: [0.01, 1], stepSize: 0.001, hidden, property: [bump(), 'flakeRadius'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Roughness', bounds: [0, 1], stepSize: 0.01, hidden, property: [bump()?.flakeParams, 'x'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Metalness', bounds: [0, 1], stepSize: 0.01, hidden, property: [bump()?.flakeParams, 'y'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Strength', bounds: [0, 100], stepSize: 0.001, hidden, property: [bump()?.flakeParams, 'z'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Flake Threshold', bounds: [0.1, 10], stepSize: 0.001, hidden, property: [bump()?.flakeParams, 'w'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Falloff', bounds: [0, 1], stepSize: 1, hidden, property: [bump()?.flakeFallOffParams, 'x'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Linear falloff factor', bounds: [0, 10], stepSize: 0.001, hidden, property: [bump()?.flakeFallOffParams, 'y'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Quadratic falloff factor', bounds: [0, 10], stepSize: 0.001, hidden, property: [bump()?.flakeFallOffParams, 'z'], onChange: this.setDirty }),
            () => ({ type: 'checkbox', label: 'Colored Flakes', hidden, property: [bump(), 'useColorFlakes'], onChange: this.setDirty }),
          ],
        };
        return config;
      },
    };
    this.setDirty = () => {
      this.materialExtension.setDirty?.();
      this._viewer?.setDirty();
    };
    this._loaderCreate = this._loaderCreate.bind(this);
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.registerMaterialExtension(this.materialExtension);
    manager?.importer?.addEventListener('loaderCreate', this._loaderCreate);
    manager?.exporter?.getExporter('gltf', 'glb')?.extensions?.push(glTFMaterialsNoiseBumpMaterialExtensionExport);
  }
  async onRemove(viewer) {
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.unregisterMaterialExtension(this.materialExtension);
    manager?.importer?.removeEventListener('loaderCreate', this._loaderCreate);
    return super.onRemove(viewer);
  }
};
NoiseBumpMaterialPlugin.PluginType = 'NoiseBumpMaterialPlugin';
NoiseBumpMaterialPlugin.NOISE_BUMP_MATERIAL_GLTF_EXTENSION = 'WEBGI_materials_noise_bump';
export { NoiseBumpMaterialPlugin };
