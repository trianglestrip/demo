import { BackSide, Color, DoubleSide, FrontSide, Matrix4, NormalBlending, Object3D, Quaternion, Raycaster, Scene, Vector2, Vector3 } from '../three.js';
import { AViewerPlugin } from '../core/plugin-base.js';
import { PickingPlugin } from './picking-plugin.js';
import { serialize, uiButton, uiFolder, uiToggle } from '../generated/remaining-stubs.js';

const _matrix = new Matrix4();
const _matrix2 = new Matrix4();

class CSS3DObject extends Object3D {
    constructor(element = document.createElement('div')) {
        super();
        this.isCSS3DObject = true;
        this.element = element;
        this.element.style.position = 'absolute';
        this.element.style.pointerEvents = 'auto';
        this.element.style.userSelect = 'none';
        this.element.setAttribute('draggable', false);
        this.addEventListener('removed', () => {
            this.traverse((child) => {
                if (child.element instanceof Element && child.element.parentNode) {
                    child.element.parentNode.removeChild(child.element);
                }
            });
        });
    }
    copy(source, recursive) {
        super.copy(source, recursive);
        this.element = source.element.cloneNode(true);
        return this;
    }
}

class CSS3DSprite extends CSS3DObject {
    constructor(element) {
        super(element);
        this.isCSS3DSprite = true;
        this.rotation2D = 0;
    }
    copy(source, recursive) {
        super.copy(source, recursive);
        this.rotation2D = source.rotation2D;
        return this;
    }
}

const _position = new Vector3();
const _quaternion = new Quaternion();
const _scale = new Vector3();

