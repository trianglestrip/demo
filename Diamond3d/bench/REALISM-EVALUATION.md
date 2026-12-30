# Diamond3d — 真实性模式实现与评估（2026-12-30：Abbe 物理色散 + 主石凸包追踪）

- 运行时模块：`app/sparkle-realism.mjs`（体色/色散标定）、`app/sparkle-hull.mjs`（主石凸包切面追踪）、`app/sparkle-polish.mjs`（种类预设）
- **默认开启真实性模式**；`?real=0` 回到 showcase（色散 ×1.25、showcase 色彩、星芒 glint、boost/reflectivity 原值）
- 采集脚本：`bench/run-realism.mjs`（多模式 × 4 视图）、`bench/run-hull.mjs`（主石凸包同页 A/B + 帧时）
- 原始数据：`bench/out/realism/results.json`、`bench/out/hull/results.json`
- 截图：`bench/out/realism/<mode>/{default,view1,view2,view3,grid}.png` + `crop-{blue,red,green}.png`；`bench/out/hull/{on,off,on-center,off-center,on-close,off-close,grid}.png`

## 0. 本次更新（2026-12-30）

### 0.1 Abbe / Cauchy 物理色散标定

按 [KHR_materials_dispersion](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_dispersion/README.md) / OpenPBR 的 Abbe 数约定重新标定 `SPARKLE_SPECIES_PRESETS`：

- RGB 三通道对应 Fraunhofer **C/d/F = 656.27 / 587.56 / 486.13 nm**，着色器 `R = n − δ, G = n, B = n + δ`，因此 `δ = (n_F − n_C)/2 = (n_d − 1)/(2·V_d)`（`cauchyIor()` 同时给出 KHR 的 Cauchy `n(λ)` 公式，供后续显式波长采样使用）。
- 旧预设用的是 B–G（687/431 nm）全可见跨度的一半（钻石 ±0.022），对 C/d/F 通道**过色散约 1.7×**；GLB 原始钻石 `0.013` 反而接近 F–C 半跨度。
- 新预设：钻石 **Vd 55.3 → ±0.01281**（Sellmeier 校验：n_C 2.4099, n_d 2.4175, n_F 2.4355, n_F−n_C 0.0256）；粉蓝宝 Vd 72.2 → ±0.00533；紫晶 Vd 69.7 → ±0.00395；橄榄石 Vd 58 → ±0.00578；坦桑石 Vd 63 → ±0.00552。
- `?realDisp=1.72` 可乘回旧默认 ±0.022 做 A/B；`?real=0` showcase 仍在 Abbe 预设上 ×1.25。
- 观感影响（默认视图，旧 ±0.022+cubemap → 新 Abbe+cubemap）：`chromaMean 0.2021 → 0.2002 (−0.9%)`、`satFirePct 12.142% → 11.926% (−1.8%)`、`meanLum` 持平；运动物理正确性提升，火彩几乎无损失。

### 0.2 主石凸包切面追踪（`app/sparkle-hull.mjs`）

- WebGI stock 着色器用 512² 法线/距离 cubemap + 2 次支撑平面求交近似切面；本模块在加载时对**最大钻石网格**（`Brillant350`，材质 `diamond` 红主石，局部半径 8.155）的 58 个唯一顶点做增量 3D 凸包（QuickHull 风格，约 1.7 ms），在着色器归一化 offset 空间得到 **89 个精确切面平面**（`vec4 uHullPlanes[112]`，xyz 外法线 + w 到中心距离，`maxViol=0`）。
- 片元着色器逐弹射做精确射线/凸多面体求交（`getRefractionColorHull`），保留与 stock 相同的 Fresnel / TIR / Beer–Lambert 吸收 / 出口面 RGB 色散 / 坦桑多色性；`getRefractionColor` 通过 `uHullOn` 在凸包与 stock 之间切换（`?hull=0` 回退 cubemap，`window.__sparkleHull.setEnabled(bool)` 支持同页 A/B 与帧时测量，无需重编译）。
- 交易成本：同页交替 3 轮帧时 `on 36.7 ms / off 36.4 ms`（MX550，**+0.3 ms，ratio 1.008**，噪声内）；着色器编译一次。
- 主石局部 A/B（`bench/out/hull/`，中心框 560×420）：`chromaMean 0.1972 → 0.2041 (+3.5%)`、`satFirePct 11.475% → 11.741%`、`clipped 2.275% → 2.363%`；同页 ON/OFF diff `meanAbs 3.398`（>4px 23.85% / >16px 12.01% / >40px 4.90%），差异集中在主石切面边界与反射图案；观感上切面边界更锐利、大片反射更完整、无 cubemap 模糊噪点。

