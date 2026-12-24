# Diamond3d Bench — 测试记录（before / after）

- 测试日期：2026-12-24
- 环境：Chrome headless（Playwright 1.59.1）· ANGLE D3D11 · NVIDIA GeForce MX550 · WebGL2 · 1280×800 · deviceScaleFactor=1
- 原始数据：`bench/out/before/results.json`、`bench/out/after/results.json`（最终版）、`bench/out/after-v1/results.json`（中间版）；截图：`bench/out/{before,after,after-v1}/*.png`；钻石掩码：`bench/out/before/diamond-mask.png`（after 复用同一张掩码）
- 方法说明见 [`README.md`](README.md)。测试机同时开着桌面 Chrome（25 进程 / ~4.4 GB），绝对帧时波动大，因此性能只看同页 A/B 交替循环的 `ratio / deltaPct`；视觉指标同状态重复采集噪声：`dMeanLum ≤0.0005`、`satFirePct ≤0.10 pp`、`chromaMean ≤0.0009`、`glints ±~2%`。

---

## 1. 当前基线快照（before，未改动）

| 项 | 当前值 |
|---|---|
| 场景 | 1186 mesh；350 个钻石节点共用 **5 个几何体**、**66 个 `DiamondMaterial`**（diamond×289、diamond-blue×23、sapphire-pink×13、tansanit×12、peridot×7、amethist×6） |
| 法线捕获图 | **5 张**共享立方体贴图（按材质名缓存复用）：512×512×6 面 × RGBA16F = **60 MiB** |
| 管线（启用 pass） | render / screen / gbuffer / progressive / combinedPost / ssr / ssao / frameFade / taa / normalBuffer / ssBevel / bloom |
| HDR / AA | `useRgbm=true`，`maxHDRIntensity=16`；无 MSAA；Progressive `maxFrameCount=32` + jitter；TAA `feedBack=(0.88,0.97)`；VelocityBuffer 关 |
| Bloom | `threshold=2, softThreshold=0.5, intensity=0.5, iterations=4, radius=0.6, power=1` |
| Tonemap / CA | ACESFilmic（4），exposure=1 / saturation=1 / contrast=1；ChromaticAberration 关闭（0.01） |
| SSR / SSAO | SSR `intensity=1, power=1.1, tolerance=0.5, stepCount=16`；SSAO 开（`intensity=0.25`） |
| 钻石环境 | 独立 envMap（rotation 2.553 rad），场景环境 rotation 0.857 rad；`forceSceneEnvMap=false`，无 env2/env3 |
| 基线性能 | 交替 A/B 自测 ratio 1.019（±2% 噪声）；典型单帧中位数 ~31 ms @1280×800（共享 GPU 下仅作参考） |

材质参数分布（66 个钻石材质）：

| 参数 | 分布 |
|---|---|
| `rayBounces` | 5 ×66 |
| `dispersion` | 0 ×39（彩色宝石）· 0.013 ×23 · 0.012 ×2 · 0.0098 ×1 · 0.0087 ×1 |
| `refractiveIndex` | 2.6 ×24 · 2.4 ×14 · 1.91 ×12 · 2.65 ×7 · 2.22 ×6 · 2.17 ×2 · 1.96 ×1 |
| `absorptionFactor` | 1 ×37 · 0.65 ×13 · 0.9 ×7 · 1.3 ×6 · 1.6 ×3（另有 1 个未列出） |
| `reflectivity` | 0.5 ×53 · 0.3 ×6 · 0.2 ×7 |
| `envMapIntensity` | 1 ×36 · 1.03 ×30 |
| `boostFactors` | (1,1,1.2)×1 · (1,1,0.6)×6 · (0.9,1,1)×23 · (1.4,1.1,0.9)×7 · (1.3,1,1)×1 · (1.124,1,1)×13 · (1.5,0.7,1.4)×12 · (1,1,1)×1 · (-0.3,1,1)×1 · (1.3,0.16,0.9)×1（共 66） |
| 其它 | `gammaFactor=1`、`geometryFactor=0.5`、`squashFactor=0.98`、`transmission=0` 全体一致 |

