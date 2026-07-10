/**
 * @layer unique
 * @file dropzone-plugin.js
 * @size 5198 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/dropzone.js
 */

class Dropzone {
  get inputEl() {
    return this._inputEl
  }
  get el() {
    return this._el
  }
  constructor(e, t, r) {
    this._el = e, this._inputEl = t, this._listeners = {
        drop: [],
        dropstart: [],
        droperror: []
      }, this._onDragover = this._onDragover.bind(this), this._onDrop = this._onDrop.bind(this),
      this._onSelect = this._onSelect.bind(this), null == e || e.addEventListener("dragover", this
        ._onDragover, !1), null == e || e.addEventListener("drop", this._onDrop, !1), null == t ||
      t.addEventListener("change", this._onSelect), r && Object.entries(r).forEach((([e, t]) =>
        t && this.on(e, t)))
  }
  on(e, t) {
    return this._listeners[e].push(t), this
  }
  _emit(e, t) {
    return this._listeners[e].forEach((e => e(t))), this
  }
  destroy() {
    const e = this._el,
      t = this._inputEl;
    null == e || e.removeEventListener("dragover", this._onDragover), null == e || e
      .removeEventListener("drop", this._onDrop), null == t || t.removeEventListener("change",
        this._onSelect)
  }
  _onDrop(e) {
    var t, r;
    e.stopPropagation(), e.preventDefault(), this._emit("dropstart");
    const n = Array.from((null === (t = e.dataTransfer) || void 0 === t ? void 0 : t.files) ||
    []),
      i = Array.from((null === (r = e.dataTransfer) || void 0 === r ? void 0 : r.items) || []);
    if (0 !== n.length || 0 !== i.length)
      if (i.length > 0) {
        const e = i.map((e => e.webkitGetAsEntry()));
        this._loadNextEntry(new Map, e)
      } else this._emit("drop", {
        files: new Map(n.map((e => (e.filePath = e.name, [e.filePath, e]))))
      });
    else this._fail("Required drag-and-drop APIs are not supported in this browser.")
  }
  _onDragover(e) {
    e.stopPropagation(), e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect =
      "copy")
  }
  _onSelect(e) {
    var t;
    if (!this._inputEl) return void console.warn("Invalid Dropzone event ", e);
    this._emit("dropstart");
    const r = [].slice.call(null !== (t = this._inputEl.files) && void 0 !== t ? t :
      new FileList),
      n = new Map;
    r.forEach((e => {
      e.filePath = e.webkitRelativePath || e.name, n.set(e.filePath, e)
    })), this._emit("drop", {
      files: n
    })
  }
  _loadNextEntry(e, t) {
    const r = t.pop();
    if (r)
      if (r.isFile) r.file((n => {
        n.filePath = r.fullPath, e.set(r.fullPath, n), this._loadNextEntry(e, t)
      }), (() => console.error("Could not load file: %s", r.fullPath)));
      else if (r.isDirectory) {
      const n = r.createReader(),
        i = r => {
          r.length ? (t = t.concat(r), n.readEntries(i)) : this._loadNextEntry(e, t)
        };
      n.readEntries(i)
    } else console.warn("Unknown asset type: " + r.fullPath), this._loadNextEntry(e, t);
    else this._emit("drop", {
      files: e
    })
  }
  _fail(e) {
    this._emit("droperror", {
      message: e
    })
  }
}
class DropzonePlugin extends AViewerPlugin /* minified: H */ {
  constructor(e) {
    super(), this._domElement = e, this._allowedExtensions = void 0, this.importerParams = {
      autoScale: !0,
      autoScaleRadius: 2,
      pseudoCenter: !1,
      autoCenter: !0,
      autoImport: !0,
      autoAdd: !0,
      centerOffset: new three_module.Vector3 /* Pq0 */(.5, .5, 3)
    }, this.dependencies = [AssetManagerPlugin], this.uiConfig = {
      type: "folder",
      label: "Drop Options",
      expanded: !0,
      children: [{
        label: "Auto Center",
        type: "checkbox",
        property: [this.importerParams, "autoCenter"],
        limitedUi: !0
      }, {
        label: "Auto Scale",
        type: "checkbox",
        property: [this.importerParams, "autoScale"],
        limitedUi: !0
      }, {
        label: "Auto scale radius",
        type: "slider",
        bounds: [.5, 100],
        property: [this.importerParams, "autoScaleRadius"]
      }, {
        label: "Select local file",
        type: "button",
        value: () => this.promptForFile()
      }]
    }
  }
  onAdded(e) {
    this._inputEl = document.createElement("input"), this._viewer = e, this._inputEl.type =
      "file", this._dropzone = new Dropzone(this._domElement || e.canvas, this._inputEl, {
        drop: this._onFileDrop.bind(this)
      })
  }
  async _onFileDrop({
    files: e
  }) {
    var t, r, n, i, o, s;
    if (!e) return;
    const a = this._viewer;
    if (!a) return;
    if (void 0 !== this._allowedExtensions)
      for (const n of e.keys()) this._allowedExtensions.includes(null !== (r = null === (t = n
          .split(".").pop()) || void 0 === t ? void 0 : t.toLowerCase()) && void 0 !== r ? r :
        "") || e.delete(n);
    if (e.size < 1) return;
    const l = a.getPlugin(AssetManagerPlugin),
      c = {
        type: "drop",
        files: e
      };
    if (this.importerParams.autoImport) {
      const t = {
        allowedExtensions: this.allowedExtensions,
        ...this.importerParams
      };
      if (c.imported = await (null === (n = l.importer) || void 0 === n ? void 0 : n.importFiles(
          e, t)), this.importerParams.autoAdd) {
        const e = null !== (s = [...null !== (o = null === (i = c.imported) || void 0 === i ?
            void 0 : i.values()) && void 0 !== o ? o : []].flat(2).filter((e => !!e))) &&
          void 0 !== s ? s : [];
        if (c.assets = l.addProcessedAssets(e, {
            ...this.importerParams
          }), !t._rootSceneImported)
          for (const e of c.assets) e.modelObject && e.modelObject.dispatchEvent({
            type: "select",
            value: e.modelObject
          })
      }
    }
    this.dispatchEvent(c)
  }
  promptForFile() {
    var e;
    null === (e = this._inputEl) || void 0 === e || e.click()
  }
  onRemove(e) {
    var t;
    null === (t = this._dropzone) || void 0 === t || t.destroy(), this._dropzone = void 0, this
      ._viewer = void 0
  }
  get allowedExtensions() {
    return this._allowedExtensions
  }
  set allowedExtensions(e) {
    this._allowedExtensions = e, this._inputEl && (this._inputEl.accept = e ? e.map((e => "." +
      e)).join(", ") : "")
  }
}

function legacySeparateMapSamplerUVFix(e, t) {
  const r = (e.version ? e.version : "0.0.0").split(".").map((e => parseInt(e)));
  if ("ViewerApp" !== e.type || 0 !== r[0] || !(r[1] < 7 || 7 === r[1] && r[2].toString()[0] < "6"))
    return;
  const n = new Set;
  t.forEach((e => e.traverse((e => {
    e.material && n.add(e.material)
  })))), n.forEach((e => {
    const t = e.map;
    if (!t) return;
    const r = t.repeat,
      n = t.offset,
      i = t.center,
      o = t.rotation;
    ["alphaMap", "aoMap", "bumpMap", "displacementMap", "emissiveMap", "lightMap",
      "metalnessMap", "normalMap", "roughnessMap", "transmissionMap"
    ].forEach((t => {
      const s = e[t];
      s && (s.repeat.copy(r), s.offset.copy(n), s.center.copy(i), s.rotation = o, s
        .needsUpdate = !0)
    })), e.needsUpdate = !0
  }))
}
DropzonePlugin.PluginType = "Dropzone";

