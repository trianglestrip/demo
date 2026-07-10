/**
 * @layer other
 * @webpackModule 333
 * @requires 0, 1, 2, 3, 4, 101, 151, 161, 872, 981, 986
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 333: function(e) {
function(e) {
  var t;
  t = function() {
    return function(e) {
      var t = {};

      function r(n) {
        if (t[n]) return t[n].exports;
        var i = t[n] = {
          i: n,
          l: !1,
          exports: {}
        };
        return e[n].call(i.exports, i, i.exports, r), i.l = !0, i.exports
      }
      return r.m = e, r.c = t, r.i = function(e) {
        return e
      }, r.d = function(e, t, n) {
        r.o(e, t) || Object.defineProperty(e, t, {
          configurable: !1,
          enumerable: !0,
          get: n
        })
      }, r.n = function(e) {
        var t = e && e.__esModule ? function() {
          return e.default
        } : function() {
          return e
        };
        return r.d(t, "a", t), t
      }, r.o = function(e, t) {
        return Object.prototype.hasOwnProperty.call(e, t)
      }, r.p = "", r(r.s = 5)
    }([function(e, t, r) {
      Object.defineProperty(t, "__esModule", {
        value: !0
      });
      var n = {
        convertToObject: function(e) {
          var t = e.substring(e.indexOf("{") + 1).trim().slice(0, -1),
            r = {};
          return t.split(";").map((function(e) {
            if (e = e.trim()) {
              var t = e.split(":");
              r[t[0].trim()] = t[1].trim()
            }
          })), r
        },
        getFromSheets: function(e) {
          var t = document.styleSheets;
          for (var r in t) {
            var i = null;
            try {
              i = t[r].rules || t[r].cssRules
            } catch (e) {}
            if (i)
              for (var o in i)
                if (i[o].selectorText && -1 != i[o].selectorText.split(",").indexOf(e))
                  return i[o].cssText ? n.convertToObject(i[o].cssText) : n
                    .convertToObject(i[o].style.cssText)
          }
          return {}
        },
        getPropertyDefault: function(e) {
          return "timing-function" == e ? "ease" : "iteration-count" == e ? 1 :
            "direction" == e ? "normal" : "fill-mode" == e ? "none" : null
        }
      };
      t.default = n
    }, function(e, t, r) {
      Object.defineProperty(t, "__esModule", {
        value: !0
      });
      var n = {
        generateId: function() {
          for (var e = "", t = 0; t < 8; ++t) e +=
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".charAt(Math
              .floor(62 * Math.random()));
          return e
        },
        frameToString: function(e) {
          var t = "";
          for (var r in e) t += r + ":" + e[r] + ";";
          return t
        },
        convertTimeToMs: function(e) {
          if (!e) return 0;
          if ("number" == typeof e) return e;
          var t = parseFloat(e);
          return -1 != e.indexOf("ms") ? t : 1e3 * t
        },
        prefixes: ["", "-webkit-", "-moz-", "-o-"]
      };
      t.default = n
    }, function(e, t, r) {
      Object.defineProperty(t, "__esModule", {
        value: !0
      });
      var n, i = (n = r( /*0*/ 0)) && n.__esModule ? n : {
        default: n
      };
      t.default = function e(t, r) {
        if (function(e, t) {
            if (!(e instanceof t)) throw new TypeError(
              "Cannot call a class as a function")
          }(this, e), this.styles = "string" == typeof t ? i.default.getFromSheets(t) : t,
          "string" == typeof r) {
          var n = i.default.getFromSheets(r);
          for (var o in this.options = {}, n) this.options[o.replace("animation-", "")] =
            n[o]
        } else this.options = "number" == typeof r ? {
          duration: r
        } : r
      }
    }, function(e, t, r) {
      Object.defineProperty(t, "__esModule", {
        value: !0
      });
      var n = function() {
          function e(e, t) {
            for (var r = 0; r < t.length; r++) {
              var n = t[r];
              n.enumerable = n.enumerable || !1, n.configurable = !0, "value" in n && (n
                .writable = !0), Object.defineProperty(e, n.key, n)
            }
          }
          return function(t, r, n) {
            return r && e(t.prototype, r), n && e(t, n), t
          }
        }(),
        i = a(r( /*4*/ 4)),
        o = a(r( /*1*/ 1)),
        s = a(r( /*0*/ 0));

      function a(e) {
        return e && e.__esModule ? e : {
          default: e
        }
      }
      var l = function() {
        function e(t, r, n, i) {
          if (function(e, t) {
              if (!(e instanceof t)) throw new TypeError(
                "Cannot call a class as a function")
            }(this, e), t.constructor === Array ? this.doms = t : this.doms = [t], r
            .constructor === Array ? this.frames = r : this.frames = [r], this.options = {
              startFrom: 0,
              pauseAt: [],
              prefix: !1,
              count: 1,
              clear: !0,
              applyOnEnd: !1,
              instant: !1
            }, null != n && null != n)
            if ("boolean" == typeof n) this.options.instant = n;
            else if ("number" == typeof n) this.options.count = n, "boolean" ==
            typeof i && (this.options.instant = i);
          else
            for (var s in n) "pauseAt" == s && n.pauseAt.constructor !== Array ? this
              .options[s] = [n[s]] : this.options[s] = n[s];
          for (var a in this.promiseSupported = "undefined" != typeof Promise && -1 !==
              Promise.toString().indexOf("[native code]"), this.countRemainder = [], this
              .animations = [], this.styleDoms = [], this.superSets = [], this
              .eventHandler = [], this.options.prefix ? this.prefixes = o.default
              .prefixes : this.prefixes = [""], t) this.countRemainder[a] = this.options
            .count - 1;
          this.options.instant && this.play()
        }
        return n(e, [{
          key: "play",
          value: function() {
            var e = this;
            for (var t in this.clear(), this.promiseSupported && (this.promise =
                new Promise((function(t) {
                  e.promiseResolve = t
                }))), this.doms) {
              var r = this.makeAnimation(this.doms[t]);
              this.animations[t] = r.names, this.styleDoms[t] = r.styleDom, this
                .superSets[t] = this.makeSuperSet(this.doms[t], this.animations[
                  t]), this.playAnimation(this.doms[t], this.superSets[t]), this
                .eventHandler[t] = this.handleAnimationEnd.bind(this, t), this
                .doms[t].addEventListener("animationend", this.eventHandler[t])
            }
            if (this.promiseSupported) return this.promise
          }
        }, {
          key: "clear",
          value: function(e) {
            if (!e) {
              for (var t in this.doms) this.clear(t);
              return this.animationEnded = 0, this.promise = void 0, void(this
                .promiseResolve = void 0)
            }
            var r = this.styleDoms[e];
            for (var n in r && r.parentNode && r.parentNode.removeChild(r), this
                .superSets[e])
              for (var i in this.prefixes) this.doms[e].style[this.prefixes[i] +
                "animation-" + n] = null;
            for (var o in this.prefixes) this.doms[e].style[this.prefixes[o] +
              "animation-play-state"] = null;
            this.doms[e].removeEventListener("animationend", this.eventHandler[
              e]), this.countRemainder[e] = this.options.count - 1
          }
        }, {
          key: "replay",
          value: function(e) {
            var t = this.doms[e],
              r = t.cloneNode(!0);
            t.parentNode.replaceChild(r, t), this.doms[e].removeEventListener(
                "animationend", this.eventHandler[e]), this.doms[e] = r, this
              .doms[e].addEventListener("animationend", this.eventHandler[e])
          }
        }, {
          key: "pause",
          value: function() {
            for (var e in this.doms) this.pauseDom(this.doms[e])
          }
        }, {
          key: "resume",
          value: function() {
            for (var e in this.doms) this.resumeDom(this.doms[e])
          }
        }, {
          key: "getPromise",
          value: function() {
            return this.promise
          }
        }, {
          key: "handleAnimationEnd",
          value: function(e, t) {
            var r = t.animationName,
              n = r.substring(r.lastIndexOf("-") + 1);
            this.options.pauseAt.includes(parseInt(n)) && this.pauseDom(this.doms[
              e]), n == this.frames.length && (-1 == this.countRemainder[e] ?
              this.replay(e) : this.countRemainder[e] > 0 ? (this
                .countRemainder[e]--, this.replay(e)) : (this.options
                .applyOnEnd && this.applyOnEnd(e), this.animationEnded++, this
                .animationEnded == this.doms.length && (this.promiseSupported &&
                  this.promiseResolve(), this.options.clear && this.clear())))
          }
        }, {
          key: "pauseDom",
          value: function(e) {
            for (var t in this.prefixes) e.style[this.prefixes[t] +
              "animation-play-state"] = "paused"
          }
        }, {
          key: "resumeDom",
          value: function(e) {
            for (var t in this.prefixes) e.style[this.prefixes[t] +
              "animation-play-state"] = "running"
          }
        }, {
          key: "applyOnEnd",
          value: function(e) {
            var t = this.newFrames[this.frames.length];
            for (var r in t) this.doms[e].style[r] = t[r]
          }
        }, {
          key: "makeAnimation",
          value: function(e) {
            var t = {},
              r = [],
              n = {};
            for (var o in this.frames)
              for (var s in r.push(this.frames[o].styles), r[o]) n[s] = !0;
            var a = window.getComputedStyle(e);
            for (var l in n) t[l] = a[l];
            r.unshift(t);
            for (var c = [r[0]], u = 1; u < r.length; ++u) {
              var d = JSON.parse(JSON.stringify(c[u - 1]));
              for (var p in r[u]) d[p] = r[u][p];
              c.push(d)
            }
            return this.newFrames = c, i.default.make(c, this.prefixes)
          }
        }, {
          key: "makeSuperSet",
          value: function(e, t) {
            var r = 0,
              n = {};
            for (var i in this.frames)
              for (var a in this.frames[i].options) n[a] = "";
            n.name = "", n.duration = "", n.delay = "";
            for (var l = 0; l < this.frames.length; ++l) {
              if (l)
                for (var c in n) n[c] += ",";
              var u = o.default.convertTimeToMs(this.frames[l].options.duration),
                d = o.default.convertTimeToMs(this.frames[l].options.delay);
              for (var p in l < this.options.startFrom && (u = 0, d = 0), n
                  .name += t[l], n.duration += u + "ms", n.delay += r + d + "ms",
                  n) "name" != p && "duration" != p && "delay" != p && (n[p] +=
                this.frames[l].options[p] ? this.frames[l].options[p] : s
                .default.getPropertyDefault(p));
              var h = this.frames[l].options["iteration-count"];
              r += u * parseInt(h || 1) + d
            }
            return n
          }
        }, {
          key: "playAnimation",
          value: function(e, t) {
            for (var r in t)
              for (var n in this.prefixes) e.style[this.prefixes[n] +
                "animation-" + r] = t[r];
            this.options.pauseAt.includes(0) && this.pauseDom(e)
          }
        }]), e
      }();
      t.default = l
    }, function(e, t, r) {
      Object.defineProperty(t, "__esModule", {
        value: !0
      });
      var n, i = (n = r( /*1*/ 1)) && n.__esModule ? n : {
          default: n
        },
        o = {
          make: function(e, t) {
            for (var r = [], n = "", s = "atr-" + i.default.generateId(), a = document
                .createElement("style"), l = 0; l < e.length - 1; ++l) r.push(s + "-" + (
              l + 1)), n += o.makeFromTwoFrames(e[l], e[l + 1], r[l], t);
            return a.innerHTML = n, a.class = "foo", document.getElementsByTagName(
              "head")[0].appendChild(a), {
                names: r,
                styleDom: a
              }
          },
          makeFromTwoFrames: function(e, t, r, n) {
            var o = "";
            for (var s in n) o += "@" + n[s] + "keyframes " + r + " {", o += "0%", o +=
              "{" + i.default.frameToString(e) + "}", o += "100%", o += "{" + i.default
              .frameToString(t) + "}", o += "}";
            return o
          }
        };
      t.default = o
    }, function(e, t, r) {
      Object.defineProperty(t, "__esModule", {
        value: !0
      }), t.Queue = t.Frame = void 0;
      var n = o(r( /*2*/ 2)),
        i = o(r( /*3*/ 3));

      function o(e) {
        return e && e.__esModule ? e : {
          default: e
        }
      }
      t.Frame = n.default, t.Queue = i.default
    }])
  }, e.exports = t()
}, 364: function(e) {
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
  }, 101: function(e, t, r) {
    var n = r( /*986*/ 986);

    function i() {
      this.argTypes = [], this.shimArgs = [], this.arrayArgs = [], this.arrayBlockIndices = [], this
        .scalarArgs = [], this.offsetArgs = [], this.offsetArgIndex = [], this.indexArgs = [], this
        .shapeArgs = [], this.funcName = "", this.pre = null, this.body = null, this.post = null,
        this.debug = !1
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
      if (t.pre.args.length > r.length) throw new Error(
        "cwise: Too many arguments in pre() block");
      if (t.body.args.length > r.length) throw new Error(
        "cwise: Too many arguments in body() block");
      if (t.post.args.length > r.length) throw new Error(
        "cwise: Too many arguments in post() block");
      return t.debug = !!e.printCode || !!e.debug, t.funcName = e.funcName || "cwise", t
        .blockSize = e.blockSize || 64, n(t)
    }
  }, 151: function(e, t, r) {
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
                .push(["var ", p, "=", h, ".get(", c, ")"].join("")), n = n.replace(l, p), o.push(
                  [h, ".set(", c, ",", p, ")"].join(""))) : n = n.replace(l, [h, ".get(", c, ")"]
                .join("")) : n = n.replace(l, [h, "[", c, "]"].join("")) : "generic" === r[u] ? (i
                .push(["var ", p, "=", h, ".get(", c, ")"].join("")), n = n.replace(l, p), a
                .lvalue && o.push([h, ".set(", c, ",", p, ")"].join(""))) : (i.push(["var ", p,
                "=", h, "[", c, "]"
              ].join("")), n = n.replace(l, p), a.lvalue && o.push([h, "[", c, "]=", p].join(
                "")));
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
        o = o ? o[0] : "", 0 === i.charAt(0) ? t[n] = "u" + i.charAt(1) + o : t[n] = i.charAt(0) +
          o, n > 0 && (r = r && t[n] === t[n - 1])
      }
      return r ? t[0] : t.join("")
    }
    e.exports = function(e, t) {
      for (var r = t[1].length - Math.abs(e.arrayBlockIndices[0]) | 0, a = new Array(e.arrayArgs
          .length), l = new Array(e.arrayArgs.length), c = 0; c < e.arrayArgs.length; ++c) l[c] =
        t[2 * c], a[c] = t[2 * c + 1];
      var u = [],
        d = [],
        p = [],
        h = [],
        m = [];
      for (c = 0; c < e.arrayArgs.length; ++c) {
        e.arrayBlockIndices[c] < 0 ? (p.push(0), h.push(r), u.push(r), d.push(r + e
          .arrayBlockIndices[c])) : (p.push(e.arrayBlockIndices[c]), h.push(e.arrayBlockIndices[
          c] + r), u.push(0), d.push(e.arrayBlockIndices[c]));
        for (var _ = [], f = 0; f < a[c].length; f++) p[c] <= a[c][f] && a[c][f] < h[c] && _.push(
          a[c][f] - p[c]);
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
        for (f = 0; f < Math.abs(e.arrayBlockIndices[c]); ++f) y.push(["t", c, "b", f, "=t", c,
          "[", u[c] + f, "]"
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
        for (f = 0; f < A.offset.length; ++f) 0 !== A.offset[f] && (1 === A.offset[f] ? x.push([
          "t", A.array, "p", f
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
        for (var o = t.length, s = r.arrayArgs.length, a = r.blockSize, l = r.indexArgs
            .length > 0, c = [], u = 0; u < s; ++u) c.push(["var offset", u, "=p", u].join(
          ""));
        for (u = e; u < o; ++u) c.push(["for(var j" + u + "=SS[", t[u], "]|0;j", u, ">0;){"]
          .join("")), c.push(["if(j", u, "<", a, "){"].join("")), c.push(["s", t[u], "=j",
          u].join("")), c.push(["j", u, "=0"].join("")), c.push(["}else{s", t[u], "=", a]
          .join("")), c.push(["j", u, "-=", a, "}"].join("")), l && c.push(["index[", t[u],
          "]=j", u
        ].join(""));
        for (u = 0; u < s; ++u) {
          for (var d = ["offset" + u], p = e; p < o; ++p) d.push(["j", p, "*t", u, "p", t[p]]
            .join(""));
          c.push(["p", u, "=(", d.join("+"), ")"].join(""))
        }
        for (c.push(i(t, r, n)), u = e; u < o; ++u) c.push("}");
        return c.join("\n")
      }(E, m[0], e, S)) : v.push(i(m[0], e, S)), e.post.body.length > 3 && v.push(o(e.post, e,
        l)), e.debug && console.log("-----Generated cwise routine for ", t, ":\n" + v.join(
        "\n") + "\n----------");
      var T = [e.funcName || "unnamed", "_cwise_loop_", a[0].join("s"), "m", E, s(l)].join("");
      return new Function(["function ", T, "(", g.join(","), "){", v.join("\n"), "} return ", T]
        .join(""))()
    }
  }, 986: function(e, t, r) {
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
          ".offset|0"), u > 0 && (l.push("array" + e.arrayArgs[0] + ".shape.length===array" +
          d + ".shape.length+" + (Math.abs(e.arrayBlockIndices[0]) - Math.abs(e
            .arrayBlockIndices[u]))), c.push("array" + e.arrayArgs[0] + ".shape[shapeIndex+" +
          Math.max(0, e.arrayBlockIndices[0]) + "]===array" + d + ".shape[shapeIndex+" + Math
          .max(0, e.arrayBlockIndices[u]) + "]"))
      }
      for (e.arrayArgs.length > 1 && (t.push("if (!(" + l.join(" && ") +
            ")) throw new Error('cwise: Arrays do not all have the same dimensionality!')"), t
          .push("for(var shapeIndex=array" + e.arrayArgs[0] + ".shape.length-" + Math.abs(e
            .arrayBlockIndices[0]) + "; shapeIndex--\x3e0;) {"), t.push("if (!(" + c.join(
            " && ") + ")) throw new Error('cwise: Arrays do not all have the same shape!')"), t
          .push("}")), u = 0; u < e.scalarArgs.length; ++u) a.push("scalar" + e.scalarArgs[u]);
      return r.push(["type=[", s.join(","), "].join()"].join("")), r.push("proc=CACHED[type]"), t
        .push("var " + r.join(",")), t.push(["if(!proc){", "CACHED[type]=proc=compile([", o.join(
          ","), "])}", "return proc(", a.join(","), ")}"].join("")), e.debug && console.log(
          "-----Generated thunk:\n" + t.join("\n") + "\n----------"), new Function("compile", t
          .join("\n"))(n.bind(void 0, e))
    }
  }, 981: function(e) {
    e.exports = function(e) {
      for (var t = new Array(e), r = 0; r < e; ++r) t[r] = r;
      return t
    }
  }, 872: function(e) {
    function t(e) {
      return !!e.constructor && "function" == typeof e.constructor.isBuffer && e.constructor
        .isBuffer(e)
    }
    e.exports = function(e) {
      return null != e && (t(e) || function(e) {
        return "function" == typeof e.readFloatLE && "function" == typeof e.slice && t(e
          .slice(0, 0))
      }(e) || !!e._isBuffer)
    }
  }, 49: function(e, t, r) {
    var n = r( /*101*/ 101),
      i = {
        body: "",
        args: [],
        thisVars: [],
        localVars: []
      };

    function o(e) {
      if (!e) return i;
      for (var t = 0; t < e.args.length; ++t) {
        var r = e.args[t];
        e.args[t] = 0 === t ? {
          name: r,
          lvalue: !0,
          rvalue: !!e.rvalue,
          count: e.count || 1
        } : {
          name: r,
          lvalue: !1,
          rvalue: !0,
          count: 1
        }
      }
      return e.thisVars || (e.thisVars = []), e.localVars || (e.localVars = []), e
    }

    function s(e) {
      for (var t = [], r = 0; r < e.args.length; ++r) t.push("a" + r);
      return new Function("P", ["return function ", e.funcName, "_ndarrayops(", t.join(","),
        ") {P(", t.join(","), ");return a0}"
      ].join(""))(function(e) {
        return n({
          args: e.args,
          pre: o(e.pre),
          body: o(e.body),
          post: o(e.proc),
          funcName: e.funcName
        })
      }(e))
    }
    var a = {
      add: "+",
      sub: "-",
      mul: "*",
      div: "/",
      mod: "%",
      band: "&",
      bor: "|",
      bxor: "^",
      lshift: "<<",
      rshift: ">>",
      rrshift: ">>>"
    };
    ! function() {
      for (var e in a) {
        var r = a[e];
        t[e] = s({
          args: ["array", "array", "array"],
          body: {
            args: ["a", "b", "c"],
            body: "a=b" + r + "c"
          },
          funcName: e
        }), t[e + "eq"] = s({
          args: ["array", "array"],
          body: {
            args: ["a", "b"],
            body: "a" + r + "=b"
          },
          rvalue: !0,
          funcName: e + "eq"
        }), t[e + "s"] = s({
          args: ["array", "array", "scalar"],
          body: {
            args: ["a", "b", "s"],
            body: "a=b" + r + "s"
          },
          funcName: e + "s"
        }), t[e + "seq"] = s({
          args: ["array", "scalar"],
          body: {
            args: ["a", "s"],
            body: "a" + r + "=s"
          },
          rvalue: !0,
          funcName: e + "seq"
        })
      }
    }();
    var l = {
      not: "!",
      bnot: "~",
      neg: "-",
      recip: "1.0/"
    };
    ! function() {
      for (var e in l) {
        var r = l[e];
        t[e] = s({
          args: ["array", "array"],
          body: {
            args: ["a", "b"],
            body: "a=" + r + "b"
          },
          funcName: e
        }), t[e + "eq"] = s({
          args: ["array"],
          body: {
            args: ["a"],
            body: "a=" + r + "a"
          },
          rvalue: !0,
          count: 2,
          funcName: e + "eq"
        })
      }
    }();
    var c = {
      and: "&&",
      or: "||",
      eq: "===",
      neq: "!==",
      lt: "<",
      gt: ">",
      leq: "<=",
      geq: ">="
    };
    ! function() {
      for (var e in c) {
        var r = c[e];
        t[e] = s({
          args: ["array", "array", "array"],
          body: {
            args: ["a", "b", "c"],
            body: "a=b" + r + "c"
          },
          funcName: e
        }), t[e + "s"] = s({
          args: ["array", "array", "scalar"],
          body: {
            args: ["a", "b", "s"],
            body: "a=b" + r + "s"
          },
          funcName: e + "s"
        }), t[e + "eq"] = s({
          args: ["array", "array"],
          body: {
            args: ["a", "b"],
            body: "a=a" + r + "b"
          },
          rvalue: !0,
          count: 2,
          funcName: e + "eq"
        }), t[e + "seq"] = s({
          args: ["array", "scalar"],
          body: {
            args: ["a", "s"],
            body: "a=a" + r + "s"
          },
          rvalue: !0,
          count: 2,
          funcName: e + "seq"
        })
      }
    }();
    var u = ["abs", "acos", "asin", "atan", "ceil", "cos", "exp", "floor", "log", "round", "sin",
      "sqrt", "tan"
    ];
    ! function() {
      for (var e = 0; e < u.length; ++e) {
        var r = u[e];
        t[r] = s({
          args: ["array", "array"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b"],
            body: "a=this_f(b)",
            thisVars: ["this_f"]
          },
          funcName: r
        }), t[r + "eq"] = s({
          args: ["array"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a"],
            body: "a=this_f(a)",
            thisVars: ["this_f"]
          },
          rvalue: !0,
          count: 2,
          funcName: r + "eq"
        })
      }
    }();
    var d = ["max", "min", "atan2", "pow"];
    ! function() {
      for (var e = 0; e < d.length; ++e) {
        var r = d[e];
        t[r] = s({
          args: ["array", "array", "array"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b", "c"],
            body: "a=this_f(b,c)",
            thisVars: ["this_f"]
          },
          funcName: r
        }), t[r + "s"] = s({
          args: ["array", "array", "scalar"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b", "c"],
            body: "a=this_f(b,c)",
            thisVars: ["this_f"]
          },
          funcName: r + "s"
        }), t[r + "eq"] = s({
          args: ["array", "array"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b"],
            body: "a=this_f(a,b)",
            thisVars: ["this_f"]
          },
          rvalue: !0,
          count: 2,
          funcName: r + "eq"
        }), t[r + "seq"] = s({
          args: ["array", "scalar"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b"],
            body: "a=this_f(a,b)",
            thisVars: ["this_f"]
          },
          rvalue: !0,
          count: 2,
          funcName: r + "seq"
        })
      }
    }();
    var p = ["atan2", "pow"];
    ! function() {
      for (var e = 0; e < p.length; ++e) {
        var r = p[e];
        t[r + "op"] = s({
          args: ["array", "array", "array"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b", "c"],
            body: "a=this_f(c,b)",
            thisVars: ["this_f"]
          },
          funcName: r + "op"
        }), t[r + "ops"] = s({
          args: ["array", "array", "scalar"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b", "c"],
            body: "a=this_f(c,b)",
            thisVars: ["this_f"]
          },
          funcName: r + "ops"
        }), t[r + "opeq"] = s({
          args: ["array", "array"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b"],
            body: "a=this_f(b,a)",
            thisVars: ["this_f"]
          },
          rvalue: !0,
          count: 2,
          funcName: r + "opeq"
        }), t[r + "opseq"] = s({
          args: ["array", "scalar"],
          pre: {
            args: [],
            body: "this_f=Math." + r,
            thisVars: ["this_f"]
          },
          body: {
            args: ["a", "b"],
            body: "a=this_f(b,a)",
            thisVars: ["this_f"]
          },
          rvalue: !0,
          count: 2,
          funcName: r + "opseq"
        })
      }
    }(), t.any = n({
      args: ["array"],
      pre: i,
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        body: "if(a){return true}",
        localVars: [],
        thisVars: []
      },
      post: {
        args: [],
        localVars: [],
        thisVars: [],
        body: "return false"
      },
      funcName: "any"
    }), t.all = n({
      args: ["array"],
      pre: i,
      body: {
        args: [{
          name: "x",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        body: "if(!x){return false}",
        localVars: [],
        thisVars: []
      },
      post: {
        args: [],
        localVars: [],
        thisVars: [],
        body: "return true"
      },
      funcName: "all"
    }), t.sum = n({
      args: ["array"],
      pre: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "this_s=0"
      },
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        body: "this_s+=a",
        localVars: [],
        thisVars: ["this_s"]
      },
      post: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "return this_s"
      },
      funcName: "sum"
    }), t.prod = n({
      args: ["array"],
      pre: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "this_s=1"
      },
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        body: "this_s*=a",
        localVars: [],
        thisVars: ["this_s"]
      },
      post: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "return this_s"
      },
      funcName: "prod"
    }), t.norm2squared = n({
      args: ["array"],
      pre: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "this_s=0"
      },
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }],
        body: "this_s+=a*a",
        localVars: [],
        thisVars: ["this_s"]
      },
      post: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "return this_s"
      },
      funcName: "norm2squared"
    }), t.norm2 = n({
      args: ["array"],
      pre: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "this_s=0"
      },
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }],
        body: "this_s+=a*a",
        localVars: [],
        thisVars: ["this_s"]
      },
      post: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "return Math.sqrt(this_s)"
      },
      funcName: "norm2"
    }), t.norminf = n({
      args: ["array"],
      pre: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "this_s=0"
      },
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 4
        }],
        body: "if(-a>this_s){this_s=-a}else if(a>this_s){this_s=a}",
        localVars: [],
        thisVars: ["this_s"]
      },
      post: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "return this_s"
      },
      funcName: "norminf"
    }), t.norm1 = n({
      args: ["array"],
      pre: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "this_s=0"
      },
      body: {
        args: [{
          name: "a",
          lvalue: !1,
          rvalue: !0,
          count: 3
        }],
        body: "this_s+=a<0?-a:a",
        localVars: [],
        thisVars: ["this_s"]
      },
      post: {
        args: [],
        localVars: [],
        thisVars: ["this_s"],
        body: "return this_s"
      },
      funcName: "norm1"
    }), t.sup = n({
      args: ["array"],
      pre: {
        body: "this_h=-Infinity",
        args: [],
        thisVars: ["this_h"],
        localVars: []
      },
      body: {
        body: "if(_inline_1_arg0_>this_h)this_h=_inline_1_arg0_",
        args: [{
          name: "_inline_1_arg0_",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }],
        thisVars: ["this_h"],
        localVars: []
      },
      post: {
        body: "return this_h",
        args: [],
        thisVars: ["this_h"],
        localVars: []
      }
    }), t.inf = n({
      args: ["array"],
      pre: {
        body: "this_h=Infinity",
        args: [],
        thisVars: ["this_h"],
        localVars: []
      },
      body: {
        body: "if(_inline_1_arg0_<this_h)this_h=_inline_1_arg0_",
        args: [{
          name: "_inline_1_arg0_",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }],
        thisVars: ["this_h"],
        localVars: []
      },
      post: {
        body: "return this_h",
        args: [],
        thisVars: ["this_h"],
        localVars: []
      }
    }), t.argmin = n({
      args: ["index", "array", "shape"],
      pre: {
        body: "{this_v=Infinity;this_i=_inline_0_arg2_.slice(0)}",
        args: [{
          name: "_inline_0_arg0_",
          lvalue: !1,
          rvalue: !1,
          count: 0
        }, {
          name: "_inline_0_arg1_",
          lvalue: !1,
          rvalue: !1,
          count: 0
        }, {
          name: "_inline_0_arg2_",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        thisVars: ["this_i", "this_v"],
        localVars: []
      },
      body: {
        body: "{if(_inline_1_arg1_<this_v){this_v=_inline_1_arg1_;for(var _inline_1_k=0;_inline_1_k<_inline_1_arg0_.length;++_inline_1_k){this_i[_inline_1_k]=_inline_1_arg0_[_inline_1_k]}}}",
        args: [{
          name: "_inline_1_arg0_",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }, {
          name: "_inline_1_arg1_",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }],
        thisVars: ["this_i", "this_v"],
        localVars: ["_inline_1_k"]
      },
      post: {
        body: "{return this_i}",
        args: [],
        thisVars: ["this_i"],
        localVars: []
      }
    }), t.argmax = n({
      args: ["index", "array", "shape"],
      pre: {
        body: "{this_v=-Infinity;this_i=_inline_0_arg2_.slice(0)}",
        args: [{
          name: "_inline_0_arg0_",
          lvalue: !1,
          rvalue: !1,
          count: 0
        }, {
          name: "_inline_0_arg1_",
          lvalue: !1,
          rvalue: !1,
          count: 0
        }, {
          name: "_inline_0_arg2_",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        thisVars: ["this_i", "this_v"],
        localVars: []
      },
      body: {
        body: "{if(_inline_1_arg1_>this_v){this_v=_inline_1_arg1_;for(var _inline_1_k=0;_inline_1_k<_inline_1_arg0_.length;++_inline_1_k){this_i[_inline_1_k]=_inline_1_arg0_[_inline_1_k]}}}",
        args: [{
          name: "_inline_1_arg0_",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }, {
          name: "_inline_1_arg1_",
          lvalue: !1,
          rvalue: !0,
          count: 2
        }],
        thisVars: ["this_i", "this_v"],
        localVars: ["_inline_1_k"]
      },
      post: {
        body: "{return this_i}",
        args: [],
        thisVars: ["this_i"],
        localVars: []
      }
    }), t.random = s({
      args: ["array"],
      pre: {
        args: [],
        body: "this_f=Math.random",
        thisVars: ["this_f"]
      },
      body: {
        args: ["a"],
        body: "a=this_f()",
        thisVars: ["this_f"]
      },
      funcName: "random"
    }), t.assign = s({
      args: ["array", "array"],
      body: {
        args: ["a", "b"],
        body: "a=b"
      },
      funcName: "assign"
    }), t.assigns = s({
      args: ["array", "scalar"],
      body: {
        args: ["a", "b"],
        body: "a=b"
      },
      funcName: "assigns"
    }), t.equals = n({
      args: ["array", "array"],
      pre: i,
      body: {
        args: [{
          name: "x",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }, {
          name: "y",
          lvalue: !1,
          rvalue: !0,
          count: 1
        }],
        body: "if(x!==y){return false}",
        localVars: [],
        thisVars: []
      },
      post: {
        args: [],
        localVars: [],
        thisVars: [],
        body: "return true"
      },
      funcName: "equals"
    })
  }, 881: function(e, t, r) {
    var n = r( /*981*/ 981),
      i = r( /*872*/ 872),
      o = "undefined" != typeof Float64Array;

    function s(e, t) {
      return e[0] - t[0]
    }

    function a() {
      var e, t = this.stride,
        r = new Array(t.length);
      for (e = 0; e < r.length; ++e) r[e] = [Math.abs(t[e]), e];
      r.sort(s);
      var n = new Array(r.length);
      for (e = 0; e < n.length; ++e) n[e] = r[e][1];
      return n
    }

    function l(e, t) {
      var r = ["View", t, "d", e].join("");
      t < 0 && (r = "View_Nil" + e);
      var i = "generic" === e;
      if (-1 === t) {
        var o = "function " + r + "(a){this.data=a;};var proto=" + r + ".prototype;proto.dtype='" +
          e +
          "';proto.index=function(){return -1};proto.size=0;proto.dimension=-1;proto.shape=proto.stride=proto.order=[];proto.lo=proto.hi=proto.transpose=proto.step=function(){return new " +
          r +
          "(this.data);};proto.get=proto.set=function(){};proto.pick=function(){return null};return function construct_" +
          r + "(a){return new " + r + "(a);}";
        return new Function(o)()
      }
      if (0 === t) return o = "function " + r + "(a,d) {this.data = a;this.offset = d};var proto=" +
        r + ".prototype;proto.dtype='" + e +
        "';proto.index=function(){return this.offset};proto.dimension=0;proto.size=1;proto.shape=proto.stride=proto.order=[];proto.lo=proto.hi=proto.transpose=proto.step=function " +
        r + "_copy() {return new " + r + "(this.data,this.offset)};proto.pick=function " + r +
        "_pick(){return TrivialArray(this.data);};proto.valueOf=proto.get=function " + r +
        "_get(){return " + (i ? "this.data.get(this.offset)" : "this.data[this.offset]") +
        "};proto.set=function " + r + "_set(v){return " + (i ? "this.data.set(this.offset,v)" :
          "this.data[this.offset]=v") + "};return function construct_" + r +
        "(a,b,c,d){return new " + r + "(a,d)}", new Function("TrivialArray", o)(c[e][0]);
      o = ["'use strict'"];
      var s = n(t),
        l = s.map((function(e) {
          return "i" + e
        })),
        u = "this.offset+" + s.map((function(e) {
          return "this.stride[" + e + "]*i" + e
        })).join("+"),
        d = s.map((function(e) {
          return "b" + e
        })).join(","),
        p = s.map((function(e) {
          return "c" + e
        })).join(",");
      o.push("function " + r + "(a," + d + "," + p + ",d){this.data=a", "this.shape=[" + d + "]",
          "this.stride=[" + p + "]", "this.offset=d|0}", "var proto=" + r + ".prototype",
          "proto.dtype='" + e + "'", "proto.dimension=" + t), o.push(
          "Object.defineProperty(proto,'size',{get:function " + r + "_size(){return " + s.map((
            function(e) {
              return "this.shape[" + e + "]"
            })).join("*"), "}})"), 1 === t ? o.push("proto.order=[0]") : (o.push(
            "Object.defineProperty(proto,'order',{get:"), t < 4 ? (o.push("function " + r +
              "_order(){"), 2 === t ? o.push(
              "return (Math.abs(this.stride[0])>Math.abs(this.stride[1]))?[1,0]:[0,1]}})") : 3 ===
            t && o.push(
              "var s0=Math.abs(this.stride[0]),s1=Math.abs(this.stride[1]),s2=Math.abs(this.stride[2]);if(s0>s1){if(s1>s2){return [2,1,0];}else if(s0>s2){return [1,2,0];}else{return [1,0,2];}}else if(s0>s2){return [2,0,1];}else if(s2>s1){return [0,1,2];}else{return [0,2,1];}}})"
              )) : o.push("ORDER}

// } // end module 333
