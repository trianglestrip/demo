import { ShaderChunk } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { shaderReplaceString } from '../materials/shader-utils.js';
import { glsl as ze } from '../core/remaining-stubs.js';

const triplanarmapping = `
uniform float triplanarScale;
uniform float triplanarBlend;
uniform float triplanarOffset;
vec3 textureTriplanar(sampler2D tex, vec3 worldPos, vec3 normal) {
    vec3 blend = abs(normal);
    blend = pow(blend, vec3(triplanarBlend));
    blend /= dot(blend, vec3(1.0));
    vec2 uvX = worldPos.zy * triplanarScale + triplanarOffset;
    vec2 uvY = worldPos.xz * triplanarScale + triplanarOffset;
    vec2 uvZ = worldPos.xy * triplanarScale + triplanarOffset;
    vec3 colX = texture2D(tex, uvX).rgb;
    vec3 colY = texture2D(tex, uvY).rgb;
    vec3 colZ = texture2D(tex, uvZ).rgb;
    return colX * blend.x + colY * blend.y + colZ * blend.z;
}
`;

export let TriplanarUVMappingPlugin = class extends AViewerPlugin {
    addTriplanarMapping(material) {
        const ud = material.materialObject?.userData;
        if (!ud) return false;
        ud._triplanarMapping ||= {};
        ud._triplanarMapping.enable = true;
        if (ud._triplanarMapping.scaleFactor === undefined) ud._triplanarMapping.scaleFactor = 1;
        if (ud._triplanarMapping.blendFactor === undefined) ud._triplanarMapping.blendFactor = 1;
        if (ud._triplanarMapping.offsetFactor === undefined) ud._triplanarMapping.offsetFactor = 0;
        material.materialObject.needsUpdate = true;
        return true;
    }
    _loaderCreate({ loader }) {
        if (loader.isGLTFLoader2) loader.register((l) => new (class {})(l));
    }
    constructor() {
        super();
        this.enabled = true;
        this.dependencies = [AssetManagerPlugin];
        this._uniforms = {
            triplanarScale: { value: 1 },
            triplanarBlend: { value: 1 },
            triplanarOffset: { value: 0 },
        };
        this.materialExtension = {
            shaderExtender: (shader, material, renderer) => {
                if (!this.enabled || !material.materialObject.userData?._triplanarMapping?.enable) return;
                const pars = ze`
                #ifndef USE_TRANSMISSION
                    varying vec3 vWorldPosition;
                #endif
                varying vec3 vWorldNormal;
                `;
                shader.vertexShader = shaderReplaceString(shader.vertexShader, '#include <common>', pars, { prepend: true });
                const worldPosCode = ze`
                #if !(defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0)
                vec4 worldPosition = vec4( transformed, 1.0 );
                #ifdef USE_INSTANCING
                worldPosition = instanceMatrix * worldPosition;
                #endif
                worldPosition = modelMatrix * worldPosition;
                #endif
                #ifndef USE_TRANSMISSION
                    vWorldPosition = worldPosition.xyz; 
                #endif
                vWorldNormal = normalize((modelMatrix * vec4(objectNormal, 0.)).xyz);
                `;
                shader.vertexShader = shaderReplaceString(shader.vertexShader, '#include <worldpos_vertex>', worldPosCode, { append: true });
                const fragPars = ze`
                ${triplanarmapping}
                #ifndef USE_TRANSMISSION
                    varying vec3 vWorldPosition;
                #endif
                varying vec3 vWorldNormal;
                `;
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <common>', fragPars, { prepend: true });
                const bumpOld = `float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;`;
                const bumpNew = `vec3 normal_ = normalize(vWorldNormal);
float Hll = bumpScale * textureTriplanar( bumpMap, vWorldPosition, normal_ ).x;
float dBx = bumpScale * textureTriplanar( bumpMap, vWorldPosition + dSTdx, normal_ ).x - Hll;
float dBy = bumpScale * textureTriplanar( bumpMap, vWorldPosition + dSTdy, normal_ ).x - Hll;`;
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
                    '#include <bumpmap_pars_fragment>',
                    shaderReplaceString(shaderReplaceString(shaderReplaceString(ShaderChunk.bumpmap_pars_fragment, bumpOld, bumpNew),
                        'vec2 dST', 'vec3 dST', { replaceAll: true }),
                        '( vBumpMapUv )', '( vWorldPosition )', { replaceAll: true }));
                let mapFrag = shaderReplaceString(ShaderChunk.map_fragment, 'texture2D( map, vMapUv );', 'textureTriplanar( map, vWorldPosition, normalize(vWorldNormal) );');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <map_fragment>', mapFrag);
                let roughFrag = shaderReplaceString(ShaderChunk.roughnessmap_fragment, 'texture2D( roughnessMap, vRoughnessMapUv );', 'textureTriplanar( roughnessMap, vWorldPosition, normalize(vWorldNormal));');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <roughnessmap_fragment>', roughFrag);
                let metalFrag = shaderReplaceString(ShaderChunk.metalnessmap_fragment, 'texture2D( metalnessMap, vMetalnessMapUv );', 'textureTriplanar( metalnessMap, vWorldPosition, normalize(vWorldNormal));');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <metalnessmap_fragment>', metalFrag);
                let normalFrag = shaderReplaceString(ShaderChunk.normal_fragment_maps, 'vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN = textureTriplanar( normalMap, vWorldPosition, normalize(vWorldNormal) ).xyz * 2.0 - 1.0;');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#include <normal_fragment_maps>', normalFrag);
                shader.defines.USE_UV = '';
            },
            onObjectRender: (mesh, material) => {
                const ud = material.materialObject.userData;
                if (!ud?._triplanarMapping?.enable) return;
                if (mesh.isMesh && mesh.geometry) {
                    this._uniforms.triplanarScale.value = ud._triplanarMapping.scaleFactor;
                    this._uniforms.triplanarBlend.value = ud._triplanarMapping.blendFactor;
                    this._uniforms.triplanarOffset.value = ud._triplanarMapping.offsetFactor;
                }
            },
            extraUniforms: { ...this._uniforms },
            computeCacheKey: (material) => (this.enabled ? '1' : '0') + (material.materialObject.userData?._triplanarMapping?.enable ? '1' : '0'),
            isCompatible: (material) => material.isMeshStandardMaterial2,
            updaters: () => [this._viewer?.renderer],
            getUiConfig: (material) => {
                const viewer = this._viewer;
                const addFn = this.addTriplanarMapping;
                const config = {
                    type: 'folder', label: 'Triplanar',
                    children: [
                        {
                            type: 'checkbox', label: 'Enabled',
                            get value() { return material.materialObject.userData?._triplanarMapping?.enable || false; },
                            set value(v) {
                                if (v !== material.materialObject.userData?._triplanarMapping?.enable) {
                                    if (v) addFn(material) || viewer?.alert?.('Cannot add Triplanar mapping.');
                                    else if (material.materialObject.userData._triplanarMapping) {
                                        material.materialObject.userData._triplanarMapping.enable = false;
                                        material.materialObject.needsUpdate = true;
                                    }
                                    config.uiRefresh?.('postFrame', true);
                                }
                            },
                            onChange: this.setDirty,
                        },
                        () => ({
                            type: 'slider', bounds: [0.1, 10], label: 'Scale',
                            hidden: () => !material.materialObject.userData?._triplanarMapping?.enable,
                            property: [material.materialObject.userData._triplanarMapping, 'scaleFactor'],
                            onChange: this.setDirty,
                        }),
                        () => ({
                            type: 'slider', bounds: [1, 10], label: 'Blend',
                            hidden: () => !material.materialObject.userData?._triplanarMapping?.enable,
                            property: [material.materialObject.userData._triplanarMapping, 'blendFactor'],
                            onChange: this.setDirty,
                        }),
                        () => ({
                            type: 'slider', bounds: [0, 0.5], stepSize: 0.01, label: 'Offset',
                            hidden: () => !material.materialObject.userData?._triplanarMapping?.enable,
                            property: [material.materialObject.userData._triplanarMapping, 'offsetFactor'],
                            onChange: this.setDirty,
                        }),
                    ],
                };
                return config;
            },
        };
        this.setDirty = () => { this.materialExtension?.setDirty?.(); this._viewer?.setDirty?.(); };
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
TriplanarUVMappingPlugin.PluginType = 'TriplanarUVMappingPlugin';
TriplanarUVMappingPlugin.TRIPLANAR_GLTF_EXTENSION = 'WEBGI_materials_triplanar';
