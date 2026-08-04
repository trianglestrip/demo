import { Vector4 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsThinFilmLayerExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsThinFilmLayerExtensionExport } from './plugin-stubs.js';
import { randomHelpers, voronoise, hsvHelpers, thinFilmLayer } from '../rendering/pp-shaders.js';

function addThinFilmLayer(material) {
  const userData = material?.userData;
  if (!userData) return false;
  userData._thinFilmLayer ||= {};
  const film = userData._thinFilmLayer;
  film.hasThinFilm = true;
  if (film.baseLayerFactors === undefined) film.baseLayerFactors = [0.3, 0.6, 1, 0.9];
  if (film.noiseLayerFactors === undefined) film.noiseLayerFactors = [0.7, 0.5, 0.9, 0.7];
  if (film.colorNoiseParams === undefined) film.colorNoiseParams = [0.5, 0.5, 0.5, 0.7];
  if (film.filmFactor === undefined) film.filmFactor = 0.3;
  if (material.isMaterial) material.needsUpdate = true;
  return true;
}

let ThinFilmLayerPlugin = class extends AViewerPlugin {
  addThinFilmLayer(material) {
    return addThinFilmLayer(material.materialObject);
  }
  _loaderCreate({ loader }) {
    loader.isGLTFLoader2 && loader.register((l) => new GLTFMaterialsThinFilmLayerExtensionImport(l));
  }
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
    this._defines = {};
    this._uniforms = {
      thinBaseLayerFactors: { value: new Vector4() },
      thinNoiseLayerFactors: { value: new Vector4() },
      thinColorNoiseParams: { value: new Vector4() },
      thinFilmFactor: { value: 0.8 },
    };
    this.materialExtension = {
      parsFragmentSnippet: (renderer, material) => this.enabled && material?.materialObject?.userData?._thinFilmLayer?.hasThinFilm
        ? randomHelpers + '\n' + voronoise + '\n' + hsvHelpers + '\nuniform vec4 thinBaseLayerFactors;\nuniform vec4 thinNoiseLayerFactors;\nuniform vec4 thinColorNoiseParams;\nuniform float thinFilmFactor;\n        '
        : '',
      shaderExtender: (shader, material, renderer) => {
        if (!this.enabled || !material?.materialObject?.userData?._thinFilmLayer?.hasThinFilm) return;
        const marker = '#glMarker beforeAccumulation';
        shader.fragmentShader = shader.fragmentShader.replace(marker, thinFilmLayer + marker);
        shader.defines.USE_UV = '';
      },
      onObjectRender: (object, material, renderer) => {
        const film = material?.materialObject?.userData?._thinFilmLayer;
        if (!film?.hasThinFilm) return;
        this._uniforms.thinBaseLayerFactors.value.fromArray(film.baseLayerFactors);
        this._uniforms.thinNoiseLayerFactors.value.fromArray(film.noiseLayerFactors);
        this._uniforms.thinColorNoiseParams.value.fromArray(film.colorNoiseParams);
        this._uniforms.thinFilmFactor.value = film.filmFactor;
        const enabled = this.enabled ? 1 : 0;
        if (material.materialObject.defines.THIN_FILM_LAYER_ENABLED !== enabled) {
          material.materialObject.defines.THIN_FILM_LAYER_ENABLED = enabled;
          material.materialObject.needsUpdate = true;
        }
      },
      extraUniforms: { ...this._uniforms },
      computeCacheKey: (material) => (this.enabled ? '1' : '0')
        + (material.materialObject.userData?._thinFilmLayer?.hasThinFilm ? '1' : '0'),
      isCompatible: (material) => material.isMeshStandardMaterial2 || material.isDiamondMaterial,
      updaters: () => [],
      getUiConfig: (material) => {
        const viewer = this._viewer;
        const film = () => material.materialObject.userData._thinFilmLayer;
        const hidden = () => !film()?.hasThinFilm;
        const config = {
          type: 'folder',
          label: 'ThinFilmLayer',
          children: [
            {
              type: 'checkbox',
              label: 'Enabled',
              get value() { return film()?.hasThinFilm || false; },
              set value(v) {
                if (v !== film()?.hasThinFilm) {
                  if (v) addThinFilmLayer(material.materialObject) || viewer.alert('Cannot add thin film layer.');
                  else if (film()) { film().hasThinFilm = false; material.materialObject.needsUpdate = true; }
                  config.uiRefresh?.('postFrame', true);
                }
              },
              onChange: this.setDirty,
            },
            () => ({ type: 'vec4', label: 'Base Layer Factors', hidden, property: [film(), 'baseLayerFactors'], onChange: this.setDirty }),
            () => ({ type: 'vec4', label: 'Noise Layer Factors', hidden, property: [film(), 'noiseLayerFactors'], onChange: this.setDirty }),
            () => ({ type: 'vec4', label: 'Color Noise Params', hidden, property: [film(), 'colorNoiseParams'], onChange: this.setDirty }),
            () => ({ type: 'slider', label: 'Film Factor', bounds: [0, 1], hidden, property: [film(), 'filmFactor'], onChange: this.setDirty }),
          ],
        };
        return config;
      },
    };
    this.setDirty = () => {
      this._viewer?.setDirty();
    };
    this._loaderCreate = this._loaderCreate.bind(this);
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.registerMaterialExtension(this.materialExtension);
    manager?.importer?.addEventListener('loaderCreate', this._loaderCreate);
    manager?.exporter?.getExporter('gltf', 'glb')?.extensions?.push(glTFMaterialsThinFilmLayerExtensionExport);
  }
  async onRemove(viewer) {
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.unregisterMaterialExtension(this.materialExtension);
    manager?.importer?.removeEventListener('loaderCreate', this._loaderCreate);
    return super.onRemove(viewer);
  }
};
ThinFilmLayerPlugin.PluginType = 'ThinFilmLayerPlugin';
export { ThinFilmLayerPlugin };
