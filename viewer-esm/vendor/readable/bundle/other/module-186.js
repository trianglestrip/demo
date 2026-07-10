/**
 * @layer other
 * @webpackModule 186
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 186: function(e) {
function(e) {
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
}

// } // end module 186
