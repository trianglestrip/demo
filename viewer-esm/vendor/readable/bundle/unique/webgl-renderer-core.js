/**
 * @layer unique
 * @file webgl-renderer-core.js
 * @size 29600 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let BaseRenderer = class extends H {
  get composer() {
    return this._composer
  }
  get passes() {
    return this._passes
  }
  get isWebGL2() {
    return this._isWebGL2
  }
  get composerTarget() {
    return this._composerTarget
  }
  get renderSize() {
    return this._renderSize
  }
  get displayCanvasScaling() {
    return this._displayCanvasScaling
  }
  set displayCanvasScaling(e) {
    e !== this._displayCanvasScaling && (this._displayCanvasScaling = e, this.setSize(void 0,
      void 0, !0))
  }
  get frameCount() {
    return this._frameCount
  }
  get totalFrameCount() {
    return this._totalFrameCount
  }
  set pipeline(e) {
    this._pipeline = e, this._passesNeedsUpdate = !0
  }
  get pipeline() {
    return this._pipeline
  }
  refreshPipeline() {
    var e, t, r;
    const n = this._passes,
      i = [],
      o = {};
    for (const i of n) {
      if (!1 === i.enabled) continue;
      const n = {
        after: null !== (e = i.after) && void 0 !== e ? e : [],
        before: null !== (t = i.before) && void 0 !== t ? t : [],
        dependencies: new Set(null !== (r = i.required) && void 0 !== r ? r : [])
      };
      o[i.passId] = n
    }
    for (const [e, t] of Object.entries(o)) {
      const r = new Set([...t.after, ...t.before]);
      t.dependencies.forEach((e => r.has(e) && r.delete(e))), r.forEach((r => {
        const n = o[r];
        if (n) {
          if (n.dependencies.has(e)) throw console.error("cyclic", e, r),
            "Cyclic dependency";
          t.dependencies.add(r)
        }
      }))
    }
    for (;;) {
      let e = !1;
      const t = [...Object.entries(o)];
      for (const [r, s] of t)
        if (!i.includes(r) && He(i, s.dependencies.values())) {
          const t = Math.max(-1, ...s.after.map((e => i.indexOf(e)))),
            a = Math.min(i.length, ...s.before.map((e => {
              const t = i.indexOf(e);
              return t < 0 ? i.length : t
            })));
          if (t >= a) throw console.error(s, n, i, t, a), "Not possible";
          i.splice(s.after.length > 0 ? t + 1 : a, 0, r), e = !0, delete o[r]
        } if (Object.keys(o).length < 1) break;
      if (!e) throw console.error(t, o, i), "Not possible 2"
    }
    return this.pipeline = i, this.pipeline
  }
  get context() {
    return this._context
  }
  get rendererObject() {
    return this._renderer
  }
  _animationLoop(e, t) {
    const r = e - this._lastTime;
    this._lastTime = e, this.frameWaitTime -= r, this.frameWaitTime > 0 || (this.frameWaitTime =
      0, this.dispatchEvent({
        type: "animationLoop",
        deltaTime: r,
        time: e,
        renderer: this,
        xrFrame: t
      }))
  }
  get clock() {
    return this._composer.clock
  }
  registerPass(e, t = !0) {
    var r;
    if (t)
      for (const t of [...this._passes]) e.passId === t.passId && this.unregisterPass(t);
    this._passes.push(e), null === (r = e.onRegister) || void 0 === r || r.call(e, this), this
      ._passesNeedsUpdate = !0, this._updated()
  }
  unregisterPass(e) {
    var t;
    const r = this._passes.indexOf(e);
    r >= 0 && (null === (t = e.onUnregister) || void 0 === t || t.call(e, this), this._passes
      .splice(r, 1), this._passesNeedsUpdate = !0, this._updated())
  }
  constructor({
    animationLoop: e,
    canvas: t,
    alpha: r = !0,
    targetOptions: n,
    maxHDRIntensity: i
  }) {
    super(), this._isWebGL2 = !1, this._trackedTargets = [], this.dirty = !0, this._lastTime = 0,
      this.frameWaitTime = 0, this._passes = [], this._pipeline = [], this._passesNeedsUpdate = !
      0, this._displayCanvasScaling = 1, this._renderSize = new three_module.Vector2 /* I9Y */(512, 512), this
      ._frameCount = 0, this.defaultRenderToScreen = !0, this._tempTargets = {}, this
      .maxTempPerKey = 5, this._totalFrameCount = 0, this.stableNoise = !1, this._animationLoop =
      this._animationLoop.bind(this), this._processNewTarget = this._processNewTarget.bind(this),
      this._processNewTempTarget = this._processNewTempTarget.bind(this), this.trackTarget = this
      .trackTarget.bind(this), this.disposeTarget = this.disposeTarget.bind(this), this
      .createTarget = this.createTarget.bind(this), this.createTargetCustom = this
      .createTargetCustom.bind(this), this.maxHDRIntensity = i || 120, this._renderer =
      new three_module.WebGLRenderer /* JeP */({
        canvas: t,
        antialias: !1,
        alpha: r,
        premultipliedAlpha: !0,
        preserveDrawingBuffer: !0,
        powerPreference: "high-performance"
      }), this._renderer.baseRenderer = this, this._renderer.setAnimationLoop(this
      ._animationLoop), this._context = this._renderer.getContext(), this._isWebGL2 = this
      ._renderer.capabilities.isWebGL2, this._isWebGL2 || console.error(
        "WebGi BaseRenderer: WebGL1 is not supported anymore. Some features may not work"), this
      ._renderer.onContextLost = e => {
        this.dispatchEvent({
          type: "contextLost",
          event: e
        })
      }, this._renderer.onContextRestore = () => {
        this.dispatchEvent({
          type: "contextRestored"
        })
      }, this._renderSize = new three_module.Vector2 /* I9Y */(t.clientWidth, t.clientHeight), this._renderer
      .setSize(this._renderSize.width, this._renderSize.height, !1), this._renderer.setPixelRatio(
        this._displayCanvasScaling), this._renderer.toneMapping = three_module.NoBlending /* y_p */, this._renderer
      .toneMappingExposure = 1, this._renderer.outputColorSpace = three_module.NoColorSpace /* jf0 */, this._renderer
      .shadowMap.enabled = !0, this._renderer.shadowMap.type = three_module.PCFShadowMap /* QP0 */, this._renderer
      .shadowMap.autoUpdate = !1, this.resetShadows(), this._composerTarget = this.createTarget(n,
        !1), this._composerTarget.texture.name = "EffectComposer.rt1", this._composer =
      new EffectComposer2(this._renderer, this._composerTarget), e && this.addEventListener(
        "animationLoop", e)
  }
  setSize(e, t, r = !1) {
    !r && (e ? Math.abs(e - this._renderSize.width) : 0) + (t ? Math.abs(t - this._renderSize
      .height) : 0) < .1 || (e && (this._renderSize.width = e), t && (this._renderSize.height =
      t), this.rendererObject.xr.enabled && this.rendererObject.xr.isPresenting || (this
      ._renderer.setSize(this._renderSize.width, this._renderSize.height, !1), this._renderer
      .setPixelRatio(this._displayCanvasScaling)), this._composer.setPixelRatio(this
      ._displayCanvasScaling, !1), this._composer.setSize(this._renderSize.width, this
      ._renderSize.height), this._trackedTargets.forEach((e => {
      const t = e,
        r = t.sizeMultiplier;
      if (r) {
        const e = this._renderSize.clone().multiplyScalar(this._displayCanvasScaling * r);
        t.setSize(Math.floor(e.width), Math.floor(e.height))
      }
    })), this.dispatchEvent({
      type: "resize"
    }), this._updated(), this.reset())
  }
  blit(e, t, {
    viewport: r,
    material: n,
    shader: i,
    pass: o,
    clear: s = !0
  } = {}) {
    const a = this._composer.copyPass,
      {
        renderToScreen: l,
        material: c,
        uniforms: u,
        clear: d
      } = a;
    n && (a.material = n);
    const p = this._renderer.getViewport(new three_module.Vector4 /* IUQ */),
      h = this._renderer.autoClear,
      m = this._renderer.getRenderTarget();
    r && this._renderer.setViewport((new three_module.Vector4 /* IUQ */).fromArray(r)), this._renderer
      .autoClear = !1, a.uniforms = a.material.uniforms, a.renderToScreen = !1, a.clear = s,
      setThreeRendererMode(this._renderer, {
        sceneRender: !0,
        opaqueRender: !0,
        shadowMapRender: !1,
        backgroundRender: !1,
        transparentRender: !0,
        transmissionRender: !1
      }, (() => {
        a.render(this._renderer, null != t ? t : null, {
          texture: e
        }, 0, !1)
      })), a.renderToScreen = l, a.clear = d, a.material = c, a.uniforms = u, this._renderer
      .autoClear = h, r && this._renderer.setViewport(p), this._renderer.setRenderTarget(m)
  }
  clearColor({
    r: e,
    g: t,
    b: r,
    a: n,
    target: i,
    depth: o = !0,
    stencil: s = !0
  }) {
    var a;
    const l = this._renderer.getClearColor(new three_module.Color /* Q1f */),
      c = this._renderer.getClearAlpha();
    this._renderer.setClearColor(new three_module.Color /* Q1f */(null != e ? e : l.r, null != t ? t : l.g,
      null != r ? r : l.b), null != n ? n : c);
    const u = this._renderer.getRenderTarget(),
      d = this._renderer.getActiveCubeFace(),
      p = this._renderer.getActiveMipmapLevel();
    i && "function" == typeof i.clear ? i.clear(this._renderer, !0, o, s) : (this._renderer
      .setRenderTarget(null !== (a = i) && void 0 !== a ? a : null), this._renderer.clear(!0, o,
        s)), this._renderer.setRenderTarget(u, d, p), this._renderer.setClearColor(l, c)
  }
  renderScene(e) {
    const t = e.activeCamera;
    t && this._renderer.render(e.modelObject, t.cameraObject)
  }
  _updated() {
    this.dispatchEvent({
      type: "update"
    })
  }
  render(e) {
    var t;
    this._passesNeedsUpdate && this.refreshPasses();
    for (const e of this._passes) e.passObject.enabled && (null === (t = e.update) || void 0 ===
      t || t.call(e));
    e = null != e ? e : this.defaultRenderToScreen, this._composer.renderToScreen = e, this
      ._composer.render(), this._composer.renderToScreen = !0, e && (this._frameCount += 1, this
        ._totalFrameCount += 1), this.dirty = !1
  }
  updateDirty() {
    this.dirty = this.dirty || this._passes.findIndex((e => e.dirty)) >= 0
  }
  reset() {
    this._frameCount = 0, this.dirty = !0
  }
  resetShadows() {
    this._renderer.shadowMap.needsUpdate = !0
  }
  refreshPasses() {
    if (!this._passesNeedsUpdate) return;
    this._passesNeedsUpdate = !1;
    const e = [];
    for (const t of this._pipeline) {
      const r = this._passes.find((e => e.passId === t));
      r ? e.push(r.passObject) : console.warn("WebGi BaseRenderer: Unable to find pass: ", t)
    } [...this._composer.passes].forEach((e => this._composer.removePass(e))), e.forEach((e =>
      this._composer.addPass(e))), this._updated()
  }
  dispose() {
    this._trackedTargets.forEach((e => e.dispose())), this._trackedTargets = [], this._renderer
      .dispose()
  }
  trackTarget(e) {
    this._trackedTargets.push(e)
  }
  removeTrackedTarget(e) {
    const t = this._trackedTargets.indexOf(e);
    t >= 0 && this._trackedTargets.splice(t, 1)
  }
  createTarget({
    sizeMultiplier: e,
    samples: t = 0,
    colorSpace: r = three_module.NoColorSpace /* jf0 */,
    type: n = three_module.UnsignedByteType /* OUM */,
    format: i = three_module.RGBAFormat /* GWd */,
    depthBuffer: o = !0,
    depthTexture: s = !1,
    depthTextureType: a = three_module.UnsignedIntType /* bkx */,
    depthTextureFormat: l = three_module.DepthFormat /* zdS */,
    size: c,
    textureCount: u = 1,
    ...d
  } = {}, p = !0) {
    this.isWebGL2 || (t = 0), void 0 !== e && void 0 !== c && console.error(
        "Both sizeMultiplier and size are defined. sizeMultiplier will be ignored."), (c = c ||
        this._renderSize.clone().multiplyScalar(this._displayCanvasScaling * (e = e || 1)))
      .width = Math.floor(c.width), c.height = Math.floor(c.height);
    const h = s ? new three_module.DepthTexture /* VCu */(c.width, c.height, a) : null;
    h && (h.format = l);
    const m = this.createTargetCustom(u > 1 ? {
      width: c.width,
      height: c.height,
      count: u
    } : c, {
      samples: t,
      colorSpace: r,
      type: n,
      format: i,
      depthBuffer: o,
      depthTexture: h
    }, u > 1 ? three_module.WebGLMultipleRenderTargets /* AT1 */ : three_module.WebGLRenderTarget /* nWS */);
    return this._processNewTarget(m, e, p), this._setTargetOptions(m, d), m
  }
  _processNewTarget(e, t, r) {
    return void 0 !== t && (e.sizeMultiplier = t), r && this.trackTarget(e), e
  }
  disposeTarget(e) {
    if (e) {
      if (e.isTemporary) return this.releaseTempTarget(e);
      this.removeTrackedTarget(e), e.dispose()
    }
  }
  createTargetCustom({
    width: e,
    height: t,
    count: r
  }, n = {}, i) {
    var o;
    const s = this._processNewTarget,
      a = this.renderTargetToDataUrl.bind(this);
    this.renderTargetToBuffer.bind(this);
    let l = [e, t];
    if (r && r > 1 && l.push(r), (null == i ? void 0 : i.prototype) === three_module.WebGLCubeRenderTarget /* o6l */
      .prototype) {
      if (e !== t) throw "Width and height of cube render target must be equal";
      l = [e]
    }
    n = {
      format: three_module.RGBAFormat /* GWd */,
      minFilter: three_module.LinearFilter /* k6q */,
      magFilter: three_module.LinearFilter /* k6q */,
      generateMipmaps: !1,
      type: three_module.UnsignedByteType /* OUM */,
      colorSpace: three_module.NoColorSpace /* jf0 */,
      ...n
    };
    const c = [this, ...l, n];
    return new class extends(null !== (o = i) && void 0 !== o ? o : three_module.WebGLRenderTarget /* nWS */) {
      constructor(e, ...t) {
        super(...t), this.renderer = e, this.assetType = "renderTarget", this.name =
          "RenderTarget", Array.isArray(this.texture) ? this.texture.forEach((e => {
            e.__target = this, e.userData || (e.userData = {}), e.colorSpace = n
              .colorSpace, e.toJSON = () => (console.warn(
                "WebGi RenderTarget: Multiple render target texture.toJSON not supported yet."
                ), {})
          })) : (this.texture.userData || (this.texture.userData = {}), this.texture
            .__toJSON = this.texture.toJSON, this.texture.__target = this, this.texture
            .toJSON = function(e) {
              console.warn(
                "WebGi RenderTarget: Render target texture.toJSON might be buggy."), this
                .source.data.url = a(this.__target, "image/png", 90);
              const t = this.__toJSON.call(this, e);
              return delete this.source.data.url, t.isRenderTargetTexture = !0, t
            })
      }
      setSize(e, t, r) {
        super.setSize(Math.floor(e), Math.floor(t), r)
      }
      clone(e = !0) {
        if (this.isTemporary) throw "Cloning temporary render targets not supported";
        if (Array.isArray(this.texture))
      throw "Cloning multiple render targets not supported";
        const t = super.clone();
        return t.texture.isRenderTargetTexture = !0, s(t, this.sizeMultiplier || 1, e)
      }
    }(...c)
  }
  getTempTarget(e = {}) {
    var t;
    const r = createRenderTargetKey(e);
    let n;
    return (null === (t = this._tempTargets[r]) || void 0 === t ? void 0 : t.length) && (n = this
      ._tempTargets[r].pop()), n ? this._setTargetOptions(n, e) : (n = this.createTarget(e),
      this._processNewTempTarget(n, r)), n
  }
  _processNewTempTarget(e, t) {
    return e.isTemporary = !0, e.targetKey = t, void 0 === this._tempTargets[t] && (this
      ._tempTargets[t] = []), e
  }
  releaseTempTarget(e) {
    const t = e.targetKey;
    if (!t || !e.isTemporary) throw "Not a temp target";
    this._tempTargets[t].length > this.maxTempPerKey ? (this.removeTrackedTarget(e), e
    .dispose()) : this._tempTargets[t].push(e)
  }
  updateShaderProperties(e) {
    return this.stableNoise ? e.uniforms.frameCount ? e.uniforms.frameCount.value = this
      ._totalFrameCount : console.warn("WebGi BaseRenderer: no uniform: frameCount") : e.uniforms
      .frameCount ? e.uniforms.frameCount.value = this.frameCount : console.warn(
        "WebGi BaseRenderer:  no uniform: frameCount"), e.uniforms.frameCount2 && (e.uniforms
        .frameCount2.value = this.frameCount), this
  }
  _setTargetOptions(e, t) {
    var r, n, i;
    e.texture.minFilter = null !== (r = t.minFilter) && void 0 !== r ? r : three_module.LinearFilter /* k6q */, e
      .texture.magFilter = null !== (n = t.magFilter) && void 0 !== n ? n : three_module.LinearFilter /* k6q */, e
      .texture.generateMipmaps = null !== (i = t.generateMipmaps) && void 0 !== i && i, e.texture
      .generateMipmaps && e.texture.minFilter === three_module.LinearFilter /* k6q */ && (e.texture.minFilter =
        three_module.LinearMipmapLinearFilter /* NZq */), e.texture.generateMipmaps || e.texture.minFilter !== three_module
      .NZq || (e.texture.minFilter = three_module.LinearFilter /* k6q */)
  }
  renderTargetToDataUrl(e, t = "image/png", r = 90, n = 0) {
    const i = document.createElement("canvas");
    i.width = e.width, i.height = e.height;
    const o = i.getContext("2d");
    if (!o) throw new Error("Unable to get 2d context");
    const s = Array.isArray(e.texture) ? e.texture[n] : e.texture,
      a = o.createImageData(e.width, e.height, {
        colorSpace: ["display-p3", "srgb"].includes(s.colorSpace) ? s.colorSpace : void 0
      });
    if (s.type === three_module.HalfFloatType /* ix0 */) {
      const t = new Uint16Array(e.width * e.height * 4);
      this._renderer.readRenderTargetPixels(e, 0, 0, e.width, e.height, t, void 0, n),
        textureDataToImageData({
          data: t,
          width: e.width,
          height: e.height
        }, s.colorSpace, a)
    } else if (s.type === three_module.FloatType /* RQf */) {
      const t = new Float32Array(e.width * e.height * 4);
      this._renderer.readRenderTargetPixels(e, 0, 0, e.width, e.height, t, void 0, n),
        textureDataToImageData({
          data: t,
          width: e.width,
          height: e.height
        }, s.colorSpace, a)
    } else this._renderer.readRenderTargetPixels(e, 0, 0, e.width, e.height, a.data, void 0, n);
    o.putImageData(a, 0, 0);
    const l = i.toDataURL(t, r);
    return i.remove(), l
  }
  renderTargetToBuffer(e, t = 0) {
    const r = (Array.isArray(e.texture) ? e.texture[t] : e.texture).type === three_module.HalfFloatType /* ix0 */ ?
      new Uint16Array(e.width * e.height * 4) : new Uint8Array(e.width * e.height * 4);
    return this._renderer.readRenderTargetPixels(e, 0, 0, e.width, e.height, r, void 0, t), r
  }
  get useLegacyLights() {
    return this.rendererObject.useLegacyLights
  }
  set useLegacyLights(e) {
    this.rendererObject.useLegacyLights = e, this._updated(), this.resetShadows()
  }
  get useTotalFrameCount() {
    return console.warn(
        "WebGi BaseRenderer: useTotalFrameCount is deprecated, use stableNoise instead"), this
      .stableNoise
  }
  set useTotalFrameCount(e) {
    console.warn("WebGi BaseRenderer: useTotalFrameCount is deprecated, use stableNoise instead"),
      this.stableNoise = e
  }
  get renderScale() {
    return this.displayCanvasScaling
  }
  set renderScale(e) {
    this.displayCanvasScaling = e
  }
};

