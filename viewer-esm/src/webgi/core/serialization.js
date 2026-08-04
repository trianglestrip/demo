export function serializeObject(source, includePrivate = false, meta) {
  const out = {};
  for (const [key, value] of Object.entries(source ?? {})) {
    if (!includePrivate && key.startsWith('_')) continue;
    if (typeof value === 'function') continue;
    if (key === 'viewer') continue;
    if (key === 'materialObject') continue;
    out[key] = serializeValue(value, includePrivate, meta);
  }
  return out;
}

export function deserializeObject(source, target, includePrivate = false, meta) {
  if (!source || !target) return target;
  for (const [key, value] of Object.entries(source)) {
    if (!includePrivate && key.startsWith('_')) continue;
    if (key === 'type') continue;
    target[key] = deserializeValue(value, meta);
  }
  return target;
}

function serializeValue(value, includePrivate, meta) {
  if (value == null) return value;
  if (Array.isArray(value)) return value.map((item) => serializeValue(item, includePrivate, meta));
  if (typeof value !== 'object') return value;
  if (value.isTexture || value.isMaterial || value.isObject3D) return value.uuid ?? value.name ?? null;
  if (typeof value.toJSON === 'function' && value.assetType) return value.toJSON(meta);
  if (value.constructor && value.constructor !== Object) return value;
  return serializeObject(value, includePrivate, meta);
}

function deserializeValue(value, meta) {
  if (value == null) return value;
  if (Array.isArray(value)) return value.map((item) => deserializeValue(item, meta));
  if (typeof value !== 'object') return value;
  return value;
}