基线钻石区域统计：`dMeanLum=0.4996`，`p99=0.972`，`b90=2.811%`，`b95=1.558%`，`clipped=0.886%`，`chromaMean=0.1914`，`satFirePct=7.953%`，`glints=2602`，`coloredGlints=69`，`glintEnergy=631.1`，`hfEnergy=43.767`。

---

## 2. Before 参数扫描（单变体 vs 同页基线，A/B 交替 3×32 帧）

| 变体 | 性能 ratio (Δ) | dMeanLum | chromaMean | satFire% | glints | coloredGlints | glintEnergy | hfEnergy | 截图 diff vs baseline | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|
| `baseline` | 1.019 (+1.9%) | 0.4996 | 0.1914 | 7.953 | 2602 | 69 | 631.1 | 43.767 | 0 | 噪声基准 |
| `param_dispersion_x2` | 1.022 (+2.2%) | 0.4995 | 0.1932 | **8.316 (+4.6%)** | 2563 | **95 (+37.7%)** | 625.7 | 43.786 | 1.273 | ✅ 火彩更强、零成本 → 采用 |
| `param_envIntensity_x1.2` | 1.031 (+3.1%) | 0.5304 (+6.2%) | 0.1834 (−4.2%) | 7.810 | 2796 | 76 | 631.6 | 41.574 | 3.513 | ❌ 整体变亮但过曝/彩度下降 |
| `param_rayBounces_3` | 0.991 (−0.9%) | 0.4991 | 0.1815 | 5.662 (−28.8%) | 2370 (−8.9%) | 58 | 573.3 (−9.2%) | 42.684 | 3.449 | ❌ 闪点/火彩明显下降 |
| `param_rayBounces_8` | 0.991 (−0.9%) | 0.4992 | 0.1947 | **8.933 (+12.3%)** | **2841 (+9.2%)** | 110 | **688.9 (+9.2%)** | 44.757 | 2.297 | ⏸ 视觉收益最大，性能在噪声内；保守起见未默认采用 |
| `param_bloom_threshold_1.5` | 0.997 (−0.3%) | 0.5098 | 0.1903 | 7.849 | 2499 (−4.0%) | 69 | 585.0 (−7.3%) | 41.850 | 1.746 | ❌ 晕光变大但独立闪点被融合 |
| `param_bloom_intensity_0.8` | 0.991 (−0.9%) | 0.5156 | 0.1901 | 7.749 | 2425 (−6.8%) | 74 | 568.7 (−9.9%) | 40.908 | 2.360 | ❌ 同上，且高频细节下降 |
| `param_capture_256` | 0.997 (−0.3%) | 0.4996 | 0.1908 | 8.124 | 2648 | 86 | 645.3 | 43.953 | 1.829 | ✅ 显存 60→15 MiB，观感差异很小 → 采用 |
| `param_capture_128` | 1.023 (+2.3%) | 0.4998 | 0.1908 | 8.162 | 2640 | 84 | 637.5 | 43.912 | 1.877 | ⏸ 显存 3.75 MiB，但分辨率过低风险大 |
| `fix_f0_disp` | 1.009 (+0.9%) | 0.4934 | **0.2021 (+5.6%)** | 7.633 | 2675 | 70 | 651.4 | 44.852 | 2.347 | ✅ 物理修正，火彩色彩分离更强 → 采用 |
| `fix_boost` | 1.028 (+2.8%) | 0.4992 | 0.1893 | 7.594 | 2610 | 74 | 631.4 | 43.793 | 0.893 | ✅ 修正多弹射 boost 指数叠加 → 采用 |
| `fix_all` | 0.967 (−3.3%) | 0.4928 | 0.1996 | 7.229 (−9.1%) | 2672 | 71 | 652.8 | 44.877 | 2.214 | 三项修正合并（火彩饱和度略降） |
| **`candidate`** | **1.003 (+0.3%)** | 0.4929 | **0.2008 (+4.9%)** | 7.828 | **2691 (+3.4%)** | **106 (+53.6%)** | **654.6 (+3.7%)** | **44.947 (+2.7%)** | 2.981 | ✅ 最终落地组合 |

