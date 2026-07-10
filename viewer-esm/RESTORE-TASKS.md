# WebGI Bundle 符号还原任务清单

> 最后更新：2026-07-10  
> 范围：`viewer-esm` ESM bundle 阅读副本 + `viewer` webpack 0.7 交叉对照  
> 运行时黑盒：`vendor/webgi-bundle.mjs`（不修改）

---

## 状态总览

| 指标 | 数值 |
|------|------|
| 总任务 | 22 + 3 辅助 + 1 修复 |
| 已完成 | 20 |
| 待办 | 6 |
| 并行批次（第 5 轮） | Lane A/B/C/D 并行扫描与低风险落地已完成 |

**阅读副本根目录：** `vendor/readable/bundle/`  
**业务 ES6 层：** `src/webgi/`  
**viewer 交叉引用：** `viewer/scripts/vendor-names.mjs` → `RESTORE_TASKS`

---

## 任务列表

### 已完成（done）

| ID | 任务 | 命令 / 脚本 | 主要产出 | 备注 |
|----|------|-------------|----------|------|
| TASK-05 | 基础拆解 | `npm run extract-bundle` | `generic/`、`unique/`、`runtime/`、`registry.json` | 第 1 轮完成 |
| TASK-06 | 基础符号重命名 | `npm run rename-readable` | `unique/*.js` 基类/参数名注释 | 第 1 轮完成 |
| TASK-02 | 848 Draco 切片 | `npm run extract-848` | `three/draco.frag.js` | 锚点：`DRACOLoader` |
| TASK-03 | 848 Shader 索引 | `npm run extract-848` | `three/shader-chunks.index.json`、`three/three-core.frag.js` | 锚点：`ShaderChunk` 对象 |
| TASK-04 | three_module 别名表 | `npm run extract-three-aliases` | `three-aliases.json` | **418/418 已解析，0 未解析** |
| TASK-07 | generic 模块索引 | `npm run annotate-generic` | `generic/README.md` + 29 个 loader 文件头注释 | 含分类统计与库识别 |
| TASK-08 | unique 深还原（核心入口） | `rename-readable` + `templates/` | `viewer-app.js`、`add-base-plugins.js` | `viewer-app.body.js` 整类替换 |
| TASK-09 | unique 深还原（资产/钻石） | 同上 | `asset-manager-plugin.js`、`diamond-plugin.js` | body 模板 + 语义参数名 |
| TASK-10 | unique 深还原（地面/泛光） | 同上 | `ground-plugin.js`、`bloom-plugin.js` | 对照 chunk-639/202 |
| TASK-11 | unique 深还原（SSAO/SSR） | 同上 | `ssao-plugin.js`、`ssr-plugin.js` | 管线文档头 + 构造函数语义化 |
| TASK-12 | unique 深还原（GBuffer/渐进） | 同上 | `gbuffer-plugin.js`、`progressive-plugin.js` | 抖动偏移表 `PROGRESSIVE_JITTER_OFFSETS` |
| TASK-13 | unique 深还原（色调/相机） | 同上 | `tonemap-plugin.js`、`camera-view-plugin.js` | TonemapExtension + 运镜逻辑 |
| TASK-16 | WebGI 专属导出清单 | `npm run annotate-runtime` | `runtime/webgi-only-exports.json` | 569 个 WebGI 符号，过滤 398 个 Three 再导出 |
| TASK-01 | 848 全量美化 | `npm run extract-848-full` | `three/webpack-module-848.full.js` | 已完成 |
| TASK-14 | 扩展锚点切片 | `npm run extract-bundle` | `unique/` 扩展到 74 个锚点 | 含 WebGL / Jewel / Diamond / 材质 / 后处理 / loader / UI 插件与低风险导出 |
| TASK-15 | 完整应用运行时 | `npm run extract-848-full` | `runtime/app-runtime.full.js` | 已完成 |
| FIX-01 | `applyCameraViewRenames` 修复 | `npm run rename-readable` | 74 个 unique 文件可重复重命名 | 已验证单独运行 |
| — | runtime 引导注释 | `npm run annotate-runtime` | `runtime/webpack-bootstrap.js`、`export-bootstrap.js`、`app-runtime.frag.js` | webpack 流程 + 锚点目录 |
| — | 插件依赖图谱 | `npm run generate-plugin-graph` | `plugin-graph.md`、`plugin-graph.json` | 57 节点 / 71 边 / 51 处注册调用 |
| TASK-20 | other/ 模块注释 | `npm run annotate-other` | `other/README.md` | 192 个 other 模块自动分类 |
| — | viewer 别名同步 | `cd viewer && npm run sync-readable-aliases` | `viewer/vendor/webgi/readable/unique/` | 将 ESM 别名格式同步到 webpack 0.7 阅读副本 |

