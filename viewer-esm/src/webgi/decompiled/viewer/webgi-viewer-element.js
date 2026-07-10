import { CoreViewerApp } from './core-viewer-app.js';

let viewerId = 0;

export class WebGiViewerElement extends HTMLElement {
  static get observedAttributes() {
    return ['src', 'environment', 'renderScale'];
  }

  constructor() {
    super();
    this._initialized = false;
    this._state = { src: '', environment: '' };
    this._models = {};
    this.viewerIndex = viewerId++;
    this.canvasId = `webgi-viewer-${this.viewerIndex}`;
    this.attachShadow({ mode: 'open' });
    this.wrapper = document.createElement('div');
    this.wrapper.style.width = '100%';
    this.wrapper.style.height = '100%';
    this.wrapper.style.display = 'block';
    const style = document.createElement('style');
    style.textContent = `#${this.canvasId}{width:100%;height:100%;z-index:1;display:block;}`;
    this.shadowRoot.append(style, this.wrapper);
    this._initialized = true;
    this._initialize().then(() => this.refreshAll());
  }

  async _initialize(viewer) {
    this.canvas = viewer?.canvas || document.createElement('canvas');
    this.canvas.setAttribute('id', this.canvasId);
    this.wrapper.append(this.canvas);
    this.viewer = viewer || new CoreViewerApp({
      canvas: this.canvas,
      useRgbm: this._getAttr('rgbm', 'true') === 'true',
      useGBufferDepth: this._getAttr('depth-prepass', 'true') === 'true',
    });
    this.viewer.renderer.displayCanvasScaling = parseFloat(this.getAttribute('renderScale') || this.getAttribute('renderscale') || this.viewer.renderer.displayCanvasScaling.toString());
    if (!viewer) await this.viewer.initialize({
      debug: this._getAttr('debug', 'false') === 'true',
      ground: this._getAttr('ground', 'baked') === 'baked',
      bloom: this._getAttr('bloom', 'true') === 'true',
      depthTonemap: true,
    });
    this.dispatchEvent(new Event('initialized'));
  }

  connectedCallback() {
    if (!this._initialized || !this.viewer) return;
    this.viewer.resize();
    this.viewer.enabled = true;
    this.dispatchEvent(new Event('connected'));
  }

  disconnectedCallback() {
    if (!this.viewer) return;
    if (this.getAttribute('disposeOnRemove') === 'true' || this.getAttribute('disposeonremove') === 'true') {
      this.canvas?.remove();
      this.clearViewer();
      this.viewer.dispose();
      this.viewer = undefined;
      this.canvas = undefined;
      this._initialized = false;
    } else {
      this.viewer.enabled = false;
    }
    this.dispatchEvent(new Event('disconnected'));
  }

  adoptedCallback() {
    if (!this.viewer) return;
    this.viewer.resize();
    this.viewer.enabled = true;
  }

  attributeChangedCallback() {
    this.refreshAll();
  }

  async refreshAll() {
    if (!this.viewer) return;
    this.viewer.renderer.displayCanvasScaling = parseFloat(this.getAttribute('renderScale') || this.getAttribute('renderscale') || this.viewer.renderer.displayCanvasScaling.toString());
    await Promise.all([this.refreshModelSource(), this.refreshEnvironment()]);
  }

  clearViewer() {
    this.viewer?.scene?.disposeSceneModels?.();
    this.viewer?.scene?.setEnvironment?.(null);
    this._models = {};
  }

  async refreshModelSource() {
    this._state.src = this._getAttr('src', this._state.src || '');
  }

  async refreshEnvironment() {
    this._state.environment = this.hasAttribute('environment') ? this._getAttr('environment', '') : null;
  }

  _getAttr(name, fallback) {
    return this.hasAttribute(name) ? this.getAttribute(name) : fallback;
  }

  addEventListener(type, listener, options) {
    super.addEventListener(type, listener, options);
    if (type === 'initialized' && this._initialized) this.dispatchEvent(new Event('initialized'));
  }
}
