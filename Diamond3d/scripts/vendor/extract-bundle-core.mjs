export function findMatchingBrace(code, openIndex) {
  let depth = 0;
  let inString = null;
  let escape = false;
  for (let i = openIndex; i < code.length; i++) {
    const c = code[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (inString) {
      if (c === '\\') escape = true;
      else if (c === inString) inString = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      inString = c;
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function extractAllModules(source) {
  const start774 = source.indexOf('774:function');
  if (start774 < 0) throw new Error('找不到 webpack 模块表起始 774');
  let pos = start774;
  const modules = [];

  while (pos < source.length) {
    const rest = source.slice(pos);
    const header = rest.match(/^(\d+):function\(([^)]*)\)\{/);
    if (!header) break;
    const id = header[1];
    const params = header[2];
    const bodyOpen = pos + header[0].length - 1;
    const bodyClose = findMatchingBrace(source, bodyOpen);
    if (bodyClose < 0) break;
    modules.push({
      id,
      params,
      start: pos,
      end: bodyClose + 1,
      body: source.slice(pos, bodyClose + 1),
      size: bodyClose - pos + 1,
    });
    pos = bodyClose + 1;
    while (pos < source.length && (source[pos] === ',' || source[pos] === ' ' || source[pos] === '\n')) {
      pos += 1;
    }
    if (source[pos] === '}') break;
  }
  return modules;
}

/** 定位 __webpackgi_modules__={...} 的结束 `}`（848 模块过大，不能用括号匹配） */
export function findModulesObjectEnd(source) {
  const anchor = source.indexOf('}},__webpackgi_module_cache__');
  if (anchor < 0) {
    const open = source.indexOf('__webpackgi_modules__={') + '__webpackgi_modules__={'.length - 1;
    return findMatchingBrace(source, open);
  }
  return anchor + 1;
}

/** 848 号模块（Three.js + Draco + Shader，~700KB） */
export function extractModule848(source) {
  const start = source.indexOf('848:function');
  const end = findModulesObjectEnd(source);
  if (start < 0 || end < start) return null;
  const closeFn = end - 1;
  return {
    id: '848',
    start,
    end: closeFn,
    body: source.slice(start, closeFn),
    size: closeFn - start,
  };
}

/** WebGI 应用运行时（webpack 引导之后、export 之前） */
export function extractAppRuntime(source) {
  const anchor = source.indexOf('}},__webpackgi_module_cache__');
  const exportIdx = source.lastIndexOf('export{');
  const start = anchor < 0 ? findModulesObjectEnd(source) + 1 : anchor + '}},__webpackgi_module_cache__'.length;
  return {
    start,
    end: exportIdx,
    body: source.slice(start, exportIdx),
    size: exportIdx - start,
  };
}

function findFunctionBlock(source, pattern) {
  const m = source.match(pattern);
  if (!m) return null;
  const start = m.index;
  let i = source.indexOf('(', start);
  if (i < 0) return null;
  let depth = 0;
  let inString = null;
  let escape = false;
  for (; i < source.length; i++) {
    const c = source[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (inString) {
      if (c === '\\') escape = true;
      else if (c === inString) inString = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      inString = c;
      continue;
    }
    if (c === '(') depth++;
    else if (c === ')') {
      depth--;
      if (depth === 0) break;
    }
  }
  const open = source.indexOf('{', i);
  if (open < 0) return null;
  const close = findMatchingBrace(source, open);
  if (close < 0) return null;
  return source.slice(start, close + 1);
}

function findPatternBlock(source, pattern, maxFallback = 80000) {
  const m = source.match(pattern);
  if (!m) return null;
  if (/function/.test(m[0])) return findFunctionBlock(source, pattern);
  const start = m.index;
  const open = source.indexOf('{', start);
  if (open < 0) return null;
  const close = findMatchingBrace(source, open);
  if (close < 0) {
    const nextClass = source.indexOf('\nclass ', start + 20);
    const end =
      nextClass > start && nextClass - start < maxFallback
        ? nextClass
        : Math.min(start + maxFallback, source.length);
    return source.slice(start, end);
  }
  return source.slice(start, close + 1);
}

function extractClassAt(source, start, maxFallback = 120000) {
  const slice = source.slice(start);
  const m = slice.match(/^class \w+[^{]*/);
  if (!m) return null;
  const open = slice.indexOf('{', m[0].length - 1);
  if (open < 0) return null;
  const close = findMatchingBrace(slice, open);
  if (close < 0) {
    const nextClass = slice.indexOf('\nclass ', 20);
    const end =
      nextClass > 0 && nextClass < maxFallback ? nextClass : Math.min(maxFallback, slice.length);
    return slice.slice(0, end);
  }
  return slice.slice(0, close + 1);
}

function extractClassLikeBlock(source, pattern, maxFallback = 160000) {
  const match = source.match(pattern);
  if (!match) return null;
  const start = match.index;
  const open = source.indexOf('{', start + match[0].length - 1);
  if (open < 0) return null;
  const close = findMatchingBrace(source, open);
  if (close < 0) {
    const nextClass = source.indexOf('\nclass ', start + 20);
    const end = nextClass > start && nextClass - start < maxFallback
      ? nextClass
      : Math.min(start + maxFallback, source.length);
    return source.slice(start, end);
  }
  return source.slice(start, close + 1);
}

function extractClassRange(appRuntime, startPattern, endPattern, maxFallback = 240000) {
  const startMatch = appRuntime.match(startPattern);
  if (!startMatch) return null;
  const start = startMatch.index;
  const afterStart = start + startMatch[0].length;
  const tail = appRuntime.slice(afterStart);
  const endMatch = tail.match(endPattern);
  if (!endMatch) return appRuntime.slice(start, Math.min(start + maxFallback, appRuntime.length));

  const endStart = afterStart + endMatch.index;
  const endBlock = extractClassLikeBlock(appRuntime.slice(endStart), /^(?:class|let|const|var)\s+\w+[^=]*(?:=\s*)?class[^{]*|^class\s+\w+[^{]*/);
  if (!endBlock) return appRuntime.slice(start, Math.min(start + maxFallback, appRuntime.length));
  return appRuntime.slice(start, endStart + endBlock.length);
}

function extractUntilAfter(appRuntime, startPattern, endNeedle, maxFallback = 240000) {
  const startMatch = appRuntime.match(startPattern);
  if (!startMatch) return null;
  const start = startMatch.index;
  const end = appRuntime.indexOf(endNeedle, start + startMatch[0].length);
  if (end < 0) return appRuntime.slice(start, Math.min(start + maxFallback, appRuntime.length));
  const semi = appRuntime.indexOf(';', end);
  return appRuntime.slice(start, semi > end ? semi + 1 : end + endNeedle.length);
}

function joinClassBlocks(appRuntime, patterns) {
  const blocks = patterns.map((pattern) => extractClassLikeBlock(appRuntime, pattern)).filter(Boolean);
  return blocks.length ? blocks.join('\n') : null;
}

function extractClassWithFollowingAssignment(appRuntime, classPattern, assignmentNeedle, maxTail = 2000) {
  const classBlock = extractClassLikeBlock(appRuntime, classPattern);
  if (!classBlock) return null;

  const classStart = appRuntime.match(classPattern).index;
  const tailStart = classStart + classBlock.length;
  const tail = appRuntime.slice(tailStart, tailStart + maxTail);
  const assignment = tail.indexOf(assignmentNeedle);
  if (assignment < 0) return classBlock;

  const semi = tail.indexOf(';', assignment);
  if (semi < 0) return classBlock;
  return classBlock + tail.slice(0, semi + 1);
}

function findPluginByType(appRuntime, pluginType) {
  const idx = appRuntime.search(new RegExp(`PluginType="${pluginType}"`));
  if (idx < 0) return null;
  const start = appRuntime.lastIndexOf('class ', idx);
  return extractClassAt(appRuntime, start);
}

/** 按符号锚点切分应用运行时 */
export function extractAnchoredSlices(appRuntime) {
  const anchors = [
    { file: 'viewer-app.js', extract: () => findPatternBlock(appRuntime, /class ViewerApp extends \w+/) },
    {
      file: 'add-base-plugins.js',
      extract: () => findPatternBlock(appRuntime, /async function addBasePlugins\(/),
    },
    { file: 'diamond-plugin.js', extract: () => findPluginByType(appRuntime, 'Diamond') },
    {
      file: 'asset-manager-plugin.js',
      extract: () => {
        const start = appRuntime.indexOf('class AssetManagerPlugin extends');
        if (start < 0) return null;
        const end = appRuntime.indexOf('class Dropzone', start + 20);
        return appRuntime.slice(start, end > start ? end : start + 50000);
      },
    },
    { file: 'ground-plugin.js', extract: () => findPluginByType(appRuntime, 'Ground') },
    { file: 'bloom-plugin.js', extract: () => findPatternBlock(appRuntime, /class BloomPlugin extends \w+/) },
    { file: 'ssao-plugin.js', extract: () => findPatternBlock(appRuntime, /class SSAOPlugin extends \w+/) },
    { file: 'ssr-plugin.js', extract: () => findPatternBlock(appRuntime, /class SSRPlugin extends \w+/) },
    { file: 'gbuffer-plugin.js', extract: () => findPatternBlock(appRuntime, /class GBufferPlugin extends \w+/) },
    {
      file: 'progressive-plugin.js',
      extract: () => {
        const start = appRuntime.indexOf('const offsets=[');
        const end = appRuntime.indexOf('ProgressivePlugin_decorate([serialize(),uiToggle("Jitter")]');
        if (start >= 0 && end > start) {
          const semi = appRuntime.indexOf(';', end);
          return appRuntime.slice(start, semi + 1);
        }
        return findPatternBlock(appRuntime, /class ProgressivePlugin extends \w+/);
      },
    },
    {
      file: 'tonemap-plugin.js',
      extract: () => {
        const start = appRuntime.indexOf('var TonemapPlugin_decorate');
        const end = appRuntime.indexOf('TonemapPlugin.PluginType="Tonemap"');
        if (start >= 0 && end > start) {
          const semi = appRuntime.indexOf(';', appRuntime.indexOf('CustomToneMapping', end));
          return appRuntime.slice(start, semi + 1);
        }
        return findPatternBlock(appRuntime, /class TonemapPlugin extends \w+/);
      },
    },
    {
      file: 'camera-view-plugin.js',
      extract: () => findPatternBlock(appRuntime, /class CameraViewPlugin extends \w+/),
    },
    {
      file: 'plugin-base-class.js',
      extract: () => {
        const hStart = appRuntime.indexOf('class H{constructor(){this._eventListeners');
        const avBlock = findPatternBlock(appRuntime, /class AViewerPlugin extends \w+/);
        const mfBlock = findPatternBlock(appRuntime, /function makeFilter\(/);
        const hBlock =
          hStart >= 0
            ? extractClassAt(appRuntime, hStart)
            : null;
        const parts = [hBlock, avBlock, mfBlock].filter(Boolean);
        return parts.length ? parts.join('\n') : null;
      },
    },
    {
      file: 'dropzone-plugin.js',
      extract: () => {
        const parts = [
          extractClassLikeBlock(appRuntime, /class\s+Dropzone\s*\{/),
          extractClassWithFollowingAssignment(appRuntime, /class\s+DropzonePlugin\s+extends\s+\w+/, 'DropzonePlugin.PluginType'),
        ].filter(Boolean);
        return parts.length ? parts.join('\n') : findPluginByType(appRuntime, 'Dropzone');
      },
    },
    {
      file: 'combined-post-plugin.js',
      extract: () => {
        const start = appRuntime.indexOf('class CombinedPostPlugin extends');
        if (start < 0) return findPluginByType(appRuntime, 'CombinedPostPlugin');
        const typeIdx = appRuntime.indexOf('CombinedPostPlugin.PluginType', start);
        if (typeIdx < 0) return findPluginByType(appRuntime, 'CombinedPostPlugin');
        const semi = appRuntime.indexOf(';', typeIdx);
        return appRuntime.slice(start, semi + 1);
      },
    },
    {
      file: 'picking-plugin.js',
      extract: () => {
        const start = appRuntime.indexOf('class PickingPlugin extends');
        if (start < 0) return findPluginByType(appRuntime, 'Picking');
        const typeIdx = appRuntime.indexOf('PickingPlugin.PluginType', start);
        if (typeIdx < 0) return findPluginByType(appRuntime, 'Picking');
        const semi = appRuntime.indexOf(';', typeIdx);
        return appRuntime.slice(start, semi + 1);
      },
    },
    {
      file: 'webgl-renderer-core.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+BaseRenderer\s*=\s*class\s+extends\s+\w+/, 'BaseRenderer=__decorate'),
    },
    {
      file: 'webgl-postprocessing-core.js',
      extract: () => joinClassBlocks(appRuntime, [
        /class\s+ShaderPass\s+extends\s+Pass/,
        /class\s+MaskPass\s+extends\s+Pass/,
        /class\s+ClearMaskPass\s+extends\s+Pass/,
        /class\s+EffectComposer\s*\{/,
        /class\s+EffectComposer2\s+extends\s+EffectComposer/,
        /class\s+RenderPass\s+extends\s+Pass/,
      ]),
    },
    {
      file: 'shader-pass2.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+ShaderPass2\s+extends\s+ShaderPass/),
    },
    {
      file: 'generic-filter-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+GenericFilterPlugin\s+extends\s+\w+/),
    },
    {
      file: 'cube-normals-capture-helper.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+CubeNormalsCaptureHelper\s*\{/),
    },
    {
      file: 'diamond-material.js',
      extract: () => extractClassLikeBlock(appRuntime, /class DiamondMaterial extends \w+\.\w+/),
    },
    {
      file: 'base-jewel-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /class BaseIJewel3DKeyPlugin extends \w+/),
    },
    {
      file: 'gem-refraction-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+GemRefractionPass\s*=\s*class\s+extends\s+RenderPass/, 'GemRefractionPlugin.PluginType'),
    },
    {
      file: 'material-core.js',
      extract: () => joinClassBlocks(appRuntime, [
        /class\s+MaterialExtender\s*\{/,
        /class\s+AShaderMaterial2\s+extends\s+\w+\.\w+/,
        /class\s+ShaderMaterial2\s+extends\s+AShaderMaterial2/,
        /class\s+ShaderMaterialEncodingSupport\s+extends\s+ShaderMaterial2/,
        /class\s+MeshStandardMaterial2\s+extends\s+\w+\.\w+/,
        /class\s+MeshBasicMaterial2\s+extends\s+\w+\.\w+/,
        /class\s+AMaterialManager\s+extends\s+\w+/,
        /class\s+MaterialManager\s+extends\s+AMaterialManager/,
      ]),
    },
    {
      file: 'gltf-material-extensions.js',
      extract: () => joinClassBlocks(appRuntime, [
        /class\s+GLTFMaterialsUnlitExtension\s*\{/,
        /class\s+GLTFMaterialsEmissiveStrengthExtension\s*\{/,
        /class\s+GLTFMaterialsClearcoatExtension\s*\{/,
        /class\s+GLTFMaterialsIridescenceExtension\s*\{/,
        /class\s+GLTFMaterialsSheenExtension\s*\{/,
        /class\s+GLTFMaterialsTransmissionExtension\s*\{/,
        /class\s+GLTFMaterialsVolumeExtension\s*\{/,
        /class\s+GLTFMaterialsIorExtension\s*\{/,
        /class\s+GLTFMaterialsSpecularExtension\s*\{/,
        /class\s+GLTFMaterialsBumpExtension\s*\{/,
        /class\s+GLTFMaterialsAnisotropyExtension\s*\{/,
        /class\s+GLTFMaterialsBumpMapExtension\s*\{/,
        /class\s+GLTFMaterialsDisplacementMapExtension\s*\{/,
        /class\s+GLTFMaterialsLightMapExtension\s*\{/,
        /class\s+GLTFMaterialsAlphaMapExtension\s*\{/,
      ]),
    },
    {
      file: 'three-material-loader.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+ThreeMaterialLoader\s+extends\s+\w+\.\w+/),
    },
    {
      file: 'extension-plugin-base.js',
      extract: () => joinClassBlocks(appRuntime, [
        /class\s+GenericExtensionPlugin\s+extends\s+\w+/,
        /class\s+MultiFilterPlugin\s+extends\s+\w+/,
      ]),
    },
    {
      file: 'depth-of-field-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+DepthOfFieldPass\s+extends\s+ShaderPass2/, 'DepthOfFieldPlugin.PluginType'),
    },
    {
      file: 'frame-fade-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+FrameFadePlugin\s+extends\s+GenericFilterPlugin/),
    },
    {
      file: 'ssgi-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+SSRTAOPass\s+extends\s+ShaderPass2/, 'SSGIPlugin.PluginType'),
    },
    {
      file: 'normal-buffer-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+NormalRenderPass\s*=\s*class\s+extends\s+RenderPass/, 'NormalBufferPlugin.PluginType'),
    },
    {
      file: 'velocity-buffer-plugin.js',
      extract: () => [
        extractClassLikeBlock(appRuntime, /let\s+SSVelocityPass\s*=\s*class\s+extends\s+RenderPass/),
        extractClassWithFollowingAssignment(appRuntime, /class\s+VelocityBufferPlugin\s+extends\s+GenericFilterPlugin/, 'VelocityBufferPlugin.PluginType'),
      ].filter(Boolean).join('\n'),
    },
    {
      file: 'temporal-aa-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+TAAPass\s+extends\s+ShaderPass2/, 'TemporalAAPlugin.PluginType'),
    },
    {
      file: 'loading-screen-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+LoadingScreenPlugin\s*=\s*LoadingScreenPlugin_1\s*=\s*class\s+extends\s+\w+/, 'LoadingScreenPlugin.PluginType'),
    },
    {
      file: 'interaction-prompt-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+InteractionPromptPlugin\s*=\s*InteractionPromptPlugin_1\s*=\s*class\s+extends\s+\w+/, 'InteractionPromptPlugin.PluginType'),
    },
    {
      file: 'gltf-material-extension-imports.js',
      extract: () => joinClassBlocks(appRuntime, [
        /class\s+GLTFMaterialsThinFilmLayerExtensionImport\s*\{/,
        /class\s+GLTFMaterialsCustomBumpMapExtensionImport\s*\{/,
        /class\s+GLTFMaterialsAnisotropyExtensionImport\s*\{/,
        /class\s+GLTFMaterialsFragmentClippingExtensionImport\s*\{/,
        /class\s+GLTFMaterialsNoiseBumpMaterialExtensionImport\s*\{/,
        /class\s+GLTFMaterialsVariantsExtensionImport\s*\{/,
        /class\s+GLTFMaterialsSSBevelExtensionImport\s*\{/,
        /class\s+GLTFMaterialsTriplanarMappingExtensionImport\s*\{/,
        /class\s+GLTFMaterialsClearcoatTintExtensionImport\s*\{/,
        /class\s+GLTFMaterialsGemInclusionsExtensionImport\s*\{/,
      ]),
    },
    {
      file: 'chromatic-aberration-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+ChromaticAberrationPlugin\s+extends\s+GenericExtensionPlugin/, 'ChromaticAberrationPlugin.PluginType'),
    },
    {
      file: 'filmic-grain-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+FilmicGrainPlugin\s+extends\s+GenericExtensionPlugin/, 'FilmicGrainPlugin.PluginType'),
    },
    {
      file: 'vignette-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+VignettePlugin\s+extends\s+GenericExtensionPlugin/, 'VignettePlugin.PluginType'),
    },
    {
      file: 'lut-plugin.js',
      extract: () => extractClassWithFollowingAssignment(appRuntime, /class\s+LUTPlugin\s+extends\s+GenericExtensionPlugin/, 'LUTPlugin.PluginType'),
    },
    {
      file: 'thin-film-layer-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+ThinFilmLayerPlugin\s*=\s*class\s+extends\s+\w+/, 'ThinFilmLayerPlugin.PluginType'),
    },
    {
      file: 'custom-bump-map-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /let\s+CustomBumpMapPlugin\s*=\s*class\s+extends\s+\w+/),
    },
    {
      file: 'anisotropy-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /let\s+AnisotropyPlugin\s*=\s*class\s+extends\s+\w+/),
    },
    {
      file: 'fragment-clipping-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+FragmentClippingExtensionPlugin\s*=\s*FragmentClippingExtensionPlugin_1\s*=\s*class\s+extends\s+\w+/, 'FragmentClippingExtensionPlugin.PluginType'),
    },
    {
      file: 'hdri-ground-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+HDRiGroundPlugin\s*=\s*class\s+extends\s+\w+/, 'HDRiGroundPlugin.PluginType'),
    },
    {
      file: 'ss-contact-shadows-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+SSContactShadows\s*=\s*SSContactShadows_1\s*=\s*class\s+extends\s+\w+/, 'SSContactShadows.PluginType'),
    },
    {
      file: 'noise-bump-material-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+NoiseBumpMaterialPlugin\s*=\s*class\s+extends\s+\w+/, 'NoiseBumpMaterialPlugin.PluginType'),
    },
    {
      file: 'fullscreen-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+FullScreenPlugin\s*=\s*class\s+extends\s+\w+/, 'FullScreenPlugin.PluginType'),
    },
    {
      file: 'gltf-material-variants-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+GLTFKHRMaterialVariantsPlugin\s+extends\s+\w+/, 'GLTFKHRMaterialVariantsPlugin.PluginType'),
    },
    {
      file: 'ss-bevel-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+SSBevelPlugin\s+extends\s+GenericFilterPlugin/, 'SSBevelPlugin.PluginType'),
    },
    {
      file: 'gamma-correction-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+GammaCorrectionPlugin\s+extends\s+GenericExtensionPlugin/, 'GammaCorrectionPlugin.PluginType'),
    },
    {
      file: 'triplanar-uv-mapping-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+TriplanarUVMappingPlugin\s*=\s*class\s+extends\s+\w+/, 'TriplanarUVMappingPlugin.PluginType'),
    },
    {
      file: 'layered-material-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+LayeredMaterialPlugin\s*=\s*class\s+extends\s+\w+/, 'LayeredMaterialPlugin.PluginType'),
    },
    {
      file: 'clearcoat-tint-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+ClearcoatTintPlugin\s*=\s*class\s+extends\s+\w+/, 'ClearcoatTintPlugin.PluginType'),
    },
    {
      file: 'gltf-animation-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+GLTFAnimationPlugin\s*=\s*GLTFAnimationPlugin_1\s*=\s*class\s+extends\s+\w+/, 'GLTFAnimationPlugin.PluginType'),
    },
    {
      file: 'randomized-directional-light-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+RandomizedDirectionalLightPlugin\s+extends\s+\w+/, 'RandomizedDirectionalLightPlugin.PluginType'),
    },
    {
      file: 'parallax-camera-controller-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+ParallaxCameraControllerPlugin\s*=\s*ParallaxCameraControllerPlugin_1\s*=\s*class\s+extends\s+\w+/, 'ParallaxCameraControllerPlugin.PluginType'),
    },
    {
      file: 'ktx2-load-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+KTX2LoadPlugin\s+extends\s+\w+/, 'KTX2LoadPlugin.PluginType'),
    },
    {
      file: 'debug-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+DebugPlugin\s+extends\s+\w+/, 'DebugPlugin.PluginType'),
    },
    {
      file: 'obj-mtl-load-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+ObjMtlLoadPlugin\s+extends\s+\w+/, 'ObjMtlLoadPlugin.PluginType'),
    },
    {
      file: 'fbx-load-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+FBXLoadPlugin\s+extends\s+\w+/, 'FBXLoadPlugin.PluginType'),
    },
    {
      file: 'exr-load-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+EXRLoadPlugin\s+extends\s+\w+/, 'EXRLoadPlugin.PluginType'),
    },
    {
      file: 'rhino3dm-load-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /let\s+Rhino3dmLoadPlugin\s*=\s*class\s+extends\s+\w+/, 'Rhino3dmLoadPlugin.PluginType'),
    },
    {
      file: 'stl-load-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+STLLoadPlugin\s+extends\s+\w+/, 'STLLoadPlugin.PluginType'),
    },
    {
      file: 'gltf-meshopt-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+GLTFMeshOptPlugin\s+extends\s+\w+/, 'GLTFMeshOptPlugin.PluginType'),
    },
    {
      file: 'model-stage-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /let\s+ModelStagePlugin\s*=\s*class\s+extends\s+\w+/),
    },
    {
      file: 'material-configurator-plugin.js',
      extract: () => joinClassBlocks(appRuntime, [
        /class\s+MaterialConfiguratorBasePlugin\s+extends\s+\w+/,
        /class\s+MaterialConfiguratorPlugin\s+extends\s+MaterialConfiguratorBasePlugin/,
      ]),
    },
    {
      file: 'material-library-plugin.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+MaterialLibraryPlugin\s+extends\s+\w+/),
    },
    {
      file: 'core-viewer-app.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+CoreViewerApp\s+extends\s+ViewerApp/),
    },
    {
      file: 'webgi-viewer-element.js',
      extract: () => extractClassLikeBlock(appRuntime, /class\s+WebGiViewerElement\s+extends\s+HTMLElement/),
    },
    {
      file: 'pmrem-generator-plugin.js',
      extract: () => extractClassWithFollowingAssignment(appRuntime, /class\s+PMREMGeneratorPlugin\s+extends\s+\w+/, 'PMREMGeneratorPlugin.PluginType'),
    },
    {
      file: 'css3d-renderer-plugin.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+CSS3DObject\s+extends\s+\w+\.\w+/, 'CSS3DRendererPlugin.PluginType'),
    },
    {
      file: 'object-rotation-plugin.js',
      extract: () => [
        findFunctionBlock(appRuntime, /function\s+rotateDuplicatedMesh\s*\(/),
        extractClassLikeBlock(appRuntime, /let\s+ObjectRotationPlugin\s*=\s*class\s+extends\s+\w+/),
      ].filter(Boolean).join('\n'),
    },
    {
      file: 'animation-camera-utility-plugins.js',
      extract: () => extractUntilAfter(appRuntime, /class\s+TransformAnimationPlugin\s+extends\s+\w+/, 'VirtualCamerasPlugin.PluginType'),
    },
  ];

  const slices = [];
  for (const anchor of anchors) {
    const content = anchor.extract();
    if (content && content.length > 200) {
      slices.push({ file: anchor.file, content, size: content.length });
    }
  }
  return slices;
}
