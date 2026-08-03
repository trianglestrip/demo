import { Box3, Color, Scene, Group, UVMapping, EquirectangularReflectionMapping, Vector3 } from '../three.js';

export class RootScene extends Scene {
  static VERSION = 'decompiled';

  get modelObject() {
    return this;
  }

  constructor(defaultCamera) {
    super();
    this.isRootScene = true;
    this.assetType = 'model';
    this._cameras = [];
    this._activeCamera = -1;
    this._dummyCam = null;
    this.envMapIntensity = 1;
    this.fixedEnvMapDirection = false;
    this.backgroundIntensity = 1;
    this.environment = null;
    this.background = null;
    this.backgroundColor = null;
    this.setDirty = this.setDirty.bind(this);

    this.modelRoot = new Group();
    this.modelRoot.userData.rootSceneModelRoot = true;
    this.modelRoot.name = 'Scene';
    this.modelRoot.modelObject = this.modelRoot;
    this.modelRoot.setDirty = () => this.setDirty();
    this.addSceneObject(this.modelRoot, { addToRoot: true, autoScale: false });

    if (defaultCamera) {
      this.defaultCamera = defaultCamera;
      this.addSceneObject(defaultCamera, { addToRoot: true });
      this.activeCamera = defaultCamera;
    }
  }

  get activeCamera() {
    return this._activeCamera >= 0 ? this._cameras[this._activeCamera] : this._dummyCam;
  }

  set activeCamera(camera) {
    const prev = this.activeCamera;
    if (!camera) camera = this.defaultCamera;
    if (prev !== camera) {
      if (prev && prev.removeEventListener) prev.removeEventListener('update', this._boundCameraUpdate);
      if (camera) {
        camera.activateMain?.();
        if (camera.addEventListener) {
          this._boundCameraUpdate = (e) => this._activeCameraUpdate(e);
          camera.addEventListener('update', this._boundCameraUpdate);
        }
        let idx = this._cameras.indexOf(camera);
        if (idx < 0) {
          this._cameras.push(camera);
          idx = this._cameras.length - 1;
        }
        this._activeCamera = idx;
      } else {
        this._activeCamera = -1;
      }
      this.dispatchEvent({ type: 'activeCameraChange', lastCamera: prev, camera });
      this.setDirty();
      this.refreshActiveCameraNearFar();
    }
  }

  _activeCameraUpdate(e) {
    if (e?.optionsUpdate) this._optionsUpdate?.(e);
    this.setDirty();
    this.refreshActiveCameraNearFar();
    this.dispatchEvent({ ...e, type: 'activeCameraUpdate' });
  }

  get renderCamera() {
    return this._renderCamera || this.activeCamera;
  }

  set renderCamera(camera) {
    const prev = this._renderCamera;
    this._renderCamera = camera;
    this.dispatchEvent({ type: 'renderCameraChange', lastCamera: prev, camera });
  }

  getCamera() {
    return this.renderCamera;
  }

  addModel(model, options = {}) {
    if (model.assetType !== 'model') {
      console.error('Invalid asset type for ', model, ', adding anyway');
    }
    return this.addSceneObject(model, options);
  }

  addWidget(widget, options = {}) {
    if (widget.assetType !== 'widget') {
      console.warn('Invalid asset type for ', widget, ', adding anyway');
    }
    this.add(widget.modelObject);
  }

  _addModel(model, options = {}) {
    const obj = model && model.modelObject ? model.modelObject : model;
    this._addObject3D(obj, options);
  }

  addSceneObject(object, options = {}) {
    if (!object) return object;
    const assetType = object.assetType;
    switch (assetType) {
      case 'model':
        this._addModel(object, options);
        break;
      case 'material':
        break;
      case 'texture':
        this.dispatchEvent({ type: 'textureAdded', texture: object });
        break;
      case 'light':
        this._addLight(object, options);
        break;
      case 'camera':
        this._addCamera(object, options);
        break;
      default:
        if (object.isObject3D) {
          this._addObject3D(object, options);
        }
    }
    this.dispatchEvent({ type: 'addSceneObject', object, options });
    return object;
  }

