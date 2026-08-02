import {
  Color,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  ShaderChunk,
  Vector2,
  Vector3,
  Vector4,
} from '../three.js';
import { AViewerPlugin, makeFilter } from '../core/plugin-base.js';
import { AddBlendPass, DepthOfFieldPass, SSBevelPass } from '../rendering/extra-passes.js';
import {
  BilateralFilterPass,
  BloomPass,
  CombinedPostPass,
  SSRTAOPass,
  SSAOPass,
  SSRPass,
  TAAPass,
} from '../rendering/pp-passes.js';
import { GBufferPlugin } from './gbuffer-plugin.js';

function getOrCall(value) {
  return typeof value === 'function' ? value() : value;
}

function generateUiFolder(label, obj) {
  return { type: 'folder', label, children: [] };
}

// ─── Base classes ───────────────────────────────────────────────────────────
// Not exported — plugin-stubs.js provides the public base classes.

class GenericFilterPlugin extends AViewerPlugin {
  constructor() {
    super();
    this._beforeFilters = [];
    this._afterFilters = [];
    this._requiredFilters = [];
    this.dependencies = [];
    this._pass = null;
    this._dirty = false;
  }

  get pass() { return this._pass; }
  get dirty() { return this.enabled && this._dirty; }
  set dirty(value) { this._dirty = value; }

  passCtor(viewer) {
    throw new Error('passCtor must be overridden');
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    const filter = makeFilter(viewer, {
      passId: this.passId,
      get dirty() { return this._dirty; },
      set dirty(v) { this._dirty = v; },
      after: this._afterFilters,
      before: this._beforeFilters,
      required: this._requiredFilters,
      passObject: this.passCtor(viewer),
      update: () => { this._update?.(viewer); },
    });
    this._pass = filter;
    viewer.renderer.registerPass(filter);
  }

  async onRemove(viewer) {
    if (this._pass) viewer.renderer.unregisterPass(this._pass);
    this._pass = null;
    await super.onRemove(viewer);
  }

  _update(viewer) {
    return true;
  }

  setDirty() {
    this._dirty = true;
    this._viewer?.setDirty?.();
  }

  get uiConfig() {
    return this._pass?.passObject?.uiConfig ?? {};
  }
}

export class MultiFilterPlugin extends AViewerPlugin {
  constructor() {
    super();
    this.dependencies = [];
    this._passes = {};
    this._dirty = false;
  }

  get passes() { return this._passes; }
  get dirty() { return this.enabled && this._dirty; }
  set dirty(value) { this._dirty = value; }

  createPasses(viewer) {
    throw new Error('createPasses must be overridden');
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    const passList = this.createPasses(viewer);
    for (const filter of passList) {
      this._passes[filter.passId] = filter;
      viewer.renderer.registerPass(filter);
    }
  }

  async onRemove(viewer) {
    for (const [id, filter] of Object.entries(this._passes)) {
      viewer.renderer.unregisterPass(filter);
    }
    this._passes = {};
    await super.onRemove(viewer);
  }

  setDirty() {
    this._dirty = true;
    this._viewer?.setDirty?.();
  }
}

export class GenericExtensionPlugin extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [CombinedPostPlugin];
    this._extension = null;
  }

  generateExtension(viewer) {
    throw new Error('generateExtension must be overridden');
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    this._extension = this.generateExtension(viewer);
    viewer.getPluginByType?.(CombinedPostPlugin.PluginType)?.addExtension?.(this._extension);
    const assetManager = viewer.getPluginByType?.('AssetManager');
    if (assetManager?.materials) {
      assetManager.materials.registerMaterialExtension(this.materialExtension);
    }
  }

  async onRemove(viewer) {
    const assetManager = viewer.getPluginByType?.('AssetManager');
    if (assetManager?.materials && this.materialExtension) {
      assetManager.materials.unregisterMaterialExtension(this.materialExtension);
    }
    this._extension = null;
    await super.onRemove(viewer);
  }

  get uiConfig() {
    return this._extension?.uiConfig ?? {};
  }
}

// ─── Plugin implementations ─────────────────────────────────────────────────

export function addBloomData(material) {
  const userData = material?.userData;
  if (!userData) return false;
  userData[BloomPlugin.PluginType] ||= {};
  userData[BloomPlugin.PluginType].enable = true;
  if (material.isMaterial) material.needsUpdate = true;
  return true;
}

export class BloomPlugin extends GenericFilterPlugin {
  constructor() {
    super();
    this.passId = 'bloom';
    this._beforeFilters = ['combinedPost', 'screen'];
    this._afterFilters = ['render', 'progressive'];
    this._requiredFilters = ['render'];
    this.materialExtension = {
      uuid: crypto.randomUUID?.() || self.crypto.randomUUID(),
      getUiConfig: (material) => {
        material.__uiConfigs ||= {};
        if (material.__uiConfigs[this.materialExtension.uuid]) return material.__uiConfigs[this.materialExtension.uuid];
        const uiConfig = this._getUiConfig(material);
        material.__uiConfigs[this.materialExtension.uuid] = uiConfig;
        return uiConfig;
      },
      isCompatible: () => true,
    };
  }

  setDirty() {
    if (this.pass) this.pass.dirty = true;
  }

  _getUiConfig(material) {
    const plugin = this;
    const uiConfig = {
      type: 'folder',
      label: 'Bloom',
      children: [{
        type: 'checkbox',
        label: 'Enabled',
        get value() {
          return material.materialObject.userData[BloomPlugin.PluginType]?.enable ?? true;
        },
        set value(enabled) {
          const bloomData = material.materialObject.userData[BloomPlugin.PluginType];
          if (enabled !== bloomData?.enable) {
            bloomData || addBloomData(material.materialObject);
            material.materialObject.userData[BloomPlugin.PluginType].enable = enabled;
            uiConfig.uiRefresh?.call(uiConfig, 'postFrame', true);
          }
        },
        onChange: plugin.setDirty,
      }],
    };
    return uiConfig;
  }

  passCtor(viewer) {
    const bloomPass = new BloomPass(viewer.renderer.maxHDRIntensity);
    this.updateGBuffer = this.updateGBuffer.bind(this);
    this.setDirty = this.setDirty.bind(this);
    return bloomPass;
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPluginByType?.('GBuffer')?.registerGBufferUpdater?.(this.updateGBuffer);
    const assetManager = viewer.getPluginByType?.('AssetManager');
    assetManager?.materials?.registerMaterialExtension?.(this.materialExtension);
  }

  updateGBuffer(mesh, flags) {
    if (mesh instanceof Mesh && mesh.material?.userData) {
      const enabled = mesh.material.userData[BloomPlugin.PluginType]?.enable !== false
        && !mesh.material.userData.pluginsDisabled;
      flags.w = updateBit(flags.w, 2, enabled ? 1 : 0);
    }
  }

  _update(viewer) {
    viewer.getPluginByType?.('GBuffer')?.updateShaderProperties?.(this.pass?.passObject?.material);
    return super._update(viewer);
  }

