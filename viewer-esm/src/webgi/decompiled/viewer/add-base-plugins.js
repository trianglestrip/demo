import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { LoadingScreenPlugin } from '../plugins/loading-screen-plugin.js';
import { FullScreenPlugin } from '../plugins/fullscreen-plugin.js';
import { DropzonePlugin } from '../plugins/dropzone-plugin.js';
import {
  ProgressivePlugin, CombinedPostPlugin, ChromaticAberrationPlugin,
  LUTPlugin, VignettePlugin, FilmicGrainPlugin,
  SSRPlugin, SSAOPlugin, FrameFadePlugin,
  TemporalAAPlugin, DepthOfFieldPlugin,
  SSGIPlugin, SSBevelPlugin, BloomPlugin,
} from '../plugins/pp-plugins.js';
import { GBufferPlugin } from '../plugins/gbuffer-plugin.js';
import { TonemapPlugin } from '../plugins/tonemap-plugin.js';
import { GammaCorrectionPlugin } from '../plugins/gamma-correction-plugin.js';
import { ThinFilmLayerPlugin } from '../plugins/thin-film-layer-plugin.js';
import { NoiseBumpMaterialPlugin } from '../plugins/noise-bump-material-plugin.js';
import { CustomBumpMapPlugin } from '../plugins/custom-bump-map-plugin.js';
import { ClearcoatTintPlugin } from '../plugins/clearcoat-tint-plugin.js';
import { VelocityBufferPlugin } from '../plugins/velocity-buffer-plugin.js';
import { LayeredMaterialPlugin } from '../plugins/layered-material-plugin.js';
import { WatchHandsPlugin } from '../plugins/watch-hands-plugin.js';
import { GLTFAnimationPlugin } from '../plugins/gltf-animation-plugin.js';
import { AnisotropyPlugin } from '../plugins/anisotropy-plugin.js';
import { TriplanarUVMappingPlugin } from '../plugins/triplanar-uv-mapping-plugin.js';
import { FragmentClippingExtensionPlugin } from '../plugins/fragment-clipping-plugin.js';
import {
  GLTFKHRMaterialVariantsPlugin, KTX2LoadPlugin,
  ObjMtlLoadPlugin, FBXLoadPlugin, Rhino3dmLoadPlugin,
  STLLoadPlugin, EXRLoadPlugin, GLTFMeshOptPlugin,
} from '../plugins/load-plugins.js';
import { NormalBufferPlugin } from '../plugins/normal-buffer-plugin.js';
import { RandomizedDirectionalLightPlugin } from '../plugins/randomized-directional-light-plugin.js';
import { HDRiGroundPlugin } from '../plugins/hdri-ground-plugin.js';
import { ModelStagePlugin } from '../plugins/model-stage-plugin.js';
import { ParallaxCameraControllerPlugin } from '../plugins/parallax-camera-controller-plugin.js';
import { GroundPlugin } from '../plugins/ground-plugin.js';
import { InteractionPromptPlugin } from '../plugins/interaction-prompt-plugin.js';
import { CameraViewPlugin } from '../plugins/camera-view-plugin.js';
import { SSContactShadows } from '../plugins/ss-contact-shadows-plugin.js';

export async function addBasePlugins(viewer, {
  ground = !0,
  bloom = !0,
  depthTonemap = !0,
  enableDrop = !1,
  importPopup = !1,
  interactionPrompt = !0
} = {}) {
  await viewer.getOrAddPlugin(AssetManagerPlugin);
  importPopup && await viewer.getOrAddPlugin(LoadingScreenPlugin);
  await viewer.getOrAddPlugin(GBufferPlugin);
  await viewer.getOrAddPlugin(FullScreenPlugin);
  enableDrop && await viewer.getOrAddPlugin(DropzonePlugin);
  await viewer.addPlugin(new ProgressivePlugin(32));
  await viewer.getOrAddPlugin(CombinedPostPlugin);
  await viewer.getOrAddPlugin(ChromaticAberrationPlugin);
  await viewer.addPlugin(new TonemapPlugin(depthTonemap || !viewer.useRgbm));
  await viewer.getOrAddPlugin(LUTPlugin);
  await viewer.getOrAddPlugin(VignettePlugin);
  await viewer.getOrAddPlugin(FilmicGrainPlugin);
  await viewer.getOrAddPlugin(GammaCorrectionPlugin);
  await viewer.getOrAddPlugin(SSRPlugin);
  await viewer.getOrAddPlugin(SSAOPlugin);
  await viewer.getOrAddPlugin(FrameFadePlugin);
  await viewer.getOrAddPlugin(GLTFAnimationPlugin);
  await viewer.getOrAddPlugin(AnisotropyPlugin);
  await viewer.getOrAddPlugin(TriplanarUVMappingPlugin);
  await viewer.getOrAddPlugin(ThinFilmLayerPlugin);
  await viewer.getOrAddPlugin(FragmentClippingExtensionPlugin);
  await viewer.getOrAddPlugin(NoiseBumpMaterialPlugin);
  await viewer.getOrAddPlugin(CustomBumpMapPlugin);
  await viewer.getOrAddPlugin(ClearcoatTintPlugin);
  await viewer.getOrAddPlugin(GLTFKHRMaterialVariantsPlugin);
  await viewer.getOrAddPlugin(VelocityBufferPlugin, !1);
  await viewer.getOrAddPlugin(TemporalAAPlugin);
  await viewer.getOrAddPlugin(CameraViewPlugin);
  await viewer.getOrAddPlugin(RandomizedDirectionalLightPlugin, !1);
  await viewer.getOrAddPlugin(HDRiGroundPlugin, !1);
  await viewer.getOrAddPlugin(DepthOfFieldPlugin, !1);
  await viewer.getOrAddPlugin(SSContactShadows, !1);
  await viewer.getOrAddPlugin(SSGIPlugin, !1);
  await viewer.getOrAddPlugin(NormalBufferPlugin, !1);
  await viewer.getOrAddPlugin(SSBevelPlugin, !1);
  await viewer.getOrAddPlugin(KTX2LoadPlugin);
  await viewer.getOrAddPlugin(ObjMtlLoadPlugin);
  await viewer.getOrAddPlugin(FBXLoadPlugin);
  await viewer.getOrAddPlugin(Rhino3dmLoadPlugin);
  await viewer.getOrAddPlugin(STLLoadPlugin);
  await viewer.getOrAddPlugin(EXRLoadPlugin);
  await viewer.getOrAddPlugin(GLTFMeshOptPlugin);
  await viewer.getOrAddPlugin(ModelStagePlugin);
  await viewer.getOrAddPlugin(ParallaxCameraControllerPlugin);
  bloom && await viewer.getOrAddPlugin(BloomPlugin);
  ground && await viewer.getOrAddPlugin(GroundPlugin);
  interactionPrompt && await viewer.getOrAddPlugin(InteractionPromptPlugin);
  await viewer.getOrAddPlugin(LayeredMaterialPlugin);
  await viewer.getOrAddPlugin(WatchHandsPlugin);
  viewer.renderer.refreshPipeline();
}
