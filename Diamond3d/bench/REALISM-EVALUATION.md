# Diamond3d — 真实性模式实现与评估（2026-12-28，含 P0 调优）

- 运行时模块：`app/sparkle-realism.mjs`（`app/index.html` 在 polish / perf / effects / AO 之后调用）
- **默认开启真实性模式**；`?real=0` 回到 showcase（色散 ×1.25、showcase 色彩、星芒 glint、boost/reflectivity 原值）
- 采集脚本：`bench/run-realism.mjs`；原始数据 `bench/out/realism/results.json`
- 截图：`bench/out/realism/<mode>/{default,view1,view2,view3,grid}.png` + `crop-{blue,red,green}.png`

## 0. P0 审阅后调优（本次执行）

针对上一轮审阅的问题做了 P0 调整：

| 审阅问题 | 处理 |
|---|---|
| 全路径色散 8 弹射产生“彩虹涂片/彩纸屑” | 真实性模式默认 `rayBounces` 8 → **5**（`SPARKLE_REALISM_DEFAULTS.bounces=5`）；`?realBounces=8` 仍可开最大火彩 |
| 主石变珊瑚浅红 | 深红/粉钻 tint `(0.98,0.24,0.36)/1.9` → **`(0.98,0.20,0.32)/2.0`**，并乘颜色浓度因子 |
| 橄榄石偏浅薄荷绿 | peridot tint `(0.60,0.86,0.24)/1.9` → **`(0.56,0.82,0.20)/2.2`** |
| 同类颜色同质化 | 所有钻石类吸收系数乘 **浓度因子 `0.85 + 0.35 × 原色饱和度`**（保留原材质浅/深层次：浅粉更淡、艳粉/深蓝更浓） |
| 其余色偏校准 | 蓝钻 `(0.40,0.60,0.95)/1.6`、浅粉 `(0.97,0.56,0.78)/1.4`、绿钻 `(0.50,0.90,0.58)/1.4`、白钻 `(0.95,0.95,0.96)/0.8`；粉蓝宝 `(0.96,0.52,0.76)/1.7`、紫晶 `(0.76,0.40,0.94)/1.9`、坦桑 `(0.40,0.34,0.92)/1.7` + pleo `(0.82,0.36,0.85)` |

真实性的其余开关不变：`?realSpec=0` / `?realPath=0` / `?realBiref=0` / `?realPleo=0` / `?realNeutral=0` / `?realGlint=1` / `?realBounces=5|8`。

## 1. 真实性实现回顾

| # | 改动 | 实现 |
|---|---|---|
| 1 | **物理色散恢复** | 取消 effects 的 `dispersionBoost ×1.25`，钻石回到 ±0.022（总 0.044 = B–G 色散），各品种回到参考值 |
| 2 | **分品种 3 波段体吸收谱** | 线性 RGB 透射率 tint + 吸收系数，同类统一 tint（叠加颜色浓度因子）→ 颜色深浅随路径长度/颗粒大小与原色浓淡变化。详见 §2 |
| 3 | **全路径波长色散** | 运行时替换 `getRefractionColor`：R/G/B 三条独立内部弹射路径，各自 `IOR = n ∓ rIndexDelta`、各自全反射临界角与 Beer-Lambert 吸收（默认 5 弹射） |
| 4 | **双折射近似** | 38 个各向异性彩宝（粉蓝宝 0.008、紫晶 0.009、橄榄石 0.036、坦桑石 0.009）每通道 `n ± Δn/2` 双路径取平均 |
| 5 | **坦桑石多色性近似** | 12 个坦桑石材质按 `N·V` 在蓝紫 ↔ 紫粉 tint 间混合 |
| 6 | **去 showcase 艺术夸张** | `boostFactors→(1,1,1)`、`reflectivity→0.5`（×2 后 = F0）、关闭钻石星芒 glint；Bloom/ACES 保留 |

## 2. 分品种体吸收谱标定（P0 调优后）

`conc = 0.85 + 0.35 × sat(原材质色)`，仅用于钻石类材质。

