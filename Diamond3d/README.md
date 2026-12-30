# Diamond3D

钻石戒指 3D 查看器 —— 基于 WebGI 渲染管线的可运行工程（本地源码、零外部网络）。

## 在线演示

<https://trianglestrip.github.io/demo/Diamond3d/app/>

![Diamond3D Demo](demo-screenshot.png)

## 运行

```powershell
node scripts/serve.mjs
# 打开 http://localhost:5590/Diamond3d/app/
```

## 功能

- **ViewerApp 完整启动**：53 个插件（GBuffer/SSR/SSAO/RenderPass2/Progressive/Diamond…）
- **点击 mesh 自动弹出材质参数**：点击任意 mesh → 右侧 Configuration 面板顶部弹出 Physical Material（Color/Roughness/Metalness/transmission/ior/opacity/sheen/clearcoat…），实时可调
- **后处理实时调节**：Renderer 面板（Mode/Width/Height/Scale）+ Bloom 强度 + tonemapping + exposure
- **UI 面板**：Renderer / Hierarchy（场景树）/ Material Configurator / Camera Views / Ground，左上角「UI 开关」切换显隐
- **零外部网络**：模型/环境贴图（HDR）/ draco / meshoptimizer 全部本地化

## 渲染管线

```
GBuffer → SSR / SSAO → RenderPass2 → Progressive(TAA) → Bloom → CombinedPost → Screen
```

- **GBuffer**：不透明几何深度/法线/标志（`opaqueRender` 门控）
- **SSR / SSAO**：屏幕空间反射与环境遮蔽
- **RenderPass2** 三阶段：
  - Pass A：阴影 + 背景 + 不透明
  - Pass B：透明对象
  - Pass C：透射对象（`transmissionRenderTarget` 折射背景采样）
- **Progressive/TAA**：时域累积抗锯齿
- **Bloom / CombinedPost**：泛光、合成、色调映射

## 钻石材质

- 66 个钻石 mesh 解析为 **DiamondMaterial**（ShaderMaterial 扩展）
- 折射/内反射/色散近似（`gammaFactor / boostFactors / absorptionFactor / rIndexDelta`）
- 透射分量用 `transmissionRenderTarget`（当前帧画面）做折射背景采样
- 依赖 G-Buffer、PMREM 环境贴图、SSR、TAA

## three.js 运行时（相对 npm r160）

- 渲染器 `userData` 多 pass 门控（`opaqueRender/transparentRender/transmissionRender/sceneRender/backgroundRender/shadowMapRender`）
- `extraUniformsToUpload`：按 draw 上传材质扩展 uniform
- `rgbm-16` 颜色空间编解码
- 背景颜色走渲染管线（tonemapping/编码）

## 闪亮效果优化（2026-12）

运行时优化脚本 `app/sparkle-polish.mjs`（不改 bundle / GLB）：

- 修正 `f0` 随材质 IOR、色散 R/B 方向、`boostFactors` 多弹射叠加
- 按宝石种类的 IOR / Abbe 物理色散预设（钻石 Vd 55.3 → ±0.01281，C/d/F 656/588/486nm 半跨度；粉蓝宝 / 紫晶 / 橄榄石 / 坦桑石），15 个误命名的粉色材质拆为 `diamond-pink`
- 低 IOR 彩宝的反射亮度与体色吸收美术补偿；法线捕获图保持 512（降到 256 会出现内部块状锯齿）
- 性能优化 `app/sparkle-perf.mjs`：跨 parent 钻石实例化（288 个碎钻 → 4 个 InstancedMesh）+ 非钻石静态合批（833 → 2 mesh），每帧 draw calls 2940 → 210、单帧 29.8ms → 2.6ms（MX550/ANGLE）；合批热循环重构 + 静默 detach/attach（仅屏蔽每 mesh 向场景根的 `objectUpdate` 级联，保留原生 remove/add 与 `parentRoot` 维护，末尾统一 `viewer.setDirty()`）使首次 apply 从 ~1071ms 降至 ~65–80ms、revert 从 ~1008ms 降至 ~4.6ms，合并几何属性/索引签名与旧版逐项一致
- 效果增强 `app/sparkle-effects.mjs`（下列增幅仅对应 `?real=0` showcase；默认 realism 会关闭星芒、重置色散，仅保留环境旋转差，星芒由 uniform 分支在 `uGlintIntensity=0` 时整段跳过）：`rayBounces=8`、色散 ×1.25、逐材质环境旋转差（±0.35 rad）、钻石专属星芒 glint（CombinedPost 扩展 + GBuffer 钻石掩码 bit5）；showcase 默认视图 fire% 6.50 → 8.23 (+26.6%)、彩色闪点 101 → 161 (+59.4%)
- AO 升级 `app/sparkle-ao.mjs`：GTAO 风格 horizon-based AO 替换原螺旋 SAO（2 slices × 6 steps、默认 strength 2.5 + floor 0.08、沿用原 bilateral）；比原 SA 更干净、无整像素阶梯，暗部不再压成纯黑（AO 影响区近纯黑像素 4.89% → 1.53%）；AO 总成本约 1–1.5ms/帧
- 真实性模式 `app/sparkle-realism.mjs`（**默认开启**，`?real=0` 回 showcase）：Abbe/Cauchy 物理色散（钻石 ±0.01281，对齐 KHR_materials_dispersion/OpenPBR；`?realDisp=1.72` 旧 ±0.022）、保留原体色与 artist boost 并按品种加深吸收（主石深红、粉蓝宝/粉钻饱和粉、蓝/绿钻更浓）、出口三通道色散（默认无全路径彩虹泛白，8 弹射）、坦桑石视角多色性、物理 reflectivity、关闭星芒；相对 showcase：彩色火彩 +49.5%、彩度 +8.7%、过曝 −0.32pp（默认视图）；`?realPath=1` 可切全路径 R/G/B 色散 + 双折射（38 个彩宝，最大火彩）
- 主石凸包切面追踪 `app/sparkle-hull.mjs`（**默认开启**，`?hull=0` 回退 cubemap）：对最大钻石（主石 `Brillant350`）提取 58 顶点的 89 个凸包切面平面，片元着色器逐弹射精确射线/凸多面体求交替代 512 法线/距离 cubemap 近似；保留 Fresnel/TIR/Beer–Lambert/出口色散/坦桑多色性；同页 A/B 帧时 +0.3 ms（噪声内），主石中心框彩度 +3.5%、切面边界更锐利；`window.__sparkleHull.setEnabled(bool)` 可运行时切换
- 交互期降档 `app/sparkle-downgrade.mjs`（**默认开启**）：拖拽/缩放时钻石弹射由 8 降至 5（共享 uniform `uSparkleBounceLimit` 运行时截断，无材质重编译）+ 画布缩放 0.75×（与 `RendererParamsUiPlugin.scale` 同步，避免被 resize 重置）；停手 300ms 后恢复全质量并重新 Progressive 收敛 32 帧；静止默认画面不变，MX550/ANGLE 单帧中位 34.8ms → 18.2ms（−48%）；`window.__sparkleDowngrade`（`enter/exit/setEnabled/isActive/stats`）可运行时控制；启动期编译 A/B（`compileAsync` / `checkShaderErrors=false` / 降低 SSR 步数）受 ANGLE D3D11 串行链接限制，未发现不改画面的编译耗时收益

