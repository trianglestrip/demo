import { Matrix3, ShaderChunk } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { PickingPlugin } from './picking-plugin.js';
import { glsl as ze } from '../core/remaining-stubs.js';
import { shaderReplaceString, getTexelDecoding } from '../materials/shader-utils.js';
import { randomHelpers } from '../rendering/pp-shaders.js';

const anisotropyTBN = `
mat3 transpose(in mat3 m) { return mat3(m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]); }
uniform float anisotropyFactor;
uniform float anisotropyNoise;
uniform float anisotropyDirection;
uniform sampler2D anisotropyDirectionMap;
#if ANISOTROPY_TEX_MODE == 1
vec3 getAnisotropyDir(vec3 T, vec3 B, vec3 V) {
    vec2 noiseUV = V.xy * 0.5 + 0.5;
    float noise = interleavedGradientNoise(gl_FragCoord.xy, frameCount + 0.);
    vec2 dir = vec2(cos(anisotropyDirection * 6.2831853 + noise * 6.2831853), sin(anisotropyDirection * 6.2831853 + noise * 6.2831853));
    return normalize(dir.x * T + dir.y * B);
}
#elif ANISOTROPY_TEX_MODE == 2
vec3 getAnisotropyDir(vec3 T, vec3 B, vec3 V) {
    vec4 map = anisotropyDirectionMap_texelToLinear(texture2D(anisotropyDirectionMap, vAnisotropy2MapUv));
    vec2 dir = map.xy * 2. - 1.;
    return normalize(dir.x * T + dir.y * B);
}
#else
vec3 getAnisotropyDir(vec3 T, vec3 B, vec3 V) {
    float a = anisotropyDirection * 6.2831853;
    return normalize(cos(a) * T + sin(a) * B);
}
#endif
vec3 anisotropicT = getAnisotropyDir(T, B, geometryViewDir);
vec3 anisotropicB = normalize(cross(geometryNormal, anisotropicT));
`;

const anisotropyBsdf = `
float BRDF_GGX_Anisotropy(const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 F0, const in vec3 F90, const in float roughness, const in vec3 anisotropicT, const in vec3 anisotropicB) {
    vec3 halfVec = normalize(lightDir + viewDir);
    float dotNL = saturate(dot(normal, lightDir));
    float dotNV = saturate(dot(normal, viewDir));
    float dotNH = saturate(dot(normal, halfVec));
    float dotVH = saturate(dot(viewDir, halfVec));
    float dotLH = saturate(dot(lightDir, halfVec));
    float dotTH = saturate(dot(anisotropicT, halfVec));
    float dotBH = saturate(dot(anisotropicB, halfVec));
    float roughness2 = roughness * roughness;
    float anisotropy2 = anisotropyFactor * anisotropyFactor;
    float at = max(roughness2 * (1. + anisotropy2), 0.0001);
    float ab = max(roughness2 * (1. - anisotropy2), 0.0001);
    float D = dotTH * dotTH / (at * at) + dotBH * dotBH / (ab * ab) + dotNH * dotNH;
    D = 1.0 / (3.14159 * at * ab * D * D);
    float vis = 0.5 / (dotNL * sqrt(dotVH * dotVH * (1. - roughness2) + roughness2) + dotNV * sqrt(dotLH * dotLH * (1. - roughness2) + roughness2));
    vec3 F = F0 + (F90 - F0) * pow(1. - dotVH, 5.);
    return D * vis * F;
}
`;

