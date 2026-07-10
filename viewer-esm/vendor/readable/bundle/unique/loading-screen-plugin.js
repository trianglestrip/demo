/**
 * @layer unique
 * @file loading-screen-plugin.js
 * @size 8042 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let LoadingScreenPlugin = LoadingScreenPlugin_1 = class extends AAssetManagerProcessStatePlugin {
  refresh() {
    this._updateMainDiv(this._isPreviewing ? this._previewState : this.processState, !1)
  }
  togglePreview() {
    this.maximize(), this._isPreviewing = !this._isPreviewing, this.refresh(), this
      ._isPreviewing ? this.show() : this.hideWithDelay()
  }
  constructor(e) {
    super("LoadingScreen", e), this.styles = styles_loadingScreen, this.spinners = [{
        styles: loaders_spinner1,
        html: '<span class="loader"></span>'
      }], this.loader = 0, this.loadingTextHeader = "Loading Files", this.errorTextHeader =
      "Error Loading Files", this.showFileNames = !0, this.showProcessStates = !0, this
      .showProgress = !0, this.hideOnOnlyErrors = !0, this.hideOnFilesLoad = !0, this
      .hideOnSceneObjectLoad = !1, this.minimizeOnSceneObjectLoad = !0, this
      .showOnFilesLoading = !0, this.showOnSceneEmpty = !0, this.hideDelay = 500, this
      .backgroundOpacity = .5, this.backgroundBlur = 24, this.background = "#ffffff", this
      .textColor = "#222222", this.logoImage = LoadingScreenPlugin_1.LS_DEFAULT_LOGO, this
      ._isPreviewing = !1, this._previewState = new Map([
        ["file.glb", {
          state: "downloading",
          progress: 50
        }],
        ["1_metal_whitegold_polished_0db3fb834b.pmat", {
          state: "adding"
        }]
      ]), this.loadingElement = ye({
        classList: ["loadingScreenLoadingElement"],
        addToBody: !1
      }), this.filesElement = ye({
        classList: ["loadingScreenFilesElement"],
        addToBody: !1
      }), this.logoElement = ye({
        classList: ["loadingScreenLogoElement"],
        addToBody: !1
      }), this._isHidden = !1, this._temp = document.createElement("template"), this
      .isEditor = !1, this._sceneUpdate = e => {
        if (!this._viewer) return;
        if (!e.hierarchyChanged) return;
        const t = this._viewer.scene.modelRoot.children;
        0 === t.length && this.showOnSceneEmpty && !this.isEditor && this.show(), t.length > 0 ?
          this.hideOnSceneObjectLoad ? this.hideWithDelay() : this.minimizeOnSceneObjectLoad &&
          this._viewer.scene.environment && pe(this.hideDelay + 300).then((() => this
          .minimize())) : this.minimizeOnSceneObjectLoad && this.maximize()
      }, this._mainDiv.prepend(this.loadingElement), this._mainDiv.prepend(this.logoElement),
      this._mainDiv.appendChild(this.filesElement)
  }
  get visible() {
    return !this._isHidden
  }
  async hide() {
    this._isHidden = !0, this._mainDiv.style.opacity = "0", await pe(502), this._isHidden && (
      this._mainDiv.style.display = "none", this._showMainDiv())
  }
  async hideWithDelay() {
    if (this._isHidden = !0, await pe(this.hideDelay), this._isHidden) return this.hide()
  }
  show() {
    this._isHidden && (this._isHidden = !1, this._showMainDiv(), this._mainDiv.style.display =
      "flex")
  }
  _showMainDiv() {
    this._mainDiv.style.opacity = "1"
  }
  minimize() {
    this._mainDiv.classList.add("minimizedLoadingScreen"), this.showFileNames || (this
      .loadingElement.style.display = "block")
  }
  maximize() {
    this._mainDiv.classList.remove("minimizedLoadingScreen"), this.loadingElement.style
      .display = ""
  }
  _setHTML(e, t) {
    this._temp.innerHTML = t, this._temp.innerHTML.trim() == e.innerHTML.trim() || (e
      .innerHTML = t)
  }
  _updateMainDiv(e, t = !0) {
    if (!this._viewer) return;
    if (!this._contentDiv) return;
    if (!this.enabled) return void(this._mainDiv.style.display = "none");
    if (this.showFileNames) {
      let t = "";
      e.forEach(((e, r) => {
        let n = (r || "").split("/").pop();
        if (n && n.length > 16) {
          const e = n.split(".").pop();
          n = e === n ? n.slice(0, 16) : n.slice(0, -e.length - 1).slice(0, 16) + "..." +
            e
        }
        t += (this.showProcessStates ?
          `<span class="loadingScreenProcessState">${g(e.state)}</span>: ` : "") + g(
          n || "") + (this.showProgress && e.progress ? " - " + e.progress.toFixed(0) +
          "%" : "") + "<br>"
      })), this._setHTML(this.filesElement, t)
    } else this._setHTML(this.filesElement, "");
    const r = [...e.values()].filter((e => "error" === e.state));
    r.length > 0 && r.length === e.size && !this.hideOnOnlyErrors ? this._setHTML(this
        ._contentDiv, g(this.errorTextHeader)) : this._setHTML(this._contentDiv, g(this
        .loadingTextHeader)), this._setHTML(this.loadingElement, this.spinners[this.loader]
        .html), this._mainDiv.style.setProperty("--b-opacity", this.backgroundOpacity
      .toString()), this._mainDiv.style.setProperty("--b-background", this.background), this
      ._mainDiv.style.backdropFilter = `blur(${this.backgroundBlur}px)`, this._mainDiv.style
      .color = this.textColor, this._setHTML(this.logoElement, this.logoImage ?
        `<img class="loadingScreenLogoImage" src=${JSON.stringify(this.logoImage)}/>` : ""),
      t && (this.hideOnFilesLoad && (0 === e.size || r.length === e.size && this
          .hideOnOnlyErrors) ? this.hideDelay ? this.hideWithDelay() : this.hide() : e.size >
        0 && this.showOnFilesLoading && (this._viewer.scene.modelRoot.children.length > 0 &&
          this.minimizeOnSceneObjectLoad && this._viewer.scene.environment ? this.minimize() :
          this.maximize(), this.show()))
  }
  async onAdded(e) {
    var t;
    this.styles.use({
      target: null !== (t = this.container) && void 0 !== t ? t : e.container
    }), this.spinners.forEach((t => {
      var r;
      t.styles.use({
        target: null !== (r = this.container) && void 0 !== r ? r : e.container
      })
    })), e.scene.addEventListener("sceneUpdate", this._sceneUpdate), await super.onAdded(e)
  }
  async onRemove(e) {
    e.scene.removeEventListener("sceneUpdate", this._sceneUpdate), await super.onRemove(e)
  }
};
LoadingScreenPlugin.PluginType = "LoadingScreenPlugin", LoadingScreenPlugin.LS_DEFAULT_LOGO =
  "https://static.webgi.xyz/logo.svg", LoadingScreenPlugin_decorate([uiDropdown("Loader", [
    "Spinner 1"
  ].map(((e, t) => ({
    value: t,
    label: e
  })))), serialize()], LoadingScreenPlugin.prototype, "loader", void 0),
  LoadingScreenPlugin_decorate([uiInput("Loading text header"), I(LoadingScreenPlugin.prototype
    .refresh), serialize()], LoadingScreenPlugin.prototype, "loadingTextHeader", void 0),
  LoadingScreenPlugin_decorate([uiInput("Error text header"), serialize()], LoadingScreenPlugin
    .prototype, "errorTextHeader", void 0), LoadingScreenPlugin_decorate([uiToggle(
      "Show file names"), serialize(), I(LoadingScreenPlugin.prototype.refresh)],
    LoadingScreenPlugin.prototype, "showFileNames", void 0), LoadingScreenPlugin_decorate([uiToggle(
      "Show process states"), serialize(), I(LoadingScreenPlugin.prototype.refresh)],
    LoadingScreenPlugin.prototype, "showProcessStates", void 0), LoadingScreenPlugin_decorate([
    uiToggle("Show progress"), serialize(), I(LoadingScreenPlugin.prototype.refresh)
  ], LoadingScreenPlugin.prototype, "showProgress", void 0), LoadingScreenPlugin_decorate([uiToggle(
      "Hide on only errors"), serialize()], LoadingScreenPlugin.prototype, "hideOnOnlyErrors",
    void 0), LoadingScreenPlugin_decorate([uiToggle("Hide on files load"), serialize()],
    LoadingScreenPlugin.prototype, "hideOnFilesLoad", void 0), LoadingScreenPlugin_decorate([
    uiToggle("Hide on scene object load"), serialize()
  ], LoadingScreenPlugin.prototype, "hideOnSceneObjectLoad", void 0), LoadingScreenPlugin_decorate([
    uiToggle("Minimize on scene object load"), serialize()
  ], LoadingScreenPlugin.prototype, "minimizeOnSceneObjectLoad", void 0),
  LoadingScreenPlugin_decorate([uiToggle("Show when files start loading"), serialize()],
    LoadingScreenPlugin.prototype, "showOnFilesLoading", void 0), LoadingScreenPlugin_decorate([
    uiToggle("Show when scene empty"), serialize()
  ], LoadingScreenPlugin.prototype, "showOnSceneEmpty", void 0), LoadingScreenPlugin_decorate([
    uiInput("Hide delay (ms)"), serialize()
  ], LoadingScreenPlugin.prototype, "hideDelay", void 0), LoadingScreenPlugin_decorate([uiSlider(
      "Background Opacity", [0, 1]), I(LoadingScreenPlugin.prototype.refresh), serialize()],
    LoadingScreenPlugin.prototype, "backgroundOpacity", void 0), LoadingScreenPlugin_decorate([
    uiSlider("Background Blur", [0, 100]), I(LoadingScreenPlugin.prototype.refresh), serialize()
  ], LoadingScreenPlugin.prototype, "backgroundBlur", void 0), LoadingScreenPlugin_decorate([
    uiInput("Background Color"), I(LoadingScreenPlugin.prototype.refresh), serialize()
  ], LoadingScreenPlugin.prototype, "background", void 0), LoadingScreenPlugin_decorate([uiInput(
      "Text Color"), I(LoadingScreenPlugin.prototype.refresh), serialize()], LoadingScreenPlugin
    .prototype, "textColor", void 0), LoadingScreenPlugin_decorate([uiInput("Logo Image"), I(
      LoadingScreenPlugin.prototype.refresh), serialize()], LoadingScreenPlugin.prototype,
    "logoImage", void 0), LoadingScreenPlugin_decorate([uiButton("Toggle preview")],
    LoadingScreenPlugin.prototype, "togglePreview", null), LoadingScreenPlugin_decorate([uiButton(
    "Minimize")], LoadingScreenPlugin.prototype, "minimize", null), LoadingScreenPlugin_decorate([
    uiButton("Maximize")
  ], LoadingScreenPlugin.prototype, "maximize", null), LoadingScreenPlugin = LoadingScreenPlugin_1 =
  LoadingScreenPlugin_decorate([uiFolder("Loading Screen")], LoadingScreenPlugin);

