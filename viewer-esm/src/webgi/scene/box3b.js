import { Box3 } from '../three.js';

export class Box3B extends Box3 {
  constructor(...args) {
    super(...args);
  }
  expandByObject(object, precise = false, includeTransparent = false) {
    if (super.expandByObject) return super.expandByObject(object, precise);
    const box = new Box3();
    object.traverse(node => {
      if (node.geometry) {
        node.geometry.computeBoundingBox();
        if (node.geometry.boundingBox) {
          box.copy(node.geometry.boundingBox);
          if (node.matrixWorld) box.applyMatrix4(node.matrixWorld);
          this.union(box);
        }
      }
    });
    return this;
  }
}
