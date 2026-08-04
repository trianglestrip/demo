import { AViewerPlugin } from '../core/plugin-base.js';
import {
  BackgroundPresetGroup,
  EnvironmentPresetGroup,
  GemEnvironmentPresetGroup,
  PluginPresetGroup,
  ModelStagePresetGroup,
  MaterialLibPresetGroupPresetGroup,
  VJSONPresetGroup,
} from '../ui/presets.js';

function tPresetToString(preset) {
  return preset && typeof preset !== 'string' ? preset.path || preset.id : preset;
}

function cleanAsset(asset) {
  if (asset?.preImported) asset = { ...asset };
  delete asset?.preImported;
  return asset;
}

function downloadFile(file, name = file.name) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

let PresetLibraryPlugin = class extends AViewerPlugin {
  constructor() {
    super(...arguments);
    this.toJSON = null;
    this.enabled = true;
    this.presetGroups = [];
    this.uiConfig = {
      type: 'folder',
      label: 'Presets',
      expanded: true,
      limitedUi: true,
      children: [
        () => this.presetGroups.map((group) => ({
          type: 'dropdown',
          label: group.name,
          limitedUi: true,
          children: [
            { value: '', label: 'none' },
            ...group.presets.map((preset) => ({
              label: (tPresetToString(preset) || '').split('/').pop() || '',
              value: tPresetToString(preset),
            })),
          ],
          getValue: () => tPresetToString(group.selected) || '',
          setValue: (value) => group.apply(this._viewer, group.presets.find((p) => tPresetToString(p) === value)),
        })),
        {
          type: 'button',
          label: 'Download Selection',
          limitedUi: true,
          value: () => downloadFile(new File([JSON.stringify(this.exportPresets(), null, 2)], 'preset.template.json', { type: 'application/json' })),
        },
        {
          type: 'button',
          label: 'Export Preset Groups',
          limitedUi: false,
          value: () => downloadFile(new File([JSON.stringify(this.exportPresetGroups(), null, 2)], 'presetGroups.json', { type: 'application/json' })),
        },
      ],
    };
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    this.presetGroups.push(
      new BackgroundPresetGroup(),
      new EnvironmentPresetGroup(),
      new GemEnvironmentPresetGroup(),
      new GemEnvironmentPresetGroup('envMap2'),
      new GemEnvironmentPresetGroup('envMap3'),
      new PluginPresetGroup('Ground'),
      new PluginPresetGroup('CameraViews'),
      new PluginPresetGroup('MaterialConfiguration'),
      new ModelStagePresetGroup(),
      new MaterialLibPresetGroupPresetGroup(),
      new VJSONPresetGroup()
    );
    this.uiConfig.uiRefresh?.call(this.uiConfig, 'postFrame', true);
  }
  exportPresets() {
    const out = Object.fromEntries(
      this.presetGroups
        .map((group) => [group.name, group.selected ? cleanAsset(group.selected) : undefined])
        .filter(([, value]) => value)
    );
    out.type = PresetLibraryPlugin.PluginType;
    return out;
  }
  async fromJSON(data, meta) {
    if (!super.fromJSON(data, meta)) return null;
    const rest = { ...data };
    delete rest.type;
    const jobs = [];
    for (const [name, value] of Object.entries(rest)) {
      const group = this.presetGroups.find((g) => g.name === name);
      if (group) jobs.push(group.apply(this._viewer, value));
    }
    if (rest.VJSON) {
      const group = this.presetGroups.find((g) => g.name === 'VJSON');
      if (group) await group.apply(this._viewer, rest.VJSON);
    }
    await Promise.all(jobs);
    this.uiConfig.uiRefresh?.call(this.uiConfig, 'postFrame', true);
    return this;
  }
  async loadPresetGroups(data) {
    if (typeof data === 'string' && data.startsWith('http')) {
      data = await fetch(data).then((r) => r.json());
    }
    for (const [name, presets] of Object.entries(data)) {
      const group = this.presetGroups.find((g) => g.name === name);
      group?.addPresets(presets);
    }
  }
  exportPresetGroups() {
    return Object.fromEntries(
      this.presetGroups
        .map((group) => [group.name, group.presets.map(cleanAsset)])
        .filter(([, value]) => value.length > 0)
    );
  }
  clear() {
    this.presetGroups.forEach((group) => group.clear());
  }
};
PresetLibraryPlugin.PluginType = 'PresetLibraryPlugin';
export { PresetLibraryPlugin };
