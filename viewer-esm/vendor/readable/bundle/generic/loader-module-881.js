/**
 * @layer generic
 * @webpackModule 881
 * @role webpack loader / css / runtime helper
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

function(e, t, r) {
  var n = r(981),
    i = r(872),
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
        "var s0=Math.abs(this.stride[0]),s1=Math.abs(this.stride[1]),s2=Math.abs(this.stride[2]);if(s0>s1){if(s1>s2){return [2,1,0];}else if(s0>s2){return [1,2,0];}else{return [1,0,2];}}else if(s0>s2){return [2,0,1];}else if(s2>s1){return [0,1,2];}else{return [0,2,1];}}})"
        )) : o.push("ORDER})")), o.push("proto.set=function " + r + "_set(" + l.join(",") +
      ",v){"), i ? o.push("return this.data.set(" + u + ",v)}") : o.push("return this.data[" + u +
      "]=v}"), o.push("proto.get=function " + r + "_get(" + l.join(",") + "){"), i ? o.push(
      "return this.data.get(" + u + ")}") : o.push("return this.data[" + u + "]}"), o.push(
      "proto.index=function " + r + "_index(", l.join(), "){return " + u + "}"), o.push(
      "proto.hi=function " + r + "_hi(" + l.join(",") + "){return new " + r + "(this.data," + s
      .map((function(e) {
        return ["(typeof i", e, "!=='number'||i", e, "<0)?this.shape[", e, "]:i", e, "|0"]
          .join("")
      })).join(",") + "," + s.map((function(e) {
        return "this.stride[" + e + "]"
      })).join(",") + ",this.offset)}");
    var h = s.map((function(e) {
        return "a" + e + "=this.shape[" + e + "]"
      })),
      m = s.map((function(e) {
        return "c" + e + "=this.stride[" + e + "]"
      }));
    o.push("proto.lo=function " + r + "_lo(" + l.join(",") + "){var b=this.offset,d=0," + h.join(
      ",") + "," + m.join(","));
    for (var _ = 0; _ < t; ++_) o.push("if(typeof i" + _ + "==='number'&&i" + _ + ">=0){d=i" + _ +
      "|0;b+=c" + _ + "*d;a" + _ + "-=d}");
    for (o.push("return new " + r + "(this.data," + s.map((function(e) {
        return "a" + e
      })).join(",") + "," + s.map((function(e) {
        return "c" + e
      })).join(",") + ",b)}"), o.push("proto.step=function " + r + "_step(" + l.join(",") +
        "){var " + s.map((function(e) {
          return "a" + e + "=this.shape[" + e + "]"
        })).join(",") + "," + s.map((function(e) {
          return "b" + e + "=this.stride[" + e + "]"
        })).join(",") + ",c=this.offset,d=0,ceil=Math.ceil"), _ = 0; _ < t; ++_) o.push(
      "if(typeof i" + _ + "==='number'){d=i" + _ + "|0;if(d<0){c+=b" + _ + "*(a" + _ + "-1);a" +
      _ + "=ceil(-a" + _ + "/d)}else{a" + _ + "=ceil(a" + _ + "/d)}b" + _ + "*=d}");
    o.push("return new " + r + "(this.data," + s.map((function(e) {
      return "a" + e
    })).join(",") + "," + s.map((function(e) {
      return "b" + e
    })).join(",") + ",c)}");
    var f = new Array(t),
      g = new Array(t);
    for (_ = 0; _ < t; ++_) f[_] = "a[i" + _ + "]", g[_] = "b[i" + _ + "]";
    for (o.push("proto.transpose=function " + r + "_transpose(" + l + "){" + l.map((function(e, t) {
        return e + "=(" + e + "===undefined?" + t + ":" + e + "|0)"
      })).join(";"), "var a=this.shape,b=this.stride;return new " + r + "(this.data," + f.join(
        ",") + "," + g.join(",") + ",this.offset)}"), o.push("proto.pick=function " + r + "_pick(" +
        l + "){var a=[],b=[],c=this.offset"), _ = 0; _ < t; ++_) o.push("if(typeof i" + _ +
      "==='number'&&i" + _ + ">=0){c=(c+this.stride[" + _ + "]*i" + _ +
      ")|0}else{a.push(this.shape[" + _ + "]);b.push(this.stride[" + _ + "])}");
    return o.push("var ctor=CTOR_LIST[a.length+1];return ctor(this.data,a,b,c)}"), o.push(
      "return function construct_" + r + "(data,shape,stride,offset){return new " + r + "(data," +
      s.map((function(e) {
        return "shape[" + e + "]"
      })).join(",") + "," + s.map((function(e) {
        return "stride[" + e + "]"
      })).join(",") + ",offset)}"), new Function("CTOR_LIST", "ORDER", o.join("\n"))(c[e], a)
  }
  var c = {
    float32: [],
    float64: [],
    int8: [],
    int16: [],
    int32: [],
    uint8: [],
    uint16: [],
    uint32: [],
    array: [],
    uint8_clamped: [],
    bigint64: [],
    biguint64: [],
    buffer: [],
    generic: []
  };
  e.exports = function(e, t, r, n) {
    if (void 0 === e) return (0, c.array[0])([]);
    "number" == typeof e && (e = [e]), void 0 === t && (t = [e.length]);
    var s = t.length;
    if (void 0 === r) {
      r = new Array(s);
      for (var a = s - 1, u = 1; a >= 0; --a) r[a] = u, u *= t[a]
    }
    if (void 0 === n)
      for (n = 0, a = 0; a < s; ++a) r[a] < 0 && (n -= (t[a] - 1) * r[a]);
    for (var d = function(e) {
        if (i(e)) return "buffer";
        if (o) switch (Object.prototype.toString.call(e)) {
          case "[object Float64Array]":
            return "float64";
          case "[object Float32Array]":
            return "float32";
          case "[object Int8Array]":
            return "int8";
          case "[object Int16Array]":
            return "int16";
          case "[object Int32Array]":
            return "int32";
          case "[object Uint8Array]":
            return "uint8";
          case "[object Uint16Array]":
            return "uint16";
          case "[object Uint32Array]":
            return "uint32";
          case "[object Uint8ClampedArray]":
            return "uint8_clamped";
          case "[object BigInt64Array]":
            return "bigint64";
          case "[object BigUint64Array]":
            return "biguint64"
        }
        return Array.isArray(e) ? "array" : "generic"
      }(e), p = c[d]; p.length <= s + 1;) p.push(l(d, p.length - 1));
    return (0, p[s + 1])(e, t, r, n)
  }
}

