# WebGI 插件依赖图谱

> 自动生成于 2026-07-10T12:12:59.661Z

- 注册调用：51 处
- 节点：57
- 边：71

## 注册顺序

| 来源 | 序 | PluginType | 类名 | 方法 | 行 | 条件 |
|---|---:|---|---|---|---:|---|
| add-base-plugins.js | 1 | AssetManager | AssetManagerPlugin | getOrAddPlugin | 17 |  |
| add-base-plugins.js | 2 | LoadingScreenPlugin | LoadingScreenPlugin | getOrAddPlugin | 17 | importPopup |
| add-base-plugins.js | 3 | GBuffer | GBufferPlugin | getOrAddPlugin | 18 |  |
| add-base-plugins.js | 4 | FullScreenPlugin | FullScreenPlugin | getOrAddPlugin | 18 |  |
| add-base-plugins.js | 5 | Dropzone | DropzonePlugin | getOrAddPlugin | 19 | enableDrop |
| add-base-plugins.js | 6 | Progressive | ProgressivePlugin | addPlugin | 19 |  |
| add-base-plugins.js | 7 | CombinedPostPlugin | CombinedPostPlugin | getOrAddPlugin | 20 |  |
| add-base-plugins.js | 8 | ChromaticAberration | ChromaticAberrationPlugin | getOrAddPlugin | 20 |  |
| add-base-plugins.js | 9 | Tonemap | TonemapPlugin | addPlugin | 21 |  |
| add-base-plugins.js | 10 | LUTPlugin1 | LUTPlugin | getOrAddPlugin | 21 |  |
| add-base-plugins.js | 11 | Vignette | VignettePlugin | getOrAddPlugin | 22 |  |
| add-base-plugins.js | 12 | FilmicGrain | FilmicGrainPlugin | getOrAddPlugin | 22 |  |
| add-base-plugins.js | 13 | GammaCorrection | GammaCorrectionPlugin | getOrAddPlugin | 23 |  |
| add-base-plugins.js | 14 | SSReflection | SSRPlugin | getOrAddPlugin | 23 |  |
| add-base-plugins.js | 15 | SSAO | SSAOPlugin | getOrAddPlugin | 24 |  |
| add-base-plugins.js | 16 | FrameFade | FrameFadePlugin | getOrAddPlugin | 24 |  |
| add-base-plugins.js | 17 | GLTFAnimation | GLTFAnimationPlugin | getOrAddPlugin | 24 |  |
| add-base-plugins.js | 18 | AnisotropyPlugin | AnisotropyPlugin | getOrAddPlugin | 25 |  |
| add-base-plugins.js | 19 | TriplanarUVMappingPlugin | TriplanarUVMappingPlugin | getOrAddPlugin | 25 |  |
| add-base-plugins.js | 20 | ThinFilmLayerPlugin | ThinFilmLayerPlugin | getOrAddPlugin | 26 |  |
| add-base-plugins.js | 21 | FragmentClippingExtensionPlugin1 | FragmentClippingExtensionPlugin | getOrAddPlugin | 27 |  |
| add-base-plugins.js | 22 | NoiseBumpMaterialPlugin | NoiseBumpMaterialPlugin | getOrAddPlugin | 27 |  |
| add-base-plugins.js | 23 | CustomBumpMapPlugin | CustomBumpMapPlugin | getOrAddPlugin | 28 |  |
| add-base-plugins.js | 24 | ClearcoatTintPlugin | ClearcoatTintPlugin | getOrAddPlugin | 29 |  |
| add-base-plugins.js | 25 | GLTFKHRMaterialVariantsPlugin | GLTFKHRMaterialVariantsPlugin | getOrAddPlugin | 29 |  |
| add-base-plugins.js | 26 | VelocityBuffer | VelocityBufferPlugin | getOrAddPlugin | 30 |  |
| add-base-plugins.js | 27 | TAA | TemporalAAPlugin | getOrAddPlugin | 30 |  |
| add-base-plugins.js | 28 | CameraViews | CameraViewPlugin | getOrAddPlugin | 31 |  |
| add-base-plugins.js | 29 | RandomizedDirectionalLight | RandomizedDirectionalLightPlugin | getOrAddPlugin | 31 |  |
| add-base-plugins.js | 30 | HDRiGroundPlugin | HDRiGroundPlugin | getOrAddPlugin | 32 |  |
| add-base-plugins.js | 31 | DepthOfField | DepthOfFieldPlugin | getOrAddPlugin | 33 |  |
| add-base-plugins.js | 32 | SSContactShadows | SSContactShadows | getOrAddPlugin | 33 |  |
| add-base-plugins.js | 33 | SSGI | SSGIPlugin | getOrAddPlugin | 34 |  |
| add-base-plugins.js | 34 | NormalBufferPlugin | NormalBufferPlugin | getOrAddPlugin | 34 |  |
| add-base-plugins.js | 35 | SSBevelPlugin | SSBevelPlugin | getOrAddPlugin | 35 |  |
| add-base-plugins.js | 36 | KTX2LoadPlugin | KTX2LoadPlugin | getOrAddPlugin | 35 |  |
| add-base-plugins.js | 37 | ObjMtlLoadPlugin | ObjMtlLoadPlugin | getOrAddPlugin | 36 |  |
| add-base-plugins.js | 38 | FBXLoadPlugin | FBXLoadPlugin | getOrAddPlugin | 36 |  |
| add-base-plugins.js | 39 | Rhino3dmLoadPlugin | Rhino3dmLoadPlugin | getOrAddPlugin | 37 |  |
| add-base-plugins.js | 40 | STLLoadPlugin | STLLoadPlugin | getOrAddPlugin | 37 |  |
| add-base-plugins.js | 41 | EXRLoadPlugin | EXRLoadPlugin | getOrAddPlugin | 38 |  |
| add-base-plugins.js | 42 | GLTFMeshOptPlugin | GLTFMeshOptPlugin | getOrAddPlugin | 38 |  |
| add-base-plugins.js | 43 | ModelStagePlugin | ModelStagePlugin | getOrAddPlugin | 39 |  |
| add-base-plugins.js | 44 | ParallaxCameraControllerPlugin | ParallaxCameraControllerPlugin | getOrAddPlugin | 39 |  |
| add-base-plugins.js | 45 | Bloom | BloomPlugin | getOrAddPlugin | 40 | bloom |
| add-base-plugins.js | 46 | Ground | GroundPlugin | getOrAddPlugin | 40 | ground |
| add-base-plugins.js | 47 | InteractionPromptPlugin | InteractionPromptPlugin | getOrAddPlugin | 41 | interactionPrompt |
| add-base-plugins.js | 48 | LayeredMaterialPlugin | LayeredMaterialPlugin | getOrAddPlugin | 41 |  |
| add-base-plugins.js | 49 | WatchHandsPlugin | WatchHandsPlugin | getOrAddPlugin | 42 |  |
| viewer-app.js | 1 | AssetManager | AssetManagerPlugin | addPluginSync | 123 | options.assetManager |
| viewer-app.js | 2 | Dropzone | DropzonePlugin | addPluginSync | 125 | options.dropzone |

