/**
 * @layer other
 * @webpackModule 282
 * 从 webgi-bundle.mjs 拆解 — 仅供阅读
 * 运行时请使用 src/webgi/public-api.js
 */
// 282: function(e,t) {
function(e, t) {
  ! function(e) {
    const t = "tp";

    function r(e) {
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

    function n(e) {
      return {
        custom: t => r(t)(e),
        boolean: r((e => "boolean" == typeof e ? e : void 0))(e),
        number: r((e => "number" == typeof e ? e : void 0))(e),
        string: r((e => "string" == typeof e ? e : void 0))(e),
        function: r((e => "function" == typeof e ? e : void 0))(e),
        constant: t => r((e => e === t ? t : void 0))(e),
        raw: r((e => e))(e),
        object: t => r((e => {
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
        array: t => r((e => {
          if (Array.isArray(e)) return r = t, e.reduce(((e, t) => {
            if (void 0 === e) return;
            const n = r(t);
            return n.succeeded && void 0 !== n.value ? [...e, n.value] : void 0
          }), []);
          var r
        }))(e)
      }
    }
    const i = {
      optional: n(!0),
      required: n(!1)
    };

    function o(e) {
      return t => t.toFixed(Math.max(Math.min(e, 20), 0))
    }

    function s(e) {
      return [e[0], e[1], e[2]]
    }

    function a(e) {
      return t => function(e, t) {
        const r = o("float" === t ? 2 : 0);
        return `rgb(${s(e.getComponents("rgb",t)).map((e=>r(e))).join(", ")})`
      }(t, e)
    }

    function l(e) {
      return t => function(e, t) {
        const r = o(2),
          n = o("float" === t ? 2 : 0);
        return `rgba(${e.getComponents("rgb",t).map(((e,t)=>(3===t?r:n)(e))).join(", ")})`
      }(t, e)
    }

    function c(e) {
      return t => function(e, t) {
        const r = o("float" === t ? 2 : 0),
          n = ["r", "g", "b"];
        return `{${s(e.getComponents("rgb",t)).map(((e,t)=>`${n[t]}: ${r(e)}`)).join(", ")}}`
      }(t, e)
    }

    function u(e) {
      return t => function(e, t) {
        const r = o(2),
          n = o("float" === t ? 2 : 0),
          i = ["r", "g", "b", "a"];
        return `{${e.getComponents("rgb",t).map(((e,t)=>`${i[t]}: ${(3===t?r:n)(e)}`)).join(", ")}}`
      }(t, e)
    }

    function d(e, t, r, n) {
      return new(r || (r = Promise))((function(i, o) {
        function s(e) {
          try {
            l(n.next(e))
          } catch (e) {
            o(e)
          }
        }

        function a(e) {
          try {
            l(n.throw(e))
          } catch (e) {
            o(e)
          }
        }

        function l(e) {
          var t;
          e.done ? i(e.value) : (t = e.value, t instanceof r ? t : new r((function(e) {
            e(t)
          }))).then(s, a)
        }
        l((n = n.apply(e, t || [])).next())
      }))
    }

    function p(e) {
      return d(this, void 0, void 0, (function*() {
        const t = new Image;
        return t.crossOrigin = "anonymous", new Promise(((r, n) => {
          t.src = e, t.onload = () => {
            r(t)
          }, t.onerror = n
        }))
      }))
    }
    o(0), ["int", "float"].reduce(((e, t) => [...e, {
      format: {
        alpha: !1,
        mode: "rgb",
        notation: "func",
        type: t
      },
      stringifier: a(t)
    }, {
      format: {
        alpha: !0,
        mode: "rgb",
        notation: "func",
        type: t
      },
      stringifier: l(t)
    }, {
      format: {
        alpha: !1,
        mode: "rgb",
        notation: "object",
        type: t
      },
      stringifier: c(t)
    }, {
      format: {
        alpha: !0,
        mode: "rgb",
        notation: "object",
        type: t
      },
      stringifier: u(t)
    }]), []);
    const h = (m = "img", (e, r) => [t, "-", m, "v", e ? `_${e}` : "", r ? `-${r}` : ""].join(""));
    var m;
    class _ {
      constructor(e, t) {
        this.element = e.createElement("div"), this.element.classList.add(h()), t.viewProps
          .bindClassModifiers(this.element), this.input = e.createElement("input"), this.input
          .classList.add(h("input")), this.input.setAttribute("type", "file"), this.input
          .setAttribute("accept", t.extensions.join(",")), this.image_ = e.createElement("img"),
          this.image_.classList.add(h("image")), this.image_.classList.add(h(
            `image_${t.imageFit}`)), this.image_.crossOrigin = "anonymous", this.image_.onclick =
          e => {
            t.clickCallback ? t.clickCallback(e, this.input) : this.input.click()
          }, this.element.classList.add(h("area_root")), this.element.appendChild(this.image_),
          this.element.appendChild(this.input)
      }
      changeImage(e) {
        this.image_.src = e
      }
      changeDraggingState(e) {
        const t = this.element;
        e ? null == t || t.classList.add(h("area_dragging")) : null == t || t.classList.remove(h(
          "area_dragging"))
      }
    }
    let f = null;
    class g {
      constructor(e, t) {
        this.value = t.value, this.viewProps = t.viewProps, this.view = new _(e, {
            viewProps: this.viewProps,
            extensions: t.extensions,
            imageFit: t.imageFit,
            clickCallback: t.clickCallback
          }), this.onFile = this.onFile.bind(this), this.onDrop = this.onDrop.bind(this), this
          .onDragOver = this.onDragOver.bind(this), this.onDragLeave = this.onDragLeave.bind(
          this), this.view.input.addEventListener("change", this.onFile), this.view.element
          .addEventListener("drop", this.onDrop), this.view.element.addEventListener("dragover",
            this.onDragOver), this.view.element.addEventListener("dragleave", this.onDragLeave),
          this.viewProps.handleDispose((() => {
            this.view.input.removeEventListener("change", this.onFile), this.view.input
              .removeEventListener("drop", this.onDrop), this.view.input.removeEventListener(
                "dragover", this.onDragOver), this.view.input.removeEventListener("dragleave",
                this.onDragLeave)
          })), this.value.emitter.on("change", this.handleValueChange.bind(this)), this
          .handleValueChange()
      }
      onFile(e) {
        const t = (null == e ? void 0 : e.target).files;
        if (!t || !t.length) return;
        const r = t[0];
        this.setValue(r)
      }
      onDrop(e) {
        return d(this, void 0, void 0, (function*() {
          e.preventDefault();
          try {
            const {
              dataTransfer: t
            } = e, r = null == t ? void 0 : t.files[0];
            if (r) this.setValue(r);
            else {
              const e = null == t ? void 0 : t.getData("url");
              if (!e) throw new Error("No url");
              this.setValue(e)
            }
          } catch (e) {
            console.error("Could not parse the dropped image", e)
          } finally {
            this.view.changeDraggingState(!1)
          }
        }))
      }
      onDragOver(e) {
        e.preventDefault(), this.view.changeDraggingState(!0)
      }
      onDragLeave() {
        this.view.changeDraggingState(!1)
      }
      handleImage(e) {
        return d(this, void 0, void 0, (function*() {
          e instanceof HTMLImageElement ? this.updateImage(e.src) : "string" != typeof e &&
            e ? yield this.setValue(e): ("placeholder" !== e && e || (e = (yield this
              .handlePlaceholderImage()).src), this.updateImage(e))
        }))
      }
      updateImage(e) {
        this.view.changeImage(e)
      }
      setValue(e) {
        return d(this, void 0, void 0, (function*() {
          if (e instanceof HTMLImageElement) this.value.setRawValue(e);
          else if (e instanceof File) {
            const t = URL.createObjectURL(e) + "#" + e.name;
            e.src = t;
            const r = yield p(t).catch((() => {}));
            this.value.setRawValue(r || e)
          } else e ? this.value.setRawValue(yield p(e)) : this.value.setRawValue(yield this
            .handlePlaceholderImage())
        }))
      }
      handleValueChange() {
        this.handleImage(this.value.rawValue)
      }
      handlePlaceholderImage() {
        return d(this, void 0, void 0, (function*() {
          return f || (f = yield function() {
            const e = document.createElement("canvas");
            e.width = 320, e.height = 50;
            const t = e.getContext("2d");
            return t.fillStyle = "#00000004", t.fillRect(0, 0, e.width, e.height), t
              .fillStyle = "#eee", t.font =
              '1.25rem "Roboto Mono", "Source Code Pro", Menlo, Courier, monospace', t
              .textAlign = "center", t.textBaseline = "middle", t.fillText("No image",
                .5 * e.width, .5 * e.height), new Promise((t => {
                e.toBlob((e => {
                  const r = new Image;
                  r.src = URL.createObjectURL(e), r.isPlaceholder = !0, r
                    .onload = () => {
                      t(r)
                    }
                }))
              }))
          }()), f
        }))
      }
    }
    const v = [".jpg", ".png", ".gif"],
      y = {
        id: "input-image",
        type: "input",
        css: ".tp-imgv{-webkit-appearance:none;-moz-appearance:none;appearance:none;background-color:rgba(0,0,0,0);border-width:0;font-family:inherit;font-size:inherit;font-weight:inherit;margin:0;outline:none;padding:0}.tp-imgv{background-color:var(--in-bg);border-radius:var(--elm-br);box-sizing:border-box;color:var(--in-fg);font-family:inherit;height:var(--bld-us);line-height:var(--bld-us);min-width:0;width:100%}.tp-imgv:hover{background-color:var(--in-bg-h)}.tp-imgv:focus{background-color:var(--in-bg-f)}.tp-imgv:active{background-color:var(--in-bg-a)}.tp-imgv:disabled{opacity:.5}:root{--tp-plugin-image-dragging-color: hsla(230, 100%, 66%, 1.00)}.tp-imgv{cursor:pointer;display:inline-flex;height:auto !important;max-height:calc(var(--bld-us)*3);border-radius:4px;position:relative}.tp-imgv.tp-v-disabled{opacity:.5}.tp-imgv_input{width:0;height:0;pointer-events:none;visibility:hidden}.tp-imgv_image{width:100%;height:-moz-max-content;height:max-content;max-height:calc(var(--bld-us)*3);border:0}.tp-imgv_image_contain{-o-object-fit:contain;object-fit:contain}.tp-imgv_image_cover{-o-object-fit:cover;object-fit:cover}.tp-imgv_area_root{transition:opacity .16s ease-in-out}.tp-imgv_area_dragging{border:2px dashed var(--tp-plugin-image-dragging-color);border-radius:4px;opacity:.6}",
        accept(e, t) {
          if (!(e instanceof HTMLImageElement || "string" == typeof e)) return null;
          const r = i,
            n = function(e, t) {
              const r = i.required.object(t)(e);
              return r.succeeded ? r.value : void 0
            }(t, {
              view: r.required.constant("input-image"),
              acceptUrl: r.optional.boolean,
              clickCallback: r.optional.function,
              imageFit: r.optional.custom((e => "contain" === e || "cover" === e ? e : void 0)),
              extensions: r.optional.array(r.required.string)
            });
          return n ? {
            initialValue: e,
            params: n
          } : null
        },
        binding: {
          reader(e) {
            return e => void 0 !== e.src ? "" === e.src ? "placeholder" : e.src : e
          },
          writer(e) {
            return (e, t) => {
              e.write(t)
            }
          }
        },
        controller(e) {
          var t, r;
          return new g(e.document, {
            value: e.value,
            imageFit: null !== (t = e.params.imageFit) && void 0 !== t ? t : "cover",
            clickCallback: e.params.clickCallback,
            viewProps: e.viewProps,
            extensions: null !== (r = e.params.extensions) && void 0 !== r ? r : v
          })
        }
      },
      b = y;
    e.plugin = b, Object.defineProperty(e, "__esModule", {
      value: !0
    })
  }(t)
}

// } // end module 282
