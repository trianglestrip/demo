/**
 * @layer generic
 * @webpackModule 333
 * @role webpack loader / css / runtime helper
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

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
      var n, i = (n = r(0)) && n.__esModule ? n : {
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
        i = a(r(4)),
        o = a(r(1)),
        s = a(r(0));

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
      var n, i = (n = r(1)) && n.__esModule ? n : {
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
      var n = o(r(2)),
        i = o(r(3));

      function o(e) {
        return e && e.__esModule ? e : {
          default: e
        }
      }
      t.Frame = n.default, t.Queue = i.default
    }])
  }, e.exports = t()
}

