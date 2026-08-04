# 完全反编译状态
生成时间：2026-08-04T18:37:05.981Z
## 当前结论
- 当前 `src/webgi/public-api.js` 未直接依赖 `webgi` bundle。
- WebGI 专属导出：89/569 已在 unique readable 切片中找到同名声明，覆盖率 15.6%。
- 本机源码导出覆盖：238/569，覆盖率 41.8%。
- 状态分布：source-ready=238, readable-only=3, missing=328。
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
- 当前本机源码导出：AViewerPlugin, SimpleEventDispatcher, makeFilter, deserializeObject, serializeObject, base64ToArrayBuffer, CopyShader, ClearMaskPass, EffectComposer, EffectComposer2, FullScreenQuad, FullscreenTriangleGeometry, MaskPass, Pass, RenderPass, ShaderPass, ShaderPass2, combineDofShader, GenericBlendTexturePass, AddBlendPass, DepthOfFieldPass, SSBevelPass, BloomPass, CombinedPostPass, SSRTAOPass, SSAOPass, SSRPass, TAAPass, BilateralFilterPass, MaterialExtender, AShaderMaterial2, ShaderMaterial2, ShaderMaterialEncodingSupport, MeshBasicMaterial2, MeshStandardMaterial2, AMaterialManager, MaterialManager, DiamondMaterial, NormalCaptureMaterial, FSShadowMaterial, LineMaterial, autoGPUInstanceMeshes, BaseRenderer, createRenderTargetKey, setMeshGeometry, setMeshMaterial, setupIModel, setThreeRendererMode, addBasePlugins, CoreViewerApp, ViewerApp, ViewerState, WebGiViewerElement, addDracoLoader, addGLTFExporter, addGLTFLoader, addRGBELoader, AssetExporter, AssetImporter, BlobLoader, DataUrlLoader, DRACOLoader2, EXRExporter2, GLTFDracoExporter, GLTFExporter2, GLTFLoader2, GLTFWriter2, Importer, MTLLoader2, ObjectLoader2, OBJLoader2, Rhino3dmLoader2, SimpleJSONExporter, SimpleJSONLoader, SimpleTextExporter, ThreeMaterialLoader, VideoTextureLoader, ZipLoader, AssetManagerPlugin, BaseIJewel3DKeyPlugin, DiamondPlugin, GemEnvironmentPresetGroup, GemRefractionPlugin, RainbowDiamondPlugin, FBXLoadPlugin, KTX2LoadPlugin, EXRLoadPlugin, ObjMtlLoadPlugin, STLLoadPlugin, Rhino3dmLoadPlugin, GLTFMeshOptPlugin, GLTFKHRMaterialVariantsPlugin, GLTFAnimationPlugin, AnisotropyPlugin, DropzonePlugin, Dropzone, FragmentClippingExtensionPlugin, FragmentClippingMode, FullScreenPlugin, GenericFilterPlugin, GroundPlugin, HDRiGroundPlugin, InteractionPromptPlugin, LoadingScreenPlugin, ModelStagePlugin, NormalBufferPlugin, ParallaxCameraControllerPlugin, RandomizedDirectionalLightPlugin, TriplanarUVMappingPlugin, MultiFilterPlugin, addBloomData, BloomPlugin, CombinedPostPlugin, DepthOfFieldPlugin, FrameFadePlugin, ProgressivePlugin, SSGIPlugin, SSRPlugin, SSAOPlugin, SSBevelPlugin, TemporalAAPlugin, ChromaticAberrationPlugin, VignettePlugin, FilmicGrainPlugin, addLUTData, LUTPlugin, SSContactShadows, CameraViewPlugin, GBufferPlugin, PickingPlugin, TonemapPlugin, GammaCorrectionPlugin, ThinFilmLayerPlugin, NoiseBumpMaterialPlugin, CustomBumpMapPlugin, ClearcoatTintPlugin, VelocityBufferPlugin, LayeredMaterialPlugin, WatchHandsPlugin, BasicControls, CameraController, CameraView, OrbitControls3, OrbitControls2, DeviceOrientationControls2, FirstPersonControls2, GyroInputDevice, MouseInputDevice, PointerLockControls2, TransformControls, TransformControls2, TransformControlsGizmo, TransformControlsPlane, AAssetManagerProcessStatePlugin, glTFMaterialsThinFilmLayerExtensionExport, glTFMaterialsNoiseBumpMaterialExtensionExport, glTFMaterialsCustomBumpMapExtensionExport, glTFMaterialsClearcoatTintExtensionExport, glTFLayeredMaterialsExtensionExport, glTFMaterialsFragmentClippingExtensionExport, GLTFLayeredMaterialsExtensionImport, GLTFLayeredMaterialsExtensionExport, glTFLayeredMaterialsExtensionExportObj, SSVelocityMaterial, BaseGroundPlugin, DebugPlugin, MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin, MaterialLibraryPlugin, CSS3DRendererPlugin, ObjectRotationPlugin, rotateDuplicatedMesh, PMREMGeneratorPlugin, PresetLibraryPlugin, SwitchNodeBasePlugin, SwitchNodePlugin, GLTFMaterialsVariantsExtensionImport, GLTFMaterialsThinFilmLayerExtensionImport, GLTFMaterialsCustomBumpMapExtensionImport, GLTFMaterialsAnisotropyExtensionImport, GLTFMaterialsFragmentClippingExtensionImport, GLTFMaterialsNoiseBumpMaterialExtensionImport, GLTFMaterialsSSBevelExtensionImport, GLTFMaterialsTriplanarMappingExtensionImport, GLTFMaterialsClearcoatTintExtensionImport, GLTFMaterialsGemInclusionsExtensionImport, GLTFMaterialsUnlitExtension, GLTFMaterialsEmissiveStrengthExtension, GLTFMaterialsClearcoatExtension, GLTFMaterialsIridescenceExtension, GLTFMaterialsSheenExtension, GLTFMaterialsTransmissionExtension, GLTFMaterialsVolumeExtension, GLTFMaterialsIorExtension, GLTFMaterialsSpecularExtension, GLTFMaterialsBumpExtension, GLTFMaterialsAnisotropyExtension, GLTFMaterialsBumpMapExtension, GLTFMaterialsDisplacementMapExtension, GLTFMaterialsLightMapExtension, GLTFMaterialsAlphaMapExtension, CubeNormalsCaptureHelper, LineGeometry, LineSegmentsGeometry, TubeShapeGeometry, WireframeGeometry2, CSGPluginBase, CSGPluginBSP, CSGPluginBVH, computeEigenVectors, computeGeometryCenter, computeGeometrySize, computeAverageGeometryNormal, deinterleaveGeometry, toIndexedGeometry, buildCSGMeshBSP, buildCSGMeshBVH, iGeometryIgnoredUserData, ACanvasRecorder, CanvasMediaRecorder, CanvasRecorder, CanvasSnipper, FFMPEGRecorder, ImageSequenceRecorder, htmlToCanvas, imageDataToCanvas, imageToCanvas, svgToCanvas, texImageToCanvas, textureToCanvas, PresetGroup, BackgroundPresetGroup, EnvironmentPresetGroup, PluginPresetGroup, ModelStagePresetGroup, MaterialLibPresetGroupPresetGroup, VJSONPresetGroup, SelectionWidget, BoxSelectionWidget, SphereSelectionWidget, SimpleViewerUi, flattenUiConfig, generateUiConfig, generateUiFolder, makeSamplerUi, setupModesUi, defaultPresets, autoCenterObject3D, autoScaleObject3D, copyObject3DUserData, copyMaterialUserData, copyProps, pivotToBBoxCenter, textureDataToImageData, patchShaderEncodingSupport, Box3B, RGBM16ColorSpace_, cRGBMToLinear, RandomizedDirectionalLight, ObjectPicker, EasingFunctions, animateCameraToViewSpherical, animateAsync, Damper, now, timeout, createDiv, basicMaterialPropList, diamondMaterialPropList, iMaterialIgnoredUserData, physicalMaterialPropList, standardMaterialPropList, envMapBackground, khrMaterialsVariantsGLTF, downloadBlob, shaderReplaceString, getTexelDecoding, CustomContextGrid, MaterialPreviewGenerator, MaterialLibraryBasePlugin, getUrlQueryParam, glsl, serialize, uiButton, uiCheckbox, uiColor, uiDropdown, uiFolder, uiImage, uiInput, uiMonitor, uiSlider, uiToggle, uiVector, esm_browser_v4, tippy_esm。
- 当前本机源码命中 WebGI 专属导出：AAssetManagerProcessStatePlugin, ACanvasRecorder, AMaterialManager, AShaderMaterial2, AViewerPlugin, AddBlendPass, AnisotropyPlugin, AssetExporter, AssetImporter, AssetManagerPlugin, BackgroundPresetGroup, BaseGroundPlugin, BaseRenderer, BlobLoader, BloomPlugin, Box3B, BoxSelectionWidget, CSGPluginBSP, CSGPluginBVH, CSGPluginBase, CSS3DRendererPlugin, CameraController, CameraView, CameraViewPlugin, CanvasMediaRecorder, CanvasRecorder, CanvasSnipper, ChromaticAberrationPlugin, ClearcoatTintPlugin, CombinedPostPlugin, CoreViewerApp, CubeNormalsCaptureHelper, CustomBumpMapPlugin, DRACOLoader2, Damper, DataUrlLoader, DebugPlugin, DepthOfFieldPass, DepthOfFieldPlugin, DeviceOrientationControls2, DiamondMaterial, DiamondPlugin, Dropzone, DropzonePlugin, EXRExporter2, EXRLoadPlugin, EasingFunctions, EffectComposer2, EnvironmentPresetGroup, FBXLoadPlugin, FFMPEGRecorder, FSShadowMaterial, FilmicGrainPlugin, FirstPersonControls2, FragmentClippingExtensionPlugin, FragmentClippingMode, FrameFadePlugin, FullScreenPlugin, GBufferPlugin, GLTFAnimationPlugin, GLTFDracoExporter, GLTFExporter2, GLTFKHRMaterialVariantsPlugin, GLTFLoader2, GLTFMaterialsVariantsExtensionImport, GLTFMeshOptPlugin, GLTFWriter2, GammaCorrectionPlugin, GemEnvironmentPresetGroup, GemRefractionPlugin, GenericBlendTexturePass, GenericFilterPlugin, GroundPlugin, GyroInputDevice, HDRiGroundPlugin, ImageSequenceRecorder, Importer, InteractionPromptPlugin, KTX2LoadPlugin, LUTPlugin, LayeredMaterialPlugin, LineGeometry, LineMaterial, LineSegmentsGeometry, LoadingScreenPlugin, MTLLoader2, MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin, MaterialExtender, MaterialLibPresetGroupPresetGroup, MaterialLibraryBasePlugin, MaterialLibraryPlugin, MaterialManager, MaterialPreviewGenerator, MeshBasicMaterial2, MeshStandardMaterial2, ModelStagePlugin, ModelStagePresetGroup, MouseInputDevice, MultiFilterPlugin, NoiseBumpMaterialPlugin, NormalBufferPlugin, NormalCaptureMaterial, OBJLoader2, ObjMtlLoadPlugin, ObjectLoader2, ObjectPicker, ObjectRotationPlugin, OrbitControls2, OrbitControls3, PMREMGeneratorPlugin, ParallaxCameraControllerPlugin, PickingPlugin, PluginPresetGroup, PointerLockControls2, PresetGroup, PresetLibraryPlugin, ProgressivePlugin, RGBM16ColorSpace_, RainbowDiamondPlugin, RandomizedDirectionalLight, RandomizedDirectionalLightPlugin, Rhino3dmLoadPlugin, Rhino3dmLoader2, SSAOPlugin, SSBevelPass, SSBevelPlugin, SSContactShadows, SSGIPlugin, SSRPlugin, STLLoadPlugin, SelectionWidget, ShaderMaterial2, ShaderMaterialEncodingSupport, ShaderPass2, SimpleEventDispatcher, SimpleJSONExporter, SimpleJSONLoader, SimpleTextExporter, SimpleViewerUi, SphereSelectionWidget, SwitchNodeBasePlugin, SwitchNodePlugin, TemporalAAPlugin, ThinFilmLayerPlugin, ThreeMaterialLoader, TonemapPlugin, TransformControls, TransformControls2, TransformControlsGizmo, TransformControlsPlane, TriplanarUVMappingPlugin, TubeShapeGeometry, VJSONPresetGroup, VelocityBufferPlugin, VideoTextureLoader, ViewerApp, ViewerState, VignettePlugin, WatchHandsPlugin, WebGiViewerElement, WireframeGeometry2, ZipLoader, addBasePlugins, addBloomData, addDracoLoader, addGLTFExporter, addGLTFLoader, addLUTData, addRGBELoader, animateAsync, autoCenterObject3D, autoGPUInstanceMeshes, autoScaleObject3D, base64ToArrayBuffer, basicMaterialPropList, buildCSGMeshBSP, buildCSGMeshBVH, cRGBMToLinear, combineDofShader, computeAverageGeometryNormal, computeEigenVectors, computeGeometryCenter, computeGeometrySize, copyMaterialUserData, copyObject3DUserData, copyProps, createDiv, createRenderTargetKey, defaultPresets, deinterleaveGeometry, deserializeObject, diamondMaterialPropList, downloadBlob, envMapBackground, flattenUiConfig, generateUiConfig, generateUiFolder, getTexelDecoding, getUrlQueryParam, glsl, htmlToCanvas, iGeometryIgnoredUserData, iMaterialIgnoredUserData, imageDataToCanvas, imageToCanvas, khrMaterialsVariantsGLTF, makeSamplerUi, now, patchShaderEncodingSupport, physicalMaterialPropList, pivotToBBoxCenter, rotateDuplicatedMesh, serialize, serializeObject, setMeshGeometry, setMeshMaterial, setThreeRendererMode, setupIModel, setupModesUi, shaderReplaceString, standardMaterialPropList, svgToCanvas, texImageToCanvas, textureDataToImageData, textureToCanvas, timeout, toIndexedGeometry, uiButton, uiColor, uiDropdown, uiFolder, uiImage, uiInput, uiMonitor, uiSlider, uiToggle, uiVector。
- 第一批目标是先源码化底层核心，暂不切换页面运行时，避免破坏现有 bundle 加载。
## 机器可读输出
- `docs/DECOMPILE-MATRIX.json`：完整 WebGI-only export 覆盖矩阵。
- `docs/DECOMPILE-MISSING.md`：按优先级排序的缺口清单。
