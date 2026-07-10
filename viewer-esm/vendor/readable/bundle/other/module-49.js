/**
 * @layer other
 * @webpackModule 49
 * @requires 101
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 49: function(e,t,r) {
function(e, t, r) {
  var n = r( /*101*/ 101),
    i = {
      body: "",
      args: [],
      thisVars: [],
      localVars: []
    };

  function o(e) {
    if (!e) return i;
    for (var t = 0; t < e.args.length; ++t) {
      var r = e.args[t];
      e.args[t] = 0 === t ? {
        name: r,
        lvalue: !0,
        rvalue: !!e.rvalue,
        count: e.count || 1
      } : {
        name: r,
        lvalue: !1,
        rvalue: !0,
        count: 1
      }
    }
    return e.thisVars || (e.thisVars = []), e.localVars || (e.localVars = []), e
  }

  function s(e) {
    for (var t = [], r = 0; r < e.args.length; ++r) t.push("a" + r);
    return new Function("P", ["return function ", e.funcName, "_ndarrayops(", t.join(","), ") {P(",
      t.join(","), ");return a0}"
    ].join(""))(function(e) {
      return n({
        args: e.args,
        pre: o(e.pre),
        body: o(e.body),
        post: o(e.proc),
        funcName: e.funcName
      })
    }(e))
  }
  var a = {
    add: "+",
    sub: "-",
    mul: "*",
    div: "/",
    mod: "%",
    band: "&",
    bor: "|",
    bxor: "^",
    lshift: "<<",
    rshift: ">>",
    rrshift: ">>>"
  };
  ! function() {
    for (var e in a) {
      var r = a[e];
      t[e] = s({
        args: ["array", "array", "array"],
        body: {
          args: ["a", "b", "c"],
          body: "a=b" + r + "c"
        },
        funcName: e
      }), t[e + "eq"] = s({
        args: ["array", "array"],
        body: {
          args: ["a", "b"],
          body: "a" + r + "=b"
        },
        rvalue: !0,
        funcName: e + "eq"
      }), t[e + "s"] = s({
        args: ["array", "array", "scalar"],
        body: {
          args: ["a", "b", "s"],
          body: "a=b" + r + "s"
        },
        funcName: e + "s"
      }), t[e + "seq"] = s({
        args: ["array", "scalar"],
        body: {
          args: ["a", "s"],
          body: "a" + r + "=s"
        },
        rvalue: !0,
        funcName: e + "seq"
      })
    }
  }();
  var l = {
    not: "!",
    bnot: "~",
    neg: "-",
    recip: "1.0/"
  };
  ! function() {
    for (var e in l) {
      var r = l[e];
      t[e] = s({
        args: ["array", "array"],
        body: {
          args: ["a", "b"],
          body: "a=" + r + "b"
        },
        funcName: e
      }), t[e + "eq"] = s({
        args: ["array"],
        body: {
          args: ["a"],
          body: "a=" + r + "a"
        },
        rvalue: !0,
        count: 2,
        funcName: e + "eq"
      })
    }
  }();
  var c = {
    and: "&&",
    or: "||",
    eq: "===",
    neq: "!==",
    lt: "<",
    gt: ">",
    leq: "<=",
    geq: ">="
  };
  ! function() {
    for (var e in c) {
      var r = c[e];
      t[e] = s({
        args: ["array", "array", "array"],
        body: {
          args: ["a", "b", "c"],
          body: "a=b" + r + "c"
        },
        funcName: e
      }), t[e + "s"] = s({
        args: ["array", "array", "scalar"],
        body: {
          args: ["a", "b", "s"],
          body: "a=b" + r + "s"
        },
        funcName: e + "s"
      }), t[e + "eq"] = s({
        args: ["array", "array"],
        body: {
          args: ["a", "b"],
          body: "a=a" + r + "b"
        },
        rvalue: !0,
        count: 2,
        funcName: e + "eq"
      }), t[e + "seq"] = s({
        args: ["array", "scalar"],
        body: {
          args: ["a", "s"],
          body: "a=a" + r + "s"
        },
        rvalue: !0,
        count: 2,
        funcName: e + "seq"
      })
    }
  }();
  var u = ["abs", "acos", "asin", "atan", "ceil", "cos", "exp", "floor", "log", "round", "sin",
    "sqrt", "tan"
  ];
  ! function() {
    for (var e = 0; e < u.length; ++e) {
      var r = u[e];
      t[r] = s({
        args: ["array", "array"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b"],
          body: "a=this_f(b)",
          thisVars: ["this_f"]
        },
        funcName: r
      }), t[r + "eq"] = s({
        args: ["array"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a"],
          body: "a=this_f(a)",
          thisVars: ["this_f"]
        },
        rvalue: !0,
        count: 2,
        funcName: r + "eq"
      })
    }
  }();
  var d = ["max", "min", "atan2", "pow"];
  ! function() {
    for (var e = 0; e < d.length; ++e) {
      var r = d[e];
      t[r] = s({
        args: ["array", "array", "array"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b", "c"],
          body: "a=this_f(b,c)",
          thisVars: ["this_f"]
        },
        funcName: r
      }), t[r + "s"] = s({
        args: ["array", "array", "scalar"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b", "c"],
          body: "a=this_f(b,c)",
          thisVars: ["this_f"]
        },
        funcName: r + "s"
      }), t[r + "eq"] = s({
        args: ["array", "array"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b"],
          body: "a=this_f(a,b)",
          thisVars: ["this_f"]
        },
        rvalue: !0,
        count: 2,
        funcName: r + "eq"
      }), t[r + "seq"] = s({
        args: ["array", "scalar"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b"],
          body: "a=this_f(a,b)",
          thisVars: ["this_f"]
        },
        rvalue: !0,
        count: 2,
        funcName: r + "seq"
      })
    }
  }();
  var p = ["atan2", "pow"];
  ! function() {
    for (var e = 0; e < p.length; ++e) {
      var r = p[e];
      t[r + "op"] = s({
        args: ["array", "array", "array"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b", "c"],
          body: "a=this_f(c,b)",
          thisVars: ["this_f"]
        },
        funcName: r + "op"
      }), t[r + "ops"] = s({
        args: ["array", "array", "scalar"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b", "c"],
          body: "a=this_f(c,b)",
          thisVars: ["this_f"]
        },
        funcName: r + "ops"
      }), t[r + "opeq"] = s({
        args: ["array", "array"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b"],
          body: "a=this_f(b,a)",
          thisVars: ["this_f"]
        },
        rvalue: !0,
        count: 2,
        funcName: r + "opeq"
      }), t[r + "opseq"] = s({
        args: ["array", "scalar"],
        pre: {
          args: [],
          body: "this_f=Math." + r,
          thisVars: ["this_f"]
        },
        body: {
          args: ["a", "b"],
          body: "a=this_f(b,a)",
          thisVars: ["this_f"]
        },
        rvalue: !0,
        count: 2,
        funcName: r + "opseq"
      })
    }
  }(), t.any = n({
    args: ["array"],
    pre: i,
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      body: "if(a){return true}",
      localVars: [],
      thisVars: []
    },
    post: {
      args: [],
      localVars: [],
      thisVars: [],
      body: "return false"
    },
    funcName: "any"
  }), t.all = n({
    args: ["array"],
    pre: i,
    body: {
      args: [{
        name: "x",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      body: "if(!x){return false}",
      localVars: [],
      thisVars: []
    },
    post: {
      args: [],
      localVars: [],
      thisVars: [],
      body: "return true"
    },
    funcName: "all"
  }), t.sum = n({
    args: ["array"],
    pre: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "this_s=0"
    },
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      body: "this_s+=a",
      localVars: [],
      thisVars: ["this_s"]
    },
    post: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "return this_s"
    },
    funcName: "sum"
  }), t.prod = n({
    args: ["array"],
    pre: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "this_s=1"
    },
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      body: "this_s*=a",
      localVars: [],
      thisVars: ["this_s"]
    },
    post: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "return this_s"
    },
    funcName: "prod"
  }), t.norm2squared = n({
    args: ["array"],
    pre: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "this_s=0"
    },
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }],
      body: "this_s+=a*a",
      localVars: [],
      thisVars: ["this_s"]
    },
    post: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "return this_s"
    },
    funcName: "norm2squared"
  }), t.norm2 = n({
    args: ["array"],
    pre: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "this_s=0"
    },
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }],
      body: "this_s+=a*a",
      localVars: [],
      thisVars: ["this_s"]
    },
    post: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "return Math.sqrt(this_s)"
    },
    funcName: "norm2"
  }), t.norminf = n({
    args: ["array"],
    pre: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "this_s=0"
    },
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 4
      }],
      body: "if(-a>this_s){this_s=-a}else if(a>this_s){this_s=a}",
      localVars: [],
      thisVars: ["this_s"]
    },
    post: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "return this_s"
    },
    funcName: "norminf"
  }), t.norm1 = n({
    args: ["array"],
    pre: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "this_s=0"
    },
    body: {
      args: [{
        name: "a",
        lvalue: !1,
        rvalue: !0,
        count: 3
      }],
      body: "this_s+=a<0?-a:a",
      localVars: [],
      thisVars: ["this_s"]
    },
    post: {
      args: [],
      localVars: [],
      thisVars: ["this_s"],
      body: "return this_s"
    },
    funcName: "norm1"
  }), t.sup = n({
    args: ["array"],
    pre: {
      body: "this_h=-Infinity",
      args: [],
      thisVars: ["this_h"],
      localVars: []
    },
    body: {
      body: "if(_inline_1_arg0_>this_h)this_h=_inline_1_arg0_",
      args: [{
        name: "_inline_1_arg0_",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }],
      thisVars: ["this_h"],
      localVars: []
    },
    post: {
      body: "return this_h",
      args: [],
      thisVars: ["this_h"],
      localVars: []
    }
  }), t.inf = n({
    args: ["array"],
    pre: {
      body: "this_h=Infinity",
      args: [],
      thisVars: ["this_h"],
      localVars: []
    },
    body: {
      body: "if(_inline_1_arg0_<this_h)this_h=_inline_1_arg0_",
      args: [{
        name: "_inline_1_arg0_",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }],
      thisVars: ["this_h"],
      localVars: []
    },
    post: {
      body: "return this_h",
      args: [],
      thisVars: ["this_h"],
      localVars: []
    }
  }), t.argmin = n({
    args: ["index", "array", "shape"],
    pre: {
      body: "{this_v=Infinity;this_i=_inline_0_arg2_.slice(0)}",
      args: [{
        name: "_inline_0_arg0_",
        lvalue: !1,
        rvalue: !1,
        count: 0
      }, {
        name: "_inline_0_arg1_",
        lvalue: !1,
        rvalue: !1,
        count: 0
      }, {
        name: "_inline_0_arg2_",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      thisVars: ["this_i", "this_v"],
      localVars: []
    },
    body: {
      body: "{if(_inline_1_arg1_<this_v){this_v=_inline_1_arg1_;for(var _inline_1_k=0;_inline_1_k<_inline_1_arg0_.length;++_inline_1_k){this_i[_inline_1_k]=_inline_1_arg0_[_inline_1_k]}}}",
      args: [{
        name: "_inline_1_arg0_",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }, {
        name: "_inline_1_arg1_",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }],
      thisVars: ["this_i", "this_v"],
      localVars: ["_inline_1_k"]
    },
    post: {
      body: "{return this_i}",
      args: [],
      thisVars: ["this_i"],
      localVars: []
    }
  }), t.argmax = n({
    args: ["index", "array", "shape"],
    pre: {
      body: "{this_v=-Infinity;this_i=_inline_0_arg2_.slice(0)}",
      args: [{
        name: "_inline_0_arg0_",
        lvalue: !1,
        rvalue: !1,
        count: 0
      }, {
        name: "_inline_0_arg1_",
        lvalue: !1,
        rvalue: !1,
        count: 0
      }, {
        name: "_inline_0_arg2_",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      thisVars: ["this_i", "this_v"],
      localVars: []
    },
    body: {
      body: "{if(_inline_1_arg1_>this_v){this_v=_inline_1_arg1_;for(var _inline_1_k=0;_inline_1_k<_inline_1_arg0_.length;++_inline_1_k){this_i[_inline_1_k]=_inline_1_arg0_[_inline_1_k]}}}",
      args: [{
        name: "_inline_1_arg0_",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }, {
        name: "_inline_1_arg1_",
        lvalue: !1,
        rvalue: !0,
        count: 2
      }],
      thisVars: ["this_i", "this_v"],
      localVars: ["_inline_1_k"]
    },
    post: {
      body: "{return this_i}",
      args: [],
      thisVars: ["this_i"],
      localVars: []
    }
  }), t.random = s({
    args: ["array"],
    pre: {
      args: [],
      body: "this_f=Math.random",
      thisVars: ["this_f"]
    },
    body: {
      args: ["a"],
      body: "a=this_f()",
      thisVars: ["this_f"]
    },
    funcName: "random"
  }), t.assign = s({
    args: ["array", "array"],
    body: {
      args: ["a", "b"],
      body: "a=b"
    },
    funcName: "assign"
  }), t.assigns = s({
    args: ["array", "scalar"],
    body: {
      args: ["a", "b"],
      body: "a=b"
    },
    funcName: "assigns"
  }), t.equals = n({
    args: ["array", "array"],
    pre: i,
    body: {
      args: [{
        name: "x",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }, {
        name: "y",
        lvalue: !1,
        rvalue: !0,
        count: 1
      }],
      body: "if(x!==y){return false}",
      localVars: [],
      thisVars: []
    },
    post: {
      args: [],
      localVars: [],
      thisVars: [],
      body: "return true"
    },
    funcName: "equals"
  })
}

// } // end module 49
