# 05 — 闪亮钻石效果优化与基准记录

- 基线提交：`0a6364d`（main）
- 日期：2026-12-24
- 相关代码：`app/sparkle-polish.mjs`（闪亮/物理修正）、`app/sparkle-perf.mjs`（性能优化）、`app/index.html`（接入）
- 基准工具与原始数据：`bench/`（`run-bench.mjs`、`summarize.mjs`、`README.md`、`RESULTS.md`、`out/`）

## 1. 目标与结论摘要

围绕「钻石闪亮 / 火彩」在**不改 bundle、不改 `modules/` 只读切片、不改 GLB** 的前提下，做了一轮
「基准测量 → 改动 → 对比 → 记录」：

1. 修正 `diamond_frag` 的三处近似问题（f0 硬编码 2.4、色散 R/B 方向反了、`boostFactors` 在弹射循环里指数叠加）。
2. 按宝石种类写入 IOR / 色散物理预设（金刚石、刚玉、石英、橄榄石、黝帘石），把 15 个误命名为
   `diamond-blue` 的粉色材质拆为 `diamond-pink`，给所有彩色宝石补上真实色散（原先全部为 0）。
3. 为低 IOR 宝石增加两项**美术补偿**（反射亮度按新旧 F0 换算、体色吸收按种类倍率放大），避免彩宝发白发灰。
4. 法线捕获立方体贴图默认保持 512（曾尝试 512→256 省显存，但导致钻石内部块状/锯齿伪影，已回退为 0=保持 512）。
5. 基准结果（同掩码 1280×800）：相对原版，**彩色闪点 +52.2%**、整体彩度持平（0.1914→0.1913）、
   亮度 −1.7%、饱和火彩占比 −18.2%（低 IOR 物理化后内部弹射减少的预期结果）、高频细节持平；每帧
   shader 成本无变化（仅 uniform 数值变化）。

## 2. 最终生效改动

### 2.1 `app/sparkle-polish.mjs`（运行时注入，加载 GLB 后调用一次）

通过 `MaterialExtender` / `DiamondPlugin` 公共 API 完成：

| # | 改动 | 说明 | 开关（URL 查询参数） |
|---|---|---|---|
| 1 | f0 跟随 IOR | `float f0=(2.4-n1)/(2.4+n1)` 3 处替换为 `(refractiveIndex-n1)/(refractiveIndex+n1)`；菲涅尔反射与各向同性透射/反射因子随材质 IOR 变化 | `f0=0` 关闭 |
| 2 | 色散方向修正 | 原 `+rIndexDelta` 赋给 R、`-rIndexDelta` 赋给 B（蓝光 IOR 更高等，应相反）；交换为 R←−delta、B←+delta | `dispersionSwap=0` 关闭 |
| 3 | boost 叠加修正 | `attenuationFactor*=brdfReflected*boostFactors` 改为 `attenuationFactor*=brdfReflected`；`boostFactors` 只在出射输出乘一次，不再随弹射次数指数漂移 | `boostFix=0` 关闭 |
| 4 | 宝石种类物理预设 | 按材质名 + 体色归类，写入 IOR 与 dispersion（±，总跨度 2×） | `species=0` 关闭 |
| 5 | 粉色材质拆分 | `diamond-blue` 23 个材质中 `color.r > 1.05*color.b` 的 15 个粉色材质运行时时改名为 `diamond-pink`（原 8 个蓝色保留 `diamond-blue`）；原名称记录在 `material.userData.__sparkleOriginalName` | `splitPink=0` 关闭 |
| 6 | 美术补偿 | `reflectivity *= F0(oldIor)/F0(newIor)`；`absorptionFactor *= 种类倍率`（sapphire 1.8 / amethyst 1.8 / peridot 2.0 / tanzanite 1.6 / diamond 1.0） | `reflMatch=0` / `absComp=0` 关闭 |
| 7 | 可选色散增强 | 在物理预设上再乘 `dispersionBoost`，默认 1（物理值） | `dispersionBoost=1.2` 等 |
| 8 | 捕获图分辨率 | 默认 `captureRes=0` 保持 GLB 自带 512；可手动设 256/128 压显存但会产生内部块状锯齿 | `captureRes=256` |

