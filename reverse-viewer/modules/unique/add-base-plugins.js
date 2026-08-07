/**
 * @layer unique
 * @file add-base-plugins.js
 * reverse-viewer 产物 — 仅供阅读
 */

async function addBasePlugins(e, {
  ground: t = !0,
  bloom: r = !0,
  depthTonemap: n = !0,
  enableDrop: i = !1,
  importPopup: o = !1,
  interactionPrompt: s = !0
} = {}) {
  await e.getOrAddPlugin(AssetManagerPlugin), o && await e.getOrAddPlugin(LoadingScreenPlugin),
    await e.getOrAddPlugin(GBufferPlugin), await e.getOrAddPlugin(FullScreenPlugin), i && await e
    .getOrAddPlugin(DropzonePlugin), await e.addPlugin(new ProgressivePlugin(32)), await e
    .getOrAddPlugin(CombinedPostPlugin), await e.getOrAddPlugin(ChromaticAberrationPlugin),
    await e.addPlugin(new TonemapPlugin(n || !e.useRgbm)), await e.getOrAddPlugin(LUTPlugin),
    await e.getOrAddPlugin(VignettePlugin), await e.getOrAddPlugin(FilmicGrainPlugin), await e
    .getOrAddPlugin(GammaCorrectionPlugin), await e.getOrAddPlugin(SSRPlugin), await e
    .getOrAddPlugin(SSAOPlugin), await e.getOrAddPlugin(FrameFadePlugin), await e.getOrAddPlugin(
      GLTFAnimationPlugin), await e.getOrAddPlugin(AnisotropyPlugin), await e.getOrAddPlugin(
      TriplanarUVMappingPlugin), await e.getOrAddPlugin(ThinFilmLayerPlugin), await e
    .getOrAddPlugin(FragmentClippingExtensionPlugin), await e.getOrAddPlugin(
      NoiseBumpMaterialPlugin), await e.getOrAddPlugin(CustomBumpMapPlugin), await e
    .getOrAddPlugin(ClearcoatTintPlugin), await e.getOrAddPlugin(GLTFKHRMaterialVariantsPlugin),
    await e.getOrAddPlugin(VelocityBufferPlugin, !1), await e.getOrAddPlugin(TemporalAAPlugin),
    await e.getOrAddPlugin(CameraViewPlugin), await e.getOrAddPlugin(
      RandomizedDirectionalLightPlugin, !1), await e.getOrAddPlugin(HDRiGroundPlugin, !1), await e
    .getOrAddPlugin(DepthOfFieldPlugin, !1), await e.getOrAddPlugin(SSContactShadows, !1), await e
    .getOrAddPlugin(SSGIPlugin, !1), await e.getOrAddPlugin(NormalBufferPlugin, !1), await e
    .getOrAddPlugin(SSBevelPlugin, !1), await e.getOrAddPlugin(KTX2LoadPlugin), await e
    .getOrAddPlugin(ObjMtlLoadPlugin), await e.getOrAddPlugin(FBXLoadPlugin), await e
    .getOrAddPlugin(Rhino3dmLoadPlugin), await e.getOrAddPlugin(STLLoadPlugin), await e
    .getOrAddPlugin(EXRLoadPlugin), await e.getOrAddPlugin(GLTFMeshOptPlugin), await e
    .getOrAddPlugin(ModelStagePlugin), await e.getOrAddPlugin(ParallaxCameraControllerPlugin),
    r && await e.getOrAddPlugin(BloomPlugin), t && await e.getOrAddPlugin(GroundPlugin), s &&
    await e.getOrAddPlugin(InteractionPromptPlugin), await e.getOrAddPlugin(
    LayeredMaterialPlugin), await e.getOrAddPlugin(WatchHandsPlugin), e.renderer.refreshPipeline()
}

