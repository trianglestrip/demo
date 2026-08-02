import { MathUtils, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { Damper as M, GyroInputDevice, MouseInputDevice } from '../generated/remaining-stubs.js';

export let ParallaxCameraControllerPlugin = class extends AViewerPlugin {
    constructor() {
        super();
        this.enabled = false;
        this.enableEdit = false;
        this.invert = false;
        this.sensitivity = 0.5;
        this.focalPointHit = new Vector3(0, 0, 0);
        this.damping = 0.5;
        this.cameraView = '';
        this._target = new Vector3();
        this._center = new Vector3();
        this._pointerDown = false;
        this._focalDistance = 100;
        this._updateProjectionMatrix = () => {
            if (!this.enabled) {
                this._object?._updateProjectionMatrixParallax?.();
                return;
            }
            const cam = this._object;
            const near = cam.near;
            let bottom = near * Math.tan(0.5 * MathUtils.DEG2RAD * cam.fov) / cam.zoom;
            let top = 2 * bottom;
            let right = cam.aspect * top;
            let left = -0.5 * right;
            if (cam.view !== null && cam.view.enabled) {
                left += cam.view.offsetX * right / cam.view.fullWidth;
                bottom -= cam.view.offsetY * top / cam.view.fullHeight;
                right *= cam.view.width / cam.view.fullWidth;
                top *= cam.view.height / cam.view.fullHeight;
            }
            left -= this._offX * near / this._focalDistance;
            bottom -= this._offY * near / this._focalDistance;
            const filmOffset = cam.filmOffset;
            if (filmOffset !== 0) left += near * filmOffset / cam.getFilmWidth();
            cam.projectionMatrix.makePerspective(left, left + right, bottom, bottom - top, near, cam.far);
            cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        };
        this._preFrame = (e) => { this.update(e.deltaTime); };
        this._offX = 0;
        this._offY = 0;
        this._xDamper = new M();
        this._yDamper = new M();
        this._onEnabledChange = this._onEnabledChange.bind(this);
        this._onDampingChange = this._onDampingChange.bind(this);
        this._onObjectHit = this._onObjectHit.bind(this);
        this._onActiveCameraChange = this._onActiveCameraChange.bind(this);
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        this._input = GyroInputDevice.IsCompatible?.() ? new GyroInputDevice(viewer) : new MouseInputDevice();
        viewer.scene.addEventListener('activeCameraChange', this._onActiveCameraChange);
        this.addIndicator();
        viewer.addEventListener('preFrame', this._preFrame);
        viewer.container.addEventListener('pointerdown', this.onPointerDown.bind(this));
        viewer.container.addEventListener('pointerup', this.onPointerUp.bind(this));
        viewer.getPluginByType?.('Picking')?.addEventListener?.('hitObject', this._onObjectHit);
        this._onEnabledChange();
    }
    _onActiveCameraChange() {
        if (this._object?.updateProjectionMatrix && this._object._updateProjectionMatrixParallax) {
            this._object.updateProjectionMatrix = this._object._updateProjectionMatrixParallax;
            delete this._object._updateProjectionMatrixParallax;
        }
        this._focalDistance = 0.01;
        this._object = viewer?.scene.activeCamera.cameraObject ?? null;
        if (this._object?.isOrthographicCamera) {
            viewer?.console.warn?.('ParallaxCameraControllerPlugin: Orthographic camera is not supported');
        } else if (this.enabled) {
            this._object._updateProjectionMatrixParallax = this._object.updateProjectionMatrix;
            this._object.updateProjectionMatrix = this._updateProjectionMatrix;
        }
    }
    addIndicator() {
        if (!this._viewer) return;
        this._indicator?.remove();
        this._indicator = document.createElement('div');
        this._indicator.style.width = '40px';
        this._indicator.style.height = '40px';
        this._indicator.style.borderRadius = '100%';
        this._indicator.style.border = '4px solid #ff4444';
        this._indicator.style.transform = 'translate(-50%, -50%)';
        this._indicator.style.position = 'absolute';
        this._indicator.style.top = '0';
        this._indicator.style.left = '0';
        this._indicator.style.zIndex = '10000';
        this._indicator.style.opacity = '0';
        this._indicator.style.transition = 'opacity 0.5s';
        this._indicator.style.pointerEvents = 'none';
        this._viewer.container.appendChild(this._indicator);
    }
    onPointerDown(e) {
        if (this.enabled && this._viewer) {
            this._pointerDown = true;
            if (this.enableEdit && this._indicator) {
                this._indicator.style.top = e.clientY - this._viewer.container.offsetTop + 'px';
                this._indicator.style.left = e.clientX - this._viewer.container.offsetLeft + 'px';
            }
        }
    }
    onPointerUp() { this._pointerDown = false; }
    update(deltaTime) {
        if (!this.enabled || this._pointerDown || !this._input || !this._object || !this._viewer) return;
        this._viewer.scene.activeCamera.setInteractions(false, ParallaxCameraControllerPlugin.PluginType);
        this._updateFocalDistance();
        const e = this._object.matrixWorld.elements;
        const right = new Vector3(e[0], e[1], e[2]);
        const up = new Vector3(e[4], e[5], e[6]);
        this._object.position.copy(this._center);
        this._viewer.scene.activeCamera.positionUpdated();
        let sensitivity = this.sensitivity;
        if (this.invert) sensitivity *= -1;
        this._offX = this._xDamper.update(this._offX, this._input.getOffsetFromCenter().x * sensitivity, deltaTime, 1);
        this._offY = this._yDamper.update(this._offY, this._input.getOffsetFromCenter().y * sensitivity, deltaTime, 1);
        this._object.position.add(up.multiplyScalar(this._offY)).add(right.multiplyScalar(this._offX));
        this._object.updateProjectionMatrix();
        this._object.updateMatrixWorld();
    }
    _onObjectHit(e) {
        if (e.intersects.intersect && this.enableEdit) {
            this.focalPointHit.copy(e.intersects.intersect.point);
            e.intersects.selectedObject = null;
            this.uiConfig?.uiRefresh?.('postFrame', true);
            if (this._indicator) {
                this._indicator.style.display = 'block';
                this._indicator.style.opacity = '1';
                setTimeout(() => {
                    this._indicator.style.opacity = '0';
                    setTimeout(() => { this._indicator.style.display = 'none'; }, 600);
                    this.uiConfig?.uiRefresh?.('postFrame', true);
                }, 200);
            }
        }
    }
    _updateFocalDistance() {
        if (!this._object) return;
        const dir = new Vector3();
        this._object.getWorldDirection(dir);
        dir.normalize();
        this._focalDistance = this.focalPointHit.clone().sub(this._object.position).dot(dir);
    }
    _onEnabledChange() {
        if (!this._viewer) return;
        if (this.enabled) {
            this._input?.connect?.();
            this._onActiveCameraChange();
            if (!this._object) return;
            this._viewer.scene.activeCamera.setInteractions(false, ParallaxCameraControllerPlugin.PluginType);
            const cvPlugin = this._viewer.getPluginByType?.('CameraViews');
            const camView = cvPlugin?.camViews?.find(v => v.name === this.cameraView);
            if (cvPlugin && camView) cvPlugin.setCurrentCameraView(camView);
            this._updateFocalDistance();
            this._center.copy(this._object.position);
            this._object.lookAt(this._viewer.scene.activeCamera.target);
        } else if (this._object) {
            this._onActiveCameraChange();
            this._viewer.scene.activeCamera.setInteractions(true, ParallaxCameraControllerPlugin.PluginType);
            this._object.position.copy(this._center);
            this._object.lookAt(this._viewer.scene.activeCamera.target);
            this._object.updateProjectionMatrix();
            this._object.updateMatrixWorld();
        }
        this.uiConfig?.uiRefresh?.('postFrame', true);
    }
    _onDampingChange() {
        if (this._xDamper && this._yDamper) {
            this._xDamper.setDecayTime?.(100 * this.damping);
            this._yDamper.setDecayTime?.(100 * this.damping);
        }
    }
    dispose() { this._input?.disconnect?.(); }
};
ParallaxCameraControllerPlugin.PluginType = 'ParallaxCameraControllerPlugin';
