// Auto-generated source placeholders for remaining WebGI exports.
// These keep public API coverage explicit while individual implementations are migrated.

class RemainingStub {
  constructor(type, ...args) {
    this.type = type;
    this.args = args;
    this.enabled = true;
  }
  async onAdded(viewer) { this._viewer = viewer; }
  async onRemove() { this._viewer = undefined; }
  dispose() {}
  toJSON() { return { type: this.type }; }
}

function defaultStub(name, args) {
  if (args.length === 1) return args[0];
  if (args.length > 1) return args;
  return undefined;
}

export function absMax(...args) { return defaultStub('absMax', args); }

export function addBloomData(...args) { return defaultStub('addBloomData', args); }

export function addEditorPlugins(...args) { return defaultStub('addEditorPlugins', args); }

export function addLUTData(...args) { return defaultStub('addLUTData', args); }

export function addSSBevel(...args) { return defaultStub('addSSBevel', args); }

export function aesGcmDecrypt(...args) { return defaultStub('aesGcmDecrypt', args); }

export function aesGcmEncrypt(...args) { return defaultStub('aesGcmEncrypt', args); }

export function afterMain(...args) { return defaultStub('afterMain', args); }

export function afterRead(...args) { return defaultStub('afterRead', args); }

export function afterWrite(...args) { return defaultStub('afterWrite', args); }

export class ALL_WEBGI_EXTENSIONS extends RemainingStub {
  constructor(...args) { super('ALL_WEBGI_EXTENSIONS', ...args); }
}

export class AmbientLight2 extends RemainingStub {
  constructor(...args) { super('AmbientLight2', ...args); }
}

export function angle(...args) { return defaultStub('angle', args); }

export function animate(...args) { return defaultStub('animate', args); }

export function animateAsync(...args) { return defaultStub('animateAsync', args); }

export function animateObject(...args) { return defaultStub('animateObject', args); }

export function animateSet(...args) { return defaultStub('animateSet', args); }

export function animateTarget(...args) { return defaultStub('animateTarget', args); }

export function anticipate(...args) { return defaultStub('anticipate', args); }

export function applyOffset(...args) { return defaultStub('applyOffset', args); }

export function applyStyles(...args) { return defaultStub('applyStyles', args); }

export class ARPlacementBox extends RemainingStub {
  constructor(...args) { super('ARPlacementBox', ...args); }
}

export function arrayBufferToBase64(...args) { return defaultStub('arrayBufferToBase64', args); }

export function arrow(...args) { return defaultStub('arrow', args); }

export class ARTouchInputHelper extends RemainingStub {
  constructor(...args) { super('ARTouchInputHelper', ...args); }
}

export class AsyncCompress extends RemainingStub {
  constructor(...args) { super('AsyncCompress', ...args); }
}

export class AsyncDecompress extends RemainingStub {
  constructor(...args) { super('AsyncDecompress', ...args); }
}

export class AsyncDeflate extends RemainingStub {
  constructor(...args) { super('AsyncDeflate', ...args); }
}

export class AsyncGunzip extends RemainingStub {
  constructor(...args) { super('AsyncGunzip', ...args); }
}

export class AsyncGzip extends RemainingStub {
  constructor(...args) { super('AsyncGzip', ...args); }
}

export class AsyncInflate extends RemainingStub {
  constructor(...args) { super('AsyncInflate', ...args); }
}

export class AsyncUnzipInflate extends RemainingStub {
  constructor(...args) { super('AsyncUnzipInflate', ...args); }
}

export class AsyncUnzlib extends RemainingStub {
  constructor(...args) { super('AsyncUnzlib', ...args); }
}

export class AsyncZipDeflate extends RemainingStub {
  constructor(...args) { super('AsyncZipDeflate', ...args); }
}

export class AsyncZlib extends RemainingStub {
  constructor(...args) { super('AsyncZlib', ...args); }
}

export function attract(...args) { return defaultStub('attract', args); }

export function attractExpo(...args) { return defaultStub('attractExpo', args); }

export function auto(...args) { return defaultStub('auto', args); }

export function autoCenterObject3D(...args) { return defaultStub('autoCenterObject3D', args); }

