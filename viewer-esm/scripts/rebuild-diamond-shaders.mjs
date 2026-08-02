import { readFileSync, writeFileSync } from 'fs';

const frag = readFileSync('results/diamond-frag.txt', 'utf8');
const vert = readFileSync('results/diamond-vert.txt', 'utf8');

const cubeNormalVert = `  varying vec3 vNormalW;

  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cubeNormalFrag = `  varying vec3 vNormalW;

  void main() {
    gl_FragColor = vec4(normalize(vNormalW) * 0.5 + 0.5, 1.0);
  }
`;

const out =
  `export const cubeNormalVert = ${JSON.stringify(cubeNormalVert)};

export const cubeNormalFrag = ${JSON.stringify(cubeNormalFrag)};

export const diamond_vert = ${JSON.stringify(vert)};

export const diamond_frag = ${JSON.stringify(frag)};
`;

writeFileSync('src/webgi/decompiled/materials/diamond-shaders.js', out);
console.log('written', out.length);
