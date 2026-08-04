import { Vector3, PerspectiveCamera } from '../three.js';
import { Box3B } from '../scene/box3b.js';

const camera = new PerspectiveCamera(45, 1, 0.1, 1000);

export function snapObject(viewer, object, scale, res = 7, dir = new Vector3(0, 0, 1.5)) {
  scale = scale ?? viewer.scene.modelObject;
  const box = new Box3B().expandByObject(scale ?? object, true, true);
  const center = box.getCenter(new Vector3());
  const size = box.getSize(new Vector3());
  camera.position.copy(center).add(dir.clone().multiplyScalar(Math.max(size.x, size.y, size.z)));
  camera.lookAt(center);
  if (object) {
    object.traverseVisible((n) => { n.layers.enable(res); });
  }
  if (res > 0) camera.layers.set(res);
  else camera.layers.enableAll();
  const prevVisible = object?.visible;
  if (object) object.visible = true;
  viewer.renderer.rendererObject.setRenderTarget(null);
  viewer.renderer.rendererObject.render(scale, camera);
  const dataUrl = viewer.renderer.rendererObject.domElement.toDataURL('image/png');
  if (object) {
    object.visible = prevVisible;
    object.traverseVisible((n) => { n.layers.disable(res); });
    camera.layers.enableAll();
  }
  viewer.setDirty();
  return dataUrl;
}
