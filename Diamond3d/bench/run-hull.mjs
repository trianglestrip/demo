/**
 * Centre-stone convex-hull facet tracer A/B: same page, same lighting, toggles
 * window.__sparkleHull.setEnabled(true/false) (uHullOn uniform) and captures:
 *   bench/out/hull/{on,off,-center,grid}.png + results.json
 * Includes centre-crop stats, on/off pixel diff and same-page alternating frame timing.
 * Usage: node bench/run-hull.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIAMOND_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(__dirname, 'out', 'hull');
const PORT = 5618;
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
page.on('console', m => { const t = m.text(); if (/error|GLSL|shader|invalid|sparkle-hull/i.test(t) && !/SSR|favicon/.test(t)) logs.push(m.type() + ': ' + t.slice(0, 400)); });
page.on('pageerror', e => logs.push('pageerror: ' + String(e).slice(0, 300)));
await page.goto(base, { waitUntil: 'load', timeout: 60000 });
await page.evaluate(async () => {
  const t0 = performance.now();
  while (performance.now() - t0 < 30000) {
    const v = window.viewer;
    if (v && v.scene?.modelObject?.children?.length > 0 && v.getPluginByType('Diamond')?.getAllCacheMaps().length > 0 && v.getPluginByType('Progressive')) { await new Promise(r => setTimeout(r, 900)); break; }
    await new Promise(r => setTimeout(r, 100));
  }
  for (const sel of ['.tp-rotv', '#uiToggle', 'body > div:not([class]):not([id])']) for (const el of document.querySelectorAll(sel)) el.style.display = 'none';
  const v = window.viewer; v.enabled = false;
  const r = v.renderer, gl = r.rendererObject.getContext();
  window.__conv = () => { for (let k = 0; k < 4; k++) { r.reset(); for (let i = 0; i < 32; i++) { r.updateDirty(); if (!r.dirty) break; r.render(true); gl.finish(); } } };
  window.__loop = () => { r.reset(); const ts = []; for (let i = 0; i < 32; i++) { r.updateDirty(); if (!r.dirty) break; const t0 = performance.now(); r.render(true); gl.finish(); ts.push(performance.now() - t0); } ts.sort((a, b) => a - b); return ts[16]; };
  // wait for hull shader compile
  window.__conv();
});
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  window.__conv();
  const h = window.__sparkleHull;
  return { hull: h ? h.stats : null, shaderOk: !!window.__sparkleHullShaderOk };
});
console.log('hull info:', JSON.stringify(info));

// capture ON / OFF (same page)
const CLIPS = {
  center: { x: 640, y: 150, width: 560, height: 420 },
  close: { x: 720, y: 200, width: 380, height: 280 },
};
await page.evaluate(() => { window.__sparkleHull.setEnabled(true); window.__conv(); });
await page.screenshot({ path: path.join(OUT_DIR, 'on.png') });
for (const [n, clip] of Object.entries(CLIPS)) await page.screenshot({ path: path.join(OUT_DIR, `on-${n}.png`), clip });
await page.evaluate(() => { window.__sparkleHull.setEnabled(false); window.__conv(); });
await page.screenshot({ path: path.join(OUT_DIR, 'off.png') });
for (const [n, clip] of Object.entries(CLIPS)) await page.screenshot({ path: path.join(OUT_DIR, `off-${n}.png`), clip });

// perf A/B same page (alternating, 3 cycles)
const perf = await page.evaluate(() => {
  const set = (v) => { window.__sparkleHull.setEnabled(v); };
  set(true); window.__conv(); window.__loop();
  set(false); window.__conv(); window.__loop();
  const acc = { on: [], off: [] };
  for (let c = 0; c < 3; c++) for (const [k, v] of [['on', true], ['off', false]]) { set(v); acc[k].push(+window.__loop().toFixed(2)); }
  const med = (a) => a.slice().sort((x, y) => x - y)[1];
  const mOn = med(acc.on), mOff = med(acc.off);
  return { on: acc.on, off: acc.off, medOn: mOn, medOff: mOff, deltaMs: +(mOn - mOff).toFixed(2), ratio: +(mOn / mOff).toFixed(3) };
});
console.log('perf:', JSON.stringify(perf));

// metrics + diff + grid via helper page
const helper = await browser.newPage({ viewport: { width: 800, height: 600 } });
await helper.goto(base, { waitUntil: 'domcontentloaded' }).catch(() => {});
const b64 = Object.fromEntries(['on', 'off', 'on-center', 'off-center'].map((k) => [k, fs.readFileSync(path.join(OUT_DIR, `${k}.png`)).toString('base64')]));
const analysis = await helper.evaluate(async ([b64]) => {
  const load = async (s) => { const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(bmp.width, bmp.height); const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0); return { d: ctx.getImageData(0, 0, bmp.width, bmp.height).data, w: bmp.width, h: bmp.height }; };
  const on = await load(b64.on), off = await load(b64.off);
  const lum = (d, p) => 0.2126 * d[p] / 255 + 0.7152 * d[p + 1] / 255 + 0.0722 * d[p + 2] / 255;
  // centre stone box (matches CLIPS.center)
  const box = { x0: 640, y0: 150, x1: 1200, y1: 570 };
  const stats = (img) => {
    let n = 0, sumL = 0, chromaSum = 0, chromaN = 0, clip = 0, whiteish = 0, satFire = 0;
    const { d, w } = img;
    for (let y = box.y0; y < box.y1; y++) for (let x = box.x0; x < box.x1; x++) {
      const i = y * w + x, p = i * 4;
      const R = d[p] / 255, G = d[p + 1] / 255, B = d[p + 2] / 255, L = lum(d, p);
      const mx = Math.max(R, G, B), mn = Math.min(R, G, B), ch = mx > 1e-4 ? (mx - mn) / mx : 0;
      n++; sumL += L; if (mx >= 0.999) clip++;
      if (mx > 0.35) { chromaSum += ch; chromaN++; }
      if (L > 0.72 && ch < 0.18) whiteish++;
      if (mx > 0.55 && ch > 0.22) {
        let mn3 = 1, mx3 = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = lum(d, ((y + dy) * w + (x + dx)) * 4); if (v < mn3) mn3 = v; if (v > mx3) mx3 = v; }
        if (mx3 - mn3 > 0.15) satFire++;
      }
    }
    return { meanLum: +(sumL / n).toFixed(4), chromaMean: +(chromaSum / Math.max(1, chromaN)).toFixed(4), satFirePct: +(100 * satFire / n).toFixed(3), clipped: +(100 * clip / n).toFixed(3), whiteishPct: +(100 * whiteish / n).toFixed(3) };
  };
  const diff = (A, B) => {
    let sum = 0, n = 0, n4 = 0, n16 = 0, n40 = 0;
    for (let y = box.y0; y < box.y1; y++) for (let x = box.x0; x < box.x1; x++) {
      const p = (y * A.w + x) * 4;
      const dr = Math.abs(A.d[p] - B.d[p]), dg = Math.abs(A.d[p + 1] - B.d[p + 1]), db = Math.abs(A.d[p + 2] - B.d[p + 2]);
      const m = Math.max(dr, dg, db); sum += (dr + dg + db) / 3; n++; if (m > 4) n4++; if (m > 16) n16++; if (m > 40) n40++;
    }
    return { meanAbs: +(sum / n).toFixed(3), pct4: +(100 * n4 / n).toFixed(2), pct16: +(100 * n16 / n).toFixed(2), pct40: +(100 * n40 / n).toFixed(2) };
  };
  // grid: on | off / |on-off| x8 | on-center crop
  const W = 1280, H = 800, cw = 640, ch = 400;
  const cnv = document.createElement('canvas'); cnv.width = W; cnv.height = H; const ctx = cnv.getContext('2d');
  const onBmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64.on)).blob());
  const offBmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64.off)).blob());
  const onC = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64['on-center'])).blob());
  ctx.drawImage(onBmp, 0, 0, cw, ch); ctx.drawImage(offBmp, cw, 0, cw, ch);
  // heat diff of full image x8
  const hc = new OffscreenCanvas(1280, 800); const hctx = hc.getContext('2d'); const hd = hctx.createImageData(1280, 800);
  for (let i = 0; i < 1280 * 800 * 4; i += 4) {
    const d = Math.max(Math.abs(on.d[i] - off.d[i]), Math.abs(on.d[i + 1] - off.d[i + 1]), Math.abs(on.d[i + 2] - off.d[i + 2]));
    const v = Math.min(255, d * 8);
    hd.data[i] = v; hd.data[i + 1] = 255 - v; hd.data[i + 2] = 80; hd.data[i + 3] = 255;
  }
  hctx.putImageData(hd, 0, 0); ctx.drawImage(hc, 0, ch, cw, ch);
  ctx.drawImage(onC, cw, ch + (ch - onC.height * (cw / onC.width)) / 2, cw, onC.height * (cw / onC.width));
  const labels = [['hull ON (centre stone convex-hull tracer)', 0, 0], ['hull OFF (512 normal/distance cubemap)', cw, 0], ['|ON - OFF| x8 (full frame)', 0, ch], ['ON centre-stone crop', cw, ch]];
  ctx.font = 'bold 16px system-ui, sans-serif';
  for (const [t, x, y] of labels) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, Math.min(cw, t.length * 9.5 + 16), 26); ctx.fillStyle = '#8cf'; ctx.fillText(t, x + 8, y + 19); }
  const blob = await new Promise((r) => cnv.toBlob(r, 'image/png')); const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const b of buf) s += String.fromCharCode(b);
  return { on: stats(on), off: stats(off), diff: diff(on, off), grid: btoa(s) };
}, [b64]);
fs.writeFileSync(path.join(OUT_DIR, 'grid.png'), Buffer.from(analysis.grid, 'base64'));
const result = { startedAt: new Date().toISOString(), info, perf, centreStats: { on: analysis.on, off: analysis.off }, diffOnOff: analysis.diff, logs };
fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ centreStats: result.centreStats, diffOnOff: result.diffOnOff }, null, 1));
await page.close(); await helper.close(); await browser.close(); server.kill(); process.exit(0);