![hull A/B grid](out/hull/grid.png)

[hull ON](out/hull/on.png) · [hull OFF](out/hull/off.png) · 中心裁剪：[ON](out/hull/on-center.png) · [OFF](out/hull/off-center.png) · 近景：[ON close](out/hull/on-close.png) · [OFF close](out/hull/off-close.png)

### 0.3 泛白修复（2026-12-29，保持有效）

- 默认 `pathMode='off'`：stock 共享内部路径 + 出口面三通道色散，避免全路径 R/G/B 独立弹射的彩虹/白色叠加；全路径 + 双折射保留 `?realPath=1`。
- 保留每材质原体色与 artist `boostFactors`（负值钳 0），按品种加深吸收；仅粉蓝宝原色近白→校准饱和粉；恢复 8 弹射；坦桑多色性用 absorption 行 patch 在默认模式生效；`reflectivity=0.5`、关闭星芒。

## 1. 真实性实现回顾

| # | 改动 | 实现 |
|---|---|---|
| 1 | **Abbe/Cauchy 物理色散** | 取消 effects 的 ×1.25；种类 Vd → `δ=(n·−1)/(2Vd)`，钻石 ±0.01281（Vd 55.3）、C/d/F 656.27/587.56/486.13 nm；`?realDisp=` 可缩放 |
| 2 | **体吸收标定 v2** | 保留原材质体色与 boost；蓝钻 1.55×conc、粉/红钻 1.75/1.9×conc、绿钻 1.65×conc，紫晶/橄榄/坦桑保留原色深度；粉蓝宝 `(0.96,0.54,0.78)/1.8` |
| 3 | **主石凸包切面追踪（默认）** | `sparkle-hull.mjs`：主石 89 个凸包平面精确求交替代 512 cubemap 近似；`?hull=0` 回退、`__sparkleHull.setEnabled()` 同页切换 |
| 4 | **出口三通道色散（默认）** | stock `getRefractionColor`：共享内部路径，出射面按 `n ± rIndexDelta` 三通道独立折射（独立临界角/Fresnel/吸收） |
| 5 | **全路径波长色散（opt-in）** | `?realPath=1` 替换 `getRefractionColor`：R/G/B 三条独立内部弹射路径（默认 8 弹射）+ 双折射双路径平均（38 彩宝） |
| 6 | **坦桑石多色性** | 12 个坦桑石材质按 `N·V` 在体色 ↔ 紫粉 `(0.32,0.16,0.72)` 混色（×0.45）；默认模式 absorption 行 patch / 凸包与全路径 shader 内建 |
| 7 | **去 showcase 艺术夸张** | `reflectivity→0.5`、关闭星芒；保留 artist `boostFactors` 体色分级；Bloom/ACES 保留 |

## 2. 分品种体吸收标定 v2

`conc = 0.85 + 0.35 × sat(原材质色)`（仅钻石类）；`baseAbs` 为 polish 后的吸收系数。

| 类别（材质数） | tint (R,G,B) | absorb | Δn | 说明 |
|---|---|---|---|---|
| 无色/白钻（1） | 0.96, 0.96, 0.97 | 0.8 | 0 | 近无吸收 |
| 蓝钻 diamond-blue（9） | **保留原材质色** | 1.55×conc | 0 | 红/黄吸收尾；比旧版加深、蓝通道不过亮 |
| 亮粉/红钻 diamond-pink（17） | **保留原材质色**（主石深红） | 1.75×conc（深红）/ 1.9×conc（粉） | 0 | 主石恢复深红；保留各粉钻色差 |
| 绿钻（1） | **保留原材质色** | 1.65×conc | 0 | boost 红 -0.3 钳到 0，纯正祖母绿 |
| 粉蓝宝（13） | 0.96, 0.54, 0.78（校准） | 1.8 | 0.008 | 原色近白 → Cr³⁺ 饱和粉 |
| 紫晶（6） | **保留原材质色** | baseAbs×1.05 | 0.009 | 保持深紫体色 |
| 橄榄石（7） | **保留原材质色** | baseAbs | 0.036 | 保持橄榄/黄绿深度 |
| 坦桑石（12） | **保留原材质色**（pleo 0.32,0.16,0.72 ×0.45） | baseAbs×1.05 | 0.009 | 深蓝紫 + 视角紫粉 |

**色散预设**：`dispersion = (ior − 1)/(2·Vd)`：钻石 2.417/55.3 → 0.01281；粉蓝宝 1.77/72.2 → 0.00533；紫晶 1.55/69.7 → 0.00395；橄榄石 1.67/58 → 0.00578；坦桑石 1.695/63 → 0.00552。

## 3. 多视图对比（2026-12-30 最新采集）

