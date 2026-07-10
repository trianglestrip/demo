/**
 * @layer other
 * @webpackModule 161
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 161: function(e) {
function(e) {
  e.exports = function(e, t, r) {
    return 0 === e.length ? e : t ? (r || e.sort(t), function(e, t) {
      for (var r = 1, n = e.length, i = e[0], o = e[0], s = 1; s < n; ++s)
        if (o = i, t(i = e[s], o)) {
          if (s === r) {
            r++;
            continue
          }
          e[r++] = i
        } return e.length = r, e
    }(e, t)) : (r || e.sort(), function(e) {
      for (var t = 1, r = e.length, n = e[0], i = e[0], o = 1; o < r; ++o, i = n)
        if (i = n, (n = e[o]) !== i) {
          if (o === t) {
            t++;
            continue
          }
          e[t++] = n
        } return e.length = t, e
    }(e))
  }
}

// } // end module 161
