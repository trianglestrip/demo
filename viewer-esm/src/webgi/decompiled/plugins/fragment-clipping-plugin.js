import { Matrix3, PerspectiveCamera, Plane, Vector4 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GBufferPlugin } from './plugin-stubs.js';
import { GLTFMaterialsFragmentClippingExtensionImport } from './gltf-material-extension-imports.js';
import { glTFMaterialsFragmentClippingExtensionExport } from './plugin-stubs.js';
import {
    serialize, uiToggle, uiFolder, uiSlider, uiInput, uiButton, uiDropdown, uiVector, uiCheckbox, uiColor, uiImage,
    uniform, matDefine, shaderReplaceString
} from '../generated/remaining-stubs.js';

export let FragmentClippingMode;
(function(m) {
    m[m.Circle = 0] = 'Circle';
    m[m.Ellipse = 1] = 'Ellipse';
    m[m.Rectangle = 2] = 'Rectangle';
    m[m.Plane = 3] = 'Plane';
    m[m.Sphere = 4] = 'Sphere';
})(FragmentClippingMode || (FragmentClippingMode = {}));

export let FragmentClippingExtensionPlugin = class extends AViewerPlugin {
    static AddFragmentClipping(material, position, params, mode, invert) {
        const ud = material.materialObject ? material.materialObject.userData : null;
        if (!ud) return false;
        if (!ud._fragmentClippingExt) ud._fragmentClippingExt = {};
        const ext = ud._fragmentClippingExt;
        ext.clipEnabled = true;
        if (ext.clipPosition === undefined) ext.clipPosition = (position ? position.toArray() : [0, 0, 0, 0]);
        if (ext.clipParams === undefined) ext.clipParams = (params ? params.toArray() : [1, 0, 0, 0]);
        if (ext.clipMode === undefined) ext.clipMode = mode !== undefined ? mode : FragmentClippingMode.Circle;
        if (ext.clipInvert === undefined) ext.clipInvert = invert !== undefined ? invert : false;
        if (material.materialObject && material.materialObject.isMaterial) material.needsUpdate = true;
        return true;
    }
    _loaderCreate({ loader }) {
        if (loader.isGLTFLoader2) loader.register(loader => new GLTFMaterialsFragmentClippingExtensionImport(loader));
    }
    constructor() {
        super();
        this.enabled = true;
        this.dependencies = [AssetManagerPlugin, GBufferPlugin];
        this._plane = new Plane();
        this._viewNormalMatrix = new Matrix3();
        this._defines = { FRAG_CLIPPING_DEBUG: false };
        this._uniforms = {
            fragClippingPosition: { value: new Vector4() },
            fragClippingParams: { value: new Vector4() },
            fragClippingCamAspect: { value: 1 }
        };
        this.materialExtension = {
            parsFragmentSnippet: (shader, material) => {
                if (!this.enabled || !(material && material.materialObject && material.materialObject.userData._fragmentClippingExt && material.materialObject.userData._fragmentClippingExt.clipEnabled)) return '';
                return `uniform vec4 fragClippingPosition;\nuniform vec4 fragClippingParams;\nuniform float fragClippingCamAspect;\n#if FRAG_CLIPPING_MODE == ${FragmentClippingMode.Circle}\nfloat fragClippingCircle(){ vec2 pos = viewToScreen(vViewPosition.xyz).xy; float radius = fragClippingParams.x; vec2 center = fragClippingPosition.xy; pos.y /= fragClippingCamAspect; center.y /= fragClippingCamAspect; return length(pos - center) - radius; }\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Ellipse}\nfloat fragClippingEllipse(){ vec2 pos = viewToScreen(vViewPosition.xyz).xy; vec2 radius = fragClippingParams.xy; vec2 center = fragClippingPosition.xy; pos.y /= fragClippingCamAspect; center.y /= fragClippingCamAspect; return length((pos - center) / radius) - 1.0; }\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Rectangle}\nfloat fragClippingRectangle(){ vec2 pos = viewToScreen(vViewPosition.xyz).xy; vec2 radius = fragClippingParams.xy; vec2 center = fragClippingPosition.xy; pos.y /= fragClippingCamAspect; center.y /= fragClippingCamAspect; vec2 d = abs(pos - center) - radius; return min(max(d.x,d.y),0.0) + length(max(d,0.0)); }\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Plane}\nfloat fragClippingPlane(){ vec3 pos = vViewPosition.xyz; vec3 normal = fragClippingParams.xyz; float d = dot(pos, normal) - fragClippingParams.w; return d; }\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Sphere}\nfloat fragClippingSphere(){ vec3 pos = vViewPosition.xyz; vec3 center = fragClippingPosition.xyz; float radius = fragClippingParams.x; pos.y /= fragClippingCamAspect; center.y /= fragClippingCamAspect; return length(pos - center) - radius; }\n#endif\n`;
            },
            shaderExtender: (shader, material, params) => {
                if (!this.enabled || !(material.materialObject.userData._fragmentClippingExt && material.materialObject.userData._fragmentClippingExt.clipEnabled)) return;
                shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#glMarker mainStart',
                    `float fragClippingDist = 0.0;\n#if FRAG_CLIPPING_MODE == ${FragmentClippingMode.Circle}\nfragClippingDist = fragClippingCircle();\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Ellipse}\nfragClippingDist = fragClippingEllipse();\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Rectangle}\nfragClippingDist = fragClippingRectangle();\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Plane}\nfragClippingDist = fragClippingPlane();\n#elif FRAG_CLIPPING_MODE == ${FragmentClippingMode.Sphere}\nfragClippingDist = fragClippingSphere();\n#endif\n#if FRAG_CLIPPING_DEBUG\ngl_FragColor = vec4(max(fragClippingDist, 0.0), 0.0, 0.0, 1.0);\n#include <colorspace_fragment>\nreturn;\n#endif\n#if FRAG_CLIPPING_INVERSE == 1\nif (fragClippingDist > 0.0) discard;\n#else\nif (fragClippingDist < 0.0) discard;\n#endif\n`,
                    { append: true }
                );
            },
            onObjectRender: (mesh, material) => {
                let ext = material.materialObject.userData._fragmentClippingExt;
                if (material.materialObject.userData.isGBufferMaterial && mesh) {
                    ext = (mesh.material && mesh.material.userData) ? mesh.material.userData._fragmentClippingExt : undefined;
                }
                if (!(ext && ext.clipEnabled)) return;
                this._uniforms.fragClippingPosition.value.fromArray(ext.clipPosition);
                if (ext.clipMode === FragmentClippingMode.Plane) {
                    const invMat = this._viewer ? this._viewer.scene.activeCamera.cameraObject.matrixWorldInverse : null;
                    if (invMat) {
                        this._plane.normal.set(ext.clipParams[0], ext.clipParams[1], ext.clipParams[2]);
                        this._plane.constant = ext.clipParams[3];
                        this._viewNormalMatrix.getNormalMatrix(invMat);
                        this._plane.applyMatrix4(invMat, this._viewNormalMatrix);
                        this._uniforms.fragClippingParams.value.set(this._plane.normal.x, this._plane.normal.y, this._plane.normal.z, this._plane.constant);
                    }
                } else {
                    this._uniforms.fragClippingParams.value.fromArray(ext.clipParams);
                }
                const cam = this._viewer ? this._viewer.scene.activeCamera.cameraObject : null;
                this._uniforms.fragClippingCamAspect.value = (cam instanceof PerspectiveCamera) ? cam.aspect : 1;
                let val = this.enabled ? 1 : 0;
                val = +this._defines.FRAG_CLIPPING_DEBUG;
                if (material.materialObject.defines.FRAG_CLIPPING_DEBUG !== val) { material.materialObject.defines.FRAG_CLIPPING_DEBUG = val; material.materialObject.needsUpdate = true; }
                val = +ext.clipMode;
                if (material.materialObject.defines.FRAG_CLIPPING_MODE !== val) { material.materialObject.defines.FRAG_CLIPPING_MODE = val; material.materialObject.needsUpdate = true; }
                val = +ext.clipInvert;
                if (material.materialObject.defines.FRAG_CLIPPING_INVERSE !== val) { material.materialObject.defines.FRAG_CLIPPING_INVERSE = val; material.materialObject.needsUpdate = true; }
            },
            extraUniforms: { ...this._uniforms },
            computeCacheKey: (material) => (this.enabled ? '1' : '0') + ((material.materialObject.userData._fragmentClippingExt && material.materialObject.userData._fragmentClippingExt.clipEnabled) ? '1' : '0'),
            isCompatible: (material) => material.isMeshStandardMaterial2 || material.userData.isGBufferMaterial,
            updaters: () => [],
            getUiConfig: (material) => {
                const viewer = this._viewer;
                const config = {
                    type: 'folder',
                    label: 'FragmentClipping',
                    children: [
                        { type: 'checkbox', label: 'Enabled', getValue: () => { const e = material.materialObject.userData._fragmentClippingExt; return e ? e.clipEnabled : false; }, setValue: (val) => { if (val !== (material.materialObject.userData._fragmentClippingExt ? material.materialObject.userData._fragmentClippingExt.clipEnabled : false)) { if (val) this.constructor.AddFragmentClipping(material.materialObject) || viewer.alert('Cannot add fragment clipping extension.'); else if (material.materialObject.userData._fragmentClippingExt) { material.materialObject.userData._fragmentClippingExt.clipEnabled = false; material.materialObject.needsUpdate = true; } } }, onChange: this.setDirty },
                        () => ({ type: 'dropdown', label: 'Mode', children: Object.entries(FragmentClippingMode).map(e => ({ label: e[0], value: e[1] })), hidden: () => { const e = material.materialObject.userData._fragmentClippingExt; return !(e && e.clipEnabled); }, property: [material.materialObject.userData._fragmentClippingExt, 'clipMode'], onChange: this.setDirty }),
                        () => ({ type: 'vec4', label: 'Position', hidden: () => { const e = material.materialObject.userData._fragmentClippingExt; return !(e && e.clipEnabled); }, property: [material.materialObject.userData._fragmentClippingExt, 'clipPosition'], onChange: this.setDirty }),
                        () => ({ type: 'vec4', label: 'Params', hidden: () => { const e = material.materialObject.userData._fragmentClippingExt; return !(e && e.clipEnabled); }, property: [material.materialObject.userData._fragmentClippingExt, 'clipParams'], onChange: this.setDirty }),
                        () => ({ type: 'toggle', label: 'Invert', hidden: () => { const e = material.materialObject.userData._fragmentClippingExt; return !(e && e.clipEnabled); }, property: [material.materialObject.userData._fragmentClippingExt, 'clipInvert'], onChange: this.setDirty })
                    ]
                };
                return config;
            }
        };
        this.setDirty = () => {
            if (this.materialExtension && this.materialExtension.setDirty) this.materialExtension.setDirty();
            if (this._viewer) this._viewer.setDirty();
        };
        this._loaderCreate = this._loaderCreate.bind(this);
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        const am = viewer.getPlugin(AssetManagerPlugin);
        if (am && am.materials) am.materials.registerMaterialExtension(this.materialExtension);
        if (am && am.importer) am.importer.addEventListener('loaderCreate', this._loaderCreate);
        if (am && am.exporter) {
            const gltfExporter = am.exporter.getExporter('gltf', 'glb');
            if (gltfExporter && gltfExporter.extensions) gltfExporter.extensions.push(glTFMaterialsFragmentClippingExtensionExport);
        }
        const gb = viewer.getPlugin(GBufferPlugin);
        if (gb && gb.material) gb.material.registerMaterialExtensions([this.materialExtension]);
    }
    async onRemove(viewer) {
        const am = viewer.getPlugin(AssetManagerPlugin);
        if (am && am.materials) am.materials.unregisterMaterialExtension(this.materialExtension);
        if (am && am.importer) am.importer.removeEventListener('loaderCreate', this._loaderCreate);
        return super.onRemove(viewer);
    }
};
FragmentClippingExtensionPlugin.PluginType = 'FragmentClippingExtensionPlugin1';
FragmentClippingExtensionPlugin.FRAGMENT_CLIPPING_EXTENSION_GLTF_EXTENSION = 'WEBGI_materials_fragment_clipping_extension';
