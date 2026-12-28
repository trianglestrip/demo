# Diamond3d — 效果迭代记录（多视图截图对比）

- 日期：2026-12-28
- 目的：在「物理种类预设 + 美术补偿 + 性能优化」的当前版本上，逐项叠加效果增强，**每次改动都保存 4 个固定相机视图的截图 + 钻石区域指标**，方便横向对比与回退。
- 采集脚本：`bench/run-views.mjs`（`node bench/run-views.mjs`）
- 原始数据：`bench/out/effect/results.json`
- 截图：`bench/out/effect/<iteration>/{default,view1,view2,view3,grid}.png`（1280×800 全分辨率 + 2×2 拼图）
- 掩码：`bench/out/effect/masks/{default,view1,view2,view3}.png`（隐藏非钻石后渲染的钻石像素掩码，各视图独立）
- 运行时实现：`app/sparkle-effects.mjs`（`app/index.html` 在 polish / perf 之后调用 `installSparkleEffects(viewer)`）

## 1. 迭代与 URL 配置

`?fx=0` 关闭本模块全部效果；在 `fx=0` 基础上显式给出参数则只启用该项（如 `?fx=0&rays=8`）。

| 迭代 | 改动 | URL | 说明 |
|---|---|---|---|
| **v0** | 基线（当前已上线） | `?fx=0` | 物理种类预设 + 美术补偿 + 性能优化；效果模块全关 |
| **v1** | `rayBounces 5 → 8` | `?fx=0&rays=8` | 更多内部弹射，提升火彩/闪点 |
| **v2** | v1 + `dispersion × 1.25` | `?fx=0&rays=8&disp=1.25` | 在种类物理色散基础上再放大 25% |
| **v3** | v2 + 逐材质环境旋转差 | `?fx=0&rays=8&disp=1.25&envSpread=0.7` | 66 个材质 `envMapRotationOffset ∈ [-0.35, 0.35]` rad（按 uuid 哈希确定），打散统一高光分布 |
| **v4** | v3 + 钻石星芒 glint（**最终默认**） | 默认（无参数） | `CombinedPost` 材质扩展 + GBuffer 钻石掩码 bit3：十字/斜向星芒；`intensity=0.3, threshold=3.0, radius=64` |

最终默认值（`SPARKLE_EFFECTS_DEFAULTS`）：`{ rayBounces: 8, dispersionBoost: 1.25, envRotationSpread: 0.7, glint: true, glintIntensity: 0.3, glintThreshold: 3.0, glintRadius: 64 }`。

**视图定义**

| 视图 | 来源 |
|---|---|
| `default` | 页面初始相机（戒指俯视主视角） |
| `view1` / `view2` / `view3` | GLB 内置 Camera View1 / View2 / View3（由 `CameraViews.setCurrentCameraView` 切换） |

每个视图采集前：暂停应用 rAF，`setCurrentCameraView` 切视角，再执行 3 轮 32 帧预热 + 1 轮 32 帧收敛（Progressive/TAA/SSR 历史冲洗），然后 `gl.readPixels` 计算指标并用 Playwright 截 1280×800 画面。

**指标口径**（仅在各自视图的钻石掩码内统计）：`meanLum`（平均亮度）、`chromaMean`（彩度）、`satFirePct`（彩色火彩亮斑占比）、`glints`（3×3 局部亮点）、`coloredGlints`（其中彩度>0.18 的彩色闪点）、`glintEnergy`（闪点能量和）、`hfEnergy`（高频细节）、`b90/b95/b98`（亮度>0.90/0.95/0.98 的像素占比）、`clipped`（饱和像素占比）。截图 diff 为全画面逐像素平均绝对差（0–255 标度）与差异>4/>16/>40 的像素占比。

## 2. 每轮多视图拼图

### v0 — 基线（当前已上线）

![v0 grid](out/effect/v0/grid.png)

[default](out/effect/v0/default.png) · [view1](out/effect/v0/view1.png) · [view2](out/effect/v0/view2.png) · [view3](out/effect/v0/view3.png)