宝石种类预设（66 个材质全部覆盖）：

| 种类（runtime 归类） | 材质数 | 原 IOR / dispersion | 新 IOR / dispersion | 物理参考 |
|---|---|---|---|---|
| `diamond`(5) + `diamond-blue`(8) + `diamond-pink`(15) | 28 | 1.96–2.6 / 0–0.013（`diamond-blue`=2.6/0.013） | **2.417 / 0.022**（总 0.044 = B–G 色散） | 金刚石 n≈2.417（589 nm），B–G 色散≈0.044；彩钻颜色来自杂质/晶格吸收，与 IOR 无关 |
| `sapphire-pink` | 13 | 2.4 / 0 | **1.77 / 0.009**（总 0.018） | 刚玉 n≈1.76–1.77，双折射 0.008，色散≈0.018 |
| `amethist` | 6 | 2.22 / 0 | **1.55 / 0.0065**（总 0.013） | 石英 n≈1.54–1.55，双折射 0.009，色散≈0.013 |
| `peridot` | 7 | 2.65 / 0 | **1.67 / 0.010**（总 0.020） | 橄榄石 n≈1.65–1.69，双折射 0.036，色散≈0.020 |
| `tansanit` | 12 | 1.91 / 0 | **1.695 / 0.0095**（总 0.019） | 黝帘石 n≈1.69–1.70，双折射≈0.009，色散≈0.019，多色性 |

运行后材质名快照：`diamond×289, diamond-pink×15, diamond-blue×8, sapphire-pink×13, tansanit×12, peridot×7, amethist×6`。
注意：`diamond` 名下的 5 个材质体色含蓝/青/粉/红/白；颜色物理上由各自 `color` 在 Beer-Lambert 体吸收中决定。

### 2.2 `app/index.html`

```js
import { installSparklePolish } from './sparkle-polish.mjs';
...
await viewer.load('../assets/collibriring.glb');
installSparklePolish(viewer); // 默认启用全部优化
```

### 2.3 未改动的部分

- `Diamond3d/modules/**`、`app/viewer-readable.mjs`、`assets/collibriring.glb`、`runtime/**` 均未修改，保持原样。
- 原先的 `bench/out/after-v1` 记录对应中间版本（shader 修正 + dispersion×2 + capture 256），仅作历史保留。

## 3. 基准测试与对比记录

### 3.1 方法（详见 `bench/README.md`）

- 测试机：Chrome headless（Playwright）+ ANGLE D3D11 + NVIDIA MX550，1280×800，固定默认视角、隐藏 UI、暂停应用 rAF。
- **视觉采集**：完整管线（SSR/SSAO/TAA/Progressive/Bloom/ACES），先 3 轮 ×32 帧预热冲洗时域历史，再采集第 4 轮 32 帧；`gl.readPixels` 统计 + Playwright 截图逐像素 diff；钻戒钻石区域由掩码 `bench/out/before/diamond-mask.png`（覆盖约 37.6% 像素）限定。同状态重复噪声：`meanLum ≤0.0005`、`satFire ≤0.10pp`、`chroma ≤0.0009`、`glints ±~2%`。
- **性能采集**：同页交替 `A,B,A,B,A,B` 各 32 帧（每轮丢前 2 帧，取 3 轮 90 帧中位数），用 `variant/baseline` 比值抵消共享 GPU 负载/降频漂移。
- 指标定义：`chromaMean`（彩度）、`satFirePct`（彩色火彩亮斑像素占比）、`glints`（3×3 局部亮度极大值且对比 ≥0.10 的闪点数）、`coloredGlints`（其中彩度 >0.18 的数量）、`glintEnergy`（闪点强度之和）、`hfEnergy`（高频细节）、`diffVsRef`（与 before 基线截图的逐像素平均绝对差，0–255）。

### 3.2 基线快照（before）

