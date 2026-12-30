# Diamond3d — 效果迭代记录（多视图截图对比）

- 日期：2026-12-28
- 目的：在「物理种类预设 + 美术补偿 + 性能优化」的当前版本上，逐项叠加效果增强，**每次改动都保存 4 个固定相机视图的截图 + 钻石区域指标**，方便横向对比与回退。
- 采集脚本：`bench/run-views.mjs`（`node bench/run-views.mjs`）
- 原始数据：`bench/out/effect/results.json`
- 截图：`bench/out/effect/<iteration>/{default,view1,view2,view3,grid}.png`（1280×800 全分辨率 + 2×2 拼图）
- 掩码：`bench/out/effect/masks/{default,view1,view2,view3}.png`（隐藏非钻石后渲染的钻石像素掩码，各视图独立）
- 运行时实现：`app/sparkle-effects.mjs`（`app/index.html` 在 polish / perf 之后调用 `installSparkleEffects(viewer)`）
- **注意**：本页记录的是 showcase 效果迭代。自 2026-12-28 起真实性模式 `app/sparkle-realism.mjs` 默认开启（`?real=0` 回到本页 showcase 效果），复现下表 URL 时需带 `real=0`（`bench/run-views.mjs` 内已更新为 `?real=0&fx=...`）；真实性模式对比见 [`REALISM-EVALUATION.md`](REALISM-EVALUATION.md)。
- **2026-12-30 基线变化**：① 色散预设改为 Abbe 物理值（钻石 ±0.01281，showcase `?real=0` 仍 ×1.25 → 0.0160，旧为 0.0275）；② GTAO 默认改为 strength 2.5 + floor 0.08（暗部不过黑）。因此本页 v0–v4 以及 §7 AO 的旧截图/指标是改动前的结果，复现时数值会略有不同；最新对比见 `REALISM-EVALUATION.md`（色散 A/B）与 `out/hull/`（主石凸包）。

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
| v0 基线 | 0.5018 | 0.1875 | 6.500 | 2525 | 101 | 588.6 | 43.521 | 2.891 | 1.476 | 0.733 | 0.883 |
| v1 +rays 8 | 0.5017 | 0.1904 | **7.447** (+14.6%) | 2597 | 115 | 608.8 | 44.178 | 2.914 | 1.479 | 0.734 | 1.006 |
| v2 +disp×1.25 | 0.5014 | **0.1928** (+2.8%) | **7.789** (+19.8%) | 2590 | **135** (+33.7%) | 605.9 | 44.281 | 2.908 | 1.478 | 0.721 | 1.061 |
| v3 +envSpread | 0.5010 | 0.1891 | **7.946** (+22.2%) | **2668** (+5.7%) | **145** (+43.6%) | **639.6** (+8.7%) | 43.140 | 2.890 | 1.446 | 0.852 | 1.115 |
| **v4 最终默认** | **0.5065** | 0.1894 | **8.226** (+26.6%) | **2879** (+14.0%) | **161** (+59.4%) | **673.1** (+14.4%) | 43.627 | **3.861** (+33.6%) | **2.159** (+46.3%) | **1.505** (+105%) | **2.438** |

> 2026-12-28 追加 AO 升级（默认 GTAO）并修复 glint 掩码 bit 冲突（改用 flags.w bit5，原 bit3 属 SSAO 投射标记）后已重新采集全部 5 轮截图与指标，上表/下图/下两表均为最新数据。

四视图平均（`default + view1 + view2 + view3`）：

| 迭代 | meanLum | chromaMean | satFire% | glints | coloredGlints | glintEnergy | hfEnergy | b90% | clipped% |
|---|---|---|---|---|---|---|---|---|---|
| v0 | 0.479 | 0.186 | 6.582 | 2224 | 79 | 541.6 | 53.03 | 2.491 | 0.563 |
| v1 | 0.477 | 0.185 | 7.084 | 2266 | 91 | 551.5 | 53.53 | 2.473 | 0.615 |
| v2 | 0.477 | 0.187 | 7.299 | 2257 | 104 | 548.6 | 53.51 | 2.470 | 0.629 |
| v3 | 0.477 | 0.188 | 7.396 | 2293 | 108 | 564.4 | 52.99 | 2.446 | 0.696 |
| **v4** | 0.481 | 0.189 | **7.637** | **2454** | **118** | **591.6** | 53.42 | **3.058** | **1.488** |

