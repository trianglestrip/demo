import { AViewerPlugin } from '../core/plugin-base.js';
import { ObjectPicker } from '../generated/remaining-stubs.js';
import { BoxSelectionWidget } from '../ui/presets.js';
import { serialize } from '../generated/remaining-stubs.js';

export class PickingPlugin extends AViewerPlugin {
    get widgetEnabled() { return this._enableWidget; }
    get picker() { return this._picker; }
    setDirty() { if (this._viewer) this._viewer.setDirty(); }
    constructor(widget = BoxSelectionWidget, _old = false, pickUi = true, autoFocus = false) {
        super();
        this.enabled = true;
        this._enableWidget = true;
        this.autoFocus = false;
        this._onObjectHit = (e) => {
            if (this._viewer) {
                if (this.enabled) this.dispatchEvent(e);
                else e.intersects.selectedObject = null;
            }
        };
        this._uiConfigChildren = [
            { label: 'Enabled', type: 'checkbox', property: [this, 'enabled'] },
            { label: 'AutoFocus', type: 'checkbox', property: [this, 'autoFocus'], onChange: () => { const obj = this.getSelectedObject(); if (this.autoFocus && obj) this.setSelectedObject(obj, true); } }
        ];
        if (widget) this._widget = new widget();
        this._pickUi = pickUi;
        this.autoFocus = autoFocus;
    }
    getSelectedObject() {
        if (!this.enabled) return undefined;
        return (this._picker && this._picker.selectedObject) || undefined;
    }
    setSelectedObject(obj, focus = false) {
        if (!this.enabled || !this._picker) return;
        const restoreAutoFocus = this.autoFocus;
        this.autoFocus = false;
        this._picker.selectedObject = obj || null;
        this.autoFocus = restoreAutoFocus;
        if (restoreAutoFocus || focus) this.focusObject(obj);
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        this._picker = new ObjectPicker(viewer.scene, viewer.canvas, undefined, (obj) => {
            if (!obj.material) return false;
            let node = obj;
            let hasModel = false;
            while (node) {
                if (!node.visible) return false;
                const assetType = (node.userData.iModel !== undefined ? node.userData.iModel : node).assetType;
                if (assetType === 'model') hasModel = true;
                if (assetType === 'widget') return false;
                if (node.userData.userSelectable === false) return false;
                if (node.userData.bboxVisible === false) return false;
                node = node.parent;
            }
            return hasModel;
        });
        if (this._widget) viewer.scene.addWidget(this._widget);
        this._picker.addEventListener('selectedObjectChanged', (e) => {
            this.dispatchEvent(e);
            const selected = (this._picker ? this._picker.selectedObject : undefined) || undefined;
            if (this._pickUi) {
                const objUi = selected ? selected.uiConfig : null;
                const cfg = this.uiConfig;
                cfg.children = [...this._uiConfigChildren];
                if (objUi) cfg.children.push(objUi);
                if (cfg.uiRefresh) cfg.uiRefresh();
            }
            const w = this._widget;
            if (w && this._enableWidget) {
                if (selected) w.attach(selected);
                else w.detach();
            }
            viewer.setDirty();
            if (this.autoFocus) this.focusObject(selected);
        });
        this._picker.addEventListener('hoverObjectChanged', this.dispatchEvent);
        this._picker.addEventListener('hitObject', this._onObjectHit);
        viewer.scene.addEventListener('select', (e) => {
            if (e.value === undefined) console.warn('WebGi: e.value must be set for picking, can be null to unselect');
            else if (e.value.isObject3D) this.setSelectedObject(e.value, this.autoFocus || e.focusCamera);
        });
        viewer.scene.addEventListener('addSceneObject', async (e) => {
            const obj = e.object;
            const selected = this.getSelectedObject();
            if (selected && obj && obj.assetType === 'material' && typeof selected.setMaterial === 'function') {
                if (selected.modelObject && selected.modelObject.isMesh && await viewer.confirm('Applying material: Apply material to the selected object?')) {
                    const mats = selected.material;
                    if (Array.isArray(mats)) {
                        console.warn('WebGi: Dropping on material array not yet fully supported.');
                        selected.setMaterial(obj);
                    } else {
                        let meshes = Array.from((mats && mats.userData.__appliedMeshes) || []);
                        if (meshes.length > 1 ? !(await viewer.confirm('Applying material: Apply to all objects using this material?')) : meshes.length < 1) meshes = [selected];
                        for (const m of meshes) { if (m && m.setMaterial) m.setMaterial(obj); }
                    }
                }
            }
        });
        viewer.scene.addEventListener('sceneUpdate', (e) => {
            if (!e.hierarchyChanged) return;
            const sel = this.getSelectedObject();
            let found = false;
            if (sel) sel.traverseAncestors(p => { if (p === viewer.scene.modelObject) found = true; });
            if (!found) this.setSelectedObject(undefined);
        });
    }
    async focusObject(obj) {
        const cv = this._viewer ? this._viewer.getPluginByType('CameraViews') : null;
        if (cv) {
            const controls = this._viewer.scene.activeCamera.getControls();
            const minDist = (controls ? controls.minDistance : 0.5) + 0.5;
            await cv.animateToFitObject(obj, 1.25, 1000, 'easeOut', { min: minDist, max: 50 });
        }
    }
    enableWidget(enabled) {
        this._enableWidget = enabled;
        if (enabled) {
            const sel = (this._picker ? this._picker.selectedObject : undefined) || undefined;
            if (sel && this._widget) this._widget.attach(sel);
        } else {
            if (this._widget) this._widget.detach();
        }
    }
    get uiConfig() {
        return this._pickUi ? (this._uiConfig || (this._uiConfig = { type: 'panel', label: 'Picker', expanded: true, children: [...this._uiConfigChildren] })) : {};
    }
    get widget() { return this._widget; }
}
PickingPlugin.PluginType = 'Picking';
