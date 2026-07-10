/**
 * @layer unique
 * @file add-base-plugins.js
 * @size 2300 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-639/viewer-app.js
 */

async function addBasePlugins(viewer, { ground = !0,
  bloom = !0,
  depthTonemap = !0,
  enableDrop = !1,
  importPopup = !1,
  interactionPrompt = !0
} = {}) {
  await viewer.getOrAddPlugin(AssetManagerPlugin), importPopup && await viewer.getOrAddPlugin(LoadingScreenPlugin),
    await viewer.getOrAddPlugin(GBufferPlugin), await viewer.getOrAddPlugin(FullScreenPlugin), enableDrop && await viewer
    .getOrAddPlugin(DropzonePlugin), await viewer.addPlugin(new ProgressivePlugin(32)), await viewer
    .getOrAddPlugin(CombinedPostPlugin), await viewer.getOrAddPlugin(ChromaticAberrationPlugin),
    await viewer.addPlugin(new TonemapPlugin(depthTonemap || !viewer.useRgbm)), await viewer.getOrAddPlugin(LUTPlugin),
    await viewer.getOrAddPlugin(VignettePlugin), await viewer.getOrAddPlugin(FilmicGrainPlugin), await viewer
    .getOrAddPlugin(GammaCorrectionPlugin), await viewer.getOrAddPlugin(SSRPlugin), await viewer
    .getOrAddPlugin(SSAOPlugin), await viewer.getOrAddPlugin(FrameFadePlugin), await viewer.getOrAddPlugin(
      GLTFAnimationPlugin), await viewer.getOrAddPlugin(AnisotropyPlugin), await viewer.getOrAddPlugin(
      TriplanarUVMappingPlugin), await viewer.getOrAddPlugin(ThinFilmLayerPlugin), await viewer
    .getOrAddPlugin(FragmentClippingExtensionPlugin), await viewer.getOrAddPlugin(
      NoiseBumpMaterialPlugin), await viewer.getOrAddPlugin(CustomBumpMapPlugin), await viewer
    .getOrAddPlugin(ClearcoatTintPlugin), await viewer.getOrAddPlugin(GLTFKHRMaterialVariantsPlugin),
    await viewer.getOrAddPlugin(VelocityBufferPlugin, !1), await viewer.getOrAddPlugin(TemporalAAPlugin),
    await viewer.getOrAddPlugin(CameraViewPlugin), await viewer.getOrAddPlugin(
      RandomizedDirectionalLightPlugin, !1), await viewer.getOrAddPlugin(HDRiGroundPlugin, !1), await viewer
    .getOrAddPlugin(DepthOfFieldPlugin, !1), await viewer.getOrAddPlugin(SSContactShadows, !1), await viewer
    .getOrAddPlugin(SSGIPlugin, !1), await viewer.getOrAddPlugin(NormalBufferPlugin, !1), await viewer
    .getOrAddPlugin(SSBevelPlugin, !1), await viewer.getOrAddPlugin(KTX2LoadPlugin), await viewer
    .getOrAddPlugin(ObjMtlLoadPlugin), await viewer.getOrAddPlugin(FBXLoadPlugin), await viewer
    .getOrAddPlugin(Rhino3dmLoadPlugin), await viewer.getOrAddPlugin(STLLoadPlugin), await viewer
    .getOrAddPlugin(EXRLoadPlugin), await viewer.getOrAddPlugin(GLTFMeshOptPlugin), await viewer
    .getOrAddPlugin(ModelStagePlugin), await viewer.getOrAddPlugin(ParallaxCameraControllerPlugin),
    bloom && await viewer.getOrAddPlugin(BloomPlugin), ground && await viewer.getOrAddPlugin(GroundPlugin), interactionPrompt &&
    await viewer.getOrAddPlugin(InteractionPromptPlugin), await viewer.getOrAddPlugin(
    LayeredMaterialPlugin), await viewer.getOrAddPlugin(WatchHandsPlugin), viewer.renderer.refreshPipeline()
}

