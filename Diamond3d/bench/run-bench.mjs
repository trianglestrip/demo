/**
 * Diamond3d sparkle benchmark harness
 *
 * Usage:
 *   node bench/run-bench.mjs --stage=before
 *   node bench/run-bench.mjs --stage=after --ref-url=/Diamond3d/bench/out/before/baseline.png
 *
 * Options:
 *   --stage=<name>        output sub dir under bench/out/<name> (default: before)
 *   --variants=a,b        only run listed variant ids (default: all)
 *   --ref-url=<url path>  baseline screenshot (served via local server) used for visual diff
 *   --rounds=<n>          measured 32-frame rounds per variant (default: 2)
 *   --port=<n>            local server port (default: 5599)
 *
 * Requirements: global or local `playwright`; Chrome or Edge installed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIAMOND_DIR = path.resolve(__dirname, '..');
const ROOT = path.resolve(DIAMOND_DIR, '..');

// ---------- args ----------
const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = /^--([^=]+)=(.*)$/.exec(a);
  return m ? [m[1], m[2]] : [a.replace(/^--/, ''), true];
}));
const STAGE = args.stage || 'before';
const OUT_DIR = path.resolve(args.out || path.join(__dirname, 'out', STAGE));
const OUT_URL_BASE = '/' + path.relative(ROOT, OUT_DIR).replace(/\\/g, '/') + '/';
const PORT = Number(args.port || 5599);
const ROUNDS = Number(args.rounds || 2);
const PERF_CYCLES = Number(args.cycles || 3);
const ONLY = args.variants ? String(args.variants).split(',').map(s => s.trim()).filter(Boolean) : null;
const REF_URL = args['ref-url'] || (OUT_URL_BASE + 'baseline.png');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------- playwright ----------
function loadPlaywright() {
  const candidates = [];
  candidates.push(() => createRequire(import.meta.url));
  try {
    const root = execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    candidates.push(() => createRequire(path.join(root, 'noop.js')));
    candidates.push(() => createRequire(root + path.sep));
  } catch { /* ignore */ }
  for (const make of candidates) {
    try { return make()('playwright'); } catch { /* try next */ }
  }
  throw new Error('playwright not found (npm i -g playwright)');
}
const { chromium } = loadPlaywright();

function findBrowser() {
  if (process.env.BENCH_BROWSER && fs.existsSync(process.env.BENCH_BROWSER)) return process.env.BENCH_BROWSER;
  const cands = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ];
  for (const c of cands) if (fs.existsSync(c)) return c;
  return undefined; // let playwright try bundled chromium
}

// ---------- variants ----------
const VARIANTS = [
  { id: 'baseline', desc: 'current app as-is', cfg: {} },
  { id: 'param_dispersion_x2', desc: 'all gem dispersion x2 (fire strength)', cfg: { dispScale: 2 } },
  { id: 'param_envIntensity_x1.2', desc: 'all diamond envMapIntensity x1.2', cfg: { envIntensityScale: 1.2 } },
  { id: 'param_rayBounces_3', desc: 'rayBounces 5 -> 3', cfg: { rayBounces: 3 } },
  { id: 'param_rayBounces_8', desc: 'rayBounces 5 -> 8', cfg: { rayBounces: 8 } },
  { id: 'param_bloom_threshold_1.5', desc: 'Bloom threshold 2.0 -> 1.5', cfg: { bloomThreshold: 1.5 } },
  { id: 'param_bloom_intensity_0.8', desc: 'Bloom intensity 0.5 -> 0.8', cfg: { bloomIntensity: 0.8 } },
  { id: 'param_capture_256', desc: 'normal capture cubemaps 512 -> 256', cfg: { captureRes: 256 } },
  { id: 'param_capture_128', desc: 'normal capture cubemaps 512 -> 128', cfg: { captureRes: 128 } },
  { id: 'fix_f0_disp', desc: 'shader fix: f0 from refractiveIndex + dispersion R/B swap', cfg: { polish: { f0: true, dispSwap: true } } },
  { id: 'fix_boost', desc: 'shader fix: boostFactors not compounded per bounce', cfg: { polish: { boostFix: true } } },
  { id: 'fix_all', desc: 'all shader fixes combined', cfg: { polish: { f0: true, dispSwap: true, boostFix: true } } },
  { id: 'candidate', desc: 'f0+dispSwap+boostFix + dispersion x2 + capture 256', cfg: { polish: { f0: true, dispSwap: true, boostFix: true }, captureRes: 256, dispScale: 2 } },
  { id: 'sparkle_off', desc: 'after-stage sanity: production polish disabled via ?sparkle=0', urlQuery: '?sparkle=0', cfg: {} },
  { id: 'species_off', desc: 'after-stage control: physical species presets off (?species=0&splitPink=0), shader fixes only', urlQuery: '?species=0&splitPink=0', cfg: {} },
  { id: 'species_nocomp', desc: 'after-stage control: species presets without reflectivity/absorption art compensation', urlQuery: '?reflMatch=0&absComp=0', cfg: {} },
  { id: 'perf_toggle', desc: 'perf A/B: start with ?perf=0, then runtime apply cross-parent instancing + static merge', urlQuery: '?perf=0', cfg: { perf: true } },
];

