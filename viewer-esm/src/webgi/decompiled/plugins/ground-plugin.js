import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, UnsignedByteType } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { BaseGroundPlugin } from './ground-base-plugin.js';
import { DebugPlugin } from './debug-plugin.js';
import { Reflector2 } from './reflector2.js';
import { ShadowMapBaker } from './shadow-map-baker.js';

export class GroundPlugin extends BaseGroundPlugin {
    get shadowBaker() { return this._shadowBaker; }
    bakeShadows() { if (this._shadowBaker) this._shadowBaker.reset(); }
    constructor(options = {}, showDebug = false) {
        super(options);
        this.bakedShadows = true;
        this.groundReflection = false;
        this.physicalReflections = false;
        this.autoFrustumSize = true;
        this.autoBakeShadows = true;
        this._showDebug = showDebug;
        if (showDebug) this.dependencies.push(DebugPlugin);
        this._onSceneUpdate = this._onSceneUpdate.bind(this);
    }
    _createMesh() {
        const reflector = new Reflector2(this._geometry, this._viewer.renderer.createTarget({
            type: UnsignedByteType,
            format: RGBAFormat,
            colorSpace: NoColorSpace,
            size: { width: 1024, height: 1024 },
            generateMipmaps: true,
            depthBuffer: true,
            minFilter: LinearMipmapLinearFilter,
            magFilter: LinearFilter
        }));
        const originalOnBeforeRender = reflector.onBeforeRender;
        reflector.onBeforeRender = (...renderArgs) => {
            let ssrPass = this._viewer ? this._viewer.getPluginByType('SSReflection') : null;
            if (ssrPass) ssrPass = ssrPass.passes.ssr.passObject;
            if (ssrPass && !ssrPass.enabled) ssrPass = undefined;
            if (ssrPass) ssrPass.enabled = false;
            let ssBevelPass = this._viewer ? this._viewer.getPluginByType('SSBevelPlugin') : null;
            if (ssBevelPass) ssBevelPass = ssBevelPass.pass ? ssBevelPass.pass.passObject : null;
            if (ssBevelPass && !ssBevelPass.enabled) ssBevelPass = undefined;
            if (ssBevelPass) ssBevelPass.enabled = false;
            originalOnBeforeRender(...renderArgs);
            if (ssrPass) ssrPass.enabled = true;
            if (ssBevelPass) ssBevelPass.enabled = true;
        };
        return reflector;
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        if (this._showDebug) {
            viewer.getPlugin(DebugPlugin).addTexture('bake_ground_1', () => this._shadowBaker ? this._shadowBaker.light.shadow.map.texture : null, [100, 100, 200, 200]);
            viewer.getPlugin(DebugPlugin).addTexture('bake_ground_2', () => this._shadowBaker ? this._shadowBaker.target.texture : null, [100, 400, 400, 400], 'texel = vec4(vec3(unpackRGBAToDepth(texel)), 1.0);');
        }
    }
    _postFrame() {
        super._postFrame();
        if (this._viewer && this.enabled && this._shadowBaker && this.bakedShadows) {
            this._shadowBaker.autoUpdateShadow();
        }
    }
    _preRender() {
        super._preRender();
        if (this._viewer) {
            this._mesh.reflectionTargetNeedsUpdate = this._viewer.renderer.frameCount < 1;
        }
    }
    async onDispose(viewer) { return super.onDispose(viewer); }
    async onRemove(viewer) { return super.onRemove(viewer); }
    _removeMaterial() {
        if (this._material) {
            if (this._shadowBaker && this._material.groundMatExtension) {
                if (this._material.unregisterMaterialExtensions) this._material.unregisterMaterialExtensions([this._shadowBaker.materialExtension]);
                delete this._material.groundMatExtension;
            }
            if (this._material.reflectorMatExtension) {
                const reflectorExt = this._mesh.materialExtension;
                if (!reflectorExt) console.warn('WebGi GroundPlugin: unable to find the extension to unregister');
                if (this._material.unregisterMaterialExtensions) this._material.unregisterMaterialExtensions([reflectorExt]);
                delete this._material.reflectorMatExtension;
            }
            super._removeMaterial();
        }
    }
    _onSceneUpdate(event) {
        super._onSceneUpdate(event);
        if (event.geometryChanged !== false && this.autoBakeShadows && this._shadowBaker) this._shadowBaker.reset();
    }
    refreshOptions() {
        if (!this._viewer) return;
        if (this.bakedShadows && !this._shadowBaker) {
            this._shadowBaker = new ShadowMapBaker(this._viewer);
            this._shadowBaker.attachedMesh = this._mesh;
        } else if (!this.bakedShadows && this._shadowBaker) {
            this._shadowBaker.reset();
            this._shadowBaker.cleanupMaterial();
        }
        const mesh = this._mesh;
        if (mesh && mesh.isReflector2) {
            mesh.enabled = this.groundReflection;
            mesh.reflectorModePhysical = this.physicalReflections;
        }
        super.refreshOptions();
        this._viewer.setDirty(this);
    }
    _refreshTransform() {
        if (this.autoFrustumSize) {
            const baker = this.shadowBaker;
            if (baker) {
                const halfSize = this.size / 2;
                if (halfSize !== baker.light.shadowParams.frustumSize) {
                    baker.light.shadowParams.frustumSize = halfSize;
                    baker.light.updateShadowParams();
                    baker.reset();
                }
            }
        }
        super._refreshTransform();
    }
    fromJSON(data, options) {
        if (!super.fromJSON(data, options)) return null;
        if (data.autoFrustumSize === undefined) this.autoFrustumSize = false;
        return this;
    }
    _refreshMaterial() {
        if (!this._viewer) return false;
        const refreshed = super._refreshMaterial();
        if (!this._material) return refreshed;
        if (this.groundReflection && this._mesh && this._mesh.isReflector2 && !this._material.reflectorMatExtension) {
            const reflectorExt = this._mesh.materialExtension;
            reflectorExt.updaters = [this._viewer.scene, this._viewer.renderer];
            this._material.registerMaterialExtensions([reflectorExt]);
            this._material.reflectorMatExtension = true;
        }
        if (this.bakedShadows && this._shadowBaker && !this._material.groundMatExtension) {
            this._material.registerMaterialExtensions([this._shadowBaker.materialExtension]);
            this._material.groundMatExtension = true;
        }
        if (this._material.materialObject) {
            this._material.materialObject.userData.ssreflDisabled = this.groundReflection;
            this._material.materialObject.userData.ssreflNonPhysical = !this.physicalReflections;
        }
        this._viewer.setDirty(this);
        return refreshed;
    }
    _extraUiConfig() {
        return [{
            label: 'Baked Shadows', type: 'checkbox', property: [this, 'bakedShadows']
        }, {
            label: 'Shadow Frames', type: 'input', hidden: () => !this._shadowBaker, stepSize: 1, bounds: [1, 1000], property: [this._shadowBaker, 'maxFrameNumber']
        }, {
            label: 'Alpha Vignette', type: 'checkbox', hidden: () => !this._material || (this._material.transmission < 0.0001 && !this._material.transparent), property: [this._shadowBaker, 'alphaVignette'], limitedUi: true, onChange: () => { if (this._uiConfig) this._uiConfig.uiRefresh('postFrame', true); }
        }, {
            label: 'Alpha Vignette Axis', type: 'dropdown', hidden: () => !this._shadowBaker || !this._shadowBaker.alphaVignette || !this._material || (this._material.transmission < 0.0001 && !this._material.transparent), property: [this._shadowBaker, 'alphaVignetteAxis'], children: ['x', 'y', 'xy'].map(a => ({ label: a, value: a })), limitedUi: true
        }, {
            label: 'Planar Reflections', type: 'checkbox', property: [this, 'groundReflection']
        }, {
            label: 'Auto Frustum Size', type: 'checkbox', property: [this, 'autoFrustumSize']
        }, {
            label: 'Physical Reflections', type: 'checkbox', property: [this, 'physicalReflections'], limitedUi: true
        }, {
            label: 'Shadow type', type: 'dropdown', hidden: () => !this._shadowBaker, property: [this._shadowBaker, 'groundMapMode'], children: [{ label: 'aoMap' }, { label: 'map' }, { label: 'alphaMap' }], limitedUi: true
        }, {
            label: 'Smooth Shadow', type: 'checkbox', property: [this._shadowBaker, 'smoothShadow']
        }, {
            label: 'Baked shadow type', type: 'dropdown', children: [['Basic', 0], ['PCF', 1], ['PCFSoft', 2], ['VSM', 3]].map(e => ({ label: e[0].toString(), value: e[1] })), property: [this._shadowBaker, 'shadowMapType']
        }, {
            type: 'folder', label: 'Randomized Light', hidden: () => !this._shadowBaker, limitedUi: true,
            children: [
                { type: 'color', label: 'Color', property: [this._shadowBaker.light, 'color'] },
                { type: 'slider', label: 'Intensity', bounds: [0, 100], property: [this._shadowBaker.light, 'intensity'] },
                { type: 'checkbox', label: 'Shadow Enabled', property: [this._shadowBaker.light.shadowParams, 'enabled'], onChange: [this._shadowBaker.light.updateShadowParams, this._onSceneUpdate] },
                { type: 'slider', bounds: [0, 1], property: [this._shadowBaker.light.randomParams, 'focus'], onChange: [this._onSceneUpdate] },
                { type: 'slider', bounds: [0, 1], property: [this._shadowBaker.light.randomParams, 'spread'], onChange: [this._onSceneUpdate], limitedUi: true },
                { type: 'slider', bounds: [0.01, 60], property: [this._shadowBaker.light.randomParams, 'distanceScale'], onChange: [this._shadowBaker.light.updateShadowParams, this._onSceneUpdate] },
                { type: 'vec3', bounds: [-1, 1], property: [this._shadowBaker.light.randomParams, 'direction'], onChange: [this._onSceneUpdate], limitedUi: true },
                { type: 'vec3', bounds: [-1, 1], property: [this._shadowBaker.light.randomParams, 'normalDirection'], onChange: [this._onSceneUpdate], limitedUi: true },
                { type: 'slider', bounds: [0.01, 10], property: [this._shadowBaker.light.shadowParams, 'radius'], onChange: [this._shadowBaker.light.updateShadowParams, this._onSceneUpdate] },
                { type: 'input', property: [this._shadowBaker.light.shadowParams, 'frustumSize'], hidden: () => this.autoFrustumSize, onChange: [this._shadowBaker.light.updateShadowParams, this._onSceneUpdate] },
                { type: 'slider', bounds: [-0.1, 0.1], property: [this._shadowBaker.light.shadowParams, 'bias'], onChange: [this._shadowBaker.light.updateShadowParams, this._onSceneUpdate] }
            ]
        }, ...super._extraUiConfig()];
    }
}
GroundPlugin.PluginType = 'Ground';