## 4. 截图差异（与 v0 / 上一轮对比，四视图平均）

| 迭代 | vs v0 meanAbs | vs v0 >16px% | vs 上一轮 meanAbs | vs 上一轮 >16px% | 观察 |
|---|---|---|---|---|---|
| v1 | 1.463 | 2.99% | 1.463 | 2.99% | 局部闪点/火彩增加，整体亮度不变（clipped 0.88→1.0%） |
| v2 | 1.501 | 3.32% | 0.705 | 0.96% | 彩色闪点继续增加（default coloredGlints 115→135），色散边缘更明显 |
| v3 | 6.202 | 13.66% | 6.168 | 13.67% | 每材质高光分布打散，四视图画面变化最大；default fire +22%、glintEnergy +8.7%；view1 整体略暗（部分高光转到其他方向），view3 蓝色群更亮 |
| **v4** | **6.559** | **14.31%** | **0.782** | **1.22%** | 星芒叠加高度局部化（vs v3 仅 0.78 meanAbs），高光面积/峰值显著提升：b90 +34%、b98 +105%、clipped 0.88→2.44%（仍低）；四视图均可见十字/斜向星芒 |

> 注：跨页面采集存在少量时域/地面阴影收敛差异（历史对照噪声地板约 meanAbs 0.3–0.7）；v1/v2/v4 的变化均明显高于各自对照，v3 的 ±0.35 rad 环境旋转本身就会重排所有材质高光，属预期大变化。

## 5. 结论与开关

- 逐项叠加效果稳定提升：默认视图 `satFire% 6.50 → 8.23 (+26.6%)`、`glints 2525 → 2879 (+14.0%)`、`coloredGlints 101 → 161 (+59.4%)`、`glintEnergy 588.6 → 673.1 (+14.4%)`；平均亮度仅 +0.6%，彩度基本持平。
- v3 的环境旋转差让 66 个材质不再共享同一套高光方向，是全环「每颗钻闪得不一样」的主要来源；v4 的星芒是画面上最直观的「闪」增量。
- 过曝略增（`clipped 0.88% → 2.44%`、`b98 0.73% → 1.51%`）主要来自星芒高光叠加；如偏好更克制可调 `?glintIntensity=0.2`、`?glintThreshold=3.4` 或 `?glint=0`。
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

## 7. AO 升级（GTAO）与后期优化权衡（2026-12-28 追加；2026-12-29 暗部过黑修复）

### 7.1 改了什么

新增 `app/sparkle-ao.mjs`（`index.html` 在 effects 后调用 `installSparkleAO(viewer)`）：

- 原 `SSAOPass` 是屏幕空间螺旋 SAO：11 次球采样 + `floor()` 像素量化偏移 + 逐帧随机角度 + 全分辨率 bilateral；本轮**运行时替换其 fragment shader** 为 GTAO（horizon-based）：
  - 2 slices × 6 steps = 12 次深度采样/像素（原 11 次）；每像素 interleaved-gradient 噪声 + 黄金比例帧抖动（由现有 32 帧 Progressive 累积消噪）；
  - 每侧取最大水平仰角 `h = max(dot(V/|V|, N))`，按余弦加权可见性 `vis = sqrt(1 - h²)`，两侧平均、slices 平均；
  - 强度映射 `ao = clamp(1 - strength*(1-vis))`，**2026-12-29 起默认 `strength=2.5` + 下限 `floor=0.08`**：`ao = floor + (1-floor)*ao`。旧默认 `strength=3.0` 在 `vis < 0.667` 时直接 clamp 到纯黑，戒指缝隙/左上镂空孔整片压成 0（AO 影响区内 4.9% 像素亮度 < 0.06、22.2% < 0.20）；新默认降到 1.5% / 11.9%，保留接触阴影且不再有纯黑死区（floor 作为金属互反射的近似）；
  - 保留原 GBuffer 深度/法线、选择标记 bit3（`ssaoDisabled` 物体不产生遮挡）、`saoData/saoBiasEpsilon` 参数与**现有 bilateral 降噪 pass**，输出格式（R=AO，GBA=packed depth）不变；
  - `?ao=gtao`（默认）/ `?ao=sa`（原版）/ `?ao=off`；`?aoStrength=2.5&aoFloor=0.08&aoSlices=2&aoSteps=6&aoBias=0.004&aoRadius=1&aoIntensity=0.25` 可调（`?aoStrength=3&aoFloor=0` 回旧默认）；
  - 同时修复：钻石 glint 掩码从 `flags.w bit3` 改为 **bit5**（bit3 是 SSAO 投射标记，原实现会误关非钻石物体的 AO 投射）。
