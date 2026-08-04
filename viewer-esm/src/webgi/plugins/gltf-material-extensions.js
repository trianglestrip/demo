const EXTENSIONS = {
    KHR_MATERIALS_UNLIT: 'KHR_materials_unlit',
    KHR_MATERIALS_EMISSIVE_STRENGTH: 'KHR_materials_emissive_strength',
    KHR_MATERIALS_CLEARCOAT: 'KHR_materials_clearcoat',
    KHR_MATERIALS_IRIDESCENCE: 'KHR_materials_iridescence',
    KHR_MATERIALS_SHEEN: 'KHR_materials_sheen',
    KHR_MATERIALS_TRANSMISSION: 'KHR_materials_transmission',
    KHR_MATERIALS_VOLUME: 'KHR_materials_volume',
    KHR_MATERIALS_IOR: 'KHR_materials_ior',
    KHR_MATERIALS_SPECULAR: 'KHR_materials_specular',
    EXT_MATERIALS_BUMP: 'EXT_materials_bump',
    KHR_MATERIALS_ANISOTROPY: 'KHR_materials_anisotropy',
};
const GLTFMaterialsBumpMapExtensionName = 'WEBGI_materials_bump_map';
const GLTFMaterialsDisplacementMapExtensionName = 'WEBGI_materials_displacement_map';
const GLTFMaterialsLightMapExtensionName = 'WEBGI_materials_light_map';
const GLTFMaterialsAlphaMapExtensionName = 'WEBGI_materials_alpha_map';

const LinearSRGBColorSpace = 'srgb-linear';

const GLTFLoader_ObjectConstructors = {
    MeshBasicMaterial: 'MeshBasicMaterial',
    MeshPhysicalMaterial: 'MeshPhysicalMaterial',
    MeshStandardMaterial: 'MeshStandardMaterial',
};

let _Color, _Vector2;
async function _getThree() {
    if (!_Color) {
        const three = await import('three');
        _Color = three.Color;
        _Vector2 = three.Vector2;
    }
    return { Color: _Color, Vector2: _Vector2 };
}

export class GLTFMaterialsUnlitExtension {
    constructor() {
        this.name = EXTENSIONS.KHR_MATERIALS_UNLIT;
    }
    getMaterialType() {
        return GLTFLoader_ObjectConstructors.MeshBasicMaterial;
    }
    async extendMaterialParams(_, material, parser) {
        const { Color } = await _getThree();
        const promises = [];
        material.color = new Color(1, 1, 1);
        material.opacity = 1;
        const pbr = parser.pbrMetallicRoughness;
        if (pbr) {
            if (Array.isArray(pbr.baseColorFactor)) {
                const f = pbr.baseColorFactor;
                material.color.setRGB(f[0], f[1], f[2], LinearSRGBColorSpace);
                material.opacity = f[3];
            }
            if (pbr.baseColorTexture !== undefined) {
                promises.push(parser.assignTexture(material, 'map', pbr.baseColorTexture, LinearSRGBColorSpace));
            }
        }
        await Promise.all(promises);
    }
}

export class GLTFMaterialsEmissiveStrengthExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_EMISSIVE_STRENGTH;
    }
    extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const strength = json.extensions[this.name].emissiveStrength;
        if (strength !== undefined) material.emissiveIntensity = strength;
    }
}

export class GLTFMaterialsClearcoatExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_CLEARCOAT;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const { Vector2 } = await _getThree();
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.clearcoatFactor !== undefined) material.clearcoat = ext.clearcoatFactor;
        if (ext.clearcoatTexture !== undefined) promises.push(parser.assignTexture(material, 'clearcoatMap', ext.clearcoatTexture));
        if (ext.clearcoatRoughnessFactor !== undefined) material.clearcoatRoughness = ext.clearcoatRoughnessFactor;
        if (ext.clearcoatRoughnessTexture !== undefined) promises.push(parser.assignTexture(material, 'clearcoatRoughnessMap', ext.clearcoatRoughnessTexture));
        if (ext.clearcoatNormalTexture !== undefined) {
            promises.push(parser.assignTexture(material, 'clearcoatNormalMap', ext.clearcoatNormalTexture));
            if (ext.clearcoatNormalTexture.scale !== undefined) {
                const s = ext.clearcoatNormalTexture.scale;
                material.clearcoatNormalScale = new Vector2(s, s);
            }
        }
        await Promise.all(promises);
    }
}

export class GLTFMaterialsIridescenceExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_IRIDESCENCE;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.iridescenceFactor !== undefined) material.iridescence = ext.iridescenceFactor;
        if (ext.iridescenceTexture !== undefined) promises.push(parser.assignTexture(material, 'iridescenceMap', ext.iridescenceTexture));
        if (ext.iridescenceIor !== undefined) material.iridescenceIOR = ext.iridescenceIor;
        if (material.iridescenceThicknessRange === undefined) material.iridescenceThicknessRange = [100, 400];
        if (ext.iridescenceThicknessMinimum !== undefined) material.iridescenceThicknessRange[0] = ext.iridescenceThicknessMinimum;
        if (ext.iridescenceThicknessMaximum !== undefined) material.iridescenceThicknessRange[1] = ext.iridescenceThicknessMaximum;
        if (ext.iridescenceThicknessTexture !== undefined) promises.push(parser.assignTexture(material, 'iridescenceThicknessMap', ext.iridescenceThicknessTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsSheenExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_SHEEN;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const { Color } = await _getThree();
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        material.sheenColor = new Color(0, 0, 0);
        material.sheenRoughness = 0;
        material.sheen = 1;
        const ext = json.extensions[this.name];
        if (ext.sheenColorFactor !== undefined) {
            const f = ext.sheenColorFactor;
            material.sheenColor.setRGB(f[0], f[1], f[2], LinearSRGBColorSpace);
        }
        if (ext.sheenRoughnessFactor !== undefined) material.sheenRoughness = ext.sheenRoughnessFactor;
        if (ext.sheenColorTexture !== undefined) promises.push(parser.assignTexture(material, 'sheenColorMap', ext.sheenColorTexture, LinearSRGBColorSpace));
        if (ext.sheenRoughnessTexture !== undefined) promises.push(parser.assignTexture(material, 'sheenRoughnessMap', ext.sheenRoughnessTexture));
        if (json.extras && json.extras.sheenFactor !== undefined) {
            material.sheen = json.extras.sheenFactor;
            delete json.extras.sheenFactor;
        }
        await Promise.all(promises);
    }
}

export class GLTFMaterialsTransmissionExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_TRANSMISSION;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.transmissionFactor !== undefined) material.transmission = ext.transmissionFactor;
        if (ext.transmissionTexture !== undefined) promises.push(parser.assignTexture(material, 'transmissionMap', ext.transmissionTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsVolumeExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_VOLUME;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const { Color } = await _getThree();
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        material.thickness = ext.thicknessFactor !== undefined ? ext.thicknessFactor : 0;
        if (ext.thicknessTexture !== undefined) promises.push(parser.assignTexture(material, 'thicknessMap', ext.thicknessTexture));
        material.attenuationDistance = ext.attenuationDistance || Infinity;
        const color = ext.attenuationColor || [1, 1, 1];
        material.attenuationColor = new Color().setRGB(color[0], color[1], color[2], LinearSRGBColorSpace);
        await Promise.all(promises);
    }
}

export class GLTFMaterialsIorExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_IOR;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    extendMaterialParams(matIndex, material) {
        const json = this.parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        material.ior = json.extensions[this.name].ior ?? 1.5;
    }
}

export class GLTFMaterialsSpecularExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_SPECULAR;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const { Color } = await _getThree();
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        material.specularIntensity = ext.specularFactor ?? 1;
        if (ext.specularTexture !== undefined) promises.push(parser.assignTexture(material, 'specularIntensityMap', ext.specularTexture));
        const colorFactor = ext.specularColorFactor || [1, 1, 1];
        material.specularColor = new Color().setRGB(colorFactor[0], colorFactor[1], colorFactor[2], LinearSRGBColorSpace);
        if (ext.specularColorTexture !== undefined) promises.push(parser.assignTexture(material, 'specularColorMap', ext.specularColorTexture, LinearSRGBColorSpace));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsBumpExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.EXT_MATERIALS_BUMP;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        material.bumpScale = ext.bumpFactor ?? 1;
        if (ext.bumpTexture !== undefined) promises.push(parser.assignTexture(material, 'bumpMap', ext.bumpTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsAnisotropyExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = EXTENSIONS.KHR_MATERIALS_ANISOTROPY;
    }
    getMaterialType(matIndex) {
        const json = this.parser.json.materials[matIndex];
        return json.extensions && json.extensions[this.name] ? GLTFLoader_ObjectConstructors.MeshPhysicalMaterial : null;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.anisotropyStrength !== undefined) material.anisotropy = ext.anisotropyStrength;
        if (ext.anisotropyRotation !== undefined) material.anisotropyRotation = ext.anisotropyRotation;
        if (ext.anisotropyTexture !== undefined) promises.push(parser.assignTexture(material, 'anisotropyMap', ext.anisotropyTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsBumpMapExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = GLTFMaterialsBumpMapExtensionName;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.bumpScale !== undefined) material.bumpScale = ext.bumpScale;
        if (ext.bumpTexture !== undefined) promises.push(parser.assignTexture(material, 'bumpMap', ext.bumpTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsDisplacementMapExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = GLTFMaterialsDisplacementMapExtensionName;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.displacementScale !== undefined) material.displacementScale = ext.displacementScale;
        if (ext.displacementBias !== undefined) material.displacementBias = ext.displacementBias;
        if (ext.displacementTexture !== undefined) promises.push(parser.assignTexture(material, 'displacementMap', ext.displacementTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsLightMapExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = GLTFMaterialsLightMapExtensionName;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.lightMapIntensity !== undefined) material.lightMapIntensity = ext.lightMapIntensity;
        if (ext.lightMapTexture !== undefined) promises.push(parser.assignTexture(material, 'lightMap', ext.lightMapTexture));
        await Promise.all(promises);
    }
}

export class GLTFMaterialsAlphaMapExtension {
    constructor(parser) {
        this.parser = parser;
        this.name = GLTFMaterialsAlphaMapExtensionName;
    }
    async extendMaterialParams(matIndex, material) {
        const parser = this.parser;
        const json = parser.json.materials[matIndex];
        if (!json.extensions || !json.extensions[this.name]) return;
        const promises = [];
        const ext = json.extensions[this.name];
        if (ext.alphaTexture !== undefined) promises.push(parser.assignTexture(material, 'alphaMap', ext.alphaTexture));
        await Promise.all(promises);
    }
}
