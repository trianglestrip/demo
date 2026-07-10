/**
 * @layer other
 * @webpackModule 537
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 537: function(e) {
function(e) {
  e.exports = function(e) {
    var t = e[1],
      r = e[3];
    if (!r) return t;
    if ("function" == typeof btoa) {
      var n = btoa(unescape(encodeURIComponent(JSON.stringify(r)))),
        i = "sourceMappingURL=data:application/json;charset=utf-8;base64,".concat(n),
        o = "/*# ".concat(i, " */"),
        s = r.sources.map((function(e) {
          return "/*# sourceURL=".concat(r.sourceRoot || "").concat(e, " */")
        }));
      return [t].concat(s).concat([o]).join("\n")
    }
    return [t].join("\n")
  }
}

// } // end module 537
