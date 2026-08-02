# 视觉还原进度（Playwright 对比）

> 目标：viewer-esm 渲染效果与原版 viewer（5588）完全一致。验证：`node compare-vs-original.mjs --wait=60000`（同视口 1280x720、swiftshader、canvas 截图 + 像素 diff）。**必须等 progressive 收敛（60s）再对比**，否则画面未收敛导致波动。

## 当前状态（最新）

- 像素差异：**99.9% → 7.90%**（final5，收敛后稳定；阈值 12，maxErr 226）
- 完全一致：背景（226）、金属戒托、地面、环境光、相机视角（含 fitToView 的 near/far）
- 剩余差异：集中在戒指头部宝石区域（x3-x4 网格），为钻石饱和度/亮度细节

## 本轮新增修复（问题 2：背景/程序编译非确定性）

1. **`renderBufferDirect` 程序切换检查 outputColorSpace**（fork 12267 逐字：`v.outputColorSpace !== o`）：材质渲染到不同 colorSpace target 时重新编译（此前程序按首次编译的 outputColorSpace 缓存，跨 target 渲染时背景/blend 输出错误编码 → 偶发全白）
2. **`renderBufferDirect` toneMapping 无条件应用**（fork：`s.toneMapped ? t.toneMapping : Y`，去掉 RT 限制）
3. **背景网格 needsUpdate 增加 targetColorSpace 检测**（WebGLBackground）
4. 移除调试日志

注：MCP 页面经多次 hook/手动渲染后可能进入污染状态（全白），干净 headless（compare 脚本）稳定 7.90%；页面重载即恢复。

## 关键修复（按代码逻辑对齐原版 viewer 实现）

### three.module.js fork 补丁（逐字对照 viewer/vendor/webgi/three-bundle.js）
- `outputColorSpace` 判定（getParameters）：渲染到 RT 时用 `texture.colorSpace`（若非 sRGB），即 fork 的 `null===U ? t.outputColorSpace : (!0===U.isXRRenderTarget || N.colorSpace && N.colorSpace!==Ue) ? N.colorSpace : Pe` —— **所有材质（背景/钻石/后处理）写入 RGBM-16 target 时正确 LinearToRGBM 编码**
- `toneMapping` 无条件应用（fork：`s.toneMapped ? t.toneMapping : Y`）
- RGBM16 颜色空间：`LinearToRGBM/RGBMToLinear/sRGBToLinear` 进 colorspace_pars_fragment；`getTexelEncodingFunction` 支持 'rgbm-16'；`transmissionSamplerMapTexelToLinear` 注入
- `WebGLBackground.render`：支持 `scene.backgroundColor`（背景网格，fork 语义）
- `WebGLUniforms` 上传 `material.extraUniformsToUpload`
- `renderScene` 按 userData.opaqueRender/transparentRender/transmissionRender 过滤子列表（fork 的 Pt 语义）
- shadowMap/backgroundRender/sceneRender 门控（fork render() 逐字）

### 渲染管线（decompiled）
- `RenderPass2`（postprocessing.js）：transparentTarget + AddBlendPass 混合 + transmissionRenderTarget（fork 8015-o.js 逐字移植）；blend pass 内联实现（打破 postprocessing↔extra-passes↔shader-pass2 循环导入死锁）
- `RootScene.refreshActiveCameraNearFar`（fork 8015-o.js 逐字）：fitToView 后 near/far 自动计算 —— **这是画面错位的根治**（原来 near=0.01/far=50 固定）
- `CameraController` 补 near/far 代理
- `MultiFilterPlugin/GenericFilterPlugin.onAdded` 不再残留 `_dirty=true`；makeFilter 的 dirty setter 联动 viewer.setDirty（原版 4895-g.js：`set dirty(t){t&&e.setDirty()}`）—— **progressive 收敛修复**（原来每帧 reset → frameCount 恒 1 → 永不收敛）
- `GBufferPlugin`：真实 MRT（depth+normal+flags）+ PluginType='GBuffer' + registerGBufferUpdater（6757-gbuffer.js 逐字）
- Tonemap 的 updateGBuffer（flags bit1）；pp-shaders 各 chunk 用 `#ifndef UNPACK_GBUFFER_SNIPPET` 防重复声明
- Diamond：完整光线追踪 shader（7976 字符）、全部 uniforms、NormalCaptureMaterial（distance 编码）、extraUniformsToUpload 含 offsetMatrixInv
- TAA：完整 shader（find_closest_fragment/clip_aabb/computeTAA）+ TAAPass uniforms

## 剩余问题

1. **钻石区域饱和度/亮度差异**（~7.9% 的绝大部分）：shader/uniforms/capture/env/flags 均已逐字节对齐原版，差异在更深的数值链（需对比 orig/esm 的钻石 raw 输出值逐像素定位，涉及 gem_2 环境采样或 tonemap 位）
2. 首次编译非确定性已修复（程序切换 + needsUpdate），干净环境稳定

## 验证命令

```powershell
node compare-vs-original.mjs --wait=60000 --out=results/c   # 全量 diff（等待收敛）
node grid-diff.mjs results/c/orig.png results/c/esm.png --grid=8x6
node scanline-diff.mjs results/c/orig.png results/c/esm.png 300 2
```
