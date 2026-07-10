export const basicMaterialPropList = {
  alphaMap: true,
  alphaTest: true,
  blending: true,
  color: true,
  colorWrite: true,
  depthTest: true,
  depthWrite: true,
  dithering: true,
  fog: true,
  lightMap: true,
  lightMapIntensity: true,
  map: true,
  name: true,
  opacity: true,
  side: true,
  toneMapped: true,
  transparent: true,
  userData: true,
  vertexColors: true,
  visible: true,
  wireframe: true,
};

export const physicalMaterialPropList = {
  ...basicMaterialPropList,
  aoMap: true,
  aoMapIntensity: true,
  attenuationColor: true,
  attenuationDistance: true,
  bumpMap: true,
  bumpScale: true,
  clearcoat: true,
  clearcoatMap: true,
  clearcoatNormalMap: true,
  clearcoatNormalScale: true,
  clearcoatRoughness: true,
  clearcoatRoughnessMap: true,
  displacementBias: true,
  displacementMap: true,
  displacementScale: true,
  emissive: true,
  emissiveIntensity: true,
  emissiveMap: true,
  envMap: true,
  envMapIntensity: true,
  flatShading: true,
  ior: true,
  iridescence: true,
  iridescenceIOR: true,
  iridescenceMap: true,
  iridescenceThicknessMap: true,
  iridescenceThicknessRange: true,
  metalness: true,
  metalnessMap: true,
  normalMap: true,
  normalMapType: true,
  normalScale: true,
  reflectivity: true,
  roughness: true,
  roughnessMap: true,
  sheen: true,
  sheenColor: true,
  sheenColorMap: true,
  sheenRoughness: true,
  sheenRoughnessMap: true,
  specularColor: true,
  specularColorMap: true,
  specularIntensity: true,
  specularIntensityMap: true,
  thickness: true,
  thicknessMap: true,
  transmission: true,
  transmissionMap: true,
};

export const diamondMaterialPropList = {
  absorptionFactor: true,
  boostFactors: true,
  color: true,
  colorCorrection: true,
  diamondOrientedEnvMap: true,
  dispersion: true,
  envMapIndex: true,
  envMapIntensity: true,
  envMapRotationOffset: true,
  envMapRotationOffsetX: true,
  envMapRotationOffsetY: true,
  envMapRotationOffsetZ: true,
  geometryFactor: true,
  gammaFactor: true,
  name: true,
  normalOffset: true,
  rayBounces: true,
  reflectivity: true,
  refractiveIndex: true,
  squashFactor: true,
  transmission: true,
  transmissionMode: true,
  userData: true,
  wireframe: true,
};

export const iMaterialIgnoredUserData = [
  '__appliedMeshes',
  '__appliedMaterials',
  'setDirty',
];

export const typeTemplateNameMap = {
  MeshBasicMaterial: 'basic',
  MeshStandardMaterial: 'standard',
  MeshPhysicalMaterial: 'standard',
  MeshStandardMaterial2: 'standard',
  MeshBasicMaterial2: 'basic',
};

export function copyProps(source, target, keys) {
  for (const key of keys) {
    if (source[key] !== undefined) target[key] = source[key];
  }
  return target;
}

export function copyMaterialUserData(target, source) {
  target ??= {};
  for (const [key, value] of Object.entries(source ?? {})) {
    if (typeof value === 'function') continue;
    if (key === '__appliedMeshes' || key === '__appliedMaterials') continue;
    target[key] = value;
  }
  return target;
}

export function cleanUndefined(object) {
  for (const key of Object.keys(object)) if (object[key] === undefined) delete object[key];
  return object;
}

export const standardMaterialTemplate = {
  name: 'standard',
  materialType: 'standard',
};

export const basicMaterialTemplate = {
  name: 'basic',
  materialType: 'basic',
};
