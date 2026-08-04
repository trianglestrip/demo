import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { MeshStandardMaterial2 } from '../materials/mesh-materials.js';
import { DiamondMaterial } from '../materials/diamond-material.js';
import { CustomContextGrid, tippy_esm, esm_browser_v4, serialize, uiToggle, uiInput, uiSlider, uiFolder, uiButton, uiDropdown, MaterialPreviewGenerator } from '../core/remaining-stubs.js';
import { generateUiConfig } from '../scene/camera-utils.js';

export class MaterialLibraryBasePlugin extends AViewerPlugin {
    constructor() {
        super();
        this.enabled = true;
        this._uiNeedRefresh = false;
        this._refreshUiConfig = () => {
            if (this.enabled) this.uiConfig?.uiRefresh?.call(this.uiConfig, 'postFrame', true);
        };
        this.dependencies = [AssetManagerPlugin];
        this._selectedObject = () => this._picking?.getSelectedObject();
        this._selectedMaterial = () => this._selectedObject()?.material;
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        this.refreshUi = this.refreshUi.bind(this);
        this._refreshUi = this._refreshUi.bind(this);
        this._picking = viewer.getPluginByType('Picking');
        this._previewGenerator = new MaterialPreviewGenerator(this._viewer);
        this._picking?.addEventListener('selectedObjectChanged', this._refreshUiConfig);
        viewer.addEventListener('preFrame', this._refreshUi);
        this.addEventListener('deserialize', this.refreshUi);
    }
    async onRemove(viewer) {
        this._previewGenerator?.dispose?.();
        this._previewGenerator = undefined;
        this._picking?.removeEventListener('selectedObjectChanged', this._refreshUiConfig);
        this.removeEventListener('deserialize', this.refreshUi);
        viewer.removeEventListener('preFrame', this._refreshUi);
        this._picking = undefined;
        return super.onRemove(viewer);
    }
    refreshUi() {
        if (this.enabled) this._uiNeedRefresh = true;
    }
    async _refreshUi() {
        if (this._uiNeedRefresh && this.enabled) this._refreshUiConfig();
        this._uiNeedRefresh = false;
        return false;
    }
}
MaterialLibraryBasePlugin.PluginType = 'MaterialLibraryBasePlugin';

export class MaterialLibraryPlugin extends MaterialLibraryBasePlugin {
    constructor() {
        super();
        this.replaceMaterial = false;
        this.uiConfig = {
            type: 'folder',
            label: 'Material Library',
            uuid: esm_browser_v4 ? esm_browser_v4() : 'uuid',
            children: [...generateUiConfig(this), () => ({
                type: 'dropdown',
                label: 'Apply Material',
                limitedUi: true,
                hidden: () => !this._selectedObject(),
                children: [
                    { label: 'select one', value: '' },
                    ...((this._viewer ? this._viewer.getPlugin(AssetManagerPlugin).materials.getAllMaterials().map(m => ({ label: m.name || m.uuid, value: m.uuid })) : []) || [])
                ],
                getValue: () => { const m = this._selectedMaterial(); return m ? m.uuid : undefined; },
                setValue: (uuid) => {
                    const am = this._viewer ? this._viewer.getPlugin(AssetManagerPlugin) : null;
                    const mat = am ? am.materials.findMaterial(uuid) : null;
                    if (mat) {
                        if (this.replaceMaterial) {
                            const sel = this._selectedObject();
                            if (sel && sel.setMaterial) sel.setMaterial(mat);
                        } else {
                            const current = this._selectedMaterial();
                            if (current) {
                                const name = current.name;
                                const cuid = current.uuid;
                                current.copyProps(mat);
                                current.name = name;
                                current.uuid = cuid;
                                if (current.userData.uuid) current.userData.uuid = cuid;
                            }
                        }
                    }
                    this._refreshUi();
                }
            })]
        };
    }
    async _refreshUi() {
        if (!await super._refreshUi()) return false;
        const slugs = [MeshStandardMaterial2.TypeSlug, DiamondMaterial.TypeSlug];
        const am = this._viewer ? this._viewer.getPlugin(AssetManagerPlugin) : null;
        const matManager = am ? am.materials : null;
        const groups = slugs.map(slug => [slug, matManager ? matManager.getMaterialsOfType(slug) : []]);
        CustomContextGrid.RemoveAll(MaterialLibraryPlugin.PluginType);
        for (const [slug, mats] of groups) {
            CustomContextGrid.Create(MaterialLibraryPlugin.PluginType, slug, 5, 20, 0,
                (mats || []).filter(m => !m.userData.runtimeMaterial).map(m => {
                    let preview;
                    const key = 'generate:sphere';
                    if (key.startsWith('generate:')) {
                        preview = this._previewGenerator.generate(m, key.split(':')[1]);
                    } else {
                        const val = m[key] || '#ff00ff';
                        preview = val.image ? this._imageToDataUrl(val.image, 100) : this._colorToHex(val);
                    }
                    return { id: m.uuid, image: preview, onClick: (uuid) => { const fm = matManager ? matManager.findMaterial(uuid) : null; if (fm && fm.userData.__appliedMeshes && fm.userData.__appliedMeshes.size) { const first = fm.userData.__appliedMeshes.keys().next().value; if (first) first.dispatchEvent({ type: 'select', value: first }); } }, tooltip: m.name || m.uuid };
                }),
                (el, item) => tippy_esm ? tippy_esm(el, { placement: 'bottom', content: item.tooltip }) : null
            );
        }
        if (CustomContextGrid.RebuildUi && this._viewer) CustomContextGrid.RebuildUi(this._viewer.container);
        return true;
    }
}
