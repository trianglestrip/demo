import {
  BufferAttribute,
  Color,
  DepthFormat,
  DepthTexture,
  FloatType,
  HalfFloatType,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  PCFShadowMap,
  RGBAFormat,
  UnsignedByteType,
  UnsignedIntType,
  Vector2,
  Vector3,
  Vector4,
  WebGLCubeRenderTarget,
  WebGLMultipleRenderTargets,
  WebGLRenderer,
  WebGLRenderTarget,
} from '../three.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';
import { EffectComposer2 } from './postprocessing.js';
import { setThreeRendererMode } from './renderer-mode.js';
import { autoCenterObject3D, autoScaleObject3D, copyObject3DUserData, pivotToBBoxCenter, textureDataToImageData } from '../generated/remaining-stubs.js';
import { toIndexedGeometry } from '../geometry/geometry-tools.js';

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

  getWidth() { return this._renderSize.x; }
  getHeight() { return this._renderSize.y; }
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
        if (after >= before) {
          pipeline.push(id);
        } else {
          pipeline.splice(item.after.length > 0 ? after + 1 : before, 0, id);
        }
        delete graph[id];
        progressed = true;
      }
      if (!progressed) {
        // Gracefully skip passes with unresolvable dependencies
        for (const [id] of Object.entries(graph)) {
          pipeline.push(id);
          delete graph[id];
        }
      }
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
    let screenPassObject = null;
    for (const id of this._pipeline) {
      const pass = this._passes.find((item) => item.passId === id);
      if (pass) {
        if (id === 'screen') screenPassObject = pass.passObject;
        passObjects.push(pass.passObject);
      }
      else console.warn('WebGi BaseRenderer: Unable to find pass: ', id);
    }
    if (screenPassObject) {
      const idx = passObjects.indexOf(screenPassObject);
      if (idx >= 0 && idx < passObjects.length - 1) {
        passObjects.splice(idx, 1);
        passObjects.push(screenPassObject);
      }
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
    const renderer = this;
    const renderTargetToDataUrl = this.renderTargetToDataUrl.bind(this);
    this.renderTargetToBuffer.bind(this);
    let args = [width, height];
    if (count && count > 1) args.push(count);
    if (TargetClass.prototype === WebGLCubeRenderTarget.prototype) {
      if (width !== height) throw new Error('Width and height of cube render target must be equal');
      args = [width];
    }
    const target = new (class extends TargetClass {
      constructor(...ctorArgs) {
        super(...ctorArgs);
        this.renderer = renderer;
        this.assetType = 'renderTarget';
        this.name = 'RenderTarget';
        const textures = Array.isArray(this.texture) ? this.texture : [this.texture];
        for (const texture of textures) {
          texture.__target = this;
          texture.userData ||= {};
          texture.colorSpace = options.colorSpace;
          if (Array.isArray(this.texture)) {
            texture.toJSON = () => {
              console.warn('WebGi RenderTarget: Multiple render target texture.toJSON not supported yet.');
              return {};
            };
          } else {
            texture.__toJSON = texture.toJSON;
            texture.__target = this;
            texture.toJSON = function (meta) {
              console.warn('WebGi RenderTarget: Render target texture.toJSON might be buggy.');
              this.source.data.url = renderTargetToDataUrl(this.__target, 'image/png', 90);
              const result = this.__toJSON.call(this, meta);
              delete this.source.data.url;
              result.isRenderTargetTexture = true;
              return result;
            };
          }
        }
      }
      setSize(nextWidth, nextHeight, nextDepth) {
        super.setSize(Math.floor(nextWidth), Math.floor(nextHeight), nextDepth);
      }
      clone(deep = true) {
        if (this.isTemporary) throw new Error('Cloning temporary render targets not supported');
        if (Array.isArray(this.texture)) throw new Error('Cloning multiple render targets not supported');
        const cloned = super.clone();
        cloned.texture.isRenderTargetTexture = true;
        renderer._processNewTarget(cloned, this.sizeMultiplier || 1, deep);
        return cloned;
      }
    })(...args, options);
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

  renderTargetToDataUrl(target, type = 'image/png', quality = 90, textureIndex = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to get 2d context');
    const texture = Array.isArray(target.texture) ? target.texture[textureIndex] : target.texture;
    const imageData = ctx.createImageData(target.width, target.height, {
      colorSpace: ['display-p3', 'srgb'].includes(texture.colorSpace) ? texture.colorSpace : undefined,
    });
    if (texture.type === HalfFloatType) {
      const buffer = new Uint16Array(target.width * target.height * 4);
      this._renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, buffer, undefined, textureIndex);
      textureDataToImageData({ data: buffer, width: target.width, height: target.height }, texture.colorSpace, imageData);
    } else if (texture.type === FloatType) {
      const buffer = new Float32Array(target.width * target.height * 4);
      this._renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, buffer, undefined, textureIndex);
      textureDataToImageData({ data: buffer, width: target.width, height: target.height }, texture.colorSpace, imageData);
    } else {
      this._renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, imageData.data, undefined, textureIndex);
    }
    ctx.putImageData(imageData, 0, 0);
    const url = canvas.toDataURL(type, quality);
    canvas.remove();
    return url;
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

