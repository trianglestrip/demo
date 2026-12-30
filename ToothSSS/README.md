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

- **实时牙齿次表面散射**：屏幕空间逐通道高斯扩散 + 深度感知，光从受光面渗入暗部并向暖色偏移；牙釉质与牙龈均参与散射（薄龈缘红润透光）
- **背光透射**：Beer-Lambert 逐通道吸收 + 前向相位，背光穿过薄壁与切端透出通透光、牙龈薄缘透出红润光；背景中有同步的背光光晕
- **釉质与清漆高光**：环境反射 / 宽釉质高光 / 清漆亮斑 / 背光轮廓光，牙龈黏膜带更宽的湿润高光
- **4 种观察模式**：成片 / 关闭 SSS 对照 / 散射缓冲（暖色温映射）/ 厚度图（热力图 + 1 mm 等厚线 + 图例）
- **3 个牙体预设**：自然牙釉质 / 暖黄牙本质 / 冷白美白；另有 11 个实时滑杆 + 2 个开关
- **上下牙列 + 牙龈扫描重建 + SSS**：Sketchfab「Tooth-mode」（by Thunk3D scanner，CC BY 4.0）口内扫描模型，经去打印底托、找平、SDF 重建、牙冠/牙龈分割与厚度/AO 烘焙，并镜像成上下两排后输出 `assets/teeth.bin`（v4，约 10.3 万顶点 / 20.7 万三角形）；扩散辐射度（顶点色 × 光照）参与屏幕空间 SSS 扩散，牙釉质与牙龈按厚度分别做透射与散射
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
  ├─ light  → RGB 辐照度 × 顶点色（wrapped Lambert + 半球环境光 × 烘焙 AO），A 遮罩
  ├─ data   → RGB 世界法线，A 视空间深度
  └─ attr   → RGB 线性顶点色（牙釉质 / 牙龈），A 烘焙厚度(mm)
        ↓
可分离 SSS 高斯模糊（水平 → 垂直，各 20 taps，i² 间距采样）
  逐通道 σ：R = radius，G/B 随「色散扩散」收窄（chroma=0.75 时约 0.70R / 0.57R）
  深度感知权重：较远的背面样本只允许有限渗透；牙体遮罩防止背景渗入
        ↓
合成 Pass → 画布
  按顶点色区分牙龈 / 牙釉质；牙釉质按高度分层（颈缘 → 体部 → 切端）
  × mix(原始辐照度, 扩散辐照度, sss)
  + 牙龈次表面散射（红润散射 + 薄龈缘背光透射 + 红色轮廓光）
  + 牙釉质背光透射  exp(-absorb · thick) × 前向相位 × 切端 / 薄壁加权
  + 切端乳光（冷色掠射边缘）
  + 环境反射 / 釉质宽高光 / 清漆亮斑 / 背光轮廓光
  → ACES 色调映射 → 程序化影棚背景 + 背光光晕 + 暗角 + 抖动
```

- **几何 Pass ×3**：同一网格切换三种片元着色器，分别写入 `RT_Light / RT_Data / RT_Attr`；合成时用 `RT_Light.a` 作为轮廓覆盖度做边缘抗锯齿
- **SSS 模糊**：`RT_Light → RT_BlurH → RT_BlurV`，对称采样 + `i²` 非均匀间距（中心密、远端覆盖 3σ），每通道独立高斯权重；结果保存在 `RT_BlurV`，供散射缓冲视图与成片共用
- **背光**：方向为相机相对（始终位于牙列后方），默认随时间缓慢摆动；背景光晕由同一方向投影到屏幕坐标
- **色彩**：所有中间缓冲保持线性空间，最终 ACES Filmic + sRGB 编码，暗部叠加 1/255 抖动消除色带

## 牙体生成与烘焙

`scripts/build-from-glb.mjs`（Node，无第三方依赖，约 14 秒）把 `assets/tooth-mode/scene.gltf` + `scene.bin` 的口内扫描单颌模型离线重建、烘焙并输出 `assets/teeth.bin`（v4）：

```
glTF 12 个 primitive（74 万顶点 / 118.5 万三角形，单位 mm）
  → 合并并应用根节点矩阵；拟合打印底托底面（3 mm 格最低点，下 35% 拟合平面，<1 mm 内点迭代 3 次）
  → Rodrigues 旋转找平（倾角 23.2°），按 X 宽 64 mm 缩放（×0.8823）
  → 沿高度直方图找底托顶面（≈4.75 mm），裁剪平面 y ≥ 5.75 mm 去掉打印底托
  → 体素 SDF（窄带精确点-三角形距离 + 符号传播 + 快速扫描 + 半空间裁剪，0.36 mm 网格，约 272 万体素）
  → Surface Nets 重建平滑网格（单颌约 5.2 万顶点 / 10.3 万三角形）+ 去噪 + SDF 梯度法线
  → 牙冠 / 牙龈分割：以牙尖为种子沿表面测地距离扩散（约 6.4–8.2 mm 过渡带）
  → 顶点色：牙釉质（颈部暖象牙 → 切端冷白）与牙龈（基底深红 → 龈脊珊瑚 → 龈缘粉白，含低频色斑）
  → 用 SDF 烘焙厚度（沿内法线行进至出表面，2 次邻接 Laplacian 平滑）与 AO（沿法线 6 个距离采样 SDF）
  → 镜像上颌（咬合面轻微覆盖 0.55 mm，前牙 overjet 1.1 mm，翻转法线 / 绕向）→ 上下两排
  → assets/teeth.bin（TOOT v4，pos3 + nrm3 + color3 + thickness + ao，约 6.7 MB）
