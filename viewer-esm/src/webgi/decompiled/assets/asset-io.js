export class Importer {
  constructor(viewer, options = {}) {
    this.viewer = viewer;
    this.options = options;
    this.importers = [];
    this.processors = new ProcessorRegistry();
  }

  register(importer) {
    if (!this.importers.includes(importer)) this.importers.push(importer);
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

  processImported(asset, options = {}) {
    const assets = Array.isArray(asset) ? asset : [asset];
    return assets.map((item) => this.processors.process(item, options));
  }
}

export class AssetImporter extends Importer {}

export class AssetExporter {
  constructor(viewer, options = {}) {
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

export class GLTFLoader2 extends BlobLoader { constructor() { super(); this.ext = ['gltf', 'glb']; } }
export class GLTFExporter2 { constructor() { this.ext = ['gltf', 'glb']; this.extensions = []; } async parse(asset) { return asset?.toJSON?.() ?? asset ?? {}; } }
export class GLTFWriter2 {}
export class GLTFDracoExporter {}
export class DRACOLoader2 extends BlobLoader { constructor() { super(); this.ext = ['drc']; } }
export class EXRExporter2 { constructor() { this.ext = ['exr']; } }
export class MTLLoader2 extends BlobLoader { constructor() { super(); this.ext = ['mtl']; } }
export class OBJLoader2 extends BlobLoader { constructor() { super(); this.ext = ['obj']; } }
export class ObjectLoader2 extends SimpleJSONLoader {}
export class Rhino3dmLoader2 extends BlobLoader { constructor() { super(); this.ext = ['3dm']; } }

export class ThreeMaterialLoader extends SimpleJSONLoader {
  constructor(manager) {
    super();
    this.manager = manager;
    this.ext = ['mat', 'material', 'json', 'dmat', 'pmat'];
  }

  parse(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    if (!this.manager) return data;
    const type = data.type === 'MeshBasicMaterial' ? 'basic' : data.type === 'DiamondMaterial' ? 'diamond' : 'standard';
    return this.manager.generateFromTemplate(type, data) ?? data;
  }
}

export function addGLTFLoader(importer) {
  return importer?.register?.(new GLTFLoader2()) ?? new GLTFLoader2();
}

export function addGLTFExporter(exporter) {
  return exporter?.register?.(new GLTFExporter2()) ?? new GLTFExporter2();
}

export function addDracoLoader(importer) {
  return importer?.register?.(new DRACOLoader2()) ?? new DRACOLoader2();
}

export function addRGBELoader(importer) {
  const loader = new BlobLoader();
  loader.ext = ['hdr', 'rgbe'];
  return importer?.register?.(loader) ?? loader;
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

  process(asset, options) {
    const processors = this.items.get(asset?.assetType) ?? [];
    let next = asset;
    for (const processor of processors) next = processor.process?.(next, options) ?? processor(next, options) ?? next;
    return next;
  }
}

function extensionOf(path) {
  return String(path || '').split('?')[0].split('#')[0].split('.').pop()?.toLowerCase() ?? '';
}
