export async function addBasePlugins(viewer, _options = {}) {
  // Full plugin set is migrated incrementally. This preserves the public helper
  // and refreshes the renderer pipeline after already-available plugins register.
  viewer.renderer.refreshPipeline();
  return viewer;
}
