/**
 * @layer other
 * @webpackModule 881
 * @requires 872, 981
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 881: function(e,t,r) {
function(e, t, r) {
  var n = r( /*981*/ 981),
    i = r( /*872*/ 872),
    o = "undefined" != typeof Float64Array;

  function s(e, t) {
    return e[0] - t[0]
  }

  function a() {
    var e, t = this.stride,
      r = new Array(t.length);
    for (e = 0; e < r.length; ++e) r[e] = [Math.abs(t[e]), e];
    r.sort(s);
    var n = new Array(r.length);
    for (e = 0; e < n.length; ++e) n[e] = r[e][1];
    return n
  }

  function l(e, t) {
    var r = ["View", t, "d", e].join("");
    t < 0 && (r = "View_Nil" + e);
    var i = "generic" === e;
    if (-1 === t) {
      var o = "function " + r + "(a){this.data=a;};var proto=" + r + ".prototype;proto.dtype='" +
        e +
        "';proto.index=function(){return -1};proto.size=0;proto.dimension=-1;proto.shape=proto.stride=proto.order=[];proto.lo=proto.hi=proto.transpose=proto.step=function(){return new " +
        r +
        "(this.data);};proto.get=proto.set=function(){};proto.pick=function(){return null};return function construct_" +
        r + "(a){return new " + r + "(a);}";
      return new Function(o)()
    }
    if (0 === t) return o = "function " + r + "(a,d) {this.data = a;this.offset = d};var proto=" +
      r + ".prototype;proto.dtype='" + e +
      "';proto.index=function(){return this.offset};proto.dimension=0;proto.size=1;proto.shape=proto.stride=proto.order=[];proto.lo=proto.hi=proto.transpose=proto.step=function " +
      r + "_copy() {return new " + r + "(this.data,this.offset)};proto.pick=function " + r +
      "_pick(){return TrivialArray(this.data);};proto.valueOf=proto.get=function " + r +
      "_get(){return " + (i ? "this.data.get(this.offset)" : "this.data[this.offset]") +
      "};proto.set=function " + r + "_set(v){return " + (i ? "this.data.set(this.offset,v)" :
        "this.data[this.offset]=v") + "};return function construct_" + r +
      "(a,b,c,d){return new " + r + "(a,d)}", new Function("TrivialArray", o)(c[e][0]);
    o = ["'use strict'"];
    var s = n(t),
      l = s.map((function(e) {
        return "i" + e
      })),
      u = "this.offset+" + s.map((function(e) {
        return "this.stride[" + e + "]*i" + e
      })).join("+"),
      d = s.map((function(e) {
        return "b" + e
      })).join(","),
      p = s.map((function(e) {
        return "c" + e
      })).join(",");
    o.push("function " + r + "(a," + d + "," + p + ",d){this.data=a", "this.shape=[" + d + "]",
        "this.stride=[" + p + "]", "this.offset=d|0}", "var proto=" + r + ".prototype",
        "proto.dtype='" + e + "'", "proto.dimension=" + t), o.push(
        "Object.defineProperty(proto,'size',{get:function " + r + "_size(){return " + s.map((
          function(e) {
            return "this.shape[" + e + "]"
          })).join("*"), "}})"), 1 === t ? o.push("proto.order=[0]") : (o.push(
          "Object.defineProperty(proto,'order',{get:"), t < 4 ? (o.push("function " + r +
            "_order(){"), 2 === t ? o.push(
            "return (Math.abs(this.stride[0])>Math.abs(this.stride[1]))?[1,0]:[0,1]}})") : 3 ===
          t && o.push(
            "var s0=Math.abs(this.stride[0]),s1=Math.abs(this.stride[1]),s2=Math.abs(this.stride[2]);if(s0>s1){if(s1>s2){return [2,1,0];}else if(s0>s2){return [1,2,0];}else{return [1,0,2];}}else if(s0>s2){return [2,0,1];}else if(s2>s1){return [0,1,2];}else{return [0,2,1];}}}

// } // end module 881