function createRenderTargetKey(e = {}) {
  var t, r;
  return [e.sizeMultiplier, e.samples, e.colorSpace, e.type, e.format, e.depthBuffer, e
    .depthTexture, null === (t = e.size) || void 0 === t ? void 0 : t.width, null === (r = e
    .size) || void 0 === r ? void 0 : r.height
  ].join(";")
}

function autoGPUInstanceMeshes(e) {
  var t, r, n, i, o, s, a, l;
  if (!e.isMaterial && !e.isBufferGeometry) return;
  const c = Array.from(e.userData.__appliedMeshes).filter((e => !e.isInstancedMesh && !!e.parent &&
    0 === e.children.length && !Array.isArray(e.material)));
  if (c.length < 2) return;
  const u = e => {
      var t;
      return e.parent.uuid + "_" + e.geometry.uuid + "_" + (null === (t = e.material) || void 0 ===
        t ? void 0 : t.uuid)
    },
    d = new Map;
  for (const e of c) {
    const t = u(e);
    d.has(t) || d.set(t, []), d.get(t).push(e), e.updateMatrix()
  }
  const p = d.keys();
  for (const e of p) {
    const c = d.get(e),
      u = c[0];
    if (!u) continue;
    if (c.length < 2) continue;
    const p = new three_module.InstancedMesh /* ZLX */(u.geometry, u.material, c.length),
      h = u.userData;
    u.userData = {}, p.copy(u), copyObject3DUserData(p.userData, h);
    const m = u.parent;
    p.position.set(0, 0, 0), p.rotation.set(0, 0, 0), p.scale.set(1, 1, 1), p.updateMatrix();
    const _ = new Float32Array(3 * p.count),
      f = new Float32Array(4 * p.count),
      g = new Float32Array(3 * p.count);
    for (let e = 0; e < c.length; e++) {
      const a = c[e],
        l = a.matrix;
      l.determinant() < 0 && (l.elements[0] *= -1, l.elements[1] *= -1, l.elements[2] *= -1), p
        .setMatrixAt(e, l), a.position.toArray(_, 3 * e), a.quaternion.toArray(f, 4 * e), a.scale
        .toArray(g, 3 * e), a.removeFromParent(), null === (n = null === (r = null === (t = a
            .material) || void 0 === t ? void 0 : t.userData) || void 0 === r ? void 0 : r
          .__appliedMeshes) || void 0 === n || n.delete(a), null === (s = null === (o = null === (
            i = a.geometry) || void 0 === i ? void 0 : i.userData) || void 0 === o ? void 0 : o
          .__appliedMeshes) || void 0 === s || s.delete(a)
    }
    null === (l = null === (a = p.material.userData) || void 0 === a ? void 0 : a
      .__appliedMeshes) || void 0 === l || l.add(p), p.geometry.userData.__appliedMeshes.add(p), p
      .sourceTrs = {
        TRANSLATION: new three_module.BufferAttribute /* THS */(_, 3),
        ROTATION: new three_module.BufferAttribute /* THS */(f, 4),
        SCALE: new three_module.BufferAttribute /* THS */(g, 3)
      }, p.instanceMatrix.needsUpdate = !0, m.add(p), m.setDirty(), console.log(
        "autoGPUInstanceMeshes", e, c.length, u, p)
  }
}

