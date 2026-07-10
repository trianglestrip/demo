import {
  Color,
  DepthFormat,
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  PCFShadowMap,
  RGBAFormat,
  UnsignedByteType,
  UnsignedIntType,
  Vector2,
  Vector4,
  WebGLMultipleRenderTargets,
  WebGLRenderer,
  WebGLRenderTarget,
} from '../three.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';
import { EffectComposer2 } from './postprocessing.js';
import { setThreeRendererMode } from './renderer-mode.js';

export class BaseRenderer extends SimpleEventDispatcher {
  constructor({ animationLoop, canvas, alpha = true, targetOptions, maxHDRIntensity } = {}) {
    super();
    this._isWebGL2 = false;
    this._trackedTargets = [];
    this.dirty = true;
    this._lastTime = 0;
    this.frameWaitTime = 0;
    this._passes = [];
    this._pipeline = [];
    this._passesNeedsUpdate = true;
    this._displayCanvasScaling = 1;
    this._renderSize = new Vector2(512, 512);
    this._frameCount = 0;
    this.defaultRenderToScreen = true;
    this._tempTargets = {};
    this.maxTempPerKey = 5;
    this._totalFrameCount = 0;
    this.stableNoise = false;
    this.maxHDRIntensity = maxHDRIntensity || 120;

    this._animationLoop = this._animationLoop.bind(this);
    this._processNewTarget = this._processNewTarget.bind(this);
    this._processNewTempTarget = this._processNewTempTarget.bind(this);
    this.trackTarget = this.trackTarget.bind(this);
    this.disposeTarget = this.disposeTarget.bind(this);
    this.createTarget = this.createTarget.bind(this);
    this.createTargetCustom = this.createTargetCustom.bind(this);

    this._renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this._renderer.baseRenderer = this;
    this._renderer.setAnimationLoop(this._animationLoop);
    this._context = this._renderer.getContext();
    this._isWebGL2 = this._renderer.capabilities.isWebGL2;
    if (!this._isWebGL2) console.error('WebGi BaseRenderer: WebGL1 is not supported anymore. Some features may not work');
    this._renderer.onContextLost = (event) => this.dispatchEvent({ type: 'contextLost', event });
    this._renderer.onContextRestore = () => this.dispatchEvent({ type: 'contextRestored' });

    this._renderSize = new Vector2(canvas.clientWidth, canvas.clientHeight);
    this._renderer.setSize(this._renderSize.width, this._renderSize.height, false);
    this._renderer.setPixelRatio(this._displayCanvasScaling);
    this._renderer.toneMappingExposure = 1;
    this._renderer.outputColorSpace = NoColorSpace;
    this._renderer.shadowMap.enabled = true;
    this._renderer.shadowMap.type = PCFShadowMap;
    this._renderer.shadowMap.autoUpdate = false;
    this.resetShadows();

    this._composerTarget = this.createTarget(targetOptions, false);
    this._composerTarget.texture.name = 'EffectComposer.rt1';
    this._composer = new EffectComposer2(this._renderer, this._composerTarget);
    if (animationLoop) this.addEventListener('animationLoop', animationLoop);
  }

  get composer() { return this._composer; }
  get passes() { return this._passes; }
  get isWebGL2() { return this._isWebGL2; }
  get composerTarget() { return this._composerTarget; }
  get renderSize() { return this._renderSize; }
  get frameCount() { return this._frameCount; }
  get totalFrameCount() { return this._totalFrameCount; }
  get context() { return this._context; }
  get rendererObject() { return this._renderer; }
  get clock() { return this._composer.clock; }

  get displayCanvasScaling() { return this._displayCanvasScaling; }
  set displayCanvasScaling(value) {
    if (value !== this._displayCanvasScaling) {
      this._displayCanvasScaling = value;
      this.setSize(undefined, undefined, true);
    }
  }

  get pipeline() { return this._pipeline; }
  set pipeline(value) {
    this._pipeline = value;
    this._passesNeedsUpdate = true;
  }

  _animationLoop(time, xrFrame) {
    const deltaTime = time - this._lastTime;
    this._lastTime = time;
    this.frameWaitTime -= deltaTime;
    if (this.frameWaitTime > 0) return;
    this.frameWaitTime = 0;
    this.dispatchEvent({ type: 'animationLoop', deltaTime, time, renderer: this, xrFrame });
  }

  registerPass(pass, replace = true) {
    if (replace) {
      for (const existing of [...this._passes]) if (existing.passId === pass.passId) this.unregisterPass(existing);
    }
    this._passes.push(pass);
    pass.onRegister?.(this);
    this._passesNeedsUpdate = true;
    this._updated();
  }

