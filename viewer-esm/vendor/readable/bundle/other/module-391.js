/**
 * @layer other
 * @webpackModule 391
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 391: function(e) {
function(e) {
  var t = function() {
    function e(e) {
      return l(e, c(a(u(e.length), e), 1 / e.length))
    }

    function t(e) {
      return a(d(e), e)
    }

    function r(e, t) {
      return c(e, t ? 1 / (e.length - 1) : 1 / e.length)
    }

    function n(e) {
      var t = function(e) {
        var t, r = Math.pow(2, -52),
          n = 1e-64 / r,
          i = 0,
          o = 0,
          s = 0,
          a = 0,
          l = 0,
          c = p(e),
          u = c.length,
          d = c[0].length;
        if (u < d) throw "Need more rows than columns";
        var h = new Array(d),
          m = new Array(d);
        for (o = 0; o < d; o++) h[o] = m[o] = 0;
        var _ = function e(t, r, n) {
          void 0 === n && (n = 0);
          var i, o = t[n],
            s = Array(o);
          if (n === t.length - 1) {
            for (i = o - 2; i >= 0; i -= 2) s[i + 1] = r, s[i] = r;
            return -1 === i && (s[0] = r), s
          }
          for (i = o - 1; i >= 0; i--) s[i] = e(t, r, n + 1);
          return s
        }([d, d], 0);

        function f(e, t) {
          return (e = Math.abs(e)) > (t = Math.abs(t)) ? e * Math.sqrt(1 + t * t / e / e) : 0 ==
            t ? e : t * Math.sqrt(1 + e * e / t / t)
        }
        var g = 0,
          v = 0,
          y = 0,
          b = 0,
          A = 0,
          x = 0,
          w = 0;
        for (o = 0; o < d; o++) {
          for (h[o] = v, w = 0, l = o + 1, s = o; s < u; s++) w += c[s][o] * c[s][o];
          if (w <= n) v = 0;
          else
            for (g = c[o][o], v = Math.sqrt(w), g >= 0 && (v = -v), y = g * v - w, c[o][o] = g -
              v, s = l; s < d; s++) {
              for (w = 0, a = o; a < u; a++) w += c[a][o] * c[a][s];
              for (g = w / y, a = o; a < u; a++) c[a][s] += g * c[a][o]
            }
          for (m[o] = v, w = 0, s = l; s < d; s++) w += c[o][s] * c[o][s];
          if (w <= n) v = 0;
          else {
            for (g = c[o][o + 1], v = Math.sqrt(w), g >= 0 && (v = -v), y = g * v - w, c[o][o +
                1
              ] = g - v, s = l; s < d; s++) h[s] = c[o][s] / y;
            for (s = l; s < u; s++) {
              for (w = 0, a = l; a < d; a++) w += c[s][a] * c[o][a];
              for (a = l; a < d; a++) c[s][a] += w * h[a]
            }
          }(A = Math.abs(m[o]) + Math.abs(h[o])) > b && (b = A)
        }
        for (o = d - 1; - 1 != o; o += -1) {
          if (0 != v) {
            for (y = v * c[o][o + 1], s = l; s < d; s++) _[s][o] = c[o][s] / y;
            for (s = l; s < d; s++) {
              for (w = 0, a = l; a < d; a++) w += c[o][a] * _[a][s];
              for (a = l; a < d; a++) _[a][s] += w * _[a][o]
            }
          }
          for (s = l; s < d; s++) _[o][s] = 0, _[s][o] = 0;
          _[o][o] = 1, v = h[o], l = o
        }
        for (o = d - 1; - 1 != o; o += -1) {
          for (l = o + 1, v = m[o], s = l; s < d; s++) c[o][s] = 0;
          if (0 != v) {
            for (y = c[o][o] * v, s = l; s < d; s++) {
              for (w = 0, a = l; a < u; a++) w += c[a][o] * c[a][s];
              for (g = w / y, a = o; a < u; a++) c[a][s] += g * c[a][o]
            }
            for (s = o; s < u; s++) c[s][o] = c[s][o] / v
          } else
            for (s = o; s < u; s++) c[s][o] = 0;
          c[o][o] += 1
        }
        for (r *= b, a = d - 1; - 1 != a; a += -1)
          for (var S = 0; S < 50; S++) {
            var E = !1;
            for (l = a; - 1 != l; l += -1) {
              if (Math.abs(h[l]) <= r) {
                E = !0;
                break
              }
              if (Math.abs(m[l - 1]) <= r) break
            }
            if (!E) {
              i = 0, w = 1;
              var T = l - 1;
              for (o = l; o < a + 1 && (g = w * h[o], h[o] = i * h[o], !(Math.abs(g) <=
                r)); o++)
                for (y = f(g, v = m[o]), m[o] = y, i = v / y, w = -g / y, s = 0; s < u; s++) A =
                  c[s][T], x = c[s][o], c[s][T] = A * i + x * w, c[s][o] = -A * w + x * i
            }
            if (x = m[a], l == a) {
              if (x < 0)
                for (m[a] = -x, s = 0; s < d; s++) _[s][a] = -_[s][a];
              break
            }
            if (S >= 49) throw "Error: no convergence.";
            for (b = m[l], v = f(g = (((A = m[a - 1]) - x) * (A + x) + ((v = h[a - 1]) - (y = h[
                a])) * (v + y)) / (2 * y * A), 1), g = g < 0 ? ((b - x) * (b + x) + y * (A / (
                g - v) - y)) / b : ((b - x) * (b + x) + y * (A / (g + v) - y)) / b, i = 1, w =
              1, o = l + 1; o < a + 1; o++) {
              for (v = h[o], A = m[o], y = w * v, v *= i, x = f(g, y), h[o - 1] = x, g = b * (
                  i = g / x) + v * (w = y / x), v = -b * w + v * i, y = A * w, A *= i, s =
                0; s < d; s++) b = _[s][o - 1], x = _[s][o], _[s][o - 1] = b * i + x * w, _[s][
                o] = -b * w + x * i;
              for (x = f(g, y), m[o - 1] = x, g = (i = g / x) * v + (w = y / x) * A, b = -w *
                v + i * A, s = 0; s < u; s++) A = c[s][o - 1], x = c[s][o], c[s][o - 1] = A *
                i + x * w, c[s][o] = -A * w + x * i
            }
            h[l] = 0, h[a] = g, m[a] = b
          }
        for (o = 0; o < m.length; o++) m[o] < r && (m[o] = 0);
        for (o = 0; o < d; o++)
          for (s = o - 1; s >= 0; s--)
            if (m[s] < m[o]) {
              for (i = m[s], m[s] = m[o], m[o] = i, a = 0; a < c.length; a++) t = c[a][o], c[a][
                o
              ] = c[a][s], c[a][s] = t;
              for (a = 0; a < _.length; a++) t = _[a][o], _[a][o] = _[a][s], _[a][s] = t;
              o = s
            } return {
          U: c,
          S: m,
          V: _
        }
      }(e);
      console.log(t);
      var r = t.U,
        n = t.S.map((function(e, t) {
          var n = {};
          return n.eigenvalue = e, n.vector = r.map((function(e, r) {
            return -1 * e[t]
          })), n
        }));
      return n
    }

    function i(t, ...r) {
      var n = r.map((function(e) {
          return e.vector
        })),
        i = a(n, d(e(t))),
        o = c(a(u(t.length), t), -1 / t.length);
      return {
        adjustedData: i,
        formattedAdjustedData: s(i, 2),
        avgData: o,
        selectedVectors: n
      }
    }

    function o(i) {
      return n(r(t(e(i)), !1))
    }

    function s(e, t) {
      var r = Math.pow(10, t || 2);
      return e.map((function(e, t) {
        return e.map((function(e) {
          return Math.round(e * r) / r
        }))
      }))
    }

    function a(e, t) {
      if (!(e[0] && t[0] && e.length && t.length)) throw new Error(
        "Both A and B should be matrices");
      if (t.length !== e[0].length) throw new Error(
        "Columns in A should be the same as the number of rows in B");
      for (var r = [], n = 0; n < e.length; n++) {
        r[n] = [];
        for (var i = 0; i < t[0].length; i++)
          for (var o = 0; o < e[0].length; o++) r[n][i] = r[n][i] ? r[n][i] + e[n][o] * t[o][i] :
            e[n][o] * t[o][i]
      }
      return r
    }

    function l(e, t) {
      if (e.length !== t.length || e[0].length !== t[0].length) throw new Error(
        "Both A and B should have the same dimensions");
      for (var r = [], n = 0; n < e.length; n++) {
        r[n] = [];
        for (var i = 0; i < t[0].length; i++) r[n][i] = e[n][i] - t[n][i]
      }
      return r
    }

    function c(e, t) {
      for (var r = [], n = 0; n < e.length; n++) {
        r[n] = [];
        for (var i = 0; i < e[0].length; i++) r[n][i] = e[n][i] * t
      }
      return r
    }

    function u(e) {
      for (var t = [], r = 0; r < e; r++) {
        t[r] = [];
        for (var n = 0; n < e; n++) t[r][n] = 1
      }
      return t
    }

    function d(e) {
      return p(e)[0].map((function(t, r) {
        return e.map((function(e) {
          return e[r]
        }))
      }))
    }

    function p(e) {
      var t = JSON.stringify(e);
      return JSON.parse(t)
    }
    return {
      computeDeviationScores: t,
      computeDeviationMatrix: e,
      computeSVD: n,
      computePercentageExplained: function(e, ...t) {
        var r = e.map((function(e) {
            return e.eigenvalue
          })).reduce((function(e, t) {
            return e + t
          })),
          n = t.map((function(e) {
            return e.eigenvalue
          })).reduce((function(e, t) {
            return e + t
          }));
        return n / r
      },
      computeOriginalData: function(e, t, r) {
        var n = l(d(a(d(t), e)), r);
        return {
          originalData: n,
          formattedOriginalData: s(n, 2)
        }
      },
      computeVarianceCovariance: r,
      computeAdjustedData: i,
      getEigenVectors: o,
      analyseTopResult: function(e) {
        var t = o(e).sort((function(e, t) {
          return t.eigenvalue - e.eigenvalue
        }));
        return console.log("Sorted Vectors", t), i(e, t[0].vector)
      },
      transpose: d,
      multiply: a,
      clone: p,
      scale: c
    }
  }();
  e.exports = t
}

// } // end module 391
