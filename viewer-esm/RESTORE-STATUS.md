# viewer ↔ viewer-esm 还原状态对照

> 双栏对照表：原版 `viewer/` 与 ESM 还原版 `viewer-esm/` 的架构、文件与工具链差异  
> 交叉引用：`cross-ref.json` · `registry.json` · `plugin-graph.json` · `viewer/scripts/vendor-names.mjs`

生成时间：2026-07-10

## 状态图例

| 标记 | 含义 |
|------|------|
| ✅ | 已还原 / 已对齐 |
| 🔄 | 部分还原 / 需手动同步 |
| ⏳ | 待还原 / 仅 minified 可用 |
| — | 不适用 |

---

## 双栏对照表

| # | 维度 | viewer（原版） | viewer-esm（ESM 还原） | 状态 |
|---|------|----------------|------------------------|------|
| 1 | 包名 | `diamond3d-viewer` | `diamond3d-viewer-esm` | ✅ |
| 2 | 模块系统 | IIFE + `webpackChunkwebgi` 多 chunk | 原生 ESM + `importmap` | ✅ |
| 3 | 引擎入口 | 13 个 `<script defer>` 分块加载 | 单文件 `vendor/webgi-bundle.mjs` | ✅ |
| 4 | 业务入口 | `src/entry.js`（webpack 壳） | `src/main.js`（ES module） | ✅ |
| 5 | 启动流程 | `src/modules/viewer-init.js` | `src/webgi/create-viewer.js` | ✅ |
| 6 | 配置文件 | `src/config.js`（`window.VIEWER_CONFIG`） | `src/app/config.js`（`export const config`） | ✅ |
| 7 | URL 参数 | `src/modules/url-params.js` | `src/app/url-params.js` | ✅ |
| 8 | 模型路径 | `src/modules/model-path.js` | `src/app/model-path.js` | ✅ |
| 9 | Webpack 别名 | `src/modules/webpack-aliases.js` | —（ESM 无需） | — |
| 10 | Service Worker | `src/sw.js` 已注册 | 未注册 | ⏳ |
| 11 | 默认插件模式 | `addBasePlugins` 全量栈 | `pluginMode: 'minimal'` 精简栈 | 🔄 |
| 12 | 环境贴图加载 | `assetCatalog.findAssetSimple('gem_2')` | `gem_2` 映射到 `assets/gem_2.hdr`，经 `AssetManagerPlugin.importer.importSingle()` 后 `scene.setEnvironment()` | ✅ |
| 13 | 模型加载 API | `viewer.getManager().addFromPath()` | 优先 `AssetManagerPlugin.addFromPath()`，缺失时 fallback `viewer.load()` | ✅ |
| 14 | 全局调试对象 | `window.viewer` | `window.viewer` + `window.__webgiReadable` | ✅ |
| 15 | vendor 版本 | WebGI 0.7.894（`manifest.json`） | 同源 `webgi-bundle.mjs`（0.17 ESM） | ✅ |
| 16 | Three.js 载体 | `three-bundle.js`（独立 chunk） | `848` 模块（`three/webpack-module-848.frag.js`） | ✅ |
| 17 | Three 别名表 | `three-webpack-aliases.json`（webpack 2988） | `three-aliases.json`（848 导出） | 🔄 |
| 18 | 别名共享副本 | `readable/three-aliases.json`（可选 symlink） | `bundle/three-aliases.json`（主本） | 🔄 |
| 19 | cross-ref 对照 | — | `bundle/cross-ref.json`（11 个 unique 文件） | ✅ |
| 20 | 插件注册表 | — | `src/webgi/plugin-registry.js` | ✅ |
| 21 | minimal 插件注册 | — | `src/webgi/unique-plugins.js` | ✅ |
| 22 | 公共 API 再导出 | chunk 全局挂载 | `src/webgi/public-api.js` → `webgi-bundle.mjs` | ✅ |
| 23 | **ViewerApp** | `chunk-639/viewer-app.js`（664 行） | `unique/viewer-app.js`（17,130 B） | ✅ |
| 24 | **addBasePlugins** | 同上（模块 2639 导出） | `unique/add-base-plugins.js`（2,359 B） | ✅ |
| 25 | **AssetManagerPlugin** | `chunk-202/asset-manager.js`（903 行） | `unique/asset-manager-plugin.js`（9,628 B） | ✅ |
| 26 | **DiamondPlugin** | `chunk-202/diamond.js`（410 行） | `unique/diamond-plugin.js`（13,212 B） | ✅ |
| 27 | **GBufferPlugin** | `chunk-202/gbuffer.js`（135 行） | `unique/gbuffer-plugin.js`（2,433 B） | ✅ |
| 28 | **ProgressivePlugin** | `chunk-202/progressive.js`（169 行） | `unique/progressive-plugin.js`（4,118 B） | ✅ |
| 29 | **TonemapPlugin** | `chunk-202/tonemap.js`（186 行） | `unique/tonemap-plugin.js`（6,072 B） | ✅ |
| 30 | **SSAOPlugin** | `chunk-202/ssao.js`（229 行） | `unique/ssao-plugin.js`（3,405 B） | ✅ |
| 31 | **SSRPlugin** | `chunk-202/ssreflection.js`（258 行） | `unique/ssr-plugin.js`（1,683 B） | ✅ |
| 32 | **BloomPlugin** | `chunk-202/bloom.js`（160 行） | `unique/bloom-plugin.js`（2,156 B） | ✅ |
| 33 | **GroundPlugin** | `chunk-639/contact-shadow-ground.js`（169 行） | `unique/ground-plugin.js`（8,843 B） | ✅ |
| 34 | **CameraViewPlugin** | `chunk-202/camera-views.js`（未在 cross-ref） | `unique/camera-view-plugin.js`（12,384 B） | 🔄 |
| 35 | plugin-base-class | `chunk-202/plugin-base-class.js` | `unique/plugin-base-class.js` | ✅ |
| 36 | asset-catalog | `chunk-202/asset-catalog.js` | 留在 runtime（ESM 用直链资源） | ⏳ |
| 37 | editor-setup-ui | `chunk-639/editor-setup-ui.js`（509 行） | 留在 runtime（full 模式才需） | ⏳ |
| 38 | extras-ui | `chunk-639/extras-ui.js`（107 行） | 留在 runtime | ⏳ |
| 39 | chunk-412 后处理 | `chunk-412-postfx-diamond.js`（独立） | 合并入 `webgi-bundle.mjs` | ✅ |
| 40 | generic loader 拆解 | 未拆解（zlib/tweakpane 等独立 chunk） | `generic/` 29 模块 + `registry.json` | ✅ |
| 41 | 848 可读片段 | `three-bundle.js` beautify 全文 | `three/webpack-module-848.frag.js` + `three/webpack-module-848.full.js` | ✅ |
| 42 | other 运行时模块 | 各 chunk 内联 | `other/` 192 模块索引 + `other/README.md` 自动分类 | ✅ |
| 43 | 插件依赖图 | — | `bundle/plugin-graph.json` + `.md` | ✅ |
| 44 | 分层依赖图 | — | `bundle/DEPENDENCY-GRAPH.md` | ✅ |
| 45 | public API 导出清单 | chunk 全局符号 | `bundle/exports.json`（~900 项） | ✅ |
| 46 | npm extract | `extract-modules`（chunk 内 unique） | `extract-bundle`（单文件 ESM 拆解） | ✅ |
| 47 | npm beautify | `beautify`（vendor 换行） | —（readable 切片已标注） | — |
| 48 | npm 别名同步 | `sync-readable-aliases` | `extract-three-aliases` + `rename-readable` | ✅ |
| 49 | npm 插件图 | — | `generate-plugin-graph` | ✅ |
| 50 | npm generic 标注 | — | `annotate-generic` | ✅ |
| 51 | 符号还原脚本 | `vendor-names.mjs` → `RESTORE_TASKS` | `rename-readable.mjs` | ✅ |
| 52 | 可读插件校验 | — | `verify-readable-plugins.mjs` | ✅ |
| 53 | 运行验证 | `npm start` → `scripts/server.mjs` | 同左 | ✅ |
| 54 | meshopt 映射 | `vendor/webgi/meshopt_decoder.module.js` | `vendor/meshopt_decoder.module.js` | ✅ |
| 55 | Draco 解码器 | `vendor/webgi/draco_decoder.js` | `vendor/draco_decoder.js` | ✅ |
| 56 | WebGL 渲染核心 | chunk 内联 | `unique/webgl-renderer-core.js`、`webgl-postprocessing-core.js`、`shader-pass2.js`、`generic-filter-plugin.js` | ✅ |
| 57 | Jewel / Diamond 核心 | chunk 内联 | `unique/diamond-material.js`、`cube-normals-capture-helper.js`、`base-jewel-plugin.js`、`gem-refraction-plugin.js` | ✅ |