export let AnisotropyPlugin = class extends AViewerPlugin {
    makeAnisotropic(material) {
        const ud = material.materialObject?.userData;
        if (!ud) return false;
        if (ud._isAnisotropic === undefined) {
            const meshes = ud.__appliedMeshes;
            let valid = true;
            if (meshes) {
                for (const { geometry } of meshes) {
                    if (!geometry || (geometry.index && geometry.attributes.position && geometry.attributes.normal && geometry.attributes.uv) || (valid = false)) {
                        if (valid && !geometry.attributes.tangent) geometry.computeTangents();
                    }
                }
            }
            if (!valid) return false;
        }
        ud._isAnisotropic = true;
        if (ud._anisotropyFactor === undefined) ud._anisotropyFactor = 1;
        if (ud._anisotropyNoise === undefined) ud._anisotropyNoise = 0;
        if (ud._anisotropyDirectionMode === undefined) ud._anisotropyDirectionMode = 'DIRECTION';
        material.materialObject.needsUpdate = true;
        return true;
    }
    tryComputeTangents(mesh, materials) {
        if (mesh.geometry && !mesh.geometry.attributes.tangent) {
            let valid = true;
            if (!(mesh.geometry.index && mesh.geometry.attributes.position && mesh.geometry.attributes.normal && mesh.geometry.attributes.uv)) valid = false;
            if (valid) mesh.geometry.computeTangents();
            else materials.map((m) => { if (m?.userData?._isAnisotropic) m.userData._isAnisotropic = false; });
        }
    }
    _loaderCreate({ loader }) {
        if (loader.isGLTFLoader2) loader.register((l) => new (class {})(l));
    }
    constructor() {
        super();
        this.enabled = true;
        this.dependencies = [AssetManagerPlugin];
        this._defines = { ANISOTROPY_DEBUG: false };
        this._uniforms = {
            anisotropyFactor: { value: 1 },
            anisotropyNoise: { value: 1 },
            anisotropyDirection: { value: 1 },
            anisotropyDirectionMap: { value: null },
            anisotropy2MapUvTransform: { value: new Matrix3() },
            frameCount: { value: 0 },
        };
        this.materialExtension = {
            shaderExtender: (shader, material, renderer) => {
                if (!this.enabled || !material.materialObject.userData._isAnisotropic) return;
                const dirMap = material.materialObject.userData._anisotropyDirectionMap;
                const pars = ze`
                ${randomHelpers}
                ` + (dirMap ? getTexelDecoding('anisotropyDirectionMap', dirMap.colorSpace) : '') + '\n';
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <common>', pars, { append: true });
                shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin);
                shader.fragmentShader = shaderReplaceString(shaderReplaceString(shader.fragmentShader,
                    'IncidentLight directLight;', anisotropyTBN, { prepend: true }),
                    'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight )',
                    'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight, anisotropicT, anisotropicB )', { replaceAll: true });
                let physicalPars = shaderReplaceString(ShaderChunk.lights_physical_pars_fragment,
                    'void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {',
                    'void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight, const in vec3 anisotropicT, const in vec3 anisotropicB ) {');
                physicalPars = shaderReplaceString(physicalPars,
                    'vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {',
                    anisotropyBsdf + '\n', { prepend: true });
                physicalPars = shaderReplaceString(physicalPars,
                    'BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )',
                    'BRDF_GGX_Anisotropy( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularF90, material.roughness, anisotropicT, anisotropicB )');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <lights_physical_pars_fragment>', physicalPars);
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <normal_fragment_begin>', ShaderChunk.normal_fragment_begin);
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
                    '#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )',
                    '#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) || defined( USE_TANGENT )');
                let lightMaps = ze`
                #if defined( USE_ENVMAP )
                vec3 anisotropyBentNormal = indirectAnisotropyBentNormal(geometryNormal, geometryViewDir, material.roughness, anisotropicT, anisotropicB);
                #endif
                ` + ShaderChunk.lights_fragment_maps;
                lightMaps = shaderReplaceString(lightMaps, 'getIBLIrradiance( geometryNormal )', 'getIBLIrradiance( anisotropyBentNormal )');
                lightMaps = shaderReplaceString(lightMaps, 'getIBLRadiance( geometryViewDir, geometryNormal, material.roughness )', 'getIBLRadiance( geometryViewDir, anisotropyBentNormal, material.roughness )');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <lights_fragment_maps>', lightMaps);
                shader.vertexShader = shaderReplaceString(shader.vertexShader, '#include <uv_pars_vertex>',
                    '\n#if defined(ANISOTROPY_ENABLED) && ANISOTROPY_ENABLED > 0\n    varying vec2 vAnisotropy2MapUv;\n    uniform mat3 anisotropy2MapUvTransform;\n#endif\n                ', { prepend: true });
                shader.vertexShader = shaderReplaceString(shader.vertexShader, '#include <uv_vertex>',
                    '\n#if defined(ANISOTROPY_ENABLED) && ANISOTROPY_ENABLED > 0\n    vAnisotropy2MapUv = ( anisotropy2MapUvTransform * vec3( uv, 1 ) ).xy;\n#endif\n                ', { prepend: true });
                shader.defines.USE_ANISOTROPY_BRDF = '';
                shader.defines.USE_UV = '';
                shader.vertexTangents = true;
            },
            onObjectRender: (mesh, material) => {
                const ud = material.materialObject.userData;
                if (!ud?._isAnisotropic) return;
                if (!mesh.isMesh || !mesh.geometry) return;
                if (mesh.geometry.attributes.tangent) {
                    mesh.geometry.userData.__forceUseTangent = true;
                } else {
                    console.error('WebGi AnisotropyPlugin - No tangents on the geometry, cannot use anisotropy.', mesh);
                }
                this._uniforms.anisotropyFactor.value = ud._anisotropyFactor;
                this._uniforms.anisotropyNoise.value = ud._anisotropyNoise;
                this._uniforms.anisotropyDirection.value = ud._anisotropyDirection;
                const dirMap = ud._anisotropyDirectionMap?.isTexture ? ud._anisotropyDirectionMap : null;
                this._uniforms.anisotropyDirectionMap.value = dirMap;
                if (dirMap) { dirMap.updateMatrix?.(); this._uniforms.anisotropy2MapUvTransform.value.copy(dirMap.matrix); }
                let val = this.enabled ? 1 : 0;
                if (material.materialObject.defines.ANISOTROPY_ENABLED !== val) { material.materialObject.defines.ANISOTROPY_ENABLED = val; material.materialObject.needsUpdate = true; }
                val = +this._defines.ANISOTROPY_DEBUG;
                if (material.materialObject.defines.ANISOTROPY_DEBUG !== val) { material.materialObject.defines.ANISOTROPY_DEBUG = val; material.materialObject.needsUpdate = true; }
                const mode = ud._anisotropyDirectionMode;
                val = this._uniforms.anisotropyDirectionMap.value ? (mode === 'DIRECTION' ? 2 : mode === 'ROTATION' ? 1 : 0) : 0;
                if (material.materialObject.defines.ANISOTROPY_TEX_MODE !== val) { material.materialObject.defines.ANISOTROPY_TEX_MODE = val; material.materialObject.needsUpdate = true; }
            },
            extraUniforms: { ...this._uniforms },
            computeCacheKey: (material) => (this.enabled ? '1' : '0') + (material.materialObject.userData?._isAnisotropic ? '1' : '0') + (material.materialObject.userData?._anisotropyDirectionMap?.uuid ?? ''),
            isCompatible: (material) => material.isMeshStandardMaterial2,
            updaters: () => [this._viewer?.renderer],
            getUiConfig: (material) => {
                const viewer = this._viewer;
                const makeFn = this.makeAnisotropic;
                const config = {
                    type: 'folder', label: 'Anisotropy',
                    children: [
                        {
                            type: 'checkbox', label: 'Enabled',
                            get value() { return material.materialObject.userData._isAnisotropic || false; },
                            set value(v) {
                                if (v !== material.materialObject.userData._isAnisotropic) {
                                    if (v) makeFn(material) || viewer?.alert?.('One or more geometries cannot be made anisotropic.');
                                    else { material.materialObject.userData._isAnisotropic = false; material.materialObject.needsUpdate = true; }
                                    config.uiRefresh?.('postFrame', true);
                                }
                            },
                            onChange: this.setDirty,
                        },
                        { type: 'slider', label: 'Factor', bounds: [-2, 2], hidden: () => !material.materialObject.userData._isAnisotropic, property: [material.materialObject.userData, '_anisotropyFactor'], onChange: this.setDirty },
                        { type: 'slider', label: 'Noise', bounds: [0, 2], hidden: () => !material.materialObject.userData._isAnisotropic, property: [material.materialObject.userData, '_anisotropyNoise'], onChange: this.setDirty },
                        { type: 'image', label: 'Texture', hidden: () => !material.materialObject.userData._isAnisotropic, property: [material.materialObject.userData, '_anisotropyDirectionMap'], onChange: () => { material.materialObject.needsUpdate = true; this.setDirty(); } },
                        { type: 'dropdown', label: 'Mode', hidden: () => !material.materialObject.userData._isAnisotropic, property: [material.materialObject.userData, '_anisotropyDirectionMode'], children: ['CONSTANT', 'ROTATION', 'DIRECTION'].map(e => ({ label: e })), onChange: () => { material.materialObject.needsUpdate = true; this.setDirty(); } },
                    ],
                };
                return config;
            },
            onMaterialUpdate: (material) => {
                if (material.userData?._isAnisotropic) material.userData.__appliedMeshes?.forEach((m) => this.tryComputeTangents(m, [material]));
            },
            onRegister: (material) => {
                if (material.userData?._isAnisotropic) material.userData.__appliedMeshes?.forEach((m) => this.tryComputeTangents(m, [material]));
            },
            onAddToMesh: (mesh) => {
                const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                if (materials.find((m) => m?.userData?._isAnisotropic)) this.tryComputeTangents(mesh, materials);
            },
        };
        this.setDirty = () => { this.materialExtension?.setDirty?.(); this._viewer?.setDirty?.(); };
        this.makeSelectedAnisotropic = () => {
            const mat = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject?.()?.material;
            return mat?.assetType === 'material' && this.makeAnisotropic(mat);
        };
        this._loaderCreate = this._loaderCreate.bind(this);
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        const am = viewer.getPlugin(AssetManagerPlugin);
        am?.materials?.registerMaterialExtension?.(this.materialExtension);
        am?.importer?.addEventListener?.('loaderCreate', this._loaderCreate);
        am?.exporter?.getExporter?.('gltf', 'glb')?.extensions?.push?.(class {});
    }
    async onRemove(viewer) {
        const am = viewer.getPlugin(AssetManagerPlugin);
        am?.materials?.unregisterMaterialExtension?.(this.materialExtension);
        am?.importer?.removeEventListener?.('loaderCreate', this._loaderCreate);
        await super.onRemove(viewer);
    }
};
AnisotropyPlugin.PluginType = 'AnisotropyPlugin';