  unregisterPass(pass) {
    const index = this._passes.indexOf(pass);
    if (index < 0) return;
    pass.onUnregister?.(this);
    this._passes.splice(index, 1);
    this._passesNeedsUpdate = true;
    this._updated();
  }

  refreshPipeline() {
    const graph = {};
    const pipeline = [];
    for (const pass of this._passes) {
      if (pass.enabled === false) continue;
      graph[pass.passId] = {
        after: pass.after ?? [],
        before: pass.before ?? [],
        dependencies: new Set(pass.required ?? []),
      };
    }
    for (const [id, item] of Object.entries(graph)) {
      const softDeps = new Set([...item.after, ...item.before]);
      item.dependencies.forEach((dep) => softDeps.delete(dep));
      softDeps.forEach((dep) => {
        if (!graph[dep]) return;
        if (graph[dep].dependencies.has(id)) throw new Error(`Cyclic dependency: ${id} ${dep}`);
        item.dependencies.add(dep);
      });
    }
    while (Object.keys(graph).length) {
      let progressed = false;
      for (const [id, item] of Object.entries(graph)) {
        if (pipeline.includes(id)) continue;
        if (![...item.dependencies].every((dep) => pipeline.includes(dep))) continue;
        const after = Math.max(-1, ...item.after.map((dep) => pipeline.indexOf(dep)));
        const before = Math.min(pipeline.length, ...item.before.map((dep) => {
          const index = pipeline.indexOf(dep);
          return index < 0 ? pipeline.length : index;
        }));
        if (after >= before) throw new Error(`Not possible pipeline ordering: ${id}`);
        pipeline.splice(item.after.length > 0 ? after + 1 : before, 0, id);
        delete graph[id];
        progressed = true;
      }
      if (!progressed) throw new Error('Not possible pipeline ordering');
    }
    this.pipeline = pipeline;
    return this.pipeline;
  }

  setSize(width, height, force = false) {
    if (!force && (width ? Math.abs(width - this._renderSize.width) : 0) + (height ? Math.abs(height - this._renderSize.height) : 0) < 0.1) return;
    if (width) this._renderSize.width = width;
    if (height) this._renderSize.height = height;
    if (!this.rendererObject.xr.enabled || !this.rendererObject.xr.isPresenting) {
      this._renderer.setSize(this._renderSize.width, this._renderSize.height, false);
      this._renderer.setPixelRatio(this._displayCanvasScaling);
    }
    this._composer.setPixelRatio(this._displayCanvasScaling, false);
    this._composer.setSize(this._renderSize.width, this._renderSize.height);
    for (const target of this._trackedTargets) {
      if (!target.sizeMultiplier) continue;
      const size = this._renderSize.clone().multiplyScalar(this._displayCanvasScaling * target.sizeMultiplier);
      target.setSize(Math.floor(size.width), Math.floor(size.height));
    }
    this.dispatchEvent({ type: 'resize' });
    this._updated();
    this.reset();
  }

  blit(texture, target, { viewport, material, clear = true } = {}) {
    const pass = this._composer.copyPass;
    const previous = {
      renderToScreen: pass.renderToScreen,
      material: pass.material,
      uniforms: pass.uniforms,
      clear: pass.clear,
      viewport: this._renderer.getViewport(new Vector4()),
      autoClear: this._renderer.autoClear,
      target: this._renderer.getRenderTarget(),
    };
    if (material) pass.material = material;
    if (viewport) this._renderer.setViewport(new Vector4().fromArray(viewport));
    this._renderer.autoClear = false;
    pass.uniforms = pass.material.uniforms;
    pass.renderToScreen = false;
    pass.clear = clear;
    setThreeRendererMode(this._renderer, {
      sceneRender: true,
      opaqueRender: true,
      shadowMapRender: false,
      backgroundRender: false,
      transparentRender: true,
      transmissionRender: false,
    }, () => pass.render(this._renderer, target ?? null, { texture }, 0, false));
    pass.renderToScreen = previous.renderToScreen;
    pass.clear = previous.clear;
    pass.material = previous.material;
    pass.uniforms = previous.uniforms;
    this._renderer.autoClear = previous.autoClear;
    if (viewport) this._renderer.setViewport(previous.viewport);
    this._renderer.setRenderTarget(previous.target);
  }

