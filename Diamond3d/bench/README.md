# Diamond3d Bench — 钻石闪亮效果基准测试

可复现的「改前 / 改后」基准，用于量化 `Diamond3d` 闪亮钻石相关的参数与改动。
测试结果记录见 [`RESULTS.md`](RESULTS.md)；效果迭代多视图对比见 [`EFFECT-ITERATIONS.md`](EFFECT-ITERATIONS.md)；真实性模式评估见 [`REALISM-EVALUATION.md`](REALISM-EVALUATION.md)。

## 运行

```powershell
cd Diamond3d
# 改前基线（13 个变体，约 4~5 分钟）
node bench/run-bench.mjs --stage=before
# 落地改动后再跑（引用 before 的基线截图/掩码做逐像素 diff 与同口径统计）
node bench/run-bench.mjs --stage=after --variants=baseline,sparkle_off ^
  --ref-url=/Diamond3d/bench/out/before/baseline.png ^
  --mask-url=/Diamond3d/bench/out/before/diamond-mask.png
# 只跑部分变体 / 调整交替轮数 / 复用掩码
node bench/run-bench.mjs --stage=try --variants=baseline,fix_all --cycles=3
# 效果迭代多视图截图（4 个固定视角 × 5 轮配置，输出到 bench/out/effect/）
node bench/run-views.mjs
# AO 对比（同页切换 SA / GTAO / off，输出截图、裁剪、差异拼图与帧时到 bench/out/ao/）
node bench/run-ao.mjs
# 真实性模式对比（showcase / 上一版过色散+cubemap / Abbe+cubemap / 新默认 Abbe+主石凸包 / 全路径+凸包，4 视图 + 拼图 + 裁剪）
node bench/run-realism.mjs
# 主石凸包追踪 ON/OFF 同页 A/B（中心裁剪、diff、帧时；输出到 bench/out/hull/）
node bench/run-hull.mjs
# 控制台汇总
node bench/summarize.mjs bench/out/before/results.json bench/out/after/results.json
```

依赖：全局或本地 `playwright` + 本机 Chrome/Edge（可用 `BENCH_BROWSER` 指定浏览器路径）。
`run-bench.mjs` 会自行启动 `scripts/serve.mjs`（默认端口 5599，可用 `--port=` 改）并输出：

```
bench/out/<stage>/
  diamond-mask.png     钻石像素掩码（由隐藏非钻石 mesh 后渲染一次生成，1280x800）
  baseline.png         基线视觉截图（隐藏 UI，画布 1280x800）
  <variant>.png        每个变体的视觉截图
  results.json         全部原始指标
```

## 测试方法（为什么数据可复现）

- **固定视角 / 分辨率 / 隐藏 UI**：1280×800、deviceScaleFactor=1、默认相机视角，暂停 `viewer` 自身 rAF 循环，只由基准脚本驱动 `renderer.reset()/render()`。
- **视觉采集**：完整管线（含 SSR/SSAO/TAA/Progressive/Bloom/ACES）。`Progressive` 32 帧收敛 + TAA/SSR 历史存在跨循环拖尾，因此先做 3 轮 32 帧预热冲洗历史，再采集第 4 轮（32 帧）的帧缓冲：`gl.readPixels` 直接读画布像素计算统计，并用 Playwright 截图做与基线的逐像素 diff（before 阶段 baseline 自身 diff 恒为 0，校验截图与 readPixels 同步）。
- **跨阶段同口径**：after 阶段用 `--mask-url` 复用 before 生成的 `diamond-mask.png`，避免两次生成掩码的边缘差异；跨页面加载仍存在 SSR/TAA 时域收敛路径噪声（同代码 `?sparkle=0` 对照的截图 diff 均值约 0.85/255），已记录在 `RESULTS.md` 的对照组中。
- **性能采集（抗 GPU 抖动）**：同一页面内 A/B 交替循环 `A,B,A,B,A,B`，每次 32 帧、每轮去掉前 2 帧（首次编译/初始化），取 3 轮共 90 帧的中位数；`变体/基线` 比值抵消共享 GPU 负载与降频漂移（测试机同时开着桌面 Chrome，单次绝对帧时波动可达 ±30%）。
  - `perf.ratio`、`perf.deltaPct` 为最终采用的口径；`perf.aLoopMedians / bLoopMedians` 保留每轮中位数便于观察漂移。
  - 捕获图分辨率变体只改变一次性烘焙耗时和显存，不改变每帧 shader 成本，故性能 A/B 中不重复 re-bake（`bakeMs`、`captureMaps.mib` 单独记录）。