export function setMeshMaterial(mesh, materials) {
  const materialObjects = (Array.isArray(materials) ? materials : [materials])
    .map((m) => m?.materialObject ?? m)
    .filter((m) => m);

  if (mesh.material === materialObjects || (materialObjects.length === 1 && mesh.material === materialObjects[0])) {
    return [];
  }

  mesh.userData ??= {};
  mesh.userData.__materialUpdater ??= () => {
    mesh.dispatchEvent({ type: 'materialUpdate' });
  };
  mesh.userData.__textureUpdater ??= () => {
    mesh.dispatchEvent({ type: 'textureUpdate' });
  };

  const oldMaterials = [];
  const oldList = Array.isArray(mesh.material) ? [...mesh.material] : [mesh.material];
  for (const mat of oldList) {
    if (mat) oldMaterials.push(mat);
  }

  const newMaterials = [];
  for (const mat of materialObjects) {
    mat.userData ??= {};
    mat.userData.__appliedMeshes ??= new Set();
    newMaterials.push(mat);
    if (oldMaterials.includes(mat)) {
      oldMaterials.splice(oldMaterials.indexOf(mat), 1);
    }
  }

  mesh.material = newMaterials.length !== 1 ? newMaterials : (newMaterials[0] ?? undefined);

  for (const mat of oldMaterials) {
    mat.removeEventListener?.('materialUpdate', mesh.userData.__materialUpdater);
    mat.removeEventListener?.('textureUpdate', mesh.userData.__textureUpdater);
    mat.userData?.__appliedMeshes?.delete(mesh);
    mat.dispatchEvent?.({ type: 'removeFromMesh', mesh, object: mesh });
  }

  for (const mat of newMaterials) {
    mat.addEventListener?.('materialUpdate', mesh.userData.__materialUpdater);
    mat.addEventListener?.('textureUpdate', mesh.userData.__textureUpdater);
    mat.userData.__appliedMeshes.add(mesh);
    mat.dispatchEvent?.({ type: 'addToMesh', mesh, object: mesh });
  }

  mesh.dispatchEvent({ type: 'materialChanged', material: materials ?? undefined, mesh });
  mesh.uiConfig?.uiRefresh?.('postFrame', true);

  return oldMaterials.length > 0 ? oldMaterials : undefined;
}

export function setMeshGeometry(mesh, geometry, force = false) {
  mesh.userData ??= {};
  mesh.userData.__objectUpdater ??= (event) => {
    mesh.dispatchEvent({ ...event, type: 'objectUpdate' });
  };
  const prevGeometry = mesh.geometry;
  if (prevGeometry !== geometry || force) {
    if (prevGeometry) {
      prevGeometry.removeEventListener?.('geometryUpdate', mesh.userData.__objectUpdater);
      prevGeometry.userData?.__appliedMeshes?.delete(mesh);
    }
    if (geometry) {
      geometry.userData ??= {};
      geometry.userData.__appliedMeshes ??= new Set();
      mesh.geometry = geometry;
      mesh.updateMorphTargets?.();
      geometry.addEventListener?.('geometryUpdate', mesh.userData.__objectUpdater);
      geometry.userData.__appliedMeshes.add(mesh);
    } else {
      mesh.geometry = undefined;
    }
  }
  if (geometry && !geometry.uiConfig) {
    geometry.uiConfig = makeGeometryUiConfig(mesh.geometry);
  }
  mesh.dispatchEvent({ type: 'geometryChanged', geometry: geometry ?? undefined });
  mesh.uiConfig?.uiRefresh?.('postFrame', true);
  return prevGeometry === geometry ? undefined : (prevGeometry || undefined);
}

