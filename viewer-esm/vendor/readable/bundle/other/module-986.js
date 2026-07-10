/**
 * @layer other
 * @webpackModule 986
 * @requires 151
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 986: function(e,t,r) {
function(e, t, r) {
  var n = r( /*151*/ 151);
  e.exports = function(e) {
    var t = ["'use strict'", "var CACHED={}"],
      r = [],
      i = e.funcName + "_cwise_thunk";
    t.push(["return function ", i, "(", e.shimArgs.join(","), "){"].join(""));
    for (var o = [], s = [], a = [
        ["array", e.arrayArgs[0], ".shape.slice(", Math.max(0, e.arrayBlockIndices[0]), e
          .arrayBlockIndices[0] < 0 ? "," + e.arrayBlockIndices[0] + ")" : ")"
        ].join("")
      ], l = [], c = [], u = 0; u < e.arrayArgs.length; ++u) {
      var d = e.arrayArgs[u];
      r.push(["t", d, "=array", d, ".dtype,", "r", d, "=array", d, ".order"].join("")), o.push(
        "t" + d), o.push("r" + d), s.push("t" + d), s.push("r" + d + ".join()"), a.push(
        "array" + d + ".data"), a.push("array" + d + ".stride"), a.push("array" + d +
        ".offset|0"), u > 0 && (l.push("array" + e.arrayArgs[0] + ".shape.length===array" + d +
        ".shape.length+" + (Math.abs(e.arrayBlockIndices[0]) - Math.abs(e.arrayBlockIndices[
          u]))), c.push("array" + e.arrayArgs[0] + ".shape[shapeIndex+" + Math.max(0, e
        .arrayBlockIndices[0]) + "]===array" + d + ".shape[shapeIndex+" + Math.max(0, e
        .arrayBlockIndices[u]) + "]"))
    }
    for (e.arrayArgs.length > 1 && (t.push("if (!(" + l.join(" && ") +
          ")) throw new Error('cwise: Arrays do not all have the same dimensionality!')"), t.push(
          "for(var shapeIndex=array" + e.arrayArgs[0] + ".shape.length-" + Math.abs(e
            .arrayBlockIndices[0]) + "; shapeIndex--\x3e0;) {"), t.push("if (!(" + c.join(
          " && ") + ")) throw new Error('cwise: Arrays do not all have the same shape!')"), t
        .push("}")), u = 0; u < e.scalarArgs.length; ++u) a.push("scalar" + e.scalarArgs[u]);
    return r.push(["type=[", s.join(","), "].join()"].join("")), r.push("proc=CACHED[type]"), t
      .push("var " + r.join(",")), t.push(["if(!proc){", "CACHED[type]=proc=compile([", o.join(
        ","), "])}", "return proc(", a.join(","), ")}"].join("")), e.debug && console.log(
        "-----Generated thunk:\n" + t.join("\n") + "\n----------"), new Function("compile", t
        .join("\n"))(n.bind(void 0, e))
  }
}

// } // end module 986
