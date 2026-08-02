import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GLTFMaterialsVariantsExtensionImport } from './gltf-material-extension-imports.js';
import { khrMaterialsVariantsGLTF } from '../generated/remaining-stubs.js';

function safeRegister(viewer, entry) {
    const mgr = viewer.getManager?.();
    const imp = mgr?.importer;
    if (imp?.register) imp.register(entry);
}

function safeUnregister(viewer, entry) {
    const mgr = viewer.getManager?.();
    const imp = mgr?.importer;
    if (imp?.importers) {
        const idx = imp.importers.indexOf(entry);
        if (idx !== -1) imp.importers.splice(idx, 1);
    }
}

export class FBXLoadPlugin extends AViewerPlugin {
    static PluginType = 'FBXLoadPlugin';
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._importer = {
            ext: ['fbx'],
            importScene: true,
            async loadAsync(url, onProgress) {
                const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
                const loader = new FBXLoader();
                return await loader.loadAsync(url, onProgress);
            }
        };
    }
    async onAdded(viewer) {
        safeRegister(viewer, this._importer);
    }
    async onDispose() {}
    async onRemove(viewer) {
        safeUnregister(viewer, this._importer);
    }
}

export class KTX2LoadPlugin extends AViewerPlugin {
    static PluginType = 'KTX2LoadPlugin';
    static TRANSCODER_LIBRARY_PATH = 'https://cdn.jsdelivr.net/gh/BinomialLLC/basis_universal@master/webgl/transcoder/build/';
    static SAVE_SOURCE_BLOBS = false;
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._importer = {
            ext: ['ktx2'],
            importScene: false,
            async loadAsync(url, onProgress) {
                const { KTX2Loader } = await import('three/addons/loaders/KTX2Loader.js');
                const loader = new KTX2Loader();
                loader.setTranscoderPath(KTX2LoadPlugin.TRANSCODER_LIBRARY_PATH)
                    .detectSupport(viewer.renderer.rendererObject);
                const buffer = await (await fetch(url)).arrayBuffer();
                const texture = await loader.parse(buffer);
                if (KTX2LoadPlugin.SAVE_SOURCE_BLOBS) {
                    const srcBuffer = new Uint8Array(buffer.slice(0));
                    texture.source._sourceImgBuffer = srcBuffer;
                    texture.userData.mimeType = 'image/ktx2';
                    texture.source._canSerialize = true;
                    texture.toJSON = (meta) => serializeTextureInExtras(texture, meta, texture.name, 'image/ktx2');
                    texture.clone = () => { throw new Error('ktx2 texture cloning not supported'); };
                }
                return texture;
            }
        };
    }
    async onAdded(viewer) {
        safeRegister(viewer, this._importer);
    }
    async onDispose() {
        this._importer = undefined;
    }
    async onRemove(viewer) {
        safeUnregister(viewer, this._importer);
        this._importer = undefined;
    }
}

export class EXRLoadPlugin extends AViewerPlugin {
    static PluginType = 'EXRLoadPlugin';
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._importer = {
            ext: ['exr'],
            importScene: false,
            async loadAsync(url, onProgress) {
                const { FloatType, HalfFloatType } = await import('three');
                const { EXRLoader } = await import('three/addons/loaders/EXRLoader.js');
                const loader = new EXRLoader();
                const caps = viewer.renderer.rendererObject.capabilities;
                const texType = caps.isFloat32 ? FloatType : HalfFloatType;
                loader.setDataType(texType);
                return await loader.loadAsync(url, onProgress);
            }
        };
    }
    async onAdded(viewer) {
        safeRegister(viewer, this._importer);
    }
    async onDispose() {
        this._importer = undefined;
    }
    async onRemove(viewer) {
        safeUnregister(viewer, this._importer);
        this._importer = undefined;
    }
}

export class ObjMtlLoadPlugin extends AViewerPlugin {
    static PluginType = 'ObjMtlLoadPlugin';
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._importer1 = { ext: ['obj'], importScene: true };
        this._importer2 = { ext: ['mtl'], importScene: false };
    }
    async onAdded(viewer) {
        safeRegister(viewer, this._importer1);
        safeRegister(viewer, this._importer2);
    }
    async onDispose() {}
    async onRemove(viewer) {
        safeUnregister(viewer, this._importer1);
        safeUnregister(viewer, this._importer2);
    }
}

export class STLLoadPlugin extends AViewerPlugin {
    static PluginType = 'STLLoadPlugin';
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._importer = {
            ext: ['stl'],
            importScene: true,
            async loadAsync(url, onProgress) {
                const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
                const loader = new STLLoader();
                return await loader.loadAsync(url, onProgress);
            }
        };
    }
    async onAdded(viewer) {
        safeRegister(viewer, this._importer);
    }
    async onDispose() {
        this._importer = undefined;
    }
    async onRemove(viewer) {
        safeUnregister(viewer, this._importer);
        this._importer = undefined;
    }
}

