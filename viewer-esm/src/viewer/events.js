export const VIEWER_READY_EVENT = 'ijewel-viewer-ready';
export const VIEWER_ERROR_EVENT = 'ijewel-viewer-error';

export function dispatchViewerReady(viewer, target = window) {
  target.dispatchEvent(new CustomEvent(VIEWER_READY_EVENT, { detail: { viewer } }));
}

export function dispatchViewerError(error, target = window) {
  target.dispatchEvent(new CustomEvent(VIEWER_ERROR_EVENT, { detail: { error } }));
}
