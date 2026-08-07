# reverse-viewer

基于 [reverse-skill](https://github.com/zhaoxuya520/reverse-skill) 的 **js-reverse 五阶段方法论**，对 `viewer-esm/vendor/webgi-bundle.mjs`（webgi v0，3.4 MB）做的反编译工作区。

## 方法论（reverse-skill js-reverse）

`Observe-first → Hook-preferred → Breakpoint-last → Rebuild-oriented → Evidence-first`，五阶段：

| 阶段 | 目的 | 本仓库产物 |
|------|------|-----------|
| **1. Observe** | 先观察 bundle 结构，不猜环境 | `report/01-OBSERVE.md` |
| **2. Capture** | 最小侵入提取模块源码 | `modules/` + `report/02-CAPTURE.md` |
| **3. Rebuild** | 整理成本地可迭代的可读材料 | `modules/**` + `report/03-REBUILD.md` |
| **4. Patch** | 按报错/差异驱动补全（本项目已通过本地源码运行完成） | `../viewer-esm/src/webgi/` |
| **5. DeepDive** | 去混淆、符号/类提取、逻辑提纯 | `report/04-SYMBOLS.md` |

## 目录

```
reverse-viewer/
├── scripts/
│   ├── decompile.mjs      # 五阶段反编译脚本（复用 extract-bundle-core）
│   ├── reassemble.mjs     # 重建可运行 bundle（模块 beautify）
│   └── serve.mjs          # 静态服务（端口 5590，服务项目根）
├── modules/
│   ├── generic/           # webpack loader 模块（29 个）
│   ├── three/             # Three.js fork 模块 848
│   ├── unique/            # webgi 独有插件锚点切片（74 个，不连续参考）
│   ├── runtime/           # webpack 引导
│   └── module-index.json
├── rebuilt/
│   ├── viewer-readable.mjs  # 重建的可读可运行 bundle（3.6MB，994 导出）
│   └── index.html           # 浏览器入口（已实测可启动 ViewerApp）
└── report/
    ├── 01-OBSERVE.md
    ├── 02-CAPTURE.md
    ├── 03-REBUILD.md
    └── 04-SYMBOLS.md
```

## 可运行产物（rebuilt/）

`modules/` 的切片是不连续的（锚点切出、无 import），**不能直接运行**。
`rebuilt/viewer-readable.mjs` 从原始 bundle 重建：保留 webpack 结构 + 对 29 个 loader 模块 beautify，语法完整、994 导出可 import。

启动：

```powershell
node scripts/serve.mjs        # http://localhost:5590/reverse-viewer/rebuilt/
```

已实测：ViewerApp 启动、addBasePlugins 注册 47 插件、collibriring.glb 加载、Ground 生效（外部 HDR/解码器需网络或本地映射）。

## 与 viewer-esm 的关系

- 本仓库是**反编译原始产物区**（只读参考）。
- `viewer-esm/src/webgi/` 是**已还原、可运行**的本地源码（业务层使用），两者互不依赖。
- 反编译完整状态见 `viewer-esm/docs/DECOMPILE-STATUS.md`。

## 关键结论

- bundle = webpack loader 模块 + Three.js(848, fork) + 应用运行时 + ESM 导出表。
- Three.js 是 fork：渲染器 `userData` 多 pass 门控、`extraUniformsToUpload`、`rgbm-16` 颜色空间、背景走渲染管线。
- 钻石渲染链：GBuffer → SSR/SSAO → RenderPass2（opaque/transparent/transmission）→ Progressive/TAA → Bloom → CombinedPost。
