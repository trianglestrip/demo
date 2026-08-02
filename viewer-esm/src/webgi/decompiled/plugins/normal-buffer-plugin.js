import { Color, HalfFloatType, MeshNormalMaterial, NearestFilter } from '../three.js';
import { RenderPass } from '../rendering/postprocessing.js';
import { setThreeRendererMode } from '../rendering/renderer-mode.js';
import { GenericFilterPlugin } from './generic-filter-plugin.js';
import { uiFolder } from '../generated/remaining-stubs.js';

let NormalRenderPass = class extends RenderPass {
    constructor(scene, camera, overrideMaterial) {
        super(scene, camera, overrideMaterial || new NormalMaterial(), new Color(0, 0, 0), 1);
        this.enabled = true;
        this._firstCall = true;
    }
    render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
        if (this.enabled) super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    }
};
NormalRenderPass = uiFolder('High Precision Normal Buffer')(NormalRenderPass);

class NormalMaterial extends MeshNormalMaterial {
    constructor() { super(); }
    onBeforeRender(renderer, scene, camera, geometry, object, group) {
        let mat = object.material;
        if (Array.isArray(mat)) mat = mat[0];
        this.normalMap = (mat && mat.normalMap) || null;
        this.bumpMap = (mat && mat.bumpMap) || null;
        this.bumpScale = mat ? mat.bumpScale : undefined;
        if (mat && mat.normalScale) this.normalScale.copy(mat.normalScale);
        this.needsUpdate = true;
        this.side = mat ? mat.side : 0;
    }
}

export class NormalBufferPlugin extends GenericFilterPlugin {
    passCtor(viewer) {
        this._normalTarget = viewer.renderer.createTarget({
            depthBuffer: true,
            type: HalfFloatType,
            minFilter: NearestFilter,
            magFilter: NearestFilter,
            generateMipmaps: false
        });
        this._normalTarget.texture.name = 'normalBuffer';
        this._normalTarget.texture.generateMipmaps = false;
        const target = this._normalTarget;
        const changedTransparent = new Set();
        const changedTransmission = new Set();
        return new class extends NormalRenderPass {
            render(renderer, writeBuffer, readBuffer, delta, maskActive) {
                const prevTarget = renderer.getRenderTarget();
                const prevCube = renderer.getActiveCubeFace();
                const prevMip = renderer.getActiveMipmapLevel();
                this.scene.traverse(obj => {
                    const m = obj.material;
                    if (m) {
                        if ((m.transparent && m.userData.renderToDepth) || (!m.transparent && m.transmission === 0 && m.userData.renderToDepth !== false)) {
                            changedTransparent.add(m);
                            m.transparent = !m.transparent;
                        }
                        if (Math.abs(m.transmission || 0) > 0 && m.userData.renderToDepth) {
                            changedTransmission.add([m, m.transmission]);
                            m.transmission = 0;
                        }
                    }
                });
                setThreeRendererMode(renderer, {
                    shadowMapRender: false,
                    backgroundRender: false,
                    opaqueRender: true,
                    transparentRender: false,
                    transmissionRender: false,
                    mainRenderPass: false
                }, () => super.render(renderer, writeBuffer, target, delta, maskActive));
                changedTransparent.forEach(m => m.transparent = !m.transparent);
                changedTransparent.clear();
                changedTransmission.forEach(([m, val]) => m.transmission = val);
                changedTransmission.clear();
                renderer.setRenderTarget(prevTarget, prevCube, prevMip);
            }
        };
    }
    _update(viewer) {
        if (!super._update(viewer)) return false;
        const pass = this.pass.passObject;
        pass.scene = viewer.scene.modelObject;
        pass.camera = viewer.scene.activeCamera.cameraObject;
        return true;
    }
    constructor(enabled = true) {
        super();
        this.passId = 'normalBuffer';
        this._beforeFilters = ['render'];
        this._afterFilters = [];
        this._requiredFilters = ['render'];
        this.enabled = enabled;
    }
    getNormalBuffer() { return this._normalTarget; }
    async onDispose(viewer) {}
    async onRemove(viewer) {
        if (this._normalTarget && this._normalTarget.dispose) this._normalTarget.dispose();
        viewer.renderer.disposeTarget(this._normalTarget);
        return super.onRemove(viewer);
    }
    updateShaderProperties(shader) {
        if (shader.uniforms.tNormalBuffer) {
            shader.uniforms.tNormalBuffer.value = (this.enabled && this.getNormalBuffer() && this.getNormalBuffer().texture) ? this.getNormalBuffer().texture : null;
        } else {
            console.warn('BaseRenderer: no uniform: tNormalBuffer');
        }
        return this;
    }
    get uiConfig() {
        return this.pass ? this.pass.passObject.uiConfig : null;
    }
}
NormalBufferPlugin.PluginType = 'NormalBufferPlugin';
