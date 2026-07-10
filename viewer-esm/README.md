# viewer-esm — ES6 源码版

纯 ES Module，**无 webpack 数字模块 ID**。

## 分层策略（Three.js 先不动）

| 层 | 位置 | 说明 |
|----|------|------|
| **three** | `vendor/webgi-bundle.mjs` 内 | Three.js 源码，不拆不改 |
| **generic** | 同上 bundle 内 | zlib、draco、tweakpane 等通用库，不拆 |
| **unique** | `src/webgi/` | WebGI 独有插件，按名 `import` 注册 |
| **app** | `src/app/` | 业务配置与工具 |

阅读用独有模块副本：`../viewer/vendor/webgi/readable/unique/`（`npm run extract-modules` 在 viewer 目录生成）

## 目录

```
src/
├── main.js
├── app/                    # 业务（可读）
│   ├── config.js
│   ├── url-params.js
│   └── model-path.js
└── webgi/                  # WebGI 独有层
    ├── layers.js           # 分层说明
    ├── unique-plugins.js   # 最小插件栈（Diamond/SSR/Bloom…）
    └── create-viewer.js
vendor/
└── webgi-bundle.mjs        # 官方 ESM（含 Three.js，黑盒）
```

## 插件模式

`src/app/config.js` 中 `pluginMode`:

- **`minimal`**（默认）— 只 `addPlugin` 钻石渲染必需的独有插件
- **`full`** — 官方 `addBasePlugins`（含编辑器 UI，体积大）

## 启动

```powershell
cd f:\project\diamond3d\viewer-esm
npm run setup
npm start
```

http://localhost:5589

## 参考

- [WebGI v0 ESM](https://webgi.dev/v0/)
- [WebGI 插件文档](https://webgi.dev/docs/)
