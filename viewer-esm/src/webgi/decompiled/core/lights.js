import { DirectionalLight } from '../three.js';

export class RandomizedDirectionalLight extends DirectionalLight {
  constructor(color, intensity) {
    super(color, intensity);
    this.randomParams = { positionRadius: 0.5, positionHeight: 5 };
    this.shadowParams = { bias: 0.001, normalBias: 0.02, radius: 4 };
  }
  randomizePosition(frame) {
    const r = this.randomParams.positionRadius || 0.5;
    const angle = frame * 0.618033988749895 * Math.PI * 2;
    this.position.set(Math.cos(angle) * r, this.randomParams.positionHeight || 5, Math.sin(angle) * r);
    this.updateShadowParams();
  }
  updateShadowParams() {
    if (this.shadow) {
      this.shadow.bias = this.shadowParams.bias || 0.001;
      this.shadow.normalBias = this.shadowParams.normalBias || 0.02;
      this.shadow.radius = this.shadowParams.radius || 4;
    }
  }
}