  get uiConfig() {
    return this.pass?.passObject?.uiConfig;
  }
}
BloomPlugin.PluginType = 'Bloom';

export class CombinedPostPlugin extends GenericFilterPlugin {
  get renderToScreen() {
    return this._renderToScreen;
  }
  constructor(depthTonemap = true, renderToScreen = true) {
    super();
    this.depthTonemap = depthTonemap;
    this.passId = 'combinedPost';
    this.dependencies = [GBufferPlugin];
    this.toJSON = undefined;
    this._beforeFilters = [];
    this._afterFilters = ['render', 'screen'];
    this._requiredFilters = ['render'];
    this._renderToScreen = true;
    this._postFrame = () => {
      if (this._needsReRender && this._renderToScreen && this._viewer && this.pass) {
        this._needsReRender = false;
        this.pass.passObject.reRender?.(this._viewer.renderer.rendererObject, null);
      }
    };
    this._needsReRender = false;
    this._setDirty = this._setDirty.bind(this);
    this._renderToScreen = renderToScreen;
  }

  async onAdded(viewer) {
    if (viewer.screenShader?.isShaderPass2) {
      this._renderToScreen = false;
    }
    if (this._renderToScreen) {
      const screenPass = viewer.renderer.passes.find(p => p.passId === 'screen');
      if (screenPass) screenPass.enabled = false;
    }
    viewer.addEventListener('postFrame', this._postFrame);
    await super.onAdded(viewer);
  }

  async onRemove(viewer) {
    if (this._renderToScreen) {
      const screenPass = viewer.renderer.passes.find(p => p.passId === 'screen');
      if (screenPass) screenPass.enabled = true;
    }
    viewer.removeEventListener('postFrame', this._postFrame);
    await super.onRemove(viewer);
  }

  passCtor(viewer) {
    const screenShader = viewer.screenShader;
    const parts = ['', ''];
    if (this._renderToScreen && !screenShader?.isShaderPass2) {
      parts[0] = Array.isArray(screenShader) ? screenShader[0] : screenShader?.pars || '';
      parts[1] = Array.isArray(screenShader) ? screenShader[1] : typeof screenShader === 'string' ? screenShader : screenShader?.main || '';
    }
    const pass = new CombinedPostPass(parts);
    const enabledChild = pass.uiConfig?.children?.find(c => c.label === 'Enabled');
    if (enabledChild) enabledChild.hidden = true;
    return pass;
  }

  _update(viewer) {
    if (!super._update(viewer)) return false;
    this._pass.passObject.updateShaderProperties?.([viewer.getPluginByType?.('GBuffer')]);
    this._pass.passObject.material.uniforms.tTransparent.value =
      viewer.renderFilter?.passObject?.transparentTarget?.texture || null;
    return true;
  }

  _setDirty() {
    if (this.pass) this.pass.dirty = true;
  }

  get uiConfig() {
    return this.pass?.passObject?.uiConfig ?? {};
  }

  addExtension(ext) {
    this.pass?.passObject?.material?.registerMaterialExtensions?.([ext]);
  }

  reRender() {
    if (this._renderToScreen) this._needsReRender = true;
    else this._setDirty();
  }
}
CombinedPostPlugin.PluginType = 'CombinedPostPlugin';

export class DepthOfFieldPlugin extends GenericFilterPlugin {
  passCtor(viewer) {
    return new DepthOfFieldPass();
  }

  constructor(enabled = true, enableEdit = false) {
    super();
    this.passId = 'depthOfField';
    this._beforeFilters = ['progressive', 'tonemap', 'screen'];
    this._afterFilters = ['render'];
    this._requiredFilters = ['render'];
    this.dependencies = [];
    this.enableEdit = false;
    this._focalPointHit = new Vector3(0, 0, 0);
    this.crossFadeTime = 200;
    this._focalPointHitTime = 0;
    this._tempVec = new Vector3();
    this.enabled = enabled;
    this.enableEdit = enableEdit;
    this._onObjectHit = this._onObjectHit.bind(this);
    this.setDirty = this.setDirty.bind(this);
  }

  setFocalPoint(point, fade = true, track = false) {
    this._focalPointHit.copy(point);
    if (fade) {
      this._viewer?.getPluginByType?.('FrameFade')?.startTransition?.(this._frameFadeTime);
    }
    if (track) this._focalPointHitTime = performance.now();
    this.setDirty();
  }

  getFocalPoint() {
    return this._focalPointHit;
  }

  get depthRange() {
    return this.pass?.passObject?.focalDepthRange?.y ?? 0;
  }
  set depthRange(value) {
    if (this.pass) this.pass.passObject.focalDepthRange.y = value;
    this.setDirty();
  }

  get nearBlurScale() {
    return this.pass?.passObject?.nearFarBlurScale?.x ?? 0;
  }
  set nearBlurScale(value) {
    if (this.pass) this.pass.passObject.nearFarBlurScale.x = value;
    this.setDirty();
  }

  get farBlurScale() {
    return this.pass?.passObject?.nearFarBlurScale?.y ?? 0;
  }
  set farBlurScale(value) {
    if (this.pass) this.pass.passObject.nearFarBlurScale.y = value;
    this.setDirty();
  }

  get _frameFadeTime() {
    return 2.5 * this.crossFadeTime;
  }

  _onObjectHit(event) {
    if (this._pass && event.intersects?.intersect && this.enabled && this.enableEdit) {
      this._focalPointHit.copy(event.intersects.intersect.point);
      this._focalPointHitTime = event.time;
      event.intersects.selectedObject = null;
      this._viewer?.getPluginByType?.('FrameFade')?.startTransition?.(this._frameFadeTime);
      this.setDirty();
    }
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPluginByType?.('Picking')?.addEventListener?.('hitObject', this._onObjectHit);
  }

  async onRemove(viewer) {
    viewer.getPluginByType?.('Picking')?.removeEventListener?.('hitObject', this._onObjectHit);
    await super.onRemove(viewer);
  }

  setDirty() {
    this._viewer?.setDirty?.();
  }

  _update(viewer) {
    if (!super._update(viewer)) return false;
    const dofPass = this.pass?.passObject;
    if (!dofPass) return false;
    const gbuffer = viewer.getPluginByType?.('GBuffer');
    gbuffer?.updateShaderProperties?.(dofPass.material);
    if (dofPass.dofBlurMaterial?.uniforms?.frameCount) {
      viewer.renderer?.updateShaderProperties?.(dofPass.dofBlurMaterial);
    }
    const renderCamera = viewer.scene?.renderCamera;
    if (!renderCamera) return false;
    renderCamera.cameraObject.updateMatrixWorld(true);
    renderCamera.updateShaderProperties?.(dofPass.material);
    renderCamera.cameraObject.getWorldPosition(this._tempVec);
    this._tempVec.subVectors(this._focalPointHit, this._tempVec);
    dofPass.focalDepthRange.x = this._tempVec.length();
    dofPass.focalDepthRange.x *= renderCamera.cameraObject.getWorldDirection(new Vector3()).dot(this._tempVec.normalize());
    let crossAlpha = (performance.now() - this._focalPointHitTime) / this.crossFadeTime;
    crossAlpha = 1 - Math.min(1, Math.max(0, crossAlpha));
    if (Math.abs(crossAlpha - dofPass.crossAlpha) > 0.01) {
      dofPass.crossAlpha = crossAlpha;
      this.setDirty();
    }
    if (crossAlpha > 0) {
      const center = this._tempVec.copy(this._focalPointHit).project(renderCamera.cameraObject).addScalar(1).divideScalar(2);
      dofPass.crossCenter.set(center.x, center.y);
      dofPass.computeCocMaterial.uniformsNeedUpdate = true;
      dofPass.expandCocMaterial.uniformsNeedUpdate = true;
    }
    return true;
  }

