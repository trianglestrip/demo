/**
 * AO comparison benchmark: same-page switch between SAO (original), GTAO (new default)
 * and AO off; saves full screenshots + crops + diff grid and measures same-page frame cost.
 *
 * Usage: node bench/run-ao.mjs [--out=bench/out/ao]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIAMOND_DIR = path.resolve(__dirname, '..');
const ROOT = path.resolve(DIAMOND_DIR, '..');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([^=]+)=(.*)$/.exec(a); return m ? [m[1], m[2]] : [a.replace(/^--/, ''), true]; }));
const OUT_DIR = path.resolve(args.out || path.join(__dirname, 'out', 'ao'));
const PORT = Number(args.port || 5616);
fs.mkdirSync(OUT_DIR, { recursive: true });

function loadPlaywright() {
  const cands = [() => createRequire(import.meta.url)];
  try { const root = execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); cands.push(() => createRequire(path.join(root, 'noop.js')), () => createRequire(root + path.sep)); } catch {}
  for (const make of cands) { try { return make()('playwright'); } catch {} }
  throw new Error('playwright not found');
}
const { chromium } = loadPlaywright();
function findBrowser() {
  if (process.env.BENCH_BROWSER && fs.existsSync(process.env.BENCH_BROWSER)) return process.env.BENCH_BROWSER;
  for (const c of ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']) if (fs.existsSync(c)) return c;
  return undefined;
}
async function startServer(port) {
  const server = spawn(process.execPath, ['scripts/serve.mjs'], { cwd: DIAMOND_DIR, stdio: 'ignore', env: { ...process.env, PORT: String(port) } });
  const base = `http://127.0.0.1:${port}/Diamond3d/app/`;
  for (let i = 0; i < 60; i++) { try { const r = await fetch(base + 'index.html'); if (r.ok) return { server, base }; } catch {} await new Promise(r => setTimeout(r, 150)); }
  server.kill(); throw new Error('server not started');
}

const { server, base } = await startServer(PORT);
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', m => { const t = m.text(); if (/error|GLSL|shader|invalid/i.test(t) && !/SSR/.test(t)) logs.push(t.slice(0, 240)); });
page.on('pageerror', e => logs.push('pageerror: ' + String(e).slice(0, 300)));
await page.goto(base, { waitUntil: 'load', timeout: 60000 });
await page.evaluate(async () => {
  for (const sel of ['.tp-rotv', '#uiToggle', 'body > div:not([class]):not([id])']) for (const el of document.querySelectorAll(sel)) el.style.display = 'none';
  const t0 = performance.now();
  while (performance.now() - t0 < 30000) {
    const v = window.viewer;
    if (v && v.scene?.modelObject?.children?.length > 0 && v.getPluginByType('Diamond')?.getAllCacheMaps().length > 0) { await new Promise(r => setTimeout(r, 800)); break; }
    await new Promise(r => setTimeout(r, 100));
  }
  const v = window.viewer; v.enabled = false;
  const r = v.renderer, gl = r.rendererObject.getContext();
  window.__loop = () => { r.reset(); const ts = []; for (let i = 0; i < 32; i++) { r.updateDirty(); if (!r.dirty) break; const t0 = performance.now(); r.render(true); gl.finish(); ts.push(performance.now() - t0); } return ts.slice(2).sort((a, b) => a - b)[15]; };
  window.__conv = () => { for (let k = 0; k < 4; k++) { r.reset(); for (let i = 0; i < 32; i++) { r.updateDirty(); if (!r.dirty) break; r.render(true); gl.finish(); } } };
  window.__set = (m, o) => window.__sparkleAO.setMode(m, o || {});
  window.__conv();
});

// 1) captures: off / sa / gtao (defaults strength 3)
const MODES = [['off', 'off', {}], ['sa', 'sa', {}], ['gtao', 'gtao', {}], ['gtao_s3_old', 'gtao', { strength: 3.0, floor: 0.0 }], ['gtao_s2.5_f0', 'gtao', { strength: 2.5, floor: 0.0 }], ['gtao_s2', 'gtao', { strength: 2.0 }], ['gtao_s4', 'gtao', { strength: 4.0 }]];
for (const [label, m, o] of MODES) {
  await page.evaluate(([m, o]) => { window.__set(m, o); window.__conv(); }, [m, o]);
  await page.screenshot({ path: path.join(OUT_DIR, `${label}.png`) });
  await page.screenshot({ path: path.join(OUT_DIR, `${label}-wing.png`), clip: { x: 40, y: 0, width: 760, height: 270 } });
  await page.screenshot({ path: path.join(OUT_DIR, `${label}-right.png`), clip: { x: 950, y: 420, width: 330, height: 330 } });
}

// 2) same-page alternating perf: off / sa / gtao x 3 cycles
const perf = await page.evaluate(() => {
  const configs = [['off', 'off', {}], ['sa', 'sa', {}], ['gtao', 'gtao', {}], ['gtao_steps8', 'gtao', { steps: 8 }]];
  for (const [, m, o] of configs) { window.__set(m, o); window.__loop(); }
  const acc = {}; for (const [l] of configs) acc[l] = [];
  for (let c = 0; c < 3; c++) for (const [l, m, o] of configs) { window.__set(m, o); acc[l].push(+window.__loop().toFixed(2)); }
  const med = a => a.slice().sort((x, y) => x - y)[1];
  const out = {}; for (const [l] of configs) out[l] = { rounds: acc[l], medianMs: med(acc[l]) };
  return out;
});

// 3) diffs + grid via helper page
const helper = await browser.newPage({ viewport: { width: 800, height: 600 } });
await helper.goto(base);
const readB64 = (f) => fs.readFileSync(path.join(OUT_DIR, f)).toString('base64');
const b64 = Object.fromEntries(MODES.map(m => [m[0], readB64(`${m[0]}.png`)]));
const diffs = await helper.evaluate(async ([b64, labels]) => {
  const load = async (s) => { const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(bmp.width, bmp.height); const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0); return ctx.getImageData(0, 0, bmp.width, bmp.height).data; };
  const imgs = {}; for (const l of labels) imgs[l] = await load(b64[l]);
  const diff = (A, B) => { let sum = 0, n4 = 0, n16 = 0; const n = A.length / 4; for (let i = 0; i < A.length; i += 4) { const dr = Math.abs(A[i] - B[i]), dg = Math.abs(A[i + 1] - B[i + 1]), db = Math.abs(A[i + 2] - B[i + 2]); const m = Math.max(dr, dg, db); sum += (dr + dg + db) / 3; if (m > 4) n4++; if (m > 16) n16++; } return { meanAbs: +(sum / n).toFixed(2), pct4: +(100 * n4 / n).toFixed(2), pct16: +(100 * n16 / n).toFixed(2) }; };
  const res = {};
  for (const l of labels) { if (l === 'off') continue; res[l] = { vsOff: diff(imgs.off, imgs[l]), vsSa: diff(imgs.sa, imgs[l]) }; }
  return res;
}, [b64, MODES.map(m => m[0])]);

// grid: sa | gtao (2x2: sa, gtao, off, |gtao-off| heat)
const gridUrl = await helper.evaluate(async (b64) => {
  const load = async (s) => { const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(bmp.width, bmp.height); const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0); const d = ctx.getImageData(0, 0, bmp.width, bmp.height).data; return { bmp, d }; };
  const sa = await load(b64.sa), gt = await load(b64.gtao), off = await load(b64.off);
  const W = 1280, H = 800, cw = 640, ch = 400;
  const cnv = document.createElement('canvas'); cnv.width = W; cnv.height = H; const ctx = cnv.getContext('2d');
  ctx.drawImage(sa.bmp, 0, 0, cw, ch); ctx.drawImage(gt.bmp, cw, 0, cw, ch); ctx.drawImage(off.bmp, 0, ch, cw, ch);
  const hc = document.createElement('canvas'); hc.width = 1280; hc.height = 800; const hctx = hc.getContext('2d'); const hd = hctx.createImageData(1280, 800);
  for (let i = 0; i < 1280 * 800 * 4; i += 4) { const d = Math.max(Math.abs(gt.d[i] - off.d[i]), Math.abs(gt.d[i + 1] - off.d[i + 1]), Math.abs(gt.d[i + 2] - off.d[i + 2])); const v = Math.min(255, d * 8); hd.data[i] = v; hd.data[i + 1] = 255 - v; hd.data[i + 2] = 80; hd.data[i + 3] = 255; }
  hctx.putImageData(hd, 0, 0); ctx.drawImage(hc, cw, ch, cw, ch);
  const labels = [['SAO original (sa)', 0, 0], ['GTAO default (s2.5 + floor 0.08)', cw, 0], ['AO off', 0, ch], ['|GTAO - off| x8', cw, ch]];
  ctx.font = 'bold 16px system-ui, sans-serif';
  for (const [t, x, y] of labels) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, 260, 26); ctx.fillStyle = '#8cf'; ctx.fillText(t, x + 8, y + 19); }
  const blob = await new Promise(r => cnv.toBlob(r, 'image/png')); const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const b of buf) s += String.fromCharCode(b); return btoa(s);
}, b64);
fs.writeFileSync(path.join(OUT_DIR, 'grid.png'), Buffer.from(gridUrl, 'base64'));

const result = { startedAt: new Date().toISOString(), modes: MODES.map(m => ({ id: m[0], mode: m[1], overrides: m[2] })), diffs, perf, logs };
fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 1));
await page.close(); await helper.close(); await browser.close(); server.kill(); process.exit(0);
