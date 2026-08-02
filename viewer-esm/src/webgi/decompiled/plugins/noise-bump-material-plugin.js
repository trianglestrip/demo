import { Vector2, Vector4, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsNoiseBumpMaterialExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsNoiseBumpMaterialExtensionExport } from './plugin-stubs.js';
import { randomHelpers, voronoi, noiseBumpMatPars, noiseBumpMat } from './plugin-stubs.js';
import { serialize, uiToggle, uiFolder, uiSlider } from '../generated/remaining-stubs.js';

function addNoiseBumpMaterial(material, params) {
  if (!material) return;
  material.userData.noiseBump = params;
  material.needsUpdate = true;
}

let NoiseBumpMaterialPlugin = class extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.materials.registerMaterialExtension('noiseBump', {
      onExtendMaterial: (material, params) => addNoiseBumpMaterial(material, params),
    });
    viewer.importer.addEventListener('loaderCreate', (e) => {
      e.loader.extensions?.push(new GLTFMaterialsNoiseBumpMaterialExtensionImport(e.loader.parser, viewer));
    });
    viewer.exporter.getExporter('gltf', 'glb').extensions.push(glTFMaterialsNoiseBumpMaterialExtensionExport);
  }
  async onRemove(viewer) {
    viewer.materials.unregisterMaterialExtension('noiseBump');
    await super.onRemove(viewer);
  }
};
NoiseBumpMaterialPlugin.PluginType = 'NoiseBumpMaterialPlugin';
export { NoiseBumpMaterialPlugin };
