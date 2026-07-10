import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIEWER_ROOT = path.join(ROOT, '..', 'viewer');

const WEBGI_ESM_URL = 'https://dist.pixotronics.com/webgi/runtime/bundle-0.17.0.mjs';
const WEBGI_ESM_FALLBACK = 'https://releases.ijewel3d.com/webgi/runtime/bundle-0.17.0.mjs';
const THREE_ESM_URL = 'https://unpkg.com/three@0.160.0/build/three.module.js';

function download(url, dest) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`${url} -> HTTP ${res.statusCode}`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', reject);
  });
}

function copyTree(from, to) {
  if (!fs.existsSync(from)) return false;
  if (fs.statSync(from).isDirectory()) {
    fs.mkdirSync(to, { recursive: true });
    for (const name of fs.readdirSync(from)) {
      copyTree(path.join(from, name), path.join(to, name));
    }
  } else {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
  return true;
}

async function downloadWebGiBundle(dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 100_000) {
    console.log('  skip: webgi-bundle.mjs');
    return;
  }
  try {
    await download(WEBGI_ESM_URL, dest);
    console.log('  download:', WEBGI_ESM_URL);
  } catch (primaryError) {
    console.warn('  主 CDN 失败，尝试备用…', primaryError.message);
    await download(WEBGI_ESM_FALLBACK, dest);
    console.log('  download:', WEBGI_ESM_FALLBACK);
  }
}

console.log('=== 1. WebGI 本机运行时 ===');
await downloadWebGiBundle(path.join(ROOT, 'vendor', 'webgi-bundle.mjs'));

console.log('\n=== 2. 解码器（从 viewer/ 复制到本机运行时缓存）===');
const decoders = ['draco_decoder.js', 'draco_decoder.wasm', 'meshopt_decoder.module.js'];
for (const name of decoders) {
  const from = path.join(VIEWER_ROOT, 'vendor', 'webgi', name);
  const to = path.join(ROOT, 'vendor', name);
  if (copyTree(from, to)) {
    console.log('  copy:', name);
  } else {
    console.warn('  缺失:', name, '（请先运行 viewer/npm run setup）');
  }
}

console.log('\n=== 3. runtime/ 本机运行路径 ===');
const runtimeFiles = ['webgi-bundle.mjs', ...decoders];
for (const name of runtimeFiles) {
  const from = path.join(ROOT, 'vendor', name);
  const to = path.join(ROOT, 'runtime', name);
  if (copyTree(from, to)) {
    console.log('  copy:', `runtime/${name}`);
  } else {
    console.warn('  缺失:', name);
  }
}

const threeRuntime = path.join(ROOT, 'runtime', 'three.module.js');
if (fs.existsSync(threeRuntime) && fs.statSync(threeRuntime).size > 100_000) {
  console.log('  skip: runtime/three.module.js');
} else {
  await download(THREE_ESM_URL, threeRuntime);
  console.log('  download: runtime/three.module.js');
}

console.log('\n=== 4. 模型 / HDR / 材质 ===');
const assetDirs = [
  ['assets/collibriring.glb', 'assets/collibriring.glb'],
  ['assets/gem_2.hdr', 'assets/gem_2.hdr'],
  ['assets/materials', 'assets/materials'],
];
for (const [relFrom, relTo] of assetDirs) {
  const from = path.join(VIEWER_ROOT, relFrom);
  const to = path.join(ROOT, relTo);
  if (copyTree(from, to)) {
    console.log('  copy:', relTo);
  } else {
    console.warn('  缺失:', relFrom);
  }
}

console.log('\n完成。启动: npm start  →  http://localhost:5589');
