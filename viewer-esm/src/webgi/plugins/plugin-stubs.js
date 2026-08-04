import { AViewerPlugin, SimpleEventDispatcher } from '../core/plugin-base.js';
import { Vector3, Quaternion, PerspectiveCamera } from '../three.js';
import { OrbitControls3 } from '../controls/orbit-controls.js';

export class SnowFallPlugin extends AViewerPlugin {
  static PluginType = 'SnowFallPlugin';
}

export class BasicControls extends SimpleEventDispatcher {
  constructor(...args) {
    super();
    this.args = args;
    this.enabled = true;
  }
  update() {}
  dispose() {}
}

export class CameraController extends BasicControls {
  constructor(cameraObj, opts, canvas) {
    super();
    this._controls = null;
    this._controlsMode = '';
    this._options = { controlsMode: 'orbit', controlsEnabled: true };
    this._interactionsDisabledBy = [];
    this._viewer = null;
    this._canvas = canvas || null;
    this.autoLookAtTarget = true;
    this.interactionsEnabled = true;
    this._positionVec = new Vector3(0, 0, 10);
    this._targetVec = new Vector3(0, 0, 0);
    if (cameraObj && cameraObj.isObject3D) {
      this.cameraObject = cameraObj;
    } else {
      this.cameraObject = new PerspectiveCamera(25, 1, 0.01, 50);
      this.cameraObject.position.set(0, 0, 10);
    }
    this._controlsCtors = new Map([
      ['orbit', (obj, dom) => new OrbitControls3(obj, dom)],
    ]);
    if (opts) this._options = { ...this._options, ...opts };
    this.refreshCameraControls(false);
  }
  get controls() { return this._controls; }
  getControls() { return this._controls; }
  get near() { return this.cameraObject?.near; }
  set near(v) { if (this.cameraObject) { this.cameraObject.near = v; this.cameraObject.updateProjectionMatrix(); } }
  get far() { return this.cameraObject?.far; }
  set far(v) { if (this.cameraObject) { this.cameraObject.far = v; this.cameraObject.updateProjectionMatrix(); } }
  get position() { return this.cameraObject?.position || this._positionVec; }
  set position(v) {
    const p = this.cameraObject?.position || this._positionVec;
    if (v && typeof v.x === 'number') { p.x = v.x; p.y = v.y; p.z = v.z; }
    this.positionUpdated(false);
  }
  get target() { return this._targetVec; }
  set target(v) {
    if (v && typeof v.x === 'number') { this._targetVec.x = v.x; this._targetVec.y = v.y; this._targetVec.z = v.z; }
    this.targetUpdated(false);
  }
  setInteractions(v) {
    this.enabled = v;
    this.interactionsEnabled = v;
    this.refreshCameraControls(false);
  }
  setCameraOptions(opts) {
    this._options = { ...this._options, ...opts };
    this.refreshCameraControls(false);
  }
  getCameraOptions() { return this._options; }
  positionUpdated() {
    if (this.autoLookAtTarget) this.cameraObject?.lookAt?.(this._targetVec);
    this.targetUpdated(false);
    this.dispatchEvent?.({ type: 'update' });
  }
  targetUpdated() {
    const t = this._targetVec;
    if (this._controls?.target) this._controls.target.set(t.x, t.y, t.z);
    if (this.autoLookAtTarget && (!this._controls || !this._controls.enabled)) {
      this.cameraObject?.lookAt?.(t);
    }
  }
  setDirty(e) {
    this.dispatchEvent?.({ ...e, type: 'update' });
    return this;
  }
  activateMain() { this.refreshCameraControls(false); }
  deactivateMain() { this.refreshCameraControls(false); }
  refreshCameraControls(update = true) {
    const mode = this._options.controlsMode;
    if (this._options.controlsEnabled && mode) {
      if (this._controls && (this._controlsMode !== mode || this._controls.object !== this.cameraObject)) {
        this._disposeCameraControls();
      }
      if (!this._controls) this._initCameraControls(mode);
      if (this._controls) this._controlsMode = mode;
    } else if (this._controls) {
      this._disposeCameraControls();
      this._controlsMode = '';
    }
    if (this._controls) {
      this._controls.enabled = this.interactionsEnabled;
    }
  }
  _initCameraControls(mode) {
    const ctor = this._controlsCtors.get(mode);
    if (!ctor) {
      if (mode) console.error('Unable to create controls with mode ' + mode + '. Are you missing a plugin?');
      return;
    }
    const controls = ctor(this.cameraObject, this._canvas || document.body);
    controls.target.copy(this._targetVec);
    this._onControlsChange = () => {
      if (this._controls === controls && controls.target) this._targetVec.copy(controls.target);
      if (this._controls === controls) this.dispatchEvent({ type: 'update' });
    };
    controls.addEventListener('change', this._onControlsChange);
    this._controls = controls;
  }
  _disposeCameraControls() {
    if (this._controls) {
      if (this._onControlsChange) this._controls.removeEventListener('change', this._onControlsChange);
      this._onControlsChange = undefined;
      this._controls.dispose?.();
      this._controls = null;
    }
  }
  dispose() { this._disposeCameraControls(); }
  refreshAspect() {
    const cam = this.cameraObject;
    if (!cam) return;
    const canvas = this._canvas;
    if (canvas && canvas.clientWidth && canvas.clientHeight) {
      if (cam.isPerspectiveCamera) {
        cam.aspect = canvas.clientWidth / canvas.clientHeight;
        cam.updateProjectionMatrix();
      } else if (cam.isOrthographicCamera) {
        const aspect = canvas.clientWidth / canvas.clientHeight;
        const halfHeight = (cam.top - cam.bottom) / 2;
        cam.left = -halfHeight * aspect;
        cam.right = halfHeight * aspect;
        cam.updateProjectionMatrix();
      }
    }
  }
  getFittingDistance(box) {
    const cam = this.cameraObject;
    if (!cam || !cam.isPerspectiveCamera) return 1;
    const min = box?.min ?? {};
    const max = box?.max ?? {};
    const sizeX = (max.x ?? 0) - (min.x ?? 0);
    const sizeY = (max.y ?? 0) - (min.y ?? 0);
    const sizeZ = (max.z ?? 0) - (min.z ?? 0);
    const sizeLength = Math.sqrt(sizeX * sizeX + sizeY * sizeY + sizeZ * sizeZ);
    if (sizeLength <= 1e-4) return 1;
    const aspect = isFinite(cam.aspect) ? cam.aspect : 1;
    const i = Math.max(1, cam.fov) * (Math.PI / 180);
    const o = 2 * Math.atan(Math.tan(i / 2) * aspect);
    const s = sizeZ / 2 + Math.abs(sizeX / 2 / Math.tan(o / 2));
    const a = sizeZ / 2 + Math.abs(sizeY / 2 / Math.tan(i / 2));
    return Math.max(s, a);
  }
  copyFromCamera(e) {}
}
export class CameraView {
  constructor(position, target, up, quaternion, duration) {
    this.position = position ? (position.clone ? position.clone() : new Vector3().copy(position)) : new Vector3(0, 0, 5);
    this.target = target ? (target.clone ? target.clone() : new Vector3().copy(target)) : new Vector3(0, 0, 0);
    this.up = up ? (up.clone ? up.clone() : new Vector3().copy(up)) : new Vector3(0, 1, 0);
    this.quaternion = quaternion ? (quaternion.clone ? quaternion.clone() : new Quaternion().copy(quaternion)) : new Quaternion();
    this.duration = duration || 1;
    this.focusView = null;
    this.deleteView = null;
    this.updateView = null;
    this.uiConfig = { uiRefresh() {} };
  }
}
export class DeviceOrientationControls2 extends BasicControls {}
export class FirstPersonControls2 extends BasicControls {}
export class GyroInputDevice extends BasicControls {}
export class MouseInputDevice extends BasicControls {}
export class OrbitControls2 extends BasicControls {}
export { OrbitControls3 } from '../controls/orbit-controls.js';
export class PointerLockControls2 extends BasicControls {}
export class TransformControls extends BasicControls {}
export class TransformControls2 extends BasicControls {}
export class TransformControlsGizmo extends BasicControls {}
export class TransformControlsPlane extends BasicControls {}

export { AAssetManagerProcessStatePlugin } from './asset-manager-process-state-plugin.js';
export { BaseGroundPlugin } from './ground-base-plugin.js';
export { PresetLibraryPlugin } from './preset-library-plugin.js';
export { SwitchNodeBasePlugin, SwitchNodePlugin } from './switch-node-plugin.js';
export { Box3B } from '../scene/box3b.js';
export { Reflector2 } from './reflector2.js';
export { ShadowMapBaker } from './shadow-map-baker.js';

export const glTFMaterialsThinFilmLayerExtensionExport = {};
export const glTFMaterialsNoiseBumpMaterialExtensionExport = {};
export const glTFMaterialsCustomBumpMapExtensionExport = {};
export const glTFMaterialsClearcoatTintExtensionExport = {};
export const glTFLayeredMaterialsExtensionExport = {};
export const glTFMaterialsFragmentClippingExtensionExport = {};
export class GLTFLayeredMaterialsExtensionImport {}
export class GLTFLayeredMaterialsExtensionExport {}
export class glTFLayeredMaterialsExtensionExportObj {}

export const SSVelocityMaterial = {};
