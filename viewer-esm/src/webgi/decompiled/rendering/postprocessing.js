import {
  BufferAttribute,
  BufferGeometry,
  Clock,
  Color,
  HalfFloatType,
  Mesh,
  NearestFilter,
  NoColorSpace,
  NormalBlending,
  OrthographicCamera,
  RGBAFormat,
  ShaderMaterial,
  UniformsUtils,
  UnsignedByteType,
  Vector2,
  WebGLRenderTarget,
} from '../three.js';
import { CopyShader } from './copy-shader.js';
import { setThreeRendererMode } from './renderer-mode.js';
import { patchShaderEncodingSupport } from '../generated/remaining-stubs.js';

export class Pass {
  constructor() {
    this.isPass = true;
    this.enabled = true;
    this.needsSwap = true;
    this.clear = false;
    this.renderToScreen = false;
  }

  setSize() {}

  render() {
    console.error('THREE.Pass: .render() must be implemented in derived pass.');
  }

  dispose() {}
}

const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

export class FullscreenTriangleGeometry extends BufferGeometry {
  constructor() {
    super();
    this.setAttribute('position', new BufferAttribute(new Float32Array([-1, 3, 0, -1, -1, 0, 3, -1, 0]), 3));
    this.setAttribute('uv', new BufferAttribute(new Float32Array([0, 2, 0, 0, 2, 0]), 2));
  }
}

const geometry = new FullscreenTriangleGeometry();

export class FullScreenQuad {
  constructor(material) {
    this._mesh = new Mesh(geometry, material);
  }

  dispose() {
    this._mesh.geometry.dispose();
  }

  render(renderer) {
    renderer.render(this._mesh, camera);
  }

  get material() {
    return this._mesh.material;
  }

  set material(value) {
    this._mesh.material = value;
  }
}

export class ShaderPass extends Pass {
  constructor(shader, textureID = 'tDiffuse') {
    super();
    this.textureID = textureID;
    if (shader instanceof ShaderMaterial) {
      this.uniforms = shader.uniforms;
      this.material = shader;
    } else if (shader) {
      this.uniforms = UniformsUtils.clone(shader.uniforms);
      this.material = new ShaderMaterial({
        name: shader.name ?? 'unspecified',
        defines: Object.assign({}, shader.defines),
        uniforms: this.uniforms,
        vertexShader: shader.vertexShader,
        fragmentShader: shader.fragmentShader,
      });
    }
    this.fsQuad = new FullScreenQuad(this.material);
    this.useExistingRenderTarget = false;
  }

  render(renderer, writeBuffer, readBuffer) {
    if (this.uniforms[this.textureID] && readBuffer) this.uniforms[this.textureID].value = readBuffer.texture;
    this.fsQuad.material = this.material;
    if (this.renderToScreen) {
      renderer.setRenderTarget(null);
      this.fsQuad.render(renderer);
      return;
    }
    if (!this.useExistingRenderTarget) renderer.setRenderTarget(writeBuffer || null);
    if (this.clear) renderer.clear(renderer.autoClearColor, renderer.autoClearDepth, renderer.autoClearStencil);
    this.fsQuad.render(renderer);
  }

  dispose() {
    this.material.dispose();
    this.fsQuad.dispose();
  }
}

export class MaskPass extends Pass {
  constructor(scene, cameraObject) {
    super();
    this.scene = scene;
    this.camera = cameraObject;
    this.clear = true;
    this.needsSwap = false;
    this.inverse = false;
  }

  render(renderer, writeBuffer, readBuffer) {
    const context = renderer.getContext();
    const state = renderer.state;
    const writeValue = this.inverse ? 0 : 1;
    const clearValue = this.inverse ? 1 : 0;

    state.buffers.color.setMask(false);
    state.buffers.depth.setMask(false);
    state.buffers.color.setLocked(true);
    state.buffers.depth.setLocked(true);
    state.buffers.stencil.setTest(true);
    state.buffers.stencil.setOp(context.REPLACE, context.REPLACE, context.REPLACE);
    state.buffers.stencil.setFunc(context.ALWAYS, writeValue, 0xffffffff);
    state.buffers.stencil.setClear(clearValue);
    state.buffers.stencil.setLocked(true);

    renderer.setRenderTarget(readBuffer);
    if (this.clear) renderer.clear();
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(writeBuffer);
    if (this.clear) renderer.clear();
    renderer.render(this.scene, this.camera);

    state.buffers.color.setLocked(false);
    state.buffers.depth.setLocked(false);
    state.buffers.color.setMask(true);
    state.buffers.depth.setMask(true);
    state.buffers.stencil.setLocked(false);
    state.buffers.stencil.setFunc(context.EQUAL, 1, 0xffffffff);
    state.buffers.stencil.setOp(context.KEEP, context.KEEP, context.KEEP);
    state.buffers.stencil.setLocked(true);
  }
}

