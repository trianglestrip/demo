# WebGI Bundle 分层依赖图

> 基于 `plugin-graph.json`、`registry.json`（含 generic 层）、`cross-ref.json` 生成  
> 生成时间：2026-07-10

## 概览

| 层 | 目录 / 模块 | 数量 | 大小（bytes） | 说明 |
|----|-------------|-----:|-------------:|------|
| **generic** | `generic/loader-module-*.js` | 29 | 400,971 | webpack loader 垫片（CSS / UI / ndarray / Draco 等） |
| **848** | `three/webpack-module-848.frag.js` | 1 | 694,917 | Three.js + Draco + ShaderChunk（`three_module`） |
| **unique** | `unique/*.js` | 74 锚点 | ~461,387 | WebGI 独有业务、WebGL 渲染核心、Jewel/Diamond、材质系统、后处理、loader、UI 插件与低风险导出切片（仅供阅读） |
| **runtime** | `runtime/app-runtime.frag.js` | 1 | 2,502,358 | 完整应用运行时（含未切出的插件） |

- `registry.json` 登记：generic 29 + three 1 + unique 74 = **104 条**
- `cross-ref.json`：848 导出 **418** 个符号，已解析 **418** 个别名（`three-aliases.json`）
- `plugin-graph.json`：插件节点 **57**，注册边 **71**（含 `depends_on`）

---

## 图 1 — 三层总览（generic ↔ 848 ↔ unique）

```mermaid
flowchart TB
  subgraph GENERIC["generic 层（29 loader 模块）"]
    G_STYLE["style-loader 链<br/>990→626→827→155→186"]
    G_CSS["css-loader 链<br/>364←611/223/646/636/757/367/774"]
    G_UI["UI 库<br/>578 tweakpane · 282 image · 530 treejs"]
    G_ND["ndarray 链<br/>881←151←101/986←49"]
    G_957["957 draco-loader"]
    G_516["516 object-hash"]
    G_391["391 ml/pca"]
  end

  subgraph THREE848["848 层（three_module）"]
    T848["webpack-module-848.frag.js<br/>Three.js · ShaderChunk · Draco"]
  end

  subgraph UNIQUE["unique 层（74 锚点切片）"]
    U_APP["viewer-app.js"]
    U_BASE["add-base-plugins.js"]
    U_AM["asset-manager-plugin.js"]
    U_DIA["diamond-plugin.js"]
    U_GB["gbuffer-plugin.js"]
    U_PROG["progressive-plugin.js"]
    U_TON["tonemap-plugin.js"]
    U_SSAO["ssao-plugin.js"]
    U_SSR["ssr-plugin.js"]
    U_BLM["bloom-plugin.js"]
    U_GRD["ground-plugin.js"]
    U_CAM["camera-view-plugin.js"]
  end

  G_957 -->|"__webpackgi_require__(848)"| T848
  G_CSS -->|"注入 DOM 样式"| U_AM
  G_CSS -->|"LoadingScreen UI"| U_APP
  G_UI -->|"uiConfig / 编辑器"| U_DIA
  G_UI -->|"Tweakpane 面板"| U_APP
  G_CSS -->|"__webpackgi_require__(774)"| U_BASE

  U_APP -->|"three_module.*"| T848
  U_AM -->|"Cache · MathUtils"| T848
  U_DIA -->|"Color · Texture · Matrix4"| T848
  U_GB -->|"ShaderChunk · UniformsUtils"| T848
  U_SSAO -->|"Mesh · Vector2/4 · MathUtils"| T848
  U_SSR -->|"Vector2/3 · Matrix4"| T848
  U_BLM -->|"HalfFloatType · Blending"| T848
  U_GRD -->|"RenderTarget · ShadowMap"| T848
  U_TON -->|"ToneMapping · ShaderChunk"| T848
  U_CAM -->|"Spherical · Quaternion · Curve3"| T848
```

---

## 图 2 — generic 内部依赖 + 对外桥接

> 数据来源：`registry.json` + `generic/README.md`

