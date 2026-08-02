import { deserializeObject } from '../core/serialization.js';
import { khrMaterialsVariantsGLTF } from '../generated/remaining-stubs.js';

const LinearSRGBColorSpace = 'srgb-linear';

function ensureUniqueNames(names) {
    const count = {};
    return names.map((n) => {
        if (!count[n]) { count[n] = 1; return n; }
        count[n]++;
        return n + '_' + (count[n] - 1);
    });
}

function mappingsArrayToTable(mappings, names) {
    const table = {};
    for (const m of mappings) {
        const name = names[m.variant];
        if (!table[name]) table[name] = [];
        table[name].push({ material: undefined, gltfMaterialIndex: m.material });
    }
    const result = {};
    for (const [name, variants] of Object.entries(table)) {
        result[name] = variants[0];
    }
    return result;
}

function compatibleObject(obj) {
    return obj.isMesh || obj.isSkinnedMesh;
}

export class GLTFMaterialsVariantsExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = khrMaterialsVariantsGLTF();
    }
    async afterRoot(root) {
        const parser = this.parser;
        const json = parser.json;
        if (!json.extensions || !json.extensions[this.name]) return;
        const variants = json.extensions[this.name].variants || [];
        const names = ensureUniqueNames(variants.map((v) => v.name));
        for (const scene of root.scenes) {
            scene.traverse((child) => {
                const assoc = parser.associations.get(child);
                if (!assoc || assoc.meshes === undefined || assoc.primitives === undefined) return;
                const ext = json.meshes[assoc.meshes].primitives[assoc.primitives].extensions;
                if (ext && ext[this.name]) {
                    child.userData._variantMaterials = mappingsArrayToTable(ext[this.name], names);
                }
            });
        }
        await Promise.all(root.scenes.map(async (scene) => {
            const promises = [];
            scene.traverse((child) => {
                if (compatibleObject(child)) {
                    promises.push((async () => {
                        const originalMat = child.material;
                        const vm = child.userData._variantMaterials;
                        const innerPromises = [];
                        for (const key in vm) {
                            const entry = vm[key];
                            if (entry.material) continue;
                            const matIdx = entry.gltfMaterialIndex;
                            innerPromises.push(parser.getDependency('material', matIdx).then((mat) => {
                                child.material = mat;
                                parser.assignFinalMaterial(child);
                                entry.material = child.material;
                            }));
                        }
                        await Promise.all(innerPromises);
                        child.material = originalMat;
                    })());
                }
            });
            if (!scene.userData.__importData) scene.userData.__importData = {};
            scene.userData.__importData[khrMaterialsVariantsGLTF()] = { names };
            await Promise.all(promises);
        }));
    }
}

export class GLTFMaterialsThinFilmLayerExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_thin_film_layer';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        material.userData._thinFilmLayer = deserializeObject(ext, material.userData._thinFilmLayer, false, {});
    }
}

export class GLTFMaterialsCustomBumpMapExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_custom_bump_map';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        const promises = [];
        if (!material.userData) material.userData = {};
        material.userData._hasCustomBump = true;
        material.userData._customBumpScale = ext.customBumpScale ?? 0;
        const map = ext.customBumpMap;
        if (map) {
            promises.push(this.parser.assignTexture(material.userData, '_customBumpMap', map).then((tex) => {
                tex.colorSpace = LinearSRGBColorSpace;
            }));
        }
        await Promise.all(promises);
    }
}

export class GLTFMaterialsAnisotropyExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_anisotropy';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        const promises = [];
        if (!material.userData) material.userData = {};
        material.userData._isAnisotropic = true;
        material.userData._anisotropyFactor = ext.anisotropyFactor ?? 0;
        material.userData._anisotropyNoise = ext.anisotropyNoiseFactor ?? ext.anisotropyNoise ?? 0;
        let mode = ext.anisotropyDirectionMode;
        let dir = ext.anisotropyDirection;
        if (!mode) mode = ext.anisotropyTextureMode;
        if (!dir) dir = ext.anisotropyRotation;
        material.userData._anisotropyDirectionMode = mode && typeof dir?.index === 'number' ? mode : 'CONSTANT';
        if (mode === 'ROTATION' || mode === 'DIRECTION') {
            promises.push(this.parser.assignTexture(material.userData, '_anisotropyDirectionMap', dir).then((tex) => {
                tex.colorSpace = LinearSRGBColorSpace;
            }));
        } else {
            material.userData._anisotropyDirection = dir ?? 0;
        }
        await Promise.all(promises);
    }
    afterRoot(root) {
        root.scene?.traverse((child) => {
            if (!child.material?.userData?._isAnisotropic) return;
            const geo = child.geometry;
            if (!geo.attributes.tangent) {
                geo.computeTangents();
                geo.attributes.tangent.needsUpdate = true;
            }
        });
        return null;
    }
}

export class GLTFMaterialsFragmentClippingExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_fragment_clipping';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        material.userData._fragmentClippingExt = deserializeObject(ext, material.userData._fragmentClippingExt, false, {});
    }
}

export class GLTFMaterialsNoiseBumpMaterialExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_noise_bump';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        material.userData._noiseBumpMat = deserializeObject(ext, material.userData._noiseBumpMat, false, {});
    }
}

export class GLTFMaterialsSSBevelExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_ss_bevel';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        material.userData._ssBevel = deserializeObject(ext, material.userData._ssBevel, false, {});
    }
}

export class GLTFMaterialsTriplanarMappingExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_triplanar_mapping';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        if (!material.userData._triplanarMapping) material.userData._triplanarMapping = {};
        material.userData._triplanarMapping.enable = true;
        if (material.userData._triplanarMapping.scaleFactor === undefined) material.userData._triplanarMapping.scaleFactor = 1;
        if (material.userData._triplanarMapping.blendFactor === undefined) material.userData._triplanarMapping.blendFactor = 1;
        if (material.userData._triplanarMapping.offsetFactor === undefined) material.userData._triplanarMapping.offsetFactor = 0;
        material.userData._triplanarMapping = deserializeObject(ext, material.userData._triplanarMapping, false, {});
    }
}

export class GLTFMaterialsClearcoatTintExtensionImport {
    constructor(parser) {
        this.parser = parser;
        this.name = 'WEBGI_materials_clearcoat_tint';
    }
    async extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        deserializeObject(ext, material.userData._clearcoatTint, false, {});
    }
}

export class GLTFMaterialsGemInclusionsExtensionImport {
    constructor(parser, viewer) {
        this.parser = parser;
        this._viewer = viewer;
        this.name = 'WEBGI_materials_gem_inclusions';
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (!material.userData) material.userData = {};
        material.userData._gemInclusions = true;
        const resources = ext.resources ? await this._viewer.assetManager.importConfigResources(ext.resources) : undefined;
        material.userData._gemInclusions = deserializeObject(ext, material.userData._gemInclusions, false, resources);
        function importTextures(texInfo, mat, matJson, p, prop, arr) {
            if (!texInfo) return;
            arr.push(parser.assignTexture(mat.userData, prop, texInfo));
        }
        importTextures(ext.roughnessMap, material, json, parser, 'roughnessMap', promises);
        importTextures(ext.incRoughnessMap, material, json, parser, 'incRoughnessMap', promises);
        importTextures(ext.inclusionMap, material, json, parser, 'inclusionMap', promises);
        importTextures(ext.normalMap, material, json, parser, 'normalMap', promises);
        importTextures(ext.inclusionNormalMap, material, json, parser, 'inclusionNormalMap', promises);
        await Promise.all(promises);
    }
}