function makeObject3DUiConfig(e, t) {
  if (e.uiConfig) return e.uiConfig;
  const r = {
      type: "folder",
      label: () => e.name || "unnamed",
      expanded: !0,
      limitedUi: !0,
      children: [{
        type: "checkbox",
        label: "Visible",
        property: [e, "visible"],
        limitedUi: !0
      }, {
        type: "button",
        label: "Pick/Focus",
        value: () => {
          e.dispatchEvent({
            type: "select",
            ui: !0,
            value: e,
            focusCamera: !0
          })
        }
      }, {
        type: "button",
        label: "Pick Parent",
        hidden: () => !e.parent,
        value: () => {
          const t = e.parent;
          t && t.dispatchEvent({
            type: "select",
            ui: !0,
            value: t
          })
        }
      }, {
        type: "input",
        label: "Name",
        property: [e, "name"],
        onChange: t => {
          var r;
          t.last && (null === (r = e.setDirty) || void 0 === r || r.call(e, {
            sceneUpdate: !0,
            refreshUi: !0
          }))
        }
      }, {
        type: "checkbox",
        label: "Casts Shadow",
        hidden: () => !e.isMesh,
        property: [e, "castShadow"]
      }, {
        type: "checkbox",
        label: "Receive Shadow",
        hidden: () => !e.isMesh,
        property: [e, "receiveShadow"]
      }, {
        type: "checkbox",
        label: "Frustum culled",
        property: [e, "frustumCulled"]
      }, {
        type: "vec3",
        label: "Position",
        property: [e, "position"],
        limitedUi: !0
      }, {
        type: "vec3",
        label: "Rotation",
        property: [e, "rotation"],
        limitedUi: !0
      }, {
        type: "vec3",
        label: "Scale",
        property: [e, "scale"]
      }, {
        type: "input",
        label: "Render Order",
        property: [e, "renderOrder"]
      }, {
        type: "button",
        label: "Auto Scale",
        prompt: ["Auto Scale Radius: Object will be scaled to the given radius", e.userData
          .autoScaleRadius || "2", !0
        ],
        value: t => {
          if (!t) return;
          const r = parseFloat(t);
          return Math.abs(r) > 0 ? (autoScaleObject3D(e, r), () => autoScaleObject3D(e, r,
            void 0, !0)) : void 0
        }
      }, {
        type: "button",
        label: "Auto Center",
        value: () => {
          if (confirm(
              "Auto Center: Object will be centered, are you sure you want to proceed?"))
            return autoCenterObject3D(e), () => autoCenterObject3D(e, !0)
        }
      }, {
        type: "button",
        label: "Pivot to Node Center",
        value: () => {
          if (confirm(
              "Pivot to Center: Adjust the pivot to bounding box center. The object will rotate around the new pivot, are you sure you want to proceed?"
              )) return pivotToBBoxCenter(e)
        }
      }, {
        type: "folder",
        label: "Rotate model",
        children: ["X +", "X -", "Y +", "Y -", "Z +", "Z -"].map((t => ({
          type: "button",
          label: "Rotate " + t + "90",
          value: () => {
            var r;
            e.rotateOnAxis(new three_module.Vector3 /* Pq0 */(t.includes("X") ? 1 : 0, t.includes(
              "Y") ? 1 : 0, t.includes("Z") ? 1 : 0), Math.PI / 2 * (t.includes(
              "-") ? -1 : 1)), null === (r = e.setDirty) || void 0 === r || r.call(
              e, {
                sceneUpdate: !0,
                refreshUi: !1
              })
          }
        })))
      }, void 0 !== e.userData.license ? {
        type: "input",
        label: "License/Credits",
        property: [e.userData, "license"],
        limitedUi: !0
      } : {}]
    },
    n = e;
  if ((null == n ? void 0 : n.isMesh) && !1 !== t) {
    const t = [() => {
      const t = Object.entries(n.morphTargetDictionary || {});
      return t.length ? {
        label: "Morph Targets",
        type: "folder",
        children: t.map((([t, r]) => ({
          type: "slider",
          label: t,
          bounds: [0, 1],
          stepSize: 1e-4,
          property: [n.morphTargetInfluences, r],
          onChange: t => {
            var r;
            null === (r = e.setDirty) || void 0 === r || r.call(e, {
              sceneUpdate: t.last,
              frameFade: !1,
              refreshUi: !1
            })
          }
        })))
      } : void 0
    }, () => {
      var e;
      return null === (e = n.geometry) || void 0 === e ? void 0 : e.uiConfig
    }, () => {
      var e;
      return Array.isArray(n.material) ? n.material.length < 1 ? void 0 : {
        label: "Materials",
        type: "folder",
        children: n.material.map((e => null == e ? void 0 : e.uiConfig)).filter((e => e))
      } : null === (e = n.material) || void 0 === e ? void 0 : e.uiConfig
    }];
    r.children.push(...t)
  }
  if (null == e ? void 0 : e.isCamera) {
    const t = [{
      type: "button",
      label: "Set View",
      value: () => {
        var t;
        e.dispatchEvent({
          type: "setView",
          ui: !0,
          camera: e
        }), null === (t = r.uiRefresh) || void 0 === t || t.call(r, "postFrame", !0)
      }
    }, {
      type: "button",
      label: "Activate main",
      hidden: () => {
        var t;
        return null === (t = e.userData.iCamera) || void 0 === t ? void 0 : t.isActiveCamera
      },
      value: () => {
        var t;
        e.dispatchEvent({
          type: "activateMain",
          ui: !0,
          camera: e
        }), null === (t = r.uiRefresh) || void 0 === t || t.call(r, "postFrame", !0)
      }
    }, {
      type: "button",
      label: "Deactivate main",
      hidden: () => {
        var t;
        return !(null === (t = e.userData.iCamera) || void 0 === t ? void 0 : t
          .isActiveCamera)
      },
      value: () => {
        var t;
        e.dispatchEvent({
          type: "activateMain",
          ui: !0,
          camera: void 0
        }), null === (t = r.uiRefresh) || void 0 === t || t.call(r, "postFrame", !0)
      }
    }, {
      type: "checkbox",
      label: "Auto LookAt Target",
      getValue: () => {
        var t;
        return null !== (t = e.userData.autoLookAtTarget) && void 0 !== t && t
      },
      setValue: t => {
        var n;
        e.userData.autoLookAtTarget = t, null === (n = r.uiRefresh) || void 0 === n || n.call(
          r, "postFrame", !0)
      }
    }];
    r.children.push(...t)
  }
  return e.uiConfig = r, r
}