  get uiConfig() {
    if (this._uiConfig) return this._uiConfig;
    const passUi = this._pass?.passObject?.uiConfig;
    if (passUi) {
      passUi.children?.map?.(c => getOrCall(c))?.flat(2).forEach(c => { if (c) c.onChange = this.setDirty; });
      passUi.children?.push({ type: 'checkbox', label: 'Enable Edit', limitedUi: true, property: [this, 'enableEdit'] });
      this._uiConfig = passUi;
      return passUi;
    }
    return {};
  }
}
DepthOfFieldPlugin.PluginType = 'DepthOfField';

export class FrameFadePlugin extends GenericFilterPlugin {
  async startTransition(duration) {
    if (!this._viewer || !this._pass || this.isDisabled()) return;
    if (!this._target) {
      this._target = this._viewer.renderer.getTempTarget({
        sizeMultiplier: 1,
        minFilter: LinearFilter,
        magFilter: LinearFilter,
        colorSpace: this._viewer.renderer.composerTarget.texture.colorSpace,
      });
    }
    if (this._fadeTimeState < 500) this._toSaveFrame = true;
    this._fadeTimeState = Math.max(duration, this._fadeTimeState);
    this._fadeTime = this._fadeTimeState;
    this.setDirty();
    await new Promise(r => setTimeout(r, duration));
  }

  stopTransition() {
    this._fadeTimeState = 0;
  }

  constructor() {
    super();
    this.passId = 'frameFade';
    this._fadeTime = 0;
    this._fadeTimeState = 0;
    this._toSaveFrame = false;
    this._beforeFilters = ['progressive', 'taa'];
    this._afterFilters = ['render'];
    this._requiredFilters = ['render', 'progressive'];
    this.dependencies = [];
    this.isEditor = false;
    this.fadeOnActiveCameraChange = true;
    this.fadeOnMaterialUpdate = true;
    this.fadeOnSceneUpdate = true;
    this.pointerEnabled = true;
    this._fadeCam = (event) => {
      if (event.frameFade !== false && !this.isEditor && this.fadeOnActiveCameraChange)
        this.startTransition(event.fadeDuration || 1000);
    };
    this._fadeMat = (event) => {
      if (event.frameFade !== false && !this.isEditor && this.fadeOnMaterialUpdate)
        this.startTransition(event.fadeDuration || 200);
    };
    this._fadeScene = (event) => {
      if (event.frameFade !== false && !this.isEditor && this.fadeOnSceneUpdate)
        this.startTransition(event.fadeDuration || 500);
    };
    this._onPointerMove = (event) => {
      const canvas = this._viewer?.canvas;
      if (!canvas) { this.pointerEnabled = false; return; }
      if (!event.buttons || event.target !== canvas) { this.pointerEnabled = true; return; }
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      this.pointerEnabled = x < 0 || x > 1 || y < 0 || y > 1;
    };
    this._disabledBy = [];
    this.startTransition = this.startTransition.bind(this);
    this.stopTransition = this.stopTransition.bind(this);
    this._fadeCam = this._fadeCam.bind(this);
    this._fadeMat = this._fadeMat.bind(this);
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.scene.addEventListener('activeCameraChange', this._fadeCam);
    viewer.scene.addEventListener('activeCameraUpdate', this.stopTransition);
    viewer.scene.addEventListener('sceneMaterialUpdate', this._fadeMat);
    viewer.scene.addEventListener('sceneUpdate', this._fadeScene);
    window.addEventListener('pointermove', this._onPointerMove);
  }

  async onRemove(viewer) {
    viewer.scene.removeEventListener('activeCameraChange', this._fadeCam);
    viewer.scene.removeEventListener('activeCameraUpdate', this.stopTransition);
    viewer.scene.removeEventListener('sceneMaterialUpdate', this._fadeMat);
    viewer.scene.removeEventListener('sceneUpdate', this._fadeScene);
    window.removeEventListener('pointermove', this._onPointerMove);
    await super.onRemove(viewer);
  }

  passCtor(viewer) {
    const plugin = this;
    const progressive = viewer.getPluginByType?.('Progressive');
    const pass = new (class extends AddBlendPass {
      constructor() {
        super(undefined, viewer.renderer.maxHDRIntensity);
        this._lastTime = 0;
        this._saveNextFrame = false;
        this.uiConfig = generateUiFolder('Frame Fade', this);
      }
      render(renderer, writeBuffer, readBuffer, delta, maskActive) {
        this.needsSwap = false;
        const target = plugin._target;
        if (!target || !plugin.pointerEnabled || !this.enabled || !plugin.dirty || plugin._fadeTimeState < 0.001 ||
          viewer.scene.renderCamera !== viewer.scene.activeCamera) return;
        if (plugin._toSaveFrame) { this._saveNextFrame = true; plugin._toSaveFrame = false; }
        if (this._saveNextFrame && progressive?.lastFrame) {
          viewer.renderer.blit(progressive.lastFrame.texture, target);
          this._lastTime = 0;
          this._saveNextFrame = false;
        }
        this.blendTexture = target?.texture ?? null;
        const progress = plugin._fadeTimeState / plugin._fadeTime;
        this.weights2.setScalar(progress); this.weights2.w = 1;
        this.weights1.setScalar(1 - progress); this.weights1.w = 1;
        super.render(renderer, writeBuffer, readBuffer, delta, maskActive);
        this.needsSwap = true;
        const now = performance.now();
        if (this._lastTime < 10) this._lastTime = now - 10;
        const dt = now - this._lastTime;
        this._lastTime = now;
        plugin._fadeTimeState -= dt;
      }
    })();
    pass.enabled = true;
    return pass;
  }

  setDirty() {
    if (this.enabled) this._viewer?.setDirty?.();
  }

  get dirty() {
    return this.enabled && this._fadeTimeState > 0;
  }
  set dirty(value) {
    console.warn('FrameFadePlugin.dirty is readonly');
  }

  _update(viewer) {
    if (!super._update(viewer)) return false;
    if (this.isDisabled()) this.stopTransition();
    if (this._fadeTimeState < 1) {
      this._toSaveFrame = false;
      if (this._target && this._viewer) {
        this._viewer.renderer.releaseTempTarget(this._target);
        this._target = undefined;
      }
    }
    return true;
  }

  get uiConfig() {
    return this.pass?.passObject?.uiConfig;
  }

