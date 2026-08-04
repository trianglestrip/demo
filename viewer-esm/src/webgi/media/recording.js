import { AViewerPlugin } from '../core/plugin-base.js';

export class ACanvasRecorder extends AViewerPlugin { static PluginType = 'ACanvasRecorder'; }
export class CanvasMediaRecorder extends ACanvasRecorder { static PluginType = 'CanvasMediaRecorder'; }
export class CanvasRecorder extends ACanvasRecorder { static PluginType = 'CanvasRecorder'; isRecording() { return false; } async record(callback) { await callback?.(); return null; } }
export class CanvasSnipper extends AViewerPlugin { static PluginType = 'CanvasSnipper'; }
export class FFMPEGRecorder extends ACanvasRecorder { static PluginType = 'FFMPEGRecorder'; }
export class ImageSequenceRecorder extends ACanvasRecorder { static PluginType = 'ImageSequenceRecorder'; }

export function htmlToCanvas(element) { const canvas = document.createElement('canvas'); canvas.width = element?.clientWidth || 1; canvas.height = element?.clientHeight || 1; return canvas; }
export function imageDataToCanvas(imageData) { const canvas = document.createElement('canvas'); canvas.width = imageData?.width || 1; canvas.height = imageData?.height || 1; if (imageData) canvas.getContext('2d')?.putImageData(imageData, 0, 0); return canvas; }
export function imageToCanvas(image) { const canvas = document.createElement('canvas'); canvas.width = image?.width || 1; canvas.height = image?.height || 1; if (image) canvas.getContext('2d')?.drawImage(image, 0, 0); return canvas; }
export function svgToCanvas() { return document.createElement('canvas'); }
export function texImageToCanvas(image) { return imageToCanvas(image); }
export function textureToCanvas(texture) { return imageToCanvas(texture?.image); }
