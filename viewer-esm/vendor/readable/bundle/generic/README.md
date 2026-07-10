# generic/ — webpack loader 模块索引

从 `webgi-bundle.mjs` 的 `__webpackgi_modules__` 中拆出的 29 个通用依赖模块（ID 49–957）。
仅供阅读；运行时代码仍由 `vendor/webgi-bundle.mjs` 提供。

## 概览

| 指标 | 值 |
|------|-----|
| 模块数 | 29 |
| ID 范围 | 49–990 |
| 总大小 | 400,971 bytes |

### 分类统计

| 分类 | 数量 |
|------|------|
| CSS 样式模块（css-loader 产物） | 8 |
| css-loader 运行时 | 1 |
| style-loader 运行时 | 5 |
| UI 组件库 | 3 |
| 3D 加载器 | 1 |
| 哈希 / 加密垫片 | 1 |
| 动画辅助 | 1 |
| 数值计算 | 1 |
| ndarray / cwise 链 | 5 |
| 通用工具 | 3 |

## 模块清单

| ID | 文件 | 角色 | 库/说明 | 大小 |
|----|------|------|---------|------|
| 49 | `loader-module-49.js` | `ndarray/ops` | ndarray-ops | 15,493 |
| 101 | `loader-module-101.js` | `ndarray/cwise` | cwise | 3,119 |
| 151 | `loader-module-151.js` | `ndarray/cwise-compiler` | cwise | 7,336 |
| 155 | `loader-module-155.js` | `style-loader/transform` | style 更新（@media/@layer/@supports + sourceMap） | 1,182 |
| 160 | `loader-module-160.js` | `css/wwise-modal` | wwise | 3,580 |
| 161 | `loader-module-161.js` | `array/uniq` | uniq | 824 |
| 186 | `loader-module-186.js` | `style-loader/dom-api` | style-loader DOM API 列表（增删改 <style>） | 1,713 |
| 223 | `loader-module-223.js` | `css/asset-manager-loading-bar` | AssetManager 顶部进度条样式 | 738 |
| 282 | `loader-module-282.js` | `tweakpane/plugin-image` | tweakpane | 12,748 |
| 333 | `loader-module-333.js` | `css-keyframes` | CSS keyframe 动画辅助（Frame / Queue / playAnimation） | 13,254 |
| 364 | `loader-module-364.js` | `css-loader/runtime` | css-loader 模块列表 toString / i() 运行时 | 867 |
| 367 | `loader-module-367.js` | `css/tweakpane-theme` | tweakpane | 4,476 |
| 391 | `loader-module-391.js` | `ml/pca` | PCA / SVD / 协方差矩阵数值计算 | 9,284 |
| 516 | `loader-module-516.js` | `object-hash` | object-hash | 56,772 |
| 530 | `loader-module-530.js` | `treejs+css-loader` | treejs | 36,331 |
| 578 | `loader-module-578.js` | `tweakpane/core` | tweakpane | 208,160 |
| 611 | `loader-module-611.js` | `css/loading-spinner` | 加载旋转动画 .loader | 561 |
| 626 | `loader-module-626.js` | `style-loader/nonce` | CSP nonce 写入 style 标签 | 262 |
| 636 | `loader-module-636.js` | `css/asset-manager-popup` | AssetManager 导入弹窗样式 | 863 |
| 646 | `loader-module-646.js` | `css/asset-manager-loading-screen` | AssetManager 全屏加载界面样式 | 1,959 |
| 757 | `loader-module-757.js` | `css/tweakpane-button-bar` | tweakpane | 4,492 |
| 774 | `loader-module-774.js` | `css/tippy` | tippy.js | 1,714 |
| 827 | `loader-module-827.js` | `style-loader/add-styles` | 向 <style> 写入 cssText / textNode | 375 |
| 872 | `loader-module-872.js` | `buffer/is-buffer` | is-buffer | 517 |
| 881 | `loader-module-881.js` | `ndarray/core` | ndarray | 8,523 |
| 957 | `loader-module-957.js` | `draco-loader` | DRACOLoader2 | 2,881 |
| 981 | `loader-module-981.js` | `array/iota` | iota | 275 |
| 986 | `loader-module-986.js` | `ndarray/cwise-thunk` | cwise | 2,354 |
| 990 | `loader-module-990.js` | `style-loader/insert-element` | 创建并插入 <style> 元素 | 318 |

## 依赖关系（节选）

```
style-loader 链:  990 → 626/827 → 155 → 186
css-loader 链:    364 ← 611/223/646/636/160/757/367/774
ndarray 链:       881 ← 151 ← 101/986 ← 49 ;  872, 981, 161
Tweakpane:        578 (core) + 282 (image plugin) + 367/757 (css)
Tree.js:          530 (含内嵌 css/style-loader)
```

## 重新标注

```powershell
cd viewer-esm
npm run annotate-generic
```

完整拆解（会覆盖本目录）请使用 `npm run extract-bundle`，之后需重新运行 `annotate-generic`。

## CSS 样式模块（css-loader 产物）

### 160 — `css/wwise-modal`

- **文件**: `loader-module-160.js`
- **库**: wwise
- **说明**: Wwise 风格模态对话框样式
- **大小**: 3,580 bytes

### 223 — `css/asset-manager-loading-bar`

- **文件**: `loader-module-223.js`
- **说明**: AssetManager 顶部进度条样式
- **大小**: 738 bytes

### 367 — `css/tweakpane-theme`