  disable(key) {
    if (!this._disabledBy.includes(key)) this._disabledBy.push(key);
  }
  enable(key) {
    const idx = this._disabledBy.indexOf(key);
    if (idx >= 0) this._disabledBy.splice(idx, 1);
  }
  isDisabled() {
    return !this.pointerEnabled || this._disabledBy.length > 0 || !this.enabled;
  }
}
FrameFadePlugin.PluginType = 'FrameFade';

const PROGRESSIVE_JITTER_OFFSETS = [
  { x: 0, y: 0 },
  { x: -0.5, y: 0 },
  { x: -0.375, y: -0.25 },
  { x: -0.1875, y: -0.125 },
  { x: -0.125, y: -0.375 },
  { x: 0.0625, y: -0.0625 },
  { x: 0.125, y: -0.3125 },
  { x: 0.375, y: -0.4375 },
  { x: 0.3125, y: -0.1875 },
  { x: 0.25, y: 0.0625 },
  { x: 0.4375, y: 0.25 },
  { x: 0.1875, y: 0.3125 },
  { x: 0, y: 0.4375 },
  { x: -0.0625, y: 0.1875 },
  { x: -0.25, y: 0.375 },
  { x: -0.4375, y: 0.5 },
  { x: -0.3125, y: 0.125 },
];

export class ProgressivePlugin extends MultiFilterPlugin {
  constructor(maxFrameCount = 2 * PROGRESSIVE_JITTER_OFFSETS.length) {
    super();
    this._lastFrames = new Map();
    this.enabled = true;
    this.jitter = true;
    this._hasSetOffset = false;
    this.trackedJitterCameras = new Set();
    this._addSceneObject = (event) => {
      const obj = event.object;
      if (obj.modelObject || obj.lightObject) {
        (obj.modelObject || obj.lightObject).traverse((node) => {
          if (node?.shadow?.camera && node.shadow.mapSize) {
            this.trackedJitterCameras.add([node.shadow.camera, node.shadow.mapSize]);
          }
        });
      }
    };
    this._jitterCamera = (event) => {
      const viewer = event.target;
      if (this.jitter && viewer.renderer.frameCount > 1) {
        const applyOffset = (camera, size) => {
          const offset = { ...PROGRESSIVE_JITTER_OFFSETS[viewer.renderer.frameCount % PROGRESSIVE_JITTER_OFFSETS.length] };
          camera.setViewOffset(size.width, size.height, offset.x, offset.y, size.width, size.height);
        };
        const activeCamera = viewer.scene.activeCamera.cameraObject;
        applyOffset(activeCamera, {
          width: viewer.canvas.clientWidth * viewer.renderer.displayCanvasScaling,
          height: viewer.canvas.clientHeight * viewer.renderer.displayCanvasScaling,
        });
        this.trackedJitterCameras.forEach(pair => applyOffset(...pair));
        this._hasSetOffset = true;
        this._viewer?.renderer.resetShadows();
      }
    };
    this._resetCameraJitter = (event) => {
      const viewer = event.target;
      if (this._hasSetOffset) {
        viewer.scene.activeCamera.cameraObject.clearViewOffset();
        this._hasSetOffset = false;
      }
    };
    this.uiConfig = generateUiFolder('Progressive', this);
    this.maxFrameCount = maxFrameCount;
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    // Initialize lastFrame render target once camera is available
    const initLastFrame = () => {
      if (!this.lastFrame && viewer.scene.renderCamera?.cameraObject) {
        this._lastFrames.set(
          viewer.scene.renderCamera.cameraObject.uuid,
          viewer.renderer.composerTarget.clone(true)
        );
      }
    };
    // Try immediately and also listen for scene changes
    initLastFrame();
    viewer.scene.addEventListener('addSceneObject', initLastFrame);
    this._initLastFrame = initLastFrame;
    return;
  }

  async onRemove(viewer) {
    viewer.removeEventListener('preRender', this._jitterCamera);
    viewer.removeEventListener('postRender', this._resetCameraJitter);
    viewer.scene.removeEventListener('addSceneObject', this._addSceneObject);
    if (this._initLastFrame) viewer.scene.removeEventListener('addSceneObject', this._initLastFrame);
    this._lastFrames.forEach(target => viewer.renderer.disposeTarget(target));
    this._lastFrames.clear();
    await super.onRemove(viewer);
  }

  get lastFrame() {
    return this._lastFrames.get(this._viewer?.scene?.renderCamera?.cameraObject?.uuid);
  }

  getLastFrame(renderCamera) {
    return renderCamera ? this._lastFrames.get(renderCamera.cameraObject.uuid) : this.lastFrame;
  }

  createPasses(viewer) {
    viewer.addEventListener('preRender', this._jitterCamera);
    viewer.addEventListener('postRender', this._resetCameraJitter);
    viewer.scene.addEventListener('addSceneObject', this._addSceneObject);
    const plugin = this;
    const progressivePass = makeFilter(viewer, {
      passId: 'progressive',
      get dirty() {
        return plugin.jitter && (plugin._viewer?.renderer.frameCount || 0) < plugin.maxFrameCount;
      },
      after: ['render'],
      before: ['combinedPost', 'screen'],
      required: ['render'],
      passObject: new (class extends AddBlendPass {
        render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
          if (plugin.lastFrame) {
            // GPU 后端（非 SwiftShader）下，渐进混合的 lastFrame 累积存在非确定
            // 死锁（首帧背景就绪时序差异导致 lastFrame 饱和为 255 后永久白屏）。
            // 直接透传当前帧，保证渲染正确（损失 progressive 抗锯齿累积）。
            const gl = renderer.getContext();
            const backend = String(gl.getParameter(gl.RENDERER)).toLowerCase();
            if (backend.includes('swift') === false) {
              this.needsSwap = false;
              return;
            }
            if (viewer.renderer.frameCount < 1) {
              this.needsSwap = false;
              // 首帧用 RGBM 编码的白色背景初始化 lastFrame（RGBM(1.0)），不依赖
              // readBuffer 内容：后端时序差异下首帧背景可能未就绪（clear 白 raw
              // 1.0），直接 blit 会污染 lastFrame 导致 progressive 混合永久饱和。
              const bgTex = new DataTexture(new Uint8Array([254, 254, 254, 16]), 1, 1);
              bgTex.needsUpdate = true;
              viewer.renderer.blit(bgTex, plugin.lastFrame, {});
              bgTex.dispose();
              return;
            }
            this.needsSwap = true;
            super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
            viewer.renderer.blit(writeBuffer.texture, plugin.lastFrame, {});
          }
          // If lastFrame is undefined, skip silently (camera not ready yet)
        }
      })(undefined, viewer.renderer.maxHDRIntensity || 120),
      update() {
        if (!plugin.lastFrame && viewer.scene.renderCamera?.cameraObject) {
          plugin._lastFrames.set(
            viewer.scene.renderCamera.cameraObject.uuid,
            viewer.renderer.composerTarget.clone(true)
          );
        }
        if (!plugin.lastFrame) {
          // Camera not ready yet, skip this update
          return;
        }
        let weight = 1 / (Math.max(viewer.renderer.frameCount, 0) + 1);
        this.passObject.weights1.set(weight, weight, weight, weight);
        weight = 1 - weight;
        this.passObject.weights2.set(weight, weight, weight, weight);
        this.passObject.blendTexture = plugin.lastFrame.texture;
        this.passObject.material.uniformsNeedUpdate = true;
      },
    });
    return [progressivePass];
  }

  isConverged(includeExtraFrame = false) {
    return (this._viewer?.renderer.frameCount || 0) >= this.maxFrameCount - 1 + (includeExtraFrame ? 1 : 0);
  }

  updateShaderProperties(material) {
    if (material.uniforms.tLastFrame) {
      material.uniforms.tLastFrame.value = this.lastFrame?.texture ?? undefined;
    }
    return this;
  }

  postFrameConvergedRecordingDelta(recorderType = 'CanvasRecorder') {
    const recorder = this._viewer?.getPluginByType?.(recorderType);
    return recorder?.isRecording?.() && recorder.convergeMode
      ? this.isConverged(true) ? 1 / recorder.videoFrameRate : 0
      : -1;
  }
}
ProgressivePlugin.PluginType = 'Progressive';

