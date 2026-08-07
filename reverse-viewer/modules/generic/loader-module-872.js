/**
 * @layer generic
 * @webpackModule 872
 * reverse-viewer 产物 — 仅供阅读
 */

function(e) {
  function t(e) {
    return !!e.constructor && "function" == typeof e.constructor.isBuffer && e.constructor.isBuffer(
      e)
  }
  e.exports = function(e) {
    return null != e && (t(e) || function(e) {
      return "function" == typeof e.readFloatLE && "function" == typeof e.slice && t(e.slice(
        0, 0))
    }(e) || !!e._isBuffer)
  }
}

