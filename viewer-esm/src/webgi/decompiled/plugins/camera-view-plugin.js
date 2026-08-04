import {
    CatmullRomCurve3, Color, Matrix4, Quaternion, Spherical, Vector2, Vector3
} from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { CameraView } from './plugin-stubs.js';
import { InteractionPromptPlugin } from './interaction-prompt-plugin.js';
import { EasingFunctions } from '../generated/remaining-stubs.js';
import { Box3B } from '../scene/box3b.js';
import { animateAsync, now, timeout } from '../generated/remaining-stubs.js';
import { animateCameraToViewSpherical, generateUiConfig } from '../generated/remaining-stubs.js';

export class CameraViewPlugin extends AViewerPlugin {
    get animationLooping() { return this._animationLooping; }
    get animating() { return this._animating; }
    constructor() {
        super();
        this.enabled = true;
        this._cameraViews = [];
        this.viewLooping = false;
        this.viewPauseTime = 200;
        this.animEase = 'easeInOutSine';
        this.animDuration = 1000;
        this.rotationOffset = 0.25;
        this.interpolateMode = 'spherical';
        this.splineCurve = 'chordal';
        this.animateOnScroll = false;
        this.seekOnScroll = false;
        this._animating = false;
        this.dependencies = [];
        this._scrollAnimationState = 0;
        this.scrollAnimationDamping = 0.1;
        this._updaters = [];
        this._lastFrameTime = 0;
        this._fadeDisabled = false;
        this._viewQueue = [];
        this._animationLooping = false;
        this._infiniteLooping = true;
        this._driver = driverFn => ({
            start: () => this._updaters.push({ u: driverFn, time: 0 }),
            stop: () => this._updaters.splice(this._updaters.findIndex(entry => entry.u === driverFn), 1)
        });
        this.focusNext = (loopForward = true) => {
            if (this._animating) return;
            if (this._cameraViews.length < 2) return;
            let idx = this._cameraViews.findIndex(v => v === this._currentView);
            if (idx < 0) idx = -1;
            idx += 1;
            loopForward ? idx %= this._cameraViews.length : idx = Math.min(idx, this._cameraViews.length - 1);
            this.focusView(this._cameraViews[idx]);
        };
        this.focusPrevious = (loopForward = true) => {
            if (this._animating) return;
            if (this._cameraViews.length < 2 || !this._currentView) return;
            let idx = this._cameraViews.findIndex(v => v === this._currentView);
            if (idx < 0) idx = 0;
            idx -= 1;
            idx = loopForward ? (idx + this._cameraViews.length) % this._cameraViews.length : Math.max(idx, 0);
            this.focusView(this._cameraViews[idx]);
        };
        this._popAnimations = [];
        this.uiConfig = {
            type: 'folder',
            label: 'Camera Views',
            children: [() => [...this._cameraViews.map(v => v.uiConfig)], ...generateUiConfig(this)]
        };
        this.addCurrentView = this.addCurrentView.bind(this);
        this.animateAllViews = this.animateAllViews.bind(this);
        this.recordAllViews = this.recordAllViews.bind(this);
        this.resetToFirstView = this.resetToFirstView.bind(this);
        this._wheel = this._wheel.bind(this);
        this._pointerMove = this._pointerMove.bind(this);
        this._postFrame = this._postFrame.bind(this);
    }
    get camViews() { return this._cameraViews; }
    _wheel(wheelEvent) {
        if (this.enabled && (this.seekOnScroll && !this._animating || Math.abs(wheelEvent.deltaY) > 0.001)) {
            this._scrollAnimationState = -1 * Math.sign(wheelEvent.deltaY);
        }
    }
    _pointerMove(pointerEvent) {
        if (!this.enabled || this._animating || !this.seekOnScroll) return;
        const activeCamera = this._viewer ? this._viewer.scene.activeCamera : null;
        if (!activeCamera) return;
        const spherical = new Spherical();
        const cameraPosition = activeCamera.position;
        const cameraTarget = activeCamera.target;
        const upAlignQuat = new Quaternion().setFromUnitVectors(activeCamera.cameraObject.up, new Vector3(0, 1, 0));
        const inverseQuat = upAlignQuat.clone().invert();
        const offset = cameraPosition.clone().sub(cameraTarget);
        offset.applyQuaternion(upAlignQuat);
        spherical.setFromVector3(offset);
        spherical.theta += this.rotationOffset * pointerEvent.movementX / this._viewer.canvas.clientWidth;
        spherical.phi += this.rotationOffset * pointerEvent.movementY / this._viewer.canvas.clientHeight;
        spherical.makeSafe();
        offset.setFromSpherical(spherical);
        offset.applyQuaternion(inverseQuat);
        cameraPosition.copy(cameraTarget).add(offset);
        activeCamera.positionUpdated(false);
        activeCamera.targetUpdated();
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        viewer.addEventListener('preFrame', () => {
            if (this.seekOnScroll || this._animating) {
                viewer.scene.activeCamera.setInteractions(false, CameraViewPlugin.PluginType);
            } else {
                viewer.scene.activeCamera.setInteractions(true, CameraViewPlugin.PluginType);
            }
        });
        viewer.addEventListener('postFrame', this._postFrame);
        window.addEventListener('wheel', this._wheel);
        window.addEventListener('pointermove', this._pointerMove);
    }
    _postFrame() {
        if (!this._viewer) return;
        if (!this.enabled || !this._animating) {
            this._lastFrameTime = 0;
            if (this._fadeDisabled) {
                const ff = this._viewer.getPluginByType('FrameFade');
                if (ff) ff.enable(CameraViewPlugin.PluginType);
                this._fadeDisabled = false;
            }
            return;
        }
        let nowSeconds = now() / 1000;
        if (this._lastFrameTime < 1) this._lastFrameTime = nowSeconds - 1 / 60;
        let deltaMs = nowSeconds - this._lastFrameTime;
        this._lastFrameTime = nowSeconds;
        deltaMs *= this.animateOnScroll ? this._scrollAnimationState : 1;
        const prog = this._viewer.getPluginByType('Progressive');
        const convergedDelta = prog ? prog.postFrameConvergedRecordingDelta() : undefined;
        if (convergedDelta && convergedDelta > 0) deltaMs = convergedDelta;
        if (convergedDelta === 0) return;
        deltaMs *= 1000;
        if (deltaMs <= 0) return;
        this._updaters.forEach(updater => {
            let step = deltaMs;
            if (updater.time + step < 0) step = -updater.time;
            updater.time += step;
            if (Math.abs(step) > 0.001) updater.u(step);
        });
        if (this._scrollAnimationState < 0.001) this._scrollAnimationState = 0;
        else this._scrollAnimationState *= 1 - this.scrollAnimationDamping;
        if (!this._fadeDisabled) {
            const frameFade = this._viewer.getPluginByType('FrameFade');
            if (frameFade) { frameFade.disable(CameraViewPlugin.PluginType); this._fadeDisabled = true; }
        }
    }
    async onRemove(viewer) {
        viewer.removeEventListener('postFrame', this._postFrame);
        window.removeEventListener('wheel', this._wheel);
        window.removeEventListener('pointermove', this._pointerMove);
        return super.onRemove(viewer);
    }
    async _animationLoop() {
        if (this._animationLooping) return;
        this._animationLooping = true;
        while ((this.viewLooping || !this._infiniteLooping) && this.enabled && this._cameraViews.length >= 1) {
            if (this._viewQueue.length === 0) {
                if (!this._infiniteLooping) break;
                this._viewQueue.push(...this._cameraViews);
            }
            await this.animateToView(this._viewQueue.shift());
            await timeout(2 + this.viewPauseTime);
        }
        this._animationLooping = false;
    }
    async animateAllViews() {
        if (!this.enabled || this.viewLooping || this._cameraViews.length < 2) return;
        while (this._viewQueue.length > 0) this._viewQueue.pop();
        this._viewQueue.push(...this._cameraViews);
        this._viewQueue.push(this._viewQueue.shift());
        this._infiniteLooping = false;
        await this._animationLoop();
        this._infiniteLooping = true;
    }
    async resetToFirstView(duration = 100) {
        if (!this.enabled) return;
        this._currentView = undefined;
        await this.animateToView(this._cameraViews[0], duration);
        await timeout(2);
    }
    async recordAllViews(onStart, savePrompt = true) {
        if (!this.enabled) return;
        const recorder = this._viewer ? this._viewer.getPluginByType('CanvasRecorder') : null;
        if (!recorder || !recorder.enabled) return;
        if (this._cameraViews.length < 1) return;
        if (recorder.isRecording()) { console.error('CanvasRecorderPlugin is already recording'); return; }
        let restoreLooping = false;
        if (this.viewLooping) { restoreLooping = true; this.viewLooping = false; }
        await this.resetToFirstView();
        return new Promise((resolve, reject) => {
            const cleanup = () => {
                recorder.removeEventListener('start', onRecordStart);
                recorder.removeEventListener('stop', cleanup);
                recorder.removeEventListener('error', onError);
            };
            const onRecordStart = async () => {
                cleanup();
                if (onStart) onStart();
                await this.animateAllViews();
                const blob = await recorder.stopRecording();
                if (restoreLooping) this.viewLooping = true;
                if (savePrompt) {
                    const filename = await this._viewer.prompt('Canvas Recorder: Save file as', 'recording.mp4');
                    if (filename !== null && blob) await this._downloadBlob(blob, filename || 'recording.mp4');
                }
                resolve(blob);
            };
            const onError = async () => { cleanup(); reject(); };
            recorder.addEventListener('start', onRecordStart);
            recorder.addEventListener('stop', cleanup);
            recorder.addEventListener('error', onError);
            recorder.startRecording() || console.error('cannot start recording');
        });
    }
    async addCurrentView() {
        if (!this.enabled) return;
        const view = this.getCurrentCameraView();
        this.addView(view);
    }
    addView(view) {
        this._cameraViews.push(view);
        if (this.uiConfig.uiRefresh) this.uiConfig.uiRefresh();
        this.dispatchEvent({ type: 'viewAdd', view });
    }
    getCurrentCameraView(camera, worldSpace = true, reuseView) {
        if (!camera) camera = this._viewer ? this._viewer.scene.activeCamera : null;
        if (!camera) return new CameraView();
        const up = new Vector3();
        camera.cameraObject.updateWorldMatrix(true, false);
        const matrixWorld = camera.cameraObject.matrixWorld;
        up.x = matrixWorld.elements[4]; up.y = matrixWorld.elements[5]; up.z = matrixWorld.elements[6];
        up.normalize();
        const target = camera.target.clone();
        const position = camera.position.clone();
        const parent = camera.cameraObject.parent;
        if (parent) {
            if (worldSpace) position.applyMatrix4(parent.matrixWorld);
            else up.transformDirection(parent.matrixWorld.clone().invert());
        }
        const quaternion = worldSpace ? camera.cameraObject.getWorldQuaternion(new Quaternion()) : camera.cameraObject.quaternion.clone();
        if (reuseView) {
            reuseView.position.copy(position);
            reuseView.target.copy(target);
            reuseView.up.copy(up);
            reuseView.quaternion.copy(quaternion);
        } else {
            reuseView = new CameraView(position, target, up, quaternion, 1);
            reuseView.focusView = async () => reuseView && this.focusView(reuseView);
            reuseView.deleteView = () => reuseView && this.deleteView(reuseView);
            reuseView.updateView = () => this.getCurrentCameraView(camera, worldSpace, reuseView);
        }
        if (reuseView.uiConfig && reuseView.uiConfig.uiRefresh) reuseView.uiConfig.uiRefresh('postFrame', true);
        return reuseView;
    }
    setCurrentCameraView(view) {
        const activeCamera = this._viewer ? this._viewer.scene.activeCamera : null;
        if (!activeCamera) return;
        activeCamera.position.copy(view.position);
        activeCamera.target.copy(view.target);
        activeCamera.cameraObject.quaternion.copy(view.quaternion);
        activeCamera.positionUpdated();
    }
    async focusView(view) { return this.animateToView(view); }
    deleteView(view) {
        const idx = this._cameraViews.indexOf(view);
        if (idx >= 0) this._cameraViews.splice(idx, 1);
        if (this.uiConfig.uiRefresh) this.uiConfig.uiRefresh();
        this.dispatchEvent({ type: 'viewDelete', view });
    }
    async stopAllAnimations() {
        this.viewLooping = false;
        this._popAnimations.forEach(anim => { if (anim && anim.stop) anim.stop(); });
        this._popAnimations = [];
        while (this._animating || this._animationLooping) await timeout(100);
    }
    async animateToView(view, duration, easeOrFn, throwOnStop = false) {
        const activeCamera = this._viewer ? this._viewer.scene.activeCamera : null;
        if (!activeCamera) return;
        if (this._animating) {
            this._popAnimations.forEach(anim => { if (anim && anim.stop) anim.stop(); });
            this._popAnimations = [];
            let waitCount = 0;
            while (this._animating && (await timeout(100), waitCount++ < 20));
            if (this._animating) { console.warn('Unable to stop all animations, maybe because of viewLooping?'); return; }
        }
        const interactionPrompt = this._viewer ? this._viewer.getPlugin(InteractionPromptPlugin) : null;
        if (interactionPrompt && interactionPrompt.animationRunning) await interactionPrompt.stopAnimation({ reset: true });
        this._currentView = view;
        this._animating = true;
        this.dispatchEvent({ type: 'startViewChange', view });
        if (duration === undefined) duration = this.animDuration;
        duration = Math.max(10, duration);
        const easeFn = typeof easeOrFn === 'function' ? easeOrFn : EasingFunctions[easeOrFn || this.animEase];
        const driver = this._driver;
        const animations = [];
        this._popAnimations = [];
        const popAnimations = this._popAnimations;
        const viewIndex = this.camViews.indexOf(view);
        let interpolateMode = this.interpolateMode;
        if (viewIndex < 0 && interpolateMode === 'spline') {
            console.warn('CameraViewPlugin - Cannot animate along a spline with external camera view, fallback to spherical');
            interpolateMode = 'spherical';
        }
        if (interpolateMode === 'spherical') {
            animations.push(animateCameraToViewSpherical(activeCamera, view, duration * view.duration, easeFn, driver, popAnimations));
        } else if (interpolateMode === 'linear') {
            animations.push(animateAsync({
                from: activeCamera.position.clone(),
                to: view.position.clone(),
                duration: duration * view.duration,
                ease: easeFn,
                driver,
                onUpdate: pos => activeCamera.position = pos,
                onComplete: () => activeCamera.position = view.position,
                onStop: () => { throw new Error('Animation stopped'); }
            }, popAnimations));
            animations.push(animateAsync({
                from: activeCamera.target.clone(),
                to: view.target.clone(),
                duration: duration * view.duration,
                ease: easeFn,
                driver,
                onUpdate: tgt => { activeCamera.target = tgt; activeCamera.targetUpdated(); },
                onComplete: () => { activeCamera.target = view.target; activeCamera.targetUpdated(); }
            }, popAnimations));
            const startQuat = activeCamera.cameraObject.quaternion.clone();
            const slerpQuat = new Quaternion();
            animations.push(animateAsync({
                from: 0, to: 1,
                duration: duration * view.duration,
                ease: easeFn,
                driver,
                onUpdate: t => { slerpQuat.copy(startQuat).slerp(view.quaternion, t); activeCamera.cameraObject.quaternion.copy(slerpQuat); activeCamera.cameraObject.updateProjectionMatrix(); },
                onComplete: () => { activeCamera.cameraObject.quaternion.copy(view.quaternion); activeCamera.cameraObject.updateProjectionMatrix(); }
            }, popAnimations));
        } else if (interpolateMode === 'spline') {
            const positionSamples = this.camViews.map(v => v.position.clone());
            const positionCurve = new CatmullRomCurve3(positionSamples, true, this.splineCurve, 0.75);
            const samplePosition = t => {
                const point = new Vector3();
                const segment = 1 / positionSamples.length;
                const start = ((viewIndex === 0 ? positionSamples.length : viewIndex) - 1) * segment;
                positionCurve.getPointAt(start + t * segment, point);
                return point;
            };
            const targetSamples = this.camViews.map(v => v.target.clone());
            const targetCurve = new CatmullRomCurve3(targetSamples, true, this.splineCurve, 0.75);
            const sampleTarget = t => {
                const point = new Vector3();
                const segment = 1 / targetSamples.length;
                const start = ((viewIndex === 0 ? targetSamples.length : viewIndex) - 1) * segment;
                targetCurve.getPointAt(start + t * segment, point);
                return point;
            };
            animations.push(animateAsync({
                from: 0, to: 1,
                duration: duration * view.duration,
                ease: easeFn,
                driver,
                onUpdate: t => activeCamera.position = samplePosition(t),
                onComplete: () => activeCamera.position = samplePosition(1),
                onStop: () => { throw new Error('Animation stopped'); }
            }, popAnimations));
            animations.push(animateAsync({
                from: 0, to: 1,
                duration: duration * view.duration,
                ease: easeFn,
                driver,
                onUpdate: t => { activeCamera.target = sampleTarget(t); activeCamera.targetUpdated(); },
                onComplete: () => { activeCamera.target = sampleTarget(1); activeCamera.targetUpdated(); }
            }, popAnimations));
        }
        await Promise.allSettled(animations).catch(err => { if (throwOnStop) throw err; });
        if (this._viewer) this._viewer.setDirty();
        this._animating = false;
        this.dispatchEvent({ type: 'viewChange', view });
        await timeout(10);
    }
    fromJSON(data, options) {
        this._cameraViews.forEach(v => this.deleteView(v));
        if (!super.fromJSON(data, options)) return null;
        this._cameraViews.forEach(v => v.focusView = async () => this.focusView(v));
        this._cameraViews.forEach(v => v.deleteView = () => this.deleteView(v));
        this._cameraViews.forEach(v => v.updateView = () => this.getCurrentCameraView(undefined, undefined, v));
        if (this.uiConfig.uiRefresh) this.uiConfig.uiRefresh();
        return this;
    }
    async animateToObject(object, distanceScale = 4, duration, ease, bounds = { min: 0.5, max: 5 }) {
        if (!this._viewer) return;
        const box = new Box3B().expandByObject(object || this._viewer.scene.modelRoot.modelObject, false, true);
        const center = box.getCenter(new Vector3());
        const radius = box.getSize(new Vector3()).length() / 2;
        await this.animateToTarget(Math.min(bounds.max, Math.max(bounds.min, radius * distanceScale)), center, duration, ease);
    }
    async animateToFitObject(object, fitScale = 1.5, duration = 1000, ease, bounds = { min: 0.5, max: 50 }) {
        if (!this._viewer) return;
        const target = object || this._viewer.scene.modelRoot?.modelObject;
        if (!target || !target.children || target.children.length === 0) return;
        const box = new Box3B().expandByObject(target, false, true);
        if (box.min.x === Infinity || box.max.x === -Infinity) return;
        const center = box.getCenter(new Vector3());
        const fitDistance = this._viewer.scene.activeCamera.getFittingDistance(box);
        await this.animateToTarget(Math.min(bounds.max, Math.max(bounds.min, fitDistance * fitScale)), center, duration, ease);
    }
    async animateToTarget(distance, target, duration, ease) {
        const view = this.getCurrentCameraView();
        view.target.copy(target);
        const direction = new Vector3().subVectors(view.target, view.position).normalize();
        view.position.copy(direction.multiplyScalar(-distance).add(view.target));
        await this.animateToView(view, duration, ease);
    }
    async _downloadBlob(blob, filename) {
        const ft = this._viewer ? this._viewer.getPluginByType('FileTransferPlugin') : null;
        if (ft) await ft.exportFile(blob, filename);
        else if (this._viewer) this._viewer.console.error('FileTransferPlugin required to export/download file');
    }
}
CameraViewPlugin.PluginType = 'CameraViews';