export function autoScaleObject3D(...args) { return defaultStub('autoScaleObject3D', args); }

export function backIn(...args) { return defaultStub('backIn', args); }

export function backInOut(...args) { return defaultStub('backInOut', args); }

export function backOut(...args) { return defaultStub('backOut', args); }

export function basePlacements(...args) { return defaultStub('basePlacements', args); }

export function basicMaterialPropList(...args) { return defaultStub('basicMaterialPropList', args); }

export function beforeMain(...args) { return defaultStub('beforeMain', args); }

export function beforeRead(...args) { return defaultStub('beforeRead', args); }

export function beforeWrite(...args) { return defaultStub('beforeWrite', args); }

export class BeringRingAnimation extends RemainingStub {
  constructor(...args) { super('BeringRingAnimation', ...args); }
}

export function blobToDataURL(...args) { return defaultStub('blobToDataURL', args); }

export function bottom(...args) { return defaultStub('bottom', args); }

export function bounceIn(...args) { return defaultStub('bounceIn', args); }

export function bounceInOut(...args) { return defaultStub('bounceInOut', args); }

export function bounceOut(...args) { return defaultStub('bounceOut', args); }

export class Box3B extends RemainingStub {
  constructor(...args) { super('Box3B', ...args); }
}

export function circIn(...args) { return defaultStub('circIn', args); }

export function circInOut(...args) { return defaultStub('circInOut', args); }

export function circOut(...args) { return defaultStub('circOut', args); }

export function clamp(...args) { return defaultStub('clamp', args); }

export function cLinearToRGBM(...args) { return defaultStub('cLinearToRGBM', args); }

export function clippingParents(...args) { return defaultStub('clippingParents', args); }

export function colorToDataUrl(...args) { return defaultStub('colorToDataUrl', args); }

export function compress(...args) { return defaultStub('compress', args); }

export class Compress extends RemainingStub {
  constructor(...args) { super('Compress', ...args); }
}

export function compressSync(...args) { return defaultStub('compressSync', args); }

export function computeEigenVectors(...args) { return defaultStub('computeEigenVectors', args); }

export function computeMikkTSpaceTangents(...args) { return defaultStub('computeMikkTSpaceTangents', args); }

export function computeMorphedAttributes(...args) { return defaultStub('computeMorphedAttributes', args); }

export function computeOffsetMatrix(...args) { return defaultStub('computeOffsetMatrix', args); }

export function computeScreenSpaceBoundingBox(...args) { return defaultStub('computeScreenSpaceBoundingBox', args); }

export function computeStyles(...args) { return defaultStub('computeStyles', args); }

export function copyMaterialUserData(...args) { return defaultStub('copyMaterialUserData', args); }

export function copyObject3DUserData(...args) { return defaultStub('copyObject3DUserData', args); }

export function copyProps(...args) { return defaultStub('copyProps', args); }

export function copyTextureUserData(...args) { return defaultStub('copyTextureUserData', args); }

export class CoreEditorApp extends RemainingStub {
  constructor(...args) { super('CoreEditorApp', ...args); }
}

export function createAnticipate(...args) { return defaultStub('createAnticipate', args); }

export function createAttractor(...args) { return defaultStub('createAttractor', args); }

export function createBackIn(...args) { return defaultStub('createBackIn', args); }

export function createDiv(...args) { return defaultStub('createDiv', args); }

export function createExpoIn(...args) { return defaultStub('createExpoIn', args); }

export function createGenericExtensionClass(...args) { return defaultStub('createGenericExtensionClass', args); }

export function createIFrameCSS3DObject(...args) { return defaultStub('createIFrameCSS3DObject', args); }

export function createImage(...args) { return defaultStub('createImage', args); }

export function createPopper(...args) { return defaultStub('createPopper', args); }

export function createPopperBase(...args) { return defaultStub('createPopperBase', args); }

export function createPopperLite(...args) { return defaultStub('createPopperLite', args); }

export function createScriptFromURL(...args) { return defaultStub('createScriptFromURL', args); }

export function createStyles(...args) { return defaultStub('createStyles', args); }

export function cRGBMToLinear(...args) { return defaultStub('cRGBMToLinear', args); }