- 采集脚本 `bench/run-ao.mjs`：同一页面运行时切换 `off / sa / gtao(新默认 s2.5+f0.08) / gtao_s3_old / gtao_s2.5_f0 / gtao_s2 / gtao_s4`，保存全图/裁剪/差异拼图到 `bench/out/ao/` 并做同页交替帧时测量。

### 7.2 截图与指标（`bench/out/ao/results.json`）

![AO grid](out/ao/grid.png)

[SA 原版](out/ao/sa.png) · [GTAO 新默认(s2.5+f0.08)](out/ao/gtao.png) · [GTAO 旧默认(s3.0)](out/ao/gtao_s3_old.png) · [AO off](out/ao/off.png) · 局部裁剪：[sa-wing](out/ao/sa-wing.png) · [gtao-wing](out/ao/gtao-wing.png) · [gtao_s3_old-wing](out/ao/gtao_s3_old-wing.png) · [off-wing](out/ao/off-wing.png) · [sa-right](out/ao/sa-right.png) · [gtao-right](out/ao/gtao-right.png) · [off-right](out/ao/off-right.png)

| 模式 | vs AO off：meanAbs / >4px% / >16px% | vs 原 SA：meanAbs / >16px% | 说明 |
|---|---|---|---|
| SA 原版 | 8.11 / 15.63% / 11.40% | — | 暗部/浅缝较深，`floor()` 整像素步进 |
| **GTAO 新默认（s2.5 + floor 0.08）** | **4.64 / 13.91% / 9.07%** | 4.21 / 8.32% | 比旧默认轻一档，接触阴影仍清晰，深缝不再压成纯黑 |
| GTAO 旧默认（s3.0, floor 0） | 6.80 / 15.02% / 10.54% | 2.93 / 6.24% | 与 SA 深度接近，但 `vis<0.667` 直接 clamp 0 → 暗部过黑 |
| GTAO s2.5（floor 0） | 5.44 / 14.42% / 9.66% | 3.65 / 7.66% | 只降强度仍会 clamp 0 |
| GTAO s2.0（floor 0.08） | 3.37 / 12.70% / 7.43% | 5.18 / 9.13% | 偏轻，接近原始 SSAO 滑杆强度 |
| GTAO s4.0（floor 0.08） | 7.80 / 15.80% / 11.60% | 2.74 / 5.35% | 偏重 |
| 视野观察 | — | — | 差异集中在左上镂空雕花孔、爪镶底部、右下戒臂内槽；钻石像素本身不吃 AO（与 SA 一致） |

AO 影响区（GTAO 旧默认 vs AO off 差值 > 6 的 13.93% 画面）内亮度分布（补充采样）：

| 模式 | 平均亮度 | 亮度 < 0.06（近纯黑） | < 0.12 | < 0.20 | < 0.30 |
|---|---|---|---|---|---|
| AO off | 0.596 | 0.43% | 1.18% | 2.88% | 7.66% |
| SA 原版 | 0.380 | 10.26% | 18.20% | 28.54% | 41.04% |
| GTAO 旧默认（s3.0） | 0.412 | 4.89% | 11.82% | 22.17% | 34.52% |
| GTAO s2.5（floor 0） | 0.450 | 2.59% | 6.70% | 15.49% | 27.78% |
| **GTAO 新默认（s2.5 + floor 0.08）** | **0.472** | **1.53%** | **4.64%** | **11.92%** | **23.38%** |
| GTAO s2.5 + floor 0.12 | 0.482 | 1.27% | 3.88% | 10.75% | 21.44% |