class CSS3DRenderer {
    constructor(parameters = {}) {
        const _this = this;
        let _width, _height;
        let _halfWidth, _halfHeight;
        const _cache = { camera: { style: '' }, objects: new WeakMap() };
        const _domElement = parameters.element !== undefined ? parameters.element : document.createElement('div');
        _domElement.style.overflow = 'hidden';
        this.domElement = _domElement;
        const _wrapperElement = document.createElement('div');
        _wrapperElement.style.transformOrigin = '0 0';
        _wrapperElement.style.pointerEvents = 'none';
        _domElement.appendChild(_wrapperElement);
        const _rootElement = document.createElement('div');
        _rootElement.style.transformStyle = 'preserve-3d';
        _wrapperElement.appendChild(_rootElement);

        function _epsilon(value) { return Math.abs(value) < 1e-10 ? 0 : value; }

        function _getCameraCSSMatrix(matrix) {
            const e = matrix.elements;
            return 'matrix3d(' +
                _epsilon(e[0]) + ',' + _epsilon(-e[1]) + ',' + _epsilon(e[2]) + ',' + _epsilon(e[3]) + ',' +
                _epsilon(e[4]) + ',' + _epsilon(-e[5]) + ',' + _epsilon(e[6]) + ',' + _epsilon(e[7]) + ',' +
                _epsilon(e[8]) + ',' + _epsilon(-e[9]) + ',' + _epsilon(e[10]) + ',' + _epsilon(e[11]) + ',' +
                _epsilon(e[12]) + ',' + _epsilon(-e[13]) + ',' + _epsilon(e[14]) + ',' + _epsilon(e[15]) +
                ')';
        }

        function _getObjectCSSMatrix(matrix) {
            const e = matrix.elements;
            return 'translate(-50%,-50%)matrix3d(' +
                _epsilon(e[0]) + ',' + _epsilon(e[1]) + ',' + _epsilon(e[2]) + ',' + _epsilon(e[3]) + ',' +
                _epsilon(-e[4]) + ',' + _epsilon(-e[5]) + ',' + _epsilon(-e[6]) + ',' + _epsilon(-e[7]) + ',' +
                _epsilon(e[8]) + ',' + _epsilon(e[9]) + ',' + _epsilon(e[10]) + ',' + _epsilon(e[11]) + ',' +
                _epsilon(e[12]) + ',' + _epsilon(e[13]) + ',' + _epsilon(e[14]) + ',' + _epsilon(e[15]) +
                ')';
        }

        function renderObject(object, scene, camera, cameraCSSMatrix) {
            if (object.isCSS3DObject) {
                const visible = object.visible === true && object.layers.test(camera.layers);
                object.element.style.display = visible ? '' : 'none';
                if (visible) {
                    let style;
                    object.onBeforeRender(_this, scene, camera);
                    if (object.isCSS3DSprite) {
                        _matrix.copy(camera.matrixWorldInverse);
                        _matrix.transpose();
                        if (object.rotation2D !== 0) _matrix.multiply(_matrix2.makeRotationZ(object.rotation2D));
                        object.matrixWorld.decompose(_position, _quaternion, _scale);
                        _matrix.setPosition(_position);
                        _matrix.scale(_scale);
                        _matrix.elements[3] = 0;
                        _matrix.elements[7] = 0;
                        _matrix.elements[11] = 0;
                        _matrix.elements[15] = 1;
                        style = _getObjectCSSMatrix(_matrix);
                    } else {
                        style = _getObjectCSSMatrix(object.matrixWorld);
                    }
                    const cached = _cache.objects.get(object);
                    if (cached === undefined || cached.style !== style) {
                        object.element.style.transform = style;
                        _cache.objects.set(object, { style });
                    }
                    if (object.element.parentNode !== _rootElement) {
                        _rootElement.appendChild(object.element);
                    }
                    object.onAfterRender(_this, scene, camera);
                }
            }
            for (let i = 0, l = object.children.length; i < l; i++) {
                renderObject(object.children[i], scene, camera, cameraCSSMatrix);
            }
        }

        this.getSize = function () { return { width: _width, height: _height }; };

        this.render = function (scene, camera) {
            const fov = camera.projectionMatrix.elements[5] * _halfHeight;
            let scaleX, scaleY;
            if (camera.view && camera.view.enabled) {
                _wrapperElement.style.transform = `translate(${-camera.view.offsetX * (_width / camera.view.width)}px, ${-camera.view.offsetY * (_height / camera.view.height)}px)`;
                _wrapperElement.style.transform += `scale(${camera.view.fullWidth / camera.view.width}, ${camera.view.fullHeight / camera.view.height})`;
            } else {
                _wrapperElement.style.transform = '';
            }
            if (scene.matrixWorldAutoUpdate === true) scene.updateMatrixWorld();
            if (camera.parent === null && camera.matrixWorldAutoUpdate === true) camera.updateMatrixWorld();
            if (camera.isOrthographicCamera) {
                scaleX = -(camera.right + camera.left) / 2;
                scaleY = (camera.top + camera.bottom) / 2;
            }
            const scale = camera.view && camera.view.enabled ? camera.view.height / camera.view.fullHeight : 1;
            const cameraCSSMatrix = camera.isOrthographicCamera
                ? `scale(${scale})scale(${fov})translate(${_epsilon(scaleX)}px,${_epsilon(scaleY)}px)` + _getCameraCSSMatrix(camera.matrixWorldInverse)
                : `scale(${scale})translateZ(${fov}px)` + _getCameraCSSMatrix(camera.matrixWorldInverse);
            const perspective = camera.isPerspectiveCamera ? 'perspective(' + fov + 'px) ' : '';
            const style = perspective + cameraCSSMatrix + 'translate(' + _halfWidth + 'px,' + _halfHeight + 'px)';
            if (_cache.camera.style !== style) {
                _rootElement.style.transform = style;
                _cache.camera.style = style;
            }
            renderObject(scene, scene, camera, cameraCSSMatrix);
        };

        this.setSize = function (width, height) {
            _width = width;
            _height = height;
            _halfWidth = _width / 2;
            _halfHeight = _height / 2;
            _domElement.style.width = width + 'px';
            _domElement.style.height = height + 'px';
            _wrapperElement.style.width = width + 'px';
            _wrapperElement.style.height = height + 'px';
            _rootElement.style.width = width + 'px';
            _rootElement.style.height = height + 'px';
        };
    }
}

function computeAverageGeometryNormal(object) {
    if (object.geometry.userData.geometryNormal) return object.geometry.userData.geometryNormal;
    const attr = object.geometry.attributes.normal;
    const v = new Vector3();
    const n = new Vector3();
    for (let i = 0, l = attr.count; i < l; i++) {
        v.fromBufferAttribute(attr, i);
        n.add(v);
    }
    n.normalize();
    object.geometry.userData.geometryNormal = n;
    return n;
}

function computeGeometryCenter(object) {
    if (object.geometry.userData.geometryCenter) return object.geometry.userData.geometryCenter;
    const g = object.geometry;
    if (!g) return new Vector3(0, 0, 0);
    g.boundingBox || g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new Vector3());
    object.geometry.userData.geometryCenter = c;
    return c;
}

