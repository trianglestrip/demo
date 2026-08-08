# Diamond3D

钻石戒指 3D 查看器 —— 基于 [reverse-skill](https://github.com/zhaoxuya520/reverse-skill) **js-reverse 五阶段方法论**，对 webgi v0 bundle（3.4 MB）做反编译 + 重建的可运行工程。

## 在线演示

<https://trianglestrip.github.io/demo/Diamond3d/rebuilt/>

![Diamond3D Demo](demo-screenshot.png)

## 运行

```powershell
node scripts/serve.mjs
# 打开 http://localhost:5590/Diamond3d/rebuilt/
```

## 功能

- **ViewerApp 完整启动**：`addBasePlugins` 注册 53 插件（GBuffer/SSR/SSAO/RenderPass2/Progressive/Diamond…）
- **点击 mesh 自动弹出材质参数**：PickingPlugin 拾取 → MaterialConfigurator 显示该 mesh 的 Color/Roughness/Metalness/transmission/sheen/clearcoat 等，实时可调
- **后处理实时调节**：Renderer 面板（Mode/Width/Height/Scale）+ Bloom 强度 + tonemapping + exposure
- **UI 面板**：Renderer / Hierarchy（场景树）/ Material Configurator / Camera Views / Ground，左上角「UI 开关」切换显隐
- **零外部网络**：模型/环境贴图（HDR）/ draco / meshoptimizer 全部本地化，许可证校验已短路

## 反编译方法论（js-reverse 五阶段）

`Observe-first → Hook-preferred → Breakpoint-last → Rebuild-oriented → Evidence-first`：

| 阶段 | 目的 | 本仓库产物 |
|------|------|-----------|
| **1. Observe** | 观察 bundle 结构 | `report/01-OBSERVE.md` |
| **2. Capture** | 提取模块源码 | `modules/` + `report/02-CAPTURE.md` |
| **3. Rebuild** | 可读化重建 | `modules/**` + `report/03-REBUILD.md` |
| **4. Patch** | 本地化/短路（网络、许可证） | `rebuilt/viewer-readable.mjs` |
| **5. DeepDive** | 符号/类提取 | `report/04-SYMBOLS.md` |

## 目录

```
Diamond3d/
├── scripts/
│   ├── decompile.mjs      # 五阶段反编译（输入原始 bundle）
│   ├── reassemble.mjs     # 重建可运行 bundle（模块 beautify）
│   ├── patch-license.mjs  # 短路 Diamond 许可证网络校验
│   ├── serve.mjs          # 静态服务（5590，服务项目根）
│   └── vendor/            # 提取核心（extract-bundle-core / bundle-layers）
├── assets/                # 运行资产：collibriring.glb + gem_2.hdr
├── runtime/               # draco / meshoptimizer 解码器（本地）
├── modules/               # 反编译切片（generic/three/unique/runtime）
├── rebuilt/               # ★ 可运行产物
│   ├── viewer-readable.mjs  # 重建 bundle（3.6MB，994 导出）
│   └── index.html           # 浏览器入口（已实测可运行）
└── report/               # 四阶段报告
```

## 可运行产物（rebuilt/）

`modules/` 切片是不连续的（锚点切出、无 import），**不能直接运行**。`rebuilt/viewer-readable.mjs` 从原始 bundle 重建：保留 webpack 结构 + 29 个 loader 模块 beautify，语法完整、994 导出。再经 `patch-license.mjs` 短路许可证校验、本地化解码器路径。

> 重新反编译需要原始 bundle（`webgi-bundle.mjs`，已随旧 viewer-esm 目录归档，可从 git 历史恢复）。

## 关键结论

- bundle = webpack loader 模块 + Three.js(848, fork) + 应用运行时 + ESM 导出表。
- Three.js 是 fork：渲染器 `userData` 多 pass 门控、`extraUniformsToUpload`、`rgbm-16` 颜色空间、背景走渲染管线。
- 钻石渲染链：GBuffer → SSR/SSAO → RenderPass2（opaque/transparent/transmission）→ Progressive/TAA → Bloom → CombinedPost。
