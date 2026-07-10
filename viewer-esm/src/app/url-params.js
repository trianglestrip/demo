export function getUrlQueryParam(name, defaultValue = null) {
  return new URLSearchParams(location.search).get(name) ?? defaultValue;
}

export function isEnabled(paramName, defaultValue, getParam = getUrlQueryParam) {
  const raw = (getParam(paramName, defaultValue) || '').toLowerCase();
  return !['false', 'no', 'f'].includes(raw);
}

export function isEnabledUnlessOff(paramName, defaultValue, getParam = getUrlQueryParam) {
  const raw = (getParam(paramName, defaultValue) || '').toLowerCase();
  return !['no', 'false', 'f'].includes(raw);
}
