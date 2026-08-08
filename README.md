# Diamond3D

钻石戒指 3D 查看器 Demo —— 基于反编译还原的 WebGI viewer（本地源码、零外部网络）。

## 在线演示

<https://trianglestrip.github.io/>

![Diamond3D Demo](demo-screenshot.png)

## 功能

- 3D 交互：旋转 / 缩放 / 平移
- **点击任意 mesh → 右侧自动弹出该 mesh 的材质参数**（颜色/粗糙度/金属度/透射/sheen/clearcoat…）实时调节
- 后处理实时调节：Bloom / SSR / SSAO / Tonemap / TAA / 色差 / 暗角
- 场景树 / 相机环视 / 地面（Ground）参数面板
- 全部资源本地化（模型/环境贴图/解码器），无任何外部网络请求

## 工程

| 目录 | 说明 |
|------|------|
| [`Diamond3d/`](Diamond3d/README.md) | 反编译产物 + 可运行源码（详细文档见其 README） |
| [`viewer/`](viewer/) | 原版项目（对比基准） |