- **文件**: `loader-module-367.js`
- **库**: tweakpane
- **说明**: Tweakpane 主题 CSS 变量（含 tpTheme-blue）
- **大小**: 4,476 bytes

### 611 — `css/loading-spinner`

- **文件**: `loader-module-611.js`
- **说明**: 加载旋转动画 .loader
- **大小**: 561 bytes

### 636 — `css/asset-manager-popup`

- **文件**: `loader-module-636.js`
- **说明**: AssetManager 导入弹窗样式
- **大小**: 863 bytes

### 646 — `css/asset-manager-loading-screen`

- **文件**: `loader-module-646.js`
- **说明**: AssetManager 全屏加载界面样式
- **大小**: 1,959 bytes

### 757 — `css/tweakpane-button-bar`

- **文件**: `loader-module-757.js`
- **库**: tweakpane
- **说明**: Tweakpane 按钮栏 .button-bar
- **大小**: 4,492 bytes

### 774 — `css/tippy`

- **文件**: `loader-module-774.js`
- **库**: tippy.js
- **说明**: Tippy.js 工具提示样式
- **大小**: 1,714 bytes

## css-loader 运行时

### 364 — `css-loader/runtime`

- **文件**: `loader-module-364.js`
- **说明**: css-loader 模块列表 toString / i() 运行时
- **大小**: 867 bytes

## style-loader 运行时

### 155 — `style-loader/transform`

- **文件**: `loader-module-155.js`
- **说明**: style 更新（@media/@layer/@supports + sourceMap）
- **大小**: 1,182 bytes

### 186 — `style-loader/dom-api`

- **文件**: `loader-module-186.js`
- **说明**: style-loader DOM API 列表（增删改 <style>）
- **大小**: 1,713 bytes

### 626 — `style-loader/nonce`

- **文件**: `loader-module-626.js`
- **说明**: CSP nonce 写入 style 标签
- **大小**: 262 bytes

### 827 — `style-loader/add-styles`

- **文件**: `loader-module-827.js`
- **说明**: 向 <style> 写入 cssText / textNode
- **大小**: 375 bytes

### 990 — `style-loader/insert-element`

- **文件**: `loader-module-990.js`
- **说明**: 创建并插入 <style> 元素
- **大小**: 318 bytes

## UI 组件库

### 282 — `tweakpane/plugin-image`

- **文件**: `loader-module-282.js`
- **库**: tweakpane
- **说明**: Tweakpane Image 插件（.tp-imgv）
- **大小**: 12,748 bytes

### 530 — `treejs+css-loader`

- **文件**: `loader-module-530.js`
- **库**: treejs
- **说明**: Tree.js 树形控件 + 内嵌 css/style-loader 链
- **大小**: 36,331 bytes

### 578 — `tweakpane/core`

- **文件**: `loader-module-578.js`
- **库**: tweakpane
- **说明**: Tweakpane 核心（Pane / Blade / 绑定 API）
- **大小**: 208,160 bytes

## 3D 加载器

### 957 — `draco-loader`

- **文件**: `loader-module-957.js`
- **库**: DRACOLoader2
- **说明**: Draco 网格压缩解码器（CDN wasm/js）
- **大小**: 2,881 bytes

## 哈希 / 加密垫片

### 516 — `object-hash`

- **文件**: `loader-module-516.js`
- **库**: object-hash
- **说明**: 对象哈希（browserify crypto/buffer/zlib 垫片）
- **大小**: 56,772 bytes

## 动画辅助

### 333 — `css-keyframes`

- **文件**: `loader-module-333.js`
- **说明**: CSS keyframe 动画辅助（Frame / Queue / playAnimation）
- **大小**: 13,254 bytes

## 数值计算

### 391 — `ml/pca`

- **文件**: `loader-module-391.js`
- **说明**: PCA / SVD / 协方差矩阵数值计算
- **大小**: 9,284 bytes

## ndarray / cwise 链

### 49 — `ndarray/ops`

- **文件**: `loader-module-49.js`
- **库**: ndarray-ops
- **说明**: ndarray 逐元素算子（_ndarrayops）
- **大小**: 15,493 bytes

### 101 — `ndarray/cwise`

- **文件**: `loader-module-101.js`
- **库**: cwise
- **说明**: cwise 参数解析与编译入口
- **大小**: 3,119 bytes

### 151 — `ndarray/cwise-compiler`

- **文件**: `loader-module-151.js`
- **库**: cwise
- **说明**: cwise 循环体代码生成器
- **大小**: 7,336 bytes

### 881 — `ndarray/core`

- **文件**: `loader-module-881.js`
- **库**: ndarray
- **说明**: ndarray 核心（stride / view / dtype）
- **大小**: 8,523 bytes

### 986 — `ndarray/cwise-thunk`

- **文件**: `loader-module-986.js`
- **库**: cwise
- **说明**: cwise thunk 缓存包装
- **大小**: 2,354 bytes

## 通用工具

### 161 — `array/uniq`

- **文件**: `loader-module-161.js`
- **库**: uniq
- **说明**: 数组去重 / 排序去重
- **大小**: 824 bytes

### 872 — `buffer/is-buffer`

- **文件**: `loader-module-872.js`
- **库**: is-buffer
- **说明**: Buffer 类型检测
- **大小**: 517 bytes

### 981 — `array/iota`

- **文件**: `loader-module-981.js`
- **库**: iota
- **说明**: 生成 [0..n-1] 索引数组
- **大小**: 275 bytes
