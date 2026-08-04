import { AViewerPlugin, SimpleEventDispatcher } from '../core/plugin-base.js';
import { Vector3, Quaternion, PerspectiveCamera } from '../three.js';
import { OrbitControls3 } from '../controls/orbit-controls.js';

class BasicPlugin extends AViewerPlugin {
  constructor(...args) {
    super();
    this.enabled = true;
    this.args = args;
  }
}

function pluginClass(name) {
  return class extends BasicPlugin {
    static PluginType = name;
  };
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

export const AAssetManagerProcessStatePlugin = pluginClass('AAssetManagerProcessStatePlugin');
export const ACameraControlsPlugin = pluginClass('ACameraControlsPlugin');
export const AnisotropyPlugin = pluginClass('AnisotropyPlugin');
export const ARPlugin = pluginClass('ARPlugin');
export const AssetExporterPlugin = pluginClass('AssetExporterPlugin');
export const AssetManagerBasicPopupPlugin = pluginClass('AssetManagerBasicPopupPlugin');
export const AssetManagerLoadingBarPlugin = pluginClass('AssetManagerLoadingBarPlugin');
export const AWSClientPlugin = pluginClass('AWSClientPlugin');
export { BaseGroundPlugin } from './ground-base-plugin.js';
export const BloomPlugin = pluginClass('BloomPlugin');
export const CameraUiPlugin = pluginClass('CameraUiPlugin');
export const CameraViewControlPlugin = pluginClass('CameraViewControlPlugin');
export const CameraViewPlugin = pluginClass('CameraViews');
export const CannonPhysicsPlugin = pluginClass('CannonPhysicsPlugin');
export const CanvasRecorderPlugin = pluginClass('CanvasRecorderPlugin');
export const CanvasSnipperPlugin = pluginClass('CanvasSnipperPlugin');
export const ChromaticAberrationPlugin = pluginClass('ChromaticAberrationPlugin');
export const ClearcoatTintPlugin = pluginClass('ClearcoatTintPlugin');
export const CombinedPostPlugin = pluginClass('CombinedPostPlugin');
export const ContactShadowGroundPlugin = pluginClass('ContactShadowGroundPlugin');
export const CSS3DRendererPlugin = pluginClass('CSS3DRendererPlugin');
export const CustomAnimationHelperPlugin = pluginClass('CustomAnimationHelperPlugin');
export const CustomBumpMapPlugin = pluginClass('CustomBumpMapPlugin');
export const DebugPlugin = pluginClass('debug');
export const DepthOfFieldPlugin = pluginClass('DepthOfFieldPlugin');
export const DeviceOrientationControlsPlugin = pluginClass('DeviceOrientationControlsPlugin');
export const DropzonePlugin = pluginClass('DropzonePlugin');
export const EXRLoadPlugin = pluginClass('EXRLoadPlugin');
export const ExtrasUiPlugin = pluginClass('ExtrasUiPlugin');
export const FBXLoadPlugin = pluginClass('FBXLoadPlugin');
export const FileTransferPlugin = pluginClass('FileTransferPlugin');
export const FilmicGrainPlugin = pluginClass('FilmicGrainPlugin');
export const FirstPersonControlsPlugin = pluginClass('FirstPersonControlsPlugin');
export const FragmentClippingExtensionPlugin = pluginClass('FragmentClippingExtensionPlugin');
export const FrameFadePlugin = pluginClass('FrameFade');
export const FullScreenPlugin = pluginClass('FullScreenPlugin');
export const GammaCorrectionPlugin = pluginClass('GammaCorrectionPlugin');
export const GBufferPlugin = pluginClass('GBufferPlugin');
export const GenericFilterPlugin = pluginClass('GenericFilterPlugin');
export const GeometryGeneratorPlugin = pluginClass('GeometryGeneratorPlugin');
export const GLTFAnimationPlugin = pluginClass('GLTFAnimationPlugin');
export const GLTFDracoExportPlugin = pluginClass('GLTFDracoExportPlugin');
export const GLTFKHRMaterialVariantsPlugin = pluginClass('GLTFKHRMaterialVariantsPlugin');
export const GLTFMeshOptPlugin = pluginClass('GLTFMeshOptPlugin');
export const GLTFSpecGlossinessConverterPlugin = pluginClass('GLTFSpecGlossinessConverterPlugin');
export const GroundPlugin = pluginClass('Ground');
export const HDRiGroundPlugin = pluginClass('HDRiGround');
export const HierarchyUiPlugin = pluginClass('HierarchyUiPlugin');
export const InteractionPromptPlugin = pluginClass('InteractionPromptPlugin');
export const KTX2LoadPlugin = pluginClass('KTX2LoadPlugin');
export const KTXLoadPlugin = pluginClass('KTXLoadPlugin');
export const LayeredMaterialPlugin = pluginClass('LayeredMaterialPlugin');
export const LightsUiPlugin = pluginClass('LightsUiPlugin');
export const LoadingScreenPlugin = pluginClass('LoadingScreenPlugin');
export const LUTPlugin = pluginClass('LUTPlugin');
export const MaterialConfiguratorBasePlugin = pluginClass('MaterialConfiguratorBasePlugin');
export const MaterialConfiguratorPlugin = pluginClass('MaterialConfiguratorPlugin');
export const MaterialLibraryBasePlugin = pluginClass('MaterialLibraryBasePlugin');
export const MaterialLibraryPlugin = pluginClass('MaterialLibraryPlugin');
export const MaterialPresetPlugin = pluginClass('MaterialPresetPlugin');
export const MeshOptSimplifyModifierPlugin = pluginClass('MeshOptSimplifyModifierPlugin');
export const ModelStagePlugin = pluginClass('ModelStagePlugin');
export const MultiFilterPlugin = pluginClass('MultiFilterPlugin');
export const NoiseBumpMaterialPlugin = pluginClass('NoiseBumpMaterialPlugin');
export const NormalBufferPlugin = pluginClass('NormalBufferPlugin');
export const Object3DWidgetsPlugin = pluginClass('Object3DWidgetsPlugin');
export const ObjectRotationPlugin = pluginClass('ObjectRotationPlugin');
export const ObjMtlLoadPlugin = pluginClass('ObjMtlLoadPlugin');
export const OutlinePlugin = pluginClass('OutlinePlugin');
export const ParallaxCameraControllerPlugin = pluginClass('ParallaxCameraControllerPlugin');
export const ParallaxMappingPlugin = pluginClass('ParallaxMappingPlugin');
export const PickingPlugin = pluginClass('Picking');
export const PMREMGeneratorPlugin = pluginClass('PMREMGeneratorPlugin');
export const PointerLockControlsPlugin = pluginClass('PointerLockControlsPlugin');
export const PopmotionPlugin = pluginClass('PopmotionPlugin');
export const PosePlugin = pluginClass('PosePlugin');
export const PresetLibraryPlugin = pluginClass('PresetLibraryPlugin');
export const ProgressivePlugin = pluginClass('Progressive');
export const RandomizedDirectionalLightPlugin = pluginClass('RandomizedDirectionalLightPlugin');
export const RendererUiPlugin = pluginClass('RendererUiPlugin');
export const Rhino3dmLoadPlugin = pluginClass('Rhino3dmLoadPlugin');
export const SceneCamerasUiPlugin = pluginClass('SceneCamerasUiPlugin');
export const SceneLoopPlugin = pluginClass('SceneLoopPlugin');
export const ScrollableCameraViewPlugin = pluginClass('ScrollableCameraViewPlugin');
export const ScrollableCameraViewPreviewPlugin = pluginClass('ScrollableCameraViewPreviewPlugin');
export const ShapeTubeExtrudePlugin = pluginClass('ShapeTubeExtrudePlugin');
export const SimpleBackgroundEnvUiPlugin = pluginClass('SimpleBackgroundEnvUiPlugin');
export const SimpleTextPlugin = pluginClass('SimpleTextPlugin');
export const SimplifyModifierPlugin = pluginClass('SimplifyModifierPlugin');
export const SnowFallPlugin = pluginClass('SnowFallPlugin');
export const SSAOPlugin = pluginClass('SSAOPlugin');
export const SSBevelPlugin = pluginClass('SSBevelPlugin');
export const SSGIPlugin = pluginClass('SSGIPlugin');
export const SSRPlugin = pluginClass('SSRPlugin');
export const STLLoadPlugin = pluginClass('STLLoadPlugin');
export const SwitchNodeBasePlugin = pluginClass('SwitchNodeBasePlugin');
export const SwitchNodePlugin = pluginClass('SwitchNodePlugin');
export const TemporalAAPlugin = pluginClass('TemporalAAPlugin');
export const ThinFilmLayerPlugin = pluginClass('ThinFilmLayerPlugin');
export const TonemapPlugin = pluginClass('TonemapPlugin');
export const TrackballControlsPlugin = pluginClass('TrackballControlsPlugin');
export const TransformAnimationPlugin = pluginClass('TransformAnimationPlugin');
export const TransfrSharePlugin = pluginClass('TransfrSharePlugin');
export const TriplanarUVMappingPlugin = pluginClass('TriplanarUVMappingPlugin');
export const TweakpaneUiPlugin = pluginClass('TweakpaneUiPlugin');
export const VariationConfiguratorEditorUiPlugin = pluginClass('VariationConfiguratorEditorUiPlugin');
export const VariationConfiguratorGridUiPlugin = pluginClass('VariationConfiguratorGridUiPlugin');
export const VariationConfiguratorPlugin = pluginClass('VariationConfiguratorPlugin');
export const VelocityBufferPlugin = pluginClass('VelocityBufferPlugin');
export const VignettePlugin = pluginClass('VignettePlugin');
export const VirtualCamerasPlugin = pluginClass('VirtualCamerasPlugin');
export const WatchHandsPlugin = pluginClass('WatchHandsPlugin');
export const WaveGroundPlugin = pluginClass('WaveGroundPlugin');
export const WindowiseDialogPlugin = pluginClass('WindowiseDialogPlugin');
export const XAtlasPlugin = pluginClass('XAtlasPlugin');

// GLTF extension stubs (used by material plugins)
export const glTFMaterialsThinFilmLayerExtensionExport = {};
export const glTFMaterialsNoiseBumpMaterialExtensionExport = {};
export const glTFMaterialsCustomBumpMapExtensionExport = {};
export const glTFMaterialsClearcoatTintExtensionExport = {};
export const glTFLayeredMaterialsExtensionExport = {};
export const glTFMaterialsFragmentClippingExtensionExport = {};
export class GLTFLayeredMaterialsExtensionImport {}
export class GLTFLayeredMaterialsExtensionExport {}
export class glTFLayeredMaterialsExtensionExportObj {}

// Utility stubs used by material plugins
export { Box3B } from '../generated/remaining-stubs.js';
export const customBumpMat = '';
export const noiseBumpMatPars = '';
export const noiseBumpMat = '';
export const randomHelpers = {};
export const voronoise = '';
export const voronoi = '';
export const hsvHelpers = {};
export const thinFilmLayer = '';
export const makeSamplerUi = () => null;

// Render object stubs used by plugins
export { Reflector2 } from './reflector2.js';
export { ShadowMapBaker } from './shadow-map-baker.js';

// SSVelocityMaterial stub
export const SSVelocityMaterial = {};
