/**
 * @layer runtime
 * @role webpack require 引导
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 */

/* ═══════════════════════════════════════════════════════════════
 * Webpack 运行时引导（webgi-bundle.mjs 入口逻辑）
 *
 * 全局状态：模块表 __webpackgi_modules__、缓存 __webpackgi_module_cache__
 * 下列变量为 chunk 加载与命名空间辅助（leafPrototypes / inProgress 等）
 * ═══════════════════════════════════════════════════════════════ */
= {}, leafPrototypes, getProto, inProgress, dataWebpackPrefix;

/* ── 1. 模块加载核心 ──
 * __webpackgi_require__(moduleId)
 *   → 查缓存 __webpackgi_module_cache__[id]
 *   → 未命中则创建 { id, exports } 并执行 __webpackgi_modules__[id]
 *   → 返回 module.exports
 */
function __webpackgi_require__(e) {
  var t = __webpackgi_module_cache__[e];
  if (void 0 !== t) return t.exports;
  var r = __webpackgi_module_cache__[e] = {
    id: e,
    exports: {}
  };
  return __webpackgi_modules__[e].call(r.exports, r, r.exports, __webpackgi_require__), r.exports
}
/* ── 2. 运行时辅助方法 ──
 * .m   模块表引用
 * .n   默认导出包装（__esModule → .default）
 * .t   命名空间 / 动态 import 兼容
 * .d   Object.defineProperty getter 批量定义
 * .f   chunk 加载函数表
 * .e   Promise.all 并行拉取 chunk
 * .u   chunk 文件名：{id}.mjs
 * .o   hasOwnProperty
 * .l   动态插入 <script type="module"> 加载 chunk
 * .r   标记 __esModule + Symbol.toStringTag
 */
__webpackgi_require__.m = __webpackgi_modules__, __webpackgi_require__.n = function(e) {
    var t = e && e.__esModule ? function() {
      return e.default
    } : function() {
      return e
    };
    return __webpackgi_require__.d(t, {
      a: t
    }), t
  }, getProto = Object.getPrototypeOf ? function(e) {
    return Object.getPrototypeOf(e)
  } : function(e) {
    return e.__proto__
  }, __webpackgi_require__.t = function(e, t) {
    if (1 & t && (e = this(e)), 8 & t) return e;
    if ("object" == typeof e && e) {
      if (4 & t && e.__esModule) return e;
      if (16 & t && "function" == typeof e.then) return e
    }
    var r = Object.create(null);
    __webpackgi_require__.r(r);
    var n = {};
    leafPrototypes = leafPrototypes || [null, getProto({}), getProto([]), getProto(getProto)];
    for (var i = 2 & t && e;
      "object" == typeof i && !~leafPrototypes.indexOf(i); i = getProto(i)) Object
      .getOwnPropertyNames(i).forEach((function(t) {
        n[t] = function() {
          return e[t]
        }
      }));
    return n.default = function() {
      return e
    }, __webpackgi_require__.d(r, n), r
  }, __webpackgi_require__.d = function(e, t) {
    for (var r in t) __webpackgi_require__.o(t, r) && !__webpackgi_require__.o(e, r) && Object
      .defineProperty(e, r, {
        enumerable: !0,
        get: t[r]
      })
  }, __webpackgi_require__.f = {}, __webpackgi_require__.e = function(e) {
    return Promise.all(Object.keys(__webpackgi_require__.f).reduce((function(t, r) {
      return __webpackgi_require__.f[r](e, t), t
    }), []))
  }, __webpackgi_require__.u = function(e) {
    return e + ".mjs"
  }, __webpackgi_require__.o = function(e, t) {
    return Object.prototype.hasOwnProperty.call(e, t)
  }, inProgress = {}, dataWebpackPrefix = "webgi:", __webpackgi_require__.l = function(e, t, r, n) {
    if (inProgress[e]) inProgress[e].push(t);
    else {
      var i, o;
      if (void 0 !== r)
        for (var s = document.getElementsByTagName("script"), a = 0; a < s.length; a++) {
          var l = s[a];
          if (l.getAttribute("src") == e || l.getAttribute("data-webpack") == dataWebpackPrefix +
            r) {
            i = l;
            break
          }
        }
      i || (o = !0, (i = document.createElement("script")).type = "module", i.charset = "utf-8", i
          .timeout = 120, __webpackgi_require__.nc && i.setAttribute("nonce", __webpackgi_require__
            .nc), i.setAttribute("data-webpack", dataWebpackPrefix + r), i.src = e), inProgress[
        e] = [t];
      var c = function(t, r) {
          i.onerror = i.onload = null, clearTimeout(u);
          var n = inProgress[e];
          if (delete inProgress[e], i.parentNode && i.parentNode.removeChild(i), n && n.forEach((
              function(e) {
                return e(r)
              })), t) return t(r)
        },
        u = setTimeout(c.bind(null, void 0, {
          type: "timeout",
          target: i
        }), 12e4);
      i.onerror = c.bind(null, i.onerror), i.onload = c.bind(null, i.onload), o && document.head
        .appendChild(i)
    }
  }, __webpackgi_require__.r = function(e) {
    "undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(e, Symbol
      .toStringTag, {
        value: "Module"
      }), Object.defineProperty(e, "__esModule", {
      value: !0
    })
  },