| 类别（材质数） | tint (R,G,B) | absorb | Δn | 说明 |
|---|---|---|---|---|
| 无色/白钻（1） | 0.95, 0.95, 0.96 | 0.8 | 0 | 近无吸收 |
| 蓝钻 diamond-blue（9） | 0.40, 0.60, 0.95 | 1.6×conc | 0 | 硼杂质红/黄吸收尾 |
| 亮粉/红钻 diamond-pink（17 中高饱和） | 0.98, 0.20, 0.32 | 2.0×conc | 0 | ~550nm 带近似：绿强吸收、红透、蓝少透 |
| 浅粉钻 | 0.97, 0.56, 0.78 | 1.4×conc | 0 | 低饱和原色自动更淡 |
| 绿钻（1） | 0.50, 0.90, 0.58 | 1.4×conc | 0 | 蓝/红吸收，绿透 |
| 粉蓝宝（13） | 0.96, 0.52, 0.76 | 1.7 | 0.008 | Cr³⁺ 带近似 |
| 紫晶（6） | 0.76, 0.40, 0.94 | 1.9 | 0.009 | Fe⁴⁺ 绿黄吸收 |
| 橄榄石（7） | 0.56, 0.82, 0.20 | 2.2 | 0.036 | 黄绿/橄榄绿，强双折射 |
| 坦桑石（12） | 0.40, 0.34, 0.92（pleo 0.82, 0.36, 0.85 ×0.55） | 1.7 | 0.009 | 蓝紫体色 + 视角紫粉 |

## 3. 多视图对比（P0 调优后最新采集）

### showcase（`?real=0`）

![showcase grid](out/realism/showcase/grid.png)

[default](out/realism/showcase/default.png) · [view1](out/realism/showcase/view1.png) · [view2](out/realism/showcase/view2.png) · [view3](out/realism/showcase/view3.png)

### realistic 默认（`?real=1`，bounces 5，P0 调优）

![real grid](out/realism/real/grid.png)

[default](out/realism/real/default.png) · [view1](out/realism/real/view1.png) · [view2](out/realism/real/view2.png) · [view3](out/realism/real/view3.png)

局部裁剪（默认视角）：showcase → [蓝宝群](out/realism/showcase/crop-blue.png) · [红/粉群](out/realism/showcase/crop-red.png) · [绿色群](out/realism/showcase/crop-green.png)；realistic → [蓝宝群](out/realism/real/crop-blue.png) · [红/粉群](out/realism/real/crop-red.png) · [绿色群](out/realism/real/crop-green.png)

### realistic · 弹射 8（`?real=1&realBounces=8`，最大火彩对照）

![real_b8 grid](out/realism/real_b8/grid.png)

[default](out/realism/real_b8/default.png) · [view1](out/realism/real_b8/view1.png) · [view2](out/realism/real_b8/view2.png) · [view3](out/realism/real_b8/view3.png)

## 4. 指标与差异（4 视图，钻石掩码内）

默认视角（P0 调优后）：

| 指标 | showcase `?real=0` | **realistic 默认（bounces 5）** | 变化 | real_b8 |
|---|---|---|---|---|
| meanLum | 0.5062 | 0.4956 | −2.1% | 0.4937 |
| chromaMean（彩度） | 0.1898 | **0.2724** | **+43.5%** | 0.2819 |
| satFirePct（彩色火彩亮斑%） | 8.301% | **15.004%** | **+80.7%** | 16.243% |
| glints（含星芒局部亮点） | 2876 | 2251 | −21.7%（星芒移除） | 2269 |
| coloredGlints | 168 | 120 | −28.6% | 171 |
| glintEnergy | 672.3 | 534.4 | −20.5% | 539.7 |
| hfEnergy | 43.721 | 39.984 | −8.6% | 40.924 |
| b90 / b95 / b98（%） | 3.850 / 2.156 / 1.501 | 3.146 / 1.711 / 1.129 | −18.3% / −20.6% / −24.8% | 3.059 / 1.658 / 1.090 |
| clipped（%） | 2.436 | 2.628 | +0.19pp | 2.845 |

四视图平均（default + view1 + view2 + view3）：

| 指标 | showcase | **realistic 默认** | 变化 | real_b8 |
|---|---|---|---|---|
| meanLum | 0.481 | 0.493 | +2.5% | 0.490 |
| chromaMean | 0.189 | **0.263** | **+39.2%** | 0.271 |
| satFirePct | 7.655% | **18.031%** | **+135.5%** | 18.944% |
| glints | 2453 | 2217 | −9.6% | 2200 |
| coloredGlints | 120 | 105 | −12.5% | 150 |
| glintEnergy | 591.2 | 550.4 | −6.9% | 546.7 |
| hfEnergy | 53.45 | 50.46 | −5.6% | 51.09 |
| b90 / clipped（%） | 3.053 / 1.489 | 2.826 / 1.668 | +0.18pp | 2.764 / 1.792 |