```mermaid
flowchart LR
  subgraph STYLE["style-loader 运行时"]
    M990["990 insert-element"]
    M626["626 nonce"]
    M827["827 add-styles"]
    M155["155 transform"]
    M186["186 dom-api"]
    M990 --> M626
    M990 --> M827
    M827 --> M155
    M155 --> M186
  end

  subgraph CSS["css-loader 产物"]
    M364["364 runtime"]
    M611["611 spinner"]
    M223["223 loading-bar"]
    M646["646 loading-screen"]
    M636["636 popup"]
    M757["757 button-bar"]
    M367["367 theme"]
    M774["774 tippy"]
    M364 --> M611
    M364 --> M223
    M364 --> M646
    M364 --> M636
    M364 --> M757
    M364 --> M367
    M364 --> M774
  end

  subgraph NDARRAY["ndarray / cwise"]
    M881["881 core"]
    M151["151 compiler"]
    M101["101 cwise"]
    M986["986 thunk"]
    M49["49 ops"]
    M872["872 is-buffer"]
    M981["981 iota"]
    M161["161 uniq"]
    M881 --> M872
    M881 --> M981
    M151 --> M161
    M101 --> M986
    M986 --> M151
    M49 --> M101
  end

  subgraph BRIDGE["对外桥接"]
    M957["957 draco-loader"]
    M848["848 three_module"]
    M578["578 tweakpane"]
    U774["unique/add-base-plugins.js"]
    U957["runtime GLTF 加载链"]
  end

  M186 -.->|"挂载 CSS"| M364
  M957 -->|"require(848)"| M848
  M774 -->|"require(774)"| M774
  M578 -.->|"uiConfig"| U774
  M957 -.->|"压缩网格解码"| U957
  M49 -.->|"PCA 数值"| M391["391 ml/pca"]
```

---

## 图 3 — unique 插件 → 848（three_module）符号依赖

> 注释中的别名来自 `cross-ref.json` / `three-aliases.json`

```mermaid
flowchart TD
  T848["848 three_module<br/>418 已解析别名"]

  subgraph CORE["核心入口"]
    viewer_app["viewer-app.js<br/>I9Y Vector2 · Pq0 Vector3 · Q1f Color<br/>GOR CanvasTexture · B69 Object3D · jf0 NoColorSpace"]
    asset_mgr["asset-manager-plugin.js<br/>l2R Cache · cj9 MathUtils"]
  end

  subgraph RENDER["渲染管线插件"]
    gbuffer["gbuffer-plugin.js<br/>LlO UniformsUtils · fCn ShaderChunk<br/>bI3 TangentSpaceNormalMap · $EB DoubleSide"]
    progressive["progressive-plugin.js<br/>（运行时 pass 调度，间接依赖 848）"]
    tonemap["tonemap-plugin.js<br/>vxI ShaderChunk · FV ACESFilmic · er$ SRGBColorSpace"]
    ssao["ssao-plugin.js<br/>eaF Mesh · I9Y Vector2 · kn4 Matrix4 · cj9 MathUtils"]
    ssr["ssr-plugin.js<br/>Pq0 Vector3 · I9Y Vector2 · kn4 Matrix4"]
    bloom["bloom-plugin.js<br/>I9Y Vector2 · IUQ Vector4 · ix0 HalfFloat · EZo/XIg Blending"]
    ground["ground-plugin.js<br/>GWd RGBAFormat · bTm/QP0/Wk7/RyA ShadowMap"]
  end

  subgraph DOMAIN["业务域插件"]
    diamond["diamond-plugin.js<br/>UTZ EquirectangularReflectionMapping<br/>NZq LinearMipmapLinearFilter · Zr2 SRGBColorSpace"]
    camera["camera-view-plugin.js<br/>YHV Spherical · PTz Quaternion · B6O CatmullRomCurve3"]
  end

  viewer_app --> T848
  asset_mgr --> T848
  gbuffer --> T848
  progressive --> T848
  tonemap --> T848
  ssao --> T848
  ssr --> T848
  bloom --> T848
  ground --> T848
  diamond --> T848
  camera --> T848
```

