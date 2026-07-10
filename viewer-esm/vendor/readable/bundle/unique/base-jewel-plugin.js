/**
 * @layer unique
 * @file base-jewel-plugin.js
 * @size 2456 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class BaseIJewel3DKeyPlugin extends AViewerPlugin {
  setKey(e) {
    this._checking || this._checkPromise || (this._checking = Date.now(), this._checkPromise =
      this._check(e), this._checkPromise.then((() => this._checkPromise = void 0)))
  }
  async _check(e) {
    const t = new LicenseVerification(APP_NAME, APP_VERSION);
    await t.verify(e) || (console1.error(this._errMessage), this._logoContainer = this
      ._createContainerLogo())
  }
  _createContainerLogo() {
    const e = document.createElement("div");
    e.innerHTML = logoSvg, e.style.position = "absolute", e.style.padding = "1rem", e.style.left =
      "0", e.style.bottom = "0", e.style.width = "100%", e.style.height = "auto", e.style
      .display = "flex", e.style.alignItems = "center", e.style.backgroundColor =
      "rgba(0, 0, 0, 0)", e.style.zIndex = "9999", e.style.pointerEvents = "none";
    const t = e.children[0];
    t.style.width = "calc(min(20%, 150px))", t.style.height = "auto", t.onclick = () => {
      window.open("https://ijewel3d.com/", "_top")
    }, this._logoContainer = e;
    const r = document.getElementById("webgi-logo");
    return r && r.remove(), e
  }
  constructor() {
    super(), this._errMessage =
      `iJewel3D ${APP_NAME} ${APP_VERSION}. FOR EVALUATION PURPOSES ONLY. For more information visit: https://ijewel3d.com/`,
      this._checking = 0, this._licenseInUse = !1, this._autoKey = !0, setInterval((() => {
        var e;
        if (this._checkPromise) {
          const e = 15e3;
          Date.now() - this._checking > e && (console1.error(this._errMessage), this
            ._logoContainer = this._createContainerLogo(), "function" == typeof this
            ._checkPromise.cancel && this._checkPromise.cancel(), this._checkPromise =
            void 0)
        }
        if (this._logoContainer && !this._logoContainer.parentElement && this._viewer && this
          ._licenseInUse) {
          this._lContainer.appendChild(this._logoContainer);
          const t = null === (e = this._viewer) || void 0 === e ? void 0 : e.getPlugin(
            LoadingScreenPlugin);
          t && (t.logoImage = logoSvgUrl, LoadingScreenPlugin.LS_DEFAULT_LOGO = logoSvgUrl)
        }
      }), 5e3)
  }
  get _lContainer() {
    var e;
    const t = null === (e = this._viewer) || void 0 === e ? void 0 : e.container;
    if (!t) return document.body;
    const r = window.getComputedStyle(t).position;
    return "absolute" !== r && "relative" !== r && "fixed" !== r ? document.body : t
  }
  use() {
    var e;
    if (!this._licenseInUse && (this._licenseInUse = !0, !this._checking))
      if (this._autoKey) this.setKey("auto");
      else {
        console1.error(this._errMessage), this._logoContainer = this._createContainerLogo(), this
          ._lContainer.appendChild(this._logoContainer);
        const t = null === (e = this._viewer) || void 0 === e ? void 0 : e.getPlugin(
          LoadingScreenPlugin);
        t && (LoadingScreenPlugin.LS_DEFAULT_LOGO = logoSvgUrl, t.logoImage = logoSvgUrl)
      }
  }
  unuse() {}
  async onAdded(e) {
    await super.onAdded(e)
  }
}

