# Diamond3d — 真实性模式实现与评估（2026-12-29，泛白修复 / 体色标定 v2）

- 运行时模块：`app/sparkle-realism.mjs`（`app/index.html` 在 polish / perf / effects / AO 之后调用）
- **默认开启真实性模式**；`?real=0` 回到 showcase（色散 ×1.25、showcase 色彩、星芒 glint、boost/reflectivity 原值）
- 采集脚本：`bench/run-realism.mjs`；原始数据 `bench/out/realism/results.json`
- 截图：`bench/out/realism/<mode>/{default,view1,view2,view3,grid}.png` + `crop-{blue,red,green}.png`

## 0. 本次修复：泛白（体色标定 v2 + 默认关闭全路径色散）

用户反馈上一版默认“有点泛白”。对比截图与材质参数后定位到两个根因：

| 根因 | 说明 | 处理 |
|---|---|---|
| 全路径 R/G/B 独立弹射的彩虹/白色叠加 | 三通道各自走不同内部路径并采样不同环境方向，高光处叠加出白色/彩虹涂片（尤其 8 弹射时） | 默认 `pathMode='off'`：回到 stock 共享内部路径 + **出口面三通道色散**（各通道仍用 `n ± rIndexDelta` 的独立临界角/Fresnel），保留深体色、无彩虹泛白；全路径 + 双折射保留为 opt-in `?realPath=1` |
| 固定 tint + `boostFactors→1` 把主石/彩宝提亮变浅 | 例：主石红钻原色 `(0.753,0.051,0.178)`、`boost (1.3,0.16,0.9)`、`abs 1.6`；旧标定改成固定 tint `(0.98,0.20,0.32)`（红通道透射率 0.753→0.98）且 boost 归 1（绿通道 0.16→1、红 1.3→1）→ 主石从深红变亮橙红/珊瑚色；紫晶/坦桑/橄榄/蓝钻同样被提亮 | **保留每材质原体色（保留同类浅/深层次）与 artist boost（负值钳到 0）**，按品种只调吸收系数；仅粉蓝宝（原色近白）换成饱和粉色 tint；粉/红/蓝/绿钻按浓度因子加深吸收 |
| 坦桑多色性依赖全路径 shader | 关闭全路径后 pleo 失效 | 默认模式下用一条 absorption 行级 shader patch 注入视角混色（`mix(color, uRealPleoColor, N·V × amount)`），坦桑 12 材质继续有蓝紫↔紫粉变化 |
| 弹射数 | 默认 5 弹射比 showcase（8）更浅、更少内反射 | 默认回到 **8 弹射**（stock 单路径 trace，成本低于上一版全路径 3 次 trace） |

真实性的其余开关：`?realSpec=0` / `?realPath=1|0` / `?realBiref=0`（全路径模式生效）/ `?realPleo=0` / `?realBoost=0`（boost 归 1）/ `?realRefl=0` / `?realNeutral=0`（= 保留 showcase reflectivity）/ `?realGlint=1` / `?realBounces=5|8`。

## 1. 真实性实现回顾

| # | 改动 | 实现 |
|---|---|---|
| 1 | **物理色散恢复** | 取消 effects 的 `dispersionBoost ×1.25`，钻石回到 ±0.022（总 0.044 = B–G 色散），各品种回到参考值 |
| 2 | **分品种体吸收标定** | 保留原材质体色 `color` 与 `boostFactors`（负值→0）；按品种调整 `absorptionFactor`（钻石类乘浓度因子 `0.85 + 0.35 × 原色饱和度`），粉蓝宝用校准粉色 tint。详见 §2 |
| 3 | **出口三通道色散（默认）** | stock `getRefractionColor`：共享内部路径，出射面按 `refractiveIndex ± rIndexDelta` 三通道分别折射（各通道独立临界角/Fresnel/吸收）；无彩虹泛白 |
| 4 | **全路径波长色散（opt-in）** | `?realPath=1` 运行时替换 `getRefractionColor`：R/G/B 三条独立内部弹射路径，各自 IOR、全反射临界角与 Beer-Lambert 吸收（默认 8 弹射） |
| 5 | **双折射近似（opt-in）** | 全路径模式下 38 个各向异性彩宝（粉蓝宝 0.008、紫晶 0.009、橄榄石 0.036、坦桑石 0.009）每通道 `n ± Δn/2` 双路径取平均 |
| 6 | **坦桑石多色性** | 12 个坦桑石材质按 `N·V` 在体色 ↔ 紫粉 `(0.32,0.16,0.72)` 间混合（×0.45）；默认模式通过 absorption 行 patch 生效，全路径模式走替换 shader |
| 7 | **去 showcase 艺术夸张** | `reflectivity→0.5`（×2 后 = F0 物理值）、关闭钻石星芒 glint；保留 artist `boostFactors` 体色分级；Bloom/ACES 保留 |