export function setupIModel(model, parentRoot, callback) {
  if (!model) {
    console.warn('WebGi: setupIModel: object is undefined');
    return;
  }
  if (model.__disposed) {
    console.warn('WebGi: re-init/re-add disposed object, things might not work as intended', model);
    delete model.__disposed;
  }
  model.userData ??= {};
  if (model.userData.__iModelSetup && model.modelObject) return model;
  model.userData.__iModelSetup = true;

  const cleanupFns = [];

  cleanupFns.push(() => {
    [...model.children].forEach((child) => {
      child.dispose?.();
      model.add(child);
    });
    model.parent && model.removeFromParent();
  });

  if (model.isLight && !model.assetType) {
    model.assetType = 'light';
    model.lightObject = model;
  } else if (model.isCamera) {
    model.assetType = 'camera';
    model.cameraObject = model;
  } else if (!model.assetType) {
    model.assetType = 'model';
  }
  model.modelObject ??= model;

  if (!model.setDirty) {
    model.setDirty = (event = {}) => {
      model.dispatchEvent({ ...event, type: 'objectUpdate', object: model });
    };
    model.userData.setDirty && console.warn('WebGi: userData.setDirty already defined', model.userData.setDirty, model);
    model.userData.setDirty = (event) => {
      console.warn('WebGi: userData.setDirty is deprecated, use setDirty directly');
      model.setDirty?.(event);
    };
  }

  model.addEventListener('added', (event) => {
    const root = model.parent?.userData?.parentRoot ?? model.parent;
    if (root !== model.userData.parentRoot) {
      model.traverse((child) => { child.userData.parentRoot = root; });
    }
    model.setDirty?.({ change: 'addedToParent' });
  });

  model.addEventListener('removed', () => {
    model.setDirty?.({ change: 'removedFromParent' });
    if (model.userData.parentRoot !== undefined) {
      model.traverse((child) => { child.userData.parentRoot = undefined; });
    }
  });

  cleanupFns.push(() => {});

  const origDispose = model.dispose;
  model.dispose = () => {
    model.dispatchEvent({ type: 'dispose' });
    origDispose?.();
  };
  model.userData.dispose && console.warn('WebGi: userData.dispose already defined');
  model.userData.dispose = () => {
    console.warn('WebGi: userData.dispose is deprecated, use dispose directly');
    model.dispose?.();
  };

  const mesh = model;
  if ((mesh.isMesh || mesh.isLine) && !mesh.userData.__meshSetup) {
    mesh.userData.__meshSetup = true;
    mesh.setMaterial ??= (material) => setMeshMaterial(mesh, material);
    mesh.setGeometry ??= (geometry, force = false) => setMeshGeometry(mesh, geometry, force);
    mesh.setGeometry(mesh.geometry, true);

    mesh.userData.setMaterial && console.warn('WebGi: userData.setMaterial already defined');
    mesh.userData.setMaterial = (material) => {
      console.warn('WebGi: userData.setMaterial is deprecated, use setMaterial directly');
      mesh.setMaterial?.(material);
    };
    mesh.userData.setGeometry && console.warn('WebGi: userData.setGeometry already defined');
    mesh.userData.setGeometry = (geometry, ...args) => {
      console.warn('WebGi: userData.setGeometry is deprecated, use setGeometry directly');
      mesh.setGeometry?.(geometry, ...args);
    };

    if (!mesh.userData.__keepShadowDef) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.__keepShadowDef = true;
    }

    cleanupFns.push(() => {
      const removedMats = mesh.setMaterial?.();
      const removedGeom = mesh.setGeometry?.(undefined);
      if (removedMats) for (const mat of removedMats) if (mat?.userData?.disposeOnIdle !== false) mat.dispose();
      if (removedGeom && removedGeom.userData?.disposeOnIdle !== false) removedGeom.dispose();
      mesh.setMaterial?.(removedMats);
      mesh.setGeometry?.(removedGeom);
    });
  }

  if (!mesh.uiConfig && (mesh.assetType === 'model' || mesh.assetType === 'camera')) {
    makeObject3DUiConfig(mesh);
    cleanupFns.push(() => {});
  }

  mesh.addEventListener('objectUpdate', ({ last, refreshUi }) => {
    if (last !== false && refreshUi !== false) {
      mesh.uiConfig?.uiRefresh?.('postFrame', true, 1);
    }
  });

  if (mesh.userData.__autoParentDispatchEvents) {
    console.warn('WebGi: object.userData.__autoParentDispatchEvents already set');
  } else {
    mesh.userData.__autoParentDispatchEvents ??= [
      'objectUpdate', 'materialUpdate', 'select',
      'materialChanged', 'textureUpdate',
    ];
    if (mesh.isCamera) mesh.userData.__autoParentDispatchEvents.push('activateMain', 'setView');
  }

  if (parentRoot) model.userData.parentRoot = parentRoot;

  const origDispatchEvent = model.dispatchEvent;
  model.dispatchEvent = (event) => {
    if (model.userData.__autoParentDispatchEvents?.includes(event.type)) {
      event.parentDispatch = true;
    }
    if (event.parentDispatch) {
      const root = model.userData.parentRoot ?? model.parent;
      root?.modelObject?.dispatchEvent(event);
    }
    origDispatchEvent.call(model, event);
  };

  const origClone = model.clone;
  model.clone = (...args) => {
    const savedUserData = model.userData;
    model.userData = {};
    const cloned = origClone.call(model, ...args);
    model.userData = savedUserData;
    copyObject3DUserData(cloned.userData, savedUserData);
    const root = model.userData.parentRoot;
    if (root && root.assetType !== 'model') {
      console.warn('WebGi: Cloning an object with a parent that is not an IModel is not supported');
    }
    const result = setupIModel(cloned, root, callback);
    result.userData.cloneParent = model.uuid;
    return result;
  };

  const origCopy = model.copy;
  model.copy = (source, ...args) => {
    const savedUserData = source.userData;
    source.userData = {};
    const result = origCopy.call(model, source, ...args);
    source.userData = savedUserData;
    copyObject3DUserData(model.userData, source);
    return result;
  };

  const origAdd = model.add;
  model.add = (...objects) => {
    for (const obj of objects) {
      setupIModel(obj, model.userData.parentRoot || model, callback);
    }
    return origAdd.call(model, ...objects);
  };

  if (callback) model = callback(model) ?? model;

  model.addEventListener('dispose', () => {
    for (const fn of cleanupFns) fn();
    cleanupFns.length = 0;
  });

  for (const child of [...model.children]) {
    setupIModel(child, model, callback);
  }

  return model;
}