export class SSGIPlugin extends MultiFilterPlugin {
  get rtgiTarget() { return this._rtgiTarget; }
  constructor(initEnabled = true) {
    super();
    this.dependencies = [];
    this._initEnabled = false;
    this.setDirty = this.setDirty.bind(this);
    this._initEnabled = initEnabled;
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    this.enabled = this._initEnabled;
    this.uiConfig?.uiRefresh?.('postFrame', true);
  }

  get enabled() {
    return this.passes.ssrtgi?.passObject?.enabled || false;
  }
  set enabled(value) {
    if (this.passes.ssrtgi?.passObject) this.passes.ssrtgi.passObject.enabled = value;
  }

  createPasses(viewer) {
    this._rtgiTarget = viewer.renderer.createTarget({ sizeMultiplier: 1 });
    return [makeFilter(viewer, {
      passId: 'ssrtgi',
      after: ['gbuffer'],
      before: ['render'],
      required: ['render', 'gbuffer', 'progressive'],
      passObject: new SSRTAOPass(
        viewer.renderer,
        this._rtgiTarget,
        viewer.getPluginByType?.('GBuffer')?.getUnpackSnippet?.() ?? '',
        true
      ),
      update: () => {
        if (this.enabled) {
          const ssao = this._viewer?.getPluginByType?.('SSAO');
          if (ssao?.enabled) ssao.enabled = false;
        }
        if (this.enabled) {
          this.passes.ssrtgi.passObject.bilateralPass?.updateShaderProperties?.([viewer.getPluginByType?.('GBuffer')]);
        }
      },
    }, () => [viewer.getPluginByType?.('GBuffer'), viewer.getPluginByType?.('Progressive'), viewer.scene.activeCamera, viewer.renderer])];
  }

  async onRemove(viewer) {
    viewer.renderer.disposeTarget(this._rtgiTarget);
    await super.onRemove(viewer);
  }

  setDirty() {
    this._viewer?.setDirty?.();
  }

  get uiConfig() {
    const passUi = this.passes.ssrtgi?.passObject?.uiConfig ?? {};
    passUi.children?.map?.(c => getOrCall(c))?.flat(2).forEach(c => { if (c) c.onChange = this.setDirty; });
    return passUi;
  }
}
SSGIPlugin.PluginType = 'SSGI';

export class SSRPlugin extends MultiFilterPlugin {
  get ssrTarget() { return this._ssrTarget; }
  constructor() {
    super();
    this.dependencies = [];
    this.inlineSSR = true;
    this.setDirty = this.setDirty.bind(this);
  }

  get enabled() { return this.passes.ssr?.passObject?.enabled || false; }
  set enabled(value) {
    if (this.passes.ssr?.passObject) this.passes.ssr.passObject.enabled = value;
  }

  async onAdded(viewer) {
    if (viewer.getPluginByType?.('Ground')) {
      console.error('GroundPlugin must be added after SSRPlugin');
    }
    await super.onAdded(viewer);
    this.uiConfig?.uiRefresh?.('postFrame', true);
  }

  createPasses(viewer) {
    const gbufferPlugin = viewer.getPluginByType?.('GBuffer');
    const unpackSnippet = gbufferPlugin?.getUnpackSnippet?.() ?? '';
    this._ssrTarget = this.inlineSSR ? undefined : viewer.renderer.createTarget({ sizeMultiplier: 1 });
    return [makeFilter(viewer, {
      passId: 'ssr',
      after: ['gbuffer'],
      before: ['render'],
      required: ['render', 'gbuffer', 'progressive'],
      passObject: new SSRPass(viewer.renderer, this._ssrTarget, unpackSnippet, this.inlineSSR),
    }, () => [viewer.getPluginByType?.('GBuffer'), viewer.getPluginByType?.('Progressive'), viewer.scene.activeCamera, viewer.renderer, viewer.scene])];
  }

  async onRemove(viewer) {
    if (this._ssrTarget) viewer.renderer.disposeTarget(this._ssrTarget);
    await super.onRemove(viewer);
  }

  setDirty() { this._viewer?.setDirty?.(); }

  get uiConfig() {
    const passUi = this.passes.ssr?.passObject?.uiConfig ?? {};
    passUi.children?.map?.(c => getOrCall(c))?.flat(2).forEach(c => { if (c) c.onChange = this.setDirty; });
    return passUi;
  }
}
SSRPlugin.PluginType = 'SSReflection';

export class SSAOPlugin extends MultiFilterPlugin {
  get aoTarget() { return this._aoTarget; }
  constructor() {
    super();
    this.dependencies = [];
    this.setDirty = this.setDirty.bind(this);
    this.updateGBuffer = this.updateGBuffer.bind(this);
  }

  async onAdded(viewer) {
    if (viewer.getPluginByType?.('Ground')) {
      console.error('GroundPlugin must be added after SSAOPlugin');
    }
    viewer.getPluginByType?.('GBuffer')?.registerGBufferUpdater?.(this.updateGBuffer);
    return await super.onAdded(viewer);
  }

  updateGBuffer(mesh, flags) {
    if (!(mesh instanceof Mesh) || !mesh.material?.userData) return;
    const castDisabled = mesh.material.userData.ssaoCastDisabled || mesh.material.userData.pluginsDisabled;
    const bit = castDisabled ? 0 : 1;
    flags.w = updateBit(flags.w, 3, bit);
    const pass = this.passes.ssao?.passObject;
    if (castDisabled && pass && pass.material.defines.CHECK_GBUFFER_FLAG !== 1) {
      pass.material.defines.CHECK_GBUFFER_FLAG = 1;
      pass.material.needsUpdate = true;
    }
  }

