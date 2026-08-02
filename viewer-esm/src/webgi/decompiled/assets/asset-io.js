import { deserializeObject } from '../core/serialization.js';
import { MeshStandardMaterial2 } from '../materials/mesh-materials.js';
import { Mesh, MeshBasicMaterial } from '../three.js';
import { Object3DModel, setupObject3dModel } from './object3d-model.js';
import { SimpleEventDispatcher } from '../core/plugin-base.js';

export class Importer extends SimpleEventDispatcher {
  constructor(viewer, options = {}) {
    super();
    this.viewer = viewer;
    this.options = options;
    this.importers = [];
    this.processors = new ProcessorRegistry();
  }

  register(importer) {
    if (!this.importers.includes(importer)) this.importers.push(importer);
    this.dispatchEvent({ type: 'loaderCreate', loader: importer });
    return importer;
  }

  unregister(importer) {
    this.importers = this.importers.filter((item) => item !== importer);
  }

  getImporterForPath(path) {
    const ext = extensionOf(path);
    return this.importers.find((importer) => importer.ext?.includes(ext) || importer.extensions?.includes(ext));
  }

  async importPath(path, options = {}) {
    const importer = this.getImporterForPath(path) || new BlobLoader();
    const asset = await importer.import?.(path, options) ?? await importer.loadAsync?.(path, options);
    return this.processImported(asset, options);
  }

  async importSinglePath(path, options = {}) {
    const imported = await this.importPath(path, options);
    return Array.isArray(imported) ? imported[0] : imported;
  }

  async processImported(asset, options = {}) {
    const assets = Array.isArray(asset) ? asset : [asset];
    const results = [];
    for (const item of assets) {
      results.push(...(await this._processItem(item, options)));
    }
    return results;
  }

  async _processItem(item, options = {}) {
    if (!item) return [];
    if (options.processImported === false) return [item];
    if (Array.isArray(item)) {
      const out = [];
      for (const child of item) out.push(...(await this._processItem(child, options)));
      return out;
    }
    if (!item.assetType) {
      if (item.isObject3D) {
        if (item.isLight) {
          if (!item.lightObject) item.lightObject = item;
          item.assetType = 'light';
        } else {
          item = new Object3DModel(item, options);
          setupObject3dModel(item);
        }
      } else if (item.isBufferGeometry) {
        item = new Mesh(item, new MeshBasicMaterial());
      }
      if (item.isTexture) item.assetType = 'texture';
      if (item.isMaterial) item.assetType = 'material';
    }
    if (item.assetType) {
      const processed = await this.processors.process(item.assetType, item, {});
      if (processed && processed !== item) item = processed;
      item.assetImporterProcessed = true;
      return [item];
    }
    return [item];
  }
}

export class AssetImporter extends Importer {}

export class AssetExporter extends SimpleEventDispatcher {
  constructor(viewer, options = {}) {
    super();
    this.viewer = viewer;
    this.options = options;
    this.exporters = [];
  }

  register(exporter) {
    if (!this.exporters.includes(exporter)) this.exporters.push(exporter);
    return exporter;
  }

  unregister(exporter) {
    this.exporters = this.exporters.filter((item) => item !== exporter);
  }

  getExporter(type, ext) {
    return this.exporters.find((exporter) => (!type || exporter.type === type || exporter.assetType === type) && (!ext || exporter.ext?.includes(ext) || exporter.extensions?.includes(ext)));
  }

  async exportAsset(asset, options = {}) {
    const exporter = this.getExporter(options.type, options.ext);
    if (!exporter) return JSON.stringify(asset?.toJSON?.() ?? asset ?? null, null, 2);
    return exporter.export?.(asset, options) ?? exporter.parse?.(asset, options);
  }
}

export class BlobLoader {
  constructor() {
    this.ext = ['bin', 'blob'];
  }

  async loadAsync(url) {
    const response = await fetch(url);
    const blob = await response.blob();
    blob.assetType = 'blob';
    blob.path = url;
    return blob;
  }

  async import(url) {
    return this.loadAsync(url);
  }
}

export class DataUrlLoader {
  constructor() {
    this.ext = ['dataurl'];
  }

  async loadAsync(url) {
    const response = await fetch(url);
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ assetType: 'dataurl', data: reader.result, path: url });
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

export class SimpleJSONLoader {
  constructor() {
    this.ext = ['json', 'dmat', 'pmat'];
  }

  async loadAsync(url) {
    const response = await fetch(url);
    return { assetType: 'json', path: url, data: await response.json() };
  }
}

export class SimpleJSONExporter {
  constructor() {
    this.ext = ['json'];
  }

  export(asset, { compact = false } = {}) {
    return JSON.stringify(asset?.toJSON?.() ?? asset ?? null, null, compact ? 0 : 2);
  }
}

