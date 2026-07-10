# WebGI 对 Three.js 的扩展和改动说明

本文档说明当前 WebGI bundle 在 Three.js 之上做了哪些扩展、包装和运行时 patch。这里的“改动”不等同于直接修改外部 npm `three` 源码；当前 bundle 内部包含 `three_module`，WebGI 主要通过继承、wrapper、shader patch、manager 和 loader/exporter 扩展 Three 行为。

## 总结

当前可见的改动类型有：

- 内置并重导出一份 Three.js，反编译中称为 `three_module`。
- 用 `BaseRenderer` 包装 `three_module.WebGLRenderer`。
- 给 WebGLRenderer 实例挂 `baseRenderer` 引用。
- 用 WebGI 的 pass/composer pipeline 替代直接 `renderer.render(scene, camera)` 的主流程。
- 新增 `MeshStandardMaterial2`、`MeshBasicMaterial2`、`ShaderMaterial2`、`DiamondMaterial` 等 Three material 派生类。
- 通过 `onBeforeCompile` 和 `MaterialExtender` 动态改 Three shader。
- 直接 patch `three_module.ShaderLib` / `three_module.ShaderChunk` 的部分 shader 字符串。
- 用 `MaterialManager` 接管材质创建、复制、序列化、生命周期和 texture 引用。
- 用自定义 loader 把 Three 标准材质 JSON 转成 WebGI material。
- 给 glTF importer/exporter 注册 WebGI/iJewel 扩展。
- 扩展 Three 的 `Cache` 行为，支持异步缓存和 storage。

## Renderer 层扩展

`BaseRenderer` 是 WebGI 对 Three `WebGLRenderer` 的核心包装。

它创建 renderer 时使用：

- `antialias: false`
- `alpha: true` 默认
- `premultipliedAlpha: true`
- `preserveDrawingBuffer: true`
- `powerPreference: "high-performance"`

创建后立刻做这些状态设置：

- `this._renderer.baseRenderer = this`
- `this._renderer.setAnimationLoop(this._animationLoop)`
- `this._context = this._renderer.getContext()`
- `this._isWebGL2 = this._renderer.capabilities.isWebGL2`
- WebGL1 会打印不再支持的错误。
- `toneMapping` 初始化为 `NoBlending` 对应的混淆符号。
- `toneMappingExposure = 1`
- `outputColorSpace = NoColorSpace`
- `shadowMap.enabled = true`
- `shadowMap.type = PCFShadowMap`
- `shadowMap.autoUpdate = false`

代码依据：`webgl-renderer-core.js:119-164`。

## Render pass / composer pipeline

WebGI 不直接让业务反复调用 Three renderer，而是让插件注册 pass：

- `registerPass(pass)` / `unregisterPass(pass)` 管理 pass 列表。
- `refreshPipeline()` 根据 `before`、`after`、`required` 做拓扑排序。
- `refreshPasses()` 把排序后的 pass 塞进 WebGI 的 `EffectComposer2`。
- `render()` 调用 composer render，并维护 `frameCount`、`totalFrameCount`、`dirty`。

这会影响所有 Three 渲染行为：postprocess、GBuffer、SSR、SSAO、bloom、tone map、gem refraction 都是 pass pipeline 的一部分。

代码依据：`webgl-renderer-core.js:38-85`、`webgl-renderer-core.js:106-118`、`webgl-renderer-core.js:248-275`。

## Render target / blit 扩展

WebGI 在 renderer wrapper 上增加了 render target 管理能力：

- `createTarget`
- `createTargetCustom`
- `trackTarget`
- `disposeTarget`
- `getTempTarget`
- `releaseTempTarget`
- `blit`
- `clearColor`

`blit` 会临时保存 viewport、autoClear、当前 render target，然后用 composer copy pass 执行一次受控渲染。它还调用 `setThreeRendererMode` 临时切换 renderer mode，例如关闭 shadow/background/transmission 等子阶段。

这类能力被大量插件依赖，例如 bloom、DOF、gem refraction、normal buffer、GBuffer、SSAO/SSR/SSGI。

代码依据：`webgl-renderer-core.js:184-217`。

## 材质体系改动

WebGI 没有直接使用 Three 的 `MeshPhysicalMaterial` / `MeshBasicMaterial`，而是封装成带 asset、UI、序列化和 extension 能力的材质类。

主要类：

- `AShaderMaterial2 extends three_module.ShaderMaterial`
- `ShaderMaterial2 extends AShaderMaterial2`
- `ShaderMaterialEncodingSupport extends ShaderMaterial2`
- `MeshStandardMaterial2 extends three_module.MeshPhysicalMaterial`
- `MeshBasicMaterial2 extends three_module.MeshBasicMaterial`
- `DiamondMaterial extends three_module.ShaderMaterial`

这些材质通常新增：