## 依赖关系

```mermaid
flowchart LR
  GemRefractionPlugin["GemRefractionPlugin"] --> AssetManager["AssetManager"]
  GemRefractionPlugin["GemRefractionPlugin"] --> Diamond["Diamond"]
  Dropzone["Dropzone"] --> AssetManager["AssetManager"]
  Progressive["Progressive"] --> Progressive["Progressive"]
  CombinedPostPlugin["CombinedPostPlugin"] --> GBuffer["GBuffer"]
  SSReflection["SSReflection"] --> AssetManager["AssetManager"]
  SSReflection["SSReflection"] --> GBuffer["GBuffer"]
  SSReflection["SSReflection"] --> Progressive["Progressive"]
  SSAO["SSAO"] --> AssetManager["AssetManager"]
  SSAO["SSAO"] --> GBuffer["GBuffer"]
  FrameFade["FrameFade"] --> Progressive["Progressive"]
  GLTFKHRMaterialVariantsPlugin["GLTFKHRMaterialVariantsPlugin"] --> AssetManager["AssetManager"]
  SSGI["SSGI"] --> AssetManager["AssetManager"]
  SSGI["SSGI"] --> GBuffer["GBuffer"]
  SSGI["SSGI"] --> Progressive["Progressive"]
  KTX2LoadPlugin["KTX2LoadPlugin"] --> AssetManager["AssetManager"]
  ObjMtlLoadPlugin["ObjMtlLoadPlugin"] --> AssetManager["AssetManager"]
  FBXLoadPlugin["FBXLoadPlugin"] --> AssetManager["AssetManager"]
  STLLoadPlugin["STLLoadPlugin"] --> AssetManager["AssetManager"]
  EXRLoadPlugin["EXRLoadPlugin"] --> AssetManager["AssetManager"]
  GLTFMeshOptPlugin["GLTFMeshOptPlugin"] --> AssetManager["AssetManager"]
  Ground["Ground"] --> debug["debug"]
```

## 注册顺序图

