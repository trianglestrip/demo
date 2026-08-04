import { AViewerPlugin } from '../core/plugin-base.js';

export class FullScreenPlugin extends AViewerPlugin {
    constructor() {
        super();
        this.toJSON = undefined;
        this.enabled = true;
        this._lastSize = ['100%', '100%'];
        this._lastFsElement = null;
        this._fsChangeHandler = (e) => {
            if (this.isFullScreen()) {
                this.dispatchEvent({ type: 'enter' });
            } else {
                const el = this._lastFsElement || (this._viewer ? this._viewer.canvas : null);
                if (el) {
                    el.style.width = this._lastSize[0];
                    el.style.height = this._lastSize[1];
                }
                document.removeEventListener('webkitfullscreenchange', this._fsChangeHandler, false);
                document.removeEventListener('mozfullscreenchange', this._fsChangeHandler, false);
                document.removeEventListener('fullscreenchange', this._fsChangeHandler, false);
                document.removeEventListener('MSFullscreenChange', this._fsChangeHandler, false);
                this.dispatchEvent({ type: 'exit' });
            }
        };
        this.enter = this.enter.bind(this);
        this.exit = this.exit.bind(this);
    }
    async enter(element) {
        if (this.isFullScreen()) return;
        const el = element || (this._viewer ? this._viewer.canvas : null);
        if (!el) return;
        this._lastFsElement = el;
        document.addEventListener('webkitfullscreenchange', this._fsChangeHandler, false);
        document.addEventListener('mozfullscreenchange', this._fsChangeHandler, false);
        document.addEventListener('fullscreenchange', this._fsChangeHandler, false);
        document.addEventListener('MSFullscreenChange', this._fsChangeHandler, false);
        this._lastSize = [el.style.width, el.style.height];
        el.style.width = '100%';
        el.style.height = '100%';
        if (el.requestFullscreen) el.requestFullscreen();
        else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else if (el.msRequestFullscreen) el.msRequestFullscreen();
    }
    async exit() {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        else if (document.msExitFullscreen) document.msExitFullscreen();
    }
    async toggle(element) {
        return this.isFullScreen() ? this.exit() : this.enter(element);
    }
    isFullScreen() {
        return !!(document.webkitIsFullScreen || document.mozFullScreen || document.msFullscreenElement);
    }
}
FullScreenPlugin.PluginType = 'FullScreenPlugin';