export function csgOperations(...args) { return defaultStub('csgOperations', args); }

export function css(...args) { return defaultStub('css', args); }

export class CubeNormalsCaptureHelper extends RemainingStub {
  constructor(...args) { super('CubeNormalsCaptureHelper', ...args); }
}

export function cubicBezier(...args) { return defaultStub('cubicBezier', args); }

export class CustomAnimationHelper extends RemainingStub {
  constructor(...args) { super('CustomAnimationHelper', ...args); }
}

export class Damper extends RemainingStub {
  constructor(...args) { super('Damper', ...args); }
}

export function dataTextureFromColor(...args) { return defaultStub('dataTextureFromColor', args); }

export function dataTextureFromVec4(...args) { return defaultStub('dataTextureFromVec4', args); }

export function decay(...args) { return defaultStub('decay', args); }

export class DecodeUTF8 extends RemainingStub {
  constructor(...args) { super('DecodeUTF8', ...args); }
}

export function decompress(...args) { return defaultStub('decompress', args); }

export class Decompress extends RemainingStub {
  constructor(...args) { super('Decompress', ...args); }
}

export function decompressSync(...args) { return defaultStub('decompressSync', args); }

export function deepAccessObject(...args) { return defaultStub('deepAccessObject', args); }

export function deepCloneAttribute(...args) { return defaultStub('deepCloneAttribute', args); }

export function deflate(...args) { return defaultStub('deflate', args); }

export class Deflate extends RemainingStub {
  constructor(...args) { super('Deflate', ...args); }
}

export function deflateSync(...args) { return defaultStub('deflateSync', args); }

export function degreesToRadians(...args) { return defaultStub('degreesToRadians', args); }

export function deinterleaveAttribute(...args) { return defaultStub('deinterleaveAttribute', args); }

export function deserializers(...args) { return defaultStub('deserializers', args); }

export function detectOverflow(...args) { return defaultStub('detectOverflow', args); }

export function diamondMaterialPropList(...args) { return defaultStub('diamondMaterialPropList', args); }

export class DirectionalLight2 extends RemainingStub {
  constructor(...args) { super('DirectionalLight2', ...args); }
}

export function distance(...args) { return defaultStub('distance', args); }

export function downloadBlob(...args) { return defaultStub('downloadBlob', args); }

export function downloadFile(...args) { return defaultStub('downloadFile', args); }

export class Dropzone extends RemainingStub {
  constructor(...args) { super('Dropzone', ...args); }
}

export function easeIn(...args) { return defaultStub('easeIn', args); }

export function easeInOut(...args) { return defaultStub('easeInOut', args); }

export function easeOut(...args) { return defaultStub('easeOut', args); }

export class EasingFunctions extends RemainingStub {
  constructor(...args) { super('EasingFunctions', ...args); }
}

export class EllipseCurve3D extends RemainingStub {
  constructor(...args) { super('EllipseCurve3D', ...args); }
}

export function embedUrlRefs(...args) { return defaultStub('embedUrlRefs', args); }

export class EncoderMethod extends RemainingStub {
  constructor(...args) { super('EncoderMethod', ...args); }
}

export class EncodeUTF8 extends RemainingStub {
  constructor(...args) { super('EncodeUTF8', ...args); }
}

export function end(...args) { return defaultStub('end', args); }

export function envMapBackground(...args) { return defaultStub('envMapBackground', args); }

export function escapeRegExp(...args) { return defaultStub('escapeRegExp', args); }

export function estimateBytesUsed(...args) { return defaultStub('estimateBytesUsed', args); }

export function eventListeners(...args) { return defaultStub('eventListeners', args); }

export function extractAnimationKey(...args) { return defaultStub('extractAnimationKey', args); }

export function flip(...args) { return defaultStub('flip', args); }

export function fontFormatExtensionMap(...args) { return defaultStub('fontFormatExtensionMap', args); }

export class FragmentClippingMode extends RemainingStub {
  constructor(...args) { super('FragmentClippingMode', ...args); }
}

export class GammaCorrectionExtension extends RemainingStub {
  constructor(...args) { super('GammaCorrectionExtension', ...args); }
}

