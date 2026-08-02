import { Box3, Group, MeshBasicMaterial, Mesh, Vector3 } from '../three.js';

export function setMeshMaterial(mesh, material) {
  const matObjects = (Array.isArray(material) ? material : [material])
    .map((mat) => mat?.materialObject)
    .filter((mat) => !!mat);
  if (mesh.material === matObjects || (matObjects.length === 1 && mesh.material === matObjects[0])) return [];
  const old = Array.isArray(mesh.material) ? [...mesh.material] : [mesh.material];
  mesh.material = matObjects.length !== 1 ? matObjects : matObjects[0] ?? undefined;
  mesh.dispatchEvent?.({ type: 'materialChanged', material, mesh });
  return old;
}

export function setMeshGeometry(mesh, geometry, force = false) {
  const old = mesh.geometry;
  if (old !== geometry || force) {
    mesh.geometry = geometry ?? undefined;
    mesh.updateMorphTargets?.();
    mesh.dispatchEvent?.({ type: 'geometryChanged', geometry });
  }
  return old === mesh.geometry ? undefined : old || undefined;
}

export function setupIModel(object, parentIModel, callback) {
  if (!object) {
    console.warn('WebGi: setupIModel: object is undefined');
    return object;
  }
  if (object.__disposed) {
    console.warn('WebGi: re-init/re-add disposed object, things might not work as intended', object);
    delete object.__disposed;
  }
  object.userData ||= {};
  if (object.userData.__iModelSetup && object.modelObject) return object;
  object.userData.__iModelSetup = true;

  const cleanups = [];

  if (object.isLight && !object.assetType) {
    object.assetType = 'light';
    object.lightObject = object;
  } else if (object.isCamera) {
    object.assetType = 'camera';
    object.cameraObject = object;
  } else if (!object.assetType) {
    object.assetType = 'model';
  }
  if (!object.modelObject) object.modelObject = object;

  if (!object.setDirty) {
    object.setDirty = (event = {}) => {
      object.dispatchEvent({ ...event, type: 'objectUpdate', object });
    };
  }

  const originalDispose = object.dispose;
  object.dispose = () => {
    object.dispatchEvent({ type: 'dispose' });
    originalDispose?.call(object);
  };

  const originalDispatchEvent = object.dispatchEvent.bind(object);
  object.dispatchEvent = (event) => {
    if (object.userData.__autoParentDispatchEvents?.includes(event.type)) {
      event.parentDispatch = true;
      const parent = object.userData.parentRoot || object.parent;
      parent?.modelObject?.dispatchEvent?.(event);
    }
    originalDispatchEvent(event);
  };

  const isMesh = object.isMesh || object.isLine;
  if (isMesh && !object.userData.__meshSetup) {
    object.userData.__meshSetup = true;
    if (!object.setMaterial) object.setMaterial = (mat) => setMeshMaterial(object, mat);
    if (!object.setGeometry) object.setGeometry = (geometry, force = false) => setMeshGeometry(object, geometry, force);
    if (!object.userData.__keepShadowDef) {
      object.castShadow = true;
      object.receiveShadow = true;
      object.userData.__keepShadowDef = true;
    }
    object.userData.__autoParentDispatchEvents = [
      'objectUpdate', 'materialUpdate', 'select', 'materialChanged', 'textureUpdate',
    ];
  }

  if (parentIModel) object.userData.parentRoot = parentIModel;
  if (typeof callback === 'function') object = callback(object) ?? object;
  return object;
}

export function setupObject3dModel(model, callback) {
  [model.modelObject, ...model.modelObject.children].forEach((child) => {
    setupIModel(child, child !== model.modelObject ? model : undefined, callback);
  });
  return model;
}

export function autoScaleObject3D(object, radius = 2) {
  if (object.userData.autoScaled) return object;
  const box = new Box3().setFromObject(object);
  const size = box.getSize(new Vector3());
  const length = size.length();
  if (length > 0) {
    const scale = radius / length;
    object.scale.multiplyScalar(scale);
  }
  object.userData.autoScaled = true;
  return object;
}