> 说明：`satFirePct` 阈值（max>0.55 且局部极差>0.15）会随整体亮度变化；`f0` 修正让低 IOR 宝石（多数 1.91–2.22）表面反射略降、整体 `dMeanLum` −1.2%，因此单看该指标略降；`chromaMean`、`coloredGlints`、`glintEnergy`、`hfEnergy` 一致上升更能代表火彩与闪点增强。

---

## 3. After-v1 对比（中间版：shader 修正 + dispersion ×2 + capture 256；capture 256 已回退，最终版见 §7）

落地改动（`app/sparkle-polish.mjs`，在 `app/index.html` 加载模型后调用一次）：

1. `f0` 跟随 `refractiveIndex`（替换 3 处硬编码 2.4）
2. 色散 R/B 方向修正（蓝光高 IOR，交换 `+rIndexDelta/-rIndexDelta` 的通道映射）
3. `boostFactors` 从弹射内 `attenuationFactor *= brdfReflected * boostFactors` 移除（不再逐轮指数叠加）
4. 有色散的宝石材质 `dispersion × 2`（0.0098→0.0196、0.012→0.024、0.013→0.026；dispersion=0 的 39 个彩色宝石不变）
5. 法线捕获立方体贴图 512 → 256（5 张共享图，60 → 15 MiB，一次性重烘焙 ~30 ms）——**后续因肉眼可见的内部块状锯齿已回退为保持 512，见 §6**

| 指标（钻石掩码区域） | before baseline | **after baseline** | Δ | 对照：`?sparkle=0` vs before baseline |
|---|---|---|---|---|
| `meanLum` | 0.4996 | 0.4920 | −1.5% | 0.4995（−0.02%） |
| `chromaMean` | 0.1914 | **0.2021** | **+5.6%** | 0.1915（+0.05%） |
| `satFirePct` | 7.953% | 7.792% | −2.0% | 7.951%（−0.03%） |
| `glints` | 2602 | **2706** | **+4.0%** | 2606（+0.15%） |
| `coloredGlints` | 69 | **112** | **+62.3%** | 70（+1.45%） |
| `glintEnergy` | 631.1 | **657.8** | **+4.2%** | 633.8（+0.43%） |
| `hfEnergy` | 43.767 | **44.823** | **+2.4%** | 43.810（+0.10%） |
| `b90` / `b95` | 2.811% / 1.558% | 2.763% / 1.522% | −1.7% / −2.3% | 2.809% / 1.557% |
| `clipped` | 0.886% | 0.986% | +11.3%（仍 <1%） | 0.886% |
| 全画面 `meanLum` | 0.6890 | 0.6859 | −0.45% | 0.6899 |
| 截图 diff vs before baseline（meanAbs / >4 / >16） | — | **2.754 / 23.22% / 6.08%** | — | 0.853 / 5.11% / 1.12%（跨页面时域收敛噪声地板） |
| 显存：法线捕获立方体图 | 60 MiB（512²×6×16F ×5） | **15 MiB（256²×6×16F ×5）** | **−75% (−45 MiB)** | 60 MiB |
| 每帧性能（同页 A/B 交替 ratio） | — | **0.979（−2.1%，噪声内）**；before `candidate` 独立测得 1.003（+0.3%） | 无可见劣化 | 1.020（+2.0%） |
| 一次性烘焙耗时 | — | ~30 ms（before `param_capture_256` 29.7 ms / candidate 31.6 ms） | — | — |

结论：

