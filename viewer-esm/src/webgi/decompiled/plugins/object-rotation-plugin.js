import { AViewerPlugin } from '../core/plugin-base.js';
import { Vector3 } from '../three.js';
import { PickingPlugin } from './picking-plugin.js';
import { autoScaleObject3D } from '../generated/remaining-stubs.js';

export function rotateDuplicatedMesh(mesh, count, skips, axis = 'x') {
    if (mesh.userData.rotationCount > 1 && !mesh.userData.rotationRoot) return mesh;
    const parent = mesh.parent;
    if (!parent) throw new Error('No parent');
    if (mesh.userData.cloneParent) {
        const cloneParent = mesh.userData.cloneParent;
        const found = parent.children.find(c => c.uuid === cloneParent);
        if (!found) { console.error("Couldn't find clone root, cannot rotate. maybe a serialization issue?", cloneParent, parent); return mesh; }
        mesh = found;
    }
    let children = parent.children.filter(c => c.userData && c.userData.cloneParent === mesh.uuid)
        .sort((a, b) => a.userData.cloneRotI - b.userData.cloneRotI);
    if (mesh.userData.rotationCount === count && count === children.length && skips === undefined && mesh.userData.rotationAxis === axis) return mesh;
    if (skips === undefined) skips = mesh.userData.rotationSkips || [];
    if (skips !== mesh.userData.rotationSkips) mesh.userData.rotationSkips = [...skips];
    function setRotI(m, i, cnt, ax) {
        m.userData.cloneRotI = i;
        m.userData.rotationCount = cnt;
        m.userData.rotationAxis = ax;
    }
    setRotI(mesh, 0, count, axis);
    mesh.userData.rotationRoot = true;
    mesh.visible = true;
    if (count <= children.length) {
        for (let i = count - 1; i < children.length; i++) {
            parent.remove(children[i]);
            children[i].traverse(c => c.userData = { __disposed: true });
        }
        children = children.slice(0, count);
    }
    for (let i = 1; i < count; i++) {
        const clone = i <= children.length ? children[i - 1] : mesh.clone();
        clone.rotation.copy(mesh.rotation);
        clone.rotation[axis] += (i / count) * Math.PI * 2;
        setRotI(clone, i, count, axis);
        if (i > children.length) parent.add(clone);
        clone.visible = !skips.includes(i);
    }
    mesh.visible = !skips.includes(0);
    return mesh;
}

export let ObjectRotationPlugin = class extends AViewerPlugin {
    async onAdded(viewer) {
        await super.onAdded(viewer);
        const picking = viewer.getPluginByType('Picking');
        if (picking) picking.addEventListener('selectedObjectChanged', this._selectedObjectChanged);
    }
    constructor(enabled = true) {
        super();
        this.rotations = 1;
        this.axis = 'x';
        this.skips = '';
        this._selectedObjectChanged = this._selectedObjectChanged.bind(this);
        this.enabled = enabled;
    }
    _selectedObjectChanged() {
        if (!this.enabled) return;
        const picking = this._viewer ? this._viewer.getPluginByType('Picking') : null;
        const sel = picking ? picking.getSelectedObject() : null;
        if (!sel) {
            if (this.uiConfig && this.uiConfig.uiRefresh) this.uiConfig.uiRefresh('postFrame', true);
            return;
        }
        this.rotations = (sel.userData.rotationRoot && sel.userData.rotationCount) || 1;
        this.skips = (sel.userData.rotationSkips || []).join(',');
        this.axis = sel.userData.rotationAxis || 'x';
        if (this.uiConfig && this.uiConfig.uiRefresh) this.uiConfig.uiRefresh('postFrame', true);
    }
    _paramsChanged() {
        if (!this.enabled) return;
        const picking = this._viewer ? this._viewer.getPluginByType('Picking') : null;
        const sel = picking ? picking.getSelectedObject() : null;
        if (!sel) return;
        if (this.rotations > 1 || sel.userData.rotationCount) {
            const oldCount = sel.userData.rotationCount;
            const result = rotateDuplicatedMesh(sel, this.rotations, this.skips.split(',').map(s => parseInt(s)).filter(f => isFinite(f)), this.axis);
            const newCount = result ? result.userData.rotationCount : undefined;
            if (newCount && newCount !== oldCount) {
                const ancestors = [];
                if (result) result.traverseAncestors(a => ancestors.push(a));
                for (const a of ancestors) {
                    if (a.userData.autoScaled) {
                        autoScaleObject3D(a);
                        if (this._viewer) this._viewer.resetCamera({ rootObject: a, centerOffset: new Vector3(4, 4, 4) });
                        break;
                    }
                }
            }
            if (sel.parent && !sel.userData.__disposed || !(picking && picking.setSelectedObject)) {
                // no-op, the condition mapping is complex in the original
            }
        }
        if (this._viewer) this._viewer.scene.setDirty({ frameFade: false, sceneUpdate: true });
    }
};
