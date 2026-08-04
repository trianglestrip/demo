import { ColorManagement } from '../three.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';
import { serializeObject } from '../core/serialization.js';
import { MeshBasicMaterial2, MeshStandardMaterial2 } from './mesh-materials.js';
import {
  basicMaterialPropList,
  basicMaterialTemplate,
  copyMaterialUserData,
  copyProps,
  physicalMaterialPropList,
  standardMaterialTemplate,
  typeTemplateNameMap,
} from './material-utils.js';

export class AMaterialManager extends SimpleEventDispatcher {
  constructor() {
    super();
    this._templates = [standardMaterialTemplate, basicMaterialTemplate];
    this._materials = [];
    this._materialExtensions = [];
    this._disposeMaterial = (event) => {
      const material = event.target;
      if (!material || material.assetType !== 'material') return;
      this._refreshTextureRefs();
      const disposable = [];
      this._getMapsForMaterial(material).forEach((texture) => {
        const applied = texture.userData.__appliedMaterials;
        applied?.delete(material);
        if (applied && texture.userData.disposeOnIdle !== false && applied.size === 0) disposable.push(texture);
      });
      disposable.forEach((texture) => texture.dispose());
    };
    this.processModel = this.processModel.bind(this);
    this.processMaterial = this.processMaterial.bind(this);
  }

  findOrCreate(name, params) {
    return this.findMaterial(name) || this.generateFromTemplate(name, params);
  }

  generateFromTemplate(name, params) {
    const template = this.findTemplate(name);
    if (template) return this._generateFromTemplate(template, params ?? {});
  }

  generateFromTemplateType(type, params) {
    const template = this._templates.find((item) => item.materialType === type);
    if (template) return this._generateFromTemplate(template, params ?? {});
  }

  findTemplate(name) {
    return this._templates.find((template) => template.name === name);
  }

  _refreshTextureRefs(materials = this.getAllMaterials()) {
    materials.forEach((material) => {
      this._getMapsForMaterial(material).forEach((texture) => {
        texture.userData ||= {};
        texture.userData.__appliedMaterials ||= new Set();
        texture.addEventListener?.('update', () => material.dispatchEvent({ type: 'textureUpdate', texture }));
        texture.userData.__appliedMaterials.add(material);
      });
    });
  }

  _getMapsForMaterial(material) {
    const maps = new Set();
    for (const value of Object.values(material ?? {})) if (value?.isTexture) maps.add(value);
    for (const value of Object.values(material?.userData ?? {})) if (value?.isTexture) maps.add(value);
    return maps;
  }

  registerMaterial(material) {
    if (this._materials.includes(material)) return;
    const existing = this.findMaterial(material.uuid);
    if (existing) console.warn('WebGi MaterialManager: Material UUID already exists', material, existing);
    else {
      material.addEventListener?.('dispose', this._disposeMaterial);
      this._materials.push(material);
      this._refreshTextureRefs([material]);
    }
  }

  registerMaterialObject(material) {
    const managed = material.materialObject ? material : Object.assign(material, { assetType: 'material', materialObject: material });
    this.registerMaterial(managed);
    return managed;
  }

  unregisterMaterial(material) {
    this._materials = this._materials.filter((item) => item.uuid !== material.uuid);
    material.removeEventListener?.('dispose', this._disposeMaterial);
  }

  registerMaterialTemplate(template) {
    template.templateUUID ||= crypto.randomUUID?.() ?? String(Math.random());
    const existing = this._templates.find((item) => item.templateUUID === template.templateUUID);
    if (existing) console.warn('WebGi Material Manager: MaterialTemplate already exists', template, existing);
    else this._templates.push(template);
  }

  unregisterMaterialTemplate(template) {
    this._templates = this._templates.filter((item) => item.templateUUID !== template.templateUUID);
  }

