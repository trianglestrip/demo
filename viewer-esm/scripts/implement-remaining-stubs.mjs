/**
 * implement-remaining-stubs.mjs
 * 1) 删除 remaining-stubs.js 中重复/未用的 stub（真实实现在别处：getOrCall/randomHelpers/setupObject3dModel/matDefine/uniform）
 * 2) 把被真实调用的小工具 stub 替换为手写实现
 * 3) 清理调用方多余的 import（fragment-clipping / ss-contact-shadows）
 */
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const STUB = join(__dirname, '..', 'src', 'webgi', 'decompiled', 'generated', 'remaining-stubs.js');
const FC = join(__dirname, '..', 'src', 'webgi', 'decompiled', 'plugins', 'fragment-clipping-plugin.js');
const SSC = join(__dirname, '..', 'src', 'webgi', 'decompiled', 'plugins', 'ss-contact-shadows-plugin.js');

// ---- 1) 删除重复/未用 stub（正则匹配 defaultStub 行）----
const remove = ['getOrCall', 'randomHelpers', 'setupObject3dModel', 'matDefine', 'uniform'];
let src = readFileSync(STUB, 'utf8');
for (const name of remove) {
  const re = new RegExp(`export function ${name}\\(\\.\\.\\.args\\) \\{ return defaultStub\\('${name}', args\\); \\}\\n\\n?`, 'g');
  const before = src.length;
  src = src.replace(re, '');
  console.log(`removed ${name}: ${before - src.length} chars`);
}

// ---- 2) 实现真实工具函数（替换 defaultStub 行）----
const impls = {
  getUrlQueryParam: `export function getUrlQueryParam(name, url = window.location?.search ?? '') {
  const params = new URLSearchParams(url.startsWith('?') || url.startsWith('http') ? url : '?' + url);
  return params.get(name);
}`,
  createDiv: `export function createDiv(options = {}) {
  const el = document.createElement('div');
  if (options.classList) el.classList.add(...options.classList);
  if (options.id) el.id = options.id;
  if (options.addToBody !== false) document.body.appendChild(el);
  return el;
}`,
  copyProps: `export function copyProps(source, target, props) {
  if (!source || !target) return target;
  if (props) {
    for (const key of props) if (source[key] !== undefined) target[key] = source[key];
  } else {
    Object.assign(target, source);
  }
  return target;
}`,
  basicMaterialPropList: `export const basicMaterialPropList = {
  color: 1, opacity: 1, transparent: 1, side: 1, depthTest: 1, depthWrite: 1, visible: 1,
  alphaTest: 1, blending: 1, wireframe: 1, vertexColors: 1, fog: 1, toneMapped: 1,
};`,
  physicalMaterialPropList: `export const physicalMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, clearcoat: 1, clearcoatRoughness: 1, clearcoatMap: 1,
  envMapIntensity: 1, opacity: 1, transparent: 1, side: 1, depthWrite: 1, reflectivity: 1,
  sheen: 1, iridescence: 1, transmission: 1, ior: 1, thickness: 1, attenuationColor: 1,
};`,
  standardMaterialPropList: `export const standardMaterialPropList = {
  color: 1, metalness: 1, roughness: 1, envMapIntensity: 1, opacity: 1, transparent: 1,
  side: 1, depthWrite: 1, emissive: 1, emissiveIntensity: 1, flatShading: 1, wireframe: 1,
};`,
  diamondMaterialPropList: `export const diamondMaterialPropList = {
  color: 1, envMapIntensity: 1, reflectivity: 1, transmission: 1, refractiveIndex: 1,
  gammaFactor: 1, boostFactors: 1, absorptionFactor: 1, rIndexDelta: 1, squashFactor: 1,
  geometryFactor: 1, thinFilmFactor: 1, rayBounces: 1, envMapRotationOffset: 1,
};`,
  iMaterialIgnoredUserData: `export const iMaterialIgnoredUserData = [
  'pluginsDisabled', 'ssaoCastDisabled', 'ssreflDisabled', 'bloomDisabled', 'lutIndex',
  'postTonemap', 'separateEnvMapIntensity', 'castShadow', 'doubleSided', 'alphaMode',
];`,
  khrMaterialsVariantsGLTF: `export function khrMaterialsVariantsGLTF() { return 'KHR_materials_variants'; }`,
};
for (const [name, impl] of Object.entries(impls)) {
  const re = new RegExp(`export (?:function|const) ${name}\\(\\.\\.\\.args\\) \\{ return defaultStub\\('${name}', args\\); \\}`, 'g');
  if (re.test(src)) {
    src = src.replace(re, impl);
    console.log(`implemented ${name}`);
  } else {
    console.log(`SKIP ${name}: stub pattern not found`);
  }
}
writeFileSync(STUB, src, 'utf8');

// ---- 3) 清理调用方多余 import ----
let fc = readFileSync(FC, 'utf8');
fc = fc.replace(/^\s*uniform, matDefine, shaderReplaceString\s*$/m, '    shaderReplaceString');
writeFileSync(FC, fc, 'utf8');
console.log('fragment-clipping import cleaned');

let ssc = readFileSync(SSC, 'utf8');
ssc = ssc.replace(/shaderReplaceString, matDefine, uiFolder, uiSlider, uiToggle, serialize, uniform, glsl as z/, 'shaderReplaceString, uiFolder, uiSlider, uiToggle, serialize, glsl as z');
writeFileSync(SSC, ssc, 'utf8');
console.log('ss-contact-shadows import cleaned');
