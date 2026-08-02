import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { MaterialPreviewGenerator, standardMaterialPropList, serialize, uiToggle, uiSlider, uiVector, uiInput, uiButton, uiFolder, uiCheckbox, uiDropdown, uiImage, uiColor, uiMonitor } from '../generated/remaining-stubs.js';

export class MaterialConfiguratorBasePlugin extends AViewerPlugin {
    constructor() {
        super();
        this.enabled = true;
        this._uiNeedRefresh = false;
        this.applyOnLoad = true;
        this.applyOnLoadForce = false;
        this._refreshUiConfig = () => {
            if (this.enabled && !this.uiConfig.hidden) {
                if (this.uiConfig.uiRefresh) this.uiConfig.uiRefresh('postFrame', true, 100);
            }
        };
        this.dependencies = [AssetManagerPlugin];
        this.variations = [];
        this._selectedMaterial = () => {
            if (!this._picking) return undefined;
            const sel = this._picking.getSelectedObject();
            return (sel && sel.material) || undefined;
        };
        this._uicShowAllVariations = false;
        this.uiConfig = {
            label: 'Material Configurator',
            type: 'folder',
            children: [() => {
                const selMat = this._selectedMaterial();
                return [
                    { type: 'input', label: 'uuid', property: [selMat, 'uuid'], hidden: () => !this._selectedMaterial(), disabled: true },
                    this.createVariationsUiConfig(this.getSelectedVariation()) || (this._uicShowAllVariations ? {} : { type: 'button', label: 'Select a material to see or add variations', readOnly: true }),
                    ...(this._uicShowAllVariations && !this._selectedMaterial() ? this.variations.map(v => this.createVariationsUiConfig(v)) : []),
                    { type: 'button', label: 'Clear variations', hidden: () => !this.getSelectedVariation(), value: async () => { const v = this.getSelectedVariation(); if (v && await this._viewer.confirm('Material configurator: Remove all variations for this material?')) v.materials = []; this.refreshUi(); } },
                    { type: 'button', label: 'Remove completely', hidden: () => !this.getSelectedVariation(), value: async () => { const v = this.getSelectedVariation(); if (v && await this._viewer.confirm('Material configurator: Remove this variation?')) this.removeVariation(v); } },
                    { type: 'button', label: 'Add Variation', hidden: () => !this._selectedMaterial(), value: async () => { const m = this._selectedMaterial(); if (m && (m.name || await (this._viewer ? this._viewer.confirm('Material configurator: Material has no name. Use uuid instead?') : false))) this.addVariation(m); } },
                    { type: 'button', label: 'Refresh Ui', value: () => this.refreshUi() },
                    { type: 'button', label: 'Apply All', value: () => { this.variations.forEach(async v => this.applyVariation(v, v.materials[0].uuid)); } },
                    { type: 'checkbox', label: 'Show All', hidden: () => this._selectedMaterial(), property: () => [this, '_uicShowAllVariations'], onChange: async () => { if (this.uiConfig && this.uiConfig.uiRefresh) this.uiConfig.uiRefresh(); } }
                ];
            }]
        };
        this.addEventListener('deserialize', this.refreshUi);
        this.refreshUi = this.refreshUi.bind(this);
        this._refreshUi = this._refreshUi.bind(this);
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        this._picking = this._viewer ? this._viewer.getPluginByType('Picking') : null;
        this._previewGenerator = new MaterialPreviewGenerator(this._viewer);
        if (this._picking) this._picking.addEventListener('selectedObjectChanged', this._refreshUiConfig);
        viewer.addEventListener('preFrame', this._refreshUi);
    }
    reapplyAll() {
        this.variations.forEach(async v => { if (v.selectedIndex !== undefined) this.applyVariation(v, v.selectedIndex); });
    }
    fromJSON(data, meta) {
        this.variations = [];
        if (!super.fromJSON(data, meta)) return null;
        if ((this.applyOnLoadForce && data.applyOnLoad !== false) || (data.applyOnLoad !== undefined && this.applyOnLoad)) this.reapplyAll();
        return this;
    }
    async onRemove(viewer) {
        if (this._previewGenerator) this._previewGenerator.dispose();
        this._previewGenerator = undefined;
        if (this._picking) this._picking.removeEventListener('selectedObjectChanged', this._refreshUiConfig);
        this.removeEventListener('deserialize', this.refreshUi);
        viewer.removeEventListener('preFrame', this._refreshUi);
        this._picking = undefined;
        return super.onRemove(viewer);
    }
    findVariation(uuidOrName) {
        if (!uuidOrName) return undefined;
        return this.variations.find(v => {
            if (v.regex) {
                const pattern = typeof v.uuid === 'string' ? '^' + v.uuid + '$' : v.uuid;
                return uuidOrName.match(pattern) !== null;
            }
            return v.uuid === uuidOrName;
        });
    }
    getSelectedVariation() {
        const mat = this._selectedMaterial();
        if (!mat) return undefined;
        let v = this.findVariation(mat.uuid) || this.findVariation(mat.name);
        if (v && v.regex === undefined) v.regex = true;
        return v;
    }
    applyVariation(variation, index) {
        const manager = this._viewer ? this._viewer.getManager() : null;
        if (!manager) return false;
        const mat = typeof index === 'string' ? variation.materials.find(m => m.uuid === index) : variation.materials[index];
        if (!mat) return false;
        variation.selectedIndex = variation.materials.indexOf(mat);
        manager.materials.applyMaterial(mat, variation.uuid, variation.regex !== undefined ? variation.regex : true);
        return true;
    }
    getPreview(mat, key, setDirty = true) {
        if (!this._viewer || !mat) return '';
        let preview = '';
        if (key.startsWith('generate:')) {
            preview = this._previewGenerator.generate(mat, key.split(':')[1]);
        } else {
            const val = mat[key] || '#ff00ff';
            preview = val.image ? this._previewGenerator.imageToDataUrl(val.image, 100) : '';
            if (!preview) preview = '#' + (val.isColor ? val.getHexString() : val.toString());
        }
        if (setDirty) this._viewer.setDirty();
        return preview;
    }
    refreshUi() {
        if (this.enabled && this._viewer) this._uiNeedRefresh = true;
    }
    async _refreshUi() {
        if (!this.enabled || !this._viewer || !this._uiNeedRefresh) return;
        this._uiNeedRefresh = false;
        this._refreshUiConfig();
    }
    createVariationsUiConfig(variation) {
        if (!variation) return undefined;
        return {
            type: 'folder',
            label: variation.title,
            uuid: variation.uuid,
            children: [
                { type: 'input', label: 'mapping', property: () => [variation, 'uuid'], onChange: async () => this.refreshUi() },
                { type: 'input', label: 'title', property: () => [variation, 'title'], onChange: async () => this.refreshUi() },
                { type: 'dropdown', label: 'Preview Type', property: () => [variation, 'preview'], onChange: async () => this.refreshUi(), children: ['generate:sphere', 'generate:cube', 'color', 'map', 'emissive', ...Object.keys(standardMaterialPropList || {}).filter(k => k.endsWith('Map'))].map(v => ({ label: v, value: v })) },
                { type: 'checkbox', label: 'regex mapping', property: () => [variation, 'regex'], onChange: async () => this.refreshUi() },
                ...variation.materials.map(m => m.uiConfig ? Object.assign(m.uiConfig, { expanded: false }) : {})
            ]
        };
    }
    removeVariationForMaterial(mat) {
        let v = this.findVariation(mat.uuid);
        if (!v && mat.name.length > 0) v = this.findVariation(mat.name);
        if (v) this.removeVariation(v);
    }
    removeVariation(variation) {
        if (variation) { this.variations.splice(this.variations.indexOf(variation), 1); this.refreshUi(); }
    }
    addVariation(mat, uuid, clone = true) {
        const m = clone && mat.clone ? mat.clone() : mat;
        if (mat && m) {
            let v = this.findVariation(uuid || mat.uuid);
            if (!v && !uuid && mat.name.length > 0) v = this.findVariation(mat.name);
            if (!v) v = this.createVariation(mat, uuid);
            v.materials.push(m);
            this.refreshUi();
        }
    }
    createVariation(mat, uuid) {
        const v = {
            uuid: (uuid || mat.name.length > 0) ? mat.name.replace(/[.*+?^${}()|[\]/\\=!:]/g, '\\$&') : mat.uuid,
            title: mat.name.length > 0 ? mat.name : 'No Name',
            preview: 'generate:sphere',
            materials: [],
            regex: true
        };
        this.variations.push(v);
        return v;
    }
}

export class MaterialConfiguratorPlugin extends MaterialConfiguratorBasePlugin {
    constructor() {
        super();
        this.enableEditContextMenus = false;
    }
    async _refreshUi() {
        if (!await super._refreshUi()) return false;
        // CustomContextGrid handling would go here
        return true;
    }
}
