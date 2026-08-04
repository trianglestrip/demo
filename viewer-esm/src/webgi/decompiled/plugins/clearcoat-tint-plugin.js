import { Color } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsClearcoatTintExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsClearcoatTintExtensionExport } from './plugin-stubs.js';

function addClearcoatTint(material) {
  const userData = material?.userData;
  if (!userData) return false;
  userData._clearcoatTint ||= {};
  const tint = userData._clearcoatTint;
  tint.enableTint = true;
  if (tint.tintColor === undefined) tint.tintColor = 16777215;
  if (tint.thickness === undefined) tint.thickness = 0.1;
  if (tint.ior === undefined) tint.ior = 1.5;
  if (material.isMaterial) material.needsUpdate = true;
  return true;
}

let ClearcoatTintPlugin = class extends AViewerPlugin {
  addClearcoatTint(material) {
    return addClearcoatTint(material.materialObject);
  }
  _loaderCreate({ loader }) {
    loader.isGLTFLoader2 && loader.register((l) => new GLTFMaterialsClearcoatTintExtensionImport(l));
  }
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [AssetManagerPlugin];
    this._defines = {};
    this._uniforms = {
      ccTintColor: { value: new Color() },
      ccThickness: { value: 0 },
      ccIor: { value: 0 },
    };
    this.materialExtension = {
      parsFragmentSnippet: (renderer, material) => {
        const tint = material?.materialObject?.userData?._clearcoatTint;
        return this.enabled && tint?.enableTint && material.materialObject.clearcoat > 0
          ? `
uniform vec3 ccTintColor;
uniform float ccThickness;
uniform float ccIor;
vec3 clearcoatTint(const in float dotNV, const in float dotNL, const in float clearcoat) {
    vec3 tint = ( ccThickness > 0. ? 1. - ccTintColor : ccTintColor); // Set thickness < 0 for glow.
    tint = exp(tint * -(ccThickness * ((dotNL + dotNV) / max(dotNL * dotNV, 1e-3)))); // beer's law
    return mix(vec3(1.0), tint, clearcoat);
}
        `
          : '';
      },
      shaderExtender: (shader, material, renderer) => {
        const tint = material?.materialObject?.userData?._clearcoatTint;
        if (!(this.enabled && tint?.enableTint && material.materialObject.clearcoat > 0)) return;
        const outgoing = 'outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + clearcoatSpecular * material.clearcoat;';
        const dotNV = 'float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );';
        if (!shader.fragmentShader.includes(dotNV) || !shader.fragmentShader.includes(outgoing)) {
          console.error('ClearcoatTintPlugin: shaderExtender cannot patch shader, version changed?');
        }
        shader.fragmentShader = shader.fragmentShader.replace(dotNV,
          '\n            float dotNVcc = saturate( dot( geometryClearcoatNormal, -refract(geometryViewDir, geometryClearcoatNormal, 1./ccIor) ) );\n            ');
        shader.fragmentShader = shader.fragmentShader.replace(outgoing,
          '\n            outgoingLight *= clearcoatTint(dotNVcc, dotNVcc, material.clearcoat);\n            ' + outgoing);
        shader.defines.USE_UV = '';
      },
      onObjectRender: (object, material, renderer) => {
        const tint = material?.materialObject?.userData?._clearcoatTint;
        if (!tint?.enableTint) return;
        this._uniforms.ccTintColor.value.set(tint.tintColor);
        this._uniforms.ccThickness.value = tint.thickness;
        this._uniforms.ccIor.value = tint.ior;
        const enabled = this.enabled ? 1 : 0;
        if (material.materialObject.defines.CLEARCOAT_TINT_ENABLED !== enabled) {
          material.materialObject.defines.CLEARCOAT_TINT_ENABLED = enabled;
          material.materialObject.needsUpdate = true;
        }
      },
      extraUniforms: { ...this._uniforms },
      computeCacheKey: (material) => (this.enabled ? '1' : '0')
        + (material.materialObject.userData?._clearcoatTint?.enableTint ? '1' : '0')
        + (material.materialObject.clearcoat > 0 ? '1' : '0'),
      isCompatible: (material) => material.isMeshStandardMaterial2,
      updaters: () => [],
      getUiConfig: (material) => {
        const viewer = this._viewer;
        const config = {
          type: 'folder',
          label: 'ClearcoatTint',
          children: [
            {
              type: 'checkbox',
              label: 'Enabled',
              get value() {
                return material.materialObject.userData._clearcoatTint?.enableTint || false;
              },
              set value(v) {
                if (v !== material.materialObject.userData._clearcoatTint?.enableTint) {
                  if (v) addClearcoatTint(material.materialObject) || viewer.alert('Cannot add clearcoat tint.');
                  else if (material.materialObject.userData._clearcoatTint) {
                    material.materialObject.userData._clearcoatTint.enableTint = false;
                    material.materialObject.needsUpdate = true;
                  }
                  config.uiRefresh?.('postFrame', true);
                }
              },
              onChange: this.setDirty,
            },
            () => ({
              type: 'color',
              label: 'Tint color',
              hidden: () => !material.materialObject.userData._clearcoatTint?.enableTint,
              property: [material.materialObject.userData._clearcoatTint, 'tintColor'],
              onChange: this.setDirty,
            }),
            () => ({
              type: 'input',
              label: 'Thickness',
              hidden: () => !material.materialObject.userData._clearcoatTint?.enableTint,
              property: [material.materialObject.userData._clearcoatTint, 'thickness'],
              onChange: this.setDirty,
            }),
            () => ({
              type: 'slider',
              bounds: [0.8, 2.5],
              label: 'IOR',
              hidden: () => !material.materialObject.userData._clearcoatTint?.enableTint,
              property: [material.materialObject.userData._clearcoatTint, 'ior'],
              onChange: this.setDirty,
            }),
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
    manager?.exporter?.getExporter('gltf', 'glb')?.extensions?.push(glTFMaterialsClearcoatTintExtensionExport);
  }
  async onRemove(viewer) {
    const manager = viewer.getPlugin(AssetManagerPlugin);
    manager?.materials?.unregisterMaterialExtension(this.materialExtension);
    manager?.importer?.removeEventListener('loaderCreate', this._loaderCreate);
    return super.onRemove(viewer);
  }
};
ClearcoatTintPlugin.PluginType = 'ClearcoatTintPlugin';
ClearcoatTintPlugin.CLEARCOAT_TINT_GLTF_EXTENSION = 'WEBGI_materials_clearcoat_tint';
export { ClearcoatTintPlugin };