  dispose(disposeRuntime = true) {
    const materials = this._materials;
    this._materials = [];
    for (const material of materials) {
      if (!disposeRuntime && material.userData.runtimeMaterial) this._materials.push(material);
      else material.dispose();
    }
  }

  findMaterial(uuid) {
    return uuid ? this._materials.find((material) => material.uuid === uuid) : undefined;
  }

  findMaterialsByName(name, regex = false) {
    return this._materials.filter((material) => typeof name !== 'string' || regex ? material.name?.match(typeof name === 'string' ? `^${name}$` : name) : material.name === name);
  }

  getMaterialsOfType(typeSlug) {
    return typeSlug ? this._materials.filter((material) => material.typeSlug === typeSlug) : [];
  }

  getAllMaterials() {
    return [...this._materials];
  }

  processModel(asset, options = {}) {
    return this._processModel(asset, options);
  }

  _processMaterial(material, options = {}) {
    if (!material) return undefined;
    if (material.materialObject?.isMaterial) return material;
    let managed = material.mmMaterial;
    if (!managed) {
      const uuid = material.userData?.uuid || material.uuid;
      managed = this.findMaterial(uuid);
      if (managed) managed.copyProps(material);
      else {
        const useEmpty = options.useSourceMaterial === false || !material.isMaterial;
        const templateName = options.materialTemplate || (useEmpty ? 'standard' : typeTemplateNameMap[material.type] || 'standard');
        managed = this.generateFromTemplate(templateName, useEmpty ? {} : material);
      }
      material.mmMaterial = managed;
    }
    return managed;
  }

  processMaterial(material, options = {}) {
    const processed = material.materialObject ? material : this._processMaterial(material, { ...options, register: false });
    if (options.register !== false) this.registerMaterial(processed);
    return processed;
  }

  registerMaterialExtension(extension) {
    if (!this._materialExtensions.includes(extension)) this._materialExtensions.push(extension);
  }

  unregisterMaterialExtension(extension) {
    const index = this._materialExtensions.indexOf(extension);
    if (index >= 0) this._materialExtensions.splice(index, 1);
  }

  exportMaterial(material, name, compact = true, asFile = false) {
    const json = JSON.stringify(serializeObject(material, false), null, compact ? 0 : 2);
    if (!asFile) return json;
    return new File([json], `${name || material.name || 'physical_material'}.${material.typeSlug}`, { type: 'application/json' });
  }

  applyMaterial(target, name, exact = true) {
    let materials = this.findMaterialsByName(name, exact);
    if (!materials || materials.length < 1) materials = [this.findMaterial(name)];
    let applied = false;
    for (const material of materials) {
      if (material && !material.userData.__isVariation && material !== target && this.copyMaterialProps(material, target)) applied = true;
    }
    return applied;
  }

  copyMaterialProps(target, source) {
    let copied = false;
    const type = Object.getPrototypeOf(source).constructor.TYPE;
    if (Object.getPrototypeOf(target).constructor.TYPE === type) {
      const name = target.name;
      target.copyProps(source);
      target.name = name;
      copied = true;
    } else {
      const converted = target[`__${type}`] || this.generateFromTemplateType(type);
      if (converted) {
        const name = target.name;
        converted.copyProps(source);
        converted.name = name;
        for (const mesh of [...(target.userData.__appliedMeshes ?? [])]) {
          mesh?.setMaterial?.(converted);
          if (mesh) copied = true;
        }
        target[`__${type}`] = converted;
      }
    }
    return copied;
  }
}

