/**
 * @layer generic
 * @webpackModule 957
 * @role webpack loader / css / runtime helper
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

function(__unused_webpack_module, __webpackgi_exports__, __webpackgi_require__) {
  __webpackgi_require__.d(__webpackgi_exports__, {
    Z: function() {
      return DRACOLoader2
    }
  });
  var three_examples_jsm_loaders_DRACOLoader__WEBPACK_IMPORTED_MODULE_0__ = __webpackgi_require__(
      149),
    three__WEBPACK_IMPORTED_MODULE_1__ = __webpackgi_require__(848);
  class DRACOLoader2 extends three_examples_jsm_loaders_DRACOLoader__WEBPACK_IMPORTED_MODULE_0__.Z {
    constructor(e) {
      super(e), this.encoderPending = null, this.encoderConfig = {
          type: "js"
        }, this.isDRACOLoader2 = !0, this.setDecoderPath(DRACOLoader2.LIB_CDN_PATH), this
        .setDecoderConfig({
          type: "js"
        })
    }
    transform(e, t) {
      return e ? new three__WEBPACK_IMPORTED_MODULE_1__.eaF(e,
        new three__WEBPACK_IMPORTED_MODULE_1__._4j) : void 0
    }
    preload(e = !0, t = !1) {
      return e && super.preload(), t && this.initEncoder(), this
    }
    async initEncoder() {
      if (this.encoderPending) return this.encoderPending;
      const useJS = "object" != typeof WebAssembly || "js" === this.encoderConfig.type,
        librariesPending = [],
        libLoader = this._loadLibrary.bind(this);
      return useJS ? librariesPending.push(libLoader("draco_encoder.js", "text")) : (
          librariesPending.push(libLoader("draco_wasm_wrapper.js", "text")), librariesPending
          .push(libLoader("draco_encoder.wasm", "arraybuffer"))), this.encoderPending = Promise
        .all(librariesPending).then((libraries => {
          var _a;
          const jsContent = libraries[0];
          return useJS || (this.encoderConfig.wasmBinary = libraries[1]), null === (_a =
            eval(jsContent + "\nDracoEncoderModule;")) || void 0 === _a ? void 0 : _a()
        })), this.encoderPending
    }
    async initDecoder() {
      var _a;
      await this._initDecoder();
      const jsContent = await fetch(this.workerSourceURL).then((async e => e.text())).then((
      e => {
        const t = e.indexOf("/* worker */");
        if (t < 1) throw new Error("unable to load decoder module");
        return e.substring(0, t - 1)
      }));
      return null === (_a = eval(jsContent + "\nDracoDecoderModule;")) || void 0 === _a ?
        void 0 : _a()
    }
    async _loadLibrary(e, t) {
      return DRACOLoader2.LibraryValueMap[e] ? DRACOLoader2.LibraryValueMap[e] : DRACOLoader2
        .LibraryValueMap[e] = await super._loadLibrary(e, t)
    }
    static SetDecoderJsString(e) {
      this.LibraryValueMap["draco_decoder.js"] = e
    }
  }
  DRACOLoader2.LIB_CDN_PATH = "https://cdn.jsdelivr.net/gh/google/draco@1.4.1/javascript/",
    DRACOLoader2.LibraryValueMap = {}
}

