import { Color, SRGBColorSpace } from '../three.js';

function match(a, b) {
  const ra = typeof a === 'string' ? a : a.path;
  const rb = typeof b === 'string' ? b : b.path;
  return (ra === rb && ra) || (typeof a !== 'string' && typeof b !== 'string' && a.id && a.id === b.id);
}

export class PresetGroup {
  constructor(name) {
    this.presets = [];
    this.name = '';
    this.selected = undefined;
    if (name) this.name = name;
  }
  async apply(viewer, preset, options) {
    if (!preset) return void (this.selected = undefined);
    let p = this.presets.find((x) => match(x, preset));
    if (!p) {
      this.presets.push(preset);
      p = preset;
    }
    this.selected = p;
    const importer = viewer.getManager()?.importer;
    return typeof p !== 'string' ? importer?.importAsset(p, options) : importer?.importPath(p, options);
  }
  addPresets(list) {
    this.presets.push(...list.filter((entry) => {
      const existing = this.presets.find((x) => match(x, entry));
      if (!existing) return true;
      if (typeof existing === 'string') {
        this.presets = this.presets.filter((x) => x !== existing);
        return true;
      }
      if (typeof entry !== 'string') Object.assign(existing, entry);
      return false;
    }));
  }
  clear() {
    this.selected = undefined;
  }
}

export class BackgroundPresetGroup extends PresetGroup {
  constructor() {
    super();
    this.name = 'Background';
  }
  async apply(viewer, preset) {
    const result = await super.apply(viewer, preset);
    const texture = result?.[0];
    if (texture) {
      texture.colorSpace = SRGBColorSpace;
      viewer.scene.background = texture;
      viewer.scene.backgroundColor = new Color(1, 1, 1);
    }
    return texture;
  }
}

export class EnvironmentPresetGroup extends PresetGroup {
  constructor() {
    super();
    this.name = 'Environment';
  }
  async apply(viewer, preset) {
    const result = await super.apply(viewer, preset);
    const texture = result?.[0];
    if (texture) viewer.scene.environment = texture;
    return texture;
  }
}

export class GemEnvironmentPresetGroup extends PresetGroup {
  constructor(key = 'envMap') {
    super();
    this.key = key;
    this.name = 'GemEnvironment';
    this.name += key.split('Map')[1] ?? '';
  }
  async apply(viewer, preset) {
    const result = await super.apply(viewer, preset);
    const texture = result?.[0];
    const diamond = viewer.getPluginByType?.('Diamond');
    if (diamond) diamond[this.key] = texture;
    return texture;
  }
}

export class PluginPresetGroup extends PresetGroup {
  async apply(viewer, preset) {
    const result = await super.apply(viewer, preset, { processImported: false });
    if (result) return viewer.getManager()?.importer?.processImported(result);
    return undefined;
  }
}

export class ModelStagePresetGroup extends PresetGroup {
  constructor() {
    super();
    this.name = 'ModelStage';
  }
  async apply(viewer, preset) {
    const path = typeof preset === 'string' ? preset : preset.path;
    let isJson = false;
    try {
      isJson = new URL(path.includes('://') ? path : 'https://example.com/' + path).pathname.endsWith('.json');
    } catch (e) {
      isJson = path.endsWith('.json');
    }
    if (isJson) return super.apply(viewer, preset);
    const stage = viewer.getPluginByType?.('ModelStagePlugin');
    return stage?.setModel(preset.file ?? path);
  }
}

export class MaterialLibPresetGroupPresetGroup extends PluginPresetGroup {
  constructor() {
    super();
    this.name = 'MaterialLibraries';
  }
  async apply(viewer, preset) {
    const result = await super.apply(viewer, preset);
    if (result) await viewer.alert('Material Library successfully imported.');
    return result;
  }
}

export class VJSONPresetGroup extends PresetGroup {
  constructor() {
    super();
    this.name = 'VJSON';
    this.usePresetCamera = false;
    this.usePresetLoadingPlugin = false;
    this.usePresetInteractionPlugin = false;
    this.usePresetParallaxMappingPlugin = false;
    this.usePresetRendererUiPlugin = false;
    this.usePresetCameraViewPlugin = false;
    this.usePresetMaterialConfiguratorPlugin = false;
    this.usePresetSwitchNodePlugin = false;
  }
  async apply(viewer, preset) {
    const cameraJson = viewer.scene.activeCamera.toJSON();
    const ignored = viewer.serializePluginsIgnored;
    viewer.serializePluginsIgnored = [...ignored,
      this.usePresetLoadingPlugin ? null : 'LoadingScreenPlugin',
      this.usePresetInteractionPlugin ? null : 'InteractionPromptPlugin',
      this.usePresetParallaxMappingPlugin ? null : 'ReliefParallaxMapping',
      this.usePresetRendererUiPlugin ? null : 'RendererParamsUiPlugin',
      this.usePresetCameraViewPlugin ? null : 'CameraViews',
      this.usePresetMaterialConfiguratorPlugin ? null : 'MaterialConfiguratorPlugin',
      this.usePresetSwitchNodePlugin ? null : 'SwitchNodePlugin',
      'FrameFade', 'GLTFAnimationPlugin', 'ModelStagePlugin', 'AssetExporterPlugin',
    ].filter(Boolean);
    const result = await super.apply(viewer, preset);
    viewer.serializePluginsIgnored = ignored;
    if (!this.usePresetCamera) viewer.scene.activeCamera.fromJSON(cameraJson);
    return result;
  }
}

export class SelectionWidget {}
export class BoxSelectionWidget extends SelectionWidget {}
export class SphereSelectionWidget extends SelectionWidget {}
export class SimpleViewerUi {}

export const defaultPresets = [];
export function flattenUiConfig(config) { return Array.isArray(config) ? config.flat(Infinity) : [config].filter(Boolean); }
export function generateUiConfig(target) { return Object.keys(target ?? {}).map((key) => ({ type: 'input', property: [target, key] })); }
export function generateUiFolder(label, children = []) { return { type: 'folder', label, children }; }
export function makeSamplerUi(target, key) { return { type: 'folder', label: `${key} sampler`, target, key, children: [] }; }
export function setupModesUi(config) { return config; }
