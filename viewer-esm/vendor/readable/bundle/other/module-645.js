/**
 * @layer other
 * @webpackModule 645
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 645: function(e) {
function(e) {
  e.exports = function(e) {
    var t = [];
    return t.toString = function() {
      return this.map((function(t) {
        var r = "",
          n = void 0 !== t[5];
        return t[4] && (r += "@supports (".concat(t[4], ") {")), t[2] && (r += "@media "
          .concat(t[2], " {")), n && (r += "@layer".concat(t[5].length > 0 ? " ".concat(
          t[5]) : "", " {")), r += e(t), n && (r += "}"), t[2] && (r += "}"), t[4] && (
          r += "}"), r
      })).join("")
    }, t.i = function(e, r, n, i, o) {
      "string" == typeof e && (e = [
        [null, e, void 0]
      ]);
      var s = {};
      if (n)
        for (var a = 0; a < this.length; a++) {
          var l = this[a][0];
          null != l && (s[l] = !0)
        }
      for (var c = 0; c < e.length; c++) {
        var u = [].concat(e[c]);
        n && s[u[0]] || (void 0 !== o && (void 0 === u[5] || (u[1] = "@layer".concat(u[5]
          .length > 0 ? " ".concat(u[5]) : "", " {").concat(u[1], "}")), u[5] = o), r && (u[
            2] ? (u[1] = "@media ".concat(u[2], " {").concat(u[1], "}"), u[2] = r) : u[2] =
          r), i && (u[4] ? (u[1] = "@supports (".concat(u[4], ") {").concat(u[1], "}"), u[
          4] = i) : u[4] = "".concat(i)), t.push(u))
      }
    }, t
  }
}

// } // end module 645
