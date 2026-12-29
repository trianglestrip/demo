# ToothSSS

牙齿次表面散射实时演示 —— WebGL2 多通道渲染管线（本地源码、零外部网络）。

## 在线演示

<https://trianglestrip.github.io/demo/ToothSSS/app/>

![ToothSSS Demo](screenshots/demo-screenshot.png)

| 成片 | 关闭 SSS | 散射缓冲 | 厚度图 |
|------|----------|----------|--------|
| ![](screenshots/view-final.png) | ![](screenshots/view-raw.png) | ![](screenshots/view-scatter.png) | ![](screenshots/view-thickness.png) |

## 运行

在仓库根目录（或 `ToothSSS/` 目录）执行：

```bash
node ToothSSS/scripts/serve.mjs        # 在 ToothSSS/ 目录内则为 node scripts/serve.mjs
# 打开 http://127.0.0.1:5610/ToothSSS/app/（PORT 环境变量可改端口）
```

纯静态文件，可直接部署到 GitHub Pages（入口 `ToothSSS/app/index.html`）。需通过 HTTP(S) 访问，不能直接以 `file://` 双击打开（ES Modules / `fetch` 限制）。

## 功能

- **实时牙齿次表面散射**：屏幕空间逐通道高斯扩散 + 深度感知，光从受光面渗入暗部并向暖色偏移
- **背光透射**：Beer-Lambert 逐通道吸收 + 前向相位，背光穿过薄壁、切端与牙尖透出琥珀色光；背景中有同步的背光光晕
- **釉质与清漆高光**：环境反射 / 宽釉质高光 / 清漆亮斑 / 背光轮廓光
- **4 种观察模式**：成片 / 关闭 SSS 对照 / 散射缓冲（暖色温映射）/ 厚度图（热力图 + 1 mm 等厚线 + 图例）
- **3 个牙体预设**：自然牙釉质 / 暖黄牙本质 / 冷白美白；另有 11 个实时滑杆 + 2 个开关
- **真实牙齿/牙龈模型 + SSS**：加载 `assets/human-gums-and-teeth.glb` 转换的 `teeth.bin`（v3，含贴图与烘焙厚度/AO）；漫反射辐射度（albedo × 光照）参与屏幕空间 SSS 扩散，牙齿与牙龈共用按厚度加权的次表面散射 / 背光透射
- **交互**：拖拽旋转、滚轮/双指缩放；快捷键 `1–4` / `空格` / `P` / `R` / `H`；参数面板可折叠；≤880px 移动端底部抽屉布局
- **URL 深链**：所有参数可写入查询串，便于分享与截图
- **零外部网络**：three.js r160 及 OrbitControls 本地打包在 `vendor/`

## 观察模式

| # | 模式 | 快捷键 | 说明 |
|---|------|--------|------|
| 1 | 成片 | `1` | 完整管线 |
| 2 | 关闭 SSS | `2` | 仅直接光 + 环境光 + 高光，作为对照 |
| 3 | 散射缓冲 | `3` | 仅显示可分离高斯扩散后的辐照度（暖色温映射） |
| 4 | 厚度图 | `4` | 离线烘焙的局部厚度热力图（0–8 mm）+ 1 mm 等厚线 |

## 渲染管线

```
几何 Pass ×3（同一网格，HalfFloat，MSAA×4）
  ├─ light  → RGB 辐照度（wrapped Lambert + 半球环境光 × 烘焙 AO），A 遮罩
  ├─ data   → RGB 世界法线，A 视空间深度
  ├─ light  → 真实模型：albedo × 辐照度（含烘焙 AO），SSS 直接扩散颜色
  └─ attr   → 真实模型：线性 albedo(RGB) + 厚度(A)
        ↓
可分离 SSS 高斯模糊（水平 → 垂直，各 20 taps，i² 间距采样）
  逐通道 σ：R = radius，G/B 随「色散扩散」收窄（chroma=0.66 时约 0.74R / 0.60R）
  深度感知权重：较远的背面样本只允许有限渗透；牙体遮罩防止背景渗入
        ↓
合成 Pass → 画布
  固有色分区（颈缘 → 体部 → 切端 → 牙根，按每颗牙的 zone 独立分区）
  × mix(原始辐照度, 扩散辐照度, sss)
  + 背光透射  exp(-absorb · thick) × 前向相位 × 薄壁 / 切端加权
  + 切端乳光（冷色掠射边缘）
  + 环境反射 / 釉质宽高光 / 清漆亮斑 / 背光轮廓光
  → ACES 色调映射 → 程序化影棚背景 + 背光光晕 + 暗角 + 抖动
```

- **几何 Pass ×3**：同一网格切换三种片元着色器，分别写入 `RT_Light / RT_Data / RT_Attr`；合成时用 `RT_Light.a` 作为轮廓覆盖度做边缘抗锯齿
- **SSS 模糊**：`RT_Light → RT_BlurH → RT_BlurV`，对称采样 + `i²` 非均匀间距（中心密、远端覆盖 3σ），每通道独立高斯权重；结果保存在 `RT_BlurV`，供散射缓冲视图与成片共用
- **背光**：方向为相机相对（始终位于牙列后方），默认随时间缓慢摆动；背景光晕由同一方向投影到屏幕坐标
- **色彩**：所有中间缓冲保持线性空间，最终 ACES Filmic + sRGB 编码，暗部叠加 1/255 抖动消除色带

## 牙体生成与烘焙

`scripts/build-from-glb.mjs`（Node，无第三方依赖，约 10 秒）把真实模型 `assets/human-gums-and-teeth.glb` 离线转换为 `assets/teeth.bin`（v3）：

