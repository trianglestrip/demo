import { getOrCall, shaderReplaceString, updateMaterialDefines } from './shader-utils.js';

export class MaterialExtender {
  static VoidMain = 'void main';

  static ApplyMaterialExtensions(material, shader, extensions, renderer) {
    for (const extension of extensions ?? []) this.ApplyMaterialExtension(material, shader, extension, renderer);
  }

  static ApplyMaterialExtension(material, shader, extension, renderer) {
    let snippet = getOrCall(extension.parsFragmentSnippet, renderer, material) ?? '';
    if (snippet.length) {
      shader.fragmentShader = shaderReplaceString(shader.fragmentShader, this.VoidMain, `\n${snippet}\n`, { prepend: true });
    }

    snippet = getOrCall(extension.parsVertexSnippet, renderer, material) ?? '';
    if (snippet.length) {
      shader.vertexShader = shaderReplaceString(shader.vertexShader, this.VoidMain, `\n${snippet}\n`, { prepend: true });
    }

    if (extension.extraUniforms) shader.uniforms = Object.assign(shader.uniforms, extension.extraUniforms);
    if (extension.extraDefines) updateMaterialDefines(extension.extraDefines, material);
    extension.shaderExtender?.(shader, material, renderer);
    material.lastShader = shader;
  }

  static CacheKeyForExtensions(material, extensions) {
    let key = '';
    for (const extension of extensions ?? []) key += this.CacheKeyForExtension(material, extension);
    return key;
  }

  static CacheKeyForExtension(material, extension) {
    let key = '';
    if (extension.customCacheKey) key += extension.customCacheKey;
    if (extension.computeCacheKey) key += extension.computeCacheKey(material);
    if (extension.extraDefines) Object.values(extension.extraDefines).forEach((value) => { key += value; });
    return key;
  }

  static RegisterExtensions(material, extensions) {
    const registered = [];
    for (const extension of extensions ?? []) {
      if (!extension) continue;
      if (extension.isCompatible && !extension.isCompatible(material)) continue;
      registered.push(extension);
      extension.uuid ??= crypto.randomUUID?.() ?? String(Math.random());
      extension.__setDirty ??= () => {
        extension.updateVersion ??= 0;
        extension.updateVersion += 1;
      };
      extension.setDirty ??= extension.__setDirty;
    }

    material.materialExtensions = registered;
    installExtensionEventBridge(material);
    for (const extension of registered) extension.onRegister?.(material);
    return registered;
  }
}

function installExtensionEventBridge(material) {
  if (!material.__ext_beforeRenderListen) {
    material.__ext_beforeRenderListen = true;
    material.addEventListener('beforeRender', (event) => materialBeforeRender(material, event));
  }
  if (!material.__ext_afterRenderListen) {
    material.__ext_afterRenderListen = true;
    material.addEventListener('afterRender', (event) => materialAfterRender(material, event));
  }
  if (!material.__ext_addToMeshListen) {
    material.__ext_addToMeshListen = true;
    material.addEventListener('addToMesh', (event) => {
      for (const extension of material.materialExtensions ?? []) extension.onAddToMesh?.(event.mesh ?? event.object, material);
    });
  }
  if (!material.__ext_removeFromMeshListen) {
    material.__ext_removeFromMeshListen = true;
    material.addEventListener('removeFromMesh', (event) => {
      for (const extension of material.materialExtensions ?? []) extension.onRemoveFromMesh?.(event.mesh ?? event.object, material);
    });
  }
  if (!material.__ext_materialUpdateListen) {
    material.__ext_materialUpdateListen = true;
    material.addEventListener('materialUpdate', () => {
      for (const extension of material.materialExtensions ?? []) extension.onMaterialUpdate?.(material);
    });
  }
}

function materialBeforeRender(material, event) {
  for (const extension of material.materialExtensions ?? []) {
    extension.onBeforeRender?.(material, event);
    extension.onObjectRender?.(event?.object, material, event?.renderer);
    if (material.lastShader) {
      const updaters = getOrCall(extension.updaters) || [];
      for (const updater of updaters) updater?.updateShaderProperties?.(material.lastShader);
    }
    const materialObject = material.materialObject ?? material;
    const versionKey = `_${extension.uuid}_version`;
    if (materialObject.userData && extension.updateVersion !== materialObject.userData[versionKey]) {
      materialObject.userData[versionKey] = extension.updateVersion;
      materialObject.needsUpdate = true;
    }
  }
}

function materialAfterRender(material, event) {
  for (const extension of material.materialExtensions ?? []) extension.onAfterRender?.(material, event);
}