  createPasses(viewer) {
    const gbufferPlugin = viewer.getPluginByType?.('GBuffer');
    const unpackSnippet = gbufferPlugin?.getUnpackSnippet?.() ?? '';
    this._aoTarget = viewer.renderer.createTarget({ sizeMultiplier: 1 });
    return [makeFilter(viewer, {
      passId: 'ssao',
      after: ['gbuffer'],
      before: ['render'],
      required: ['render', 'gbuffer'],
      passObject: new SSAOPass(viewer.renderer, this._aoTarget, unpackSnippet),
      update() {
        const fov = Math.max(1, viewer.scene.activeCamera?.modelObject?.fov ?? 1);
        const projScale = (viewer.canvas?.height || 1) / (2 * Math.tan(0.5 * fov * (Math.PI / 180)));
        this.passObject.parameters.projScale = projScale;
        this.passObject.bilateralPass?.updateShaderProperties?.([viewer.getPluginByType?.('GBuffer')]);
      },
    }, () => [viewer.getPluginByType?.('GBuffer'), viewer.scene.activeCamera, viewer.renderer, viewer.scene])];
  }

  async onRemove(viewer) {
    viewer.renderer.disposeTarget(this._aoTarget);
    await super.onRemove(viewer);
  }

  setDirty() { this._viewer?.setDirty?.(); }

  get enabled() { return this.passes.ssao?.passObject?.enabled || false; }
  set enabled(value) {
    if (this.passes.ssao?.passObject) this.passes.ssao.passObject.enabled = value;
  }

  get uiConfig() {
    if (this._uiConfig) return this._uiConfig;
    const plugin = this;
    const pass = plugin.passes.ssao?.passObject;
    if (!pass) return {};
    return this._uiConfig = {
      type: 'folder',
      label: 'SS Ambient Occlusion',
      children: [
        { type: 'checkbox', label: 'Enabled', property: [pass, 'enabled'], onChange: plugin.setDirty },
        { type: 'checkbox', label: 'Enable Cavity', property: [pass.parameters, 'useSmallScaleAO'], onChange: plugin.setDirty },
        { type: 'slider', label: 'Cavity Brightness', bounds: [0, 0.5], stepSize: 0.01, property: [pass.parameters, 'intensitySmallAO'], onChange: plugin.setDirty },
        { type: 'slider', label: 'Intensity', bounds: [0, 5], property: [pass.parameters, 'intensity'], onChange: plugin.setDirty },
        { type: 'slider', label: 'Radius', bounds: [0.1, 20], property: [pass.parameters, 'occlusionWorldRadius'], onChange: plugin.setDirty },
        { type: 'slider', label: 'Bias', bounds: [1e-5, 0.01], property: [pass.parameters, 'bias'], onChange: plugin.setDirty },
        { type: 'slider', label: 'Falloff', bounds: [0.01, 3], property: [pass.parameters, 'falloff'], onChange: plugin.setDirty },
        { type: 'slider', label: 'Num samples', stepSize: 1, bounds: [1, 11], property: [pass.material?.defines, 'NUM_SAMPLES'], onChange: [() => { pass.material.needsUpdate = true; }, plugin.setDirty] },
        { type: 'checkbox', property: [pass.bilateralPass, 'smoothEnabled'], onChange: plugin.setDirty },
        { type: 'checkbox', property: [pass.parameters, 'autoRadius'], onChange: plugin.setDirty },
      ],
    };
  }
}
SSAOPlugin.PluginType = 'SSAO';

export class SSBevelPlugin extends GenericFilterPlugin {
  get bevelTarget() { return this._bevelTarget; }
  constructor(enabled = true) {
    super();
    this.passId = 'ssBevel';
    this._beforeFilters = ['render'];
    this._afterFilters = ['gbuffer', 'normalBuffer'];
    this._requiredFilters = ['render', 'gbuffer', 'normalBuffer'];
    this._lastEnabled = false;
    this.dependencies = [];
    this.enabled = enabled;
    this.setDirty = this.setDirty.bind(this);
    this._loaderCreate = this._loaderCreate.bind(this);
    this.updateGBuffer = this.updateGBuffer.bind(this);
  }

  _loaderCreate({ loader }) {
    if (loader.isGLTFLoader2) {
      loader.register((instance) => new (class {})(instance));
    }
  }

  passCtor(viewer) {
    this._bevelTarget = viewer.renderer.createTarget({
      depthBuffer: true,
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      generateMipmaps: false,
    });
    this._bevelTarget.texture.name = 'bevelBuffer';
    this._bevelTarget.texture.generateMipmaps = false;
    viewer.getPluginByType?.('debug');
    return new SSBevelPass(
      viewer.renderer,
      this._bevelTarget,
      viewer.getPluginByType?.('GBuffer')?.getUnpackSnippet?.() ?? '',
      viewer
    );
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    const assetManager = viewer.getPluginByType?.('AssetManager');
    if (this.pass?.passObject?.materialExtension) {
      assetManager?.materials?.registerMaterialExtension?.(this.pass.passObject.materialExtension);
    }
    assetManager?.importer?.addEventListener?.('loaderCreate', this._loaderCreate);
    if (assetManager?.exporter?.getExporter?.('gltf', 'glb')?.extensions) {
      assetManager.exporter.getExporter('gltf', 'glb').extensions.push({});
    }
    viewer.getPluginByType?.('GBuffer')?.registerGBufferUpdater?.(this.updateGBuffer);
  }

  async onRemove(viewer) {
    viewer.renderer.disposeTarget(this._bevelTarget);
    await super.onRemove(viewer);
  }

  setDirty() {
    this._viewer?.setDirty?.();
    this.pass?.passObject?.materialExtension?.setDirty?.();
  }

  _update(viewer) {
    let enabled = this.enabled;
    if (enabled && !this._lastEnabled) {
      const normalBufferPlugin = this._viewer?.getPluginByType?.('NormalBufferPlugin');
      if (normalBufferPlugin && !normalBufferPlugin.enabled) normalBufferPlugin.enabled = true;
      if (!normalBufferPlugin) this._viewer?.console?.error?.('SSBevelPlugin needs NormalBufferPlugin');
    }
    this._lastEnabled = enabled;
    return enabled;
  }

  get uiConfig() {
    const passUi = this.pass?.passObject?.uiConfig ?? {};
    passUi.children?.map?.(c => getOrCall(c))?.flat(2).forEach(c => { if (c) c.onChange = this.setDirty; });
    return passUi;
  }

  updateGBuffer(mesh, flags) {
    if (this._pass?.passObject && mesh.isMesh && mesh.material?.userData) {
      for (let bit = 3; bit < 8; bit++) flags.y = clearBit(flags.y, bit);
      const ssBevel = mesh.material.userData._ssBevel;
      let radius = this._pass.passObject.sceneBevel && !ssBevel?.hasSSBevel
        ? this._pass.passObject.sceneBevelRadius
        : ssBevel?.radius || 0;
      radius = Math.min(radius, 31);
      radius <<= 3;
      flags.y = flags.y | radius;
    }
  }

