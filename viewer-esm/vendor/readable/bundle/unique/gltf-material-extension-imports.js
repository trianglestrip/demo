/**
 * @layer unique
 * @file gltf-material-extension-imports.js
 * @size 6985 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class GLTFMaterialsThinFilmLayerExtensionImport {
  constructor(e) {
    this.parser = e, this.name = ThinFilmLayerPlugin.THIN_FILM_LAYER_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    return t.userData || (t.userData = {}), addThinFilmLayer(t), t.userData._thinFilmLayer =
      deserializeObject(n, t.userData._thinFilmLayer, !1, {}), Promise.resolve()
  }
}
class GLTFMaterialsCustomBumpMapExtensionImport {
  constructor(e) {
    this.parser = e, this.name = CustomBumpMapPlugin.CUSTOM_BUMP_MAP_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    var r;
    const n = this.parser,
      i = n.json.materials[e];
    if (!i.extensions || !i.extensions[this.name]) return Promise.resolve();
    const o = [],
      s = i.extensions[this.name];
    t.userData || (t.userData = {}), t.userData._hasCustomBump = !0, t.userData._customBumpScale =
      null !== (r = s.customBumpScale) && void 0 !== r ? r : 0;
    const a = s.customBumpMap;
    return a && o.push(n.assignTexture(t.userData, "_customBumpMap", a).then((e => {
      e.colorSpace = three_module.er$
    }))), Promise.all(o)
  }
}
class GLTFMaterialsAnisotropyExtensionImport {
  constructor(e) {
    this.parser = e, this.name = AnisotropyPlugin.ANISOTROPY_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    var r, n, i;
    const o = this.parser,
      s = o.json.materials[e];
    if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
    const a = [],
      l = s.extensions[this.name];
    t.userData || (t.userData = {}), t.userData._isAnisotropic = !0, t.userData
      ._anisotropyFactor = null !== (r = l.anisotropyFactor) && void 0 !== r ? r : 0, t.userData
      ._anisotropyNoise = null !== (i = null !== (n = l.anisotropyNoiseFactor) && void 0 !== n ?
        n : l.anisotropyNoise) && void 0 !== i ? i : 0;
    let {
      anisotropyDirectionMode: c,
      anisotropyDirection: u
    } = l;
    return c || (c = l.anisotropyTextureMode), u || (u = l.anisotropyRotation), t.userData
      ._anisotropyDirectionMode = c && "number" == typeof(null == u ? void 0 : u.index) ? c :
      "CONSTANT", "ROTATION" === c || "DIRECTION" === c ? a.push(o.assignTexture(t.userData,
        "_anisotropyDirectionMap", u).then((e => {
        e.colorSpace = three_module.er$
      }))) : t.userData._anisotropyDirection = null != u ? u : 0, Promise.all(a)
  }
  afterRoot(e) {
    var t;
    return null === (t = e.scene) || void 0 === t || t.traverse((e => {
      var t, r;
      if (!(null === (r = null === (t = e.material) || void 0 === t ? void 0 : t
          .userData) || void 0 === r ? void 0 : r._isAnisotropic)) return;
      const n = e.geometry;
      n.attributes.tangent || (n.computeTangents(), n.attributes.tangent.needsUpdate = !0)
    })), null
  }
}
class GLTFMaterialsFragmentClippingExtensionImport {
  constructor(e) {
    this.parser = e, this.name = FragmentClippingExtensionPlugin
      .FRAGMENT_CLIPPING_EXTENSION_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    return t.userData || (t.userData = {}), FragmentClippingExtensionPlugin.AddFragmentClipping(
      t), t.userData._fragmentClippingExt = deserializeObject(n, t.userData._fragmentClippingExt,
        !1, {}), Promise.resolve()
  }
}
class GLTFMaterialsNoiseBumpMaterialExtensionImport {
  constructor(e) {
    this.parser = e, this.name = NoiseBumpMaterialPlugin.NOISE_BUMP_MATERIAL_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    return t.userData || (t.userData = {}), addNoiseBumpMaterial(t), t.userData._noiseBumpMat =
      deserializeObject(n, t.userData._noiseBumpMat, !1, {}), Promise.resolve()
  }
}
class GLTFMaterialsVariantsExtensionImport {
  constructor(e) {
    this.parser = e, this.name = khrMaterialsVariantsGLTF
  }
  async afterRoot(e) {
    const t = this.parser,
      r = t.json;
    if (!r.extensions || !r.extensions[this.name]) return;
    const n = r.extensions[this.name].variants || [],
      i = ensureUniqueNames(n.map((e => e.name)));
    for (const n of e.scenes) n.traverse((e => {
      const n = t.associations.get(e);
      if (!n || void 0 === n.meshes || void 0 === n.primitives) return;
      const o = r.meshes[n.meshes].primitives[n.primitives].extensions;
      o && o[this.name] && (e.userData._variantMaterials = mappingsArrayToTable(o[this
        .name], i))
    }));
    await Promise.all(e.scenes.map((async e => {
      const r = [];
      return e.traverse((e => compatibleObject(e) && r.push((async e => {
          const r = e.material,
            n = e.userData._variantMaterials,
            i = [];
          for (const r in n) {
            const o = n[r];
            if (o.material) continue;
            const s = o.gltfMaterialIndex;
            i.push(t.getDependency("material", s).then((i => {
              e.material = i, t.assignFinalMaterial(e), n[r]
                .material = e.material
            })))
          }
          return Promise.all(i).then((() => {
            e.material = r
          }))
        })(e)))), e.userData.__importData || (e.userData.__importData = {}), e.userData
        .__importData[khrMaterialsVariantsGLTF] = {
          names: i
        }, Promise.all(r)
    })))
  }
}
class GLTFMaterialsSSBevelExtensionImport {
  constructor(e) {
    this.parser = e, this.name = SSBevelPlugin.SSBEVEL_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    return t.userData || (t.userData = {}), addSSBevel(t), t.userData._ssBevel =
      deserializeObject(n, t.userData._ssBevel, !1, {}), Promise.resolve()
  }
}
class GLTFMaterialsTriplanarMappingExtensionImport {
  constructor(e) {
    this.parser = e, this.name = TriplanarUVMappingPlugin.TRIPLANAR_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    t.userData || (t.userData = {});
    const i = t.userData;
    return i._triplanarMapping || (i._triplanarMapping = {}), i._triplanarMapping.enable = !0,
      void 0 === i._triplanarMapping.scaleFactor && (i._triplanarMapping.scaleFactor = 1),
      void 0 === i._triplanarMapping.blendFactor && (i._triplanarMapping.blendFactor = 1),
      void 0 === i._triplanarMapping.offsetFactor && (i._triplanarMapping.offsetFactor = 0), t
      .userData._triplanarMapping = deserializeObject(n, t.userData._triplanarMapping, !1, {}),
      Promise.resolve()
  }
}
class GLTFMaterialsClearcoatTintExtensionImport {
  constructor(e) {
    this.parser = e, this.name = ClearcoatTintPlugin.CLEARCOAT_TINT_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser.json.materials[e];
    if (!r.extensions || !r.extensions[this.name]) return Promise.resolve();
    const n = r.extensions[this.name];
    return t.userData || (t.userData = {}), addClearcoatTint(t), deserializeObject(n, t.userData
      ._clearcoatTint, !1, {}), Promise.resolve()
  }
}
class GLTFMaterialsGemInclusionsExtensionImport {
  constructor(e, t) {
    this.parser = e, this._viewer = t, this.name = GemRefractionPlugin
      .GEM_INCLUSIONS_GLTF_EXTENSION
  }
  async extendMaterialParams(e, t) {
    const r = this.parser,
      n = r.json.materials[e];
    if (!n.extensions || !n.extensions[this.name]) return Promise.resolve();
    const i = [],
      o = n.extensions[this.name];
    t.userData || (t.userData = {}), addGemInclusions(t, !1);
    const s = o.resources ? await this._viewer.assetManager.importConfigResources(o.resources) :
      void 0;
    return t.userData._gemInclusions = deserializeObject(o, t.userData._gemInclusions, !1, s),
      importTextures(o.roughnessMap, t, n, r, "roughnessMap", i), importTextures(o
        .incRoughnessMap, t, n, r, "incRoughnessMap", i), importTextures(o.inclusionMap, t, n, r,
        "inclusionMap", i), importTextures(o.normalMap, t, n, r, "normalMap", i), importTextures(o
        .inclusionNormalMap, t, n, r, "inclusionNormalMap", i), Promise.all(i)
  }
}