function makeHierarchyUi(e, t) {
  const r = () => (t || e).dispatchEvent({
    type: "select",
    ui: !0,
    value: e
  });
  return 0 === e.children.length ? {
    type: "button",
    label: "Select " + (e.name || "unnamed"),
    value: r
  } : {
    type: "folder",
    label: "Select " + (e.name || "unnamed"),
    children: e.children.map((r => makeHierarchyUi(r, t || e))),
    value: r,
    onExpand: r
  }
}

function makeGeometryUiConfig(e) {
  return {
    label: "Geometry",
    type: "folder",
    children: [{
      type: "input",
      property: [e, "uuid"],
      disabled: !0
    }, {
      type: "input",
      property: [e, "name"]
    }, {
      type: "button",
      label: "Center Geometry",
      value: () => {
        e.center()
      }
    }, {
      type: "button",
      label: "Center Geometry (keep position)",
      value: () => {
        const t = new three_module.Vector3 /* Pq0 */;
        e.center(t), t.negate();
        const r = e.userData.__appliedMeshes;
        for (const e of r) e.updateMatrix(), e.position.copy(t).applyMatrix4(e.matrix), e
          .setDirty && e.setDirty()
      }
    }, {
      type: "button",
      label: "Compute vertex normals",
      value: () => {
        e.computeVertexNormals()
      }
    }, {
      type: "button",
      label: "Compute vertex tangents",
      value: () => {
        e.computeTangents()
      }
    }, {
      type: "button",
      label: "Normalize normals",
      value: () => {
        e.normalizeNormals()
      }
    }, {
      type: "button",
      label: "Convert to indexed",
      hidden: () => !!e.index,
      value: () => {
        var t;
        if (e.attributes.index) return;
        const r = parseFloat(null !== (t = prompt("Tolerance", "-1")) && void 0 !== t ? t :
          "-1");
        toIndexedGeometry(e, r)
      }
    }, {
      type: "button",
      label: "Convert to non-indexed",
      hidden: () => !e.index,
      value: () => {
        e.attributes.index && e.toNonIndexed()
      }
    }, {
      type: "button",
      label: "Create uv1 from uv",
      value: () => {
        e.hasAttribute("uv1") && !confirm("uv1 already exists, replace with uv data?") || e
          .setAttribute("uv1", e.getAttribute("uv"))
      }
    }, {
      type: "button",
      label: "Remove vertex color attribute",
      hidden: () => !e.hasAttribute("color"),
      value: () => {
        e.hasAttribute("color") ? confirm("Remove color attribute?") && e.deleteAttribute(
          "color") : prompt("No color attribute found")
      }
    }, {
      type: "button",
      label: "Auto GPU Instances",
      hidden: () => !e.userData.__appliedMeshes || e.userData.__appliedMeshes.size < 2,
      value: () => {
        autoGPUInstanceMeshes(e)
      }
    }, {
      type: "input",
      label: "Mesh count",
      get value() {
        var t, r, n;
        return null !== (n = null === (r = null === (t = e.userData) || void 0 === t ?
            void 0 : t.__appliedMeshes) || void 0 === r ? void 0 : r.size) && void 0 !== n ?
          n : 0
      },
      set value(e) {},
      disabled: !0
    }]
  }
}