export class MaterialManager extends AMaterialManager {
  _generateFromTemplate(template, params = {}) {
    let material;
    const extensionObjects = this._materialExtensions.filter((entry) => entry && typeof entry === 'object' && !(typeof entry === 'string'));
    const config = { ...template, customMaterialExtensions: [...(template.customMaterialExtensions ?? []), ...extensionObjects] };
    const legacyColor = params.metadata?.version <= 4.5;
    if (legacyColor) ColorManagement.enabled = false;
    try {
      switch (template.materialType) {
        case MeshStandardMaterial2.TYPE:
        case 'standard': {
          if (params) copyProps(params, config, Object.keys(physicalMaterialPropList));
          if (params?.type === 'MeshBasicMaterial') {
            config.roughness = 0.9;
            config.metalness = 0;
            if (config.userData?.uuid) delete config.userData.uuid;
          }
          const uuid = config.userData?.uuid;
          if (uuid) delete config.userData.uuid;
          material = new MeshStandardMaterial2({ customMaterialExtensions: config.customMaterialExtensions }).fromJSON(config, undefined, true);
          if (uuid) material.uuid = uuid;
          material.userData.uuid = material.uuid;
          material.setDirty();
          if (params?.isMaterial && params.userData !== undefined) params.userData.iMaterial = material;
          break;
        }
        case MeshBasicMaterial2.TYPE:
        case 'basic':
        case 'unlit': {
          if (params) copyProps(params, config, Object.keys(basicMaterialPropList));
          const uuid = config.userData?.uuid;
          if (uuid) delete config.userData.uuid;
          material = new MeshBasicMaterial2({ customMaterialExtensions: config.customMaterialExtensions }).fromJSON(config, undefined, true);
          if (uuid) material.uuid = uuid;
          material.userData.uuid = material.uuid;
          material.setDirty();
          break;
        }
        case 'shadow':
          throw new Error('TODO: Not implemented shadow material');
        default: {
          const sourceUserData = params?.userData;
          if (params?.userData) delete params.userData;
          material = template.generator?.(config, params);
          if (params && sourceUserData) params.userData = sourceUserData;
          if (sourceUserData && material) {
            copyMaterialUserData(material.userData, sourceUserData);
            if (sourceUserData.uuid) material.uuid = sourceUserData.uuid;
          }
          if (material) material.userData.uuid = material.uuid;
        }
      }
    } finally {
      if (legacyColor) ColorManagement.enabled = true;
    }
    if (!material) return undefined;
    if (params.runtimeMaterial) material.userData.runtimeMaterial = true;
    const original = material;
    material.clone = () => {
      original.userData.cloneId ||= '0';
      original.userData.cloneCount ||= 0;
      original.userData.cloneCount += 1;
      const clone = this.generateFromTemplate(template.name);
      if (clone) {
        clone.copyProps(original);
        clone.userData.cloneId = `${clone.userData.cloneId}_${original.userData.cloneCount}`;
        clone.userData.cloneCount = 0;
        clone.name = `${clone.name}_${clone.userData.cloneId}`;
        clone.userData.uuid = clone.uuid;
      }
      return clone?.materialObject;
    };
    if (params) {
      const existing = this.findMaterial(params.uuid);
      if (existing) this.unregisterMaterial(existing);
      const materialObjectExisting = this.findMaterial(params.materialObject?.uuid);
      if (materialObjectExisting) this.unregisterMaterial(materialObjectExisting);
    }
    return this.registerMaterialObject(material);
  }

  _processModel(asset, options = {}) {
    if (!asset.modelObject) {
      console.error('MaterialManager: No modelObject found for ', asset);
      return asset;
    }
    let material = asset.material;
    if (!material && asset.geometry) {
      this._defaultMaterial ||= this.generateFromTemplate('standard');
      material = this._defaultMaterial;
      asset.material = material;
    }
    if (material) {
      let isArray = true;
      if (!Array.isArray(material)) {
        material = [material];
        isArray = false;
      }
      const processed = material.map((entry) => this._processMaterial(entry, options)?.materialObject);
      if (asset.setMaterial) {
        asset.modelObject.material = null;
        asset.setMaterial(isArray ? processed : processed[0]);
      }
    }
    if (options.recursive !== false) {
      for (let i = 0; i < asset.modelObject.children.length; i += 1) {
        asset.modelObject.children[i] = this._processModel(asset.modelObject.children[i], options);
      }
    }
    return asset;
  }
}
