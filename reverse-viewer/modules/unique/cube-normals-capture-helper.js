/**
 * @layer unique
 * @file cube-normals-capture-helper.js
 * reverse-viewer 产物 — 仅供阅读
 */

class CubeNormalsCaptureHelper {
  constructor(e) {
    this._normalsCache = {}, this._renderer = e, this._scene = new three_module.Z58, this._mesh =
      new three_module.eaF, this._mesh.frustumCulled = !1, this._scene.add(this._mesh), this._mesh
      .position.set(0, 0, 0), this._mesh.material = new NormalCaptureMaterial
  }
  dispose() {
    var e;
    null === (e = this._mesh.geometry) || void 0 === e || e.dispose(), this._mesh.material
      .dispose(), this.disposeAllTargets()
  }
  disposeTarget(e) {
    e.split(";").forEach((e => {
      var t;
      return null === (t = this._normalsCache[e]) || void 0 === t ? void 0 : t.dispose()
    }))
  }
  disposeAllTargets() {
    Object.values(this._normalsCache).forEach((e => e.dispose())), this._normalsCache = {}
  }
  hasCapturedNormalMap(e) {
    return !!e.userData._normalsCaptureMap
  }
  _getPrecisionType(e) {
    return "low" === e ? three_module.OUM : "medium" === e ? three_module.ix0 : "high" === e ?
      three_module.RQf : three_module.ix0
  }
  captureNormalMap(e, t, r = 512, n = "medium", i) {
    if (!e) throw "No geometry";
    if (this.hasCapturedNormalMap(e)) return !1;
    const o = null == t ? void 0 : t.split(";").find((e => this._normalsCache[e]));
    if (o) {
      const n = this._normalsCache[o];
      return null == t || t.split(";").forEach((e => e !== o && (this._normalsCache[e] = n))), n
        .width !== r && console.warn("last cacheKey normalMapRes mismatch, check model", r), e
        .userData._normalsCaptureMap = n, !1
    }
    const s = this._renderer.createTargetCustom({
      width: r,
      height: r
    }, {
      minFilter: three_module.hxR,
      magFilter: three_module.hxR,
      generateMipmaps: !1,
      type: this._getPrecisionType(n)
    }, three_module.o6l);
    if (s.attachedGeometries = [], s.autoDispose = CubeNormalsCaptureHelper.AutoDisposeTargets, !
      s) throw "Unable to create render target";
    const a = () => {
      var t;
      const r = new three_module.F1T(1e-4, 100, s);
      this._scene.add(r);
      const n = e.userData.normalsCaptureOffsets;
      void 0 !== n.center && this._mesh.material.uniforms.offsetCenter.value.fromArray(n
        .center), void 0 !== n.offsetMatrixInv && this._mesh.material.uniforms.offsetMatrixInv
        .value.fromArray(n.offsetMatrixInv), void 0 !== n.radius && (this._mesh.material
          .uniforms.radius.value = n.radius), this._mesh.geometry = e, (null == i ? void 0 : i
          .morphTargetInfluences) && (null === (t = e.morphAttributes) || void 0 === t ?
          void 0 : t.position) && (this._mesh.morphTargetInfluences = i.morphTargetInfluences,
          this._mesh.morphTargetDictionary = i.morphTargetDictionary);
      const o = this._renderer.rendererObject.getClearColor(new three_module.Q1f),
        a = this._renderer.rendererObject.getClearAlpha();
      this._renderer.rendererObject.setClearColor(new three_module.Q1f(0, 0, 0), 1), r.update(
          this._renderer.rendererObject, this._scene), this._renderer.rendererObject
        .setClearColor(o, a), this._mesh.morphTargetInfluences = void 0, this._mesh
        .morphTargetDictionary = void 0, this._scene.remove(r), this._mesh.geometry = void 0, e
        .userData._normalsCaptureMap = s
    };
    return a(), this._renderer.addEventListener("contextRestored", a), s.attachedGeometries.push(
        e), e.addEventListener("dispose", (() => {
        var t, r;
        s.attachedGeometries = null !== (r = null === (t = s.attachedGeometries) || void 0 ===
            t ? void 0 : t.filter((t => t !== e))) && void 0 !== r ? r : [], delete e.userData
          ._normalsCaptureMap, this._renderer.removeEventListener("contextRestored", a), s
          .autoDispose && !s.attachedGeometries.length && s.dispose()
      })), null == t || t.split(";").forEach((e => this._normalsCache[e] = s)), s
      .addEventListener("dispose", (() => {
        var e;
        null == t || t.split(";").forEach((e => delete this._normalsCache[e])), this._renderer
          .removeEventListener("contextRestored", a), null === (e = s.attachedGeometries) ||
          void 0 === e || e.forEach((e => delete e.userData._normalsCaptureMap))
      })), !0
  }
  removeNormalMap(e) {
    e.userData._normalsCaptureMap && (e.userData._normalsCaptureMap.dispose(), delete e.userData
      ._normalsCaptureMap)
  }
}