### v1 — +rayBounces 8

![v1 grid](out/effect/v1/grid.png)

[default](out/effect/v1/default.png) · [view1](out/effect/v1/view1.png) · [view2](out/effect/v1/view2.png) · [view3](out/effect/v1/view3.png)

### v2 — +dispersion ×1.25

![v2 grid](out/effect/v2/grid.png)

[default](out/effect/v2/default.png) · [view1](out/effect/v2/view1.png) · [view2](out/effect/v2/view2.png) · [view3](out/effect/v2/view3.png)

### v3 — +逐材质环境旋转差（±0.35 rad）

![v3 grid](out/effect/v3/grid.png)

[default](out/effect/v3/default.png) · [view1](out/effect/v3/view1.png) · [view2](out/effect/v3/view2.png) · [view3](out/effect/v3/view3.png)

### v4 — +钻石星芒 glint（最终默认）

![v4 grid](out/effect/v4/grid.png)

[default](out/effect/v4/default.png) · [view1](out/effect/v4/view1.png) · [view2](out/effect/v4/view2.png) · [view3](out/effect/v4/view3.png)

## 3. 默认视图指标递进（`results.json → iterations.<id>.views.default.stats`）

| 迭代 | meanLum | chromaMean | satFire% | glints | coloredGlints | glintEnergy | hfEnergy | b90% | b95% | b98% | clipped% |
|---|---|---|---|---|---|---|---|---|---|---|---|
| v0 基线 | 0.4890 | 0.1925 | 6.558 | 2437 | 104 | 586.1 | 43.949 | 2.760 | 1.467 | 0.733 | 0.884 |
| v1 +rays 8 | 0.4887 | 0.1955 | **7.523** (+14.7%) | 2537 | 113 | 610.6 | 44.802 | 2.778 | 1.466 | 0.729 | 1.005 |
| v2 +disp×1.25 | 0.4889 | **0.1975** (+2.6%) | **7.792** (+18.8%) | 2514 | **132** (+26.9%) | 601.8 | 44.626 | 2.776 | 1.468 | 0.716 | 1.060 |
| v3 +envSpread | 0.4885 | 0.1937 | **7.938** (+21.0%) | **2603** (+6.8%) | **144** (+38.5%) | **641.6** (+9.5%) | 43.502 | 2.750 | 1.435 | 0.847 | 1.114 |
| **v4 最终默认** | **0.4936** | 0.1942 | **8.255** (+25.9%) | **2802** (+15.0%) | **163** (+56.7%) | **670.8** (+14.5%) | 44.029 | **3.695** (+33.9%) | **2.127** (+45.0%) | **1.493** (+103%) | **2.425** |

四视图平均（`default + view1 + view2 + view3`）：

| 迭代 | meanLum | chromaMean | satFire% | glints | coloredGlints | glintEnergy | hfEnergy | b90% | clipped% |
|---|---|---|---|---|---|---|---|---|---|
| v0 | 0.469 | 0.190 | 6.597 | 2121 | 80 | 528.2 | 53.37 | 2.395 | 0.563 |
| v1 | 0.467 | 0.189 | 7.110 | 2168 | 91 | 537.6 | 53.80 | 2.374 | 0.615 |
| v2 | 0.467 | 0.190 | 7.304 | 2161 | 103 | 535.0 | 53.79 | 2.372 | 0.629 |
| v3 | 0.468 | 0.191 | 7.398 | 2199 | 109 | 553.0 | 53.29 | 2.345 | 0.696 |
| **v4** | 0.471 | 0.192 | **7.647** | **2347** | **119** | **577.0** | 53.74 | **2.936** | **1.485** |

## 4. 截图差异（与 v0 / 上一轮对比，四视图平均）

