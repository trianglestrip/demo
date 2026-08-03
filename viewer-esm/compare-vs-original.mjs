/**
 * compare-vs-original.mjs
 * 用 Playwright 打开原版 viewer (5588) 与 viewer-esm (5589)，
 * 同视口/同渲染条件下截图对比，输出像素差异百分比与 diff 图。
 * 用法: node compare-vs-original.mjs [--wait=20000] [--out=results/compare]
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CHROMIUM_PATH = 'C:\\Users\\Administrator\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe';
const LAUNCH_ARGS = [
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl',
  '--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu-sandbox',
];
const ORIG = 'http://localhost:5588/';
const ESM = 'http://localhost:5589/';
const VIEWPORT = { width: 1280, height: 720 };

function diag(...a) { process.stderr.write('[compare] ' + a.join(' ') + '\n'); }

const args = process.argv.slice(2);
const waitMs = Number((args.find(a => a.startsWith('--wait=')) || '').split('=')[1] || 20000);
const outOpt = args.find(a => a.startsWith('--out='));
const outDir = outOpt ? resolve(__dirname, outOpt.split('=')[1]) : resolve(__dirname, 'results', 'compare');

async function capture(browser, url, label) {
  const page = await browser.newPage();
  const errors = [];
  const logs = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text());
    logs.push(`[${m.type()}] ${m.text().substring(0, 200)}`);
  });
  await page.setViewportSize(VIEWPORT);
  await page.goto(url, { waitUntil: 'load', timeout: 30000 }).catch(e => errors.push('NAV: ' + e.message));
  await page.waitForTimeout(waitMs);
  // Wait for status to indicate viewer is ready (not "加载中"), up to waitMs more.
  try {
    await page.waitForFunction(() => {
      const st = document.getElementById('status');
      return !!st && !st.textContent.includes('加载中') && !!window.__viewer?.viewer;
    }, { timeout: Math.max(20000, waitMs) });
  } catch (e) {
    errors.push('WAIT_STATUS: ' + e.message);
  }
  await page.waitForTimeout(5000);

  const probe = await page.evaluate(() => {
    const v = window.viewer || window.__viewer;
    let viewer = v;
    if (v && v.viewer) viewer = v.viewer;
    const out = { hasViewer: !!viewer, hasScene: !!(viewer && viewer.scene), errors: [] };
    if (out.hasScene) {
      const cam = viewer.scene.activeCamera || viewer.scene.cameras?.main;
      if (cam) {
        const p = cam.position, q = cam.quaternion;
        out.camera = {
          position: p ? [p.x, p.y, p.z] : null,
          quaternion: q ? [q.x, q.y, q.z, q.w] : null,
          fov: cam.fov,
          aspect: cam.aspect,
          near: cam.near,
          far: cam.far,
          type: cam.type,
        };
      }
      const m = viewer.scene.modelObject;
      if (m) {
        out.model = { name: m.name, children: m.children?.length || 0 };
      }
      out.sceneName = viewer.scene.name || null;
    }
    const c = document.querySelector('canvas');
    if (c) {
      out.canvas = { width: c.width, height: c.height, cssW: c.clientWidth, cssH: c.clientHeight };
      try {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.canvas.width = c.width; ctx.canvas.height = c.height;
        ctx.drawImage(c, 0, 0);
        const d = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 3, 3).data;
        out.centerSample = Array.from(d.slice(0, 12));
        let sum = 0, nonBlack = 0, n = 0;
        const small = document.createElement('canvas');
        const sw = 64, sh = 36;
        small.width = sw; small.height = sh;
        const sctx = small.getContext('2d');
        sctx.drawImage(c, 0, 0, sw, sh);
        const sd = sctx.getImageData(0, 0, sw, sh).data;
        for (let i = 0; i < sd.length; i += 4) {
          sum += (sd[i] + sd[i + 1] + sd[i + 2]) / 3;
          if (sd[i] > 8 || sd[i + 1] > 8 || sd[i + 2] > 8) nonBlack++;
          n++;
        }
        out.avgLuma = +(sum / n).toFixed(2);
        out.nonBlackRatio = +(nonBlack / n).toFixed(3);
      } catch (e) {
        out.canvasError = e.message;
      }
    }
    const status = document.getElementById('status');
    out.status = status ? status.textContent : null;
    return out;
  });

  const box = await page.locator('#canvas').boundingBox();
  const shot = box ? { x: Math.floor(box.x), y: Math.floor(box.y), width: Math.floor(box.width), height: Math.floor(box.height) } : null;
  const png = shot ? resolve(outDir, `${label}.png`) : null;
  if (shot) {
    mkdirSync(outDir, { recursive: true });
    await page.screenshot({ path: png, clip: shot, timeout: 90000 });
  }
  writeFileSync(resolve(outDir, `${label}-probe.json`), JSON.stringify({ url, probe, errors, logs }, null, 2));
  return { probe, errors, logs, png };
}

function diffPng(aPath, bPath) {
  // 用 Node 实现最小 diff：两个 PNG 尺寸一致时比较字节级像素不可行（PNG 压缩）。
  // 交给浏览器做精确像素比较。
  return null;
}

async function compareInBrowser(aPath, bPath, outPath) {
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, headless: true, args: LAUNCH_ARGS });
  const page = await browser.newPage();
  const aB64 = readFileSync(aPath).toString('base64');
  const bB64 = readFileSync(bPath).toString('base64');
  const res = await page.evaluate(async ({ aB64, bB64 }) => {
    const load = (b64) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('img load failed'));
      img.src = 'data:image/png;base64,' + b64;
    });
    const imgA = await load(aB64);
    const imgB = await load(bB64);
    const w = Math.max(imgA.width, imgB.width), h = Math.max(imgA.height, imgB.height);
    const cA = document.createElement('canvas'); cA.width = w; cA.height = h;
    const xA = cA.getContext('2d'); xA.drawImage(imgA, 0, 0);
    const cB = document.createElement('canvas'); cB.width = w; cB.height = h;
    const xB = cB.getContext('2d'); xB.drawImage(imgB, 0, 0);
    const dA = xA.getImageData(0, 0, w, h).data;
    const dB = xB.getImageData(0, 0, w, h).data;
    const diffC = document.createElement('canvas'); diffC.width = w; diffC.height = h;
    const diffX = diffC.getContext('2d');
    const dd = diffX.createImageData(w, h);
    const THRESHOLD = 12;
    let different = 0;
    const hist = new Float64Array(256);
    let maxErr = 0;
    for (let i = 0; i < dA.length; i += 4) {
      const dr = Math.abs(dA[i] - dB[i]);
      const dg = Math.abs(dA[i + 1] - dB[i + 1]);
      const db = Math.abs(dA[i + 2] - dB[i + 2]);
      const err = Math.max(dr, dg, db);
      const lum = (dA[i] + dA[i + 1] + dA[i + 2]) / 3;
      hist[Math.round(lum)]++;
      if (err > maxErr) maxErr = err;
      if (err > THRESHOLD) {
        different++;
        dd.data[i] = 255; dd.data[i + 1] = 0; dd.data[i + 2] = 255; dd.data[i + 3] = 255;
      } else {
        dd.data[i] = dA[i]; dd.data[i + 1] = dA[i + 1]; dd.data[i + 2] = dA[i + 2]; dd.data[i + 3] = 255;
      }
    }
    diffX.putImageData(dd, 0, 0);
    return {
      w, h, different,
      diffPercent: +((different / (w * h)) * 100).toFixed(3),
      maxErr,
      diffDataURL: diffC.toDataURL('image/png'),
    };
  }, { aB64, bB64 });
  writeFileSync(outPath, Buffer.from(res.diffDataURL.split(',')[1], 'base64'));
  await browser.close();
  return res;
}

(async () => {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, headless: true, args: LAUNCH_ARGS });
  diag('capturing ORIG', ORIG);
  const orig = await capture(browser, ORIG, 'orig');
  diag('capturing ESM', ESM);
  const esm = await capture(browser, ESM, 'esm');
  await browser.close();

  const summary = { waitMs, orig: orig.probe, esm: esm.probe, origErrors: orig.errors, esmErrors: esm.errors };

  if (orig.png && esm.png) {
    const res = await compareInBrowser(orig.png, esm.png, resolve(outDir, 'diff.png'));
    summary.diff = res;
    diag(`diff percent: ${res.diffPercent}% (${res.different}/${res.w * res.h}) maxErr=${res.maxErr}`);
  } else {
    diag('SKIP pixel diff: missing screenshot');
  }
  writeFileSync(resolve(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  diag('done, out=', outDir);
})().catch(e => { console.error(e); process.exit(1); });
