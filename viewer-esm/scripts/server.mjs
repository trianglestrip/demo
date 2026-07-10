import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const PORT = Number(process.env.PORT || 5589);

const LOCAL_RUNTIME_ALIASES = {
  '/runtime/webgi-bundle.mjs': ['runtime/webgi-bundle.mjs', 'vendor/webgi-bundle.mjs'],
  '/runtime/meshopt_decoder.module.js': ['runtime/meshopt_decoder.module.js', 'vendor/meshopt_decoder.module.js'],
  '/runtime/draco_decoder.js': ['runtime/draco_decoder.js', 'vendor/draco_decoder.js'],
  '/runtime/draco_decoder.wasm': ['runtime/draco_decoder.wasm', 'vendor/draco_decoder.wasm'],
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.hdr': 'application/octet-stream',
  '.wasm': 'application/wasm',
  '.dmat': 'application/json; charset=utf-8',
  '.pmat': 'application/json; charset=utf-8',
};

createServer((req, res) => {
  let url = (req.url || '/').split('?')[0];
  if (url === '/') url = '/index.html';

  const candidates = LOCAL_RUNTIME_ALIASES[url] || [decodeURIComponent(url.replace(/^\//, '')).replace(/\//g, '\\')];
  const file = candidates.map((localPath) => join(ROOT, localPath)).find((candidate) => existsSync(candidate));

  if (!file || statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404: ' + url);
    return;
  }

  res.writeHead(200, {
    'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
  });
  res.end(readFileSync(file));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Viewer ESM: http://localhost:${PORT}`);
  console.log('Ctrl+C 停止');
});
