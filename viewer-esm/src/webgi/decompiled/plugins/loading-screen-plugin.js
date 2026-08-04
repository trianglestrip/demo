import { AAssetManagerProcessStatePlugin } from './asset-manager-process-state-plugin.js';
import { timeout as pe, createDiv as ye, uiButton, uiDropdown, uiFolder, uiInput, uiSlider, uiToggle, serialize } from '../generated/remaining-stubs.js';

const styles_loadingScreen = {
    use: ({ target }) => {
        const style = document.createElement('style');
        style.textContent = `
.loadingScreenRoot {
    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    flex-direction: column; font-family: sans-serif;
    transition: opacity 0.5s; z-index: 100;
    background: var(--b-background, #ffffff);
    opacity: var(--b-opacity, 0.5);
    backdrop-filter: blur(24px);
}
.loadingScreenRoot.minimizedLoadingScreen {
    height: 60px; top: auto; bottom: 0; flex-direction: row;
    background: rgba(0,0,0,0.7); backdrop-filter: blur(8px);
}
.loadingScreenLoadingElement { margin-bottom: 16px; }
.loadingScreenFilesElement { font-size: 12px; color: #666; }
.loadingScreenLogoElement { margin-bottom: 16px; }
.loadingScreenLogoImage { max-height: 40px; }
.loadingScreenProcessState { font-weight: bold; }
`;
        target.appendChild(style);
    }
};

const loaders_spinner1 = {
    use: ({ target }) => {
        const style = document.createElement('style');
        style.textContent = `
.loader {
    width: 48px; height: 48px;
    border: 5px solid #ccc; border-bottom-color: #333;
    border-radius: 50%; display: inline-block;
    box-sizing: border-box; animation: rotation 1s linear infinite;
}
@keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
`;
        target.appendChild(style);
    }
};

function getStateText(state) {
    const labels = {
        'downloading': 'Downloading',
        'importing': 'Importing',
        'processing': 'Processing',
        'adding': 'Adding',
        'error': 'Error',
        'complete': 'Complete',
    };
    return labels[state] || state;
}