- `typeSlug`
- `assetType = "material"`
- `materialObject = this`
- `extraUniformsToUpload`
- `setDirty()`
- `userData.setDirty` 兼容入口
- `materialExtensions`
- `registerMaterialExtensions()` / `unregisterMaterialExtensions()`
- `uiConfig`
- 自定义 `toJSON` / `fromJSON` / `copyProps`

代码依据：`material-core.js:72-127`、`material-core.js:187-213`、`material-core.js:796-822`、`diamond-material.js:9-163`。

## MaterialExtender shader patch 机制

`MaterialExtender` 是 WebGI 修改 Three shader 的核心机制。

每个 material extension 可以提供：

- `parsFragmentSnippet`
- `parsVertexSnippet`
- `extraUniforms`
- `extraDefines`
- `shaderExtender(shader, material, renderer)`
- `customCacheKey`
- `computeCacheKey(material)`
- `isCompatible(material)`
- `onRegister`
- `onAddToMesh`
- `onRemoveFromMesh`
- `onMaterialUpdate`

应用时会：

- 把 fragment/vertex snippet 插到 shader 的 `void main` 前。
- 合并 `extraUniforms` 到 shader uniforms。
- 合并或更新 material defines。
- 调用 extension 自己的 `shaderExtender` 继续替换 shader 字符串。
- 把 extension cache key 拼到 `customProgramCacheKey()`，避免 Three 复用错误 program。

代码依据：`material-core.js:9-70`。

## MeshStandardMaterial2 对 Three shader 的改动

`MeshStandardMaterial2` 使用 `onBeforeCompile` 在 Three 原 shader 中插入 marker：

- vertex shader 在 `#include <uv_vertex>` 前插入 `#glMarker mainStart`。
- fragment shader 在 `vec3 totalDiffuse = ` 前插入 `#glMarker afterModulation`。
- fragment shader 在 `#include <aomap_fragment>` 前插入 `#glMarker beforeModulation`。
- fragment shader 在 `#include <lights_physical_fragment>` 前插入 `#glMarker beforeAccumulation`。
- fragment shader 在 `#include <clipping_planes_fragment>` 前插入 `#glMarker mainStart`。

之后 `MaterialExtender.ApplyMaterialExtensions` 可以用这些 marker 或 include 点插入扩展代码。最后 marker 被替换成注释。

它还增加 `INVERSE_ALPHAMAP` define，并在 `onBeforeRender` 里处理：

- scene-level `envMapIntensity` 覆盖材质 env map intensity。
- `fixedEnvMapDirection` 对应 `FIX_ENV_DIRECTION` define。
- dispatch `beforeRender` / `afterRender` 事件给 extension。

代码依据：`material-core.js:699-752`。

## ShaderMaterial2 / DiamondMaterial 的 shader 改动

`ShaderMaterial2` 和 `DiamondMaterial` 也接入了相同的 extension 机制：

- `onBeforeCompile` 调用 `MaterialExtender.ApplyMaterialExtensions`。
- dispatch `beforeCompile` 事件。
- `customProgramCacheKey` 拼接 extension cache key。
- `onBeforeRender` / `onAfterRender` dispatch 材质生命周期事件。

`DiamondMaterial` 额外使用完全自定义 shader，不走 Three 的 physical material shader。

代码依据：`material-core.js:88-126`、`diamond-material.js:142-154`。

## 直接 patch ShaderLib / ShaderChunk

除了 `onBeforeCompile`，部分插件会直接改 Three 的 shader 库字符串。

已确认例子：

- `hdri-ground-plugin.js` 修改 `three_module.ShaderLib.backgroundCube.fragmentShader`。
- `anisotropy-plugin.js` 读取并替换 `three_module.ShaderChunk.lights_physical_pars_fragment`、`lights_fragment_begin`、`normal_fragment_begin`、`lights_fragment_maps` 等。
- `layered-material-plugin.js` 替换 `three_module.ShaderChunk.lights_physical_fragment` 等。
- `gbuffer-plugin.js` 使用 `three_module.ShaderChunk.common`、`bumpmap`、`normalmap`、`displacementmap` 组装 GBuffer shader。

这种做法意味着 WebGI 对 Three shader chunk 的具体文本结构有版本耦合。

代码依据：`hdri-ground-plugin.js:48-51`、`anisotropy-plugin.js:78-123`、`layered-material-plugin.js:57-96`、`gbuffer-plugin.js:119-122`。

## MaterialManager 接管材质生命周期

`AMaterialManager` / `MaterialManager` 接管 Three material 的创建和注册：

- 内置 template：standard、basic。
- 支持 `registerMaterialTemplate()` 扩展新材质类型，例如 diamond。
- 支持 `registerMaterialExtension()` 把插件扩展自动加入新材质。
- `processMaterial()` 会把普通 Three material 转换成 WebGI material。
- `processModel()` 会递归处理模型材质，并通过 `setMaterial` 替换 mesh 上的 material object。
- 维护材质列表、texture 引用、dispose 时清理未使用 texture。
- 生成材质时会临时处理 legacy ColorManagement 和 legacy bump scale。

