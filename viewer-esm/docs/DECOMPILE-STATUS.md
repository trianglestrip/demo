# 完全反编译状态
生成时间：2026-07-10T14:36:06.051Z
## 当前结论
- 当前运行时仍依赖本机 `webgi` importmap，也就是 `/runtime/webgi-bundle.mjs`。尚未完全源码化。
- WebGI 专属导出：89/569 已在 unique readable 切片中找到同名声明，覆盖率 15.6%。
- 本机源码导出覆盖：238/569，覆盖率 41.8%。
- 状态分布：source-ready=238, readable-only=6, missing=325。
- unique readable 切片：74 个。
- registry 锚点切片：74 个。
- Three alias：418/418 已解析，未解析 0。
- WebGI-only exports meta：total=994, webgi=569, filteredThree=398, ambiguous=12。
## 完全反编译验收定义
- `src/webgi/public-api.js` 不再从 `webgi` 或 `webgi-bundle.mjs` re-export。
- `runtime/webgi-bundle.mjs` 不再是页面启动的必需运行时代码。
- `webgi-only-exports.json` 中所有 WebGI 专属导出都有本机源码模块或明确标记为废弃/不需要导出。
- 所有本机源码模块能被静态 import，不能只停留在 readable 切片。
- Three.js 可替换为明确版本的本机/npm Three，WebGI 对 Three 的 patch 都有源码实现。
- jewel/diamond 渲染、loader/exporter、material manager、renderer pass pipeline 有页面级验证。
## 高优先级缺口
## 已有同名声明的 WebGI 导出样例
- AMaterialManager: material-core.js
- AShaderMaterial2: material-core.js
- AViewerPlugin: plugin-base-class.js
- AddBlendPass: depth-of-field-plugin.js
- AnisotropyPlugin: anisotropy-plugin.js
- AssetManagerPlugin: asset-manager-plugin.js
- BaseRenderer: webgl-renderer-core.js
- BloomPlugin: bloom-plugin.js
- CSS3DRendererPlugin: css3d-renderer-plugin.js
- CameraViewPlugin: camera-view-plugin.js
- ChromaticAberrationPlugin: chromatic-aberration-plugin.js
- ClearcoatTintPlugin: clearcoat-tint-plugin.js
- CombinedPostPlugin: combined-post-plugin.js
- CoreViewerApp: core-viewer-app.js
- CubeNormalsCaptureHelper: cube-normals-capture-helper.js
- CustomBumpMapPlugin: custom-bump-map-plugin.js
- DebugPlugin: debug-plugin.js
- DepthOfFieldPass: depth-of-field-plugin.js
- DepthOfFieldPlugin: depth-of-field-plugin.js
- DiamondMaterial: diamond-material.js
- DiamondPlugin: diamond-plugin.js
- Dropzone: dropzone-plugin.js
- DropzonePlugin: dropzone-plugin.js
- EXRLoadPlugin: exr-load-plugin.js
- EffectComposer2: webgl-postprocessing-core.js
- FBXLoadPlugin: fbx-load-plugin.js
- FilmicGrainPlugin: filmic-grain-plugin.js
- FrameFadePlugin: depth-of-field-plugin.js, frame-fade-plugin.js
- FullScreenPlugin: fullscreen-plugin.js
- GBufferPlugin: gbuffer-plugin.js
- GLTFKHRMaterialVariantsPlugin: gltf-material-variants-plugin.js
- GLTFMaterialsVariantsExtensionImport: gltf-material-extension-imports.js
- GLTFMeshOptPlugin: gltf-meshopt-plugin.js
- GemRefractionPlugin: gem-refraction-plugin.js
- GenericFilterPlugin: generic-filter-plugin.js
- GroundPlugin: ground-plugin.js
- HDRiGroundPlugin: hdri-ground-plugin.js
- KTX2LoadPlugin: ktx2-load-plugin.js
- LUTPlugin: lut-plugin.js
- LayeredMaterialPlugin: layered-material-plugin.js
- MaterialConfiguratorBasePlugin: material-configurator-plugin.js
- MaterialConfiguratorPlugin: material-configurator-plugin.js
- MaterialExtender: material-core.js
- MaterialLibraryPlugin: material-library-plugin.js
- MaterialManager: material-core.js
- MeshBasicMaterial2: material-core.js
- MeshStandardMaterial2: material-core.js
- ModelStagePlugin: model-stage-plugin.js
- MultiFilterPlugin: extension-plugin-base.js
- NoiseBumpMaterialPlugin: noise-bump-material-plugin.js
- NormalBufferPlugin: normal-buffer-plugin.js
- ObjMtlLoadPlugin: obj-mtl-load-plugin.js
- ObjectRotationPlugin: object-rotation-plugin.js
- PMREMGeneratorPlugin: pmrem-generator-plugin.js
- PickingPlugin: picking-plugin.js
- ProgressivePlugin: depth-of-field-plugin.js, progressive-plugin.js
- RandomizedDirectionalLightPlugin: randomized-directional-light-plugin.js
- Rhino3dmLoadPlugin: rhino3dm-load-plugin.js
- SSAOPlugin: ssao-plugin.js
- SSBevelPlugin: ss-bevel-plugin.js
- SSGIPlugin: ssgi-plugin.js
- SSRPlugin: ssr-plugin.js
- STLLoadPlugin: stl-load-plugin.js
- ShaderMaterial2: material-core.js
- ShaderMaterialEncodingSupport: material-core.js
- ShaderPass2: shader-pass2.js
- TemporalAAPlugin: temporal-aa-plugin.js
- ThinFilmLayerPlugin: thin-film-layer-plugin.js
- ThreeMaterialLoader: three-material-loader.js
- TonemapPlugin: tonemap-plugin.js
- TransformAnimationPlugin: animation-camera-utility-plugins.js
- TriplanarUVMappingPlugin: triplanar-uv-mapping-plugin.js
- VelocityBufferPlugin: velocity-buffer-plugin.js
- ViewerApp: viewer-app.js
- VignettePlugin: vignette-plugin.js
- VirtualCamerasPlugin: animation-camera-utility-plugins.js
- WebGiViewerElement: webgi-viewer-element.js
- addBasePlugins: add-base-plugins.js
- addBloomData: bloom-plugin.js
- autoGPUInstanceMeshes: webgl-renderer-core.js
- computeAverageGeometryNormal: css3d-renderer-plugin.js
- computeGeometryCenter: css3d-renderer-plugin.js
- computeGeometrySize: css3d-renderer-plugin.js
- createIFrameCSS3DObject: css3d-renderer-plugin.js
- createRenderTargetKey: webgl-renderer-core.js
- rotateDuplicatedMesh: object-rotation-plugin.js
- setMeshGeometry: webgl-renderer-core.js
- setMeshMaterial: webgl-renderer-core.js
- setupIModel: webgl-renderer-core.js
## 下一批建议
1. 先迁移 `plugin-base-class`、`webgl-renderer-core`、`webgl-postprocessing-core`、`material-core`，形成本机核心运行层。
2. 再迁移 `asset-manager-plugin`、`three-material-loader`、loader/exporter 扩展，确保模型和材质导入闭环。
3. 再迁移 jewel 相关：`diamond-material`、`cube-normals-capture-helper`、`diamond-plugin`、`gem-refraction-plugin`。
4. 最后迁移后处理插件和 UI/loader 插件，逐步缩小 `webgi-bundle.mjs` 使用面。
## 本机源码化进展
- 本机源码导出入口：`src/webgi/decompiled/index.js`。
- 当前本机源码导出：AViewerPlugin, SimpleEventDispatcher, makeFilter, deserializeObject, serializeObject, base64ToArrayBuffer, CopyShader, ClearMaskPass, EffectComposer, EffectComposer2, FullScreenQuad, FullscreenTriangleGeometry, MaskPass, Pass, RenderPass, ShaderPass, ShaderPass2, combineDofShader, AddBlendPass, DepthOfFieldPass, GenericBlendTexturePass, SSBevelPass, MaterialExtender, AShaderMaterial2, ShaderMaterial2, ShaderMaterialEncodingSupport, MeshBasicMaterial2, MeshStandardMaterial2, AMaterialManager, MaterialManager, DiamondMaterial, NormalCaptureMaterial, FSShadowMaterial, LineMaterial, autoGPUInstanceMeshes, BaseRenderer, createRenderTargetKey, setMeshGeometry, setMeshMaterial, setupIModel, setThreeRendererMode, addBasePlugins, CoreViewerApp, ViewerApp, ViewerState, WebGiViewerElement, addDracoLoader, addGLTFExporter, addGLTFLoader, addRGBELoader, AssetExporter, AssetImporter, BlobLoader, DataUrlLoader, DRACOLoader2, EXRExporter2, GLTFDracoExporter, GLTFExporter2, GLTFLoader2, GLTFWriter2, Importer, MTLLoader2, ObjectLoader2, OBJLoader2, Rhino3dmLoader2, SimpleJSONExporter, SimpleJSONLoader, SimpleTextExporter, ThreeMaterialLoader, VideoTextureLoader, ZipLoader, AssetManagerPlugin, BaseIJewel3DKeyPlugin, DiamondPlugin, GemEnvironmentPresetGroup, GemRefractionPlugin, RainbowDiamondPlugin, BasicControls, CameraController, CameraView, DeviceOrientationControls2, FirstPersonControls2, GyroInputDevice, MouseInputDevice, OrbitControls2, OrbitControls3, PointerLockControls2, TransformControls, TransformControls2, TransformControlsGizmo, TransformControlsPlane, AAssetManagerProcessStatePlugin, ACameraControlsPlugin, AnisotropyPlugin, ARPlugin, AssetExporterPlugin, AssetManagerBasicPopupPlugin, AssetManagerLoadingBarPlugin, AWSClientPlugin, BaseGroundPlugin, BloomPlugin, CameraUiPlugin, CameraViewControlPlugin, CameraViewPlugin, CannonPhysicsPlugin, CanvasRecorderPlugin, CanvasSnipperPlugin, ChromaticAberrationPlugin, ClearcoatTintPlugin, CombinedPostPlugin, ContactShadowGroundPlugin, CSS3DRendererPlugin, CustomAnimationHelperPlugin, CustomBumpMapPlugin, DebugPlugin, DepthOfFieldPlugin, DeviceOrientationControlsPlugin, DropzonePlugin, EXRLoadPlugin, ExtrasUiPlugin, FBXLoadPlugin, FileTransferPlugin, FilmicGrainPlugin, FirstPersonControlsPlugin, FragmentClippingExtensionPlugin, FrameFadePlugin, FullScreenPlugin, GammaCorrectionPlugin, GBufferPlugin, GenericFilterPlugin, GeometryGeneratorPlugin, GLTFAnimationPlugin, GLTFDracoExportPlugin, GLTFKHRMaterialVariantsPlugin, GLTFMeshOptPlugin, GLTFSpecGlossinessConverterPlugin, GroundPlugin, HDRiGroundPlugin, HierarchyUiPlugin, InteractionPromptPlugin, KTX2LoadPlugin, KTXLoadPlugin, LayeredMaterialPlugin, LightsUiPlugin, LoadingScreenPlugin, LUTPlugin, MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin, MaterialLibraryBasePlugin, MaterialLibraryPlugin, MaterialPresetPlugin, MeshOptSimplifyModifierPlugin, ModelStagePlugin, MultiFilterPlugin, NoiseBumpMaterialPlugin, NormalBufferPlugin, Object3DWidgetsPlugin, ObjectRotationPlugin, ObjMtlLoadPlugin, OutlinePlugin, ParallaxCameraControllerPlugin, ParallaxMappingPlugin, PickingPlugin, PMREMGeneratorPlugin, PointerLockControlsPlugin, PopmotionPlugin, PosePlugin, PresetLibraryPlugin, ProgressivePlugin, RandomizedDirectionalLightPlugin, RendererUiPlugin, Rhino3dmLoadPlugin, SceneCamerasUiPlugin, SceneLoopPlugin, ScrollableCameraViewPlugin, ScrollableCameraViewPreviewPlugin, ShapeTubeExtrudePlugin, SimpleBackgroundEnvUiPlugin, SimpleTextPlugin, SimplifyModifierPlugin, SnowFallPlugin, SSAOPlugin, SSBevelPlugin, SSGIPlugin, SSRPlugin, STLLoadPlugin, SwitchNodeBasePlugin, SwitchNodePlugin, TemporalAAPlugin, ThinFilmLayerPlugin, TonemapPlugin, TrackballControlsPlugin, TransformAnimationPlugin, TransfrSharePlugin, TriplanarUVMappingPlugin, TweakpaneUiPlugin, VariationConfiguratorEditorUiPlugin, VariationConfiguratorGridUiPlugin, VariationConfiguratorPlugin, VelocityBufferPlugin, VignettePlugin, VirtualCamerasPlugin, WatchHandsPlugin, WaveGroundPlugin, WindowiseDialogPlugin, XAtlasPlugin, LineGeometry, LineSegmentsGeometry, TubeShapeGeometry, WireframeGeometry2, CSGPluginBase, CSGPluginBSP, CSGPluginBVH, computeGeometryCenter, computeGeometrySize, computeAverageGeometryNormal, deinterleaveGeometry, toIndexedGeometry, buildCSGMeshBSP, buildCSGMeshBVH, iGeometryIgnoredUserData, ACanvasRecorder, CanvasMediaRecorder, CanvasRecorder, CanvasSnipper, FFMPEGRecorder, ImageSequenceRecorder, htmlToCanvas, imageDataToCanvas, imageToCanvas, svgToCanvas, texImageToCanvas, textureToCanvas, PresetGroup, BackgroundPresetGroup, EnvironmentPresetGroup, PluginPresetGroup, ModelStagePresetGroup, MaterialLibPresetGroupPresetGroup, VJSONPresetGroup, SelectionWidget, BoxSelectionWidget, SphereSelectionWidget, SimpleViewerUi, flattenUiConfig, generateUiConfig, generateUiFolder, makeSamplerUi, setupModesUi, defaultPresets。
- 当前本机源码命中 WebGI 专属导出：AAssetManagerProcessStatePlugin, ACameraControlsPlugin, ACanvasRecorder, AMaterialManager, ARPlugin, AShaderMaterial2, AViewerPlugin, AWSClientPlugin, AddBlendPass, AnisotropyPlugin, AssetExporter, AssetExporterPlugin, AssetImporter, AssetManagerBasicPopupPlugin, AssetManagerLoadingBarPlugin, AssetManagerPlugin, BackgroundPresetGroup, BaseGroundPlugin, BaseRenderer, BlobLoader, BloomPlugin, BoxSelectionWidget, CSGPluginBSP, CSGPluginBVH, CSGPluginBase, CSS3DRendererPlugin, CameraController, CameraUiPlugin, CameraView, CameraViewControlPlugin, CameraViewPlugin, CannonPhysicsPlugin, CanvasMediaRecorder, CanvasRecorder, CanvasRecorderPlugin, CanvasSnipper, CanvasSnipperPlugin, ChromaticAberrationPlugin, ClearcoatTintPlugin, CombinedPostPlugin, ContactShadowGroundPlugin, CoreViewerApp, CustomAnimationHelperPlugin, CustomBumpMapPlugin, DRACOLoader2, DataUrlLoader, DebugPlugin, DepthOfFieldPass, DepthOfFieldPlugin, DeviceOrientationControls2, DeviceOrientationControlsPlugin, DiamondMaterial, DiamondPlugin, DropzonePlugin, EXRExporter2, EXRLoadPlugin, EffectComposer2, EnvironmentPresetGroup, ExtrasUiPlugin, FBXLoadPlugin, FFMPEGRecorder, FSShadowMaterial, FileTransferPlugin, FilmicGrainPlugin, FirstPersonControls2, FirstPersonControlsPlugin, FragmentClippingExtensionPlugin, FrameFadePlugin, FullScreenPlugin, GBufferPlugin, GLTFAnimationPlugin, GLTFDracoExportPlugin, GLTFDracoExporter, GLTFExporter2, GLTFKHRMaterialVariantsPlugin, GLTFLoader2, GLTFMeshOptPlugin, GLTFSpecGlossinessConverterPlugin, GLTFWriter2, GammaCorrectionPlugin, GemEnvironmentPresetGroup, GemRefractionPlugin, GenericBlendTexturePass, GenericFilterPlugin, GeometryGeneratorPlugin, GroundPlugin, GyroInputDevice, HDRiGroundPlugin, HierarchyUiPlugin, ImageSequenceRecorder, Importer, InteractionPromptPlugin, KTX2LoadPlugin, KTXLoadPlugin, LUTPlugin, LayeredMaterialPlugin, LightsUiPlugin, LineGeometry, LineMaterial, LineSegmentsGeometry, LoadingScreenPlugin, MTLLoader2, MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin, MaterialExtender, MaterialLibPresetGroupPresetGroup, MaterialLibraryBasePlugin, MaterialLibraryPlugin, MaterialManager, MaterialPresetPlugin, MeshBasicMaterial2, MeshOptSimplifyModifierPlugin, MeshStandardMaterial2, ModelStagePlugin, ModelStagePresetGroup, MouseInputDevice, MultiFilterPlugin, NoiseBumpMaterialPlugin, NormalBufferPlugin, NormalCaptureMaterial, OBJLoader2, ObjMtlLoadPlugin, Object3DWidgetsPlugin, ObjectLoader2, ObjectRotationPlugin, OrbitControls2, OrbitControls3, OutlinePlugin, PMREMGeneratorPlugin, ParallaxCameraControllerPlugin, ParallaxMappingPlugin, PickingPlugin, PluginPresetGroup, PointerLockControls2, PointerLockControlsPlugin, PopmotionPlugin, PosePlugin, PresetGroup, PresetLibraryPlugin, ProgressivePlugin, RainbowDiamondPlugin, RandomizedDirectionalLightPlugin, RendererUiPlugin, Rhino3dmLoadPlugin, Rhino3dmLoader2, SSAOPlugin, SSBevelPass, SSBevelPlugin, SSGIPlugin, SSRPlugin, STLLoadPlugin, SceneCamerasUiPlugin, SceneLoopPlugin, ScrollableCameraViewPlugin, ScrollableCameraViewPreviewPlugin, SelectionWidget, ShaderMaterial2, ShaderMaterialEncodingSupport, ShaderPass2, ShapeTubeExtrudePlugin, SimpleBackgroundEnvUiPlugin, SimpleEventDispatcher, SimpleJSONExporter, SimpleJSONLoader, SimpleTextExporter, SimpleTextPlugin, SimpleViewerUi, SimplifyModifierPlugin, SnowFallPlugin, SphereSelectionWidget, SwitchNodeBasePlugin, SwitchNodePlugin, TemporalAAPlugin, ThinFilmLayerPlugin, ThreeMaterialLoader, TonemapPlugin, TrackballControlsPlugin, TransformAnimationPlugin, TransformControls, TransformControls2, TransformControlsGizmo, TransformControlsPlane, TransfrSharePlugin, TriplanarUVMappingPlugin, TubeShapeGeometry, TweakpaneUiPlugin, VJSONPresetGroup, VariationConfiguratorEditorUiPlugin, VariationConfiguratorGridUiPlugin, VariationConfiguratorPlugin, VelocityBufferPlugin, VideoTextureLoader, ViewerApp, ViewerState, VignettePlugin, VirtualCamerasPlugin, WatchHandsPlugin, WaveGroundPlugin, WebGiViewerElement, WindowiseDialogPlugin, WireframeGeometry2, XAtlasPlugin, ZipLoader, addBasePlugins, addDracoLoader, addGLTFExporter, addGLTFLoader, addRGBELoader, autoGPUInstanceMeshes, base64ToArrayBuffer, buildCSGMeshBSP, buildCSGMeshBVH, combineDofShader, computeAverageGeometryNormal, computeGeometryCenter, computeGeometrySize, createRenderTargetKey, defaultPresets, deinterleaveGeometry, deserializeObject, flattenUiConfig, generateUiConfig, generateUiFolder, htmlToCanvas, iGeometryIgnoredUserData, imageDataToCanvas, imageToCanvas, makeSamplerUi, serializeObject, setMeshGeometry, setMeshMaterial, setThreeRendererMode, setupIModel, setupModesUi, svgToCanvas, texImageToCanvas, textureToCanvas, toIndexedGeometry。
- 第一批目标是先源码化底层核心，暂不切换页面运行时，避免破坏现有 bundle 加载。
## 机器可读输出
- `docs/DECOMPILE-MATRIX.json`：完整 WebGI-only export 覆盖矩阵。
- `docs/DECOMPILE-MISSING.md`：按优先级排序的缺口清单。
