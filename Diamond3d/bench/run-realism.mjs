/**
 * Realism evaluation capture: showcase default vs realistic mode (?real=1), 4 fixed views.
 * Saves full-res screenshots + 2x2 grids + per-view diamond-mask stats + diffs + crops.
 * Usage: node bench/run-realism.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIAMOND_DIR = path.resolve(__dirname, '..');
const ROOT = path.resolve(DIAMOND_DIR, '..');
const OUT_DIR = path.resolve(path.join(__dirname, 'out', 'realism'));
const PORT = 5619;
const OUT_URL_BASE = '/' + path.relative(ROOT, OUT_DIR).replace(/\\/g, '/') + '/';
const MASK_URL_BASE = '/Diamond3d/bench/out/effect/masks/';
const VIEW_IDS = ['default', 'view1', 'view2', 'view3'];
const MODES = [
  { id: 'showcase', label: 'showcase（?real=0）', query: '?real=0', desc: '美术增强：Abbe 预设×1.25 色散、showcase 色彩、星芒、boost/reflectivity 原值、8 弹射' },
  { id: 'real_prev', label: '上一版默认（?real=1&realDisp=1.72&hull=0）', query: '?real=1&realDisp=1.72&hull=0', desc: '修复泛白后的上一版默认：±0.022（B–G 全跨度半值，对 C/d/F 过色散约 1.7×）+ 512 法线图近似 + 出口三通道色散' },
  { id: 'real_abbe', label: 'Abbe 物理色散（?real=1&hull=0）', query: '?real=1&hull=0', desc: 'KHR/OpenPBR Abbe → F–C 半跨度：钻石 ±0.0128 (Vd 55.3)，C/d/F 656/588/486nm；仍用 cubemap 切面近似' },
  { id: 'real', label: 'realistic 新默认（?real=1：Abbe + 主石凸包）', query: '?real=1', desc: 'Abbe 物理色散 + 主石凸包 89 切面精确求交 + 保留美术体色/boost/吸收 + 坦桑多色性 + 物理反射率 + 关闭星芒 + 8 弹射' },
  { id: 'real_full', label: '全路径 + 凸包（?real=1&realPath=1）', query: '?real=1&realPath=1', desc: '全路径 R/G/B 独立弹射 + 双折射 + 主石凸包：最大火彩（opt-in）' },
];
fs.mkdirSync(OUT_DIR, { recursive: true });
const CROPS = {
  blue: { x: 300, y: 10, width: 420, height: 260 },
  red: { x: 720, y: 130, width: 400, height: 340 },
  green: { x: 330, y: 170, width: 300, height: 230 },
};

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
async function newAppPage(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const logs = [];
  page.on('console', m => { const t = m.text(); if (/error|GLSL|shader|invalid/i.test(t) && !/SSR|favicon/.test(t)) logs.push(m.type() + ': ' + t.slice(0, 240)); });
  page.on('pageerror', e => logs.push('pageerror: ' + String(e).slice(0, 300)));
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.viewer && window.viewer.scene && window.viewer.scene.modelObject && window.viewer.scene.modelObject.children.length > 0, { timeout: 60000 });
  return { context, page, logs };
}
async function waitLoaded(page) {
  return page.evaluate(async () => {
    const t0 = performance.now();
    while (performance.now() - t0 < 30000) {
      const v = window.viewer;
      if (v && v.scene?.modelObject?.children?.length > 0 && v.getPluginByType('Diamond') && v.getPluginByType('Diamond').getAllCacheMaps().length > 0 && v.getPluginByType('Progressive')) {
        await new Promise(r => setTimeout(r, 800));
        return true;
      }
      await new Promise(r => setTimeout(r, 100));
    }
    return false;
  });
}
function installViewBench() {
  for (const sel of ['.tp-rotv', '#uiToggle', 'body > div:not([class]):not([id])']) for (const el of document.querySelectorAll(sel)) el.style.display = 'none';
  window.__vb = {
    masks: {},
    async initMasks(maskUrls) {
      for (const [id, url] of Object.entries(maskUrls)) {
        const bmp = await createImageBitmap(await (await fetch(url)).blob());
        const w = bmp.width, h = bmp.height;
        const c = new OffscreenCanvas(w, h); const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0);
        const d = ctx.getImageData(0, 0, w, h).data;
        const m = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[(h - 1 - y) * w + x] = d[(y * w + x) * 4] > 127 ? 1 : 0;
        this.masks[id] = m;
      }
    },
    setupViews() {
      const v = window.viewer; v.enabled = false;
      const camPlugin = v.getPluginByType('CameraViews');
      const def = camPlugin.getCurrentCameraView();
      this.camPlugin = camPlugin;
      this.views = [{ id: 'default', view: def }];
      (camPlugin.camViews || []).forEach((vw, i) => this.views.push({ id: 'view' + (i + 1), view: vw }));
      return this.views.map(vw => vw.id);
    },
    renderLoop(frames = 32) {
      const r = window.viewer.renderer, gl = r.rendererObject.getContext();
      r.reset();
      for (let i = 0; i < frames; i++) { r.updateDirty(); if (!r.dirty) break; r.render(true); gl.finish(); }
    },
    captureView(viewId) {
      const v = window.viewer, r = v.renderer, gl = r.rendererObject.getContext();
      this.camPlugin.setCurrentCameraView(this.views.find(x => x.id === viewId).view);
      v.scene.activeCamera.cameraObject.updateMatrixWorld(true);
      this.renderLoop(32); this.renderLoop(32); this.renderLoop(32); this.renderLoop(32);
      const w = v.canvas.width, h = v.canvas.height;
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return { stats: this.computeStats(px, w, h, this.masks[viewId]) };
    },
    computeStats(px, w, h, mask) {
      const n = w * h; const lum = new Float32Array(n); let sumAll = 0;
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const r = px[p] / 255, g = px[p + 1] / 255, b = px[p + 2] / 255;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b; lum[i] = l; sumAll += l;
      }
      let count = 0, lumSum = 0, b90 = 0, b95 = 0, b98 = 0, clip = 0, chromaSum = 0, chromaN = 0, satFire = 0, glints = 0, coloredGlints = 0, glintEnergy = 0, hfSum = 0, hfN = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x; if (!mask || !mask[i]) continue;
        const l = lum[i], p = i * 4;
        const R = px[p] / 255, G = px[p + 1] / 255, B = px[p + 2] / 255;
        const mx = Math.max(R, G, B), mn = Math.min(R, G, B), ch = mx > 1e-4 ? (mx - mn) / mx : 0;
        count++; lumSum += l;
        if (l > 0.90) b90++; if (l > 0.95) b95++; if (l > 0.98) b98++; if (mx >= 0.999) clip++;
        if (mx > 0.35) { chromaSum += ch; chromaN++; }
        let mn3 = 1, mx3 = 0, sm = 0, isMax = true;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const j = (y + dy) * w + (x + dx); const val = lum[j]; sm += val; if (val < mn3) mn3 = val; if (val > mx3) mx3 = val; if ((dx || dy) && val > l) isMax = false;
        }
        const mean = sm / 9, hf = Math.abs(l - mean);
        if (mx > 0.55 && ch > 0.22 && (mx3 - mn3) > 0.15) satFire++;
        if (l > 0.3) { hfSum += hf; hfN++; }
        if (isMax && l >= 0.85 && mean < l - 0.10) { glints++; glintEnergy += (l - mean); if (ch > 0.18) coloredGlints++; }
      }
      const dpx = Math.max(1, count);
      return {
        wholeMeanLum: +(sumAll / n).toFixed(4), diamondPx: count, coverPct: +((count / n) * 100).toFixed(2),
        meanLum: +(lumSum / dpx).toFixed(4), b90: +((b90 / dpx) * 100).toFixed(3), b95: +((b95 / dpx) * 100).toFixed(3), b98: +((b98 / dpx) * 100).toFixed(3),
        clipped: +((clip / dpx) * 100).toFixed(3), chromaMean: +(chromaSum / Math.max(1, chromaN)).toFixed(4), satFirePct: +((satFire / dpx) * 100).toFixed(3),
        glints, coloredGlints, glintEnergy: +glintEnergy.toFixed(1), hfEnergy: +((hfSum / Math.max(1, hfN)) * 1000).toFixed(3),
      };
    },
  };
}
async function diffImages(helperPage, urlA, urlB) {
  return helperPage.evaluate(async ([a, b]) => {
    const load = async (u) => { const bmp = await createImageBitmap(await (await fetch(u)).blob()); const c = new OffscreenCanvas(bmp.width, bmp.height); const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0); return ctx.getImageData(0, 0, bmp.width, bmp.height).data; };
    const A = await load(a), B = await load(b); const n = A.length / 4;
    let sum = 0, n4 = 0, n16 = 0, n40 = 0;
    for (let i = 0; i < A.length; i += 4) {
      const dr = Math.abs(A[i] - B[i]), dg = Math.abs(A[i + 1] - B[i + 1]), db = Math.abs(A[i + 2] - B[i + 2]);
      const m = Math.max(dr, dg, db); sum += (dr + dg + db) / 3; if (m > 4) n4++; if (m > 16) n16++; if (m > 40) n40++;
    }
    return { meanAbs: +(sum / n).toFixed(3), pct4: +((n4 / n) * 100).toFixed(2), pct16: +((n16 / n) * 100).toFixed(2), pct40: +((n40 / n) * 100).toFixed(2) };
  }, [urlA, urlB]);
}
async function makeGrid(helperPage, fileUrls, labels, outFile) {
  const dataUrl = await helperPage.evaluate(async ([urls, labels]) => {
    const W = 1280, H = 800, cw = 640, ch = 400;
    const cnv = document.createElement('canvas'); cnv.width = W; cnv.height = H; const ctx = cnv.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < urls.length; i++) {
      const bmp = await createImageBitmap(await (await fetch(urls[i])).blob());
      const x = (i % 2) * cw, y = Math.floor(i / 2) * ch;
      ctx.drawImage(bmp, 0, 0, bmp.width, bmp.height, x, y, cw, ch);
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, 190, 24);
      ctx.fillStyle = '#8cf'; ctx.font = '14px system-ui, sans-serif'; ctx.fillText(labels[i], x + 8, y + 17);
    }
    const blob = await new Promise(r => cnv.toBlob(r, 'image/png'));
    const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const b of buf) s += String.fromCharCode(b); return btoa(s);
  }, [fileUrls, labels]);
  fs.writeFileSync(outFile, Buffer.from(dataUrl, 'base64'));
}

const { server, base } = await startServer(PORT);
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const helperCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const helperPage = await helperCtx.newPage();
await helperPage.goto('http://127.0.0.1:' + PORT + MASK_URL_BASE + 'default.png', { waitUntil: 'load' }).catch(() => {});
const maskUrls = Object.fromEntries(VIEW_IDS.map(id => [id, MASK_URL_BASE + id + '.png']));
const results = { startedAt: new Date().toISOString(), views: VIEW_IDS, modes: {}, diffs: {} };

for (const mode of MODES) {
  const dir = path.join(OUT_DIR, mode.id); fs.mkdirSync(dir, { recursive: true });
  const { context, page, logs } = await newAppPage(browser, base + mode.query);
  await waitLoaded(page);
  await page.evaluate(installViewBench);
  await page.evaluate((maskUrls) => window.__vb.initMasks(maskUrls), maskUrls);
  const viewIds = await page.evaluate(() => window.__vb.setupViews());
  const rec = { id: mode.id, label: mode.label, desc: mode.desc, query: mode.query, views: {} };
  for (const vid of viewIds) {
    const cap = await page.evaluate((vid) => window.__vb.captureView(vid), vid);
    const rel = `${mode.id}/${vid}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, rel) });
    rec.views[vid] = { stats: cap.stats, screenshot: OUT_URL_BASE + rel };
    if (vid === 'default') {
      for (const [cname, clip] of Object.entries(CROPS)) {
        await page.screenshot({ path: path.join(dir, `crop-${cname}.png`), clip });
      }
    }
  }
  await makeGrid(helperPage, viewIds.map(v => rec.views[v].screenshot), viewIds.map(v => `${mode.id} · ${v}`), path.join(dir, 'grid.png'));
  rec.grid = OUT_URL_BASE + `${mode.id}/grid.png`;
  rec.logs = logs.slice(0, 6);
  results.modes[mode.id] = rec;
  console.log(`[${mode.id}] default stats:`, JSON.stringify(rec.views.default.stats));
  await context.close();
}
for (const mode of MODES) {
  if (mode.id === 'showcase') continue;
  results.diffs[mode.id] = {};
  for (const vid of VIEW_IDS) {
    results.diffs[mode.id][vid] = await diffImages(helperPage, results.modes.showcase.views[vid].screenshot, results.modes[mode.id].views[vid].screenshot);
  }
  const avg = (k) => +(VIEW_IDS.reduce((a, v) => a + results.diffs[mode.id][v][k], 0) / VIEW_IDS.length).toFixed(3);
  results.diffs[mode.id].avg = { meanAbs: avg('meanAbs'), pct4: avg('pct4'), pct16: avg('pct16'), pct40: avg('pct40') };
}
fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2));
console.log('results written:', path.join(OUT_DIR, 'results.json'));
await browser.close(); server.kill(); process.exit(0);
