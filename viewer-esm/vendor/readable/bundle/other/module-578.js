/**
 * @layer other
 * @webpackModule 578
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 578: function(e,t) {
function(e, t) {
  ! function(e) {
    class t {
      constructor(e) {
        this.controller_ = e
      }
      get element() {
        return this.controller_.view.element
      }
      get disabled() {
        return this.controller_.viewProps.get("disabled")
      }
      set disabled(e) {
        this.controller_.viewProps.set("disabled", e)
      }
      get hidden() {
        return this.controller_.viewProps.get("hidden")
      }
      set hidden(e) {
        this.controller_.viewProps.set("hidden", e)
      }
      dispose() {
        this.controller_.viewProps.set("disposed", !0)
      }
    }
    class r {
      constructor(e) {
        this.target = e
      }
    }
    class n extends r {
      constructor(e, t, r, n) {
        super(e), this.value = t, this.presetKey = r, this.last = null == n || n
      }
    }
    class i extends r {
      constructor(e, t, r) {
        super(e), this.value = t, this.presetKey = r
      }
    }
    class o extends r {
      constructor(e, t) {
        super(e), this.expanded = t
      }
    }
    class s extends r {
      constructor(e, t) {
        super(e), this.index = t
      }
    }

    function a(e) {
      return null == e
    }

    function l(e, t) {
      if (e.length !== t.length) return !1;
      for (let r = 0; r < e.length; r++)
        if (e[r] !== t[r]) return !1;
      return !0
    }

    function c(e, t) {
      let r = e;
      do {
        const e = Object.getOwnPropertyDescriptor(r, t);
        if (e && (void 0 !== e.set || !0 === e.writable)) return !0;
        r = Object.getPrototypeOf(r)
      } while (null !== r);
      return !1
    }
    const u = {
      alreadydisposed: () => "View has been already disposed",
      invalidparams: e => `Invalid parameters for '${e.name}'`,
      nomatchingcontroller: e => `No matching controller for '${e.key}'`,
      nomatchingview: e => `No matching view for '${JSON.stringify(e.params)}'`,
      notbindable: () => "Value is not bindable",
      propertynotfound: e => `Property '${e.name}' not found`,
      shouldneverhappen: () => "This error should never happen"
    };
    class d {
      static alreadyDisposed() {
        return new d({
          type: "alreadydisposed"
        })
      }
      static notBindable() {
        return new d({
          type: "notbindable"
        })
      }
      static propertyNotFound(e) {
        return new d({
          type: "propertynotfound",
          context: {
            name: e
          }
        })
      }
      static shouldNeverHappen() {
        return new d({
          type: "shouldneverhappen"
        })
      }
      constructor(e) {
        var t;
        this.message = null !== (t = u[e.type](e.context)) && void 0 !== t ? t :
          "Unexpected error", this.name = this.constructor.name, this.stack = new Error(this
            .message).stack, this.type = e.type
      }
    }
    class p {
      constructor(e, t, r) {
        this.obj_ = e, this.key_ = t, this.presetKey_ = null != r ? r : t
      }
      static isBindable(e) {
        return null !== e && ("object" == typeof e || "function" == typeof e)
      }
      get key() {
        return this.key_
      }
      get presetKey() {
        return this.presetKey_
      }
      read() {
        return this.obj_[this.key_]
      }
      write(e) {
        this.obj_[this.key_] = e
      }
      writeProperty(e, t) {
        const r = this.read();
        if (!p.isBindable(r)) throw d.notBindable();
        if (!(e in r)) throw d.propertyNotFound(e);
        r[e] = t
      }
    }
    class h extends t {
      get label() {
        return this.controller_.props.get("label")
      }
      set label(e) {
        this.controller_.props.set("label", e)
      }
      get title() {
        var e;
        return null !== (e = this.controller_.valueController.props.get("title")) && void 0 !==
          e ? e : ""
      }
      set title(e) {
        this.controller_.valueController.props.set("title", e)
      }
      on(e, t) {
        const n = t.bind(this);
        return this.controller_.valueController.emitter.on(e, (() => {
          n(new r(this))
        })), this
      }
    }
    class m {
      constructor() {
        this.observers_ = {}
      }
      on(e, t) {
        let r = this.observers_[e];
        return r || (r = this.observers_[e] = []), r.push({
          handler: t
        }), this
      }
      off(e, t) {
        const r = this.observers_[e];
        return r && (this.observers_[e] = r.filter((e => e.handler !== t))), this
      }
      emit(e, t) {
        const r = this.observers_[e];
        r && r.forEach((e => {
          e.handler(t)
        }))
      }
    }
    const _ = "tp";

    function f(e) {
      return (t, r) => [_, "-", e, "v", t ? `_${t}` : "", r ? `-${r}` : ""].join("")
    }

    function g(e) {
      return e.rawValue
    }

    function v(e, t) {
      var r, n;
      e.emitter.on("change", (r = g, n = t, e => n(r(e)))), t(e.rawValue)
    }

    function y(e, t, r) {
      v(e.value(t), r)
    }

    function b(e, t) {
      return r => {
        ! function(e, t, r) {
          r ? e.classList.add(t) : e.classList.remove(t)
        }(e, t, r)
      }
    }

    function A(e, t) {
      v(e, (e => {
        t.textContent = null != e ? e : ""
      }))
    }
    const x = f("btn");
    class w {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(x()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("button");
        r.classList.add(x("b")), t.viewProps.bindDisabled(r), this.element.appendChild(r), this
          .buttonElement = r;
        const n = e.createElement("div");
        n.classList.add(x("t")), A(t.props.value("title"), n), this.buttonElement.appendChild(n)
      }
    }
    class S {
      constructor(e, t) {
        this.emitter = new m, this.onClick_ = this.onClick_.bind(this), this.props = t.props, this
          .viewProps = t.viewProps, this.view = new w(e, {
            props: this.props,
            viewProps: this.viewProps
          }), this.view.buttonElement.addEventListener("click", this.onClick_)
      }
      onClick_() {
        this.emitter.emit("click", {
          sender: this
        })
      }
    }
    class E {
      constructor(e, t) {
        var r;
        this.constraint_ = null == t ? void 0 : t.constraint, this.equals_ = null !== (r = null ==
            t ? void 0 : t.equals) && void 0 !== r ? r : (e, t) => e === t, this.emitter = new m,
          this.rawValue_ = e
      }
      get constraint() {
        return this.constraint_
      }
      get rawValue() {
        return this.rawValue_
      }
      set rawValue(e) {
        this.setRawValue(e, {
          forceEmit: !1,
          last: !0
        })
      }
      setRawValue(e, t) {
        const r = null != t ? t : {
            forceEmit: !1,
            last: !0
          },
          n = this.constraint_ ? this.constraint_.constrain(e) : e,
          i = this.rawValue_;
        (!this.equals_(i, n) || r.forceEmit) && (this.emitter.emit("beforechange", {
          sender: this
        }), this.rawValue_ = n, this.emitter.emit("change", {
          options: r,
          previousRawValue: i,
          rawValue: n,
          sender: this
        }))
      }
    }
    class T {
      constructor(e) {
        this.emitter = new m, this.value_ = e
      }
      get rawValue() {
        return this.value_
      }
      set rawValue(e) {
        this.setRawValue(e, {
          forceEmit: !1,
          last: !0
        })
      }
      setRawValue(e, t) {
        const r = null != t ? t : {
            forceEmit: !1,
            last: !0
          },
          n = this.value_;
        (n !== e || r.forceEmit) && (this.emitter.emit("beforechange", {
          sender: this
        }), this.value_ = e, this.emitter.emit("change", {
          options: r,
          previousRawValue: n,
          rawValue: this.value_,
          sender: this
        }))
      }
    }

    function C(e, t) {
      const r = null == t ? void 0 : t.constraint,
        n = null == t ? void 0 : t.equals;
      return r || n ? new E(e, t) : new T(e)
    }
    class M {
      constructor(e) {
        this.emitter = new m, this.valMap_ = e;
        for (const e in this.valMap_) this.valMap_[e].emitter.on("change", (() => {
          this.emitter.emit("change", {
            key: e,
            sender: this
          })
        }))
      }
      static createCore(e) {
        return Object.keys(e).reduce(((t, r) => Object.assign(t, {
          [r]: C(e[r])
        })), {})
      }
      static fromObject(e) {
        const t = this.createCore(e);
        return new M(t)
      }
      get(e) {
        return this.valMap_[e].rawValue
      }
      set(e, t) {
        this.valMap_[e].rawValue = t
      }
      value(e) {
        return this.valMap_[e]
      }
    }

    function P(e) {
      return t => r => {
        if (!t && void 0 === r) return {
          succeeded: !1,
          value: void 0
        };
        if (t && void 0 === r) return {
          succeeded: !0,
          value: void 0
        };
        const n = e(r);
        return void 0 !== n ? {
          succeeded: !0,
          value: n
        } : {
          succeeded: !1,
          value: void 0
        }
      }
    }

    function R(e) {
      return {
        custom: t => P(t)(e),
        boolean: P((e => "boolean" == typeof e ? e : void 0))(e),
        number: P((e => "number" == typeof e ? e : void 0))(e),
        string: P((e => "string" == typeof e ? e : void 0))(e),
        function: P((e => "function" == typeof e ? e : void 0))(e),
        constant: t => P((e => e === t ? t : void 0))(e),
        raw: P((e => e))(e),
        object: t => P((e => {
          if (null !== (r = e) && "object" == typeof r) return function(e, t) {
            const r = Object.keys(t).reduce(((r, n) => {
              if (void 0 === r) return;
              const i = (0, t[n])(e[n]);
              return i.succeeded ? Object.assign(Object.assign({}, r), {
                [n]: i.value
              }) : void 0
            }), {});
            return r
          }(e, t);
          var r
        }))(e),
        array: t => P((e => {
          if (Array.isArray(e)) return r = t, e.reduce(((e, t) => {
            if (void 0 === e) return;
            const n = r(t);
            return n.succeeded && void 0 !== n.value ? [...e, n.value] : void 0
          }), []);
          var r
        }))(e)
      }
    }
    const I = {
      optional: R(!0),
      required: R(!1)
    };

    function B(e, t) {
      const r = I.required.object(t)(e);
      return r.succeeded ? r.value : void 0
    }

    function D(e) {
      console.warn([`Missing '${e.key}' of ${e.target} in ${e.place}.`,
        "Please rebuild plugins with the latest core package."
      ].join(" "))
    }
    class O {
      constructor(e) {
        this.value_ = e
      }
      static create(e) {
        return [new O(e), (t, r) => {
          e.setRawValue(t, r)
        }]
      }
      get emitter() {
        return this.value_.emitter
      }
      get rawValue() {
        return this.value_.rawValue
      }
    }
    const L = f("");

    function k(e, t) {
      return b(e, L(void 0, t))
    }
    class N extends M {
      constructor(e) {
        var t;
        super(e), this.onDisabledChange_ = this.onDisabledChange_.bind(this), this
          .onParentChange_ = this.onParentChange_.bind(this), this.onParentGlobalDisabledChange_ =
          this.onParentGlobalDisabledChange_.bind(this), [this.globalDisabled_, this
            .setGlobalDisabled_
          ] = O.create(C(this.getGlobalDisabled_())), this.value("disabled").emitter.on("change",
            this.onDisabledChange_), this.value("parent").emitter.on("change", this
            .onParentChange_), null === (t = this.get("parent")) || void 0 === t || t
          .globalDisabled.emitter.on("change", this.onParentGlobalDisabledChange_)
      }
      static create(e) {
        var t, r, n;
        const i = null != e ? e : {};
        return new N(M.createCore({
          disabled: null !== (t = i.disabled) && void 0 !== t && t,
          disposed: !1,
          hidden: null !== (r = i.hidden) && void 0 !== r && r,
          parent: null !== (n = i.parent) && void 0 !== n ? n : null
        }))
      }
      get globalDisabled() {
        return this.globalDisabled_
      }
      bindClassModifiers(e) {
        v(this.globalDisabled_, k(e, "disabled")), y(this, "hidden", k(e, "hidden"))
      }
      bindDisabled(e) {
        v(this.globalDisabled_, (t => {
          e.disabled = t
        }))
      }
      bindTabIndex(e) {
        v(this.globalDisabled_, (t => {
          e.tabIndex = t ? -1 : 0
        }))
      }
      handleDispose(e) {
        this.value("disposed").emitter.on("change", (t => {
          t && e()
        }))
      }
      getGlobalDisabled_() {
        const e = this.get("parent");
        return !!e && e.globalDisabled.rawValue || this.get("disabled")
      }
      updateGlobalDisabled_() {
        this.setGlobalDisabled_(this.getGlobalDisabled_())
      }
      onDisabledChange_() {
        this.updateGlobalDisabled_()
      }
      onParentGlobalDisabledChange_() {
        this.updateGlobalDisabled_()
      }
      onParentChange_(e) {
        var t;
        const r = e.previousRawValue;
        null == r || r.globalDisabled.emitter.off("change", this.onParentGlobalDisabledChange_),
          null === (t = this.get("parent")) || void 0 === t || t.globalDisabled.emitter.on(
            "change", this.onParentGlobalDisabledChange_), this.updateGlobalDisabled_()
      }
    }
    const F = f(""),
      U = {
        veryfirst: "vfst",
        first: "fst",
        last: "lst",
        verylast: "vlst"
      };
    class G {
      constructor(e) {
        this.parent_ = null, this.blade = e.blade, this.view = e.view, this.viewProps = e
          .viewProps;
        const t = this.view.element;
        this.blade.value("positions").emitter.on("change", (() => {
          ["veryfirst", "first", "last", "verylast"].forEach((e => {
            t.classList.remove(F(void 0, U[e]))
          })), this.blade.get("positions").forEach((e => {
            t.classList.add(F(void 0, U[e]))
          }))
        })), this.viewProps.handleDispose((() => {
          ! function(e) {
            e && e.parentElement && e.parentElement.removeChild(e)
          }(t)
        }))
      }
      get parent() {
        return this.parent_
      }
      set parent(e) {
        this.parent_ = e, "parent" in this.viewProps.valMap_ ? this.viewProps.set("parent", this
          .parent_ ? this.parent_.viewProps : null) : D({
          key: "parent",
          target: N.name,
          place: "BladeController.parent"
        })
      }
    }
    const j = "http://www.w3.org/2000/svg";

    function V(e) {
      e.offsetHeight
    }

    function z(e) {
      return void 0 !== e.ontouchstart
    }

    function H() {
      return globalThis.document
    }
    const W = {
      check: '<path d="M2 8l4 4l8 -8"/>',
      dropdown: '<path d="M5 7h6l-3 3 z"/>',
      p2dpad: '<path d="M8 4v8"/><path d="M4 8h8"/><circle cx="12" cy="12" r="1.2"/>'
    };

    function Q(e, t) {
      const r = e.createElementNS(j, "svg");
      return r.innerHTML = W[t], r
    }

    function q(e, t, r) {
      e.insertBefore(t, e.children[r])
    }

    function X(e) {
      e.parentElement && e.parentElement.removeChild(e)
    }

    function K(e) {
      for (; e.children.length > 0;) e.removeChild(e.children[0])
    }

    function Y(e) {
      return e.relatedTarget ? e.relatedTarget : "explicitOriginalTarget" in e ? e
        .explicitOriginalTarget : null
    }
    const $ = f("lbl");
    class J {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add($()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("div");
        r.classList.add($("l")), y(t.props, "label", (t => {
          a(t) ? this.element.classList.add($(void 0, "nol")) : (this.element.classList
            .remove($(void 0, "nol")),
            function(e) {
              for (; e.childNodes.length > 0;) e.removeChild(e.childNodes[0])
            }(r), r.appendChild(function(e, t) {
              const r = e.createDocumentFragment();
              return t.split("\n").map((t => e.createTextNode(t))).forEach(((t, n) => {
                n > 0 && r.appendChild(e.createElement("br")), r.appendChild(t)
              })), r
            }(e, t)))
        })), this.element.appendChild(r), this.labelElement = r;
        const n = e.createElement("div");
        n.classList.add($("v")), this.element.appendChild(n), this.valueElement = n
      }
    }
    class Z extends G {
      constructor(e, t) {
        const r = t.valueController.viewProps;
        super(Object.assign(Object.assign({}, t), {
            view: new J(e, {
              props: t.props,
              viewProps: r
            }),
            viewProps: r
          })), this.props = t.props, this.valueController = t.valueController, this.view
          .valueElement.appendChild(this.valueController.view.element)
      }
    }
    const ee = {
      id: "button",
      type: "blade",
      accept(e) {
        const t = I,
          r = B(e, {
            title: t.required.string,
            view: t.required.constant("button"),
            label: t.optional.string
          });
        return r ? {
          params: r
        } : null
      },
      controller(e) {
        return new Z(e.document, {
          blade: e.blade,
          props: M.fromObject({
            label: e.params.label
          }),
          valueController: new S(e.document, {
            props: M.fromObject({
              title: e.params.title
            }),
            viewProps: e.viewProps
          })
        })
      },
      api(e) {
        return e.controller instanceof Z && e.controller.valueController instanceof S ? new h(e
          .controller) : null
      }
    };
    class te extends G {
      constructor(e) {
        super(e), this.value = e.value
      }
    }

    function re() {
      return new M({
        positions: C([], {
          equals: l
        })
      })
    }
    class ne extends M {
      constructor(e) {
        super(e)
      }
      static create(e) {
        const t = {
            completed: !0,
            expanded: e,
            expandedHeight: null,
            shouldFixHeight: !1,
            temporaryExpanded: null
          },
          r = M.createCore(t);
        return new ne(r)
      }
      get styleExpanded() {
        var e;
        return null !== (e = this.get("temporaryExpanded")) && void 0 !== e ? e : this.get(
          "expanded")
      }
      get styleHeight() {
        if (!this.styleExpanded) return "0";
        const e = this.get("expandedHeight");
        return this.get("shouldFixHeight") && !a(e) ? `${e}px` : "auto"
      }
      bindExpandedClass(e, t) {
        const r = () => {
          this.styleExpanded ? e.classList.add(t) : e.classList.remove(t)
        };
        y(this, "expanded", r), y(this, "temporaryExpanded", r)
      }
      cleanUpTransition() {
        this.set("shouldFixHeight", !1), this.set("expandedHeight", null), this.set("completed", !
          0)
      }
    }

    function ie(e, t) {
      t.style.height = e.styleHeight
    }

    function oe(e, t) {
      e.value("expanded").emitter.on("beforechange", (() => {
        if (e.set("completed", !1), a(e.get("expandedHeight"))) {
          const r = function(e, t) {
            let r = 0;
            return function(e, t) {
              const r = e.style.transition;
              e.style.transition = "none", t(), e.style.transition = r
            }(t, (() => {
              e.set("expandedHeight", null), e.set("temporaryExpanded", !0), V(t), r =
                t.clientHeight, e.set("temporaryExpanded", null), V(t)
            })), r
          }(e, t);
          r > 0 && e.set("expandedHeight", r)
        }
        e.set("shouldFixHeight", !0), V(t)
      })), e.emitter.on("change", (() => {
        ie(e, t)
      })), ie(e, t), t.addEventListener("transitionend", (t => {
        "height" === t.propertyName && e.cleanUpTransition()
      }))
    }
    class se extends t {
      constructor(e, t) {
        super(e), this.rackApi_ = t
      }
    }
    class ae {
      constructor(e) {
        this.emitter = new m, this.items_ = [], this.cache_ = new Set, this.onSubListAdd_ = this
          .onSubListAdd_.bind(this), this.onSubListRemove_ = this.onSubListRemove_.bind(this),
          this.extract_ = e
      }
      get items() {
        return this.items_
      }
      allItems() {
        return Array.from(this.cache_)
      }
      find(e) {
        for (const t of this.allItems())
          if (e(t)) return t;
        return null
      }
      includes(e) {
        return this.cache_.has(e)
      }
      add(e, t) {
        if (this.includes(e)) throw d.shouldNeverHappen();
        const r = void 0 !== t ? t : this.items_.length;
        this.items_.splice(r, 0, e), this.cache_.add(e);
        const n = this.extract_(e);
        n && (n.emitter.on("add", this.onSubListAdd_), n.emitter.on("remove", this
          .onSubListRemove_), n.allItems().forEach((e => {
          this.cache_.add(e)
        }))), this.emitter.emit("add", {
          index: r,
          item: e,
          root: this,
          target: this
        })
      }
      remove(e) {
        const t = this.items_.indexOf(e);
        if (t < 0) return;
        this.items_.splice(t, 1), this.cache_.delete(e);
        const r = this.extract_(e);
        r && (r.emitter.off("add", this.onSubListAdd_), r.emitter.off("remove", this
          .onSubListRemove_)), this.emitter.emit("remove", {
          index: t,
          item: e,
          root: this,
          target: this
        })
      }
      onSubListAdd_(e) {
        this.cache_.add(e.item), this.emitter.emit("add", {
          index: e.index,
          item: e.item,
          root: this,
          target: e.target
        })
      }
      onSubListRemove_(e) {
        this.cache_.delete(e.item), this.emitter.emit("remove", {
          index: e.index,
          item: e.item,
          root: this,
          target: e.target
        })
      }
    }
    class le extends t {
      constructor(e) {
        super(e), this.onBindingChange_ = this.onBindingChange_.bind(this), this.emitter_ = new m,
          this.controller_.binding.emitter.on("change", this.onBindingChange_)
      }
      get label() {
        return this.controller_.props.get("label")
      }
      set label(e) {
        this.controller_.props.set("label", e)
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
      refresh() {
        this.controller_.binding.read()
      }
      onBindingChange_(e) {
        const t = e.sender.target.read();
        this.emitter_.emit("change", {
          event: new n(this, t, this.controller_.binding.target.presetKey, e.options.last)
        })
      }
    }
    class ce extends Z {
      constructor(e, t) {
        super(e, t), this.binding = t.binding
      }
    }
    class ue extends t {
      constructor(e) {
        super(e), this.onBindingUpdate_ = this.onBindingUpdate_.bind(this), this.emitter_ = new m,
          this.controller_.binding.emitter.on("update", this.onBindingUpdate_)
      }
      get label() {
        return this.controller_.props.get("label")
      }
      set label(e) {
        this.controller_.props.set("label", e)
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
      refresh() {
        this.controller_.binding.read()
      }
      onBindingUpdate_(e) {
        const t = e.sender.target.read();
        this.emitter_.emit("update", {
          event: new i(this, t, this.controller_.binding.target.presetKey)
        })
      }
    }
    class de extends Z {
      constructor(e, t) {
        super(e, t), this.binding = t.binding, this.viewProps.bindDisabled(this.binding.ticker),
          this.viewProps.handleDispose((() => {
            this.binding.dispose()
          }))
      }
    }

    function pe(e) {
      return e instanceof _e ? e.apiSet_ : e instanceof se ? e.rackApi_.apiSet_ : null
    }

    function he(e, t) {
      const r = e.find((e => e.controller_ === t));
      if (!r) throw d.shouldNeverHappen();
      return r
    }

    function me(e, t, r) {
      if (!p.isBindable(e)) throw d.notBindable();
      return new p(e, t, r)
    }
    class _e extends t {
      constructor(e, t) {
        super(e), this.onRackAdd_ = this.onRackAdd_.bind(this), this.onRackRemove_ = this
          .onRackRemove_.bind(this), this.onRackInputChange_ = this.onRackInputChange_.bind(this),
          this.onRackMonitorUpdate_ = this.onRackMonitorUpdate_.bind(this), this.emitter_ = new m,
          this.apiSet_ = new ae(pe), this.pool_ = t;
        const r = this.controller_.rack;
        r.emitter.on("add", this.onRackAdd_), r.emitter.on("remove", this.onRackRemove_), r
          .emitter.on("inputchange", this.onRackInputChange_), r.emitter.on("monitorupdate", this
            .onRackMonitorUpdate_), r.children.forEach((e => {
            this.setUpApi_(e)
          }))
      }
      get children() {
        return this.controller_.rack.children.map((e => he(this.apiSet_, e)))
      }
      addInput(e, t, r) {
        const n = null != r ? r : {},
          i = this.controller_.view.element.ownerDocument,
          o = this.pool_.createInput(i, me(e, t, n.presetKey), n),
          s = new le(o);
        return this.add(s, n.index)
      }
      addMonitor(e, t, r) {
        const n = null != r ? r : {},
          i = this.controller_.view.element.ownerDocument,
          o = this.pool_.createMonitor(i, me(e, t), n),
          s = new ue(o);
        return this.add(s, n.index)
      }
      addFolder(e) {
        return function(e, t) {
          return e.addBlade(Object.assign(Object.assign({}, t), {
            view: "folder"
          }))
        }(this, e)
      }
      addButton(e) {
        return function(e, t) {
          return e.addBlade(Object.assign(Object.assign({}, t), {
            view: "button"
          }))
        }(this, e)
      }
      addSeparator(e) {
        return function(e, t) {
          const r = null != t ? t : {};
          return e.addBlade(Object.assign(Object.assign({}, r), {
            view: "separator"
          }))
        }(this, e)
      }
      addTab(e) {
        return function(e, t) {
          return e.addBlade(Object.assign(Object.assign({}, t), {
            view: "tab"
          }))
        }(this, e)
      }
      add(e, t) {
        this.controller_.rack.add(e.controller_, t);
        const r = this.apiSet_.find((t => t.controller_ === e.controller_));
        return r && this.apiSet_.remove(r), this.apiSet_.add(e), e
      }
      remove(e) {
        this.controller_.rack.remove(e.controller_)
      }
      addBlade(e) {
        const t = this.controller_.view.element.ownerDocument,
          r = this.pool_.createBlade(t, e),
          n = this.pool_.createBladeApi(r);
        return this.add(n, e.index)
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
      setUpApi_(e) {
        this.apiSet_.find((t => t.controller_ === e)) || this.apiSet_.add(this.pool_
          .createBladeApi(e))
      }
      onRackAdd_(e) {
        this.setUpApi_(e.bladeController)
      }
      onRackRemove_(e) {
        if (e.isRoot) {
          const t = he(this.apiSet_, e.bladeController);
          this.apiSet_.remove(t)
        }
      }
      onRackInputChange_(e) {
        const t = e.bladeController;
        if (t instanceof ce) {
          const r = he(this.apiSet_, t),
            i = t.binding;
          this.emitter_.emit("change", {
            event: new n(r, i.target.read(), i.target.presetKey, e.options.last)
          })
        } else if (t instanceof te) {
          const r = he(this.apiSet_, t);
          this.emitter_.emit("change", {
            event: new n(r, t.value.rawValue, void 0, e.options.last)
          })
        }
      }
      onRackMonitorUpdate_(e) {
        if (!(e.bladeController instanceof de)) throw d.shouldNeverHappen();
        const t = he(this.apiSet_, e.bladeController),
          r = e.bladeController.binding;
        this.emitter_.emit("update", {
          event: new i(t, r.target.read(), r.target.presetKey)
        })
      }
    }
    class fe extends se {
      constructor(e, t) {
        super(e, new _e(e.rackController, t)), this.emitter_ = new m, this.controller_.foldable
          .value("expanded").emitter.on("change", (e => {
            this.emitter_.emit("fold", {
              event: new o(this, e.sender.rawValue)
            })
          })), this.rackApi_.on("change", (e => {
            this.emitter_.emit("change", {
              event: e
            })
          })), this.rackApi_.on("update", (e => {
            this.emitter_.emit("update", {
              event: e
            })
          }))
      }
      get expanded() {
        return this.controller_.foldable.get("expanded")
      }
      set expanded(e) {
        this.controller_.foldable.set("expanded", e)
      }
      get title() {
        return this.controller_.props.get("title")
      }
      set title(e) {
        this.controller_.props.set("title", e)
      }
      get children() {
        return this.rackApi_.children
      }
      addInput(e, t, r) {
        return this.rackApi_.addInput(e, t, r)
      }
      addMonitor(e, t, r) {
        return this.rackApi_.addMonitor(e, t, r)
      }
      addFolder(e) {
        return this.rackApi_.addFolder(e)
      }
      addButton(e) {
        return this.rackApi_.addButton(e)
      }
      addSeparator(e) {
        return this.rackApi_.addSeparator(e)
      }
      addTab(e) {
        return this.rackApi_.addTab(e)
      }
      add(e, t) {
        return this.rackApi_.add(e, t)
      }
      remove(e) {
        this.rackApi_.remove(e)
      }
      addBlade(e) {
        return this.rackApi_.addBlade(e)
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
    }
    class ge extends G {
      constructor(e) {
        super({
          blade: e.blade,
          view: e.view,
          viewProps: e.rackController.viewProps
        }), this.rackController = e.rackController
      }
    }
    class ve {
      constructor(e, t) {
        const r = f(t.viewName);
        this.element = e.createElement("div"), this.element.classList.add(r()), t.viewProps
          .bindClassModifiers(this.element)
      }
    }

    function ye(e) {
      return e instanceof xe ? e.rack : e instanceof ge ? e.rackController.rack : null
    }

    function be(e) {
      const t = ye(e);
      return t ? t.bcSet_ : null
    }
    class Ae {
      constructor(e) {
        var t, r;
        this.onBladePositionsChange_ = this.onBladePositionsChange_.bind(this), this.onSetAdd_ =
          this.onSetAdd_.bind(this), this.onSetRemove_ = this.onSetRemove_.bind(this), this
          .onChildDispose_ = this.onChildDispose_.bind(this), this.onChildPositionsChange_ = this
          .onChildPositionsChange_.bind(this), this.onChildInputChange_ = this.onChildInputChange_
          .bind(this), this.onChildMonitorUpdate_ = this.onChildMonitorUpdate_.bind(this), this
          .onChildValueChange_ = this.onChildValueChange_.bind(this), this
          .onChildViewPropsChange_ = this.onChildViewPropsChange_.bind(this), this
          .onDescendantLayout_ = this.onDescendantLayout_.bind(this), this
          .onDescendantInputChange_ = this.onDescendantInputChange_.bind(this), this
          .onDescendantMonitorUpdate_ = this.onDescendantMonitorUpdate_.bind(this), this.emitter =
          new m, this.blade_ = null !== (t = e.blade) && void 0 !== t ? t : null, null === (r =
            this.blade_) || void 0 === r || r.value("positions").emitter.on("change", this
            .onBladePositionsChange_), this.viewProps = e.viewProps, this.bcSet_ = new ae(be),
          this.bcSet_.emitter.on("add", this.onSetAdd_), this.bcSet_.emitter.on("remove", this
            .onSetRemove_)
      }
      get children() {
        return this.bcSet_.items
      }
      add(e, t) {
        var r;
        null === (r = e.parent) || void 0 === r || r.remove(e), c(e, "parent") ? e.parent = this :
          (e.parent_ = this, D({
            key: "parent",
            target: "BladeController",
            place: "BladeRack.add"
          })), this.bcSet_.add(e, t)
      }
      remove(e) {
        c(e, "parent") ? e.parent = null : (e.parent_ = null, D({
          key: "parent",
          target: "BladeController",
          place: "BladeRack.remove"
        })), this.bcSet_.remove(e)
      }
      find(e) {
        return this.bcSet_.allItems().filter((t => t instanceof e))
      }
      onSetAdd_(e) {
        this.updatePositions_();
        const t = e.target === e.root;
        if (this.emitter.emit("add", {
            bladeController: e.item,
            index: e.index,
            isRoot: t,
            sender: this
          }), !t) return;
        const r = e.item;
        if (r.viewProps.emitter.on("change", this.onChildViewPropsChange_), r.blade.value(
            "positions").emitter.on("change", this.onChildPositionsChange_), r.viewProps
          .handleDispose(this.onChildDispose_), r instanceof ce) r.binding.emitter.on("change",
          this.onChildInputChange_);
        else if (r instanceof de) r.binding.emitter.on("update", this.onChildMonitorUpdate_);
        else if (r instanceof te) r.value.emitter.on("change", this.onChildValueChange_);
        else {
          const e = ye(r);
          if (e) {
            const t = e.emitter;
            t.on("layout", this.onDescendantLayout_), t.on("inputchange", this
              .onDescendantInputChange_), t.on("monitorupdate", this.onDescendantMonitorUpdate_)
          }
        }
      }
      onSetRemove_(e) {
        this.updatePositions_();
        const t = e.target === e.root;
        if (this.emitter.emit("remove", {
            bladeController: e.item,
            isRoot: t,
            sender: this
          }), !t) return;
        const r = e.item;
        if (r instanceof ce) r.binding.emitter.off("change", this.onChildInputChange_);
        else if (r instanceof de) r.binding.emitter.off("update", this.onChildMonitorUpdate_);
        else if (r instanceof te) r.value.emitter.off("change", this.onChildValueChange_);
        else {
          const e = ye(r);
          if (e) {
            const t = e.emitter;
            t.off("layout", this.onDescendantLayout_), t.off("inputchange", this
              .onDescendantInputChange_), t.off("monitorupdate", this
              .onDescendantMonitorUpdate_)
          }
        }
      }
      updatePositions_() {
        const e = this.bcSet_.items.filter((e => !e.viewProps.get("hidden"))),
          t = e[0],
          r = e[e.length - 1];
        this.bcSet_.items.forEach((e => {
          const n = [];
          e === t && (n.push("first"), this.blade_ && !this.blade_.get("positions")
            .includes("veryfirst") || n.push("veryfirst")), e === r && (n.push("last"),
            this.blade_ && !this.blade_.get("positions").includes("verylast") || n.push(
              "verylast")), e.blade.set("positions", n)
        }))
      }
      onChildPositionsChange_() {
        this.updatePositions_(), this.emitter.emit("layout", {
          sender: this
        })
      }
      onChildViewPropsChange_(e) {
        this.updatePositions_(), this.emitter.emit("layout", {
          sender: this
        })
      }
      onChildDispose_() {
        this.bcSet_.items.filter((e => e.viewProps.get("disposed"))).forEach((e => {
          this.bcSet_.remove(e)
        }))
      }
      onChildInputChange_(e) {
        const t = function(e, t) {
          for (let r = 0; r < e.length; r++) {
            const n = e[r];
            if (n instanceof ce && n.binding === t) return n
          }
          return null
        }(this.find(ce), e.sender);
        if (!t) throw d.alreadyDisposed();
        this.emitter.emit("inputchange", {
          bladeController: t,
          options: e.options,
          sender: this
        })
      }
      onChildMonitorUpdate_(e) {
        const t = function(e, t) {
          for (let r = 0; r < e.length; r++) {
            const n = e[r];
            if (n instanceof de && n.binding === t) return n
          }
          return null
        }(this.find(de), e.sender);
        if (!t) throw d.alreadyDisposed();
        this.emitter.emit("monitorupdate", {
          bladeController: t,
          sender: this
        })
      }
      onChildValueChange_(e) {
        const t = function(e, t) {
          for (let r = 0; r < e.length; r++) {
            const n = e[r];
            if (n instanceof te && n.value === t) return n
          }
          return null
        }(this.find(te), e.sender);
        if (!t) throw d.alreadyDisposed();
        this.emitter.emit("inputchange", {
          bladeController: t,
          options: e.options,
          sender: this
        })
      }
      onDescendantLayout_(e) {
        this.updatePositions_(), this.emitter.emit("layout", {
          sender: this
        })
      }
      onDescendantInputChange_(e) {
        this.emitter.emit("inputchange", {
          bladeController: e.bladeController,
          options: e.options,
          sender: this
        })
      }
      onDescendantMonitorUpdate_(e) {
        this.emitter.emit("monitorupdate", {
          bladeController: e.bladeController,
          sender: this
        })
      }
      onBladePositionsChange_() {
        this.updatePositions_()
      }
    }
    class xe extends G {
      constructor(e, t) {
        super(Object.assign(Object.assign({}, t), {
            view: new ve(e, {
              viewName: "brk",
              viewProps: t.viewProps
            })
          })), this.onRackAdd_ = this.onRackAdd_.bind(this), this.onRackRemove_ = this
          .onRackRemove_.bind(this);
        const r = new Ae({
          blade: t.root ? void 0 : t.blade,
          viewProps: t.viewProps
        });
        r.emitter.on("add", this.onRackAdd_), r.emitter.on("remove", this.onRackRemove_), this
          .rack = r, this.viewProps.handleDispose((() => {
            for (let e = this.rack.children.length - 1; e >= 0; e--) this.rack.children[e]
              .viewProps.set("disposed", !0)
          }))
      }
      onRackAdd_(e) {
        e.isRoot && q(this.view.element, e.bladeController.view.element, e.index)
      }
      onRackRemove_(e) {
        e.isRoot && X(e.bladeController.view.element)
      }
    }
    const we = f("cnt");
    class Se {
      constructor(e, t) {
        var r;
        this.className_ = f(null !== (r = t.viewName) && void 0 !== r ? r : "fld"), this.element =
          e.createElement("div"), this.element.classList.add(this.className_(), we()), t.viewProps
          .bindClassModifiers(this.element), this.foldable_ = t.foldable, this.foldable_
          .bindExpandedClass(this.element, this.className_(void 0, "expanded")), y(this.foldable_,
            "completed", b(this.element, this.className_(void 0, "cpl")));
        const n = e.createElement("button");
        n.classList.add(this.className_("b")), y(t.props, "title", (e => {
          a(e) ? this.element.classList.add(this.className_(void 0, "not")) : this.element
            .classList.remove(this.className_(void 0, "not"))
        })), t.viewProps.bindDisabled(n), this.element.appendChild(n), this.buttonElement = n;
        const i = e.createElement("div");
        i.classList.add(this.className_("i")), this.element.appendChild(i);
        const o = e.createElement("div");
        o.classList.add(this.className_("t")), A(t.props.value("title"), o), this.buttonElement
          .appendChild(o), this.titleElement = o;
        const s = e.createElement("div");
        s.classList.add(this.className_("m")), this.buttonElement.appendChild(s);
        const l = t.containerElement;
        l.classList.add(this.className_("c")), this.element.appendChild(l), this
          .containerElement = l
      }
    }
    class Ee extends ge {
      constructor(e, t) {
        var r;
        const n = ne.create(null === (r = t.expanded) || void 0 === r || r),
          i = new xe(e, {
            blade: t.blade,
            root: t.root,
            viewProps: t.viewProps
          });
        super(Object.assign(Object.assign({}, t), {
            rackController: i,
            view: new Se(e, {
              containerElement: i.view.element,
              foldable: n,
              props: t.props,
              viewName: t.root ? "rot" : void 0,
              viewProps: t.viewProps
            })
          })), this.onTitleClick_ = this.onTitleClick_.bind(this), this.props = t.props, this
          .foldable = n, oe(this.foldable, this.view.containerElement), this.rackController.rack
          .emitter.on("add", (() => {
            this.foldable.cleanUpTransition()
          })), this.rackController.rack.emitter.on("remove", (() => {
            this.foldable.cleanUpTransition()
          })), this.view.buttonElement.addEventListener("click", this.onTitleClick_)
      }
      get document() {
        return this.view.element.ownerDocument
      }
      onTitleClick_() {
        this.foldable.set("expanded", !this.foldable.get("expanded"))
      }
    }
    const Te = {
      id: "folder",
      type: "blade",
      accept(e) {
        const t = I,
          r = B(e, {
            title: t.required.string,
            view: t.required.constant("folder"),
            expanded: t.optional.boolean
          });
        return r ? {
          params: r
        } : null
      },
      controller(e) {
        return new Ee(e.document, {
          blade: e.blade,
          expanded: e.params.expanded,
          props: M.fromObject({
            title: e.params.title
          }),
          viewProps: e.viewProps
        })
      },
      api(e) {
        return e.controller instanceof Ee ? new fe(e.controller, e.pool) : null
      }
    };
    class Ce extends te {
      constructor(e, t) {
        const r = t.valueController.viewProps;
        super(Object.assign(Object.assign({}, t), {
            value: t.valueController.value,
            view: new J(e, {
              props: t.props,
              viewProps: r
            }),
            viewProps: r
          })), this.props = t.props, this.valueController = t.valueController, this.view
          .valueElement.appendChild(this.valueController.view.element)
      }
    }
    class Me extends t {}
    const Pe = f("spr");
    class Re {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(Pe()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("hr");
        r.classList.add(Pe("r")), this.element.appendChild(r)
      }
    }
    class Ie extends G {
      constructor(e, t) {
        super(Object.assign(Object.assign({}, t), {
          view: new Re(e, {
            viewProps: t.viewProps
          })
        }))
      }
    }
    const Be = {
        id: "separator",
        type: "blade",
        accept(e) {
          const t = B(e, {
            view: I.required.constant("separator")
          });
          return t ? {
            params: t
          } : null
        },
        controller(e) {
          return new Ie(e.document, {
            blade: e.blade,
            viewProps: e.viewProps
          })
        },
        api(e) {
          return e.controller instanceof Ie ? new Me(e.controller) : null
        }
      },
      De = f("tbi");
    class Oe {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(De()), t.viewProps
          .bindClassModifiers(this.element), y(t.props, "selected", (e => {
            e ? this.element.classList.add(De(void 0, "sel")) : this.element.classList.remove(
              De(void 0, "sel"))
          }));
        const r = e.createElement("button");
        r.classList.add(De("b")), t.viewProps.bindDisabled(r), this.element.appendChild(r), this
          .buttonElement = r;
        const n = e.createElement("div");
        n.classList.add(De("t")), A(t.props.value("title"), n), this.buttonElement.appendChild(n),
          this.titleElement = n
      }
    }
    class Le {
      constructor(e, t) {
        this.emitter = new m, this.onClick_ = this.onClick_.bind(this), this.props = t.props, this
          .viewProps = t.viewProps, this.view = new Oe(e, {
            props: t.props,
            viewProps: t.viewProps
          }), this.view.buttonElement.addEventListener("click", this.onClick_)
      }
      onClick_() {
        this.emitter.emit("click", {
          sender: this
        })
      }
    }
    class ke {
      constructor(e, t) {
        this.onItemClick_ = this.onItemClick_.bind(this), this.ic_ = new Le(e, {
          props: t.itemProps,
          viewProps: N.create()
        }), this.ic_.emitter.on("click", this.onItemClick_), this.cc_ = new xe(e, {
          blade: re(),
          viewProps: N.create()
        }), this.props = t.props, y(this.props, "selected", (e => {
          this.itemController.props.set("selected", e), this.contentController.viewProps
            .set("hidden", !e)
        }))
      }
      get itemController() {
        return this.ic_
      }
      get contentController() {
        return this.cc_
      }
      onItemClick_() {
        this.props.set("selected", !0)
      }
    }
    class Ne {
      constructor(e, t) {
        this.controller_ = e, this.rackApi_ = t
      }
      get title() {
        var e;
        return null !== (e = this.controller_.itemController.props.get("title")) && void 0 !== e ?
          e : ""
      }
      set title(e) {
        this.controller_.itemController.props.set("title", e)
      }
      get selected() {
        return this.controller_.props.get("selected")
      }
      set selected(e) {
        this.controller_.props.set("selected", e)
      }
      get children() {
        return this.rackApi_.children
      }
      addButton(e) {
        return this.rackApi_.addButton(e)
      }
      addFolder(e) {
        return this.rackApi_.addFolder(e)
      }
      addSeparator(e) {
        return this.rackApi_.addSeparator(e)
      }
      addTab(e) {
        return this.rackApi_.addTab(e)
      }
      add(e, t) {
        this.rackApi_.add(e, t)
      }
      remove(e) {
        this.rackApi_.remove(e)
      }
      addInput(e, t, r) {
        return this.rackApi_.addInput(e, t, r)
      }
      addMonitor(e, t, r) {
        return this.rackApi_.addMonitor(e, t, r)
      }
      addBlade(e) {
        return this.rackApi_.addBlade(e)
      }
    }
    class Fe extends se {
      constructor(e, t) {
        super(e, new _e(e.rackController, t)), this.onPageAdd_ = this.onPageAdd_.bind(this), this
          .onPageRemove_ = this.onPageRemove_.bind(this), this.onSelect_ = this.onSelect_.bind(
            this), this.emitter_ = new m, this.pageApiMap_ = new Map, this.rackApi_.on("change", (
            e => {
              this.emitter_.emit("change", {
                event: e
              })
            })), this.rackApi_.on("update", (e => {
            this.emitter_.emit("update", {
              event: e
            })
          })), this.controller_.tab.selectedIndex.emitter.on("change", this.onSelect_), this
          .controller_.pageSet.emitter.on("add", this.onPageAdd_), this.controller_.pageSet
          .emitter.on("remove", this.onPageRemove_), this.controller_.pageSet.items.forEach((
          e => {
            this.setUpPageApi_(e)
          }))
      }
      get pages() {
        return this.controller_.pageSet.items.map((e => {
          const t = this.pageApiMap_.get(e);
          if (!t) throw d.shouldNeverHappen();
          return t
        }))
      }
      addPage(e) {
        const t = this.controller_.view.element.ownerDocument,
          r = new ke(t, {
            itemProps: M.fromObject({
              selected: !1,
              title: e.title
            }),
            props: M.fromObject({
              selected: !1
            })
          });
        this.controller_.add(r, e.index);
        const n = this.pageApiMap_.get(r);
        if (!n) throw d.shouldNeverHappen();
        return n
      }
      removePage(e) {
        this.controller_.remove(e)
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
      setUpPageApi_(e) {
        const t = this.rackApi_.apiSet_.find((t => t.controller_ === e.contentController));
        if (!t) throw d.shouldNeverHappen();
        const r = new Ne(e, t);
        this.pageApiMap_.set(e, r)
      }
      onPageAdd_(e) {
        this.setUpPageApi_(e.item)
      }
      onPageRemove_(e) {
        if (!this.pageApiMap_.get(e.item)) throw d.shouldNeverHappen();
        this.pageApiMap_.delete(e.item)
      }
      onSelect_(e) {
        this.emitter_.emit("select", {
          event: new s(this, e.rawValue)
        })
      }
    }
    class Ue {
      constructor() {
        this.onItemSelectedChange_ = this.onItemSelectedChange_.bind(this), this.empty = C(!0),
          this.selectedIndex = C(-1), this.items_ = []
      }
      add(e, t) {
        const r = null != t ? t : this.items_.length;
        this.items_.splice(r, 0, e), e.emitter.on("change", this.onItemSelectedChange_), this
          .keepSelection_()
      }
      remove(e) {
        const t = this.items_.indexOf(e);
        t < 0 || (this.items_.splice(t, 1), e.emitter.off("change", this.onItemSelectedChange_),
          this.keepSelection_())
      }
      keepSelection_() {
        if (0 === this.items_.length) return this.selectedIndex.rawValue = -1, void(this.empty
          .rawValue = !0);
        const e = this.items_.findIndex((e => e.rawValue));
        e < 0 ? (this.items_.forEach(((e, t) => {
          e.rawValue = 0 === t
        })), this.selectedIndex.rawValue = 0) : (this.items_.forEach(((t, r) => {
          t.rawValue = r === e
        })), this.selectedIndex.rawValue = e), this.empty.rawValue = !1
      }
      onItemSelectedChange_(e) {
        if (e.rawValue) {
          const t = this.items_.findIndex((t => t === e.sender));
          this.items_.forEach(((e, r) => {
            e.rawValue = r === t
          })), this.selectedIndex.rawValue = t
        } else this.keepSelection_()
      }
    }
    const Ge = f("tab");
    class je {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(Ge(), we()), t.viewProps
          .bindClassModifiers(this.element), v(t.empty, b(this.element, Ge(void 0, "nop")));
        const r = e.createElement("div");
        r.classList.add(Ge("t")), this.element.appendChild(r), this.itemsElement = r;
        const n = e.createElement("div");
        n.classList.add(Ge("i")), this.element.appendChild(n);
        const i = t.contentsElement;
        i.classList.add(Ge("c")), this.element.appendChild(i), this.contentsElement = i
      }
    }
    class Ve extends ge {
      constructor(e, t) {
        const r = new xe(e, {
            blade: t.blade,
            viewProps: t.viewProps
          }),
          n = new Ue;
        super({
            blade: t.blade,
            rackController: r,
            view: new je(e, {
              contentsElement: r.view.element,
              empty: n.empty,
              viewProps: t.viewProps
            })
          }), this.onPageAdd_ = this.onPageAdd_.bind(this), this.onPageRemove_ = this
          .onPageRemove_.bind(this), this.pageSet_ = new ae((() => null)), this.pageSet_.emitter
          .on("add", this.onPageAdd_), this.pageSet_.emitter.on("remove", this.onPageRemove_),
          this.tab = n
      }
      get pageSet() {
        return this.pageSet_
      }
      add(e, t) {
        this.pageSet_.add(e, t)
      }
      remove(e) {
        this.pageSet_.remove(this.pageSet_.items[e])
      }
      onPageAdd_(e) {
        const t = e.item;
        q(this.view.itemsElement, t.itemController.view.element, e.index), t.itemController
          .viewProps.set("parent", this.viewProps), this.rackController.rack.add(t
            .contentController, e.index), this.tab.add(t.props.value("selected"))
      }
      onPageRemove_(e) {
        const t = e.item;
        X(t.itemController.view.element), t.itemController.viewProps.set("parent", null), this
          .rackController.rack.remove(t.contentController), this.tab.remove(t.props.value(
            "selected"))
      }
    }
    const ze = {
      id: "tab",
      type: "blade",
      accept(e) {
        const t = I,
          r = B(e, {
            pages: t.required.array(t.required.object({
              title: t.required.string
            })),
            view: t.required.constant("tab")
          });
        return r && 0 !== r.pages.length ? {
          params: r
        } : null
      },
      controller(e) {
        const t = new Ve(e.document, {
          blade: e.blade,
          viewProps: e.viewProps
        });
        return e.params.pages.forEach((r => {
          const n = new ke(e.document, {
            itemProps: M.fromObject({
              selected: !1,
              title: r.title
            }),
            props: M.fromObject({
              selected: !1
            })
          });
          t.add(n)
        })), t
      },
      api(e) {
        return e.controller instanceof Ve ? new Fe(e.controller, e.pool) : null
      }
    };
    class He {
      constructor() {
        this.disabled = !1, this.emitter = new m
      }
      dispose() {}
      tick() {
        this.disabled || this.emitter.emit("tick", {
          sender: this
        })
      }
    }
    class We {
      constructor(e, t) {
        this.disabled_ = !1, this.timerId_ = null, this.onTick_ = this.onTick_.bind(this), this
          .doc_ = e, this.emitter = new m, this.interval_ = t, this.setTimer_()
      }
      get disabled() {
        return this.disabled_
      }
      set disabled(e) {
        this.disabled_ = e, this.disabled_ ? this.clearTimer_() : this.setTimer_()
      }
      dispose() {
        this.clearTimer_()
      }
      clearTimer_() {
        if (null === this.timerId_) return;
        const e = this.doc_.defaultView;
        e && e.clearInterval(this.timerId_), this.timerId_ = null
      }
      setTimer_() {
        if (this.clearTimer_(), this.interval_ <= 0) return;
        const e = this.doc_.defaultView;
        e && (this.timerId_ = e.setInterval(this.onTick_, this.interval_))
      }
      onTick_() {
        this.disabled_ || this.emitter.emit("tick", {
          sender: this
        })
      }
    }
    class Qe {
      constructor(e) {
        this.onValueChange_ = this.onValueChange_.bind(this), this.reader = e.reader, this
          .writer = e.writer, this.emitter = new m, this.value = e.value, this.value.emitter.on(
            "change", this.onValueChange_), this.target = e.target, this.read()
      }
      read() {
        const e = this.target.read();
        void 0 !== e && (this.value.rawValue = this.reader(e))
      }
      write_(e) {
        this.writer(this.target, e)
      }
      onValueChange_(e) {
        this.write_(e.rawValue), this.emitter.emit("change", {
          options: e.options,
          rawValue: e.rawValue,
          sender: this
        })
      }
    }

    function qe(e, t) {
      for (; e.length < t;) e.push(void 0)
    }

    function Xe(e) {
      const t = [];
      return qe(t, e), C(t)
    }

    function Ke(e) {
      const t = e.indexOf(void 0);
      return t < 0 ? e : e.slice(0, t)
    }
    class Ye {
      constructor(e) {
        this.onTick_ = this.onTick_.bind(this), this.reader_ = e.reader, this.target = e.target,
          this.emitter = new m, this.value = e.value, this.ticker = e.ticker, this.ticker.emitter
          .on("tick", this.onTick_), this.read()
      }
      dispose() {
        this.ticker.dispose()
      }
      read() {
        const e = this.target.read();
        if (void 0 === e) return;
        const t = this.value.rawValue,
          r = this.reader_(e);
        this.value.rawValue = function(e, t) {
          const r = [...Ke(e), t];
          return r.length > e.length ? r.splice(0, r.length - e.length) : qe(r, e.length), r
        }(t, r), this.emitter.emit("update", {
          rawValue: r,
          sender: this
        })
      }
      onTick_(e) {
        this.read()
      }
    }
    class $e {
      constructor(e) {
        this.constraints = e
      }
      constrain(e) {
        return this.constraints.reduce(((e, t) => t.constrain(e)), e)
      }
    }

    function Je(e, t) {
      if (e instanceof t) return e;
      if (e instanceof $e) {
        const r = e.constraints.reduce(((e, r) => e || (r instanceof t ? r : null)), null);
        if (r) return r
      }
      return null
    }
    class Ze {
      constructor(e) {
        this.values = M.fromObject({
          max: e.max,
          min: e.min
        })
      }
      constrain(e) {
        const t = this.values.get("max"),
          r = this.values.get("min");
        return Math.min(Math.max(e, r), t)
      }
    }
    class et {
      constructor(e) {
        this.values = M.fromObject({
          options: e
        })
      }
      get options() {
        return this.values.get("options")
      }
      constrain(e) {
        const t = this.values.get("options");
        return 0 === t.length || t.filter((t => t.value === e)).length > 0 ? e : t[0].value
      }
    }
    class tt {
      constructor(e) {
        this.values = M.fromObject({
          max: e.max,
          min: e.min
        })
      }
      get maxValue() {
        return this.values.get("max")
      }
      get minValue() {
        return this.values.get("min")
      }
      constrain(e) {
        const t = this.values.get("max"),
          r = this.values.get("min");
        let n = e;
        return a(r) || (n = Math.max(n, r)), a(t) || (n = Math.min(n, t)), n
      }
    }
    class rt {
      constructor(e, t = 0) {
        this.step = e, this.origin = t
      }
      constrain(e) {
        const t = this.origin % this.step;
        return t + Math.round((e - t) / this.step) * this.step
      }
    }
    const nt = f("lst");
    class it {
      constructor(e, t) {
        this.onValueChange_ = this.onValueChange_.bind(this), this.props_ = t.props, this
          .element = e.createElement("div"), this.element.classList.add(nt()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("select");
        r.classList.add(nt("s")), t.viewProps.bindDisabled(r), this.element.appendChild(r), this
          .selectElement = r;
        const n = e.createElement("div");
        n.classList.add(nt("m")), n.appendChild(Q(e, "dropdown")), this.element.appendChild(n), t
          .value.emitter.on("change", this.onValueChange_), this.value_ = t.value, y(this.props_,
            "options", (t => {
              K(this.selectElement), t.forEach((t => {
                const r = e.createElement("option");
                r.textContent = t.text, this.selectElement.appendChild(r)
              })), this.update_()
            }))
      }
      update_() {
        const e = this.props_.get("options").map((e => e.value));
        this.selectElement.selectedIndex = e.indexOf(this.value_.rawValue)
      }
      onValueChange_() {
        this.update_()
      }
    }
    class ot {
      constructor(e, t) {
        this.onSelectChange_ = this.onSelectChange_.bind(this), this.props = t.props, this.value =
          t.value, this.viewProps = t.viewProps, this.view = new it(e, {
            props: this.props,
            value: this.value,
            viewProps: this.viewProps
          }), this.view.selectElement.addEventListener("change", this.onSelectChange_)
      }
      onSelectChange_(e) {
        const t = e.currentTarget;
        this.value.rawValue = this.props.get("options")[t.selectedIndex].value
      }
    }
    const st = f("pop");
    class at {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(st()), t.viewProps
          .bindClassModifiers(this.element), v(t.shows, b(this.element, st(void 0, "v")))
      }
    }
    class lt {
      constructor(e, t) {
        this.shows = C(!1), this.viewProps = t.viewProps, this.view = new at(e, {
          shows: this.shows,
          viewProps: this.viewProps
        })
      }
    }
    const ct = f("txt");
    class ut {
      constructor(e, t) {
        this.onChange_ = this.onChange_.bind(this), this.element = e.createElement("div"), this
          .element.classList.add(ct()), t.viewProps.bindClassModifiers(this.element), this
          .props_ = t.props, this.props_.emitter.on("change", this.onChange_);
        const r = e.createElement("input");
        r.classList.add(ct("i")), r.type = "text", t.viewProps.bindDisabled(r), this.element
          .appendChild(r), this.inputElement = r, t.value.emitter.on("change", this.onChange_),
          this.value_ = t.value, this.refresh()
      }
      refresh() {
        const e = this.props_.get("formatter");
        this.inputElement.value = e(this.value_.rawValue)
      }
      onChange_() {
        this.refresh()
      }
    }
    class dt {
      constructor(e, t) {
        this.onInputChange_ = this.onInputChange_.bind(this), this.parser_ = t.parser, this
          .props = t.props, this.value = t.value, this.viewProps = t.viewProps, this.view =
          new ut(e, {
            props: t.props,
            value: this.value,
            viewProps: this.viewProps
          }), this.view.inputElement.addEventListener("change", this.onInputChange_)
      }
      onInputChange_(e) {
        const t = e.currentTarget.value,
          r = this.parser_(t);
        a(r) || (this.value.rawValue = r), this.view.refresh()
      }
    }

    function pt(e) {
      return "false" !== e && !!e
    }

    function ht(e) {
      return function(e) {
        return String(e)
      }(e)
    }
    class mt {
      constructor(e) {
        this.text = e
      }
      evaluate() {
        return Number(this.text)
      }
      toString() {
        return this.text
      }
    }
    const _t = {
      "**": (e, t) => Math.pow(e, t),
      "*": (e, t) => e * t,
      "/": (e, t) => e / t,
      "%": (e, t) => e % t,
      "+": (e, t) => e + t,
      "-": (e, t) => e - t,
      "<<": (e, t) => e << t,
      ">>": (e, t) => e >> t,
      ">>>": (e, t) => e >>> t,
      "&": (e, t) => e & t,
      "^": (e, t) => e ^ t,
      "|": (e, t) => e | t
    };
    class ft {
      constructor(e, t, r) {
        this.left = t, this.operator = e, this.right = r
      }
      evaluate() {
        const e = _t[this.operator];
        if (!e) throw new Error(`unexpected binary operator: '${this.operator}`);
        return e(this.left.evaluate(), this.right.evaluate())
      }
      toString() {
        return ["b(", this.left.toString(), this.operator, this.right.toString(), ")"].join(" ")
      }
    }
    const gt = {
      "+": e => e,
      "-": e => -e,
      "~": e => ~e
    };
    class vt {
      constructor(e, t) {
        this.operator = e, this.expression = t
      }
      evaluate() {
        const e = gt[this.operator];
        if (!e) throw new Error(`unexpected unary operator: '${this.operator}`);
        return e(this.expression.evaluate())
      }
      toString() {
        return ["u(", this.operator, this.expression.toString(), ")"].join(" ")
      }
    }

    function yt(e) {
      return (t, r) => {
        for (let n = 0; n < e.length; n++) {
          const i = e[n](t, r);
          if ("" !== i) return i
        }
        return ""
      }
    }

    function bt(e, t) {
      var r;
      const n = e.substr(t).match(/^\s+/);
      return null !== (r = n && n[0]) && void 0 !== r ? r : ""
    }

    function At(e, t) {
      var r;
      const n = e.substr(t).match(/^[0-9]+/);
      return null !== (r = n && n[0]) && void 0 !== r ? r : ""
    }

    function xt(e, t) {
      const r = e.substr(t, 1);
      if (t += 1, "e" !== r.toLowerCase()) return "";
      const n = function(e, t) {
        const r = At(e, t);
        if ("" !== r) return r;
        const n = e.substr(t, 1);
        if ("-" !== n && "+" !== n) return "";
        const i = At(e, t += 1);
        return "" === i ? "" : n + i
      }(e, t);
      return "" === n ? "" : r + n
    }

    function wt(e, t) {
      const r = e.substr(t, 1);
      if ("0" === r) return r;
      const n = function(e, t) {
        const r = e.substr(t, 1);
        return r.match(/^[1-9]$/) ? r : ""
      }(e, t);
      return t += n.length, "" === n ? "" : n + At(e, t)
    }
    const St = yt([function(e, t) {
      const r = wt(e, t);
      if (t += r.length, "" === r) return "";
      const n = e.substr(t, 1);
      if (t += n.length, "." !== n) return "";
      const i = At(e, t);
      return r + n + i + xt(e, t += i.length)
    }, function(e, t) {
      const r = e.substr(t, 1);
      if (t += r.length, "." !== r) return "";
      const n = At(e, t);
      return t += n.length, "" === n ? "" : r + n + xt(e, t)
    }, function(e, t) {
      const r = wt(e, t);
      return t += r.length, "" === r ? "" : r + xt(e, t)
    }]);
    const Et = yt([function(e, t) {
        const r = e.substr(t, 2);
        if (t += r.length, "0b" !== r.toLowerCase()) return "";
        const n = function(e, t) {
          var r;
          const n = e.substr(t).match(/^[01]+/);
          return null !== (r = n && n[0]) && void 0 !== r ? r : ""
        }(e, t);
        return "" === n ? "" : r + n
      }, function(e, t) {
        const r = e.substr(t, 2);
        if (t += r.length, "0o" !== r.toLowerCase()) return "";
        const n = function(e, t) {
          var r;
          const n = e.substr(t).match(/^[0-7]+/);
          return null !== (r = n && n[0]) && void 0 !== r ? r : ""
        }(e, t);
        return "" === n ? "" : r + n
      }, function(e, t) {
        const r = e.substr(t, 2);
        if (t += r.length, "0x" !== r.toLowerCase()) return "";
        const n = function(e, t) {
          var r;
          const n = e.substr(t).match(/^[0-9a-f]+/i);
          return null !== (r = n && n[0]) && void 0 !== r ? r : ""
        }(e, t);
        return "" === n ? "" : r + n
      }]),
      Tt = yt([Et, St]);

    function Ct(e, t) {
      var r;
      return null !== (r = function(e, t) {
        const r = Tt(e, t);
        return t += r.length, "" === r ? null : {
          evaluable: new mt(r),
          cursor: t
        }
      }(e, t)) && void 0 !== r ? r : function(e, t) {
        const r = e.substr(t, 1);
        if (t += r.length, "(" !== r) return null;
        const n = Rt(e, t);
        if (!n) return null;
        t = n.cursor, t += bt(e, t).length;
        const i = e.substr(t, 1);
        return t += i.length, ")" !== i ? null : {
          evaluable: n.evaluable,
          cursor: t
        }
      }(e, t)
    }

    function Mt(e, t, r) {
      r += bt(t, r).length;
      const n = e.filter((e => t.startsWith(e, r)))[0];
      return n ? (r += n.length, {
        cursor: r += bt(t, r).length,
        operator: n
      }) : null
    }
    const Pt = [
      ["**"],
      ["*", "/", "%"],
      ["+", "-"],
      ["<<", ">>>", ">>"],
      ["&"],
      ["^"],
      ["|"]
    ].reduce(((e, t) => function(e, t) {
      return (r, n) => {
        const i = e(r, n);
        if (!i) return null;
        n = i.cursor;
        let o = i.evaluable;
        for (;;) {
          const i = Mt(t, r, n);
          if (!i) break;
          n = i.cursor;
          const s = e(r, n);
          if (!s) return null;
          n = s.cursor, o = new ft(i.operator, o, s.evaluable)
        }
        return o ? {
          cursor: n,
          evaluable: o
        } : null
      }
    }(e, t)), (function e(t, r) {
      const n = Ct(t, r);
      if (n) return n;
      const i = t.substr(r, 1);
      if (r += i.length, "+" !== i && "-" !== i && "~" !== i) return null;
      const o = e(t, r);
      return o ? {
        cursor: r = o.cursor,
        evaluable: new vt(i, o.evaluable)
      } : null
    }));

    function Rt(e, t) {
      return t += bt(e, t).length, Pt(e, t)
    }

    function It(e) {
      var t;
      const r = function(e) {
        const t = Rt(e, 0);
        return t ? t.cursor + bt(e, t.cursor).length !== e.length ? null : t.evaluable : null
      }(e);
      return null !== (t = null == r ? void 0 : r.evaluate()) && void 0 !== t ? t : null
    }

    function Bt(e) {
      if ("number" == typeof e) return e;
      if ("string" == typeof e) {
        const t = It(e);
        if (!a(t)) return t
      }
      return 0
    }

    function Dt(e) {
      return String(e)
    }

    function Ot(e) {
      return t => t.toFixed(Math.max(Math.min(e, 20), 0))
    }
    const Lt = Ot(0);

    function kt(e) {
      return Lt(e) + "%"
    }

    function Nt(e) {
      return String(e)
    }

    function Ft(e) {
      return e
    }

    function Ut({
      primary: e,
      secondary: t,
      forward: r,
      backward: n
    }) {
      let i = !1;

      function o(e) {
        i || (i = !0, e(), i = !1)
      }
      e.emitter.on("change", (n => {
        o((() => {
          t.setRawValue(r(e, t), n.options)
        }))
      })), t.emitter.on("change", (i => {
        o((() => {
          e.setRawValue(n(e, t), i.options)
        })), o((() => {
          t.setRawValue(r(e, t), i.options)
        }))
      })), o((() => {
        t.setRawValue(r(e, t), {
          forceEmit: !1,
          last: !0
        })
      }))
    }

    function Gt(e, t) {
      const r = e * (t.altKey ? .1 : 1) * (t.shiftKey ? 10 : 1);
      return t.upKey ? +r : t.downKey ? -r : 0
    }

    function jt(e) {
      return {
        altKey: e.altKey,
        downKey: "ArrowDown" === e.key,
        shiftKey: e.shiftKey,
        upKey: "ArrowUp" === e.key
      }
    }

    function Vt(e) {
      return {
        altKey: e.altKey,
        downKey: "ArrowLeft" === e.key,
        shiftKey: e.shiftKey,
        upKey: "ArrowRight" === e.key
      }
    }

    function zt(e) {
      return function(e) {
        return "ArrowUp" === e || "ArrowDown" === e
      }(e) || "ArrowLeft" === e || "ArrowRight" === e
    }

    function Ht(e, t) {
      var r, n;
      const i = t.ownerDocument.defaultView,
        o = t.getBoundingClientRect();
      return {
        x: e.pageX - ((null !== (r = i && i.scrollX) && void 0 !== r ? r : 0) + o.left),
        y: e.pageY - ((null !== (n = i && i.scrollY) && void 0 !== n ? n : 0) + o.top)
      }
    }
    class Wt {
      constructor(e) {
        this.lastTouch_ = null, this.onDocumentMouseMove_ = this.onDocumentMouseMove_.bind(this),
          this.onDocumentMouseUp_ = this.onDocumentMouseUp_.bind(this), this.onMouseDown_ = this
          .onMouseDown_.bind(this), this.onTouchEnd_ = this.onTouchEnd_.bind(this), this
          .onTouchMove_ = this.onTouchMove_.bind(this), this.onTouchStart_ = this.onTouchStart_
          .bind(this), this.elem_ = e, this.emitter = new m, e.addEventListener("touchstart", this
            .onTouchStart_, {
              passive: !1
            }), e.addEventListener("touchmove", this.onTouchMove_, {
            passive: !0
          }), e.addEventListener("touchend", this.onTouchEnd_), e.addEventListener("mousedown",
            this.onMouseDown_)
      }
      computePosition_(e) {
        const t = this.elem_.getBoundingClientRect();
        return {
          bounds: {
            width: t.width,
            height: t.height
          },
          point: e ? {
            x: e.x,
            y: e.y
          } : null
        }
      }
      onMouseDown_(e) {
        var t;
        e.preventDefault(), null === (t = e.currentTarget) || void 0 === t || t.focus();
        const r = this.elem_.ownerDocument;
        r.addEventListener("mousemove", this.onDocumentMouseMove_), r.addEventListener("mouseup",
          this.onDocumentMouseUp_), this.emitter.emit("down", {
          altKey: e.altKey,
          data: this.computePosition_(Ht(e, this.elem_)),
          sender: this,
          shiftKey: e.shiftKey
        })
      }
      onDocumentMouseMove_(e) {
        this.emitter.emit("move", {
          altKey: e.altKey,
          data: this.computePosition_(Ht(e, this.elem_)),
          sender: this,
          shiftKey: e.shiftKey
        })
      }
      onDocumentMouseUp_(e) {
        const t = this.elem_.ownerDocument;
        t.removeEventListener("mousemove", this.onDocumentMouseMove_), t.removeEventListener(
          "mouseup", this.onDocumentMouseUp_), this.emitter.emit("up", {
          altKey: e.altKey,
          data: this.computePosition_(Ht(e, this.elem_)),
          sender: this,
          shiftKey: e.shiftKey
        })
      }
      onTouchStart_(e) {
        e.preventDefault();
        const t = e.targetTouches.item(0),
          r = this.elem_.getBoundingClientRect();
        this.emitter.emit("down", {
          altKey: e.altKey,
          data: this.computePosition_(t ? {
            x: t.clientX - r.left,
            y: t.clientY - r.top
          } : void 0),
          sender: this,
          shiftKey: e.shiftKey
        }), this.lastTouch_ = t
      }
      onTouchMove_(e) {
        const t = e.targetTouches.item(0),
          r = this.elem_.getBoundingClientRect();
        this.emitter.emit("move", {
          altKey: e.altKey,
          data: this.computePosition_(t ? {
            x: t.clientX - r.left,
            y: t.clientY - r.top
          } : void 0),
          sender: this,
          shiftKey: e.shiftKey
        }), this.lastTouch_ = t
      }
      onTouchEnd_(e) {
        var t;
        const r = null !== (t = e.targetTouches.item(0)) && void 0 !== t ? t : this.lastTouch_,
          n = this.elem_.getBoundingClientRect();
        this.emitter.emit("up", {
          altKey: e.altKey,
          data: this.computePosition_(r ? {
            x: r.clientX - n.left,
            y: r.clientY - n.top
          } : void 0),
          sender: this,
          shiftKey: e.shiftKey
        })
      }
    }

    function Qt(e, t, r, n, i) {
      return n + (e - t) / (r - t) * (i - n)
    }

    function qt(e) {
      return String(e.toFixed(10)).split(".")[1].replace(/0+$/, "").length
    }

    function Xt(e, t, r) {
      return Math.min(Math.max(e, t), r)
    }

    function Kt(e, t) {
      return (e % t + t) % t
    }
    const Yt = f("txt");
    class $t {
      constructor(e, t) {
        this.onChange_ = this.onChange_.bind(this), this.props_ = t.props, this.props_.emitter.on(
            "change", this.onChange_), this.element = e.createElement("div"), this.element
          .classList.add(Yt(), Yt(void 0, "num")), t.arrayPosition && this.element.classList.add(
            Yt(void 0, t.arrayPosition)), t.viewProps.bindClassModifiers(this.element);
        const r = e.createElement("input");
        r.classList.add(Yt("i")), r.type = "text", t.viewProps.bindDisabled(r), this.element
          .appendChild(r), this.inputElement = r, this.onDraggingChange_ = this.onDraggingChange_
          .bind(this), this.dragging_ = t.dragging, this.dragging_.emitter.on("change", this
            .onDraggingChange_), this.element.classList.add(Yt()), this.inputElement.classList
          .add(Yt("i"));
        const n = e.createElement("div");
        n.classList.add(Yt("k")), this.element.appendChild(n), this.knobElement = n;
        const i = e.createElementNS(j, "svg");
        i.classList.add(Yt("g")), this.knobElement.appendChild(i);
        const o = e.createElementNS(j, "path");
        o.classList.add(Yt("gb")), i.appendChild(o), this.guideBodyElem_ = o;
        const s = e.createElementNS(j, "path");
        s.classList.add(Yt("gh")), i.appendChild(s), this.guideHeadElem_ = s;
        const a = e.createElement("div");
        a.classList.add(f("tt")()), this.knobElement.appendChild(a), this.tooltipElem_ = a, t
          .value.emitter.on("change", this.onChange_), this.value = t.value, this.refresh()
      }
      onDraggingChange_(e) {
        if (null === e.rawValue) return void this.element.classList.remove(Yt(void 0, "drg"));
        this.element.classList.add(Yt(void 0, "drg"));
        const t = e.rawValue / this.props_.get("draggingScale"),
          r = t + (t > 0 ? -1 : t < 0 ? 1 : 0),
          n = Xt(-r, -4, 4);
        this.guideHeadElem_.setAttributeNS(null, "d", [`M ${r+n},0 L${r},4 L${r+n},8`,
          `M ${t},-1 L${t},9`
        ].join(" ")), this.guideBodyElem_.setAttributeNS(null, "d", `M 0,4 L${t},4`);
        const i = this.props_.get("formatter");
        this.tooltipElem_.textContent = i(this.value.rawValue), this.tooltipElem_.style.left =
          `${t}px`
      }
      refresh() {
        const e = this.props_.get("formatter");
        this.inputElement.value = e(this.value.rawValue)
      }
      onChange_() {
        this.refresh()
      }
    }
    class Jt {
      constructor(e, t) {
        var r;
        this.originRawValue_ = 0, this.onInputChange_ = this.onInputChange_.bind(this), this
          .onInputKeyDown_ = this.onInputKeyDown_.bind(this), this.onInputKeyUp_ = this
          .onInputKeyUp_.bind(this), this.onPointerDown_ = this.onPointerDown_.bind(this), this
          .onPointerMove_ = this.onPointerMove_.bind(this), this.onPointerUp_ = this.onPointerUp_
          .bind(this), this.baseStep_ = t.baseStep, this.parser_ = t.parser, this.props = t.props,
          this.sliderProps_ = null !== (r = t.sliderProps) && void 0 !== r ? r : null, this
          .value = t.value, this.viewProps = t.viewProps, this.dragging_ = C(null), this.view =
          new $t(e, {
            arrayPosition: t.arrayPosition,
            dragging: this.dragging_,
            props: this.props,
            value: this.value,
            viewProps: this.viewProps
          }), this.view.inputElement.addEventListener("change", this.onInputChange_), this.view
          .inputElement.addEventListener("keydown", this.onInputKeyDown_), this.view.inputElement
          .addEventListener("keyup", this.onInputKeyUp_);
        const n = new Wt(this.view.knobElement);
        n.emitter.on("down", this.onPointerDown_), n.emitter.on("move", this.onPointerMove_), n
          .emitter.on("up", this.onPointerUp_)
      }
      constrainValue_(e) {
        var t, r;
        const n = null === (t = this.sliderProps_) || void 0 === t ? void 0 : t.get("minValue"),
          i = null === (r = this.sliderProps_) || void 0 === r ? void 0 : r.get("maxValue");
        let o = e;
        return void 0 !== n && (o = Math.max(o, n)), void 0 !== i && (o = Math.min(o, i)), o
      }
      onInputChange_(e) {
        const t = e.currentTarget.value,
          r = this.parser_(t);
        a(r) || (this.value.rawValue = this.constrainValue_(r)), this.view.refresh()
      }
      onInputKeyDown_(e) {
        const t = Gt(this.baseStep_, jt(e));
        0 !== t && this.value.setRawValue(this.constrainValue_(this.value.rawValue + t), {
          forceEmit: !1,
          last: !1
        })
      }
      onInputKeyUp_(e) {
        0 !== Gt(this.baseStep_, jt(e)) && this.value.setRawValue(this.value.rawValue, {
          forceEmit: !0,
          last: !0
        })
      }
      onPointerDown_() {
        this.originRawValue_ = this.value.rawValue, this.dragging_.rawValue = 0
      }
      computeDraggingValue_(e) {
        if (!e.point) return null;
        const t = e.point.x - e.bounds.width / 2;
        return this.constrainValue_(this.originRawValue_ + t * this.props.get("draggingScale"))
      }
      onPointerMove_(e) {
        const t = this.computeDraggingValue_(e.data);
        null !== t && (this.value.setRawValue(t, {
          forceEmit: !1,
          last: !1
        }), this.dragging_.rawValue = this.value.rawValue - this.originRawValue_)
      }
      onPointerUp_(e) {
        const t = this.computeDraggingValue_(e.data);
        null !== t && (this.value.setRawValue(t, {
          forceEmit: !0,
          last: !0
        }), this.dragging_.rawValue = null)
      }
    }
    const Zt = f("sld");
    class er {
      constructor(e, t) {
        this.onChange_ = this.onChange_.bind(this), this.props_ = t.props, this.props_.emitter.on(
            "change", this.onChange_), this.element = e.createElement("div"), this.element
          .classList.add(Zt()), t.viewProps.bindClassModifiers(this.element);
        const r = e.createElement("div");
        r.classList.add(Zt("t")), t.viewProps.bindTabIndex(r), this.element.appendChild(r), this
          .trackElement = r;
        const n = e.createElement("div");
        n.classList.add(Zt("k")), this.trackElement.appendChild(n), this.knobElement = n, t.value
          .emitter.on("change", this.onChange_), this.value = t.value, this.update_()
      }
      update_() {
        const e = Xt(Qt(this.value.rawValue, this.props_.get("minValue"), this.props_.get(
          "maxValue"), 0, 100), 0, 100);
        this.knobElement.style.width = `${e}%`
      }
      onChange_() {
        this.update_()
      }
    }
    class tr {
      constructor(e, t) {
        this.onKeyDown_ = this.onKeyDown_.bind(this), this.onKeyUp_ = this.onKeyUp_.bind(this),
          this.onPointerDownOrMove_ = this.onPointerDownOrMove_.bind(this), this.onPointerUp_ =
          this.onPointerUp_.bind(this), this.baseStep_ = t.baseStep, this.value = t.value, this
          .viewProps = t.viewProps, this.props = t.props, this.view = new er(e, {
            props: this.props,
            value: this.value,
            viewProps: this.viewProps
          }), this.ptHandler_ = new Wt(this.view.trackElement), this.ptHandler_.emitter.on("down",
            this.onPointerDownOrMove_), this.ptHandler_.emitter.on("move", this
            .onPointerDownOrMove_), this.ptHandler_.emitter.on("up", this.onPointerUp_), this.view
          .trackElement.addEventListener("keydown", this.onKeyDown_), this.view.trackElement
          .addEventListener("keyup", this.onKeyUp_)
      }
      handlePointerEvent_(e, t) {
        e.point && this.value.setRawValue(Qt(Xt(e.point.x, 0, e.bounds.width), 0, e.bounds.width,
          this.props.get("minValue"), this.props.get("maxValue")), t)
      }
      onPointerDownOrMove_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerUp_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !0,
          last: !0
        })
      }
      onKeyDown_(e) {
        const t = Gt(this.baseStep_, Vt(e));
        0 !== t && this.value.setRawValue(this.value.rawValue + t, {
          forceEmit: !1,
          last: !1
        })
      }
      onKeyUp_(e) {
        0 !== Gt(this.baseStep_, Vt(e)) && this.value.setRawValue(this.value.rawValue, {
          forceEmit: !0,
          last: !0
        })
      }
    }
    const rr = f("sldtxt");
    class nr {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(rr());
        const r = e.createElement("div");
        r.classList.add(rr("s")), this.sliderView_ = t.sliderView, r.appendChild(this.sliderView_
          .element), this.element.appendChild(r);
        const n = e.createElement("div");
        n.classList.add(rr("t")), this.textView_ = t.textView, n.appendChild(this.textView_
          .element), this.element.appendChild(n)
      }
    }
    class ir {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.sliderC_ = new tr(e, {
          baseStep: t.baseStep,
          props: t.sliderProps,
          value: t.value,
          viewProps: this.viewProps
        }), this.textC_ = new Jt(e, {
          baseStep: t.baseStep,
          parser: t.parser,
          props: t.textProps,
          sliderProps: t.sliderProps,
          value: t.value,
          viewProps: t.viewProps
        }), this.view = new nr(e, {
          sliderView: this.sliderC_.view,
          textView: this.textC_.view
        })
      }
      get sliderController() {
        return this.sliderC_
      }
      get textController() {
        return this.textC_
      }
    }

    function or(e, t) {
      e.write(t)
    }

    function sr(e) {
      const t = I;
      return Array.isArray(e) ? t.required.array(t.required.object({
        text: t.required.string,
        value: t.required.raw
      }))(e).value : "object" == typeof e ? t.required.raw(e).value : void 0
    }

    function ar(e) {
      if ("inline" === e || "popup" === e) return e
    }

    function lr(e) {
      const t = I;
      return t.required.object({
        max: t.optional.number,
        min: t.optional.number,
        step: t.optional.number
      })(e).value
    }

    function cr(e) {
      if (Array.isArray(e)) return e;
      const t = [];
      return Object.keys(e).forEach((r => {
        t.push({
          text: r,
          value: e[r]
        })
      })), t
    }

    function ur(e) {
      return a(e) ? null : new et(cr(e))
    }

    function dr(e, t) {
      const r = e && Je(e, rt);
      return r ? qt(r.step) : Math.max(qt(t), 2)
    }

    function pr(e) {
      const t = function(e) {
        const t = e ? Je(e, rt) : null;
        return t ? t.step : null
      }(e);
      return null != t ? t : 1
    }

    function hr(e, t) {
      var r;
      const n = e && Je(e, rt),
        i = Math.abs(null !== (r = null == n ? void 0 : n.step) && void 0 !== r ? r : t);
      return 0 === i ? .1 : Math.pow(10, Math.floor(Math.log10(i)) - 1)
    }
    const mr = f("ckb");
    class _r {
      constructor(e, t) {
        this.onValueChange_ = this.onValueChange_.bind(this), this.element = e.createElement(
          "div"), this.element.classList.add(mr()), t.viewProps.bindClassModifiers(this.element);
        const r = e.createElement("label");
        r.classList.add(mr("l")), this.element.appendChild(r);
        const n = e.createElement("input");
        n.classList.add(mr("i")), n.type = "checkbox", r.appendChild(n), this.inputElement = n, t
          .viewProps.bindDisabled(this.inputElement);
        const i = e.createElement("div");
        i.classList.add(mr("w")), r.appendChild(i);
        const o = Q(e, "check");
        i.appendChild(o), t.value.emitter.on("change", this.onValueChange_), this.value = t.value,
          this.update_()
      }
      update_() {
        this.inputElement.checked = this.value.rawValue
      }
      onValueChange_() {
        this.update_()
      }
    }
    class fr {
      constructor(e, t) {
        this.onInputChange_ = this.onInputChange_.bind(this), this.value = t.value, this
          .viewProps = t.viewProps, this.view = new _r(e, {
            value: this.value,
            viewProps: this.viewProps
          }), this.view.inputElement.addEventListener("change", this.onInputChange_)
      }
      onInputChange_(e) {
        const t = e.currentTarget;
        this.value.rawValue = t.checked
      }
    }
    const gr = {
        id: "input-bool",
        type: "input",
        accept: (e, t) => {
          if ("boolean" != typeof e) return null;
          const r = B(t, {
            options: I.optional.custom(sr)
          });
          return r ? {
            initialValue: e,
            params: r
          } : null
        },
        binding: {
          reader: e => pt,
          constraint: e => function(e) {
            const t = [],
              r = ur(e.options);
            return r && t.push(r), new $e(t)
          }(e.params),
          writer: e => or
        },
        controller: e => {
          const t = e.document,
            r = e.value,
            n = e.constraint,
            i = n && Je(n, et);
          return i ? new ot(t, {
            props: new M({
              options: i.values.value("options")
            }),
            value: r,
            viewProps: e.viewProps
          }) : new fr(t, {
            value: r,
            viewProps: e.viewProps
          })
        }
      },
      vr = f("col");
    class yr {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(vr()), t.foldable
          .bindExpandedClass(this.element, vr(void 0, "expanded")), y(t.foldable, "completed", b(
            this.element, vr(void 0, "cpl")));
        const r = e.createElement("div");
        r.classList.add(vr("h")), this.element.appendChild(r);
        const n = e.createElement("div");
        n.classList.add(vr("s")), r.appendChild(n), this.swatchElement = n;
        const i = e.createElement("div");
        if (i.classList.add(vr("t")), r.appendChild(i), this.textElement = i, "inline" === t
          .pickerLayout) {
          const t = e.createElement("div");
          t.classList.add(vr("p")), this.element.appendChild(t), this.pickerElement = t
        } else this.pickerElement = null
      }
    }

    function br(e, t, r) {
      const n = Kt(e, 360),
        i = Xt(t / 100, 0, 1),
        o = Xt(r / 100, 0, 1),
        s = o * i,
        a = s * (1 - Math.abs(n / 60 % 2 - 1)),
        l = o - s;
      let c, u, d;
      return [c, u, d] = n >= 0 && n < 60 ? [s, a, 0] : n >= 60 && n < 120 ? [a, s, 0] : n >= 120 &&
        n < 180 ? [0, s, a] : n >= 180 && n < 240 ? [0, a, s] : n >= 240 && n < 300 ? [a, 0, s] : [
          s, 0, a
        ], [255 * (c + l), 255 * (u + l), 255 * (d + l)]
    }

    function Ar(e) {
      return [e[0], e[1], e[2]]
    }

    function xr(e, t) {
      return [e[0], e[1], e[2], t]
    }
    const wr = {
      hsl: {
        hsl: (e, t, r) => [e, t, r],
        hsv: function(e, t, r) {
          const n = r + t * (100 - Math.abs(2 * r - 100)) / 200;
          return [e, 0 !== n ? t * (100 - Math.abs(2 * r - 100)) / n : 0, r + t * (100 - Math
            .abs(2 * r - 100)) / 200]
        },
        rgb: function(e, t, r) {
          const n = (e % 360 + 360) % 360,
            i = Xt(t / 100, 0, 1),
            o = Xt(r / 100, 0, 1),
            s = (1 - Math.abs(2 * o - 1)) * i,
            a = s * (1 - Math.abs(n / 60 % 2 - 1)),
            l = o - s / 2;
          let c, u, d;
          return [c, u, d] = n >= 0 && n < 60 ? [s, a, 0] : n >= 60 && n < 120 ? [a, s, 0] :
            n >= 120 && n < 180 ? [0, s, a] : n >= 180 && n < 240 ? [0, a, s] : n >= 240 && n <
            300 ? [a, 0, s] : [s, 0, a], [255 * (c + l), 255 * (u + l), 255 * (d + l)]
        }
      },
      hsv: {
        hsl: function(e, t, r) {
          const n = 100 - Math.abs(r * (200 - t) / 100 - 100);
          return [e, 0 !== n ? t * r / n : 0, r * (200 - t) / 200]
        },
        hsv: (e, t, r) => [e, t, r],
        rgb: br
      },
      rgb: {
        hsl: function(e, t, r) {
          const n = Xt(e / 255, 0, 1),
            i = Xt(t / 255, 0, 1),
            o = Xt(r / 255, 0, 1),
            s = Math.max(n, i, o),
            a = Math.min(n, i, o),
            l = s - a;
          let c = 0,
            u = 0;
          const d = (a + s) / 2;
          return 0 !== l && (u = l / (1 - Math.abs(s + a - 1)), c = n === s ? (i - o) / l :
            i === s ? 2 + (o - n) / l : 4 + (n - i) / l, c = c / 6 + (c < 0 ? 1 : 0)), [360 *
            c, 100 * u, 100 * d
          ]
        },
        hsv: function(e, t, r) {
          const n = Xt(e / 255, 0, 1),
            i = Xt(t / 255, 0, 1),
            o = Xt(r / 255, 0, 1),
            s = Math.max(n, i, o),
            a = s - Math.min(n, i, o);
          let l;
          return l = 0 === a ? 0 : s === n ? ((i - o) / a % 6 + 6) % 6 * 60 : s === i ? 60 * ((
            o - n) / a + 2) : 60 * ((n - i) / a + 4), [l, 100 * (0 === s ? 0 : a / s), 100 *
            s]
        },
        rgb: (e, t, r) => [e, t, r]
      }
    };

    function Sr(e, t) {
      return ["float" === t ? 1 : "rgb" === e ? 255 : 360, "float" === t ? 1 : "rgb" === e ? 255 :
        100, "float" === t ? 1 : "rgb" === e ? 255 : 100
      ]
    }

    function Er(e, t) {
      return e === t ? t : Kt(e, t)
    }

    function Tr(e, t, r, n) {
      const i = Sr(t, r),
        o = Sr(t, n);
      return e.map(((e, t) => e / i[t] * o[t]))
    }

    function Cr(e, t) {
      return "object" == typeof e && !a(e) && t in e && "number" == typeof e[t]
    }
    class Mr {
      static black(e = "int") {
        return new Mr([0, 0, 0], "rgb", e)
      }
      static fromObject(e, t = "int") {
        const r = "a" in e ? [e.r, e.g, e.b, e.a] : [e.r, e.g, e.b];
        return new Mr(r, "rgb", t)
      }
      static toRgbaObject(e, t = "int") {
        return e.toRgbaObject(t)
      }
      static isRgbColorObject(e) {
        return Cr(e, "r") && Cr(e, "g") && Cr(e, "b")
      }
      static isRgbaColorObject(e) {
        return this.isRgbColorObject(e) && Cr(e, "a")
      }
      static isColorObject(e) {
        return this.isRgbColorObject(e)
      }
      static equals(e, t) {
        if (e.mode !== t.mode) return !1;
        const r = e.comps_,
          n = t.comps_;
        for (let e = 0; e < r.length; e++)
          if (r[e] !== n[e]) return !1;
        return !0
      }
      constructor(e, t, r = "int") {
        this.mode = t, this.type = r, this.comps_ = function(e, t, r) {
          var n;
          const i = Sr(t, r);
          return ["rgb" === t ? Xt(e[0], 0, i[0]) : Er(e[0], i[0]), Xt(e[1], 0, i[1]), Xt(e[2],
            0, i[2]), Xt(null !== (n = e[3]) && void 0 !== n ? n : 1, 0, 1)]
        }(e, t, r)
      }
      getComponents(e, t = "int") {
        return xr(function(e, t, r) {
          const n = Tr(e, t.mode, t.type, "int");
          return Tr(wr[t.mode][r.mode](...n), r.mode, "int", r.type)
        }(Ar(this.comps_), {
          mode: this.mode,
          type: this.type
        }, {
          mode: null != e ? e : this.mode,
          type: t
        }), this.comps_[3])
      }
      toRgbaObject(e = "int") {
        const t = this.getComponents("rgb", e);
        return {
          r: t[0],
          g: t[1],
          b: t[2],
          a: t[3]
        }
      }
    }
    const Pr = f("colp");
    class Rr {
      constructor(e, t) {
        this.alphaViews_ = null, this.element = e.createElement("div"), this.element.classList
          .add(Pr()), t.viewProps.bindClassModifiers(this.element);
        const r = e.createElement("div");
        r.classList.add(Pr("hsv"));
        const n = e.createElement("div");
        n.classList.add(Pr("sv")), this.svPaletteView_ = t.svPaletteView, n.appendChild(this
          .svPaletteView_.element), r.appendChild(n);
        const i = e.createElement("div");
        i.classList.add(Pr("h")), this.hPaletteView_ = t.hPaletteView, i.appendChild(this
          .hPaletteView_.element), r.appendChild(i), this.element.appendChild(r);
        const o = e.createElement("div");
        if (o.classList.add(Pr("rgb")), this.textView_ = t.textView, o.appendChild(this.textView_
            .element), this.element.appendChild(o), t.alphaViews) {
          this.alphaViews_ = {
            palette: t.alphaViews.palette,
            text: t.alphaViews.text
          };
          const r = e.createElement("div");
          r.classList.add(Pr("a"));
          const n = e.createElement("div");
          n.classList.add(Pr("ap")), n.appendChild(this.alphaViews_.palette.element), r
            .appendChild(n);
          const i = e.createElement("div");
          i.classList.add(Pr("at")), i.appendChild(this.alphaViews_.text.element), r.appendChild(
            i), this.element.appendChild(r)
        }
      }
      get allFocusableElements() {
        const e = [this.svPaletteView_.element, this.hPaletteView_.element, this.textView_
          .modeSelectElement, ...this.textView_.textViews.map((e => e.inputElement))
        ];
        return this.alphaViews_ && e.push(this.alphaViews_.palette.element, this.alphaViews_.text
          .inputElement), e
      }
    }

    function Ir(e) {
      return "int" === e ? "int" : "float" === e ? "float" : void 0
    }

    function Br(e) {
      const t = I;
      return B(e, {
        alpha: t.optional.boolean,
        color: t.optional.object({
          alpha: t.optional.boolean,
          type: t.optional.custom(Ir)
        }),
        expanded: t.optional.boolean,
        picker: t.optional.custom(ar)
      })
    }

    function Dr(e) {
      return e ? .1 : 1
    }

    function Or(e) {
      var t;
      return null === (t = e.color) || void 0 === t ? void 0 : t.type
    }

    function Lr(e, t) {
      const r = e.match(/^(.+)%$/);
      return r ? Math.min(.01 * parseFloat(r[1]) * t, t) : Math.min(parseFloat(e), t)
    }
    const kr = {
      deg: e => e,
      grad: e => 360 * e / 400,
      rad: e => 360 * e / (2 * Math.PI),
      turn: e => 360 * e
    };

    function Nr(e) {
      const t = e.match(/^([0-9.]+?)(deg|grad|rad|turn)$/);
      if (!t) return parseFloat(e);
      const r = parseFloat(t[1]),
        n = t[2];
      return kr[n](r)
    }

    function Fr(e) {
      const t = e.match(
        /^rgb\(\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*\)$/);
      if (!t) return null;
      const r = [Lr(t[1], 255), Lr(t[2], 255), Lr(t[3], 255)];
      return isNaN(r[0]) || isNaN(r[1]) || isNaN(r[2]) ? null : r
    }

    function Ur(e) {
      return t => {
        const r = Fr(t);
        return r ? new Mr(r, "rgb", e) : null
      }
    }

    function Gr(e) {
      const t = e.match(
        /^rgba\(\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*\)$/
        );
      if (!t) return null;
      const r = [Lr(t[1], 255), Lr(t[2], 255), Lr(t[3], 255), Lr(t[4], 1)];
      return isNaN(r[0]) || isNaN(r[1]) || isNaN(r[2]) || isNaN(r[3]) ? null : r
    }

    function jr(e) {
      return t => {
        const r = Gr(t);
        return r ? new Mr(r, "rgb", e) : null
      }
    }

    function Vr(e) {
      const t = e.match(
        /^hsl\(\s*([0-9A-Fa-f.]+(?:deg|grad|rad|turn)?)\s*,\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*\)$/
        );
      if (!t) return null;
      const r = [Nr(t[1]), Lr(t[2], 100), Lr(t[3], 100)];
      return isNaN(r[0]) || isNaN(r[1]) || isNaN(r[2]) ? null : r
    }

    function zr(e) {
      return t => {
        const r = Vr(t);
        return r ? new Mr(r, "hsl", e) : null
      }
    }

    function Hr(e) {
      const t = e.match(
        /^hsla\(\s*([0-9A-Fa-f.]+(?:deg|grad|rad|turn)?)\s*,\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*,\s*([0-9A-Fa-f.]+%?)\s*\)$/
        );
      if (!t) return null;
      const r = [Nr(t[1]), Lr(t[2], 100), Lr(t[3], 100), Lr(t[4], 1)];
      return isNaN(r[0]) || isNaN(r[1]) || isNaN(r[2]) || isNaN(r[3]) ? null : r
    }

    function Wr(e) {
      return t => {
        const r = Hr(t);
        return r ? new Mr(r, "hsl", e) : null
      }
    }

    function Qr(e) {
      const t = e.match(/^#([0-9A-Fa-f])([0-9A-Fa-f])([0-9A-Fa-f])$/);
      if (t) return [parseInt(t[1] + t[1], 16), parseInt(t[2] + t[2], 16), parseInt(t[3] + t[3],
        16)];
      const r = e.match(/^(?:#|0x)([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})$/);
      return r ? [parseInt(r[1], 16), parseInt(r[2], 16), parseInt(r[3], 16)] : null
    }

    function qr(e) {
      const t = e.match(/^#?([0-9A-Fa-f])([0-9A-Fa-f])([0-9A-Fa-f])([0-9A-Fa-f])$/);
      if (t) return [parseInt(t[1] + t[1], 16), parseInt(t[2] + t[2], 16), parseInt(t[3] + t[3],
        16), Qt(parseInt(t[4] + t[4], 16), 0, 255, 0, 1)
      ];
      const r = e.match(
        /^(?:#|0x)?([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})$/);
      return r ? [parseInt(r[1], 16), parseInt(r[2], 16), parseInt(r[3], 16), Qt(parseInt(r[4], 16),
        0, 255, 0, 1)] : null
    }

    function Xr(e) {
      const t = e.match(
        /^\{\s*r\s*:\s*([0-9A-Fa-f.]+%?)\s*,\s*g\s*:\s*([0-9A-Fa-f.]+%?)\s*,\s*b\s*:\s*([0-9A-Fa-f.]+%?)\s*\}$/
        );
      if (!t) return null;
      const r = [parseFloat(t[1]), parseFloat(t[2]), parseFloat(t[3])];
      return isNaN(r[0]) || isNaN(r[1]) || isNaN(r[2]) ? null : r
    }

    function Kr(e) {
      return t => {
        const r = Xr(t);
        return r ? new Mr(r, "rgb", e) : null
      }
    }

    function Yr(e) {
      const t = e.match(
        /^\{\s*r\s*:\s*([0-9A-Fa-f.]+%?)\s*,\s*g\s*:\s*([0-9A-Fa-f.]+%?)\s*,\s*b\s*:\s*([0-9A-Fa-f.]+%?)\s*,\s*a\s*:\s*([0-9A-Fa-f.]+%?)\s*\}$/
        );
      if (!t) return null;
      const r = [parseFloat(t[1]), parseFloat(t[2]), parseFloat(t[3]), parseFloat(t[4])];
      return isNaN(r[0]) || isNaN(r[1]) || isNaN(r[2]) || isNaN(r[3]) ? null : r
    }

    function $r(e) {
      return t => {
        const r = Yr(t);
        return r ? new Mr(r, "rgb", e) : null
      }
    }
    const Jr = [{
      parser: Qr,
      result: {
        alpha: !1,
        mode: "rgb",
        notation: "hex"
      }
    }, {
      parser: qr,
      result: {
        alpha: !0,
        mode: "rgb",
        notation: "hex"
      }
    }, {
      parser: Fr,
      result: {
        alpha: !1,
        mode: "rgb",
        notation: "func"
      }
    }, {
      parser: Gr,
      result: {
        alpha: !0,
        mode: "rgb",
        notation: "func"
      }
    }, {
      parser: Vr,
      result: {
        alpha: !1,
        mode: "hsl",
        notation: "func"
      }
    }, {
      parser: Hr,
      result: {
        alpha: !0,
        mode: "hsl",
        notation: "func"
      }
    }, {
      parser: Xr,
      result: {
        alpha: !1,
        mode: "rgb",
        notation: "object"
      }
    }, {
      parser: Yr,
      result: {
        alpha: !0,
        mode: "rgb",
        notation: "object"
      }
    }];

    function Zr(e, t = "int") {
      const r = function(e) {
        return Jr.reduce(((t, {
          parser: r,
          result: n
        }) => t || (r(e) ? n : null)), null)
      }(e);
      return r ? "hex" === r.notation && "float" !== t ? Object.assign(Object.assign({}, r), {
        type: "int"
      }) : "func" === r.notation ? Object.assign(Object.assign({}, r), {
        type: t
      }) : null : null
    }
    const en = {
      int: [function(e) {
        const t = Qr(e);
        return t ? new Mr(t, "rgb", "int") : null
      }, function(e) {
        const t = qr(e);
        return t ? new Mr(t, "rgb", "int") : null
      }, Ur("int"), jr("int"), zr("int"), Wr("int"), Kr("int"), $r("int")],
      float: [Ur("float"), jr("float"), zr("float"), Wr("float"), Kr("float"), $r("float")]
    };

    function tn(e) {
      const t = en[e];
      return e => t.reduce(((t, r) => t || r(e)), null)
    }

    function rn(e) {
      const t = Xt(Math.floor(e), 0, 255).toString(16);
      return 1 === t.length ? `0${t}` : t
    }

    function nn(e, t = "#") {
      return `${t}${Ar(e.getComponents("rgb")).map(rn).join("")}`
    }

    function on(e, t = "#") {
      const r = e.getComponents("rgb");
      return `${t}${[r[0],r[1],r[2],255*r[3]].map(rn).join("")}`
    }

    function sn(e, t) {
      const r = Ot("float" === t ? 2 : 0);
      return `rgb(${Ar(e.getComponents("rgb",t)).map((e=>r(e))).join(", ")})`
    }

    function an(e) {
      return t => sn(t, e)
    }

    function ln(e, t) {
      const r = Ot(2),
        n = Ot("float" === t ? 2 : 0);
      return `rgba(${e.getComponents("rgb",t).map(((e,t)=>(3===t?r:n)(e))).join(", ")})`
    }

    function cn(e) {
      return t => ln(t, e)
    }

    function un(e, t) {
      const r = Ot("float" === t ? 2 : 0),
        n = ["r", "g", "b"];
      return `{${Ar(e.getComponents("rgb",t)).map(((e,t)=>`${n[t]}: ${r(e)}`)).join(", ")}}`
    }

    function dn(e) {
      return t => un(t, e)
    }

    function pn(e, t) {
      const r = Ot(2),
        n = Ot("float" === t ? 2 : 0),
        i = ["r", "g", "b", "a"];
      return `{${e.getComponents("rgb",t).map(((e,t)=>`${i[t]}: ${(3===t?r:n)(e)}`)).join(", ")}}`
    }

    function hn(e) {
      return t => pn(t, e)
    }
    const mn = [{
      format: {
        alpha: !1,
        mode: "rgb",
        notation: "hex",
        type: "int"
      },
      stringifier: nn
    }, {
      format: {
        alpha: !0,
        mode: "rgb",
        notation: "hex",
        type: "int"
      },
      stringifier: on
    }, {
      format: {
        alpha: !1,
        mode: "hsl",
        notation: "func",
        type: "int"
      },
      stringifier: function(e) {
        const t = [Ot(0), kt, kt];
        return `hsl(${Ar(e.getComponents("hsl")).map(((e,r)=>t[r](e))).join(", ")})`
      }
    }, {
      format: {
        alpha: !0,
        mode: "hsl",
        notation: "func",
        type: "int"
      },
      stringifier: function(e) {
        const t = [Ot(0), kt, kt, Ot(2)];
        return `hsla(${e.getComponents("hsl").map(((e,r)=>t[r](e))).join(", ")})`
      }
    }, ...["int", "float"].reduce(((e, t) => [...e, {
      format: {
        alpha: !1,
        mode: "rgb",
        notation: "func",
        type: t
      },
      stringifier: an(t)
    }, {
      format: {
        alpha: !0,
        mode: "rgb",
        notation: "func",
        type: t
      },
      stringifier: cn(t)
    }, {
      format: {
        alpha: !1,
        mode: "rgb",
        notation: "object",
        type: t
      },
      stringifier: dn(t)
    }, {
      format: {
        alpha: !0,
        mode: "rgb",
        notation: "object",
        type: t
      },
      stringifier: hn(t)
    }]), [])];

    function _n(e) {
      return mn.reduce(((t, r) => {
        return t || (n = r.format, i = e, n.alpha === i.alpha && n.mode === i.mode && n
          .notation === i.notation && n.type === i.type ? r.stringifier : null);
        var n, i
      }), null)
    }
    const fn = f("apl");
    class gn {
      constructor(e, t) {
        this.onValueChange_ = this.onValueChange_.bind(this), this.value = t.value, this.value
          .emitter.on("change", this.onValueChange_), this.element = e.createElement("div"), this
          .element.classList.add(fn()), t.viewProps.bindClassModifiers(this.element), t.viewProps
          .bindTabIndex(this.element);
        const r = e.createElement("div");
        r.classList.add(fn("b")), this.element.appendChild(r);
        const n = e.createElement("div");
        n.classList.add(fn("c")), r.appendChild(n), this.colorElem_ = n;
        const i = e.createElement("div");
        i.classList.add(fn("m")), this.element.appendChild(i), this.markerElem_ = i;
        const o = e.createElement("div");
        o.classList.add(fn("p")), this.markerElem_.appendChild(o), this.previewElem_ = o, this
          .update_()
      }
      update_() {
        const e = this.value.rawValue,
          t = e.getComponents("rgb"),
          r = new Mr([t[0], t[1], t[2], 0], "rgb"),
          n = new Mr([t[0], t[1], t[2], 255], "rgb"),
          i = ["to right", ln(r), ln(n)];
        this.colorElem_.style.background = `linear-gradient(${i.join(",")})`, this.previewElem_
          .style.backgroundColor = ln(e);
        const o = Qt(t[3], 0, 1, 0, 100);
        this.markerElem_.style.left = `${o}%`
      }
      onValueChange_() {
        this.update_()
      }
    }
    class vn {
      constructor(e, t) {
        this.onKeyDown_ = this.onKeyDown_.bind(this), this.onKeyUp_ = this.onKeyUp_.bind(this),
          this.onPointerDown_ = this.onPointerDown_.bind(this), this.onPointerMove_ = this
          .onPointerMove_.bind(this), this.onPointerUp_ = this.onPointerUp_.bind(this), this
          .value = t.value, this.viewProps = t.viewProps, this.view = new gn(e, {
            value: this.value,
            viewProps: this.viewProps
          }), this.ptHandler_ = new Wt(this.view.element), this.ptHandler_.emitter.on("down", this
            .onPointerDown_), this.ptHandler_.emitter.on("move", this.onPointerMove_), this
          .ptHandler_.emitter.on("up", this.onPointerUp_), this.view.element.addEventListener(
            "keydown", this.onKeyDown_), this.view.element.addEventListener("keyup", this
            .onKeyUp_)
      }
      handlePointerEvent_(e, t) {
        if (!e.point) return;
        const r = e.point.x / e.bounds.width,
          n = this.value.rawValue,
          [i, o, s] = n.getComponents("hsv");
        this.value.setRawValue(new Mr([i, o, s, r], "hsv"), t)
      }
      onPointerDown_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerMove_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerUp_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !0,
          last: !0
        })
      }
      onKeyDown_(e) {
        const t = Gt(Dr(!0), Vt(e));
        if (0 === t) return;
        const r = this.value.rawValue,
          [n, i, o, s] = r.getComponents("hsv");
        this.value.setRawValue(new Mr([n, i, o, s + t], "hsv"), {
          forceEmit: !1,
          last: !1
        })
      }
      onKeyUp_(e) {
        0 !== Gt(Dr(!0), Vt(e)) && this.value.setRawValue(this.value.rawValue, {
          forceEmit: !0,
          last: !0
        })
      }
    }
    const yn = f("coltxt");
    class bn {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(yn()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("div");
        r.classList.add(yn("m")), this.modeElem_ = function(e) {
            const t = e.createElement("select");
            return t.appendChild([{
              text: "RGB",
              value: "rgb"
            }, {
              text: "HSL",
              value: "hsl"
            }, {
              text: "HSV",
              value: "hsv"
            }].reduce(((t, r) => {
              const n = e.createElement("option");
              return n.textContent = r.text, n.value = r.value, t.appendChild(n), t
            }), e.createDocumentFragment())), t
          }(e), this.modeElem_.classList.add(yn("ms")), r.appendChild(this.modeSelectElement), t
          .viewProps.bindDisabled(this.modeElem_);
        const n = e.createElement("div");
        n.classList.add(yn("mm")), n.appendChild(Q(e, "dropdown")), r.appendChild(n), this.element
          .appendChild(r);
        const i = e.createElement("div");
        i.classList.add(yn("w")), this.element.appendChild(i), this.textsElem_ = i, this
          .textViews_ = t.textViews, this.applyTextViews_(), v(t.colorMode, (e => {
            this.modeElem_.value = e
          }))
      }
      get modeSelectElement() {
        return this.modeElem_
      }
      get textViews() {
        return this.textViews_
      }
      set textViews(e) {
        this.textViews_ = e, this.applyTextViews_()
      }
      applyTextViews_() {
        K(this.textsElem_);
        const e = this.element.ownerDocument;
        this.textViews_.forEach((t => {
          const r = e.createElement("div");
          r.classList.add(yn("c")), r.appendChild(t.element), this.textsElem_.appendChild(r)
        }))
      }
    }

    function An(e, t, r) {
      const n = Sr(e, t)[r];
      return new Ze({
        min: 0,
        max: n
      })
    }

    function xn(e, t, r) {
      return new Jt(e, {
        arrayPosition: 0 === r ? "fst" : 2 === r ? "lst" : "mid",
        baseStep: Dr(!1),
        parser: t.parser,
        props: M.fromObject({
          draggingScale: "float" === t.colorType ? .01 : 1,
          formatter: (n = t.colorType, Ot("float" === n ? 2 : 0))
        }),
        value: C(0, {
          constraint: An(t.colorMode, t.colorType, r)
        }),
        viewProps: t.viewProps
      });
      var n
    }
    class wn {
      constructor(e, t) {
        this.onModeSelectChange_ = this.onModeSelectChange_.bind(this), this.colorType_ = t
          .colorType, this.parser_ = t.parser, this.value = t.value, this.viewProps = t.viewProps,
          this.colorMode = C(this.value.rawValue.mode), this.ccs_ = this
          .createComponentControllers_(e), this.view = new bn(e, {
            colorMode: this.colorMode,
            textViews: [this.ccs_[0].view, this.ccs_[1].view, this.ccs_[2].view],
            viewProps: this.viewProps
          }), this.view.modeSelectElement.addEventListener("change", this.onModeSelectChange_)
      }
      createComponentControllers_(e) {
        const t = {
            colorMode: this.colorMode.rawValue,
            colorType: this.colorType_,
            parser: this.parser_,
            viewProps: this.viewProps
          },
          r = [xn(e, t, 0), xn(e, t, 1), xn(e, t, 2)];
        return r.forEach(((e, t) => {
          Ut({
            primary: this.value,
            secondary: e.value,
            forward: e => e.rawValue.getComponents(this.colorMode.rawValue, this
              .colorType_)[t],
            backward: (e, r) => {
              const n = this.colorMode.rawValue,
                i = e.rawValue.getComponents(n, this.colorType_);
              return i[t] = r.rawValue, new Mr(xr(Ar(i), i[3]), n, this.colorType_)
            }
          })
        })), r
      }
      onModeSelectChange_(e) {
        const t = e.currentTarget;
        this.colorMode.rawValue = t.value, this.ccs_ = this.createComponentControllers_(this.view
          .element.ownerDocument), this.view.textViews = [this.ccs_[0].view, this.ccs_[1].view,
          this.ccs_[2].view
        ]
      }
    }
    const Sn = f("hpl");
    class En {
      constructor(e, t) {
        this.onValueChange_ = this.onValueChange_.bind(this), this.value = t.value, this.value
          .emitter.on("change", this.onValueChange_), this.element = e.createElement("div"), this
          .element.classList.add(Sn()), t.viewProps.bindClassModifiers(this.element), t.viewProps
          .bindTabIndex(this.element);
        const r = e.createElement("div");
        r.classList.add(Sn("c")), this.element.appendChild(r);
        const n = e.createElement("div");
        n.classList.add(Sn("m")), this.element.appendChild(n), this.markerElem_ = n, this
        .update_()
      }
      update_() {
        const e = this.value.rawValue,
          [t] = e.getComponents("hsv");
        this.markerElem_.style.backgroundColor = sn(new Mr([t, 100, 100], "hsv"));
        const r = Qt(t, 0, 360, 0, 100);
        this.markerElem_.style.left = `${r}%`
      }
      onValueChange_() {
        this.update_()
      }
    }
    class Tn {
      constructor(e, t) {
        this.onKeyDown_ = this.onKeyDown_.bind(this), this.onKeyUp_ = this.onKeyUp_.bind(this),
          this.onPointerDown_ = this.onPointerDown_.bind(this), this.onPointerMove_ = this
          .onPointerMove_.bind(this), this.onPointerUp_ = this.onPointerUp_.bind(this), this
          .value = t.value, this.viewProps = t.viewProps, this.view = new En(e, {
            value: this.value,
            viewProps: this.viewProps
          }), this.ptHandler_ = new Wt(this.view.element), this.ptHandler_.emitter.on("down", this
            .onPointerDown_), this.ptHandler_.emitter.on("move", this.onPointerMove_), this
          .ptHandler_.emitter.on("up", this.onPointerUp_), this.view.element.addEventListener(
            "keydown", this.onKeyDown_), this.view.element.addEventListener("keyup", this
            .onKeyUp_)
      }
      handlePointerEvent_(e, t) {
        if (!e.point) return;
        const r = Qt(Xt(e.point.x, 0, e.bounds.width), 0, e.bounds.width, 0, 360),
          n = this.value.rawValue,
          [, i, o, s] = n.getComponents("hsv");
        this.value.setRawValue(new Mr([r, i, o, s], "hsv"), t)
      }
      onPointerDown_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerMove_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerUp_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !0,
          last: !0
        })
      }
      onKeyDown_(e) {
        const t = Gt(Dr(!1), Vt(e));
        if (0 === t) return;
        const r = this.value.rawValue,
          [n, i, o, s] = r.getComponents("hsv");
        this.value.setRawValue(new Mr([n + t, i, o, s], "hsv"), {
          forceEmit: !1,
          last: !1
        })
      }
      onKeyUp_(e) {
        0 !== Gt(Dr(!1), Vt(e)) && this.value.setRawValue(this.value.rawValue, {
          forceEmit: !0,
          last: !0
        })
      }
    }
    const Cn = f("svp");
    class Mn {
      constructor(e, t) {
        this.onValueChange_ = this.onValueChange_.bind(this), this.value = t.value, this.value
          .emitter.on("change", this.onValueChange_), this.element = e.createElement("div"), this
          .element.classList.add(Cn()), t.viewProps.bindClassModifiers(this.element), t.viewProps
          .bindTabIndex(this.element);
        const r = e.createElement("canvas");
        r.height = 64, r.width = 64, r.classList.add(Cn("c")), this.element.appendChild(r), this
          .canvasElement = r;
        const n = e.createElement("div");
        n.classList.add(Cn("m")), this.element.appendChild(n), this.markerElem_ = n, this
        .update_()
      }
      update_() {
        const e = function(e) {
          const t = e.ownerDocument.defaultView;
          return t && "document" in t ? e.getContext("2d", {
            willReadFrequently: !0
          }) : null
        }(this.canvasElement);
        if (!e) return;
        const t = this.value.rawValue.getComponents("hsv"),
          r = this.canvasElement.width,
          n = this.canvasElement.height,
          i = e.getImageData(0, 0, r, n),
          o = i.data;
        for (let e = 0; e < n; e++)
          for (let i = 0; i < r; i++) {
            const s = Qt(i, 0, r, 0, 100),
              a = Qt(e, 0, n, 100, 0),
              l = br(t[0], s, a),
              c = 4 * (e * r + i);
            o[c] = l[0], o[c + 1] = l[1], o[c + 2] = l[2], o[c + 3] = 255
          }
        e.putImageData(i, 0, 0);
        const s = Qt(t[1], 0, 100, 0, 100);
        this.markerElem_.style.left = `${s}%`;
        const a = Qt(t[2], 0, 100, 100, 0);
        this.markerElem_.style.top = `${a}%`
      }
      onValueChange_() {
        this.update_()
      }
    }
    class Pn {
      constructor(e, t) {
        this.onKeyDown_ = this.onKeyDown_.bind(this), this.onKeyUp_ = this.onKeyUp_.bind(this),
          this.onPointerDown_ = this.onPointerDown_.bind(this), this.onPointerMove_ = this
          .onPointerMove_.bind(this), this.onPointerUp_ = this.onPointerUp_.bind(this), this
          .value = t.value, this.viewProps = t.viewProps, this.view = new Mn(e, {
            value: this.value,
            viewProps: this.viewProps
          }), this.ptHandler_ = new Wt(this.view.element), this.ptHandler_.emitter.on("down", this
            .onPointerDown_), this.ptHandler_.emitter.on("move", this.onPointerMove_), this
          .ptHandler_.emitter.on("up", this.onPointerUp_), this.view.element.addEventListener(
            "keydown", this.onKeyDown_), this.view.element.addEventListener("keyup", this
            .onKeyUp_)
      }
      handlePointerEvent_(e, t) {
        if (!e.point) return;
        const r = Qt(e.point.x, 0, e.bounds.width, 0, 100),
          n = Qt(e.point.y, 0, e.bounds.height, 100, 0),
          [i, , , o] = this.value.rawValue.getComponents("hsv");
        this.value.setRawValue(new Mr([i, r, n, o], "hsv"), t)
      }
      onPointerDown_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerMove_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerUp_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !0,
          last: !0
        })
      }
      onKeyDown_(e) {
        zt(e.key) && e.preventDefault();
        const [t, r, n, i] = this.value.rawValue.getComponents("hsv"), o = Dr(!1), s = Gt(o, Vt(
          e)), a = Gt(o, jt(e));
        0 === s && 0 === a || this.value.setRawValue(new Mr([t, r + s, n + a, i], "hsv"), {
          forceEmit: !1,
          last: !1
        })
      }
      onKeyUp_(e) {
        const t = Dr(!1),
          r = Gt(t, Vt(e)),
          n = Gt(t, jt(e));
        0 === r && 0 === n || this.value.setRawValue(this.value.rawValue, {
          forceEmit: !0,
          last: !0
        })
      }
    }
    class Rn {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.hPaletteC_ = new Tn(e, {
          value: this.value,
          viewProps: this.viewProps
        }), this.svPaletteC_ = new Pn(e, {
          value: this.value,
          viewProps: this.viewProps
        }), this.alphaIcs_ = t.supportsAlpha ? {
          palette: new vn(e, {
            value: this.value,
            viewProps: this.viewProps
          }),
          text: new Jt(e, {
            parser: It,
            baseStep: .1,
            props: M.fromObject({
              draggingScale: .01,
              formatter: Ot(2)
            }),
            value: C(0, {
              constraint: new Ze({
                min: 0,
                max: 1
              })
            }),
            viewProps: this.viewProps
          })
        } : null, this.alphaIcs_ && Ut({
          primary: this.value,
          secondary: this.alphaIcs_.text.value,
          forward: e => e.rawValue.getComponents()[3],
          backward: (e, t) => {
            const r = e.rawValue.getComponents();
            return r[3] = t.rawValue, new Mr(r, e.rawValue.mode)
          }
        }), this.textC_ = new wn(e, {
          colorType: t.colorType,
          parser: It,
          value: this.value,
          viewProps: this.viewProps
        }), this.view = new Rr(e, {
          alphaViews: this.alphaIcs_ ? {
            palette: this.alphaIcs_.palette.view,
            text: this.alphaIcs_.text.view
          } : null,
          hPaletteView: this.hPaletteC_.view,
          supportsAlpha: t.supportsAlpha,
          svPaletteView: this.svPaletteC_.view,
          textView: this.textC_.view,
          viewProps: this.viewProps
        })
      }
      get textController() {
        return this.textC_
      }
    }
    const In = f("colsw");
    class Bn {
      constructor(e, t) {
        this.onValueChange_ = this.onValueChange_.bind(this), t.value.emitter.on("change", this
            .onValueChange_), this.value = t.value, this.element = e.createElement("div"), this
          .element.classList.add(In()), t.viewProps.bindClassModifiers(this.element);
        const r = e.createElement("div");
        r.classList.add(In("sw")), this.element.appendChild(r), this.swatchElem_ = r;
        const n = e.createElement("button");
        n.classList.add(In("b")), t.viewProps.bindDisabled(n), this.element.appendChild(n), this
          .buttonElement = n, this.update_()
      }
      update_() {
        const e = this.value.rawValue;
        this.swatchElem_.style.backgroundColor = on(e)
      }
      onValueChange_() {
        this.update_()
      }
    }
    class Dn {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.view = new Bn(e, {
          value: this.value,
          viewProps: this.viewProps
        })
      }
    }
    class On {
      constructor(e, t) {
        this.onButtonBlur_ = this.onButtonBlur_.bind(this), this.onButtonClick_ = this
          .onButtonClick_.bind(this), this.onPopupChildBlur_ = this.onPopupChildBlur_.bind(this),
          this.onPopupChildKeydown_ = this.onPopupChildKeydown_.bind(this), this.value = t.value,
          this.viewProps = t.viewProps, this.foldable_ = ne.create(t.expanded), this.swatchC_ =
          new Dn(e, {
            value: this.value,
            viewProps: this.viewProps
          });
        const r = this.swatchC_.view.buttonElement;
        r.addEventListener("blur", this.onButtonBlur_), r.addEventListener("click", this
            .onButtonClick_), this.textC_ = new dt(e, {
            parser: t.parser,
            props: M.fromObject({
              formatter: t.formatter
            }),
            value: this.value,
            viewProps: this.viewProps
          }), this.view = new yr(e, {
            foldable: this.foldable_,
            pickerLayout: t.pickerLayout
          }), this.view.swatchElement.appendChild(this.swatchC_.view.element), this.view
          .textElement.appendChild(this.textC_.view.element), this.popC_ = "popup" === t
          .pickerLayout ? new lt(e, {
            viewProps: this.viewProps
          }) : null;
        const n = new Rn(e, {
          colorType: t.colorType,
          supportsAlpha: t.supportsAlpha,
          value: this.value,
          viewProps: this.viewProps
        });
        n.view.allFocusableElements.forEach((e => {
          e.addEventListener("blur", this.onPopupChildBlur_), e.addEventListener("keydown",
            this.onPopupChildKeydown_)
        })), this.pickerC_ = n, this.popC_ ? (this.view.element.appendChild(this.popC_.view
          .element), this.popC_.view.element.appendChild(n.view.element), Ut({
          primary: this.foldable_.value("expanded"),
          secondary: this.popC_.shows,
          forward: e => e.rawValue,
          backward: (e, t) => t.rawValue
        })) : this.view.pickerElement && (this.view.pickerElement.appendChild(this.pickerC_.view
          .element), oe(this.foldable_, this.view.pickerElement))
      }
      get textController() {
        return this.textC_
      }
      onButtonBlur_(e) {
        if (!this.popC_) return;
        const t = this.view.element,
          r = e.relatedTarget;
        r && t.contains(r) || (this.popC_.shows.rawValue = !1)
      }
      onButtonClick_() {
        this.foldable_.set("expanded", !this.foldable_.get("expanded")), this.foldable_.get(
          "expanded") && this.pickerC_.view.allFocusableElements[0].focus()
      }
      onPopupChildBlur_(e) {
        if (!this.popC_) return;
        const t = this.popC_.view.element,
          r = Y(e);
        r && t.contains(r) || r && r === this.swatchC_.view.buttonElement && !z(t
          .ownerDocument) || (this.popC_.shows.rawValue = !1)
      }
      onPopupChildKeydown_(e) {
        this.popC_ ? "Escape" === e.key && (this.popC_.shows.rawValue = !1) : this.view
          .pickerElement && "Escape" === e.key && this.swatchC_.view.buttonElement.focus()
      }
    }

    function Ln(e) {
      return Ar(e.getComponents("rgb")).reduce(((e, t) => e << 8 | 255 & Math.floor(t)), 0)
    }

    function kn(e) {
      return e.getComponents("rgb").reduce(((e, t, r) => e << 8 | 255 & Math.floor(3 === r ? 255 *
        t : t)), 0) >>> 0
    }

    function Nn(e) {
      return "number" != typeof e ? Mr.black() : new Mr([(t = e) >> 16 & 255, t >> 8 & 255, 255 &
        t], "rgb");
      var t
    }

    function Fn(e) {
      return "number" != typeof e ? Mr.black() : new Mr([(t = e) >> 24 & 255, t >> 16 & 255, t >>
        8 & 255, Qt(255 & t, 0, 255, 0, 1)
      ], "rgb");
      var t
    }

    function Un(e) {
      var t;
      return !(!(null == e ? void 0 : e.alpha) && !(null === (t = null == e ? void 0 : e.color) ||
        void 0 === t ? void 0 : t.alpha))
    }

    function Gn(e) {
      return e ? e => on(e, "0x") : e => nn(e, "0x")
    }
    const jn = {
      id: "input-color-number",
      type: "input",
      accept: (e, t) => {
        if ("number" != typeof e) return null;
        if (! function(e) {
            return "color" in e || "view" in e && "color" === e.view
          }(t)) return null;
        const r = Br(t);
        return r ? {
          initialValue: e,
          params: r
        } : null
      },
      binding: {
        reader: e => Un(e.params) ? Fn : Nn,
        equals: Mr.equals,
        writer: e => function(e) {
          const t = e ? kn : Ln;
          return (e, r) => {
            or(e, t(r))
          }
        }(Un(e.params))
      },
      controller: e => {
        const t = Un(e.params),
          r = "expanded" in e.params ? e.params.expanded : void 0,
          n = "picker" in e.params ? e.params.picker : void 0;
        return new On(e.document, {
          colorType: "int",
          expanded: null != r && r,
          formatter: Gn(t),
          parser: tn("int"),
          pickerLayout: null != n ? n : "popup",
          supportsAlpha: t,
          value: e.value,
          viewProps: e.viewProps
        })
      }
    };

    function Vn(e) {
      return t => function(e, t) {
        return Mr.isColorObject(e) ? Mr.fromObject(e, t) : Mr.black(t)
      }(t, e)
    }

    function zn(e, t) {
      return r => e ? pn(r, t) : un(r, t)
    }
    const Hn = {
        id: "input-color-object",
        type: "input",
        accept: (e, t) => {
          if (!Mr.isColorObject(e)) return null;
          const r = Br(t);
          return r ? {
            initialValue: e,
            params: r
          } : null
        },
        binding: {
          reader: e => Vn(Or(e.params)),
          equals: Mr.equals,
          writer: e => {
            return n = e.initialValue, t = Mr.isRgbaColorObject(n), r = Or(e.params), (e, n) => {
              t ? function(e, t, r) {
                const n = t.toRgbaObject(r);
                e.writeProperty("r", n.r), e.writeProperty("g", n.g), e.writeProperty("b", n
                  .b), e.writeProperty("a", n.a)
              }(e, n, r) : function(e, t, r) {
                const n = t.toRgbaObject(r);
                e.writeProperty("r", n.r), e.writeProperty("g", n.g), e.writeProperty("b", n
                  .b)
              }(e, n, r)
            };
            var t, r, n
          }
        },
        controller: e => {
          var t;
          const r = Mr.isRgbaColorObject(e.initialValue),
            n = "expanded" in e.params ? e.params.expanded : void 0,
            i = "picker" in e.params ? e.params.picker : void 0,
            o = null !== (t = Or(e.params)) && void 0 !== t ? t : "int";
          return new On(e.document, {
            colorType: o,
            expanded: null != n && n,
            formatter: zn(r, o),
            parser: tn(o),
            pickerLayout: null != i ? i : "popup",
            supportsAlpha: r,
            value: e.value,
            viewProps: e.viewProps
          })
        }
      },
      Wn = {
        id: "input-color-string",
        type: "input",
        accept: (e, t) => {
          if ("string" != typeof e) return null;
          if ("view" in t && "text" === t.view) return null;
          const r = Zr(e, Or(t));
          if (!r) return null;
          if (!_n(r)) return null;
          const n = Br(t);
          return n ? {
            initialValue: e,
            params: n
          } : null
        },
        binding: {
          reader: e => {
            var t;
            return function(e) {
              const t = en[e];
              return r => {
                if ("string" != typeof r) return Mr.black(e);
                const n = t.reduce(((e, t) => e || t(r)), null);
                return null != n ? n : Mr.black(e)
              }
            }(null !== (t = Or(e.params)) && void 0 !== t ? t : "int")
          },
          equals: Mr.equals,
          writer: e => {
            const t = Zr(e.initialValue, Or(e.params));
            if (!t) throw d.shouldNeverHappen();
            const r = function(e) {
              const t = _n(e);
              return t ? (e, r) => {
                or(e, t(r))
              } : null
            }(t);
            if (!r) throw d.notBindable();
            return r
          }
        },
        controller: e => {
          const t = Zr(e.initialValue, Or(e.params));
          if (!t) throw d.shouldNeverHappen();
          const r = _n(t);
          if (!r) throw d.shouldNeverHappen();
          const n = "expanded" in e.params ? e.params.expanded : void 0,
            i = "picker" in e.params ? e.params.picker : void 0;
          return new On(e.document, {
            colorType: t.type,
            expanded: null != n && n,
            formatter: r,
            parser: tn(t.type),
            pickerLayout: null != i ? i : "popup",
            supportsAlpha: t.alpha,
            value: e.value,
            viewProps: e.viewProps
          })
        }
      };
    class Qn {
      constructor(e) {
        this.components = e.components, this.asm_ = e.assembly
      }
      constrain(e) {
        const t = this.asm_.toComponents(e).map(((e, t) => {
          var r, n;
          return null !== (n = null === (r = this.components[t]) || void 0 === r ? void 0 :
            r.constrain(e)) && void 0 !== n ? n : e
        }));
        return this.asm_.fromComponents(t)
      }
    }
    const qn = f("pndtxt");
    class Xn {
      constructor(e, t) {
        this.textViews = t.textViews, this.element = e.createElement("div"), this.element
          .classList.add(qn()), this.textViews.forEach((t => {
            const r = e.createElement("div");
            r.classList.add(qn("a")), r.appendChild(t.element), this.element.appendChild(r)
          }))
      }
    }
    class Kn {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.acs_ = t.axes.map(((r, n) =>
          function(e, t, r) {
            return new Jt(e, {
              arrayPosition: 0 === r ? "fst" : r === t.axes.length - 1 ? "lst" : "mid",
              baseStep: t.axes[r].baseStep,
              parser: t.parser,
              props: t.axes[r].textProps,
              value: C(0, {
                constraint: t.axes[r].constraint
              }),
              viewProps: t.viewProps
            })
          }(e, t, n))), this.acs_.forEach(((e, r) => {
          Ut({
            primary: this.value,
            secondary: e.value,
            forward: e => t.assembly.toComponents(e.rawValue)[r],
            backward: (e, n) => {
              const i = t.assembly.toComponents(e.rawValue);
              return i[r] = n.rawValue, t.assembly.fromComponents(i)
            }
          })
        })), this.view = new Xn(e, {
          textViews: this.acs_.map((e => e.view))
        })
      }
    }

    function Yn(e, t) {
      return "step" in e && !a(e.step) ? new rt(e.step, t) : null
    }

    function $n(e) {
      return a(e.max) || a(e.min) ? a(e.max) && a(e.min) ? null : new tt({
        max: e.max,
        min: e.min
      }) : new Ze({
        max: e.max,
        min: e.min
      })
    }
    const Jn = {
      id: "input-number",
      type: "input",
      accept: (e, t) => {
        if ("number" != typeof e) return null;
        const r = I,
          n = B(t, {
            format: r.optional.function,
            max: r.optional.number,
            min: r.optional.number,
            options: r.optional.custom(sr),
            step: r.optional.number
          });
        return n ? {
          initialValue: e,
          params: n
        } : null
      },
      binding: {
        reader: e => Bt,
        constraint: e => function(e, t) {
          const r = [],
            n = Yn(e, t);
          n && r.push(n);
          const i = $n(e);
          i && r.push(i);
          const o = ur(e.options);
          return o && r.push(o), new $e(r)
        }(e.params, e.initialValue),
        writer: e => or
      },
      controller: e => {
        var t;
        const r = e.value,
          n = e.constraint,
          i = n && Je(n, et);
        if (i) return new ot(e.document, {
          props: new M({
            options: i.values.value("options")
          }),
          value: r,
          viewProps: e.viewProps
        });
        const o = null !== (t = "format" in e.params ? e.params.format : void 0) && void 0 !==
          t ? t : Ot(dr(n, r.rawValue)),
          s = n && Je(n, Ze);
        return s ? new ir(e.document, {
          baseStep: pr(n),
          parser: It,
          sliderProps: new M({
            maxValue: s.values.value("max"),
            minValue: s.values.value("min")
          }),
          textProps: M.fromObject({
            draggingScale: hr(n, r.rawValue),
            formatter: o
          }),
          value: r,
          viewProps: e.viewProps
        }) : new Jt(e.document, {
          baseStep: pr(n),
          parser: It,
          props: M.fromObject({
            draggingScale: hr(n, r.rawValue),
            formatter: o
          }),
          value: r,
          viewProps: e.viewProps
        })
      }
    };
    class Zn {
      constructor(e = 0, t = 0) {
        this.x = e, this.y = t
      }
      getComponents() {
        return [this.x, this.y]
      }
      static isObject(e) {
        if (a(e)) return !1;
        const t = e.x,
          r = e.y;
        return "number" == typeof t && "number" == typeof r
      }
      static equals(e, t) {
        return e.x === t.x && e.y === t.y
      }
      toObject() {
        return {
          x: this.x,
          y: this.y
        }
      }
    }
    const ei = {
        toComponents: e => e.getComponents(),
        fromComponents: e => new Zn(...e)
      },
      ti = f("p2d");
    class ri {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(ti()), t.viewProps
          .bindClassModifiers(this.element), v(t.expanded, b(this.element, ti(void 0,
            "expanded")));
        const r = e.createElement("div");
        r.classList.add(ti("h")), this.element.appendChild(r);
        const n = e.createElement("button");
        n.classList.add(ti("b")), n.appendChild(Q(e, "p2dpad")), t.viewProps.bindDisabled(n), r
          .appendChild(n), this.buttonElement = n;
        const i = e.createElement("div");
        if (i.classList.add(ti("t")), r.appendChild(i), this.textElement = i, "inline" === t
          .pickerLayout) {
          const t = e.createElement("div");
          t.classList.add(ti("p")), this.element.appendChild(t), this.pickerElement = t
        } else this.pickerElement = null
      }
    }
    const ni = f("p2dp");
    class ii {
      constructor(e, t) {
        this.onFoldableChange_ = this.onFoldableChange_.bind(this), this.onValueChange_ = this
          .onValueChange_.bind(this), this.invertsY_ = t.invertsY, this.maxValue_ = t.maxValue,
          this.element = e.createElement("div"), this.element.classList.add(ni()), "popup" === t
          .layout && this.element.classList.add(ni(void 0, "p")), t.viewProps.bindClassModifiers(
            this.element);
        const r = e.createElement("div");
        r.classList.add(ni("p")), t.viewProps.bindTabIndex(r), this.element.appendChild(r), this
          .padElement = r;
        const n = e.createElementNS(j, "svg");
        n.classList.add(ni("g")), this.padElement.appendChild(n), this.svgElem_ = n;
        const i = e.createElementNS(j, "line");
        i.classList.add(ni("ax")), i.setAttributeNS(null, "x1", "0"), i.setAttributeNS(null, "y1",
            "50%"), i.setAttributeNS(null, "x2", "100%"), i.setAttributeNS(null, "y2", "50%"),
          this.svgElem_.appendChild(i);
        const o = e.createElementNS(j, "line");
        o.classList.add(ni("ax")), o.setAttributeNS(null, "x1", "50%"), o.setAttributeNS(null,
            "y1", "0"), o.setAttributeNS(null, "x2", "50%"), o.setAttributeNS(null, "y2", "100%"),
          this.svgElem_.appendChild(o);
        const s = e.createElementNS(j, "line");
        s.classList.add(ni("l")), s.setAttributeNS(null, "x1", "50%"), s.setAttributeNS(null,
          "y1", "50%"), this.svgElem_.appendChild(s), this.lineElem_ = s;
        const a = e.createElement("div");
        a.classList.add(ni("m")), this.padElement.appendChild(a), this.markerElem_ = a, t.value
          .emitter.on("change", this.onValueChange_), this.value = t.value, this.update_()
      }
      get allFocusableElements() {
        return [this.padElement]
      }
      update_() {
        const [e, t] = this.value.rawValue.getComponents(), r = this.maxValue_, n = Qt(e, -r, +r,
          0, 100), i = Qt(t, -r, +r, 0, 100), o = this.invertsY_ ? 100 - i : i;
        this.lineElem_.setAttributeNS(null, "x2", `${n}%`), this.lineElem_.setAttributeNS(null,
            "y2", `${o}%`), this.markerElem_.style.left = `${n}%`, this.markerElem_.style.top =
          `${o}%`
      }
      onValueChange_() {
        this.update_()
      }
      onFoldableChange_() {
        this.update_()
      }
    }

    function oi(e, t, r) {
      return [Gt(t[0], Vt(e)), Gt(t[1], jt(e)) * (r ? 1 : -1)]
    }
    class si {
      constructor(e, t) {
        this.onPadKeyDown_ = this.onPadKeyDown_.bind(this), this.onPadKeyUp_ = this.onPadKeyUp_
          .bind(this), this.onPointerDown_ = this.onPointerDown_.bind(this), this.onPointerMove_ =
          this.onPointerMove_.bind(this), this.onPointerUp_ = this.onPointerUp_.bind(this), this
          .value = t.value, this.viewProps = t.viewProps, this.baseSteps_ = t.baseSteps, this
          .maxValue_ = t.maxValue, this.invertsY_ = t.invertsY, this.view = new ii(e, {
            invertsY: this.invertsY_,
            layout: t.layout,
            maxValue: this.maxValue_,
            value: this.value,
            viewProps: this.viewProps
          }), this.ptHandler_ = new Wt(this.view.padElement), this.ptHandler_.emitter.on("down",
            this.onPointerDown_), this.ptHandler_.emitter.on("move", this.onPointerMove_), this
          .ptHandler_.emitter.on("up", this.onPointerUp_), this.view.padElement.addEventListener(
            "keydown", this.onPadKeyDown_), this.view.padElement.addEventListener("keyup", this
            .onPadKeyUp_)
      }
      handlePointerEvent_(e, t) {
        if (!e.point) return;
        const r = this.maxValue_,
          n = Qt(e.point.x, 0, e.bounds.width, -r, +r),
          i = Qt(this.invertsY_ ? e.bounds.height - e.point.y : e.point.y, 0, e.bounds.height, -r,
            +r);
        this.value.setRawValue(new Zn(n, i), t)
      }
      onPointerDown_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerMove_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !1,
          last: !1
        })
      }
      onPointerUp_(e) {
        this.handlePointerEvent_(e.data, {
          forceEmit: !0,
          last: !0
        })
      }
      onPadKeyDown_(e) {
        zt(e.key) && e.preventDefault();
        const [t, r] = oi(e, this.baseSteps_, this.invertsY_);
        0 === t && 0 === r || this.value.setRawValue(new Zn(this.value.rawValue.x + t, this.value
          .rawValue.y + r), {
          forceEmit: !1,
          last: !1
        })
      }
      onPadKeyUp_(e) {
        const [t, r] = oi(e, this.baseSteps_, this.invertsY_);
        0 === t && 0 === r || this.value.setRawValue(this.value.rawValue, {
          forceEmit: !0,
          last: !0
        })
      }
    }
    class ai {
      constructor(e, t) {
        var r, n;
        this.onPopupChildBlur_ = this.onPopupChildBlur_.bind(this), this.onPopupChildKeydown_ =
          this.onPopupChildKeydown_.bind(this), this.onPadButtonBlur_ = this.onPadButtonBlur_
          .bind(this), this.onPadButtonClick_ = this.onPadButtonClick_.bind(this), this.value = t
          .value, this.viewProps = t.viewProps, this.foldable_ = ne.create(t.expanded), this
          .popC_ = "popup" === t.pickerLayout ? new lt(e, {
            viewProps: this.viewProps
          }) : null;
        const i = new si(e, {
          baseSteps: [t.axes[0].baseStep, t.axes[1].baseStep],
          invertsY: t.invertsY,
          layout: t.pickerLayout,
          maxValue: t.maxValue,
          value: this.value,
          viewProps: this.viewProps
        });
        i.view.allFocusableElements.forEach((e => {
            e.addEventListener("blur", this.onPopupChildBlur_), e.addEventListener("keydown",
              this.onPopupChildKeydown_)
          })), this.pickerC_ = i, this.textC_ = new Kn(e, {
            assembly: ei,
            axes: t.axes,
            parser: t.parser,
            value: this.value,
            viewProps: this.viewProps
          }), this.view = new ri(e, {
            expanded: this.foldable_.value("expanded"),
            pickerLayout: t.pickerLayout,
            viewProps: this.viewProps
          }), this.view.textElement.appendChild(this.textC_.view.element), null === (r = this.view
            .buttonElement) || void 0 === r || r.addEventListener("blur", this.onPadButtonBlur_),
          null === (n = this.view.buttonElement) || void 0 === n || n.addEventListener("click",
            this.onPadButtonClick_), this.popC_ ? (this.view.element.appendChild(this.popC_.view
            .element), this.popC_.view.element.appendChild(this.pickerC_.view.element), Ut({
            primary: this.foldable_.value("expanded"),
            secondary: this.popC_.shows,
            forward: e => e.rawValue,
            backward: (e, t) => t.rawValue
          })) : this.view.pickerElement && (this.view.pickerElement.appendChild(this.pickerC_.view
            .element), oe(this.foldable_, this.view.pickerElement))
      }
      onPadButtonBlur_(e) {
        if (!this.popC_) return;
        const t = this.view.element,
          r = e.relatedTarget;
        r && t.contains(r) || (this.popC_.shows.rawValue = !1)
      }
      onPadButtonClick_() {
        this.foldable_.set("expanded", !this.foldable_.get("expanded")), this.foldable_.get(
          "expanded") && this.pickerC_.view.allFocusableElements[0].focus()
      }
      onPopupChildBlur_(e) {
        if (!this.popC_) return;
        const t = this.popC_.view.element,
          r = Y(e);
        r && t.contains(r) || r && r === this.view.buttonElement && !z(t.ownerDocument) || (this
          .popC_.shows.rawValue = !1)
      }
      onPopupChildKeydown_(e) {
        this.popC_ ? "Escape" === e.key && (this.popC_.shows.rawValue = !1) : this.view
          .pickerElement && "Escape" === e.key && this.view.buttonElement.focus()
      }
    }
    class li {
      constructor(e = 0, t = 0, r = 0) {
        this.x = e, this.y = t, this.z = r
      }
      getComponents() {
        return [this.x, this.y, this.z]
      }
      static isObject(e) {
        if (a(e)) return !1;
        const t = e.x,
          r = e.y,
          n = e.z;
        return "number" == typeof t && "number" == typeof r && "number" == typeof n
      }
      static equals(e, t) {
        return e.x === t.x && e.y === t.y && e.z === t.z
      }
      toObject() {
        return {
          x: this.x,
          y: this.y,
          z: this.z
        }
      }
    }
    const ci = {
      toComponents: e => e.getComponents(),
      fromComponents: e => new li(...e)
    };

    function ui(e) {
      return li.isObject(e) ? new li(e.x, e.y, e.z) : new li
    }

    function di(e, t) {
      e.writeProperty("x", t.x), e.writeProperty("y", t.y), e.writeProperty("z", t.z)
    }

    function pi(e, t) {
      return {
        baseStep: pr(t),
        constraint: t,
        textProps: M.fromObject({
          draggingScale: hr(t, e),
          formatter: Ot(dr(t, e))
        })
      }
    }
    const hi = {
      id: "input-point3d",
      type: "input",
      accept: (e, t) => {
        if (!li.isObject(e)) return null;
        const r = I,
          n = B(t, {
            x: r.optional.custom(lr),
            y: r.optional.custom(lr),
            z: r.optional.custom(lr)
          });
        return n ? {
          initialValue: e,
          params: n
        } : null
      },
      binding: {
        reader: e => ui,
        constraint: e => {
          return t = e.params, r = e.initialValue, new Qn({
            assembly: ci,
            components: [Ui("x" in t ? t.x : void 0, r.x), Ui("y" in t ? t.y : void 0, r.y),
              Ui("z" in t ? t.z : void 0, r.z)
            ]
          });
          var t, r
        },
        equals: li.equals,
        writer: e => di
      },
      controller: e => {
        const t = e.value,
          r = e.constraint;
        if (!(r instanceof Qn)) throw d.shouldNeverHappen();
        return new Kn(e.document, {
          assembly: ci,
          axes: [pi(t.rawValue.x, r.components[0]), pi(t.rawValue.y, r.components[1]), pi(t
            .rawValue.z, r.components[2])],
          parser: It,
          value: t,
          viewProps: e.viewProps
        })
      }
    };
    class mi {
      constructor(e = 0, t = 0, r = 0, n = 0) {
        this.x = e, this.y = t, this.z = r, this.w = n
      }
      getComponents() {
        return [this.x, this.y, this.z, this.w]
      }
      static isObject(e) {
        if (a(e)) return !1;
        const t = e.x,
          r = e.y,
          n = e.z,
          i = e.w;
        return "number" == typeof t && "number" == typeof r && "number" == typeof n && "number" ==
          typeof i
      }
      static equals(e, t) {
        return e.x === t.x && e.y === t.y && e.z === t.z && e.w === t.w
      }
      toObject() {
        return {
          x: this.x,
          y: this.y,
          z: this.z,
          w: this.w
        }
      }
    }
    const _i = {
      toComponents: e => e.getComponents(),
      fromComponents: e => new mi(...e)
    };

    function fi(e) {
      return mi.isObject(e) ? new mi(e.x, e.y, e.z, e.w) : new mi
    }

    function gi(e, t) {
      e.writeProperty("x", t.x), e.writeProperty("y", t.y), e.writeProperty("z", t.z), e
        .writeProperty("w", t.w)
    }
    const vi = {
      id: "input-point4d",
      type: "input",
      accept: (e, t) => {
        if (!mi.isObject(e)) return null;
        const r = I,
          n = B(t, {
            x: r.optional.custom(lr),
            y: r.optional.custom(lr),
            z: r.optional.custom(lr),
            w: r.optional.custom(lr)
          });
        return n ? {
          initialValue: e,
          params: n
        } : null
      },
      binding: {
        reader: e => fi,
        constraint: e => {
          return t = e.params, r = e.initialValue, new Qn({
            assembly: _i,
            components: [Ui("x" in t ? t.x : void 0, r.x), Ui("y" in t ? t.y : void 0, r.y),
              Ui("z" in t ? t.z : void 0, r.z), Ui("w" in t ? t.w : void 0, r.w)
            ]
          });
          var t, r
        },
        equals: mi.equals,
        writer: e => gi
      },
      controller: e => {
        const t = e.value,
          r = e.constraint;
        if (!(r instanceof Qn)) throw d.shouldNeverHappen();
        return new Kn(e.document, {
          assembly: _i,
          axes: t.rawValue.getComponents().map(((e, t) => {
            return n = e, {
              baseStep: pr(i = r.components[t]),
              constraint: i,
              textProps: M.fromObject({
                draggingScale: hr(i, n),
                formatter: Ot(dr(i, n))
              })
            };
            var n, i
          })),
          parser: It,
          value: t,
          viewProps: e.viewProps
        })
      }
    };
    const yi = {
        id: "input-string",
        type: "input",
        accept: (e, t) => {
          if ("string" != typeof e) return null;
          const r = B(t, {
            options: I.optional.custom(sr)
          });
          return r ? {
            initialValue: e,
            params: r
          } : null
        },
        binding: {
          reader: e => Nt,
          constraint: e => function(e) {
            const t = [],
              r = ur(e.options);
            return r && t.push(r), new $e(t)
          }(e.params),
          writer: e => or
        },
        controller: e => {
          const t = e.document,
            r = e.value,
            n = e.constraint,
            i = n && Je(n, et);
          return i ? new ot(t, {
            props: new M({
              options: i.values.value("options")
            }),
            value: r,
            viewProps: e.viewProps
          }) : new dt(t, {
            parser: e => e,
            props: M.fromObject({
              formatter: Ft
            }),
            value: r,
            viewProps: e.viewProps
          })
        }
      },
      bi = {
        defaultInterval: 200,
        defaultLineCount: 3
      },
      Ai = f("mll");
    class xi {
      constructor(e, t) {
        this.onValueUpdate_ = this.onValueUpdate_.bind(this), this.formatter_ = t.formatter, this
          .element = e.createElement("div"), this.element.classList.add(Ai()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("textarea");
        r.classList.add(Ai("i")), r.style.height = `calc(var(--bld-us) * ${t.lineCount})`, r
          .readOnly = !0, t.viewProps.bindDisabled(r), this.element.appendChild(r), this
          .textareaElem_ = r, t.value.emitter.on("change", this.onValueUpdate_), this.value = t
          .value, this.update_()
      }
      update_() {
        const e = this.textareaElem_,
          t = e.scrollTop === e.scrollHeight - e.clientHeight,
          r = [];
        this.value.rawValue.forEach((e => {
          void 0 !== e && r.push(this.formatter_(e))
        })), e.textContent = r.join("\n"), t && (e.scrollTop = e.scrollHeight)
      }
      onValueUpdate_() {
        this.update_()
      }
    }
    class wi {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.view = new xi(e, {
          formatter: t.formatter,
          lineCount: t.lineCount,
          value: this.value,
          viewProps: this.viewProps
        })
      }
    }
    const Si = f("sgl");
    class Ei {
      constructor(e, t) {
        this.onValueUpdate_ = this.onValueUpdate_.bind(this), this.formatter_ = t.formatter, this
          .element = e.createElement("div"), this.element.classList.add(Si()), t.viewProps
          .bindClassModifiers(this.element);
        const r = e.createElement("input");
        r.classList.add(Si("i")), r.readOnly = !0, r.type = "text", t.viewProps.bindDisabled(r),
          this.element.appendChild(r), this.inputElement = r, t.value.emitter.on("change", this
            .onValueUpdate_), this.value = t.value, this.update_()
      }
      update_() {
        const e = this.value.rawValue,
          t = e[e.length - 1];
        this.inputElement.value = void 0 !== t ? this.formatter_(t) : ""
      }
      onValueUpdate_() {
        this.update_()
      }
    }
    class Ti {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.view = new Ei(e, {
          formatter: t.formatter,
          value: this.value,
          viewProps: this.viewProps
        })
      }
    }
    const Ci = {
        id: "monitor-bool",
        type: "monitor",
        accept: (e, t) => {
          if ("boolean" != typeof e) return null;
          const r = B(t, {
            lineCount: I.optional.number
          });
          return r ? {
            initialValue: e,
            params: r
          } : null
        },
        binding: {
          reader: e => pt
        },
        controller: e => {
          var t;
          return 1 === e.value.rawValue.length ? new Ti(e.document, {
            formatter: ht,
            value: e.value,
            viewProps: e.viewProps
          }) : new wi(e.document, {
            formatter: ht,
            lineCount: null !== (t = e.params.lineCount) && void 0 !== t ? t : bi
              .defaultLineCount,
            value: e.value,
            viewProps: e.viewProps
          })
        }
      },
      Mi = f("grl");
    class Pi {
      constructor(e, t) {
        this.onCursorChange_ = this.onCursorChange_.bind(this), this.onValueUpdate_ = this
          .onValueUpdate_.bind(this), this.element = e.createElement("div"), this.element
          .classList.add(Mi()), t.viewProps.bindClassModifiers(this.element), this.formatter_ = t
          .formatter, this.props_ = t.props, this.cursor_ = t.cursor, this.cursor_.emitter.on(
            "change", this.onCursorChange_);
        const r = e.createElementNS(j, "svg");
        r.classList.add(Mi("g")), r.style.height = `calc(var(--bld-us) * ${t.lineCount})`, this
          .element.appendChild(r), this.svgElem_ = r;
        const n = e.createElementNS(j, "polyline");
        this.svgElem_.appendChild(n), this.lineElem_ = n;
        const i = e.createElement("div");
        i.classList.add(Mi("t"), f("tt")()), this.element.appendChild(i), this.tooltipElem_ = i, t
          .value.emitter.on("change", this.onValueUpdate_), this.value = t.value, this.update_()
      }
      get graphElement() {
        return this.svgElem_
      }
      update_() {
        const e = this.svgElem_.getBoundingClientRect(),
          t = this.value.rawValue.length - 1,
          r = this.props_.get("minValue"),
          n = this.props_.get("maxValue"),
          i = [];
        this.value.rawValue.forEach(((o, s) => {
          if (void 0 === o) return;
          const a = Qt(s, 0, t, 0, e.width),
            l = Qt(o, r, n, e.height, 0);
          i.push([a, l].join(","))
        })), this.lineElem_.setAttributeNS(null, "points", i.join(" "));
        const o = this.tooltipElem_,
          s = this.value.rawValue[this.cursor_.rawValue];
        if (void 0 === s) return void o.classList.remove(Mi("t", "a"));
        const a = Qt(this.cursor_.rawValue, 0, t, 0, e.width),
          l = Qt(s, r, n, e.height, 0);
        o.style.left = `${a}px`, o.style.top = `${l}px`, o.textContent = `${this.formatter_(s)}`,
          o.classList.contains(Mi("t", "a")) || (o.classList.add(Mi("t", "a"), Mi("t", "in")), V(
            o), o.classList.remove(Mi("t", "in")))
      }
      onValueUpdate_() {
        this.update_()
      }
      onCursorChange_() {
        this.update_()
      }
    }
    class Ri {
      constructor(e, t) {
        if (this.onGraphMouseMove_ = this.onGraphMouseMove_.bind(this), this.onGraphMouseLeave_ =
          this.onGraphMouseLeave_.bind(this), this.onGraphPointerDown_ = this.onGraphPointerDown_
          .bind(this), this.onGraphPointerMove_ = this.onGraphPointerMove_.bind(this), this
          .onGraphPointerUp_ = this.onGraphPointerUp_.bind(this), this.props_ = t.props, this
          .value = t.value, this.viewProps = t.viewProps, this.cursor_ = C(-1), this.view =
          new Pi(e, {
            cursor: this.cursor_,
            formatter: t.formatter,
            lineCount: t.lineCount,
            props: this.props_,
            value: this.value,
            viewProps: this.viewProps
          }), z(e)) {
          const e = new Wt(this.view.element);
          e.emitter.on("down", this.onGraphPointerDown_), e.emitter.on("move", this
            .onGraphPointerMove_), e.emitter.on("up", this.onGraphPointerUp_)
        } else this.view.element.addEventListener("mousemove", this.onGraphMouseMove_), this.view
          .element.addEventListener("mouseleave", this.onGraphMouseLeave_)
      }
      onGraphMouseLeave_() {
        this.cursor_.rawValue = -1
      }
      onGraphMouseMove_(e) {
        const t = this.view.element.getBoundingClientRect();
        this.cursor_.rawValue = Math.floor(Qt(e.offsetX, 0, t.width, 0, this.value.rawValue
          .length))
      }
      onGraphPointerDown_(e) {
        this.onGraphPointerMove_(e)
      }
      onGraphPointerMove_(e) {
        e.data.point ? this.cursor_.rawValue = Math.floor(Qt(e.data.point.x, 0, e.data.bounds
          .width, 0, this.value.rawValue.length)) : this.cursor_.rawValue = -1
      }
      onGraphPointerUp_() {
        this.cursor_.rawValue = -1
      }
    }

    function Ii(e) {
      return "format" in e && !a(e.format) ? e.format : Ot(2)
    }

    function Bi(e) {
      return "view" in e && "graph" === e.view
    }
    const Di = {
        id: "monitor-number",
        type: "monitor",
        accept: (e, t) => {
          if ("number" != typeof e) return null;
          const r = I,
            n = B(t, {
              format: r.optional.function,
              lineCount: r.optional.number,
              max: r.optional.number,
              min: r.optional.number,
              view: r.optional.string
            });
          return n ? {
            initialValue: e,
            params: n
          } : null
        },
        binding: {
          defaultBufferSize: e => Bi(e) ? 64 : 1,
          reader: e => Bt
        },
        controller: e => Bi(e.params) ? function(e) {
          var t, r, n;
          return new Ri(e.document, {
            formatter: Ii(e.params),
            lineCount: null !== (t = e.params.lineCount) && void 0 !== t ? t : bi
              .defaultLineCount,
            props: M.fromObject({
              maxValue: null !== (r = "max" in e.params ? e.params.max : null) &&
                void 0 !== r ? r : 100,
              minValue: null !== (n = "min" in e.params ? e.params.min : null) &&
                void 0 !== n ? n : 0
            }),
            value: e.value,
            viewProps: e.viewProps
          })
        }(e) : function(e) {
          var t;
          return 1 === e.value.rawValue.length ? new Ti(e.document, {
            formatter: Ii(e.params),
            value: e.value,
            viewProps: e.viewProps
          }) : new wi(e.document, {
            formatter: Ii(e.params),
            lineCount: null !== (t = e.params.lineCount) && void 0 !== t ? t : bi
              .defaultLineCount,
            value: e.value,
            viewProps: e.viewProps
          })
        }(e)
      },
      Oi = {
        id: "monitor-string",
        type: "monitor",
        accept: (e, t) => {
          if ("string" != typeof e) return null;
          const r = I,
            n = B(t, {
              lineCount: r.optional.number,
              multiline: r.optional.boolean
            });
          return n ? {
            initialValue: e,
            params: n
          } : null
        },
        binding: {
          reader: e => Nt
        },
        controller: e => {
          var t;
          const r = e.value;
          return r.rawValue.length > 1 || "multiline" in e.params && e.params.multiline ? new wi(e
            .document, {
              formatter: Ft,
              lineCount: null !== (t = e.params.lineCount) && void 0 !== t ? t : bi
                .defaultLineCount,
              value: r,
              viewProps: e.viewProps
            }) : new Ti(e.document, {
            formatter: Ft,
            value: r,
            viewProps: e.viewProps
          })
        }
      };

    function Li(e, t) {
      return 0 === t ? new He : new We(e, null != t ? t : bi.defaultInterval)
    }
    class ki {
      constructor() {
        this.pluginsMap_ = {
          blades: [],
          inputs: [],
          monitors: []
        }
      }
      getAll() {
        return [...this.pluginsMap_.blades, ...this.pluginsMap_.inputs, ...this.pluginsMap_
          .monitors
        ]
      }
      register(e) {
        "blade" === e.type ? this.pluginsMap_.blades.unshift(e) : "input" === e.type ? this
          .pluginsMap_.inputs.unshift(e) : "monitor" === e.type && this.pluginsMap_.monitors
          .unshift(e)
      }
      createInput(e, t, r) {
        if (a(t.read())) throw new d({
          context: {
            key: t.key
          },
          type: "nomatchingcontroller"
        });
        const n = this.pluginsMap_.inputs.reduce(((n, i) => null != n ? n : function(e, t) {
          var r;
          const n = e.accept(t.target.read(), t.params);
          if (a(n)) return null;
          const i = I,
            o = {
              target: t.target,
              initialValue: n.initialValue,
              params: n.params
            },
            s = e.binding.reader(o),
            l = e.binding.constraint ? e.binding.constraint(o) : void 0,
            c = C(s(n.initialValue), {
              constraint: l,
              equals: e.binding.equals
            }),
            u = new Qe({
              reader: s,
              target: t.target,
              value: c,
              writer: e.binding.writer(o)
            }),
            d = i.optional.boolean(t.params.disabled).value,
            p = i.optional.boolean(t.params.hidden).value,
            h = e.controller({
              constraint: l,
              document: t.document,
              initialValue: n.initialValue,
              params: n.params,
              value: u.value,
              viewProps: N.create({
                disabled: d,
                hidden: p
              })
            });
          return new ce(t.document, {
            binding: u,
            blade: re(),
            props: M.fromObject({
              label: "label" in t.params ? null !== (r = i.optional.string(t.params
                .label).value) && void 0 !== r ? r : null : t.target.key
            }),
            valueController: h
          })
        }(i, {
          document: e,
          target: t,
          params: r
        })), null);
        if (n) return n;
        throw new d({
          context: {
            key: t.key
          },
          type: "nomatchingcontroller"
        })
      }
      createMonitor(e, t, r) {
        const n = this.pluginsMap_.monitors.reduce(((n, i) => null != n ? n : function(e, t) {
          var r, n, i;
          const o = I,
            s = e.accept(t.target.read(), t.params);
          if (a(s)) return null;
          const l = {
              target: t.target,
              initialValue: s.initialValue,
              params: s.params
            },
            c = e.binding.reader(l),
            u = null !== (n = null !== (r = o.optional.number(t.params.bufferSize).value) &&
              void 0 !== r ? r : e.binding.defaultBufferSize && e.binding.defaultBufferSize(
                s.params)) && void 0 !== n ? n : 1,
            d = o.optional.number(t.params.interval).value,
            p = new Ye({
              reader: c,
              target: t.target,
              ticker: Li(t.document, d),
              value: Xe(u)
            }),
            h = o.optional.boolean(t.params.disabled).value,
            m = o.optional.boolean(t.params.hidden).value,
            _ = e.controller({
              document: t.document,
              params: s.params,
              value: p.value,
              viewProps: N.create({
                disabled: h,
                hidden: m
              })
            });
          return new de(t.document, {
            binding: p,
            blade: re(),
            props: M.fromObject({
              label: "label" in t.params ? null !== (i = o.optional.string(t.params
                .label).value) && void 0 !== i ? i : null : t.target.key
            }),
            valueController: _
          })
        }(i, {
          document: e,
          params: r,
          target: t
        })), null);
        if (n) return n;
        throw new d({
          context: {
            key: t.key
          },
          type: "nomatchingcontroller"
        })
      }
      createBlade(e, t) {
        const r = this.pluginsMap_.blades.reduce(((r, n) => null != r ? r : function(e, t) {
          const r = e.accept(t.params);
          if (!r) return null;
          const n = I.optional.boolean(t.params.disabled).value,
            i = I.optional.boolean(t.params.hidden).value;
          return e.controller({
            blade: re(),
            document: t.document,
            params: Object.assign(Object.assign({}, r.params), {
              disabled: n,
              hidden: i
            }),
            viewProps: N.create({
              disabled: n,
              hidden: i
            })
          })
        }(n, {
          document: e,
          params: t
        })), null);
        if (!r) throw new d({
          type: "nomatchingview",
          context: {
            params: t
          }
        });
        return r
      }
      createBladeApi(e) {
        if (e instanceof ce) return new le(e);
        if (e instanceof de) return new ue(e);
        if (e instanceof xe) return new _e(e, this);
        const t = this.pluginsMap_.blades.reduce(((t, r) => null != t ? t : r.api({
          controller: e,
          pool: this
        })), null);
        if (!t) throw d.shouldNeverHappen();
        return t
      }
    }

    function Ni(e) {
      return Zn.isObject(e) ? new Zn(e.x, e.y) : new Zn
    }

    function Fi(e, t) {
      e.writeProperty("x", t.x), e.writeProperty("y", t.y)
    }

    function Ui(e, t) {
      if (!e) return;
      const r = [],
        n = Yn(e, t);
      n && r.push(n);
      const i = $n(e);
      return i && r.push(i), new $e(r)
    }

    function Gi(e, t) {
      const [r, n] = e ? function(e) {
        const t = Je(e, Ze);
        if (t) return [t.values.get("min"), t.values.get("max")];
        const r = Je(e, tt);
        return r ? [r.minValue, r.maxValue] : [void 0, void 0]
      }(e) : [];
      if (!a(r) || !a(n)) return Math.max(Math.abs(null != r ? r : 0), Math.abs(null != n ? n : 0));
      const i = pr(e);
      return Math.max(10 * Math.abs(i), 10 * Math.abs(t))
    }

    function ji(e, t) {
      const r = t instanceof Qn ? t.components[0] : void 0,
        n = t instanceof Qn ? t.components[1] : void 0,
        i = Gi(r, e.x),
        o = Gi(n, e.y);
      return Math.max(i, o)
    }

    function Vi(e, t) {
      return {
        baseStep: pr(t),
        constraint: t,
        textProps: M.fromObject({
          draggingScale: hr(t, e),
          formatter: Ot(dr(t, e))
        })
      }
    }

    function zi(e) {
      if (!("y" in e)) return !1;
      const t = e.y;
      return !!t && "inverted" in t && !!t.inverted
    }
    const Hi = {
      id: "input-point2d",
      type: "input",
      accept: (e, t) => {
        if (!Zn.isObject(e)) return null;
        const r = I,
          n = B(t, {
            expanded: r.optional.boolean,
            picker: r.optional.custom(ar),
            x: r.optional.custom(lr),
            y: r.optional.object({
              inverted: r.optional.boolean,
              max: r.optional.number,
              min: r.optional.number,
              step: r.optional.number
            })
          });
        return n ? {
          initialValue: e,
          params: n
        } : null
      },
      binding: {
        reader: e => Ni,
        constraint: e => {
          return t = e.params, r = e.initialValue, new Qn({
            assembly: ei,
            components: [Ui("x" in t ? t.x : void 0, r.x), Ui("y" in t ? t.y : void 0, r.y)]
          });
          var t, r
        },
        equals: Zn.equals,
        writer: e => Fi
      },
      controller: e => {
        const t = e.document,
          r = e.value,
          n = e.constraint;
        if (!(n instanceof Qn)) throw d.shouldNeverHappen();
        const i = "expanded" in e.params ? e.params.expanded : void 0,
          o = "picker" in e.params ? e.params.picker : void 0;
        return new ai(t, {
          axes: [Vi(r.rawValue.x, n.components[0]), Vi(r.rawValue.y, n.components[1])],
          expanded: null != i && i,
          invertsY: zi(e.params),
          maxValue: ji(r.rawValue, n),
          parser: It,
          pickerLayout: null != o ? o : "popup",
          value: r,
          viewProps: e.viewProps
        })
      }
    };
    class Wi extends t {
      constructor(e) {
        super(e), this.emitter_ = new m, this.controller_.valueController.value.emitter.on(
          "change", (e => {
            this.emitter_.emit("change", {
              event: new n(this, e.rawValue)
            })
          }))
      }
      get label() {
        return this.controller_.props.get("label")
      }
      set label(e) {
        this.controller_.props.set("label", e)
      }
      get options() {
        return this.controller_.valueController.props.get("options")
      }
      set options(e) {
        this.controller_.valueController.props.set("options", e)
      }
      get value() {
        return this.controller_.valueController.value.rawValue
      }
      set value(e) {
        this.controller_.valueController.value.rawValue = e
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
    }
    class Qi extends t {
      constructor(e) {
        super(e), this.emitter_ = new m, this.controller_.valueController.value.emitter.on(
          "change", (e => {
            this.emitter_.emit("change", {
              event: new n(this, e.rawValue)
            })
          }))
      }
      get label() {
        return this.controller_.props.get("label")
      }
      set label(e) {
        this.controller_.props.set("label", e)
      }
      get maxValue() {
        return this.controller_.valueController.sliderController.props.get("maxValue")
      }
      set maxValue(e) {
        this.controller_.valueController.sliderController.props.set("maxValue", e)
      }
      get minValue() {
        return this.controller_.valueController.sliderController.props.get("minValue")
      }
      set minValue(e) {
        this.controller_.valueController.sliderController.props.set("minValue", e)
      }
      get value() {
        return this.controller_.valueController.value.rawValue
      }
      set value(e) {
        this.controller_.valueController.value.rawValue = e
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
    }
    class qi extends t {
      constructor(e) {
        super(e), this.emitter_ = new m, this.controller_.valueController.value.emitter.on(
          "change", (e => {
            this.emitter_.emit("change", {
              event: new n(this, e.rawValue)
            })
          }))
      }
      get label() {
        return this.controller_.props.get("label")
      }
      set label(e) {
        this.controller_.props.set("label", e)
      }
      get formatter() {
        return this.controller_.valueController.props.get("formatter")
      }
      set formatter(e) {
        this.controller_.valueController.props.set("formatter", e)
      }
      get value() {
        return this.controller_.valueController.value.rawValue
      }
      set value(e) {
        this.controller_.valueController.value.rawValue = e
      }
      on(e, t) {
        const r = t.bind(this);
        return this.emitter_.on(e, (e => {
          r(e.event)
        })), this
      }
    }
    const Xi = {
      id: "list",
      type: "blade",
      accept(e) {
        const t = I,
          r = B(e, {
            options: t.required.custom(sr),
            value: t.required.raw,
            view: t.required.constant("list"),
            label: t.optional.string
          });
        return r ? {
          params: r
        } : null
      },
      controller(e) {
        const t = new et(cr(e.params.options)),
          r = C(e.params.value, {
            constraint: t
          }),
          n = new ot(e.document, {
            props: new M({
              options: t.values.value("options")
            }),
            value: r,
            viewProps: e.viewProps
          });
        return new Ce(e.document, {
          blade: e.blade,
          props: M.fromObject({
            label: e.params.label
          }),
          valueController: n
        })
      },
      api(e) {
        return e.controller instanceof Ce && e.controller.valueController instanceof ot ? new Wi(e
          .controller) : null
      }
    };
    class Ki extends fe {
      constructor(e, t) {
        super(e, t)
      }
      get element() {
        return this.controller_.view.element
      }
      importPreset(e) {
        (function(e, t) {
          e.forEach((e => {
            const r = t[e.target.presetKey];
            void 0 !== r && e.writer(e.target, e.reader(r))
          }))
        })(this.controller_.rackController.rack.find(ce).map((e => e.binding)), e), this.refresh()
      }
      exportPreset() {
        return this.controller_.rackController.rack.find(ce).map((e => e.binding.target)).reduce((
          (e, t) => Object.assign(e, {
            [t.presetKey]: t.read()
          })), {})
      }
      refresh() {
        this.controller_.rackController.rack.find(ce).forEach((e => {
          e.binding.read()
        })), this.controller_.rackController.rack.find(de).forEach((e => {
          e.binding.read()
        }))
      }
    }
    class Yi extends Ee {
      constructor(e, t) {
        super(e, {
          expanded: t.expanded,
          blade: t.blade,
          props: t.props,
          root: !0,
          viewProps: t.viewProps
        })
      }
    }
    const $i = {
        id: "slider",
        type: "blade",
        accept(e) {
          const t = I,
            r = B(e, {
              max: t.required.number,
              min: t.required.number,
              view: t.required.constant("slider"),
              format: t.optional.function,
              label: t.optional.string,
              value: t.optional.number
            });
          return r ? {
            params: r
          } : null
        },
        controller(e) {
          var t, r;
          const n = null !== (t = e.params.value) && void 0 !== t ? t : 0,
            i = new Ze({
              max: e.params.max,
              min: e.params.min
            }),
            o = new ir(e.document, {
              baseStep: 1,
              parser: It,
              sliderProps: new M({
                maxValue: i.values.value("max"),
                minValue: i.values.value("min")
              }),
              textProps: M.fromObject({
                draggingScale: hr(void 0, n),
                formatter: null !== (r = e.params.format) && void 0 !== r ? r : Dt
              }),
              value: C(n, {
                constraint: i
              }),
              viewProps: e.viewProps
            });
          return new Ce(e.document, {
            blade: e.blade,
            props: M.fromObject({
              label: e.params.label
            }),
            valueController: o
          })
        },
        api(e) {
          return e.controller instanceof Ce && e.controller.valueController instanceof ir ? new Qi(e
            .controller) : null
        }
      },
      Ji = {
        id: "text",
        type: "blade",
        accept(e) {
          const t = I,
            r = B(e, {
              parse: t.required.function,
              value: t.required.raw,
              view: t.required.constant("text"),
              format: t.optional.function,
              label: t.optional.string
            });
          return r ? {
            params: r
          } : null
        },
        controller(e) {
          var t;
          const r = new dt(e.document, {
            parser: e.params.parse,
            props: M.fromObject({
              formatter: null !== (t = e.params.format) && void 0 !== t ? t : e => String(e)
            }),
            value: C(e.params.value),
            viewProps: e.viewProps
          });
          return new Ce(e.document, {
            blade: e.blade,
            props: M.fromObject({
              label: e.params.label
            }),
            valueController: r
          })
        },
        api(e) {
          return e.controller instanceof Ce && e.controller.valueController instanceof dt ? new qi(e
            .controller) : null
        }
      };

    function Zi(e, t, r) {
      if (e.querySelector(`style[data-tp-style=${t}]`)) return;
      const n = e.createElement("style");
      n.dataset.tpStyle = t, n.textContent = r, e.head.appendChild(n)
    }
    const eo = new class {
      constructor(e) {
        const [t, r] = e.split("-"), n = t.split(".");
        this.major = parseInt(n[0], 10), this.minor = parseInt(n[1], 10), this.patch = parseInt(
          n[2], 10), this.prerelease = null != r ? r : null
      }
      toString() {
        const e = [this.major, this.minor, this.patch].join(".");
        return null !== this.prerelease ? [e, this.prerelease].join("-") : e
      }
    }("3.1.10");
    e.BladeApi = t, e.ButtonApi = h, e.FolderApi = fe, e.InputBindingApi = le, e.ListApi = Wi, e
      .MonitorBindingApi = ue, e.Pane = class extends Ki {
        constructor(e) {
          var t, r;
          const n = null != e ? e : {},
            i = null !== (t = n.document) && void 0 !== t ? t : H(),
            o = function() {
              const e = new ki;
              return [Hi, hi, vi, yi, Jn, Wn, Hn, jn, gr, Ci, Oi, Di, ee, Te, Be, ze].forEach((
                t => {
                  e.register(t)
                })), e
            }();
          super(new Yi(i, {
              expanded: n.expanded,
              blade: re(),
              props: M.fromObject({
                title: n.title
              }),
              viewProps: N.create()
            }), o), this.pool_ = o, this.containerElem_ = null !== (r = n.container) && void 0 !==
            r ? r : function(e) {
              const t = e.createElement("div");
              return t.classList.add(f("dfw")()), e.body && e.body.appendChild(t), t
            }(i), this.containerElem_.appendChild(this.element), this.doc_ = i, this
            .usesDefaultWrapper_ = !n.container, this.setUpDefaultPlugins_()
        }
        get document() {
          if (!this.doc_) throw d.alreadyDisposed();
          return this.doc_
        }
        dispose() {
          const e = this.containerElem_;
          if (!e) throw d.alreadyDisposed();
          if (this.usesDefaultWrapper_) {
            const t = e.parentElement;
            t && t.removeChild(e)
          }
          this.containerElem_ = null, this.doc_ = null, super.dispose()
        }
        registerPlugin(e) {
          ("plugin" in e ? [e.plugin] : "plugins" in e ? e.plugins : []).forEach((e => {
            this.pool_.register(e), this.embedPluginStyle_(e)
          }))
        }
        embedPluginStyle_(e) {
          e.css && Zi(this.document, `plugin-${e.id}`, e.css)
        }
        setUpDefaultPlugins_() {
          Zi(this.document, "default",
            '.tp-tbiv_b,.tp-coltxtv_ms,.tp-ckbv_i,.tp-rotv_b,.tp-fldv_b,.tp-mllv_i,.tp-sglv_i,.tp-grlv_g,.tp-txtv_i,.tp-p2dpv_p,.tp-colswv_sw,.tp-p2dv_b,.tp-btnv_b,.tp-lstv_s{-webkit-appearance:none;-moz-appearance:none;appearance:none;background-color:rgba(0,0,0,0);border-width:0;font-family:inherit;font-size:inherit;font-weight:inherit;margin:0;outline:none;padding:0}.tp-p2dv_b,.tp-btnv_b,.tp-lstv_s{background-color:var(--btn-bg);border-radius:var(--elm-br);color:var(--btn-fg);cursor:pointer;display:block;font-weight:bold;height:var(--bld-us);line-height:var(--bld-us);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tp-p2dv_b:hover,.tp-btnv_b:hover,.tp-lstv_s:hover{background-color:var(--btn-bg-h)}.tp-p2dv_b:focus,.tp-btnv_b:focus,.tp-lstv_s:focus{background-color:var(--btn-bg-f)}.tp-p2dv_b:active,.tp-btnv_b:active,.tp-lstv_s:active{background-color:var(--btn-bg-a)}.tp-p2dv_b:disabled,.tp-btnv_b:disabled,.tp-lstv_s:disabled{opacity:.5}.tp-txtv_i,.tp-p2dpv_p,.tp-colswv_sw{background-color:var(--in-bg);border-radius:var(--elm-br);box-sizing:border-box;color:var(--in-fg);font-family:inherit;height:var(--bld-us);line-height:var(--bld-us);min-width:0;width:100%}.tp-txtv_i:hover,.tp-p2dpv_p:hover,.tp-colswv_sw:hover{background-color:var(--in-bg-h)}.tp-txtv_i:focus,.tp-p2dpv_p:focus,.tp-colswv_sw:focus{background-color:var(--in-bg-f)}.tp-txtv_i:active,.tp-p2dpv_p:active,.tp-colswv_sw:active{background-color:var(--in-bg-a)}.tp-txtv_i:disabled,.tp-p2dpv_p:disabled,.tp-colswv_sw:disabled{opacity:.5}.tp-mllv_i,.tp-sglv_i,.tp-grlv_g{background-color:var(--mo-bg);border-radius:var(--elm-br);box-sizing:border-box;color:var(--mo-fg);height:var(--bld-us);scrollbar-color:currentColor rgba(0,0,0,0);scrollbar-width:thin;width:100%}.tp-mllv_i::-webkit-scrollbar,.tp-sglv_i::-webkit-scrollbar,.tp-grlv_g::-webkit-scrollbar{height:8px;width:8px}.tp-mllv_i::-webkit-scrollbar-corner,.tp-sglv_i::-webkit-scrollbar-corner,.tp-grlv_g::-webkit-scrollbar-corner{background-color:rgba(0,0,0,0)}.tp-mllv_i::-webkit-scrollbar-thumb,.tp-sglv_i::-webkit-scrollbar-thumb,.tp-grlv_g::-webkit-scrollbar-thumb{background-clip:padding-box;background-color:currentColor;border:rgba(0,0,0,0) solid 2px;border-radius:4px}.tp-rotv{--font-family: var(--tp-font-family, Roboto Mono, Source Code Pro, Menlo, Courier, monospace);--bs-br: var(--tp-base-border-radius, 6px);--cnt-h-p: var(--tp-container-horizontal-padding, 4px);--cnt-v-p: var(--tp-container-vertical-padding, 4px);--elm-br: var(--tp-element-border-radius, 2px);--bld-s: var(--tp-blade-spacing, 4px);--bld-us: var(--tp-blade-unit-size, 20px);--bs-bg: var(--tp-base-background-color, hsl(230, 7%, 17%));--bs-sh: var(--tp-base-shadow-color, rgba(0, 0, 0, 0.2));--btn-bg: var(--tp-button-background-color, hsl(230, 7%, 70%));--btn-bg-a: var(--tp-button-background-color-active, #d6d7db);--btn-bg-f: var(--tp-button-background-color-focus, #c8cad0);--btn-bg-h: var(--tp-button-background-color-hover, #bbbcc4);--btn-fg: var(--tp-button-foreground-color, hsl(230, 7%, 17%));--cnt-bg: var(--tp-container-background-color, rgba(187, 188, 196, 0.1));--cnt-bg-a: var(--tp-container-background-color-active, rgba(187, 188, 196, 0.25));--cnt-bg-f: var(--tp-container-background-color-focus, rgba(187, 188, 196, 0.2));--cnt-bg-h: var(--tp-container-background-color-hover, rgba(187, 188, 196, 0.15));--cnt-fg: var(--tp-container-foreground-color, hsl(230, 7%, 75%));--in-bg: var(--tp-input-background-color, rgba(187, 188, 196, 0.1));--in-bg-a: var(--tp-input-background-color-active, rgba(187, 188, 196, 0.25));--in-bg-f: var(--tp-input-background-color-focus, rgba(187, 188, 196, 0.2));--in-bg-h: var(--tp-input-background-color-hover, rgba(187, 188, 196, 0.15));--in-fg: var(--tp-input-foreground-color, hsl(230, 7%, 75%));--lbl-fg: var(--tp-label-foreground-color, rgba(187, 188, 196, 0.7));--mo-bg: var(--tp-monitor-background-color, rgba(0, 0, 0, 0.2));--mo-fg: var(--tp-monitor-foreground-color, rgba(187, 188, 196, 0.7));--grv-fg: var(--tp-groove-foreground-color, rgba(187, 188, 196, 0.1))}.tp-rotv_c>.tp-cntv.tp-v-lst,.tp-tabv_c .tp-brkv>.tp-cntv.tp-v-lst,.tp-fldv_c>.tp-cntv.tp-v-lst{margin-bottom:calc(-1*var(--cnt-v-p))}.tp-rotv_c>.tp-fldv.tp-v-lst .tp-fldv_c,.tp-tabv_c .tp-brkv>.tp-fldv.tp-v-lst .tp-fldv_c,.tp-fldv_c>.tp-fldv.tp-v-lst .tp-fldv_c{border-bottom-left-radius:0}.tp-rotv_c>.tp-fldv.tp-v-lst .tp-fldv_b,.tp-tabv_c .tp-brkv>.tp-fldv.tp-v-lst .tp-fldv_b,.tp-fldv_c>.tp-fldv.tp-v-lst .tp-fldv_b{border-bottom-left-radius:0}.tp-rotv_c>*:not(.tp-v-fst),.tp-tabv_c .tp-brkv>*:not(.tp-v-fst),.tp-fldv_c>*:not(.tp-v-fst){margin-top:var(--bld-s)}.tp-rotv_c>.tp-sprv:not(.tp-v-fst),.tp-tabv_c .tp-brkv>.tp-sprv:not(.tp-v-fst),.tp-fldv_c>.tp-sprv:not(.tp-v-fst),.tp-rotv_c>.tp-cntv:not(.tp-v-fst),.tp-tabv_c .tp-brkv>.tp-cntv:not(.tp-v-fst),.tp-fldv_c>.tp-cntv:not(.tp-v-fst){margin-top:var(--cnt-v-p)}.tp-rotv_c>.tp-sprv+*:not(.tp-v-hidden),.tp-tabv_c .tp-brkv>.tp-sprv+*:not(.tp-v-hidden),.tp-fldv_c>.tp-sprv+*:not(.tp-v-hidden),.tp-rotv_c>.tp-cntv+*:not(.tp-v-hidden),.tp-tabv_c .tp-brkv>.tp-cntv+*:not(.tp-v-hidden),.tp-fldv_c>.tp-cntv+*:not(.tp-v-hidden){margin-top:var(--cnt-v-p)}.tp-rotv_c>.tp-sprv:not(.tp-v-hidden)+.tp-sprv,.tp-tabv_c .tp-brkv>.tp-sprv:not(.tp-v-hidden)+.tp-sprv,.tp-fldv_c>.tp-sprv:not(.tp-v-hidden)+.tp-sprv,.tp-rotv_c>.tp-cntv:not(.tp-v-hidden)+.tp-cntv,.tp-tabv_c .tp-brkv>.tp-cntv:not(.tp-v-hidden)+.tp-cntv,.tp-fldv_c>.tp-cntv:not(.tp-v-hidden)+.tp-cntv{margin-top:0}.tp-tabv_c .tp-brkv>.tp-cntv,.tp-fldv_c>.tp-cntv{margin-left:4px}.tp-tabv_c .tp-brkv>.tp-fldv>.tp-fldv_b,.tp-fldv_c>.tp-fldv>.tp-fldv_b{border-top-left-radius:var(--elm-br);border-bottom-left-radius:var(--elm-br)}.tp-tabv_c .tp-brkv>.tp-fldv.tp-fldv-expanded>.tp-fldv_b,.tp-fldv_c>.tp-fldv.tp-fldv-expanded>.tp-fldv_b{border-bottom-left-radius:0}.tp-tabv_c .tp-brkv .tp-fldv>.tp-fldv_c,.tp-fldv_c .tp-fldv>.tp-fldv_c{border-bottom-left-radius:var(--elm-br)}.tp-tabv_c .tp-brkv>.tp-cntv+.tp-fldv>.tp-fldv_b,.tp-fldv_c>.tp-cntv+.tp-fldv>.tp-fldv_b{border-top-left-radius:0}.tp-tabv_c .tp-brkv>.tp-cntv+.tp-tabv>.tp-tabv_t,.tp-fldv_c>.tp-cntv+.tp-tabv>.tp-tabv_t{border-top-left-radius:0}.tp-tabv_c .tp-brkv>.tp-tabv>.tp-tabv_t,.tp-fldv_c>.tp-tabv>.tp-tabv_t{border-top-left-radius:var(--elm-br)}.tp-tabv_c .tp-brkv .tp-tabv>.tp-tabv_c,.tp-fldv_c .tp-tabv>.tp-tabv_c{border-bottom-left-radius:var(--elm-br)}.tp-rotv_b,.tp-fldv_b{background-color:var(--cnt-bg);color:var(--cnt-fg);cursor:pointer;display:block;height:calc(var(--bld-us) + 4px);line-height:calc(var(--bld-us) + 4px);overflow:hidden;padding-left:var(--cnt-h-p);padding-right:calc(4px + var(--bld-us) + var(--cnt-h-p));position:relative;text-align:left;text-overflow:ellipsis;white-space:nowrap;width:100%;transition:border-radius .2s ease-in-out .2s}.tp-rotv_b:hover,.tp-fldv_b:hover{background-color:var(--cnt-bg-h)}.tp-rotv_b:focus,.tp-fldv_b:focus{background-color:var(--cnt-bg-f)}.tp-rotv_b:active,.tp-fldv_b:active{background-color:var(--cnt-bg-a)}.tp-rotv_b:disabled,.tp-fldv_b:disabled{opacity:.5}.tp-rotv_m,.tp-fldv_m{background:linear-gradient(to left, var(--cnt-fg), var(--cnt-fg) 2px, transparent 2px, transparent 4px, var(--cnt-fg) 4px);border-radius:2px;bottom:0;content:"";display:block;height:6px;right:calc(var(--cnt-h-p) + (var(--bld-us) + 4px - 6px)/2 - 2px);margin:auto;opacity:.5;position:absolute;top:0;transform:rotate(90deg);transition:transform .2s ease-in-out;width:6px}.tp-rotv.tp-rotv-expanded .tp-rotv_m,.tp-fldv.tp-fldv-expanded>.tp-fldv_b>.tp-fldv_m{transform:none}.tp-rotv_c,.tp-fldv_c{box-sizing:border-box;height:0;opacity:0;overflow:hidden;padding-bottom:0;padding-top:0;position:relative;transition:height .2s ease-in-out,opacity .2s linear,padding .2s ease-in-out}.tp-rotv.tp-rotv-cpl:not(.tp-rotv-expanded) .tp-rotv_c,.tp-fldv.tp-fldv-cpl:not(.tp-fldv-expanded)>.tp-fldv_c{display:none}.tp-rotv.tp-rotv-expanded .tp-rotv_c,.tp-fldv.tp-fldv-expanded>.tp-fldv_c{opacity:1;padding-bottom:var(--cnt-v-p);padding-top:var(--cnt-v-p);transform:none;overflow:visible;transition:height .2s ease-in-out,opacity .2s linear .2s,padding .2s ease-in-out}.tp-lstv,.tp-coltxtv_m{position:relative}.tp-lstv_s{padding:0 20px 0 4px;width:100%}.tp-lstv_m,.tp-coltxtv_mm{bottom:0;margin:auto;pointer-events:none;position:absolute;right:2px;top:0}.tp-lstv_m svg,.tp-coltxtv_mm svg{bottom:0;height:16px;margin:auto;position:absolute;right:0;top:0;width:16px}.tp-lstv_m svg path,.tp-coltxtv_mm svg path{fill:currentColor}.tp-pndtxtv,.tp-coltxtv_w{display:flex}.tp-pndtxtv_a,.tp-coltxtv_c{width:100%}.tp-pndtxtv_a+.tp-pndtxtv_a,.tp-coltxtv_c+.tp-pndtxtv_a,.tp-pndtxtv_a+.tp-coltxtv_c,.tp-coltxtv_c+.tp-coltxtv_c{margin-left:2px}.tp-btnv_b{width:100%}.tp-btnv_t{text-align:center}.tp-ckbv_l{display:block;position:relative}.tp-ckbv_i{left:0;opacity:0;position:absolute;top:0}.tp-ckbv_w{background-color:var(--in-bg);border-radius:var(--elm-br);cursor:pointer;display:block;height:var(--bld-us);position:relative;width:var(--bld-us)}.tp-ckbv_w svg{bottom:0;display:block;height:16px;left:0;margin:auto;opacity:0;position:absolute;right:0;top:0;width:16px}.tp-ckbv_w svg path{fill:none;stroke:var(--in-fg);stroke-width:2}.tp-ckbv_i:hover+.tp-ckbv_w{background-color:var(--in-bg-h)}.tp-ckbv_i:focus+.tp-ckbv_w{background-color:var(--in-bg-f)}.tp-ckbv_i:active+.tp-ckbv_w{background-color:var(--in-bg-a)}.tp-ckbv_i:checked+.tp-ckbv_w svg{opacity:1}.tp-ckbv.tp-v-disabled .tp-ckbv_w{opacity:.5}.tp-colv{position:relative}.tp-colv_h{display:flex}.tp-colv_s{flex-grow:0;flex-shrink:0;width:var(--bld-us)}.tp-colv_t{flex:1;margin-left:4px}.tp-colv_p{height:0;margin-top:0;opacity:0;overflow:hidden;transition:height .2s ease-in-out,opacity .2s linear,margin .2s ease-in-out}.tp-colv.tp-colv-expanded.tp-colv-cpl .tp-colv_p{overflow:visible}.tp-colv.tp-colv-expanded .tp-colv_p{margin-top:var(--bld-s);opacity:1}.tp-colv .tp-popv{left:calc(-1*var(--cnt-h-p));right:calc(-1*var(--cnt-h-p));top:var(--bld-us)}.tp-colpv_h,.tp-colpv_ap{margin-left:6px;margin-right:6px}.tp-colpv_h{margin-top:var(--bld-s)}.tp-colpv_rgb{display:flex;margin-top:var(--bld-s);width:100%}.tp-colpv_a{display:flex;margin-top:var(--cnt-v-p);padding-top:calc(var(--cnt-v-p) + 2px);position:relative}.tp-colpv_a::before{background-color:var(--grv-fg);content:"";height:2px;left:calc(-1*var(--cnt-h-p));position:absolute;right:calc(-1*var(--cnt-h-p));top:0}.tp-colpv.tp-v-disabled .tp-colpv_a::before{opacity:.5}.tp-colpv_ap{align-items:center;display:flex;flex:3}.tp-colpv_at{flex:1;margin-left:4px}.tp-svpv{border-radius:var(--elm-br);outline:none;overflow:hidden;position:relative}.tp-svpv.tp-v-disabled{opacity:.5}.tp-svpv_c{cursor:crosshair;display:block;height:calc(var(--bld-us)*4);width:100%}.tp-svpv_m{border-radius:100%;border:rgba(255,255,255,.75) solid 2px;box-sizing:border-box;filter:drop-shadow(0 0 1px rgba(0, 0, 0, 0.3));height:12px;margin-left:-6px;margin-top:-6px;pointer-events:none;position:absolute;width:12px}.tp-svpv:focus .tp-svpv_m{border-color:#fff}.tp-hplv{cursor:pointer;height:var(--bld-us);outline:none;position:relative}.tp-hplv.tp-v-disabled{opacity:.5}.tp-hplv_c{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAABCAYAAABubagXAAAAQ0lEQVQoU2P8z8Dwn0GCgQEDi2OK/RBgYHjBgIpfovFh8j8YBIgzFGQxuqEgPhaDOT5gOhPkdCxOZeBg+IDFZZiGAgCaSSMYtcRHLgAAAABJRU5ErkJggg==);background-position:left top;background-repeat:no-repeat;background-size:100% 100%;border-radius:2px;display:block;height:4px;left:0;margin-top:-2px;position:absolute;top:50%;width:100%}.tp-hplv_m{border-radius:var(--elm-br);border:rgba(255,255,255,.75) solid 2px;box-shadow:0 0 2px rgba(0,0,0,.1);box-sizing:border-box;height:12px;left:50%;margin-left:-6px;margin-top:-6px;pointer-events:none;position:absolute;top:50%;width:12px}.tp-hplv:focus .tp-hplv_m{border-color:#fff}.tp-aplv{cursor:pointer;height:var(--bld-us);outline:none;position:relative;width:100%}.tp-aplv.tp-v-disabled{opacity:.5}.tp-aplv_b{background-color:#fff;background-image:linear-gradient(to top right, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%),linear-gradient(to top right, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%);background-size:4px 4px;background-position:0 0,2px 2px;border-radius:2px;display:block;height:4px;left:0;margin-top:-2px;overflow:hidden;position:absolute;top:50%;width:100%}.tp-aplv_c{bottom:0;left:0;position:absolute;right:0;top:0}.tp-aplv_m{background-color:#fff;background-image:linear-gradient(to top right, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%),linear-gradient(to top right, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%);background-size:12px 12px;background-position:0 0,6px 6px;border-radius:var(--elm-br);box-shadow:0 0 2px rgba(0,0,0,.1);height:12px;left:50%;margin-left:-6px;margin-top:-6px;overflow:hidden;pointer-events:none;position:absolute;top:50%;width:12px}.tp-aplv_p{border-radius:var(--elm-br);border:rgba(255,255,255,.75) solid 2px;box-sizing:border-box;bottom:0;left:0;position:absolute;right:0;top:0}.tp-aplv:focus .tp-aplv_p{border-color:#fff}.tp-colswv{background-color:#fff;background-image:linear-gradient(to top right, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%),linear-gradient(to top right, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%);background-size:10px 10px;background-position:0 0,5px 5px;border-radius:var(--elm-br);overflow:hidden}.tp-colswv.tp-v-disabled{opacity:.5}.tp-colswv_sw{border-radius:0}.tp-colswv_b{-webkit-appearance:none;-moz-appearance:none;appearance:none;background-color:rgba(0,0,0,0);border-width:0;cursor:pointer;display:block;height:var(--bld-us);left:0;margin:0;outline:none;padding:0;position:absolute;top:0;width:var(--bld-us)}.tp-colswv_b:focus::after{border:rgba(255,255,255,.75) solid 2px;border-radius:var(--elm-br);bottom:0;content:"";display:block;left:0;position:absolute;right:0;top:0}.tp-coltxtv{display:flex;width:100%}.tp-coltxtv_m{margin-right:4px}.tp-coltxtv_ms{border-radius:var(--elm-br);color:var(--lbl-fg);cursor:pointer;height:var(--bld-us);line-height:var(--bld-us);padding:0 18px 0 4px}.tp-coltxtv_ms:hover{background-color:var(--in-bg-h)}.tp-coltxtv_ms:focus{background-color:var(--in-bg-f)}.tp-coltxtv_ms:active{background-color:var(--in-bg-a)}.tp-coltxtv_mm{color:var(--lbl-fg)}.tp-coltxtv.tp-v-disabled .tp-coltxtv_mm{opacity:.5}.tp-coltxtv_w{flex:1}.tp-dfwv{position:absolute;top:8px;right:8px;width:256px}.tp-fldv{position:relative}.tp-fldv.tp-fldv-not .tp-fldv_b{display:none}.tp-fldv_t{padding-left:4px}.tp-fldv_b:disabled .tp-fldv_m{display:none}.tp-fldv_c{padding-left:4px}.tp-fldv_i{bottom:0;color:var(--cnt-bg);left:0;overflow:hidden;position:absolute;top:calc(var(--bld-us) + 4px);width:var(--bs-br)}.tp-fldv_i::before{background-color:currentColor;bottom:0;content:"";left:0;position:absolute;top:0;width:4px}.tp-fldv_b:hover+.tp-fldv_i{color:var(--cnt-bg-h)}.tp-fldv_b:focus+.tp-fldv_i{color:var(--cnt-bg-f)}.tp-fldv_b:active+.tp-fldv_i{color:var(--cnt-bg-a)}.tp-fldv.tp-v-disabled>.tp-fldv_i{opacity:.5}.tp-grlv{position:relative}.tp-grlv_g{display:block;height:calc(var(--bld-us)*3)}.tp-grlv_g polyline{fill:none;stroke:var(--mo-fg);stroke-linejoin:round}.tp-grlv_t{margin-top:-4px;transition:left .05s,top .05s;visibility:hidden}.tp-grlv_t.tp-grlv_t-a{visibility:visible}.tp-grlv_t.tp-grlv_t-in{transition:none}.tp-grlv.tp-v-disabled .tp-grlv_g{opacity:.5}.tp-grlv .tp-ttv{background-color:var(--mo-fg)}.tp-grlv .tp-ttv::before{border-top-color:var(--mo-fg)}.tp-lblv{align-items:center;display:flex;line-height:1.3;padding-left:var(--cnt-h-p);padding-right:var(--cnt-h-p)}.tp-lblv.tp-lblv-nol{display:block}.tp-lblv_l{color:var(--lbl-fg);flex:1;-webkit-hyphens:auto;hyphens:auto;overflow:hidden;padding-left:4px;padding-right:16px}.tp-lblv.tp-v-disabled .tp-lblv_l{opacity:.5}.tp-lblv.tp-lblv-nol .tp-lblv_l{display:none}.tp-lblv_v{align-self:flex-start;flex-grow:0;flex-shrink:0;width:160px}.tp-lblv.tp-lblv-nol .tp-lblv_v{width:100%}.tp-lstv_s{padding:0 20px 0 4px;width:100%}.tp-lstv_m{color:var(--btn-fg)}.tp-sglv_i{padding:0 4px}.tp-sglv.tp-v-disabled .tp-sglv_i{opacity:.5}.tp-mllv_i{display:block;height:calc(var(--bld-us)*3);line-height:var(--bld-us);padding:0 4px;resize:none;white-space:pre}.tp-mllv.tp-v-disabled .tp-mllv_i{opacity:.5}.tp-p2dv{position:relative}.tp-p2dv_h{display:flex}.tp-p2dv_b{height:var(--bld-us);margin-right:4px;position:relative;width:var(--bld-us)}.tp-p2dv_b svg{display:block;height:16px;left:50%;margin-left:-8px;margin-top:-8px;position:absolute;top:50%;width:16px}.tp-p2dv_b svg path{stroke:currentColor;stroke-width:2}.tp-p2dv_b svg circle{fill:currentColor}.tp-p2dv_t{flex:1}.tp-p2dv_p{height:0;margin-top:0;opacity:0;overflow:hidden;transition:height .2s ease-in-out,opacity .2s linear,margin .2s ease-in-out}.tp-p2dv.tp-p2dv-expanded .tp-p2dv_p{margin-top:var(--bld-s);opacity:1}.tp-p2dv .tp-popv{left:calc(-1*var(--cnt-h-p));right:calc(-1*var(--cnt-h-p));top:var(--bld-us)}.tp-p2dpv{padding-left:calc(var(--bld-us) + 4px)}.tp-p2dpv_p{cursor:crosshair;height:0;overflow:hidden;padding-bottom:100%;position:relative}.tp-p2dpv.tp-v-disabled .tp-p2dpv_p{opacity:.5}.tp-p2dpv_g{display:block;height:100%;left:0;pointer-events:none;position:absolute;top:0;width:100%}.tp-p2dpv_ax{opacity:.1;stroke:var(--in-fg);stroke-dasharray:1}.tp-p2dpv_l{opacity:.5;stroke:var(--in-fg);stroke-dasharray:1}.tp-p2dpv_m{border:var(--in-fg) solid 1px;border-radius:50%;box-sizing:border-box;height:4px;margin-left:-2px;margin-top:-2px;position:absolute;width:4px}.tp-p2dpv_p:focus .tp-p2dpv_m{background-color:var(--in-fg);border-width:0}.tp-popv{background-color:var(--bs-bg);border-radius:6px;box-shadow:0 2px 4px var(--bs-sh);display:none;max-width:168px;padding:var(--cnt-v-p) var(--cnt-h-p);position:absolute;visibility:hidden;z-index:1000}.tp-popv.tp-popv-v{display:block;visibility:visible}.tp-sprv_r{background-color:var(--grv-fg);border-width:0;display:block;height:2px;margin:0;width:100%}.tp-sprv.tp-v-disabled .tp-sprv_r{opacity:.5}.tp-sldv.tp-v-disabled{opacity:.5}.tp-sldv_t{box-sizing:border-box;cursor:pointer;height:var(--bld-us);margin:0 6px;outline:none;position:relative}.tp-sldv_t::before{background-color:var(--in-bg);border-radius:1px;bottom:0;content:"";display:block;height:2px;left:0;margin:auto;position:absolute;right:0;top:0}.tp-sldv_k{height:100%;left:0;position:absolute;top:0}.tp-sldv_k::before{background-color:var(--in-fg);border-radius:1px;bottom:0;content:"";display:block;height:2px;left:0;margin-bottom:auto;margin-top:auto;position:absolute;right:0;top:0}.tp-sldv_k::after{background-color:var(--btn-bg);border-radius:var(--elm-br);bottom:0;content:"";display:block;height:12px;margin-bottom:auto;margin-top:auto;position:absolute;right:-6px;top:0;width:12px}.tp-sldv_t:hover .tp-sldv_k::after{background-color:var(--btn-bg-h)}.tp-sldv_t:focus .tp-sldv_k::after{background-color:var(--btn-bg-f)}.tp-sldv_t:active .tp-sldv_k::after{background-color:var(--btn-bg-a)}.tp-sldtxtv{display:flex}.tp-sldtxtv_s{flex:2}.tp-sldtxtv_t{flex:1;margin-left:4px}.tp-tabv{position:relative}.tp-tabv_t{align-items:flex-end;color:var(--cnt-bg);display:flex;overflow:hidden;position:relative}.tp-tabv_t:hover{color:var(--cnt-bg-h)}.tp-tabv_t:has(*:focus){color:var(--cnt-bg-f)}.tp-tabv_t:has(*:active){color:var(--cnt-bg-a)}.tp-tabv_t::before{background-color:currentColor;bottom:0;content:"";height:2px;left:0;pointer-events:none;position:absolute;right:0}.tp-tabv.tp-v-disabled .tp-tabv_t::before{opacity:.5}.tp-tabv.tp-tabv-nop .tp-tabv_t{height:calc(var(--bld-us) + 4px);position:relative}.tp-tabv.tp-tabv-nop .tp-tabv_t::before{background-color:var(--cnt-bg);bottom:0;content:"";height:2px;left:0;position:absolute;right:0}.tp-tabv_c{padding-bottom:var(--cnt-v-p);padding-left:4px;padding-top:var(--cnt-v-p)}.tp-tabv_i{bottom:0;color:var(--cnt-bg);left:0;overflow:hidden;position:absolute;top:calc(var(--bld-us) + 4px);width:var(--bs-br)}.tp-tabv_i::before{background-color:currentColor;bottom:0;content:"";left:0;position:absolute;top:0;width:4px}.tp-tabv_t:hover+.tp-tabv_i{color:var(--cnt-bg-h)}.tp-tabv_t:has(*:focus)+.tp-tabv_i{color:var(--cnt-bg-f)}.tp-tabv_t:has(*:active)+.tp-tabv_i{color:var(--cnt-bg-a)}.tp-tabv.tp-v-disabled>.tp-tabv_i{opacity:.5}.tp-tbiv{flex:1;min-width:0;position:relative}.tp-tbiv+.tp-tbiv{margin-left:2px}.tp-tbiv+.tp-tbiv.tp-v-disabled::before{opacity:.5}.tp-tbiv_b{display:block;padding-left:calc(var(--cnt-h-p) + 4px);padding-right:calc(var(--cnt-h-p) + 4px);position:relative;width:100%}.tp-tbiv_b:disabled{opacity:.5}.tp-tbiv_b::before{background-color:var(--cnt-bg);bottom:2px;content:"";left:0;pointer-events:none;position:absolute;right:0;top:0}.tp-tbiv_b:hover::before{background-color:var(--cnt-bg-h)}.tp-tbiv_b:focus::before{background-color:var(--cnt-bg-f)}.tp-tbiv_b:active::before{background-color:var(--cnt-bg-a)}.tp-tbiv_t{color:var(--cnt-fg);height:calc(var(--bld-us) + 4px);line-height:calc(var(--bld-us) + 4px);opacity:.5;overflow:hidden;text-overflow:ellipsis}.tp-tbiv.tp-tbiv-sel .tp-tbiv_t{opacity:1}.tp-txtv{position:relative}.tp-txtv_i{padding:0 4px}.tp-txtv.tp-txtv-fst .tp-txtv_i{border-bottom-right-radius:0;border-top-right-radius:0}.tp-txtv.tp-txtv-mid .tp-txtv_i{border-radius:0}.tp-txtv.tp-txtv-lst .tp-txtv_i{border-bottom-left-radius:0;border-top-left-radius:0}.tp-txtv.tp-txtv-num .tp-txtv_i{text-align:right}.tp-txtv.tp-txtv-drg .tp-txtv_i{opacity:.3}.tp-txtv_k{cursor:pointer;height:100%;left:-3px;position:absolute;top:0;width:12px}.tp-txtv_k::before{background-color:var(--in-fg);border-radius:1px;bottom:0;content:"";height:calc(var(--bld-us) - 4px);left:50%;margin-bottom:auto;margin-left:-1px;margin-top:auto;opacity:.1;position:absolute;top:0;transition:border-radius .1s,height .1s,transform .1s,width .1s;width:2px}.tp-txtv_k:hover::before,.tp-txtv.tp-txtv-drg .tp-txtv_k::before{opacity:1}.tp-txtv.tp-txtv-drg .tp-txtv_k::before{border-radius:50%;height:4px;transform:translateX(-1px);width:4px}.tp-txtv_g{bottom:0;display:block;height:8px;left:50%;margin:auto;overflow:visible;pointer-events:none;position:absolute;top:0;visibility:hidden;width:100%}.tp-txtv.tp-txtv-drg .tp-txtv_g{visibility:visible}.tp-txtv_gb{fill:none;stroke:var(--in-fg);stroke-dasharray:1}.tp-txtv_gh{fill:none;stroke:var(--in-fg)}.tp-txtv .tp-ttv{margin-left:6px;visibility:hidden}.tp-txtv.tp-txtv-drg .tp-ttv{visibility:visible}.tp-ttv{background-color:var(--in-fg);border-radius:var(--elm-br);color:var(--bs-bg);padding:2px 4px;pointer-events:none;position:absolute;transform:translate(-50%, -100%)}.tp-ttv::before{border-color:var(--in-fg) rgba(0,0,0,0) rgba(0,0,0,0) rgba(0,0,0,0);border-style:solid;border-width:2px;box-sizing:border-box;content:"";font-size:.9em;height:4px;left:50%;margin-left:-2px;position:absolute;top:100%;width:4px}.tp-rotv{background-color:var(--bs-bg);border-radius:var(--bs-br);box-shadow:0 2px 4px var(--bs-sh);font-family:var(--font-family);font-size:11px;font-weight:500;line-height:1;text-align:left}.tp-rotv_b{border-bottom-left-radius:var(--bs-br);border-bottom-right-radius:var(--bs-br);border-top-left-radius:var(--bs-br);border-top-right-radius:var(--bs-br);padding-left:calc(4px + var(--bld-us) + var(--cnt-h-p));text-align:center}.tp-rotv.tp-rotv-expanded .tp-rotv_b{border-bottom-left-radius:0;border-bottom-right-radius:0}.tp-rotv.tp-rotv-not .tp-rotv_b{display:none}.tp-rotv_b:disabled .tp-rotv_m{display:none}.tp-rotv_c>.tp-fldv.tp-v-lst>.tp-fldv_c{border-bottom-left-radius:var(--bs-br);border-bottom-right-radius:var(--bs-br)}.tp-rotv_c>.tp-fldv.tp-v-lst>.tp-fldv_i{border-bottom-left-radius:var(--bs-br)}.tp-rotv_c>.tp-fldv.tp-v-lst:not(.tp-fldv-expanded)>.tp-fldv_b{border-bottom-left-radius:var(--bs-br);border-bottom-right-radius:var(--bs-br)}.tp-rotv_c .tp-fldv.tp-v-vlst:not(.tp-fldv-expanded)>.tp-fldv_b{border-bottom-right-radius:var(--bs-br)}.tp-rotv.tp-rotv-not .tp-rotv_c>.tp-fldv.tp-v-fst{margin-top:calc(-1*var(--cnt-v-p))}.tp-rotv.tp-rotv-not .tp-rotv_c>.tp-fldv.tp-v-fst>.tp-fldv_b{border-top-left-radius:var(--bs-br);border-top-right-radius:var(--bs-br)}.tp-rotv_c>.tp-tabv.tp-v-lst>.tp-tabv_c{border-bottom-left-radius:var(--bs-br);border-bottom-right-radius:var(--bs-br)}.tp-rotv_c>.tp-tabv.tp-v-lst>.tp-tabv_i{border-bottom-left-radius:var(--bs-br)}.tp-rotv.tp-rotv-not .tp-rotv_c>.tp-tabv.tp-v-fst{margin-top:calc(-1*var(--cnt-v-p))}.tp-rotv.tp-rotv-not .tp-rotv_c>.tp-tabv.tp-v-fst>.tp-tabv_t{border-top-left-radius:var(--bs-br);border-top-right-radius:var(--bs-br)}.tp-rotv.tp-v-disabled,.tp-rotv .tp-v-disabled{pointer-events:none}.tp-rotv.tp-v-hidden,.tp-rotv .tp-v-hidden{display:none}'
            ), this.pool_.getAll().forEach((e => {
            this.embedPluginStyle_(e)
          })), this.registerPlugin({
            plugins: [$i, Xi, ze, Ji]
          })
        }
      }, e.SeparatorApi = Me, e.SliderApi = Qi, e.TabApi = Fe, e.TabPageApi = Ne, e.TextApi = qi, e
      .TpChangeEvent = n, e.VERSION = eo, Object.defineProperty(e, "__esModule", {
        value: !0
      })
  }(t)
}

// } // end module 578
