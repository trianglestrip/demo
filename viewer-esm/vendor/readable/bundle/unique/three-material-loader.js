/**
 * @layer unique
 * @file three-material-loader.js
 * @size 2152 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class ThreeMaterialLoader extends three_module.FileLoader /* jut */ {
  constructor(e) {
    super(e)
  }
  async loadAsync(e, t) {
    var r, n;
    const i = new three_module.Loader /* Y9S */(this.manager);
    i.setPath(this.path), i.setRequestHeader(this.requestHeader), i.setWithCredentials(this
      .withCredentials);
    const o = await i.loadAsync(e, t);
    try {
      const e = JSON.parse(o);
      if (this.importer) {
        const t = {};
        let i = null !== (r = e.images) && void 0 !== r ? r : [];
        Array.isArray(i) || (i = Object.values(i));
        for (const e of i) {
          if (!e.url || !e.uuid) continue;
          const r = null === (n = await this.importer.importPath(e.url, {
              processImported: !1
            })) || void 0 === n ? void 0 : n[0],
            i = null == r ? void 0 : r.source;
          if (!r || !i) continue;
          const o = new three_module.Source /* kLi */(i.data);
          o.uuid = e.uuid, t[o.uuid] = o, r.dispose()
        }
        return await ObjectLoader2.LoadRootPathTextures(e.textures, t, this.importer), this
          .parse(e, t)
      }
      return this.parse(e)
    } catch (t) {
      throw console.error(t), this.manager.itemError(e), t
    }
  }
  parse(e, t) {
    var r, n;
    let i;
    const o = {
      p: new Promise((e => {
        i = e
      }))
    };
    if (e.images || e.textures) {
      const r = new ObjectLoader2(this.manager);
      let n = {};
      const s = e => {
        i(), o.p = void 0, Object.values(n).forEach((e => {
          var t;
          e.isTexture && (null === (t = e.image) || void 0 === t ? void 0 : t
            .complete) && (e.needsUpdate = !0)
        }))
      };
      let a = e.images || [];
      Array.isArray(a) || (a = Object.values(a));
      const l = t || r.parseImages(a, s);
      let c = e.textures;
      Array.isArray(c) || (c = Object.values(c)), n = r.parseTextures2(c, l, s), this
        .setTextures(n)
    }
    this.materials || console.warn(
      "A Material Manager is not set to import three materials, trying standard materials");
    const s = {
      ...e
    };
    if (Object.entries(s).forEach((([e, t]) => {
        t && "string" == typeof t && this.textures[t] && (s[e] = this.textures[t])
      })), void 0 !== e.vertexColors && ("number" == typeof e.vertexColors ? s.vertexColors = e
        .vertexColors > 0 : s.vertexColors = e.vertexColors), void 0 !== e.normalScale) {
      const t = e.normalScale;
      !1 === Array.isArray(t) && (s.normalScale = [t, t])
    }
    let a = e.type;
    "MeshPhysicalMaterial" !== a && "MeshStandardMaterial" !== a && "PhysicalMaterial" !== a ||
      (a = MeshStandardMaterial2.TYPE), s.userData = deserializeObject(s.userData, void 0, !1,
        this);
    const l = null !== (n = null === (r = this.materials) || void 0 === r ? void 0 : r
      .generateFromTemplateType(a, s)) && void 0 !== n ? n : super.parse(e);
    return this.setTextures({}), l.userData.imageLoadAwaiter = o, l
  }
}