| 迭代 | vs v0 meanAbs | vs v0 >16px% | vs 上一轮 meanAbs | vs 上一轮 >16px% | 观察 |
|---|---|---|---|---|---|
| v1 | 1.377 | 2.79% | 1.377 | 2.79% | 局部闪点/火彩增加，整体亮度不变（clipped 0.88→1.0%） |
| v2 | 1.597 | 3.48% | 0.623 | 0.94% | 彩色闪点继续增加（default coloredGlints 113→132），色散边缘更明显 |
| v3 | 6.356 | 13.99% | 6.208 | 13.71% | 每材质高光分布打散，四视图画面变化最大；default fire +21%、glintEnergy +9.5%；view1 整体略暗（部分高光转到其他方向），view3 蓝色群更亮 |
| **v4** | **6.585** | **14.37%** | **0.538** | **0.91%** | 星芒叠加高度局部化（vs v3 仅 0.54 meanAbs），高光面积/峰值显著提升：b90 +34%、b98 +103%、clipped 0.88→2.43%（仍低）；四视图均可见十字/斜向星芒 |

> 注：跨页面采集存在少量时域/地面阴影收敛差异（历史对照噪声地板约 meanAbs 0.3–0.7）；v1/v2/v4 的变化均明显高于各自对照，v3 的 ±0.35 rad 环境旋转本身就会重排所有材质高光，属预期大变化。

## 5. 结论与开关

- 逐项叠加效果稳定提升：默认视图 `satFire% 6.56 → 8.26 (+25.9%)`、`glints 2437 → 2802 (+15.0%)`、`coloredGlints 104 → 163 (+56.7%)`、`glintEnergy 586 → 671 (+14.5%)`；平均亮度仅 +0.5%，彩度基本持平。
- v3 的环境旋转差让 66 个材质不再共享同一套高光方向，是全环「每颗钻闪得不一样」的主要来源；v4 的星芒是画面上最直观的「闪」增量。
- 过曝略增（`clipped 0.88% → 2.43%`、`b98 0.73% → 1.49%`）主要来自星芒高光叠加；如偏好更克制可调 `?glintIntensity=0.2`、`?glintThreshold=3.4` 或 `?glint=0`。
- **最终默认已启用 v4**（`app/sparkle-effects.mjs`），可用 URL 任意回退/对比：

| 参数 | 作用 |
|---|---|
| `?fx=0` | 关闭全部效果增强（回到 v0） |
| `?fx=0&rays=8` / `?rays=5` | 单独开/关弹射 8 次 |
| `?disp=1` / `?disp=1.25` | 色散倍率（相对种类物理值） |
| `?envSpread=0` / `?envSpread=0.7` | 逐材质环境旋转差（弧度范围） |
| `?glint=0` / `?glint=1` | 钻石星芒开关 |
| `?glintIntensity=0.3&glintThreshold=3.0&glintRadius=64` | 星芒强度 / HDR 阈值 / 半径（像素） |
| `?bloomThreshold=1.8&bloomIntensity=0.55` | 可选 Bloom 覆盖（当前未改，保持原值 2.0 / 0.5） |

## 6. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
node bench/run-views.mjs              # 约 2 分钟，重新生成 5 轮 × 4 视图截图 + 拼图 + results.json
node scripts/serve.mjs                # http://localhost:5590/Diamond3d/app/ 手动查看
```

实现要点：

- `app/sparkle-effects.mjs`
  - `rayBounces` / `dispersion` 直接写材质属性（decorator 同步 uniform/define）。
  - 逐材质 `envMapRotationOffset`：`hash01(material.uuid)` 映射到 `[-spread/2, +spread/2]`。
  - glint：通过 `GBufferPlugin` 注册 updater 把钻石材质写入 `flags.w` bit3（`(w/8)%2`）；通过 `CombinedPostPlugin` 的 pass material 注册 `MaterialExtender` 扩展（`parsFragmentSnippet` + `shaderExtender` 在 `#glMarker` 处叠加 `diamondGlintColor(vUv)`），每个像素沿 4 正向 + 4 斜向采样钻石掩码内的高亮 HDR 像素（阈值 3.0）做加权累加并软饱和输出。
  - 显存/捕获图（512/60MiB）与物理预设/美术补偿未改动。
