# Jewel 渲染链路说明

本文档基于当前反编译后的 readable 切片整理，主要依据在 `vendor/readable/bundle/unique/` 下。运行时仍由 `src/webgi/public-api.js` 引入本机 `/runtime/webgi-bundle.mjs`，这些 readable 文件只作为理解和迁移依据。

## 关键文件

- `diamond-plugin.js`: 负责识别/转换 diamond 材质、准备几何 normal capture、注册 glTF 导入导出扩展。
- `diamond-material.js`: 真实钻石材质，继承 `three_module.ShaderMaterial`，使用自定义 `diamond_vert` / `diamond_frag`。
- `cube-normals-capture-helper.js`: 为每个钻石几何捕获 cube normal map，供钻石 shader 做多次折射/反射计算。
- `gem-refraction-plugin.js`: 宝石内含物和模糊折射 pass，使用额外 render target、mipmap blur、GBuffer 标记。
- `base-jewel-plugin.js`: iJewel 授权/水印基础插件，不直接参与 shader，但 `DiamondPlugin` 继承它。
- `webgl-renderer-core.js`: WebGI 的 `BaseRenderer`，管理 render pass、composer、临时 render target 和 blit。

## DiamondPlugin 做了什么

`DiamondPlugin` 是 jewel 渲染入口。它不是简单给模型换一个材质，而是对模型、几何、材质和导入导出流程都做处理。

- 在模型导入阶段扫描 `node.userData.gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION]`。
- 如果 mesh 带 diamond 扩展，调用 `prepareDiamondMesh` 预处理几何。
- 如果材质带 diamond 扩展，调用 `_convertToDiamondMaterial` 把原材质转成 `DiamondMaterial`。
- 注册 material template：`name: "diamond"`，`materialType: DiamondMaterial.TYPE`。
- 把 `DiamondMaterial.TypeSlug` 加到 `ThreeMaterialLoader.ext`。
- 把 `diamondMaterialGLTFExportExtension` 加到 glTF/glb exporter extensions。
- 监听 `materialChanged`，如果 diamond material 被应用到 mesh，会自动补 normal capture 和 env map。

代码依据：`diamond-plugin.js:53-76`、`diamond-plugin.js:178-213`、`diamond-plugin.js:233-290`。

## DiamondMaterial 的渲染模型

`DiamondMaterial` 继承 `three_module.ShaderMaterial`，不是继承 Three 的 `MeshPhysicalMaterial`。它使用独立的 vertex/fragment shader：

- `vertexShader: diamond_vert`
- `fragmentShader: diamond_frag`
- 默认双面渲染：`side: three_module.$EB`
- 默认 `RAY_BOUNCES: 5`
- 默认折射率 `refractiveIndex = 2.4`
- 默认色散 `dispersion = 0.012`
- 默认 `boostFactors = Vector3(.892, .892, .98595025)`
- 支持 `transmissionMode`、`transmissionSamplerMap`、`normalOffset`、`distanceOffset`、`colorCorrection`

`onBeforeRender` 每帧上传和当前 mesh/geometry 相关的 uniform：

- `screenSize` 来自 `renderer.baseRenderer.renderSize`。
- `inverseModelMatrix` 来自当前 object matrixWorld 的逆矩阵。
- `centerOffset`、`modelOffsetMatrix`、`modelOffsetMatrixInv`、`radius` 来自 `geometry.userData.normalsCaptureOffsets`。
- `normalsCaptureMap` 来自 `geometry.userData._normalsCaptureMap.texture`。
- `envMapRotation`、`envMapRotationQuat` 来自 diamond env map 和材质偏移。

代码依据：`diamond-material.js:9-44`、`diamond-material.js:57-136`。

## 几何 normal capture

钻石 shader 依赖一张按几何体预烘焙的 cube normal map。这个 map 不是模型自带贴图，而是 WebGI 在运行时用 `CubeNormalsCaptureHelper` 生成。

流程如下：

- `DiamondPlugin.prepareDiamondMesh` 计算几何的 `normalsCaptureOffsets`。
- `_computeOffsets` 会计算 bounding box center，并通过 `computeEigenVectors(geometry)` 得到 `offsetMatrix`。
- `CubeNormalsCaptureHelper.captureNormalMap` 创建 `WebGLCubeRenderTarget`。
- 创建临时 `CubeCamera`，把目标几何挂到专用 scene 的单个 mesh 上。
- 用 `NormalCaptureMaterial` 从六个方向渲染几何法线。
- 结果保存到 `geometry.userData._normalsCaptureMap`。
- 缓存 key 默认使用 `geometry.uuid`，也支持用户给的 `cacheKey`。
- geometry dispose 时会清理引用，context restored 时会重新 capture。