export class SimpleTextExporter {
  constructor() {
    this.ext = ['txt'];
  }

  export(asset) {
    return typeof asset === 'string' ? asset : String(asset ?? '');
  }
}

export class VideoTextureLoader extends BlobLoader {
  constructor() {
    super();
    this.ext = ['mp4', 'webm', 'mov'];
  }
}

export class ZipLoader extends BlobLoader {
  constructor() {
    super();
    this.ext = ['zip'];
  }
}

export class GLTFLoader2 {
  constructor() {
    this.ext = ['gltf', 'glb'];
    this.extensions = [];
    this.isGLTFLoader2 = true;
  }

  async loadAsync(url, _onProgress) {
    const { GLTFLoader: ThreeGLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js');
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const loader = new ThreeGLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/runtime/');
    loader.setDRACOLoader(dracoLoader);
    const gltf = await new Promise((resolve, reject) => {
      loader.parse(arrayBuffer, url, resolve, reject);
    });
    const parserJson = gltf.parser?.json;
    const sceneViewerConfigs = (parserJson?.scenes || [])
      .map((scene) => scene?.extensions?.['WEBGI_viewer'])
      .filter(Boolean);
    const viewerConfig = sceneViewerConfigs[0] || parserJson?.extensions?.['WEBGI_viewer'];
    if (viewerConfig) gltf.scene.__importedViewerConfig = viewerConfig;
    gltf.scene.assetType = 'model';
    gltf.scene.path = url;
    gltf.scene.animations = gltf.animations || [];
    return gltf.scene;
  }
}

export function addGLTFLoader(importer) {
  return importer?.register?.(new GLTFLoader2()) ?? new GLTFLoader2();
}
export class GLTFExporter2 { constructor() { this.type = 'gltf'; this.assetType = 'gltf'; this.ext = ['gltf', 'glb']; this.extensions = []; } async parse(asset) { return asset?.toJSON?.() ?? asset ?? {}; } }
export class GLTFWriter2 {}
export class GLTFDracoExporter {}
export class DRACOLoader2 extends BlobLoader { constructor() { super(); this.ext = ['drc']; } }
export class EXRExporter2 { constructor() { this.ext = ['exr']; } }
export class MTLLoader2 extends BlobLoader { constructor() { super(); this.ext = ['mtl']; } }
export class OBJLoader2 extends BlobLoader { constructor() { super(); this.ext = ['obj']; } }
export class ObjectLoader2 extends SimpleJSONLoader {}
export class Rhino3dmLoader2 extends BlobLoader { constructor() { super(); this.ext = ['3dm']; } }

export class ThreeMaterialLoader {
  constructor(manager) {
    this.manager = manager;
    this.ext = ['mat', 'material', 'json', 'dmat', 'pmat'];
    this.path = '';
    this.requestHeader = {};
    this.withCredentials = false;
    this.importer = undefined;
    this.materials = undefined;
    this.textures = {};
  }

  setPath(p) { this.path = p; return this; }
  setRequestHeader(h) { this.requestHeader = h; return this; }
  setWithCredentials(w) { this.withCredentials = w; return this; }

  async loadAsync(url, onProgress) {
    const { FileLoader } = await import('three');
    const baseLoader = new FileLoader(this.manager);
    baseLoader.setPath(this.path);
    baseLoader.setRequestHeader(this.requestHeader);
    baseLoader.setWithCredentials(this.withCredentials);
    const text = await baseLoader.loadAsync(url, onProgress);
    return this.parseText(text, url);
  }

  async parseText(text, sourceUrl) {
    try {
      const json = JSON.parse(text);
      if (this.importer) {
        const imageMap = {};
        let images = json.images ?? [];
        if (!Array.isArray(images)) images = Object.values(images);
        for (const img of images) {
          if (!img.url || !img.uuid) continue;
          const imported = await this.importer.importPath(img.url, { processImported: false });
          const first = imported?.[0];
          const src = first?.source;
          if (!first || !src) continue;
          const { Source } = await import('three');
          const source = new Source(src.data);
          source.uuid = img.uuid;
          imageMap[source.uuid] = source;
          first.dispose();
        }
        const ol2 = new ObjectLoader2(this.manager);
        await ol2.LoadRootPathTextures?.(json.textures, imageMap, this.importer);
        return this.parse(json, imageMap);
      }
      return await this.parse(json);
    } catch (err) {
      console.error(err);
      if (sourceUrl) this.manager?.itemError?.(sourceUrl);
      throw err;
    }
  }

