/**
 * @layer unique
 * @file css3d-renderer-plugin.js
 * @size 12143 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

class CSS3DObject extends three_module.Object3D /* B69 */ {
  constructor(e = document.createElement("div")) {
    super(), this.isCSS3DObject = !0, this.element = e, this.element.style.position =
      "absolute", this.element.style.pointerEvents = "auto", this.element.style.userSelect =
      "none", this.element.setAttribute("draggable", !1), this.addEventListener("removed", (
        function() {
          this.traverse((function(e) {
            e.element instanceof Element && null !== e.element.parentNode && e.element
              .parentNode.removeChild(e.element)
          }))
        }))
  }
  copy(e, t) {
    return super.copy(e, t), this.element = e.element.cloneNode(!0), this
  }
}
class CSS3DSprite extends CSS3DObject {
  constructor(e) {
    super(e), this.isCSS3DSprite = !0, this.rotation2D = 0
  }
  copy(e, t) {
    return super.copy(e, t), this.rotation2D = e.rotation2D, this
  }
}
const _matrix = new three_module.Matrix4 /* kn4 */,
  _matrix2 = new three_module.Matrix4 /* kn4 */;
class CSS3DRenderer {
  constructor(e = {}) {
    const t = this;
    let r, n, i, o;
    const s = {
        camera: {
          style: ""
        },
        objects: new WeakMap
      },
      a = void 0 !== e.element ? e.element : document.createElement("div");
    a.style.overflow = "hidden", this.domElement = a;
    const l = document.createElement("div");
    l.style.transformOrigin = "0 0", l.style.pointerEvents = "none", a.appendChild(l);
    const c = document.createElement("div");

    function u(e) {
      return Math.abs(e) < 1e-10 ? 0 : e
    }

    function d(e) {
      const t = e.elements;
      return "matrix3d(" + u(t[0]) + "," + u(-t[1]) + "," + u(t[2]) + "," + u(t[3]) + "," + u(t[
          4]) + "," + u(-t[5]) + "," + u(t[6]) + "," + u(t[7]) + "," + u(t[8]) + "," + u(-t[9]) +
        "," + u(t[10]) + "," + u(t[11]) + "," + u(t[12]) + "," + u(-t[13]) + "," + u(t[14]) +
        "," + u(t[15]) + ")"
    }

    function p(e) {
      const t = e.elements;
      return "translate(-50%,-50%)matrix3d(" + u(t[0]) + "," + u(t[1]) + "," + u(t[2]) + "," + u(
          t[3]) + "," + u(-t[4]) + "," + u(-t[5]) + "," + u(-t[6]) + "," + u(-t[7]) + "," + u(t[
          8]) + "," + u(t[9]) + "," + u(t[10]) + "," + u(t[11]) + "," + u(t[12]) + "," + u(t[
        13]) + "," + u(t[14]) + "," + u(t[15]) + ")"
    }

    function h(e, r, n, i) {
      if (e.isCSS3DObject) {
        const i = !0 === e.visible && !0 === e.layers.test(n.layers);
        if (e.element.style.display = !0 === i ? "" : "none", !0 === i) {
          let i;
          e.onBeforeRender(t, r, n), e.isCSS3DSprite ? (_matrix.copy(n.matrixWorldInverse),
            _matrix.transpose(), 0 !== e.rotation2D && _matrix.multiply(_matrix2.makeRotationZ(e
              .rotation2D)), e.matrixWorld.decompose(_position, _quaternion, _scale), _matrix
            .setPosition(_position), _matrix.scale(_scale), _matrix.elements[3] = 0, _matrix
            .elements[7] = 0, _matrix.elements[11] = 0, _matrix.elements[15] = 1, i = p(_matrix)
            ) : i = p(e.matrixWorld);
          const o = e.element,
            a = s.objects.get(e);
          if (void 0 === a || a.style !== i) {
            o.style.transform = i;
            const t = {
              style: i
            };
            s.objects.set(e, t)
          }
          o.parentNode !== c && c.appendChild(o), e.onAfterRender(t, r, n)
        }
      }
      for (let t = 0, o = e.children.length; t < o; t++) h(e.children[t], r, n, i)
    }
    c.style.transformStyle = "preserve-3d", l.appendChild(c), this.getSize = function() {
      return {
        width: r,
        height: n
      }
    }, this.render = function(e, t) {
      const a = t.projectionMatrix.elements[5] * o;
      let p, m;
      t.view && t.view.enabled ? (l.style.transform =
          `translate( ${-t.view.offsetX*(r/t.view.width)}px, ${-t.view.offsetY*(n/t.view.height)}px )`,
          l.style.transform +=
          `scale( ${t.view.fullWidth/t.view.width}, ${t.view.fullHeight/t.view.height} )`) : l
        .style.transform = "", !0 === e.matrixWorldAutoUpdate && e.updateMatrixWorld(), null ===
        t.parent && !0 === t.matrixWorldAutoUpdate && t.updateMatrixWorld(), t
        .isOrthographicCamera && (p = -(t.right + t.left) / 2, m = (t.top + t.bottom) / 2);
      const _ = t.view && t.view.enabled ? t.view.height / t.view.fullHeight : 1,
        f = t.isOrthographicCamera ? `scale( ${_} )scale(` + a + ")translate(" + u(p) + "px," +
        u(m) + "px)" + d(t.matrixWorldInverse) : `scale( ${_} )translateZ(` + a + "px)" + d(t
          .matrixWorldInverse),
        g = (t.isPerspectiveCamera ? "perspective(" + a + "px) " : "") + f + "translate(" + i +
        "px," + o + "px)";
      s.camera.style !== g && (c.style.transform = g, s.camera.style = g), h(e, e, t, f)
    }, this.setSize = function(e, t) {
      r = e, n = t, i = r / 2, o = n / 2, a.style.width = e + "px", a.style.height = t + "px", l
        .style.width = e + "px", l.style.height = t + "px", c.style.width = e + "px", c.style
        .height = t + "px"
    }
  }
}
var CSS3DRendererPlugin_decorate = function(e, t, r, n) {
  var i, o = arguments.length,
    s = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, r) : n;
  if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) s = Reflect.decorate(e,
    t, r, n);
  else
    for (var a = e.length - 1; a >= 0; a--)(i = e[a]) && (s = (o < 3 ? i(s) : o > 3 ? i(t, r, s) :
      i(t, r)) || s);
  return o > 3 && s && Object.defineProperty(t, r, s), s
};
let CSS3DRendererPlugin = class extends AViewerPlugin {
  constructor(e = !0) {
    super(), this._scene = new three_module.Scene /* Z58 */, this.overCanvas = !0, this._trackers = [], this
      .attachIFrameToSelected = async () => {
          var e, t, r, n, i;
          const o = null === (t = null === (e = this._viewer) || void 0 === e ? void 0 : e
            .getPlugin(PickingPlugin)) || void 0 === t ? void 0 : t.getSelectedObject();
          if (!(null == o ? void 0 : o.geometry)) return void await (null === (r = this
            ._viewer) || void 0 === r ? void 0 : r.alert(
              "No Geometry: Selected object must have a geometry to apply the iframe to"));
          const s = await (null === (n = this._viewer) || void 0 === n ? void 0 : n.prompt(
            "URL: Enter the url for the webpage. (Make sure its allowed to be embedded in an iframe.)",
            "https://webgi.xyz/", !1)) || "https://webgi.pixotronics.com/";
          if (!s) return;
          const a = await (null === (i = this._viewer) || void 0 === i ? void 0 : i.prompt(
            "Width: Enter the width for the object.", "512", !1)) || "512";
          a && this.attachIFrame(o, s, parseInt(a))
        }, this._resizeObserver = new ResizeObserver((() => {
          var e;
          this.enabled && (null === (e = this._viewer) || void 0 === e || e.scene.setDirty({
            sceneUpdate: !0
          }))
        })), this.enabled = e, this._refreshCanvasInDOM = this._refreshCanvasInDOM.bind(this),
        this._refreshEnabled = this._refreshEnabled.bind(this)
  }
  _refreshEnabled() {}
  _refreshCanvasInDOM() {
    const e = this._viewer;
    e && this._renderer && (e.canvas.remove(), this.overCanvas ? this._renderer.domElement
      .insertAdjacentElement("afterbegin", e.canvas) : this._renderer.domElement.appendChild(e
        .canvas))
  }
  _initialize() {
    if (this._renderer) return;
    if (!this._viewer) return;
    this._renderer = new CSS3DRenderer;
    const e = this._viewer.renderer.rendererObject.getSize(new three_module.Vector2 /* I9Y */);
    this._renderer.setSize(e.width, e.height);
    const t = document.createElement("div");
    t.style.position = "absolute", t.style.top = "0", t.style.zIndex = "0", t.appendChild(this
        ._renderer.domElement), this._viewer.canvas.style.position = "absolute", this._viewer
      .canvas.style.top = "0", this._viewer.canvas.style.left = "0", this._viewer.canvas.style
      .zIndex = "0", this._viewer.container.appendChild(t), this._refreshCanvasInDOM(), this
      ._viewer.renderer.addEventListener("resize", (() => {
        if (!this._viewer || !this._renderer) return;
        const e = this._viewer.renderer.rendererObject.getSize(new three_module.Vector2 /* I9Y */);
        this._renderer.setSize(e.width, e.height)
      }))
  }
  async onAdded(e) {
    await super.onAdded(e);
    let t = !0,
      r = !0;
    e.addEventListener("postFrame", (n => {
      var i, o;
      t && this.enabled && (this._renderer || this._initialize(), this._renderer && (r &&
        this._trackers.forEach((e => {
          var t, r;
          let n = !0;
          const i = e.modelObj.material.side;
          if (i !== three_module.$EB) {
            const o = new three_module.Vector3 /* Pq0 */(0, 0, 1).applyQuaternion(e.cssObj
                .quaternion),
              s = null === (r = null === (t = this._viewer) || void 0 === t ?
                void 0 : t.scene.activeCamera) || void 0 === r ? void 0 : r
              .cameraObject,
              a = o.dot(s.getWorldDirection(new three_module.Vector3 /* Pq0 */));
            n = i === three_module.BackSide /* hsX */ ? a > 0 : a < 0
          }
          e.cssObj.element.style.visibility = n ? "visible" : "hidden"
        })), this._trackers.filter((e => e.dirty)).forEach((e => this._syncProperties(
          e))), null === (i = this._renderer) || void 0 === i || i.render(this._scene,
          null === (o = e.scene.activeCamera) || void 0 === o ? void 0 : o
          .cameraObject), t = !1))
    })), e.addEventListener("update", (e => {
      this.enabled && (t = this._trackers.length > 0)
    })), e.scene.addEventListener("sceneUpdate", (e => {
      this.enabled && (this._trackers.forEach((e => e.dirty = !0)), t = this._trackers
        .length > 0)
    })), e.scene.addEventListener("activeCameraUpdate", (e => {
      this.enabled && (t = this._trackers.length > 0, r = !0)
    }));
    let n = !1;
    const i = new three_module.Raycaster /* tBo */;
    e.container.addEventListener("mousemove", (e => {
      if (!this.enabled || !this._viewer || this.overCanvas) return;
      const t = this._viewer.canvas.getBoundingClientRect(),
        r = (e.clientX - t.x) / t.width * 2 - 1,
        o = -(e.clientY - t.y) / t.height * 2 + 1;
      i.setFromCamera({
        x: r,
        y: o
      }, this._viewer.scene.activeCamera.cameraObject);
      const s = this._trackers.map((e => e.modelObj)),
        a = i.intersectObjects(s, !1);
      if (console.log(a), a.length) return this._viewer.canvas.style.pointerEvents =
        "none", n = !0, void console.log(this._viewer.canvas.style.pointerEvents);
      n && (this._viewer.canvas.style.pointerEvents = "auto", n = !1)
    }))
  }
  attachIFrame(e, t, r) {
    const n = computeGeometrySize(e.modelObject),
      i = createIFrameCSS3DObject(t, r, r * n.y / n.x, (() => {
        var t;
        return null === (t = e.setDirty) || void 0 === t ? void 0 : t.call(e)
      }));
    return this.attachCSS3DObject(i, e), i
  }
  attachCSS3DObject(e, t) {
    var r, n, i, o, s;
    if (this._trackers.push({
        cssObj: e,
        modelObj: t.modelObject,
        dirty: !0
      }), e.element && (this._resizeObserver.observe(e.element), e.element
        .__isCSS3DObjectElement = !0, console.log(e.element, e.element.__isCSS3DObjectElement)),
      t.userData.__oldMaterial = t.material, !t.setMaterial) throw "model not processed?";
    const a = null === (r = this._viewer) || void 0 === r ? void 0 : r.createMaterial("basic", {
      opacity: 0,
      color: new three_module.Color /* Q1f */("black"),
      blending: three_module.NormalBlending /* XIg */,
      side: three_module.FrontSide /* hB5 */
    });
    if (!a) throw "cannot create mat";
    a.userData.forcedLinearDepth = 0, null === (n = t.setMaterial) || void 0 === n || n.call(t,
        a), computeAverageGeometryNormal(t.modelObject), computeGeometryCenter(t.modelObject),
      computeGeometrySize(t.modelObject), this._scene.add(e), null === (o = null === (i = this
        .uiConfig) || void 0 === i ? void 0 : i.uiRefresh) || void 0 === o || o.call(i),
      null === (s = t.setDirty) || void 0 === s || s.call(t)
  }
  _syncProperties(e) {
    const t = e.modelObj,
      r = e.cssObj;
    t.updateMatrixWorld();
    const n = e.cssObj.element.clientWidth < 1.5 ? 0 : (e.cssObj.element.clientWidth - 1.5) /
      computeGeometrySize(t).x,
      i = computeAverageGeometryNormal(t);
    r.quaternion.setFromUnitVectors(new three_module.Vector3 /* Pq0 */(0, 0, 1), i), r.position.copy(
        computeGeometryCenter(t)), r.scale.set(1, 1, 1).multiplyScalar(1 / n), r
      .updateMatrixWorld(), r.applyMatrix4(t.matrixWorld), e.dirty = !1
  }
  async onDispose(e) {
    return this._resizeObserver.disconnect(), super.onDispose(e)
  }
};