function setupIModel(e, t, r) {
  var n;
  if (!e) return void console.warn("WebGi: setupIModel: object is undefined");
  if (e.__disposed && (console.warn(
        "WebGi: re-init/re-add disposed object, things might not work as intended", e), delete e
      .__disposed), e.userData || (e.userData = {}), e.userData.__iModelSetup && e.modelObject)
    return e;
  e.userData.__iModelSetup = !0;
  let i = [];
  i.push((() => {
      [...e.children].forEach((t => {
        var r;
        null === (r = null == t ? void 0 : t.dispose) || void 0 === r || r.call(t), e.add(
          t)
      })), e.parent && e.removeFromParent()
    })), e.isLight && !e.assetType ? (e.assetType = "light", e.lightObject = e) : e.isCamera ? (e
      .assetType = "camera", e.cameraObject = e) : e.assetType || (e.assetType = "model"), e
    .modelObject || (e.modelObject = e), e.setDirty || (e.setDirty = (t = {}) => {
      e.dispatchEvent({
        ...t,
        type: "objectUpdate",
        object: e
      })
    }, e.userData.setDirty && console.warn("WebGi: userData.setDirty already defined", e.userData
      .setDirty, e), e.userData.setDirty = t => {
      var r;
      console.warn("WebGi: userData.setDirty is deprecated, use setDirty directly"), null === (r =
        e.setDirty) || void 0 === r || r.call(e, t)
    }), e.addEventListener("added", (t => {
      var r, n, i;
      const o = null !== (n = null === (r = e.parent) || void 0 === r ? void 0 : r.userData
        .parentRoot) && void 0 !== n ? n : e.parent;
      o !== e.userData.parentRoot && e.traverse((e => {
        e.userData.parentRoot = o
      })), null === (i = e.setDirty) || void 0 === i || i.call(e, {
        change: "addedToParent"
      })
    })), e.addEventListener("removed", (() => {
      var t;
      null === (t = e.setDirty) || void 0 === t || t.call(e, {
        change: "removedFromParent"
      }), void 0 !== e.userData.parentRoot && e.traverse((e => {
        e.userData.parentRoot = void 0
      }))
    })), i.push((() => {}));
  const o = e.dispose;
  e.dispose = () => {
      e.dispatchEvent({
        type: "dispose"
      }), null == o || o.call(e)
    }, e.userData.dispose && console.warn("WebGi: userData.dispose already defined"), e.userData
    .dispose = () => {
      var t;
      console.warn("WebGi: userData.dispose is deprecated, use dispose directly"), null === (t = e
        .dispose) || void 0 === t || t.call(e)
    };
  const s = e;
  !s.isMesh && !s.isLine || s.userData.__meshSetup || (s.userData.__meshSetup = !0, s.setMaterial ||
      (s.setMaterial = e => setMeshMaterial(s, e)), s.setGeometry || (s.setGeometry = (e, t = !1) =>
        setMeshGeometry(s, e, t), s.setGeometry(s.geometry, !0)), e.userData.setMaterial && console
      .warn("WebGi: userData.setMaterial already defined"), e.userData.setMaterial = t => {
        var r;
        console.warn("WebGi: userData.setMaterial is deprecated, use setMaterial directly"),
          null === (r = e.setMaterial) || void 0 === r || r.call(e, t)
      }, e.userData.setGeometry && console.warn("WebGi: userData.setGeometry already defined"), e
      .userData.setGeometry = (t, ...r) => {
        var n;
        console.warn("WebGi: userData.setGeometry is deprecated, use setGeometry directly"),
          null === (n = e.setGeometry) || void 0 === n || n.call(e, t, ...r)
      }, e.userData.__keepShadowDef || (e.castShadow = !0, e.receiveShadow = !0, e.userData
        .__keepShadowDef = !0), i.push((() => {
        var e, t, r, n;
        const i = (null === (e = s.setMaterial) || void 0 === e ? void 0 : e.call(s, void 0)) ||
          [],
          o = null === (t = s.setGeometry) || void 0 === t ? void 0 : t.call(s, void 0);
        for (const e of i) e && e.userData && !1 !== e.userData.disposeOnIdle && e.dispose();
        o && o.userData && !1 !== o.userData.disposeOnIdle && o.dispose(), null === (r = s
            .setMaterial) || void 0 === r || r.call(s, i), null === (n = s.setGeometry) ||
          void 0 === n || n.call(s, o)
      }))), e.uiConfig || "model" !== e.assetType && "camera" !== e.assetType || (
      makeObject3DUiConfig(e), i.push((() => {}))), e.addEventListener("objectUpdate", (({
      last: t,
      refreshUi: r
    }) => {
      var n, i;
      return !1 !== t && !1 !== r && (null === (i = null === (n = e.uiConfig) || void 0 === n ?
        void 0 : n.uiRefresh) || void 0 === i ? void 0 : i.call(n, "postFrame", !0, 1))
    })), e.userData.__autoParentDispatchEvents ? console.warn(
      "WebGi: object.userData.__autoParentDispatchEvents already set") : (e.userData
      .__autoParentDispatchEvents = e.userData.__autoParentDispatchEvents || ["objectUpdate",
        "materialUpdate", "select", "materialChanged", "textureUpdate"
      ], e.isCamera && e.userData.__autoParentDispatchEvents.push("activateMain", "setView")), t &&
    (e.userData.parentRoot = t);
  const a = e.dispatchEvent;
  e.dispatchEvent = t => {
    var r;
    (null === (r = e.userData.__autoParentDispatchEvents) || void 0 === r ? void 0 : r.includes(t
      .type)) && (t.parentDispatch = !0), t.parentDispatch && (t => {
      var r;
      const n = null !== (r = e.userData.parentRoot) && void 0 !== r ? r : e.parent;
      (null == n ? void 0 : n.modelObject) && n.dispatchEvent(t)
    })(t), a.call(e, t)
  };
  const l = e.clone;
  e.clone = (...t) => {
    const n = e.userData;
    e.userData = {};
    let i = l.call(e, ...t);
    e.userData = n, copyObject3DUserData(i.userData, n);
    const o = e.userData.parentRoot;
    return o && "model" !== o.assetType && console.warn(
        "WebGi: Cloning an object with a parent that is not an IModel is not supported"), i =
      setupIModel(i, o, r), i.userData.cloneParent = e.uuid, i
  };
  const c = e.copy;
  e.copy = (t, ...r) => {
    const n = t.userData;
    t.userData = {};
    const i = c.call(e, t, ...r);
    return t.userData = n, copyObject3DUserData(e.userData, t), i
  };
  const u = e.add;
  return e.add = (...t) => (t.forEach((t => setupIModel(t, e.userData.parentRoot || e, r))), u.call(
      e, ...t)), (e = null !== (n = null == r ? void 0 : r(e)) && void 0 !== n ? n : e)
    .addEventListener("dispose", (() => {
      i.forEach((e => e())), i = []
    })), [...e.children].forEach((t => setupIModel(t, e, r))), e
}

