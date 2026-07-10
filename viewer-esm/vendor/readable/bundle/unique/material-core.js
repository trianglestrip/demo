/**
 * @layer unique
 * @file material-core.js
 * @size 33591 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class MaterialExtender {
  static ApplyMaterialExtensions(e, t, r, n) {
    for (const i of r) this.ApplyMaterialExtension(e, t, i, n)
  }
  static ApplyMaterialExtension(e, t, r, n) {
    var i, o;
    let s = null !== (i = Fe(r.parsFragmentSnippet, n, e)) && void 0 !== i ? i : "";
    s.length && (t.fragmentShader = shaderReplaceString(t.fragmentShader, this.VoidMain, "\n" +
        s + "\n", {
          prepend: !0
        })), s = null !== (o = Fe(r.parsVertexSnippet, n, e)) && void 0 !== o ? o : "", s
      .length && (t.vertexShader = shaderReplaceString(t.vertexShader, this.VoidMain, "\n" + s +
        "\n", {
          prepend: !0
        })), r.extraUniforms && (t.uniforms = Object.assign(t.uniforms, r.extraUniforms)), r
      .extraDefines && updateMaterialDefines(r.extraDefines, e), r.shaderExtender && r
      .shaderExtender(t, e, n), e.lastShader = t
  }
  static CacheKeyForExtensions(e, t) {
    let r = "";
    for (const n of t) r += this.CacheKeyForExtension(e, n);
    return r
  }
  static CacheKeyForExtension(e, t) {
    let r = "";
    return t.customCacheKey && (r += t.customCacheKey), t.computeCacheKey && (r += t
      .computeCacheKey(e)), t.extraDefines && Object.values(t.extraDefines).forEach((e => r +=
      e)), r
  }
  static RegisterExtensions(e, t) {
    const r = [];
    if (t)
      for (const n of t) n.isCompatible && n.isCompatible(e) && (r.push(n), n.uuid || (n.uuid =
        esm_browser_v4()), n.__setDirty || (n.__setDirty = () => {
        n.updateVersion || (n.updateVersion = 0), n.updateVersion++
      }), n.setDirty || (n.setDirty = n.__setDirty));
    e.materialExtensions = r, e.__ext_beforeRenderListen || (e.__ext_beforeRenderListen = !0, e
        .addEventListener("beforeRender", (t => materialBeforeRender(e, t)))), e
      .__ext_afterRenderListen || (e.__ext_afterRenderListen = !0, e.addEventListener(
        "afterRender", (t => materialAfterRender(e, t)))), e.__ext_addToMeshListen || (e
        .__ext_addToMeshListen = !0, e.addEventListener("addToMesh", (t => {
          var r, n;
          if (e.materialExtensions)
            for (const i of e.materialExtensions) null === (r = i.onAddToMesh) || void 0 ===
              r || r.call(i, null !== (n = t.mesh) && void 0 !== n ? n : t.object, e)
        }))), e.__ext_removeFromMeshListen || (e.__ext_removeFromMeshListen = !0, e
        .addEventListener("removeFromMesh", (t => {
          var r, n;
          if (e.materialExtensions)
            for (const i of e.materialExtensions) null === (r = i.onRemoveFromMesh) ||
              void 0 === r || r.call(i, null !== (n = t.mesh) && void 0 !== n ? n : t.object,
                e)
        }))), e.__ext_materialUpdateListen || (e.__ext_materialUpdateListen = !0, e
        .addEventListener("materialUpdate", (t => {
          var r;
          if (e.materialExtensions)
            for (const t of e.materialExtensions) null === (r = t.onMaterialUpdate) ||
              void 0 === r || r.call(t, e)
        })));
    for (const t of r) t.onRegister && t.onRegister(e);
    return r
  }
}
class AShaderMaterial2 extends three_module.ShaderMaterial /* BKk */ {
  constructor(e, t = !1) {
    var r;
    super(e), this.typeSlug = "shaderMat", this.assetType = "material", this.materialObject =
      this, this.materialExtensions = [], this.isRawShaderMaterial = !1, this
      .extraUniformsToUpload = {}, t && (this.isRawShaderMaterial = !0, this.type =
        "RawShaderMaterial"), this.materialExtensions = MaterialExtender.RegisterExtensions(
        this, null !== (r = null == e ? void 0 : e.customMaterialExtensions) && void 0 !== r ?
        r : [])
  }
  registerMaterialExtensions(e) {
    this.materialExtensions = [...this.materialExtensions, ...MaterialExtender
      .RegisterExtensions(this, e)
    ]
  }
  unregisterMaterialExtensions(e) {}
  onBeforeCompile(e, t) {
    MaterialExtender.ApplyMaterialExtensions(this, e, this.materialExtensions, t), this
      .dispatchEvent({
        type: "beforeCompile",
        shader: e,
        renderer: t
      }), e.fragmentShader = e.fragmentShader.replaceAll("#glMarker", "// "), super
      .onBeforeCompile(e, t)
  }
  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this
      .materialExtensions)
  }
  onBeforeRender(e, t, r, n, i) {
    super.onBeforeRender(e, t, r, n, i), this.dispatchEvent({
      type: "beforeRender",
      renderer: e,
      scene: t,
      camera: r,
      geometry: n,
      object: i
    })
  }
  onAfterRender(e, t, r, n, i) {
    super.onAfterRender(e, t, r, n, i), this.dispatchEvent({
      type: "afterRender",
      renderer: e,
      scene: t,
      camera: r,
      geometry: n,
      object: i
    })
  }
  setDirty(e) {
    this.needsUpdate = !0, this.dispatchEvent({
      ...e,
      type: "materialUpdate"
    })
  }
}
class ShaderMaterial2 extends AShaderMaterial2 {
  constructor() {
    super(...arguments), this.typeSlug = "shaderMat"
  }
  toJSON(e) {
    throw new Error("Method not supported for this material.")
  }
  fromJSON(e, t) {
    throw new Error("Method not supported for this material.")
  }
  copyProps(e) {
    throw new Error("Method not supported for this material.")
  }
}
class ShaderMaterialEncodingSupport extends ShaderMaterial2 {
  constructor(e, t) {
    super(e), this.typeSlug = "shaderMat", this.textures = [], this.setTextureIds(t)
  }
  setTextureIds(e) {
    this.textures.map((e => e.id)).join(";") !== e.join(";") && (this.textures = e.map((e => ({
      id: e,
      colorSpace: three_module.NoColorSpace /* jf0 */
    }))), this.setDirty())
  }
  _setUniformTexSize(e, t) {
    var r, n, i, o;
    if (!t || !e) return;
    const s = null !== (n = null === (r = t.image) || void 0 === r ? void 0 : r.width) &&
      void 0 !== n ? n : 512,
      a = null !== (o = null === (i = t.image) || void 0 === i ? void 0 : i.height) && void 0 !==
      o ? o : 512,
      l = e.value;
    l.isVector2 || console.warn("uniform is not a Vector2"), l && Math.abs(l.x - s) + Math.abs(l
      .y - a) > .1 && (l.x = s, l.y = a, this.uniformsNeedUpdate = !0)
  }
  onBeforeRender(e, t, r, n, i) {
    var o, s;
    this._setUniformTexSize(this.uniforms.screenSize, null === (o = e.getRenderTarget()) ||
      void 0 === o ? void 0 : o.texture);
    for (const e of this.textures) {
      const t = e.id,
        r = null === (s = this.uniforms[t]) || void 0 === s ? void 0 : s.value;
      r && (this._setUniformTexSize(this.uniforms[t + "Size"], r), r.colorSpace !== e
        .colorSpace && (e.colorSpace = r.colorSpace, this.needsUpdate = !0))
    }
    super.onBeforeRender(e, t, r, n, i)
  }
  onBeforeCompile(e, t) {
    e.fragmentShader = this.textures.map((e => {
      var t, r;
      return `uniform sampler2D ${e.id}; \n` + getTexelDecoding(null !== (t = e.id) &&
        void 0 !== t ? t : "input", null !== (r = e.colorSpace) && void 0 !== r ? r :
        three_module.NoColorSpace /* jf0 */)
    })).join("\n") + e.fragmentShader, super.onBeforeCompile(e, t)
  }
  customProgramCacheKey() {
    return super.customProgramCacheKey() + this.textures.map((e => e.id + e.colorSpace)).join(";")
  }
}
class MeshStandardMaterial2 extends three_module.MeshPhysicalMaterial /* uSd */ {
  constructor(e) {
    var t;
    super(e), this.typeSlug = MeshStandardMaterial2.TypeSlug, this.assetType = "material", this
      .materialObject = this, this.isMeshStandardMaterial2 = !0, this
      .extraUniformsToUpload = {}, this.setDirty = this.setDirty.bind(this), this.userData
      .setDirty = e => {
        console.warn("userData.setDirty is deprecated. Use setDirty instead."), this.setDirty(e)
      }, this.fog = !1, this.attenuationDistance = 0, this.materialExtensions = MaterialExtender
      .RegisterExtensions(this, null !== (t = null == e ? void 0 : e
        .customMaterialExtensions) && void 0 !== t ? t : [])
  }
  setDirty(e) {
    var t, r;
    this.needsUpdate = !0, this.dispatchEvent({
      ...e,
      type: "materialUpdate"
    }), !1 !== (null == e ? void 0 : e.last) && (null === (r = null === (t = this
      ._uiConfig) || void 0 === t ? void 0 : t.uiRefresh) || void 0 === r || r.call(t,
      "postFrame", !0, 1))
  }
  registerMaterialExtensions(e) {
    this.materialExtensions = [...this.materialExtensions, ...MaterialExtender
      .RegisterExtensions(this, e)
    ]
  }
  unregisterMaterialExtensions(e) {}
  get uiConfig() {
    return this._uiConfigChildren || (this._uiConfigChildren = [{
      type: "input",
      property: [this, "name"]
    }, {
      type: "checkbox",
      property: [this, "wireframe"]
    }, {
      type: "checkbox",
      property: [this, "vertexColors"]
    }, {
      type: "color",
      property: [this, "color"],
      limitedUi: !0
    }, {
      type: "image",
      property: [this, "map"]
    }, makeSamplerUi(this, "map"), {
      type: "folder",
      label: "Rough/Metal",
      limitedUi: !0,
      children: [{
        type: "slider",
        bounds: [0, 1],
        property: [this, "roughness"],
        limitedUi: !0
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [this, "metalness"],
        limitedUi: !0
      }, {
        type: "image",
        property: [this, "roughnessMap"]
      }, makeSamplerUi(this, "roughnessMap"), {
        type: "image",
        property: [this, "metalnessMap"]
      }, makeSamplerUi(this, "metalnessMap")]
    }, {
      type: "folder",
      label: "Bump/Normal",
      limitedUi: !0,
      children: [{
        type: "slider",
        bounds: [-500, 500],
        stepSize: .001,
        property: [this, "bumpScale"],
        hidden: () => !this.bumpMap
      }, {
        type: "image",
        property: [this, "bumpMap"]
      }, makeSamplerUi(this, "bumpMap"), {
        type: "image",
        property: [this, "normalMap"]
      }, {
        type: "vec2",
        property: [this, "normalScale"],
        hidden: () => !this.normalMap
      }, {
        type: "dropdown",
        hidden: () => !this.normalMap,
        property: [this, "normalMapType"],
        children: [
          ["TangentSpace", three_module.TangentSpaceNormalMap /* bI3 */],
          ["ObjectSpace", three_module.ObjectSpaceNormalMap /* vyJ */]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, makeSamplerUi(this, "normalMap"), {
        type: "input",
        property: [this, "displacementScale"],
        hidden: () => !this.displacementMap
      }, {
        type: "image",
        property: [this, "displacementMap"]
      }, makeSamplerUi(this, "displacementMap")]
    }, {
      type: "folder",
      label: "Sheen",
      children: [{
        type: "slider",
        bounds: [0, 1],
        property: [this, "sheen"]
      }, {
        type: "color",
        hidden: () => this.sheen < .001,
        property: [this, "sheenColor"]
      }, {
        type: "image",
        property: [this, "sheenColorMap"]
      }, makeSamplerUi(this, "sheenColorMap"), {
        type: "slider",
        bounds: [0, 1],
        property: [this, "sheenRoughness"]
      }, {
        type: "image",
        property: [this, "sheenRoughnessMap"]
      }, makeSamplerUi(this, "sheenRoughnessMap")]
    }, {
      type: "folder",
      label: "Clearcoat",
      children: [{
        type: "slider",
        bounds: [0, 1],
        property: [this, "clearcoat"]
      }, {
        type: "slider",
        bounds: [0, 1],
        hidden: () => this.clearcoat < .001,
        property: [this, "clearcoatRoughness"]
      }, {
        type: "image",
        property: [this, "clearcoatMap"]
      }, makeSamplerUi(this, "clearcoatMap"), {
        type: "slider",
        bounds: [0, 1],
        property: [this, "clearcoatRoughness"]
      }, {
        type: "image",
        property: [this, "clearcoatRoughnessMap"]
      }, makeSamplerUi(this, "clearcoatRoughnessMap"), {
        type: "image",
        property: [this, "clearcoatNormalMap"]
      }, {
        type: "vec2",
        property: [this, "clearcoatNormalScale"],
        hidden: () => !this.clearcoatNormalMap
      }, makeSamplerUi(this, "clearcoatNormalMap")]
    }, {
      type: "folder",
      label: "Emission",
      children: [{
        type: "color",
        property: [this, "emissive"]
      }, {
        type: "slider",
        bounds: [0, 10],
        property: [this, "emissiveIntensity"]
      }, {
        type: "image",
        property: [this, "emissiveMap"]
      }, makeSamplerUi(this, "emissiveMap")]
    }, {
      type: "folder",
      label: "Refraction",
      children: [{
        type: "slider",
        bounds: [0, 4],
        property: [this, "ior"]
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [this, "transmission"],
        limitedUi: !0
      }, {
        type: "slider",
        bounds: [0, 1],
        stepSize: .001,
        property: [this, "thickness"]
      }, {
        type: "image",
        property: [this, "transmissionMap"]
      }, makeSamplerUi(this, "transmissionMap"), {
        type: "image",
        property: [this, "thicknessMap"]
      }, makeSamplerUi(this, "thicknessMap"), {
        type: "input",
        property: [this, "attenuationDistance"]
      }, {
        type: "color",
        property: [this, "attenuationColor"]
      }]
    }, {
      type: "folder",
      label: "Blending",
      children: [{
        type: "slider",
        bounds: [0, 1],
        property: [this, "opacity"]
      }, {
        type: "checkbox",
        property: [this, "transparent"],
        onChange: this.setDirty
      }, {
        type: "dropdown",
        property: [this, "depthFunc"],
        children: [
          ["Never", three_module.LinearToneMapping /* eHc */],
          ["Always", three_module.ReinhardToneMapping /* lGu */],
          ["Less", three_module.CineonToneMapping /* brA */],
          ["LessEqual", three_module.ACESFilmicToneMapping /* xSv */],
          ["Equal", three_module.CustomToneMapping /* U3G */],
          ["GreaterEqual", three_module.AgXToneMapping /* Gwm */],
          ["Greater", three_module.AttachedBindMode /* K52 */],
          ["NotEqual", three_module.DetachedBindMode /* bw0 */]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, {
        type: "checkbox",
        property: [this, "depthTest"],
        onChange: this.setDirty
      }, {
        type: "checkbox",
        property: [this, "depthWrite"],
        onChange: this.setDirty
      }, {
        type: "checkbox",
        property: [this, "colorWrite"],
        onChange: this.setDirty
      }, {
        type: "slider",
        bounds: [0, 1],
        stepSize: .001,
        property: [this, "alphaTest"]
      }, {
        type: "checkbox",
        property: [this, "alphaHash"]
      }, {
        type: "checkbox",
        property: [this, "dithering"]
      }, {
        type: "dropdown",
        label: "Blending",
        property: [this, "blending"],
        children: [
          ["None", three_module.NormalBlending /* XIg */],
          ["Normal", three_module.AdditiveBlending /* NTi */],
          ["Additive", three_module.SubtractiveBlending /* EZo */],
          ["Subtractive", three_module.MultiplyBlending /* Kwu */],
          ["Multiply", three_module.CustomBlending /* EdD */],
          ["Custom", three_module.AddEquation /* bCz */]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, {
        type: "dropdown",
        property: [this, "blendingEquation"],
        hidden: () => this.blending !== three_module.AddEquation /* bCz */,
        children: [
          ["Add", three_module.SubtractEquation /* gO9 */],
          ["Subtract", three_module.ReverseSubtractEquation /* FXf */],
          ["Reverse Subtract", three_module.MinEquation /* nST */],
          ["Min", three_module.MaxEquation /* znC */],
          ["Max", three_module.$ei]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, {
        type: "dropdown",
        property: [this, "blendSrc"],
        hidden: () => this.blending !== three_module.AddEquation /* bCz */,
        children: [
          ["Zero", three_module.OneFactor /* ojh */],
          ["One", three_module.SrcColorFactor /* qad */],
          ["Src Color", three_module.OneMinusSrcColorFactor /* f4X */],
          ["One Minus Src Color", three_module.SrcAlphaFactor /* LiQ */],
          ["Src Alpha", three_module.OneMinusSrcAlphaFactor /* ie2 */],
          ["One Minus Src Alpha", three_module.DstAlphaFactor /* OuU */],
          ["Dst Alpha", three_module.OneMinusDstAlphaFactor /* hdd */],
          ["One Minus Dst Alpha", three_module.DstColorFactor /* Nt7 */],
          ["Dst Color", three_module.OneMinusDstColorFactor /* wn6 */],
          ["One Minus Dst Color", three_module.SrcAlphaSaturateFactor /* aEY */],
          ["Src Alpha Saturate", three_module.ConstantColorFactor /* hgQ */],
          ["Constant Color", three_module.OneMinusConstantColorFactor /* RrE */],
          ["One Minus Constant Color", three_module.$Yl],
          ["Constant Alpha", three_module.OneMinusConstantAlphaFactor /* e0p */],
          ["One Minus Constant Alpha", three_module.NoToneMapping /* ov9 */]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, {
        type: "dropdown",
        property: [this, "blendDst"],
        hidden: () => this.blending !== three_module.AddEquation /* bCz */,
        children: [
          ["Zero", three_module.OneFactor /* ojh */],
          ["One", three_module.SrcColorFactor /* qad */],
          ["Src Color", three_module.OneMinusSrcColorFactor /* f4X */],
          ["One Minus Src Color", three_module.SrcAlphaFactor /* LiQ */],
          ["Src Alpha", three_module.OneMinusSrcAlphaFactor /* ie2 */],
          ["One Minus Src Alpha", three_module.DstAlphaFactor /* OuU */],
          ["Dst Alpha", three_module.OneMinusDstAlphaFactor /* hdd */],
          ["One Minus Dst Alpha", three_module.DstColorFactor /* Nt7 */],
          ["Dst Color", three_module.OneMinusDstColorFactor /* wn6 */],
          ["One Minus Dst Color", three_module.SrcAlphaSaturateFactor /* aEY */],
          ["Constant Color", three_module.OneMinusConstantColorFactor /* RrE */],
          ["One Minus Constant Color", three_module.$Yl],
          ["Constant Alpha", three_module.OneMinusConstantAlphaFactor /* e0p */],
          ["One Minus Constant Alpha", three_module.NoToneMapping /* ov9 */]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, {
        type: "slider",
        bounds: [0, 1],
        hidden: () => this.blending !== three_module.AddEquation /* bCz */,
        property: [this, "blendSrcAlpha"]
      }, {
        type: "slider",
        bounds: [0, 1],
        hidden: () => this.blending !== three_module.AddEquation /* bCz */,
        property: [this, "blendDstAlpha"]
      }, {
        type: "color",
        hidden: () => this.blending !== three_module.AddEquation /* bCz */ || this.blendSrc !==
          three_module.OneMinusConstantColorFactor /* RrE */ && this.blendSrc !== three_module.$Yl && this.blendDst !==
          three_module.OneMinusConstantColorFactor /* RrE */ && this.blendDst !== three_module.$Yl,
        property: [this, "blendColor"]
      }, {
        type: "slider",
        hidden: () => this.blending !== three_module.AddEquation /* bCz */ || this.blendSrc !==
          three_module.OneMinusConstantAlphaFactor /* e0p */ && this.blendSrc !== three_module.NoToneMapping /* ov9 */ && this.blendDst !==
          three_module.OneMinusConstantAlphaFactor /* e0p */ && this.blendDst !== three_module.NoToneMapping /* ov9 */,
        bounds: [0, 1],
        property: [this, "blendAlpha"]
      }, {
        type: "image",
        property: [this, "alphaMap"]
      }, makeSamplerUi(this, "alphaMap"), {
        type: "checkbox",
        label: "Render to Depth",
        getValue: () => !0 === this.userData.renderToDepth,
        setValue: e => {
          this.userData.renderToDepth = e || void 0, this.setDirty()
        }
      }, {
        type: "checkbox",
        label: "Inverse AlphaMap",
        hidden: () => !this.transparent,
        getValue: () => !0 === this.userData.inverseAlphaMap,
        setValue: e => {
          this.userData.inverseAlphaMap = e || void 0, this.setDirty()
        }
      }, {
        type: "checkbox",
        label: "Polygon Offset",
        property: [this, "polygonOffset"]
      }, {
        type: "slider",
        label: "Polygon Offset Factor",
        bounds: [-10, 10],
        property: [this, "polygonOffsetFactor"]
      }, {
        type: "slider",
        label: "Polygon Offset Units",
        bounds: [-10, 10],
        property: [this, "polygonOffsetUnits"]
      }]
    }, {
      type: "folder",
      label: "AO/Lightmap",
      children: [{
        type: "slider",
        bounds: [0, 2],
        property: [this, "aoMapIntensity"]
      }, {
        type: "image",
        property: [this, "aoMap"]
      }, makeSamplerUi(this, "aoMap"), {
        type: "slider",
        bounds: [0, 2],
        property: [this, "lightMapIntensity"]
      }, {
        type: "image",
        property: [this, "lightMap"]
      }, makeSamplerUi(this, "lightMap")]
    }, {
      type: "folder",
      label: "Iridescence",
      children: [{
        type: "slider",
        bounds: [0, 3],
        label: "Intensity",
        property: [this, "iridescence"]
      }, {
        type: "slider",
        bounds: [0, 3],
        label: "IOR",
        property: [this, "iridescenceIOR"]
      }, {
        type: "slider",
        bounds: [0, 500],
        label: "Thickness0",
        property: [this.iridescenceThicknessRange, "0"],
        onChange: this.setDirty
      }, {
        type: "slider",
        bounds: [0, 500],
        label: "Thickness1",
        property: [this.iridescenceThicknessRange, "1"],
        onChange: this.setDirty
      }, {
        type: "image",
        property: [this, "iridescenceMap"]
      }, makeSamplerUi(this, "iridescenceMap"), {
        type: "image",
        property: [this, "iridescenceThicknessMap"]
      }, makeSamplerUi(this, "iridescenceThicknessMap")]
    }, {
      type: "folder",
      label: "Environment",
      children: [{
        type: "checkbox",
        label: "Override Environment",
        getValue: () => !0 === this.userData.separateEnvMapIntensity,
        setValue: e => {
          this.userData.separateEnvMapIntensity = e, e || delete this.userData
            .separateEnvMapIntensity
        },
        onChange: this.setDirty
      }, {
        type: "slider",
        bounds: [0, 10],
        hidden: () => !this.userData.separateEnvMapIntensity,
        label: "Environment Intensity",
        property: [this, "envMapIntensity"]
      }, {
        type: "dropdown",
        hidden: () => !this.userData.separateEnvMapIntensity && !this.userData
          .envMapSlotKey,
        label: "Environment Map",
        children: ["", "environment1", "environment2"].map((e => ({
          label: e || "default",
          value: e
        }))),
        getValue: () => this.userData.envMapSlotKey || "",
        setValue: e => {
          this.userData.envMapSlotKey = e, e || delete this.userData.envMapSlotKey,
            this.setDirty()
        }
      }]
    }, {
      type: "dropdown",
      label: "Side",
      property: [this, "side"],
      children: [
        ["Front", three_module.FrontSide /* hB5 */],
        ["Back", three_module.BackSide /* hsX */],
        ["Double", three_module.$EB]
      ].map((e => ({
        label: e[0],
        value: e[1]
      })))
    }, {
      type: "checkbox",
      property: [this, "flatShading"]
    }, {
      type: "input",
      label: "Mesh count",
      getValue: () => {
        var e, t, r;
        return null !== (r = null === (t = null === (e = this.userData) || void 0 ===
            e ? void 0 : e.__appliedMeshes) || void 0 === t ? void 0 : t.size) &&
          void 0 !== r ? r : 0
      },
      setValue: e => {},
      disabled: !0
    }, {
      type: "button",
      label: `Download ${this.typeSlug}`,
      value: () => {
        G(new Blob([JSON.stringify(serializeObject(this, !1), null, 2)], {
          type: "application/json"
        }), `physical-material.${this.typeSlug}`)
      }
    }]), this._uiConfig || (this._uiConfig = {
      type: "folder",
      label: "Physical Material",
      expanded: !0,
      children: this._uiConfigChildren,
      uuid: "MSM2_" + this.uuid,
      limitedUi: !0
    }), this._uiConfig.children = [...this._uiConfigChildren, ...this.materialExtensions.map((
      e => {
        var t;
        return null === (t = e.getUiConfig) || void 0 === t ? void 0 : t.call(e, this)
      }))].filter((e => e)), this._uiConfig
  }
  onBeforeCompile(e, t) {
    const r = [
        ["vec3 totalDiffuse = ", "afterModulation"],
        ["#include <aomap_fragment>", "beforeModulation"],
        ["#include <lights_physical_fragment>", "beforeAccumulation"],
        ["#include <clipping_planes_fragment>", "mainStart"]
      ],
      n = [
        ["#include <uv_vertex>", "mainStart"]
      ];
    for (const t of n) e.vertexShader = shaderReplaceString(e.vertexShader, t[0], "#glMarker " +
      t[1] + "\n" + t[0]);
    for (const t of r) e.fragmentShader = shaderReplaceString(e.fragmentShader, t[0],
      "#glMarker " + t[1] + "\n" + t[0]);
    MaterialExtender.ApplyMaterialExtensions(this, e, this.materialExtensions, t), e
      .fragmentShader = e.fragmentShader.replaceAll("#glMarker", "// "), e.vertexShader = e
      .vertexShader.replaceAll("#glMarker", "// "), e.defines.INVERSE_ALPHAMAP = this.userData
      .inverseAlphaMap ? 1 : 0, super.onBeforeCompile(e, t)
  }
  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this
      .materialExtensions) + this.userData.inverseAlphaMap
  }
  onBeforeRender(e, t, r, n, i) {
    super.onBeforeRender(e, t, r, n, i), void 0 === this.envMapIntensity || this.userData
      .separateEnvMapIntensity || void 0 === t.envMapIntensity || (this.userData
        .__envIntensity = this.envMapIntensity, this.envMapIntensity = t.envMapIntensity),
      void 0 !== this.envMap && void 0 !== t.fixedEnvMapDirection && (t.fixedEnvMapDirection ?
        this.defines.FIX_ENV_DIRECTION || (this.defines.FIX_ENV_DIRECTION = "1", this
          .needsUpdate = !0) : void 0 !== this.defines.FIX_ENV_DIRECTION && (delete this.defines
          .FIX_ENV_DIRECTION, this.needsUpdate = !0)), this.dispatchEvent({
        type: "beforeRender",
        renderer: e,
        scene: t,
        camera: r,
        geometry: n,
        object: i
      });
    const o = this.userData.inverseAlphaMap ? 1 : 0;
    o !== this.defines.INVERSE_ALPHAMAP && (this.defines.INVERSE_ALPHAMAP = o, this
      .needsUpdate = !0)
  }
  onAfterRender(e, t, r, n, i) {
    super.onAfterRender(e, t, r, n, i), void 0 !== this.userData.__envIntensity && (this
        .envMapIntensity = this.userData.__envIntensity, delete this.userData.__envIntensity),
      this.dispatchEvent({
        type: "afterRender",
        renderer: e,
        scene: t,
        camera: r,
        geometry: n,
        object: i
      })
  }
  copyProps(e, t = !1, r = !0) {
    if (!t && !["MeshStandardMaterial", MeshStandardMaterial2.TYPE, "MeshPhysicalMaterial"]
      .includes(e.type)) return console.error("Material type is not supported:", e.type), this;
    const n = {};
    qe(e, n, Array.from(Object.keys(physicalMaterialPropList)));
    const i = n.userData;
    delete n.userData;
    for (const e of Object.keys(n)) void 0 === n[e] && delete n[e];
    if (this.setValues(n), r) {
      const e = {};
      for (const t of iMaterialIgnoredUserData) void 0 !== this.userData[t] && (e[t] = this
        .userData[t]);
      this.userData = e
    }
    return i && copyMaterialUserData(this.userData, i), isFinite(this.attenuationDistance) || (
      this.attenuationDistance = 0), this.setDirty(), this
  }
  toJSON(e) {
    var t, r;
    const n = this.userData;
    this.userData = {};
    const i = super.toJSON(e);
    this.userData = n, i.userData = {}, copyMaterialUserData(i.userData, n), i.userData.uuid =
      this.userData.uuid;
    const o = e || {
      textures: Object.fromEntries((null === (t = i.textures) || void 0 === t ? void 0 : t
        .map((e => [e.uuid, e]))) || []),
      images: Object.fromEntries((null === (r = i.images) || void 0 === r ? void 0 : r.map((
        e => [e.uuid, e]))) || [])
    };
    i.userData = serializeObject(i.userData, !1, o), e || (Object.keys(o.textures).length > 0 &&
      (i.textures = Object.values(o.textures)), Object.keys(o.images).length > 0 && (i
        .images = Object.values(o.images))), i.type = MeshStandardMaterial2.TYPE;
    for (const e of Object.keys(i)) void 0 === i[e] && delete i[e];
    return i
  }
  fromJSON(e, t, r = !1) {
    return this.copyProps(e, r)
  }
  clone() {
    return super.clone()
  }
}
class MeshBasicMaterial2 extends three_module.MeshBasicMaterial /* V9B */ {
  constructor(e) {
    var t;
    super(e), this.typeSlug = MeshBasicMaterial2.TypeSlug, this.assetType = "material", this
      .materialObject = this, this.isMeshBasicMaterial2 = !0, this.extraUniformsToUpload = {}, !
      this.defines && (this.defines = {}), this.fog = !1, this.setDirty = this.setDirty.bind(
        this), this.userData.setDirty = e => {
        console.warn("WebGi: userData.setDirty is deprecated. Use setDirty instead."), this
          .setDirty(e)
      }, this.materialExtensions = MaterialExtender.RegisterExtensions(this, null !== (t =
        null == e ? void 0 : e.customMaterialExtensions) && void 0 !== t ? t : [])
  }
  setDirty(e) {
    var t, r;
    this.needsUpdate = !0, this.dispatchEvent({
      ...e,
      type: "materialUpdate"
    }), !1 !== (null == e ? void 0 : e.last) && (null === (r = null === (t = this
      ._uiConfig) || void 0 === t ? void 0 : t.uiRefresh) || void 0 === r || r.call(t,
      "postFrame", !0, 1))
  }
  registerMaterialExtensions(e) {
    this.materialExtensions = [...this.materialExtensions, ...MaterialExtender
      .RegisterExtensions(this, e)
    ]
  }
  unregisterMaterialExtensions(e) {}
  get uiConfig() {
    return this._uiConfigChildren || (this._uiConfigChildren = [{
      type: "input",
      property: [this, "name"]
    }, {
      type: "checkbox",
      property: [this, "wireframe"]
    }, {
      type: "color",
      property: [this, "color"],
      limitedUi: !0
    }, {
      type: "image",
      property: [this, "map"]
    }, makeSamplerUi(this, "map"), {
      type: "folder",
      label: "Blending",
      children: [{
        type: "slider",
        bounds: [0, 1],
        property: [this, "opacity"]
      }, {
        type: "checkbox",
        property: [this, "transparent"],
        onChange: this.setDirty
      }, {
        type: "checkbox",
        property: [this, "depthWrite"],
        onChange: this.setDirty
      }, {
        type: "checkbox",
        property: [this, "colorWrite"],
        onChange: this.setDirty
      }, {
        type: "slider",
        bounds: [0, 1],
        property: [this, "alphaTest"]
      }, {
        type: "checkbox",
        property: [this, "alphaHash"]
      }, {
        type: "checkbox",
        property: [this, "dithering"]
      }, {
        type: "dropdown",
        label: "Blending",
        property: [this, "blending"],
        children: [
          ["None", three_module.NormalBlending /* XIg */],
          ["Normal", three_module.AdditiveBlending /* NTi */],
          ["Additive", three_module.SubtractiveBlending /* EZo */],
          ["Subtractive", three_module.MultiplyBlending /* Kwu */],
          ["Multiply", three_module.CustomBlending /* EdD */]
        ].map((e => ({
          label: e[0],
          value: e[1]
        })))
      }, {
        type: "image",
        property: [this, "alphaMap"]
      }, makeSamplerUi(this, "alphaMap"), {
        type: "checkbox",
        label: "Render to Depth",
        getValue: () => !0 === this.userData.renderToDepth,
        setValue: e => {
          this.userData.renderToDepth = e || void 0, this.setDirty()
        }
      }]
    }, {
      type: "folder",
      label: "AO/Lightmap",
      children: [{
        type: "slider",
        bounds: [0, 2],
        property: [this, "aoMapIntensity"]
      }, {
        type: "image",
        property: [this, "aoMap"]
      }, makeSamplerUi(this, "aoMap"), {
        type: "slider",
        bounds: [0, 2],
        property: [this, "lightMapIntensity"]
      }, {
        type: "image",
        property: [this, "lightMap"]
      }, makeSamplerUi(this, "lightMap")]
    }, {
      type: "dropdown",
      label: "Side",
      property: [this, "side"],
      children: [
        ["Front", three_module.FrontSide /* hB5 */],
        ["Back", three_module.BackSide /* hsX */],
        ["Double", three_module.$EB]
      ].map((e => ({
        label: e[0],
        value: e[1]
      })))
    }, {
      type: "input",
      label: "Mesh count",
      getValue: () => {
        var e, t, r;
        return null !== (r = null === (t = null === (e = this.userData) || void 0 ===
            e ? void 0 : e.__appliedMeshes) || void 0 === t ? void 0 : t.size) &&
          void 0 !== r ? r : 0
      },
      setValue: e => {},
      disabled: !0
    }, {
      type: "button",
      label: `Download ${this.typeSlug}`,
      value: () => {
        G(new Blob([JSON.stringify(serializeObject(this, !1), null, 2)], {
          type: "application/json"
        }), `unlit-material.${this.typeSlug}`)
      }
    }]), this._uiConfig || (this._uiConfig = {
      type: "folder",
      label: "Unlit Material",
      expanded: !0,
      children: this._uiConfigChildren,
      uuid: "MBM2_" + this.uuid,
      limitedUi: !0
    }), this._uiConfig.children = [...this._uiConfigChildren, ...this.materialExtensions.map((
      e => {
        var t;
        return null === (t = e.getUiConfig) || void 0 === t ? void 0 : t.call(e, this)
      }))].filter((e => e)), this._uiConfig
  }
  onBeforeCompile(e, t) {
    const r = [
        ["vec3 outgoingLight = ", "afterModulation"],
        ["#include <aomap_fragment>", "beforeModulation"],
        ["ReflectedLight reflectedLight = ", "beforeAccumulation"],
        ["#include <clipping_planes_fragment>", "mainStart"]
      ],
      n = [
        ["#include <uv_vertex>", "mainStart"]
      ];
    for (const t of n) e.vertexShader = shaderReplaceString(e.vertexShader, t[0], "#glMarker " +
      t[1] + "\n" + t[0]);
    for (const t of r) e.fragmentShader = shaderReplaceString(e.fragmentShader, t[0],
      "#glMarker " + t[1] + "\n" + t[0]);
    MaterialExtender.ApplyMaterialExtensions(this, e, this.materialExtensions, t), this
      .dispatchEvent({
        type: "beforeCompile",
        shader: e,
        renderer: t
      }), e.fragmentShader = e.fragmentShader.replaceAll("#glMarker", "// "), e.vertexShader = e
      .vertexShader.replaceAll("#glMarker", "// "), super.onBeforeCompile(e, t)
  }
  customProgramCacheKey() {
    return super.customProgramCacheKey() + MaterialExtender.CacheKeyForExtensions(this, this
      .materialExtensions) + this.userData.inverseAlphaMap
  }
  onBeforeRender(e, t, r, n, i) {
    super.onBeforeRender(e, t, r, n, i), this.dispatchEvent({
      type: "beforeRender",
      renderer: e,
      scene: t,
      camera: r,
      geometry: n,
      object: i
    })
  }
  onAfterRender(e, t, r, n, i) {
    super.onAfterRender(e, t, r, n, i), this.dispatchEvent({
      type: "afterRender",
      renderer: e,
      scene: t,
      camera: r,
      geometry: n,
      object: i
    })
  }
  copyProps(e, t = !1) {
    if (!t && !["MeshBasicMaterial", MeshBasicMaterial2.TYPE].includes(e.type)) return console
      .error("Material type is not supported:", e.type), this;
    const r = {};
    qe(e, r, Array.from(Object.keys(basicMaterialPropList)));
    const n = r.userData;
    delete r.userData;
    for (const e of Object.keys(r)) void 0 === r[e] && delete r[e];
    return this.setValues(r), n && copyMaterialUserData(this.userData, n), this.setDirty(), this
  }
  toJSON(e) {
    var t, r;
    const n = this.userData;
    this.userData = {};
    const i = super.toJSON(e);
    this.userData = n, i.userData = {}, copyMaterialUserData(i.userData, n), i.userData.uuid =
      this.userData.uuid;
    const o = e || {
      textures: Object.fromEntries((null === (t = i.textures) || void 0 === t ? void 0 : t
        .map((e => [e.uuid, e]))) || []),
      images: Object.fromEntries((null === (r = i.images) || void 0 === r ? void 0 : r.map((
        e => [e.uuid, e]))) || [])
    };
    i.userData = serializeObject(i.userData, !1, o), e || (Object.keys(o.textures).length > 0 &&
      (i.textures = Object.values(o.textures)), Object.keys(o.images).length > 0 && (i
        .images = Object.values(o.images))), i.type = MeshBasicMaterial2.TYPE;
    for (const e of Object.keys(i)) void 0 === i[e] && delete i[e];
    return i
  }
  fromJSON(e, t, r = !1) {
    return this.copyProps(e, r)
  }
  clone() {
    return super.clone()
  }
}
class AMaterialManager extends H {
  constructor() {
    super(), this._templates = [standardMaterialTemplate, basicMaterialTemplate], this
      ._materials = [], this._disposeMaterial = e => {
        const t = e.target;
        if (!t || "material" !== t.assetType) return;
        this._refreshTextureRefs();
        const r = this._getMapsForMaterial(t),
          n = [];
        r.forEach((e => {
          const r = e.userData.__appliedMaterials;
          null == r || r.delete(t), r && !1 !== e.userData.disposeOnIdle && 0 === r.size &&
            n.push(e)
        })), n.forEach((e => {
          e.dispose()
        }))
      }, this._materialExtensions = [], this.processModel = this.processModel.bind(this), this
      .processMaterial = this.processMaterial.bind(this), legacyBumpScaleFixSetup()
  }
  findOrCreate(e, t) {
    let r = this.findMaterial(e);
    return r || (r = this.generateFromTemplate(e, t)), r
  }
  generateFromTemplate(e, t) {
    const r = this.findTemplate(e);
    if (r) return this._generateFromTemplate(r, null != t ? t : {})
  }
  generateFromTemplateType(e, t) {
    const r = this._templates.find((t => t.materialType === e));
    if (r) return this._generateFromTemplate(r, null != t ? t : {})
  }
  findTemplate(e) {
    return this._templates.find((t => t.name === e))
  }
  _refreshTextureRefs(e) {
    (e || this.getAllMaterials()).forEach((e => {
      this._getMapsForMaterial(e).forEach((t => {
        let r = t.userData.__appliedMaterials;
        r || (t.userData.__appliedMaterials = r = new Set), t.addEventListener(
          "update", (() => e.dispatchEvent({
            type: "textureUpdate",
            texture: t
          }))), r.add(e)
      }))
    }))
  }
  _getMapsForMaterial(e) {
    var t;
    const r = new Set;
    for (const t of Object.values(e)) t && t.isTexture && r.add(t);
    for (const n of Object.values(null !== (t = e.userData) && void 0 !== t ? t : {})) n && n
      .isTexture && r.add(n);
    return r
  }
  registerMaterial(e) {
    if (this._materials.includes(e)) return;
    const t = this.findMaterial(e.uuid);
    t ? console.warn("WebGi MaterialManager: Material UUID already exists", e, t) : (e
      .addEventListener("dispose", this._disposeMaterial), this._materials.push(e), this
      ._refreshTextureRefs([e]))
  }
  registerMaterialObject(e) {
    const t = e.materialObject ? e : Object.assign(e, {
      assetType: "material",
      materialObject: e
    });
    return this.registerMaterial(t), t
  }
  unregisterMaterial(e) {
    this._materials = this._materials.filter((t => t.uuid !== e.uuid)), e.removeEventListener(
      "dispose", this._disposeMaterial)
  }
  registerMaterialTemplate(e) {
    e.templateUUID || (e.templateUUID = esm_browser_v4());
    const t = this._templates.find((t => t.templateUUID === e.templateUUID));
    t ? console.warn("WebGi Material Manager: MaterialTemplate already exists", e, t) : this
      ._templates.push(e)
  }
  unregisterMaterialTemplate(e) {
    this._templates = this._templates.filter((t => t.templateUUID !== e.templateUUID))
  }
  dispose(e = !0) {
    const t = this._materials;
    this._materials = [];
    for (const r of t) e || !r.userData.runtimeMaterial ? r.dispose() : this._materials.push(r)
  }
  findMaterial(e) {
    return e ? this._materials.find((t => t.uuid === e)) : void 0
  }
  findMaterialsByName(e, t = !1) {
    return this._materials.filter((r => "string" != typeof e || t ? null !== r.name.match(
      "string" == typeof e ? "^" + e + "$" : e) : r.name === e))
  }
  getMaterialsOfType(e) {
    return e ? this._materials.filter((t => t.typeSlug === e)) : []
  }
  getAllMaterials() {
    return [...this._materials]
  }
  processModel(e, t) {
    return D(e, "modelObject", this._processModel(e, t)), e
  }
  _processMaterial(e, t) {
    var r, n;
    if (!e) return;
    if (null === (r = e.materialObject) || void 0 === r ? void 0 : r.isMaterial) return e;
    let i = e.mmMaterial;
    if (!i) {
      const r = (null === (n = e.userData) || void 0 === n ? void 0 : n.uuid) || e.uuid;
      if (i = this.findMaterial(r), i) i.copyProps(e);
      else {
        const r = !1 === t.useSourceMaterial || !e.isMaterial,
          n = t.materialTemplate || (r ? "standard" : typeTemplateNameMap[e.type] || "standard");
        i = this.generateFromTemplate(n, r ? {} : e)
      }
      e.mmMaterial = i
    }
    return i
  }
  processMaterial(e, t) {
    return e.materialObject || (e = this._processMaterial(e, {
      ...t,
      register: !1
    })), !1 !== t.register && this.registerMaterial(e), e
  }
  registerMaterialExtension(e) {
    this._materialExtensions.includes(e) || this._materialExtensions.push(e)
  }
  unregisterMaterialExtension(e) {
    const t = this._materialExtensions.indexOf(e);
    t >= 0 && this._materialExtensions.splice(t, 1)
  }
  exportMaterial(e, t, r = !0, n = !1) {
    const i = serializeObject(e, !1),
      o = JSON.stringify(i, null, r ? 0 : 2),
      s = (t || e.name || "physical_material") + "." + e.typeSlug,
      a = new File([o], s, {
        type: "application/json"
      });
    return n && Ie(a), a
  }
  applyMaterial(e, t, r = !0) {
    let n = this.findMaterialsByName(t, r);
    (!n || n.length < 1) && (n = [this.findMaterial(t)]);
    let i = !1;
    for (const t of n) t && (t.userData.__isVariation || t !== e && this.copyMaterialProps(t,
      e) && (i = !0));
    return i
  }
  copyMaterialProps(e, t) {
    var r;
    let n = !1;
    const i = Object.getPrototypeOf(t).constructor.TYPE;
    if (Object.getPrototypeOf(e).constructor.TYPE === i) {
      const r = e.name;
      e.copyProps(t), e.name = r, n = !0
    } else {
      const o = e["__" + i] || this.generateFromTemplateType(i);
      if (o) {
        const s = e.name;
        o.copyProps(t), o.name = s;
        const a = e.userData.__appliedMeshes;
        for (const e of [...null != a ? a : []]) null === (r = null == e ? void 0 : e
          .setMaterial) || void 0 === r || r.call(e, o), e && (n = !0);
        e["__" + i] = o
      }
    }
    return n
  }
}
class MaterialManager extends AMaterialManager {
  _generateFromTemplate(e, t) {
    var r, n, i, o, s, a;
    let l;
    const c = {
      ...e
    };
    c.customMaterialExtensions = [...null !== (r = c.customMaterialExtensions) && void 0 !== r ?
      r : [], ...this._materialExtensions
    ];
    const u = (null == t ? void 0 : t.metadata) && (null == t ? void 0 : t.metadata.version) <=
      4.5;
    u && (three_module.ColorManagement /* ppV */.enabled = !1);
    let d = {};
    switch (e.materialType) {
      case "MeshStandardMaterial2":
      case "standard":
        t && qe(t, c, Array.from(Object.keys(physicalMaterialPropList))), "MeshBasicMaterial" ===
          (null == t ? void 0 : t.type) && (c.roughness = .9, c.metalness = 0, (null === (n = c
            .userData) || void 0 === n ? void 0 : n.uuid) && delete c.userData.uuid), d = null ===
          (i = c.userData) || void 0 === i ? void 0 : i.uuid, d && delete c.userData.uuid, l =
          new MeshStandardMaterial2({
            customMaterialExtensions: c.customMaterialExtensions
          }).fromJSON(c, void 0, !0), d && (l.uuid = d), l.userData.uuid = l.uuid, l.setDirty(), (
            null == t ? void 0 : t.isMaterial) && void 0 !== t.userData && (t.userData.iMaterial =
            l);
        break;
      case "MeshBasicMaterial2":
      case "basic":
      case "unlit":
        t && qe(t, c, Array.from(Object.keys(basicMaterialPropList))), d = null === (o = c
            .userData) || void 0 === o ? void 0 : o.uuid, d && delete c.userData.uuid, l =
          new MeshBasicMaterial2({
            customMaterialExtensions: c.customMaterialExtensions
          }).fromJSON(c, void 0, !0), d && (l.uuid = d, c.userData.uuid = d), l.userData.uuid = l
          .uuid, l.setDirty();
        break;
      case "shadow":
        throw "TODO: Not implemented shadow material";
      default:
        d = null, t && t.userData && (d = t.userData, delete t.userData), l = (null === (s = e
          .generator) || void 0 === s ? void 0 : s.call(e, c, t)) || void 0, t && d && (t
          .userData = d), d && l && (copyMaterialUserData(l.userData, d), (null == d ? void 0 :
          d.uuid) && (l.uuid = d.uuid), d = null), l && (l.userData.uuid = l.uuid)
    }
    if (l) {
      t.runtimeMaterial && (l.userData.runtimeMaterial = !0);
      const r = l;
      if (l.clone = () => {
          r.userData.cloneId || (r.userData.cloneId = "0"), r.userData.cloneCount || (r.userData
            .cloneCount = 0), r.userData.cloneCount += 1;
          const t = this.generateFromTemplate(e.name);
          return t && (t.copyProps(r), t.userData.cloneId = t.userData.cloneId + "_" + r.userData
            .cloneCount, t.userData.cloneCount = 0, t.name = t.name + "_" + t.userData.cloneId,
            t.userData.uuid = t.uuid), null == t ? void 0 : t.materialObject
        }, ((null == t ? void 0 : t.metadata) && (null == t ? void 0 : t.metadata.version) <=
          4.6 || (null == l ? void 0 : l.userData.legacyBumpScale)) && void 0 !== (null == l ?
          void 0 : l.bumpScale) && (null == l ? void 0 : l.bumpMap) && l.defines && (console.warn(
            "MaterialManager: Old format material loaded, bump map might be incorrect.", t, t
            .bumpScale), l.defines.BUMP_MAP_SCALE_LEGACY = "1", l.userData.legacyBumpScale = !0, l
          .needsUpdate = !0), t) {
        let e = this.findMaterial(null == t ? void 0 : t.uuid);
        e && this.unregisterMaterial(e), e = this.findMaterial(null === (a = null == t ? void 0 :
          t.materialObject) || void 0 === a ? void 0 : a.uuid), e && this.unregisterMaterial(e)
      }
    }
    return u && (three_module.ColorManagement /* ppV */.enabled = !0), l ? this.registerMaterialObject(l) : void 0
  }
  _processModel(e, t) {
    if (!e.modelObject) return console.error("MaterialManager: No modelObject found for ", e), e;
    let r = e.material;
    if (!r && e.geometry && (this._defaultMaterial || (this._defaultMaterial = this
        .generateFromTemplate("standard")), r = this._defaultMaterial, e.material = r), r) {
      let n = !0;
      Array.isArray(r) || (r = [r], n = !1);
      const i = [];
      for (const e of r) {
        const r = this._processMaterial(e, t);
        i.push(null == r ? void 0 : r.materialObject)
      }
      e.setMaterial && (e.modelObject.material = null, e.setMaterial(n ? i : i[0]))
    }
    if (!1 !== t.recursive)
      for (let r = 0; r < e.modelObject.children.length; r++) e.modelObject.children[r] = this
        ._processModel(e.modelObject.children[r], t);
    return e
  }
}

