# webgi-bundle.mjs 拆解

## 结构

```
__webpackgi_modules__
  ├─ 774…957  (29 个 loader)     → generic/
  └─ 848       (Three.js/Draco)   → three/webpack-module-848.frag.js
webpack 引导                      → runtime/webpack-bootstrap.js
应用运行时 (ViewerApp 等)         → unique/ + runtime/app-runtime.frag.js
export { ViewerApp, … }           → runtime/export-bootstrap.js
WebGI 专属导出清单                → runtime/webgi-only-exports.json
```

## 业务 ES6 入口

| 层 | 文件 |
|----|------|
| 业务 | `src/app/config.js`, `model-path.js`, `url-params.js` |
| 插件 | `src/webgi/unique-plugins.js` |
| 组装 | `src/webgi/create-viewer.js` |
| API | `src/webgi/public-api.js` |

## 重新生成

```powershell
cd viewer-esm
npm run extract-bundle
```
