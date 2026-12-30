/**
 * Diamond3d — runtime visual effects (effect polish after sparkle-polish / sparkle-perf).
 *
 * Default package (all toggleable via URL, `?fx=0` disables everything):
 *   1. rayBounces 5 -> 8 (more internal bounces / richer fire; GPU headroom after sparkle-perf)
 *   2. dispersionBoost 1.25 on top of species presets (stronger spectral separation)
 *   3. envRotationSpread 0.7 rad: deterministic per-material envMapRotationOffset in [-0.35, 0.35]
 *      so the 66 gem materials no longer share one identical env highlight pattern
 *   4. optional diamond glint/star post effect (CombinedPost material extension + GBuffer
 *      flags.w bit 5 diamond mask): adds cross/diagonal starlight streaks to bright diamond
 *      highlights; the shader branch is skipped entirely when uGlintIntensity == 0 (realism
 *      mode default)
 *
 * URL query overrides:
 *   ?fx=0                 disable all effects in this module
 *   ?rays=8               rayBounces
 *   ?disp=1.25            dispersion multiplier
 *   ?envSpread=0.7        env rotation spread in radians (0 = off)
 *   ?glint=0|1            diamond glint post effect
 *   ?glintIntensity=0.55&glintThreshold=2.2&glintRadius=42
 *   ?bloomThreshold=1.8&bloomIntensity=0.55   optional Bloom override
 */
export const SPARKLE_EFFECTS_DEFAULTS = {
  rayBounces: 8,
  dispersionBoost: 1.25,
  envRotationSpread: 0.7,
  glint: true,
  glintIntensity: 0.3,
  glintThreshold: 3.0,
  glintRadius: 64,
  bloomThreshold: null,
  bloomIntensity: null,
};

function hash01(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0) / 4294967295;
}

const GLINT_PARS = `
#if defined(GBUFFER_HAS_FLAGS) && GBUFFER_HAS_FLAGS == 1
uniform float uGlintIntensity;
uniform float uGlintThreshold;
uniform float uGlintRadius;
uniform float uGlintGain;
float diamondGlintFlag(const in vec2 uv) {
  // GBuffer flags.w bit 5 (value 32) = diamond glint mask (bit3 is SSAO cast flag!)
  float a = texture2D(tGBufferFlags, uv).a;
  int n = int(a * 255.0 + 0.5);
  return float((n / 32) % 2);
}
vec3 diamondGlintColor(const in vec2 uv) {
  vec2 texel = 1.0 / vec2(textureSize(tDiffuse, 0));
  vec3 acc = vec3(0.0);
  vec2 dir = vec2(0.0);
  for (int d = 0; d < 4; d++) {
    if (d == 0) dir = vec2(1.0, 0.0);
    else if (d == 1) dir = vec2(-1.0, 0.0);
    else if (d == 2) dir = vec2(0.0, 1.0);
    else dir = vec2(0.0, -1.0);
    for (int i = 1; i <= 6; i++) {
      float f = float(i) / 6.0;
      float dist = uGlintRadius * f * f;
      vec2 suv = uv + dir * dist * texel;
      if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) continue;
      if (diamondGlintFlag(suv) > 0.5) {
        vec4 s = tDiffuseTexelToLinear(texture2D(tDiffuse, suv));
        float lum = dot(s.rgb, vec3(0.2126, 0.7152, 0.0722));
        float bright = max(lum - uGlintThreshold, 0.0) / max(lum, 0.001);
        float fall = (1.0 - f) * (1.0 - f);
        acc += s.rgb * bright * fall;
      }
    }
  }
  for (int d = 0; d < 4; d++) {
    if (d == 0) dir = vec2(0.7071, 0.7071);
    else if (d == 1) dir = vec2(-0.7071, 0.7071);
    else if (d == 2) dir = vec2(0.7071, -0.7071);
    else dir = vec2(-0.7071, -0.7071);
    for (int i = 1; i <= 3; i++) {
      float f = float(i) / 3.0;
      float dist = uGlintRadius * 0.55 * f * f;
      vec2 suv = uv + dir * dist * texel;
      if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) continue;
      if (diamondGlintFlag(suv) > 0.5) {
        vec4 s = tDiffuseTexelToLinear(texture2D(tDiffuse, suv));
        float lum = dot(s.rgb, vec3(0.2126, 0.7152, 0.0722));
        float bright = max(lum - uGlintThreshold, 0.0) / max(lum, 0.001);
        float fall = (1.0 - f) * (1.0 - f) * 0.5;
        acc += s.rgb * bright * fall;
      }
    }
  }
  return acc / (1.0 + acc * uGlintGain) * (uGlintIntensity / 4.0);
}
#endif
`;

let glintState = null;

