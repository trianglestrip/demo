import { Raycaster, Vector2 } from '../three.js';

export class ObjectPicker {
  constructor(scene, canvas, filterFn, onSelect) {
    this._scene = scene;
    this._canvas = canvas;
    this._filterFn = filterFn;
    this._onSelect = onSelect;
    this._listeners = {};
    this._selectedObject = null;
    this._hoverObject = null;
    this._raycaster = new Raycaster();
    this._pointer = new Vector2();
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerdown', this._onPointerDown);
  }
  get selectedObject() { return this._selectedObject; }
  set selectedObject(obj) { this._selectedObject = obj; this._emit('selectedObjectChanged', { object: obj }); }
  get hoverObject() { return this._hoverObject; }
  addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
  removeEventListener(type, fn) { if (this._listeners[type]) this._listeners[type] = this._listeners[type].filter(f => f !== fn); }
  _emit(type, data) { (this._listeners[type] || []).forEach(fn => fn(data)); }
  _getPointerNDC(e) {
    const rect = this._canvas.getBoundingClientRect();
    this._pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }
  _raycast() {
    this._raycaster.setFromCamera(this._pointer, this._scene.activeCamera?.cameraObject);
    const intersects = this._raycaster.intersectObjects(this._scene.modelRoot?.modelObject?.children || [], true);
    for (const hit of intersects) {
      let obj = hit.object;
      while (obj && !obj.isMesh) obj = obj.parent;
      if (obj && (!this._filterFn || this._filterFn(obj))) return obj;
    }
    return null;
  }
  _onPointerMove(e) {
    this._getPointerNDC(e);
    const hit = this._raycast();
    if (hit !== this._hoverObject) {
      this._hoverObject = hit;
      this._emit('hoverObjectChanged', { object: hit });
    }
  }
  _onPointerDown(e) {
    this._getPointerNDC(e);
    const hit = this._raycast();
    this._selectedObject = hit;
    this._emit('selectedObjectChanged', { object: hit });
    if (hit) this._emit('hitObject', { object: hit });
    this._onSelect?.(hit);
  }
  dispose() {
    this._canvas.removeEventListener('pointermove', this._onPointerMove);
    this._canvas.removeEventListener('pointerdown', this._onPointerDown);
  }
}
