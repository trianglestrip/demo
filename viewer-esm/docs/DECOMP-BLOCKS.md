# WebGI 大块功能拆分规划（decomp 分支）

> 目标：从 viewer 官方 bundle 按**大块功能域**拆分还原，先完成大块骨架，再细化每个域内部实现。
> 分支：`decomp`。输入：`viewer/vendor/webgi/` + `viewer-esm/vendor/readable/bundle/unique/`（74 个可读模块）。
> 还原目标：`viewer-esm/src/webgi/decompiled/`。

## 一、大块功能域划分（8 大块）

基于 74 个 unique 可读模块按依赖关系归并。每个大块是一个可独立验收的功能域，内部再细化。

| 大块 | 功能域 | 涵盖 unique 模块 | 还原状态 |
|---|---|---|---|
| **B1** | **WebGL 渲染核心** | webgl-renderer-core, webgl-postprocessing-core, shader-pass2, plugin-base-class, generic-filter-plugin | ⚠️ 部分（base-renderer/postprocessing 已还原，core 未锚定） |
| **B2** | **材质系统** | material-core, three-material-loader, gltf-material-extensions, gltf-material-extension-imports, material-configurator-plugin, material-library-plugin | ⚠️ 部分（shader-materials/mesh-materials 已还原，material-core 未锚定） |
| **B3** | **Viewer 应用层** | viewer-app, core-viewer-app, webgi-viewer-element, add-base-plugins | ✅ 基本完成（viewer-app/core-viewer-app 已还原） |
| **B4** | **资产/加载器** | asset-manager-plugin, exr-load-plugin, ktx2-load-plugin, fbx-load-plugin, obj-mtl-load-plugin, stl-load-plugin, rhino3dm-load-plugin, gltf-meshopt-plugin | ⚠️ 部分（asset-manager 已还原，loader 插件缺失） |
| **B5** | **Jewel 宝石系统** | diamond-material, diamond-plugin, gem-refraction-plugin, base-jewel-plugin, cube-normals-capture-helper, thin-film-layer-plugin, noise-bump-material-plugin, custom-bump-map-plugin | ⚠️ 部分（diamond-material/shader 已还原，gem-refraction 未锚定） |
| **B6** | **后处理效果** | bloom-plugin, tonemap-plugin, gbuffer-plugin, progressive-plugin, temporal-aa-plugin, ssao-plugin, ssgi-plugin, ssr-plugin, depth-of-field-plugin, vignette-plugin, filmic-grain-plugin, chromatic-aberration-plugin, ss-bevel-plugin, ss-contact-shadows-plugin, velocity-buffer-plugin, normal-buffer-plugin, lut-plugin | ⚠️ 部分（tonemap/gbuffer/progressive 已还原，ssao/ssr/ssgi/taa/dof 缺失） |
| **B7** | **场景/相机/交互** | camera-view-plugin, parallax-camera-controller-plugin, ground-plugin, hdri-ground-plugin, model-stage-plugin, object-rotation-plugin, picking-plugin, interaction-prompt-plugin, randomized-directional-light-plugin, animation-camera-utility-plugins, gltf-animation-plugin | ⚠️ 部分（camera-view/ground 已还原，animation 缺失） |
| **B8** | **外围/工具/UI** | fullscreen-plugin, css3d-renderer-plugin, debug-plugin, dropzone-plugin, loading-screen-plugin, frame-fade-plugin, clearcoat-tint-plugin, anisotropy-plugin, layered-material-plugin, triplanar-uv-mapping-plugin, fragment-clipping-plugin, filmic-grain-plugin, pmrem-generator-plugin | ⚠️ 部分 |

## 二、当前覆盖基线

- source-ready=291 / readable-only=2 / missing=276
- WebGI-only exports：total=994, webgi=569, filteredThree=398, ambiguous=12
- 本分支目标：按大块补齐 missing，优先 B1/B2/B6（渲染管线和材质直接影响视觉还原）

## 三、大块还原顺序（依赖驱动）

```
B3 (Viewer 应用层) 已基本完成
   └─ B1 (渲染核心) ← 决定管线能否跑
        ├─ B2 (材质系统) ← 决定物体外观
        └─ B6 (后处理) ← 决定最终画面
   B4 (资产) ← 加载模型/环境
   B5 (Jewel) ← 宝石专属渲染
   B7 (场景交互) ← 相机/地面
   B8 (外围) ← 非核心可后置
```

优先级：**B1 → B2 → B6 → B5 → B4 → B7 → B8**

## 四、每个大块的细化任务模板

每个大块内部按以下步骤细化：
1. **锚定**：从 `unique/<module>.js` 提取完整可读源码 → `decompiled/<domain>/`
2. **装配**：更新 `decompiled/index.js` 导出
3. **验证**：`node --check` + `npm run analyze-decompile-coverage` + `npm run locate-export-anchors`
4. **验收**：source-ready 提升，且页面渲染不回归

