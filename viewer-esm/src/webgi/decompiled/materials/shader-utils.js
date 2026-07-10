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

export function getTexelDecoding(_id, _colorSpace) {
  return '';
}