export class Object3DModel {
  get visible() { return this._modelObject.visible; }
  set visible(value) { this._modelObject.visible = value; }
  get uuid() { return this._modelObject.uuid; }
  get modelObject() { return this._modelObject; }
  get name() { return this._modelObject.name; }
  set name(value) { this._modelObject.name = value; }

  constructor(object, {
    pseudoCenter = false,
    autoCenter = false,
    autoScale = false,
    autoScaleRadius = 2,
    license = '',
  } = {}) {
    this.assetType = 'model';
    this._modelObject = setupIModel(new Group());
    if (!object) object = this._modelObject;
    if (!pseudoCenter || object.userData.pseudoCentered || object.userData.isCentered) {
      if (!autoCenter || object.userData.autoCentered || object.userData.isCentered || object.userData.pseudoCentered) {
        if (!pseudoCenter && !autoCenter) object.userData.isCentered = true;
      } else {
        autoCenterObject3D(object);
      }
      this._modelObject = object;
    } else {
      if (autoCenter) console.error('cannot use pseudoCenter and autoCenter at the same time');
      const center = new Box3().setFromObject(object, true).getCenter(new Vector3());
      this._modelObject.position.copy(center).negate();
      this._modelObject.updateMatrix();
      this._modelObject.add(object);
      this._modelObject.name = `${object.name}-centered`;
      this._modelObject.userData.pseudoCentered = true;
      this._modelObject.userData.isCentered = true;
      object.userData.iModel = this;
    }
    if (autoScale && !this._modelObject.userData.autoScaled) {
      autoScaleObject3D(this._modelObject, object.userData.autoScaleRadius || autoScaleRadius);
    } else {
      this._modelObject.userData.autoScaled = true;
    }
    this._modelObject.addEventListener('dispose', () => { this.__disposed = true; });
    this._modelObject.userData.iModel = this;
    this.license = license;
  }

  get license() { return this._modelObject.userData.license; }
  set license(value) { this._modelObject.userData.license = value; }

  addEventListener(type, listener) { this._modelObject.addEventListener(type, listener); }
  dispatchEvent(event) { this._modelObject.dispatchEvent(event); }
  hasEventListener(type, listener) { this._modelObject.hasEventListener(type, listener); }
  removeEventListener(type, listener) { this._modelObject.removeEventListener(type, listener); }
  traverse(callback) { this._modelObject.traverse(callback); }

  dispose() {
    const dispose = this._modelObject.dispose;
    if (dispose && typeof dispose === 'function') dispose();
    else {
      console.warn('WebGi Object3DModel: no dispose in modelObject');
      this._modelObject.removeFromParent();
    }
  }

  setDirty(event) {
    this._modelObject.setDirty?.(event);
    this._uiConfig?.uiRefresh?.('postFrame', true);
  }

  setMaterial(material) {
    if (this._modelObject.isMesh) {
      return this._modelObject.setMaterial?.(material) ?? [];
    }
    console.error('setMaterial only works on meshes');
    return [];
  }

  get material() { return this._modelObject.material; }
  get geometry() { return this._modelObject.geometry; }
  setGeometry(geometry, force = false) {
    if (this._modelObject.isMesh) return this._modelObject.setGeometry?.(geometry, force);
    console.error('setGeometry only works on meshes');
  }

  get userData() { return this._modelObject.userData; }
  set userData(value) { this._modelObject.userData = value; }

  updateBounds() {
    console.warn('WebGi Object3DModel: updateBounds: NOT IMPLEMENTED, don\'t use');
    this.setDirty();
  }

  clone() {
    return new Object3DModel(this._modelObject.clone(), {
      pseudoCenter: false,
      autoScale: false,
      autoCenter: false,
      license: this.license,
    });
  }
}

export function autoCenterObject3D(object) {
  const box = new Box3().setFromObject(object, true);
  const center = box.getCenter(new Vector3());
  object.position.sub(center);
  object.userData.autoCentered = true;
  object.updateMatrix();
  return object;
}
