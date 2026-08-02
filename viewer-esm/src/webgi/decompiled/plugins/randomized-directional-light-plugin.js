import { CameraHelper } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { RandomizedDirectionalLight } from '../generated/remaining-stubs.js';

export class RandomizedDirectionalLightPlugin extends AViewerPlugin {
    get cameraHelper() { return this._cameraHelper; }
    constructor(enabled = true) {
        super();
        this.enabled = true;
        this.light = new RandomizedDirectionalLight('#cceeff', 1);
        this.lightLayers = 1;
        this._preRender = () => {
            if (!this.enabled) { this.light.layers.mask = 0; return; }
            const frame = this._viewer ? this._viewer.renderer.frameCount : 0;
            this.light.randomizePosition(frame < 5 ? 0 : frame);
            this.light.layers.mask = this.lightLayers;
            this.light.updateShadowParams();
            if (this._cameraHelper) this._cameraHelper.update();
        };
        this._setDirty = this._setDirty.bind(this);
        this.enabled = enabled;
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        this._cameraHelper = new CameraHelper(this.light.shadow.camera);
        this._cameraHelper.visible = false;
        this._cameraHelper.userData.bboxVisible = false;
        viewer.scene.add(this._cameraHelper);
        viewer.scene.addLight(this.light, { addToRoot: true });
        viewer.addEventListener('preRender', this._preRender);
    }
    async onRemove(viewer) {
        viewer.removeEventListener('preRender', this._preRender);
        this.light.removeFromParent();
        return super.onRemove(viewer);
    }
    _setDirty(hard = false) {
        if (hard) { if (this._viewer) this._viewer.scene.setDirty(); }
        else { if (this._viewer) this._viewer.setDirty(); }
    }
    get uiConfig() {
        if (this._uiConfig) return this._uiConfig;
        return this._uiConfig = {
            type: 'folder',
            label: 'Progressive Shadow',
            children: [{
                type: 'checkbox',
                label: 'Enabled',
                property: [this, 'enabled'],
                onChange: this._setDirty
            }, {
                type: 'folder',
                label: 'Directional Light',
                children: [
                    { type: 'checkbox', label: 'Visible', property: [this.light, 'visible'], onChange: this._setDirty },
                    { type: 'slider', label: 'Intensity', bounds: [0, 50], property: [this.light, 'intensity'], onChange: this._setDirty },
                    { type: 'color', label: 'Color', property: [this.light, 'color'], onChange: this._setDirty },
                    { type: 'checkbox', label: 'Shadow Enabled', property: [this.light.shadowParams, 'enabled'], onChange: [this.light.updateShadowParams, this._setDirty] },
                    { type: 'slider', bounds: [0, 1], property: [this.light.randomParams, 'focus'], onChange: this._setDirty },
                    { type: 'slider', bounds: [0, 1], property: [this.light.randomParams, 'spread'], onChange: this._setDirty },
                    { type: 'slider', bounds: [0.01, 60], property: [this.light.randomParams, 'distanceScale'], onChange: this._setDirty },
                    { type: 'vec3', bounds: [-5, 5], property: [this.light.randomParams, 'direction'], onChange: this._setDirty },
                    { type: 'slider', bounds: [0.01, 10], property: [this.light.shadowParams, 'radius'], onChange: [this.light.updateShadowParams, this._setDirty] },
                    { type: 'slider', bounds: [0.01, 30], property: [this.light.shadowParams, 'frustumSize'], onChange: [this.light.updateShadowParams, this._setDirty] },
                    { type: 'slider', bounds: [-0.01, 0.01], property: [this.light.shadowParams, 'bias'], onChange: [this.light.updateShadowParams, this._setDirty] },
                    { type: 'slider', bounds: [-0.05, 0.05], property: [this.light.shadowParams, 'normalBias'], onChange: [this.light.updateShadowParams, this._setDirty] }
                ]
            }]
        };
    }
}
RandomizedDirectionalLightPlugin.PluginType = 'RandomizedDirectionalLight';
