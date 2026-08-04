import { Matrix4, ShaderChunk, Vector2, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { GBufferPlugin } from './gbuffer-plugin.js';
import { CombinedPostPlugin } from './pp-plugins.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { shaderReplaceString } from '../materials/shader-utils.js';
import { uiFolder, uiSlider, uiToggle, serialize, glsl as ze } from '../core/remaining-stubs.js';

const basicHelpers = `
vec3 lessThan(vec3 x, vec3 y) { return vec3(lessThan(x, y)); }
float interleavedGradientNoise(vec2 uv, float frameCount) {
    vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
    return fract(magic.z * fract(dot(uv, magic.xy)));
}
`;

const cameraHelpers = `
uniform mat4 projection;
uniform vec2 cameraNearFar;
`;

const randomHelpers = `
float interleavedGradientNoise(vec2 uv, float frameCount) {
    vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
    return fract(magic.z * fract(dot(uv, magic.xy)));
}
vec2 hammersley(uint i, uint N) {
    uint bits = i;
    bits = (bits << 16u) | (bits >> 16u);
    bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
    bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
    bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
    bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
    return vec2(float(i) / float(N), float(bits) / 4294967296.0);
}
vec2 hammersley2(uint i, float iN) {
    uint bits = i;
    bits = (bits << 16u) | (bits >> 16u);
    bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
    bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
    bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
    bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
    return vec2(float(i) / iN, float(bits) / 4294967296.0);
}
`;

const unpackGbuffer = `
uniform sampler2D tNormalDepth;
float unpack16(vec2 value) { return value.x + value.y / 255.; }
vec3 unpackNormal(vec2 enc) {
    vec2 fenc = enc * 4. - 2.;
    float f = dot(fenc, fenc);
    float g = sqrt(1. - f / 4.);
    return vec3(fenc * g, 1. - f / 2.);
}
float unpackDepth(vec2 uncodedDepth) {
    float x = unpack16(uncodedDepth.xy);
    return x * x;
}
float getDepth(vec2 uv) {
    vec4 uncodedDepth = texture2D(tNormalDepth, uv);
    return unpackDepth(uncodedDepth.xy);
}
void getDepthNormal(const in vec2 uv, out float depth, out vec3 normal) {
    vec4 uncodedDepth = texture2D(tNormalDepth, uv);
    depth = unpackDepth(uncodedDepth.xy);
    normal = unpackNormal(uncodedDepth.zw);
}
vec3 getViewNormal(const in vec2 uv) {
    return unpackNormal(texture2D(tNormalDepth, uv).zw);
}
`;

const ssrt = `
void traceRay(vec3 origin, vec3 direction, float tolerance, inout vec3 state, int steps) {
    float t = state.y;
    float hit = 0.;
    float sceneDepth = 0.;
    vec3 pos = origin + direction * t;
    vec2 uv = pos.xy / pos.z * 0.5 + 0.5;
    uv.x = uv.x * (1. + 2. * t * t) - t * t;
    uv.y = uv.y * (1. + 2. * t * t) - t * t;
    for (int i = 0; i < 100; i++) {
        if (i >= steps) break;
        if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { hit = -1.; break; }
        float depth = getDepth(uv);
        sceneDepth = (pos.z < 0.) ? -pos.z : pos.z;
        float diff = sceneDepth - depth;
        if (diff > 0. && diff < tolerance) { hit = 1.; break; }
        t += max(diff * 1.2, 0.01);
        pos = origin + direction * t;
        uv = pos.xy / pos.z * 0.5 + 0.5;
        uv.x = uv.x * (1. + 2. * t * t) - t * t;
        uv.y = uv.y * (1. + 2. * t * t) - t * t;
    }
    state.x = hit;
    state.y = t;
    state.z = hit > 0. ? 1. - diff / tolerance : 0.;
}
`;

export let SSContactShadows = class extends AViewerPlugin {
    static _uniforms = {
        tNormalDepth: { value: null },
        frameCount: { value: 0 },
        projection: { value: new Matrix4() },
        cameraPositionWorld: { value: new Vector3() },
        cameraNearFar: { value: new Vector2(0.1, 1000) },
        sceneBoundingRadius: { value: 0 },
    };
    constructor(enabled = true) {
        super();
        this.enabled = true;
        this.radius = 0.015;
        this.intensity = 1;
        this.tolerance = 1.5;
        this._defines = {};
        this.onlySSCSDebug = false;
        this.stepCount = 2;
        this.dependencies = [GBufferPlugin, AssetManagerPlugin];
        this.materialExtension = {
            shaderExtender: (shader, material, renderer) => {
                if (!shader.defines.SSCS_ENABLED) return;
                const getShadowFunc = `
float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, vec3 lightDirection ) {
    vec3 ray_origin_view = -vViewPosition;
    float rnd = interleavedGradientNoise(gl_FragCoord.xy, frameCount+34.);
    float cameraDist = length(cameraPositionWorld);
    float radius = mix((cameraDist + sceneBoundingRadius) + ray_origin_view.z, -ray_origin_view.z - max(0.0, cameraDist - sceneBoundingRadius), rnd * 0.5 + 0.5)*sscsRadius;
    vec3 state = vec3(1.,(rnd+0.5)/float(SSCS_STEP_COUNT),2.);
    traceRay(ray_origin_view, normalize(lightDirection) * radius, sscsTolerance * radius * 2., state, SSCS_STEP_COUNT);
    state.z = state.z > 0.99 ? 1. : max(0.,min(state.z * state.z * (1.-sscsIntensity), 1.));
#if defined(SSCS_DEBUG) && SSCS_DEBUG > 0
    return state.z;
#endif
`;
                const pars = `\n#if SSCS_ENABLED\n\n    uniform float sscsIntensity;\n    uniform float sscsRadius;\n    uniform float sscsTolerance;\n\n    ${basicHelpers}\n    \n    #define THREE_PACKING_INCLUDED\n    ${cameraHelpers}\n    \n    ${unpackGbuffer}\n    ${randomHelpers}\n    \n    ${ssrt}\n\n#endif\n            \n            ` +
                    ShaderChunk.shadowmap_pars_fragment.replace(
                        'float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {',
                        `${getShadowFunc}\n`)
                        .replace('return shadow;', 'return min(shadow, state.z);');
                shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', pars);
                shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin);
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
                    'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
                    'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ], directLight.direction ) : 1.0;');
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
                    'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;',
                    'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ], directLight.direction ) : 1.0;');
            },
            onObjectRender: (mesh, material, renderObject) => {
                const matObj = material.materialObject;
                let val = !this.enabled || renderObject.userData.screenSpaceRendering === false ||
                    matObj.userData?.sscsDisabled || matObj.userData?.pluginsDisabled ? 0 : 1;
                if (matObj.defines.SSCS_ENABLED !== val) { matObj.defines.SSCS_ENABLED = val; matObj.needsUpdate = true; }
                val = this._defines.SSCS_STEP_COUNT;
                if (matObj.defines.SSCS_STEP_COUNT !== val) { matObj.defines.SSCS_STEP_COUNT = val; matObj.needsUpdate = true; }
                val = +this._defines.SSCS_DEBUG;
                if (matObj.defines.SSCS_DEBUG !== val) { matObj.defines.SSCS_DEBUG = val; matObj.needsUpdate = true; }
            },
            parsFragmentSnippet: () => '\n',
            extraUniforms: { ...SSContactShadows._uniforms },
            computeCacheKey: (material) => this.enabled ? '1' : '0',
            isCompatible: (material) => material.isMeshStandardMaterial2,
            updaters: () => [
                this._viewer?.getPlugin(GBufferPlugin),
                this._viewer?.getPluginByType?.('Progressive'),
                this._viewer?.scene.renderCamera,
                this._viewer?.renderer,
                this._viewer?.scene,
            ],
        };
        this.enabled = enabled;
        this.userData = { setDirty: () => { this._viewer?.setDirty?.(); } };
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        viewer.getPlugin(AssetManagerPlugin)?.materials?.registerMaterialExtension?.(this.materialExtension);
    }
    async onRemove(viewer) {
        viewer.getPlugin(AssetManagerPlugin)?.materials?.unregisterMaterialExtension?.(this.materialExtension);
        await super.onRemove(viewer);
    }
};
SSContactShadows.PluginType = 'SSContactShadows';