### showcase（`?real=0`）

![showcase grid](out/realism/showcase/grid.png)

[default](out/realism/showcase/default.png) · [view1](out/realism/showcase/view1.png) · [view2](out/realism/showcase/view2.png) · [view3](out/realism/showcase/view3.png)

### 上一版默认：过色散 ±0.022 + cubemap（`?real=1&realDisp=1.72&hull=0`）

![real_prev grid](out/realism/real_prev/grid.png)

[default](out/realism/real_prev/default.png) · [view1](out/realism/real_prev/view1.png) · [view2](out/realism/real_prev/view2.png) · [view3](out/realism/real_prev/view3.png)

### Abbe 物理色散 + cubemap（`?real=1&hull=0`）

![real_abbe grid](out/realism/real_abbe/grid.png)

[default](out/realism/real_abbe/default.png) · [view1](out/realism/real_abbe/view1.png) · [view2](out/realism/real_abbe/view2.png) · [view3](out/realism/real_abbe/view3.png)

### realistic 新默认：Abbe + 主石凸包（`?real=1`）

![real grid](out/realism/real/grid.png)

[default](out/realism/real/default.png) · [view1](out/realism/real/view1.png) · [view2](out/realism/real/view2.png) · [view3](out/realism/real/view3.png)

局部裁剪（默认视角）：showcase → [蓝宝群](out/realism/showcase/crop-blue.png) · [红/粉群](out/realism/showcase/crop-red.png) · [绿色群](out/realism/showcase/crop-green.png)；realistic → [蓝宝群](out/realism/real/crop-blue.png) · [红/粉群](out/realism/real/crop-red.png) · [绿色群](out/realism/real/crop-green.png)

### 全路径 + 凸包（`?real=1&realPath=1`，opt-in 最大火彩 / 双折射）

![real_full grid](out/realism/real_full/grid.png)

[default](out/realism/real_full/default.png) · [view1](out/realism/real_full/view1.png) · [view2](out/realism/real_full/view2.png) · [view3](out/realism/real_full/view3.png)

## 4. 指标与差异（4 视图，钻石掩码内）

默认视角：

| 指标 | showcase `?real=0` | 上一版默认（±0.022+cube） | Abbe+cube | **新默认 Abbe+hull** | 全路径+hull |
|---|---|---|---|---|---|
| meanLum | 0.5240 | 0.4962 | 0.4960 | 0.4969 | 0.4956 |
| chromaMean（彩度） | 0.1880 | 0.2021 | 0.2002 | **0.2043** | 0.2041 |
| satFirePct（彩色火彩亮斑%） | 8.105% | 12.142% | 11.926% | **12.114%** | 11.054% |
| glints | 2987 | 2456 | 2481 | 2487 | 2287 |
| coloredGlints | 106 | 115 | 94 | 96 | 92 |
| glintEnergy | 684.3 | 598.1 | 604.6 | 604.0 | 529.3 |
| hfEnergy | 43.239 | 41.710 | 41.827 | 42.018 | 40.112 |
| b90 / b95 / b98（%） | 4.016 / 2.227 / 1.553 | 2.954 / 1.613 / 1.073 | 2.976 / 1.631 / 1.072 | 3.001 / 1.635 / 1.072 | 3.037 / 1.675 / 1.121 |
| clipped（%） | 2.469 | 2.116 | 2.098 | 2.151 | 2.260 |

四视图平均（default + view1 + view2 + view3）：

| 指标 | showcase | 上一版默认 | Abbe+cube | **新默认** | 全路径+hull |
|---|---|---|---|---|---|
| meanLum | 0.496 | 0.482 | 0.483 | 0.483 | 0.479 |
| chromaMean | 0.182 | 0.185 | 0.182 | 0.183 | 0.184 |
| satFirePct | 7.332% | 10.076% | 9.895% | **9.921%** | 9.556% |
| glints | 2573 | 2246 | 2269 | 2265 | 2175 |
| coloredGlints | 90 | 93 | 73 | 74 | 73 |
| glintEnergy | 610.1 | 551.5 | 556.7 | 554.8 | 525.0 |
| hfEnergy | 52.88 | 50.71 | 50.66 | 50.83 | 50.04 |
| b90 / clipped（%） | 3.155 / 1.376 | 2.646 / 1.351 | 2.660 / 1.296 | 2.651 / 1.279 | 2.652 / 1.288 |

截图差异（vs showcase）：新默认 默认视角 meanAbs **4.636**（>4px 28.07% / >16px 12.79% / >40px 2.79%），四视图平均 **2.876**（>16px 7.44%）；上一版默认平均 3.245、Abbe+cube 3.145、全路径+hull 4.929（默认 7.584）。

