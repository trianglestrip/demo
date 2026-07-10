export function setThreeRendererMode(_renderer, _mode, callback) {
  // The full WebGI implementation toggles internal renderer sub-passes.
  // Keep the call boundary so migrated passes can run while renderer internals move over.
  return callback();
}