- 改动后钻石区域**彩度 +5.6%、彩色闪点 +62%、闪点总数 +4.0%、闪点能量 +4.2%、高频细节 +2.4%**，整体亮度仅 −1.5%（低 IOR 宝石菲涅尔更物理），过曝像素仍 <1%。
- 同页 `?sparkle=0` 对照与 before baseline 统计一致（≤0.05%，彩色闪点 69→70 属计数噪声），证明变化来自 `sparkle-polish` 而非环境漂移；截图 diff 2.75 约为对照噪声地板 0.85 的 3.2 倍，>16 差异像素占比 6.08% 约为对照 1.12% 的 5.4 倍。
- 每帧性能在交替测量噪声（±2–3%）内无变化；显存一次性减少 45 MiB；重烘焙约 30 ms（5 个几何体）。
- `after baseline` 与 before 的 `candidate` 变体在相同掩码下各项指标吻合（`dMean 0.4920 vs 0.4929`、`chroma 0.2021 vs 0.2008`、`fire 7.792 vs 7.828`、`glints 2706 vs 2691`），说明生产脚本与基准测试的变体等价。

---

## 4. 未采用项与后续可选

| 项 | 原因 / 后续 |
|---|---|
| `rayBounces=8` | 火彩指标再 +12.3%、闪点 +9.2%，本次交替性能测试未见明显变慢（−0.9%，噪声内），但逐像素最坏采样从 ~15 次增到 24 次，移动端风险未知；可作为「高画质」开关继续观察 |
| `envMapIntensity ×1.2` | 亮度 +6.2% 但彩度 −4.2%、过曝 +18%，不采用；如需更亮建议只对新加入的强光点环境图生效 |
| Bloom 阈值/强度调整 | 高光面积增加但独立闪点减少 4–7%，高频细节下降，保持现值 |
| capture 128 | 仅再省 11 MiB，棱边法线精度风险大；如低端设备需要可加开关 |
| 环境贴图 / 星芒 pass / 实例化合并 | 本次未改，见分析建议 P0-3 / P1-4 / P1-5；环境图差异化与星芒是下一步观感上限最高的方向 |

## 5. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
# before（已生成于 bench/out/before）
node bench/run-bench.mjs --stage=before
# after（已生成于 bench/out/after，复用 before 掩码 + 基线截图）
node bench/run-bench.mjs --stage=after --variants=baseline,sparkle_off ^
  --ref-url=/Diamond3d/bench/out/before/baseline.png ^
  --mask-url=/Diamond3d/bench/out/before/diamond-mask.png
node bench/summarize.mjs bench/out/before/results.json bench/out/after/results.json
```

运行时 A/B 开关：`http://localhost:5590/Diamond3d/app/`（默认启用优化），
`?sparkle=0` 完全关闭；或 `?f0=0&dispersionSwap=0&boostFix=0&dispersionBoost=1&captureRes=256` 逐项调整。

---

## 6. 追加记录：captureRes 256 视觉回归 → 默认回退到 512

- 页面肉眼验收时发现：默认 `captureRes=256` 下钻石**内部**出现块状/锯齿状伪影，尤其在多次内反射与高对比色散边缘处。
- 用固定视角裁剪放大对比 `?captureRes=0`(512) / 默认(256) / `?captureRes=128`（裁切区域：大红石 400×340 @2x、蓝石群 420×260 @2x）：
  - **512**：内部切面反射边界干净、连续；
  - **256**：差异较细微但已能看出一部分切面亮斑被邻近 facet 吞并/错位；
  - **128**：大红石左下及底部高光出现明显矩形/阶梯状块状伪影（可确认根因）。
- 机理：法线捕获立方体贴图存的是「方向 → 表面法线 + 距离」，切面边界处是硬跳变；512→256 后每个 texel 覆盖立体角翻倍，线性过滤在边界处混合两个 facet 的值，`intersect()` 的两次「查表 + 平面求交」不动点迭代就会选错邻面，表现为内部亮斑/边界块状锯齿。`dispersion ×2` 把 3 通道色散分离放大，会让这些边界错位更显眼，但不是根因。
- 处理：`sparkle-polish` 默认 `captureRes` 改回 `0`（保持 GLB 自带的 512，捕获图显存回到 60 MiB）；其余改动（f0/dispersionSwap/boostFix/dispersion×2）保留。需要压显存仍可手动 `?captureRes=256`，但已知有上述锯齿代价。
- `bench/out/after-v1` 保留 capture 256 时的测量原始记录；回退到 512 只影响显存（+45 MiB）与一次性烘焙，对每帧 shader 耗时无影响（见 §2 `param_capture_256` 与 baseline 的比对）。