  getBevelMaterials() {
    const materials = new Set();
    this._viewer?.scene?.modelRoot?.traverse?.(node => {
      if (node.material?.userData?._ssBevel?.hasSSBevel) materials.add(node.material);
    });
    return Array.from(materials);
  }
}
SSBevelPlugin.PluginType = 'SSBevelPlugin';
SSBevelPlugin.SSBEVEL_GLTF_EXTENSION = 'WEBGI_materials_ssbevel';

export class TemporalAAPlugin extends GenericFilterPlugin {
  constructor() {
    super();
    this.passId = 'taa';
    this._beforeFilters = ['progressive'];
    this._afterFilters = [];
    this._requiredFilters = ['render', 'progressive'];
    this.dependencies = [GBufferPlugin];
    this._stableNoise = true;
    this._stableNoiseConfig = {
      label: 'Stable Noise (Use Total Frame Count)',
      type: 'checkbox',
      property: [this, 'stableNoise'],
    };
  }

  passCtor(viewer) {
    if (!viewer.getPluginByType?.('Progressive')) throw new Error('Add ProgressivePlugin before TAA');
    const isAntialiased = viewer.isAntialiased;
    const pass = new TAAPass(
      () => viewer.getPluginByType?.('Progressive')?.lastFrame,
      viewer.getPluginByType?.('GBuffer')?.getUnpackSnippet?.() ?? '',
      isAntialiased
    );
    viewer.renderer.addEventListener('resize', pass.onSizeUpdate);
    return pass;
  }

  setDirty() {
    this._viewer?.setDirty?.();
  }

  async onDispose(viewer) {
    if (this.pass) viewer.renderer.removeEventListener('resize', this.pass.passObject.onSizeUpdate);
    await super.onDispose(viewer);
  }

  _update(viewer) {
    if (!super._update(viewer)) return false;
    const frameCount = viewer.renderer.frameCount;
    const taaPass = this._pass?.passObject;
    if (!taaPass) return false;
    taaPass.taaEnabled = frameCount <= 1 && viewer.scene.renderCamera === viewer.scene.activeCamera;
    if (!taaPass.taaEnabled) return false;
    const renderCamera = viewer.scene.renderCamera;
    taaPass.updateShaderProperties?.([viewer.getPluginByType?.('GBuffer'), renderCamera, viewer.getPluginByType?.('VelocityBuffer')]);
    taaPass.target = () => viewer.getPluginByType?.('Progressive')?.lastFrame;
    taaPass.updateCameraProperties?.(renderCamera?.cameraObject);
    return true;
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    this.stableNoise = this._stableNoise;
  }

  get stableNoise() {
    return this._viewer?.renderer?.stableNoise ?? this._stableNoise;
  }
  set stableNoise(value) {
    if (this._viewer) this._viewer.renderer.stableNoise = value;
    this._stableNoise = value;
  }

  get uiConfig() {
    const passUi = this.pass?.passObject?.uiConfig;
    if (passUi?.children) {
      if (!passUi.children.includes(this._stableNoiseConfig)) passUi.children.push(this._stableNoiseConfig);
    }
    return passUi;
  }
}
TemporalAAPlugin.PluginType = 'TAA';

export class ChromaticAberrationPlugin extends GenericExtensionPlugin {
  constructor() {
    super();
  }

  generateExtension(viewer) {
    return new (class {
      constructor() {
        this.aberrationIntensity = 1;
        this.uiConfig = { type: 'folder', label: 'Chromatic Aberration', children: [] };
      }
      setDirty() { viewer.setDirty?.(); }
    })(viewer);
  }

  get intensity() {
    return this._extension?.aberrationIntensity ?? 1;
  }
  set intensity(value) {
    if (this._extension) {
      this._extension.aberrationIntensity = value;
      this._extension.setDirty();
    }
  }
}
ChromaticAberrationPlugin.PluginType = 'ChromaticAberration';

export class VignettePlugin extends GenericExtensionPlugin {
  constructor() {
    super();
  }

  generateExtension(viewer) {
    return new (class {
      constructor() {
        this.power = 1;
        this.bgcolor = new Color(0x000000);
        this.uiConfig = { type: 'folder', label: 'Vignette', children: [] };
      }
      setDirty() { viewer.setDirty?.(); }
    })(viewer);
  }

  get power() {
    return this._extension?.power ?? 1;
  }
  set power(value) {
    if (this._extension) { this._extension.power = value; this._extension.setDirty(); }
  }

  get color() {
    return this._extension?.bgcolor ?? new Color();
  }
  set color(value) {
    if (this._extension) { this._extension.bgcolor.set(value); this._extension.setDirty(); }
  }
}
VignettePlugin.PluginType = 'Vignette';

export class FilmicGrainPlugin extends GenericExtensionPlugin {
  constructor() {
    super();
  }

  generateExtension(viewer) {
    return new (class {
      constructor() {
        this.grainIntensity = 1;
        this.grainMultiply = false;
        this.uiConfig = { type: 'folder', label: 'Filmic Grain', children: [] };
      }
      setDirty() { viewer.setDirty?.(); }
    })(viewer);
  }

  get intensity() {
    return this._extension?.grainIntensity ?? 1;
  }
  set intensity(value) {
    if (this._extension) { this._extension.grainIntensity = value; this._extension.setDirty(); }
  }

  get multiply() {
    return this._extension?.grainMultiply ?? false;
  }
  set multiply(value) {
    if (this._extension) { this._extension.grainMultiply = value; this._extension.setDirty(); }
  }
}
FilmicGrainPlugin.PluginType = 'FilmicGrain';

export function addLUTData(material) {
  const userData = material?.userData;
  if (!userData) return false;
  userData[LUTPlugin.PluginType] ||= {};
  userData[LUTPlugin.PluginType].enable = true;
  if (material.isMaterial) material.needsUpdate = true;
  return true;
}

export class LUTPlugin extends GenericExtensionPlugin {
  _getUiConfig(material) {
    const plugin = this;
    return {
      type: 'folder',
      label: 'LUT',
      children: [{
        type: 'checkbox',
        label: 'Enabled',
        get value() {
          return material.materialObject.userData[LUTPlugin.PluginType]?.enable ?? true;
        },
        set value(v) {
          const data = material.materialObject.userData[LUTPlugin.PluginType];
          if (v !== data?.enable) {
            data || addLUTData(material.materialObject);
            material.materialObject.userData[LUTPlugin.PluginType].enable = v;
            uiConfig.uiRefresh?.call(uiConfig, 'postFrame', true);
          }
        },
        onChange: plugin._extension?.setDirty,
      }, {
        type: 'dropdown',
        children: [
          ['LUT 0', 0],
          ['LUT 1', 1],
          ['LUT 2', 2],
        ].map(e => ({ label: e[0], value: e[1] })),
        label: 'index',
        hidden: () => {
          const data = material.materialObject.userData[LUTPlugin.PluginType];
          return !!data && !data.enable;
        },
        get value() {
          return material.materialObject.userData[LUTPlugin.PluginType]?.index ?? 0;
        },
        set value(v) {
          const data = material.materialObject.userData[LUTPlugin.PluginType];
          data || addLUTData(material.materialObject);
          material.materialObject.userData[LUTPlugin.PluginType].index = v;
          uiConfig.uiRefresh?.call(uiConfig, 'postFrame', true);
        },
        onChange: plugin._extension?.setDirty,
      }],
    };
  }

