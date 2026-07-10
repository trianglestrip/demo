/**
 * @layer unique
 * @file diamond-plugin.js
 * @size 13212 bytes
 * @note 从应用运行时按锚点切出
 * 仅供阅读 — 运行时用 src/webgi/public-api.js
 * @crossRef viewer/vendor/webgi/readable/unique/chunk-202/diamond.js
 */

class DiamondPlugin extends BaseIJewel3DKeyPlugin {
  get envMapRotation() {
    return this.envMap?.rotation ?? 0
  }
  set envMapRotation(rotation) {
    const envMaps = [this.envMap, this.envMap2, this.envMap3];
    for (const envMap of envMaps) envMap && (envMap.rotation = rotation, this._viewer?.scene.setDirty())
  }
  _cloneEnvMap(sourceTexture) {
    if (!sourceTexture) return null;
    const savedUserData = sourceTexture.userData;
    sourceTexture.userData = {};
    const cloned = sourceTexture.clone();
    return sourceTexture.userData = savedUserData, cloned.mapping = three_module.EquirectangularReflectionMapping /* UTZ */, cloned
  }
  refreshEnvMaps() {
    if (!this._viewer) return;
    const envMaps = this.getEnvMaps();
    for (const envMap of envMaps) envMap && (envMap.generateMipmaps = !0, envMap.minFilter = three_module.LinearMipmapLinearFilter /* NZq */, envMap.needsUpdate = !0);
    const diamondMaterials = this._viewer.getPlugin(AssetManagerPlugin)?.materials?.getMaterialsOfType(DiamondMaterial.TypeSlug) || [];
    for (const material of diamondMaterials) material && (material.envMaps = envMaps);
    this._viewer?.scene.setDirty()
  }
  constructor() {
    super(), this.offsetCache = {}, this.enabled = !0, this.envMap = null, this.envMap2 = null, this
      .envMap3 = null, this.forceSceneEnvMap = !1, this.getEnvMaps = () => {
        if (!this.forceSceneEnvMap && this.envMap) return [this.envMap, this.envMap2, this.envMap3];
        const sceneEnv = this._viewer?.scene.environment ?? null;
        const gemPlugin = this._viewer?.getPluginByType("GemRefractionPlugin");
        if (gemPlugin && !gemPlugin.hasInclusionMaterials) return [sceneEnv, sceneEnv, sceneEnv];
        if (sceneEnv) {
          if (this._clonedEnv) {
            if (sceneEnv.uuid !== this._oldId) {
              this._clonedEnv.dispose();
              this._clonedEnv = this._cloneEnvMap(sceneEnv);
              this._oldId = sceneEnv.uuid;
            }
          } else {
            this._clonedEnv = this._cloneEnvMap(sceneEnv);
            this._oldId = sceneEnv.uuid;
          }
        }
        return [this._clonedEnv, this._clonedEnv, this._clonedEnv];
      }, this._modelProcessor = {
        forAssetType: "model",
        processAsync: async (modelAsset, _ctx) => {
          const pendingMaterials = [];
          modelAsset.modelObject.traverse((node) => {
            const meshExt = node.userData?.gltfExtensions?.[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
            if (meshExt && node.geometry) {
              this.prepareDiamondMesh(node, meshExt);
              delete node.userData.gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
            }
            if (node.material && !pendingMaterials.includes(node.material)) {
              const matExt = node.material.userData?.gltfExtensions?.[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
              if (matExt) {
                node.material.materialObject || console.warn("WebGi DiamondPlugin: material not processed", node.material);
                pendingMaterials.push(node.material);
              }
            }
          });
          pendingMaterials.forEach((material) => {
            const ext = material.userData.gltfExtensions[DiamondPlugin.DIAMOND_GLTF_EXTENSION];
            ext && this._convertToDiamondMaterial(material, ext);
          });
          return modelAsset;
        }
      }, this.uiConfig = {
        type: "folder",
        label: "Diamonds",
        children: [{
          type: "checkbox",
          label: "Use Scene Environment",
          property: [this, "forceSceneEnvironment"],
          limitedUi: !0
        }, {
          type: "image",
          label: "Environment",
          hidden: () => this.forceSceneEnvMap,
          property: [this, "envMap"],
          limitedUi: !0
        }, {
          type: "slider",
          bounds: [0, 2 * Math.PI],
          hidden: () => this.forceSceneEnvMap,
          label: "Env Rotation",
          property: [this, "envMapRotation"],
          limitedUi: !0
        }, {
          type: "image",
          label: "Environment 2",
          hidden: () => this.forceSceneEnvMap,
          property: [this, "envMap2"]
        }, {
          type: "image",
          label: "Environment 3",
          hidden: () => this.forceSceneEnvMap,
          property: [this, "envMap3"]
        }, {
          type: "button",
          label: "Make Diamond",
          hidden: () => {
            const selectedMaterial = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject()?.material;
            return !!Array.isArray(selectedMaterial) || selectedMaterial?.typeSlug !== MeshStandardMaterial2.TypeSlug
          },
          value: async () => {
            const selectedObj = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject();
            if (!selectedObj?.material) return;
            const cacheKey = await this._viewer?.prompt("Cache key: Enter optional cache key unique to the diamond shape.", "", !1);
            const sizeInput = (await this._viewer?.prompt("Cache size: Enter size of the cache [64-1024]", "512", !1) || "512").toLowerCase();
            const normalMapPrecision = sizeInput.endsWith("high") ? "high" : sizeInput.endsWith("low") ? "low" : "medium";
            let normalMapRes = parseInt(sizeInput);
            isFinite(normalMapRes) || (normalMapRes = 512);
            normalMapRes < 64 && (normalMapRes = 64);
            const params = { cacheKey: cacheKey || void 0, normalMapRes, normalMapPrecision };
            selectedObj.material.userData?.__appliedMeshes?.size > 1 && await this._viewer?.confirm("Convert all: Apply diamond material to all the meshes with the same material?")
              ? this.makeDiamond(selectedObj.material, params, {})
              : this.makeDiamondMesh(selectedObj, params, {});
            this.refreshUi();
          },
          limitedUi: !0
        }, {
          type: "button",
          label: "Make Standard",
          hidden: () => {
            const selectedMaterial = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject()?.material;
            return !!Array.isArray(selectedMaterial) || selectedMaterial?.typeSlug !== DiamondMaterial.TypeSlug
          },
          value: async () => {
            const selectedObj = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject();
            const material = selectedObj?.material;
            if (!material) return;
            const baseUuid = material.userData.__baseMaterial;
            let stdMaterial = this._viewer?.getManager()?.materials?.findMaterial(baseUuid);
            if (stdMaterial && !stdMaterial.isDiamondMaterial || (stdMaterial = this._viewer?.createPhysicalMaterial({ color: material.color })), stdMaterial) {
              const targets = material.userData.__appliedMeshes.size > 1 && await this._viewer?.confirm("Convert all with this material?")
                ? Array.from(material.userData.__appliedMeshes) : [selectedObj];
              for (const mesh of targets) mesh?.setMaterial?.(stdMaterial), this.unprepareDiamondMesh(mesh);
            }
            this.refreshUi();
          },
          limitedUi: !0
        }, {
          type: "button",
          label: "Auto Instance Diamonds (dev)",
          hidden: () => {
            const selectedMaterial = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject()?.material;
            return !!Array.isArray(selectedMaterial) || selectedMaterial?.typeSlug !== DiamondMaterial.TypeSlug || (selectedMaterial.userData.__appliedMeshes?.size ?? 0) < 2
          },
          value: async () => {
            const selectedObj = this._viewer?.getPlugin(PickingPlugin)?.getSelectedObject();
            if (!selectedObj) return;
            const material = selectedObj.material;
            material && !Array.isArray(material) && autoGPUInstanceMeshes(material);
          }
        }, {
          type: "button",
          label: "Clear Cache",
          value: () => {
            this.disposeAllCacheMaps()
          }
        }]
      }, this.refreshEnvMaps = this.refreshEnvMaps.bind(this), this.refreshUi = this.refreshUi.bind(this)
  }
  refreshUi() {
    this._viewer?.setDirty();
    this.uiConfig?.uiRefresh?.("postFrame", !0)
  }
  async onAdded(viewer) {
    this._normalCapture = new CubeNormalsCaptureHelper(viewer.renderer);
    this.offsetCache = {};
    viewer.scene.addEventListener("materialChanged", (event) => {
      if (!event.material?.isDiamondMaterial) return;
      const material = event.material;
      const mesh = event.mesh || event.object;
      if (mesh.geometry && !this._normalCapture?.hasCapturedNormalMap(mesh.geometry) && mesh.isMesh && !mesh.isLine && mesh.visible) {
        const ext = material?.userData?.gltfExtensions?.[DiamondPlugin.DIAMOND_GLTF_EXTENSION] ?? {};
        void 0 === ext.cacheKey && !mesh.userData._diamondCacheKey && material?.name && (ext.cacheKey = material.name);
        this.prepareDiamondMesh(mesh, ext);
      }
      material.envMaps = this.getEnvMaps();
    });
    viewer.scene.addEventListener("environmentChanged", this.refreshEnvMaps);
    const assetPlugin = viewer.getPlugin(AssetManagerPlugin);
    assetPlugin?.importer?.processors.add("model", this._modelProcessor);
    viewer.getPlugin(PickingPlugin)?.addEventListener("selectedObjectChanged", this.refreshUi);
    assetPlugin?.importer?.Importers.find((imp) => imp.cls === ThreeMaterialLoader)?.ext.push(DiamondMaterial.TypeSlug);
    assetPlugin?.exporter?.getExporter("gltf", "glb")?.extensions?.push(diamondMaterialGLTFExportExtension);
    assetPlugin?.materials?.registerMaterialTemplate({
      name: "diamond",
      materialType: DiamondMaterial.TYPE,
      isDiamondMaterialParameters: !0,
      generator: (manager, params) => {
        const legacyColor = !((params?.metadata) || !params.isDiamondMaterialParameters) || params?.metadata?.version <= 4.5;
        const savedColor = params?.color;
        legacyColor && "number" == typeof params.color && (params.color = (new three_module.Color /* Q1f */).setHex(params.color, three_module.SRGBColorSpace /* Zr2 */).getHex());
        const diamondMat = new DiamondMaterial(manager);
        diamondMat.envMaps = this.getEnvMaps();
        !params || params.isMeshStandardMaterial || params.isMeshPhysicalMaterial || diamondMat.copyProps(params);
        params.color = savedColor;
        return diamondMat;
      }
    });
    return super.onAdded(viewer);
  }
  async onRemove(viewer) {
    this._normalCapture?.dispose();
    this._normalCapture = void 0;
    this.offsetCache = {};
    viewer.getPlugin(AssetManagerPlugin)?.importer?.processors.remove("model", this._modelProcessor);
    viewer.getPlugin(PickingPlugin)?.removeEventListener("selectedObjectChanged", this.refreshUi);
    return super.onRemove(viewer);
  }
  unprepareDiamondMesh(mesh) {
    if (!mesh.userData) return;
    delete mesh.userData._diamondCacheKey;
    delete mesh.userData._diamondNormalMapRes;
    delete mesh.userData._diamondNormalMapPrecision;
    if (mesh.geometry) {
      this._removeOffsets(mesh.geometry);
      this._normalCapture?.removeNormalMap(mesh.geometry);
    }
  }
  prepareDiamondMesh(mesh, {
    cacheKey,
    normalMapRes,
    normalMapPrecision
  }) {
    this.use();
    mesh.userData._diamondCacheKey = cacheKey ?? mesh.userData._diamondCacheKey;
    mesh.userData._diamondNormalMapRes = normalMapRes ?? mesh.userData._diamondNormalMapRes;
    mesh.userData._diamondNormalMapPrecision = normalMapPrecision ?? mesh.userData._diamondNormalMapPrecision;
    cacheKey = cacheKey && cacheKey.length > 0
      ? cacheKey.includes(";" + mesh.geometry.uuid) ? cacheKey : cacheKey + ";" + mesh.geometry.uuid
      : mesh.geometry.uuid;
    this._computeOffsets(mesh.geometry, mesh.geometry.uuid);
    const captured = this._normalCapture?.captureNormalMap(mesh.geometry, cacheKey, normalMapRes, normalMapPrecision, mesh) ?? [void 0, !1];
    const debugPlugin = this._viewer?.getPluginByType("debug");
    if (debugPlugin && captured) {
      debugPlugin.counters.normalsCapture || (debugPlugin.counters.normalsCapture = 0);
      debugPlugin.counters.normalsCapture++;
      console.log("DEBUG: new normal map captured", debugPlugin.counters.normalsCapture, cacheKey);
      debugPlugin.addTexture("normal" + debugPlugin.counters.normalsCapture, (() => mesh.geometry?.userData._normalsCaptureMap?.texture), [40, 110 * debugPlugin.counters.normalsCapture - 100, 200, 100], void 0, void 0, "postRender", !0);
    }
  }
  makeDiamond(material, params, gltfParams) {
    Array.from(material?.userData.__appliedMeshes ?? []).forEach((mesh) => {
      mesh?.isMesh && mesh.geometry && this.prepareDiamondMesh(mesh, params);
    });
    this._convertToDiamondMaterial(material, gltfParams);
    this._viewer?.setDirty();
  }
  makeDiamondMesh(meshObj, params, gltfParams) {
    if (!meshObj.modelObject.isMesh || !meshObj.geometry || !meshObj.setMaterial) return;
    this.prepareDiamondMesh(meshObj.modelObject, params);
    const srcMaterial = Array.isArray(meshObj.material) ? meshObj.material[0] : meshObj.material;
    const diamondMat = this._convertToDiamondMaterial(srcMaterial, gltfParams, !1);
    meshObj.setMaterial(diamondMat);
  }
  _convertToDiamondMaterial(material, params = { isDiamond: !0 }, applyToMeshes = !0) {
    let diamondParams = { ...params ?? {} };
    if (diamondParams.isDiamond || diamondParams.isDiamondMaterialParameters) {
      Array.isArray(diamondParams.boostFactors) && (diamondParams.boostFactors = (new three_module.Vector3 /* Pq0 */).fromArray(diamondParams.boostFactors));
    } else {
      diamondParams = { isDiamondMaterialParameters: !0 };
    }
    diamondParams.color = diamondParams.color ?? material?.color ?? new three_module.Color /* Q1f */(1, 1, 1);
    diamondParams.name = diamondParams.name ?? material?.name ?? "diamond";
    const generated = this._viewer?.getManager()?.materials?.generateFromTemplate("diamond", diamondParams);
    if (generated && material && !material.isDiamondMaterial) {
      material.userData && copyMaterialUserData(generated.userData, material.userData);
      generated.userData.__baseMaterial = material.uuid;
    }
    if (applyToMeshes) {
      const setMat = (mesh) => mesh.setMaterial ?? ((mat) => { mesh.material = mat.materialObject });
      Array.from(material?.userData.__appliedMeshes ?? []).forEach((mesh) => {
        setMat(mesh)(generated);
        this.prepareDiamondMesh(mesh, params);
      });
    }
    return generated;
  }
  _computeOffsets(geometry, uuid, forceRecompute = !1) {
    if (geometry.userData.normalsCaptureOffsets) {
      if (null === kt("recomputeOffsets")) return geometry.userData.normalsCaptureOffsets;
      console.warn("WebGi DiamondPlugin: recomputeOffsets", geometry.userData.normalsCaptureOffsets);
    }
    let savedMorph;
    geometry.morphAttributes?.position && (savedMorph = geometry.morphAttributes, geometry.morphAttributes = {});
    geometry.computeBoundingBox();
    const center = geometry.boundingBox.getCenter(new three_module.Vector3 /* Pq0 */).toArray();
    const offsetMatrix = computeEigenVectors(geometry).toArray();
    const offsetMatrixInv = (new three_module.Matrix4 /* kn4 */).fromArray(offsetMatrix).invert();
    const centerOffset = (new three_module.Vector3 /* Pq0 */).fromArray(center).applyMatrix4(offsetMatrixInv).toArray();
    const offsets = { center, offsetMatrix, offsetMatrixInv: offsetMatrixInv.toArray(), radius: 1, centerOffset };
    geometry.userData.normalsCaptureOffsets = offsets;
    savedMorph && (geometry.morphAttributes = savedMorph, geometry.computeBoundingBox());
    null !== kt("recomputeOffsets") && console.warn("WebGi DiamondPlugin: recomputeOffsets", offsets);
    return offsets;
  }
  _removeOffsets(geometry) {
    delete geometry.userData.normalsCaptureOffsets;
  }
  getAllCacheMaps() {
    const cacheMaps = new Set;
    this._viewer?.scene.modelObject.traverse((node) => {
      node.geometry?.userData._normalsCaptureMap && cacheMaps.add(node.geometry.userData._normalsCaptureMap);
    });
    return [...cacheMaps];
  }
  disposeCacheMap(cacheMap) {
    this._normalCapture?.disposeTarget(cacheMap);
  }
  disposeAllCacheMaps() {
    this._normalCapture?.disposeAllTargets();
  }
}
