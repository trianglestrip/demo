import { Vector2 } from '../three.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';
import { BaseRenderer } from '../rendering/base-renderer.js';

export const ViewerState = {
  None: 'none',
  Loading: 'loading',
  Ready: 'ready',
  Error: 'error',
};

export class ViewerApp extends SimpleEventDispatcher {
  static VERSION = 'decompiled';

  constructor({
    canvas,
    container,
    isAntialiased = false,
    useRgbm = true,
    useGBufferDepth = false,
    screenShader = '',
    maxHDRIntensity,
    modelRootScale = 1,
    stopPointerEventPropagation = false,
  } = {}) {
    super();
    this.console = console;
    this._state = ViewerState.None;
    this.plugins = {};
    this.serializePluginsIgnored = [];
    this._needsResize = false;
    this._needsReset = true;
    this.enabled = true;
    this.renderEnabled = true;
    this.maxFramePerLoop = 1;
    this.rendersPerFrame = 1;
    this._isRenderingFrame = false;
    this._useRgbm = useRgbm;
    this._useGBufferDepth = useGBufferDepth;
    this._screenShader = screenShader;
    this._isAntialiased = isAntialiased;
    this._lastSize = new Vector2();
    this._canvas = canvas || createCanvas();
    this._container = container || this._canvas.parentElement;
    if (!this._container) throw new Error('No container.');
    if (!canvas && container) container.appendChild(this._canvas);
    this.scene = createSceneStub(modelRootScale);
    this.alert = async (message) => alert(message);
    this.confirm = async (message) => confirm(message);
    this.prompt = async (message, value) => prompt(message, value);
    this.resize = () => {
      this._needsResize = true;
      this.setDirty();
    };
    this._animationLoop = this._animationLoop.bind(this);
    this.setDirty = this.setDirty.bind(this);
    this._renderer = new BaseRenderer({
      canvas: this._canvas,
      animationLoop: this._animationLoop,
      targetOptions: {
        samples: isAntialiased ? 4 : 0,
        depthBuffer: !useGBufferDepth,
        generateMipmaps: !!isAntialiased,
      },
      maxHDRIntensity: maxHDRIntensity || (useRgbm ? 16 : 80),
    });
    this.resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.resize()) : undefined;
    this.resizeObserver?.observe(this._canvas);
    if (typeof window !== 'undefined') {
      window.webGiViewers ||= [];
      window.webGiViewers.push(this);
      window.addEventListener('resize', this.resize);
    }
    if (stopPointerEventPropagation) {
      const stop = (event) => event.stopPropagation();
      this._stopPropagation = stop;
      this._canvas.addEventListener('pointerdown', stop);
      this._canvas.addEventListener('touchstart', stop);
      this._canvas.addEventListener('mousedown', stop);
    }
    this.console.log('WebGi Viewer instance initialized, version: ', ViewerApp.VERSION);
  }

  get useRgbm() { return this._useRgbm; }
  get screenShader() { return this._screenShader; }
  get useGBufferDepth() { return this._useGBufferDepth; }
  get isAntialiased() { return this._isAntialiased; }
  get renderer() { return this._renderer; }
  get state() { return this._state; }
  get container() { return this._container; }
  get canvas() { return this._canvas; }

  setDirty(source = this, eventDetail = {}) {
    this._needsReset = true;
    this.dispatchEvent({ ...eventDetail, type: 'update', source });
  }

  getPlugin(pluginClassOrType) {
    return typeof pluginClassOrType === 'string' ? this.getPluginByType(pluginClassOrType) : this.plugins[pluginClassOrType.PluginType];
  }

  getPluginByType(type) {
    return this.plugins[type];
  }

  async getOrAddPlugin(PluginClass, ...args) {
    return this.getPlugin(PluginClass) || this.addPlugin(PluginClass, ...args);
  }

  getOrAddPluginSync(PluginClass, ...args) {
    return this.getPlugin(PluginClass) || this.addPluginSync(PluginClass, ...args);
  }

  async addPlugin(PluginClass, ...args) {
    const plugin = createPlugin(PluginClass, args);
    const pluginType = getPluginType(plugin);
    if (!pluginType) {
      this.console.error('PluginType is not defined for', plugin);
      return plugin;
    }
    for (const dependency of plugin.dependencies || []) await this.getOrAddPlugin(dependency);
    if (this.plugins[pluginType]) await this.removePlugin(this.plugins[pluginType], true);
    this.plugins[pluginType] = plugin;
    await plugin.onAdded?.(this);
    this.dispatchEvent({ type: 'addPlugin', target: this, plugin });
    this.setDirty(plugin);
    return plugin;
  }

  addPluginSync(PluginClass, ...args) {
    const plugin = createPlugin(PluginClass, args);
    const pluginType = getPluginType(plugin);
    if (!pluginType) {
      this.console.error('PluginType is not defined for', plugin);
      return plugin;
    }
    if (this.plugins[pluginType]) this.removePluginSync(this.plugins[pluginType], true);
    this.plugins[pluginType] = plugin;
    plugin.onAdded?.(this);
    this.dispatchEvent({ type: 'addPlugin', target: this, plugin });
    this.setDirty(plugin);
    return plugin;
  }

  async removePlugin(pluginOrType, dispose = false) {
    const plugin = typeof pluginOrType === 'string' ? this.plugins[pluginOrType] : pluginOrType;
    if (!plugin) return;
    const pluginType = getPluginType(plugin);
    await plugin.onRemove?.(this);
    if (dispose) await plugin.onDispose?.(this);
    delete this.plugins[pluginType];
    this.dispatchEvent({ type: 'removePlugin', target: this, plugin });
    this.setDirty(plugin);
  }

  removePluginSync(pluginOrType, dispose = false) {
    const plugin = typeof pluginOrType === 'string' ? this.plugins[pluginOrType] : pluginOrType;
    if (!plugin) return;
    const pluginType = getPluginType(plugin);
    plugin.onRemove?.(this);
    if (dispose) plugin.onDispose?.(this);
    delete this.plugins[pluginType];
    this.dispatchEvent({ type: 'removePlugin', target: this, plugin });
    this.setDirty(plugin);
  }

  getManager() {
    return this.getPluginByType('AssetManager');
  }

  _animationLoop({ time, deltaTime, xrFrame }) {
    if (!this.enabled || !this.renderEnabled || this._isRenderingFrame) return;
    this._isRenderingFrame = true;
    if (this._needsReset) {
      this._renderer.reset();
      this._needsReset = false;
    }
    if (this._needsResize) {
      this._renderer.setSize(this._canvas.clientWidth, this._canvas.clientHeight);
      this._needsResize = false;
    }
    this.dispatchEvent({ type: 'preFrame', target: this, time, deltaTime, xrFrame });
    this._renderer.updateDirty();
    if (this._renderer.dirty) {
      this.dispatchEvent({ type: 'preRender', target: this });
      this._renderer.render(this._renderer.defaultRenderToScreen);
      this.dispatchEvent({ type: 'postRender', target: this });
    }
    this.dispatchEvent({ type: 'postFrame', target: this });
    this._isRenderingFrame = false;
  }

  dispose() {
    for (const plugin of [...Object.values(this.plugins)]) this.removePluginSync(plugin, true);
    this.scene?.dispose?.();
    this.renderer.dispose();
    if (this._stopPropagation) {
      this._canvas.removeEventListener('pointerdown', this._stopPropagation);
      this._canvas.removeEventListener('touchstart', this._stopPropagation);
      this._canvas.removeEventListener('mousedown', this._stopPropagation);
    }
    this.resizeObserver ? this.resizeObserver.unobserve(this._canvas) : window?.removeEventListener?.('resize', this.resize);
    if (window?.webGiViewers) window.webGiViewers.splice(window.webGiViewers.indexOf(this), 1);
    this.dispatchEvent({ type: 'dispose' });
  }
}

function getPluginType(plugin) {
  return plugin?.constructor?.PluginType || plugin?.PluginType || plugin?.type;
}

function createPlugin(PluginClass, args) {
  return PluginClass?.prototype ? new PluginClass(...args) : PluginClass;
}

function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  return canvas;
}

function createSceneStub(modelRootScale) {
  const listeners = new SimpleEventDispatcher();
  return Object.assign(listeners, {
    modelObject: { children: [], scale: { setScalar() {} } },
    modelRoot: { modelObject: { scale: { setScalar(_value = modelRootScale) {} } } },
    activeCamera: { interactionsEnabled: false, refreshAspect() {}, cameraObject: null },
    renderCamera: { cameraObject: null },
    setDirty(event) { this.dispatchEvent({ ...event, type: 'update' }); },
    setBackgroundColor() {},
    setBackground() {},
    getEnvironment() { return this.environment; },
    setEnvironment(environment) { this.environment = environment; this.dispatchEvent({ type: 'environmentChanged' }); },
    addSceneObject(object) { this.dispatchEvent({ type: 'addSceneObject', object }); },
    disposeSceneModels() {},
    dispose() {},
  });
}
