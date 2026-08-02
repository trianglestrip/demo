import { Color, ShaderChunk } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFLayeredMaterialsExtensionImport, glTFLayeredMaterialsExtensionExport } from './plugin-stubs.js';
import { shaderReplaceString } from '../generated/remaining-stubs.js';
import { serialize, uiToggle, uiFolder } from '../generated/remaining-stubs.js';

let LayeredMaterialPlugin = class extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.materials.registerMaterialExtension('layered', {
      onExtendMaterial: (material, params) => {
        if (!material) return;
        material.userData.layered = params;
        material.needsUpdate = true;
      },
    });
    viewer.importer.addEventListener('loaderCreate', (e) => {
      e.loader.extensions?.push(new GLTFLayeredMaterialsExtensionImport(e.loader.parser, viewer));
    });
    viewer.exporter.getExporter('gltf', 'glb').extensions.push(glTFLayeredMaterialsExtensionExport);
  }
  async onRemove(viewer) {
    viewer.materials.unregisterMaterialExtension('layered');
    await super.onRemove(viewer);
  }
};
LayeredMaterialPlugin.PluginType = 'LayeredMaterialPlugin';
export { LayeredMaterialPlugin };