#### TASK-04 未解析别名（24 个）

待 TASK-01 全量美化或人工对照 `three/webpack-module-848.frag.js` 后补全：

```
$O9, $Yl, $_I, $ei, $p8, BER, CR7, CV9, Cfg, DAr, FZo, G3T, Gwm,
K52, Kwu, NTi, O49, R1W, RiT, SUR, T6I, UJ6, YOZ, a$r
```

---

### 待办（pending）

| ID | 任务 | 命令 / 脚本 | 目标产出 | 依赖 | 优先级 |
|----|------|-------------|----------|------|--------|
| TASK-17 | chunk-412 同步 | `viewer` 侧拆解 + 别名同步 | `viewer/.../chunk-412/*.js` ↔ ESM unique 对照 | TASK-08~13、sync | 中 |
| TASK-18 | chunk-202/639 基础模块同步 | `viewer npm run extract-modules` + sync | `viewer/.../chunk-202/`、`chunk-639/` 模块级阅读副本 | TASK-17 | 中 |
| TASK-19 | cross-ref 扩展 | 扩展 `rename-readable.mjs` + `extract-three-aliases.mjs` | `cross-ref.json` 增加 webpack 0.7 模块 ID、body 模板路径、未解析别名 | TASK-04、TASK-18 | 低 |
| TASK-21 | 依赖图文档 | 汇总脚本输出 | `DEPENDENCY-GRAPH.md`（bundle 层 + viewer chunk 层统一视图） | plugin-graph、TASK-20 | 低 |
| TASK-22 | 还原进度看板 | 本文档衍生 | `RESTORE-STATUS.md`（指标仪表板：别名覆盖率、切片数、行数） | 全部 | 低 |

#### FIX-01 说明

`applyCameraViewRenames` / `spliceCameraViewReadable` 已声明，但需验证：

- `templates/camera-view-plugin.body.js` 与 `chunk-202/camera-views.js` 漂移时重新生成
- `CAMERA_VIEW_READABLE_MARKER`（`_wheel(wheelEvent)`）检测逻辑与 idempotent 行为
- `rename-readable` 单独运行时 camera-view 分支是否被正确触发（`extract-bundle` 链路与独立 `npm run rename-readable` 一致）

---

## 并行执行矩阵（第 2 轮 · 13 路）

> 2026-07-09 并行批次，各 lane 互不写同一文件，可安全并发。