export class ClearMaskPass extends Pass {
  constructor() {
    super();
    this.needsSwap = false;
  }

  render(renderer) {
    renderer.state.buffers.stencil.setLocked(false);
    renderer.state.buffers.stencil.setTest(false);
  }
}

export class EffectComposer {
  constructor(renderer, renderTarget) {
    this.renderer = renderer;
    this._pixelRatio = renderer.getPixelRatio();
    if (renderTarget === undefined) {
      const size = renderer.getSize(new Vector2());
      this._width = size.width;
      this._height = size.height;
      renderTarget = new WebGLRenderTarget(this._width * this._pixelRatio, this._height * this._pixelRatio, {
        type: HalfFloatType,
      });
      renderTarget.texture.name = 'EffectComposer.rt1';
    } else {
      this._width = renderTarget.width;
      this._height = renderTarget.height;
    }

    this.renderTarget1 = renderTarget;
    this.renderTarget2 = renderTarget.clone();
    this.renderTarget2.texture.name = 'EffectComposer.rt2';
    this.writeBuffer = this.renderTarget1;
    this.readBuffer = this.renderTarget2;
    this.renderToScreen = true;
    this.passes = [];
    this.copyPass = new ShaderPass(CopyShader);
    this.copyPass.material.blending = NormalBlending;
    this.clock = new Clock();
  }

  swapBuffers() {
    const tmp = this.readBuffer;
    this.readBuffer = this.writeBuffer;
    this.writeBuffer = tmp;
  }

  addPass(pass) {
    this.passes.push(pass);
    pass.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }

  insertPass(pass, index) {
    this.passes.splice(index, 0, pass);
    pass.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }

  removePass(pass) {
    const index = this.passes.indexOf(pass);
    if (index !== -1) this.passes.splice(index, 1);
  }

  isLastEnabledPass(index) {
    for (let i = index + 1; i < this.passes.length; i += 1) {
      if (this.passes[i].enabled) return false;
    }
    return true;
  }

  render(deltaTime = this.clock.getDelta()) {
    const currentTarget = this.renderer.getRenderTarget();
    let maskActive = false;
    for (let i = 0; i < this.passes.length; i += 1) {
      const pass = this.passes[i];
      if (pass.enabled === false) continue;
      pass.renderToScreen = this.renderToScreen && this.isLastEnabledPass(i);
      pass.render(this.renderer, this.writeBuffer, this.readBuffer, deltaTime, maskActive);
      if (pass.needsSwap) {
        if (maskActive) {
          const context = this.renderer.getContext();
          const stencil = this.renderer.state.buffers.stencil;
          stencil.setFunc(context.NOTEQUAL, 1, 0xffffffff);
          this.copyPass.render(this.renderer, this.writeBuffer, this.readBuffer, deltaTime);
          stencil.setFunc(context.EQUAL, 1, 0xffffffff);
        }
        this.swapBuffers();
      }
      if (pass instanceof MaskPass) maskActive = true;
      else if (pass instanceof ClearMaskPass) maskActive = false;
    }
    this.renderer.setRenderTarget(currentTarget);
  }

  reset(renderTarget) {
    if (renderTarget === undefined) {
      const size = this.renderer.getSize(new Vector2());
      this._pixelRatio = this.renderer.getPixelRatio();
      this._width = size.width;
      this._height = size.height;
      renderTarget = this.renderTarget1.clone();
      renderTarget.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
    }
    this.renderTarget1.dispose();
    this.renderTarget2.dispose();
    this.renderTarget1 = renderTarget;
    this.renderTarget2 = renderTarget.clone();
    this.writeBuffer = this.renderTarget1;
    this.readBuffer = this.renderTarget2;
  }

  setSize(width, height) {
    this._width = width;
    this._height = height;
    const effectiveWidth = this._width * this._pixelRatio;
    const effectiveHeight = this._height * this._pixelRatio;
    this.renderTarget1.setSize(effectiveWidth, effectiveHeight);
    this.renderTarget2.setSize(effectiveWidth, effectiveHeight);
    for (const pass of this.passes) pass.setSize(effectiveWidth, effectiveHeight);
  }

  setPixelRatio(pixelRatio) {
    this._pixelRatio = pixelRatio;
    this.setSize(this._width, this._height);
  }

  dispose() {
    this.renderTarget1.dispose();
    this.renderTarget2.dispose();
    this.copyPass.dispose();
  }
}