  constructor() {
    super();
    this.materialExtension = {
      uuid: crypto.randomUUID?.() || self.crypto.randomUUID(),
      getUiConfig: (material) => {
        material.__uiConfigs ||= {};
        if (material.__uiConfigs[this.materialExtension.uuid]) return material.__uiConfigs[this.materialExtension.uuid];
        const cfg = this._getUiConfig(material);
        material.__uiConfigs[this.materialExtension.uuid] = cfg;
        return cfg;
      },
      computeCacheKey: (material) => {
        return (this.enabled ? '1' : '0') + (material.materialObject.userData[LUTPlugin.PluginType]?.enable ? '1' : '0');
      },
      isCompatible: () => true,
    };
    this.updateGBuffer = this.updateGBuffer.bind(this);
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPluginByType?.('GBuffer')?.registerGBufferUpdater?.(this.updateGBuffer);
    const assetManager = viewer.getPluginByType?.('AssetManager');
    assetManager?.materials?.registerMaterialExtension?.(this.materialExtension);
  }

  generateExtension(viewer) {
    return new (class {
      constructor() {
        this.uiConfig = { type: 'folder', label: 'LUT', children: [] };
      }
      setDirty() { viewer.setDirty?.(); }
    })(viewer);
  }

  updateGBuffer(mesh, flags) {
    if (mesh instanceof Mesh && mesh.material?.userData) {
      const lutData = mesh.material.userData[LUTPlugin.PluginType];
      if (lutData) {
        flags.w = updateBit(flags.w, 0, lutData.enable === false ? 0 : 1);
        for (let i = 0; i < 3; i++) flags.y = clearBit(flags.y, i);
        let index = lutData.enable ? lutData.index : 0;
        index = Math.min(index, 7);
        flags.y = flags.y | index;
      } else {
        flags.w = updateBit(flags.w, 0, 1);
      }
    }
  }
}
LUTPlugin.PluginType = 'LUTPlugin1';

export class SSContactShadows extends AViewerPlugin {
  constructor(enabled = true) {
    super();
    this.enabled = true;
    this.radius = 0.015;
    this.intensity = 1;
    this.tolerance = 1.5;
    this._defines = {};
    this.onlySSCSDebug = false;
    this.stepCount = 2;
    this.dependencies = [];
    this.materialExtension = {
      shaderExtender: (shader, material, mesh) => {
        if (!shader.defines.SSCS_ENABLED) return;
        const shadowParsReplace = `
float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, vec3 lightDirection ) {
  vec3 ray_origin_view = -vViewPosition;
  float rnd = interleavedGradientNoise(gl_FragCoord.xy, frameCount + 34.0);
  float cameraDist = length(cameraPositionWorld);
  float radius = mix((cameraDist + sceneBoundingRadius) + ray_origin_view.z, -ray_origin_view.z - max(0.0, cameraDist - sceneBoundingRadius), rnd * 0.5 + 0.5) * sscsRadius;
  vec3 state = vec3(1.0, (rnd + 0.5) / float(SSCS_STEP_COUNT), 2.0);
  traceRay(ray_origin_view, normalize(lightDirection) * radius, sscsTolerance * radius * 2.0, state, SSCS_STEP_COUNT);
  state.z = state.z > 0.99 ? 1.0 : max(0.0, min(state.z * state.z * (1.0 - sscsIntensity), 1.0));
  return state.z;
}`;
        const sscsBlock = `
#if SSCS_ENABLED
uniform float sscsIntensity;
uniform float sscsRadius;
uniform float sscsTolerance;
${basicHelpers}
#define THREE_PACKING_INCLUDED
${cameraHelpers}
${unpackGbuffer}
${randomHelpers}
${ssrt}
#endif
        `;
        const shaderChunk = ShaderChunk.shadowmap_pars_fragment.replace(
          'float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {',
          shadowParsReplace + '\n'
        ).replace('return shadow;', 'return min(shadow, state.z);');
        shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', sscsBlock + '\n' + shaderChunk);
        shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
          '#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin);
        shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
          'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
          'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ], directLight.direction ) : 1.0;'
        );
        shader.fragmentShader = shaderReplaceString(shader.fragmentShader,
          'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;',
          'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ], directLight.direction ) : 1.0;'
        );
      },
      onObjectRender: (_shader, material, mesh) => {
        const mat = material.materialObject;
        let sscsEnabled = !this.enabled || mesh.userData?.screenSpaceRendering === false ||
          mat.userData?.sscsDisabled || mat.userData?.pluginsDisabled ? 0 : 1;
        if (mat.defines.SSCS_ENABLED !== sscsEnabled) {
          mat.defines.SSCS_ENABLED = sscsEnabled;
          mat.needsUpdate = true;
        }
        const stepCount = this._defines.SSCS_STEP_COUNT;
        if (mat.defines.SSCS_STEP_COUNT !== stepCount) {
          mat.defines.SSCS_STEP_COUNT = stepCount;
          mat.needsUpdate = true;
        }
        const debugVal = +(this._defines.SSCS_DEBUG || 0);
        if (mat.defines.SSCS_DEBUG !== debugVal) {
          mat.defines.SSCS_DEBUG = debugVal;
          mat.needsUpdate = true;
        }
      },
      parsFragmentSnippet: () => '',
      extraUniforms: SSContactShadows._uniforms,
      computeCacheKey: () => this.enabled ? '1' : '0',
      isCompatible: (ctx) => ctx.isMeshStandardMaterial2,
      updaters: () => [
        this._viewer?.getPluginByType?.('GBuffer'),
        this._viewer?.getPluginByType?.('Progressive'),
        this._viewer?.scene?.renderCamera,
        this._viewer?.renderer,
        this._viewer?.scene,
      ],
    };
    this.enabled = enabled;
    this.userData = {
      setDirty: () => { this._viewer?.setDirty?.(); },
    };
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.getPluginByType?.('AssetManager')?.materials?.registerMaterialExtension?.(this.materialExtension);
  }

  async onRemove(viewer) {
    viewer.getPluginByType?.('AssetManager')?.materials?.unregisterMaterialExtension?.(this.materialExtension);
    await super.onRemove(viewer);
  }
}
SSContactShadows.PluginType = 'SSContactShadows';
SSContactShadows._uniforms = {
  tNormalDepth: { value: null },
  frameCount: { value: 0 },
  projection: { value: new Matrix4() },
  cameraPositionWorld: { value: new Vector3() },
  cameraNearFar: { value: new Vector2(0.1, 1000) },
  sceneBoundingRadius: { value: 0 },
};

// ─── Utility functions ──────────────────────────────────────────────────────

function updateBit(value, bit, bitValue) {
  const mask = 1 << bit;
  return (value & ~mask) | ((bitValue << bit) & mask);
}

function clearBit(value, bit) {
  return value & ~(1 << bit);
}

function shaderReplaceString(str, search, replace) {
  return str.replace(search, replace);
}