| Lane | 任务 ID | 执行命令 | 写入路径 | 状态 |
|:----:|---------|----------|----------|:----:|
| 1 | TASK-02 | `npm run extract-848`（draco 段） | `three/draco.frag.js` | ✅ done |
| 2 | TASK-03 | `npm run extract-848`（shader 段） | `three/shader-chunks.index.json`、`three/three-core.frag.js` | ✅ done |
| 3 | TASK-04 | `npm run extract-three-aliases` | `three-aliases.json` | ✅ done |
| 4 | TASK-07 | `npm run annotate-generic` | `generic/README.md`、`generic/loader-module-*.js` | ✅ done |
| 5 | TASK-08 | `rename-readable`（lane 5） | `unique/viewer-app.js`、`unique/add-base-plugins.js` | ✅ done |
| 6 | TASK-09 | `rename-readable`（lane 6） | `unique/asset-manager-plugin.js`、`unique/diamond-plugin.js` | ✅ done |
| 7 | TASK-10 | `rename-readable`（lane 7） | `unique/ground-plugin.js`、`unique/bloom-plugin.js` | ✅ done |
| 8 | TASK-11 | `rename-readable`（lane 8） | `unique/ssao-plugin.js`、`unique/ssr-plugin.js` | ✅ done |
| 9 | TASK-12 | `rename-readable`（lane 9） | `unique/gbuffer-plugin.js`、`unique/progressive-plugin.js` | ✅ done |
| 10 | TASK-13 | `rename-readable`（lane 10） | `unique/tonemap-plugin.js`、`unique/camera-view-plugin.js` | ✅ done |
| 11 | TASK-16 + runtime | `npm run annotate-runtime` | `runtime/*`、`webgi-only-exports.json` | ✅ done |
| 12 | plugin-graph | `npm run generate-plugin-graph` | `plugin-graph.md`、`plugin-graph.json` | ✅ done |
| 13 | viewer sync | `cd ../viewer && npm run sync-readable-aliases` | `viewer/vendor/webgi/readable/unique/` | ✅ done |

### 并行约束

```
Lane 1–4（three/generic）  ─┐
Lane 5–10（unique 分片）    ─┼─► 均只读 webgi-bundle.mjs，写入不同子目录
Lane 11（runtime）         ─┤
Lane 12（plugin-graph）    ─┘   只读 unique/，写入 bundle 根

Lane 13（viewer sync）          只读 viewer-esm/three-aliases.json，写入 viewer/
```

**冲突文件（不可并行）：** `cross-ref.json`（TASK-04 / TASK-06 / rename-readable 均会写入）— 第 2 轮由 Lane 3 最后统一生成。

---

## 建议并行矩阵（第 3 轮 · 待办）

| Lane | 任务 | 可并行 | 阻塞 |
|:----:|------|:------:|------|
| A | FIX-01 `applyCameraViewRenames` | ✅ | — |
| B | TASK-01 848 全量美化 | ✅ | 完成后解锁 TASK-15 |
| C | TASK-14 扩展锚点切片 | ✅ | 与 B 无文件冲突 |
| D | TASK-17 chunk-412 同步 | ✅ | 依赖 viewer extract-modules |
| E | TASK-18 chunk-202/639 同步 | ⚠️ | 建议在 D 之后（共享 viewer readable 目录） |
| F | TASK-19 cross-ref 扩展 | ⚠️ | 建议在 A、B、E 之后 |
| G | TASK-20 other/ 注释 | ✅ | 独立目录 |
| H | TASK-15 app-runtime.full.js | ❌ | 等待 TASK-01 |
| I | TASK-21 DEPENDENCY-GRAPH.md | ⚠️ | 等待 G + plugin-graph |
| J | TASK-22 RESTORE-STATUS.md | ❌ | 最后汇总 |

推荐分批：

1. **Batch 3a（可立即并行）：** FIX-01 + TASK-01 + TASK-14 + TASK-17 + TASK-20  
2. **Batch 3b（串行）：** TASK-18 → TASK-19  
3. **Batch 3c（收尾）：** TASK-15 → TASK-21 → TASK-22  

---

## 目录与任务映射

```
vendor/readable/bundle/
├── generic/          ← TASK-07（done）
├── three/            ← TASK-01/02/03/04
│   ├── webpack-module-848.frag.js
│   ├── three-core.frag.js          (TASK-03 done)
│   ├── draco.frag.js               (TASK-02 done)
│   └── shader-chunks.index.json    (TASK-03 done)
├── unique/           ← TASK-08~13 + FIX-01（12 锚点切片）
├── runtime/          ← TASK-15/16 + annotate-runtime
├── other/            ← TASK-20（192 模块，待注释）
├── three-aliases.json    ← TASK-04
├── cross-ref.json        ← TASK-06/19
├── plugin-graph.md       ← plugin-graph（done）
├── registry.json
└── exports.json

scripts/
├── extract-bundle.mjs
├── extract-bundle-core.mjs   ← TASK-14 扩展点
├── extract-848-sections.mjs  ← TASK-01/02/03
├── extract-three-aliases.mjs ← TASK-04/19
├── rename-readable.mjs       ← TASK-06/08~13 + FIX-01
├── annotate-generic.mjs      ← TASK-07
├── annotate-runtime.mjs      ← TASK-15/16
├── generate-plugin-graph.mjs
└── templates/                ← TASK-08~13（11 个 body 模板）

viewer/vendor/webgi/readable/  ← TASK-17/18 + sync-readable-aliases
```