export class EffectComposer2 extends EffectComposer {
  setPixelRatio(pixelRatio, resize = true) {
    const setSize = this.setSize;
    if (!resize) this.setSize = () => {};
    super.setPixelRatio(pixelRatio);
    if (!resize) this.setSize = setSize;
  }
}

export class RenderPass extends Pass {
  constructor(scene, cameraObject, overrideMaterial = null, clearColor = null, clearAlpha = null) {
    super();
    this.scene = scene;
    this.camera = cameraObject;
    this.overrideMaterial = overrideMaterial;
    this.clearColor = clearColor;
    this.clearAlpha = clearAlpha;
    this.clear = true;
    this.clearDepth = false;
    this.needsSwap = false;
    this._oldClearColor = new Color();
  }

  render(renderer, _writeBuffer, readBuffer, _deltaTime, _maskActive, depthRenderBuffer) {
    if (!this.scene || !this.camera) return;
    const oldAutoClear = renderer.autoClear;
    let oldOverrideMaterial;
    let oldClearAlpha;
    renderer.autoClear = false;
    if (this.overrideMaterial !== null) {
      oldOverrideMaterial = this.scene.overrideMaterial;
      this.scene.overrideMaterial = this.overrideMaterial;
    }
    if (this.clearColor !== null) {
      renderer.getClearColor(this._oldClearColor);
      renderer.setClearColor(this.clearColor);
    }
    if (this.clearAlpha !== null) {
      oldClearAlpha = renderer.getClearAlpha();
      renderer.setClearAlpha(this.clearAlpha);
    }
    if (this.clearDepth) renderer.clearDepth();
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
    if (depthRenderBuffer) {
      const context = renderer.getContext();
      context.framebufferRenderbuffer(context.FRAMEBUFFER, context.DEPTH_ATTACHMENT, context.RENDERBUFFER, depthRenderBuffer);
    }
    if (this.clear === true) renderer.clear(renderer.autoClearColor, renderer.autoClearDepth, renderer.autoClearStencil);
    renderer.render(this.scene, this.camera);
    if (depthRenderBuffer) {
      const context = renderer.getContext();
      context.framebufferRenderbuffer(context.FRAMEBUFFER, context.DEPTH_ATTACHMENT, context.RENDERBUFFER, null);
    }
    if (this.clearColor !== null) renderer.setClearColor(this._oldClearColor);
    if (this.clearAlpha !== null) renderer.setClearAlpha(oldClearAlpha);
    if (this.overrideMaterial !== null) this.scene.overrideMaterial = oldOverrideMaterial;
    renderer.autoClear = oldAutoClear;
  }
}

