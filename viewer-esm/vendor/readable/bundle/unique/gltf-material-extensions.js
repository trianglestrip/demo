/**
 * @layer unique
 * @file gltf-material-extensions.js
 * @size 10020 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class GLTFMaterialsUnlitExtension {
  constructor() {
    this.name = EXTENSIONS.KHR_MATERIALS_UNLIT
  }
  getMaterialType() {
    return GLTFLoader.ObjectConstructors.MeshBasicMaterial
  }
  extendParams(e, t, r) {
    const n = [];
    e.color = new three_module.Color /* Q1f */(1, 1, 1), e.opacity = 1;
    const i = t.pbrMetallicRoughness;
    if (i) {
      if (Array.isArray(i.baseColorFactor)) {
        const t = i.baseColorFactor;
        e.color.setRGB(t[0], t[1], t[2], three_module.LinearSRGBColorSpace /* Zr2 */), e.opacity = t[3]
      }
      void 0 !== i.baseColorTexture && n.push(r.assignTexture(e, "map", i.baseColorTexture,
        three_module.er$))
    }
    return Promise.all(n)
  }
}
class GLTFMaterialsEmissiveStrengthExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_EMISSIVE_STRENGTH
  }
  extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name].emissiveStrength;
    return void 0 !== n && (t.emissiveIntensity = n), Promise.resolve()
  }
}
class GLTFMaterialsClearcoatExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_CLEARCOAT
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    if (void 0 !== o.clearcoatFactor && (t.clearcoat = o.clearcoatFactor), void 0 !== o
      .clearcoatTexture && i.push(r.assignTexture(t, "clearcoatMap", o.clearcoatTexture)),
      void 0 !== o.clearcoatRoughnessFactor && (t.clearcoatRoughness = o
      .clearcoatRoughnessFactor), void 0 !== o.clearcoatRoughnessTexture && i.push(r
        .assignTexture(t, "clearcoatRoughnessMap", o.clearcoatRoughnessTexture)), void 0 !== o
      .clearcoatNormalTexture && (i.push(r.assignTexture(t, "clearcoatNormalMap", o
        .clearcoatNormalTexture)), void 0 !== o.clearcoatNormalTexture.scale)) {
      const e = o.clearcoatNormalTexture.scale;
      t.clearcoatNormalScale = new three_module.Vector2 /* I9Y */(e, e)
    }
    return Promise.all(i)
  }
}
class GLTFMaterialsIridescenceExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_IRIDESCENCE
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.iridescenceFactor && (t.iridescence = o.iridescenceFactor), void 0 !== o
      .iridescenceTexture && i.push(r.assignTexture(t, "iridescenceMap", o.iridescenceTexture)),
      void 0 !== o.iridescenceIor && (t.iridescenceIOR = o.iridescenceIor), void 0 === t
      .iridescenceThicknessRange && (t.iridescenceThicknessRange = [100, 400]), void 0 !== o
      .iridescenceThicknessMinimum && (t.iridescenceThicknessRange[0] = o
        .iridescenceThicknessMinimum), void 0 !== o.iridescenceThicknessMaximum && (t
        .iridescenceThicknessRange[1] = o.iridescenceThicknessMaximum), void 0 !== o
      .iridescenceThicknessTexture && i.push(r.assignTexture(t, "iridescenceThicknessMap", o
        .iridescenceThicknessTexture)), Promise.all(i)
  }
}
class GLTFMaterialsSheenExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_SHEEN
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [];
    t.sheenColor = new three_module.Color /* Q1f */(0, 0, 0), t.sheenRoughness = 0, t.sheen = 1;
    const o = n.extensions[this.name];
    if (void 0 !== o.sheenColorFactor) {
      const e = o.sheenColorFactor;
      t.sheenColor.setRGB(e[0], e[1], e[2], three_module.LinearSRGBColorSpace /* Zr2 */)
    }
    return void 0 !== o.sheenRoughnessFactor && (t.sheenRoughness = o.sheenRoughnessFactor),
      void 0 !== o.sheenColorTexture && i.push(r.assignTexture(t, "sheenColorMap", o
        .sheenColorTexture, three_module.er$)), void 0 !== o.sheenRoughnessTexture && i.push(r
        .assignTexture(t, "sheenRoughnessMap", o.sheenRoughnessTexture)), n.extras && void 0 !== n
      .extras.sheenFactor && (t.sheen = n.extras.sheenFactor, delete n.extras.sheenFactor),
      Promise.all(i)
  }
}
class GLTFMaterialsTransmissionExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_TRANSMISSION
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.transmissionFactor && (t.transmission = o.transmissionFactor), void 0 !==
      o.transmissionTexture && i.push(r.assignTexture(t, "transmissionMap", o
        .transmissionTexture)), Promise.all(i)
  }
}
class GLTFMaterialsVolumeExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_VOLUME
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    t.thickness = void 0 !== o.thicknessFactor ? o.thicknessFactor : 0, void 0 !== o
      .thicknessTexture && i.push(r.assignTexture(t, "thicknessMap", o.thicknessTexture)), t
      .attenuationDistance = o.attenuationDistance || 1 / 0;
    const s = o.attenuationColor || [1, 1, 1];
    return t.attenuationColor = (new three_module.Color /* Q1f */).setRGB(s[0], s[1], s[2], three_module.LinearSRGBColorSpace /* Zr2 */),
      Promise.all(i)
  }
}
class GLTFMaterialsIorExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_IOR
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    return t.ior = void 0 !== n.ior ? n.ior : 1.5, Promise.resolve()
  }
}
class GLTFMaterialsSpecularExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_SPECULAR
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    t.specularIntensity = void 0 !== o.specularFactor ? o.specularFactor : 1, void 0 !== o
      .specularTexture && i.push(r.assignTexture(t, "specularIntensityMap", o.specularTexture));
    const s = o.specularColorFactor || [1, 1, 1];
    return t.specularColor = (new three_module.Color /* Q1f */).setRGB(s[0], s[1], s[2], three_module.LinearSRGBColorSpace /* Zr2 */),
      void 0 !== o.specularColorTexture && i.push(r.assignTexture(t, "specularColorMap", o
        .specularColorTexture, three_module.er$)), Promise.all(i)
  }
}
class GLTFMaterialsBumpExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.EXT_MATERIALS_BUMP
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return t.bumpScale = void 0 !== o.bumpFactor ? o.bumpFactor : 1, void 0 !== o.bumpTexture && i
      .push(r.assignTexture(t, "bumpMap", o.bumpTexture)), Promise.all(i)
  }
}
class GLTFMaterialsAnisotropyExtension {
  constructor(e) {
    this.parser = e, this.name = EXTENSIONS.KHR_MATERIALS_ANISOTROPY
  }
  getMaterialType(e) {
    const t = this.parser.json.materials[e];
    return t.extensions && t.extensions[this.name] ? GLTFLoader.ObjectConstructors
      .MeshPhysicalMaterial : null
  }
  extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.anisotropyStrength && (t.anisotropy = o.anisotropyStrength), void 0 !== o
      .anisotropyRotation && (t.anisotropyRotation = o.anisotropyRotation), void 0 !== o
      .anisotropyTexture && i.push(r.assignTexture(t, "anisotropyMap", o.anisotropyTexture)),
      Promise.all(i)
  }
}
class GLTFMaterialsBumpMapExtension {
  constructor(e) {
    this.parser = e, this.name = ext_names_GLTFMaterialsBumpMapExtensionName
  }
  async extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.bumpScale && (t.bumpScale = o.bumpScale), void 0 !== o.bumpTexture && i
      .push(r.assignTexture(t, "bumpMap", o.bumpTexture)), Promise.all(i)
  }
}
class GLTFMaterialsDisplacementMapExtension {
  constructor(e) {
    this.parser = e, this.name = GLTFMaterialsDisplacementMapExtensionName
  }
  async extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.displacementScale && (t.displacementScale = o.displacementScale),
      void 0 !== o.displacementBias && (t.displacementBias = o.displacementBias), void 0 !== o
      .displacementTexture && i.push(r.assignTexture(t, "displacementMap", o
      .displacementTexture)), Promise.all(i)
  }
}
class GLTFMaterialsLightMapExtension {
  constructor(e) {
    this.parser = e, this.name = GLTFMaterialsLightMapExtensionName
  }
  async extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.lightMapIntensity && (t.lightMapIntensity = o.lightMapIntensity),
      void 0 !== o.lightMapTexture && i.push(r.assignTexture(t, "lightMap", o.lightMapTexture)),
      Promise.all(i)
  }
}
class GLTFMaterialsAlphaMapExtension {
  constructor(e) {
    this.parser = e, this.name = GLTFMaterialsAlphaMapExtensionName
  }
  async extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    return void 0 !== o.alphaTexture && i.push(r.assignTexture(t, "alphaMap", o.alphaTexture)),
      Promise.all(i)
  }
}

