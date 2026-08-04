import { AViewerPlugin, SimpleEventDispatcher } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';

function _now() { return performance.now(); }

function _sign(x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }

let _idCounter = 0;
function _uid() { return 'anim_' + (++_idCounter) + '_' + Math.random().toString(36).slice(2); }

class PointerDragHelper extends SimpleEventDispatcher {
    constructor() {
        super();
        this._element = undefined;
        this._onDown = this._onDown.bind(this);
        this._onMove = this._onMove.bind(this);
        this._onUp = this._onUp.bind(this);
        this._dragging = false;
        this._startX = 0;
        this._startY = 0;
        this._lastX = 0;
        this._lastY = 0;
    }
    set element(el) {
        if (this._element) {
            this._element.removeEventListener('pointerdown', this._onDown);
        }
        this._element = el;
        if (el) {
            el.addEventListener('pointerdown', this._onDown);
        }
    }
    _onDown(e) {
        this._dragging = true;
        this._startX = e.clientX;
        this._startY = e.clientY;
        this._lastX = e.clientX;
        this._lastY = e.clientY;
        window.addEventListener('pointermove', this._onMove);
        window.addEventListener('pointerup', this._onUp);
    }
    _onMove(e) {
        if (!this._dragging) return;
        const dx = e.clientX - this._lastX;
        const dy = e.clientY - this._lastY;
        this._lastX = e.clientX;
        this._lastY = e.clientY;
        this.dispatchEvent({ type: 'drag', delta: { x: dx, y: dy }, clientX: e.clientX, clientY: e.clientY });
    }
    _onUp() {
        this._dragging = false;
        window.removeEventListener('pointermove', this._onMove);
        window.removeEventListener('pointerup', this._onUp);
        this.dispatchEvent({ type: 'dragEnd' });
    }
}

export class GLTFAnimationPlugin extends AViewerPlugin {
    static PluginType = 'GLTFAnimation';
    static AnimationMarkersExtension = 'WEBGI_animation_markers';

    constructor() {
        super();
        this.enabled = true;
        this._lastAnimationTime = 0;
        this.autoIncrementTime = true;
        this.animations = [];
        this.loopAnimations = true;
        this.loopRepetitions = Infinity;
        this.timeScale = 1;
        this.animationSpeed = 1;
        this.animateOnScroll = false;
        this._scrollAnimationState = 0;
        this.scrollAnimationDamping = 0.1;
        this.animateOnDrag = false;
        this.dragAxis = 'y';
        this.autoplayOnLoad = false;
        this.syncMaxDuration = false;
        this._dragAnimationState = 0;
        this.dragAnimationDamping = 0.3;
        this.dependencies = [AssetManagerPlugin];
        this._pointerDragHelper = new PointerDragHelper();
        this._lastFrameTime = 0;
        this._fadeDisabled = false;
        this._objectAdded = (event) => {
            const obj = event.object;
            if (obj.assetType !== 'model' || !obj.modelObject) return;
            if (!this._viewer) return;
            let hasAnim = false;
            const addToRoot = event.options?.addToRoot;
            obj.modelObject.traverse((child) => {
                const clips = child.animations;
                if (clips.length < 1) return;
                const maxDur = Math.max(...clips.map((c) => c.duration));
                const syncMax = child.modelObject?.userData?.gltfAnim_SyncMaxDuration ?? this.syncMaxDuration;
                if (syncMax) {
                    clips.forEach((c) => c.duration = maxDur);
                    if (child.modelObject) child.modelObject.userData.gltfAnim_SyncMaxDuration = true;
                }
                const target = addToRoot ? this._viewer.scene.modelObject : this._viewer.scene.modelRoot.modelObject;
                this._ensureThreeImports().then(() => {
                    const mixer = new THREE.AnimationMixer(target);
                    const actions = clips.map((c) => mixer.clipAction(c).setLoop(
                        this.loopAnimations ? THREE.LoopRepeat : THREE.LoopOnce,
                        this.loopRepetitions
                    ));
                    actions.forEach((a) => a.clampWhenFinished = true);
                    this.animations.push({ mixer, clips, actions, duration: maxDur });
                    hasAnim = true;
                });
            });
            if (hasAnim) {
                this._onPropertyChange(!this.autoplayOnLoad);
                if (this.autoplayOnLoad) this.playAnimation();
            }
        };
        this._animationTime = 0;
        this._animationDuration = 0;
        this._animationState = 'none';
        this.uiConfig = undefined;
        this._lastAnimId = '';
        this.timelineMarkers = [];
        this._postFrame = this._postFrame.bind(this);
        this._wheel = this._wheel.bind(this);
        this.playClips = this.playClips.bind(this);
        this.playClip = this.playClip.bind(this);
        this.playAnimation = this.playAnimation.bind(this);
        this.playPauseAnimation = this.playPauseAnimation.bind(this);
        this.pauseAnimation = this.pauseAnimation.bind(this);
        this.resumeAnimation = this.resumeAnimation.bind(this);
        this.stopAnimation = this.stopAnimation.bind(this);
        this.resetAnimation = this.resetAnimation.bind(this);
        this._onPropertyChange = this._onPropertyChange.bind(this);
        this._loaderCreate = this._loaderCreate.bind(this);
        this._pointerDragHelper.addEventListener('drag', this._drag.bind(this));
    }

