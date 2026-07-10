export class PresetGroup { constructor() { this.name = this.constructor.name; } async apply(_viewer, preset) { return Array.isArray(preset) ? preset : [preset]; } }
export class BackgroundPresetGroup extends PresetGroup { constructor() { super(); this.name = 'Background'; } }
export class EnvironmentPresetGroup extends PresetGroup { constructor() { super(); this.name = 'Environment'; } async apply(viewer, preset) { const result = await super.apply(viewer, preset); const env = result?.[0]; if (env) viewer.scene.environment = env; return env; } }
export class PluginPresetGroup extends PresetGroup {}
export class ModelStagePresetGroup extends PresetGroup { constructor() { super(); this.name = 'ModelStage'; } }
export class MaterialLibPresetGroupPresetGroup extends PluginPresetGroup { constructor() { super(); this.name = 'MaterialLibraries'; } }
export class VJSONPresetGroup extends PresetGroup { constructor() { super(); this.name = 'VJSON'; } }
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
