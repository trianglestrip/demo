import { AViewerPlugin, makeFilter } from '../core/plugin-base.js';
import { serializeObject, deserializeObject } from '../core/serialization.js';

export class GenericFilterPlugin extends AViewerPlugin {
    _update(viewer) {
        return (this._pass ? this._pass.enabled : false) && this.enabled;
    }
    get enabled() {
        if (this._pass && this._pass.passObject) return this._pass.passObject.enabled;
        return this._enabledTemp;
    }
    set enabled(val) {
        if (this._pass && this._pass.passObject) this._pass.passObject.enabled = val;
        this._enabledTemp = val;
    }
    constructor() {
        super();
        this._enabledTemp = true;
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        const passDef = {
            enabled: true,
            passId: this.passId,
            passObject: this.passCtor(viewer),
            after: this._afterFilters,
            before: this._beforeFilters,
            required: this._requiredFilters,
            set dirty(val) { if (val) viewer.setDirty(); },
            get dirty() { return false; },
            update: () => this._update(viewer)
        };
        this._pass = makeFilter(viewer, passDef);
        if (passDef.passObject && passDef.passObject.onDirty) {
            passDef.passObject.onDirty.push(() => passDef.dirty = true);
        }
        viewer.renderer.registerPass(this._pass);
        this.enabled = this._enabledTemp;
    }
    async onRemove(viewer) {
        if (this._pass) viewer.renderer.unregisterPass(this._pass);
        if (this._pass && this._pass.dispose) this._pass.dispose();
        this._pass = undefined;
        await super.onRemove(viewer);
    }
    get pass() { return this._pass; }
    toJSON(meta) {
        const data = super.toJSON(meta);
        if (!data.type) return data;
        const p = this.pass;
        if (p) data.pass = serializeObject(p.passObject || p, false, meta);
        return data;
    }
    fromJSON(data, meta) {
        if (!super.fromJSON(data, meta)) return null;
        if (data.pass) {
            const p = this.pass;
            if (p) deserializeObject(data.pass, p.passObject || p, false, meta);
        }
        return this;
    }
}
