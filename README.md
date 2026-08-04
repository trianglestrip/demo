# Diamond3D

钻石戒指 3D 查看器。本项目将 webgi viewer（基于 three.js 的自定义渲染管线）逐步从 webpack bundle 反编译还原为本机 ES Module 源码，目标是最终脱离 `/runtime/webgi-bundle.mjs`，完全以本地源码运行。

- 原版（bundle 运行）：`http://localhost:5588`
- ESM（本地源码运行）：`http://localhost:5589`
- 本地源码根：`viewer-esm/src/webgi/`
- three.js 运行时：`viewer-esm/runtime/three.module.js`

## 目录结构

```
viewer-esm/
├── runtime/three.module.js   # three.js r160 的 webgi fork（见下文）
├── src/
│   ├── main.js               # 业务入口
│   └── webgi/                # WebGI 本地还原源码（正式结构）
│       ├── index.js          # 聚合导出
│       ├── three.js          # three 导出 facade（re-export runtime/three.module.js）
│       ├── viewer/           # ViewerApp / CoreViewerApp / addBasePlugins
│       ├── plugins/          # 各插件（Diamond/GBuffer/SSR/SSAO/RenderPass/Progressive…）
│       ├── rendering/        # BaseRenderer / postprocessing / shaders
│       ├── materials/        # DiamondMaterial / MeshStandardMaterial2 / MaterialManager
│       ├── assets/           # AssetManager / 各 loader / 导出器
│       ├── core/             # 插件基类 / 工具（object/timing/dom/color…）
│       ├── scene/  ui/  controls/  geometry/  media/
│       └── public-api.js     # 公共 API（全部从本地源码导出）
└── docs/                     # 反编译覆盖率与还原状态
```

## 本地 three.js 相对 npm 的改动

`runtime/three.module.js` 是基于 **npm three 0.160.0** 的 webgi fork（31421 行 vs npm 31316 行，净增约 105 行）。`src/webgi/three.js` 只是 re-export facade，真正的修改在 runtime 文件。主要改动如下。

### 1. 渲染器多 pass 门控（核心）

npm three 的 `WebGLRenderer.render()` 无条件执行阴影、背景与场景渲染。webgi 用 `renderer.userData` 标志驱动**分阶段渲染管线**（gbuffer → SSR/SSAO → RenderPass2），因此 fork 增加了门控：

```js
// render() 中
if ( this.userData.shadowMapRender !== false ) { /* 阴影 */ }
if ( this.userData.backgroundRender !== false ) background.render( ... );
if ( this.userData.sceneRender !== false ) { /* renderScene */ }

// renderScene() 中
const opaqueObjects      = userData.opaqueRender      === false ? [] : list.opaque;
const transmissiveObjects= userData.transmissionRender === false ? [] : list.transmissive;
const transparentObjects = userData.transparentRender  === false ? [] : list.transparent;
if ( userData.transmissionRender === undefined && userData.renderTransmissionPass !== false
     && transmissiveObjects.length > 0 ) renderTransmissionPass( ... );
```

这样每个 pass 只渲染它关心的对象集合，避免几何被多画一次（历史上"5589 多一个面"的根因就是这些门控缺失）。

### 2. extraUniformsToUpload（自定义材质扩展）

webgi 的材质扩展（Anisotropy / NoiseBump / CustomBump / ThinFilm / ClearcoatTint 等）通过 `materialExtensions` 注入 shader，并需要把扩展自定义 uniform 上传到 GPU。npm three 的 `setProgram` 只上传材质自身 uniform，fork 增加了按 draw 上传：

```js
if ( material.extraUniformsToUpload ) {
  for ( const name in material.extraUniformsToUpload ) {
    const extra = material.extraUniformsToUpload[ name ];
    if ( extra && extra.value !== undefined ) p_uniforms.setValue( _gl, name, extra.value, textures );
  }
}
```

### 3. rgbm-16 颜色空间

webgi 用 RGBM 编码保存高动态范围中间结果。fork 在 `ColorManagement` 增加 `rgbm-16` 分支，在 `WebGLProgram` 生成 `RGBMToLinear` / `LinearToRGBM` 编解码函数，并在 `colorspace_pars_fragment` 补齐完整的颜色空间函数集（含 Display-P3 转换）。

### 4. 背景渲染 fork

npm three 用 `setClearColor` 清屏背景色。webgi 需要背景色**经过 tonemapping 与颜色编码管线**，fork 改为：当 `scene.backgroundColor` 为 Color 时，用一块 2×2 平面 + ShaderMaterial（`BackgroundMaterial`）渲染进不透明列表：

```js
planeMesh.material.uniforms.backgroundColor.value.copy( scene.backgroundColor );
// ...
renderList.unshift( planeMesh, planeMesh.geometry, planeMesh.material, 0, 0, null );
```