export function getFileHandle(...args) { return defaultStub('getFileHandle', args); }

export function getFilenameFromPath(...args) { return defaultStub('getFilenameFromPath', args); }

export function getKeyByValue(...args) { return defaultStub('getKeyByValue', args); }

export function getNewFileHandle(...args) { return defaultStub('getNewFileHandle', args); }

export function getOrCall(...args) { return defaultStub('getOrCall', args); }

export function getPropertyDescriptor(...args) { return defaultStub('getPropertyDescriptor', args); }

export function getTexelDecoding(...args) { return defaultStub('getTexelDecoding', args); }

export function getTexelDecodingFunction(...args) { return defaultStub('getTexelDecodingFunction', args); }

export function getTypedArray(...args) { return defaultStub('getTypedArray', args); }

export function getUrlQueryParam(...args) { return defaultStub('getUrlQueryParam', args); }

export function glbEncryptionPreparser(...args) { return defaultStub('glbEncryptionPreparser', args); }

export function glsl(...args) { return defaultStub('glsl', args); }

export function gltfExporterMaterialsVariantsExtensionExport(...args) { return defaultStub('gltfExporterMaterialsVariantsExtensionExport', args); }

export class GLTFExporterMaterialsVariantsExtensionExport extends RemainingStub {
  constructor(...args) { super('GLTFExporterMaterialsVariantsExtensionExport', ...args); }
}

export class GLTFMaterialsVariantsExtensionImport extends RemainingStub {
  constructor(...args) { super('GLTFMaterialsVariantsExtensionImport', ...args); }
}

export function gunzip(...args) { return defaultStub('gunzip', args); }

export class Gunzip extends RemainingStub {
  constructor(...args) { super('Gunzip', ...args); }
}

export function gunzipSync(...args) { return defaultStub('gunzipSync', args); }

export function gzip(...args) { return defaultStub('gzip', args); }

export class Gzip extends RemainingStub {
  constructor(...args) { super('Gzip', ...args); }
}

export function gzipSync(...args) { return defaultStub('gzipSync', args); }

export function hide(...args) { return defaultStub('hide', args); }

export function html(...args) { return defaultStub('html', args); }

export function htmlToPng(...args) { return defaultStub('htmlToPng', args); }

export function htmlToSvg(...args) { return defaultStub('htmlToSvg', args); }

export function imageBitmapToBase64(...args) { return defaultStub('imageBitmapToBase64', args); }

export function imageUrlToImageData(...args) { return defaultStub('imageUrlToImageData', args); }

export function iMaterialIgnoredUserData(...args) { return defaultStub('iMaterialIgnoredUserData', args); }

export function iModelIgnoredUserData(...args) { return defaultStub('iModelIgnoredUserData', args); }

export function includesAll(...args) { return defaultStub('includesAll', args); }

export function inertia(...args) { return defaultStub('inertia', args); }

export function inflate(...args) { return defaultStub('inflate', args); }

export class Inflate extends RemainingStub {
  constructor(...args) { super('Inflate', ...args); }
}

export function inflateSync(...args) { return defaultStub('inflateSync', args); }

export function interleaveAttributes(...args) { return defaultStub('interleaveAttributes', args); }

export function interpolate(...args) { return defaultStub('interpolate', args); }

export function isPoint(...args) { return defaultStub('isPoint', args); }

export function isPoint3D(...args) { return defaultStub('isPoint3D', args); }

export function isPropertyWritable(...args) { return defaultStub('isPropertyWritable', args); }

export function iTextureIgnoredUserData(...args) { return defaultStub('iTextureIgnoredUserData', args); }

export function keyframes(...args) { return defaultStub('keyframes', args); }

export class KHR_TEXTURE_BASISU extends RemainingStub {
  constructor(...args) { super('KHR_TEXTURE_BASISU', ...args); }
}

export function khrMaterialsVariantsGLTF(...args) { return defaultStub('khrMaterialsVariantsGLTF', args); }

export function left(...args) { return defaultStub('left', args); }

export function lerpAngle(...args) { return defaultStub('lerpAngle', args); }

export function lerpAngle2(...args) { return defaultStub('lerpAngle2', args); }

