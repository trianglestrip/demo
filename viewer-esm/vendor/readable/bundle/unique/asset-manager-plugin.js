/**
 * @layer unique
 * @file asset-manager-plugin.js
 * @size 9628 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/asset-manager.js
 */

class AssetManagerPlugin extends AViewerPlugin /* minified: H */ {
  /**
   * @param {import('./asset-importer').AssetImporter} [importer] 可选；onAdded 时若未传入则自动创建
   * @param {import('./material-manager').MaterialManager} [materialsManager] 可选；onAdded 时若未传入则自动创建
   * @param {{ simpleCache?: boolean, storage?: Cache }} [options]
   */
  constructor(importer, materialsManager, { simpleCache = !1, storage } = {}) {
    super();
    this._sceneUpdated = this._sceneUpdated.bind(this);
    this.addAsset = this.addAsset.bind(this);
    this.addProcessedAssets = this.addProcessedAssets.bind(this);
    this.addImported = this.addImported.bind(this);

    if ((simpleCache || storage) && (simpleCache && (three_module.Cache /* l2R */.enabled = !0),
        storage && window.Cache && "function" == typeof window.Cache && storage instanceof window.Cache)) {
      const cacheBackup = { ...three_module.Cache /* l2R */ };
      three_module.Cache /* l2R */.get = (url, responseType, mimeType) => responseType
        ? url.startsWith("data:") || url.startsWith("blob") || url.startsWith("chrome-extension")
          ? Promise.resolve(void 0)
          : storage.match(url).then((response) => {
            if (!response) return;
            switch (responseType) {
              case "arraybuffer":
                return response.arrayBuffer();
              case "blob":
                return response.blob();
              case "document":
                return response.text().then((text) => (new DOMParser).parseFromString(text,
                  mimeType ?? "text/html"));
              case "json":
                return response.json();
              default:
                if (void 0 === mimeType) return response.text();
                {
                  const charsetMatch = /charset="?([^;"\s]*)"?/i.exec(mimeType);
                  const charset = charsetMatch?.[1]?.toLowerCase();
                  const decoder = new TextDecoder(charset);
                  return response.arrayBuffer().then((buf) => decoder.decode(buf));
                }
            }
          })
        : cacheBackup.get(url);
      three_module.Cache /* l2R */.add = async (url, data, useStorage) => {
        if (!useStorage) return cacheBackup.add(url, data);
        if (!url.startsWith("data:") && !url.startsWith("blob") && !url.startsWith("chrome-extension")) {
          if (await storage.match(url)) await storage.delete(url);
          await storage.put(url, new Response(data, { status: 200 }));
        }
      };
      three_module.Cache /* l2R */.remove = (url, useStorage) => {
        if (!useStorage) return cacheBackup.remove(url);
        storage.delete(url);
      };
    }

    this.storage = storage;
    this._importer = importer;
    this._materials = materialsManager;
  }

  /** @param {import('./asset-importer').AssetInput} asset */
  async addAsset(asset, options = {}) {
    if (!this._importer || !this._viewer) return [];
    const imported = await this._importer.importAsset(asset, options);
    return imported
      ? (this.addProcessedAssets(imported, options), imported)
      : (console.warn("WebGi AssetManager: Unable to import", asset, imported), []);
  }

  /** @param {string} path */
  async addFromPath(path, options = {}) {
    if (!this._importer || !this._viewer) return [];
    const imported = await this._importer.importPath(path, options);
    return imported
      ? (this.addProcessedAssets(imported, options), imported)
      : (path && !path.split("?")[0].endsWith(".vjson") &&
        console.warn("WebGi AssetManager: Unable to import", path, imported), []);
  }

  addProcessedAssets(imported, options) {
    return imported.map((object) =>
      this._viewer?.scene.addSceneObject(object, { ...options, allImported: imported }));
  }

  async addAssetSingle(asset, options = {}) {
    if (!asset) return;
    const result = await (typeof asset === "string" ? this.addFromPath : this.addAsset).call(
      this, asset, options);
    return result?.[0];
  }

  async addImported(object, options = {}) {
    return this._importer?.processImported(object, options).then((processed) => {
      this.addProcessedAssets(processed, options);
      return processed;
    });
  }

  async addImportedSingle(object, options = {}) {
    return this.addImported(object, options).then((processed) => processed?.[0]);
  }

  _sceneUpdated(event) {
    if (event.type === "addSceneObject") {
      const object = event.object;
      if (object.assetType === "material") {
        this._materials?.processMaterial(object, {});
      }
    } else {
      console.error("Unexpected");
    }
  }

  onAdded(viewer) {
    this._viewer = viewer;

    if (!this._materials) {
      this._materials = new MaterialManager;
      this._viewer.scene.addEventListener("addSceneObject", this._sceneUpdated);
    }

    if (!this._importer) {
      this._importer = new AssetImporter(viewer, !!viewer.getPluginByType("debug"));

      this._importer.processors.add("model", {
        forAssetType: "model",
        process: (model, ctx) => {
          setupObject3dModel(model, (child) =>
            this._materials?.processModel(child, { recursive: !1 }));
          return model;
        }
      });
      this._importer.processors.add("model", {
        forAssetType: "model",
        process: this._materials.processModel
      });
      this._importer.processors.add("material", {
        forAssetType: "material",
        process: (material, ctx) => {
          if (this.materials?.findMaterial(material.uuid)) {
            console.warn(
              "WebGi AssetManager: Material with same UUID already exists, creating new UUID");
            material.uuid = three_module.MathUtils /* cj9 */.generateUUID();
            if (material.userData.uuid) material.userData.uuid = material.uuid;
          }
          return this._materials.processMaterial(material, ctx);
        }
      });

      this._importer.Importers.push(new Importer(ThreeMaterialLoader, [
        MeshStandardMaterial2.TypeSlug
      ], !1, (loader) => {
        if (loader) loader.materials = this._materials;
        if (loader) loader.importer = this._importer;
        return loader;
      }));

      const importViewerConfig = this.importViewerConfig.bind(this);
      this._importer.Importers.push(new Importer(class extends SimpleJSONLoader {
        async loadAsync(url, onProgress) {
          return importViewerConfig(await super.loadAsync(url, onProgress));
        }
      }, [AssetManagerPlugin.ViewerTypeSlug], !0));
    }
  }

  onRemove(viewer) {
    if (viewer !== this._viewer) return;
    this._importer?.dispose();
    this._importer = void 0;
    this._viewer.scene.removeEventListener("addSceneObject", this._sceneUpdated);
    this._materials?.dispose();
    this._materials = void 0;
  }

  get importer() {
    return this._importer;
  }

  get exporter() {
    return this._viewer?.getPluginByType("AssetExporterPlugin")?.exporter;
  }

  get materials() {
    return this._materials;
  }

  exportViewerConfig(encodeBuffers = !0, extraResources) {
    if (!this._viewer) return {};
    const resources = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      extras: {},
      ...extraResources
    };
    const config = this._viewer.toJSON(resources);
    if (!encodeBuffers) {
      Object.values(resources).forEach((bucket) => {
        bucket && Object.values(bucket).forEach((entry) => {
          if (!entry.url) return;
          if (!(entry.url.data instanceof ArrayBuffer || Array.isArray(entry.url.data))) return;
          if (entry.url.type === "Uint16Array") {
            if (!(entry.url.data instanceof Uint16Array)) {
              entry.url.data = new Uint16Array(entry.url.data);
            }
            entry.url.data = "data:application/octet-stream;base64," +
              arrayBufferToBase64(entry.url.data.buffer);
          } else if (entry.url.type === "Uint8Array") {
            if (!(entry.url.data instanceof Uint8Array)) {
              entry.url.data = new Uint8Array(entry.url.data);
            }
            entry.url.data = "data:application/octet-stream;base64," +
              arrayBufferToBase64(entry.url.data.buffer);
          } else if (entry.url.data instanceof ArrayBuffer) {
            entry.url.data = "data:application/octet-stream;base64," +
              arrayBufferToBase64(entry.url.data.buffer);
          } else {
            console.warn("Unsupported buffer type", entry.url.type);
          }
        });
      });
    }
    config.resources = resources;
    return config;
  }

  exportPluginPresets(filter) {
    const resources = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      extras: {}
    };
    return {
      plugins: this._viewer?.serializePlugins(resources, filter),
      resources
    };
  }

  exportPluginPreset(plugin) {
    if (!plugin.toJSON) return;
    const resources = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      extras: {}
    };
    const preset = plugin.toJSON(resources);
    preset.resources = resources;
    return preset;
  }

  async importPluginPreset(preset, pluginInstance) {
    const pluginType = preset.type;
    pluginInstance = pluginInstance || this._viewer?.getPluginByType(pluginType);
    if (!pluginInstance) {
      console.warn(`WebGi: No plugin found for type ${pluginType} to import preset`);
      return;
    }
    if (!pluginInstance.fromJSON) {
      console.warn(`WebGi: Plugin ${pluginType} does not support importing presets`);
      return;
    }
    const resources = preset.resources || {};
    if (preset.resources) delete preset.resources;
    const loaded = await this.importConfigResources(resources);
    await pluginInstance.fromJSON(preset, loaded);
    if (loaded) preset.resources = loaded;
    return pluginInstance;
  }

  async importViewerConfig(config, existingResources) {
    if (!this._viewer || !this._importer) {
      console.warn("WebGi: No viewer or importer");
      return;
    }
    const loaded = await this.importConfigResources(config.resources || {}, existingResources);
    this.applyViewerConfig(config, loaded);
  }

  applyViewerConfig(config, resources) {
    if (!this._viewer || !this._importer) {
      console.warn("WebGi: No viewer or importer");
      return;
    }
    resources = resources || config.resources;
    if (!resources.__isLoadedResources) {
      console.error("Cannot load viewer config: resources not loaded", config);
      return;
    }
    this._viewer.fromJSON(config, resources);
    for (const material of Object.values(resources.materials)) {
      if (material.__useCount) {
        delete material.__useCount;
      } else {
        this._materials?.unregisterMaterial(material);
      }
    }
    for (const texture of Object.values(resources.textures)) {
      if (texture.__useCount) delete texture.__useCount;
    }
  }

  async importConfigResources(resources, objectLoader, mergedResources) {
    if (!this._importer) throw "Importer not initialized yet.";
    if (resources.__isLoadedResources) return resources;

    const loaded = {};

    Object.values(resources).forEach((bucket) => {
      bucket && Object.values(bucket).forEach((entry) => {
        if (!entry?.url) return;
        if (typeof entry.url.data !== "string") return;
        const base64Match = entry.url.data.match(/^data:.*;base64,(.*)$/);
        if (base64Match?.[1]) {
          entry.url.data = base64ToArrayBuffer(base64Match[1]);
        } else {
          if (entry.url.type !== "Uint8Array") {
            console.error("Unsupported buffer type string for ", entry.url.type, "use base64");
          }
          entry.url.data = (new TextEncoder).encode(entry.url.data).buffer;
        }
      });
    });

    objectLoader = objectLoader ?? new ObjectLoader2(this._importer.loadingManager);

    loaded.animations = resources.animations
      ? objectLoader.parseAnimations(resources.animations) : {};
    if (mergedResources?.animations) {
      loaded.animations = { ...loaded.animations, ...mergedResources.animations };
    }

    loaded.shapes = resources.shapes ? objectLoader.parseShapes(resources.shapes) : {};
    if (mergedResources?.shapes) {
      loaded.shapes = { ...loaded.shapes, ...mergedResources.shapes };
    }

    loaded.geometries = resources.geometries
      ? objectLoader.parseGeometries(resources.geometries, loaded.shapes) : {};
    if (mergedResources?.geometries) {
      loaded.geometries = { ...loaded.geometries, ...mergedResources.geometries };
    }

    loaded.images = resources.images
      ? await objectLoader.parseImagesAsync(Object.values(resources.images)) : {};
    if (mergedResources?.images) {
      loaded.images = { ...loaded.images, ...mergedResources.images };
    }

    await ObjectLoader2.LoadRootPathTextures(resources.textures, loaded.images, this._importer);

    loaded.textures = resources.textures
      ? objectLoader.parseTextures2(Object.values(resources.textures), loaded.images, () => {
        Object.values(loaded.textures).forEach((texture) => {
          if (texture.isTexture && texture.image?.complete) texture.needsUpdate = !0;
        });
      }) : {};

    for (const [uuid, texture] of Object.entries(loaded.textures)) {
      const processed = (await this._importer.processImported(texture, {}))?.[0];
      if (processed) {
        loaded.textures[uuid] = processed;
      } else {
        delete loaded.textures[uuid];
      }
    }
    if (mergedResources?.textures) {
      loaded.textures = { ...loaded.textures, ...mergedResources.textures };
    }

    const materialEntries = resources.materials ? Object.values(resources.materials) : [];
    for (const material of materialEntries) {
      Object.entries(material).forEach(([key, value]) => {
        if (value?.resource && value.uuid && value.resource === "textures") {
          material[key] = value.uuid;
        }
      });
    }

    loaded.materials = objectLoader.parseMaterials2(materialEntries, loaded.textures, this._materials);
    if (mergedResources?.materials) {
      loaded.materials = { ...loaded.materials, ...mergedResources.materials };
    }

    if (resources.object) {
      loaded.object = objectLoader.parseObject(resources.object, loaded.geometries,
        loaded.materials, loaded.textures, loaded.animations);
      if (resources.skeletons) {
        loaded.skeletons = objectLoader.parseSkeletons(resources.skeletons, loaded.object);
        objectLoader.bindSkeletons(loaded.object, loaded.skeletons);
      }
    }

    if (resources.extras) {
      loaded.extras = resources.extras;
      for (const extra of Object.values(resources.extras)) {
        if (!extra.uuid || !extra.url) continue;
        if (typeof extra.url === "string") {
          const imported = await this._importer?.importPath(extra.url);
          if (imported?.length > 0) loaded.extras[extra.uuid] = imported[0];
        } else if (extra.url.data) {
          const file = new File([getTypedArray(extra.url.type, extra.url.data)], extra.url.path);
          const imported = await this._importer?.importAsset({ path: file.name, file });
          if (imported?.length > 0) loaded.extras[extra.uuid] = imported[0];
        } else {
          console.warn("WebGi: invalid URL type while loading extra resource");
        }
      }
    }
    if (mergedResources?.extras) {
      loaded.extras = { ...loaded.extras, ...mergedResources.extras };
    }

    loaded.__isLoadedResources = !0;
    return loaded;
  }
}
AssetManagerPlugin.PluginType = "AssetManager";
AssetManagerPlugin.ViewerTypeSlug = "vjson";