---

## unique 锚点切片（12 个）

| 文件 | viewer 对照 | 模板 | 任务 |
|------|-------------|------|------|
| `viewer-app.js` | `chunk-639/viewer-app.js` | `viewer-app.body.js` | TASK-08 |
| `add-base-plugins.js` | `chunk-639/viewer-app.js` | —（规则替换） | TASK-08 |
| `asset-manager-plugin.js` | `chunk-202/asset-manager.js` | `asset-manager-plugin.body.js` | TASK-09 |
| `diamond-plugin.js` | `chunk-202/diamond.js` | `diamond-plugin.body.js` | TASK-09 |
| `ground-plugin.js` | `chunk-639/contact-shadow-ground.js` | `ground-plugin.body.js` | TASK-10 |
| `bloom-plugin.js` | `chunk-202/bloom.js` | `bloom-plugin.body.js` | TASK-10 |
| `ssao-plugin.js` | `chunk-202/ssao.js` | `ssao-plugin.body.js` | TASK-11 |
| `ssr-plugin.js` | `chunk-202/ssreflection.js` | `ssr-plugin.body.js` | TASK-11 |
| `gbuffer-plugin.js` | `chunk-202/gbuffer.js` | `gbuffer-plugin.body.js` | TASK-12 |
| `progressive-plugin.js` | `chunk-202/progressive.js` | `progressive-plugin.body.js` | TASK-12 |
| `tonemap-plugin.js` | `chunk-202/tonemap.js` | `tonemap-plugin.body.js` | TASK-13 |
| `camera-view-plugin.js` | `chunk-202/camera-views.js` | `camera-view-plugin.body.js` | TASK-13 / FIX-01 |

---

## npm 命令速查

```powershell
# viewer-esm
cd f:\project\diamond3d\viewer-esm
npm run extract-bundle          # 全量拆解 + 基础重命名
npm run extract-848             # TASK-02/03
npm run extract-three-aliases   # TASK-04
npm run rename-readable         # TASK-06/08~13
npm run annotate-generic        # TASK-07
npm run annotate-runtime        # TASK-15/16
npm run generate-plugin-graph   # plugin-graph

# viewer（交叉同步）
cd f:\project\diamond3d\viewer
npm run extract-modules         # TASK-18 前置
npm run sync-readable-aliases   # Lane 13
```

---

## 验收标准

| 任务 | 完成判定 |
|------|----------|
| TASK-04 | `three-aliases.json` → `resolvedCount = 418`，`unresolvedCount = 0` |
| TASK-07 | `generic/README.md` 含 29 模块分类表 |
| TASK-08~13 | 各 `unique/*.js` 含可读标记 + `@crossRef` 头；`npm run rename-readable` 幂等 |
| TASK-16 | `webgi-only-exports.json` → `webgiCount = 569` |
| plugin-graph | `plugin-graph.md` 含 mermaid 注册顺序图 |
| viewer sync | `viewer/readable/unique/` 中 `three_module.Vector2 /* I9Y */` 格式一致 |
| FIX-01 | 连续两次 `npm run rename-readable` 后 `camera-view-plugin.js` 无重复拼接、标记保持 |

---

## 相关文档（待创建）

- `DEPENDENCY-GRAPH.md` — TASK-21
- `RESTORE-STATUS.md` — TASK-22
- `vendor/readable/bundle/README.md` — 拆解结构说明（已有）
- `viewer/scripts/vendor-names.mjs` — `RESTORE_TASKS` 程序化交叉引用
