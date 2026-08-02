import { AViewerPlugin } from '../core/plugin-base.js';
import { serialize, uiToggle, uiDropdown, uiSlider, uiInput, uiButton, uiFolder } from '../generated/remaining-stubs.js';

let WatchHandsPlugin = class extends AViewerPlugin {
  constructor() {
    super();
    this.enabled = true;
    this.dependencies = [];
    this.axis = 'y';
    this.invertAxis = false;
    this.analog = true;
    this.hourOffset = 0;
    this.minuteOffset = 0;
    this.secondOffset = 0;
    this.hour = '.*hour.*';
    this.minute = '.*minute.*';
    this.second = '.*second.*';
    this.regex = true;
    this.hands = [];
    this._lastEnabled = true;
    this._preFrame = () => {
      if (!this.enabled) {
        if (this._lastEnabled) {
          this._lastEnabled = false;
          if (!this.hands.length) return;
          for (const h of this.hands) h.object.rotation.fromArray(h.object.userData.initRotation);
          this._viewer && this._viewer.renderer.resetShadows();
          this._viewer && this._viewer.setDirty();
        }
        return;
      }
      this._lastEnabled = true;
      if (!this.hands.length) return;
      const prog = this._viewer && this._viewer.getPluginByType('Progressive');
      if (prog && !prog.postFrameConvergedRecordingDelta()) return;
      const now = new Date();
      const sign = this.invertAxis ? -1 : 1;
      const secAngle = sign * (now.getSeconds() + (this.analog ? now.getMilliseconds() / 1000 : 0) - this.secondOffset) * (2 * Math.PI) / 60;
      const minAngle = sign * (now.getMinutes() - this.minuteOffset) * (2 * Math.PI) / 60 + secAngle / 60;
      const hourAngle = sign * (now.getHours() - this.hourOffset) * (2 * Math.PI) / 12 + minAngle / 12;
      if (this.hands.some(h => h.type === 'second' && Math.abs(secAngle - h.object.rotation[this.axis]) > 0.001)) {
        for (const h of this.hands) {
          if (h.type === 'second') h.object.rotation[this.axis] = secAngle;
          if (h.type === 'minute') h.object.rotation[this.axis] = minAngle;
          if (h.type === 'hour') h.object.rotation[this.axis] = hourAngle;
        }
        this._viewer && this._viewer.renderer.resetShadows();
        this._viewer && this._viewer.setDirty();
      }
    };
    this._addSceneObject = async (e) => {
      if (e.object && e.object.modelObject) this.refresh();
    };
  }
  async onAdded(viewer) {
    await super.onAdded(viewer);
    viewer.scene.addEventListener('addSceneObject', this._addSceneObject);
    viewer.addEventListener('preFrame', this._preFrame);
  }
  async onRemove(viewer) {
    viewer.scene.removeEventListener('addSceneObject', this._addSceneObject);
    viewer.removeEventListener('preFrame', this._preFrame);
    await super.onRemove(viewer);
  }
  refresh() {
    this.hands = [];
    if (!this._viewer) return;
    this._viewer.scene.modelRoot.traverse((obj) => {
      let found = false;
      obj.traverseAncestors((a) => { if (!found && this.hands.some(h => h.object === a)) found = true; });
      if (found) return;
      if (obj.name.match(this.regex ? new RegExp(this.hour) : this.hour)) {
        if (!obj.userData.initRotation) obj.userData.initRotation = obj.rotation.toArray();
        this.hands.push({ type: 'hour', object: obj });
      }
      if (obj.name.match(this.regex ? new RegExp(this.minute) : this.minute)) {
        if (!obj.userData.initRotation) obj.userData.initRotation = obj.rotation.toArray();
        this.hands.push({ type: 'minute', object: obj });
      }
      if (obj.name.match(this.regex ? new RegExp(this.second) : this.second)) {
        if (!obj.userData.initRotation) obj.userData.initRotation = obj.rotation.toArray();
        this.hands.push({ type: 'second', object: obj });
      }
    });
  }
};
WatchHandsPlugin.PluginType = 'WatchHandsPlugin';
export { WatchHandsPlugin };
