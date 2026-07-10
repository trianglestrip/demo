export const cubeNormalVert = `
  varying vec3 vNormalW;

  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cubeNormalFrag = `
  varying vec3 vNormalW;

  void main() {
    gl_FragColor = vec4(normalize(vNormalW) * 0.5 + 0.5, 1.0);
  }
`;

export const diamond_vert = `
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying vec3 vViewPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    vNormal = normal;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    vUv = uv;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const diamond_frag = `
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying vec3 vViewPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  uniform vec3 color;
  uniform float envMapIntensity;
  uniform float reflectivity;
  uniform float transmission;
  uniform float refractiveIndex;
  uniform float gammaFactor;
  uniform vec3 boostFactors;
  uniform int transmissionMode;

  #glMarker diamondFragFlag

  void main() {
    vec3 normalDir = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - max(dot(normalDir, viewDir), 0.0), 3.0);
    vec3 base = color * boostFactors * max(envMapIntensity, 0.0);
    base += vec3(fresnel * reflectivity);
    base = mix(base, vec3(1.0), clamp(transmission * 0.25, 0.0, 1.0));
    gl_FragColor = vec4(pow(base, vec3(1.0 / max(gammaFactor, 0.0001))), 1.0);
  }
`;