// ---------- in-page function: install helpers ----------
function installBench(maskUrl) {
  for (const sel of ['.tp-rotv', '#uiToggle', 'body > div:not([class]):not([id])']) {
    for (const el of document.querySelectorAll(sel)) el.style.display = 'none';
  }
  const B = {
    mask: null, lastPx: null, lastBakeMs: null, lastShaderChanged: null,
    async init(maskUrl) {
      try {
        const res = await fetch(maskUrl);
        if (res.ok) {
          const bmp = await createImageBitmap(await res.blob());
          const c = new OffscreenCanvas(bmp.width, bmp.height);
          const ctx = c.getContext('2d');
          ctx.drawImage(bmp, 0, 0);
          const d = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
          const w = bmp.width, h = bmp.height;
          const m = new Uint8Array(w * h);
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            // flip to bottom-up (matches gl.readPixels)
            m[(h - 1 - y) * w + x] = d[(y * w + x) * 4] > 127 ? 1 : 0;
          }
          this.mask = m;
        }
      } catch (e) { console.warn('bench mask load failed', e); }
    },
    async waitLoaded(timeout = 30000) {
      const t0 = performance.now();
      while (performance.now() - t0 < timeout) {
        const v = window.viewer;
        if (v && v.scene?.modelObject?.children?.length > 0 && v.getPluginByType('Diamond') &&
            v.getPluginByType('Diamond').getAllCacheMaps().length > 0 && v.getPluginByType('Progressive')) {
          await new Promise(r => setTimeout(r, 800));
          return true;
        }
        await new Promise(r => setTimeout(r, 100));
      }
      return false;
    },
    async waitConverged(timeout = 15000) {
      const v = window.viewer, p = v.getPluginByType('Progressive');
      const t0 = performance.now();
      while (performance.now() - t0 < timeout) {
        if (p.isConverged(true) && !v.renderer.dirty) return true;
        await new Promise(r => setTimeout(r, 80));
      }
      return false;
    },
    _bakeCapture(res, precision = 'medium') {
      const v = window.viewer, dp = v.getPluginByType('Diamond');
      const seen = new Set();
      const t0 = performance.now();
      v.scene.modelObject.traverse(o => {
        if (o.isMesh && o.material?.isDiamondMaterial && !seen.has(o.geometry.uuid)) {
          seen.add(o.geometry.uuid);
          dp.unprepareDiamondMesh(o);
          dp.prepareDiamondMesh(o, { normalMapRes: res, normalMapPrecision: precision });
        }
      });
      return +(performance.now() - t0).toFixed(1);
    },
    applyConfig(cfg) {
      const v = window.viewer;
      const mats = v.getManager().materials.getMaterialsOfType('dmat');
      this.lastBakeMs = null;
      this.lastShaderChanged = null;
      this._orig = { mats: [], bloom: null, captureRes: null, polishKey: null, perfApplied: false };
      for (const m of mats) {
        this._orig.mats.push([m, m.dispersion, m.envMapIntensity, m.rayBounces]);
        if (cfg.dispScale) m.dispersion = +(m.dispersion * cfg.dispScale).toFixed(5);
        if (cfg.envIntensityScale) m.envMapIntensity = +(m.envMapIntensity * cfg.envIntensityScale).toFixed(4);
        if (cfg.rayBounces !== undefined) m.rayBounces = cfg.rayBounces;
      }
      if (cfg.bloomThreshold !== undefined || cfg.bloomIntensity !== undefined || cfg.bloomIterations !== undefined || cfg.bloomRadius !== undefined) {
        const bp = v.getPluginByType('Bloom').pass.passObject;
        this._orig.bloom = { threshold: bp.threshold, intensity: bp.intensity, bloomIterations: bp.bloomIterations, radius: bp.radius };
        if (cfg.bloomThreshold !== undefined) bp.threshold = cfg.bloomThreshold;
        if (cfg.bloomIntensity !== undefined) bp.intensity = cfg.bloomIntensity;
        if (cfg.bloomIterations !== undefined) bp.bloomIterations = cfg.bloomIterations;
        if (cfg.bloomRadius !== undefined) bp.radius = cfg.bloomRadius;
        if (bp._thresholdsUpdated) bp._thresholdsUpdated();
        if (bp._updateWeights) bp._updateWeights();
        if (bp.uiConfig && bp.uiConfig.uiRefresh) bp.uiConfig.uiRefresh();
      }
      if (cfg.captureRes) {
        const maps = v.getPluginByType('Diamond').getAllCacheMaps();
        this._orig.captureRes = maps[0]?.width || 512;
        this.lastBakeMs = this._bakeCapture(cfg.captureRes, cfg.capturePrecision || 'medium');
      }
      if (cfg.polish) {
        const p = cfg.polish;
        const key = `bench-polish-${!!p.f0}-${!!p.dispSwap}-${!!p.boostFix}`;
        this._orig.polishKey = key;
        const ext = {
          uuid: key,
          isCompatible: (m) => m.isDiamondMaterial,
          customCacheKey: key,
          shaderExtender(shader) {
            const before = shader.fragmentShader;
            if (p.f0) {
              shader.fragmentShader = shader.fragmentShader.replaceAll(
                'float f0=(2.4-n1)/(2.4+n1);',
                'float f0=(refractiveIndex-n1)/(refractiveIndex+n1);'
              );
            }
            if (p.dispSwap) {
              shader.fragmentShader = shader.fragmentShader.replace(
                'vec3 dir1=refract(oldDir,mappedNormal,(refractiveIndex+rIndexDelta)/n1);vec3 dir2=refract(oldDir,mappedNormal,(refractiveIndex-rIndexDelta)/n1);',
                'vec3 dir1=refract(oldDir,mappedNormal,(refractiveIndex-rIndexDelta)/n1);vec3 dir2=refract(oldDir,mappedNormal,(refractiveIndex+rIndexDelta)/n1);'
              );
            }
            if (p.boostFix) {
              shader.fragmentShader = shader.fragmentShader.replace(
                'attenuationFactor*=brdfReflected*boostFactors;',
                'attenuationFactor*=brdfReflected;'
              );
            }
            window.__bench.lastShaderChanged = shader.fragmentShader !== before;
          },
        };
        for (const m of mats) {
          if (!m.materialExtensions.some(e => e.uuid === key)) m.registerMaterialExtensions([ext]);
          m.needsUpdate = true;
        }
      }
      if (cfg.perf && window.__sparklePerf && !window.__sparklePerf.isApplied()) {
        window.__sparklePerf.apply();
        this._orig.perfApplied = true;
      }
      v.setDirty();
      return { bakeMs: this.lastBakeMs };
    },
    revertConfig(cfg) {
      const v = window.viewer;
      const orig = this._orig;
      if (!orig) return;
      for (const [m, disp, envI, rb] of orig.mats) { m.dispersion = disp; m.envMapIntensity = envI; m.rayBounces = rb; }
      if (orig.bloom) {
        const bp = v.getPluginByType('Bloom').pass.passObject;
        Object.assign(bp, orig.bloom);
        if (bp._thresholdsUpdated) bp._thresholdsUpdated();
        if (bp._updateWeights) bp._updateWeights();
        if (bp.uiConfig && bp.uiConfig.uiRefresh) bp.uiConfig.uiRefresh();
      }
      if (orig.captureRes) this.lastBakeMs = this._bakeCapture(orig.captureRes, 'medium');
      if (orig.polishKey) {
        for (const [m] of orig.mats) {
          m.materialExtensions = m.materialExtensions.filter(e => e.uuid !== orig.polishKey);
          m.needsUpdate = true;
        }
      }
      if (orig.perfApplied && window.__sparklePerf) window.__sparklePerf.revert();
      this._orig = null;
      v.setDirty();
    },
    renderLoop(frames = 32, cpuOut = null) {
      const v = window.viewer, r = v.renderer, gl = r.rendererObject.getContext();
      r.reset();
      const times = [];
      for (let i = 0; i < frames; i++) {
        r.updateDirty();
        if (!r.dirty) break;
        const t0 = performance.now();
        r.render(true);
        if (cpuOut) cpuOut.push(+(performance.now() - t0).toFixed(3));
        gl.finish();
        times.push(+(performance.now() - t0).toFixed(2));
      }
      return times;
    },
    renderStats() {
      // count draw calls / triangles by wrapping WebGLRenderer.render (info.autoReset=true is enforced)
      const v = window.viewer, r = v.renderer, rr = r.rendererObject;
      this.renderLoop(32); // warmup
      const orig = rr.render;
      let calls = 0, tris = 0;
      const self = this;
      rr.render = function (...a) {
        const ret = orig.apply(this, a);
        calls += this.info.render.calls;
        tris += this.info.render.triangles;
        return ret;
      };
      let frames = 0;
      try { frames = this.renderLoop(32).length; } finally { rr.render = orig; }
      return {
        frames,
        callsPerFrame: +(calls / Math.max(1, frames)).toFixed(1),
        trianglesPerFrame: Math.round(tris / Math.max(1, frames)),
        geometries: rr.info.memory.geometries,
        textures: rr.info.memory.textures,
        perfApplied: window.__sparklePerf ? window.__sparklePerf.isApplied() : null,
      };
    },
    _setPassEnabled(id, en) {
      const p = window.viewer.renderer.passes.find(p => p.passId === id);
      if (p) p.passObject.enabled = en;
    },
    /**
     * Visual capture (full pipeline, SSR/SSAO on):
     * Progressive(32) / TAA / SSR temporally converge across loop iterations; two warmup
     * convergences flush history, the third 32-frame convergence is measured.
     * Run-to-run noise after warmup: mean lum < 1e-4, fire% < 0.05, glints ~1%.
     */
    visualCapture() {
      const v = window.viewer, r = v.renderer, gl = r.rendererObject.getContext();
      // three full convergences to flush TAA / Progressive / SSR history, then one measured convergence
      this.renderLoop(32); this.renderLoop(32); this.renderLoop(32);
      this.renderLoop(32);
      const w = v.canvas.width, h = v.canvas.height;
      const px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      this.lastPx = px;
      const stats = this.computeStats(px, w, h);
      let hash = 0x811c9dc5;
      for (let i = 0; i < px.length; i += 13) { hash ^= px[i]; hash = Math.imul(hash, 0x01000193); }
      return { stats, canvas: [w, h], hash: (hash >>> 0).toString(16) };
    },
    perfCapture(rounds = 2) {
      // one warmup loop (SSR / TAA history etc.), then measured loops
      this.renderLoop(32);
      const roundsTimes = [];
      for (let k = 0; k < rounds; k++) roundsTimes.push(this.renderLoop(32));
      return roundsTimes;
    },
    /**
     * Drift-resistant perf measurement: alternate baseline(A) / variant(B) 32-frame loops
     * A,B,A,B,A,B inside one page; slow GPU clock / load drift cancels out.
     * First 2 frames of each loop are dropped in summarizeTimes (shader compile on B loop 1).
     */
    perfAlternating(cfg, cycles = 3) {
      this.renderLoop(32);
      const aLoops = [], bLoops = [], aCpuLoops = [], bCpuLoops = [];
      // captureRes only affects one-off bake + memory, not per-frame shader cost;
      // re-baking every cycle would add GPU allocation hitches -> strip it for perf A/B.
      const perfCfg = Object.assign({}, cfg);
      delete perfCfg.captureRes; delete perfCfg.capturePrecision;
      for (let c = 0; c < cycles; c++) {
        const ac = []; aLoops.push(this.renderLoop(32, ac)); aCpuLoops.push(ac);
        this.applyConfig(perfCfg);
        const bc = []; bLoops.push(this.renderLoop(32, bc)); bCpuLoops.push(bc);
        this.revertConfig(perfCfg);
      }
      return { aLoops, bLoops, aCpuLoops, bCpuLoops };
    },
    computeStats(px, w, h) {
      const n = w * h;
      const lum = new Float32Array(n);
      let sum = 0, bright85 = 0, bright92 = 0, bright97 = 0, clipped = 0;
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const r = px[p] / 255, g = px[p + 1] / 255, b = px[p + 2] / 255;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        lum[i] = l; sum += l;
        if (l > 0.85) bright85++; if (l > 0.92) bright92++; if (l > 0.97) bright97++;
        if (Math.max(r, g, b) >= 0.999) clipped++;
      }
      const pct = (v) => +((v / n) * 100).toFixed(3);
      const whole = {
        meanLum: +(sum / n).toFixed(4),
        bright85: pct(bright85), bright92: pct(bright92), bright97: pct(bright97), clipped: pct(clipped),
      };
      const mask = this.mask && this.mask.length === n ? this.mask : null;
      const dm = mask ? { px: 0, lumSum: 0, b85: 0, b90: 0, b95: 0, b98: 0, clip: 0, chromaSum: 0, chromaN: 0, satFire: 0, firePx: 0, hfSum: 0, hfN: 0, glints: 0, glintEnergy: 0, coloredGlints: 0, lumVals: [] } : null;
      // whole-image glint / hf (for compat)
      let wGlints = 0, wGlintEnergy = 0, wHf = 0, wHfN = 0;
      const at = (x, y) => lum[y * w + x];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x, l = lum[i];
          let mn = 1, mx = 0, sm = 0, isMax = true, cnt = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const j = (y + dy) * w + (x + dx);
              const v = lum[j];
              if (v < mn) mn = v; if (v > mx) mx = v; sm += v; cnt++;
              if ((dx || dy) && v > l) isMax = false;
            }
          }
          const mean = sm / 9;
          const hf = Math.abs(l - mean);
          if (l > 0.5) { wHf += hf; wHfN++; }
          if (isMax && l >= 0.92 && mean < l - 0.12) { wGlints++; wGlintEnergy += (l - mean); }
          if (mask && mask[i]) {
            const p = i * 4;
            const r = px[p] / 255, g = px[p + 1] / 255, b = px[p + 2] / 255;
            const cmx = Math.max(r, g, b), cmn = Math.min(r, g, b);
            const chroma = cmx > 1e-4 ? (cmx - cmn) / cmx : 0;
            dm.px++; dm.lumSum += l;
            if (l > 0.85) dm.b85++; if (l > 0.90) dm.b90++; if (l > 0.95) dm.b95++; if (l > 0.98) dm.b98++;
            if (cmx >= 0.999) dm.clip++;
            if (cmx > 0.35) { dm.chromaSum += chroma; dm.chromaN++; }
            if (cmx > 0.55 && chroma > 0.22 && (mx - mn) > 0.15) dm.satFire++;
            if (l > 0.3) { dm.hfSum += hf; dm.hfN++; }
            if (isMax && l >= 0.85 && mean < l - 0.10) {
              dm.glints++; dm.glintEnergy += (l - mean);
              if (chroma > 0.18) dm.coloredGlints++;
            }
          }
        }
      }
      const out = {
        whole: { ...whole, glints: wGlints, glintEnergy: +wGlintEnergy.toFixed(1), hfEnergy: +((wHf / Math.max(1, wHfN)) * 1000).toFixed(3) },
      };
      if (dm) {
        const dpx = Math.max(1, dm.px);
        // percentiles over diamond pixels
        const sample = []; for (let i = 0; i < n; i += 3) if (mask[i]) sample.push(lum[i]);
        sample.sort((a, b) => a - b);
        const q = (p) => sample[Math.min(sample.length - 1, Math.floor(p * sample.length))] || 0;
        out.diamond = {
          px: dm.px, coverPct: +((dm.px / n) * 100).toFixed(2),
          meanLum: +(dm.lumSum / dpx).toFixed(4), p50: +q(0.5).toFixed(3), p90: +q(0.9).toFixed(3), p99: +q(0.99).toFixed(3),
          b85: +((dm.b85 / dpx) * 100).toFixed(3), b90: +((dm.b90 / dpx) * 100).toFixed(3), b95: +((dm.b95 / dpx) * 100).toFixed(3), b98: +((dm.b98 / dpx) * 100).toFixed(3),
          clipped: +((dm.clip / dpx) * 100).toFixed(3),
          chromaMean: +(dm.chromaSum / Math.max(1, dm.chromaN)).toFixed(4), chromaPx: dm.chromaN,
          satFirePct: +((dm.satFire / dpx) * 100).toFixed(3),
          glints: dm.glints, coloredGlints: dm.coloredGlints, glintEnergy: +dm.glintEnergy.toFixed(1),
          hfEnergy: +((dm.hfSum / Math.max(1, dm.hfN)) * 1000).toFixed(3),
        };
      }
      return out;
    },
    async compareWithImage(url) {
      if (!this.lastPx) return { error: 'no lastPx' };
      const v = window.viewer; const w = v.canvas.width, h = v.canvas.height;
      const res = await fetch(url);
      if (!res.ok) return { error: 'HTTP ' + res.status + ' ' + url };
      const bmp = await createImageBitmap(await res.blob());
      const c = new OffscreenCanvas(w, h);
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(bmp, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      const px = this.lastPx;
      let sum = 0, cnt4 = 0, cnt16 = 0, maxD = 0, n = w * h;
      for (let y = 0; y < h; y++) {
        const rowA = y * w, rowB = (h - 1 - y) * w;
        for (let x = 0; x < w; x++) {
          const a = (rowB + x) * 4, b = (rowA + x) * 4;
          const dr = Math.abs(px[a] - d[b]), dg = Math.abs(px[a + 1] - d[b + 1]), db = Math.abs(px[a + 2] - d[b + 2]);
          const m = Math.max(dr, dg, db);
          sum += (dr + dg + db) / 3;
          if (m > 4) cnt4++;
          if (m > 16) cnt16++;
          if (m > maxD) maxD = m;
        }
      }
      return {
        meanAbsDiff: +(sum / n).toFixed(4),
        pctDiff4: +((cnt4 / n) * 100).toFixed(3),
        pctDiff16: +((cnt16 / n) * 100).toFixed(3),
        maxDiff: maxD,
      };
    },
    collectInfo() {
      const v = window.viewer, r = v.renderer, gl = r.rendererObject.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const dp = v.getPluginByType('Diamond');
      const maps = dp.getAllCacheMaps();
      const bpc = (t) => (t === 1016 ? 2 : t === 1014 ? 4 : 1);
      const mapInfo = maps.map(m => ({ w: m.width, h: m.height, type: m.texture.type, faces: Array.isArray(m.texture.image) ? m.texture.image.length : 0 }));
      const captureMiB = +(mapInfo.reduce((a, m) => a + m.w * m.h * m.faces * 4 * bpc(m.type), 0) / (1024 * 1024)).toFixed(2);
      let meshes = 0, diaMeshes = 0; const diaGeos = new Set(); const matNames = {};
      v.scene.modelObject.traverse(o => {
        if (o.isMesh) {
          meshes++;
          if (o.material?.isDiamondMaterial) {
            diaMeshes++; diaGeos.add(o.geometry.uuid);
            const nme = o.material.name || '?'; matNames[nme] = (matNames[nme] || 0) + 1;
          }
        }
      });
      const mats = v.getManager().materials.getMaterialsOfType('dmat');
      const uniq = (key) => {
        const m = {};
        for (const mt of mats) {
          let val = mt[key];
          if (val && typeof val === 'object') val = [val.x, val.y, val.z].map(x => +Number(x).toFixed(3)).join(',');
          const k = String(val); m[k] = (m[k] || 0) + 1;
        }
        return m;
      };
      const pass = (id) => r.passes.find(p => p.passId === id)?.passObject;
      const bloom = pass('bloom');
      const taa = pass('taa');
      const ca = v.getPluginByType('ChromaticAberration')?.config;
      const ssr = pass('ssr');
      const ssao = pass('ssao');
      return {
        gpu: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
        glVersion: gl.getParameter(gl.VERSION),
        viewport: [window.innerWidth, window.innerHeight], canvas: [v.canvas.width, v.canvas.height],
        pixelScale: r._displayCanvasScaling ?? null,
        useRgbm: v.useRgbm, maxHDRIntensity: r.maxHDRIntensity,
        scene: { meshes, diaMeshes, uniqueDiaGeos: diaGeos.size, diamondMaterials: mats.length, matNames },
        capture: { count: maps.length, mapInfo, captureMiB },
        diamondMaterials: {
          rayBounces: uniq('rayBounces'), dispersion: uniq('dispersion'), refractiveIndex: uniq('refractiveIndex'),
          absorptionFactor: uniq('absorptionFactor'), reflectivity: uniq('reflectivity'), envMapIntensity: uniq('envMapIntensity'),
          boostFactors: uniq('boostFactors'), gammaFactor: uniq('gammaFactor'), geometryFactor: uniq('geometryFactor'),
          squashFactor: uniq('squashFactor'), transmission: uniq('transmission'), diamondOrientedEnvMap: uniq('diamondOrientedEnvMap'),
          envMapIndex: uniq('envMapIndex'),
        },
        plugins: {
          progressive: { maxFrameCount: v.getPluginByType('Progressive').maxFrameCount, jitter: v.getPluginByType('Progressive').jitter },
          taa: taa ? { enabled: taa.enabled, feedBack: [taa.feedBack?.x, taa.feedBack?.y] } : null,
          bloom: bloom ? { threshold: bloom.threshold, softThreshold: bloom.softThreshold, intensity: bloom.intensity, iterations: bloom.bloomIterations, radius: bloom.radius, power: bloom.power } : null,
          tonemap: (() => { const t = v.getPluginByType('Tonemap')?.config; return t ? { toneMapping: t.toneMapping, exposure: t.exposure, saturation: t.saturation, contrast: t.contrast } : null; })(),
          chromaticAberration: ca ? { enabled: ca.enabled, intensity: ca.aberrationIntensity } : null,
          ssr: ssr ? { enabled: ssr.enabled, intensity: ssr.intensity, power: ssr.power, tolerance: ssr.tolerance, stepCount: ssr.stepCount } : null,
          ssao: ssao ? { enabled: ssao.enabled } : null,
          diamondEnv: { rotation: dp.envMap?.rotation ?? null, uuid: dp.envMap?.uuid ?? null, forceSceneEnvMap: dp.forceSceneEnvMap, envMap3: !!dp.envMap3 },
          sceneEnvRotation: v.scene.environment?.rotation ?? null,
        },
        rendererMemory: JSON.parse(JSON.stringify(r.rendererObject.info.memory)),
        passes: r.passes.filter(p => p.passObject.enabled).map(p => p.passId),
      };
    },
  };
  window.__bench = B;
  return B.init(maskUrl);
}