URL 开关：`?real=0` 回到 showcase（旧默认）；`?hull=0` 主石回退 512 cubemap；`?realDisp=1.72` 回旧过色散 ±0.022；`?realPath=1` 全路径色散 + 双折射；`?realSpec=0` / `?realBiref=0` / `?realPleo=0` / `?realBoost=0`（boost 归 1）/ `?realRefl=0` / `?realNeutral=0`（保留 showcase reflectivity）/ `?realGlint=1` / `?realBounces=5` 微调真实性；`?sparkle=0` 全关；`?species=0&splitPink=0` 仅保留 shader 修正；`?reflMatch=0` / `?absComp=0` 关闭补偿；`?dispersionBoost=1.2` 增强火彩；`?perf=0` 关闭性能优化（或 `?instancing=0` / `?mergeStatic=0`）；`?downgrade=0` / `?dg=0` 关闭交互降档（或 `?dgScale=0.75&dgBounce=5&dgIdle=300` 调参）；`?fx=0` 关闭效果增强（或 `?rays=5` / `?disp=1` / `?envSpread=0` / `?glint=0`）；`?ao=sa|off` 回退 AO（或 `?aoStrength=2.5&aoFloor=0.08` 等；`?aoStrength=3&aoFloor=0` 回旧默认）。

详细改动、基准方法与 before/after 数据：

- [`report/05-SPARKLE-OPTIMIZATION.md`](report/05-SPARKLE-OPTIMIZATION.md) —— 改动整理与结论
- [`bench/README.md`](bench/README.md) · [`bench/RESULTS.md`](bench/RESULTS.md) —— 可复现基准与全部参数扫描 / 对比记录
- [`bench/EFFECT-ITERATIONS.md`](bench/EFFECT-ITERATIONS.md) —— 效果迭代多视图截图与指标对比（v0–v4，含拼图）+ AO/GTAO 与后期权衡
- [`bench/REALISM-EVALUATION.md`](bench/REALISM-EVALUATION.md) —— 真实性模式多视图对比与真实性评估（showcase vs realistic）

## 工程结构

```
Diamond3d/
├── scripts/          # 构建 / 服务脚本（decompile/reassemble/serve）
├── assets/           # 运行资产：collibriring.glb + gem_2.hdr
├── runtime/          # draco / meshoptimizer 解码器（本地）
├── modules/          # 源码切片（阅读参考）
├── app/              # ★ 可运行 demo（index.html + viewer-readable.mjs）
└── report/           # 技术分析报告
```

## 目录说明

| 目录 | 说明 |
|------|------|
| [`Diamond3d/app/`](app/) | 可运行 demo（浏览器入口 + bundle） |
| [`Diamond3d/assets/`](assets/) | 模型 / HDR 环境贴图 |
| [`Diamond3d/runtime/`](runtime/) | 解码器（本地） |
| [`Diamond3d/modules/`](modules/) | 源码切片（参考） |
| [`Diamond3d/report/`](report/) | 技术分析报告 |
