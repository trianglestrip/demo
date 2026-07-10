/**
 * 分析 generic/ loader 模块角色，写入 @role/@webpackModule 头注释，
 * 并生成 generic/registry.json 与 generic/README.md。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const GENERIC_DIR = path.join(ROOT, 'vendor', 'readable', 'bundle', 'generic');
const READING_NOTE = '仅供阅读 — 运行时用 src/webgi/public-api.js';

/** @type {Record<string, { role: string; category: string; library?: string; description: string }>} */
const KNOWN = {
  774: {
    role: 'css/tippy',
    category: 'css',
    library: 'tippy.js',
    description: 'Tippy.js 工具提示样式',
  },
  611: {
    role: 'css/loading-spinner',
    category: 'css',
    description: '加载旋转动画 .loader',
  },
  223: {
    role: 'css/asset-manager-loading-bar',
    category: 'css',
    description: 'AssetManager 顶部进度条样式',
  },
  646: {
    role: 'css/asset-manager-loading-screen',
    category: 'css',
    description: 'AssetManager 全屏加载界面样式',
  },
  636: {
    role: 'css/asset-manager-popup',
    category: 'css',
    description: 'AssetManager 导入弹窗样式',
  },
  160: {
    role: 'css/wwise-modal',
    category: 'css',
    library: 'wwise',
    description: 'Wwise 风格模态对话框样式',
  },
  757: {
    role: 'css/tweakpane-button-bar',
    category: 'css',
    library: 'tweakpane',
    description: 'Tweakpane 按钮栏 .button-bar',
  },
  367: {
    role: 'css/tweakpane-theme',
    category: 'css',
    library: 'tweakpane',
    description: 'Tweakpane 主题 CSS 变量（含 tpTheme-blue）',
  },
  364: {
    role: 'css-loader/runtime',
    category: 'css-loader',
    description: 'css-loader 模块列表 toString / i() 运行时',
  },
  186: {
    role: 'style-loader/dom-api',
    category: 'style-loader',
    description: 'style-loader DOM API 列表（增删改 <style>）',
  },
  990: {
    role: 'style-loader/insert-element',
    category: 'style-loader',
    description: '创建并插入 <style> 元素',
  },
  626: {
    role: 'style-loader/nonce',
    category: 'style-loader',
    description: 'CSP nonce 写入 style 标签',
  },
  827: {
    role: 'style-loader/add-styles',
    category: 'style-loader',
    description: '向 <style> 写入 cssText / textNode',
  },
  155: {
    role: 'style-loader/transform',
    category: 'style-loader',
    description: 'style 更新（@media/@layer/@supports + sourceMap）',
  },
  530: {
    role: 'treejs+css-loader',
    category: 'ui',
    library: 'treejs',
    description: 'Tree.js 树形控件 + 内嵌 css/style-loader 链',
  },
  578: {
    role: 'tweakpane/core',
    category: 'ui',
    library: 'tweakpane',
    description: 'Tweakpane 核心（Pane / Blade / 绑定 API）',
  },
  282: {
    role: 'tweakpane/plugin-image',
    category: 'ui',
    library: 'tweakpane',
    description: 'Tweakpane Image 插件（.tp-imgv）',
  },
  957: {
    role: 'draco-loader',
    category: '3d',
    library: 'DRACOLoader2',
    description: 'Draco 网格压缩解码器（CDN wasm/js）',
  },
  516: {
    role: 'object-hash',
    category: 'crypto',
    library: 'object-hash',
    description: '对象哈希（browserify crypto/buffer/zlib 垫片）',
  },
  333: {
    role: 'css-keyframes',
    category: 'animation',
    description: 'CSS keyframe 动画辅助（Frame / Queue / playAnimation）',
  },
  391: {
    role: 'ml/pca',
    category: 'math',
    description: 'PCA / SVD / 协方差矩阵数值计算',
  },
  881: {
    role: 'ndarray/core',
    category: 'ndarray',
    library: 'ndarray',
    description: 'ndarray 核心（stride / view / dtype）',
  },
  151: {
    role: 'ndarray/cwise-compiler',
    category: 'ndarray',
    library: 'cwise',
    description: 'cwise 循环体代码生成器',
  },
  101: {
    role: 'ndarray/cwise',
    category: 'ndarray',
    library: 'cwise',
    description: 'cwise 参数解析与编译入口',
  },
  986: {
    role: 'ndarray/cwise-thunk',
    category: 'ndarray',
    library: 'cwise',
    description: 'cwise thunk 缓存包装',
  },
  49: {
    role: 'ndarray/ops',
    category: 'ndarray',
    library: 'ndarray-ops',
    description: 'ndarray 逐元素算子（_ndarrayops）',
  },
  161: {
    role: 'array/uniq',
    category: 'utility',
    library: 'uniq',
    description: '数组去重 / 排序去重',
  },
  981: {
    role: 'array/iota',
    category: 'utility',
    library: 'iota',
    description: '生成 [0..n-1] 索引数组',
  },
  872: {
    role: 'buffer/is-buffer',
    category: 'utility',
    library: 'is-buffer',
    description: 'Buffer 类型检测',
  },
};