// ---------- page helpers ----------
async function startServer(port) {
  const server = spawn(process.execPath, ['scripts/serve.mjs'], {
    cwd: DIAMOND_DIR, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PORT: String(port) },
  });
  const base = `http://127.0.0.1:${port}/Diamond3d/app/`;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(base + 'index.html'); if (r.ok) return server; } catch { /* retry */ }
    await new Promise(r => setTimeout(r, 150));
  }
  server.kill();
  throw new Error('static server did not start');
}

async function newAppPage(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const logs = [];
  page.on('console', m => {
    const t = m.text();
    if (/error|ERROR|shader|compile|invalid/i.test(t) && !/SSR|f_calculateSSR|Grain|favicon/.test(t)) logs.push(`${m.type()}: ${t.slice(0, 200)}`);
  });
  page.on('pageerror', e => logs.push('pageerror: ' + String(e).slice(0, 300)));
  const t0 = Date.now();
  await page.goto(baseUrl, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.viewer && window.viewer.scene && window.viewer.scene.modelObject && window.viewer.scene.modelObject.children.length > 0, { timeout: 60000 });
  return { context, page, logs, t0 };
}

async function makeMask(browser, baseUrl, maskFile, maskUrl) {
  if (fs.existsSync(maskFile)) return;
  const { context, page } = await newAppPage(browser, baseUrl);
  await page.evaluate(() => new Promise(r => setTimeout(r, 1500)));
  const dataUrl = await page.evaluate(() => {
    const v = window.viewer, r = v.renderer, gl = r.rendererObject.getContext();
    const w = v.canvas.width, h = v.canvas.height;
    const savedEnabled = [];
    for (const p of r.passes) {
      if (['progressive', 'taa', 'frameFade'].includes(p.passId)) {
        savedEnabled.push([p.passObject, p.passObject.enabled]);
        p.passObject.enabled = false;
      }
    }
    const savedVis = [];
    v.scene.modelObject.traverse(o => {
      if (o.isMesh) {
        savedVis.push([o, o.visible]);
        if (!o.material?.isDiamondMaterial) o.visible = false;
      }
    });
    const oldBg = v.scene.backgroundColor ? v.scene.backgroundColor.clone() : null;
    const oldBg2 = v.scene.background;
    const ground = v.getPluginByType('Ground');
    const groundEn = ground?.enabled;
    if (ground) ground.enabled = false;
    v.scene.background = null;
    if (v.scene.setBackgroundColor) v.scene.setBackgroundColor('#000000');
    r.reset();
    r.render(true);
    gl.finish();
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const mask = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const on = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) > 6 ? 1 : 0;
      const y = (h - 1 - Math.floor(i / w)) * w + (i % w);
      mask[y * 4] = on * 255; mask[y * 4 + 1] = on * 255; mask[y * 4 + 2] = on * 255; mask[y * 4 + 3] = 255;
    }
    const cnv = document.createElement('canvas'); cnv.width = w; cnv.height = h;
    cnv.getContext('2d').putImageData(new ImageData(mask, w, h), 0, 0);
    // restore
    for (const [o, vis] of savedVis) o.visible = vis;
    for (const [p, en] of savedEnabled) p.enabled = en;
    if (ground) ground.enabled = groundEn;
    v.scene.background = oldBg2;
    if (oldBg && v.scene.backgroundColor) v.scene.backgroundColor.copy(oldBg);
    return cnv.toDataURL('image/png');
  });
  fs.writeFileSync(maskFile, Buffer.from(dataUrl.split(',')[1], 'base64'));
  await context.close();
  console.log('mask generated:', maskFile);
}