    _threePromise = null;
    async _ensureThreeImports() {
        if (!this._threePromise) {
            this._threePromise = (async () => {
                const three = await import('three');
                if (!globalThis.THREE) globalThis.THREE = three;
                return three;
            })();
        }
        return this._threePromise;
    }

    get animationState() { return this._animationState; }
    get animationTime() { return this._animationTime; }
    get animationDuration() { return this._animationDuration; }

    setTime(t) {
        this._animationTime = Math.max(0, Math.min(t, this._animationDuration));
    }

    _wheel({ deltaY }) {
        if (this.enabled && Math.abs(deltaY) > 0.001) {
            this._scrollAnimationState = -1 * _sign(deltaY);
        }
    }

    _drag(event) {
        if (!this.enabled || !this._viewer) return;
        if (this.dragAxis === 'x') {
            this._dragAnimationState = event.delta.x * this._viewer.canvas.width / 4;
        } else {
            this._dragAnimationState = event.delta.y * this._viewer.canvas.height / 4;
        }
    }

    async _postFrame() {
        if (!this._viewer) return;
        const scroll = this.animateOnScroll;
        const drag = this.animateOnDrag;
        if (!this.enabled || this.animations.length < 1 ||
            (this._animationState !== 'playing' && !scroll && !drag)) {
            this._lastFrameTime = 0;
            if (this._fadeDisabled) {
                const ff = this._viewer.getPluginByType('FrameFade');
                ff?.enable(GLTFAnimationPlugin.PluginType);
                this._fadeDisabled = false;
            }
            return;
        }
        if (this._animationTime < 1e-4) {
            this.dispatchEvent({ type: 'checkpointBegin' });
        }
        if (this.autoIncrementTime) {
            const now = _now() / 1000;
            if (this._lastFrameTime < 1) this._lastFrameTime = now - 1 / 30;
            let delta = now - this._lastFrameTime;
            delta *= this.animationSpeed;
            this._lastFrameTime = now;
            if (scroll && drag) {
                delta *= Math.max(this._scrollAnimationState, this._dragAnimationState);
            } else if (scroll) {
                delta *= this._scrollAnimationState;
            } else if (drag) {
                delta *= this._dragAnimationState;
            }
            if (Math.abs(delta) < 1e-4) return;
            const prog = this._viewer.getPluginByType('Progressive');
            const convDelta = prog?.postFrameConvergedRecordingDelta?.();
            if (convDelta && convDelta > 0) delta = convDelta;
            if (convDelta === 0) return;
            const absScale = Math.abs(this.timeScale);
            this._animationTime += delta * (absScale > 0 ? absScale : 1);
        }
        const o = this._animationTime - this._lastAnimationTime;
        this._lastAnimationTime = this._animationTime;
        const t = this.timeScale < 0
            ? (isFinite(this._animationDuration) ? this._animationDuration : 0) - this._animationTime
            : this._animationTime;
        this.animations.forEach(({ mixer }) => mixer.setTime(t));
        if (Math.abs(o) >= 1e-5) {
            if (Math.abs(this._scrollAnimationState) < 0.001) this._scrollAnimationState = 0;
            else this._scrollAnimationState *= 1 - this.scrollAnimationDamping;
            if (Math.abs(this._dragAnimationState) < 0.001) this._dragAnimationState = 0;
            else this._dragAnimationState *= 1 - this.dragAnimationDamping;
            this.dispatchEvent({ type: 'animationStep', delta: o, time: t });
            const cam = this._viewer.scene.activeCamera.cameraObject;
            if (cam.userData.__animatingCamera) cam.setDirty?.();
            this._viewer.scene.refreshActiveCameraNearFar?.();
            this._viewer.renderer.resetShadows?.();
            this._viewer.setDirty();
            if (!this._fadeDisabled) {
                const ff = this._viewer.getPluginByType('FrameFade');
                if (ff) {
                    ff.disable(GLTFAnimationPlugin.PluginType);
                    this._fadeDisabled = true;
                }
            }
            if (this._animationTime >= this._animationDuration) {
                this.dispatchEvent({ type: 'checkpointEnd' });
            }
        }
    }

