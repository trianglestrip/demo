import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const ROOT = 'F:/project/diamond3d/viewer-esm';
const UNIQUE = join(ROOT, 'vendor/readable/bundle/unique');
const DECOMP = join(ROOT, 'src/webgi/decompiled');

// 大块 -> unique 模块映射
const BLOCKS = {
  B1_RenderCore: ['webgl-renderer-core.js', 'webgl-postprocessing-core.js', 'shader-pass2.js', 'plugin-base-class.js', 'generic-filter-plugin.js'],
  B2_Materials: ['material-core.js', 'three-material-loader.js', 'gltf-material-extensions.js', 'gltf-material-extension-imports.js', 'material-configurator-plugin.js', 'material-library-plugin.js'],
  B3_ViewerApp: ['viewer-app.js', 'core-viewer-app.js', 'webgi-viewer-element.js', 'add-base-plugins.js'],
  B4_Assets: ['asset-manager-plugin.js', 'exr-load-plugin.js', 'ktx2-load-plugin.js', 'fbx-load-plugin.js', 'obj-mtl-load-plugin.js', 'stl-load-plugin.js', 'rhino3dm-load-plugin.js', 'gltf-meshopt-plugin.js'],
  B5_Jewel: ['diamond-material.js', 'diamond-plugin.js', 'gem-refraction-plugin.js', 'base-jewel-plugin.js', 'cube-normals-capture-helper.js', 'thin-film-layer-plugin.js', 'noise-bump-material-plugin.js', 'custom-bump-map-plugin.js'],
  B6_PostFx: ['bloom-plugin.js', 'tonemap-plugin.js', 'gbuffer-plugin.js', 'progressive-plugin.js', 'temporal-aa-plugin.js', 'ssao-plugin.js', 'ssgi-plugin.js', 'ssr-plugin.js', 'depth-of-field-plugin.js', 'vignette-plugin.js', 'filmic-grain-plugin.js', 'chromatic-aberration-plugin.js', 'ss-bevel-plugin.js', 'ss-contact-shadows-plugin.js', 'velocity-buffer-plugin.js', 'normal-buffer-plugin.js', 'lut-plugin.js'],
  B7_SceneCam: ['camera-view-plugin.js', 'parallax-camera-controller-plugin.js', 'ground-plugin.js', 'hdri-ground-plugin.js', 'model-stage-plugin.js', 'object-rotation-plugin.js', 'picking-plugin.js', 'interaction-prompt-plugin.js', 'randomized-directional-light-plugin.js', 'animation-camera-utility-plugins.js', 'gltf-animation-plugin.js'],
  B8_Misc: ['fullscreen-plugin.js', 'css3d-renderer-plugin.js', 'debug-plugin.js', 'dropzone-plugin.js', 'loading-screen-plugin.js', 'frame-fade-plugin.js', 'clearcoat-tint-plugin.js', 'anisotropy-plugin.js', 'layered-material-plugin.js', 'triplanar-uv-mapping-plugin.js', 'fragment-clipping-plugin.js', 'pmrem-generator-plugin.js'],
};

// 收集 decompiled 所有文件名（含内容里出现的类名关键词）
const decompFiles = [];
function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.js')) decompFiles.push(p);
  }
}
walk(DECOMP);

// 检查一个 unique 模块是否在 decompiled 有对应（文件名 or 内容关键词）
function hasCounterpart(moduleName) {
  const base = moduleName.replace(/\.js$/, '').replace(/-plugin$/, '').replace(/-core$/, '');
  // 1. 独立文件名匹配（优先）
  const fileMatch = decompFiles.find(p => {
    const fn = p.split('/').pop().replace(/\.js$/, '').replace(/^plugin-/, '').replace(/-plugin$/, '').replace(/-core$/, '');
    return fn === base || fn === base.replace(/-/g, '');
  });
  // 排除聚合文件
  const isAggregate = fileMatch && (fileMatch.includes('index.js') || fileMatch.includes('remaining-stubs') || fileMatch.includes('asset-io') || fileMatch.includes('plugin-stubs'));
  if (fileMatch && !isAggregate) return { status: 'INDEP', file: fileMatch.replace(DECOMP + '/', '') };
  if (fileMatch) return { status: 'AGGREGATE', file: fileMatch.replace(DECOMP + '/', '') };
  // 2. 内容含类名
  const c = readFileSync(join(UNIQUE, moduleName), 'utf8');
  const classNames = [...c.matchAll(/(?:class|let\s+\w+\s*=\s*class)\s+(\w+)/g)].map(m => m[1]);
  const primary = classNames[0];
  if (primary) {
    const hits = decompFiles.filter(p => {
      try { return readFileSync(p, 'utf8').includes(primary); } catch { return false; }
    });
    const indep = hits.find(p => !p.includes('index.js') && !p.includes('remaining-stubs') && !p.includes('asset-io') && !p.includes('plugin-stubs'));
    if (indep) return { status: 'CLASS', file: indep.replace(DECOMP + '/', ''), className: primary };
    if (hits.length) return { status: 'AGGREGATE', file: hits[0].replace(DECOMP + '/', ''), className: primary };
  }
  return { status: 'MISSING', className: primary || null };
}

let total = 0, covered = 0;
for (const [block, modules] of Object.entries(BLOCKS)) {
  let blockCovered = 0;
  const rows = modules.map(m => {
    total++;
    const r = hasCounterpart(m);
    if (r.status !== 'MISSING') { covered++; blockCovered++; }
    const icon = r.status === 'MISSING' ? '❌' : (r.status === 'INDEP' ? '✅' : '🔶');
    return `  ${icon} ${m}${r.file ? ' → ' + r.file : ''}`;
  });
  console.log(`\n## ${block} (${blockCovered}/${modules.length})`);
  rows.forEach(r => console.log(r));
}
console.log(`\n=== 总计: ${covered}/${total} 大块覆盖 ===`);