function extractCssSnippet(body) {
  const m = body.match(/\.push\(\[e\.id,\s*[\n\r]*\s*['"`]([^'"`]{0,120})/);
  return m?.[1] ?? '';
}

function inferFromBody(id, body) {
  if (KNOWN[id]) return KNOWN[id];

  if (/DRACOLoader2|draco_encoder|draco_decoder/.test(body)) {
    return { role: 'draco-loader', category: '3d', library: 'DRACOLoader2', description: 'Draco 解码器' };
  }
  if (/\.tippy-box|data-tippy-root/.test(body)) {
    return { role: 'css/tippy', category: 'css', library: 'tippy.js', description: 'Tippy 样式' };
  }
  if (/e\.Pane\s*=|addBlade\(/.test(body) && /\.tp-/.test(body)) {
    return { role: 'tweakpane/core', category: 'ui', library: 'tweakpane', description: 'Tweakpane 核心' };
  }
  if (/\.treejs/.test(body)) {
    return { role: 'treejs+css-loader', category: 'ui', library: 'treejs', description: 'Tree.js 控件' };
  }
  if (/object-hash|Cannot find module/.test(body) && /sha1|MD5/.test(body)) {
    return { role: 'object-hash', category: 'crypto', library: 'object-hash', description: '对象哈希' };
  }
  if (/_ndarrayops/.test(body)) {
    return { role: 'ndarray/ops', category: 'ndarray', library: 'ndarray-ops', description: 'ndarray 算子' };
  }
  if (/cwise_thunk/.test(body)) {
    return { role: 'ndarray/cwise-thunk', category: 'ndarray', library: 'cwise', description: 'cwise thunk' };
  }
  if (/playAnimation|makeFromTwoFrames/.test(body)) {
    return { role: 'css-keyframes', category: 'animation', description: 'CSS keyframe 动画' };
  }
  if (/computeSVD|computeVarianceCovariance/.test(body)) {
    return { role: 'ml/pca', category: 'math', description: 'PCA 数值计算' };
  }
  if (/setAttribute\("nonce"/.test(body)) {
    return { role: 'style-loader/nonce', category: 'style-loader', description: 'CSP nonce' };
  }
  if (/createElement\("style"\)/.test(body) && /insertStyleElement/.test(body)) {
    return { role: 'style-loader/insert-element', category: 'style-loader', description: '插入 style 元素' };
  }
  if (/styleSheet\.cssText/.test(body) && body.length < 500) {
    return { role: 'style-loader/add-styles', category: 'style-loader', description: '写入 style 内容' };
  }
  if (/\.push\(\[e\.id,/.test(body)) {
    const css = extractCssSnippet(body);
    if (css.includes('assetManagerLoadingBar')) {
      return { role: 'css/asset-manager-loading-bar', category: 'css', description: '加载条样式' };
    }
    if (css.includes('assetManagerLoadingScreen')) {
      return { role: 'css/asset-manager-loading-screen', category: 'css', description: '加载屏样式' };
    }
    if (css.includes('assetManagerPopup')) {
      return { role: 'css/asset-manager-popup', category: 'css', description: '弹窗样式' };
    }
    if (css.includes('button-bar')) {
      return { role: 'css/tweakpane-button-bar', category: 'css', library: 'tweakpane', description: '按钮栏样式' };
    }
    if (css.includes('--tp-')) {
      return { role: 'css/tweakpane-theme', category: 'css', library: 'tweakpane', description: 'Tweakpane 主题' };
    }
    if (css.includes('.wwise')) {
      return { role: 'css/wwise-modal', category: 'css', library: 'wwise', description: '模态框样式' };
    }
    if (css.includes('.loader')) {
      return { role: 'css/loading-spinner', category: 'css', description: '加载动画样式' };
    }
    return { role: 'css/unknown', category: 'css', description: '内联 CSS 模块' };
  }
  if (/t\.toString\s*=\s*function/.test(body) && /\.i\s*=\s*function/.test(body)) {
    return { role: 'css-loader/runtime', category: 'css-loader', description: 'css-loader 运行时' };
  }
  if (/isBuffer/.test(body)) {
    return { role: 'buffer/is-buffer', category: 'utility', library: 'is-buffer', description: 'Buffer 检测' };
  }
  if (/new Array\(e\).*t\[r\]\s*=\s*r/.test(body)) {
    return { role: 'array/iota', category: 'utility', library: 'iota', description: 'iota 数组' };
  }

  return { role: 'webpack/runtime', category: 'other', description: '未分类 webpack 辅助模块' };
}

function buildHeader(id, meta) {
  const lines = [
    '/**',
    ' * @layer generic',
    ` * @webpackModule ${id}`,
    ` * @role ${meta.role}`,
    ` * ${READING_NOTE}`,
    ' */',
    '',
  ];
  return lines.join('\n');
}

function stripHeader(content) {
  return content.replace(/^\/\*\*[\s\S]*?\*\/\s*/, '');
}

function listModules() {
  return fs
    .readdirSync(GENERIC_DIR)
    .filter((f) => /^loader-module-(\d+)\.js$/.test(f))
    .map((f) => {
      const id = f.match(/^loader-module-(\d+)\.js$/)[1];
      const filePath = path.join(GENERIC_DIR, f);
      const stat = fs.statSync(filePath);
      const body = stripHeader(fs.readFileSync(filePath, 'utf8'));
      const meta = inferFromBody(id, body);
      return {
        id,
        file: f,
        size: stat.size,
        ...meta,
      };
    })
    .sort((a, b) => Number(a.id) - Number(b.id));
}

function writeHeaders(modules) {
  for (const mod of modules) {
    const filePath = path.join(GENERIC_DIR, mod.file);
    const body = stripHeader(fs.readFileSync(filePath, 'utf8'));
    fs.writeFileSync(filePath, buildHeader(mod.id, mod) + body, 'utf8');
  }
}

function categorySummary(modules) {
  const counts = {};
  for (const m of modules) {
    counts[m.category] = (counts[m.category] ?? 0) + 1;
  }
  return counts;
}

function writeRegistry(modules) {
  const ids = modules.map((m) => Number(m.id));
  const payload = {
    count: modules.length,
    idRange: `${Math.min(...ids)}–${Math.max(...ids)}`,
    categories: categorySummary(modules),
    modules: modules.map(({ id, file, size, role, category, library, description }) => ({
      id,
      file,
      size,
      role,
      category,
      ...(library ? { library } : {}),
      description,
    })),
  };
  fs.writeFileSync(
    path.join(GENERIC_DIR, 'registry.json'),
    JSON.stringify(payload, null, 2) + '\n',
    'utf8'
  );
  return payload;
}

function writeReadme(modules, registry) {
  const byCategory = new Map();
  for (const m of modules) {
    if (!byCategory.has(m.category)) byCategory.set(m.category, []);
    byCategory.get(m.category).push(m);
  }

  const categoryOrder = [
    'css',
    'css-loader',
    'style-loader',
    'ui',
    '3d',
    'crypto',
    'animation',
    'math',
    'ndarray',
    'utility',
    'other',
  ];

  const categoryTitles = {
    css: 'CSS 样式模块（css-loader 产物）',
    'css-loader': 'css-loader 运行时',
    'style-loader': 'style-loader 运行时',
    ui: 'UI 组件库',
    '3d': '3D 加载器',
    crypto: '哈希 / 加密垫片',
    animation: '动画辅助',
    math: '数值计算',
    ndarray: 'ndarray / cwise 链',
    utility: '通用工具',
    other: '其他',
  };

  const lines = [
    '# generic/ — webpack loader 模块索引',
    '',
    '从 `webgi-bundle.mjs` 的 `__webpackgi_modules__` 中拆出的 29 个通用依赖模块（ID 49–957）。',
    '仅供阅读；运行时代码仍由 `vendor/webgi-bundle.mjs` 提供。',
    '',
    '## 概览',
    '',
    `| 指标 | 值 |`,
    `|------|-----|`,
    `| 模块数 | ${registry.count} |`,
    `| ID 范围 | ${registry.idRange} |`,
    `| 总大小 | ${modules.reduce((s, m) => s + m.size, 0).toLocaleString()} bytes |`,
    '',
    '### 分类统计',
    '',
    '| 分类 | 数量 |',
    '|------|------|',
    ...categoryOrder
      .filter((c) => registry.categories[c])
      .map((c) => `| ${categoryTitles[c] ?? c} | ${registry.categories[c]} |`),
    '',
    '## 模块清单',
    '',
    '| ID | 文件 | 角色 | 库/说明 | 大小 |',
    '|----|------|------|---------|------|',
    ...modules.map(
      (m) =>
        `| ${m.id} | \`${m.file}\` | \`${m.role}\` | ${m.library ?? m.description} | ${m.size.toLocaleString()} |`
    ),
    '',
    '## 依赖关系（节选）',
    '',
    '```',
    'style-loader 链:  990 → 626/827 → 155 → 186',
    'css-loader 链:    364 ← 611/223/646/636/160/757/367/774',
    'ndarray 链:       881 ← 151 ← 101/986 ← 49 ;  872, 981, 161',
    'Tweakpane:        578 (core) + 282 (image plugin) + 367/757 (css)',
    'Tree.js:          530 (含内嵌 css/style-loader)',
    '```',
    '',
    '## 重新标注',
    '',
    '```powershell',
    'cd viewer-esm',
    'npm run annotate-generic',
    '```',
    '',
    '完整拆解（会覆盖本目录）请使用 `npm run extract-bundle`，之后需重新运行 `annotate-generic`。',
    '',
  ];

  for (const cat of categoryOrder) {
    const items = byCategory.get(cat);
    if (!items?.length) continue;
    lines.push(`## ${categoryTitles[cat] ?? cat}`, '');
    for (const m of items) {
      lines.push(`### ${m.id} — \`${m.role}\``, '');
      lines.push(`- **文件**: \`${m.file}\``);
      if (m.library) lines.push(`- **库**: ${m.library}`);
      lines.push(`- **说明**: ${m.description}`);
      lines.push(`- **大小**: ${m.size.toLocaleString()} bytes`);
      lines.push('');
    }
  }

  fs.writeFileSync(path.join(GENERIC_DIR, 'README.md'), lines.join('\n'), 'utf8');
}

export function annotateGeneric() {
  const modules = listModules();
  writeHeaders(modules);
  const registry = writeRegistry(modules);
  writeReadme(modules, registry);
  return { modules, registry };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { modules, registry } = annotateGeneric();
  console.log(`已标注 ${modules.length} 个 generic 模块`);
  console.log(`  registry.json → generic/registry.json`);
  console.log(`  README.md     → generic/README.md`);
  console.log('  分类:', Object.entries(registry.categories).map(([k, v]) => `${k}:${v}`).join(', '));
}