export class Line2 extends RemainingStub {
  constructor(...args) { super('Line2', ...args); }
}

export function linear(...args) { return defaultStub('linear', args); }

export class LineSegments2 extends RemainingStub {
  constructor(...args) { super('LineSegments2', ...args); }
}

export function longestCommonPrefix(...args) { return defaultStub('longestCommonPrefix', args); }

export function main(...args) { return defaultStub('main', args); }

export function makeColorSvg(...args) { return defaultStub('makeColorSvg', args); }

export function makeColorSvgCircle(...args) { return defaultStub('makeColorSvgCircle', args); }

export function makeSetterFor(...args) { return defaultStub('makeSetterFor', args); }

export function makeTextSvg(...args) { return defaultStub('makeTextSvg', args); }

export function matDefine(...args) { return defaultStub('matDefine', args); }

export class MaterialPreviewGenerator extends RemainingStub {
  constructor(...args) { super('MaterialPreviewGenerator', ...args); }
}

export function mergeAttributes(...args) { return defaultStub('mergeAttributes', args); }

export function mergeBufferAttributes(...args) { return defaultStub('mergeBufferAttributes', args); }

export function mergeBufferGeometries(...args) { return defaultStub('mergeBufferGeometries', args); }

export function mergeGeometries(...args) { return defaultStub('mergeGeometries', args); }

export function mergeGroups(...args) { return defaultStub('mergeGroups', args); }

export function mergeVertices(...args) { return defaultStub('mergeVertices', args); }

export function mirrorEasing(...args) { return defaultStub('mirrorEasing', args); }

export function mix(...args) { return defaultStub('mix', args); }

export function mixColor(...args) { return defaultStub('mixColor', args); }

export function mixComplex(...args) { return defaultStub('mixComplex', args); }

export function mobileAndTabletCheck(...args) { return defaultStub('mobileAndTabletCheck', args); }

export function modifierPhases(...args) { return defaultStub('modifierPhases', args); }

export function now(...args) { return defaultStub('now', args); }

export class Object3DModel extends RemainingStub {
  constructor(...args) { super('Object3DModel', ...args); }
}

export function objectHasOwn(...args) { return defaultStub('objectHasOwn', args); }

export class ObjectPicker extends RemainingStub {
  constructor(...args) { super('ObjectPicker', ...args); }
}

export class ObjectProcessorMap extends RemainingStub {
  constructor(...args) { super('ObjectProcessorMap', ...args); }
}

export function offset(...args) { return defaultStub('offset', args); }

export function onChange(...args) { return defaultStub('onChange', args); }

export function onChange2(...args) { return defaultStub('onChange2', args); }

export function onChange3(...args) { return defaultStub('onChange3', args); }

export function parseFileExtension(...args) { return defaultStub('parseFileExtension', args); }

export function patchShaderEncodingSupport(...args) { return defaultStub('patchShaderEncodingSupport', args); }

export function pathJoin(...args) { return defaultStub('pathJoin', args); }

export function physicalMaterialPropList(...args) { return defaultStub('physicalMaterialPropList', args); }

export function pipe(...args) { return defaultStub('pipe', args); }

export function pivotToBBoxCenter(...args) { return defaultStub('pivotToBBoxCenter', args); }

export function pivotToPoint(...args) { return defaultStub('pivotToPoint', args); }

export function placements(...args) { return defaultStub('placements', args); }

export function pointFromVector(...args) { return defaultStub('pointFromVector', args); }

export class PointLight2 extends RemainingStub {
  constructor(...args) { super('PointLight2', ...args); }
}

export function popper(...args) { return defaultStub('popper', args); }

export function popperGenerator(...args) { return defaultStub('popperGenerator', args); }

export function popperOffsets(...args) { return defaultStub('popperOffsets', args); }

export function prettyScrollbar(...args) { return defaultStub('prettyScrollbar', args); }

export function preventOverflow(...args) { return defaultStub('preventOverflow', args); }

export function processViewer(...args) { return defaultStub('processViewer', args); }

export function progress(...args) { return defaultStub('progress', args); }

export function radiansToDegrees(...args) { return defaultStub('radiansToDegrees', args); }

