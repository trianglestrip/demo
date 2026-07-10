/**
 * @layer other
 * @webpackModule 364
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 364: function(e) {
function(e) {
  e.exports = function(e) {
    var t = [];
    return t.toString = function() {
      return this.map((function(t) {
        var r = e(t);
        return t[2] ? "@media ".concat(t[2], " {").concat(r, "}") : r
      })).join("")
    }, t.i = function(e, r, n) {
      "string" == typeof e && (e = [
        [null, e, ""]
      ]);
      var i = {};
      if (n)
        for (var o = 0; o < this.length; o++) {
          var s = this[o][0];
          null != s && (i[s] = !0)
        }
      for (var a = 0; a < e.length; a++) {
        var l = [].concat(e[a]);
        n && i[l[0]] || (r && (l[2] ? l[2] = "".concat(r, " and ").concat(l[2]) : l[2] = r), t
          .push(l))
      }
    }, t
  }
}

// } // end module 364