## 五、本分支首个批次

- Batch D1：**B1 渲染核心** — 锚定 webgl-renderer-core / webgl-postprocessing-core / shader-pass2 / plugin-base-class
- Batch D2：**B2 材质系统** — 锚定 material-core / three-material-loader
- Batch D3：**B6 后处理** — 锚定 ssao / ssr / ssgi / temporal-aa / depth-of-field
- 串行收尾：重生成 DOCCOMPILE 文档 + 覆盖率仪表盘

## 六、大块缺口清单（并行分析结论）

> `source-ready` 只代表"类名从本机源码导出"，不代表渲染效果对等。以下是按块整理的**真实缺口**。

### B6 后处理 — 最大视觉缺口（9 项）

| 插件 | 状态 | 缺口 |
|---|---|---|
| **SSRPlugin** | 🔴 无效果 | `pp-shaders.js:414 ssreflectionMain` 只做 `gl_FragColor=color` passthrough；真值 2720 字符反射追踪 |
| **SSGIPlugin** | 🔴 无效果 | `ssrtao` 299/2990 = passthrough；真值完整 GI |
| **DepthOfField** | 🔴 崩溃 | 缺 computeCoc/expandCoc/dofBlur 材质；`dofPass.computeCocMaterial` 解引用即崩 |
| **BloomPlugin** | 🔴 失效 | ① `unpackGbuffer` 用 `.a` 取 depth 但 gbuffer 实际 `.xy` 打包（通道错位）② `getBloomBit(int(0..1 float))` 恒 0 → bloom 每帧输出 0 |
| **SSAOPlugin** | 🔴 失真 | `getSAODepth` 读 `.a`（实为 normal 位）、`getSAONormal` 读 `.xyz`，与 gbuffer `.xy/.zw` 打包格式不一致 |
| **ChromaticAberration/Vignette/FilmicGrain/LUT** | 🔴 UI-only | `generateExtension` 只返回 uiConfig，无 `shaderExtender`/`parsFragmentSnippet` |
| **SSBevelPlugin** | 🟡 stub | bevelShader 只是 +0.02 亮度，非 normal-buffer 斜角检测 |
| **SSContactShadows** | 🟡 双实现 | `pp-plugins.js` 导出版引用未导入标识符 → ReferenceError |

完整还原的只有 7 个：GBuffer/Tonemap/Progressive/TAA/NormalBuffer/VelocityBuffer/CombinedPost。

### B2 材质系统缺口（按重要性）

1. **TypeSlug 大小写**：原版 `pmat`/`bmat`（小写），decompiled `pMat`/`bMat` → `getMaterialsOfType()` 查询漏
2. **legacy bump 管线缺失**：`legacyBumpScaleFixSetup()` + `_generateFromTemplate` define 块
3. **4 个 GLTF 扩展名字符串错误**（`ssbevel`/`triplanar`/`geminclusions`/`fragment_clipping_extension`）→ 导入永不生效
4. **MaterialPreviewGenerator stub 缺 `generate()`** → MaterialLibrary/Configurator `_refreshUi` 抛 TypeError
5. **three-material-loader 纹理空转**：依赖 stub `ObjectLoader2`，材质贴图不加载
6. **模板 `materialType`/`color` 不匹配** → `generateFromTemplateType("MeshStandardMaterial2")` 失效

### 修复优先级

1. **B6**：Bloom gbuffer 通道错位 → SSAO 通道错位 → SSR/SSGI passthrough → DOF 崩溃 → 4 个小扩展注入
2. **B2**：TypeSlug → GLTF 扩展名 → MaterialPreviewGenerator.generate → three-material-loader 纹理

## 七、当前进度与后续批次

### 已完成（decomp 分支）

- [x] 大块功能拆分框架（8 大块 + 71 unique 模块映射）
- [x] B1 渲染核心验收 PASS（verify-block-b1.mjs）
- [x] Bloom gbuffer 通道错位修复（getGBufferFlags → ivec4 + 真实 unpackGbuffer）
- [x] B2/B6 缺口清单（并行分析）

### 后续批次（每批独立验收）

| 批次 | 内容 | 验证 |
|---|---|---|
| D4 | SSAO shader 通道对齐（getSAODepth/getSAONormal → .xy/.zw） | 从 ssao-plugin.body.js 移植完整 ssao 5007 字符 |
| D5 | SSR + SSGI 完整 shader（从 ssr-plugin.body.js / ssgi 模板） | 钻石反射恢复，宝石不再偏灰 |
| D6 | DepthOfField 完整（computeCoc/expandCoc/dofBlur 材质） | 修 dofPass.computeCocMaterial 崩溃 |
| D7 | 4 个小扩展（ChromaticAberration/Vignette/FilmicGrain/LUT）注入 shaderExtender | 画面有效果 |
| D8 | B2：TypeSlug 大小写 + GLTF 扩展名 + MaterialPreviewGenerator.generate | 插件不崩溃 |


