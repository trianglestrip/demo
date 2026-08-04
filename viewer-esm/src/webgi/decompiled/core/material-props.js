export const basicMaterialPropList = {
  color: 1, opacity: 1, transparent: 1, side: 1, depthTest: 1, depthWrite: 1, visible: 1,
  alphaTest: 1, blending: 1, wireframe: 1, vertexColors: 1, fog: 1, toneMapped: 1,
};

export const diamondMaterialPropList = {
  color: 1, envMapIntensity: 1, reflectivity: 1, transmission: 1, refractiveIndex: 1,
  gammaFactor: 1, boostFactors: 1, absorptionFactor: 1, rIndexDelta: 1, squashFactor: 1,
  geometryFactor: 1, thinFilmFactor: 1, rayBounces: 1, envMapRotationOffset: 1,
};

export const physicalMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: 1, clearcoatMap: 1,
  envMapIntensity: 1, opacity: 1, transparent: 1, side: 1, depthWrite: 1, reflectivity: 1,
  sheen: 1, iridescence: 1, transmission: 1, ior: 1, thickness: 1, attenuationColor: 1,
};

export const standardMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, envMapIntensity: 1, opacity: 1, transparent: 1,
  side: 1, depthWrite: 1, emissive: 1, emissiveIntensity: 1, flatShading: 1, wireframe: 1,
};

export const iMaterialIgnoredUserData = [
  'pluginsDisabled', 'ssaoCastDisabled', 'ssreflDisabled', 'bloomDisabled', 'lutIndex',
  'postTonemap', 'separateEnvMapIntensity', 'castShadow', 'doubleSided', 'alphaMode',
];