  clearColor({ r, g, b, a, target, depth = true, stencil = true }) {
    const oldColor = this._renderer.getClearColor(new Color());
    const oldAlpha = this._renderer.getClearAlpha();
    this._renderer.setClearColor(new Color(r ?? oldColor.r, g ?? oldColor.g, b ?? oldColor.b), a ?? oldAlpha);
    const previous = this._renderer.getRenderTarget();
    const face = this._renderer.getActiveCubeFace();
    const mipmap = this._renderer.getActiveMipmapLevel();
    if (target && typeof target.clear === 'function') target.clear(this._renderer, true, depth, stencil);
    else {
      this._renderer.setRenderTarget(target ?? null);
      this._renderer.clear(true, depth, stencil);
    }
    this._renderer.setRenderTarget(previous, face, mipmap);
    this._renderer.setClearColor(oldColor, oldAlpha);
  }

  renderScene(scene) {
    const camera = scene.activeCamera;
    if (camera) this._renderer.render(scene.modelObject, camera.cameraObject);
  }

  render(renderToScreen = this.defaultRenderToScreen) {
    if (this._passesNeedsUpdate) this.refreshPasses();
    for (const pass of this._passes) if (pass.passObject.enabled) pass.update?.();
    this._composer.renderToScreen = renderToScreen;
    this._composer.render();
    this._composer.renderToScreen = true;
    if (renderToScreen) {
      this._frameCount += 1;
      this._totalFrameCount += 1;
    }
    this.dirty = false;
  }

  updateDirty() {
    this.dirty = this.dirty || this._passes.findIndex((pass) => pass.dirty) >= 0;
  }

  reset() { this._frameCount = 0; this.dirty = true; }
  resetShadows() { this._renderer.shadowMap.needsUpdate = true; }

  refreshPasses() {
    if (!this._passesNeedsUpdate) return;
    this._passesNeedsUpdate = false;
    const passObjects = [];
    for (const id of this._pipeline) {
      const pass = this._passes.find((item) => item.passId === id);
      if (pass) passObjects.push(pass.passObject);
      else console.warn('WebGi BaseRenderer: Unable to find pass: ', id);
    }
    [...this._composer.passes].forEach((pass) => this._composer.removePass(pass));
    passObjects.forEach((pass) => this._composer.addPass(pass));
    this._updated();
  }

  dispose() {
    this._trackedTargets.forEach((target) => target.dispose());
    this._trackedTargets = [];
    this._renderer.dispose();
  }

  trackTarget(target) { this._trackedTargets.push(target); }

  removeTrackedTarget(target) {
    const index = this._trackedTargets.indexOf(target);
    if (index >= 0) this._trackedTargets.splice(index, 1);
  }

  createTarget({
    sizeMultiplier,
    samples = 0,
    colorSpace = NoColorSpace,
    type = UnsignedByteType,
    format = RGBAFormat,
    depthBuffer = true,
    depthTexture = false,
    depthTextureType = UnsignedIntType,
    depthTextureFormat = DepthFormat,
    size,
    textureCount = 1,
    ...options
  } = {}, track = true) {
    if (!this.isWebGL2) samples = 0;
    if (sizeMultiplier !== undefined && size !== undefined) console.error('Both sizeMultiplier and size are defined. sizeMultiplier will be ignored.');
    const targetSize = size ?? this._renderSize.clone().multiplyScalar(this._displayCanvasScaling * (sizeMultiplier = sizeMultiplier || 1));
    targetSize.width = Math.floor(targetSize.width);
    targetSize.height = Math.floor(targetSize.height);
    const depth = depthTexture ? new DepthTexture(targetSize.width, targetSize.height, depthTextureType) : null;
    if (depth) depth.format = depthTextureFormat;
    const target = this.createTargetCustom(textureCount > 1 ? {
      width: targetSize.width,
      height: targetSize.height,
      count: textureCount,
    } : targetSize, {
      samples,
      colorSpace,
      type,
      format,
      depthBuffer,
      depthTexture: depth,
    }, textureCount > 1 ? WebGLMultipleRenderTargets : WebGLRenderTarget);
    this._processNewTarget(target, sizeMultiplier, track);
    this._setTargetOptions(target, options);
    return target;
  }

  _processNewTarget(target, sizeMultiplier, track) {
    if (sizeMultiplier !== undefined) target.sizeMultiplier = sizeMultiplier;
    if (track) this.trackTarget(target);
    return target;
  }

  disposeTarget(target) {
    if (!target) return;
    if (target.isTemporary) return this.releaseTempTarget(target);
    this.removeTrackedTarget(target);
    target.dispose();
  }

  createTargetCustom({ width, height, count }, options = {}, TargetClass = WebGLRenderTarget) {
    options = {
      format: RGBAFormat,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      generateMipmaps: false,
      type: UnsignedByteType,
      colorSpace: NoColorSpace,
      ...options,
    };
    const args = count && count > 1 ? [width, height, count, options] : [width, height, options];
    const target = new TargetClass(...args);
    target.renderer = this;
    target.assetType = 'renderTarget';
    target.name = 'RenderTarget';
    const textures = Array.isArray(target.texture) ? target.texture : [target.texture];
    for (const texture of textures) {
      texture.__target = target;
      texture.userData ||= {};
      texture.colorSpace = options.colorSpace;
    }
    const originalSetSize = target.setSize.bind(target);
    target.setSize = (nextWidth, nextHeight, nextDepth) => originalSetSize(Math.floor(nextWidth), Math.floor(nextHeight), nextDepth);
    return target;
  }

