/**
 * @layer other
 * @webpackModule 827
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 827: function(e) {
function(e) {
  e.exports = function(e, t) {
    if (t.styleSheet) t.styleSheet.cssText = e;
    else {
      for (; t.firstChild;) t.removeChild(t.firstChild);
      t.appendChild(document.createTextNode(e))
    }
  }
}

// } // end module 827