截图差异（realistic vs showcase）：默认视角 meanAbs **10.426**（>4px 32.61% / >16px 24.24% / >40px 15.30%）；四视图平均 meanAbs **7.185**（>16px 16.99%）。real_b8 与默认基本同构（默认 10.661 / 平均 7.202）。

帧时（双页交替中位，`r.render(true)+gl.finish`，MX550，测试机共享 GPU 噪声大）：

| 模式 | 轮次 (ms) | 中位 | 说明 |
|---|---|---|---|
| showcase | 3.9 / 2.1 / 3.1 | 3.1 ms | — |
| realistic 默认（b5） | 4.6 / 3.6 / 2.1 | 3.6 ms | 约 +0.5 ms/帧（噪声内） |
| 上一版 real b8（参考） | 5.4 / 4.2 / 3.8 → real 6.0 / 4.7 / 5.5 | 4.2 → 5.5 ms | 上一轮测得 +1.3 ms；默认降到 5 弹射后成本明显下降 |

## 5. 真实性评估（P0 调优后）

| 真实性维度 | showcase | realistic 默认 | 评价 |
|---|---|---|---|
| 折射率/临界角 | 种类 IOR 正确但色散/临界角不分波长 | R/G/B 独立 IOR、独立临界角与路径（5 弹射） | ✅ 物理明显更完整；仍 3 波长离散近似 |
| 色散（火彩） | 仅出射面 3 通道、×1.25 超物理 | 全路径 3 通道、物理 0.044、默认 5 弹射（`?realBounces=8` 可增强） | ✅ fire% +80.7%（默认）/彩度 +43.5%，比上一版 b8 的彩虹片更克制；⚠️ 仍非连续光谱、无 5–7 波长 |
| 体色/吸收 | 单 RGB 美术色、粉彩、同类不同色 | 分品种 3 波段吸收谱 + 颜色浓度因子；主石回归深红、蓝钻更深、橄榄偏黄绿 | ✅ 观感比上一版更接近宝石实物；⚠️ 仍为 3 波段近似，无真实光谱曲线/色带/荧光（蓝钻荧光未建模）；peridot 仍略亮偏绿（未完全到深橄榄），可继续微调 tint |
| 双折射 | 无 | 38 彩宝双 IOR 双路径平均 | ⚠️ 初步近似（柔化/轻微重影），未做偏振分解与明显双影 |
| 多色性 | 无 | 坦桑 12 材质视角混色（蓝紫↔紫粉） | ⚠️ 初步近似；蓝宝/紫晶弱多色性未做 |
| 艺术夸张 | ×1.25、boost、手调 reflectivity、星芒 | 物理色散、boost=1、reflectivity=.5、关星芒 | ✅ 去夸张完成；Bloom/ACES 保留；clipped 仍 2.63% |
| 与场景光学耦合 | 仅 HDR 灯箱；不反射爪镶/邻石；无焦散 | 未变 | ❌ 最大剩余真实感缺口 |
| 包裹体/净度 | 无 | 无 | ❌ 未做 |
| 切工/几何 | 5 套共享 Brillant（112 三角）+ 512 法线距离图 2 次求交 | 未变 | ⚠️ 切工与几何近似限制 |

**结论**：P0 调优后，真实性模式在「观感克制」与「物理提升」之间取得更好平衡——主石恢复深红、蓝钻更深、彩虹片减弱、默认 5 弹射成本仅约 +0.5ms/帧（噪声内），指标仍显著高于 showcase（chroma +43.5%、fire +80.7%）。仍存在的结构性真实性差距：**场景耦合（戒托/邻石反射）、钻石焦散（不透明阴影）、包裹体/净度、连续光谱与偏振级双折射/多色性、切工精度与 512 法线图近似**；peridot 可再加深或降低亮度，作为后续微调。

## 6. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
node bench/run-realism.mjs     # showcase / realistic(默认 b5) / real_b8 三模式 × 4 视图
node scripts/serve.mjs         # 默认 realistic；?real=0 回 showcase；?realBounces=8 最大火彩
```