```mermaid
flowchart TD
  subgraph add_base_plugins_js["add-base-plugins.js"]
    direction TB
    AssetManager["1. AssetManager"]
    LoadingScreenPlugin["2. LoadingScreenPlugin"]
    GBuffer["3. GBuffer"]
    FullScreenPlugin["4. FullScreenPlugin"]
    Dropzone["5. Dropzone"]
    Progressive["6. Progressive"]
    CombinedPostPlugin["7. CombinedPostPlugin"]
    ChromaticAberration["8. ChromaticAberration"]
    Tonemap["9. Tonemap"]
    LUTPlugin1["10. LUTPlugin1"]
    Vignette["11. Vignette"]
    FilmicGrain["12. FilmicGrain"]
    GammaCorrection["13. GammaCorrection"]
    SSReflection["14. SSReflection"]
    SSAO["15. SSAO"]
    FrameFade["16. FrameFade"]
    GLTFAnimation["17. GLTFAnimation"]
    AnisotropyPlugin["18. AnisotropyPlugin"]
    TriplanarUVMappingPlugin["19. TriplanarUVMappingPlugin"]
    ThinFilmLayerPlugin["20. ThinFilmLayerPlugin"]
    FragmentClippingExtensionPlugin1["21. FragmentClippingExtensionPlugin1"]
    NoiseBumpMaterialPlugin["22. NoiseBumpMaterialPlugin"]
    CustomBumpMapPlugin["23. CustomBumpMapPlugin"]
    ClearcoatTintPlugin["24. ClearcoatTintPlugin"]
    GLTFKHRMaterialVariantsPlugin["25. GLTFKHRMaterialVariantsPlugin"]
    VelocityBuffer["26. VelocityBuffer"]
    TAA["27. TAA"]
    CameraViews["28. CameraViews"]
    RandomizedDirectionalLight["29. RandomizedDirectionalLight"]
    HDRiGroundPlugin["30. HDRiGroundPlugin"]
    DepthOfField["31. DepthOfField"]
    SSContactShadows["32. SSContactShadows"]
    SSGI["33. SSGI"]
    NormalBufferPlugin["34. NormalBufferPlugin"]
    SSBevelPlugin["35. SSBevelPlugin"]
    KTX2LoadPlugin["36. KTX2LoadPlugin"]
    ObjMtlLoadPlugin["37. ObjMtlLoadPlugin"]
    FBXLoadPlugin["38. FBXLoadPlugin"]
    Rhino3dmLoadPlugin["39. Rhino3dmLoadPlugin"]
    STLLoadPlugin["40. STLLoadPlugin"]
    EXRLoadPlugin["41. EXRLoadPlugin"]
    GLTFMeshOptPlugin["42. GLTFMeshOptPlugin"]
    ModelStagePlugin["43. ModelStagePlugin"]
    ParallaxCameraControllerPlugin["44. ParallaxCameraControllerPlugin"]
    Bloom["45. Bloom"]
    Ground["46. Ground"]
    InteractionPromptPlugin["47. InteractionPromptPlugin"]
    LayeredMaterialPlugin["48. LayeredMaterialPlugin"]
    WatchHandsPlugin["49. WatchHandsPlugin"]
    AssetManager --> LoadingScreenPlugin
    LoadingScreenPlugin --> GBuffer
    GBuffer --> FullScreenPlugin
    FullScreenPlugin --> Dropzone
    Dropzone --> Progressive
    Progressive --> CombinedPostPlugin
    CombinedPostPlugin --> ChromaticAberration
    ChromaticAberration --> Tonemap
    Tonemap --> LUTPlugin1
    LUTPlugin1 --> Vignette
    Vignette --> FilmicGrain
    FilmicGrain --> GammaCorrection
    GammaCorrection --> SSReflection
    SSReflection --> SSAO
    SSAO --> FrameFade
    FrameFade --> GLTFAnimation
    GLTFAnimation --> AnisotropyPlugin
    AnisotropyPlugin --> TriplanarUVMappingPlugin
    TriplanarUVMappingPlugin --> ThinFilmLayerPlugin
    ThinFilmLayerPlugin --> FragmentClippingExtensionPlugin1
    FragmentClippingExtensionPlugin1 --> NoiseBumpMaterialPlugin
    NoiseBumpMaterialPlugin --> CustomBumpMapPlugin
    CustomBumpMapPlugin --> ClearcoatTintPlugin
    ClearcoatTintPlugin --> GLTFKHRMaterialVariantsPlugin
    GLTFKHRMaterialVariantsPlugin --> VelocityBuffer
    VelocityBuffer --> TAA
    TAA --> CameraViews
    CameraViews --> RandomizedDirectionalLight
    RandomizedDirectionalLight --> HDRiGroundPlugin
    HDRiGroundPlugin --> DepthOfField
    DepthOfField --> SSContactShadows
    SSContactShadows --> SSGI
    SSGI --> NormalBufferPlugin
    NormalBufferPlugin --> SSBevelPlugin
    SSBevelPlugin --> KTX2LoadPlugin
    KTX2LoadPlugin --> ObjMtlLoadPlugin
    ObjMtlLoadPlugin --> FBXLoadPlugin
    FBXLoadPlugin --> Rhino3dmLoadPlugin
    Rhino3dmLoadPlugin --> STLLoadPlugin
    STLLoadPlugin --> EXRLoadPlugin
    EXRLoadPlugin --> GLTFMeshOptPlugin
    GLTFMeshOptPlugin --> ModelStagePlugin
    ModelStagePlugin --> ParallaxCameraControllerPlugin
    ParallaxCameraControllerPlugin --> Bloom
    Bloom --> Ground
    Ground --> InteractionPromptPlugin
    InteractionPromptPlugin --> LayeredMaterialPlugin
    LayeredMaterialPlugin --> WatchHandsPlugin
  end
  subgraph viewer_app_js["viewer-app.js"]
    direction TB
    AssetManager["1. AssetManager"]
    Dropzone["2. Dropzone"]
    AssetManager --> Dropzone
  end
```