export class Rhino3dmLoadPlugin extends AViewerPlugin {
    static PluginType = 'Rhino3dmLoadPlugin';
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._importer = { ext: ['3dm'], importScene: true };
        this.importMaterials = true;
        this.forceLayerMaterials = false;
        this.replaceWithInstancedMesh = false;
        this.hideLineMesh = false;
        this.hidePointMesh = true;
        this.loadUserDataStrings = true;
    }
    _refresh() {
        const L = Rhino3dmLoadPlugin;
        L.ImportMaterials = this.importMaterials;
        L.ForceLayerMaterials = this.forceLayerMaterials;
        L.ReplaceWithInstancedMesh = this.replaceWithInstancedMesh;
        L.HideLineMesh = this.hideLineMesh;
        L.HidePointMesh = this.hidePointMesh;
        L.LoadUserDataStrings = this.loadUserDataStrings;
        L.LoadUserDataWarnings = false;
    }
    async onAdded(viewer) {
        safeRegister(viewer, this._importer);
        this._refresh();
    }
    async onDispose() {}
    async onRemove(viewer) {
        safeUnregister(viewer, this._importer);
    }
}

export class GLTFMeshOptPlugin extends AViewerPlugin {
    static PluginType = 'GLTFMeshOptPlugin';
    static DECODER_URL = 'https://unpkg.com/meshoptimizer@0.20.0/meshopt_decoder.module.js';
    constructor() {
        super();
        this.dependencies = [AssetManagerPlugin];
        this._script = null;
    }
    async onAdded() {
        const script = document.createElement('script');
        script.type = 'module';
        script.innerHTML = `import { MeshoptDecoder } from ${JSON.stringify(GLTFMeshOptPlugin.DECODER_URL)};\nwindow.MeshoptDecoder = MeshoptDecoder`;
        document.head.appendChild(script);
        this._script = script;
    }
    async onDispose() {}
    async onRemove() {
        if (this._script) {
            document.head.removeChild(this._script);
            this._script = undefined;
        }
    }
}

export class GLTFKHRMaterialVariantsPlugin extends AViewerPlugin {
    static PluginType = 'GLTFKHRMaterialVariantsPlugin';
    constructor() {
        super();
        this.enabled = true;
        this.toJSON = undefined;
        this.dependencies = [AssetManagerPlugin];
        this.variants = {};
        this.selectedVariant = '';
        this._objectAdded = (event) => {
            const obj = event.object;
            if (obj?.assetType === 'model' && obj.modelObject && this._viewer) {
                obj.modelObject.traverse((child) => {
                    if (child.userData._variantMaterials) {
                        for (const v of Object.values(child.userData._variantMaterials)) {
                            if (v?.material) {
                                v.material = this._viewer.getManager?.()?.materials?.processMaterial(v.material, {}) || v.material;
                            }
                        }
                    }
                    const importData = child.userData?.__importData?.[khrMaterialsVariantsGLTF()];
                    if (!importData) return;
                    const names = importData.names || [];
                    for (const name of names) {
                        if (!this.variants[name]) this.variants[name] = [];
                        this.variants[name].push(child);
                    }
                    delete child.userData.__importData[khrMaterialsVariantsGLTF()];
                });
                this.uiConfig?.uiRefresh?.();
            }
        };
        this.uiConfig = {
            type: 'folder',
            label: 'KHR Material Variants',
            children: [
                () => ({
                    children: [null, ...Object.keys(this.variants)].map((k) => k ? { label: k } : { label: 'none', value: '' }),
                    type: 'dropdown',
                    label: 'Variant',
                    property: [this, 'selectedVariant']
                })
            ]
        };
        this._loaderCreate = this._loaderCreate.bind(this);
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        viewer.scene.addEventListener('addSceneObject', this._objectAdded);
        const mgr = viewer.getPlugin(AssetManagerPlugin);
        mgr?.importer?.addEventListener?.('loaderCreate', this._loaderCreate);
        const exporter = mgr?.exporter?.getExporter?.('gltf', 'glb');
        if (exporter?.extensions) {
            exporter.extensions.push('gltfExporterMaterialsVariantsExtensionExport');
        }
    }
    _loaderCreate({ loader }) {
        if (loader.isGLTFLoader2) {
            loader.register((parser) => new GLTFMaterialsVariantsExtensionImport(parser));
        }
    }
    async onRemove(viewer) {
        viewer.scene.removeEventListener('addSceneObject', this._objectAdded);
        const mgr = viewer.getPlugin(AssetManagerPlugin);
        mgr?.importer?.removeEventListener?.('loaderCreate', this._loaderCreate);
        const exporter = mgr?.exporter?.getExporter?.('gltf', 'glb');
        if (exporter?.extensions) {
            const idx = exporter.extensions.indexOf('gltfExporterMaterialsVariantsExtensionExport');
            if (idx !== -1) exporter.extensions.splice(idx, 1);
        }
        this.variants = {};
        await super.onRemove(viewer);
    }
    _variantChanged() {
        this.applyVariant(this.selectedVariant || '', true);
    }
    applyVariant(name, force = false, targets, traverse = true) {
        if (!force && !targets && this.selectedVariant === name) return;
        if (!name) return;
        if (!targets) {
            this.selectedVariant = name;
            targets = this.variants[name] || [];
        } else {
            targets = Array.isArray(targets) ? targets : [targets];
        }
        for (const obj of targets) {
            const visited = new Set();
            const apply = (child) => {
                if (!child.userData._variantMaterials || visited.has(child)) return;
                const matInfo = name ? child.userData._variantMaterials[name] : undefined;
                const targetMat = matInfo?.material || child.userData._originalMaterial;
                if (targetMat) {
                    if (!child.userData._originalMaterial) child.userData._originalMaterial = child.material;
                    child.setMaterial?.(targetMat);
                }
                visited.add(child);
            };
            if (traverse) obj.traverse(apply);
            else apply(obj);
        }
    }
}