- 场景：1186 mesh；350 个钻石节点共用 5 个几何体、66 个 `DiamondMaterial`；法线捕获图 5 张共享 512×512×6×RGBA16F = **60 MiB**。
- 管线：RGBM16 HDR（max 16）、Progressive 32 帧 + TAA(0.88/0.97)、Bloom(threshold 2 / intensity 0.5 / iterations 4 / radius 0.6)、ACES、SSR(16 步)、SSAO(0.25)、SSBevel；ChromaticAberration 关闭。
- 材质分布（原 GLB）：`rayBounces=5`×66；`dispersion` 0×39 / 0.013×23 / 0.012×2 / 0.0098×1 / 0.0087×1；`refractiveIndex` 2.6×24 / 2.4×14 / 1.91×12 / 2.65×7 / 2.22×6 / 2.17×2 / 1.96×1；`boostFactors` 有美术手调值（含 1 个负值 `(-0.3,1,1)`）。
- 基线钻石区域：`meanLum=0.4996, p99=0.972, b90=2.811%, b95=1.558%, clipped=0.886%, chroma=0.1914, satFire=7.953%, glints=2602, coloredGlints=69, glintEnergy=631.1, hf=43.767`。

### 3.3 Before 参数扫描（单变体 vs 同页基线，完整表见 `bench/RESULTS.md §2`）

| 变体 | 性能 ratio | dMean | chroma | fire% | glints | coloredGlints | glintE | 结论 |
|---|---|---|---|---|---|---|---|---|
| baseline | 1.019 | 0.4996 | 0.1914 | 7.953 | 2602 | 69 | 631.1 | 噪声基准 |
| dispersion×2 | 1.022 | 0.4995 | 0.1932 | 8.316 (+4.6%) | 2563 | 95 (+37.7%) | 625.7 | 零成本火彩增强（后被物理预设替代） |
| envIntensity×1.2 | 1.031 | 0.5304 (+6.2%) | 0.1834 (−4.2%) | 7.810 | 2796 | 76 | 631.6 | 不采用：过曝 +18%、彩度下降 |
| rayBounces 3 / 8 | 0.991 / 0.991 | 0.4991 / 0.4992 | 0.1815 / 0.1947 | 5.662 / 8.933 | 2370 / 2841 | 58 / 110 | 573.3 / 688.9 | 保持 5；8 可作高画质开关 |
| bloom threshold 1.5 / intensity 0.8 | 0.997 / 0.991 | 0.5098 / 0.5156 | 0.1903 / 0.1901 | 7.849 / 7.749 | 2499 / 2425 | 69 / 74 | 585.0 / 568.7 | 不采用：光晕融合独立闪点，高频下降 |
| capture 256 / 128 | 0.997 / 1.023 | 0.4996 / 0.4998 | 0.1908 / 0.1908 | 8.124 / 8.162 | 2648 / 2640 | 86 / 84 | 645.3 / 637.5 | 显存 60→15/3.75 MiB；256 曾采用，后因锯齿回退 |
| fix_f0_disp | 1.009 | 0.4934 | 0.2021 (+5.6%) | 7.633 | 2675 | 70 | 651.4 | 采用 |
| fix_boost | 1.028 | 0.4992 | 0.1893 | 7.594 | 2610 | 74 | 631.4 | 采用 |
| fix_all | 0.967 | 0.4928 | 0.1996 | 7.229 | 2672 | 71 | 652.8 | 三项修正合并 |
| candidate（+disp×2+capture256） | 1.003 | 0.4929 | 0.2008 | 7.828 | 2691 | 106 | 654.6 | 中间版组合 |

### 3.4 中间版 after-v1（已存档于 `bench/out/after-v1`）

- 改动：f0 / 色散方向 / boost 修正 + dispersion×2 + capture 256。
- 结果：`chroma 0.2021 (+5.6%)`、`glints 2706 (+4.0%)`、`coloredGlints 112 (+62.3%)`、`glintEnergy 657.8 (+4.2%)`、`hf 44.823 (+2.4%)`、`dMean 0.4920 (−1.5%)`；显存 15 MiB；性能 ratio 0.979（−2.1%，噪声内）。
- **问题**：capture 256 在页面肉眼验收中出现钻石内部块状/锯齿，裁剪放大对比（512/256/128）确认：128 严重、256 已有切面亮斑错位、512 干净 → `captureRes` 默认回退 0（保持 512，显存回到 60 MiB，详见 `bench/RESULTS.md §6`）。

