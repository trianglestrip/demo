import { Box3, Vector3 } from '../three.js';

export function autoCenterObject3D(obj) {
  if (!obj) return obj;
  const box = new Box3();
  box.setFromObject(obj);
  const center = box.getCenter(new Vector3());
  obj.position.sub(center);
  return obj;
}

export function autoScaleObject3D(obj, radius = 1) {
  if (!obj) return obj;
  const box = new Box3();
  box.setFromObject(obj);
  const size = box.getSize(new Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  if (maxDim > 0) {
    const scale = (radius * 2) / maxDim;
    obj.scale.multiplyScalar(scale);
  }
  return obj;
}

export function copyObject3DUserData(target, source) {
  if (!target || !source) return target;
  for (const key of Object.keys(source)) {
    if (key.startsWith('_')) continue;
    target[key] = source[key];
  }
  return target;
}

export function copyMaterialUserData(target, source) {
  if (!target || !source) return target;
  for (const key of Object.keys(source)) {
    target[key] = source[key];
  }
  return target;
}

export function copyProps(source, target, props) {
  if (!source || !target) return target;
  if (props) {
    for (const key of props) if (source[key] !== undefined) target[key] = source[key];
  } else {
    Object.assign(target, source);
  }
  return target;
}

export function pivotToBBoxCenter(obj) {
  if (!obj) return obj;
  const box = new Box3();
  box.setFromObject(obj);
  const center = box.getCenter(new Vector3());
  obj.geometry?.translate(-center.x, -center.y, -center.z);
  obj.position.add(center);
  return obj;
}

export function textureDataToImageData(data, colorSpace, imageData) {
  if (!data || !data.data || !imageData) return imageData;
  const src = data.data;
  const dst = imageData.data;
  const len = Math.min(src.length, dst.length);
  for (let i = 0; i < len; i += 4) {
    dst[i] = Math.min(255, Math.max(0, Math.round(src[i])));
    dst[i+1] = Math.min(255, Math.max(0, Math.round(src[i+1])));
    dst[i+2] = Math.min(255, Math.max(0, Math.round(src[i+2])));
    dst[i+3] = src[i+3] !== undefined ? Math.min(255, Math.max(0, Math.round(src[i+3]))) : 255;
  }
  return imageData;
}
