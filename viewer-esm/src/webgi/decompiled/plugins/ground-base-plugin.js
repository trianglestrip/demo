import { AViewerPlugin } from '../core/plugin-base.js';
import { AssetManagerPlugin } from '../assets/asset-manager-plugin.js';
import { Euler, Mesh, PlaneGeometry, Vector3 } from '../three.js';

export class BaseGroundPlugin extends AViewerPlugin {
  get enabled() { return this.visible; }
  set enabled(value) { this.visible = value; }
  get material() { return this._material; }
  get mesh() { return this._iMesh; }

  constructor(options = {}) {
    super();
    this._transformNeedRefresh = true;
    this.dependencies = [AssetManagerPlugin];
    this.visible = true;
    this.size = 8;
    this.yOffset = 0;
    this.renderToDepth = true;
    this.tonemapGround = true;
    this.limitCameraAboveGround = false;
    this.enableRefreshTransform = true;
    this._cameraLimitsSet = false;
    this._cameraLastMaxPolarAngle = Math.PI;
    this.useModelBounds = false;
    this._refreshMaterial = this._refreshMaterial.bind(this);
    this._refreshTransform = this._refreshTransform.bind(this);
    this._refreshCameraLimits = this._refreshCameraLimits.bind(this);
    this.refreshOptions = this.refreshOptions.bind(this);
    this._refreshOptions2 = this._refreshOptions2.bind(this);
    this._onSceneUpdate = this._onSceneUpdate.bind(this);
    this._preRender = this._preRender.bind(this);
    this._postFrame = this._postFrame.bind(this);
    this._geometry = new PlaneGeometry(1, 1, 1, 1);
    this._geometry.attributes.uv2 = this._geometry.attributes.uv.clone();
    this._geometry.attributes.uv2.needsUpdate = true;
    this._options = {
      shape: '',
      up: [0, 100, 0],
      autoAdjustTransform: true,
    };
    this.setOptions(options);
  }

  get autoAdjustTransform() { return this._options.autoAdjustTransform; }
  set autoAdjustTransform(value) {
    this._options.autoAdjustTransform = value;
    this.refreshTransform();
  }

  _createMesh() {
    return new Mesh(this._geometry);
  }

  setGeometry(geometry) {
    if (geometry) {
      if (this._geometry) this._geometry.dispose();
    } else {
      geometry = this._geometry;
    }
    if (geometry) {
      if (!geometry.attributes.uv2) {
        geometry.attributes.uv2 = geometry.attributes.uv.clone();
        geometry.attributes.uv2.needsUpdate = true;
      }
      if (this._mesh) this._mesh.geometry = geometry;
    }
  }

  async onAdded(viewer) {
    await super.onAdded(viewer);
    if (viewer.getPluginByType('TweakpaneUi')) {
      console.error('TweakpaneUiPlugin must be added after Ground Plugin');
    }
    this._manager = viewer.getPlugin(AssetManagerPlugin);
    const mesh = this._createMesh();
    mesh.userData.physicsMass = 0;
    mesh.userData.isGroundMesh = true;
    this._iMesh = await this._manager?.addImportedSingle(mesh, {
      pseudoCenter: false,
      autoScale: false,
      addToRoot: true,
    });
    this._mesh = this._iMesh?.modelObject;
    if (this._mesh) {
      this._mesh.userData.userSelectable = false;
      this._mesh.castShadow = true;
      this._mesh.receiveShadow = true;
      this._mesh.name = 'Ground Plane';
    }
    viewer.scene.addEventListener('sceneUpdate', this._onSceneUpdate);
    viewer.scene.addEventListener('addSceneObject', this._onSceneUpdate);
    viewer.addEventListener('preRender', this._preRender);
    viewer.addEventListener('postFrame', this._postFrame);
    this.refreshOptions();
  }

  _postFrame() {
    if (this._transformNeedRefresh) this._refreshTransform();
    this._viewer;
  }

  _preRender() {
    this._viewer;
  }

  async onDispose(viewer) {
    this._removeMaterial();
    this._geometry.dispose();
    this._material?.dispose();
    this._iMesh?.dispose?.();
    await super.onDispose(viewer);
  }

  async onRemove(viewer) {
    this._removeMaterial();
    viewer.scene.removeEventListener('sceneUpdate', this._onSceneUpdate);
    viewer.scene.removeEventListener('addSceneObject', this._onSceneUpdate);
    viewer.removeEventListener('postFrame', this._postFrame);
    viewer.removeEventListener('preRender', this._preRender);
    this._manager = undefined;
    await super.onRemove(viewer);
  }

  _removeMaterial() {
    if (this._material) {
      this._material.userData.renderToDepth = this._material.userData.__renderToDepth;
      this._material.userData.__renderToDepth = undefined;
      this._material = undefined;
    }
  }

  _onSceneUpdate(event) {
    if (event?.geometryChanged !== false && event?.updateGround !== false) this.refreshTransform();
  }

  refreshTransform() {
    if (this.enableRefreshTransform) this._transformNeedRefresh = true;
  }

  _refreshOptions2() {
    this.refreshOptions();
  }

  refreshOptions() {
    if (this._viewer) {
      this._refreshMaterial();
      this.refreshTransform();
      this._refreshCameraLimits();
    }
  }

  _refreshCameraLimits() {
    const controls = this._viewer?.scene.activeCamera.controls;
    if (controls) {
      if (controls.maxPolarAngle !== undefined) {
        if (this.limitCameraAboveGround) {
          if (!this._cameraLimitsSet) this._cameraLastMaxPolarAngle = controls.maxPolarAngle;
          controls.maxPolarAngle = Math.PI / 2;
          this._cameraLimitsSet = true;
        } else if (this._cameraLimitsSet) {
          controls.maxPolarAngle = this._cameraLastMaxPolarAngle;
          this._cameraLimitsSet = false;
        }
      } else {
        console.warn('refreshCameraLimits only available with orbit controls.');
      }
    }
  }

