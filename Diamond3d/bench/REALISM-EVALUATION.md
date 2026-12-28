# Diamond3d — 真实性模式实现与评估（2026-12-28）

- 新增运行时模块：`app/sparkle-realism.mjs`（`app/index.html` 在 polish / perf / effects / AO 之后调用）
- **默认开启真实性模式**；`?real=0` 回到上一版 showcase 效果（色散 ×1.25、showcase 色彩、星芒 glint、boost/reflectivity 原值）
- 采集脚本：`bench/run-realism.mjs`；原始数据 `bench/out/realism/results.json`
- 截图：`bench/out/realism/<mode>/{default,view1,view2,view3,grid}.png` + `crop-{blue,red,green}.png`

## 1. 本轮实现的真实性改动（`?real=1`，默认）

| # | 改动 | 实现 |
|---|---|---|
| 1 | **物理色散恢复** | 取消 effects 的 `dispersionBoost ×1.25`，钻石回到 ±0.022（总 0.044 = B–G 色散），各品种回到参考值（蓝宝 ±0.009、紫晶 ±0.0065、橄榄 ±0.010、坦桑 ±0.0095） |
| 2 | **分品种 3 波段体吸收谱** | 不再用美术单色 `color`：按品种/颜色设置线性 RGB 透射率 tint 与吸收系数，同类宝石统一 tint → 颜色深浅随路径长度（颗粒大小）自然变化。详见 §2 |
| 3 | **全路径波长色散** | 运行时替换 `getRefractionColor`：R/G/B 三条独立内部弹射路径，各自 `IOR = n ∓ rIndexDelta`、各自全反射临界角与 Beer-Lambert 吸收（原实现只在出射面分 3 通道、内部路径/临界角共用） |
| 4 | **双折射近似** | 对 38 个各向异性彩宝（粉蓝宝 0.008、紫晶 0.009、橄榄石 0.036、坦桑石 0.009）每通道用 `n ± Δn/2` 两条路径追踪后取平均（近似双折射重影/模糊） |
| 5 | **坦桑石多色性近似** | 12 个坦桑石材质按 `N·V` 在蓝紫 tint 与紫粉 tint 间混合（蓝色 ↔ 紫粉随视角变化） |
| 6 | **去除 showcase 艺术夸张** | `boostFactors → (1,1,1)`、`reflectivity → 0.5`（`×2` 后外反射 = F0 物理值）、关闭钻石星芒 glint（人眼不可见的星光效果）；Bloom/ACES 保留 |

开关：`?real=0` 回 showcase；`?realSpec=0`（关吸收谱）/ `?realPath=0`（关全路径色散）/ `?realBiref=0` / `?realPleo=0` / `?realNeutral=0` / `?realGlint=1` / `?realBounces=5` 可逐项对照。

## 2. 分品种体吸收谱标定（线性 RGB 透射率 tint / 吸收系数 / 双折射 Δn）

| 类别（材质数） | tint (R,G,B) | absorb | Δn (双折射) | 说明 |
|---|---|---|---|---|
| 无色/白钻（1） | 0.96, 0.96, 0.97 | 0.6 | 0 | 近无吸收，随路径轻微暖化 |
| 蓝钻 diamond-blue（9） | 0.42, 0.62, 0.95 | 1.5 | 0 | 硼杂质红/黄吸收尾，蓝通道高透 |
| 粉/红钻 diamond-pink（17） | 亮粉 (0.98,0.34,0.50)/1.6；浅粉 (0.97,0.62,0.82)/1.3 | — | 0 | ~550nm 吸收带近似：绿吸收最强、红透、蓝中透 |
| 绿钻（1） | 0.52, 0.92, 0.62 | 1.3 | 0 | 蓝/红吸收，绿透 |
| 粉蓝宝 sapphire-pink（13） | 0.96, 0.58, 0.78 | 1.6 | 0.008 | Cr³⁺ 绿/黄吸收 → 粉，红+蓝透 |
| 紫晶 amethyst（6） | 0.78, 0.42, 0.95 | 1.8 | 0.009 | 绿/黄强吸收 → 紫，红+蓝透 |
| 橄榄石 peridot（7） | 0.70, 0.90, 0.30 | 1.5 | 0.036 | 蓝强吸收、红中吸收 → 黄绿/橄榄绿 |
| 坦桑石 tanzanite（12） | 0.42, 0.36, 0.92（pleo 紫粉 0.80,0.40,0.86 ×0.55） | 1.6 | 0.009 | 绿/红吸收 → 蓝紫；视角混合紫粉 |