### 3.5 最终版 after（物理预设 + 粉色拆分 + 补偿，`bench/out/after`）

| 指标（钻石掩码） | before 原版 | **after 最终版** | Δ | 对照 `?sparkle=0` | 对照 `?species=0`（仅 shader 修正） | 对照 `?reflMatch=0&absComp=0`（无补偿） |
|---|---|---|---|---|---|---|
| `meanLum` | 0.4996 | 0.4910 | −1.7% | 0.4996 | 0.4920 | 0.4998 |
| `chromaMean` | 0.1914 | 0.1913 | −0.05% | 0.1914 | **0.2008** | 0.1814 |
| `satFirePct` | 7.953% | 6.509% | −18.2% | 7.951% | 7.165% | 7.254% |
| `glints` | 2602 | 2540 | −2.4% | 2596 | 2666 | 2547 |
| `coloredGlints` | 69 | **105** | **+52.2%** | 71 | 73 | 106 |
| `glintEnergy` | 631.1 | 610.7 | −3.2% | 629.9 | 650.4 | 610.3 |
| `hfEnergy` | 43.767 | 43.798 | +0.1% | 43.747 | 44.752 | 43.057 |
| `b90` / `b95` / `clipped` | 2.811 / 1.558 / 0.886 | 2.806 / 1.484 / 0.886 | — | 2.814 / 1.558 / 0.888 | 2.787 / 1.539 / 0.893 | 2.827 / 1.489 / 0.905 |
| 截图 diff vs before（meanAbs / >4 / >16） | — | **7.118 / 29.69% / 17.04%** | — | 0.704 / 4.40% / 1.04% | 2.431 / 22.19% / 4.43% | 6.575 / 28.71% / 16.07% |
| 每帧性能（同页 A/B 交替 ratio） | — | 0.983（−1.7%，no-op 自检噪声 ±2%） | 无变化 | 1.011 | 1.002 | 0.998 |
| 法线捕获图显存 | 60 MiB（512²） | 60 MiB（512²，默认保持） | 无锯齿 | — | — | — |

**解读**

- 按种类物理化（after vs `species=0`）：整体亮度基本不变（−0.2%），彩度 −4.7%，饱和火彩 −9.1%，闪点 −4.7%，闪点能量 −6.1%，**彩色闪点 +43.8%**。降 IOR 后全反射临界角变大、内部弹射与菲涅尔再反射减少（物理正确），画面略「静」但彩宝有真实色散。
- 美术补偿有效：对比无补偿组，彩度 0.1814→0.1913（+5.5%），亮度 −1.8%，闪点/闪点能量基本不变。
- 性能：仅改 uniform 数值，shader/pass/指令数不变，无新增编译；交替自测 ratio 0.983（噪声内），每帧成本与 before 相同。
- 观感截图：`bench/out/after/baseline.png`（最终版）、`species_off.png`、`species_nocomp.png`、`sparkle_off.png`；局部 2× 裁剪 `bench/out/after/crops/`（`baseline-blue/red.png`、`species_off-blue/red.png`）。

## 4. 运行时开关

| URL 参数 | 作用 |
|---|---|
| `?sparkle=0` | 全部关闭（回到原版） |
| `?species=0&splitPink=0` | 关闭种类物理预设与粉色拆分（保留 f0/色散方向/boost 修正） |
| `?reflMatch=0` / `?absComp=0` | 关闭反射亮度补偿 / 体色吸收补偿 |
| `?f0=0` / `?dispersionSwap=0` / `?boostFix=0` | 关闭对应 shader 修正 |
| `?dispersionBoost=1.2` | 在物理预设上再放大色散火彩 |
| `?captureRes=256` | 捕获图降到 256（显存 15 MiB，已知有内部块状锯齿） |

## 5. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
node scripts/serve.mjs                 # http://localhost:5590/Diamond3d/app/
# 基准
node bench/run-bench.mjs --stage=before
node bench/run-bench.mjs --stage=after --variants=baseline,species_off,species_nocomp,sparkle_off ^
  --ref-url=/Diamond3d/bench/out/before/baseline.png ^
  --mask-url=/Diamond3d/bench/out/before/diamond-mask.png
