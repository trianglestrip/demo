import { Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';

export class Dropzone {
    get inputEl() { return this._inputEl; }
    get el() { return this._el; }
    constructor(el, inputEl, listeners) {
        this._el = el;
        this._inputEl = inputEl;
        this._listeners = { drop: [], dropstart: [], droperror: [] };
        this._onDragover = this._onDragover.bind(this);
        this._onDrop = this._onDrop.bind(this);
        this._onSelect = this._onSelect.bind(this);
        if (el) {
            el.addEventListener('dragover', this._onDragover, false);
            el.addEventListener('drop', this._onDrop, false);
        }
        if (inputEl) inputEl.addEventListener('change', this._onSelect);
        if (listeners) {
            for (const [evt, fn] of Object.entries(listeners)) {
                if (fn) this.on(evt, fn);
            }
        }
    }
    on(event, fn) { this._listeners[event].push(fn); return this; }
    _emit(event, data) { this._listeners[event].forEach(fn => fn(data)); return this; }
    destroy() {
        if (this._el) {
            this._el.removeEventListener('dragover', this._onDragover);
            this._el.removeEventListener('drop', this._onDrop);
        }
        if (this._inputEl) this._inputEl.removeEventListener('change', this._onSelect);
    }
    _onDrop(e) {
        e.stopPropagation();
        e.preventDefault();
        this._emit('dropstart');
        const files = Array.from((e.dataTransfer ? e.dataTransfer.files : []) || []);
        const items = Array.from((e.dataTransfer ? e.dataTransfer.items : []) || []);
        if (files.length > 0 || items.length > 0) {
            if (items.length > 0) {
                const entries = items.map(item => item.webkitGetAsEntry());
                this._loadNextEntry(new Map(), entries);
            } else {
                this._emit('drop', { files: new Map(files.map(f => { f.filePath = f.name; return [f.filePath, f]; })) });
            }
        } else {
            this._fail('Required drag-and-drop APIs are not supported in this browser.');
        }
    }
    _onDragover(e) {
        e.stopPropagation();
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    }
    _onSelect(e) {
        if (!this._inputEl) return;
        this._emit('dropstart');
        const fileList = [].slice.call(this._inputEl.files || new FileList());
        const map = new Map();
        fileList.forEach(f => { f.filePath = f.webkitRelativePath || f.name; map.set(f.filePath, f); });
        this._emit('drop', { files: map });
    }
    _loadNextEntry(map, entries) {
        const entry = entries.pop();
        if (entry) {
            if (entry.isFile) {
                entry.file(file => {
                    file.filePath = entry.fullPath;
                    map.set(entry.fullPath, file);
                    this._loadNextEntry(map, entries);
                }, () => console.error('Could not load file: ' + entry.fullPath));
            } else if (entry.isDirectory) {
                const reader = entry.createReader();
                const read = (results) => {
                    if (results.length) {
                        entries = entries.concat(results);
                        reader.readEntries(read);
                    } else {
                        this._loadNextEntry(map, entries);
                    }
                };
                reader.readEntries(read);
            } else {
                console.warn('Unknown asset type: ' + entry.fullPath);
                this._loadNextEntry(map, entries);
            }
        } else {
            this._emit('drop', { files: map });
        }
    }
    _fail(msg) { this._emit('droperror', { message: msg }); }
}

export class DropzonePlugin extends AViewerPlugin {
    constructor(domElement) {
        super();
        this._domElement = domElement;
        this._allowedExtensions = undefined;
        this.importerParams = {
            autoScale: true,
            autoScaleRadius: 2,
            pseudoCenter: false,
            autoCenter: true,
            autoImport: true,
            autoAdd: true,
            centerOffset: new Vector3(0.5, 0.5, 3)
        };
        this.dependencies = [AssetManagerPlugin];
        this.uiConfig = {
            type: 'folder',
            label: 'Drop Options',
            expanded: true,
            children: [
                { label: 'Auto Center', type: 'checkbox', property: [this.importerParams, 'autoCenter'], limitedUi: true },
                { label: 'Auto Scale', type: 'checkbox', property: [this.importerParams, 'autoScale'], limitedUi: true },
                { label: 'Auto scale radius', type: 'slider', bounds: [0.5, 100], property: [this.importerParams, 'autoScaleRadius'] },
                { label: 'Select local file', type: 'button', value: () => this.promptForFile() }
            ]
        };
    }
    onAdded(viewer) {
        this._inputEl = document.createElement('input');
        this._viewer = viewer;
        this._inputEl.type = 'file';
        this._dropzone = new Dropzone(this._domElement || viewer.canvas, this._inputEl, { drop: this._onFileDrop.bind(this) });
    }
    async _onFileDrop({ files }) {
        if (!files) return;
        const viewer = this._viewer;
        if (!viewer) return;
        if (this._allowedExtensions !== undefined) {
            for (const name of files.keys()) {
                const ext = name.split('.').pop().toLowerCase();
                if (!this._allowedExtensions.includes(ext)) files.delete(name);
            }
        }
        if (files.size < 1) return;
        const am = viewer.getPlugin(AssetManagerPlugin);
        const event = { type: 'drop', files };
        if (this.importerParams.autoImport) {
            const opts = { allowedExtensions: this.allowedExtensions, ...this.importerParams };
            event.imported = await (am.importer ? am.importer.importFiles(files, opts) : undefined);
            if (this.importerParams.autoAdd) {
                const assets = [...(event.imported ? event.imported.values() : [])].flat(2).filter(x => !!x);
                event.assets = am.addProcessedAssets(assets, { ...this.importerParams });
                if (!opts._rootSceneImported) {
                    for (const a of event.assets) {
                        if (a.modelObject) a.modelObject.dispatchEvent({ type: 'select', value: a.modelObject });
                    }
                }
            }
        }
        this.dispatchEvent(event);
    }
    promptForFile() {
        if (this._inputEl) this._inputEl.click();
    }
    onRemove(viewer) {
        if (this._dropzone) this._dropzone.destroy();
        this._dropzone = undefined;
        this._viewer = undefined;
    }
    get allowedExtensions() { return this._allowedExtensions; }
    set allowedExtensions(val) {
        this._allowedExtensions = val;
        if (this._inputEl) this._inputEl.accept = val ? val.map(e => '.' + e).join(', ') : '';
    }
}
DropzonePlugin.PluginType = 'Dropzone';

export function legacySeparateMapSamplerUVFix(version, objects) {
    const parts = (version.version ? version.version : '0.0.0').split('.').map(s => parseInt(s));
    if (version.type !== 'ViewerApp' || parts[0] !== 0 || !(parts[1] < 7 || (parts[1] === 7 && parts[2].toString()[0] < '6'))) return;
    const materials = new Set();
    objects.forEach(obj => obj.traverse(child => { if (child.material) materials.add(child.material); }));
    materials.forEach(mat => {
        const map = mat.map;
        if (!map) return;
        const r = map.repeat, n = map.offset, c = map.center, o = map.rotation;
        ['alphaMap', 'aoMap', 'bumpMap', 'displacementMap', 'emissiveMap', 'lightMap', 'metalnessMap', 'normalMap', 'roughnessMap', 'transmissionMap'].forEach(key => {
            const m = mat[key];
            if (m) { m.repeat.copy(r); m.offset.copy(n); m.center.copy(c); m.rotation = o; m.needsUpdate = true; }
        });
        mat.needsUpdate = true;
    });
}
