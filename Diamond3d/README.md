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
