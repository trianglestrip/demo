# 01-Observe — bundle 结构观察

输入：`vendor/webgi-bundle.mjs`（3.36 MB）

## webpack 模块分布

| 类别 | 数量 | 大小 |
|------|------|------|
| loader 模块 | 29 | — |
| 848 模块 (Three/Draco) | 1 | 679 KB |
| 应用运行时 | 1 | 2.39 MB |
| 锚点切片 (unique) | 74 | — |

## 分层规则

来自 `bundle-layers.mjs`：`classifyModule` 按 THREE_MARKERS / GENERIC_MARKERS / UNIQUE_SYMBOLS / PluginType 判定层。

## 关键观察

- webgi v0 bundle = webpack loader 模块 + Three.js(848) + 应用运行时 + ESM 导出表
- Three.js 是 fork（渲染器 userData 门控 / extraUniformsToUpload / rgbm-16）
- 钻石渲染链：ViewerApp → addBasePlugins → GBuffer→SSR/SSAO→RenderPass2→Progressive