function computeGeometrySize(object, normal = new Vector3(0, 0, 1)) {
    if (object.geometry.userData.geometrySize) return object.geometry.userData.geometrySize;
    const g = object.geometry;
    if (!g) return new Vector3(0, 0, 0);
    const cloned = g.clone();
    cloned.applyMatrix4(new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(normal, computeAverageGeometryNormal(object)).invert()));
    cloned.computeBoundingBox();
    const size = cloned.boundingBox.getSize(new Vector3());
    object.geometry.userData.geometrySize = size;
    cloned.dispose();
    return size;
}

function createIFrameCSS3DObject(url, width, height, callback) {
    const div = document.createElement('div');
    div.style.width = width.toString() + 'px';
    div.style.height = height.toString() + 'px';
    div.style.backgroundColor = 'transparent';
    const iframe = document.createElement('iframe', { is: 'x-frame-bypass' });
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = '0px';
    const onLoad = () => {
        try { iframe.contentWindow.name; } catch (err) {
            const msg = typeof err === 'string' ? err : err?.toString?.() ?? '';
            msg.includes('cross-origin')
                ? console.warn('Trying to load cross-origin scripts, Install chrome extension if not able to load: https://chrome.google.com/webstore/detail/ignore-x-frame-headers/gleekbfjekiniecknbkamfmkohkpodhe')
                : console.error(err);
        }
        callback();
        iframe.removeEventListener('load', onLoad);
    };
    iframe.addEventListener('load', onLoad);
    iframe.src = url;
    div.appendChild(iframe);
    return new CSS3DObject(div);
}