/* ── 3. publicPath ──
 * 从 import.meta.url 去掉 hash/query/文件名，追加 "../../"
 * 结果写入 __webpackgi_require__.p，供 .l() 拼接 chunk URL
 */
  function() {
    var e;
    if ("string" == typeof import.meta.url && (e = import.meta.url), !e) throw new Error(
      "Automatic publicPath is not supported in this browser");
    e = e.replace(/#.*$/, "").replace(/\?.*$/, "").replace(/\/[^\/]+$/, "/"), __webpackgi_require__
      .p = e + "../../"
  }(),
/* ── 4. 异步 chunk 加载 ──
 * __webpackgi_require__.f.j：按 chunk id 创建 Promise，调用 .l() 拉取 .mjs
 * self.webpackChunkwebgi 队列：push 时合并模块并 resolve 等待中的 Promise
 * chunk 573 为初始已加载块（状态 0 = ready）
 */
  function() {
    var e = {
      573: 0
    };
    __webpackgi_require__.f.j = function(t, r) {
      var n = __webpackgi_require__.o(e, t) ? e[t] : void 0;
      if (0 !== n)
        if (n) r.push(n[2]);
        else {
          var i = new Promise((function(r, i) {
            n = e[t] = [r, i]
          }));
          r.push(n[2] = i);
          var o = __webpackgi_require__.p + __webpackgi_require__.u(t),
            s = new Error;
          __webpackgi_require__.l(o, (function(r) {
            if (__webpackgi_require__.o(e, t) && (0 !== (n = e[t]) && (e[t] = void 0), n)) {
              var i = r && ("load" === r.type ? "missing" : r.type),
                o = r && r.target && r.target.src;
              s.message = "Loading chunk " + t + " failed.\n(" + i + ": " + o + ")", s
                .name = "ChunkLoadError", s.type = i, s.request = o, n[1](s)
            }
          }), "chunk-" + t, t)
        }
    };
    var t = function(t, r) {
        var n, i, o = r[0],
          s = r[1],
          a = r[2],
          l = 0;
        if (o.some((function(t) {
            return 0 !== e[t]
          }))) {
          for (n in s) __webpackgi_require__.o(s, n) && (__webpackgi_require__.m[n] = s[n]);
          a && a(__webpackgi_require__)
        }
        for (t && t(r); l < o.length; l++) i = o[l], __webpackgi_require__.o(e, i) && e[i] && e[i][
          0](), e[i] = 0
      },
      r = self.webpackChunkwebgi = self.webpackChunkwebgi || [];
    r.forEach(t.bind(null, 0)), r.push = t.bind(null, r.push.bind(r))
  }(), __webpackgi_require__.nc = void 0;
/* ── 5. 公共导出表 ──
 * __webpackgi_exports__：混淆键 → getter，映射到应用符号或 three_module.*
 * 末尾 export { … } 再导出为 ESM（见 export-bootstrap.js）
 * WebGI 专属符号清单 → runtime/webgi-only-exports.json
 */
var __webpackgi_exports__ = {},
  ViewerState;
__webpackgi_require__.d(__webpackgi_exports__, {
    CZu: function() {
      return AAssetManagerProcessStatePlugin
    },
    FV: function() {
      return three_module.FV
    },
    oK2: function() {
      return ACameraControlsPlugin
    },
    SLH: function() {
      return ACanvasRecorder
    },
    yo9: function() {
      return ALL_WEBGI_EXTENSIONS
    },
    YJd: function() {
      return AMaterialManager
    },
    qnC: function() {
      return ARPlacementBox
    },
    TtJ: function() {
      return ARPlugin
    },
    rUH: function() {
      return ARTouchInputHelper
    },
    oAs: function() {
      return AShaderMaterial2
    },
    $fV: function() {
      return AViewerPlugin
    },
    upe: function() {
      return AWSClientPlugin
    },
    yPJ: function() {
      return AddBlendPass
    },
    gO9: function() {
      return three_module.gO9
    },
    XrR: function() {
      return three_module.XrR
    },
    DAe: function() {
      return three_module.DAe
    },
    EZo: function() {
      return three_module.EZo
    },
    LAk: function() {
      return three_module.LAk
    },
    wrO: function() {
      return three_module.wrO
    },
    FFZ: function() {
      return three_module.FFZ
    },
    lGu: function() {
      return three_module.lGu
    },
    sKt: function() {
      return three_module.sKt
    },
    $p8: function() {
      return three_module.$p8
    },
    nJr: function() {
      return AmbientLight2
    },
    pPE: function() {
      return three_module.pPE
    },
    tz3: function() {
      return three_module.tz3
    },
    kEx: function() {
      return three_module.kEx
    },
    Iw4: function() {
      return three_module.Iw4
    },
    P5j: function() {
      return three_module.P5j
    },
    AKb: function() {
      return three_module.AKb
    },
    GXy: function() {
      return AnisotropyPlugin
    },
    ibB: function() {
      return three_module.ibB
    },
    nZQ: function() {
      return three_module.nZQ
    },
    E0M: function() {
      return three_module.E0M
    },
    GLG: function() {
      return AssetExporter
    },
    $VP: function() {
      return AssetExporterPlugin
    },
    NeI: function() {
      return AssetImporter
    },
    rzc: function() {
      return AssetManagerBasicPopupPlugin
    },
    Kiu: function() {
      return AssetManagerLoadingBarPlugin
    },
    XDT: function() {
      return AssetManagerPlugin
    },
    XiN: function() {
      return AsyncGzip
    },
    _I9: function() {
      return AsyncDecompress
    },
    ShE: function() {
      return AsyncDeflate
    },
    OXP: function() {
      return AsyncGunzip
    },
    JZ8: function() {
      return AsyncGzip
    },
    gS4: function() {
      return AsyncInflate
    },
    eFx: function() {
      return AsyncUnzipInflate
    },
    peq: function() {
      return AsyncUnzlib
    },
    hw0: function() {
      return AsyncZipDeflate
    },
    _DG: function() {
      return AsyncZlib
    },
    BER: function() {
      return three_module.BER
    },
    fP5: function() {
      return three_module.fP5
    },
    CwR: function() {
      return three_module.CwR
    },
    UtX: function() {
      return three_module.UtX
    },
    Pf$: function() {
      return three_module.Pf$
    },
    Am1: function() {
      return three_module.Am1
    },
    IzY: function() {
      return three_module.IzY
    },
    hsX: function() {
      return three_module.hsX
    },
    XFr: function() {
      return BackgroundPresetGroup
    },
    Eh1: function() {
      return BaseGroundPlugin
    },
    RJS: function() {
      return BaseRenderer
    },
    Rkk: function() {
      return three_module.Rkk
    },
    bTm: function() {
      return three_module.bTm
    },
    $Ed: function() {
      return three_module.$Ed
    },
    Otl: function() {
      return BeringRingAnimation
    },
    pOj: function() {
      return BlobLoader
    },
    jg0: function() {
      return BloomPlugin
    },
    $Kf: function() {
      return three_module.$Kf
    },
    YOZ: function() {
      return three_module.YOZ
    },
    UtB: function() {
      return three_module.UtB
    },
    NRn: function() {
      return three_module.NRn
    },
    DYt: function() {
      return Box3B
    },
    BND: function() {
      return three_module.BND
    },
    iNn: function() {
      return three_module.iNn
    },
    IWo: function() {
      return three_module.IWo
    },
    SYd: function() {
      return BoxSelectionWidget
    },
    THS: function() {
      return three_module.THS
    },
    LoY: function() {
      return three_module.LoY
    },
    SUR: function() {
      return three_module.SUR
    },
    tJf: function() {
      return three_module.tJf
    },
    Y3u: function() {
      return CSGPluginBSP
    },
    poD: function() {
      return CSGPluginBVH
    },
    gaG: function() {
      return CSGPluginBase
    },
    z0x: function() {
      return CSS3DRendererPlugin
    },
    l2R: function() {
      return three_module.l2R
    },
    i7d: function() {
      return three_module.i7d
    },
    mL7: function() {
      return CameraController
    },
    WTh: function() {
      return three_module.WTh
    },
    l5h: function() {
      return CameraUiPlugin
    },
    hzv: function() {
      return CameraView
    },
    f_U: function() {
      return CameraViewControlPlugin
    },
    sxt: function() {
      return CameraViewPlugin
    },
    af0: function() {
      return CannonPhysicsPlugin
    },
    Phj: function() {
      return CanvasMediaRecorder
    },
    p5D: function() {
      return CanvasRecorder
    },
    CS6: function() {
      return CanvasRecorderPlugin
    },
    aKT: function() {
      return CanvasSnipper
    },
    RzO: function() {
      return CanvasSnipperPlugin
    },
    GOR: function() {
      return three_module.GOR
    },
    qU7: function() {
      return three_module.qU7
    },
    B6O: function() {
      return three_module.B6O
    },
    z1d: function() {
      return ChromaticAberrationPlugin
    },
    nNL: function() {
      return three_module.nNL
    },
    tcD: function() {
      return three_module.tcD
    },
    ghU: function() {
      return three_module.ghU
    },
    Dk8: function() {
      return ClearcoatTintPlugin
    },
    zD7: function() {
      return three_module.zD7
    },
    Q1f: function() {
      return three_module.Q1f
    },
    T6I: function() {
      return three_module.T6I
    },
    ppV: function() {
      return three_module.ppV
    },
    FvD: function() {
      return CombinedPostPlugin
    },
    n3b: function() {
      return Gzip
    },
    iOZ: function() {
      return three_module.iOZ
    },
    c5h: function() {
      return three_module.c5h
    },
    YSM: function() {
      return three_module.FvD
    },
    YRT: function() {
      return three_module.YRT
    },
    qFE: function() {
      return three_module.qFE
    },
    e0p: function() {
      return three_module.e0p
    },
    RrE: function() {
      return three_module.RrE
    },
    fCM: function() {
      return ContactShadowGroundPlugin
    },
    afc: function() {
      return CoreEditorApp
    },
    hLJ: function() {
      return CoreViewerApp
    },
    F1T: function() {
      return three_module.F1T
    },
    SXA: function() {
      return CubeNormalsCaptureHelper
    },
    hy7: function() {
      return three_module.hy7
    },
    xFO: function() {
      return three_module.xFO
    },
    b4q: function() {
      return three_module.b4q
    },
    ScU: function() {
      return three_module.ScU
    },
    Om: function() {
      return three_module.Om
    },
    Z0B: function() {
      return three_module.Z0B
    },
    s0K: function() {
      return three_module.s0K
    },
    Pdi: function() {
      return three_module.Pdi
    },
    Vb5: function() {
      return three_module.Vb5
    },
    Jnc: function() {
      return three_module.Jnc
    },
    ywQ: function() {
      return three_module.ywQ
    },
    WNZ: function() {
      return three_module.WNZ
    },
    Ipv: function() {
      return three_module.Ipv
    },
    jGm: function() {
      return three_module.jGm
    },
    Ogy: function() {
      return CustomAnimationHelper
    },
    xLk: function() {
      return CustomAnimationHelperPlugin
    },
    bCz: function() {
      return three_module.bCz
    },
    bGG: function() {
      return CustomBumpMapPlugin
    },
    g7M: function() {
      return three_module.g7M
    },
    Ho_: function() {
      return three_module.Ho_
    },
    hjs: function() {
      return three_module.hjs
    },
    Zn9: function() {
      return DRACOLoader2.Z
    },
    AHf: function() {
      return M
    },
    dYF: function() {
      return three_module.dYF
    },
    rFo: function() {
      return three_module.rFo
    },
    GYF: function() {
      return three_module.GYF
    },
    BRH: function() {
      return three_module.BRH
    },
    psi: function() {
      return DataUrlLoader
    },
    GxU: function() {
      return three_module.GxU
    },
    n2t: function() {
      return DebugPlugin
    },
    yuL: function() {
      return DecodeUTF8
    },
    YMq: function() {
      return Decompress
    },
    ROr: function() {
      return three_module.ROr
    },
    fJr: function() {
      return three_module.fJr
    },
    h_9: function() {
      return three_module.h_9
    },
    Gyi: function() {
      return Deflate
    },
    zdS: function() {
      return three_module.zdS
    },
    WCV: function() {
      return DepthOfFieldPass
    },
    _Vf: function() {
      return DepthOfFieldPlugin
    },
    dcC: function() {
      return three_module.dcC
    },
    VCu: function() {
      return three_module.VCu
    },
    Fvi: function() {
      return three_module.Fvi
    },
    n1S: function() {
      return DeviceOrientationControls2
    },
    sOF: function() {
      return DeviceOrientationControlsPlugin
    },
    aFP: function() {
      return DiamondMaterial
    },
    GMU: function() {
      return DiamondPlugin
    },
    ZyN: function() {
      return three_module.ZyN
    },
    rFg: function() {
      return DirectionalLight2
    },
    PFK: function() {
      return three_module.PFK
    },
    Yhb: function() {
      return three_module.Yhb
    },
    V5c: function() {
      return three_module.V5c
    },
    nEu: function() {
      return three_module.nEu
    },
    $EB: function() {
      return three_module.$EB
    },
    mRE: function() {
      return Dropzone
    },
    hSt: function() {
      return DropzonePlugin
    },
    hdd: function() {
      return three_module.hdd
    },
    wn6: function() {
      return three_module.wn6
    },
    MOq: function() {
      return three_module.MOq
    },
    Vnu: function() {
      return three_module.Vnu
    },
    hIf: function() {
      return three_module.hIf
    },
    d5G: function() {
      return EXRExporter2
    },
    vr8: function() {
      return EXRLoadPlugin
    },
    JCs: function() {
      return EasingFunctions
    },
    TDQ: function() {
      return three_module.TDQ
    },
    WYq: function() {
      return EffectComposer2
    },
    S20: function() {
      return three_module.S20
    },
    LWT: function() {
      return EllipseCurve3D
    },
    MJ1: function() {
      return EncodeUTF8
    },
    KDW: function() {
      return EncoderMethod
    },
    SQT: function() {
      return EnvironmentPresetGroup
    },
    kO0: function() {
      return three_module.kO0
    },
    U3G: function() {
      return three_module.U3G
    },
    jsO: function() {
      return three_module.jsO
    },
    wfO: function() {
      return three_module.wfO
    },
    uV5: function() {
      return three_module.uV5
    },
    O9p: function() {
      return three_module.O9p
    },
    Qev: function() {
      return three_module.Qev
    },
    j8I: function() {
      return ExtrasUiPlugin
    },
    QCA: function() {
      return three_module.QCA
    },
    ol2: function() {
      return FBXLoadPlugin
    },
    y74: function() {
      return FFMPEGRecorder
    },
    lT0: function() {
      return FSShadowMaterial
    },
    Y9S: function() {
      return three_module.Y9S
    },
    ryq: function() {
      return FileTransferPlugin
    },
    xcV: function() {
      return FilmicGrainPlugin
    },
    OMG: function() {
      return FirstPersonControls2
    },
    Vkg: function() {
      return FirstPersonControlsPlugin
    },
    Oax: function() {
      return three_module.Oax
    },
    qtW: function() {
      return three_module.qtW
    },
    V58: function() {
      return three_module.V58
    },
    RQf: function() {
      return three_module.RQf
    },
    jUj: function() {
      return three_module.jUj
    },
    cRK: function() {
      return three_module.cRK
    },
    ziY: function() {
      return FragmentClippingExtensionPlugin
    },
    kzd: function() {
      return FragmentClippingMode
    },
    VNy: function() {
      return FrameFadePlugin
    },
    Pem: function() {
      return three_module.Pem
    },
    hB5: function() {
      return three_module.hB5
    },
    PPD: function() {
      return three_module.PPD
    },
    BH6: function() {
      return FullScreenPlugin
    },
    HSI: function() {
      return GBufferPlugin
    },
    oh6: function() {
      return three_module.oh6
    },
    Wyr: function() {
      return three_module.Wyr
    },
    Wdf: function() {
      return three_module.Wdf
    },
    P3V: function() {
      return GLTFAnimationPlugin
    },
    s0N: function() {
      return GLTFDracoExportPlugin
    },
    _Js: function() {
      return GLTFDracoExporter
    },
    xQA: function() {
      return GLTFExporter2
    },
    Yeh: function() {
      return GLTFExporterMaterialsVariantsExtensionExport
    },
    N30: function() {
      return GLTFKHRMaterialVariantsPlugin
    },
    P44: function() {
      return GLTFLoader2
    },
    MdZ: function() {
      return GLTFMaterialsVariantsExtensionImport
    },
    HjZ: function() {
      return GLTFMeshOptPlugin
    },
    UX5: function() {
      return GLTFSpecGlossinessConverterPlugin
    },
    fGP: function() {
      return GLTFWriter2
    },
    T03: function() {
      return GammaCorrectionExtension
    },
    fPK: function() {
      return GammaCorrectionPlugin
    },
    XpU: function() {
      return GemEnvironmentPresetGroup
    },
    AbD: function() {
      return GemRefractionPlugin
    },
    hUz: function() {
      return GenericBlendTexturePass
    },
    pbu: function() {
      return GenericFilterPlugin
    },
    jhn: function() {
      return GeometryGeneratorPlugin
    },
    eoi: function() {
      return three_module.eoi
    },
    K52: function() {
      return three_module.K52
    },
    gWB: function() {
      return three_module.gWB
    },
    Gwm: function() {
      return three_module.Gwm
    },
    TMh: function() {
      return three_module.TMh
    },
    RcT: function() {
      return three_module.RcT
    },
    fTw: function() {
      return three_module.fTw
    },
    Hx_: function() {
      return GroundPlugin
    },
    YJl: function() {
      return three_module.YJl
    },
    asK: function() {
      return Gunzip
    },
    _qo: function() {
      return GyroInputDevice
    },
    Ne: function() {
      return Gzip
    },
    Guc: function() {
      return HDRiGroundPlugin
    },
    ix0: function() {
      return three_module.ix0
    },
    dth: function() {
      return three_module.dth
    },
    R1W: function() {
      return three_module.R1W
    },
    tcR: function() {
      return HierarchyUiPlugin
    },
    WBB: function() {
      return three_module.WBB
    },
    Kzg: function() {
      return three_module.Kzg
    },
    $NF: function() {
      return three_module.$NF
    },
    NuM: function() {
      return ImageSequenceRecorder
    },
    HgN: function() {
      return three_module.HgN
    },
    l9C: function() {
      return Importer
    },
    HLH: function() {
      return three_module.HLH
    },
    Ru$: function() {
      return three_module.Ru$
    },
    ELl: function() {
      return Inflate
    },
    uWO: function() {
      return three_module.uWO
    },
    CmU: function() {
      return three_module.CmU
    },
    LuO: function() {
      return three_module.LuO
    },
    ZLX: function() {
      return three_module.ZLX
    },
    Hrb: function() {
      return three_module.Hrb
    },
    vmz: function() {
      return three_module.vmz
    },
    wvS: function() {
      return three_module.wvS
    },
    Yuy: function() {
      return three_module.Yuy
    },
    K5h: function() {
      return InteractionPromptPlugin
    },
    eB$: function() {
      return three_module.eB$
    },
    eHs: function() {
      return three_module.eHs
    },
    lGw: function() {
      return three_module.lGw
    },
    ljd: function() {
      return three_module.ljd
    },
    PJ3: function() {
      return three_module.PJ3
    },
    EQC: function() {
      return three_module.EQC
    },
    oVO: function() {
      return three_module.oVO
    },
    Yj4: function() {
      return KHR_TEXTURE_BASISU
    },
    ZPL: function() {
      return KTX2LoadPlugin
    },
    $16: function() {
      return KTXLoadPlugin
    },
    VVr: function() {
      return three_module.VVr
    },
    UJ6: function() {
      return three_module.UJ6
    },
    UpK: function() {
      return three_module.UpK
    },
    ZYb: function() {
      return LUTPlugin
    },
    nzx: function() {
      return three_module.nzx
    },
    DLJ: function() {
      return LayeredMaterialPlugin
    },
    zgK: function() {
      return three_module.zgK
    },
    vim: function() {
      return three_module.vim
    },
    brA: function() {
      return three_module.brA
    },
    TiK: function() {
      return three_module.TiK
    },
    xSv: function() {
      return three_module.xSv
    },
    CR7: function() {
      return three_module.CR7
    },
    kYr: function() {
      return three_module.kYr
    },
    veJ: function() {
      return three_module.veJ
    },
    FZo: function() {
      return three_module.FZo
    },
    Dvx: function() {
      return LightsUiPlugin
    },
    N1A: function() {
      return three_module.N1A
    },
    XkL: function() {
      return Line2
    },
    cZY: function() {
      return three_module.cZY
    },
    mrM: function() {
      return three_module.mrM
    },
    GZZ: function() {
      return three_module.GZZ
    },
    VnP: function() {
      return three_module.VnP
    },
    Fvt: function() {
      return three_module.Fvt
    },
    vK6: function() {
      return LineGeometry
    },
    FCc: function() {
      return three_module.FCc
    },
    GV4: function() {
      return LineMaterial
    },
    DXC: function() {
      return three_module.DXC
    },
    bFd: function() {
      return LineSegments2
    },
    n31: function() {
      return LineSegmentsGeometry
    },
    qIQ: function() {
      return three_module.qIQ
    },
    tgE: function() {
      return three_module.tgE
    },
    k6q: function() {
      return three_module.k6q
    },
    ezk: function() {
      return three_module.ezk
    },
    NZq: function() {
      return three_module.NZq
    },
    iUH: function() {
      return three_module.iUH
    },
    $_I: function() {
      return three_module.$_I
    },
    kRr: function() {
      return three_module.kRr
    },
    Zr2: function() {
      return three_module.Zr2
    },
    kyO: function() {
      return three_module.kyO
    },
    VxR: function() {
      return three_module.VxR
    },
    aHM: function() {
      return three_module.aHM
    },
    r6x: function() {
      return three_module.r6x
    },
    KPJ: function() {
      return three_module.KPJ
    },
    O0Q: function() {
      return LoadingScreenPlugin
    },
    G3T: function() {
      return three_module.G3T
    },
    lc7: function() {
      return three_module.lc7
    },
    aMy: function() {
      return three_module.aMy
    },
    CMB: function() {
      return three_module.CMB
    },
    Kzv: function() {
      return three_module.Kzv
    },
    kBv: function() {
      return three_module.kBv
    },
    T6P: function() {
      return MTLLoader2
    },
    imn: function() {
      return three_module.imn
    },
    Bhh: function() {
      return MaterialConfiguratorBasePlugin
    },
    q$N: function() {
      return MaterialConfiguratorPlugin
    },
    pzC: function() {
      return MaterialExtender
    },
    xbg: function() {
      return MaterialLibPresetGroupPresetGroup
    },
    LTv: function() {
      return MaterialLibraryBasePlugin
    },
    usO: function() {
      return MaterialLibraryPlugin
    },
    jut: function() {
      return three_module.jut
    },
    Jxy: function() {
      return MaterialManager
    },
    Kmw: function() {
      return MaterialPresetPlugin
    },
    jR8: function() {
      return MaterialPreviewGenerator
    },
    cj9: function() {
      return three_module.cj9
    },
    k_V: function() {
      return three_module.k_V
    },
    dwI: function() {
      return three_module.dwI
    },
    kn4: function() {
      return three_module.kn4
    },
    $ei: function() {
      return three_module.$ei
    },
    eaF: function() {
      return three_module.eaF
    },
    V9B: function() {
      return three_module.V9B
    },
    NLY: function() {
      return MeshBasicMaterial2
    },
    CSG: function() {
      return three_module.CSG
    },
    aVO: function() {
      return three_module.aVO
    },
    G_z: function() {
      return three_module.G_z
    },
    FNr: function() {
      return three_module.FNr
    },
    qBx: function() {
      return three_module.qBx
    },
    onB: function() {
      return MeshOptSimplifyModifierPlugin
    },
    tXL: function() {
      return three_module.tXL
    },
    uSd: function() {
      return three_module.uSd
    },
    _4j: function() {
      return three_module._4j
    },
    gCR: function() {
      return MeshStandardMaterial2
    },
    Df: function() {
      return three_module.Df
    },
    znC: function() {
      return three_module.znC
    },
    kTW: function() {
      return three_module.kTW
    },
    KRh: function() {
      return three_module.KRh
    },
    $iG: function() {
      return ModelStagePlugin
    },
    eti: function() {
      return ModelStagePresetGroup
    },
    Um5: function() {
      return MouseInputDevice
    },
    tF0: function() {
      return MultiFilterPlugin
    },
    EdD: function() {
      return three_module.EdD
    },
    caT: function() {
      return three_module.caT
    },
    hxR: function() {
      return three_module.hxR
    },
    a$r: function() {
      return three_module.a$r
    },
    $O9: function() {
      return three_module.$O9
    },
    Cfg: function() {
      return three_module.Cfg
    },
    pHI: function() {
      return three_module.pHI
    },
    amv: function() {
      return three_module.amv
    },
    eHc: function() {
      return three_module.eHc
    },
    HPb: function() {
      return three_module.HPb
    },
    XIg: function() {
      return three_module.XIg
    },
    jf0: function() {
      return three_module.jf0
    },
    y_p: function() {
      return three_module.y_p
    },
    dFv: function() {
      return NoiseBumpMaterialPlugin
    },
    Ke9: function() {
      return three_module.Ke9
    },
    NTi: function() {
      return three_module.NTi
    },
    nqf: function() {
      return NormalBufferPlugin
    },
    hws: function() {
      return NormalCaptureMaterial
    },
    jzd: function() {
      return three_module.jzd
    },
    bw0: function() {
      return three_module.bw0
    },
    klZ: function() {
      return three_module.klZ
    },
    Hit: function() {
      return three_module.Hit
    },
    DJz: function() {
      return OBJLoader2
    },
    UwE: function() {
      return ObjMtlLoadPlugin
    },
    B69: function() {
      return three_module.B69
    },
    QA8: function() {
      return Object3DModel
    },
    $xz: function() {
      return Object3DWidgetsPlugin
    },
    XTe: function() {
      return three_module.XTe
    },
    zjB: function() {
      return ObjectLoader2
    },
    sHL: function() {
      return ObjectPicker
    },
    Upe: function() {
      return ObjectProcessorMap
    },
    nEH: function() {
      return ObjectRotationPlugin
    },
    vyJ: function() {
      return three_module.vyJ
    },
    Ufg: function() {
      return three_module.Ufg
    },
    qad: function() {
      return three_module.qad
    },
    ov9: function() {
      return three_module.ov9
    },
    $Yl: function() {
      return three_module.$Yl
    },
    Nt7: function() {
      return three_module.Nt7
    },
    aEY: function() {
      return three_module.aEY
    },
    OuU: function() {
      return three_module.OuU
    },
    LiQ: function() {
      return three_module.LiQ
    },
    xYO: function() {
      return OrbitControls2
    },
    c07: function() {
      return OrbitControls3
    },
    qUd: function() {
      return three_module.qUd
    },
    I_i: function() {
      return OutlinePlugin
    },
    wqq: function() {
      return three_module.wqq
    },
    QP0: function() {
      return three_module.QP0
    },
    Wk7: function() {
      return three_module.Wk7
    },
    BdL: function() {
      return three_module.BdL
    },
    Q7O: function() {
      return PMREMGeneratorPlugin
    },
    uxM: function() {
      return ParallaxCameraControllerPlugin
    },
    N9C: function() {
      return ParallaxMappingPlugin
    },
    wAk: function() {
      return three_module.wAk
    },
    ubm: function() {
      return three_module.ubm
    },
    PG6: function() {
      return PickingPlugin
    },
    Zcv: function() {
      return three_module.Zcv
    },
    bdM: function() {
      return three_module.bdM
    },
    ZM4: function() {
      return three_module.ZM4
    },
    _EQ: function() {
      return PluginPresetGroup
    },
    HiM: function() {
      return three_module.HiM
    },
    RXx: function() {
      return PointLight2
    },
    F1l: function() {
      return three_module.F1l
    },
    W_W: function() {
      return me
    },
    FnS: function() {
      return PointerLockControls2
    },
    oPt: function() {
      return PointerLockControlsPlugin
    },
    ONl: function() {
      return three_module.ONl
    },
    BH$: function() {
      return three_module.BH$
    },
    hzE: function() {
      return three_module.hzE
    },
    pFK: function() {
      return three_module.pFK
    },
    j9d: function() {
      return PopmotionPlugin
    },
    DeC: function() {
      return PosePlugin
    },
    xZx: function() {
      return three_module.xZx
    },
    ZaL: function() {
      return PresetGroup
    },
    UwN: function() {
      return PresetLibraryPlugin
    },
    hzf: function() {
      return ProgressivePlugin
    },
    Nwf: function() {
      return three_module.Nwf
    },
    N2s: function() {
      return three_module.N2s
    },
    dAo: function() {
      return three_module.dAo
    },
    CV9: function() {
      return three_module.CV9
    },
    PTz: function() {
      return three_module.PTz
    },
    MBL: function() {
      return three_module.MBL
    },
    GBG: function() {
      return three_module.GBG
    },
    HO_: function() {
      return three_module.HO_
    },
    Kef: function() {
      return three_module.Kef
    },
    sPf: function() {
      return three_module.sPf
    },
    N5j: function() {
      return three_module.N5j
    },
    GWd: function() {
      return three_module.GWd
    },
    c90: function() {
      return three_module.c90
    },
    y3Z: function() {
      return three_module.y3Z
    },
    uB5: function() {
      return three_module.uB5
    },
    lyL: function() {
      return three_module.lyL
    },
    bC7: function() {
      return three_module.bC7
    },
    ojs: function() {
      return three_module.ojs
    },
    S$4: function() {
      return three_module.S$4
    },
    qa3: function() {
      return three_module.qa3
    },
    B_h: function() {
      return three_module.B_h
    },
    czI: function() {
      return three_module.czI
    },
    rSH: function() {
      return three_module.rSH
    },
    Qrf: function() {
      return three_module.Qrf
    },
    psI: function() {
      return three_module.psI
    },
    a5J: function() {
      return three_module.a5J
    },
    _QJ: function() {
      return three_module._QJ
    },
    Fn: function() {
      return three_module.Fn
    },
    KDk: function() {
      return three_module.KDk
    },
    pBf: function() {
      return three_module.pBf
    },
    HXV: function() {
      return three_module.HXV
    },
    Nz6: function() {
      return three_module.Nz6
    },
    jR7: function() {
      return three_module.jR7
    },
    BXX: function() {
      return three_module.BXX
    },
    DAr: function() {
      return three_module.DAr
    },
    uC4: function() {
      return RGBM16ColorSpace_
    },
    H23: function() {
      return three_module.H23
    },
    W9U: function() {
      return three_module.W9U
    },
    CVz: function() {
      return three_module.CVz
    },
    Riy: function() {
      return three_module.Riy
    },
    kTp: function() {
      return three_module.kTp
    },
    k6Q: function() {
      return three_module.k6Q
    },
    IE4: function() {
      return three_module.IE4
    },
    paN: function() {
      return three_module.paN
    },
    TkQ: function() {
      return three_module.TkQ
    },
    qa1: function() {
      return RainbowDiamondPlugin
    },
    EZL: function() {
      return RandomizedDirectionalLight
    },
    fMJ: function() {
      return RandomizedDirectionalLightPlugin
    },
    D$Q: function() {
      return three_module.D$Q
    },
    RlV: function() {
      return three_module.RlV
    },
    tBo: function() {
      return three_module.tBo
    },
    z5: function() {
      return three_module.z5
    },
    ure: function() {
      return three_module.ure
    },
    VT0: function() {
      return three_module.VT0
    },
    ZQM: function() {
      return three_module.ZQM
    },
    TyI: function() {
      return Reflector2
    },
    Mjd: function() {
      return three_module.Mjd
    },
    O0B: function() {
      return three_module.O0B
    },
    FZz: function() {
      return RendererUiPlugin
    },
    GJx: function() {
      return three_module.GJx
    },
    kG0: function() {
      return three_module.kG0
    },
    nST: function() {
      return three_module.nST
    },
    AUf: function() {
      return Rhino3dmLoadPlugin
    },
    oXQ: function() {
      return Rhino3dmLoader2
    },
    rKP: function() {
      return three_module.rKP
    },
    vMJ: function() {
      return RootScene
    },
    CWW: function() {
      return three_module.CWW
    },
    XG_: function() {
      return three_module.XG_
    },
    er$: function() {
      return three_module.er$
    },
    KLL: function() {
      return three_module.KLL
    },
    ye: function() {
      return SSAOPlugin
    },
    czS: function() {
      return SSBevelPass
    },
    UG9: function() {
      return SSBevelPlugin
    },
    aJo: function() {
      return SSContactShadows
    },
    uC9: function() {
      return SSGIPlugin
    },
    k9M: function() {
      return SSRPlugin
    },
    fRH: function() {
      return STLLoadPlugin
    },
    Z58: function() {
      return three_module.Z58
    },
    _I4: function() {
      return SceneCamerasUiPlugin
    },
    Sr: function() {
      return SceneLoopPlugin
    },
    zx2: function() {
      return ScrollableCameraViewPlugin
    },
    r1V: function() {
      return ScrollableCameraViewPreviewPlugin
    },
    tI0: function() {
      return SelectionWidget
    },
    vxI: function() {
      return three_module.vxI
    },
    zkh: function() {
      return three_module.zkh
    },
    BKk: function() {
      return three_module.BKk
    },
    rNP: function() {
      return ShaderMaterial2
    },
    DkA: function() {
      return ShaderMaterialEncodingSupport
    },
    rpH: function() {
      return ShaderPass2
    },
    Q4F: function() {
      return ShadowMapBaker
    },
    q2: function() {
      return three_module.q2
    },
    ypk: function() {
      return three_module.ypk
    },
    MSw: function() {
      return three_module.MSw
    },
    Ld9: function() {
      return three_module.Ld9
    },
    YOp: function() {
      return ShapeTubeExtrudePlugin
    },
    xJ6: function() {
      return three_module.xJ6
    },
    fBL: function() {
      return three_module.fBL
    },
    XTN: function() {
      return SimpleAssetList
    },
    ZXl: function() {
      return SimpleBackgroundEnvUiPlugin
    },
    O9e: function() {
      return SimpleDataSource
    },
    ILd: function() {
      return H
    },
    SQN: function() {
      return SimpleJSONExporter
    },
    GDD: function() {
      return SimpleJSONLoader
    },
    HVh: function() {
      return SimpleTextExporter
    },
    X46: function() {
      return SimpleTextPlugin
    },
    hdr: function() {
      return SimpleViewerUi
    },
    CSJ: function() {
      return SimplifyModifierPlugin
    },
    EAD: function() {
      return three_module.EAD
    },
    _xc: function() {
      return three_module._xc
    },
    I46: function() {
      return three_module.I46
    },
    CSm: function() {
      return SnowFallPlugin
    },
    kLi: function() {
      return three_module.kLi
    },
    iyt: function() {
      return three_module.iyt
    },
    Gu$: function() {
      return three_module.Gu$
    },
    s6s: function() {
      return SphereSelectionWidget
    },
    YHV: function() {
      return three_module.YHV
    },
    xOk: function() {
      return three_module.xOk
    },
    xfg: function() {
      return three_module.xfg
    },
    nCl: function() {
      return three_module.nCl
    },
    Hs2: function() {
      return SpotLight2
    },
    Fpm: function() {
      return three_module.Fpm
    },
    kxk: function() {
      return three_module.kxk
    },
    RoJ: function() {
      return three_module.RoJ
    },
    ie2: function() {
      return three_module.ie2
    },
    hgQ: function() {
      return three_module.hgQ
    },
    f4X: function() {
      return three_module.f4X
    },
    Hrq: function() {
      return three_module.Hrq
    },
    agE: function() {
      return three_module.agE
    },
    uXQ: function() {
      return three_module.uXQ
    },
    keZ: function() {
      return three_module.keZ
    },
    rOG: function() {
      return three_module.rOG
    },
    Ktl: function() {
      return three_module.Ktl
    },
    uov: function() {
      return three_module.uov
    },
    hZF: function() {
      return three_module.hZF
    },
    FXf: function() {
      return three_module.FXf
    },
    Kwu: function() {
      return three_module.Kwu
    },
    hv1: function() {
      return SwitchNodeBasePlugin
    },
    AqU: function() {
      return SwitchNodePlugin
    },
    wtR: function() {
      return three_module.wtR
    },
    cGs: function() {
      return B
    },
    bI3: function() {
      return three_module.bI3
    },
    afA: function() {
      return TemporalAAPlugin
    },
    Zpd: function() {
      return three_module.Zpd
    },
    gO_: function() {
      return TextSVGOptions
    },
    gPd: function() {
      return three_module.gPd
    },
    Tap: function() {
      return three_module.Tap
    },
    k4W: function() {
      return ThinFilmLayerPlugin
    },
    ndu: function() {
      return ThreeMaterialLoader
    },
    el_: function() {
      return TonemapPlugin
    },
    O3Y: function() {
      return three_module.O3Y
    },
    UPV: function() {
      return three_module.UPV
    },
    iu6: function() {
      return TrackballControlsPlugin
    },
    Ijk: function() {
      return TransformAnimationPlugin
    },
    ZU6: function() {
      return TransformControls
    },
    XXP: function() {
      return TransformControls2
    },
    RQH: function() {
      return TransformControlsGizmo
    },
    tUF: function() {
      return TransformControlsPlane
    },
    Tww: function() {
      return TransfrSharePlugin
    },
    lMl: function() {
      return three_module.lMl
    },
    rYR: function() {
      return three_module.rYR
    },
    O49: function() {
      return three_module.O49
    },
    RJ4: function() {
      return three_module.RJ4
    },
    CXS: function() {
      return TriplanarUVMappingPlugin
    },
    j6: function() {
      return three_module.j6
    },
    G8g: function() {
      return TubeShapeGeometry
    },
    SOP: function() {
      return TweakpaneUiPlugin
    },
    e2_: function() {
      return TweakpaneWrapper
    },
    GTy: function() {
      return three_module.GTy
    },
    cOZ: function() {
      return UChartOptions
    },
    XxD: function() {
      return UPackOptions
    },
    UTZ: function() {
      return three_module.UTZ
    },
    A$4: function() {
      return three_module.A$4
    },
    MW4: function() {
      return three_module.MW4
    },
    baL: function() {
      return three_module.baL
    },
    fc6: function() {
      return three_module.fc6
    },
    t7h: function() {
      return Uncharted2Tonemapping
    },
    nc$: function() {
      return three_module.nc$
    },
    dzP: function() {
      return three_module.dzP
    },
    fCn: function() {
      return three_module.fCn
    },
    LlO: function() {
      return three_module.LlO
    },
    OUM: function() {
      return three_module.OUM
    },
    V3x: function() {
      return three_module.V3x
    },
    bkx: function() {
      return three_module.bkx
    },
    Wew: function() {
      return three_module.Wew
    },
    gJ2: function() {
      return three_module.gJ2
    },
    cHt: function() {
      return three_module.cHt
    },
    HJp: function() {
      return Unzip
    },
    mMi: function() {
      return UnzipInflate
    },
    XLH: function() {
      return UnzipPassThrough
    },
    TWi: function() {
      return Unzlib
    },
    DcJ: function() {
      return VJSONPresetGroup
    },
    Kmx: function() {
      return VRPluginBasic
    },
    RyA: function() {
      return three_module.RyA
    },
    NPD: function() {
      return VariationConfiguratorEditorUiPlugin
    },
    Gpr: function() {
      return VariationConfiguratorGridUiPlugin
    },
    mKI: function() {
      return VariationConfiguratorPlugin
    },
    I9Y: function() {
      return three_module.I9Y
    },
    Pq0: function() {
      return three_module.Pq0
    },
    IUQ: function() {
      return three_module.IUQ
    },
    RiT: function() {
      return three_module.RiT
    },
    Xkr: function() {
      return VelocityBufferPlugin
    },
    Nv2: function() {
      return three_module.Nv2
    },
    Mj4: function() {
      return VideoTextureLoader
    },
    EW5: function() {
      return ViewerApp
    },
    oJ0: function() {
      return ViewerState
    },
    Q1b: function() {
      return VignettePlugin
    },
    jK_: function() {
      return VirtualCamerasPlugin
    },
    BaD: function() {
      return WatchHandsPlugin
    },
    gTm: function() {
      return WaveGroundPlugin
    },
    S3G: function() {
      return three_module.S3G
    },
    ALV: function() {
      return three_module.ALV
    },
    y9J: function() {
      return three_module.y9J
    },
    TdN: function() {
      return three_module.TdN
    },
    o6l: function() {
      return three_module.o6l
    },
    AT1: function() {
      return three_module.AT1
    },
    nWS: function() {
      return three_module.nWS
    },
    JeP: function() {
      return three_module.JeP
    },
    hfX: function() {
      return three_module.hfX
    },
    i7u: function() {
      return three_module.i7u
    },
    b5D: function() {
      return WebGiViewerElement
    },
    Z1R: function() {
      return WindowiseDialogPlugin
    },
    pWZ: function() {
      return Wireframe
    },
    XJ7: function() {
      return three_module.XJ7
    },
    r3D: function() {
      return WireframeGeometry2
    },
    dhZ: function() {
      return three_module.dhZ
    },
    $Tl: function() {
      return XAtlasPlugin
    },
    rQf: function() {
      return three_module.rQf
    },
    ojh: function() {
      return three_module.ojh
    },
    h2z: function() {
      return three_module.h2z
    },
    kqe: function() {
      return three_module.kqe
    },
    qQr: function() {
      return Zip
    },
    D8L: function() {
      return ZipDeflate
    },
    p9O: function() {
      return ZipLoader
    },
    uZB: function() {
      return ZipPassThrough
    },
    KK: function() {
      return Zlib
    },
    Ua6: function() {
      return three_module.Ua6
    },
    TYE: function() {
      return yt
    },
    rQr: function() {
      return addBasePlugins
    },
    $00: function() {
      return addBloomData
    },
    ued: function() {
      return addDracoLoader
    },
    p$A: function() {
      return addEditorPlugins
    },
    m2A: function() {
      return addGLTFExporter
    },
    MqB: function() {
      return addGLTFLoader
    },
    Dv6: function() {
      return addLUTData
    },
    f9i: function() {
      return addRGBELoader
    },
    qHA: function() {
      return addSSBevel
    },
    sQz: function() {
      return je
    },
    G52: function() {
      return Qe
    },
    EP1: function() {
      return afterMain
    },
    v5N: function() {
      return afterRead
    },
    SET: function() {
      return afterWrite
    },
    g7h: function() {
      return angle
    },
    i0Z: function() {
      return animate
    },
    GcL: function() {
      return animateAsync
    },
    z67: function() {
      return animateObject
    },
    im4: function() {
      return animateSet
    },
    $bx: function() {
      return animateTarget
    },
    btx: function() {
      return anticipate
    },
    M7c: function() {
      return applyOffset
    },
    ZMO: function() {
      return modifiers_applyStyles
    },
    YiG: function() {
      return xe
    },
    UE8: function() {
      return modifiers_arrow
    },
    uHr: function() {
      return attract
    },
    YYK: function() {
      return attractExpo
    },
    qZL: function() {
      return auto
    },
    XMb: function() {
      return autoCenterObject3D
    },
    utC: function() {
      return autoGPUInstanceMeshes
    },
    uO_: function() {
      return autoScaleObject3D
    },
    dgX: function() {
      return backIn
    },
    ZZ5: function() {
      return backInOut
    },
    Szj: function() {
      return backOut
    },
    Ms4: function() {
      return ke
    },
    OMj: function() {
      return basePlacements
    },
    D7g: function() {
      return basicMaterialPropList
    },
    LG_: function() {
      return beforeMain
    },
    cis: function() {
      return beforeRead
    },
    pAB: function() {
      return beforeWrite
    },
    y80: function() {
      return X
    },
    sQg: function() {
      return bottom
    },
    ipZ: function() {
      return bounceIn
    },
    wmn: function() {
      return bounceInOut
    },
    Tel: function() {
      return bounceOut
    },
    Q5: function() {
      return buildCSGMeshBSP
    },
    b1j: function() {
      return buildCSGMeshBVH
    },
    wzf: function() {
      return cLinearToRGBM
    },
    Cq_: function() {
      return cRGBMToLinear
    },
    poN: function() {
      return circIn
    },
    tnX: function() {
      return circInOut
    },
    yT: function() {
      return circOut
    },
    qE8: function() {
      return clamp
    },
    WYS: function() {
      return clippingParents
    },
    Cp1: function() {
      return Re
    },
    mz1: function() {
      return combineDofShader
    },
    Bc: function() {
      return gzip
    },
    oSR: function() {
      return gzipSync
    },
    KJu: function() {
      return computeAverageGeometryNormal
    },
    G1I: function() {
      return computeEigenVectors
    },
    dXm: function() {
      return computeGeometryCenter
    },
    lRj: function() {
      return computeGeometrySize
    },
    WL9: function() {
      return computeMikkTSpaceTangents
    },
    OkM: function() {
      return computeMorphedAttributes
    },
    kRU: function() {
      return computeOffsetMatrix
    },
    Xpo: function() {
      return computeScreenSpaceBoundingBox
    },
    KCp: function() {
      return modifiers_computeStyles
    },
    a17: function() {
      return copyMaterialUserData
    },
    prl: function() {
      return copyObject3DUserData
    },
    ij0: function() {
      return qe
    },
    MjE: function() {
      return copyTextureUserData
    },
    bhJ: function() {
      return createAnticipate
    },
    nMR: function() {
      return createAttractor
    },
    p4x: function() {
      return createBackIn
    },
    lPF: function() {
      return three_module.lPF
    },
    SwP: function() {
      return ye
    },
    U2C: function() {
      return createExpoIn
    },
    FOd: function() {
      return createGenericExtensionClass
    },
    WOM: function() {
      return createIFrameCSS3DObject
    },
    mFw: function() {
      return N
    },
    n4h: function() {
      return popper_createPopper
    },
    eRo: function() {
      return createPopper
    },
    LsR: function() {
      return popper_lite_createPopper
    },
    tJ: function() {
      return createRenderTargetKey
    },
    bES: function() {
      return ve
    },
    rU: function() {
      return W
    },
    omb: function() {
      return csgOperations
    },
    AHW: function() {
      return K
    },
    AKs: function() {
      return cubicBezier
    },
    VxZ: function() {
      return dataTextureFromColor
    },
    GRd: function() {
      return dataTextureFromVec4
    },
    TVt: function() {
      return decay
    },
    mFv: function() {
      return decompress
    },
    RqU: function() {
      return decompressSync
    },
    UKN: function() {
      return Ve
    },
    mmZ: function() {
      return deepCloneAttribute
    },
    Ikv: function() {
      return defaultPresets
    },
    Kcl: function() {
      return deflate
    },
    pdh: function() {
      return deflateSync
    },
    tRv: function() {
      return degreesToRadians
    },
    nNY: function() {
      return deinterleaveAttribute
    },
    LK7: function() {
      return deinterleaveGeometry
    },
    $q: function() {
      return deserializeObject
    },
    vem: function() {
      return deserializers
    },
    __B: function() {
      return detectOverflow
    },
    BF2: function() {
      return diamondMaterialPropList
    },
    IoC: function() {
      return distance
    },
    WNF: function() {
      return G
    },
    PE3: function() {
      return Ie
    },
    a6C: function() {
      return easeIn
    },
    am_: function() {
      return easeInOut
    },
    vTE: function() {
      return easeOut
    },
    VAT: function() {
      return mt
    },
    _N2: function() {
      return end
    },
    oib: function() {
      return envMapBackground
    },
    NtM: function() {
      return Y
    },
    ru_: function() {
      return estimateBytesUsed
    },
    GcD: function() {
      return eventListeners
    },
    pJG: function() {
      return extractAnimationKey
    },
    vxL: function() {
      return flattenUiConfig
    },
    UUz: function() {
      return modifiers_flip
    },
    mlk: function() {
      return fontFormatExtensionMap
    },
    SVi: function() {
      return generateUiConfig
    },
    QXJ: function() {
      return generateUiFolder
    },
    D01: function() {
      return et
    },
    $7C: function() {
      return Se
    },
    cdn: function() {
      return Be
    },
    vGk: function() {
      return tt
    },
    GPz: function() {
      return Fe
    },
    NxN: function() {
      return Z
    },
    o7j: function() {
      return getTexelDecoding
    },
    yqR: function() {
      return getTexelDecodingFunction
    },
    U_j: function() {
      return getTextureDataType
    },
    mB_: function() {
      return Ee
    },
    d6c: function() {
      return kt
    },
    zhG: function() {
      return glbEncryptionPreparser
    },
    HJb: function() {
      return ze
    },
    e5R: function() {
      return gltfExporterMaterialsVariantsExtensionExport
    },
    kdR: function() {
      return gunzip
    },
    D85: function() {
      return gunzipSync
    },
    ZIX: function() {
      return gzip
    },
    u3y: function() {
      return gzipSync
    },
    jDu: function() {
      return modifiers_hide
    },
    qyt: function() {
      return Oe
    },
    Dtr: function() {
      return gt
    },
    WKP: function() {
      return wt
    },
    fJV: function() {
      return q
    },
    tC7: function() {
      return iGeometryIgnoredUserData
    },
    Uan: function() {
      return iMaterialIgnoredUserData
    },
    Uct: function() {
      return iModelIgnoredUserData
    },
    K_U: function() {
      return iTextureIgnoredUserData
    },
    BFA: function() {
      return ot
    },
    BHX: function() {
      return at
    },
    Pee: function() {
      return te
    },
    $If: function() {
      return ct
    },
    RFY: function() {
      return He
    },
    Buv: function() {
      return inertia
    },
    UDz: function() {
      return inflate
    },
    HMP: function() {
      return inflateSync
    },
    Zg4: function() {
      return interleaveAttributes
    },
    GWP: function() {
      return interpolate
    },
    r58: function() {
      return isAnimatableType
    },
    fTC: function() {
      return isPoint
    },
    YWz: function() {
      return isPoint3D
    },
    eAs: function() {
      return Q
    },
    i7C: function() {
      return keyframes
    },
    jFo: function() {
      return khrMaterialsVariantsGLTF
    },
    kbd: function() {
      return left
    },
    nU8: function() {
      return lerpAngle
    },
    NFx: function() {
      return lerpAngle2
    },
    sns: function() {
      return linear
    },
    S2G: function() {
      return Ue
    },
    iW4: function() {
      return main
    },
    Se$: function() {
      return ft
    },
    Sop: function() {
      return ht
    },
    HNH: function() {
      return makeFilter
    },
    jGz: function() {
      return makeSamplerUi
    },
    ll7: function() {
      return makeSetterFor
    },
    SrG: function() {
      return pt
    },
    UGD: function() {
      return matDefine
    },
    KVf: function() {
      return mergeAttributes
    },
    gDN: function() {
      return mergeBufferAttributes
    },
    h0o: function() {
      return mergeBufferGeometries
    },
    pPQ: function() {
      return mergeGeometries
    },
    hLo: function() {
      return mergeGroups
    },
    ecu: function() {
      return mergeVertices
    },
    mhB: function() {
      return mirrorEasing
    },
    jhA: function() {
      return mix
    },
    iou: function() {
      return mixColor
    },
    JL8: function() {
      return mixComplex
    },
    G8Z: function() {
      return Te
    },
    GMB: function() {
      return modifierPhases
    },
    tB5: function() {
      return _
    },
    GnX: function() {
      return S
    },
    cYW: function() {
      return modifiers_offset
    },
    k9K: function() {
      return I
    },
    CTC: function() {
      return Ke
    },
    JW6: function() {
      return Je
    },
    p7C: function() {
      return Le
    },
    OId: function() {
      return patchShaderEncodingSupport
    },
    CN_: function() {
      return Ct
    },
    uaX: function() {
      return physicalMaterialPropList
    },
    FsL: function() {
      return pipe
    },
    gtD: function() {
      return pivotToBBoxCenter
    },
    wbL: function() {
      return pivotToPoint
    },
    DDu: function() {
      return enums_placements
    },
    O$W: function() {
      return pointFromVector
    },
    xfb: function() {
      return popper
    },
    UD3: function() {
      return popperGenerator
    },
    ZoD: function() {
      return modifiers_popperOffsets
    },
    hQ_: function() {
      return De
    },
    V7C: function() {
      return modifiers_preventOverflow
    },
    Sow: function() {
      return processViewer
    },
    qB0: function() {
      return progress
    },
    nv6: function() {
      return radiansToDegrees
    },
    LF4: function() {
      return enums_read
    },
    TAg: function() {
      return nt
    },
    irg: function() {
      return reference
    },
    Ei4: function() {
      return _t
    },
    Grb: function() {
      return removeDuplicateGeometries
    },
    yhl: function() {
      return f
    },
    Gmo: function() {
      return reverseEasing
    },
    pGT: function() {
      return right
    },
    Gsh: function() {
      return rotateDuplicatedMesh
    },
    S2Q: function() {
      return three_module.S2Q
    },
    pUp: function() {
      return D
    },
    sU3: function() {
      return serializable
    },
    lKg: function() {
      return serialize
    },
    gwL: function() {
      return serializeObject
    },
    EBS: function() {
      return serializeTextureInExtras
    },
    YCG: function() {
      return serializers
    },
    gC: function() {
      return setMeshGeometry
    },
    R5k: function() {
      return setMeshMaterial
    },
    zB$: function() {
      return setThreeRendererMode
    },
    dGw: function() {
      return Et
    },
    tNl: function() {
      return setupCoreWebGiViewer
    },
    AAd: function() {
      return setupIModel
    },
    YFt: function() {
      return setupModesStyles
    },
    IRk: function() {
      return setupModesUi
    },
    ZVX: function() {
      return setupObject3dModel
    },
    cTN: function() {
      return setupSandboxWebGiEditor
    },
    PlU: function() {
      return shaderReplaceString
    },
    Mi5: function() {
      return sign2
    },
    nuN: function() {
      return slerp
    },
    Jp2: function() {
      return smooth
    },
    oDA: function() {
      return smoothFrame
    },
    n$K: function() {
      return snap
    },
    w4b: function() {
      return snapObject
    },
    JVv: function() {
      return sphericalFromObject
    },
    ozl: function() {
      return spring
    },
    asH: function() {
      return standardMaterialPropList
    },
    niF: function() {
      return start
    },
    CiD: function() {
      return steps_steps
    },
    heq: function() {
      return strFromU8
    },
    _uk: function() {
      return strToU8
    },
    xrZ: function() {
      return supportsRequestStreams
    },
    aUi: function() {
      return F
    },
    Tmf: function() {
      return ne
    },
    AYr: function() {
      return J
    },
    SVO: function() {
      return texImageToCanvas
    },
    mBH: function() {
      return textureDataToImageData
    },
    z73: function() {
      return textureToCanvas
    },
    cyN: function() {
      return textureToDataUrl
    },
    wRz: function() {
      return pe
    },
    pbX: function() {
      return toCreasedNormals
    },
    nIf: function() {
      return toDecimal
    },
    RY5: function() {
      return toIndexedGeometry
    },
    SnO: function() {
      return Ce
    },
    _cJ: function() {
      return toTrianglesDrawMode
    },
    Mny: function() {
      return enums_top
    },
    X0G: function() {
      return uiButton
    },
    mBY: function() {
      return uiColor
    },
    rpQ: function() {
      return uiConfig
    },
    exO: function() {
      return uiDropdown
    },
    rsv: function() {
      return uiFolder
    },
    gpt: function() {
      return uiImage
    },
    hEL: function() {
      return uiInput
    },
    LIx: function() {
      return uiMonitor
    },
    Z5F: function() {
      return uiPanel
    },
    Eiw: function() {
      return uiSlider
    },
    Jx6: function() {
      return uiToggle
    },
    q00: function() {
      return uiVector
    },
    PiW: function() {
      return uniform
    },
    $15: function() {
      return unzip
    },
    AOo: function() {
      return unzipSync
    },
    VTi: function() {
      return unzlib
    },
    a8Y: function() {
      return unzlibSync
    },
    QMY: function() {
      return Pe
    },
    d5o: function() {
      return vLinearToRGBM
    },
    Fxe: function() {
      return vRGBMToLinear
    },
    Nan: function() {
      return valueToUiType
    },
    Ols: function() {
      return variationPlacements
    },
    Ovn: function() {
      return velocityPerFrame
    },
    fjO: function() {
      return velocityPerSecond
    },
    pZl: function() {
      return rt
    },
    R9T: function() {
      return viewport
    },
    LV7: function() {
      return wrap
    },
    M98: function() {
      return write
    },
    _h9: function() {
      return it
    },
    yU6: function() {
      return zip
    },
    LaF: function() {
      return zipSync
    },
    w58: function() {
      return zlib
    },
    $ax: function() {
      return zlibSync
    }
  }),
  function(e) {
    e[e.Error = -2] = "Error", e[e.Destroyed = -1] = "Destroyed", e[e.None = 0] = "None", e[e
      .Running = 1] = "Running", e[e.Paused = 2] = "Paused"
  }(ViewerState || (ViewerState = {}));