export function autoGPUInstanceMeshes(obj) {
  if (!obj.isMaterial && !obj.isBufferGeometry) return;

  const meshes = Array.from(obj.userData.__appliedMeshes)
    .filter((mesh) => !mesh.isInstancedMesh && !!mesh.parent && mesh.children.length === 0 && !Array.isArray(mesh.material));

  if (meshes.length < 2) return;

  const getKey = (mesh) => `${mesh.parent.uuid}_${mesh.geometry.uuid}_${mesh.material?.uuid}`;
  const groups = new Map();
  for (const mesh of meshes) {
    const key = getKey(mesh);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mesh);
    mesh.updateMatrix();
  }

  for (const [key, group] of groups) {
    if (group.length < 2) continue;
    const base = group[0];
    if (!base) continue;

    const instanceCount = group.length;
    const instanced = new InstancedMesh(base.geometry, base.material, instanceCount);
    const savedUserData = base.userData;
    base.userData = {};
    instanced.copy(base);
    copyObject3DUserData(instanced.userData, savedUserData);

    const parent = base.parent;
    instanced.position.set(0, 0, 0);
    instanced.rotation.set(0, 0, 0);
    instanced.scale.set(1, 1, 1);
    instanced.updateMatrix();

    const positions = new Float32Array(3 * instanceCount);
    const quaternions = new Float32Array(4 * instanceCount);
    const scales = new Float32Array(3 * instanceCount);

    for (let i = 0; i < group.length; i++) {
      const mesh = group[i];
      const matrix = mesh.matrix;
      if (matrix.determinant() < 0) {
        matrix.elements[0] *= -1;
        matrix.elements[1] *= -1;
        matrix.elements[2] *= -1;
      }
      instanced.setMatrixAt(i, matrix);
      mesh.position.toArray(positions, 3 * i);
      mesh.quaternion.toArray(quaternions, 4 * i);
      mesh.scale.toArray(scales, 3 * i);
      mesh.removeFromParent();
      mesh.material?.userData?.__appliedMeshes?.delete(mesh);
      mesh.geometry?.userData?.__appliedMeshes?.delete(mesh);
    }

    instanced.material?.userData?.__appliedMeshes?.add(instanced);
    instanced.geometry.userData.__appliedMeshes.add(instanced);

    instanced.sourceTrs = {
      TRANSLATION: new BufferAttribute(positions, 3),
      ROTATION: new BufferAttribute(quaternions, 4),
      SCALE: new BufferAttribute(scales, 3),
    };
    instanced.instanceMatrix.needsUpdate = true;
    parent.add(instanced);
    parent.setDirty?.();
    console.log('autoGPUInstanceMeshes', key, instanceCount, base, instanced);
  }
}

