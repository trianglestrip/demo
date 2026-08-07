import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { join, extname, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(join(pathDir(), '..', '..')); // 项目根 F:\project\diamond3d
const PORT = Number(process.env.PORT || 5590);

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
  '.png': 'image/png',
};

function pathDir() {
  return fileURLToPath(new URL('.', import.meta.url));
}

createServer((req, res) => {
  let url = (req.url || '/').split('?')[0];
  if (url === '/' || url.endsWith('/reverse-viewer/rebuilt/')) {
    url = '/reverse-viewer/rebuilt/index.html';
  }
  if (url.endsWith('/')) url += 'index.html';
  const rel = decodeURIComponent(url.replace(/^\//, ''));
  const file = join(ROOT, rel);
  if (!existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404: ' + url);
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`reverse-viewer: http://localhost:${PORT}/reverse-viewer/rebuilt/`);
});
