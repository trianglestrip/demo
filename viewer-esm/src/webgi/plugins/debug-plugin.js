import { ShaderMaterial } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { CopyShader } from '../rendering/copy-shader.js';

export class DebugPlugin extends AViewerPlugin {
    constructor() {
        super();
        this.dirty = false;
        this.counters = {};
        this._generators = new Map();
        this._preRender = () => this._showDebug('preRender');
        this._postRender = () => this._showDebug('postRender');
    }
    async onAdded(viewer) {
        this._viewer = viewer;
        viewer.addEventListener('preRender', this._preRender);
        viewer.addEventListener('postFrame', this._postRender);
    }
    addTexture(key, fn, rect, frag, isCube, when = 'postRender', s = false) {
        if (!this._generators.has(when)) this._generators.set(when, []);
        const list = this._generators.get(when);
        list.push({
            key,
            fn,
            rect: rect ? [...rect] : undefined,
            frag: frag || isCube || s ? new ShaderMaterial({
                vertexShader: CopyShader.vertexShader,
                uniforms: {
                    tDiffuse: { value: null },
                    opacity: { value: 1 }
                },
                fragmentShader: frag ||
                    `\n#include <common>\n#include <packing>\nuniform float opacity;\nuniform ${s ? 'samplerCube' : 'sampler2D'} tDiffuse;\nvarying vec2 vUv;\nvoid main() {\n\tvec4 texel = ${s ? 'textureCube( tDiffuse, vec3(cos(vUv.y * PI2) * cos(vUv.x * PI2), sin(vUv.y * PI2), cos(vUv.y * PI2) * sin(vUv.x * PI2)) )' : 'texture2D( tDiffuse, vUv )'};\n\t${frag ? frag : ''}\n\tgl_FragColor = opacity * texel;\n}\n`
            }) : undefined
        });
    }
    removeTexture(key, when = 'postRender') {
        const list = this._generators.get(when);
        if (list) {
            this._generators.set(when, list.filter(t => t.key !== key));
        }
    }
    async onDispose(viewer) {}
    async onRemove(viewer) {
        viewer.removeEventListener('preRender', this._preRender);
        viewer.removeEventListener('postRender', this._postRender);
        this._viewer = undefined;
    }
    _showDebug(when) {
        const renderer = this._viewer ? this._viewer.renderer : null;
        if (!renderer || !this._viewer) return;
        const list = this._generators.get(when);
        if (!list) return;
        for (const { key, fn, rect, frag } of list) {
            const tex = fn(this._viewer);
            if (tex) {
                if (tex.image && rect) {
                    const aspect = tex.image.width / tex.image.height;
                    if (rect[2] < 1 && rect[3] < 1) rect[2] = 200;
                    if (rect[2] < 1) rect[2] = rect[3] * aspect;
                    if (rect[3] < 1) rect[3] = rect[2] / aspect;
                }
                renderer.blit(tex, undefined, { viewport: rect, clear: false, material: frag });
            }
        }
    }
}
DebugPlugin.PluginType = 'debug';