export class RandomizedDirectionalLight extends RemainingStub {
  constructor(...args) { super('RandomizedDirectionalLight', ...args); }
}

export function read(...args) { return defaultStub('read', args); }

export function readFile(...args) { return defaultStub('readFile', args); }

export function reference(...args) { return defaultStub('reference', args); }

export class Reflector2 extends RemainingStub {
  constructor(...args) { super('Reflector2', ...args); }
}

export function remoteWorkerURL(...args) { return defaultStub('remoteWorkerURL', args); }

export function removeDuplicateGeometries(...args) { return defaultStub('removeDuplicateGeometries', args); }

export function replaceAll(...args) { return defaultStub('replaceAll', args); }

export function reverseEasing(...args) { return defaultStub('reverseEasing', args); }

export class RGBM16ColorSpace_ extends RemainingStub {
  constructor(...args) { super('RGBM16ColorSpace_', ...args); }
}

export function right(...args) { return defaultStub('right', args); }

export class RootScene extends RemainingStub {
  constructor(...args) { super('RootScene', ...args); }
}

export function rotateDuplicatedMesh(...args) { return defaultStub('rotateDuplicatedMesh', args); }

export function safeSetProperty(...args) { return defaultStub('safeSetProperty', args); }

export function serializable(...args) { return defaultStub('serializable', args); }

export function serialize(...args) { return defaultStub('serialize', args); }

export function serializers(...args) { return defaultStub('serializers', args); }

export function serializeTextureInExtras(...args) { return defaultStub('serializeTextureInExtras', args); }

export function setupCoreWebGiViewer(...args) { return defaultStub('setupCoreWebGiViewer', args); }

export function setupModesStyles(...args) { return defaultStub('setupModesStyles', args); }

export function setupObject3dModel(...args) { return defaultStub('setupObject3dModel', args); }

export function setupSandboxWebGiEditor(...args) { return defaultStub('setupSandboxWebGiEditor', args); }

export function setUrlQueryParam(...args) { return defaultStub('setUrlQueryParam', args); }

export function shaderReplaceString(...args) { return defaultStub('shaderReplaceString', args); }

export class ShadowMapBaker extends RemainingStub {
  constructor(...args) { super('ShadowMapBaker', ...args); }
}

export function sign2(...args) { return defaultStub('sign2', args); }

export class SimpleAssetList extends RemainingStub {
  constructor(...args) { super('SimpleAssetList', ...args); }
}

export class SimpleDataSource extends RemainingStub {
  constructor(...args) { super('SimpleDataSource', ...args); }
}

export function slerp(...args) { return defaultStub('slerp', args); }

export function smooth(...args) { return defaultStub('smooth', args); }

export function smoothFrame(...args) { return defaultStub('smoothFrame', args); }

export function snap(...args) { return defaultStub('snap', args); }

export function snapObject(...args) { return defaultStub('snapObject', args); }

export function sphericalFromObject(...args) { return defaultStub('sphericalFromObject', args); }

export class SpotLight2 extends RemainingStub {
  constructor(...args) { super('SpotLight2', ...args); }
}

export function spring(...args) { return defaultStub('spring', args); }

export class SSContactShadows extends RemainingStub {
  constructor(...args) { super('SSContactShadows', ...args); }
}

export function standardMaterialPropList(...args) { return defaultStub('standardMaterialPropList', args); }

export function start(...args) { return defaultStub('start', args); }

export function steps(...args) { return defaultStub('steps', args); }

export function strFromU8(...args) { return defaultStub('strFromU8', args); }

export function strToU8(...args) { return defaultStub('strToU8', args); }

export function supportsRequestStreams(...args) { return defaultStub('supportsRequestStreams', args); }

export function svgToPng(...args) { return defaultStub('svgToPng', args); }

export function svgUrl(...args) { return defaultStub('svgUrl', args); }

export class TextSVGOptions extends RemainingStub {
  constructor(...args) { super('TextSVGOptions', ...args); }
}

export function textureDataToImageData(...args) { return defaultStub('textureDataToImageData', args); }

export function textureToDataUrl(...args) { return defaultStub('textureToDataUrl', args); }

export function timeout(...args) { return defaultStub('timeout', args); }