function setMeshMaterial(e, t) {
  var r, n, i, o, s;
  const a = (Array.isArray(t) ? t : [t]).map((e => null == e ? void 0 : e.materialObject)).filter((
    e => e));
  if (e.material == a || 1 === a.length && e.material === a[0]) return [];
  e.userData.__materialUpdater || (e.userData.__materialUpdater = () => {
    e.dispatchEvent({
      type: "materialUpdate"
    })
  }), e.userData.__textureUpdater || (e.userData.__textureUpdater = () => {
    e.dispatchEvent({
      type: "textureUpdate"
    })
  });
  let l = [];
  const c = [],
    u = Array.isArray(e.material) ? [...e.material] : [e.material];
  for (const e of u) e && l.push(e);
  const d = [];
  for (const e of a) e.userData.__appliedMeshes || (e.userData.__appliedMeshes = new Set), d.push(
    e), e && (l.includes(e) ? l = l.filter((t => t !== e)) : c.push(e));
  e.material = 1 !== d.length ? d : null !== (r = d[0]) && void 0 !== r ? r : void 0;
  for (const t of l) t.removeEventListener("materialUpdate", e.userData.__materialUpdater), t
    .removeEventListener("textureUpdate", e.userData.__textureUpdater), null === (i = null === (n =
      t.userData) || void 0 === n ? void 0 : n.__appliedMeshes) || void 0 === i || i.delete(e), t
    .dispatchEvent({
      type: "removeFromMesh",
      mesh: e,
      object: e
    });
  for (const t of c) t.addEventListener("materialUpdate", e.userData.__materialUpdater), t
    .addEventListener("textureUpdate", e.userData.__textureUpdater), t.userData.__appliedMeshes.add(
      e), t.dispatchEvent({
      type: "addToMesh",
      mesh: e,
      object: e
    });
  return e.dispatchEvent({
      type: "materialChanged",
      material: null != t ? t : void 0,
      mesh: e
    }), null === (s = null === (o = e.uiConfig) || void 0 === o ? void 0 : o.uiRefresh) ||
    void 0 === s || s.call(o, "postFrame", !0), u
}

