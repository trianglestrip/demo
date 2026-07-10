/**
 * 一次性生成 scripts/templates/viewer-app.body.js（对照 bundle 原始切片）
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const raw = fs.readFileSync(path.join(ROOT, '_raw-viewer-app.beautified.js'), 'utf8');

let code = raw;

code = code.replace(/class ViewerApp extends H\b/, 'class ViewerApp extends CoreViewerBase /* minified: H */');

code = code.replace(
  /constructor\(\{\s*isAntialiased: e = !1,\s*useRgbm: t = !0,\s*useGBufferDepth: r = !1,\s*screenShader: n = "",\s*maxHDRIntensity: i,\s*\.\.\.o\s*\}\)/,
  'constructor({ isAntialiased = !1, useRgbm = !0, useGBufferDepth = !1, screenShader = "", maxHDRIntensity, ...options })',
);

code = code
  .replace(/this\._useRgbm\s*=\s*t\b/g, 'this._useRgbm = useRgbm')
  .replace(/this\._useGBufferDepth\s*=\s*r\b/g, 'this._useGBufferDepth = useGBufferDepth')
  .replace(/this\._screenShader\s*=\s*n\b/g, 'this._screenShader = screenShader')
  .replace(/\bo\.canvas\b/g, 'options.canvas')
  .replace(/\bo\.container\b/g, 'options.container')
  .replace(/\bo\.modelRootScale\b/g, 'options.modelRootScale')
  .replace(/\bo\.assetManager\b/g, 'options.assetManager')
  .replace(/\bo\.dropzone\b/g, 'options.dropzone')
  .replace(/\bo\.stopPointerEventPropagation\b/g, 'options.stopPointerEventPropagation')
  .replace(/buildScreenShader\(n\)/g, 'buildScreenShader(screenShader)')
  .replace(/let l = options\.container/g, 'let containerEl = options.container')
  .replace(/\bl && !options\.canvas && l\.appendChild/g, 'containerEl && !options.canvas && containerEl.appendChild')
  .replace(/\bl \|\| \(l =/g, 'containerEl || (containerEl =')
  .replace(/!l\) throw/g, '!containerEl) throw')
  .replace(/this\._container = l\b/g, 'this._container = containerEl')
  .replace(/samples: e \? 4 : 0/g, 'samples: isAntialiased ? 4 : 0')
  .replace(/colorSpace: t \? RGBM16ColorSpace_/g, 'colorSpace: useRgbm ? RGBM16ColorSpace_')
  .replace(/type: t \? three_module\.OUM/g, 'type: useRgbm ? three_module.OUM')
  .replace(/depthBuffer: !r,/g, 'depthBuffer: !useGBufferDepth,')
  .replace(/generateMipmaps: !!e/g, 'generateMipmaps: !!isAntialiased')
  .replace(/minFilter: e \? three_module\.NZq/g, 'minFilter: isAntialiased ? three_module.NZq')
  .replace(/maxHDRIntensity: i \|\| \(t \? 16 : 80\)/g, 'maxHDRIntensity: maxHDRIntensity || (useRgbm ? 16 : 80)')
  .replace(/this\._isAntialiased = e &&/g, 'this._isAntialiased = isAntialiased &&');

code = code.replace(
  /setDirty\(e, t\) \{\s*this\._needsReset = !0, e = null != e \? e : this, this\.dispatchEvent\(\{\s*\.\.\.null != t \? t : \{\},\s*type: "update",\s*source: e\s*\}\)\s*\}/,
  `setDirty(source, eventDetail) {
    this._needsReset = !0, source = source ?? this, this.dispatchEvent({
      ...eventDetail ?? {},
      type: "update",
      source
    })
  }`,
);