## 3. 多视图对比

### showcase（`?real=0`，旧默认）

![showcase grid](out/realism/showcase/grid.png)

[default](out/realism/showcase/default.png) · [view1](out/realism/showcase/view1.png) · [view2](out/realism/showcase/view2.png) · [view3](out/realism/showcase/view3.png)

### realistic（`?real=1`，**新默认**）

![real grid](out/realism/real/grid.png)

[default](out/realism/real/default.png) · [view1](out/realism/real/view1.png) · [view2](out/realism/real/view2.png) · [view3](out/realism/real/view3.png)

局部裁剪（默认视角）：showcase → [蓝宝群](out/realism/showcase/crop-blue.png) · [红/粉群](out/realism/showcase/crop-red.png) · [绿色群](out/realism/showcase/crop-green.png)；realistic → [蓝宝群](out/realism/real/crop-blue.png) · [红/粉群](out/realism/real/crop-red.png) · [绿色群](out/realism/real/crop-green.png)

### realistic · 弹射 8→5（`?real=1&realBounces=5`，对照）

![real_b5 grid](out/realism/real_b5/grid.png)

[default](out/realism/real_b5/default.png) · [view1](out/realism/real_b5/view1.png) · [view2](out/realism/real_b5/view2.png) · [view3](out/realism/real_b5/view3.png)

## 4. 指标与差异（4 视图，钻石掩码内）

默认视角：

| 指标 | showcase `?real=0` | **realistic `?real=1`** | 变化 | real_b5 |
|---|---|---|---|---|
| meanLum | 0.5064 | 0.5131 | +1.3% | 0.5159 |
| chromaMean（彩度） | 0.1895 | **0.2570** | **+35.6%** | 0.2441 |
| satFirePct（彩色火彩亮斑%） | 8.250% | **17.241%** | **+109%** | 15.508% |
| glints（含星芒局部亮点） | 2870 | 2419 | −15.7%（星芒移除） | 2415 |
| coloredGlints | 163 | 153 | −6.1% | 116 |
| glintEnergy | 670.7 | 570.2 | −15.0% | 564.2 |
| hfEnergy | 43.654 | 41.439 | −5.1% | 40.351 |
| b90 / b95 / b98（%） | 3.856 / 2.157 / 1.502 | 3.412 / 1.957 / 1.249 | −11.5% / −9.3% / −16.8% | 3.527 / 2.003 / 1.296 |
| clipped（%） | 2.436 | 2.938 | +0.50pp | 2.690 |

四视图平均（default + view1 + view2 + view3）：

| 指标 | showcase | **realistic** | 变化 | real_b5 |
|---|---|---|---|---|
| meanLum | 0.481 | 0.509 | +5.8% | 0.513 |
| chromaMean | 0.189 | **0.250** | **+32.3%** | 0.238 |
| satFirePct | 7.644% | **20.739%** | **+171%** | 19.266% |
| glints | 2453 | 2372 | −3.3% | 2390 |
| coloredGlints | 118 | 140 | +18.6% | 105 |
| glintEnergy | 591.3 | 585.4 | −1.0% | 587.4 |
| hfEnergy | 53.45 | 51.96 | −2.8% | 51.06 |
| b90 / clipped（%） | 3.054 / 1.488 | 3.035 / 1.858 | +0.37pp | 3.116 / 1.721 |

截图差异（realistic vs showcase）：默认视角 meanAbs **10.675**（>4px 31.84% / >16px 24.08% / >40px 15.18%）；四视图平均 meanAbs **7.534**（>16px 16.95%）。real_b5 与 showcase 相近（默认 10.899 / 平均 7.751）。

同页/双页交替帧时（`r.render(true)+gl.finish` 中位，MX550，测试机有共享 GPU 噪声）：