function setMeshGeometry(e, t, r = !1) {
  var n, i, o, s, a, l, c;
  e.userData.__objectUpdater || (e.userData.__objectUpdater = t => {
    e.dispatchEvent({
      ...t,
      type: "objectUpdate"
    })
  });
  let u = e.geometry;
  const d = u;
  return (u !== t || r) && (u && (u.removeEventListener("geometryUpdate", e.userData
        .__objectUpdater), null === (i = null === (n = u.userData) || void 0 === n ? void 0 : n
        .__appliedMeshes) || void 0 === i || i.delete(e)), u = t, u && !u.userData
      .__appliedMeshes && (u.userData.__appliedMeshes = new Set), e.geometry = null !== (o = u) &&
      void 0 !== o ? o : void 0, u && (e.updateMorphTargets(), u.addEventListener("geometryUpdate",
        e.userData.__objectUpdater), null === (a = null === (s = u.userData) || void 0 === s ?
        void 0 : s.__appliedMeshes) || void 0 === a || a.add(e))), t && !t.uiConfig && (t.uiConfig =
      makeGeometryUiConfig(e.geometry)), e.dispatchEvent({
      type: "geometryChanged",
      geometry: null != t ? t : void 0
    }), null === (c = null === (l = e.uiConfig) || void 0 === l ? void 0 : l.uiRefresh) ||
    void 0 === c || c.call(l, "postFrame", !0), d === u ? void 0 : d || void 0
}
__decorate([serialize()], BaseRenderer.prototype, "stableNoise", void 0), __decorate([serialize()],
  BaseRenderer.prototype, "useLegacyLights", null), BaseRenderer = __decorate([serializable(
  "RenderManager")], BaseRenderer);

