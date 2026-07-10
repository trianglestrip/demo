/**
 * @layer generic
 * @webpackModule 990
 * @role webpack loader / css / runtime helper
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

function(e) {
  e.exports = function(e) {
    var t = document.createElement("style");
    return e.setAttributes(t, e.attributes), e.insert(t, e.options), t
  }
}

