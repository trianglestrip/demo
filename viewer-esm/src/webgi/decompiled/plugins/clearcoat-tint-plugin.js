import { Color } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsClearcoatTintExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsClearcoatTintExtensionExport } from './plugin-stubs.js';
import { serialize, uiToggle, uiFolder, uiColor } from '../generated/remaining-stubs.js';

function addClearcoatTint(material, params) {
  if (!material) return;
  material.userData.clearcoatTint = params;
  material.needsUpdate = true;
}

let ClearcoatTintPlugin = class extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.materials.registerMaterialExtension('clearcoatTint', {
      onExtendMaterial: (material, params) => addClearcoatTint(material, params),
    });
    viewer.importer.addEventListener('loaderCreate', (e) => {
      e.loader.extensions?.push(new GLTFMaterialsClearcoatTintExtensionImport(e.loader.parser, viewer));
    });
    viewer.exporter.getExporter('gltf', 'glb').extensions.push(glTFMaterialsClearcoatTintExtensionExport);
  }
  async onRemove(viewer) {
    viewer.materials.unregisterMaterialExtension('clearcoatTint');
    await super.onRemove(viewer);
  }
};
ClearcoatTintPlugin.PluginType = 'ClearcoatTintPlugin';
export { ClearcoatTintPlugin };
