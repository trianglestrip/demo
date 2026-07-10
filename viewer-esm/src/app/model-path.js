export function normalizeModelPath(rawPath) {
  let resolved = rawPath;

  if (resolved.startsWith('pixo://')) {
    resolved = resolved.replace('pixo://', 'https://demo-assets.pixotronics.com/pixo/');
  }

  if (resolved.startsWith('https://www.dropbox.com')) {
    resolved = resolved.replace('www.dropbox.com', 'dl.dropboxusercontent.com');
    resolved = resolved.slice(0, resolved.indexOf('?'));
  }

  return resolved;
}

export function resolveModelPath(getParam, fallbackPath) {
  const fromQuery = getParam('m') || getParam('model');
  return normalizeModelPath(fromQuery || fallbackPath);
}
