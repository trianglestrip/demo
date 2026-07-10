export async function resolvePluginCacheStorage(options = {}, globalObject = globalThis) {
  if (options.caching === false) return undefined;
  return globalObject.caches?.open
    ? globalObject.caches.open('webgi-cache-storage')
    : undefined;
}
