import { Spherical, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { Damper as M, now as _, uiButton, uiFolder, uiInput, uiMonitor, uiToggle, serialize } from '../generated/remaining-stubs.js';

export let InteractionPromptPlugin = class extends AViewerPlugin {
    constructor(enabled = true) {
        super();
        this.animationRunning = false;
        this.animationDuration = 2000;
        this.animationDistance = 80;
        this.animationPauseDuration = 6000;
        this.rotationDistance = 0.3;
        this.yOffset = 0;
        this.autoStart = true;
        this.autoStartDelay = 30000;
        this.autoStop = true;
        this.autoStartOnObjectLoad = true;
        this.autoStartOnObjectLoadDelay = 3000;
        this.currentTime = 0;
        this.lastActionTime = Infinity;
        this._xDamper = new M(50);
        this.pointerIcon = '<svg xmlns="http://www.w3.org/2000/svg" style="transform: translate(-50%, -25%);" width="25" height="36">\n    <defs>\n        <path id="A" d="M.001.232h24.997V36H.001z"></path>\n    </defs>\n    <g transform="translate(-11 -4)" fill="none" fill-rule="evenodd">\n        <path fill-opacity="0" fill="#fff" d="M0 0h44v44H0z"></path>\n        <g transform="translate(11 3)">\n            <path d="M8.733 11.165c.04-1.108.766-2.027 1.743-2.307a2.54 2.54 0 0 1 .628-.089c.16 0 .314.017.463.044 1.088.2 1.9 1.092 1.9 2.16v8.88h1.26c2.943-1.39 5-4.45 5-8.025a9.01 9.01 0 0 0-1.9-5.56l-.43-.5c-.765-.838-1.683-1.522-2.712-2-1.057-.49-2.226-.77-3.46-.77s-2.4.278-3.46.77c-1.03.478-1.947 1.162-2.71 2l-.43.5a9.01 9.01 0 0 0-1.9 5.56 9.04 9.04 0 0 0 .094 1.305c.03.21.088.41.13.617l.136.624c.083.286.196.56.305.832l.124.333a8.78 8.78 0 0 0 .509.953l.065.122a8.69 8.69 0 0 0 3.521 3.191l1.11.537v-9.178z" fill-opacity=".5" fill="#e4e4e4"></path>\n            <path d="M22.94 26.218l-2.76 7.74c-.172.485-.676.8-1.253.8H12.24c-1.606 0-3.092-.68-3.98-1.82-1.592-2.048-3.647-3.822-6.11-5.27-.095-.055-.15-.137-.152-.23-.004-.1.046-.196.193-.297.56-.393 1.234-.6 1.926-.6a3.43 3.43 0 0 1 .691.069l4.922.994V10.972c0-.663.615-1.203 1.37-1.203s1.373.54 1.373 1.203v9.882h2.953c.273 0 .533.073.757.21l6.257 3.874c.027.017.045.042.07.06.41.296.586.77.426 1.22M4.1 16.614c-.024-.04-.042-.083-.065-.122a8.69 8.69 0 0 1-.509-.953c-.048-.107-.08-.223-.124-.333l-.305-.832c-.058-.202-.09-.416-.136-.624l-.13-.617a9.03 9.03 0 0 1-.094-1.305c0-2.107.714-4.04 1.9-5.56l.43-.5c.764-.84 1.682-1.523 2.71-2 1.058-.49 2.226-.77 3.46-.77s2.402.28 3.46.77c1.03.477 1.947 1.16 2.712 2l.428.5a9 9 0 0 1 1.901 5.559c0 3.577-2.056 6.636-5 8.026h-1.26v-8.882c0-1.067-.822-1.96-1.9-2.16-.15-.028-.304-.044-.463-.044-.22 0-.427.037-.628.09-.977.28-1.703 1.198-1.743 2.306v9.178l-1.11-.537C6.18 19.098 4.96 18 4.1 16.614M22.97 24.09l-6.256-3.874c-.102-.063-.218-.098-.33-.144 2.683-1.8 4.354-4.855 4.354-8.243 0-.486-.037-.964-.104-1.4... [truncated]</path>\n        </g>\n    </g>\n</svg>';
        this._activeCameraUpdate = (e) => {
            if (this.isDisabled()) return;
            if (e.change === 'deserialize' && this.animationRunning) {
                this.stopAnimation({ reset: false });
                this.startAnimation();
            } else {
                this.lastActionTime = _();
            }
        };
        this._addSceneObject = () => {
            if (this.autoStartOnObjectLoad) {
                this.lastActionTime = _() - this.autoStartDelay + this.autoStartOnObjectLoadDelay;
            }
        };
        this.onlyOnOrbitControls = true;
        this._orbitWarning = false;
        this.startAnimation = () => {
            if (!this._viewer || !this.cursorEl || this.isDisabled()) return;
            if (this._viewer.scene.activeCamera.controls?.type !== 'OrbitControls' && this.onlyOnOrbitControls) {
                if (!this._orbitWarning) {
                    console.warn('WebGi InteractionPromptPlugin requires OrbitControls, to run anyway, set onlyOnOrbitControls to false');
                    this._orbitWarning = true;
                }
                return;
            }
            if (this._viewer.scene.modelRoot.children.length === 0) return;
            this.currentSphericalPosition = new Spherical().setFromVector3(new Vector3().subVectors(this._viewer.scene.activeCamera.position, this._viewer.scene.activeCamera.target));
            this.cursorEl.style.opacity = '1';
            this.currentTime = 0;
            this.animationRunning = true;
            this._viewer.scene.activeCamera.setInteractions(false, InteractionPromptPlugin.PluginType);
        };
        this.stopAnimation = ({ reset = true } = {}) => {
            if (!this._viewer || !this.cursorEl) return;
            this.animationRunning = false;
            this.cursorEl.style.opacity = '0';
            if (this.currentSphericalPosition && reset) {
                this._viewer.scene.activeCamera.position.setFromSpherical(this.currentSphericalPosition).add(this._viewer.scene.activeCamera.target);
                this._viewer.scene.activeCamera.positionUpdated();
                this.currentSphericalPosition = undefined;
            }
            this._viewer.scene.activeCamera.setInteractions(true, InteractionPromptPlugin.PluginType);
            this._viewer.doOnce('postFrame');
        };
        this._pointerDown = () => {
            if (this.isDisabled()) return;
            if (this.autoStop) this.stopAnimation({ reset: false });
            this.lastActionTime = _();
        };
        this._x = 0;
        this._preFrame = async (e) => {
            if (!this._viewer || !this.cursorEl) return;
            if (this.isDisabled() && this.animationRunning) this.stopAnimation();
            if (this.isDisabled()) return;
            if (!this.animationRunning && this.autoStart && this.lastActionTime + this.autoStartDelay < _()) {
                this.startAnimation();
            }
            if (!this.animationRunning) return;
            if (this.currentTime <= this.animationDuration) {
                this.cursorEl.style.opacity = '1';
                const t = this.currentTime / this.animationDuration;
                this._x = Math.sin(2 * Math.PI * t);
                if (t < 0.25 || t > 0.75) this._x *= this._x * Math.sign(this._x);
            } else {
                this.cursorEl.style.opacity = '0';
                this._x = 0;
            }
            if (this.currentTime <= this.animationDuration + 50) {
                const sph = this.currentSphericalPosition.clone();
                sph.theta += this._x * this.rotationDistance;
                this._viewer.scene.activeCamera.position.setFromSpherical(sph).add(this._viewer.scene.activeCamera.target);
                this._viewer.scene.activeCamera.positionUpdated();
            }
            const rect = this._viewer.container.getBoundingClientRect();
            const x = rect.width / 2 + -this._x * Math.min(this.animationDistance, rect.width / 4);
            const y = rect.height / 2 + this.yOffset * rect.height / 2;
            this.cursorEl.style.transform = `translate(${Math.floor(x)}px, ${Math.floor(y)}px)`;
            this.currentTime += e.deltaTime;
            if (this.currentTime > this.animationDuration + this.animationPauseDuration) this.currentTime = 0;
        };
        this._disabledBy = new Set();
        this.disable = (e) => { this._disabledBy.add(e); };
        this.enable = (e) => { this._disabledBy.delete(e); };
        this.isDisabled = () => this._disabledBy.size > 0 || !this.enabled;
        this.enabled = enabled;
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        if (Object.hasOwn(viewer.plugins, 'InteractionPointerPlugin')) {
            delete viewer.plugins.InteractionPointerPlugin;
        }
        const _this = this;
        Object.defineProperty(viewer.plugins, 'InteractionPointerPlugin', {
            get() {
                console.warn('WebGi InteractionPromptPlugin: PluginType renamed from InteractionPointerPlugin to InteractionPromptPlugin. Please update your code/vjson.');
                return _this;
            },
            configurable: true,
        });
        this.lastActionTime = Infinity;
        viewer.addEventListener('preFrame', this._preFrame);
        viewer.container.addEventListener('pointerdown', this._pointerDown, true);
        viewer.container.addEventListener('wheel', this._pointerDown, true);
        viewer.scene.addEventListener('addSceneObject', this._addSceneObject);
        viewer.scene.addEventListener('activeCameraUpdate', this._activeCameraUpdate);
        this._initializeCursor();
    }
    async onRemove(viewer) {
        this.stopAnimation();
        viewer.removeEventListener('preFrame', this._preFrame);
        viewer.container.removeEventListener('pointerdown', this._pointerDown, true);
        viewer.container.removeEventListener('wheel', this._pointerDown, true);
        viewer.scene.removeEventListener('addSceneObject', this._addSceneObject);
        viewer.scene.removeEventListener('activeCameraUpdate', this._activeCameraUpdate);
        this.cursorEl?.remove();
        await super.onRemove(viewer);
    }
    _initializeCursor() {
        this.cursorEl = document.createElement('div');
        this.cursorEl.style.position = 'absolute';
        this.cursorEl.style.top = '0';
        this.cursorEl.style.left = '0';
        this.cursorEl.style.width = '10px';
        this.cursorEl.style.height = '10px';
        this.cursorEl.style.opacity = '0';
        this.cursorEl.innerHTML = this.pointerIcon;
        this._viewer.container.appendChild(this.cursorEl);
    }
};
InteractionPromptPlugin.PluginType = 'InteractionPromptPlugin';