function installGlint(viewer, cfg) {
  if (glintState) return glintState;
  const gbuffer = viewer.getPluginByType('GBuffer');
  if (gbuffer && typeof gbuffer.registerGBufferUpdater === 'function') {
    const updater = (mesh, flags) => {
      // use GBuffer flags.w bit 5 (32): bit3 is SSAO cast flag (ssao-plugin), bit4 gem diamond flag, bit2 bloom, bit1 tonemap, bit0 LUT
      const isDia = !!(mesh && mesh.isMesh && mesh.material && mesh.material.isDiamondMaterial);
      flags.w = (flags.w & ~32) | (isDia ? 32 : 0);
    };
    gbuffer.registerGBufferUpdater(updater);
  }
  const cpp = viewer.getPluginByType('CombinedPostPlugin');
  const mat = cpp && cpp.pass && cpp.pass.passObject && cpp.pass.passObject.material;
  if (!mat) { console.warn('[sparkle-effects] CombinedPost material not found, glint disabled'); return null; }
  const ext = {
    uuid: 'sparkle-glint-v1',
    customCacheKey: 'sparkle-glint-v1',
    isCompatible: () => true,
    parsFragmentSnippet: () => GLINT_PARS,
    extraUniforms: {
      uGlintIntensity: { value: cfg.glintIntensity },
      uGlintThreshold: { value: cfg.glintThreshold },
      uGlintRadius: { value: cfg.glintRadius },
      uGlintGain: { value: 0.6 },
    },
    shaderExtender(shader) {
      // Uniform branch: when realism mode zeroes uGlintIntensity (default), the whole glint
      // loop (36 taps/pixel) is skipped by the GPU instead of being computed and multiplied by 0.
      shader.fragmentShader = shader.fragmentShader.replace(
        '#glMarker',
        '\n#if defined(GBUFFER_HAS_FLAGS) && GBUFFER_HAS_FLAGS == 1\n  if (uGlintIntensity > 0.0) gl_FragColor.rgb += diamondGlintColor(vUv);\n#endif\n#glMarker\n'
      );
    },
  };
  if (!mat.materialExtensions.some((e) => e.uuid === ext.uuid)) {
    mat.registerMaterialExtensions([ext]);
  }
  mat.needsUpdate = true;
  cpp.pass.dirty = true;
  glintState = { ext, mat };
  return glintState;
}

export function installSparkleEffects(viewer, options = {}) {
  const cfg = { ...SPARKLE_EFFECTS_DEFAULTS, ...options };
  try {
    const q = new URLSearchParams(location.search);
    // ?fx=0 turns off every effect in this module, but explicit params still override
    // (e.g. ?fx=0&rays=8 -> only rayBounces 8; ?fx=0 -> all off).
    if (q.get('fx') === '0') {
      cfg.rayBounces = null;
      cfg.dispersionBoost = 1;
      cfg.envRotationSpread = 0;
      cfg.glint = false;
      cfg.bloomThreshold = null;
      cfg.bloomIntensity = null;
    }
    for (const k of ['rays', 'disp', 'envSpread', 'glintIntensity', 'glintThreshold', 'glintRadius', 'bloomThreshold', 'bloomIntensity']) {
      if (q.has(k)) {
        const v = Number(q.get(k));
        if (Number.isFinite(v)) {
          const map = { rays: 'rayBounces', disp: 'dispersionBoost', envSpread: 'envRotationSpread' };
          cfg[map[k] || k] = v;
        }
      }
    }
    if (q.has('glint')) cfg.glint = q.get('glint') !== '0';
  } catch { /* ignore */ }

  const result = { enabled: true, cfg, rayBouncesChanged: 0, dispersionChanged: 0, envRotated: 0, glint: false };
  const materials = viewer.getManager().materials.getMaterialsOfType('dmat') || [];

  if (cfg.rayBounces) {
    for (const m of materials) {
      if (m.rayBounces !== cfg.rayBounces) { m.rayBounces = cfg.rayBounces; result.rayBouncesChanged++; }
    }
  }
  if (cfg.dispersionBoost && cfg.dispersionBoost !== 1) {
    for (const m of materials) {
      if (typeof m.dispersion === 'number' && m.dispersion > 0) {
        m.dispersion = Math.min(0.1, +(m.dispersion * cfg.dispersionBoost).toFixed(5));
        result.dispersionChanged++;
      }
    }
  }
  if (cfg.envRotationSpread) {
    for (const m of materials) {
      const r = hash01(String(m.uuid || m.name || 'gem'));
      m.envMapRotationOffset = +((r - 0.5) * cfg.envRotationSpread).toFixed(4);
      result.envRotated++;
    }
  }
  if (cfg.bloomThreshold !== null || cfg.bloomIntensity !== null) {
    const bp = viewer.getPluginByType('Bloom')?.pass?.passObject;
    if (bp) {
      if (cfg.bloomThreshold !== null) bp.threshold = cfg.bloomThreshold;
      if (cfg.bloomIntensity !== null) bp.intensity = cfg.bloomIntensity;
      if (bp._thresholdsUpdated) bp._thresholdsUpdated();
      if (bp._updateWeights) bp._updateWeights();
    }
  }
  if (cfg.glint) {
    result.glint = !!installGlint(viewer, cfg);
  }

  viewer.setDirty && viewer.setDirty();
  console.info('[sparkle-effects]', JSON.stringify(result));
  return result;
}
