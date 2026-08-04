import { PLUGIN_REGISTRY } from './plugin-registry.js';
import { Quaternion, Vector3 } from './decompiled/three.js';

export function exposeViewerGlobals(viewer, options = {}, globalObject = window) {
  if (options.exposeGlobal === false) return;
  globalObject.viewer = viewer;
  globalObject.__webgiReadable = PLUGIN_REGISTRY;
  globalObject.getCameraPose = () => {
    const cameraController = viewer.scene?.activeCamera;
    const camera = cameraController?.cameraObject;
    if (!camera) return null;

    camera.updateMatrixWorld?.(true);
    const position = camera.getWorldPosition?.(new Vector3());
    const quaternion = camera.getWorldQuaternion?.(new Quaternion());
    const target = cameraController.controls?.target || cameraController.target;
    const direction = camera.getWorldDirection?.(new Vector3());
    const pose = {
      position: position?.toArray?.(),
      target: target?.toArray?.(),
      quaternion: quaternion?.toArray?.(),
      up: camera.up?.toArray?.(),
      direction: direction?.toArray?.(),
      distance: position && target ? position.distanceTo?.(target) : undefined,
      fov: camera.fov,
      near: camera.near,
      far: camera.far,
      zoom: camera.zoom,
      matrixWorld: camera.matrixWorld?.elements?.slice(),
      projectionMatrix: camera.projectionMatrix?.elements?.slice(),
    };
    console.log(JSON.stringify(pose, null, 2));
    return pose;
  };
}