### 5. 材质自定义键过滤

序列化材质时忽略 webgi 私有属性（`materialExtensions`、`extraUniformsToUpload`、`isMeshStandardMaterial2`、`materialObject` 等），避免污染 three 的标准序列化。

### 6. 相机辅助方法

为相机控制器补充 `Camera.refreshAspect()`、`OrthographicCamera.refreshAspect()`、`getFittingDistance()`。

> **注意**：以上改动是 webgi 渲染管线必需的，npm 标准 three 不支持多 pass 驱动、自定义材质 uniform 上传与 rgbm-16，因此**不能直接替换为 npm three**。

## 渲染管线改动

webgi 管线与原生 three 的单次 `render()` 不同，由 `BaseRenderer` 通过 EffectComposer 串联多个 pass，每次 WebGL 渲染都受 `setThreeRendererMode` 门控：

```mermaid
flowchart LR
    A["gbuffer<br/>GBufferPlugin<br/>(opaque+深度/法线)"] --> B["SSR / SSAO<br/>(屏幕空间反射/遮蔽)"]
    B --> C["RenderPass2<br/>(主渲染 Pass)"]
    C --> D["Progressive / TAA<br/>(渐进式采样)"]
    D --> E["Bloom"]
    E --> F["CombinedPost<br/>(合成 + 色调映射)"]
    F --> G["屏幕输出"]
```

`RenderPass2` 内部再分三个阶段（每次都用 `setThreeRendererMode` 控制渲染子集）：

```mermaid
flowchart LR
    P["RenderPass2"] --> A["Pass A<br/>shadowMapRender / backgroundRender / opaqueRender<br/>(不透明 + 背景 + 阴影)"]
    P --> B["Pass B<br/>transparentRender<br/>(透明对象)"]
    P --> C["Pass C<br/>transmissionRender<br/>(透射对象, 用 transmissionRenderTarget)"]
```

各 pass 与 `renderer.userData` 门控的对应关系：

| 阶段 | userData 标志 | 渲染内容 |
|---|---|---|
| gbuffer | `opaqueRender:true`，其余 false | 不透明几何深度/法线 |
| SSR / SSAO | 无（全屏 shader） | 反射/遮蔽贴图 |
| RenderPass2 A | `backgroundRender:true shadowMapRender:true opaqueRender:true` | 阴影 + 背景 + 不透明 |
| RenderPass2 B | `transparentRender:true` | 透明对象 |
| RenderPass2 C | `transmissionRender:true` | 透射对象（采样 `transmissionRenderTarget`） |
| Progressive/TAA | — | 时域累积抗锯齿 |
| Bloom / CombinedPost | — | 泛光、合成、色调映射 |

## 钻石渲染流程

钻石（`DiamondPlugin` + `DiamondMaterial`）依赖 G-Buffer、环境贴图（PMREM）与透射管线，渲染流程如下：

```mermaid
flowchart TD
    A["模型加载<br/>AssetManager(GLTF)"] --> B["材质解析<br/>DiamondMaterial / 自定义扩展"]
    B --> C["环境贴图<br/>PMREM / envMap"]
    B --> D["GBuffer<br/>深度/法线/闪烁标志"]
    C --> E["光照<br/>RandomizedDirectionalLight"]
    D --> E
    E --> F["SSR 反射"]
    E --> G["SSAO 遮蔽"]
    F --> H["RenderPass2 不透明阶段"]
    G --> H
    H --> I["钻石折射/内反射<br/>(DiamondMaterial shader: 光线追踪近似 + 色散)"]
    I --> J["透射阶段<br/>transmissionRenderTarget"]
    J --> K["Progressive/TAA 累积"]
    K --> L["合成输出"]
```

钻石材质要点：

- **DiamondMaterial**：基于 `MeshStandardMaterial2` 扩展，shader 包含光线入射/折射/内全反射近似、色散（`gammaFactor`/`boostFactors`/`absorptionFactor`/`rIndexDelta`）、环境贴图采样。
- **多阶段合成**：钻石作为不透明对象进入 RenderPass2，其透射分量在 transmission 阶段用 `transmissionRenderTarget`（当前帧已渲染画面）做折射背景采样。
- **依赖**：G-Buffer（法线/深度）、PMREM 环境贴图、SSR 反射、TAA 渐进采样共同决定最终观感。

## 启动

```powershell
cd f:\project\diamond3d\viewer-esm
npm start          # 启动 5588(原版) / 5589(ESM)
```

## 反编译覆盖状态

- `viewer-esm/docs/DECOMPILE-STATUS.md` — 覆盖统计
- `viewer-esm/docs/DECOMPILE-MATRIX.json` — 导出归属矩阵
- `viewer-esm/docs/DECOMPILE-MISSING.md` — 未还原导出清单