---

## 图 4 — 插件注册与运行时依赖（plugin-graph.json）

> 与分层图互补：描述 **unique 插件之间** 的注册顺序与 `depends_on` 关系

```mermaid
flowchart LR
  subgraph REG["add-base-plugins.js 注册顺序（节选）"]
    AM["1 AssetManager"]
    GB["3 GBuffer"]
    PR["6 Progressive"]
    TM["9 Tonemap"]
    SSR["14 SSReflection"]
    SSAO["15 SSAO"]
    BL["45 Bloom"]
    GR["46 Ground"]
    AM --> GB --> PR --> TM --> SSR --> SSAO --> BL --> GR
  end

  subgraph DEP["depends_on 硬依赖"]
    SSR -->|"AssetManagerPlugin"| AM
    SSR -->|"GBufferPlugin"| GB
    SSR -->|"ProgressivePlugin"| PR
    SSAO -->|"AssetManagerPlugin"| AM
    SSAO -->|"GBufferPlugin"| GB
    GR -->|"DebugPlugin"| DBG["debug"]
  end
```

---

## 图 5 — cross-ref 对照：viewer chunk ↔ viewer-esm unique

> 数据来源：`cross-ref.json` `files` 字段

```mermaid
flowchart LR
  subgraph VIEWER["viewer 可读切片"]
    V639["chunk-639/viewer-app.js"]
    V202_D["chunk-202/diamond.js"]
    V202_AM["chunk-202/asset-manager.js"]
    V639_G["chunk-639/contact-shadow-ground.js"]
    V202_B["chunk-202/bloom.js"]
    V202_S["chunk-202/ssao.js"]
    V202_R["chunk-202/ssreflection.js"]
    V202_GB["chunk-202/gbuffer.js"]
    V202_P["chunk-202/progressive.js"]
    V202_T["chunk-202/tonemap.js"]
    V202_C["chunk-202/camera-views.js"]
  end

  subgraph ESM["viewer-esm unique"]
    E_APP["viewer-app.js"]
    E_DIA["diamond-plugin.js"]
    E_AM["asset-manager-plugin.js"]
    E_GRD["ground-plugin.js"]
    E_BLM["bloom-plugin.js"]
    E_SSAO["ssao-plugin.js"]
    E_SSR["ssr-plugin.js"]
    E_GB["gbuffer-plugin.js"]
    E_PROG["progressive-plugin.js"]
    E_TON["tonemap-plugin.js"]
    E_CAM["camera-view-plugin.js"]
    E_BASE["add-base-plugins.js"]
  end

  V639 -.->|"同源"| E_APP
  V639 -.->|"同源"| E_BASE
  V202_D -.-> E_DIA
  V202_AM -.-> E_AM
  V639_G -.-> E_GRD
  V202_B -.-> E_BLM
  V202_S -.-> E_SSAO
  V202_R -.-> E_SSR
  V202_GB -.-> E_GB
  V202_P -.-> E_PROG
  V202_T -.-> E_TON
  V202_C -.-> E_CAM
```

---

## 分层读取指引

| 需求 | 推荐阅读顺序 |
|------|-------------|
| 理解 webpack 垫片 | `generic/README.md` → 图 2 |
| 查 Three.js 混淆符号 | `three-aliases.json` + `cross-ref.json` |
| 查插件注册顺序 | `plugin-graph.json` / `plugin-graph.md` → 图 4 |
| 查 viewer 对照路径 | `cross-ref.json` → 图 5 |
| 运行时代码 | `vendor/webgi-bundle.mjs`（ESM 单文件） |

## 重新生成

```powershell
cd viewer-esm
npm run extract-bundle      # 刷新 registry.json + generic/unique 切片
npm run extract-three-aliases  # 刷新 cross-ref.json / three-aliases.json
npm run generate-plugin-graph  # 刷新 plugin-graph.json
```