  _refreshTransform() {
    if (!this._mesh) return;
    if (!this._viewer) return;
    let changed = false;
    if (this.visible !== this._mesh.visible) {
      this._mesh.visible = this.visible;
      changed = true;
    }
    if (this.enabled) {
      if (this._options.autoAdjustTransform) {
        this._mesh.userData.bboxVisible = false;
        const bounds = this.useModelBounds ? this._viewer.scene.getModelBounds(true, true, true) : this._viewer.scene.getBounds(true, true, true);
        this._mesh.userData.bboxVisible = true;
        const center = bounds.getCenter(new Vector3()).sub(new Vector3(0, bounds.getSize(new Vector3()).y / 2 + this.yOffset, 0));
        changed = changed || center.clone().sub(this._mesh.position).length() > 1e-4;
        if (changed) this._mesh.position.copy(center);
      }
      changed = changed || Math.abs(this._mesh.scale.x - this.size) > 1e-4;
      if (changed) {
        this._mesh.scale.setScalar(this.size);
        this._mesh.setRotationFromEuler(new Euler(-Math.PI / 2, 0, this._mesh.rotation.z));
        this._mesh.matrixWorldNeedsUpdate = true;
        this._mesh.setDirty?.();
      }
      this._transformNeedRefresh = false;
    } else if (changed) {
      this._viewer.scene.setDirty();
    }
  }

  _refreshMaterial() {
    if (!this._viewer) return false;
    if (!this.enabled) return false;
    if (!this._manager) console.error('GroundPlugin requires asset manager');
    let material = this._material ?? this._manager?.materials.findOrCreate('standard', {
      name: 'BaseGroundMaterial',
      runtimeMaterial: true,
      color: 16777215,
      roughness: 0.75,
      metalness: 0.5,
    });
    if (material && material.userData.runtimeMaterial) {
      // no-op
    }
    let changed = false;
    if (material !== this._material) {
      this._removeMaterial();
      if (material) this._material = material;
      if (!this._material?.uuid) console.warn('No material found for ground');
      this._viewer.scene.setDirty();
      if (this._mesh && this._material) {
        this._material.roughness = 0.75;
        this._material.metalness = 0.5;
        const setMaterial = this._mesh?.setMaterial ?? ((mat) => { this._mesh.material = mat.materialObject; });
        setMaterial(this._material);
      }
      changed = true;
    }
    if (this._material) {
      if (this._material.userData.__renderToDepth === undefined) {
        this._material.userData.__renderToDepth = this._material.userData.renderToDepth;
      }
      if (this._material.userData.renderToDepth !== this.renderToDepth) {
        this._material.userData.renderToDepth = this.renderToDepth;
      }
      if (this._material.userData.__postTonemap === undefined) {
        this._material.userData.__postTonemap = this._material.userData.postTonemap;
      }
      if (this._material.userData.postTonemap !== this.tonemapGround) {
        this._material.userData.postTonemap = this.tonemapGround;
      }
      this._material.materialObject.userData.ssaoDisabled = true;
      this._material.materialObject.userData.sscsDisabled = true;
    }
    this._viewer.setDirty(this);
    return changed;
  }

  setOptions(options) {
    Object.assign(this._options, options);
    this.refreshOptions();
  }

  fromJSON(data, meta) {
    if (!super.fromJSON(data, meta)) return null;
    this.refreshOptions();
    return this;
  }

  _extraUiConfig() {
    return [() => this._material?.uiConfig];
  }

  get uiConfig() {
    return this._uiConfig || (this._uiConfig = {
      type: 'folder',
      label: 'Ground',
      children: [
        { label: 'Visible', type: 'checkbox', property: [this, 'visible'], limitedUi: true },
        { label: 'Size', type: 'input', property: [this, 'size'], limitedUi: true },
        { label: 'Render to Depth', type: 'checkbox', property: [this, 'renderToDepth'] },
        { label: 'Limit Camera', type: 'checkbox', property: [this, 'limitCameraAboveGround'] },
        { label: 'Tonemap', type: 'checkbox', property: [this, 'tonemapGround'] },
        { label: 'Height', type: 'slider', bounds: [-2, 2], property: [this, 'yOffset'] },
        { label: 'Auto adjust transform', type: 'checkbox', property: [this, 'autoAdjustTransform'] },
        ...this._extraUiConfig(),
      ],
    });
  }
}

Object.defineProperties(BaseGroundPlugin.prototype, {
  visible: {
    get() { return this._visible; },
    set(value) {
      this._visible = value;
      this.refreshTransform();
    },
  },
  size: {
    get() { return this._size; },
    set(value) {
      this._size = value;
      this._onSceneUpdate({ geometryChanged: true, updateGround: true });
    },
  },
  yOffset: {
    get() { return this._yOffset; },
    set(value) {
      this._yOffset = value;
      this._onSceneUpdate({ geometryChanged: true, updateGround: true });
    },
  },
  renderToDepth: {
    get() { return this._renderToDepth; },
    set(value) {
      this._renderToDepth = value;
      this._refreshOptions2();
    },
  },
  tonemapGround: {
    get() { return this._tonemapGround; },
    set(value) {
      this._tonemapGround = value;
      this._refreshOptions2();
    },
  },
  limitCameraAboveGround: {
    get() { return this._limitCameraAboveGround; },
    set(value) {
      this._limitCameraAboveGround = value;
      this._refreshCameraLimits();
    },
  },
});