代码依据：`material-core.js:1035-1293`。

## Loader 对 Three material 的改动

`ThreeMaterialLoader` 继承 `three_module.FileLoader`，但 parse 时不直接返回 Three 标准材质。

它会：

- 解析 images/textures。
- 通过 `ObjectLoader2` 加载 texture。
- 把 texture uuid 字符串替换成实际 texture。
- 把 `MeshPhysicalMaterial`、`MeshStandardMaterial`、`PhysicalMaterial` 类型映射到 `MeshStandardMaterial2.TYPE`。
- 调用 `materials.generateFromTemplateType(type, params)` 生成 WebGI material。
- 如果没有 MaterialManager，才 fallback 到 `super.parse(e)`。

代码依据：`three-material-loader.js:43-87`。

## glTF 导入导出扩展

WebGI 插件会向 loader/exporter 注册自定义扩展。

Diamond：

- 导入时读取 mesh/material 的 diamond glTF extension。
- `ThreeMaterialLoader.ext` 增加 `DiamondMaterial.TypeSlug`。
- glTF/glb exporter extensions 增加 `diamondMaterialGLTFExportExtension`。

Gem inclusion：

- GLTF loader 创建时注册 `GLTFMaterialsGemInclusionsExtensionImport`。
- glTF/glb exporter extensions 增加 `glTFMaterialsGemInclusionsExtensionExport`。

代码依据：`diamond-plugin.js:53-76`、`diamond-plugin.js:196-197`、`gem-refraction-plugin.js:272-289`。

## Three Cache 扩展

`AssetManagerPlugin` 会在启用 simpleCache 或 storage 时改 `three_module.Cache`：

- `three_module.Cache.enabled = true`
- 备份原始 Cache。
- 重写 `Cache.get(url, responseType, mimeType)`。
- 重写 `Cache.add(url, data, useStorage)`。
- 重写 `Cache.remove(url, useStorage)`。

这让 Three loader 层的缓存行为变成 WebGI 管理的异步/存储缓存。

代码依据：`asset-manager-plugin.js:23-59`。

## Tone mapping 和颜色空间控制

BaseRenderer 初始化时把 renderer 设为近似“中性输出”：

- `toneMapping` 被设为混淆符号对应的非标准初始值。
- `toneMappingExposure = 1`
- `outputColorSpace = NoColorSpace`

`TonemapPlugin` 在 pass 渲染阶段临时改 renderer：

- 保存当前 `toneMapping`、`toneMappingExposure`、`outputColorSpace`。
- 设置插件自己的 tone mapping 和 exposure。
- 设置 `outputColorSpace = SRGBColorSpace`。
- 渲染后恢复 renderer 原状态。

代码依据：`webgl-renderer-core.js:158-160`、`tonemap-plugin.js:87-117`。

## 对 Three 对象 userData 的约定

WebGI 大量使用 Three 对象的 `userData` 作为扩展状态存储。

常见字段：

- `material.userData.uuid`
- `material.userData.__appliedMeshes`
- `material.userData.__baseMaterial`
- `material.userData.__envIntensity`
- `material.userData.separateEnvMapIntensity`
- `material.userData._gemInclusions`
- `geometry.userData.normalsCaptureOffsets`
- `geometry.userData._normalsCaptureMap`
- `node.userData.gltfExtensions`
- `renderer.rendererObject.userData.renderTransmissionPass`

迁移时不能简单清理 `userData`，否则材质替换、序列化、diamond capture、gem inclusion 都会断。

## 是否修改了 Three 源码

从当前 readable 切片看，主要不是“外部 Three 包源码被编辑”，而是：

- WebGI bundle 内置了一个 Three 模块副本。
- 运行时对这个副本的类进行继承和包装。
- 运行时修改 `ShaderLib` / `ShaderChunk` 的字符串。
- 运行时重写 `Cache` 的方法。
- 运行时给 renderer/material/geometry/object 的 `userData` 和实例属性挂 WebGI 状态。

因此后续如果要替换为独立 npm `three`，风险点不是 API import 名称，而是这些运行时扩展是否完整迁过去。

## 后续迁移检查清单

- 确认 Three 版本和 WebGI shader chunk 文本兼容。
- 确认 `onBeforeCompile` marker 的插入点仍存在。
- 确认 `customProgramCacheKey` 包含所有 extension 状态。
- 确认 renderer 上仍有 `baseRenderer`。
- 确认 pass pipeline 支持 `setThreeRendererMode`。
- 确认 MaterialManager 会把 glTF/Three material 转成 `MeshStandardMaterial2`。
- 确认 AssetManagerPlugin 的 Cache patch 不破坏 loader。
- 确认 diamond/gem 的 glTF import/export extension 已注册。
- 确认 `userData` 字段在序列化/反序列化时保留。
