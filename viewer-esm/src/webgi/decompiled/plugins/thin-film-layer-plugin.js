import { Vector4 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsThinFilmLayerExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsThinFilmLayerExtensionExport } from './plugin-stubs.js';
import { randomHelpers, voronoise, hsvHelpers, thinFilmLayer } from './plugin-stubs.js';
import { serialize, uiToggle, uiFolder, uiSlider } from '../generated/remaining-stubs.js';

function addThinFilmLayer(material, params) {
  if (!material) return;
  material.userData.thinFilmLayer = params;
  material.needsUpdate = true;
}

let ThinFilmLayerPlugin = class extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.materials.registerMaterialExtension('thinFilmLayer', {
      onExtendMaterial: (material, params) => addThinFilmLayer(material, params),
    });
    viewer.importer.addEventListener('loaderCreate', (e) => {
      e.loader.extensions?.push(new GLTFMaterialsThinFilmLayerExtensionImport(e.loader.parser, viewer));
    });
    viewer.exporter.getExporter('gltf', 'glb').extensions.push(glTFMaterialsThinFilmLayerExtensionExport);
  }
  async onRemove(viewer) {
    viewer.materials.unregisterMaterialExtension('thinFilmLayer');
    await super.onRemove(viewer);
  }
};
ThinFilmLayerPlugin.PluginType = 'ThinFilmLayerPlugin';
export { ThinFilmLayerPlugin };
