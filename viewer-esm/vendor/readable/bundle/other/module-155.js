/**
 * @layer other
 * @webpackModule 155
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 155: function(e) {
function(e) {
  e.exports = function(e) {
    var t = e.insertStyleElement(e);
    return {
      update: function(r) {
        ! function(e, t, r) {
          var n = "";
          r.supports && (n += "@supports (".concat(r.supports, ") {")), r.media && (n +=
            "@media ".concat(r.media, " {"));
          var i = void 0 !== r.layer;
          i && (n += "@layer".concat(r.layer.length > 0 ? " ".concat(r.layer) : "", " {")), n +=
            r.css, i && (n += "}"), r.media && (n += "}"), r.supports && (n += "}");
          var o = r.sourceMap;
          o && "undefined" != typeof btoa && (n += "\n/", n +=
            "*# sourceMappingURL=data:application/json;base64,".concat(btoa(unescape(
              encodeURIComponent(JSON.stringify(o)))), " *"), n += "/"), t.styleTagTransform(
            n, e, t.options)
        }(t, e, r)
      },
      remove: function() {
        ! function(e) {
          if (null === e.parentNode) return !1;
          e.parentNode.removeChild(e)
        }(t)
      }
    }
  }
}

// } // end module 155
