/**
 * @layer generic
 * @webpackModule 827
 * @role webpack loader / css / runtime helper
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

function(e) {
  e.exports = function(e, t) {
    if (t.styleSheet) t.styleSheet.cssText = e;
    else {
      for (; t.firstChild;) t.removeChild(t.firstChild);
      t.appendChild(document.createTextNode(e))
    }
  }
}