## 2. 分品种体吸收标定 v2

`conc = 0.85 + 0.35 × sat(原材质色)`，用于钻石类材质；`baseAbs` 为 polish 后的吸收系数（含品种补偿）。

| 类别（材质数） | tint (R,G,B) | absorb | Δn | 说明 |
|---|---|---|---|---|
| 无色/白钻（1） | 0.96, 0.96, 0.97 | 0.8 | 0 | 近无吸收 |
| 蓝钻 diamond-blue（9） | **保留原材质色**（浅蓝..深蓝） | 1.55×conc | 0 | 硼杂质红/黄吸收尾；比旧版加深、蓝通道不过亮 |
| 亮粉/红钻 diamond-pink（17） | **保留原材质色**（浅粉..主石深红） | 1.75×conc（深红）/ 1.9×conc（粉） | 0 | 主石恢复深红；保留各粉钻色差 |
| 绿钻（1） | **保留原材质色** | 1.65×conc | 0 | boost 红 -0.3 钳到 0，纯正祖母绿 |
| 粉蓝宝（13） | 0.96, 0.54, 0.78（校准） | 1.8 | 0.008 | 原色近白 → Cr³⁺ 饱和粉 |
| 紫晶（6） | **保留原材质色** | baseAbs×1.05 | 0.009 | 保持深紫体色，不变浅 |
| 橄榄石（7） | **保留原材质色** | baseAbs | 0.036 | 保持橄榄/黄绿深度，不变薄荷绿 |
| 坦桑石（12） | **保留原材质色**（pleo 0.32,0.16,0.72 ×0.45） | baseAbs×1.05 | 0.009 | 深蓝紫 + 视角紫粉 |

## 3. 多视图对比（体色标定 v2 最新采集）

### showcase（`?real=0`）

![showcase grid](out/realism/showcase/grid.png)

[default](out/realism/showcase/default.png) · [view1](out/realism/showcase/view1.png) · [view2](out/realism/showcase/view2.png) · [view3](out/realism/showcase/view3.png)

### realistic 默认（`?real=1`，出口三通道色散 + 8 弹射）

![real grid](out/realism/real/grid.png)

[default](out/realism/real/default.png) · [view1](out/realism/real/view1.png) · [view2](out/realism/real/view2.png) · [view3](out/realism/real/view3.png)

局部裁剪（默认视角）：showcase → [蓝宝群](out/realism/showcase/crop-blue.png) · [红/粉群](out/realism/showcase/crop-red.png) · [绿色群](out/realism/showcase/crop-green.png)；realistic → [蓝宝群](out/realism/real/crop-blue.png) · [红/粉群](out/realism/real/crop-red.png) · [绿色群](out/realism/real/crop-green.png)

### realistic · 全路径（`?real=1&realPath=1`，opt-in 最大火彩 / 双折射）

![real_full grid](out/realism/real_full/grid.png)

[default](out/realism/real_full/default.png) · [view1](out/realism/real_full/view1.png) · [view2](out/realism/real_full/view2.png) · [view3](out/realism/real_full/view3.png)

## 4. 指标与差异（4 视图，钻石掩码内）

默认视角：

| 指标 | showcase `?real=0` | **realistic 默认** | 变化 | real_full（opt-in） |
|---|---|---|---|---|
| meanLum | 0.5061 | 0.4799 | −5.2%（更深体色） | 0.4775 |
| chromaMean（彩度） | 0.1898 | **0.2086** | **+9.9%** | 0.2088 |
| satFirePct（彩色火彩亮斑%） | 8.290% | **12.186%** | **+47.0%** | 11.110% |
| whiteishPct（亮且低彩度泛白像素%，补充采样） | 19.6% | **14.4%** | **−26.6%** | — |
| glints（含星芒局部亮点） | 2878 | 2392 | −16.9%（星芒移除） | 2215 |
| coloredGlints | 163 | 116 | −28.8% | 142 |
| glintEnergy | 672.2 | 592.7 | −11.8% | 526.9 |
| hfEnergy | 43.803 | 42.252 | −3.5% | 40.414 |
| b90 / b95 / b98（%） | 3.850 / 2.156 / 1.500 | 2.870 / 1.597 / 1.070 | −25.5% / −25.9% / −28.7% | 2.950 / 1.654 / 1.090 |
| clipped（%） | 2.435 | 2.111 | −0.32pp（更低过曝） | 2.316 |

四视图平均（default + view1 + view2 + view3）：

