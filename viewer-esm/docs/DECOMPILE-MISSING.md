# 反编译缺口清单

生成时间：2026-07-10T14:07:18.573Z

## 统计

- source-ready: 17
- readable-only: 76
- missing: 476

## 按优先级排序

| Priority | Kind | Status | Export | Action | Readable |
|---:|---|---|---|---|---|
| 1 | material | readable-only | `AMaterialManager` | promote-readable-to-source | `material-core.js` |
| 1 | material | readable-only | `DiamondMaterial` | promote-readable-to-source | `diamond-material.js` |
| 1 | material | missing | `FSShadowMaterial` | locate-anchor-or-implement |  |
| 1 | material | missing | `LineMaterial` | locate-anchor-or-implement |  |
| 1 | material | readable-only | `MaterialManager` | promote-readable-to-source | `material-core.js` |
| 1 | material | readable-only | `MeshBasicMaterial2` | promote-readable-to-source | `material-core.js` |
| 1 | material | readable-only | `MeshStandardMaterial2` | promote-readable-to-source | `material-core.js` |
| 1 | material | missing | `NormalCaptureMaterial` | locate-anchor-or-implement |  |
| 1 | rendering | missing | `base64ToArrayBuffer` | locate-anchor-or-implement |  |
| 1 | rendering | missing | `combineDofShader` | locate-anchor-or-implement |  |
| 1 | viewer-core | readable-only | `addBasePlugins` | promote-readable-to-source | `add-base-plugins.js` |
| 1 | viewer-core | readable-only | `CoreViewerApp` | promote-readable-to-source | `core-viewer-app.js` |
| 1 | viewer-core | readable-only | `ViewerApp` | promote-readable-to-source | `viewer-app.js` |
| 1 | viewer-core | readable-only | `WebGiViewerElement` | promote-readable-to-source | `webgi-viewer-element.js` |
| 2 | asset-io | missing | `addDracoLoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `addGLTFExporter` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `addGLTFLoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `addRGBELoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `AssetExporter` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `AssetImporter` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `BlobLoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `DataUrlLoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `DRACOLoader2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `EXRExporter2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `GLTFDracoExporter` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `GLTFExporter2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `GLTFLoader2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `GLTFWriter2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `Importer` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `MTLLoader2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `ObjectLoader2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `OBJLoader2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `Rhino3dmLoader2` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `SimpleJSONExporter` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `SimpleJSONLoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `SimpleTextExporter` | locate-anchor-or-implement |  |
| 2 | asset-io | readable-only | `ThreeMaterialLoader` | promote-readable-to-source | `three-material-loader.js` |
| 2 | asset-io | missing | `VideoTextureLoader` | locate-anchor-or-implement |  |
| 2 | asset-io | missing | `ZipLoader` | locate-anchor-or-implement |  |
| 2 | pass | readable-only | `AddBlendPass` | promote-readable-to-source | `depth-of-field-plugin.js` |
| 2 | pass | readable-only | `DepthOfFieldPass` | promote-readable-to-source | `depth-of-field-plugin.js` |
| 2 | pass | missing | `GenericBlendTexturePass` | locate-anchor-or-implement |  |
| 2 | pass | missing | `SSBevelPass` | locate-anchor-or-implement |  |
| 2 | plugin | readable-only | `DiamondPlugin` | promote-readable-to-source | `diamond-plugin.js` |
| 2 | plugin | readable-only | `GemRefractionPlugin` | promote-readable-to-source | `gem-refraction-plugin.js` |
| 2 | plugin | missing | `RainbowDiamondPlugin` | locate-anchor-or-implement |  |
| 2 | ui-preset | missing | `GemEnvironmentPresetGroup` | locate-anchor-or-implement |  |
| 3 | controls | missing | `CameraController` | locate-anchor-or-implement |  |
| 3 | controls | missing | `CameraView` | locate-anchor-or-implement |  |
| 3 | controls | missing | `DeviceOrientationControls2` | locate-anchor-or-implement |  |
| 3 | controls | missing | `FirstPersonControls2` | locate-anchor-or-implement |  |
| 3 | controls | missing | `GyroInputDevice` | locate-anchor-or-implement |  |
| 3 | controls | missing | `MouseInputDevice` | locate-anchor-or-implement |  |
| 3 | controls | missing | `OrbitControls2` | locate-anchor-or-implement |  |
| 3 | controls | missing | `OrbitControls3` | locate-anchor-or-implement |  |
| 3 | controls | missing | `PointerLockControls2` | locate-anchor-or-implement |  |
| 3 | controls | missing | `TransformControls` | locate-anchor-or-implement |  |
| 3 | controls | missing | `TransformControls2` | locate-anchor-or-implement |  |
| 3 | controls | missing | `TransformControlsGizmo` | locate-anchor-or-implement |  |
| 3 | controls | missing | `TransformControlsPlane` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `AAssetManagerProcessStatePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `ACameraControlsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `AnisotropyPlugin` | promote-readable-to-source | `anisotropy-plugin.js` |
| 3 | plugin | missing | `ARPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `AssetExporterPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `AssetManagerBasicPopupPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `AssetManagerLoadingBarPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `AssetManagerPlugin` | promote-readable-to-source | `asset-manager-plugin.js` |
| 3 | plugin | missing | `AWSClientPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `BaseGroundPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `BloomPlugin` | promote-readable-to-source | `bloom-plugin.js` |
| 3 | plugin | missing | `CameraUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `CameraViewControlPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `CameraViewPlugin` | promote-readable-to-source | `camera-view-plugin.js` |
| 3 | plugin | missing | `CannonPhysicsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `CanvasRecorderPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `CanvasSnipperPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `ChromaticAberrationPlugin` | promote-readable-to-source | `chromatic-aberration-plugin.js` |
| 3 | plugin | readable-only | `ClearcoatTintPlugin` | promote-readable-to-source | `clearcoat-tint-plugin.js` |
| 3 | plugin | readable-only | `CombinedPostPlugin` | promote-readable-to-source | `combined-post-plugin.js` |
| 3 | plugin | missing | `ContactShadowGroundPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `CSS3DRendererPlugin` | promote-readable-to-source | `css3d-renderer-plugin.js` |
| 3 | plugin | missing | `CustomAnimationHelperPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `CustomBumpMapPlugin` | promote-readable-to-source | `custom-bump-map-plugin.js` |
| 3 | plugin | readable-only | `DebugPlugin` | promote-readable-to-source | `debug-plugin.js` |
| 3 | plugin | readable-only | `DepthOfFieldPlugin` | promote-readable-to-source | `depth-of-field-plugin.js` |
| 3 | plugin | missing | `DeviceOrientationControlsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `DropzonePlugin` | promote-readable-to-source | `dropzone-plugin.js` |
| 3 | plugin | readable-only | `EXRLoadPlugin` | promote-readable-to-source | `exr-load-plugin.js` |
| 3 | plugin | missing | `ExtrasUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `FBXLoadPlugin` | promote-readable-to-source | `fbx-load-plugin.js` |
| 3 | plugin | missing | `FileTransferPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `FilmicGrainPlugin` | promote-readable-to-source | `filmic-grain-plugin.js` |
| 3 | plugin | missing | `FirstPersonControlsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `FragmentClippingExtensionPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `FrameFadePlugin` | promote-readable-to-source | `depth-of-field-plugin.js`<br>`frame-fade-plugin.js` |
| 3 | plugin | readable-only | `FullScreenPlugin` | promote-readable-to-source | `fullscreen-plugin.js` |
| 3 | plugin | missing | `GammaCorrectionPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `GBufferPlugin` | promote-readable-to-source | `gbuffer-plugin.js` |
| 3 | plugin | readable-only | `GenericFilterPlugin` | promote-readable-to-source | `generic-filter-plugin.js` |
| 3 | plugin | missing | `GeometryGeneratorPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `GLTFAnimationPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `GLTFDracoExportPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `GLTFKHRMaterialVariantsPlugin` | promote-readable-to-source | `gltf-material-variants-plugin.js` |
| 3 | plugin | readable-only | `GLTFMeshOptPlugin` | promote-readable-to-source | `gltf-meshopt-plugin.js` |
| 3 | plugin | missing | `GLTFSpecGlossinessConverterPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `GroundPlugin` | promote-readable-to-source | `ground-plugin.js` |
| 3 | plugin | readable-only | `HDRiGroundPlugin` | promote-readable-to-source | `hdri-ground-plugin.js` |
| 3 | plugin | missing | `HierarchyUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `InteractionPromptPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `KTX2LoadPlugin` | promote-readable-to-source | `ktx2-load-plugin.js` |
| 3 | plugin | missing | `KTXLoadPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `LayeredMaterialPlugin` | promote-readable-to-source | `layered-material-plugin.js` |
| 3 | plugin | missing | `LightsUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `LoadingScreenPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `LUTPlugin` | promote-readable-to-source | `lut-plugin.js` |
| 3 | plugin | readable-only | `MaterialConfiguratorBasePlugin` | promote-readable-to-source | `material-configurator-plugin.js` |
| 3 | plugin | readable-only | `MaterialConfiguratorPlugin` | promote-readable-to-source | `material-configurator-plugin.js` |
| 3 | plugin | missing | `MaterialLibraryBasePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `MaterialLibraryPlugin` | promote-readable-to-source | `material-library-plugin.js` |
| 3 | plugin | missing | `MaterialPresetPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `MeshOptSimplifyModifierPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `ModelStagePlugin` | promote-readable-to-source | `model-stage-plugin.js` |
| 3 | plugin | readable-only | `MultiFilterPlugin` | promote-readable-to-source | `extension-plugin-base.js` |
| 3 | plugin | readable-only | `NoiseBumpMaterialPlugin` | promote-readable-to-source | `noise-bump-material-plugin.js` |
| 3 | plugin | readable-only | `NormalBufferPlugin` | promote-readable-to-source | `normal-buffer-plugin.js` |
| 3 | plugin | missing | `Object3DWidgetsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `ObjectRotationPlugin` | promote-readable-to-source | `object-rotation-plugin.js` |
| 3 | plugin | readable-only | `ObjMtlLoadPlugin` | promote-readable-to-source | `obj-mtl-load-plugin.js` |
| 3 | plugin | missing | `OutlinePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `ParallaxCameraControllerPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `ParallaxMappingPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `PickingPlugin` | promote-readable-to-source | `picking-plugin.js` |
| 3 | plugin | readable-only | `PMREMGeneratorPlugin` | promote-readable-to-source | `pmrem-generator-plugin.js` |
| 3 | plugin | missing | `PointerLockControlsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `PopmotionPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `PosePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `PresetLibraryPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `ProgressivePlugin` | promote-readable-to-source | `depth-of-field-plugin.js`<br>`progressive-plugin.js` |
| 3 | plugin | readable-only | `RandomizedDirectionalLightPlugin` | promote-readable-to-source | `randomized-directional-light-plugin.js` |
| 3 | plugin | missing | `RendererUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `Rhino3dmLoadPlugin` | promote-readable-to-source | `rhino3dm-load-plugin.js` |
| 3 | plugin | missing | `SceneCamerasUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `SceneLoopPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `ScrollableCameraViewPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `ScrollableCameraViewPreviewPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `ShapeTubeExtrudePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `SimpleBackgroundEnvUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `SimpleTextPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `SimplifyModifierPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `SnowFallPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `SSAOPlugin` | promote-readable-to-source | `ssao-plugin.js` |
| 3 | plugin | readable-only | `SSBevelPlugin` | promote-readable-to-source | `ss-bevel-plugin.js` |
| 3 | plugin | readable-only | `SSGIPlugin` | promote-readable-to-source | `ssgi-plugin.js` |
| 3 | plugin | readable-only | `SSRPlugin` | promote-readable-to-source | `ssr-plugin.js` |
| 3 | plugin | readable-only | `STLLoadPlugin` | promote-readable-to-source | `stl-load-plugin.js` |
| 3 | plugin | missing | `SwitchNodeBasePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `SwitchNodePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `TemporalAAPlugin` | promote-readable-to-source | `temporal-aa-plugin.js` |
| 3 | plugin | readable-only | `ThinFilmLayerPlugin` | promote-readable-to-source | `thin-film-layer-plugin.js` |
| 3 | plugin | readable-only | `TonemapPlugin` | promote-readable-to-source | `tonemap-plugin.js` |
| 3 | plugin | missing | `TrackballControlsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `TransformAnimationPlugin` | promote-readable-to-source | `animation-camera-utility-plugins.js` |
| 3 | plugin | missing | `TransfrSharePlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `TriplanarUVMappingPlugin` | promote-readable-to-source | `triplanar-uv-mapping-plugin.js` |
| 3 | plugin | missing | `TweakpaneUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `VariationConfiguratorEditorUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `VariationConfiguratorGridUiPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `VariationConfiguratorPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | readable-only | `VelocityBufferPlugin` | promote-readable-to-source | `velocity-buffer-plugin.js` |
| 3 | plugin | readable-only | `VignettePlugin` | promote-readable-to-source | `vignette-plugin.js` |
| 3 | plugin | readable-only | `VirtualCamerasPlugin` | promote-readable-to-source | `animation-camera-utility-plugins.js` |
| 3 | plugin | missing | `WatchHandsPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `WaveGroundPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `WindowiseDialogPlugin` | locate-anchor-or-implement |  |
| 3 | plugin | missing | `XAtlasPlugin` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `buildCSGMeshBSP` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `buildCSGMeshBVH` | locate-anchor-or-implement |  |
| 4 | geometry-tools | readable-only | `computeAverageGeometryNormal` | promote-readable-to-source | `css3d-renderer-plugin.js` |
| 4 | geometry-tools | readable-only | `computeGeometryCenter` | promote-readable-to-source | `css3d-renderer-plugin.js` |
| 4 | geometry-tools | readable-only | `computeGeometrySize` | promote-readable-to-source | `css3d-renderer-plugin.js` |
| 4 | geometry-tools | missing | `CSGPluginBase` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `CSGPluginBSP` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `CSGPluginBVH` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `deinterleaveGeometry` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `iGeometryIgnoredUserData` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `LineGeometry` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `LineSegmentsGeometry` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `toIndexedGeometry` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `TubeShapeGeometry` | locate-anchor-or-implement |  |
| 4 | geometry-tools | missing | `WireframeGeometry2` | locate-anchor-or-implement |  |
| 4 | recording | missing | `ACanvasRecorder` | locate-anchor-or-implement |  |
| 4 | recording | missing | `CanvasMediaRecorder` | locate-anchor-or-implement |  |
| 4 | recording | missing | `CanvasRecorder` | locate-anchor-or-implement |  |
| 4 | recording | missing | `CanvasSnipper` | locate-anchor-or-implement |  |
| 4 | recording | missing | `FFMPEGRecorder` | locate-anchor-or-implement |  |
| 4 | recording | missing | `htmlToCanvas` | locate-anchor-or-implement |  |
| 4 | recording | missing | `imageDataToCanvas` | locate-anchor-or-implement |  |
| 4 | recording | missing | `ImageSequenceRecorder` | locate-anchor-or-implement |  |
| 4 | recording | missing | `imageToCanvas` | locate-anchor-or-implement |  |
| 4 | recording | missing | `svgToCanvas` | locate-anchor-or-implement |  |
| 4 | recording | missing | `texImageToCanvas` | locate-anchor-or-implement |  |
| 4 | recording | missing | `textureToCanvas` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `BackgroundPresetGroup` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `BoxSelectionWidget` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `defaultPresets` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `EnvironmentPresetGroup` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `flattenUiConfig` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `generateUiConfig` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `generateUiFolder` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `makeSamplerUi` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `MaterialLibPresetGroupPresetGroup` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `ModelStagePresetGroup` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `PluginPresetGroup` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `PresetGroup` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `SelectionWidget` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `setupModesUi` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `SimpleViewerUi` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `SphereSelectionWidget` | locate-anchor-or-implement |  |
| 4 | ui-preset | missing | `VJSONPresetGroup` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncCompress` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncDecompress` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncDeflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncGunzip` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncGzip` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncInflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncUnzipInflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `AsyncZipDeflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Compress` | locate-anchor-or-implement |  |
| 5 | compression | missing | `DecodeUTF8` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Decompress` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Deflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `EncodeUTF8` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Gunzip` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Gzip` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Inflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `UnzipInflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `Zip` | locate-anchor-or-implement |  |
| 5 | compression | missing | `ZipDeflate` | locate-anchor-or-implement |  |
| 5 | compression | missing | `ZipPassThrough` | locate-anchor-or-implement |  |
| 5 | utility | missing | `absMax` | locate-anchor-or-implement |  |
| 5 | utility | readable-only | `addBloomData` | promote-readable-to-source | `bloom-plugin.js` |
| 5 | utility | missing | `addEditorPlugins` | locate-anchor-or-implement |  |
| 5 | utility | missing | `addLUTData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `addSSBevel` | locate-anchor-or-implement |  |
| 5 | utility | missing | `aesGcmDecrypt` | locate-anchor-or-implement |  |
| 5 | utility | missing | `aesGcmEncrypt` | locate-anchor-or-implement |  |
| 5 | utility | missing | `afterMain` | locate-anchor-or-implement |  |
| 5 | utility | missing | `afterRead` | locate-anchor-or-implement |  |
| 5 | utility | missing | `afterWrite` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ALL_WEBGI_EXTENSIONS` | locate-anchor-or-implement |  |
| 5 | utility | missing | `AmbientLight2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `angle` | locate-anchor-or-implement |  |
| 5 | utility | missing | `animate` | locate-anchor-or-implement |  |
| 5 | utility | missing | `animateAsync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `animateObject` | locate-anchor-or-implement |  |
| 5 | utility | missing | `animateSet` | locate-anchor-or-implement |  |
| 5 | utility | missing | `animateTarget` | locate-anchor-or-implement |  |
| 5 | utility | missing | `anticipate` | locate-anchor-or-implement |  |
| 5 | utility | missing | `applyOffset` | locate-anchor-or-implement |  |
| 5 | utility | missing | `applyStyles` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ARPlacementBox` | locate-anchor-or-implement |  |
| 5 | utility | missing | `arrayBufferToBase64` | locate-anchor-or-implement |  |
| 5 | utility | missing | `arrow` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ARTouchInputHelper` | locate-anchor-or-implement |  |
| 5 | utility | missing | `AsyncUnzlib` | locate-anchor-or-implement |  |
| 5 | utility | missing | `AsyncZlib` | locate-anchor-or-implement |  |
| 5 | utility | missing | `attract` | locate-anchor-or-implement |  |
| 5 | utility | missing | `attractExpo` | locate-anchor-or-implement |  |
| 5 | utility | missing | `auto` | locate-anchor-or-implement |  |
| 5 | utility | missing | `autoCenterObject3D` | locate-anchor-or-implement |  |
| 5 | utility | missing | `autoScaleObject3D` | locate-anchor-or-implement |  |
| 5 | utility | missing | `backIn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `backInOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `backOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `basePlacements` | locate-anchor-or-implement |  |
| 5 | utility | missing | `basicMaterialPropList` | locate-anchor-or-implement |  |
| 5 | utility | missing | `beforeMain` | locate-anchor-or-implement |  |
| 5 | utility | missing | `beforeRead` | locate-anchor-or-implement |  |
| 5 | utility | missing | `beforeWrite` | locate-anchor-or-implement |  |
| 5 | utility | missing | `BeringRingAnimation` | locate-anchor-or-implement |  |
| 5 | utility | missing | `blobToDataURL` | locate-anchor-or-implement |  |
| 5 | utility | missing | `bottom` | locate-anchor-or-implement |  |
| 5 | utility | missing | `bounceIn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `bounceInOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `bounceOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Box3B` | locate-anchor-or-implement |  |
| 5 | utility | missing | `circIn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `circInOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `circOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `clamp` | locate-anchor-or-implement |  |
| 5 | utility | missing | `cLinearToRGBM` | locate-anchor-or-implement |  |
| 5 | utility | missing | `clippingParents` | locate-anchor-or-implement |  |
| 5 | utility | missing | `colorToDataUrl` | locate-anchor-or-implement |  |
| 5 | utility | missing | `compress` | locate-anchor-or-implement |  |
| 5 | utility | missing | `compressSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `computeEigenVectors` | locate-anchor-or-implement |  |
| 5 | utility | missing | `computeMikkTSpaceTangents` | locate-anchor-or-implement |  |
| 5 | utility | missing | `computeMorphedAttributes` | locate-anchor-or-implement |  |
| 5 | utility | missing | `computeOffsetMatrix` | locate-anchor-or-implement |  |
| 5 | utility | missing | `computeScreenSpaceBoundingBox` | locate-anchor-or-implement |  |
| 5 | utility | missing | `computeStyles` | locate-anchor-or-implement |  |
| 5 | utility | missing | `copyMaterialUserData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `copyObject3DUserData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `copyProps` | locate-anchor-or-implement |  |
| 5 | utility | missing | `copyTextureUserData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `CoreEditorApp` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createAnticipate` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createAttractor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createBackIn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createDiv` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createExpoIn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createGenericExtensionClass` | locate-anchor-or-implement |  |
| 5 | utility | readable-only | `createIFrameCSS3DObject` | promote-readable-to-source | `css3d-renderer-plugin.js` |
| 5 | utility | missing | `createImage` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createPopper` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createPopperBase` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createPopperLite` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createScriptFromURL` | locate-anchor-or-implement |  |
| 5 | utility | missing | `createStyles` | locate-anchor-or-implement |  |
| 5 | utility | missing | `cRGBMToLinear` | locate-anchor-or-implement |  |
| 5 | utility | missing | `csgOperations` | locate-anchor-or-implement |  |
| 5 | utility | missing | `css` | locate-anchor-or-implement |  |
| 5 | utility | readable-only | `CubeNormalsCaptureHelper` | promote-readable-to-source | `cube-normals-capture-helper.js` |
| 5 | utility | missing | `cubicBezier` | locate-anchor-or-implement |  |
| 5 | utility | missing | `CustomAnimationHelper` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Damper` | locate-anchor-or-implement |  |
| 5 | utility | missing | `dataTextureFromColor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `dataTextureFromVec4` | locate-anchor-or-implement |  |
| 5 | utility | missing | `decay` | locate-anchor-or-implement |  |
| 5 | utility | missing | `decompress` | locate-anchor-or-implement |  |
| 5 | utility | missing | `decompressSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `deepAccessObject` | locate-anchor-or-implement |  |
| 5 | utility | missing | `deepCloneAttribute` | locate-anchor-or-implement |  |
| 5 | utility | missing | `deflate` | locate-anchor-or-implement |  |
| 5 | utility | missing | `deflateSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `degreesToRadians` | locate-anchor-or-implement |  |
| 5 | utility | missing | `deinterleaveAttribute` | locate-anchor-or-implement |  |
| 5 | utility | missing | `deserializers` | locate-anchor-or-implement |  |
| 5 | utility | missing | `detectOverflow` | locate-anchor-or-implement |  |
| 5 | utility | missing | `diamondMaterialPropList` | locate-anchor-or-implement |  |
| 5 | utility | missing | `DirectionalLight2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `distance` | locate-anchor-or-implement |  |
| 5 | utility | missing | `downloadBlob` | locate-anchor-or-implement |  |
| 5 | utility | missing | `downloadFile` | locate-anchor-or-implement |  |
| 5 | utility | readable-only | `Dropzone` | promote-readable-to-source | `dropzone-plugin.js` |
| 5 | utility | missing | `easeIn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `easeInOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `easeOut` | locate-anchor-or-implement |  |
| 5 | utility | missing | `EasingFunctions` | locate-anchor-or-implement |  |
| 5 | utility | missing | `EllipseCurve3D` | locate-anchor-or-implement |  |
| 5 | utility | missing | `embedUrlRefs` | locate-anchor-or-implement |  |
| 5 | utility | missing | `EncoderMethod` | locate-anchor-or-implement |  |
| 5 | utility | missing | `end` | locate-anchor-or-implement |  |
| 5 | utility | missing | `envMapBackground` | locate-anchor-or-implement |  |
| 5 | utility | missing | `escapeRegExp` | locate-anchor-or-implement |  |
| 5 | utility | missing | `estimateBytesUsed` | locate-anchor-or-implement |  |
| 5 | utility | missing | `eventListeners` | locate-anchor-or-implement |  |
| 5 | utility | missing | `extractAnimationKey` | locate-anchor-or-implement |  |
| 5 | utility | missing | `flip` | locate-anchor-or-implement |  |
| 5 | utility | missing | `fontFormatExtensionMap` | locate-anchor-or-implement |  |
| 5 | utility | missing | `FragmentClippingMode` | locate-anchor-or-implement |  |
| 5 | utility | missing | `GammaCorrectionExtension` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getFileHandle` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getFilenameFromPath` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getKeyByValue` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getNewFileHandle` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getOrCall` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getPropertyDescriptor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getTexelDecoding` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getTexelDecodingFunction` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getTypedArray` | locate-anchor-or-implement |  |
| 5 | utility | missing | `getUrlQueryParam` | locate-anchor-or-implement |  |
| 5 | utility | missing | `glbEncryptionPreparser` | locate-anchor-or-implement |  |
| 5 | utility | missing | `glsl` | locate-anchor-or-implement |  |
| 5 | utility | missing | `gltfExporterMaterialsVariantsExtensionExport` | locate-anchor-or-implement |  |
| 5 | utility | missing | `GLTFExporterMaterialsVariantsExtensionExport` | locate-anchor-or-implement |  |
| 5 | utility | readable-only | `GLTFMaterialsVariantsExtensionImport` | promote-readable-to-source | `gltf-material-extension-imports.js` |
| 5 | utility | missing | `gunzip` | locate-anchor-or-implement |  |
| 5 | utility | missing | `gunzipSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `gzip` | locate-anchor-or-implement |  |
| 5 | utility | missing | `gzipSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `hide` | locate-anchor-or-implement |  |
| 5 | utility | missing | `html` | locate-anchor-or-implement |  |
| 5 | utility | missing | `htmlToPng` | locate-anchor-or-implement |  |
| 5 | utility | missing | `htmlToSvg` | locate-anchor-or-implement |  |
| 5 | utility | missing | `imageBitmapToBase64` | locate-anchor-or-implement |  |
| 5 | utility | missing | `imageUrlToImageData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `iMaterialIgnoredUserData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `iModelIgnoredUserData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `includesAll` | locate-anchor-or-implement |  |
| 5 | utility | missing | `inertia` | locate-anchor-or-implement |  |
| 5 | utility | missing | `inflate` | locate-anchor-or-implement |  |
| 5 | utility | missing | `inflateSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `interleaveAttributes` | locate-anchor-or-implement |  |
| 5 | utility | missing | `interpolate` | locate-anchor-or-implement |  |
| 5 | utility | missing | `isPoint` | locate-anchor-or-implement |  |
| 5 | utility | missing | `isPoint3D` | locate-anchor-or-implement |  |
| 5 | utility | missing | `isPropertyWritable` | locate-anchor-or-implement |  |
| 5 | utility | missing | `iTextureIgnoredUserData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `keyframes` | locate-anchor-or-implement |  |
| 5 | utility | missing | `KHR_TEXTURE_BASISU` | locate-anchor-or-implement |  |
| 5 | utility | missing | `khrMaterialsVariantsGLTF` | locate-anchor-or-implement |  |
| 5 | utility | missing | `left` | locate-anchor-or-implement |  |
| 5 | utility | missing | `lerpAngle` | locate-anchor-or-implement |  |
| 5 | utility | missing | `lerpAngle2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Line2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `linear` | locate-anchor-or-implement |  |
| 5 | utility | missing | `LineSegments2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `longestCommonPrefix` | locate-anchor-or-implement |  |
| 5 | utility | missing | `main` | locate-anchor-or-implement |  |
| 5 | utility | missing | `makeColorSvg` | locate-anchor-or-implement |  |
| 5 | utility | missing | `makeColorSvgCircle` | locate-anchor-or-implement |  |
| 5 | utility | missing | `makeSetterFor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `makeTextSvg` | locate-anchor-or-implement |  |
| 5 | utility | missing | `matDefine` | locate-anchor-or-implement |  |
| 5 | utility | missing | `MaterialPreviewGenerator` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mergeAttributes` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mergeBufferAttributes` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mergeBufferGeometries` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mergeGeometries` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mergeGroups` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mergeVertices` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mirrorEasing` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mix` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mixColor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mixComplex` | locate-anchor-or-implement |  |
| 5 | utility | missing | `mobileAndTabletCheck` | locate-anchor-or-implement |  |
| 5 | utility | missing | `modifierPhases` | locate-anchor-or-implement |  |
| 5 | utility | missing | `now` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Object3DModel` | locate-anchor-or-implement |  |
| 5 | utility | missing | `objectHasOwn` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ObjectPicker` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ObjectProcessorMap` | locate-anchor-or-implement |  |
| 5 | utility | missing | `offset` | locate-anchor-or-implement |  |
| 5 | utility | missing | `onChange` | locate-anchor-or-implement |  |
| 5 | utility | missing | `onChange2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `onChange3` | locate-anchor-or-implement |  |
| 5 | utility | missing | `parseFileExtension` | locate-anchor-or-implement |  |
| 5 | utility | missing | `patchShaderEncodingSupport` | locate-anchor-or-implement |  |
| 5 | utility | missing | `pathJoin` | locate-anchor-or-implement |  |
| 5 | utility | missing | `physicalMaterialPropList` | locate-anchor-or-implement |  |
| 5 | utility | missing | `pipe` | locate-anchor-or-implement |  |
| 5 | utility | missing | `pivotToBBoxCenter` | locate-anchor-or-implement |  |
| 5 | utility | missing | `pivotToPoint` | locate-anchor-or-implement |  |
| 5 | utility | missing | `placements` | locate-anchor-or-implement |  |
| 5 | utility | missing | `pointFromVector` | locate-anchor-or-implement |  |
| 5 | utility | missing | `PointLight2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `popper` | locate-anchor-or-implement |  |
| 5 | utility | missing | `popperGenerator` | locate-anchor-or-implement |  |
| 5 | utility | missing | `popperOffsets` | locate-anchor-or-implement |  |
| 5 | utility | missing | `prettyScrollbar` | locate-anchor-or-implement |  |
| 5 | utility | missing | `preventOverflow` | locate-anchor-or-implement |  |
| 5 | utility | missing | `processViewer` | locate-anchor-or-implement |  |
| 5 | utility | missing | `progress` | locate-anchor-or-implement |  |
| 5 | utility | missing | `radiansToDegrees` | locate-anchor-or-implement |  |
| 5 | utility | missing | `RandomizedDirectionalLight` | locate-anchor-or-implement |  |
| 5 | utility | missing | `read` | locate-anchor-or-implement |  |
| 5 | utility | missing | `readFile` | locate-anchor-or-implement |  |
| 5 | utility | missing | `reference` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Reflector2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `remoteWorkerURL` | locate-anchor-or-implement |  |
| 5 | utility | missing | `removeDuplicateGeometries` | locate-anchor-or-implement |  |
| 5 | utility | missing | `replaceAll` | locate-anchor-or-implement |  |
| 5 | utility | missing | `reverseEasing` | locate-anchor-or-implement |  |
| 5 | utility | missing | `RGBM16ColorSpace_` | locate-anchor-or-implement |  |
| 5 | utility | missing | `right` | locate-anchor-or-implement |  |
| 5 | utility | missing | `RootScene` | locate-anchor-or-implement |  |
| 5 | utility | readable-only | `rotateDuplicatedMesh` | promote-readable-to-source | `object-rotation-plugin.js` |
| 5 | utility | missing | `safeSetProperty` | locate-anchor-or-implement |  |
| 5 | utility | missing | `serializable` | locate-anchor-or-implement |  |
| 5 | utility | missing | `serialize` | locate-anchor-or-implement |  |
| 5 | utility | missing | `serializers` | locate-anchor-or-implement |  |
| 5 | utility | missing | `serializeTextureInExtras` | locate-anchor-or-implement |  |
| 5 | utility | missing | `setupCoreWebGiViewer` | locate-anchor-or-implement |  |
| 5 | utility | missing | `setupModesStyles` | locate-anchor-or-implement |  |
| 5 | utility | missing | `setupObject3dModel` | locate-anchor-or-implement |  |
| 5 | utility | missing | `setupSandboxWebGiEditor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `setUrlQueryParam` | locate-anchor-or-implement |  |
| 5 | utility | missing | `shaderReplaceString` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ShadowMapBaker` | locate-anchor-or-implement |  |
| 5 | utility | missing | `sign2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `SimpleAssetList` | locate-anchor-or-implement |  |
| 5 | utility | missing | `SimpleDataSource` | locate-anchor-or-implement |  |
| 5 | utility | missing | `slerp` | locate-anchor-or-implement |  |
| 5 | utility | missing | `smooth` | locate-anchor-or-implement |  |
| 5 | utility | missing | `smoothFrame` | locate-anchor-or-implement |  |
| 5 | utility | missing | `snap` | locate-anchor-or-implement |  |
| 5 | utility | missing | `snapObject` | locate-anchor-or-implement |  |
| 5 | utility | missing | `sphericalFromObject` | locate-anchor-or-implement |  |
| 5 | utility | missing | `SpotLight2` | locate-anchor-or-implement |  |
| 5 | utility | missing | `spring` | locate-anchor-or-implement |  |
| 5 | utility | missing | `SSContactShadows` | locate-anchor-or-implement |  |
| 5 | utility | missing | `standardMaterialPropList` | locate-anchor-or-implement |  |
| 5 | utility | missing | `start` | locate-anchor-or-implement |  |
| 5 | utility | missing | `steps` | locate-anchor-or-implement |  |
| 5 | utility | missing | `strFromU8` | locate-anchor-or-implement |  |
| 5 | utility | missing | `strToU8` | locate-anchor-or-implement |  |
| 5 | utility | missing | `supportsRequestStreams` | locate-anchor-or-implement |  |
| 5 | utility | missing | `svgToPng` | locate-anchor-or-implement |  |
| 5 | utility | missing | `svgUrl` | locate-anchor-or-implement |  |
| 5 | utility | missing | `TextSVGOptions` | locate-anchor-or-implement |  |
| 5 | utility | missing | `textureDataToImageData` | locate-anchor-or-implement |  |
| 5 | utility | missing | `textureToDataUrl` | locate-anchor-or-implement |  |
| 5 | utility | missing | `timeout` | locate-anchor-or-implement |  |
| 5 | utility | missing | `toCreasedNormals` | locate-anchor-or-implement |  |
| 5 | utility | missing | `toDecimal` | locate-anchor-or-implement |  |
| 5 | utility | missing | `top` | locate-anchor-or-implement |  |
| 5 | utility | missing | `toTitleCase` | locate-anchor-or-implement |  |
| 5 | utility | missing | `TweakpaneWrapper` | locate-anchor-or-implement |  |
| 5 | utility | missing | `UChartOptions` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiButton` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiColor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiConfig` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiDropdown` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiFolder` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiImage` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiInput` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiMonitor` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiPanel` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiSlider` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiToggle` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uiVector` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Uncharted2Tonemapping` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uniform` | locate-anchor-or-implement |  |
| 5 | utility | missing | `unzip` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Unzip` | locate-anchor-or-implement |  |
| 5 | utility | missing | `UnzipPassThrough` | locate-anchor-or-implement |  |
| 5 | utility | missing | `unzipSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `unzlib` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Unzlib` | locate-anchor-or-implement |  |
| 5 | utility | missing | `unzlibSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `UPackOptions` | locate-anchor-or-implement |  |
| 5 | utility | missing | `uploadFile` | locate-anchor-or-implement |  |
| 5 | utility | missing | `variationPlacements` | locate-anchor-or-implement |  |
| 5 | utility | missing | `velocityPerFrame` | locate-anchor-or-implement |  |
| 5 | utility | missing | `velocityPerSecond` | locate-anchor-or-implement |  |
| 5 | utility | missing | `verifyPermission` | locate-anchor-or-implement |  |
| 5 | utility | missing | `ViewerState` | locate-anchor-or-implement |  |
| 5 | utility | missing | `viewport` | locate-anchor-or-implement |  |
| 5 | utility | missing | `vLinearToRGBM` | locate-anchor-or-implement |  |
| 5 | utility | missing | `vRGBMToLinear` | locate-anchor-or-implement |  |
| 5 | utility | missing | `VRPluginBasic` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Wireframe` | locate-anchor-or-implement |  |
| 5 | utility | missing | `wrap` | locate-anchor-or-implement |  |
| 5 | utility | missing | `write` | locate-anchor-or-implement |  |
| 5 | utility | missing | `writeFile` | locate-anchor-or-implement |  |
| 5 | utility | missing | `zip` | locate-anchor-or-implement |  |
| 5 | utility | missing | `zipSync` | locate-anchor-or-implement |  |
| 5 | utility | missing | `zlib` | locate-anchor-or-implement |  |
| 5 | utility | missing | `Zlib` | locate-anchor-or-implement |  |
| 5 | utility | missing | `zlibSync` | locate-anchor-or-implement |  |

