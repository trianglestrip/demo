/**
 * @layer unique
 * @file fullscreen-plugin.js
 * @size 2448 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

let FullScreenPlugin = class extends AViewerPlugin {
  constructor() {
    super(), this.toJSON = void 0, this.enabled = !0, this._lastSize = ["100%", "100%"], this
      ._lastFsElement = null, this._fsChangeHandler = e => {
        var t;
        if (this.isFullScreen()) this.dispatchEvent({
          type: "enter"
        });
        else {
          const e = this._lastFsElement || (null === (t = this._viewer) || void 0 === t ?
            void 0 : t.canvas);
          e && (e.style.width = this._lastSize[0], e.style.height = this._lastSize[1]), document
            .removeEventListener("webkitfullscreenchange", this._fsChangeHandler, !1), document
            .removeEventListener("mozfullscreenchange", this._fsChangeHandler, !1), document
            .removeEventListener("fullscreenchange", this._fsChangeHandler, !1), document
            .removeEventListener("MSFullscreenChange", this._fsChangeHandler, !1), this
            .dispatchEvent({
              type: "exit"
            })
        }
      }, this.enter = this.enter.bind(this), this.exit = this.exit.bind(this)
  }
  async enter(e) {
    var t;
    if (this.isFullScreen()) return;
    const r = e || (null === (t = this._viewer) || void 0 === t ? void 0 : t.canvas);
    return r ? (this._lastFsElement = r, document.addEventListener && (document
        .addEventListener("webkitfullscreenchange", this._fsChangeHandler, !1), document
        .addEventListener("mozfullscreenchange", this._fsChangeHandler, !1), document
        .addEventListener("fullscreenchange", this._fsChangeHandler, !1), document
        .addEventListener("MSFullscreenChange", this._fsChangeHandler, !1)), this
      ._lastSize = [r.style.width, r.style.height], r.style.width = "100%", r.style.height =
      "100%", r.requestFullscreen ? r.requestFullscreen() : r.mozRequestFullScreen ? r
      .mozRequestFullScreen() : r.webkitRequestFullscreen ? r.webkitRequestFullscreen() : r
      .msRequestFullscreen ? r.msRequestFullscreen() : void 0) : void 0
  }
  async exit() {
    return document.exitFullscreen ? document.exitFullscreen() : document.mozCancelFullScreen ?
      document.mozCancelFullScreen() : document.webkitExitFullscreen ? document
      .webkitExitFullscreen() : document.msExitFullscreen ? document.msExitFullscreen() : void 0
  }
  async toggle(e) {
    return this.isFullScreen() ? this.exit() : this.enter(e)
  }
  isFullScreen() {
    return document.webkitIsFullScreen || document.mozFullScreen || void 0 !== document
      .msFullscreenElement
  }
};
FullScreenPlugin.PluginType = "FullScreenPlugin", FullScreenPlugin_decorate([uiButton(
    "Enter FullScreen")], FullScreenPlugin.prototype, "enter", null), FullScreenPlugin_decorate([
    uiButton("Exit FullScreen")
  ], FullScreenPlugin.prototype, "exit", null), FullScreenPlugin_decorate([uiButton(
    "Toggle FullScreen")], FullScreenPlugin.prototype, "toggle", null), FullScreenPlugin =
  FullScreenPlugin_decorate([uiFolder("Full Screen")], FullScreenPlugin);

