export function getOrCall(value, ...args) {
  return typeof value === 'function' ? value(...args) : value;
}

export function shaderReplaceString(source, search, replacement, { prepend = false } = {}) {
  if (!source || !search) return source;
  const index = source.indexOf(search);
  if (index < 0) return source;
  return prepend
    ? source.slice(0, index) + replacement + source.slice(index)
    : source.slice(0, index) + replacement + source.slice(index + search.length);
}

export function updateMaterialDefines(defines, material) {
  material.defines ??= {};
  for (const [key, value] of Object.entries(defines ?? {})) {
    if (material.defines[key] !== value) {
      material.defines[key] = value;
      material.needsUpdate = true;
    }
  }
}

import { NoColorSpace, SRGBColorSpace, LinearSRGBColorSpace } from '../three.js';

const RGBM16ColorSpace = 'rgbm-16';

function getTexelDecodingFunction(name, colorSpace) {
  if (!colorSpace || colorSpace === NoColorSpace || colorSpace === LinearSRGBColorSpace) {
    return `#define ${name}( value ) ( value )`;
  }
  if (colorSpace === SRGBColorSpace || colorSpace === 'srgb') {
    return `#define ${name}( value ) vec4( mix( (value).rgb / 12.92, pow( (value).rgb + vec3(0.055) ) / vec3(1.055), vec3(2.4) ), (value).a )`;
  }
  if (colorSpace === RGBM16ColorSpace || colorSpace === 'rgbm-16') {
    return `#define ${name}( value ) vec4( (value).rgb * (value).a * 16.0, 1.0 )`;
  }
  return `#define ${name}( value ) ( value )`;
}

export function getTexelDecoding(id, colorSpace) {
  return getTexelDecodingFunction(id + 'TexelToLinear', colorSpace ?? SRGBColorSpace) + '\n';
}