function summarizeTimes(roundsTimes) {
  const all = roundsTimes.flat();
  const trimmed = roundsTimes.map(t => t.slice(2)); // drop 2 warmup frames per round
  const med = (arr) => { const s = [...arr].sort((a, b) => a - b); return s.length ? +s[Math.floor(s.length / 2)].toFixed(2) : null; };
  const mean = (arr) => arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : null;
  const p95 = (arr) => { const s = [...arr].sort((a, b) => a - b); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * 0.95))].toFixed(2) : null; };
  return {
    framesPerRound: roundsTimes.map(r => r.length),
    firstMs: roundsTimes.map(r => r[0]),
    roundMedianMs: trimmed.map(med),
    roundMeanMs: trimmed.map(mean),
    medianMs: med(trimmed.flat()),
    meanMs: mean(trimmed.flat()),
    p95Ms: p95(trimmed.flat()),
    total32Ms: roundsTimes.map(r => +r.reduce((a, b) => a + b, 0).toFixed(1)),
  };
}

// ---------- main ----------
const server = await startServer(PORT);
const baseUrl = `http://127.0.0.1:${PORT}/Diamond3d/app/`;
const browser = await chromium.launch({
  executablePath: findBrowser(), headless: true,
  args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
});

const maskFile = path.join(OUT_DIR, 'diamond-mask.png');
const maskUrl = args['mask-url'] || (OUT_URL_BASE + 'diamond-mask.png');
if (!args['mask-url']) await makeMask(browser, baseUrl, maskFile, maskUrl);