```
每颗牙 SDF（切牙/尖牙：PCHIP 轮廓 + 单根；前磨牙/磨牙：圆角牙冠 + 牙尖/沟 + 1–3 根扫掠根）
  → Surface Nets 等值面提取（0.31–0.44 mm 自适应网格）
  → 阻尼投影回等值面 + 四面体差分法线
  → 厚度：min(内法线弦长, 唇舌向截面宽度)，固定步长 + 二分细化，再做 2 次邻接 Laplacian 平滑
  → AO：沿法线 5 个距离采样 SDF
  → 分区 zone：每颗牙独立（牙冠 0→1，牙根 0→-1）
  → 按牙弓曲线排布（上颌 14 + 下颌 14，左右对称）并合并
牙龈 SDF（沿牙弓的圆角壳体 − 牙槽窝）
  → Surface Nets（0.65 mm）→ 法线/AO/厚度 → zone=-2/-3（上/下龈）
  → 与牙列合并输出 assets/teeth.bin（TOOT v2，约 7.8 MB）
```

`teeth.bin` 布局（小端）：16 字节头（magic `TOOT`、version=3、vertexCount、indexCount）+ 每顶点 10×float32（pos3 / nrm3 / uv2 / thickness / ao）+ uint32 索引。固有色使用离线修补过的贴图 `assets/model_tex_0_clean.jpg`（放大牙齿 UV 岛，消除 UV 接缝处的红色渗色）。

修改模型或烘焙参数后重新生成：`node ToothSSS/scripts/build-from-glb.mjs`，刷新页面生效。

## 交互与快捷键

| 操作 | 说明 |
|------|------|
| 拖拽 / 滚轮 | 轨道旋转 / 缩放（支持触控双指） |
| `1` `2` `3` `4` | 切换观察模式（成片 / 关闭 SSS / 散射缓冲 / 厚度图） |
| `空格` | 开/关牙列自动旋转 |
| `P` | 暂停/恢复时间（旋转与背光摆动） |
| `R` | 重置视角 |
| `H` | 隐藏/显示全部 UI |

面板右上角按钮：重置视角、恢复默认参数、折叠面板。移动端（≤880px）默认收起为底部标题栏，点击右下角「参数」展开。

## URL 参数

| 参数 | 默认 | 说明 |
|------|------|------|
| `view` | `final` | `final` / `raw` / `scatter` / `thickness` 或 `0`–`3` |
| `preset` | `natural` | `natural` / `warm` / `cool` |
| `sss` | `1.0` | 散射强度 0–1 |
| `radius` | `1.75` | 扩散半径（mm，0.2–2.6） |
| `chroma` | `0.75` | 色散扩散 0–1（R/G/B 扩散半径差） |
| `trans` | `2.0` | 背光透射强度 0–2.2 |
| `cool` | 预设值 | 切端冷调 0–1 |
| `gloss` | `0.92` | 釉质光泽 0–1.4 |
| `rough` | `0.18` | 表面粗糙度 0.04–0.9 |
| `keyAz` | `0` | 主光方位角（-75–75°） |
| `back` | `1.9` | 背光强度 0–2.4 |
| `backAz` / `backEl` | `26` / `9` | 背光方位角 / 俯仰角（°） |
| `exposure` | `1.08` | 曝光 0.5–1.8 |
| `spin` / `sway` | `1` / `1` | 自动旋转 / 背光自动摆动（`0` 关闭） |
| `yaw` / `pitch` / `dist` / `rot` | `16` / `11` / 自动 / `-24` | 相机方位 / 俯仰 / 距离、牙列初始旋转（°；`dist` 省略时按视口自动取景） |
| `paused` | `0` | 冻结时间（便于稳定截图） |
| `t` | `0` | 初始模拟时间（秒） |
| `scale` | `1` | 渲染分辨率倍率 0.5–1.5 |
| `msaa` | `4` | 几何 Pass 的 MSAA 采样数 0–8 |
| `ui` | `1` | `0` 隐藏全部 UI |
| `panel` | 自动 | `0` 折叠 / `1` 展开（默认桌面展开、≤880px 收起） |

示例：`?view=scatter&preset=warm&radius=1.4&paused=1&ui=0`

## 目录结构

```
ToothSSS/
├── app/                    # 可运行 demo
│   ├── index.html          # 入口（importmap：three → vendor）
│   ├── main.js             # 管线调度 / UI / 预设 / URL 参数 / 快捷键
│   ├── shaders.js          # 全部 GLSL（几何 Pass、SSS 模糊、合成）
│   └── style.css           # UI 样式与响应式布局
├── assets/
│   └── teeth.bin           # 离线烘焙上下牙列网格 + 属性（TOOT v2）
├── scripts/
│   ├── build-tooth.mjs     # 程序化 SDF → Surface Nets → 属性烘焙 → 排布合并
│   └── serve.mjs           # 本地静态服务器（5610）
├── vendor/                 # three.js r160 + OrbitControls + LICENSE（本地）
└── screenshots/            # README 预览图
```

## 技术备注

- 运行需要 WebGL2 与浮点渲染目标（`EXT_color_buffer_float` / `EXT_color_buffer_half_float`）；不满足时显示提示卡片而不是黑屏
- 渲染分辨率变化时重建全部渲染目标；设备像素比上限为 2；默认 MSAA 4× 仅作用于三个几何 Pass，模糊与合成 Pass 为全屏单三角形
- `window.__app` 暴露调试 / 自动化接口：`params`、`runtime`、`state`、`setParam`、`setView`、`setRotation`、`setCamera`、`renderNow`、`resetParams`、`refreshUI` 等