function makeObject3DUiConfig(obj, includeMeshProps = true) {
  if (obj.uiConfig) return obj.uiConfig;
  const config = {
    type: 'folder',
    label: () => obj.name || 'unnamed',
    expanded: true,
    limitedUi: true,
    children: [
      { type: 'checkbox', label: 'Visible', property: [obj, 'visible'], limitedUi: true },
      {
        type: 'button', label: 'Pick/Focus',
        value: () => obj.dispatchEvent({ type: 'select', ui: true, value: obj, focusCamera: true }),
      },
      {
        type: 'button', label: 'Pick Parent', hidden: () => !obj.parent,
        value: () => obj.parent?.dispatchEvent({ type: 'select', ui: true, value: obj.parent }),
      },
      {
        type: 'input', label: 'Name', property: [obj, 'name'],
        onChange: (event) => { if (event.last) obj.setDirty?.({ sceneUpdate: true, refreshUi: true }); },
      },
      { type: 'checkbox', label: 'Casts Shadow', hidden: () => !obj.isMesh, property: [obj, 'castShadow'] },
      { type: 'checkbox', label: 'Receive Shadow', hidden: () => !obj.isMesh, property: [obj, 'receiveShadow'] },
      { type: 'checkbox', label: 'Frustum culled', property: [obj, 'frustumCulled'] },
      { type: 'vec3', label: 'Position', property: [obj, 'position'], limitedUi: true },
      { type: 'vec3', label: 'Rotation', property: [obj, 'rotation'], limitedUi: true },
      { type: 'vec3', label: 'Scale', property: [obj, 'scale'] },
      { type: 'input', label: 'Render Order', property: [obj, 'renderOrder'] },
      {
        type: 'button', label: 'Auto Scale',
        prompt: ['Auto Scale Radius: Object will be scaled to the given radius', obj.userData.autoScaleRadius || '2', true],
        value: (val) => {
          if (!val) return;
          const radius = parseFloat(val);
          if (Math.abs(radius) > 0) {
            autoScaleObject3D(obj, radius);
            return () => autoScaleObject3D(obj, radius, undefined, true);
          }
        },
      },
      {
        type: 'button', label: 'Auto Center',
        value: () => {
          if (confirm('Auto Center: Object will be centered, are you sure you want to proceed?')) {
            autoCenterObject3D(obj);
            return () => autoCenterObject3D(obj, true);
          }
        },
      },
      {
        type: 'button', label: 'Pivot to Node Center',
        value: () => {
          if (confirm('Pivot to Center: Adjust the pivot to bounding box center. The object will rotate around the new pivot, are you sure you want to proceed?')) {
            pivotToBBoxCenter(obj);
          }
        },
      },
      {
        type: 'folder', label: 'Rotate model',
        children: ['X +', 'X -', 'Y +', 'Y -', 'Z +', 'Z -'].map((label) => ({
          type: 'button', label: `Rotate ${label}90`,
          value: () => {
            obj.rotateOnAxis(
              new Vector3(label.includes('X') ? 1 : 0, label.includes('Y') ? 1 : 0, label.includes('Z') ? 1 : 0),
              Math.PI / 2 * (label.includes('-') ? -1 : 1),
            );
            obj.setDirty?.({ sceneUpdate: true, refreshUi: false });
          },
        })),
      },
      obj.userData.license ? { type: 'input', label: 'License/Credits', property: [obj.userData, 'license'], limitedUi: true } : {},
    ],
  };

  const meshTarget = obj;
  if (meshTarget?.isMesh && includeMeshProps !== false) {
    const sections = [
      () => {
        const entries = Object.entries(meshTarget.morphTargetDictionary || {});
        return entries.length ? {
          label: 'Morph Targets', type: 'folder',
          children: entries.map(([name, index]) => ({
            type: 'slider', label: name, bounds: [0, 1], stepSize: 1e-4,
            property: [meshTarget.morphTargetInfluences, index],
            onChange: (event) => obj.setDirty?.({ sceneUpdate: event.last, frameFade: false, refreshUi: false }),
          })),
        } : undefined;
      },
      () => meshTarget.geometry?.uiConfig,
      () => {
        const mats = Array.isArray(meshTarget.material) ? meshTarget.material : [meshTarget.material];
        const uiConfigs = mats.filter(Boolean).map((m) => m.uiConfig).filter(Boolean);
        return uiConfigs.length ? { label: 'Materials', type: 'folder', children: uiConfigs } : undefined;
      },
    ];
    for (const section of sections) {
      const result = section();
      if (result) config.children.push(result);
    }
  }

  if (obj?.isCamera) {
    config.children.push(
      { type: 'button', label: 'Set View', value: () => { obj.dispatchEvent({ type: 'setView', ui: true, camera: obj }); config.uiRefresh?.('postFrame', true); } },
      {
        type: 'button', label: 'Activate main',
        hidden: () => obj.userData.iCamera?.isActiveCamera,
        value: () => { obj.dispatchEvent({ type: 'activateMain', ui: true, camera: obj }); config.uiRefresh?.('postFrame', true); },
      },
      {
        type: 'button', label: 'Deactivate main',
        hidden: () => !obj.userData.iCamera?.isActiveCamera,
        value: () => { obj.dispatchEvent({ type: 'activateMain', ui: true, camera: undefined }); config.uiRefresh?.('postFrame', true); },
      },
      {
        type: 'checkbox', label: 'Auto LookAt Target',
        getValue: () => obj.userData.autoLookAtTarget ?? false,
        setValue: (val) => { obj.userData.autoLookAtTarget = val; config.uiRefresh?.('postFrame', true); },
      },
    );
  }

  obj.uiConfig = config;
  return config;
}

