import { deserializeObject, serializeObject } from './serialization.js';

export class SimpleEventDispatcher {
  constructor() {
    this._eventListeners = {};
    this.dispatchEvent = this.dispatchEvent.bind(this);
    this.addEventListener = this.addEventListener.bind(this);
    this.removeEventListener = this.removeEventListener.bind(this);
    this.hasEventListener = this.hasEventListener.bind(this);
  }

  addEventListener(type, listener) {
    const listeners = this._eventListeners;
    listeners[type] ??= [];
    if (!listeners[type].includes(listener)) listeners[type].push(listener);
  }

  hasEventListener(type, listener) {
    const listeners = this._eventListeners[type];
    return !!listeners && listeners.includes(listener);
  }

  removeEventListener(type, listener) {
    const listeners = this._eventListeners[type];
    if (!listeners) return;
    const index = listeners.indexOf(listener);
    if (index !== -1) listeners.splice(index, 1);
  }

  dispatchEvent(event) {
    const listeners = this._eventListeners[event.type];
    if (!listeners) return;
    event.target = this;
    for (const listener of listeners.slice()) listener.call(this, event);
  }
}

export class AViewerPlugin extends SimpleEventDispatcher {
  constructor() {
    super();
    this._dirty = false;
  }

  get dirty() {
    return this.enabled && this._dirty;
  }

  set dirty(value) {
    this._dirty = value;
  }

  get viewer() {
    return this._viewer;
  }

  async onAdded(viewer) {
    this._viewer = viewer;
  }

  async onDispose(_viewer) {}

  async onRemove(viewer) {
    if (this._viewer !== viewer) console.error('Wrong viewer');
    this._viewer = undefined;
  }

  toJSON(meta) {
    const data = serializeObject(this, true, meta);
    data.type = this.constructor.PluginType;
    this.dispatchEvent({ type: 'serialize', data });
    return data;
  }

  fromJSON(data, meta) {
    if (data.type !== this.constructor.PluginType) return null;
    deserializeObject(data, this, true, meta);
    this.dispatchEvent({ type: 'deserialize', data, meta });
    return this;
  }

  _storeKey(prefix) {
    return `${prefix ?? 'webgi'}_${this.constructor.PluginType || this.constructor.name}`;
  }

  exportState() {
    const assetManager = this._viewer?.getPluginByType?.('AssetManager');
    return assetManager?.exportPluginPreset?.(this) ?? this.toJSON?.();
  }

  async importState(data) {
    const assetManager = this._viewer?.getPluginByType?.('AssetManager');
    if (assetManager) await assetManager.importPluginPreset(data, this);
    else this.fromJSON?.(data);
  }

  storeState(prefix, storage = window?.localStorage, state) {
    if (!storage) {
      console.warn('Unable to store state');
      return;
    }
    const nextState = state ?? this.exportState();
    if (nextState) storage.setItem(this._storeKey(prefix), JSON.stringify(nextState));
  }

  async loadState(prefix, storage = window?.localStorage) {
    if (!storage) {
      console.warn('Unable to load state');
      return;
    }
    const state = storage.getItem(this._storeKey(prefix));
    if (state) await this.importState(JSON.parse(state));
  }
}

export function makeFilter(viewer, filter, plugin) {
  return {
    ...filter,
    get dirty() {
      return filter.dirty || false;
    },
    set dirty(value) {
      filter.dirty = value;
      if (value) viewer.setDirty?.();
    },
    update() {
      if (!this.passObject.enabled) return;
      this.passObject.updateShaderProperties?.(getOrCall(plugin));
      filter.update?.call(this);
    },
    onRegister(renderer) {
      const extension = this.passObject.materialExtension;
      if (extension) viewer.getPluginByType?.('AssetManager')?.materials?.registerMaterialExtension(extension);
      filter.onRegister?.call(this, renderer);
    },
    onUnregister(renderer) {
      const extension = this.passObject.materialExtension;
      if (extension) viewer.getPluginByType?.('AssetManager')?.materials?.unregisterMaterialExtension(extension);
      filter.onUnregister?.call(this, renderer);
    },
    dispose() {
      this.passObject.dispose?.();
      filter.dispose?.call(this);
    },
  };
}

function getOrCall(value) {
  return typeof value === 'function' ? value() : value;
}