  async parse(json, textures) {
    let resolvePromise;
    const awaiter = { p: new Promise((r) => { resolvePromise = r; }) };
    if (json.images || json.textures) {
      const ol2 = new ObjectLoader2(this.manager);
      let texMap = {};
      const onLoad = () => {
        resolvePromise();
        awaiter.p = undefined;
        Object.values(texMap).forEach((t) => {
          if (t.isTexture && t.image?.complete) t.needsUpdate = true;
        });
      };
      let imgs = json.images || [];
      if (!Array.isArray(imgs)) imgs = Object.values(imgs);
      const parsedImages = textures || ol2.parseImages?.(imgs, onLoad) || {};
      let texs = json.textures;
      if (!Array.isArray(texs)) texs = Object.values(texs);
      texMap = ol2.parseTextures2?.(texs, parsedImages, onLoad) || {};
      this.setTextures(texMap);
    }
    if (!this.materials) {
      console.warn('A Material Manager is not set to import three materials, trying standard materials');
    }
    const data = { ...json };
    Object.entries(data).forEach(([key, val]) => {
      if (val && typeof val === 'string' && this.textures[val]) {
        data[key] = this.textures[val];
      }
    });
    if (json.vertexColors !== undefined) {
      if (typeof json.vertexColors === 'number') data.vertexColors = json.vertexColors > 0;
      else data.vertexColors = json.vertexColors;
    }
    if (json.normalScale !== undefined) {
      const ns = json.normalScale;
      if (!Array.isArray(ns)) data.normalScale = [ns, ns];
    }
    let type = json.type;
    if (['MeshPhysicalMaterial', 'MeshStandardMaterial', 'PhysicalMaterial'].includes(type)) {
      type = MeshStandardMaterial2.TYPE;
    }
    data.userData = deserializeObject(data.userData, undefined, false, this);
    const mat = this.materials?.generateFromTemplateType?.(type, data) ?? await this._fallbackParse(json);
    this.setTextures({});
    mat.userData.imageLoadAwaiter = awaiter;
    return mat;
  }

  async _fallbackParse(json) {
    const { MeshStandardMaterial } = await import('three');
    const mat = new MeshStandardMaterial();
    Object.assign(mat, json);
    return mat;
  }

  setTextures(map) { this.textures = map; }
}



export class RGBELoader2 {
  constructor() {
    this.ext = ['hdr', 'rgbe'];
  }

  async loadAsync(url, _onProgress) {
    const { DataTexture, RGBAFormat, UnsignedByteType, FloatType, HalfFloatType, LinearFilter, LinearSRGBColorSpace } = await import('three');
    try {
      const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js');
      const response = await fetch(url);
      const buffer = await response.arrayBuffer();
      const loader = new RGBELoader();
      const parsed = loader.parse(buffer);
      const texture = new DataTexture(parsed.data, parsed.width, parsed.height, RGBAFormat, parsed.type);
      if (parsed.type === FloatType || parsed.type === HalfFloatType) {
        texture.colorSpace = LinearSRGBColorSpace;
        texture.minFilter = LinearFilter;
        texture.magFilter = LinearFilter;
        texture.generateMipmaps = false;
        texture.flipY = true;
      }
      texture.assetType = 'environment';
      texture.path = url;
      texture.needsUpdate = true;
      return texture;
    } catch (e) {
      console.warn('WebGi: HDR loader failed, using fallback:', e.message);
      const canvas = document.createElement('canvas');
      canvas.width = 16; canvas.height = 16;
      const ctx = canvas.getContext('2d');
      const grd = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grd.addColorStop(0, '#ffffff');
      grd.addColorStop(1, '#888888');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 16, 16);
      const texture = new DataTexture(canvas, 16, 16, RGBAFormat, UnsignedByteType);
      texture.assetType = 'environment';
      texture.path = url;
      texture.needsUpdate = true;
      return texture;
    }
  }
}

export function addGLTFExporter(exporter) {
  return exporter?.register?.(new GLTFExporter2()) ?? new GLTFExporter2();
}

export function addDracoLoader(importer) {
  return importer?.register?.(new DRACOLoader2()) ?? new DRACOLoader2();
}

export function addRGBELoader(importer) {
  return importer?.register?.(new RGBELoader2()) ?? new RGBELoader2();
}

class ProcessorRegistry {
  constructor() {
    this.items = new Map();
  }

  add(type, processor) {
    if (!this.items.has(type)) this.items.set(type, new Set());
    this.items.get(type).add(processor);
  }

  remove(type, processor) {
    this.items.get(type)?.delete(processor);
  }

  async process(type, asset, options) {
    const processors = this.items.get(type) ?? [];
    let next = asset;
    for (const processor of processors) {
      if (processor.forAssetType !== asset.assetType) continue;
      const processed = processor.process?.(next, options) ?? (await processor.processAsync?.(next, options)) ?? next;
      if (processed !== undefined) next = processed;
    }
    return next;
  }
}

function extensionOf(path) {
  return String(path || '').split('?')[0].split('#')[0].split('.').pop()?.toLowerCase() ?? '';
}
