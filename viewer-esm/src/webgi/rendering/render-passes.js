import { Color } from '../three.js';
import { setThreeRendererMode } from './renderer-mode.js';

let _RenderPass;
export function initRenderPass(RP) { _RenderPass = RP; }

export function createGBufferRenderPass(target, overrideMaterial, clearColor = new Color(1, 1, 1), clearAlpha = 1) {
  const RP = _RenderPass;
  return new (class extends RP {
    constructor() {
      super(undefined, undefined, overrideMaterial, clearColor, clearAlpha);
      this.target = target;
      this._transparentMats = new Set();
      this._transmissiveMats = new Set();
    }
    render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
      const prevTarget = renderer.getRenderTarget();
      const prevCubeFace = renderer.getActiveCubeFace();
      const prevMipmapLevel = renderer.getActiveMipmapLevel();

      this.scene?.traverse(({ material }) => {
        if (!material) return;
        if ((material.transparent && material.userData.renderToDepth) || (!material.transparent && material.transmission === 0 && material.userData.renderToDepth !== false)) {
          this._transparentMats.add(material);
          material.transparent = !material.transparent;
        }
        if (Math.abs(material.transmission || 0) > 0 && material.userData.renderToDepth) {
          this._transmissiveMats.add([material, material.transmission]);
          material.transmission = 0;
        }
      });

      setThreeRendererMode(renderer, {
        shadowMapRender: false,
        backgroundRender: false,
        opaqueRender: true,
        transparentRender: false,
        transmissionRender: false,
        mainRenderPass: false,
      }, () => super.render(renderer, writeBuffer, this.target, deltaTime, maskActive));

      this._transparentMats.forEach((mat) => { mat.transparent = !mat.transparent; });
      this._transparentMats.clear();
      this._transmissiveMats.forEach(([mat, transmission]) => { mat.transmission = transmission; });
      this._transmissiveMats.clear();

      renderer.setRenderTarget(prevTarget, prevCubeFace, prevMipmapLevel);
    }
  })();
}

export function createSSVelocityPass(scene, camera, overrideMaterial, SSVelocityMaterial) {
  const RP = _RenderPass;
  return new (class extends RP {
    constructor() {
      super(scene, camera, overrideMaterial ?? new SSVelocityMaterial(), new Color(0.5, 0.5, 0.5), 1);
      this.enabled = true;
      this._firstCall = true;
    }
    render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
      if (!this.enabled || !this.camera) return;
      const mat = this.overrideMaterial;
      mat.uniforms.currentProjectionViewMatrix.value
        .copy(this.camera.projectionMatrix)
        .multiply(this.camera.matrixWorldInverse);
      if (this._firstCall) {
        mat.uniforms.lastProjectionViewMatrix.value.copy(mat.uniforms.currentProjectionViewMatrix.value);
        this._firstCall = false;
      }
      super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
      mat.uniforms.lastProjectionViewMatrix.value.copy(mat.uniforms.currentProjectionViewMatrix.value);
    }
  })();
}