export let CSS3DRendererPlugin = class extends AViewerPlugin {
    constructor(enabled = true) {
        super();
        this._scene = new Scene();
        this.overCanvas = true;
        this._trackers = [];
        this.attachIFrameToSelected = async () => {
            const picking = this._viewer?.getPlugin(PickingPlugin);
            const selected = picking?.getSelectedObject?.();
            if (!selected?.geometry) {
                await this._viewer?.alert?.('No Geometry: Selected object must have a geometry to apply the iframe to');
                return;
            }
            const url = await this._viewer?.prompt?.('URL: Enter the url for the webpage. (Make sure its allowed to be embedded in an iframe.)', 'https://webgi.xyz/', false) || 'https://webgi.pixotronics.com/';
            if (!url) return;
            const w = await this._viewer?.prompt?.('Width: Enter the width for the object.', '512', false) || '512';
            if (w) this.attachIFrame(selected, url, parseInt(w));
        };
        this._resizeObserver = new ResizeObserver(() => { this.enabled && this._viewer?.scene.setDirty({ sceneUpdate: true }); });
        this.enabled = enabled;
        this._refreshCanvasInDOM = this._refreshCanvasInDOM.bind(this);
        this._refreshEnabled = this._refreshEnabled.bind(this);
    }
    _refreshEnabled() { }
    _refreshCanvasInDOM() {
        const v = this._viewer;
        if (v && this._renderer) {
            v.canvas.remove();
            if (this.overCanvas) {
                this._renderer.domElement.insertAdjacentElement('afterbegin', v.canvas);
            } else {
                this._renderer.domElement.appendChild(v.canvas);
            }
        }
    }
    _initialize() {
        if (this._renderer || !this._viewer) return;
        this._renderer = new CSS3DRenderer();
        const size = this._viewer.renderer.rendererObject.getSize(new Vector2());
        this._renderer.setSize(size.width, size.height);
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '0';
        container.style.zIndex = '0';
        container.appendChild(this._renderer.domElement);
        this._viewer.canvas.style.position = 'absolute';
        this._viewer.canvas.style.top = '0';
        this._viewer.canvas.style.left = '0';
        this._viewer.canvas.style.zIndex = '0';
        this._viewer.container.appendChild(container);
        this._refreshCanvasInDOM();
        this._viewer.renderer.addEventListener('resize', () => {
            if (!this._viewer || !this._renderer) return;
            const s = this._viewer.renderer.rendererObject.getSize(new Vector2());
            this._renderer.setSize(s.width, s.height);
        });
    }
    async onAdded(viewer) {
        await super.onAdded(viewer);
        let needsRender = true;
        let cameraUpdate = true;
        viewer.addEventListener('postFrame', () => {
            if (needsRender && this.enabled) {
                this._renderer || this._initialize();
                if (this._renderer) {
                    if (cameraUpdate) {
                        this._trackers.forEach((tracker) => {
                            let visible = true;
                            const side = tracker.modelObj.material.side;
                            if (side !== DoubleSide) {
                                const dir = new Vector3(0, 0, 1).applyQuaternion(tracker.cssObj.quaternion);
                                const camDir = viewer.scene.activeCamera.cameraObject.getWorldDirection(new Vector3());
                                const dot = dir.dot(camDir);
                                visible = side === BackSide ? dot > 0 : dot < 0;
                            }
                            tracker.cssObj.element.style.visibility = visible ? 'visible' : 'hidden';
                        });
                    }
                    this._trackers.filter(t => t.dirty).forEach(t => this._syncProperties(t));
                    this._renderer.render(this._scene, viewer.scene.activeCamera.cameraObject);
                    needsRender = false;
                }
            }
        });
        viewer.addEventListener('update', () => { this.enabled && (needsRender = this._trackers.length > 0); });
        viewer.scene.addEventListener('sceneUpdate', () => { this.enabled && (this._trackers.forEach(t => t.dirty = true), needsRender = this._trackers.length > 0); });
        viewer.scene.addEventListener('activeCameraUpdate', () => { this.enabled && (needsRender = this._trackers.length > 0, cameraUpdate = true); });
        let hit = false;
        const raycaster = new Raycaster();
        viewer.container.addEventListener('mousemove', (e) => {
            if (!this.enabled || !this._viewer || this.overCanvas) return;
            const rect = this._viewer.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.x) / rect.width * 2 - 1;
            const y = -(e.clientY - rect.y) / rect.height * 2 + 1;
            raycaster.setFromCamera({ x, y }, this._viewer.scene.activeCamera.cameraObject);
            const objects = this._trackers.map(t => t.modelObj);
            const intersects = raycaster.intersectObjects(objects, false);
            if (intersects.length) {
                this._viewer.canvas.style.pointerEvents = 'none';
                hit = true;
            } else if (hit) {
                this._viewer.canvas.style.pointerEvents = 'auto';
                hit = false;
            }
        });
    }
    attachIFrame(object, url, width) {
        const size = computeGeometrySize(object.modelObject);
        const cssObj = createIFrameCSS3DObject(url, width, width * size.y / size.x, () => object.setDirty?.());
        return this.attachCSS3DObject(cssObj, object), cssObj;
    }
    attachCSS3DObject(cssObj, model) {
        this._trackers.push({ cssObj, modelObj: model.modelObject, dirty: true });
        if (cssObj.element) {
            this._resizeObserver.observe(cssObj.element);
            cssObj.element.__isCSS3DObjectElement = true;
        }
        model.userData.__oldMaterial = model.material;
        if (!model.setMaterial) throw 'model not processed?';
        const mat = this._viewer?.createMaterial?.('basic', {
            opacity: 0,
            color: new Color('black'),
            blending: NormalBlending,
            side: FrontSide,
        });
        if (!mat) throw 'cannot create mat';
        mat.userData.forcedLinearDepth = 0;
        model.setMaterial(mat);
        computeAverageGeometryNormal(model.modelObject);
        computeGeometryCenter(model.modelObject);
        computeGeometrySize(model.modelObject);
        this._scene.add(cssObj);
        this.uiConfig?.uiRefresh?.('postRender', true);
        model.setDirty?.();
    }
    _syncProperties(tracker) {
        const obj = tracker.modelObj;
        const css = tracker.cssObj;
        obj.updateMatrixWorld();
        const w = css.element.clientWidth;
        const scale = w < 1.5 ? 0 : (w - 1.5) / computeGeometrySize(obj).x;
        const normal = computeAverageGeometryNormal(obj);
        css.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
        css.position.copy(computeGeometryCenter(obj));
        css.scale.set(1, 1, 1).multiplyScalar(1 / scale);
        css.updateMatrixWorld();
        css.applyMatrix4(obj.matrixWorld);
        tracker.dirty = false;
    }
    async onDispose(viewer) {
        this._resizeObserver.disconnect();
        await super.onDispose(viewer);
    }
};
CSS3DRendererPlugin.PluginType = 'CSS3DRenderer';
