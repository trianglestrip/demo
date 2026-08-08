# 04-DeepDive — 符号表（acorn AST 提取）

唯一类名 99，函数名 27（跨模块去重）。

## 模块符号

| 层 | 文件 | 类 | 函数(前6) |
|----|------|----|----------|
| unique | `unique/viewer-app.js` | ViewerApp | - |
| unique | `unique/add-base-plugins.js` | - | addBasePlugins |
| unique | `unique/diamond-plugin.js` | DiamondPlugin | - |
| unique | `unique/asset-manager-plugin.js` | AssetManagerPlugin | - |
| unique | `unique/ground-plugin.js` | GroundPlugin | - |
| unique | `unique/bloom-plugin.js` | BloomPlugin | - |
| unique | `unique/ssao-plugin.js` | SSAOPlugin | - |
| unique | `unique/ssr-plugin.js` | SSRPlugin | - |
| unique | `unique/gbuffer-plugin.js` | GBufferPlugin | - |
| unique | `unique/progressive-plugin.js` | ProgressivePlugin | - |
| unique | `unique/camera-view-plugin.js` | CameraViewPlugin | - |
| unique | `unique/plugin-base-class.js` | H, AViewerPlugin | makeFilter |
| unique | `unique/dropzone-plugin.js` | Dropzone, DropzonePlugin | legacySeparateMapSamplerUVFix |
| unique | `unique/combined-post-plugin.js` | CombinedPostPlugin | - |
| unique | `unique/picking-plugin.js` | PickingPlugin | - |
| unique | `unique/webgl-renderer-core.js` | - | createRenderTargetKey, autoGPUInstanceMeshes, makeObject3DUiConfig, makeHierarchyUi, makeGeometryUiConfig, setupIModel |
| unique | `unique/webgl-postprocessing-core.js` | ShaderPass, MaskPass, ClearMaskPass, EffectComposer, EffectComposer2, RenderPass | - |
| unique | `unique/shader-pass2.js` | ShaderPass2 | - |
| unique | `unique/generic-filter-plugin.js` | GenericFilterPlugin | - |
| unique | `unique/cube-normals-capture-helper.js` | CubeNormalsCaptureHelper | - |
| unique | `unique/diamond-material.js` | DiamondMaterial | - |
| unique | `unique/base-jewel-plugin.js` | BaseIJewel3DKeyPlugin | - |
| unique | `unique/gem-refraction-plugin.js` | GemRefractionPlugin | updateMapProps |
| unique | `unique/material-core.js` | MaterialExtender, AShaderMaterial2, ShaderMaterial2, ShaderMaterialEncodingSupport, MeshStandardMaterial2, MeshBasicMaterial2, AMaterialManager, MaterialManager | - |
| unique | `unique/gltf-material-extensions.js` | GLTFMaterialsUnlitExtension, GLTFMaterialsEmissiveStrengthExtension, GLTFMaterialsClearcoatExtension, GLTFMaterialsIridescenceExtension, GLTFMaterialsSheenExtension, GLTFMaterialsTransmissionExtension, GLTFMaterialsVolumeExtension, GLTFMaterialsIorExtension, GLTFMaterialsSpecularExtension, GLTFMaterialsBumpExtension, GLTFMaterialsAnisotropyExtension, GLTFMaterialsBumpMapExtension, GLTFMaterialsDisplacementMapExtension, GLTFMaterialsLightMapExtension, GLTFMaterialsAlphaMapExtension | - |
| unique | `unique/three-material-loader.js` | ThreeMaterialLoader | - |
| unique | `unique/extension-plugin-base.js` | GenericExtensionPlugin, MultiFilterPlugin | - |
| unique | `unique/depth-of-field-plugin.js` | DepthOfFieldPass, AddBlendPass, ProgressivePlugin, FrameFadePlugin, DepthOfFieldPlugin | - |
| unique | `unique/frame-fade-plugin.js` | FrameFadePlugin | - |
| unique | `unique/ssgi-plugin.js` | SSRTAOPass, SSGIPlugin | - |
| unique | `unique/normal-buffer-plugin.js` | NormalMaterial, NormalBufferPlugin | - |
| unique | `unique/velocity-buffer-plugin.js` | VelocityBufferPlugin | - |
| unique | `unique/temporal-aa-plugin.js` | TAAPass, TemporalAAPlugin | - |
| unique | `unique/gltf-material-extension-imports.js` | GLTFMaterialsThinFilmLayerExtensionImport, GLTFMaterialsCustomBumpMapExtensionImport, GLTFMaterialsAnisotropyExtensionImport, GLTFMaterialsFragmentClippingExtensionImport, GLTFMaterialsNoiseBumpMaterialExtensionImport, GLTFMaterialsVariantsExtensionImport, GLTFMaterialsSSBevelExtensionImport, GLTFMaterialsTriplanarMappingExtensionImport, GLTFMaterialsClearcoatTintExtensionImport, GLTFMaterialsGemInclusionsExtensionImport | - |
| unique | `unique/chromatic-aberration-plugin.js` | ChromaticAberrationPlugin | - |
| unique | `unique/filmic-grain-plugin.js` | FilmicGrainPlugin | - |
| unique | `unique/vignette-plugin.js` | VignettePlugin | - |
| unique | `unique/lut-plugin.js` | LUTPlugin | - |
| unique | `unique/thin-film-layer-plugin.js` | - | addThinFilmLayer |
| unique | `unique/noise-bump-material-plugin.js` | - | addNoiseBumpMaterial |
| unique | `unique/gltf-material-variants-plugin.js` | GLTFKHRMaterialVariantsPlugin | - |
| unique | `unique/ss-bevel-plugin.js` | SSBevelPlugin | - |
| unique | `unique/clearcoat-tint-plugin.js` | - | addClearcoatTint |
| unique | `unique/randomized-directional-light-plugin.js` | RandomizedDirectionalLightPlugin | - |
| unique | `unique/ktx2-load-plugin.js` | KTX2LoadPlugin | - |
| unique | `unique/debug-plugin.js` | DebugPlugin | - |
| unique | `unique/obj-mtl-load-plugin.js` | ObjMtlLoadPlugin | - |
| unique | `unique/fbx-load-plugin.js` | FBXLoadPlugin | - |
| unique | `unique/exr-load-plugin.js` | EXRLoadPlugin | - |
| unique | `unique/stl-load-plugin.js` | STLLoadPlugin | - |
| unique | `unique/gltf-meshopt-plugin.js` | GLTFMeshOptPlugin | - |
| unique | `unique/material-configurator-plugin.js` | MaterialConfiguratorBasePlugin, MaterialConfiguratorPlugin | - |
| unique | `unique/material-library-plugin.js` | MaterialLibraryPlugin | - |
| unique | `unique/core-viewer-app.js` | CoreViewerApp | - |
| unique | `unique/webgi-viewer-element.js` | WebGiViewerElement | - |
| unique | `unique/pmrem-generator-plugin.js` | PMREMGeneratorPlugin | - |
| unique | `unique/css3d-renderer-plugin.js` | CSS3DObject, CSS3DSprite, CSS3DRenderer | u, d, p, h, createIFrameCSS3DObject, computeAverageGeometryNormal |
| unique | `unique/object-rotation-plugin.js` | - | rotateDuplicatedMesh |
| unique | `unique/animation-camera-utility-plugins.js` | TransformAnimationPlugin | updateAttribute, updateIndices, updateUi |

