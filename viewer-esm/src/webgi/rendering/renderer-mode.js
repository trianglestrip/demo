const MODE_FLAGS = [
  'backgroundRender',
  'transparentRender',
  'shadowMapRender',
  'mainRenderPass',
  'opaqueRender',
  'transmissionRender',
  'sceneRender',
  'screenSpaceRendering',
];

export function setThreeRendererMode(renderer, mode, callback) {
  const userData = renderer?.userData ?? {};
  const saved = {};
  if (mode && typeof mode === 'object') {
    for (const flag of MODE_FLAGS) saved[flag] = userData[flag];
    for (const flag of MODE_FLAGS) {
      if (mode[flag] !== undefined) userData[flag] = mode[flag];
    }
  }
  if (typeof callback === 'function') callback();
  if (mode && typeof mode === 'object') {
    for (const flag of MODE_FLAGS) userData[flag] = saved[flag];
  }
}
