import { Box3, Matrix4, Quaternion, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { GroundPlugin } from './ground-plugin.js';
import { LoadingScreenPlugin } from './loading-screen-plugin.js';
import { InteractionPromptPlugin } from './interaction-prompt-plugin.js';
import { CameraViewPlugin } from './camera-view-plugin.js';
import { SnowFallPlugin } from './plugin-stubs.js';
import { GLTFAnimationPlugin } from './gltf-animation-plugin.js';
import { Box3B } from '../generated/remaining-stubs.js';

export let ModelStagePlugin = class extends AViewerPlugin {
    constructor() {
        super();
        this.enabled = true;
        this.model = '';
        this.dependencies = [AssetManagerPlugin];
        this._sceneUpdate = (e) => { if (e.hierarchyChanged) this.refreshTransform(); };
        this._lastPhysicalGroundProps = undefined;
        this._animationStep = (e) => {};
        this._animationStep2 = (e) => { this._animationStep(e); };
        this.groundBelowModel = false;
    }
    async promptLoadModel() {
        if (!this._viewer) { console.warn('ModelStagePlugin: No viewer'); return; }
        const files = await this._viewer.openFileDialog(false, false);
        if (!files.length) return;
        await this.setModel(files[0]);
    }
    async promptLoadModelUrl() {
        if (!this._viewer) { console.warn('ModelStagePlugin: No viewer'); return; }
        const url = await this._viewer.prompt('Model Stage Plugin: Enter URL for the 3d model (glb, gltf, obj, fbx, etc)');
        if (url) await this.setModel(url);
    }
    async setModel(path) {
        if (!this._viewer) { console.warn('ModelStagePlugin: No viewer'); return; }
        const prevRef = this.modelRef;
        const newRef = path ? await this._viewer.load(typeof path === 'string' ? path : { path: path.name, file: path }, {
            autoCenter: false, autoScale: false, addToRoot: true, importConfig: false
        }) : undefined;
        if (!newRef && path) { console.warn('ModelStagePlugin: Unable to load stage model'); return; }
        this.model = path || '';
        this.modelRef = newRef;
        if (prevRef && prevRef.modelObject !== (newRef ? newRef.modelObject : undefined)) prevRef.dispose();
        this.refreshTransform();
        const ls = this._viewer.getPlugin(LoadingScreenPlugin);
        if (ls && ls.visible) await ls.hideWithDelay();
        if (this.uiConfig && this.uiConfig.uiRefresh) this.uiConfig.uiRefresh('postRender', true, 1);
        return this.model;
    }
    refreshTransform() {
        const ref = this.modelRef;
        if (!ref || !this._viewer) return;
        const ground = this._viewer.getPluginByType('Ground');
        if (ground) {
            ground.useModelBounds = this.groundBelowModel;
            const gp = this._viewer.getPlugin(GroundPlugin);
            if (gp) {
                if (this.groundBelowModel) {
                    this._lastPhysicalGroundProps = {
                        renderToDepth: gp.renderToDepth,
                        physicalReflections: gp.physicalReflections,
                        groundReflection: gp.groundReflection,
                        material: { transparent: gp.material ? gp.material.transparent : undefined }
                    };
                    gp.renderToDepth = false;
                    gp.physicalReflections = false;
                    gp.groundReflection = false;
                    if (gp.material) gp.material.transparent = true;
                } else if (this._lastPhysicalGroundProps) {
                    gp.renderToDepth = this._lastPhysicalGroundProps.renderToDepth;
                    gp.physicalReflections = this._lastPhysicalGroundProps.physicalReflections;
                    gp.groundReflection = this._lastPhysicalGroundProps.groundReflection;
                    if (gp.material && this._lastPhysicalGroundProps.material) {
                        gp.material.transparent = this._lastPhysicalGroundProps.material.transparent;
                    }
                    this._lastPhysicalGroundProps = undefined;
                }
            }
        }
        const placeholders = this._getPlaceholders();
        const firstPH = placeholders[0];
        placeholders.forEach(p => p.visible = false);
        if (!firstPH) { console.warn('ModelStagePlugin: No placeholder found'); return; }
        const mainObject = this._viewer.scene.modelRoot.children[0];
        if (!mainObject) { console.warn('ModelStagePlugin: No object in scene'); return; }
        const modelBox = new Box3B().expandByObject(mainObject, true, true);
        const phBox = new Box3B().expandByObject(firstPH, true, false);
        const modelSize = modelBox.getSize(new Vector3());
        const phSize = phBox.getSize(new Vector3());
        const modelCenter = modelBox.getCenter(new Vector3());
        const phCenter = phBox.getCenter(new Vector3());
        const scale = Math.max(modelSize.x / phSize.x, modelSize.y / phSize.y, modelSize.z / phSize.z);
        if (isFinite(scale) && scale !== 0) {
            ref.modelObject.scale.multiplyScalar(scale);
            phCenter.multiplyScalar(scale);
            ref.modelObject.position.add(modelCenter).sub(phCenter);
            ref.modelObject.position.y += (phSize.y * scale - modelSize.y) / 2;
            if (ref.modelObject.setDirty) ref.modelObject.setDirty();
            for (let i = 1; i < this._viewer.scene.modelRoot.children.length; i++) {
                if (i > placeholders.length - 1) continue;
                const ph = placeholders[i % placeholders.length];
                const obj = this._viewer.scene.modelRoot.children[i];
                ph.updateMatrixWorld(true);
                obj.updateMatrixWorld(true);
                const worldQuat = ph.getWorldQuaternion(new Quaternion());
                obj.applyQuaternion(worldQuat);
                obj.updateMatrixWorld(true);
                const objBox = new Box3B().expandByObject(ph, true, false);
                const targetBox = new Box3B().expandByObject(obj, true, true);
                const oSize = objBox.getSize(new Vector3());
                const tSize = targetBox.getSize(new Vector3());
                const oCenter = objBox.getCenter(new Vector3());
                const tCenter = targetBox.getCenter(new Vector3());
                const s = Math.min(oSize.x / tSize.x, oSize.y / tSize.y, oSize.z / tSize.z);
                if (isFinite(s) && s !== 0) {
                    obj.scale.multiplyScalar(s);
                    tCenter.multiplyScalar(s);
                    obj.position.add(oCenter).sub(tCenter);
                    obj.position.y += (tSize.y * s - oSize.y) / 2;
                    if (obj.setDirty) obj.setDirty();
                }
            }
            if (firstPH.updateMatrixWorld(true), ref.modelObject.animations.length) {
                let prevMatrix = firstPH.matrixWorld.clone();
                this._animationStep = () => {
                    const curMatrix = firstPH.matrixWorld.clone();
                    const diff = prevMatrix.invert().premultiply(curMatrix);
                    mainObject.applyMatrix4(diff);
                    prevMatrix = curMatrix;
                };
            } else {
                this._animationStep = () => {};
            }
            if (!this.groundBelowModel) {
                const g = this._viewer.getPluginByType('Ground');
                if (g && g.mesh && g.mesh.modelObject) {
                    const stageSize = new Box3B().expandByObject(ref.modelObject, true, false).getSize(new Vector3());
                    const r = Math.max(stageSize.x, stageSize.z);
                    g.autoFrustumSize = false;
                    g.size = r;
                    const baker = g.shadowBaker;
                    if (baker) { baker.light.shadowParams.frustumSize = 2 * r; baker.light.updateShadowParams(); }
                }
            }
        }
    }
    _getPlaceholders(ref) {
        const result = [];
        const target = ref || this.modelRef;
        if (target) target.modelObject.traverse(child => {
            if (child.name.toLowerCase().startsWith('placeholder')) result.push(child);
        });
        return result;
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        viewer.scene.addEventListener('sceneUpdate', this._sceneUpdate);
        const gltfAnim = viewer.getPlugin(GLTFAnimationPlugin);
        if (gltfAnim) gltfAnim.addEventListener('animationStep', this._animationStep2);
    }
    async onRemove(viewer) {
        if (this.modelRef) this.modelRef.dispose();
        viewer.scene.removeEventListener('sceneUpdate', this._sceneUpdate);
        const gltfAnim = viewer.getPlugin(GLTFAnimationPlugin);
        if (gltfAnim) gltfAnim.removeEventListener('animationStep', this._animationStep2);
        return super.onRemove(viewer);
    }
    fromJSON(data, meta) {
        if (data.model !== undefined) this.setModel(data.model);
        return super.fromJSON(data, meta);
    }
    loadSampleModel() {
        this.setModel('https://cors-proxy.r2cache.com/https://assets.demodrive.ijewel3d.com/test-stage/stage-placeholder4.glb');
    }
    togglePlaceholders() {
        this._getPlaceholders().forEach(ph => {
            if (ph.material) { ph.material.opacity = Math.min(0.75, ph.material.opacity || 1); ph.material.transparent = true; }
            ph.visible = !ph.visible;
        });
        if (this._viewer) this._viewer.setDirty();
    }
    importStageViewerConfig() {
        if (!this.modelRef || !this._viewer) return;
        const config = this.modelRef.modelObject.__importedViewerConfig;
        if (!config || typeof config !== 'object') return;
        const cameraJSON = this._viewer.scene.activeCamera.toJSON();
        const ignored = [...this._viewer.serializePluginsIgnored,
            LoadingScreenPlugin.PluginType, InteractionPromptPlugin.PluginType, 'ReliefParallaxMapping',
            'RendererParamsUiPlugin', CameraViewPlugin.PluginType, 'MaterialConfiguratorPlugin',
            'SwitchNodePlugin', 'FrameFade', 'GLTFAnimationPlugin', 'ModelStagePlugin', SnowFallPlugin.PluginType
        ];
        this._viewer.serializePluginsIgnored = ignored;
        if (this._viewer.assetManager) this._viewer.assetManager.applyViewerConfig(config, config.resources);
        this._viewer.serializePluginsIgnored = this._viewer.serializePluginsIgnored;
        this._viewer.scene.activeCamera.fromJSON(cameraJSON);
    }
};
ModelStagePlugin.PluginType = 'ModelStagePlugin';
