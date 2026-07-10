/**
 * @layer other
 * @webpackModule 101
 * @requires 986
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 101: function(e,t,r) {
function(e, t, r) {
  var n = r( /*986*/ 986);

  function i() {
    this.argTypes = [], this.shimArgs = [], this.arrayArgs = [], this.arrayBlockIndices = [], this
      .scalarArgs = [], this.offsetArgs = [], this.offsetArgIndex = [], this.indexArgs = [], this
      .shapeArgs = [], this.funcName = "", this.pre = null, this.body = null, this.post = null, this
      .debug = !1
  }
  e.exports = function(e) {
    var t = new i;
    t.pre = e.pre, t.body = e.body, t.post = e.post;
    var r = e.args.slice(0);
    t.argTypes = r;
    for (var o = 0; o < r.length; ++o) {
      var s = r[o];
      if ("array" === s || "object" == typeof s && s.blockIndices) {
        if (t.argTypes[o] = "array", t.arrayArgs.push(o), t.arrayBlockIndices.push(s
            .blockIndices ? s.blockIndices : 0), t.shimArgs.push("array" + o), o < t.pre.args
          .length && t.pre.args[o].count > 0) throw new Error(
          "cwise: pre() block may not reference array args");
        if (o < t.post.args.length && t.post.args[o].count > 0) throw new Error(
          "cwise: post() block may not reference array args")
      } else if ("scalar" === s) t.scalarArgs.push(o), t.shimArgs.push("scalar" + o);
      else if ("index" === s) {
        if (t.indexArgs.push(o), o < t.pre.args.length && t.pre.args[o].count > 0)
        throw new Error("cwise: pre() block may not reference array index");
        if (o < t.body.args.length && t.body.args[o].lvalue) throw new Error(
          "cwise: body() block may not write to array index");
        if (o < t.post.args.length && t.post.args[o].count > 0) throw new Error(
          "cwise: post() block may not reference array index")
      } else if ("shape" === s) {
        if (t.shapeArgs.push(o), o < t.pre.args.length && t.pre.args[o].lvalue) throw new Error(
          "cwise: pre() block may not write to array shape");
        if (o < t.body.args.length && t.body.args[o].lvalue) throw new Error(
          "cwise: body() block may not write to array shape");
        if (o < t.post.args.length && t.post.args[o].lvalue) throw new Error(
          "cwise: post() block may not write to array shape")
      } else {
        if ("object" != typeof s || !s.offset) throw new Error("cwise: Unknown argument type " +
          r[o]);
        t.argTypes[o] = "offset", t.offsetArgs.push({
          array: s.array,
          offset: s.offset
        }), t.offsetArgIndex.push(o)
      }
    }
    if (t.arrayArgs.length <= 0) throw new Error("cwise: No array arguments specified");
    if (t.pre.args.length > r.length) throw new Error("cwise: Too many arguments in pre() block");
    if (t.body.args.length > r.length) throw new Error(
      "cwise: Too many arguments in body() block");
    if (t.post.args.length > r.length) throw new Error(
      "cwise: Too many arguments in post() block");
    return t.debug = !!e.printCode || !!e.debug, t.funcName = e.funcName || "cwise", t.blockSize =
      e.blockSize || 64, n(t)
  }
}

// } // end module 101