## 顶层类清单

```
AMaterialManager
AShaderMaterial2
AViewerPlugin
AddBlendPass
AssetManagerPlugin
BaseIJewel3DKeyPlugin
BloomPlugin
CSS3DObject
CSS3DRenderer
CSS3DSprite
CameraViewPlugin
ChromaticAberrationPlugin
ClearMaskPass
CombinedPostPlugin
CoreViewerApp
CubeNormalsCaptureHelper
DebugPlugin
DepthOfFieldPass
DepthOfFieldPlugin
DiamondMaterial
DiamondPlugin
Dropzone
DropzonePlugin
EXRLoadPlugin
EffectComposer
EffectComposer2
FBXLoadPlugin
FilmicGrainPlugin
FrameFadePlugin
GBufferPlugin
GLTFKHRMaterialVariantsPlugin
GLTFMaterialsAlphaMapExtension
GLTFMaterialsAnisotropyExtension
GLTFMaterialsAnisotropyExtensionImport
GLTFMaterialsBumpExtension
GLTFMaterialsBumpMapExtension
GLTFMaterialsClearcoatExtension
GLTFMaterialsClearcoatTintExtensionImport
GLTFMaterialsCustomBumpMapExtensionImport
GLTFMaterialsDisplacementMapExtension
GLTFMaterialsEmissiveStrengthExtension
GLTFMaterialsFragmentClippingExtensionImport
GLTFMaterialsGemInclusionsExtensionImport
GLTFMaterialsIorExtension
GLTFMaterialsIridescenceExtension
GLTFMaterialsLightMapExtension
GLTFMaterialsNoiseBumpMaterialExtensionImport
GLTFMaterialsSSBevelExtensionImport
GLTFMaterialsSheenExtension
GLTFMaterialsSpecularExtension
GLTFMaterialsThinFilmLayerExtensionImport
GLTFMaterialsTransmissionExtension
GLTFMaterialsTriplanarMappingExtensionImport
GLTFMaterialsUnlitExtension
GLTFMaterialsVariantsExtensionImport
GLTFMaterialsVolumeExtension
GLTFMeshOptPlugin
GemRefractionPlugin
GenericExtensionPlugin
GenericFilterPlugin
GroundPlugin
H
KTX2LoadPlugin
LUTPlugin
MaskPass
MaterialConfiguratorBasePlugin
MaterialConfiguratorPlugin
MaterialExtender
MaterialLibraryPlugin
MaterialManager
MeshBasicMaterial2
MeshStandardMaterial2
MultiFilterPlugin
NormalBufferPlugin
NormalMaterial
ObjMtlLoadPlugin
PMREMGeneratorPlugin
PickingPlugin
ProgressivePlugin
RandomizedDirectionalLightPlugin
RenderPass
SSAOPlugin
SSBevelPlugin
SSGIPlugin
SSRPlugin
SSRTAOPass
STLLoadPlugin
ShaderMaterial2
ShaderMaterialEncodingSupport
ShaderPass
ShaderPass2
TAAPass
TemporalAAPlugin
ThreeMaterialLoader
TransformAnimationPlugin
VelocityBufferPlugin
ViewerApp
VignettePlugin
WebGiViewerElement
```