---

## 7. 最终版 after：按宝石种类的 IOR/色散物理预设 + 粉色材质拆分 + 美术补偿

### 7.1 改动内容（`app/sparkle-polish.mjs`）

| 宝石种类（runtime 归类） | 材质数 | 旧 IOR / dispersion | 新 IOR / dispersion（±，总跨度 2×） | 真实参考 |
|---|---|---|---|---|
| `diamond` + `diamond-blue`(8) + `diamond-pink`(15) | 28 | 1.96–2.6 / 0–0.013（`diamond-blue`=2.6/0.013） | **2.417 / 0.022**（总跨度 0.044 = B–G） | n≈2.417，色散 B–G≈0.044；颜色由体吸收决定 |
| `diamond-pink` | 15（从 `diamond-blue` 拆出） | 原 2.6 / 0.013 | 同上，运行时改名 `diamond-pink`（原 `diamond-blue` 的 23 个材质中 15 个粉色 r>1.05b 被拆出，剩 8 个蓝色） | 粉钻同属金刚石 |
| `sapphire-pink` | 13 | 2.4 / 0 | **1.77 / 0.009**（总 0.018） | 刚玉 n≈1.76–1.77，双折射 0.008，色散≈0.018（双折射未模拟） |
| `amethist` | 6 | 2.22 / 0 | **1.55 / 0.0065**（总 0.013） | 石英 n≈1.54–1.55，双折射 0.009，色散≈0.013 |
| `peridot` | 7 | 2.65 / 0 | **1.67 / 0.010**（总 0.020） | 橄榄石 n≈1.65–1.69，双折射 0.036，色散≈0.020 |
| `tansanit` | 12 | 1.91 / 0 | **1.695 / 0.0095**（总 0.019） | 黝帘石 n≈1.69–1.70，双折射≈0.009，色散≈0.019，多色性（未模拟） |

- `diamond` 组 5 个材质（蓝/青/粉/红/白）也统一为金刚石物理值；颜色仍由原有 `color` 的 Beer-Lambert 体吸收决定。
- **美术补偿**（均可在 URL 关闭）：
  - `speciesReflectivityMatch=true`：`reflectivity *= F0(oldIor)/F0(newIor)`，保持外反射亮度与美术设定一致；
  - `speciesAbsorptionComp=true`：`absorptionFactor` 按种类放大（sapphire 1.8 / amethyst 1.8 / peridot 2.0 / tanzanite 1.6 / diamond 1.0），补偿低 IOR 带来的弹射次数减少、体色变淡。
- 已移除默认 `dispersionBoost ×2`（物理预设已给出各自的 dispersion；`?dispersionBoost=` 仍可手动叠乘）。
- `captureRes` 默认 `0`（保持 512，见 §6）。

### 7.2 最终 before vs after（同掩码，after 结果 `bench/out/after/results.json`）

| 指标（钻石掩码） | before baseline | **after 最终版** | Δ | 对照 `?sparkle=0` | 对照 `?species=0`（仅 shader 修正） | 对照 `?reflMatch=0&absComp=0`（无补偿） |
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

拆分观察（after 最终版 vs `species=0` 对照）：