function makeHierarchyUi(obj, root) {
  const select = () => (root || obj).dispatchEvent({ type: 'select', ui: true, value: obj });
  return obj.children.length === 0
    ? { type: 'button', label: `Select ${obj.name || 'unnamed'}`, value: select }
    : {
      type: 'folder', label: `Select ${obj.name || 'unnamed'}`,
      children: obj.children.map((child) => makeHierarchyUi(child, root || obj)),
      value: select, onExpand: select,
    };
}

function makeGeometryUiConfig(geometry) {
  return {
    label: 'Geometry', type: 'folder',
    children: [
      { type: 'input', property: [geometry, 'uuid'], disabled: true },
      { type: 'input', property: [geometry, 'name'] },
      { type: 'button', label: 'Center Geometry', value: () => geometry.center() },
      {
        type: 'button', label: 'Center Geometry (keep position)',
        value: () => {
          const offset = new Vector3();
          geometry.center(offset);
          offset.negate();
          for (const mesh of geometry.userData.__appliedMeshes) {
            mesh.updateMatrix();
            mesh.position.copy(offset).applyMatrix4(mesh.matrix);
            mesh.setDirty?.();
          }
        },
      },
      { type: 'button', label: 'Compute vertex normals', value: () => geometry.computeVertexNormals() },
      { type: 'button', label: 'Compute vertex tangents', value: () => geometry.computeTangents() },
      { type: 'button', label: 'Normalize normals', value: () => geometry.normalizeNormals() },
      {
        type: 'button', label: 'Convert to indexed', hidden: () => !!geometry.index,
        value: () => { const tol = parseFloat(prompt('Tolerance', '-1') ?? '-1'); toIndexedGeometry(geometry, tol); },
      },
      {
        type: 'button', label: 'Convert to non-indexed', hidden: () => !geometry.index,
        value: () => geometry.index && geometry.toNonIndexed(),
      },
      {
        type: 'button', label: 'Create uv1 from uv',
        value: () => {
          if (geometry.hasAttribute('uv1') && !confirm('uv1 already exists, replace with uv data?')) return;
          geometry.setAttribute('uv1', geometry.getAttribute('uv'));
        },
      },
      {
        type: 'button', label: 'Remove vertex color attribute',
        hidden: () => !geometry.hasAttribute('color'),
        value: () => geometry.hasAttribute('color') && confirm('Remove color attribute?') && geometry.deleteAttribute('color'),
      },
      {
        type: 'button', label: 'Auto GPU Instances',
        hidden: () => !geometry.userData.__appliedMeshes || geometry.userData.__appliedMeshes.size < 2,
        value: () => autoGPUInstanceMeshes(geometry),
      },
      {
        type: 'input', label: 'Mesh count',
        get value() { return geometry.userData?.__appliedMeshes?.size ?? 0; },
        set value(_) {},
        disabled: true,
      },
    ],
  };
}