---

## 统计摘要

| 指标 | viewer | viewer-esm |
|------|-------:|-----------:|
| vendor 加载文件数 | 13 chunks + runtime | 1 × `webgi-bundle.mjs` |
| unique 可读切片（锚点） | 14 文件（chunk-202/639/412） | 74 文件（`bundle/unique/`，约 461 KB） |
| cross-ref 已映射 | 10 路径（`vendor-names.mjs`） | 24 unique 文件 + chunk 对照 |
| generic 拆解模块 | 0（分散在 chunk-504/784/774 等） | 29（`bundle/generic/`） |
| Three 别名已解析 | webpack 2988 表 | 848 表：418 / 418 |
| 插件注册（addBasePlugins） | 49 项 | 49 项；图谱 57 节点 / 71 边 |

---

## 推荐还原流水线

```powershell
# 1. 拆解 ESM bundle → generic / unique / 848 片段
cd viewer-esm
npm run extract-bundle

# 2. 提取 Three 别名 + cross-ref
npm run extract-three-aliases
npm run rename-readable

# 3. 生成插件图与 generic 标注
npm run generate-plugin-graph
npm run annotate-generic

# 4. 同步 viewer 侧 webpack unique 别名（可选）
cd ../viewer
npm run sync-readable-aliases
```

---

## 待办（按优先级）

1. **剩余导出锚点** — exporter/recorder/editor/AR/physics 等大块导出继续分批切片
2. **asset-catalog** — 如需完全复刻原版 assetCatalog API，可继续切 `asset-catalog.js`
3. **Service Worker** — 评估是否在 ESM 版复用 `viewer/src/sw.js` 缓存策略
4. **viewer 侧同步** — 重新跑 `viewer npm run extract-modules` + `sync-readable-aliases`
5. **可 import 源码化** — 将 readable 切片继续整理为真实 ESM 源码模块
