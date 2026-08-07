/**
 * @layer generic
 * @webpackModule 827
 * reverse-viewer 产物 — 仅供阅读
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

