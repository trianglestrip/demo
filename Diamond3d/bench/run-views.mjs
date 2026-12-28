/**
 * Multi-view effect capture for Diamond3d iterations.
 *
 * For every iteration (URL query variant) it captures 4 fixed camera views:
 *   default (initial camera) + Camera Views 1..3 from the GLB
 * and saves full-res 1280x800 PNGs + a 2x2 contact sheet, computes diamond-masked
 * visual stats per view and pixel diffs against v0 / previous iteration.
 *
 * Usage: node bench/run-views.mjs [--out=bench/out/effect]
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
const OUT_DIR = path.resolve(args.out || path.join(__dirname, 'out', 'effect'));
const PORT = Number(args.port || 5611);
const OUT_URL_BASE = '/' + path.relative(ROOT, OUT_DIR).replace(/\\/g, '/') + '/';
fs.mkdirSync(path.join(OUT_DIR, 'masks'), { recursive: true });

const ITERATIONS = [
  // 这些是 showcase 效果迭代记录（真实性模式默认开启后需显式 real=0）
  { id: 'v0', label: 'v0 基线', desc: 'showcase 基线（物理种类预设+美术补偿+性能优化；fx 全关）', query: '?real=0&fx=0' },
  { id: 'v1', label: 'v1 +弹射 8 次', desc: 'rayBounces 5 → 8（更多内部弹射，火彩/闪点更强）', query: '?real=0&fx=0&rays=8' },
  { id: 'v2', label: 'v2 +色散 ×1.25', desc: '在种类物理色散上再乘 1.25（± 色散分离更明显）', query: '?real=0&fx=0&rays=8&disp=1.25' },
  { id: 'v3', label: 'v3 +逐材质环境旋转差', desc: '每材质 envMapRotationOffset ∈ [-0.35, 0.35] rad（66 个材质打散反射高光分布）', query: '?real=0&fx=0&rays=8&disp=1.25&envSpread=0.7' },
  { id: 'v4', label: 'v4 +钻石星芒 glint（showcase 默认）', desc: 'CombinedPost 材质扩展 + GBuffer 钻石掩码 bit5：高光十字/斜向星芒（intensity 0.3 / threshold 3.0 / radius 64）', query: '?real=0' },
];
const VIEW_IDS = ['default', 'view1', 'view2', 'view3'];

function loadPlaywright() {
  const cands = [() => createRequire(import.meta.url)];
  try { const root = execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); cands.push(() => createRequire(path.join(root, 'noop.js')), () => createRequire(root + path.sep)); } catch {}
  for (const make of cands) { try { return make()('playwright'); } catch {} }
  throw new Error('playwright not found');
}
const { chromium } = loadPlaywright();
function findBrowser() {
  if (process.env.BENCH_BROWSER && fs.existsSync(process.env.BENCH_BROWSER)) return process.env.BENCH_BROWSER;
  for (const c of ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe']) if (fs.existsSync(c)) return c;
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

// ---------- mask generation (one page, all 4 views) ----------
async function generateMasks(browser, baseUrl) {
  const { context, page } = await newAppPage(browser, baseUrl + '?fx=0');
  await waitLoaded(page);
  await page.evaluate(() => {
    for (const sel of ['.tp-rotv', '#uiToggle', 'body > div:not([class]):not([id])']) for (const el of document.querySelectorAll(sel)) el.style.display = 'none';
  });
  for (let vi = 0; vi < VIEW_IDS.length; vi++) {
    const dataUrl = await page.evaluate((vi) => {
      const v = window.viewer; const camPlugin = v.getPluginByType('CameraViews'); const r = v.renderer; const gl = r.rendererObject.getContext();
      v.enabled = false;
      const def = camPlugin.getCurrentCameraView();
      const views = [def, ...(camPlugin.camViews || [])];
      camPlugin.setCurrentCameraView(views[vi]);
      v.scene.activeCamera.cameraObject.updateMatrixWorld(true);
      const savedEnabled = [];
      for (const p of r.passes) if (['progressive', 'taa', 'frameFade'].includes(p.passId)) { savedEnabled.push([p.passObject, p.passObject.enabled]); p.passObject.enabled = false; }
      const savedVis = [];
      v.scene.modelObject.traverse(o => { if (o.isMesh) { savedVis.push([o, o.visible]); if (!o.material?.isDiamondMaterial) o.visible = false; } });
      const oldBg = v.scene.backgroundColor ? v.scene.backgroundColor.clone() : null;
      const oldBg2 = v.scene.background;
      const ground = v.getPluginByType('Ground'); const groundEn = ground?.enabled;
      if (ground) ground.enabled = false;
      v.scene.background = null;
      if (v.scene.setBackgroundColor) v.scene.setBackgroundColor('#000000');
      r.reset(); r.render(true); gl.finish();
      const w = v.canvas.width, h = v.canvas.height;
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const mask = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < w * h; i++) {
        const on = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) > 6 ? 1 : 0;
        const y = (h - 1 - Math.floor(i / w)) * w + (i % w);
        mask[y * 4] = on * 255; mask[y * 4 + 1] = on * 255; mask[y * 4 + 2] = on * 255; mask[y * 4 + 3] = 255;
      }
      const cnv = document.createElement('canvas'); cnv.width = w; cnv.height = h;
      cnv.getContext('2d').putImageData(new ImageData(mask, w, h), 0, 0);
      for (const [o, vis] of savedVis) o.visible = vis;
      for (const [p, en] of savedEnabled) p.enabled = en;
      if (ground) ground.enabled = groundEn;
      v.scene.background = oldBg2;
      if (oldBg && v.scene.backgroundColor) v.scene.backgroundColor.copy(oldBg);
      camPlugin.setCurrentCameraView(def);
      return cnv.toDataURL('image/png');
    }, vi);
    fs.writeFileSync(path.join(OUT_DIR, 'masks', `${VIEW_IDS[vi]}.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log('mask saved:', VIEW_IDS[vi]);
  }
  await context.close();
}

// ---------- in-page helpers for capture ----------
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
      this.ready = true;
      return this.views.map(vw => vw.id);
    },
    renderLoop(frames = 32) {
      const r = window.viewer.renderer, gl = r.rendererObject.getContext();
      r.reset();
      for (let i = 0; i < frames; i++) { r.updateDirty(); if (!r.dirty) break; r.render(true); gl.finish(); }
    },
    captureView(viewId) {
      const v = window.viewer, r = v.renderer, gl = r.rendererObject.getContext();
      const entry = this.views.find(x => x.id === viewId);
      this.camPlugin.setCurrentCameraView(entry.view);
      v.scene.activeCamera.cameraObject.updateMatrixWorld(true);
      // flush temporal history + measured convergence (same as bench visual capture)
      this.renderLoop(32); this.renderLoop(32); this.renderLoop(32); this.renderLoop(32);
      const w = v.canvas.width, h = v.canvas.height;
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const stats = this.computeStats(px, w, h, this.masks[viewId]);
      return { stats, canvas: [w, h] };
    },
    computeStats(px, w, h, mask) {
      const n = w * h;
      const lum = new Float32Array(n);
      let sumAll = 0;
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const r = px[p] / 255, g = px[p + 1] / 255, b = px[p + 2] / 255;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b; lum[i] = l; sumAll += l;
      }
      let count = 0, lumSum = 0, b90 = 0, b95 = 0, b98 = 0, clip = 0, chromaSum = 0, chromaN = 0, satFire = 0, glints = 0, coloredGlints = 0, glintEnergy = 0, hfSum = 0, hfN = 0;
      const glintVals = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!mask || !mask[i]) continue;
          const l = lum[i], p = i * 4;
          const R = px[p] / 255, G = px[p + 1] / 255, B = px[p + 2] / 255;
          const mx = Math.max(R, G, B), mn = Math.min(R, G, B), ch = mx > 1e-4 ? (mx - mn) / mx : 0;
          count++; lumSum += l;
          if (l > 0.90) b90++; if (l > 0.95) b95++; if (l > 0.98) b98++;
          if (mx >= 0.999) clip++;
          if (mx > 0.35) { chromaSum += ch; chromaN++; }
          let mn3 = 1, mx3 = 0, sm = 0, isMax = true;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const j = (y + dy) * w + (x + dx); const val = lum[j]; sm += val; if (val < mn3) mn3 = val; if (val > mx3) mx3 = val; if ((dx || dy) && val > l) isMax = false;
          }
          const mean = sm / 9, hf = Math.abs(l - mean);
          if (mx > 0.55 && ch > 0.22 && (mx3 - mn3) > 0.15) satFire++;
          if (l > 0.3) { hfSum += hf; hfN++; }
          if (isMax && l >= 0.85 && mean < l - 0.10) { glints++; glintEnergy += (l - mean); if (ch > 0.18) coloredGlints++; }
          if (l > 0.8) glintVals.push(l);
        }
      }
      const dpx = Math.max(1, count);
      // bright-pixel area for halo/glow growth: mask pixels > 0.9 & >0.95 already b90/b95; also whole-image mean
      return {
        wholeMeanLum: +(sumAll / n).toFixed(4),
        diamondPx: count, coverPct: +((count / n) * 100).toFixed(2),
        meanLum: +(lumSum / dpx).toFixed(4),
        b90: +((b90 / dpx) * 100).toFixed(3), b95: +((b95 / dpx) * 100).toFixed(3), b98: +((b98 / dpx) * 100).toFixed(3),
        clipped: +((clip / dpx) * 100).toFixed(3),
        chromaMean: +(chromaSum / Math.max(1, chromaN)).toFixed(4),
        satFirePct: +((satFire / dpx) * 100).toFixed(3),
        glints, coloredGlints, glintEnergy: +glintEnergy.toFixed(1),
        hfEnergy: +((hfSum / Math.max(1, hfN)) * 1000).toFixed(3),
      };
    },
  };
}

// image diff helper page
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
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, 150, 24);
      ctx.fillStyle = '#8cf'; ctx.font = '14px system-ui, sans-serif'; ctx.fillText(labels[i], x + 8, y + 17);
    }
    const blob = await new Promise(r => cnv.toBlob(r, 'image/png'));
    const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const b of buf) s += String.fromCharCode(b); return btoa(s);
  }, [fileUrls, labels]);
  fs.writeFileSync(outFile, Buffer.from(dataUrl, 'base64'));
}

// ---------- main ----------
const { server, base } = await startServer(PORT);
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

if (!fs.existsSync(path.join(OUT_DIR, 'masks', 'default.png'))) await generateMasks(browser, base);
else console.log('masks exist, reuse');

const helperCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const helperPage = await helperCtx.newPage();
await helperPage.goto('http://127.0.0.1:' + PORT + '/Diamond3d/bench/out/effect/masks/default.png', { waitUntil: 'load' }).catch(() => {});

const maskUrls = Object.fromEntries(VIEW_IDS.map(id => [id, OUT_URL_BASE + `masks/${id}.png`]));
const results = { startedAt: new Date().toISOString(), outDir: OUT_DIR, views: VIEW_IDS, iterations: {}, diffs: {} };

for (const it of ITERATIONS) {
  const iterDir = path.join(OUT_DIR, it.id);
  fs.mkdirSync(iterDir, { recursive: true });
  const t0 = Date.now();
  const { context, page, logs } = await newAppPage(browser, base + it.query);
  await waitLoaded(page);
  await page.evaluate(installViewBench);
  await page.evaluate((maskUrls) => window.__vb.initMasks(maskUrls), maskUrls);
  const viewIds = await page.evaluate(() => window.__vb.setupViews());
  const rec = { id: it.id, label: it.label, desc: it.desc, query: it.query, views: {}, viewIds };
  for (const vid of viewIds) {
    const cap = await page.evaluate((vid) => window.__vb.captureView(vid), vid);
    const rel = `${it.id}/${vid}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, rel) });
    rec.views[vid] = { stats: cap.stats, screenshot: OUT_URL_BASE + rel };
  }
  // contact sheet 2x2 (default, view1 / view2, view3)
  const labels = viewIds.map(v => `${it.id} · ${v}`);
  await makeGrid(helperPage, viewIds.map(v => rec.views[v].screenshot), labels, path.join(iterDir, 'grid.png'));
  rec.grid = OUT_URL_BASE + `${it.id}/grid.png`;
  rec.loadMs = Date.now() - t0;
  rec.logs = logs.slice(0, 6);
  results.iterations[it.id] = rec;
  console.log(`[${it.id}] done in ${rec.loadMs}ms | stats(default)=${JSON.stringify(rec.views.default?.stats)}`);
  await context.close();
}

// diffs: each iteration vs v0 and vs previous, per view
const prevRef = {};
for (const it of ITERATIONS) {
  results.diffs[it.id] = {};
  for (const vid of VIEW_IDS) {
    const cur = results.iterations[it.id].views[vid]?.screenshot;
    if (!cur) continue;
    const d = {};
    if (it.id !== 'v0') {
      d.vsV0 = await diffImages(helperPage, results.iterations.v0.views[vid].screenshot, cur);
      const prevId = ITERATIONS[ITERATIONS.indexOf(it) - 1].id;
      d.vsPrev = await diffImages(helperPage, results.iterations[prevId].views[vid].screenshot, cur);
    }
    results.diffs[it.id][vid] = d;
  }
}

fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2));
console.log('results written:', path.join(OUT_DIR, 'results.json'));
await browser.close();
server.kill();
process.exit(0);