- **钻石区域指标**：`diamond-mask.png` 掩码覆盖约 37.6% 画面（350 个钻石 mesh 的可见像素），除整体指标外所有 `d.*` 指标只在掩码内统计，避免白背景/金属干扰。

## 指标定义（`stats.diamond.*`）

| 指标 | 含义 |
|---|---|
| `meanLum` / `p50,p90,p99` | 钻石区域显示亮度（sRGB 加权亮度）均值与分位数 |
| `b85,b90,b95,b98` | 亮度 > 0.85/0.90/0.95/0.98 的像素占比（高光面积） |
| `clipped` | 任一通道 = 255 的像素占比（过曝比例） |
| `chromaMean` | 钻石区域中等亮度以上像素（max>0.35）的平均彩度 `(max-min)/max`（火彩颜色分离度） |
| `satFirePct` | 「彩色火彩亮斑」像素占比：max>0.55、彩度>0.22、局部亮度极差>0.15 |
| `glints` | 3×3 局部亮度极大值且比邻域均值高 ≥0.10、亮度 ≥0.85 的闪点数 |
| `coloredGlints` | 彩度 > 0.18 的闪点数 |
| `glintEnergy` | 所有闪点 `(亮度-邻域均值)` 之和（闪点强度） |
| `hfEnergy` | 钻石区域亮度 > 0.3 像素的平均 `|亮度 - 3×3 邻域均值|` ×1000（高频细节/锐度） |
| `whole.*` | 全画面同名统计 |
| `diffVsRef` | 与 before 基线截图的逐像素平均绝对差（0–255 标度）、差值>4/16 的像素占比 |

## 变体列表

| id | 说明 |
|---|---|
| `baseline` | 当前未改动状态，同时输出环境/参数全量快照 `results.info` |
| `param_dispersion_x2` | 有色散的宝石 `dispersion × 2` |
| `param_envIntensity_x1.2` | 钻石 `envMapIntensity × 1.2` |
| `param_rayBounces_3` / `_8` | `RAY_BOUNCES` 5 → 3 / 8 |
| `param_bloom_threshold_1.5` | Bloom 阈值 2.0 → 1.5 |
| `param_bloom_intensity_0.8` | Bloom 强度 0.5 → 0.8 |
| `param_capture_256` / `_128` | 法线捕获立方体贴图 512 → 256 / 128 |
| `fix_f0_disp` | `f0` 跟随 `refractiveIndex` + 色散 R/B 方向修正 |
| `fix_boost` | `boostFactors` 不再在弹射衰减中逐轮叠加 |
| `fix_all` | 三项 shader 修正合并 |
| `candidate` | `fix_all` + `dispersion × 2` + capture 256（改后落地的组合） |
| `sparkle_off` | after 阶段对照：`?sparkle=0` 关闭生产优化，验证回归到 before baseline |
| `species_off` | after 阶段对照：`?species=0&splitPink=0` 只保留 shader 修正，隔离宝石种类预设的影响 |
| `species_nocomp` | after 阶段对照：`?reflMatch=0&absComp=0` 物理预设但关闭反射/吸收美术补偿 |
| `perf_toggle` | 性能 A/B：`?perf=0` 加载后运行时 `apply`/`revert` 交替（跨 parent 实例化 + 静态合批），记录同步帧时、CPU 提交耗时、每帧 draw calls / triangles |

## 复现性说明

- 视觉指标噪声（同状态重复采集 A1 vs A2，记在 `visualNoise`）：`meanLum` ≤ 0.0003、`satFirePct` ≤ 0.05、`chromaMean` ≤ 0.0008、`glints` ±~2%。
- 性能：交替 A/B 下 `baseline` 自测 ratio ≈ 1.00–1.02；绝对帧时随机器负载变化，只看 `ratio/deltaPct`。