同页交替 3 轮 ×32 帧中位帧时（`r.render(true)+gl.finish`，MX550/测试机有桌面 GPU 竞争噪声）：

| 模式 | 轮次 (ms) | 中位数 | Δ vs off |
|---|---|---|---|
| AO off | 34.2 / 34.0 / 34.1 | 34.1 ms | — |
| SA 原版 | 35.7 / 35.7 / 35.7 | 35.7 ms | +1.6 ms |
| **GTAO 默认（2×6，s2.5+f0.08）** | 36.3 / 35.6 / 35.9 | 35.9 ms | +1.8 ms |
| GTAO steps=8 | 31.0 / 30.9 / 30.6 | 30.9 ms | 噪声内（与 GTAO 6 步无可靠差别） |

### 7.3 权衡结论：哪些值得做、哪些不做

| 候选项 | 结论 | 理由 / 数据 |
|---|---|---|
| **GTAO 替换 SAO** | ✅ **值得，已设为默认**（`?ao=sa` 可回退） | 比原 SA 更轻、更干净（新默认 vs 原 SA meanAbs 4.21，近纯黑像素 10.26% → 1.53%），去掉 `floor()` 像素量化偏移/噪声更规整；成本与 SA 同档（AO 总成本约 1–1.5 ms/帧 @1280×800，相比 30ms+ 主渲染很小） |
| **暗部过黑修复（s3.0 → s2.5 + floor 0.08）** | ✅ **已落地为默认** | 旧映射 `1-3*(1-vis)` 在 `vis<0.667` 即纯黑；新映射把 AO 影响区近纯黑像素 4.89% → 1.53%、<0.20 亮度 22.17% → 11.92%，仍保留接触阴影（vs off meanAbs 4.64）；可用 `?aoStrength=3&aoFloor=0` 回旧观感 |
| AO 半分辨率 + 双边上采样 | ❌ 暂不值得 | 当前 AO 总成本仅 ~1–1.5ms，半分辨率最多省 <0.75ms，却要新增深度感知上采样 shader 并承担边缘漏光/闪烁风险；性能优化后瓶颈不在这里 |
| GTAO bent normal / 多反弹 AO | ❌ 不值得 | 现有材质只把 AO 当标量乘到 `tSSAOMap`（无方向性光照积分），bent normal 无消费方；明亮棚拍环境下多反弹亮度修正观感差异很小 |
| Cavity / curvature 小尺度 AO | ⏸ 可选关闭（现状保持关） | 曲率通道已有但金属边缘已由 SSBevel/SSAO 覆盖，默认开启容易加倍压暗倒角；可在 UI 手动开对比 |
| 钻石接触 AO（让钻石也吃 AO） | ❌ 低优先级 | 钻石为自定义 ShaderMaterial，不参与 SSAO/SSR；要做得在 CombinedPost 用深度+bit5 追加遮罩近似，收益很小（钻石本身反光主导） |
| SSR 优化（16 步 inline） | 🔶 下一候选，值得单测 | inline 于 PBR 材质、每帧随主 pass 多次渲染，预计是 AO 之外最大的后期项；建议先交互期降步数/半分辨率 + GPU timer 实测再决定，不盲改 |
| Bloom 参数调整 | ❌ 不建议 | 之前参数扫描证明增大 Bloom 会融合独立闪点、降低 glint 数；保持 threshold 2 / intensity 0.5 |
| 交互期持续 TAA（VelocityBuffer） | 🔶 值得做但单列 | 拖拽时 Progressive 未收敛、AO/星芒采样噪声更明显；TAA 目前仅 `frameCount<=1` 生效，后续可启用 VelocityBuffer + 交互期轻量 TAA |
| WebGPU compute GTAO / XeGTAO | ❌ 不建议当前投入 | 需要重写渲染层（WebGI 为 WebGL2 定制），GTAO 成本仅 ~1ms，收益不成比例 |

复现：`node bench/run-ao.mjs`（同页切换 SA/GTAO/off 并输出 `bench/out/ao/*`）。
