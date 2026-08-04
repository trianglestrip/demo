# 完全反编译状态
生成时间：2026-08-04T17:22:32.362Z
## 当前结论
- 当前 `src/webgi/public-api.js` 未直接依赖 `webgi` bundle。
- WebGI 专属导出：89/569 已在 unique readable 切片中找到同名声明，覆盖率 15.6%。
- 本机源码导出覆盖：291/569，覆盖率 51.1%。
- 状态分布：source-ready=291, readable-only=2, missing=276。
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
- 当前本机源码导出：AViewerPlugin, SimpleEventDispatcher, makeFilter, deserializeObject, serializeObject, base64ToArrayBuffer, CopyShader, ClearMaskPass, EffectComposer, EffectComposer2, FullScreenQuad, FullscreenTriangleGeometry, MaskPass, Pass, RenderPass, ShaderPass, ShaderPass2, combineDofShader, GenericBlendTexturePass, AddBlendPass, DepthOfFieldPass, SSBevelPass, BloomPass, CombinedPostPass, SSRTAOPass, SSAOPass, SSRPass, TAAPass, BilateralFilterPass, MaterialExtender, AShaderMaterial2, ShaderMaterial2, ShaderMaterialEncodingSupport, MeshBasicMaterial2, MeshStandardMaterial2, AMaterialManager, MaterialManager, DiamondMaterial, NormalCaptureMaterial, FSShadowMaterial, LineMaterial, autoGPUInstanceMeshes, BaseRenderer, createRenderTargetKey, setMeshGeometry, setMeshMaterial, setupIModel, setThreeRendererMode, addBasePlugins, CoreViewerApp, ViewerApp, ViewerState, WebGiViewerElement, addDracoLoader, addGLTFExporter, addGLTFLoader, addRGBELoader, AssetExporter, AssetImporter, BlobLoader, DataUrlLoader, DRACOLoader2, EXRExporter2, GLTFDracoExporter, GLTFExporter2, GLTFLoader2, GLTFWriter2, Importer, MTLLoader2, ObjectLoader2, OBJLoader2, Rhino3dmLoader2, SimpleJSONExporter, SimpleJSONLoader, SimpleTextExporter, ThreeMaterialLoader, VideoTextureLoader, ZipLoader, AssetManagerPlugin, BaseIJewel3DKeyPlugin, DiamondPlugin, GemEnvironmentPresetGroup, GemRefractionPlugin, RainbowDiamondPlugin, FBXLoadPlugin, KTX2LoadPlugin, EXRLoadPlugin, ObjMtlLoadPlugin, STLLoadPlugin, Rhino3dmLoadPlugin, GLTFMeshOptPlugin, GLTFKHRMaterialVariantsPlugin, GLTFAnimationPlugin, AnisotropyPlugin, DropzonePlugin, Dropzone, FragmentClippingExtensionPlugin, FragmentClippingMode, FullScreenPlugin, GenericFilterPlugin, GroundPlugin, HDRiGroundPlugin, InteractionPromptPlugin, LoadingScreenPlugin, ModelStagePlugin, NormalBufferPlugin, ParallaxCameraControllerPlugin, RandomizedDirectionalLightPlugin, TriplanarUVMappingPlugin, MultiFilterPlugin, addBloomData, BloomPlugin, CombinedPostPlugin, DepthOfFieldPlugin, FrameFadePlugin, ProgressivePlugin, SSGIPlugin, SSRPlugin, SSAOPlugin, SSBevelPlugin, TemporalAAPlugin, ChromaticAberrationPlugin, VignettePlugin, FilmicGrainPlugin, addLUTData, LUTPlugin, SSContactShadows, CameraViewPlugin, GBufferPlugin, PickingPlugin, TonemapPlugin, GammaCorrectionPlugin, ThinFilmLayerPlugin, NoiseBumpMaterialPlugin, CustomBumpMapPlugin, ClearcoatTintPlugin, VelocityBufferPlugin, LayeredMaterialPlugin, WatchHandsPlugin, GLTFMaterialsVariantsExtensionImport, GLTFMaterialsThinFilmLayerExtensionImport, GLTFMaterialsCustomBumpMapExtensionImport, GLTFMaterialsAnisotropyExtensionImport, GLTFMaterialsFragmentClippingExtensionImport, GLTFMaterialsNoiseBumpMaterialExtensionImport, GLTFMaterialsSSBevelExtensionImport, GLTFMaterialsTriplanarMappingExtensionImport, GLTFMaterialsClearcoatTintExtensionImport, GLTFMaterialsGemInclusionsExtensionImport, GLTFMaterialsUnlitExtension, GLTFMaterialsEmissiveStrengthExtension, GLTFMaterialsClearcoatExtension, GLTFMaterialsIridescenceExtension, GLTFMaterialsSheenExtension, GLTFMaterialsTransmissionExtension, GLTFMaterialsVolumeExtension, GLTFMaterialsIorExtension, GLTFMaterialsSpecularExtension, GLTFMaterialsBumpExtension, GLTFMaterialsAnisotropyExtension, GLTFMaterialsBumpMapExtension, GLTFMaterialsDisplacementMapExtension, GLTFMaterialsLightMapExtension, GLTFMaterialsAlphaMapExtension, OrbitControls3, BaseGroundPlugin, Box3B, Reflector2, ShadowMapBaker, BasicControls, CameraController, CameraView, DeviceOrientationControls2, FirstPersonControls2, GyroInputDevice, MouseInputDevice, OrbitControls2, PointerLockControls2, TransformControls, TransformControls2, TransformControlsGizmo, TransformControlsPlane, GLTFLayeredMaterialsExtensionImport, GLTFLayeredMaterialsExtensionExport, glTFLayeredMaterialsExtensionExportObj, AAssetManagerProcessStatePlugin, ACameraControlsPlugin, ARPlugin, AssetExporterPlugin, AssetManagerBasicPopupPlugin, AssetManagerLoadingBarPlugin, AWSClientPlugin, CameraUiPlugin, CameraViewControlPlugin, CannonPhysicsPlugin, CanvasRecorderPlugin, CanvasSnipperPlugin, ContactShadowGroundPlugin, CSS3DRendererPlugin, CustomAnimationHelperPlugin, DebugPlugin, DeviceOrientationControlsPlugin, ExtrasUiPlugin, FileTransferPlugin, FirstPersonControlsPlugin, GeometryGeneratorPlugin, GLTFDracoExportPlugin, GLTFSpecGlossinessConverterPlugin, HierarchyUiPlugin, KTXLoadPlugin, LightsUiPlugin, MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin, MaterialLibraryBasePlugin, MaterialLibraryPlugin, MaterialPresetPlugin, MeshOptSimplifyModifierPlugin, Object3DWidgetsPlugin, ObjectRotationPlugin, OutlinePlugin, ParallaxMappingPlugin, PMREMGeneratorPlugin, PointerLockControlsPlugin, PopmotionPlugin, PosePlugin, PresetLibraryPlugin, RendererUiPlugin, SceneCamerasUiPlugin, SceneLoopPlugin, ScrollableCameraViewPlugin, ScrollableCameraViewPreviewPlugin, ShapeTubeExtrudePlugin, SimpleBackgroundEnvUiPlugin, SimpleTextPlugin, SimplifyModifierPlugin, SnowFallPlugin, SwitchNodeBasePlugin, SwitchNodePlugin, TrackballControlsPlugin, TransformAnimationPlugin, TransfrSharePlugin, TweakpaneUiPlugin, VariationConfiguratorEditorUiPlugin, VariationConfiguratorGridUiPlugin, VariationConfiguratorPlugin, VirtualCamerasPlugin, WaveGroundPlugin, WindowiseDialogPlugin, XAtlasPlugin, glTFMaterialsThinFilmLayerExtensionExport, glTFMaterialsNoiseBumpMaterialExtensionExport, glTFMaterialsCustomBumpMapExtensionExport, glTFMaterialsClearcoatTintExtensionExport, glTFLayeredMaterialsExtensionExport, glTFMaterialsFragmentClippingExtensionExport, customBumpMat, noiseBumpMatPars, noiseBumpMat, randomHelpers, voronoise, voronoi, hsvHelpers, thinFilmLayer, makeSamplerUi, SSVelocityMaterial, LineGeometry, LineSegmentsGeometry, TubeShapeGeometry, WireframeGeometry2, CSGPluginBase, CSGPluginBSP, CSGPluginBVH, computeGeometryCenter, computeGeometrySize, computeAverageGeometryNormal, deinterleaveGeometry, toIndexedGeometry, buildCSGMeshBSP, buildCSGMeshBVH, iGeometryIgnoredUserData, ACanvasRecorder, CanvasMediaRecorder, CanvasRecorder, CanvasSnipper, FFMPEGRecorder, ImageSequenceRecorder, htmlToCanvas, imageDataToCanvas, imageToCanvas, svgToCanvas, texImageToCanvas, textureToCanvas, PresetGroup, BackgroundPresetGroup, EnvironmentPresetGroup, PluginPresetGroup, ModelStagePresetGroup, MaterialLibPresetGroupPresetGroup, VJSONPresetGroup, SelectionWidget, BoxSelectionWidget, SphereSelectionWidget, SimpleViewerUi, flattenUiConfig, generateUiConfig, generateUiFolder, setupModesUi, defaultPresets, autoCenterObject3D, autoScaleObject3D, copyObject3DUserData, pivotToBBoxCenter, textureDataToImageData, patchShaderEncodingSupport, RGBM16ColorSpace_, cRGBMToLinear, downloadBlob, CubeNormalsCaptureHelper, Damper, MaterialPreviewGenerator, ObjectPicker, RandomizedDirectionalLight, CustomContextGrid, animateAsync, computeEigenVectors, copyMaterialUserData, copyProps, createDiv, getTexelDecoding, getUrlQueryParam, glsl, khrMaterialsVariantsGLTF, now, serialize, shaderReplaceString, timeout, uiButton, uiCheckbox, uiColor, uiDropdown, uiFolder, uiImage, uiInput, uiMonitor, uiSlider, uiToggle, uiVector, animateCameraToViewSpherical, esm_browser_v4, tippy_esm, basicMaterialPropList, diamondMaterialPropList, EasingFunctions, envMapBackground, iMaterialIgnoredUserData, physicalMaterialPropList, standardMaterialPropList。
- 当前本机源码命中 WebGI 专属导出：AAssetManagerProcessStatePlugin, ACameraControlsPlugin, ACanvasRecorder, AMaterialManager, ARPlugin, AShaderMaterial2, AViewerPlugin, AWSClientPlugin, AddBlendPass, AnisotropyPlugin, AssetExporter, AssetExporterPlugin, AssetImporter, AssetManagerBasicPopupPlugin, AssetManagerLoadingBarPlugin, AssetManagerPlugin, BackgroundPresetGroup, BaseGroundPlugin, BaseRenderer, BlobLoader, BloomPlugin, Box3B, BoxSelectionWidget, CSGPluginBSP, CSGPluginBVH, CSGPluginBase, CSS3DRendererPlugin, CameraController, CameraUiPlugin, CameraView, CameraViewControlPlugin, CameraViewPlugin, CannonPhysicsPlugin, CanvasMediaRecorder, CanvasRecorder, CanvasRecorderPlugin, CanvasSnipper, CanvasSnipperPlugin, ChromaticAberrationPlugin, ClearcoatTintPlugin, CombinedPostPlugin, ContactShadowGroundPlugin, CoreViewerApp, CubeNormalsCaptureHelper, CustomAnimationHelperPlugin, CustomBumpMapPlugin, DRACOLoader2, Damper, DataUrlLoader, DebugPlugin, DepthOfFieldPass, DepthOfFieldPlugin, DeviceOrientationControls2, DeviceOrientationControlsPlugin, DiamondMaterial, DiamondPlugin, Dropzone, DropzonePlugin, EXRExporter2, EXRLoadPlugin, EasingFunctions, EffectComposer2, EnvironmentPresetGroup, ExtrasUiPlugin, FBXLoadPlugin, FFMPEGRecorder, FSShadowMaterial, FileTransferPlugin, FilmicGrainPlugin, FirstPersonControls2, FirstPersonControlsPlugin, FragmentClippingExtensionPlugin, FragmentClippingMode, FrameFadePlugin, FullScreenPlugin, GBufferPlugin, GLTFAnimationPlugin, GLTFDracoExportPlugin, GLTFDracoExporter, GLTFExporter2, GLTFKHRMaterialVariantsPlugin, GLTFLoader2, GLTFMaterialsVariantsExtensionImport, GLTFMeshOptPlugin, GLTFSpecGlossinessConverterPlugin, GLTFWriter2, GammaCorrectionPlugin, GemEnvironmentPresetGroup, GemRefractionPlugin, GenericBlendTexturePass, GenericFilterPlugin, GeometryGeneratorPlugin, GroundPlugin, GyroInputDevice, HDRiGroundPlugin, HierarchyUiPlugin, ImageSequenceRecorder, Importer, InteractionPromptPlugin, KTX2LoadPlugin, KTXLoadPlugin, LUTPlugin, LayeredMaterialPlugin, LightsUiPlugin, LineGeometry, LineMaterial, LineSegmentsGeometry, LoadingScreenPlugin, MTLLoader2, MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin, MaterialExtender, MaterialLibPresetGroupPresetGroup, MaterialLibraryBasePlugin, MaterialLibraryPlugin, MaterialManager, MaterialPresetPlugin, MaterialPreviewGenerator, MeshBasicMaterial2, MeshOptSimplifyModifierPlugin, MeshStandardMaterial2, ModelStagePlugin, ModelStagePresetGroup, MouseInputDevice, MultiFilterPlugin, NoiseBumpMaterialPlugin, NormalBufferPlugin, NormalCaptureMaterial, OBJLoader2, ObjMtlLoadPlugin, Object3DWidgetsPlugin, ObjectLoader2, ObjectPicker, ObjectRotationPlugin, OrbitControls2, OrbitControls3, OutlinePlugin, PMREMGeneratorPlugin, ParallaxCameraControllerPlugin, ParallaxMappingPlugin, PickingPlugin, PluginPresetGroup, PointerLockControls2, PointerLockControlsPlugin, PopmotionPlugin, PosePlugin, PresetGroup, PresetLibraryPlugin, ProgressivePlugin, RGBM16ColorSpace_, RainbowDiamondPlugin, RandomizedDirectionalLight, RandomizedDirectionalLightPlugin, Reflector2, RendererUiPlugin, Rhino3dmLoadPlugin, Rhino3dmLoader2, SSAOPlugin, SSBevelPass, SSBevelPlugin, SSContactShadows, SSGIPlugin, SSRPlugin, STLLoadPlugin, SceneCamerasUiPlugin, SceneLoopPlugin, ScrollableCameraViewPlugin, ScrollableCameraViewPreviewPlugin, SelectionWidget, ShaderMaterial2, ShaderMaterialEncodingSupport, ShaderPass2, ShadowMapBaker, ShapeTubeExtrudePlugin, SimpleBackgroundEnvUiPlugin, SimpleEventDispatcher, SimpleJSONExporter, SimpleJSONLoader, SimpleTextExporter, SimpleTextPlugin, SimpleViewerUi, SimplifyModifierPlugin, SnowFallPlugin, SphereSelectionWidget, SwitchNodeBasePlugin, SwitchNodePlugin, TemporalAAPlugin, ThinFilmLayerPlugin, ThreeMaterialLoader, TonemapPlugin, TrackballControlsPlugin, TransformAnimationPlugin, TransformControls, TransformControls2, TransformControlsGizmo, TransformControlsPlane, TransfrSharePlugin, TriplanarUVMappingPlugin, TubeShapeGeometry, TweakpaneUiPlugin, VJSONPresetGroup, VariationConfiguratorEditorUiPlugin, VariationConfiguratorGridUiPlugin, VariationConfiguratorPlugin, VelocityBufferPlugin, VideoTextureLoader, ViewerApp, ViewerState, VignettePlugin, VirtualCamerasPlugin, WatchHandsPlugin, WaveGroundPlugin, WebGiViewerElement, WindowiseDialogPlugin, WireframeGeometry2, XAtlasPlugin, ZipLoader, addBasePlugins, addBloomData, addDracoLoader, addGLTFExporter, addGLTFLoader, addLUTData, addRGBELoader, animateAsync, autoCenterObject3D, autoGPUInstanceMeshes, autoScaleObject3D, base64ToArrayBuffer, basicMaterialPropList, buildCSGMeshBSP, buildCSGMeshBVH, cRGBMToLinear, combineDofShader, computeAverageGeometryNormal, computeEigenVectors, computeGeometryCenter, computeGeometrySize, copyMaterialUserData, copyObject3DUserData, copyProps, createDiv, createRenderTargetKey, defaultPresets, deinterleaveGeometry, deserializeObject, diamondMaterialPropList, downloadBlob, envMapBackground, flattenUiConfig, generateUiConfig, generateUiFolder, getTexelDecoding, getUrlQueryParam, glsl, htmlToCanvas, iGeometryIgnoredUserData, iMaterialIgnoredUserData, imageDataToCanvas, imageToCanvas, khrMaterialsVariantsGLTF, makeSamplerUi, now, patchShaderEncodingSupport, physicalMaterialPropList, pivotToBBoxCenter, serialize, serializeObject, setMeshGeometry, setMeshMaterial, setThreeRendererMode, setupIModel, setupModesUi, shaderReplaceString, standardMaterialPropList, svgToCanvas, texImageToCanvas, textureDataToImageData, textureToCanvas, timeout, toIndexedGeometry, uiButton, uiColor, uiDropdown, uiFolder, uiImage, uiInput, uiMonitor, uiSlider, uiToggle, uiVector。
- 第一批目标是先源码化底层核心，暂不切换页面运行时，避免破坏现有 bundle 加载。
## 机器可读输出
- `docs/DECOMPILE-MATRIX.json`：完整 WebGI-only export 覆盖矩阵。
- `docs/DECOMPILE-MISSING.md`：按优先级排序的缺口清单。
