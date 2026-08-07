/**
 * @layer unique
 * @file asset-manager-plugin.js
 * reverse-viewer 产物 — 仅供阅读
 */

class AssetManagerPlugin extends H {
  constructor(e, t, {
    simpleCache: r = !1,
    storage: n
  } = {}) {
    if (super(), this._sceneUpdated = this._sceneUpdated.bind(this), this.addAsset = this.addAsset
      .bind(this), this.addProcessedAssets = this.addProcessedAssets.bind(this), this
      .addImported = this.addImported.bind(this), (r || n) && (r && (three_module.l2R.enabled = !
        0), n && window.Cache && "function" == typeof window.Cache && n instanceof window.Cache)
      ) {
      const e = {
        ...three_module.l2R
      };
      three_module.l2R.get = (t, r, i) => r ? t.startsWith("data:") || t.startsWith("blob") || t
        .startsWith("chrome-extension") ? Promise.resolve(void 0) : n.match(t).then((e => {
          if (e) switch (r) {
            case "arraybuffer":
              return e.arrayBuffer();
            case "blob":
              return e.blob();
            case "document":
              return e.text().then((e => (new DOMParser).parseFromString(e, null != i ? i :
                "text/html")));
            case "json":
              return e.json();
            default:
              if (void 0 === i) return e.text();
              {
                const t = /charset="?([^;"\s]*)"?/i.exec(i),
                  r = t && t[1] ? t[1].toLowerCase() : void 0,
                  n = new TextDecoder(r);
                return e.arrayBuffer().then((e => n.decode(e)))
              }
          }
        })) : e.get(t), three_module.l2R.add = async (t, r, i) => {
          if (!i) return e.add(t, r);
          t.startsWith("data:") || t.startsWith("blob") || t.startsWith("chrome-extension") || (
            await n.match(t) && await n.delete(t), await n.put(t, new Response(r, {
              status: 200
            })))
        }, three_module.l2R.remove = (t, r) => {
          if (!r) return e.remove(t);
          n.delete(t)
        }
    }
    this.storage = n, this._importer = e, this._materials = t
  }
  async addAsset(e, t = {}) {
    if (!this._importer || !this._viewer) return [];
    const r = await this._importer.importAsset(e, t);
    return r ? (this.addProcessedAssets(r, t), r) : (console.warn(
      "WebGi AssetManager: Unable to import", e, r), [])
  }
  async addFromPath(e, t = {}) {
    if (!this._importer || !this._viewer) return [];
    const r = await this._importer.importPath(e, t);
    return r ? (this.addProcessedAssets(r, t), r) : (e && !e.split("?")[0].endsWith(".vjson") &&
      console.warn("WebGi AssetManager: Unable to import", e, r), [])
  }
  addProcessedAssets(e, t) {
    return e.map((r => {
      var n;
      return null === (n = this._viewer) || void 0 === n ? void 0 : n.scene.addSceneObject(
        r, {
          ...t,
          allImported: e
        })
    }))
  }
  async addAssetSingle(e, t = {}) {
    var r;
    return e ? null === (r = await ("string" == typeof e ? this.addFromPath : this.addAsset).call(
      this, e, t)) || void 0 === r ? void 0 : r[0] : void 0
  }
  async addImported(e, t = {}) {
    var r;
    return null === (r = this._importer) || void 0 === r ? void 0 : r.processImported(e, t).then((
      e => (this.addProcessedAssets(e, t), e)))
  }
  async addImportedSingle(e, t = {}) {
    return this.addImported(e, t).then((e => null == e ? void 0 : e[0]))
  }
  _sceneUpdated(e) {
    var t;
    if ("addSceneObject" === e.type) {
      const r = e.object;
      "material" === r.assetType && (null === (t = this._materials) || void 0 === t || t
        .processMaterial(r, {}))
    } else console.error("Unexpected")
  }
  onAdded(e) {
    this._viewer = e, this._materials || (this._materials = new MaterialManager, this._viewer
      .scene.addEventListener("addSceneObject", this._sceneUpdated)), this._importer || (this
      ._importer = new AssetImporter(e, !!e.getPluginByType("debug")), this._importer.processors
      .add("model", {
        forAssetType: "model",
        process: (e, t) => (setupObject3dModel(e, (e => {
          var t;
          return null === (t = this._materials) || void 0 === t ? void 0 : t
            .processModel(e, {
              recursive: !1
            })
        })), e)
      }), this._importer.processors.add("model", {
        forAssetType: "model",
        process: this._materials.processModel
      }), this._importer.processors.add("material", {
        forAssetType: "material",
        process: (e, t) => {
          var r;
          return (null === (r = this.materials) || void 0 === r ? void 0 : r.findMaterial(e
            .uuid)) && (console.warn(
            "WebGi AssetManager: Material with same UUID already exists, creating new UUID"
            ), e.uuid = three_module.cj9.generateUUID(), e.userData.uuid && (e.userData
            .uuid = e.uuid)), this._materials.processMaterial(e, t)
        }
      })), this._importer.Importers.push(new Importer(ThreeMaterialLoader, [
      MeshStandardMaterial2.TypeSlug
    ], !1, (e => (e && (e.materials = this._materials), e && (e.importer = this._importer),
      e))));
    const t = this.importViewerConfig.bind(this);
    this._importer.Importers.push(new Importer(class extends SimpleJSONLoader {
      async loadAsync(e, r) {
        return t(await super.loadAsync(e, r))
      }
    }, [AssetManagerPlugin.ViewerTypeSlug], !0))
  }
  onRemove(e) {
    var t, r;
    e === this._viewer && (null === (t = this._importer) || void 0 === t || t.dispose(), this
      ._importer = void 0, this._viewer.scene.removeEventListener("addSceneObject", this
        ._sceneUpdated), null === (r = this._materials) || void 0 === r || r.dispose(), this
      ._materials = void 0)
  }
  get importer() {
    return this._importer
  }
  get exporter() {
    var e, t;
    return null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e.getPluginByType(
      "AssetExporterPlugin")) || void 0 === t ? void 0 : t.exporter
  }
  get materials() {
    return this._materials
  }
  exportViewerConfig(e = !0, t) {
    if (!this._viewer) return {};
    const r = {
        geometries: {},
        materials: {},
        textures: {},
        images: {},
        shapes: {},
        skeletons: {},
        animations: {},
        extras: {},
        ...t
      },
      n = this._viewer.toJSON(r);
    return e || Object.values(r).forEach((e => {
      e && Object.values(e).forEach((e => {
        e.url && (e.url.data instanceof ArrayBuffer || Array.isArray(e.url.data)) && (
          "Uint16Array" === e.url.type ? (e.url.data instanceof Uint16Array || (e
              .url.data = new Uint16Array(e.url.data)), e.url.data =
            "data:application/octet-stream;base64," + xe(e.url.data.buffer)) :
          "Uint8Array" === e.url.type ? (e.url.data instanceof Uint8Array || (e.url
              .data = new Uint8Array(e.url.data)), e.url.data =
            "data:application/octet-stream;base64," + xe(e.url.data.buffer)) : e.url
          .data instanceof ArrayBuffer ? e.url.data =
          "data:application/octet-stream;base64," + xe(e.url.data.buffer) : console
          .warn("Unsupported buffer type", e.url.type))
      }))
    })), n.resources = r, n
  }
  exportPluginPresets(e) {
    var t;
    const r = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      extras: {}
    };
    return {
      plugins: null === (t = this._viewer) || void 0 === t ? void 0 : t.serializePlugins(r, e),
      resources: r
    }
  }
  exportPluginPreset(e) {
    if (!e.toJSON) return;
    const t = {
        geometries: {},
        materials: {},
        textures: {},
        images: {},
        shapes: {},
        skeletons: {},
        animations: {},
        extras: {}
      },
      r = e.toJSON(t);
    return r.resources = t, r
  }
  async importPluginPreset(e, t) {
    var r;
    const n = e.type;
    if (!(t = t || (null === (r = this._viewer) || void 0 === r ? void 0 : r.getPluginByType(n))))
      return void console.warn(`WebGi: No plugin found for type ${n} to import preset`);
    if (!t.fromJSON) return void console.warn(
      `WebGi: Plugin ${n} does not support importing presets`);
    const i = e.resources || {};
    e.resources && delete e.resources;
    const o = await this.importConfigResources(i);
    return await t.fromJSON(e, o), o && (e.resources = o), t
  }
  async importViewerConfig(e, t) {
    if (!this._viewer || !this._importer) return void console.warn(
    "WebGi: No viewer or importer");
    const r = await this.importConfigResources(e.resources || {}, t);
    this.applyViewerConfig(e, r)
  }
  applyViewerConfig(e, t) {
    var r;
    if (this._viewer && this._importer)
      if ((t = t || e.resources).__isLoadedResources) {
        this._viewer.fromJSON(e, t);
        for (const e of Object.values(t.materials)) e.__useCount ? delete e.__useCount : null ===
          (r = this._materials) || void 0 === r || r.unregisterMaterial(e);
        for (const e of Object.values(t.textures)) e.__useCount && delete e.__useCount
      } else console.error("Cannot load viewer config: resources not loaded", e);
    else console.warn("WebGi: No viewer or importer")
  }
  async importConfigResources(e, t, r) {
    var n, i, o;
    if (!this._importer) throw "Importer not initialized yet.";
    if (e.__isLoadedResources) return e;
    const s = {};
    Object.values(e).forEach((e => {
        e && Object.values(e).forEach((e => {
          if (!e || !e.url) return;
          if ("string" != typeof e.url.data) return;
          const t = e.url.data.match(/^data:.*;base64,(.*)$/);
          (null == t ? void 0 : t[1]) ? e.url.data = ke(null == t ? void 0 : t[1]): (
            "Uint8Array" !== e.url.type && console.error(
              "Unsupported buffer type string for ", e.url.type, "use base64"), e.url
            .data = (new TextEncoder).encode(e.url.data).buffer)
        }))
      })), t = null != t ? t : new ObjectLoader2(this._importer.loadingManager), s.animations = e
      .animations ? t.parseAnimations(e.animations) : {}, r && r.animations && (s.animations = {
        ...s.animations,
        ...r.animations
      }), s.shapes = e.shapes ? t.parseShapes(e.shapes) : {}, r && r.shapes && (s.shapes = {
        ...s.shapes,
        ...r.shapes
      }), s.geometries = e.geometries ? t.parseGeometries(e.geometries, s.shapes) : {}, r && r
      .geometries && (s.geometries = {
        ...s.geometries,
        ...r.geometries
      }), s.images = e.images ? await t.parseImagesAsync(Object.values(e.images)) : {}, r && r
      .images && (s.images = {
        ...s.images,
        ...r.images
      }), await ObjectLoader2.LoadRootPathTextures(e.textures, s.images, this._importer), s
      .textures = e.textures ? t.parseTextures2(Object.values(e.textures), s.images, (() => {
        Object.values(s.textures).forEach((e => {
          var t;
          e.isTexture && (null === (t = e.image) || void 0 === t ? void 0 : t
            .complete) && (e.needsUpdate = !0)
        }))
      })) : {};
    for (const e of Object.entries(s.textures)) e[1] = null === (n = await this._importer
      .processImported(e[1], {})) || void 0 === n ? void 0 : n[0], e[1] ? s.textures[e[0]] = e[
      1] : delete s.textures[e[0]];
    r && r.textures && (s.textures = {
      ...s.textures,
      ...r.textures
    });
    const a = e.materials ? Object.values(e.materials) : [];
    for (const e of a) Object.entries(e).forEach((([t, r]) => {
      r && r.resource && r.uuid && "textures" === r.resource && (e[t] = r.uuid)
    }));
    if (s.materials = t.parseMaterials2(a, s.textures, this._materials), r && r.materials && (s
        .materials = {
          ...s.materials,
          ...r.materials
        }), e.object && (s.object = t.parseObject(e.object, s.geometries, s.materials, s.textures,
        s.animations), e.skeletons && (s.skeletons = t.parseSkeletons(e.skeletons, s.object), t
        .bindSkeletons(s.object, s.skeletons))), e.extras) {
      s.extras = e.extras;
      for (const t of Object.values(e.extras))
        if (t.uuid && t.url)
          if ("string" == typeof t.url) {
            const e = await (null === (i = this._importer) || void 0 === i ? void 0 : i
              .importPath(t.url));
            (null == e ? void 0 : e.length) > 0 && (s.extras[t.uuid] = e[0])
          } else if (t.url.data) {
        const e = new File([Ee(t.url.type, t.url.data)], t.url.path),
          r = await (null === (o = this._importer) || void 0 === o ? void 0 : o.importAsset({
            path: e.name,
            file: e
          }));
        (null == r ? void 0 : r.length) > 0 && (s.extras[t.uuid] = r[0])
      } else console.warn("WebGi: invalid URL type while loading extra resource")
    }
    return r && r.extras && (s.extras = {
      ...s.extras,
      ...r.extras
    }), s.__isLoadedResources = !0, s
  }
}
AssetManagerPlugin.PluginType = "AssetManager", AssetManagerPlugin.ViewerTypeSlug = "vjson";
const VIEWER_VERSION = "0.17.0";