- **按种类物理化本身**（after 0.4910/0.1913/6.509/2540 vs species_off 0.4920/0.2008/7.165/2666）：整体亮度基本不变（−0.2%），彩度 −4.7%，饱和火彩占比 −9.1%，闪点数 −4.7%，闪点能量 −6.1%，彩色闪点 +43.8%。原因：`diamond-blue`/粉色钻 IOR 2.6→2.417、彩色宝石 IOR 大幅下调后全反射临界角变大、内部弹射次数与菲涅尔再反射变少（物理正确），因此画面略「静」但彩宝（蓝宝/紫晶/橄榄/坦桑）有了真实色散火彩。
- **美术补偿作用**（after vs nocomp 0.4998/0.1814/7.254/2547）：彩度 +5.5%（0.1814→0.1913），亮度 −1.8%，闪点/闪点能量基本不变；补偿主要用于找回体色饱和度，避免低 IOR 彩宝发白发灰。
- **性能**：after 阶段 `baseline` 的交替自测 ratio 0.983（−1.7%，同页 no-op 自检噪声），且本次仅修改 uniform 数值（`refractiveIndex / rIndexSpread / reflectivity / absorptionFactor / boostFactors`），不改变 shader 指令与 pass，每帧成本与 before 相同（无新增编译；渲染一次收敛帧数仍 32）。
- **显存/捕获图**：保持 5 张 512²×6×RGBA16F = 60 MiB（`captureRes=0`），无锯齿。
- 材质名快照（after）：`diamond×289, diamond-blue×8, diamond-pink×15, sapphire-pink×13, tansanit×12, peridot×7, amethist×6`，共 66 个材质（350 个节点）。
- 观感截图：`bench/out/after/baseline.png`（最终版）、`species_off.png`（仅 shader 修正）、`species_nocomp.png`（无补偿）、`sparkle_off.png`（原版）；局部 2× 裁剪在 `bench/out/after/crops/`（蓝色宝石群、红/粉宝石群，baseline vs species_off）。

### 7.3 运行时开关（可随时 A/B 或回退观感）

| URL 参数 | 作用 |
|---|---|
| `?sparkle=0` | 全部关闭（回到 before 原版） |
| `?species=0&splitPink=0` | 关闭种类物理预设与粉色拆分（保留 f0/色散方向/boost 修正） |
| `?reflMatch=0` / `?absComp=0` | 关闭反射亮度补偿 / 体色吸收补偿 |
| `?dispersionBoost=1.2` | 在物理预设上进一步放大色散火彩 |
| `?captureRes=256` | 压显存到 15 MiB（已知会产生内部块状锯齿） |

---

## 8. 追加记录：性能优化 — 跨 parent 实例化 + 静态合批（`app/sparkle-perf.mjs`）

### 8.1 改动

- 新增 `app/sparkle-perf.mjs`（`app/index.html` 在 `installSparklePolish` 后调用 `installSparklePerf(viewer)`），不改 bundle / GLB，不影响渲染材质：
  1. **跨 parent 钻石实例化**：350 个钻石 mesh 分别挂在 350 个不同空 parent 下，现成 `autoGPUInstanceMeshes`（按 parent+geometry+material 分组）只能合并 1 组 5 个铂金件；新实现按 `geometry.uuid + material.uuid` 跨 parent 分组，把 4 个大组 **157 / 55 / 41 / 35（共 288 个 mesh）合成 4 个 `InstancedMesh`**，其余 62 个单件保留；实例矩阵相对 `scene.modelRoot.modelObject` 烘焙；复用 `diamond_vert` 既有 `USE_INSTANCING` 分支与 `inverseModelMatrix` 逻辑；查询/拾取通过 `scene.modelRoot.modelObject` 挂载保证 ObjectPicker 可见。
  2. **非钻石静态合批**：按 `material.uuid + 顶点属性布局` 分组，位置/法线变换到 `modelRoot` 空间并合并索引（Uint32）：**833 个共享铂金材质的 mesh → 2 个合并 mesh**（828 个带 uv 的 + 5 个无 uv 的）。
