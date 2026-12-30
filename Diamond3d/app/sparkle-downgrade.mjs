/**
 * Diamond3d — interaction-time quality downgrade (runtime module, no bundle edits).
 *
 * While the user orbits / pans / zooms:
 *   - diamond ray-bounce limit drops from full quality to 5 via a shared runtime uniform
 *     (`uSparkleBounceLimit`) patched into every diamond shader loop. The shader loop keeps
 *     its compile-time `RAY_BOUNCES` bound (so no material define / program recompile happens)
 *     and breaks early when `float(i) >= uSparkleBounceLimit`; the last-bounce branch uses
 *     `min(uSparkleBounceLimit, RAY_BOUNCES) - 1` so the default "unlimited" value is
 *     bit-identical to the stock trace.
 *   - `renderer.displayCanvasScaling` drops to 0.75x (fewer pixels shaded per interaction frame).
 *
 * Once input has been idle for `idleMs`, both are restored and the renderer is reset so
 * Progressive converges the full-quality image again (32 jittered frames).
 *
 * URL switches: `?downgrade=0` or `?dg=0` disables; `?dgScale=0.75&dgBounce=5&dgIdle=300`.
 * Runtime API: window.__sparkleDowngrade = { enter, exit, setEnabled, isActive, stats, ... }.
 */

export const SPARKLE_DOWNGRADE_DEFAULTS = {
  enabled: true,
  scale: 0.75,
  bounceLimit: 5,
  idleMs: 300,
};

// Above DiamondMaterial's UI max (16): "no cap", leaving stock RAY_BOUNCES behavior intact.
const UNLIMITED_BOUNCES = 64;

const LOOP_RE = /for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*RAY_BOUNCES\s*;\s*i\+\+\s*\)\s*\{/g;
const LAST_RE = /if\s*\(\s*i\s*==\s*RAY_BOUNCES\s*-\s*1\s*\)/g;

function patchBounceLimit(src) {
  let loops = 0, lasts = 0;
  let out = src.replace(LOOP_RE, (m) => {
    loops++;
    return m + ' if(float(i)>=uSparkleBounceLimit)break;';
  });
  out = out.replace(LAST_RE, () => {
    lasts++;
    return 'if(float(i)==min(uSparkleBounceLimit,float(RAY_BOUNCES))-1.0)';
  });
  if (loops && out.indexOf('uniform float uSparkleBounceLimit;') < 0) {
    out = 'uniform float uSparkleBounceLimit;\n' + out;
  }
  return { src: out, loops, lasts };
}

function readConfigFromUrl(defaults) {
  const cfg = { ...defaults };
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('downgrade') === '0' || q.get('dg') === '0') {
      cfg.enabled = false;
    } else if (q.has('dg')) {
      cfg.enabled = q.get('dg') !== '0' && q.get('dg') !== 'false';
    }
    const num = (k, min, max, int) => {
      if (!q.has(k)) return;
      const v = Number(q.get(k));
      if (!Number.isFinite(v)) return;
      cfg[k] = Math.max(min, Math.min(max, int ? Math.round(v) : v));
    };
    if (q.has('dgScale')) num('dgScale', 0.25, 1, false), cfg.scale = cfg.dgScale;
    if (q.has('dgBounce')) num('dgBounce', 1, 16, true), cfg.bounceLimit = cfg.dgBounce;
    if (q.has('dgIdle')) num('dgIdle', 0, 5000, true), cfg.idleMs = cfg.dgIdle;
  } catch { /* ignore */ }
  return cfg;
}

