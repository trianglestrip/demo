import { Color, UnsignedByteType } from '../three.js';
import { RenderPass } from '../rendering/postprocessing.js';
import { setThreeRendererMode } from '../rendering/renderer-mode.js';
import { GenericFilterPlugin } from './generic-filter-plugin.js';

export class SSVelocityMaterial {
  constructor() {
    this.uniforms = { color: { value: new Color() } };
  }
}

export class SSVelocityPass extends RenderPass {
  constructor(width, height, scene, camera, velocityTarget) {
    super(scene, camera);
    this._width = width;
    this._height = height;
    this._velocityTarget = velocityTarget;
    this._enabled = true;
  }
  get enabled() { return this._enabled; }
  set enabled(val) { this._enabled = val; }
  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    if (!this._enabled) return;
    setThreeRendererMode(this.renderer ?? renderer, 'velocity');
    super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    setThreeRendererMode(this.renderer ?? renderer, 'standard');
  }
}

export class VelocityBufferPlugin extends GenericFilterPlugin {
  get passId() { return 'velocity'; }
  constructor(enabled = true) {
    super();
    this._enabledTemp = enabled;
    this._beforeFilters = ['render'];
    this._afterFilters = ['gbuffer', 'ssrtgi', 'ssr', 'ssao'];
    this._requiredFilters = ['render'];
  }
  passCtor(viewer) {
    const w = viewer.renderer.getWidth();
    const h = viewer.renderer.getHeight();
    const cam = viewer.scene.getCamera();
    return new SSVelocityPass(w, h, viewer.scene, cam ? cam.cameraObject || cam : null);
  }
}
VelocityBufferPlugin.PluginType = 'VelocityBufferPlugin';