```

修改模型或烘焙参数后重新生成：`node ToothSSS/scripts/build-from-glb.mjs`，刷新页面生效。

## 模型来源 / 许可

模型来自 Sketchfab：**"Tooth-mode"**（<https://sketchfab.com/3d-models/tooth-mode-7acef5c552a54e9bb043debc348a19b3>）by **Thunk3D scanner**（<https://sketchfab.com/Diana123456>），许可 **CC BY 4.0**（<https://creativecommons.org/licenses/by/4.0/>）。原始文件位于 `assets/tooth-mode/`，许可说明见 `assets/tooth-mode/license.txt`。

本仓库对原模型做了修改：合并 primitive、旋转找平、缩放、裁剪去除打印底托、体素 SDF 重采样与去噪、牙冠/牙龈分割、顶点色重绘、厚度 / AO 离线烘焙，以及将单颌镜像为上下两排牙列。

> 署名（CC BY 4.0 要求）：This work is based on "Tooth-mode" (https://sketchfab.com/3d-models/tooth-mode-7acef5c552a54e9bb043debc348a19b3) by Thunk3D scanner (https://sketchfab.com/Diana123456) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).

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
| `sss` | `0.9` | 散射强度 0–1 |
| `radius` | `1.25` | 扩散半径（mm，0.2–2.6） |
| `chroma` | `0.75` | 色散扩散 0–1（R/G/B 扩散半径差） |
| `trans` | `1.8` | 背光透射强度 0–2.2 |
| `cool` | 预设值 | 切端冷调 0–1 |
| `gloss` | `1.0` | 釉质光泽 0–1.4 |
| `rough` | `0.16` | 表面粗糙度 0.04–0.9 |
| `keyAz` | `0` | 主光方位角（-75–75°） |
| `back` | `1.8` | 背光强度 0–2.4 |
| `backAz` / `backEl` | `26` / `9` | 背光方位角 / 俯仰角（°） |
| `exposure` | `0.9` | 曝光 0.5–1.8 |
| `spin` / `sway` | `1` / `1` | 自动旋转 / 背光自动摆动（`0` 关闭） |
| `yaw` / `pitch` / `dist` / `rot` | `12` / `5` / 自动 / `-10` | 相机方位 / 俯仰 / 距离、牙列初始旋转（°；`dist` 省略时按视口自动取景） |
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
│   ├── teeth.bin           # 离线烘焙的上下牙列 + 牙龈网格 + 顶点色 / 厚度 / AO（TOOT v4）
│   └── tooth-mode/         # 原始扫描模型（Tooth-mode，CC BY 4.0）+ license.txt
│       ├── scene.gltf
│       ├── scene.bin
│       └── license.txt
├── scripts/
│   ├── build-from-glb.mjs  # Tooth-mode glTF → 去底托/找平 → 体素 SDF → Surface Nets → 分割/着色/厚度/AO/镜像
│   ├── build-tooth.mjs     # （旧的程序化 28 牙 + 牙龈生成脚本，保留备用）
│   └── serve.mjs           # 本地静态服务器（5610）
├── vendor/                 # three.js r160 + OrbitControls + LICENSE（本地）
└── screenshots/            # README 预览图
```

## 技术备注

- 运行需要 WebGL2 与浮点渲染目标（`EXT_color_buffer_float` / `EXT_color_buffer_half_float`）；不满足时显示提示卡片而不是黑屏
- 渲染分辨率变化时重建全部渲染目标；设备像素比上限为 2；默认 MSAA 4× 仅作用于三个几何 Pass，模糊与合成 Pass 为全屏单三角形
- `window.__app` 暴露调试 / 自动化接口：`params`、`runtime`、`state`、`setParam`、`setView`、`setRotation`、`setCamera`、`renderNow`、`resetParams`、`refreshUI` 等