    _loaderCreate({ loader }) {
        if (loader.isGLTFLoader2) {
            loader.register((parser) => new GLTFTimelineMarkersExtensionImport(parser, this));
        }
    }

    async onAdded(viewer) {
        await this._ensureThreeImports();
        const mgr = viewer.getPlugin(AssetManagerPlugin);
        mgr?.importer?.addEventListener?.('loaderCreate', this._loaderCreate);
        viewer.scene.addEventListener('addSceneObject', this._objectAdded);
        viewer.addEventListener('postFrame', this._postFrame);
        window.addEventListener('wheel', this._wheel);
        this._pointerDragHelper.element = viewer.canvas;
        let markerIdx = -1;
        Object.defineProperty(viewer.scene.modelRoot, 'currentTimelineMarker', {
            get: () => markerIdx,
            set: (v) => {
                markerIdx = v;
                viewer.scene.modelRoot.dispatchEvent({
                    type: 'animationTimelineMarker',
                    marker: this.timelineMarkers[v]
                });
            }
        });
        viewer.scene.modelRoot.addEventListener('animationTimelineMarker', ({ marker }) => {
            if (!this._viewer) return;
            if (!marker) {
                this._viewer.scene.activeCamera = this._viewer.scene.defaultCamera;
                this._viewer.setDirty();
                return;
            }
            const camData = marker.camera;
            if (camData) {
                camData.userData.__animatingCamera = true;
                this._viewer.scene.activeCamera = this._viewer.createCamera(camData);
            }
        });
        await super.onAdded(viewer);
    }

    async onRemove(viewer) {
        while (this.animations.length) this.animations.pop();
        viewer.scene.removeEventListener('addSceneObject', this._objectAdded);
        const mgr = viewer.getPlugin(AssetManagerPlugin);
        mgr?.importer?.addEventListener?.('loaderCreate', this._loaderCreate);
        viewer.removeEventListener('postFrame', this._postFrame);
        window.removeEventListener('wheel', this._wheel);
        this._pointerDragHelper.element = undefined;
        await super.onRemove(viewer);
    }

    _onPropertyChange(updateDuration = true) {
        this._animationDuration = Math.max(...this.animations.map(({ duration }) => duration));
        if (this.loopAnimations) this._animationDuration *= this.loopRepetitions;
        if (this._animationState === 'playing' && updateDuration) this.playAnimation();
    }