代码依据：`diamond-plugin.js:292-309`、`cube-normals-capture-helper.js:36-90`。

## 环境贴图策略

钻石渲染使用最多三张 env map：`envMap`、`envMap2`、`envMap3`。

- 如果 `forceSceneEnvMap` 为 false 且插件上设置了 `envMap`，直接使用插件的三张 env map。
- 否则使用 scene environment。
- 当存在 gem inclusion 材质时，会 clone scene environment，避免直接复用场景环境贴图状态。
- env map 会设置 `generateMipmaps = true`、`minFilter = LinearMipmapLinearFilter`、`needsUpdate = true`。
- 所有 `DiamondMaterial` 会被刷新 `material.envMaps = envMaps`。

代码依据：`diamond-plugin.js:11-31`、`diamond-plugin.js:33-53`。

## GemRefractionPlugin 做了什么

`GemRefractionPlugin` 主要服务于“有内含物的宝石/钻石”渲染。它不是直接替换 diamond shader，而是注册一个只兼容 diamond material 的 material extension，并增加额外 pass。

主要流程：

- 创建 `gemRefractionBuffer` render target。
- 创建 blur material，shader 内引用 `unpackGbuffer` 和 `blurrefraction`。
- 创建 `MipMapBlurPass`，把折射结果做多级 mip blur。
- 渲染时临时把相机切到 layer 6，只渲染带 inclusion 的 diamond mesh。
- 对 inclusion diamond 设置 `transmissionMode = 1`，渲染折射 buffer。
- blur 后把 mipmap blur target 的 texture 赋给 `material.refractionSamplerMap`。
- 然后把材质切到 `transmissionMode = 0`。
- 普通 diamond 或没有 inclusion 的 diamond 使用 `transmissionMode = 2`。

代码依据：`gem-refraction-plugin.js:192-266`。

## Inclusion 材质扩展

`GemRefractionPlugin` 的 material extension 只兼容 `isDiamondMaterial`。

它会给 diamond material 增加：

- `blurRadius`
- `screenSize`
- `scaleParams`
- `noiseParams`
- `tRoughnessMap`
- `tInclusionMap`
- `tIncRouhnessMap`
- `tBumpMap`
- `tInclusionNormalMap`
- `surfaceRoughness`
- `refractionSamplerMap`

同时按贴图是否存在动态设置 defines：

- `ROUGHNESS_MAP`
- `INCLUSION_MAP`
- `NORMAL_MAP`
- `INCLUSION_NORMAL_MAP`
- `INC_ROUGHNESS_MAP`

GBuffer 的 `w` 通道 bit 也会被标记：diamond material 设置一个 bit，非 diamond 设置另一个状态，供 blur/refraction shader 区分。

代码依据：`gem-refraction-plugin.js:327-330`、`gem-refraction-plugin.js:420-452`。

## 总体渲染顺序

当前 jewel 渲染可以理解为：

1. 模型导入后，AssetManager/MaterialManager 把普通 Three material 转成 WebGI material wrapper。
2. DiamondPlugin 扫描 glTF diamond 扩展或用户操作，把材质转成 `DiamondMaterial`。
3. DiamondPlugin 对 mesh geometry 做 offsets 计算和 cube normal capture。
4. DiamondPlugin 刷新 diamond env maps。
5. BaseRenderer/EffectComposer 执行 WebGI pass pipeline。
6. 如果有 gem inclusion，GemRefractionPlugin 先单独渲染 inclusion diamond 到 refraction buffer，并做 mip blur。
7. DiamondMaterial 正式渲染时读取 env maps、normal capture map、screen size、refraction sampler 和 geometry offsets。
8. 后续 WebGI pass 继续处理 GBuffer、bloom、tone map、SSAO/SSR/SSGI 等效果。

## 迁移时要保留的最小能力

如果后续要从 bundle 中迁出 jewel 渲染，不能只迁 `DiamondMaterial` shader。至少要同时迁出这些能力：

- diamond glTF extension import/export。
- MaterialManager 的 diamond template 注册。
- 普通材质到 diamond material 的转换逻辑。
- `geometry.userData.normalsCaptureOffsets` 计算。
- `geometry.userData._normalsCaptureMap` 生成、缓存、dispose、context restore。
- diamond env map 三槽位和 scene environment fallback。
- Gem inclusion material extension。
- gem refraction buffer 和 mipmap blur pass。
- GBuffer bit 标记逻辑。
- BaseRenderer 的 render target、temp target、blit、pass pipeline 支撑。
