import { GenericExtensionPlugin } from './pp-plugins.js';
import { shaderReplaceString } from '../generated/remaining-stubs.js';

export class GammaCorrectionExtension {
  constructor() {
    this.enabled = true;
  }
  shaderExtender(shader, renderer) {
    if (!this.enabled) return;
    shader.fragmentShader = shaderReplaceString(shader.fragmentShader, '#glMarker',
      'gl_FragColor = LinearTosRGB(gl_FragColor);\n#glMarker'
    );
  }
  computeCacheKey(renderer) {
    return this.enabled ? '1' : '0';
  }
  isCompatible(renderer) {
    return true;
  }
}

export class GammaCorrectionPlugin extends GenericExtensionPlugin {
  generateExtension(renderer) {
    return new GammaCorrectionExtension();
  }
}
GammaCorrectionPlugin.PluginType = 'GammaCorrection';
