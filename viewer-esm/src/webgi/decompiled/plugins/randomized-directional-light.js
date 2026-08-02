import { Color, DirectionalLight, Vector2, Vector3 } from '../three.js';

export const PRNGTypes = {
  sfc32: 'sfc32',
  mulberry32: 'mulberry32',
  xoshiro128ss: 'xoshiro128ss',
};

export class PRNGBase {
  static _xfnv1a(str) {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) hash = Math.imul(hash ^ str.charCodeAt(i), 16777619);
    return () => {
      hash += hash << 13;
      hash ^= hash >>> 7;
      hash += hash << 3;
      hash ^= hash >>> 17;
      return (hash += hash << 5) >>> 0;
    };
  }
}

export class Mulberry32 extends PRNGBase {
  constructor(str) {
    super();
    this.a = Mulberry32._xfnv1a(str)();
  }
  next() {
    let t = (this.a += 1831565813);
    t = Math.imul(t ^ t >>> 15, 1 | t);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

export class Sfc32 extends PRNGBase {
  constructor(str) {
    super();
    const seed = Sfc32._xfnv1a(str);
    this.a = seed();
    this.b = seed();
    this.c = seed();
    this.d = seed();
  }
  next() {
    this.a >>>= 0;
    this.b >>>= 0;
    this.c >>>= 0;
    this.d >>>= 0;
    let t = this.a + this.b | 0;
    this.a = this.b ^ this.b >>> 9;
    this.b = this.c + (this.c << 3) | 0;
    this.c = this.c << 21 | this.c >>> 11;
    this.d = this.d + 1 | 0;
    t = t + this.d | 0;
    this.c = this.c + t | 0;
    return (t >>> 0) / 4294967296;
  }
}

export class Xoshiro128ss extends PRNGBase {
  constructor(str) {
    super();
    const seed = Xoshiro128ss._xfnv1a(str);
    this.a = seed();
    this.b = seed();
    this.c = seed();
    this.d = seed();
  }
  next() {
    const t = this.b << 9;
    let r = 5 * this.b;
    r = 9 * (r << 7 | r >>> 25);
    this.c ^= this.a;
    this.d ^= this.b;
    this.b ^= this.c;
    this.a ^= this.d;
    this.c ^= t;
    this.d = this.d << 11 | this.d >>> 21;
    return (r >>> 0) / 4294967296;
  }
}

export class SeededRandom {
  constructor(str, prng = PRNGTypes.sfc32) {
    this.str = str;
    this.prng = prng;
    this.generator = this._initializeGenerator();
  }
  next() {
    return this.generator.next();
  }
  _initializeGenerator() {
    if (this.str === null || this.str === undefined) return this.wrap();
    switch (this.prng) {
      case PRNGTypes.sfc32: return new Sfc32(this.str);
      case PRNGTypes.mulberry32: return new Mulberry32(this.str);
      case PRNGTypes.xoshiro128ss: return new Xoshiro128ss(this.str);
      default: return this.wrap();
    }
  }
  wrap() {
    return { next: () => Math.random() };
  }
}

export class DirectionalLight2 extends DirectionalLight {
  get lightObject() {
    return this;
  }
  get modelObject() {
    return this;
  }
  constructor(color, intensity) {
    super();
    this.assetType = 'light';
    this.isDirectionalLight2 = true;
    this.color = new Color(color);
    this.intensity = intensity || 1;
    this.target.position.set(0, 0, -1);
    this.add(this.target);
  }
}

export function getSample(sample, normalDirection, spread) {
  const t = normalDirection.clone().normalize();
  const n = new Vector3(0, -t.z, t.y).normalize();
  const i = new Vector3().crossVectors(t, n).normalize();
  const o = sample;
  o.x = 2 * o.x * Math.PI;
  o.y = 1 - o.y * spread;
  const s = Math.sqrt(1 - o.y * o.y);
  return n.multiplyScalar(Math.cos(o.x) * s).add(i.multiplyScalar(Math.sin(o.x) * s)).add(t.multiplyScalar(o.y));
}

export class RandomizedDirectionalLight extends DirectionalLight2 {
  constructor(color, intensity, shadowParams, randomParams) {
    super(color, intensity);
    this._shadowParams = {
      enabled: true,
      radius: 2,
      width: 1024,
      height: 1024,
      bias: -0.001,
      normalBias: 0,
      near: 1.5,
      far: 4,
      frustumSize: 4,
    };
    this._randomParams = {
      focus: 1,
      spread: 0.01,
      distanceScale: 50,
      minDistanceScale: new Vector3(10, 10, 10),
      normalDirection: new Vector3(0.01, 0.98, 0.01).normalize(),
      direction: new Vector3(-0.9, 0.5, -1),
    };
    this.isRandomizedDirectionalLight = true;
    this.shadowParams = shadowParams ?? {};
    this.randomParams = randomParams ?? {};
    this.updateShadowParams = this.updateShadowParams.bind(this);
  }
  get shadowParams() {
    return this._shadowParams;
  }
  set shadowParams(params) {
    Object.keys(params).forEach((key) => params[key] === undefined && delete params[key]);
    this._shadowParams = { ...this._shadowParams, ...params };
    this.updateShadowParams();
  }
  get randomParams() {
    return this._randomParams;
  }
  set randomParams(params) {
    Object.keys(params).forEach((key) => params[key] === undefined && delete params[key]);
    Object.assign(this._randomParams, params);
  }
  updateShadowParams() {
    this.castShadow = this._shadowParams.enabled;
    this.shadow.mapSize.x = this._shadowParams.width;
    this.shadow.mapSize.y = this._shadowParams.height;
    this.shadow.bias = this._shadowParams.bias;
    this.shadow.normalBias = this._shadowParams.normalBias;
    this.refreshShadowCamNearFar();
    this.shadow.radius = this._shadowParams.radius;
    this.shadow.camera.right = this._shadowParams.frustumSize / 2;
    this.shadow.camera.left = -this._shadowParams.frustumSize / 2;
    this.shadow.camera.top = this._shadowParams.frustumSize / 2;
    this.shadow.camera.bottom = -this._shadowParams.frustumSize / 2;
    this.shadow.camera.updateProjectionMatrix();
    this.matrixWorldNeedsUpdate = true;
  }
  randomizePosition(frameNumber, focus = null, spread = null) {
    const rng = new SeededRandom(frameNumber.toString());
    const direction = new Vector2(rng.next() * Math.PI * 2, Math.asin(2 * rng.next() - 1));
    let o = new Vector3(Math.cos(direction.x) * Math.cos(direction.y), Math.sin(direction.y), Math.sin(direction.x) * Math.cos(direction.y));
    const sample = new Vector2();
    for (let i = 0; i < 5; i++) {
      sample.set(rng.next(), rng.next());
      o = getSample(sample, this._randomParams.normalDirection, 0.4);
      if (rng.next() < Math.sqrt(focus ?? this._randomParams.focus)) {
        sample.set(rng.next(), rng.next());
        o = getSample(sample, this._randomParams.direction, Math.pow((spread ?? this._randomParams.spread) / 2, 2));
      }
      const dot = o.dot(this._randomParams.normalDirection);
      if (dot > 0 && dot < 0.4) break;
    }
    o.normalize();
    o.multiplyScalar(this._randomParams.distanceScale);
    this.position.set(0, 0, 0);
    this.target.position.copy(o.normalize().negate());
    this.target.updateMatrixWorld();
    this.refreshShadowCamNearFar();
    this.updateMatrixWorld();
  }
  refreshShadowCamNearFar() {
    const distance = new Vector3().subVectors(this.target.position, this.shadow.camera.position).length();
    this.shadow.camera.near = distance - this._shadowParams.near * this._shadowParams.frustumSize / 2;
    this.shadow.camera.far = distance + this._shadowParams.far * this._shadowParams.frustumSize / 2;
  }
  dispose() {}
  get uiConfig() {
    if (this._uiConfig) return this._uiConfig;
  }
  fromJSON(data, meta) {
    if (!super.fromJSON(data, meta)) return null;
    this.updateShadowParams();
    return this;
  }
}
