/**
 * @layer generic
 * @webpackModule 530
 * @role webpack loader / css / runtime helper
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

function(e) {
  self,
  e.exports = function() {
    var e = {
        820: function(e, t, r) {
          var n = r(537),
            i = r.n(n),
            o = r(645),
            s = r.n(o)()(i());
          s.push([e.id,
            ".treejs {\n  -webkit-box-sizing: border-box;\n          box-sizing: border-box;\n  font-size: 14px;\n  margin-left: -18px;\n  -webkit-user-select: none;\n     -moz-user-select: none;\n      -ms-user-select: none;\n          user-select: none;\n}\n.treejs *:after,\n.treejs *:before {\n  -webkit-box-sizing: border-box;\n          box-sizing: border-box;\n}\n.treejs > .treejs-node {\n  padding-left: 0;\n}\n.treejs .treejs-nodes {\n  list-style: none;\n  padding-left: 18px;\n  margin: 0;\n  overflow: hidden;\n  -webkit-transition: height 150ms ease-out, opacity 150ms ease-out;\n  -o-transition: height 150ms ease-out, opacity 150ms ease-out;\n  transition: height 150ms ease-out, opacity 150ms ease-out;\n}\n.treejs .treejs-node {\n  cursor: pointer;\n  overflow: hidden;\n}\n.treejs .treejs-node.treejs-placeholder {\n  padding-left: 18px;\n}\n.treejs .treejs-switcher {\n  display: inline-block;\n  vertical-align: middle;\n  width: 20px;\n  height: 20px;\n  cursor: pointer;\n  position: relative;\n  -webkit-transition: -webkit-transform 150ms ease-out;\n  transition: -webkit-transform 150ms ease-out;\n  -o-transition: transform 150ms ease-out;\n  transition: transform 150ms ease-out;\n  transition: transform 150ms ease-out, -webkit-transform 150ms ease-out;\n}\n.treejs .treejs-switcher:before {\n  position: absolute;\n  top: 8px;\n  left: 6px;\n  display: block;\n  content: ' ';\n  border: 4px solid transparent;\n  border-top: 4px solid rgba(245, 245, 245, 0.7);\n  -webkit-transition: border-color 150ms;\n  -o-transition: border-color 150ms;\n  transition: border-color 150ms;\n}\n.treejs .treejs-switcher:hover:before {\n  border-top: 4px solid rgba(245, 245, 245, 0.96);\n}\n.treejs .treejs-node__close > .treejs-switcher {\n  -webkit-transform: rotate(-90deg);\n      -ms-transform: rotate(-90deg);\n          transform: rotate(-90deg);\n}\n.treejs .treejs-node__close > .treejs-nodes {\n  height: 0;\n}\n.treejs .treejs-checkbox {\n  display: inline-block;\n  vertical-align: middle;\n  width: 20px;\n  height: 20px;\n  cursor: pointer;\n  position: relative;\n}\n.treejs .treejs-checkbox:before {\n  -webkit-transition: all 0.3s;\n  -o-transition: all 0.3s;\n  transition: all 0.3s;\n  cursor: pointer;\n  position: absolute;\n  top: 2px;\n  content: ' ';\n  display: block;\n  width: 16px;\n  height: 16px;\n  border: 1px solid #d9d9d9;\n  border-radius: 2px;\n}\n.treejs .treejs-checkbox:hover:before {\n  -webkit-box-shadow: 0 0 2px 1px #1890ff;\n          box-shadow: 0 0 2px 1px #1890ff;\n}\n.treejs .treejs-node__checked > .treejs-checkbox:before {\n  background-color: #1890ff;\n  border-color: #1890ff;\n}\n.treejs .treejs-node__checked > .treejs-checkbox:after {\n  position: absolute;\n  content: ' ';\n  display: block;\n  top: 4px;\n  left: 5px;\n  width: 5px;\n  height: 9px;\n  border: 2px solid #fff;\n  border-top: none;\n  border-left: none;\n  -webkit-transform: rotate(45deg);\n      -ms-transform: rotate(45deg);\n          transform: rotate(45deg);\n}\n.treejs .treejs-node__halfchecked > .treejs-checkbox:before {\n  background-color: #1890ff;\n  border-color: #1890ff;\n}\n.treejs .treejs-node__halfchecked > .treejs-checkbox:after {\n  position: absolute;\n  content: ' ';\n  display: block;\n  top: 9px;\n  left: 3px;\n  width: 10px;\n  height: 2px;\n  background-color: #fff;\n}\n.treejs .treejs-node__disabled {\n  cursor: not-allowed;\n  color: rgba(255, 255, 255, 0.25);\n}\n.treejs .treejs-node__disabled .treejs-checkbox {\n  cursor: not-allowed;\n}\n.treejs .treejs-node__disabled .treejs-checkbox:before {\n  cursor: not-allowed;\n  border-color: #d9d9d9 !important;\n  background-color: #f5f5f5 !important;\n}\n.treejs .treejs-node__disabled .treejs-checkbox:hover:before {\n  -webkit-box-shadow: none !important;\n          box-shadow: none !important;\n}\n.treejs .treejs-node__disabled .treejs-node__checked > .treejs-checkbox:after {\n  border-color: #d9d9d9;\n}\n.treejs .treejs-node__disabled .treejs-node__halfchecked > .treejs-checkbox:after {\n  background-color: #d9d9d9;\n}\n.treejs .treejs-node__disabled.treejs-node__checked > .treejs-checkbox:after {\n  border-color: #d9d9d9;\n}\n.treejs .treejs-node__disabled.treejs-node__halfchecked > .treejs-checkbox:after {\n  background-color: #d9d9d9;\n}\n.treejs .treejs-label {\n  vertical-align: middle;\n}\n",
            "", {
              version: 3,
              sources: ["webpack://./src/index.less"],
              names: [],
              mappings: "AAKA;EACE,8BAAA;UAAA,sBAAA;EACA,eAAA;EACA,kBAAA;EACA,yBAAA;KAAA,sBAAA;MAAA,qBAAA;UAAA,iBAAA;AAJF;AAAA;;EAQI,8BAAA;UAAA,sBAAA;AAJJ;AAOE;EACE,eAAA;AALJ;AAPA;EAgBI,gBAAA;EACA,kBAAA;EACA,SAAA;EACA,gBAAA;EACA,iEAAA;EAAA,4DAAA;EAAA,yDAAA;AANJ;AAdA;EAwBI,eAAA;EACA,gBAAA;AAPJ;AASI;EACE,kBAAA;AAPN;AArBA;EAiCI,qBAAA;EACA,sBAAA;EACA,WAAA;EACA,YAAA;EACA,eAAA;EACA,kBAAA;EACA,oDAAA;EAAA,4CAAA;EAAA,uCAAA;EAAA,oCAAA;EAAA,sEAAA;AATJ;AAWI;EACE,kBAAA;EACA,QAAA;EACA,SAAA;EACA,cAAA;EACA,YAAA;EACA,6BAAA;EACA,8CAAA;EACA,sCAAA;EAAA,iCAAA;EAAA,8BAAA;AATN;AAWI;EACE,+CAAA;AATN;AA3CA;EAwDI,iCAAA;MAAA,6BAAA;UAAA,yBAAA;AAVJ;AA9CA;EA2DI,SAAA;AAVJ;AAjDA;EA+DI,qBAAA;EACA,sBAAA;EACA,WAAA;EACA,YAAA;EACA,eAAA;EACA,kBAAA;AAXJ;AAaI;EACE,4BAAA;EAAA,uBAAA;EAAA,oBAAA;EACA,eAAA;EACA,kBAAA;EACA,QAAA;EACA,YAAA;EACA,cAAA;EACA,WAAA;EACA,YAAA;EACA,yBAAA;EACA,kBAAA;AAXN;AAaI;EACE,uCAAA;UAAA,+BAAA;AAXN;AAgBM;EACE,yBAAA;EACA,qBAAA;AAdR;AAgBM;EACE,kBAAA;EACA,YAAA;EACA,cAAA;EACA,QAAA;EACA,SAAA;EACA,UAAA;EACA,WAAA;EACA,sBAAA;EACA,gBAAA;EACA,iBAAA;EACA,gCAAA;MAAA,4BAAA;UAAA,wBAAA;AAdR;AAoBM;EACE,yBAAA;EACA,qBAAA;AAlBR;AAoBM;EACE,kBAAA;EACA,YAAA;EACA,cAAA;EACA,QAAA;EACA,SAAA;EACA,WAAA;EACA,WAAA;EACA,sBAAA;AAlBR;AAvGA;EA+HI,mBAAA;EACA,gCAAA;AArBJ;AA3GA;EAkIM,mBAAA;AApBN;AAqBM;EACE,mBAAA;EACA,gCAAA;EACA,oCAAA;AAnBR;AAqBM;EACE,mCAAA;UAAA,2BAAA;AAnBR;AAwBQ;EACE,qBAAA;AAtBV;AA4BQ;EACE,yBAAA;AA1BV;AAiCM;EACE,qBAAA;AA/BR;AAqCM;EACE,yBAAA;AAnCR;AAlIA;EA2KI,sBAAA;AAtCJ",
              sourcesContent: [
                "@color-disable: #d4d4d4;\n@bgcolor-disable: #f5f5f5;\n@greyborder: #d9d9d9;\n@bluebg: #1890ff;\n\n.treejs {\n  box-sizing: border-box;\n  font-size: 14px;\n  margin-left: -18px;\n  user-select: none;\n\n  *:after,\n  *:before {\n    box-sizing: border-box;\n  }\n\n  & > .treejs-node {\n    padding-left: 0;\n  }\n\n  .treejs-nodes {\n    list-style: none;\n    padding-left: 18px;\n    margin: 0; //  for default ul...\n    overflow: hidden;\n    transition: height 150ms ease-out, opacity 150ms ease-out;\n  }\n\n  .treejs-node {\n    cursor: pointer;\n    overflow: hidden;\n\n    &.treejs-placeholder {\n      padding-left: 18px;\n    }\n  }\n\n  .treejs-switcher {\n    display: inline-block;\n    vertical-align: middle;\n    width: 20px;\n    height: 20px;\n    cursor: pointer;\n    position: relative;\n    transition: transform 150ms ease-out;\n\n    &:before {\n      position: absolute;\n      top: 8px;\n      left: 6px;\n      display: block;\n      content: ' ';\n      border: 4px solid transparent;\n      border-top: 4px solid rgba(245, 245, 245, 0.7);\n      transition: border-color 150ms;\n    }\n    &:hover:before {\n      border-top: 4px solid rgba(245, 245, 245, 0.96);\n    }\n  }\n  .treejs-node__close > .treejs-switcher {\n    transform: rotate(-90deg);\n  }\n  .treejs-node__close > .treejs-nodes {\n    height: 0;\n  }\n\n  .treejs-checkbox {\n    display: inline-block;\n    vertical-align: middle;\n    width: 20px;\n    height: 20px;\n    cursor: pointer;\n    position: relative;\n\n    &:before {\n      transition: all 0.3s;\n      cursor: pointer;\n      position: absolute;\n      top: 2px;\n      content: ' ';\n      display: block;\n      width: 16px;\n      height: 16px;\n      border: 1px solid @greyborder;\n      border-radius: 2px;\n    }\n    &:hover:before {\n      box-shadow: 0 0 2px 1px @bluebg;\n    }\n  }\n  .treejs-node__checked {\n    & > .treejs-checkbox {\n      &:before {\n        background-color: @bluebg;\n        border-color: @bluebg;\n      }\n      &:after {\n        position: absolute;\n        content: ' ';\n        display: block;\n        top: 4px;\n        left: 5px;\n        width: 5px;\n        height: 9px;\n        border: 2px solid #fff;\n        border-top: none;\n        border-left: none;\n        transform: rotate(45deg);\n      }\n    }\n  }\n  .treejs-node__halfchecked {\n    & > .treejs-checkbox {\n      &:before {\n        background-color: @bluebg;\n        border-color: @bluebg;\n      }\n      &:after {\n        position: absolute;\n        content: ' ';\n        display: block;\n        top: 9px;\n        left: 3px;\n        width: 10px;\n        height: 2px;\n        background-color: #fff;\n      }\n    }\n  }\n\n  .treejs-node__disabled {\n    cursor: not-allowed;\n    color: rgba(255, 255, 255, 0.25);\n    .treejs-checkbox {\n      cursor: not-allowed;\n      &:before {\n        cursor: not-allowed;\n        border-color: @greyborder !important;\n        background-color: @bgcolor-disable !important;\n      }\n      &:hover:before {\n        box-shadow: none !important;\n      }\n    }\n    .treejs-node__checked {\n      & > .treejs-checkbox {\n        &:after {\n          border-color: @greyborder;\n        }\n      }\n    }\n    .treejs-node__halfchecked {\n      & > .treejs-checkbox {\n        &:after {\n          background-color: @greyborder;\n        }\n      }\n    }\n  }\n  .treejs-node__disabled.treejs-node__checked {\n    & > .treejs-checkbox {\n      &:after {\n        border-color: @greyborder;\n      }\n    }\n  }\n  .treejs-node__disabled.treejs-node__halfchecked {\n    & > .treejs-checkbox {\n      &:after {\n        background-color: @greyborder;\n      }\n    }\n  }\n\n  .treejs-label {\n    vertical-align: middle;\n  }\n}\n"
              ],
              sourceRoot: ""
            }
          ]), t.Z = s
        },
        645: function(e) {
          e.exports = function(e) {
            var t = [];
            return t.toString = function() {
              return this.map((function(t) {
                var r = "",
                  n = void 0 !== t[5];
                return t[4] && (r += "@supports (".concat(t[4], ") {")), t[2] && (r +=
                  "@media ".concat(t[2], " {")), n && (r += "@layer".concat(t[5]
                  .length > 0 ? " ".concat(t[5]) : "", " {")), r += e(t), n && (r +=
                  "}"), t[2] && (r += "}"), t[4] && (r += "}"), r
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
                n && s[u[0]] || (void 0 !== o && (void 0 === u[5] || (u[1] = "@layer".concat(
                    u[5].length > 0 ? " ".concat(u[5]) : "", " {").concat(u[1], "}")), u[
                    5] = o), r && (u[2] ? (u[1] = "@media ".concat(u[2], " {").concat(u[1],
                    "}"), u[2] = r) : u[2] = r), i && (u[4] ? (u[1] = "@supports (".concat(
                    u[4], ") {").concat(u[1], "}"), u[4] = i) : u[4] = "".concat(i)), t
                  .push(u))
              }
            }, t
          }
        },
        537: function(e) {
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
        },
        379: function(e) {
          var t = [];

          function r(e) {
            for (var r = -1, n = 0; n < t.length; n++)
              if (t[n].identifier === e) {
                r = n;
                break
              } return r
          }

          function n(e, n) {
            for (var o = {}, s = [], a = 0; a < e.length; a++) {
              var l = e[a],
                c = n.base ? l[0] + n.base : l[0],
                u = o[c] || 0,
                d = "".concat(c, " ").concat(u);
              o[c] = u + 1;
              var p = r(d),
                h = {
                  css: l[1],
                  media: l[2],
                  sourceMap: l[3],
                  supports: l[4],
                  layer: l[5]
                };
              if (-1 !== p) t[p].references++, t[p].updater(h);
              else {
                var m = i(h, n);
                n.byIndex = a, t.splice(a, 0, {
                  identifier: d,
                  updater: m,
                  references: 1
                })
              }
              s.push(d)
            }
            return s
          }

          function i(e, t) {
            var r = t.domAPI(t);
            return r.update(e),
              function(t) {
                if (t) {
                  if (t.css === e.css && t.media === e.media && t.sourceMap === e.sourceMap && t
                    .supports === e.supports && t.layer === e.layer) return;
                  r.update(e = t)
                } else r.remove()
              }
          }
          e.exports = function(e, i) {
            var o = n(e = e || [], i = i || {});
            return function(e) {
              e = e || [];
              for (var s = 0; s < o.length; s++) {
                var a = r(o[s]);
                t[a].references--
              }
              for (var l = n(e, i), c = 0; c < o.length; c++) {
                var u = r(o[c]);
                0 === t[u].references && (t[u].updater(), t.splice(u, 1))
              }
              o = l
            }
          }
        },
        216: function(e) {
          e.exports = function(e) {
            var t = document.createElement("style");
            return e.setAttributes(t, e.attributes), e.insert(t, e.options), t
          }
        },
        636: function(e, t, r) {
          e.exports = function(e) {
            var t = r.nc;
            t && e.setAttribute("nonce", t)
          }
        },
        795: function(e) {
          e.exports = function(e) {
            var t = e.insertStyleElement(e);
            return {
              update: function(r) {
                ! function(e, t, r) {
                  var n = "";
                  r.supports && (n += "@supports (".concat(r.supports, ") {")), r.media && (
                    n += "@media ".concat(r.media, " {"));
                  var i = void 0 !== r.layer;
                  i && (n += "@layer".concat(r.layer.length > 0 ? " ".concat(r.layer) : "",
                      " {")), n += r.css, i && (n += "}"), r.media && (n += "}"), r
                    .supports && (n += "}");
                  var o = r.sourceMap;
                  o && "undefined" != typeof btoa && (n += "\n/", n +=
                      "*# sourceMappingURL=data:application/json;base64,".concat(btoa(
                        unescape(encodeURIComponent(JSON.stringify(o)))), " *"), n += "/"), t
                    .styleTagTransform(n, e, t.options)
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
        },
        589: function(e) {
          e.exports = function(e, t) {
            if (t.styleSheet) t.styleSheet.cssText = e;
            else {
              for (; t.firstChild;) t.removeChild(t.firstChild);
              t.appendChild(document.createTextNode(e))
            }
          }
        }
      },
      t = {};

    function r(n) {
      var i = t[n];
      if (void 0 !== i) return i.exports;
      var o = t[n] = {
        id: n,
        exports: {}
      };
      return e[n](o, o.exports, r), o.exports
    }
    r.n = function(e) {
      var t = e && e.__esModule ? function() {
        return e.default
      } : function() {
        return e
      };
      return r.d(t, {
        a: t
      }), t
    }, r.d = function(e, t) {
      for (var n in t) r.o(t, n) && !r.o(e, n) && Object.defineProperty(e, n, {
        enumerable: !0,
        get: t[n]
      })
    }, r.o = function(e, t) {
      return Object.prototype.hasOwnProperty.call(e, t)
    }, r.nc = void 0;
    var n = {};
    return function() {
      r.d(n, {
        default: function() {
          return M
        }
      });
      var e = r(379),
        t = r.n(e),
        i = r(795),
        o = r.n(i),
        s = r(636),
        a = r.n(s),
        l = r(216),
        c = r.n(l),
        u = r(589),
        d = r.n(u),
        p = r(820),
        h = {};
      p.Z && p.Z.locals && (h.locals = p.Z.locals);
      var m, _ = 0,
        f = {};
      f.styleTagTransform = d(), f.setAttributes = a(), f.insert = function(e, t) {
        (t.target || document.head).appendChild(e)
      }, f.domAPI = o(), f.insertStyleElement = c(), h.use = function(e) {
        return f.options = e || {}, _++ || (m = t()(p.Z, f)), h
      }, h.unuse = function() {
        _ > 0 && !--_ && (m(), m = null)
      };
      var g = h;

      function v(e, t) {
        return function(e) {
          if (Array.isArray(e)) return e
        }(e) || function(e, t) {
          var r = null == e ? null : "undefined" != typeof Symbol && e[Symbol.iterator] || e[
            "@@iterator"];
          if (null != r) {
            var n, i, o = [],
              s = !0,
              a = !1;
            try {
              for (r = r.call(e); !(s = (n = r.next()).done) && (o.push(n.value), !t || o
                  .length !== t); s = !0);
            } catch (e) {
              a = !0, i = e
            } finally {
              try {
                s || null == r.return || r.return()
              } finally {
                if (a) throw i
              }
            }
            return o
          }
        }(e, t) || function(e, t) {
          if (e) {
            if ("string" == typeof e) return y(e, t);
            var r = Object.prototype.toString.call(e).slice(8, -1);
            return "Object" === r && e.constructor && (r = e.constructor.name), "Map" === r ||
              "Set" === r ? Array.from(e) : "Arguments" === r ||
              /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r) ? y(e, t) : void 0
          }
        }(e, t) || function() {
          throw new TypeError(
            "Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."
            )
        }()
      }

      function y(e, t) {
        (null == t || t > e.length) && (t = e.length);
        for (var r = 0, n = new Array(t); r < t; r++) n[r] = e[r];
        return n
      }

      function b(e, t) {
        var r = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
          var n = Object.getOwnPropertySymbols(e);
          t && (n = n.filter((function(t) {
            return Object.getOwnPropertyDescriptor(e, t).enumerable
          }))), r.push.apply(r, n)
        }
        return r
      }

      function A(e) {
        for (var t = 1; t < arguments.length; t++) {
          var r = null != arguments[t] ? arguments[t] : {};
          t % 2 ? b(Object(r), !0).forEach((function(t) {
            x(e, t, r[t])
          })) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object
            .getOwnPropertyDescriptors(r)) : b(Object(r)).forEach((function(t) {
            Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(r, t))
          }))
        }
        return e
      }

      function x(e, t, r) {
        return t in e ? Object.defineProperty(e, t, {
          value: r,
          enumerable: !0,
          configurable: !0,
          writable: !0
        }) : e[t] = r, e
      }

      function w(e, t) {
        for (var r = 0; r < t.length; r++) {
          var n = t[r];
          n.enumerable = n.enumerable || !1, n.configurable = !0, "value" in n && (n.writable = !
            0), Object.defineProperty(e, n.key, n)
        }
      }

      function S(e) {
        var t = {};
        return e.reduce((function(e, r) {
          return t[r] || (t[r] = !0, e.push(r)), e
        }), [])
      }

      function E(e, t) {
        requestAnimationFrame((function() {
          t.enter(), requestAnimationFrame((function() {
            t.active(), setTimeout((function() {
              t.leave()
            }), e)
          }))
        }))
      }

      function T(e, t) {
        try {
          var r = e.liElementsById[t.parent.id];
          r.classList.contains("treejs-node__close") || r.getElementsByClassName(
            "treejs-switcher")[0].click()
        } catch (e) {
          return
        }
        Object.prototype.hasOwnProperty.call(t, "parent") && T(e, t.parent)
      }

      function C(e, t) {
        var r = e.liElementsById[t.id];
        r.classList.contains("treejs-node__close") && r.getElementsByClassName("treejs-switcher")[
          0].click(), Object.prototype.hasOwnProperty.call(t, "children") && t.children.forEach(
          (function(t) {
            return C(e, t)
          }))
      }
      var M = function() {
        function e(t, r) {
          ! function(e, t) {
            if (!(e instanceof t)) throw new TypeError("Cannot call a class as a function")
          }(this, e), g.use({
              target: "string" == typeof this.container ? document.querySelector(this
                .container) : this.container
            }), this.treeNodes = [], this.nodesById = {}, this.leafNodesById = {}, this
            .liElementsById = {}, this.willUpdateNodesById = {}, this.container = t, this
            .options = Object.assign({
              values: [],
              disables: [],
              loaded: null,
              closeDepth: null
            }, r), Object.defineProperties(this, {
              values: {
                get: function() {
                  return this.getValues()
                },
                set: function(e) {
                  this.setValues(S(e))
                }
              },
              disables: {
                get: function() {
                  return this.getDisables()
                },
                set: function(e) {
                  this.setDisables(S(e))
                }
              },
              selectedNodes: {
                get: function() {
                  var e = [],
                    t = this.nodesById;
                  return Object.keys(t).forEach((function(r) {
                    if (Object.prototype.hasOwnProperty.call(t, r) && (1 === t[r]
                        .status || 2 === t[r].status)) {
                      var n = A({}, t[r]);
                      delete n.parent, delete n.children, e.push(n)
                    }
                  })), e
                }
              },
              disabledNodes: {
                get: function() {
                  var e = [],
                    t = this.nodesById;
                  return Object.keys(t).forEach((function(r) {
                    if (Object.prototype.hasOwnProperty.call(t, r) && t[r].disabled) {
                      var n = A({}, t[r]);
                      delete n.parent, e.push(n)
                    }
                  })), e
                }
              }
            }), this.init(this.options.data)
        }
        var t, r, n;
        return t = e, n = [{
          key: "onSwitcherClick",
          value: function(e) {
            var t = e.parentNode,
              r = t.lastChild,
              n = r.scrollHeight;
            t.classList.contains("treejs-node__close") ? E(150, {
              enter: function() {
                r.style.height = 0, r.style.opacity = 0
              },
              active: function() {
                r.style.height = "".concat(n, "px"), r.style.opacity = 1
              },
              leave: function() {
                r.style.height = "", r.style.opacity = "", t.classList.remove(
                  "treejs-node__close")
              }
            }) : E(150, {
              enter: function() {
                r.style.height = "".concat(n, "px"), r.style.opacity = 1
              },
              active: function() {
                r.style.height = 0, r.style.opacity = 0
              },
              leave: function() {
                r.style.height = "", r.style.opacity = "", t.classList.add(
                  "treejs-node__close")
              }
            })
          }
        }, {
          key: "parseTreeData",
          value: function(e) {
            var t, r = (t = e, JSON.parse(JSON.stringify(t))),
              n = {},
              i = {},
              o = [],
              s = [];
            return function e(t, r) {
              t.forEach((function(t) {
                n[t.id] = t, t.checked && o.push(t.id), t.disabled && s.push(t
                  .id), r && (t.parent = r), t.children && t.children.length ? e(t
                    .children, t) : i[t.id] = t
              }))
            }(r), {
              treeNodes: r,
              nodesById: n,
              leafNodesById: i,
              defaultValues: o,
              defaultDisables: s
            }
          }
        }, {
          key: "createRootEle",
          value: function() {
            var e = document.createElement("div");
            return e.classList.add("treejs"), e
          }
        }, {
          key: "createUlEle",
          value: function() {
            var e = document.createElement("ul");
            return e.classList.add("treejs-nodes"), e
          }
        }, {
          key: "createLiEle",
          value: function(e, t) {
            var r = document.createElement("li");
            if (r.classList.add("treejs-node"), t && r.classList.add(
              "treejs-node__close"), e.children && e.children.length) {
              var n = document.createElement("span");
              n.classList.add("treejs-switcher"), r.appendChild(n)
            } else r.classList.add("treejs-placeholder");
            var i = document.createElement("span");
            i.classList.add("treejs-checkbox"), r.appendChild(i);
            var o = document.createElement("span");
            o.classList.add("treejs-label");
            var s = document.createTextNode(e.text);
            return o.appendChild(s), r.appendChild(o), r.nodeId = e.id, r
          }
        }], (r = [{
          key: "init",
          value: function(t) {
            var r = e.parseTreeData(t),
              n = r.treeNodes,
              i = r.nodesById,
              o = r.leafNodesById,
              s = r.defaultValues,
              a = r.defaultDisables;
            this.treeNodes = n, this.nodesById = i, this.leafNodesById = o, this.render(
              this.treeNodes);
            var l = this.options,
              c = l.values,
              u = l.disables,
              d = l.loaded;
            c && c.length ? this.setValues(c) : s && s.length && this.setValues(s), u &&
              u.length ? this.setDisables(u) : a && a.length && this.setDisables(a),
              "function" == typeof d && d.call(this)
          }
        }, {
          key: "render",
          value: function(t) {
            var r = e.createRootEle();
            r.appendChild(this.buildTree(t, 0)), this.bindEvent(r);
            var n = "string" == typeof this.container ? document.querySelector(this
              .container) : this.container;
            ! function(e) {
              for (; e.firstChild;) e.removeChild(e.firstChild)
            }(n), n.appendChild(r)
          }
        }, {
          key: "buildTree",
          value: function(t, r) {
            var n = this,
              i = e.createUlEle();
            return t && t.length && t.forEach((function(t) {
              var o = e.createLiEle(t, r === n.options.closeDepth - 1);
              n.liElementsById[t.id] = o;
              var s = null;
              t.children && t.children.length && (s = n.buildTree(t.children, r +
                1)), s && o.appendChild(s), i.appendChild(o)
            })), i
          }
        }, {
          key: "bindEvent",
          value: function(t) {
            var r = this;
            t.addEventListener("click", (function(t) {
              var n = t.target;
              "SPAN" === n.nodeName && n.classList.contains("treejs-checkbox") ? r
                .onItemClick(n.parentNode.nodeId) : "SPAN" === n.nodeName && n
                .classList.contains("treejs-label") ? r.onItemLabelClick(n
                  .parentNode.nodeId) : "LI" === n.nodeName && n.classList
                .contains("treejs-node") ? r.onItemClick(n.nodeId) : "SPAN" === n
                .nodeName && n.classList.contains("treejs-switcher") && e
                .onSwitcherClick(n)
            }), !1)
          }
        }, {
          key: "onItemClick",
          value: function(e) {
            var t = this.nodesById[e],
              r = this.options.onChange;
            t.disabled || (this.setValue(e), this.updateLiElements()), r && r.call(this)
          }
        }, {
          key: "onItemLabelClick",
          value: function(e) {
            var t = this.options.onItemLabelClick;
            t && t.call(this, e)
          }
        }, {
          key: "setValue",
          value: function(e) {
            var t = this.nodesById[e];
            if (t) {
              var r = t.status,
                n = 1 === r || 2 === r ? 0 : 2;
              t.status = n, this.markWillUpdateNode(t), this.walkUp(t, "status"), this
                .walkDown(t, "status")
            }
          }
        }, {
          key: "getValues",
          value: function() {
            var e = this,
              t = [];
            return Object.keys(this.leafNodesById).forEach((function(r) {
              Object.prototype.hasOwnProperty.call(e.leafNodesById, r) && (1 !== e
                .leafNodesById[r].status && 2 !== e.leafNodesById[r].status || t
                .push(r))
            })), t
          }
        }, {
          key: "setValues",
          value: function(e) {
            var t = this;
            this.emptyNodesCheckStatus(), e.forEach((function(e) {
              t.setValue(e)
            })), this.updateLiElements();
            var r = this.options.onChange;
            r && r.call(this)
          }
        }, {
          key: "setDisable",
          value: function(e) {
            var t = this.nodesById[e];
            t && (t.disabled || (t.disabled = !0, this.markWillUpdateNode(t), this
              .walkUp(t, "disabled"), this.walkDown(t, "disabled")))
          }
        }, {
          key: "getDisables",
          value: function() {
            var e = this,
              t = [];
            return Object.keys(this.leafNodesById).forEach((function(r) {
              Object.prototype.hasOwnProperty.call(e.leafNodesById, r) && e
                .leafNodesById[r].disabled && t.push(r)
            })), t
          }
        }, {
          key: "setDisables",
          value: function(e) {
            var t = this;
            this.emptyNodesDisable(), e.forEach((function(e) {
              t.setDisable(e)
            })), this.updateLiElements()
          }
        }, {
          key: "emptyNodesCheckStatus",
          value: function() {
            this.willUpdateNodesById = this.getSelectedNodesById(), Object.values(this
              .willUpdateNodesById).forEach((function(e) {
              e.disabled || (e.status = 0)
            }))
          }
        }, {
          key: "emptyNodesDisable",
          value: function() {
            this.willUpdateNodesById = this.getDisabledNodesById(), Object.values(this
              .willUpdateNodesById).forEach((function(e) {
              e.disabled = !1
            }))
          }
        }, {
          key: "getSelectedNodesById",
          value: function() {
            return Object.entries(this.nodesById).reduce((function(e, t) {
              var r = v(t, 2),
                n = r[0],
                i = r[1];
              return 1 !== i.status && 2 !== i.status || (e[n] = i), e
            }), {})
          }
        }, {
          key: "getDisabledNodesById",
          value: function() {
            return Object.entries(this.nodesById).reduce((function(e, t) {
              var r = v(t, 2),
                n = r[0],
                i = r[1];
              return i.disabled && (e[n] = i), e
            }), {})
          }
        }, {
          key: "updateLiElements",
          value: function() {
            var e = this;
            Object.values(this.willUpdateNodesById).forEach((function(t) {
              e.updateLiElement(t)
            })), this.willUpdateNodesById = {}
          }
        }, {
          key: "markWillUpdateNode",
          value: function(e) {
            this.willUpdateNodesById[e.id] = e
          }
        }, {
          key: "walkUp",
          value: function(e, t) {
            var r = e.parent;
            if (r) {
              if ("status" === t) {
                var n, i = r.children.reduce((function(e, t) {
                  return Number.isNaN(t.status) ? e : e + t.status
                }), 0);
                if (n = i ? i === 2 * r.children.length ? 2 : 1 : 0, r.status === n)
                  return;
                r.status = n
              } else {
                var o = r.children.reduce((function(e, t) {
                  return e && t.disabled
                }), !0);
                if (r.disabled === o) return;
                r.disabled = o
              }
              this.markWillUpdateNode(r), this.walkUp(r, t)
            }
          }
        }, {
          key: "walkDown",
          value: function(e, t) {
            var r = this;
            e.children && e.children.length && e.children.forEach((function(n) {
              "status" === t && n.disabled || (n[t] = e[t], r.markWillUpdateNode(
                n), r.walkDown(n, t))
            }))
          }
        }, {
          key: "updateLiElement",
          value: function(e) {
            var t = this.liElementsById[e.id].classList;
            switch (e.status) {
              case 0:
                t.remove("treejs-node__halfchecked", "treejs-node__checked");
                break;
              case 1:
                t.remove("treejs-node__checked"), t.add("treejs-node__halfchecked");
                break;
              case 2:
                t.remove("treejs-node__halfchecked"), t.add("treejs-node__checked")
            }
            switch (e.disabled) {
              case !0:
                t.contains("treejs-node__disabled") || t.add("treejs-node__disabled");
                break;
              case !1:
                t.contains("treejs-node__disabled") && t.remove("treejs-node__disabled")
            }
          }
        }, {
          key: "collapseAll",
          value: function() {
            var e = this;
            Object.keys(this.leafNodesById).forEach((function(t) {
              var r = e.leafNodesById[t];
              T(e, r)
            }))
          }
        }, {
          key: "expandAll",
          value: function() {
            C(this, this.treeNodes[0])
          }
        }]) && w(t.prototype, r), n && w(t, n), Object.defineProperty(t, "prototype", {
          writable: !1
        }), e
      }()
    }(), n.default
  }()
}

