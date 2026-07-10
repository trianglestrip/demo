/**
 * @layer other
 * @webpackModule 872
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 872: function(e) {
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

// } // end module 872