| 模式 | 轮次 (ms) | 中位 | Δ |
|---|---|---|---|
| showcase | 5.4 / 4.2 / 3.8 | 4.2 ms | — |
| realistic（全路径 3 通道 + 双折射） | 6.0 / 4.7 / 5.5 | 5.5 ms | **+1.3 ms/帧** |

`realBounces=5` 相比 8：fire 17.24%→15.51%、coloredGlints 153→116、chroma 0.257→0.244，但成本差异很小（+1.3ms 已可接受）→ 默认保持 8 弹射。

## 5. 真实性评估

| 真实性维度 | 改前（showcase） | 改后（realistic 默认） | 评价 |
|---|---|---|---|
| 折射率/临界角 | 种类 IOR 正确，但色散/临界角不分波长 | R/G/B 独立 IOR、独立临界角与路径 | ✅ 明显更真实；仍为 3 波长离散近似 |
| 色散（火彩） | 仅在出射面分 3 通道、强度 ×1.25 超物理 | 全路径 3 通道色散、强度回到物理 0.044 | ✅ 彩色火彩/彩度显著提升（fire% +109%，chroma +35.6%）；⚠️ 3 通道非连续光谱、无 5–7 波长采样，火彩偏“彩虹分区”而非连续光谱闪烁 |
| 体色/吸收 | 单 RGB 美术色，同种颜色各材质不同、偏粉彩 | 分品种 3 波段吸收 tint + 吸收系数；同类统一 → 颗粒大小影响饱和度（路径长度） | ✅ 蓝钻/粉钻/蓝宝/紫晶/橄榄/坦桑体色更接近品种特征；⚠️ 仍是 3 波段近似，无真实吸收曲线/色带/荧光/磷光（蓝钻荧光未建模） |
| 双折射 | 无 | 38 个彩宝双 IOR 双路径取平均（含橄榄 0.036） | ⚠️ 初步近似：平均双路径会带来轻微重影/软化，但未做偏振分解与分离的“双影”成像；成本低 |
| 多色性 | 无 | 坦桑按视角蓝紫↔紫粉混色（12 材质） | ⚠️ 初步近似；蓝宝/紫晶弱多色性未做 |
| 艺术夸张 | dispersion×1.25、boost、reflectivity 手调、星芒 glint | boost=1、reflectivity=0.5、glint 关闭、物理色散 | ✅ 物理一致性提升；Bloom/ACES 仍是摄影化后处理；clipped 2.94% 略升 |
| 与场景光学耦合 | 仅 HDR 灯箱环境；不反射爪镶/邻石；不投焦散 | 未变 | ❌ 仍是最大真实感缺口（切面里看不到戒托/邻石；阴影为不透明投影，无钻石焦散） |
| 包裹体/净度 | 无 | 无 | ❌ 未做（可后续程序化羽状物/针点按净度分级） |
| 切工/几何 | 5 套共享 Brillant 几何（112 三角面）+ 512 法线距离图 2 次不动点求交 | 未变 | ⚠️ 切工比例与几何细节有限，薄切面/底尖处求交近似 |
| 观感取舍 | 深红主石、粉彩蓝/粉、亮白星芒，更“广告棚拍” | 火彩/彩度更高、颜色更饱和（绿钻/橄榄偏亮、主石变珊瑚红、彩虹色散更显眼），无星芒 | 需要根据用途选择：**真实模式默认**，`?real=0` 回 showcase |

**结论**：本轮已把可控且高影响的物理真实性项落地——物理色散、分品种吸收谱、全路径波长色散、双折射/多色性近似、去艺术夸张；指标上彩度 +35.6%、彩色火彩 +109%，代价约 +1.3ms/帧，观感更“宝石学”而非“棚拍广告”。剩余真实感差距主要在**场景耦合（戒托/邻石反射）、焦散、包裹体/净度、连续光谱与偏振级双折射/多色性、切工与几何精度**，这些属于更大工程或需额外资产，建议作为 P2 后续。

## 6. 复现

```powershell
cd D:\gitProject\demo\Diamond3d
node bench/run-realism.mjs     # showcase / realistic / real_b5 三模式 × 4 视图，约 2–3 分钟
node scripts/serve.mjs         # 默认 realistic；?real=0 回 showcase
```