    playPauseAnimation() {
        if (this._animationState === 'playing') this.pauseAnimation();
        else this.playAnimation();
    }

    async playClip(name, reset = false) {
        return this.playClips([name], reset);
    }

    async playClips(names, reset = false) {
        const targetActions = [];
        this.animations.forEach(({ actions }) => {
            actions.forEach((action) => {
                if (names.includes(action.getClip().name)) targetActions.push(action);
            });
        });
        return this.playAnimation(reset, targetActions);
    }

    async playAnimation(reset = false, actions) {
        if (!this.enabled) return;
        let wasPlaying = false;
        if (this._animationState === 'playing') {
            this.stopAnimation(false);
            wasPlaying = true;
        }
        let maxDuration = 0;
        const useAll = !actions;
        if (!actions) {
            actions = [];
            this.animations.forEach(({ actions: a }) => actions.push(...a));
        }
        if (wasPlaying && !reset) {
            // keep current time
        } else {
            if (reset) this.resetAnimation();
            else {
                actions.forEach((a) => a.reset());
                this._animationTime = 0;
            }
        }
        const animId = _uid();
        this._lastAnimId = animId;
        for (const action of actions) {
            action.setLoop(
                this.loopAnimations ? THREE.LoopRepeat : THREE.LoopOnce,
                this.loopRepetitions
            );
            action.play();
            maxDuration = Math.max(maxDuration, action.getClip().duration / Math.abs(action.timeScale));
        }
        this._animationState = 'playing';
        this._viewer?.setDirty();
        if (useAll) {
            if (!isFinite(this._animationDuration)) return;
            await new Promise((resolve) => {
                const handler = () => { this.removeEventListener('checkpointEnd', handler); resolve(); };
                this.addEventListener('checkpointEnd', handler);
            });
        } else {
            const reps = this.loopAnimations ? this.loopRepetitions : 1;
            maxDuration *= reps;
            if (!isFinite(maxDuration)) return;
            await new Promise((resolve) => {
                const handler = (ev) => { if (ev.time >= maxDuration) { this.removeEventListener('animationStep', handler); resolve(); } };
                this.addEventListener('animationStep', handler);
            });
        }
        if (animId === this._lastAnimId) this.stopAnimation(reset);
    }

    pauseAnimation() {
        if (this._animationState === 'playing') {
            this._animationState = 'paused';
            this._viewer?.setDirty();
        } else {
            console.warn('pauseAnimation called when animation was not playing.');
        }
    }

    resumeAnimation() {
        if (this._animationState === 'paused') {
            this._animationState = 'playing';
            this._viewer?.setDirty();
        } else {
            console.warn('resumeAnimation called when animation was not paused.');
        }
    }

    stopAnimation(reset = false) {
        this._animationState = 'stopped';
        if (reset) this.resetAnimation();
        else this._viewer?.setDirty();
        this._lastAnimId = '';
        if (this._viewer && this._fadeDisabled) {
            const ff = this._viewer.getPluginByType('FrameFade');
            ff?.enable(GLTFAnimationPlugin.PluginType);
            this._fadeDisabled = false;
        }
    }

    resetAnimation() {
        if (this._animationState === 'stopped' || this._animationState === 'none') {
            this.animations.forEach(({ mixer, actions, clips }) => {
                mixer.stopAllAction();
                mixer.setTime(0);
            });
            this._animationTime = 0;
            this._viewer?.setDirty();
        } else {
            this.stopAnimation(true);
        }
    }
}

class GLTFTimelineMarkersExtensionImport {
    constructor(parser, plugin) {
        this.parser = parser;
        this.plugin = plugin;
        this.name = GLTFAnimationPlugin.AnimationMarkersExtension;
    }
    async afterRoot(root) {
        const json = this.parser.json;
        if (!json.extensions || !json.extensions[this.name]) return;
        const ext = json.extensions[this.name];
        const markers = ext.markers || [];
        this.plugin.timelineMarkers = markers;
    }
}