function createIFrameCSS3DObject(e, t, r, n) {
  const i = document.createElement("div");
  i.style.width = t.toString() + "px", i.style.height = r.toString() + "px", i.style
    .backgroundColor = "transparent";
  const o = document.createElement("iframe", {
    is: "x-frame-bypass"
  });
  o.style.width = "100%", o.style.height = "100%", o.style.border = "0px";
  const s = () => {
    var e, t;
    try {
      o.contentWindow.name
    } catch (r) {
      ("string" == typeof r ? r : null !== (t = null === (e = null == r ? void 0 : r.toString) ||
        void 0 === e ? void 0 : e.call(r)) && void 0 !== t ? t : "").includes("cross-origin") ?
        console.warn(
          "Trying to load cross-origin scripts, Install chrome extension if not able to load: https://chrome.google.com/webstore/detail/ignore-x-frame-headers/gleekbfjekiniecknbkamfmkohkpodhe"
          ) : console.error(r)
    }
    n(), o.removeEventListener("load", s)
  };
  return o.addEventListener("load", s), o.src = e, i.appendChild(o), new CSS3DObject(i)
}

function computeAverageGeometryNormal(e) {
  if (e.geometry.userData.geometryNormal) return e.geometry.userData.geometryNormal;
  const t = e.geometry.attributes.normal,
    r = new three_module.Vector3 /* Pq0 */,
    n = new three_module.Vector3 /* Pq0 */;
  for (let e = 0, i = t.count; e < i; e++) r.fromBufferAttribute(t, e), n.add(r);
  return n.normalize(), e.geometry.userData.geometryNormal = n, n
}