  getTempTarget(options = {}) {
    const key = createRenderTargetKey(options);
    let target = this._tempTargets[key]?.pop();
    if (target) this._setTargetOptions(target, options);
    else {
      target = this.createTarget(options);
      this._processNewTempTarget(target, key);
    }
    return target;
  }

  _processNewTempTarget(target, key) {
    target.isTemporary = true;
    target.targetKey = key;
    this._tempTargets[key] ??= [];
    return target;
  }

  releaseTempTarget(target) {
    const key = target.targetKey;
    if (!key || !target.isTemporary) throw new Error('Not a temp target');
    if (this._tempTargets[key].length > this.maxTempPerKey) {
      this.removeTrackedTarget(target);
      target.dispose();
    } else {
      this._tempTargets[key].push(target);
    }
  }

  updateShaderProperties(material) {
    const frameCount = this.stableNoise ? this._totalFrameCount : this.frameCount;
    if (material.uniforms.frameCount) material.uniforms.frameCount.value = frameCount;
    else console.warn('WebGi BaseRenderer: no uniform: frameCount');
    if (material.uniforms.frameCount2) material.uniforms.frameCount2.value = this.frameCount;
    return this;
  }

  _setTargetOptions(target, options) {
    target.texture.minFilter = options.minFilter ?? LinearFilter;
    target.texture.magFilter = options.magFilter ?? LinearFilter;
    target.texture.generateMipmaps = options.generateMipmaps ?? false;
    if (target.texture.generateMipmaps && target.texture.minFilter === LinearFilter) target.texture.minFilter = LinearMipmapLinearFilter;
    if (!target.texture.generateMipmaps && target.texture.minFilter === LinearMipmapLinearFilter) target.texture.minFilter = LinearFilter;
  }

  renderTargetToDataUrl() {
    throw new Error('renderTargetToDataUrl is not migrated yet.');
  }

  renderTargetToBuffer(target, textureIndex = 0) {
    const texture = Array.isArray(target.texture) ? target.texture[textureIndex] : target.texture;
    const buffer = texture.type === HalfFloatType ? new Uint16Array(target.width * target.height * 4) : new Uint8Array(target.width * target.height * 4);
    this._renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, buffer, undefined, textureIndex);
    return buffer;
  }

  get useLegacyLights() { return this.rendererObject.useLegacyLights; }
  set useLegacyLights(value) { this.rendererObject.useLegacyLights = value; this._updated(); this.resetShadows(); }
  get useTotalFrameCount() { console.warn('WebGi BaseRenderer: useTotalFrameCount is deprecated, use stableNoise instead'); return this.stableNoise; }
  set useTotalFrameCount(value) { console.warn('WebGi BaseRenderer: useTotalFrameCount is deprecated, use stableNoise instead'); this.stableNoise = value; }
  get renderScale() { return this.displayCanvasScaling; }
  set renderScale(value) { this.displayCanvasScaling = value; }

  _updated() {
    this.dispatchEvent({ type: 'update' });
  }
}

export function createRenderTargetKey(options = {}) {
  return [
    options.sizeMultiplier,
    options.samples,
    options.colorSpace,
    options.type,
    options.format,
    options.depthBuffer,
    options.depthTexture,
    options.size?.width,
    options.size?.height,
  ].join(';');
}

export function setMeshMaterial(mesh, material) {
  mesh.material = material?.materialObject ?? material;
  mesh.userData ??= {};
  const applied = mesh.material?.userData?.__appliedMeshes;
  if (applied && !applied.has(mesh)) applied.add(mesh);
}

export function setMeshGeometry(mesh, geometry) {
  mesh.geometry = geometry;
  geometry.userData ??= {};
  geometry.userData.__appliedMeshes ??= new Set();
  geometry.userData.__appliedMeshes.add(mesh);
}

export function setupIModel(model) {
  model?.traverse?.((object) => {
    if (object.isMesh) {
      object.setMaterial ??= (material) => setMeshMaterial(object, material);
      object.setGeometry ??= (geometry) => setMeshGeometry(object, geometry);
    }
  });
  return model;
}

export function autoGPUInstanceMeshes() {
  // Full GPU instancing migration is deferred until geometry/material ownership is migrated.
}
