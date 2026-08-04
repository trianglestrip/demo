import { AViewerPlugin } from '../core/plugin-base.js';
import { Vector3 } from '../three.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { CustomContextGrid } from '../ui/custom-context-grid.js';
import { snapObject } from '../ui/snap-object.js';
import { tippy_esm } from '../generated/remaining-stubs.js';

export class SwitchNodeBasePlugin extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this._uiNeedRefresh = false;
    this._isVisibleChanged = false;
    this.refreshScene = true;
    this.autoSnapIcons = false;
    this.dependencies = [AssetManagerPlugin];
    this.variations = [];
    this._postFrame = () => {
      if (this._uiNeedRefresh) this._refreshUi();
    };
    this._preRender = () => {
      if (this._viewer && this.enabled) {
        for (const variation of this.variations) {
          if (!variation.name) continue;
          const node = this._viewer.scene.getObjectByName(variation.name);
          if (!node || node.children.length < 1) return;
          variation.selected ||= node.children[0].name || node.children[0].uuid;
          for (const child of node.children) {
            child.userData.__oldVisible = child.visible;
            child.visible = (child.name || child.uuid) === variation.selected;
          }
        }
        this._isVisibleChanged = true;
      }
    };
    this._postRender = () => {
      if (this._viewer && this._isVisibleChanged) {
        for (const variation of this.variations) {
          if (!variation.name) continue;
          const node = this._viewer.scene.getObjectByName(variation.name);
          if (!node || node.children.length < 1) return;
          for (const child of node.children) {
            if (child.userData.__oldVisible === undefined) return;
            child.visible = child.userData.__oldVisible;
            delete child.userData.__oldVisible;
          }
        }
        this._isVisibleChanged = false;
      }
    };
    this._selectedSwitchNode = () => {
      const selected = this._picking?.getSelectedObject();
      if (!selected) return undefined;
      const names = this.variations.map((v) => v.name);
      let found;
      selected.traverseAncestors((o) => {
        if (found) return;
        if (o.name && names.includes(o.name)) found = o;
      });
      return found;
    };
    this.uiConfig = {
      label: 'Switch Node',
      type: 'folder',
      children: [
        { type: 'checkbox', label: 'Enabled', property: [this, 'enabled'] },
        () => [
          {
            type: 'folder',
            label: 'All nodes',
            expanded: true,
            children: [
              this.variations.map((v) => ({
                type: 'input',
                label: v.title,
                property: [v, 'name'],
                onChange: () => this.refreshUi(),
              })),
              {
                type: 'button',
                label: 'Add Node',
                value: () => {
                  this.variations.push({ name: 'switch_node', selected: '', title: 'Switch Node', camView: 'front', camDistance: 1 });
                  this.refreshUi();
                },
              },
              { type: 'button', label: 'Refresh UI', value: () => this.refreshUi() },
              {
                type: 'input',
                label: 'Selected node title',
                hidden: () => !this._selectedSwitchNode(),
                property: () => {
                  const n = this._selectedSwitchNode();
                  return n ? [this.variations.find((v) => v.name === n.name), 'title'] : [];
                },
                onChange: () => this.refreshUi(),
              },
              {
                type: 'slider',
                bounds: [0.01, 2],
                stepSize: 0.01,
                label: 'Cam Distance',
                hidden: () => !this._selectedSwitchNode(),
                property: () => {
                  const n = this._selectedSwitchNode();
                  return n ? [this.variations.find((v) => v.name === n.name), 'camDistance'] : [];
                },
              },
              {
                type: 'dropdown',
                label: 'Cam View',
                hidden: () => !this._selectedSwitchNode(),
                property: () => {
                  const n = this._selectedSwitchNode();
                  return n ? [this.variations.find((v) => v.name === n.name), 'camView'] : [];
                },
                onChange: () => this.refreshUi(),
                children: ['top', 'bottom', 'front', 'back', 'left', 'right'].map((v) => ({ label: v, value: v })),
              },
            ],
          },
        ],
        { type: 'checkbox', label: 'Update Scene', property: [this, 'updateSceneOnSelectionChange'] },
      ],
    };
    this.refreshUi = this.refreshUi.bind(this);
    this._refreshUi = this._refreshUi.bind(this);
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    this._picking = viewer.getPluginByType('Picking');
    this._picking?.addEventListener('selectedObjectChanged', this._refreshUi);
    viewer.addEventListener('postFrame', this._postFrame);
    viewer.addEventListener('preRender', this._preRender);
    viewer.addEventListener('postRender', this._postRender);
    this.addEventListener('deserialize', this.refreshUi);
  }
  async onRemove(viewer) {
    this._picking?.removeEventListener('selectedObjectChanged', this._refreshUi);
    viewer.removeEventListener('postFrame', this._postFrame);
    viewer.removeEventListener('preRender', this._preRender);
    viewer.removeEventListener('postRender', this._postRender);
    this._picking = undefined;
    return super.onRemove(viewer);
  }
  selectNode(variation, target, refresh = true) {
    variation.selected = typeof target === 'string' ? target : target.name || target.uuid;
    if (refresh) this._viewer?.scene.setDirty({ sceneUpdate: this.refreshScene, frameFade: true });
  }
  refreshUi() {
    if (this.enabled) this._uiNeedRefresh = true;
  }
  _refreshUi() {
    if (!this.enabled || !this._viewer) return false;
    this._uiNeedRefresh = false;
    this.uiConfig.uiRefresh?.call(this.uiConfig);
    if (this.autoSnapIcons) this.snapIcons();
    return true;
  }
  snapIcons() {
    for (const variation of this.variations) {
      const node = this._viewer.scene.getObjectByName(variation.name);
      if (!node) continue;
      for (const child of node.children) {
        if (!child.userData.__icon) {
          child.userData.__icon = snapObject(this._viewer, child, undefined, 7, new Vector3(0, 0, 1.5));
        }
      }
    }
  }
}
SwitchNodeBasePlugin.PluginType = 'SwitchNodeBasePlugin';

export class SwitchNodePlugin extends SwitchNodeBasePlugin {
  _refreshUi() {
    if (!super._refreshUi()) return false;
    CustomContextGrid.RemoveAll(SwitchNodePlugin.PluginType);
    for (const variation of this.variations) {
      const node = this._viewer.scene.getObjectByName(variation.name);
      if (node) {
        if (node.children.length < 1) console.warn('SwitchNode does not have enough children', variation);
        CustomContextGrid.Create(
          SwitchNodePlugin.PluginType,
          variation.title,
          Math.min(5, node.children.length),
          20,
          0,
          node.children.map((child) => {
            const dir = new Vector3(
              (variation.camView.includes('right') ? 1 : 0) - (variation.camView.includes('left') ? 1 : 0),
              (variation.camView.includes('top') ? 1 : 0) - (variation.camView.includes('bottom') ? 1 : 0),
              (variation.camView.includes('front') ? 1 : 0) - (variation.camView.includes('back') ? 1 : 0)
            );
            variation.camDistance ||= 1;
            const image = snapObject(this._viewer, child, undefined, 7, dir.multiplyScalar(0.5 * variation.camDistance));
            return { id: child.uuid, image, onClick: () => this.selectNode(variation, child), tooltip: child.name || child.uuid };
          }),
          (el, item) => tippy_esm(el, { placement: 'bottom', content: item.tooltip })
        );
      } else {
        console.warn('no object found for variation, skipping', variation);
      }
    }
    CustomContextGrid.RebuildUi(this._viewer?.container);
    return true;
  }
}
SwitchNodePlugin.PluginType = 'SwitchNodePlugin';
