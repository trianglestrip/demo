import { AViewerPlugin, SimpleEventDispatcher } from '../core/plugin-base.js';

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

export class CameraController extends BasicControls {}
export class CameraView {}
export class DeviceOrientationControls2 extends BasicControls {}
export class FirstPersonControls2 extends BasicControls {}
export class GyroInputDevice extends BasicControls {}
export class MouseInputDevice extends BasicControls {}
export class OrbitControls2 extends BasicControls {}
export class OrbitControls3 extends BasicControls {}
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
export const BaseGroundPlugin = pluginClass('BaseGroundPlugin');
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