export class RenderPass2 extends RenderPass {
  get transparentTarget() {
    return this._transparentTarget || (this._transparentTarget = this._viewer
      .renderer.getTempTarget({
        sizeMultiplier: 1,
        samples: this._viewer.renderer.composerTarget.samples || 0,
        colorSpace: NoColorSpace,
        type: this._viewer.renderer.rendererObject.extensions.has(
          "EXT_color_buffer_half_float") ? HalfFloatType : UnsignedByteType,
        format: RGBAFormat,
        minFilter: NearestFilter,
        magFilter: NearestFilter,
        depthBuffer: !1
      })), this._transparentTarget
  }
  _releaseTransparentTarget() {
    this._transparentTarget && this._viewer.renderer.releaseTempTarget(this
      ._transparentTarget), this._transparentTarget = void 0
  }
  constructor(viewer, doTransmissionFix = true) {
    super();
    this.blurTransmissionTarget = true;
    this.preserveTransparentTarget = false;
    this._viewer = viewer;
    this._doTransmissionFix = doTransmissionFix;
    this.clear = true;
    this.clearColor = new Color(0, 0, 0);
    this.clearAlpha = 0;
    this.clearDepth = false;
    this._blendPass = new ShaderPass(
      patchShaderEncodingSupport(
        {
          uniforms: {
            tDiffuse: { value: null },
            tDiffuse2: { value: null },
          },
          vertexShader: defaultVertexShader(),
          fragmentShader: `varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform sampler2D tDiffuse2;
void main() {
  vec4 a = tDiffuseTexelToLinear(texture2D(tDiffuse, vUv));
  vec4 b = tDiffuse2TexelToLinear(texture2D(tDiffuse2, vUv));
  vec4 c;
  c = vec4(a.rgb * (1. - b.a) + b.rgb * b.a, 1.);
  gl_FragColor = c;
  #include <colorspace_fragment>
}`,
        },
        'tDiffuse',
        'tDiffuse2'
      ),
      'tDiffuse'
    );
    this._blendPass.clear = false;
    this._blendPass.needsSwap = true;
  }
  render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
    let swap = false;
    renderer.userData.mainRenderPass = true;
    if (!this._doTransmissionFix) {
      super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
      this.needsSwap = swap;
      renderer.userData.mainRenderPass = undefined;
      return;
    }
    const userData = renderer.userData;
    if (!userData) console.error("threejs is not patched?");
    const useGBufferDepth = this._viewer.useGBufferDepth;
    let depthRenderBuffer;
    if (useGBufferDepth) {
      const target = this._viewer.getPluginByType('GBuffer')?.getTarget();
      if (target) {
        const properties = renderer.properties.get(target);
        depthRenderBuffer = properties.__webglDepthRenderbuffer || properties.__webglDepthbuffer;
      } else {
        console.warn("No Gbuffer present for depth prepass.");
      }
    }
    let render = () => {
      super.render(renderer, undefined, readBuffer, deltaTime, maskActive, depthRenderBuffer);
    };
    if (this._viewer.useRgbm) {
      swap = false;
      if (!renderer.info.autoReset) throw "renderer.info.autoReset must be true";
      {
        const oldAutoClearDepth = renderer.autoClearDepth;
        renderer.autoClearDepth = !useGBufferDepth;
        setThreeRendererMode(renderer, {
          shadowMapRender: true,
          backgroundRender: true,
          opaqueRender: true,
          transparentRender: false,
          transmissionRender: false,
        }, render);
        renderer.autoClearDepth = oldAutoClearDepth;
      }
      if (!useGBufferDepth) {
        const properties = renderer.properties.get(readBuffer);
        depthRenderBuffer = properties.__webglDepthRenderbuffer || properties.__webglDepthbuffer;
      }
      render = () => {
        super.render(renderer, undefined, this.transparentTarget, deltaTime, maskActive, depthRenderBuffer);
      };
      {
        const oldClear = this.clear;
        const oldAutoClearDepth = renderer.autoClearDepth;
        renderer.autoClearDepth = false;
        this.clear = true;
        setThreeRendererMode(renderer, {
          shadowMapRender: false,
          backgroundRender: false,
          opaqueRender: false,
          transparentRender: true,
          transmissionRender: false,
        }, render);
        this.clear = oldClear;
        renderer.autoClearDepth = oldAutoClearDepth;
      }
      if (this._blendPass && renderer.info.render.calls > 0) {
        this._blendPass.uniforms.tDiffuse2.value = this.transparentTarget.texture;
        this._blendPass.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
        swap = true;
      }
      {
        const oldClear = this.clear;
        this.clear = false;
        userData.transmissionRenderTarget = swap ? writeBuffer : readBuffer;
        userData.blurTransmissionTarget = this.blurTransmissionTarget;
        setThreeRendererMode(renderer, {
          shadowMapRender: false,
          backgroundRender: false,
          opaqueRender: false,
          transparentRender: false,
          transmissionRender: true,
        }, render);
        userData.blurTransmissionTarget = undefined;
        userData.transmissionRenderTarget = undefined;
        this.clear = oldClear;
      }
      if (this._blendPass && renderer.info.render.calls > 0) {
        this._blendPass.uniforms.tDiffuse2.value = this.transparentTarget.texture;
        this._blendPass.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
        swap = true;
      }
    } else {
      {
        const oldClear = this.clear;
        const oldAutoClearDepth = renderer.autoClearDepth;
        renderer.autoClearDepth = !useGBufferDepth;
        this.clear = true;
        setThreeRendererMode(renderer, {
          shadowMapRender: true,
          backgroundRender: true,
          opaqueRender: true,
          transparentRender: true,
          transmissionRender: false,
        }, render);
        this.clear = oldClear;
        renderer.autoClearDepth = oldAutoClearDepth;
      }
      {
        this._viewer.renderer.blit(readBuffer.texture, writeBuffer, {
          clear: true
        });
        const oldClear = this.clear;
        this.clear = false;
        userData.transmissionRenderTarget = writeBuffer;
        userData.blurTransmissionTarget = this.blurTransmissionTarget;
        setThreeRendererMode(renderer, {
          shadowMapRender: false,
          backgroundRender: false,
          opaqueRender: false,
          transparentRender: false,
          transmissionRender: true,
        }, render);
        userData.blurTransmissionTarget = undefined;
        userData.transmissionRenderTarget = undefined;
        this.clear = oldClear;
      }
      swap = false;
    }
    if (!this.preserveTransparentTarget) this._releaseTransparentTarget();
    this.needsSwap = swap;
    renderer.userData.mainRenderPass = undefined;
  }
  dispose() {
    this._releaseTransparentTarget();
    super.dispose();
  }
}

function defaultVertexShader() {
  return `varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
}

