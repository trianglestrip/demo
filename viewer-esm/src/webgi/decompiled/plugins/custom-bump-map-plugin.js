import { Matrix3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsCustomBumpMapExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsCustomBumpMapExtensionExport, customBumpMat } from './plugin-stubs.js';
import { shaderReplaceString } from '../generated/remaining-stubs.js';
import { makeSamplerUi } from './plugin-stubs.js';
import { serialize, uiToggle, uiFolder } from '../generated/remaining-stubs.js';

let CustomBumpMapPlugin = class extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.materials.registerMaterialExtension('customBumpMap', {
      onExtendMaterial: (material, params) => {
        if (!material) return;
        material.userData.customBumpMap = params;
        material.needsUpdate = true;
      },
    });
    viewer.importer.addEventListener('loaderCreate', (e) => {
      e.loader.extensions?.push(new GLTFMaterialsCustomBumpMapExtensionImport(e.loader.parser, viewer));
    });
    viewer.exporter.getExporter('gltf', 'glb').extensions.push(glTFMaterialsCustomBumpMapExtensionExport);
  }
  async onRemove(viewer) {
    viewer.materials.unregisterMaterialExtension('customBumpMap');
    await super.onRemove(viewer);
  }
};
CustomBumpMapPlugin.PluginType = 'CustomBumpMapPlugin';
export { CustomBumpMapPlugin };