export function installSparkleDowngrade(viewer, options = {}) {
  const cfg = readConfigFromUrl({ ...SPARKLE_DOWNGRADE_DEFAULTS, ...options });
  const result = {
    enabled: !!cfg.enabled,
    active: false,
    cfg,
    patchedMaterials: 0,
    shaderLoops: 0,
    shaderLastBounces: 0,
    missingLoopWarnings: 0,
    enters: 0,
    exits: 0,
    changes: 0,
    starts: 0,
    ends: 0,
    ignoredBeforeConverged: 0,
    lastEnterAt: 0,
    lastExitAt: 0,
  };
  if (!cfg.enabled) {
    console.info('[sparkle-downgrade] disabled by URL');
    const api = {
      enter() {}, exit() {}, setEnabled() {}, isActive: () => false,
      stats: () => ({ ...result }), config: cfg,
    };
    window.__sparkleDowngrade = api;
    return result;
  }

  const renderer = viewer.renderer;
  const bounceUniform = { value: UNLIMITED_BOUNCES };
  const patchedMatUuids = new Set();
  let warnedNoLoop = false;

  const ext = {
    uuid: 'sparkle-bounce-limit-v1',
    customCacheKey: 'sparkle-bounce-limit-v1',
    isCompatible: (m) => !!(m && m.isDiamondMaterial),
    extraUniforms: { uSparkleBounceLimit: bounceUniform },
    shaderExtender(shader, material) {
      const r = patchBounceLimit(shader.fragmentShader);
      if (r.loops > 0) {
        shader.fragmentShader = r.src;
        window.__sparkleDowngradeShaderOk = true;
      } else if (!warnedNoLoop) {
        warnedNoLoop = true;
        result.missingLoopWarnings++;
        console.warn('[sparkle-downgrade] no RAY_BOUNCES loop found in diamond fragment shader');
      }
      if (r.loops > 0) {
        result.shaderLoops = Math.max(result.shaderLoops, r.loops);
        result.shaderLastBounces = Math.max(result.shaderLastBounces, r.lasts);
        const id = (material && material.uuid) || 'unknown';
        if (!patchedMatUuids.has(id)) {
          patchedMatUuids.add(id);
          result.patchedMaterials = patchedMatUuids.size;
        }
      }
    },
  };

  // Register after hull/realism so this extension patches their final shader text too.
  const mats = [];
  const manager = typeof viewer.getManager === 'function' ? viewer.getManager() : null;
  const list = manager && manager.materials && typeof manager.materials.getMaterialsOfType === 'function'
    ? manager.materials.getMaterialsOfType('dmat') || []
    : [];
  for (const raw of list) {
    const m = (raw && raw.materialObject) || raw;
    if (!m || !m.isDiamondMaterial || mats.includes(m)) continue;
    mats.push(m);
    if (!Array.isArray(m.materialExtensions)) m.materialExtensions = [];
    if (!m.materialExtensions.some((e) => e && e.uuid === ext.uuid)) {
      if (typeof m.registerMaterialExtensions === 'function') m.registerMaterialExtensions([ext]);
      else m.materialExtensions.push(ext);
    }
    m.needsUpdate = true;
  }
  if (!mats.length) {
    console.warn('[sparkle-downgrade] no diamond materials found');
  }

  const progressive = typeof viewer.getPluginByType === 'function' ? viewer.getPluginByType('Progressive') : null;
  const maxFrames = (progressive && progressive.maxFrameCount) || 32;
  const requiresConvergence = !!(progressive && progressive.enabled && maxFrames > 1);
  // RendererUiPlugin ("RendererParamsUiPlugin") resets displayCanvasScaling to its own
  // `scale` on every renderer resize event; keep its scale in sync while downgrading.
  const uiPlugin = typeof viewer.getPluginByType === 'function'
    ? viewer.getPluginByType('RendererParamsUiPlugin')
    : null;
  let everConverged = !requiresConvergence;
  let interacting = false;
  let idleTimer = 0;
  let destroyed = false;
  let savedScale = renderer ? renderer.displayCanvasScaling : 1;
  let savedUiScale = uiPlugin ? uiPlugin.scale : 1;

  function markConvergedIfReady() {
    if (!everConverged && renderer && renderer.frameCount >= maxFrames - 1) everConverged = true;
  }
  if (requiresConvergence && typeof requestAnimationFrame === 'function') {
    const watch = () => {
      if (destroyed) return;
      markConvergedIfReady();
      if (!everConverged) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  }
  function applyCanvasScaling(scale) {
    if (!renderer) return;
    if (uiPlugin && uiPlugin.mode === 'full') {
      if (Math.abs((Number(uiPlugin.scale) || 1) - scale) > 1e-4) uiPlugin.scale = scale;
    }
    if (Math.abs((Number(renderer.displayCanvasScaling) || 1) - scale) > 1e-4) {
      renderer.displayCanvasScaling = scale;
    }
    if (typeof renderer.reset === 'function') renderer.reset();
  }
  function clearIdle() {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
  }
  function enterDowngrade() {
    if (!cfg.enabled || result.active) return;
    if (renderer) {
      savedScale = renderer.displayCanvasScaling;
      savedUiScale = uiPlugin ? uiPlugin.scale : 1;
    }
    result.active = true;
    result.enters++;
    result.lastEnterAt = +(performance.now() / 1000).toFixed(3);
    bounceUniform.value = cfg.bounceLimit;
    applyCanvasScaling(cfg.scale);
    if (viewer.setDirty) viewer.setDirty();
  }
  function exitDowngrade() {
    clearIdle();
    if (!result.active) return;
    result.active = false;
    result.exits++;
    result.lastExitAt = +(performance.now() / 1000).toFixed(3);
    bounceUniform.value = UNLIMITED_BOUNCES;
    if (uiPlugin && uiPlugin.mode === 'full' && Math.abs((Number(uiPlugin.scale) || 1) - savedUiScale) > 1e-4) {
      uiPlugin.scale = savedUiScale;
    }
    if (renderer) {
      if (Math.abs((Number(renderer.displayCanvasScaling) || 1) - savedScale) > 1e-4) {
        renderer.displayCanvasScaling = savedScale;
      }
      if (typeof renderer.reset === 'function') renderer.reset();
    }
    if (viewer.setDirty) viewer.setDirty();
  }
  function scheduleRestore() {
    clearIdle();
    if (!result.active) return;
    idleTimer = setTimeout(() => {
      idleTimer = 0;
      if (!interacting) exitDowngrade();
    }, cfg.idleMs);
  }
  function onInteractionEvent() {
    result.changes++;
    if (!cfg.enabled) return;
    markConvergedIfReady();
    if (!everConverged) { result.ignoredBeforeConverged++; return; }
    if (!result.active) enterDowngrade();
    if (interacting) clearIdle();
    else scheduleRestore();
  }
  function onStart() {
    result.starts++;
    if (!cfg.enabled) return;
    interacting = true;
    clearIdle();
  }
  function onEnd() {
    result.ends++;
    interacting = false;
    scheduleRestore();
  }

  const cam = viewer.scene && viewer.scene.activeCamera;
  const controls = cam && (cam.controls || cam._controls);
  const listeners = [];
  const bind = (target, type, fn) => {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, fn);
    listeners.push(() => { try { target.removeEventListener(type, fn); } catch { /* ignore */ } });
  };
  if (controls && typeof controls.addEventListener === 'function') {
    bind(controls, 'start', onStart);
    bind(controls, 'change', onInteractionEvent);
    bind(controls, 'end', onEnd);
    bind(window, 'pointerup', onEnd);
    bind(window, 'pointercancel', onEnd);
    bind(window, 'blur', onEnd);
  } else {
    // Fallback when OrbitControls is not exposed on the camera.
    const el = viewer.canvas || (viewer.renderer && viewer.renderer.domElement) || document.querySelector('canvas');
    if (el) {
      bind(el, 'pointerdown', () => { onStart(); onInteractionEvent(); });
      bind(el, 'pointermove', (e) => { if (e.buttons) onInteractionEvent(); });
      bind(el, 'pointerup', onEnd);
      bind(el, 'pointercancel', onEnd);
      bind(el, 'wheel', () => { onInteractionEvent(); scheduleRestore(); }, { passive: true });
      bind(el, 'touchstart', () => { onStart(); onInteractionEvent(); }, { passive: true });
      bind(el, 'touchmove', () => onInteractionEvent(), { passive: true });
      bind(el, 'touchend', onEnd);
    }
  }

  const api = {
    enter() { enterDowngrade(); },
    exit() { exitDowngrade(); },
    setEnabled(v) {
      cfg.enabled = !!v;
      result.enabled = cfg.enabled;
      if (!cfg.enabled) { interacting = false; exitDowngrade(); }
    },
    isActive: () => result.active,
    stats: () => ({
      ...result,
      everConverged,
      interacting,
      bounceLimit: bounceUniform.value,
      displayCanvasScaling: renderer ? renderer.displayCanvasScaling : null,
      frameCount: renderer ? renderer.frameCount : null,
      listeners: listeners.length,
      materialCount: mats.length,
    }),
    config: cfg,
    ext,
    uniform: bounceUniform,
    destroy() {
      destroyed = true;
      clearIdle();
      exitDowngrade();
      for (const off of listeners) off();
      listeners.length = 0;
    },
  };
  window.__sparkleDowngrade = api;
  if (viewer.setDirty) viewer.setDirty();
  console.info('[sparkle-downgrade]', JSON.stringify({
    cfg, materials: mats.length, maxFrames, controls: !!controls, listeners: listeners.length,
  }));
  return result;
}