const selected = ONLY ? VARIANTS.filter(v => ONLY.includes(v.id)) : VARIANTS;
const results = { stage: STAGE, startedAt: new Date().toISOString(), outDir: OUT_DIR, refUrl: REF_URL, env: {}, info: null, variants: {} };
let refAvailable = true;

for (const variant of selected) {
  const isBaseline = variant.id === 'baseline';
  const { context, page, logs, t0 } = await newAppPage(browser, baseUrl + (variant.urlQuery || ''));
  let rec = { id: variant.id, desc: variant.desc, cfg: variant.cfg };
  try {
    await page.evaluate(installBench, maskUrl);
    const loaded = await page.evaluate(() => window.__bench.waitLoaded());
    rec.loadMs = Date.now() - t0;
    rec.loaded = loaded;
    // freeze the app's own animation loop so only our controlled render loops advance state
    await page.evaluate(() => { window.viewer.enabled = false; });
    if (isBaseline) {
      results.info = await page.evaluate(() => window.__bench.collectInfo());
    }
    // --- visual A1: baseline state ---
    const va1 = await page.evaluate(() => window.__bench.visualCapture());
    const statsA = await page.evaluate(() => window.__bench.renderStats());
    // --- apply variant -> visual B ---
    const applyRes = await page.evaluate((cfg) => window.__bench.applyConfig(cfg), variant.cfg);
    await page.evaluate(() => new Promise(r => setTimeout(r, 200)));
    const vb = await page.evaluate(() => window.__bench.visualCapture());
    rec.stats = vb.stats;
    rec.canvas = vb.canvas;
    rec.hashA1 = va1.hash; rec.hashB = vb.hash;
    if (applyRes.bakeMs !== null) rec.bakeMs = applyRes.bakeMs;
    rec.shaderChanged = await page.evaluate(() => window.__bench.lastShaderChanged);
    // visual screenshot (UI hidden; canvas fills 1280x800 viewport; matches lastPx)
    await page.screenshot({ path: path.join(OUT_DIR, `${variant.id}.png`) });
    rec.screenshot = OUT_URL_BASE + `${variant.id}.png`;
    // visual diff vs reference (baseline screenshot); without --ref-url baseline compares with itself as sync self-check
    const useSelfRef = isBaseline && !args['ref-url'];
    const cmp = await page.evaluate((url) => window.__bench.compareWithImage(url), useSelfRef ? rec.screenshot : REF_URL);
    rec.diffVsRef = cmp;
    if (useSelfRef) rec.selfCheck = cmp;
    // capture map info while variant is active
    rec.captureMaps = await page.evaluate(() => {
      const maps = window.viewer.getPluginByType('Diamond').getAllCacheMaps();
      const bpc = (t) => (t === 1016 ? 2 : t === 1014 ? 4 : 1);
      return { count: maps.length, res: maps[0]?.width, mib: +(maps.reduce((a, m) => a + m.width * m.height * 6 * 4 * bpc(m.texture.type), 0) / (1024 * 1024)).toFixed(2) };
    });
    const statsB = await page.evaluate(() => window.__bench.renderStats());
    rec.renderStats = { a: statsA, b: statsB };
    // --- revert variant -> visual A2 (repeat-noise check) ---
    await page.evaluate((cfg) => window.__bench.revertConfig(cfg), variant.cfg);
    await page.evaluate(() => new Promise(r => setTimeout(r, 200)));
    const va2 = await page.evaluate(() => window.__bench.visualCapture());
    rec.hashA2 = va2.hash;
    if (va1.stats.diamond && va2.stats.diamond) {
      rec.visualNoise = {
        dMeanLumDelta: +(va2.stats.diamond.meanLum - va1.stats.diamond.meanLum).toFixed(5),
        dFirePctDelta: +(va2.stats.diamond.satFirePct - va1.stats.diamond.satFirePct).toFixed(3),
        dGlintsDelta: va2.stats.diamond.glints - va1.stats.diamond.glints,
        dChromaDelta: +(va2.stats.diamond.chromaMean - va1.stats.diamond.chromaMean).toFixed(4),
      };
    }
    // --- perf: alternating A/B/A/B/A/B 32-frame loops (drift resistant) ---
    const perfRes = await page.evaluate(([cfg, cycles]) => window.__bench.perfAlternating(cfg, cycles), [variant.cfg, PERF_CYCLES]);
    const sA = summarizeTimes(perfRes.aLoops), sB = summarizeTimes(perfRes.bLoops);
    const sACpu = summarizeTimes(perfRes.aCpuLoops), sBCpu = summarizeTimes(perfRes.bCpuLoops);
    rec.times = sB; rec.timesBaseline = sA;
    rec.frames = { a: perfRes.aLoops.map(r => r.length), b: perfRes.bLoops.map(r => r.length) };
    rec.perf = {
      baselineMedianMs: sA.medianMs, variantMedianMs: sB.medianMs,
      ratio: +(sB.medianMs / sA.medianMs).toFixed(3),
      deltaPct: +(((sB.medianMs / sA.medianMs) - 1) * 100).toFixed(1),
      baselineMeanMs: sA.meanMs, variantMeanMs: sB.meanMs,
      baselineCpuMedianMs: sACpu.medianMs, variantCpuMedianMs: sBCpu.medianMs,
      cpuRatio: +(sBCpu.medianMs / sACpu.medianMs).toFixed(3),
      cpuDeltaPct: +(((sBCpu.medianMs / sACpu.medianMs) - 1) * 100).toFixed(1),
      aLoopMedians: sA.roundMedianMs, bLoopMedians: sB.roundMedianMs,
    };
    rec.logs = logs.slice(0, 10);
    console.log(`[${variant.id}] load=${rec.loadMs}ms | perf sync A=${sA.medianMs} B=${sB.medianMs}ms ratio=${rec.perf.ratio} (${rec.perf.deltaPct}%) | cpu A=${sACpu.medianMs} B=${sBCpu.medianMs}ms ratio=${rec.perf.cpuRatio} (${rec.perf.cpuDeltaPct}%) | draws A=${statsA.callsPerFrame} B=${statsB.callsPerFrame} tris A=${statsA.trianglesPerFrame} B=${statsB.trianglesPerFrame} | dMean=${rec.stats.diamond?.meanLum} dFire=${rec.stats.diamond?.satFirePct}% dGlints=${rec.stats.diamond?.glints} chroma=${rec.stats.diamond?.chromaMean} diff=${cmp.meanAbsDiff}${cmp.error ? ' err=' + cmp.error : ''} | noise=${JSON.stringify(rec.visualNoise)}`);
  } catch (e) {
    rec.error = String(e && e.stack || e).slice(0, 800);
    console.error(`[${variant.id}] ERROR`, rec.error);
  }
  results.variants[variant.id] = rec;
  await context.close();
}

results.finishedAt = new Date().toISOString();
const resultsFile = path.join(OUT_DIR, 'results.json');
fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
console.log('results written:', resultsFile);
await browser.close();
server.kill();
process.exit(0);