export function toCreasedNormals(...args) { return defaultStub('toCreasedNormals', args); }

export function toDecimal(...args) { return defaultStub('toDecimal', args); }

export function top(...args) { return defaultStub('top', args); }

export function toTitleCase(...args) { return defaultStub('toTitleCase', args); }

export class TweakpaneWrapper extends RemainingStub {
  constructor(...args) { super('TweakpaneWrapper', ...args); }
}

export class UChartOptions extends RemainingStub {
  constructor(...args) { super('UChartOptions', ...args); }
}

export function uiButton(...args) { return defaultStub('uiButton', args); }

export function uiColor(...args) { return defaultStub('uiColor', args); }

export function uiConfig(...args) { return defaultStub('uiConfig', args); }

export function uiDropdown(...args) { return defaultStub('uiDropdown', args); }

export function uiFolder(...args) { return defaultStub('uiFolder', args); }

export function uiImage(...args) { return defaultStub('uiImage', args); }

export function uiInput(...args) { return defaultStub('uiInput', args); }

export function uiMonitor(...args) { return defaultStub('uiMonitor', args); }

export function uiPanel(...args) { return defaultStub('uiPanel', args); }

export function uiSlider(...args) { return defaultStub('uiSlider', args); }

export function uiToggle(...args) { return defaultStub('uiToggle', args); }

export function uiVector(...args) { return defaultStub('uiVector', args); }

export class Uncharted2Tonemapping extends RemainingStub {
  constructor(...args) { super('Uncharted2Tonemapping', ...args); }
}

export function uniform(...args) { return defaultStub('uniform', args); }

export function unzip(...args) { return defaultStub('unzip', args); }

export class Unzip extends RemainingStub {
  constructor(...args) { super('Unzip', ...args); }
}

export class UnzipInflate extends RemainingStub {
  constructor(...args) { super('UnzipInflate', ...args); }
}

export class UnzipPassThrough extends RemainingStub {
  constructor(...args) { super('UnzipPassThrough', ...args); }
}

export function unzipSync(...args) { return defaultStub('unzipSync', args); }

export function unzlib(...args) { return defaultStub('unzlib', args); }

export class Unzlib extends RemainingStub {
  constructor(...args) { super('Unzlib', ...args); }
}

export function unzlibSync(...args) { return defaultStub('unzlibSync', args); }

export class UPackOptions extends RemainingStub {
  constructor(...args) { super('UPackOptions', ...args); }
}

export function uploadFile(...args) { return defaultStub('uploadFile', args); }

export function variationPlacements(...args) { return defaultStub('variationPlacements', args); }

export function velocityPerFrame(...args) { return defaultStub('velocityPerFrame', args); }

export function velocityPerSecond(...args) { return defaultStub('velocityPerSecond', args); }

export function verifyPermission(...args) { return defaultStub('verifyPermission', args); }

export function viewport(...args) { return defaultStub('viewport', args); }

export function vLinearToRGBM(...args) { return defaultStub('vLinearToRGBM', args); }

export function vRGBMToLinear(...args) { return defaultStub('vRGBMToLinear', args); }

export class VRPluginBasic extends RemainingStub {
  constructor(...args) { super('VRPluginBasic', ...args); }
}

export class Wireframe extends RemainingStub {
  constructor(...args) { super('Wireframe', ...args); }
}

export function wrap(...args) { return defaultStub('wrap', args); }

export function write(...args) { return defaultStub('write', args); }

export function writeFile(...args) { return defaultStub('writeFile', args); }

export function zip(...args) { return defaultStub('zip', args); }

export class Zip extends RemainingStub {
  constructor(...args) { super('Zip', ...args); }
}

export class ZipDeflate extends RemainingStub {
  constructor(...args) { super('ZipDeflate', ...args); }
}

export class ZipPassThrough extends RemainingStub {
  constructor(...args) { super('ZipPassThrough', ...args); }
}

export function zipSync(...args) { return defaultStub('zipSync', args); }

export function zlib(...args) { return defaultStub('zlib', args); }

export class Zlib extends RemainingStub {
  constructor(...args) { super('Zlib', ...args); }
}

export function zlibSync(...args) { return defaultStub('zlibSync', args); }