  _addObject3D(obj, { addToRoot = false } = {}) {
    if (!obj) return;
    if (typeof obj.traverse === 'function') obj.traverse((child) => {
      if (child.isMesh && !child.userData.__keepShadowDef) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.__keepShadowDef = true;
      }
      if (child.isMesh) {
        child.frustumCulled = false;
      }
    });
    if (addToRoot) {
      this.add(obj);
    } else {
      this.modelRoot.add(obj);
    }
    this.setDirty({ sceneUpdate: true });
  }

  _addCamera(camera, options = {}) {
    const obj = camera.cameraObject || camera;
    if (obj && obj.isObject3D) {
      this._addObject3D(obj, { ...options, autoScale: false, addToRoot: true });
    }
    if (!this._cameras.includes(camera)) {
      this._cameras.push(camera);
    }
    if (this._activeCamera < 0) {
      this._activeCamera = this._cameras.indexOf(camera);
    }
  }

  _addLight(light, { addToRoot = false } = {}) {
    const obj = light.lightObject || light;
    if (obj && obj.isObject3D) {
      addToRoot ? this.add(obj) : this.modelRoot.add(obj);
    }
  }

  setEnvironment(environment) {
    this.environment = environment;
    if (environment?.mapping === UVMapping) {
      environment.mapping = EquirectangularReflectionMapping;
      environment.needsUpdate = true;
    }
    this.dispatchEvent({ type: 'environmentChanged', environment: this.environment });
  }

  getEnvironment() {
    return this.environment;
  }

  setBackground(bg) {
    this.background = bg;
    this.dispatchEvent({ type: 'backgroundChanged' });
  }

  setBackgroundColor(color) {
    this.backgroundColor = typeof color === 'string' ? new Color(color) : color;
    this.dispatchEvent({ type: 'backgroundChanged' });
  }

  addLight(light, options = {}) {
    return this.addSceneObject(light, options);
  }

  getBounds(visible) {
    const box = new Box3();
    this._expandByObjectSkippingBboxHidden(box, this, !!visible);
    return box;
  }

  _expandByObjectSkippingBboxHidden(box, object, precise) {
    if (object.userData?.bboxVisible === false) return;
    if (object.boundingBox !== undefined) {
      if (object.boundingBox === null) object.computeBoundingBox();
      const _box = new Box3().copy(object.boundingBox);
      _box.applyMatrix4(object.matrixWorld);
      box.union(_box);
    } else {
      const geometry = object.geometry;
      if (geometry !== undefined) {
        if (precise && geometry.attributes?.position !== undefined) {
          const pos = geometry.attributes.position;
          for (let i = 0, count = pos.count; i < count; i++) {
            const v = new Vector3().fromBufferAttribute(pos, i).applyMatrix4(object.matrixWorld);
            box.expandByPoint(v);
          }
        } else {
          if (geometry.boundingBox === null) geometry.computeBoundingBox();
          const _box = new Box3().copy(geometry.boundingBox);
          _box.applyMatrix4(object.matrixWorld);
          box.union(_box);
        }
      }
    }
    const children = object.children;
    for (let i = 0, len = children.length; i < len; i++) {
      this._expandByObjectSkippingBboxHidden(box, children[i], precise);
    }
  }

  refreshActiveCameraNearFar() {
    const camera = this.activeCamera;
    if (!camera) return;
    const cameraObject = camera.cameraObject;
    if (cameraObject?.userData?.autoNearFar === false) {
      camera.near = cameraObject.userData.minNearPlane ?? 0.5;
      camera.far = cameraObject.userData.maxFarPlane ?? 1000;
      return;
    }
    const bounds = this.getBounds(false);
    if (bounds.isEmpty()) return;
    const center = bounds.getCenter(new Vector3());
    const s = cameraObject.getWorldPosition(new Vector3()).sub(center);
    const radius = 1.5 * bounds.getSize(new Vector3()).length() / 2;
    const worldDir = cameraObject.getWorldDirection(new Vector3());
    const l = Math.max(0.1, -s.clone().normalize().dot(worldDir));
    const dist = s.length();
    const near = Math.max(Math.max(cameraObject.userData.minNearPlane ?? 0.5, 0.001), l * (dist - radius));
    const far = Math.min(Math.max(near + radius, l * (dist + radius)), cameraObject.userData.maxFarPlane ?? 1000);
    camera.near = near;
    camera.far = far;
    cameraObject.updateProjectionMatrix();
  }

  getModelBounds(visible) {
    const box = new Box3();
    this._expandByObjectSkippingBboxHidden(box, this.modelRoot, !!visible);
    return box;
  }

  disposeSceneModels() {
    [...this.modelRoot.children].forEach((child) => {
      child.dispose?.();
      child.removeFromParent();
    });
    this.setDirty({ sceneUpdate: true });
  }

  dispose() {
    this.disposeSceneModels();
    if (super.dispose) super.dispose();
  }

  add(...objects) {
    const added = super.add(...objects);
    this._onSceneUpdate();
    return added;
  }

  _onSceneUpdate(e = {}) {
    const isCameraChange = e.object?.isCamera === true;
    if (isCameraChange) {
      this.setDirty(e);
      return this;
    }
    this.refreshActiveCameraNearFar();
    this.dispatchEvent({ ...e, type: 'sceneUpdate' });
    return this;
  }

  setDirty(event) {
    const refreshScene = event?.sceneUpdate === true || event?.refreshScene === true;
    if (refreshScene) {
      this._onSceneUpdate(event);
    } else {
      this.dispatchEvent({ ...event, type: event?.sceneUpdate ? 'sceneUpdate' : 'update' });
    }
    return this;
  }
}