**本轮的 A/B 结论**：Abbe 校准把色散降回物理值后默认视图 `satFire −1.8% / chroma −0.9%`（几乎无感，但参数与 KHR/OpenPBR 物理一致）；主石凸包追踪在同页 A/B 中心框中 `+3.5% chroma / +2.3% satFire`，切面边界明显更锐利，帧时 +0.3 ms（噪声内）。

> 注：2026-12-29 的 GTAO 暗部修复（`strength 2.5 + floor 0.08`）已包含在本次采集的基线中（地面反射区域更亮，故 showcase meanLum 较 12-29 早期截图高约 0.018）。

## 5. 真实性评估

| 真实性维度 | showcase | realistic 新默认 | 评价 |
|---|---|---|---|
| 折射率/临界角 | 种类 IOR 正确但色散/临界角不分波长 | Abbe/Cauchy F–C 三通道独立临界角/Fresnel；`?realPath=1` 可切全路径独立临界角 | ✅ 参数与 KHR_materials_dispersion/OpenPBR 对齐 |
| 色散（火彩） | 出口三通道、Abbe 预设 ×1.25 | 出口三通道、物理 Vd/±δ、8 弹射；主石凸包精确求交 | ✅ 默认视图 fire +49.5% vs showcase；⚠️ 仍 3 通道，未做 5–8 波长连续光谱 |
| 体色/吸收 | 单 RGB 美术色、粉蓝宝/粉钻偏粉彩 | 保留原体色层次 + 按品种加深吸收；粉蓝宝校准饱和粉；主石深红 | ✅ 观感最接近实物；⚠️ 3 波段近似，无真实吸收光谱/荧光 |
| 切面几何 | 512 法线/距离 cubemap + 2 平面近似 | 主石 = 89 个凸包平面精确求交；碎钻仍 cubemap | ✅ 主石无 cubemap 锯齿/近似误差；可继续推广到大石/可选 LOD |
| 双折射 | 无 | 全路径模式 38 彩宝双 IOR 平均 | ⚠️ opt-in 初步近似 |
| 多色性 | 无 | 坦桑 12 材质视角混色 | ⚠️ 初步近似；蓝宝/紫晶弱多色性未做 |
| 艺术夸张 | ×1.25、手调 reflectivity、星芒 | 物理色散、reflectivity=.5、关星芒；保留 artist boost | ✅ 过曝/泛白低于 showcase |
| 场景耦合 / 焦散 / 包裹体 | 仅 HDR 灯箱；无焦散/包裹体 | 未变 | ❌ 最大剩余真实感缺口（后续参考项目见 §6） |

**结论**：本轮完成 2026-12-30 的两项 P0 升级——① Abbe/Cauchy 物理色散标定（修正 ~1.7× 过色散，对齐 glTF/OpenPBR 标准）；② 主石凸包切面精确追踪（89 平面，+0.3 ms，切面更锐利、彩度 +3.5%）。默认视图相对 showcase：chroma +8.7%、satFire +49.5%、meanLum −5.2%、clipped −0.32pp。剩余候选：4–8 波长光谱采样（pleochroma HWSS 思路）、GTAO 多反弹近似、场景耦合/焦散/包裹体离线对照（PBRT/Mitsuba）。

## 6. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
node bench/run-realism.mjs     # showcase / real_prev / real_abbe / real(默认) / real_full × 4 视图
node bench/run-hull.mjs        # 主石凸包 ON/OFF 同页 A/B、中心裁剪、diff、帧时
node scripts/serve.mjs         # 默认 realistic + 主石凸包；?hull=0 回退 cubemap；?realDisp=1.72 旧色散；?real=0 showcase
```

### 参考项目（后续可借鉴）

- [ehsanwwe/diamond-shader-lab](https://github.com/ehsanwwe/diamond-shader-lab)（凸包切面追踪，本轮已实现主石版）
- [rubjo/gemrenderer](https://github.com/rubjo/gemrenderer)（浏览器宝石预设/烘焙/glint）
- [suitable-name/pleochroma](https://github.com/suitable-name/pleochroma)（8 通道 HWSS 光谱、Stokes–Mueller 偏振、吸收张量多色性）
- [KHR_materials_dispersion](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_dispersion/README.md) / [OpenPBR](https://github.com/AcademySoftwareFoundation/OpenPBR)
- [GameTechDev/XeGTAO](https://github.com/GameTechDev/XeGTAO)、[Eridanus-Multiverse/Gemstone-Workshop](https://github.com/Eridanus-Multiverse/Gemstone-Workshop)、[rwstrickland/GemRay](https://github.com/rwstrickland/GemRay)
