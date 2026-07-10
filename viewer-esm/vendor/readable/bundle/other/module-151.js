/**
 * @layer other
 * @webpackModule 151
 * @requires 161
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 151: function(e,t,r) {
function(e, t, r) {
  var n = r( /*161*/ 161);

  function i(e, t, r) {
    var n, i, o = e.length,
      s = t.arrayArgs.length,
      a = t.indexArgs.length > 0,
      l = [],
      c = [],
      u = 0,
      d = 0;
    for (n = 0; n < o; ++n) c.push(["i", n, "=0"].join(""));
    for (i = 0; i < s; ++i)
      for (n = 0; n < o; ++n) d = u, u = e[n], 0 === n ? c.push(["d", i, "s", n, "=t", i, "p", u]
        .join("")) : c.push(["d", i, "s", n, "=(t", i, "p", u, "-s", d, "*t", i, "p", d, ")"]
        .join(""));
    for (c.length > 0 && l.push("var " + c.join(",")), n = o - 1; n >= 0; --n) u = e[n], l.push([
      "for(i", n, "=0;i", n, "<s", u, ";++i", n, "){"
    ].join(""));
    for (l.push(r), n = 0; n < o; ++n) {
      for (d = u, u = e[n], i = 0; i < s; ++i) l.push(["p", i, "+=d", i, "s", n].join(""));
      a && (n > 0 && l.push(["index[", d, "]-=s", d].join("")), l.push(["++index[", u, "]"].join(
        ""))), l.push("}")
    }
    return l.join("\n")
  }

  function o(e, t, r) {
    for (var n = e.body, i = [], o = [], s = 0; s < e.args.length; ++s) {
      var a = e.args[s];
      if (!(a.count <= 0)) {
        var l = new RegExp(a.name, "g"),
          c = "",
          u = t.arrayArgs.indexOf(s);
        switch (t.argTypes[s]) {
          case "offset":
            var d = t.offsetArgIndex.indexOf(s);
            u = t.offsetArgs[d].array, c = "+q" + d;
          case "array":
            c = "p" + u + c;
            var p = "l" + s,
              h = "a" + u;
            if (0 === t.arrayBlockIndices[u]) 1 === a.count ? "generic" === r[u] ? a.lvalue ? (i
              .push(["var ", p, "=", h, ".get(", c, ")"].join("")), n = n.replace(l, p), o.push([
                h, ".set(", c, ",", p, ")"
              ].join(""))) : n = n.replace(l, [h, ".get(", c, ")"].join("")) : n = n.replace(l, [
              h, "[", c, "]"
            ].join("")) : "generic" === r[u] ? (i.push(["var ", p, "=", h, ".get(", c, ")"].join(
              "")), n = n.replace(l, p), a.lvalue && o.push([h, ".set(", c, ",", p, ")"].join(
              ""))) : (i.push(["var ", p, "=", h, "[", c, "]"].join("")), n = n.replace(l, p), a
              .lvalue && o.push([h, "[", c, "]=", p].join("")));
            else {
              for (var m = [a.name], _ = [c], f = 0; f < Math.abs(t.arrayBlockIndices[u]); f++) m
                .push("\\s*\\[([^\\]]+)\\]"), _.push("$" + (f + 1) + "*t" + u + "b" + f);
              if (l = new RegExp(m.join(""), "g"), c = _.join("+"), "generic" === r[u])
              throw new Error("cwise: Generic arrays not supported in combination with blocks!");
              n = n.replace(l, [h, "[", c, "]"].join(""))
            }
            break;
          case "scalar":
            n = n.replace(l, "Y" + t.scalarArgs.indexOf(s));
            break;
          case "index":
            n = n.replace(l, "index");
            break;
          case "shape":
            n = n.replace(l, "shape")
        }
      }
    }
    return [i.join("\n"), n, o.join("\n")].join("\n").trim()
  }

  function s(e) {
    for (var t = new Array(e.length), r = !0, n = 0; n < e.length; ++n) {
      var i = e[n],
        o = i.match(/\d+/);
      o = o ? o[0] : "", 0 === i.charAt(0) ? t[n] = "u" + i.charAt(1) + o : t[n] = i.charAt(0) + o,
        n > 0 && (r = r && t[n] === t[n - 1])
    }
    return r ? t[0] : t.join("")
  }
  e.exports = function(e, t) {
    for (var r = t[1].length - Math.abs(e.arrayBlockIndices[0]) | 0, a = new Array(e.arrayArgs
        .length), l = new Array(e.arrayArgs.length), c = 0; c < e.arrayArgs.length; ++c) l[c] = t[
      2 * c], a[c] = t[2 * c + 1];
    var u = [],
      d = [],
      p = [],
      h = [],
      m = [];
    for (c = 0; c < e.arrayArgs.length; ++c) {
      e.arrayBlockIndices[c] < 0 ? (p.push(0), h.push(r), u.push(r), d.push(r + e
        .arrayBlockIndices[c])) : (p.push(e.arrayBlockIndices[c]), h.push(e.arrayBlockIndices[
        c] + r), u.push(0), d.push(e.arrayBlockIndices[c]));
      for (var _ = [], f = 0; f < a[c].length; f++) p[c] <= a[c][f] && a[c][f] < h[c] && _.push(a[
        c][f] - p[c]);
      m.push(_)
    }
    var g = ["SS"],
      v = ["'use strict'"],
      y = [];
    for (f = 0; f < r; ++f) y.push(["s", f, "=SS[", f, "]"].join(""));
    for (c = 0; c < e.arrayArgs.length; ++c) {
      for (g.push("a" + c), g.push("t" + c), g.push("p" + c), f = 0; f < r; ++f) y.push(["t", c,
        "p", f, "=t", c, "[", p[c] + f, "]"
      ].join(""));
      for (f = 0; f < Math.abs(e.arrayBlockIndices[c]); ++f) y.push(["t", c, "b", f, "=t", c, "[",
        u[c] + f, "]"
      ].join(""))
    }
    for (c = 0; c < e.scalarArgs.length; ++c) g.push("Y" + c);
    if (e.shapeArgs.length > 0 && y.push("shape=SS.slice(0)"), e.indexArgs.length > 0) {
      var b = new Array(r);
      for (c = 0; c < r; ++c) b[c] = "0";
      y.push(["index=[", b.join(","), "]"].join(""))
    }
    for (c = 0; c < e.offsetArgs.length; ++c) {
      var A = e.offsetArgs[c],
        x = [];
      for (f = 0; f < A.offset.length; ++f) 0 !== A.offset[f] && (1 === A.offset[f] ? x.push(["t",
        A.array, "p", f
      ].join("")) : x.push([A.offset[f], "*t", A.array, "p", f].join("")));
      0 === x.length ? y.push("q" + c + "=0") : y.push(["q", c, "=", x.join("+")].join(""))
    }
    var w = n([].concat(e.pre.thisVars).concat(e.body.thisVars).concat(e.post.thisVars));
    for ((y = y.concat(w)).length > 0 && v.push("var " + y.join(",")), c = 0; c < e.arrayArgs
      .length; ++c) v.push("p" + c + "|=0");
    e.pre.body.length > 3 && v.push(o(e.pre, e, l));
    var S = o(e.body, e, l),
      E = function(e) {
        for (var t = 0, r = e[0].length; t < r;) {
          for (var n = 1; n < e.length; ++n)
            if (e[n][t] !== e[0][t]) return t;
          ++t
        }
        return t
      }(m);
    E < r ? v.push(function(e, t, r, n) {
        for (var o = t.length, s = r.arrayArgs.length, a = r.blockSize, l = r.indexArgs.length >
            0, c = [], u = 0; u < s; ++u) c.push(["var offset", u, "=p", u].join(""));
        for (u = e; u < o; ++u) c.push(["for(var j" + u + "=SS[", t[u], "]|0;j", u, ">0;){"]
          .join("")), c.push(["if(j", u, "<", a, "){"].join("")), c.push(["s", t[u], "=j", u]
          .join("")), c.push(["j", u, "=0"].join("")), c.push(["}else{s", t[u], "=", a].join(
          "")), c.push(["j", u, "-=", a, "}"].join("")), l && c.push(["index[", t[u], "]=j",
          u].join(""));
        for (u = 0; u < s; ++u) {
          for (var d = ["offset" + u], p = e; p < o; ++p) d.push(["j", p, "*t", u, "p", t[p]]
            .join(""));
          c.push(["p", u, "=(", d.join("+"), ")"].join(""))
        }
        for (c.push(i(t, r, n)), u = e; u < o; ++u) c.push("}");
        return c.join("\n")
      }(E, m[0], e, S)) : v.push(i(m[0], e, S)), e.post.body.length > 3 && v.push(o(e.post, e,
      l)), e.debug && console.log("-----Generated cwise routine for ", t, ":\n" + v.join("\n") +
        "\n----------");
    var T = [e.funcName || "unnamed", "_cwise_loop_", a[0].join("s"), "m", E, s(l)].join("");
    return new Function(["function ", T, "(", g.join(","), "){", v.join("\n"), "} return ", T]
      .join(""))()
  }
}

// } // end module 151