function computeGeometryCenter(e) {
  if (e.geometry.userData.geometryCenter) return e.geometry.userData.geometryCenter;
  const t = e.geometry;
  if (!t) return new three_module.Vector3 /* Pq0 */(0, 0, 0);
  t.boundingBox || t.computeBoundingBox();
  const r = t.boundingBox.getCenter(new three_module.Vector3 /* Pq0 */);
  return e.geometry.userData.geometryCenter = r, r
}

function computeGeometrySize(e, t = new three_module.Vector3 /* Pq0 */(0, 0, 1)) {
  if (e.geometry.userData.geometrySize) return e.geometry.userData.geometrySize;
  const r = e.geometry;
  if (!r) return new three_module.Vector3 /* Pq0 */(0, 0, 0);
  const n = r.clone();
  n.applyMatrix4((new three_module.Matrix4 /* kn4 */).makeRotationFromQuaternion((new three_module.Quaternion /* PTz */)
    .setFromUnitVectors(t, computeAverageGeometryNormal(e)).invert())), n.computeBoundingBox();
  const i = n.boundingBox.getSize(new three_module.Vector3 /* Pq0 */);
  return e.geometry.userData.geometrySize = i, n.dispose(), i
}
CSS3DRendererPlugin.PluginType = "CSS3DRenderer", CSS3DRendererPlugin_decorate([uiToggle("Enabled"),
    I(CSS3DRendererPlugin.prototype._refreshEnabled), serialize()
  ], CSS3DRendererPlugin.prototype, "enabled", void 0), CSS3DRendererPlugin_decorate([uiToggle(
      "Over canvas"), I(CSS3DRendererPlugin.prototype._refreshCanvasInDOM), serialize()],
    CSS3DRendererPlugin.prototype, "overCanvas", void 0), CSS3DRendererPlugin_decorate([uiButton(
    "Attach iframe")], CSS3DRendererPlugin.prototype, "attachIFrameToSelected", void 0),
  CSS3DRendererPlugin = CSS3DRendererPlugin_decorate([uiFolder("CSS3D Renderer")],
    CSS3DRendererPlugin);