node bench/summarize.mjs bench/out/before/results.json bench/out/after/results.json
```

## 6. 文件清单

| 文件 | 说明 |
|---|---|
| `Diamond3d/app/sparkle-polish.mjs` | 新增：运行时闪亮优化模块（shader 修正 + 种类预设 + 粉色拆分 + 美术补偿 + 可选捕获图重烘焙） |
| `Diamond3d/app/sparkle-perf.mjs` | 新增：运行时性能优化（跨 parent 钻石实例化 350→66 draw；非钻石静态合批 833→2；`?perf=0` / `?instancing=0` / `?mergeStatic=0`） |
| `Diamond3d/bench/out/perf/**` | 新增：性能基准结果（draw calls 2940→210、CPU 提交/帧时 29.8→2.6ms、视觉 A/B 截图） |
| `Diamond3d/app/sparkle-effects.mjs` | 新增：效果增强（rayBounces 8 / 色散 ×1.25 / 逐材质 env 旋转差 / 钻石星芒 glint；`?fx=0` 可关） |
| `Diamond3d/bench/run-views.mjs` · `EFFECT-ITERATIONS.md` · `out/effect/**` | 新增：多视图效果迭代截图（4 视角 × v0–v4 + 2×2 拼图）+ 指标/diff 记录 |
| `Diamond3d/app/sparkle-ao.mjs` | 新增：GTAO 风格 horizon-based AO 运行时替换原螺旋 SAO（`?ao=gtao` 默认 / `?ao=sa` / `?ao=off`，`?aoStrength=2.5&aoFloor=0.08&aoSlices=2&aoSteps=6` 可调） |
| `Diamond3d/bench/run-ao.mjs` · `out/ao/**` | 新增：AO 对比脚本与截图/裁剪/差异拼图/帧时（`EFFECT-ITERATIONS.md §7`） |
| `Diamond3d/app/sparkle-realism.mjs` | 新增：真实性模式（默认开启；`?real=0` 回 showcase）：Abbe/Cauchy 物理色散 / 保留原体色与 boost 并分品种加深吸收 / 出口三通道色散（`?realPath=1` 全路径 + 双折射）/ 坦桑多色性 / 物理 reflectivity / 关星芒 |
| `Diamond3d/app/sparkle-hull.mjs` | 新增：主石凸包切面精确追踪（89 凸包平面 `uHullPlanes[112]` 精确求交替代 512 cubemap 近似；`?hull=0` 回退，`__sparkleHull.setEnabled()` 同页 A/B） |
| `Diamond3d/bench/run-hull.mjs` · `out/hull/**` | 新增：主石凸包 ON/OFF 同页 A/B 截图/裁剪/拼图/中心框指标/diff/帧时 |
| `Diamond3d/bench/run-realism.mjs` · `REALISM-EVALUATION.md` · `out/realism/**` | 新增：真实性模式评估脚本、多视图截图/拼图/裁剪、指标与评估记录 |
| `Diamond3d/app/index.html` | 修改（+4 行）：引入 `installSparklePolish` 并在 `viewer.load()` 后调用 |
| `Diamond3d/bench/run-bench.mjs` | 新增：基准脚本（视觉/性能/diff，含 URL 变体对照） |
| `Diamond3d/bench/summarize.mjs` | 新增：结果汇总表格输出 |
| `Diamond3d/bench/README.md` | 新增：测试方法、指标定义、变体说明、复现 |
| `Diamond3d/bench/RESULTS.md` | 新增：before / after-v1 / after 完整记录与参数扫描 |
| `Diamond3d/bench/out/**` | 新增：原始 `results.json`、基线/变体截图、钻石掩码、2× 裁剪图（约 20 MiB） |
| `Diamond3d/report/05-SPARKLE-OPTIMIZATION.md` | 本文档：改动整理与基准结论 |
| `Diamond3d/README.md` | 修改：增加「闪亮效果优化」入口说明 |

## 7. 已知限制与后续建议

- **双折射 / 多色性未模拟**：当前 shader 每材质单标量 IOR + 出射三通道色散；蓝宝/紫晶/橄榄/坦桑的双折射（光线加倍/彩虹重影）与坦桑多色性（蓝/紫/粉随视角变化）只有真实 IOR/色散近似，可后续用双通道光线或视角混色近似。
- **体吸收为单 RGB tint**：`color` 在 Beer-Lambert `exp(-r*(1-color))` 中同时决定色相与饱和度，不是真实吸收光谱；蓝钻/粉钻/蓝宝等目前用美术给定的体色。
- **美术参数仍保留**：`reflectivity`、`absorptionFactor`（含补偿倍率）、`boostFactors`、`gammaFactor` 是非物理调色参数；如要更纯粹物理可逐步清理，但观感会明显变化。
- **观感差异**：物理 IOR 下调后彩色宝石整体比原版略「静」（火彩占比 −18.2%），这是全反射减少的真实结果；如想找回更炸的火彩可尝试 `?dispersionBoost=1.2` 或调高 `sparkle-polish` 中 `SPARKLE_SPECIES_ABSORPTION_COMP` / 为特定种类增加 boost 补偿后重新 bench。
- **captureRes=256/128 不推荐**：内部块状锯齿已确认由低分辨率法线捕获立方体贴图 + 法线/距离边界线性过滤导致；默认保持 512（60 MiB，5 张共享图）。
- **后续候选**：`rayBounces=8`（before 扫描：fire +12.3%、glints +9.2%，性能噪声内，移动端风险待评估）、恢复钻石专用环境 HDR / env2/env3 差异化、钻石专属星芒/glint pass、`onBeforeRender` 复用 Euler 减少 GC。

## 8. 后续性能优化（已落地，详见 `bench/RESULTS.md §8`）

- 新增 `app/sparkle-perf.mjs`：**跨 parent 钻石实例化**（350 mesh 中 4 组 157/55/41/35 共 288 个合成 4 个 `InstancedMesh`，其余 62 个单件）＋**非钻石静态合批**（833 个共享铂金材质 mesh 按属性布局合成 2 个 mesh）。
- 结果（`bench/out/perf/results.json`）：每帧 draw calls **2940 → 210（−92.9%）**，场景 mesh 1186 → 71；同页 A/B 交替测量单帧 **29.8ms → 2.6ms（ratio 0.087，−91.3%）**，CPU 提交耗时同为 29.8ms → 2.6ms（原场景在 WebGL/ANGLE 下是 draw-call/CPU 受限）；三角形数 +9.2%（合并环整体渲染）；视觉同页 A/B 差 meanAbs 0.61/255（重复噪声 0.35），肉眼无差别；拾取/材质面板验证通过。
- 运行时开关：`?perf=0` 全关、`?instancing=0`、`?mergeStatic=0`；`window.__sparklePerf = { apply, revert, stats }`。

## 9. 效果增强迭代（2026-12-28，详见 `bench/EFFECT-ITERATIONS.md`）

新增 `app/sparkle-effects.mjs`（在 polish / perf 之后调用），按迭代逐步叠加并用 `bench/run-views.mjs` 每次截图 4 个固定视角（default + CameraView1/2/3）存到 `bench/out/effect/<v0..v4>/`，记录在 `bench/EFFECT-ITERATIONS.md`：

| 迭代 | 改动 | 默认视图 fire% | glints | coloredGlints | glintEnergy | clipped% |
|---|---|---|---|---|---|---|
| v0 基线 | `?fx=0` | 6.558 | 2437 | 104 | 586.1 | 0.884 |
| v1 | +`rayBounces 8` | 7.523 | 2537 | 113 | 610.6 | 1.005 |
| v2 | +`dispersion ×1.25` | 7.792 | 2514 | 132 | 601.8 | 1.060 |
| v3 | +逐材质 `envMapRotationOffset`（±0.35 rad） | 7.938 | 2603 | 144 | 641.6 | 1.114 |
| **v4（默认）** | +钻石星芒 glint（CombinedPost 扩展 + GBuffer bit3 掩码） | **8.255 (+25.9%)** | **2802 (+15.0%)** | **163 (+56.7%)** | **670.8 (+14.5%)** | **2.425** |

- 最终默认：`rayBounces=8, dispersionBoost=1.25, envRotationSpread=0.7, glintIntensity=0.3, glintThreshold=3.0, glintRadius=64`；URL 开关 `?fx=0`、`?rays=5`、`?disp=1`、`?envSpread=0`、`?glint=0`、`?glintIntensity=` 等可逐项回退。
- 实测帧耗时：效果增强后仍受性能优化红利（draw calls 210/帧），`r.render+finish` 6–7ms 量级（MX550，测试机负载波动下 5–30ms 不等）。

## 10. AO 升级 GTAO 与后期权衡（2026-12-28 追加，详见 `bench/EFFECT-ITERATIONS.md §7`）

- 新增 `app/sparkle-ao.mjs`：运行时将 `SSAOPass` 的螺旋 SAO shader 替换为 **GTAO**（2 slices × 6 steps、horizon 余弦可见性、IG 噪声+帧抖动、沿用原 bilateral/输出打包/选择标记 bit3）；默认 `strength=2.5`、`floor=0.08`（2026-12-29 暗部过黑修复）、`radius=1.0`。
- 暗部过黑修复：旧默认 `strength=3.0` 的 `clamp(1-3*(1-vis))` 在 `vis<0.667` 直接压到纯黑；改为 `2.5` + AO 下限 `0.08`（`ao = floor + (1-floor)*ao`）。AO 影响区内近纯黑（<0.06 亮度）像素 4.89% → **1.53%**、<0.20 亮度 22.17% → **11.92%**（SA 原版 10.26% / 28.54%），仍保留接触阴影（vs off meanAbs 4.64）。
- 同页对比（`bench/out/ao/`，截图+拼图+帧时）：
  - 新默认 GTAO vs AO off：meanAbs 4.64（旧默认 6.80、原 SA 8.11）；vs 原 SA：meanAbs 4.21；
  - 帧时（同页交替）：off 34.1ms / SA 35.7ms / GTAO 35.9ms / GTAO steps8 30.9ms（噪声内）→ AO 总成本约 1–1.5ms/帧，GTAO 与 SA 同档；
  - 开关：`?ao=gtao|sa|off`，`?aoStrength=2.5&aoFloor=0.08`（`?aoStrength=3&aoFloor=0` 回旧默认）、`?aoSlices=2&aoSteps=6`。
- 权衡：GTAO 替换值得做（已默认）；半分辨率 AO、bent normal/多反弹、钻石接触 AO、Bloom 参数调整、WebGPU compute AO 暂不值得；SSR 步数/半分辨率与交互期 TAA 列为下一批候选单测。
- 修复：钻石星芒掩码改用 GBuffer `flags.w bit5`（bit3 为 SSAO 投射标记）；`run-views.mjs` 的 v0–v4 截图/指标已按修复后 + GTAO 默认重新采集并更新 `EFFECT-ITERATIONS.md`（默认视图 fire 6.50→8.23%）。

## 11. 真实性模式与主石凸包追踪（2026-12-28 追加；12-29 泛白修复；12-30 Abbe 物理色散 + 主石凸包，详见 `bench/REALISM-EVALUATION.md`）

- 新增 `app/sparkle-realism.mjs`，**默认开启**（`?real=0` 回到 showcase 效果）：
  1. **Abbe/Cauchy 物理色散（12-30）**：`SPARKLE_SPECIES_PRESETS` 改为 Vd/半跨度 `(n−1)/(2Vd)`，RGB 对应 Fraunhofer C/d/F（656.27/587.56/486.13nm）：钻石 Vd 55.3 → ±0.01281（Sellmeier 校验 n_F−n_C=0.0256），粉蓝宝 72.2→±0.00533、紫晶 69.7→±0.00395、橄榄石 58→±0.00578、坦桑石 63→±0.00552；修正旧值（B–G 全跨度半值，对 C/d/F 过色散约 1.7×）；`?realDisp=1.72` 回旧 ±0.022 做 A/B；
  2. 体色标定 v2：保留每材质原体色与 artist `boostFactors`（负值钳到 0），按品种加深吸收——蓝钻 1.55×conc、粉/红钻 1.75/1.9×conc、绿钻 1.65×conc（`conc = 0.85 + 0.35 × 原色饱和度`），紫晶/橄榄/坦桑保留原色深度，粉蓝宝原色近白改为校准饱和粉 `(0.96,0.54,0.78)/abs 1.8`；
  3. 默认出口三通道色散（stock 共享内部路径，各通道独立出射 IOR/临界角/Fresnel，8 弹射）——修复全路径 R/G/B 独立弹射造成的彩虹/白色泛白；`?realPath=1` 切全路径 R/G/B 独立弹射 + 双折射双路径平均（38 彩宝）作为最大火彩 opt-in；
  4. 坦桑石视角多色性（蓝紫↔紫粉，12 材质；默认模式用 absorption 行 patch 注入）；
  5. `reflectivity=0.5`（物理 F0）、关闭星芒 glint；Bloom/ACES 保留。
- 新增 `app/sparkle-hull.mjs`（**默认开启**，`?hull=0` 回退 cubemap）：
  - 对最大钻石网格（主石 `Brillant350`，材质红钻，局部半径 8.155）的 58 个唯一顶点做增量 3D 凸包（~1.7ms），在着色器归一化 offset 空间得到 **89 个凸包平面**（`vec4 uHullPlanes[112]`），片元逐弹射精确求交（`getRefractionColorHull`），替代 512 法线/距离 cubemap + 2 平面近似；保留 Fresnel/TIR/Beer–Lambert/出口色散/坦桑多色性；
  - 同页 A/B（`bench/out/hull/`）：帧时 on 36.7ms / off 36.4ms（+0.3ms，ratio 1.008，噪声内）；主石中心框 `chromaMean 0.1972 → 0.2041 (+3.5%)`、`satFirePct 11.475% → 11.741%`、`clipped 2.275% → 2.363%`；ON/OFF diff `meanAbs 3.398`（>4px 23.85% / >16px 12.01% / >40px 4.90%）；切面边界更锐利、大片反射更完整；
  - `window.__sparkleHull.setEnabled(bool)` 通过 `uHullOn` 同页切换（无需重编译）。
- 多视图评估（`bench/out/realism/`，5 模式 × 4 视图：showcase / real_prev 过色散+cubemap / real_abbe / real 新默认 / real_full）：
  - 默认视图：showcase → 新默认 `chromaMean 0.1880 → 0.2043 (+8.7%)`、`satFirePct 8.105% → 12.114% (+49.5%)`、`meanLum 0.5240 → 0.4969 (−5.2%)`、`clipped 2.469% → 2.151% (−0.32pp)`、`glints 2987 → 2487`（星芒移除）；
  - Abbe 校准 A/B（旧 ±0.022 → 新 ±0.01281，cubemap）：default `chroma 0.2021 → 0.2002 (−0.9%)`、`satFire 12.142% → 11.926% (−1.8%)`，四视图平均 fire 10.076% → 9.895%；物理正确性提升且火彩几乎无损失；
  - 四视图平均：新默认 fire 9.921% vs showcase 7.332%（+35.3%）、chroma 0.183 vs 0.182、clipped 1.279% vs 1.376%；vs showcase diff 平均 meanAbs 2.876（>16px 7.44%）。
- 真实性结论：物理一致性（Abbe/Cauchy 色散/品种吸收/多色性/去夸张）与体色深度兼顾，主石切面由 cubemap 近似升级为精确凸包求交；仍缺场景耦合（戒托/邻石反射）、焦散、包裹体/净度、连续光谱（>3 通道，可参考 pleochroma 的 8 通道 HWSS）与偏振级双折射、GTAO 多反弹等。
- 开关：`?real=0` showcase；`?hull=0` 回退 cubemap；`?realDisp=1.72` 旧色散；`?realPath=1` 全路径 + 双折射；`?realSpec=0` / `?realBiref=0` / `?realPleo=0` / `?realBoost=0` / `?realRefl=0` / `?realNeutral=0` / `?realGlint=1` / `?realBounces=5`。