code = code.replace(
  /_animationLoop\(\{\s*time: e,\s*deltaTime: t,\s*xrFrame: r\s*\}\)\s*\{\s*var n, i;/,
  '_animationLoop({ time, deltaTime, xrFrame }) {\n    var xrManager, xrCamera;',
);
code = code.replace(
  /const e = \[this\._canvas\.clientWidth, this\._canvas\.clientHeight\];/g,
  'const size = [this._canvas.clientWidth, this._canvas.clientHeight];',
);
code = code.replace(
  /if \(r\) \{\s*const t = null === \(i = null === \(n = this\._renderer\.rendererObject\.xr\.getCamera\(\)\) \|\|\s*void 0 === n \? void 0 : n\.cameras\[0\]\) \|\| void 0 === i \? void 0 : i\.viewport;\s*t \? \(0 === t\.x && 0 === t\.y \|\| this\.console\.warn\("x and y must be 0\?"\), e\[0\] = t\s*\.width, e\[1\] = t\.height, this\.console\.log\("resize for xr",\s*e\)\) : this\s*\._needsResize = !1\s*\}\s*this\._needsResize && \(this\._renderer\.setSize\(\.\.\.e\), this\._needsResize = !1\)/,
  `if (xrFrame) {
            const viewport = null === (xrCamera = null === (xrManager = this._renderer.rendererObject.xr.getCamera()) ||
                void 0 === xrManager ? void 0 : xrManager.cameras[0]) || void 0 === xrCamera ? void 0 : xrCamera.viewport;
            viewport ? (0 === viewport.x && 0 === viewport.y || this.console.warn("x and y must be 0?"), size[0] =
                  viewport.width, size[1] = viewport.height, this.console.log("resize for xr",
                    size)) : this._needsResize = !1
          }
          this._needsResize && (this._renderer.setSize(...size), this._needsResize = !1)`,
);
code = code.replace(/time: e,\s*deltaTime: t,\s*xrFrame: r/g, 'time,\n            deltaTime,\n            xrFrame');

code = code
  .replace(/async getOrAddPlugin\(e, \.\.\.t\)/g, 'async getOrAddPlugin(PluginClass, ...args)')
  .replace(/getOrAddPluginSync\(e, \.\.\.t\)/g, 'getOrAddPluginSync(PluginClass, ...args)')
  .replace(/async addPlugin\(e, \.\.\.t\)/g, 'async addPlugin(PluginClass, ...args)')
  .replace(/addPluginSync\(e, \.\.\.t\)/g, 'addPluginSync(PluginClass, ...args)');

function patchAddPlugin(body, asyncKw) {
  return body
    .replace(/let r;/, 'let plugin;')
    .replace(/const n = this\.getPlugin\(PluginClass\)/g, 'const existing = this.getPlugin(PluginClass)')
    .replace(/if \(n\) return console\.error\(\s*`Plugin of type \$\{getPluginType\(n\)\} already exists, no new plugin created`, n\), n;/g,
      'if (existing) return console.error(\n        `Plugin of type ${getPluginType(existing)} already exists, no new plugin created`, existing), existing;')
    .replace(/r = new PluginClass\(\.\.\.args\)/g, 'plugin = new PluginClass(...args)')
    .replace(/else r = PluginClass;/g, 'else plugin = PluginClass;')
    .replace(/const n = getPluginType\(r\);/g, 'const pluginType = getPluginType(plugin);')
    .replace(/if \(!n\) return this\.console\.error\("PluginType is not defined for", r\), r;/g,
      'if (!pluginType) return this.console.error("PluginType is not defined for", plugin), plugin;')
    .replace(/for \(const e of plugin\.dependencies \|\| \[\]\) (await )?this\.getOrAddPlugin(Sync)?\(e\)/g,
      'for (const dep of plugin.dependencies || []) $1this.getOrAddPlugin$2(dep)')
    .replace(/this\.plugins\[n\] && \(this\.console\.error\(\s*`Plugin of type \$\{n\} already exists, old plugin will be removed and disposed`, this\s*\.plugins\[n\], r\), (await )?this\.removePlugin(Sync)?\(this\.plugins\[n\], !0\)\), this\.plugins\[n\] = r,/g,
      'this.plugins[pluginType] && (this.console.error(\n        `Plugin of type ${pluginType} already exists, old plugin will be removed and disposed`, this.plugins[pluginType], plugin), $1this.removePlugin$2(this.plugins[pluginType], !0)), this.plugins[pluginType] = plugin,')
    .replace(/(await )?r\.onAdded\(this\), this\.dispatchEvent\(\{\s*type: "addPlugin",\s*target: this,\s*plugin: r\s*\}\), this\.setDirty\(r\), r/g,
      '$1plugin.onAdded(this), this.dispatchEvent({\n        type: "addPlugin",\n        target: this,\n        plugin\n      }), this.setDirty(plugin), plugin');
}

code = code.replace(/async addPlugin\(PluginClass, \.\.\.args\) \{[\s\S]*?\n  \}/, (m) => {
  const body = m.slice(m.indexOf('{') + 1, m.lastIndexOf('}'));
  return `async addPlugin(PluginClass, ...args) {${patchAddPlugin(body, 'async ')}  }`;
});
code = code.replace(/addPluginSync\(PluginClass, \.\.\.args\) \{[\s\S]*?\n  \}/, (m) => {
  const body = m.slice(m.indexOf('{') + 1, m.lastIndexOf('}'));
  return `addPluginSync(PluginClass, ...args) {${patchAddPlugin(body, '')}  }`;
});

code = code
  .replace(/async addPlugins\(e\)/g, 'async addPlugins(plugins)')
  .replace(/async addPluginsSync\(e\)/g, 'async addPluginsSync(plugins)')
  .replace(/for \(const t of plugins\) await this\.addPlugin\(t\)/g, 'for (const plugin of plugins) await this.addPlugin(plugin)')
  .replace(/for \(const t of plugins\) this\.addPluginSync\(t\)/g, 'for (const plugin of plugins) this.addPluginSync(plugin)');

code = code
  .replace(/async removePlugin\(e, t = !0\)/g, 'async removePlugin(plugin, dispose = !0)')
  .replace(/removePluginSync\(e, t = !0\)/g, 'removePluginSync(plugin, dispose = !0)')
  .replace(/const r = getPluginType\(e\);/g, 'const pluginType = getPluginType(plugin);')
  .replace(/this\.plugins\[r\] && \(await e\.onRemove/g, 'this.plugins[pluginType] && (await plugin.onRemove')
  .replace(/delete this\.plugins\[r\], t && e\.onDispose/g, 'delete this.plugins[pluginType], dispose && plugin.onDispose')
  .replace(/await e\.onDispose\(this\), this\.setDirty\(e\)\)/g, 'await plugin.onDispose(this), this.setDirty(plugin))')
  .replace(/this\.plugins\[pluginType\] && \(e\.onRemove/g, 'this.plugins[pluginType] && (plugin.onRemove')
  .replace(/e\.onDispose && e\.onDispose\(\s*this\), this\.setDirty\(e\)\)/g, 'plugin.onDispose && plugin.onDispose(this), this.setDirty(plugin))');

code = code.replace(
  /async fitToView\(e, t = 1\.5, r, n\) \{\s*var i, o;\s*const s = this\.getPluginByType\("CameraViews"\);\s*s \? await \(null == s \? void 0 : s\.animateToFitObject\(e, t, r, n, \{\s*min: \(null !== \(o = null === \(i = this\.scene\.activeCamera\.getControls\(\)\) \|\| void 0 ===\s*i \? void 0 : i\.minDistance\) && void 0 !== o \? o : \.5\) \+ \.5,\s*max: 1e3\s*\}\)\) : this\.console\.error\("CameraViews plugin is required for fitToView to work"\)\s*\}/,
  `async fitToView(object, padding = 1.5, axis, duration) {
    var controls, minDistance;
    const cameraViews = this.getPluginByType("CameraViews");
    cameraViews ? await (null == cameraViews ? void 0 : cameraViews.animateToFitObject(object, padding, axis, duration, {
      min: (null !== (minDistance = null === (controls = this.scene.activeCamera.getControls()) || void 0 ===
        controls ? void 0 : controls.minDistance) && void 0 !== minDistance ? minDistance : .5) + .5,
      max: 1e3
    })) : this.console.error("CameraViews plugin is required for fitToView to work")
  }`,
);

code = code.replace(
  /async load\(e, t\) \{\s*if \(e\) return await this\.assetManager\.addAssetSingle\(e, t\)\s*\}/,
  `async load(url, options) {
    if (url) return await this.assetManager.addAssetSingle(url, options)
  }`,
);

code = code.replace(
  /async doOnce\(e, t\) \{\s*return new Promise\(\(r => \{\s*const n = async \(\.\.\.i\) => \{\s*this\.removeEventListener\(e, n\), r\(await \(null == t \? void 0 : t\(\.\.\.i\)\)\)\s*\};\s*this\.addEventListener\(e, n\)\s*\}\)\)\s*\}/,
  `async doOnce(eventName, handler) {
    return new Promise((resolve => {
      const listener = async (...args) => {
        this.removeEventListener(eventName, listener), resolve(await (null == handler ? void 0 : handler(...args)))
      };
      this.addEventListener(eventName, listener)
    }))
  }`,
);

code = code.replace(/setBackgroundColor\(e\) \{/g, 'setBackgroundColor(color) {');
code = code.replace(/this\.setBackgroundColor\(e\)/g, 'this.setBackgroundColor(color)');

code = code.replace(/setBackground\(e\) \{/, 'setBackground(background) {');
code = code.replace(/this\._rawBackground = e/g, 'this._rawBackground = background');
code = code.replace(/setBackground\(background\) \{[\s\S]*?if \(console\.warn[\s\S]*?, this\._rawBackground = background, null == e/g,
  (m) => m.replace(/null == e/g, 'null == background').replace(/!e\.isColor/g, '!background.isColor').replace(/!e &&/g, '!background &&'));
code = code.replace(/else if \(e === envMapBackground\)/g, 'else if (background === envMapBackground)');
code = code.replace(
  /!background \|\| \(null == e \? void 0 : e\.isTexture\) \? \(this\.scene\.setBackground\(e\), e \|\| this\.scene\s*\.setBackgroundColor\(e\)\) : this\.scene\.setBackgroundColor\(e\)/,
  '!background || (null == background ? void 0 : background.isTexture) ? (this.scene.setBackground(background), background || this.scene.setBackgroundColor(background)) : this.scene.setBackgroundColor(background)',
);

code = code.replace(/getPlugin\(e\) \{/, 'getPlugin(pluginClassOrType) {');
code = code.replace(/getPluginByType\(e\) \{/, 'getPluginByType(type) {');
code = code.replace(
  /"string" == typeof e \? this\.getPluginByType\(e\) : this\.plugins\[e\.PluginType\]/,
  '"string" == typeof pluginClassOrType ? this.getPluginByType(pluginClassOrType) : this.plugins[pluginClassOrType.PluginType]',
);
code = code.replace(/return this\.plugins\[e\]/, 'return this.plugins[type]');

code = code.replace(
  /resetCamera\(\{\s*rootObject: e,\s*centerOffset: t = new three_module\.Pq0\(1, 1, 1\),\s*targetOffset: r = new three_module\.Pq0\(0, 0, 0\),\s*\.\.\.n\s*\}/,
  'resetCamera({\n    rootObject,\n    centerOffset = new three_module.Pq0(1, 1, 1),\n    targetOffset = new three_module.Pq0(0, 0, 0),\n    ...rest\n  }',
);

const out = path.join(ROOT, 'templates', 'viewer-app.body.js');
fs.writeFileSync(out, code.trimEnd() + '\n', 'utf8');
console.log('written', out, code.length);