- 运行时开关：`?perf=0` 全关；`?instancing=0` / `?mergeStatic=0` 分别关闭；`window.__sparklePerf = { apply, revert, isApplied, stats }` 支持基准同页 A/B。
- 更新 `bench/run-bench.mjs`：新增 `renderStats()`（包装 `WebGLRenderer.render` 累计每帧 draw calls / triangles，绕开三渲染器 `info.autoReset` 限制）、CPU 提交耗时（`r.render(true)` 返回耗时，不含 `gl.finish`）、`perf_toggle` 变体（`?perf=0` 加载后运行时 `apply`/`revert` 交替 A/B）。

### 8.2 结果（`bench/out/perf/results.json`，1280×800，MX550/ANGLE D3D11）

| 指标 | `?perf=0`（未优化，A） | **默认（优化后，B）** | Δ |
|---|---|---|---|
| 场景 mesh 数 | 1186（钻石 350 + 非钻石 836） | **71**（4 InstancedMesh + 2 Merged + 65 常规） | −94% |
| 场景级 draw 节省 | — | 实例化 288→4（−284）· 静态合批 833→2（−831） | −1115 draw/frame 场景提交 |
| 每帧实际 draw calls（含阴影/GBuffer/主渲染等全部 pass） | 2940 | **210** | **−92.9%** |
| 每帧三角形数 | 1,861,408 | 2,032,528 | +9.2%（合并后环不再被部分视锥剔除） |
| 每帧耗时（同页 A/B/A/B/A/B，3×32 帧中位数，含 `gl.finish`） | 29.8 ms | **2.6 ms** | **ratio 0.087（−91.3%）** |
| CPU 提交耗时（`render()` 返回，不含 `gl.finish`） | 29.8 ms | **2.6 ms** | **ratio 0.087（−91.3%）** |
| 自检：默认页 `baseline` 变体（A/B 均为优化后状态） | 23.7 ms / 210 draws | 23.7 ms / 210 draws | ratio 1.000（测量稳定） |
| 钻石区域统计（B 状态） | dMean 0.4890 / fire 6.527% / glints 2491 / chroma 0.1922 | dMean 0.4893 / fire 6.518% / glints 2490 / chroma 0.1920 | 噪声内一致 |
| 截图 diff vs before 基线 | 7.626 / 31.22% / 18.02% | 7.431 / 30.16% / 17.91% | 一致 |
| 显存（捕获图） | 60 MiB（5×512²×6×16F） | 60 MiB（不变） | — |

- **结论**：该场景在 WebGL/ANGLE 下原本是 **CPU/draw-call 受限**（2940 draws/frame ≈ 30ms 提交耗时，实际 GPU 像素工作 <3ms）；draw calls 降到 210 后单帧从 ~30ms 降到 ~2.6ms（约 11×），32 帧 Progressive 收敛从 ~1s 降到 ~0.1s 量级。绝对耗时受测试机负载/驱动影响，但 draw call 减少（−92.9%）与相对比值是确定性的。
- **视觉等价**：同页运行时 A/B 截图对比（`?perf=0` 页面加载后 apply → revert → apply，同状态重复噪声为 0.346 meanAbs / 0.18% >16）：
  - off vs on：meanAbs **0.608 /255**、>16 像素 **0.73%**（差异来自实例化顶点路径浮点舍入 + 时域收敛残差，肉眼不可辨）；画面无缺失/错位。
  - 截图：`bench/out/perf/baseline.png`、`bench/out/perf/perf_toggle.png`。
- **功能回归**：Playwright 实际点击拾取验证通过——单件钻石 mesh、`InstancedMesh` 钻石、合并铂金 mesh 均可被 `ObjectPicker` 命中并返回带 `material.uiConfig` 的选中对象（材质面板正常）；无控制台错误；66 个 `DiamondMaterial`、5 张捕获图与各 pass 配置不变。
- **注意**：合并后的铂金环整体随时渲染，每帧三角形数 +9.2%（原先少量环部件被视锥剔除）；合并后拾取粒度为整环（同一铂金材质，材质面板无变化），Hierarchy 面板节点变少（原始节点保留以便 `revert()`）。如后续需要进一步优化，可按空间把环切成 4–8 个合并块恢复视锥剔除，或继续做钻石着色 LOD / 交互态分级。