export let LoadingScreenPlugin = class extends AAssetManagerProcessStatePlugin {
    refresh() {
        this._updateMainDiv(this._isPreviewing ? this._previewState : this.processState, false);
    }
    togglePreview() {
        this.maximize();
        this._isPreviewing = !this._isPreviewing;
        this.refresh();
        if (this._isPreviewing) this.show();
        else this.hideWithDelay();
    }
    constructor(...args) {
        super('LoadingScreen', ...args);
        this.styles = styles_loadingScreen;
        this.spinners = [{ styles: loaders_spinner1, html: '<span class="loader"></span>' }];
        this.loader = 0;
        this.loadingTextHeader = 'Loading Files';
        this.errorTextHeader = 'Error Loading Files';
        this.showFileNames = true;
        this.showProcessStates = true;
        this.showProgress = true;
        this.hideOnOnlyErrors = true;
        this.hideOnFilesLoad = true;
        this.hideOnSceneObjectLoad = false;
        this.minimizeOnSceneObjectLoad = true;
        this.showOnFilesLoading = true;
        this.showOnSceneEmpty = true;
        this.hideDelay = 500;
        this.backgroundOpacity = 0.5;
        this.backgroundBlur = 24;
        this.background = '#ffffff';
        this.textColor = '#222222';
        this.logoImage = LoadingScreenPlugin.LS_DEFAULT_LOGO;
        this._isPreviewing = false;
        this._previewState = new Map([
            ['file.glb', { state: 'downloading', progress: 50 }],
            ['1_metal_whitegold_polished_0db3fb834b.pmat', { state: 'adding' }],
        ]);
        this.loadingElement = ye({ classList: ['loadingScreenLoadingElement'], addToBody: false });
        this.filesElement = ye({ classList: ['loadingScreenFilesElement'], addToBody: false });
        this.logoElement = ye({ classList: ['loadingScreenLogoElement'], addToBody: false });
        this._isHidden = false;
        this._temp = document.createElement('template');
        this.isEditor = false;
        this._sceneUpdate = (e) => {
            if (!this._viewer) return;
            if (!e.hierarchyChanged) return;
            const children = this._viewer.scene.modelRoot.children;
            if (children.length === 0 && this.showOnSceneEmpty && !this.isEditor) this.show();
            if (children.length > 0) {
                if (this.hideOnSceneObjectLoad) this.hideWithDelay();
                else if (this.minimizeOnSceneObjectLoad && this._viewer.scene.environment) {
                    pe(this.hideDelay + 300).then(() => this.minimize());
                }
            } else if (this.minimizeOnSceneObjectLoad) {
                this.maximize();
            }
        };
        this._mainDiv.prepend(this.loadingElement);
        this._mainDiv.prepend(this.logoElement);
        this._mainDiv.appendChild(this.filesElement);
    }
    get visible() { return !this._isHidden; }
    async hide() {
        this._isHidden = true;
        this._mainDiv.style.opacity = '0';
        await pe(502);
        if (this._isHidden) {
            this._mainDiv.style.display = 'none';
            this._showMainDiv();
        }
    }
    async hideWithDelay() {
        this._isHidden = true;
        await pe(this.hideDelay);
        if (this._isHidden) return this.hide();
    }
    show() {
        if (this._isHidden) {
            this._isHidden = false;
            this._showMainDiv();
            this._mainDiv.style.display = 'flex';
        }
    }
    _showMainDiv() { this._mainDiv.style.opacity = '1'; }
    minimize() {
        this._mainDiv.classList.add('minimizedLoadingScreen');
        if (!this.showFileNames) this.loadingElement.style.display = 'block';
    }
    maximize() {
        this._mainDiv.classList.remove('minimizedLoadingScreen');
        this.loadingElement.style.display = '';
    }
    _setHTML(element, html) {
        this._temp.innerHTML = html;
        if (this._temp.innerHTML.trim() !== element.innerHTML.trim()) element.innerHTML = html;
    }
    _updateMainDiv(stateMap, animate = true) {
        if (!this._viewer || !this._contentDiv || !this.enabled) {
            if (this._mainDiv) this._mainDiv.style.display = 'none';
            return;
        }
        if (this.showFileNames) {
            let html = '';
            stateMap.forEach((entry, name) => {
                let shortName = (name || '').split('/').pop();
                if (shortName && shortName.length > 16) {
                    const ext = shortName.split('.').pop();
                    shortName = ext === shortName ? shortName.slice(0, 16) : shortName.slice(0, -ext.length - 1).slice(0, 16) + '...' + ext;
                }
                html += (this.showProcessStates ? `<span class="loadingScreenProcessState">${getStateText(entry.state)}</span>: ` : '') +
                    (shortName || '') +
                    (this.showProgress && entry.progress ? ' - ' + entry.progress.toFixed(0) + '%' : '') + '<br>';
            });
            this._setHTML(this.filesElement, html);
        } else {
            this._setHTML(this.filesElement, '');
        }
        const errors = [...stateMap.values()].filter(e => e.state === 'error');
        if (errors.length > 0 && errors.length === stateMap.size && !this.hideOnOnlyErrors) {
            this._setHTML(this._contentDiv, this.errorTextHeader);
        } else {
            this._setHTML(this._contentDiv, this.loadingTextHeader);
        }
        this._setHTML(this.loadingElement, this.spinners[this.loader].html);
        this._mainDiv.style.setProperty('--b-opacity', this.backgroundOpacity.toString());
        this._mainDiv.style.setProperty('--b-background', this.background);
        this._mainDiv.style.backdropFilter = `blur(${this.backgroundBlur}px)`;
        this._mainDiv.style.color = this.textColor;
        this._setHTML(this.logoElement, this.logoImage ? `<img class="loadingScreenLogoImage" src=${JSON.stringify(this.logoImage)}/>` : '');
        if (animate) {
            if (this.hideOnFilesLoad && (stateMap.size === 0 || (errors.length === stateMap.size && this.hideOnOnlyErrors))) {
                if (this.hideDelay) this.hideWithDelay();
                else this.hide();
            } else if (stateMap.size > 0 && this.showOnFilesLoading) {
                if (this._viewer.scene.modelRoot.children.length > 0 && this.minimizeOnSceneObjectLoad && this._viewer.scene.environment) this.minimize();
                else this.maximize();
                this.show();
            }
        }
    }
    async onAdded(viewer) {
        this.styles.use({ target: this.container ?? viewer.container });
        this.spinners.forEach(s => s.styles.use({ target: this.container ?? viewer.container }));
        viewer.scene.addEventListener('sceneUpdate', this._sceneUpdate);
        await super.onAdded(viewer);
    }
    async onRemove(viewer) {
        viewer.scene.removeEventListener('sceneUpdate', this._sceneUpdate);
        await super.onRemove(viewer);
    }
};
LoadingScreenPlugin.PluginType = 'LoadingScreenPlugin';
LoadingScreenPlugin.LS_DEFAULT_LOGO = 'https://static.webgi.xyz/logo.svg';