| 指标 | showcase | **realistic 默认** | 变化 | real_full |
|---|---|---|---|---|
| meanLum | 0.481 | 0.468 | −2.7% | 0.465 |
| chromaMean | 0.189 | **0.190** | +0.5% | 0.189 |
| satFirePct | 7.652% | **10.092%** | **+31.9%** | 9.676% |
| glints | 2448 | 2143 | −12.5% | 2054 |
| coloredGlints | 118 | 93 | −21.4% | 106 |
| glintEnergy | 590.0 | 535.4 | −9.3% | 506.0 |
| hfEnergy | 53.43 | 51.31 | −4.0% | 50.45 |
| b90 / clipped（%） | 3.051 / 1.488 | 2.560 / 1.349 | −0.14pp | 2.560 / 1.319 |

截图差异（vs showcase）：realistic 默认 默认视角 meanAbs **5.021**（>4px 28.38% / >16px 13.69% / >40px 3.66%），四视图平均 meanAbs **3.053**（>16px 7.92%）；real_full 默认视角 meanAbs 9.068、平均 5.615（全路径彩虹高光带来更大差异）。

> 上一版 P0（全路径 + 固定 tint + boost=1）的 chromaMean 0.2724 / satFirePct 15.00% 更高，但主要来自粉蓝宝/粉钻整体提亮与全路径彩虹高光叠加，主石偏珊瑚浅红、白/彩虹噪点更多，即用户感知的“泛白”。本版用更深的体色与更低的过曝/泛白占比换取真实感。

## 5. 真实性评估（体色标定 v2）

| 真实性维度 | showcase | realistic 默认 | 评价 |
|---|---|---|---|
| 折射率/临界角 | 种类 IOR 正确但色散/临界角不分波长 | 出口面三通道独立 IOR/临界角/Fresnel；`?realPath=1` 可切到全路径独立临界角 | ✅ 默认物理正确且克制；全路径 opt-in |
| 色散（火彩） | 仅出射面 3 通道、×1.25 超物理 | 出口三通道、物理 0.044、8 弹射（`?realPath=1` 全路径 + 双折射） | ✅ fire% +47.0%（默认视图）/ +31.9%（四视图），无彩虹泛白；⚠️ 仍非连续光谱、无 5–7 波长 |
| 体色/吸收 | 单 RGB 美术色、粉蓝宝/粉钻偏粉彩、同类不同色 | 保留原体色层次 + 按品种加深吸收；粉蓝宝校准为饱和粉；主石深红、蓝/绿钻更浓、紫晶/坦桑/橄榄不变浅 | ✅ 视觉最接近实物的一版；⚠️ 仍为 3 波段近似，无真实光谱曲线/色带/荧光 |
| 双折射 | 无 | 全路径模式（`?realPath=1`）38 彩宝双 IOR 双路径平均 | ⚠️ opt-in 初步近似（柔化/轻微重影），未做偏振分解 |
| 多色性 | 无 | 坦桑 12 材质视角混色（蓝紫↔紫粉），默认/全路径均生效 | ⚠️ 初步近似；蓝宝/紫晶弱多色性未做 |
| 艺术夸张 | ×1.25、手调 reflectivity、星芒 | 物理色散、reflectivity=.5、关星芒；保留 artist boost 体色分级 | ✅ 保留体色深度，过曝/泛白占比低于 showcase |
| 与场景光学耦合 | 仅 HDR 灯箱；不反射爪镶/邻石；无焦散 | 未变 | ❌ 最大剩余真实感缺口 |
| 包裹体/净度 | 无 | 无 | ❌ 未做 |
| 切工/几何 | 5 套共享 Brillant（112 三角）+ 512 法线距离图 2 次求交 | 未变 | ⚠️ 切工与几何近似限制 |

**结论**：体色标定 v2 修复了上一版的泛白问题——默认关闭全路径彩虹叠加、保留每材质原体色与 artist boost、按品种加深吸收；主石恢复深红、蓝钻/绿钻更浓、粉蓝宝/粉钻保持饱和粉、紫晶/坦桑/橄榄不再变浅。相对 showcase：默认视图彩色火彩 +47.0%、彩度 +9.9%、泛白像素 −26.6%、过曝 −0.32pp，同时四视图彩色火彩 +31.9%。`?realPath=1` 提供全路径 + 双折射的最大火彩选项。剩余结构性差距仍是场景耦合（戒托/邻石反射）、焦散、包裹体/净度、连续光谱与偏振级双折射、切工精度与 512 法线图近似。

## 6. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
node bench/run-realism.mjs     # showcase / realistic(默认) / real_full(?realPath=1) 三模式 × 4 视图
node scripts/serve.mjs         # 默认 realistic；?real=0 回 showcase；?realPath=1 全路径最大火彩
```
