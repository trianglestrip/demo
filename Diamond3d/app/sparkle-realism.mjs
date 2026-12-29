/**
 * Diamond3d — realism preset (opt-in via ?real=1, default off keeps the showcase look).
 *
 * Realism upgrades over the showcase pipeline:
 *   1. physical dispersion: reset species dispersion to the reference values (no x1.25 boost)
 *   2. 3-band calibrated body absorption tints (transmittance per channel) + absorption factors
 *      per gem variety/colour (blue/pink/red/white diamond, sapphire, amethyst, peridot, tanzanite)
 *   3. full-path wavelength dispersion: R/G/B traces run independent internal ray paths
 *      (own IOR = n ± rIndexDelta, own TIR critical angle, own absorption) instead of only
 *      splitting at the exit facet
 *   4. birefringence approximation: anisotropic species trace two IOR branches (n ± Δn/2)
 *      per channel and average (sapphire 0.008, amethyst 0.009, peridot 0.036, tanzanite 0.009)
 *   5. tanzanite pleochroism approximation: view-dependent blend to a second absorption tint
 *      (blue-violet ↔ purple-pink)
 *   6. neutralise showcase art: boostFactors -> (1,1,1), reflectivity -> 0.5 (so reflectivity*2 = 1),
 *      diamond star glint disabled (non-physical for the naked eye); bloom/ACES kept
 *
 * Enabled by default; ?real=0 restores the showcase look (dispersion x1.25, showcase tints,
 * glint, artist boost/reflectivity). ?real=1 forces on; ?realSpec=0 / realPath=0 / realBiref=0 /
 *   realPleo=0 / realNeutral=0 / realGlint=1 / realBounces=8 toggle individual parts.
 */
import { Vector3 } from './viewer-readable.mjs';
import { SPARKLE_SPECIES_PRESETS, resolveGemSpecies } from './sparkle-polish.mjs';

export const SPARKLE_REALISM_DEFAULTS = {
  enabled: true, // realism mode on by default; ?real=0 restores the previous showcase look
  physicalDispersion: true,
  spectralAbsorption: true,
  fullPathDispersion: true,
  birefringence: true,
  pleochroism: true,
  neutralArt: true,
  glint: false,
  bounces: 5, // 5 bounces keeps fire physical without rainbow wash; ?realBounces=8 for max fire
};

const REALISM_REFRACTION = `
uniform float uRealBiref;
uniform vec3 uRealPleoColor;
uniform float uRealPleoAmount;

float realComp(const in vec3 v, const in int i) {
  return i == 0 ? v.x : (i == 1 ? v.y : v.z);
}

float traceRealChannel(const in vec3 originW, const in vec3 dirW, const in vec3 normalW, const in float iorCh, const in int ch, const in vec3 absorbTint, const in float absorbAmt) {
  const float n1 = 1.0;
  const float epsilon = 1e-4;
  float f0c = (iorCh - n1) / (iorCh + n1);
  f0c *= f0c;
  float att = 1.0;
  vec3 ndW = refract(dirW, normalW, n1 / iorCh);
  if (dot(ndW, ndW) < epsilon) return 0.0;
  float fresEntry = min(1.0, max(BRDF_Specular_GGX_Environment(ndW, -normalW, vec3(f0c), 0.0).x, 0.0));
  att *= (1.0 - fresEntry);
  mat4 invM = INV_MODEL_OFFSET_MATRIX;
  mat4 fwdM = MODEL_OFFSET_MATRIX;
  vec3 origin = (invM * vec4(originW, 1.0)).xyz;
  vec3 nd = normalize((invM * vec4(ndW, 0.0)).xyz);
  float outC = 0.0;
  float cc = realComp(colorCorrection, ch);
  float bf = realComp(boostFactors, ch);
  float absorbCoeff = absorbAmt * (1.0 - realComp(absorbTint, ch));
  for (int i = 0; i < RAY_BOUNCES; i++) {
    vec3 hitNormal;
    vec3 hitPos = intersect(origin, nd, hitNormal);
    vec3 dist = hitPos - origin;
    vec3 d = normalize(hitPos - CENTER_OFFSET);
    vec3 mappedNormal = getNormalDistance(d).rgb * 2.0 - 1.0;
    mappedNormal = -normalize(mappedNormal);
    float rlen = length(dist) / radius;
    att *= exp(-rlen * absorbCoeff);
    vec3 oldDir = nd;
    vec3 newDir = refract(oldDir, mappedNormal, iorCh / n1);
    bool tir = dot(newDir, newDir) < epsilon;
    vec3 reflDir = reflect(oldDir, mappedNormal);
    if (tir) {
      nd = reflDir;
      if (i == RAY_BOUNCES - 1) {
        float reflF = min(1.0, max(BRDF_Specular_GGX_Environment(reflDir, mappedNormal, vec3(f0c), 0.0).x, 0.0));
        vec4 envS = SampleSpecularContribution(oldDir, 0.0);
        outC += realComp(envS.rgb, ch) * att * (1.0 - reflF) * cc * bf;
      }
    } else {
      float reflF = min(1.0, max(BRDF_Specular_GGX_Environment(newDir, -mappedNormal, vec3(f0c), 0.0).x, 0.0));
      vec4 envS = SampleSpecularContribution(newDir, 0.0);
      outC += realComp(envS.rgb, ch) * (1.0 - reflF) * att * cc * bf;
      nd = reflDir;
      float fNext = min(1.0, max(BRDF_Specular_GGX_Environment(nd, mappedNormal, vec3(f0c), 0.0).x, 0.0));
      att *= fNext;
    }
  }
  return outC;
}

vec3 getRefractionColor(vec3 origin, vec3 direction, vec3 normal) {
  vec3 viewDirW = normalize(cameraPosition - vWorldPosition);
  float pleoMix = clamp(0.5 + 0.5 * dot(normalize(vWorldNormal), viewDirW), 0.0, 1.0) * uRealPleoAmount;
  vec3 absorbTint = mix(color, uRealPleoColor, pleoMix);
  float absorbAmt = absorptionFactor;
  float iorR = refractiveIndex - rIndexDelta;
  float iorG = refractiveIndex;
  float iorB = refractiveIndex + rIndexDelta;
  vec3 res = vec3(0.0);
  for (int c = 0; c < 3; c++) {
    float iorC = c == 0 ? iorR : (c == 1 ? iorG : iorB);
    float v;
    if (uRealBiref > 1e-5) {
      float v1 = traceRealChannel(origin, direction, normal, iorC + 0.5 * uRealBiref, c, absorbTint, absorbAmt);
      float v2 = traceRealChannel(origin, direction, normal, iorC - 0.5 * uRealBiref, c, absorbTint, absorbAmt);
      v = 0.5 * (v1 + v2);
    } else {
      v = traceRealChannel(origin, direction, normal, iorC, c, absorbTint, absorbAmt);
    }
    if (c == 0) res.r = v; else if (c == 1) res.g = v; else res.b = v;
  }
  return res;
}
`;

function replaceRefractionShader(src) {
  const start = src.indexOf('vec3 getRefractionColor(');
  const end = src.indexOf('float getRoughnessModifier(');
  if (start < 0 || end < 0 || end <= start) return { src, ok: false };
  return { src: src.slice(0, start) + REALISM_REFRACTION + '\n' + src.slice(end), ok: true };
}

/** Calibrated 3-band transmission tint (linear sRGB) + absorption factor + anisotropy per material. */
export function calibrateRealisticGem(material) {
  const info = resolveGemSpecies(material);
  const rawName = String(material.name || '').toLowerCase();
  const c = material.color || { r: 1, g: 1, b: 1 };
  const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
  const sat = mx > 1e-4 ? (mx - mn) / mx : 0;
  const species = info.species;

  // per-material concentration variation: keep original light/deep colour diversity
  const conc = 0.85 + 0.35 * sat;
  if (species === 'sapphire') {
    // pink sapphire (Cr3+ bands absorb green/yellow, transmit red + blue): pink
    return { species, tint: [0.96, 0.52, 0.76], absorb: 1.7, biref: 0.008, pleoColor: null, pleoAmount: 0, label: 'sapphire-pink' };
  }
  if (species === 'amethyst') {
    // quartz (Fe4+ centre: green/yellow absorption, red+blue transmission): violet
    return { species, tint: [0.76, 0.40, 0.94], absorb: 1.9, biref: 0.009, pleoColor: null, pleoAmount: 0, label: 'amethyst' };
  }
  if (species === 'peridot') {
    // olivine (Fe2+: blue & red absorption, yellow-green transmission): olive/yellow-green
    return { species, tint: [0.56, 0.82, 0.20], absorb: 2.2, biref: 0.036, pleoColor: null, pleoAmount: 0, label: 'peridot' };
  }
  if (species === 'tanzanite') {
    // zoisite: blue-violet body with trichroic purple/pink shift with view angle
    return { species, tint: [0.40, 0.34, 0.92], absorb: 1.7, biref: 0.009, pleoColor: [0.82, 0.36, 0.85], pleoAmount: 0.55, label: 'tanzanite' };
  }
  // diamond species (diamond / diamond-blue / diamond-pink)
  if (sat < 0.14) {
    return { species, tint: [0.95, 0.95, 0.96], absorb: 0.8, biref: 0, pleoColor: null, pleoAmount: 0, label: 'diamond-colorless' };
  }
  if (c.b > c.r * 1.15 && c.b >= c.g * 1.03) {
    // fancy blue diamond (Type IIb boron: yellow/red absorption tail)
    return { species, tint: [0.40, 0.60, 0.95], absorb: +(1.6 * conc).toFixed(3), biref: 0, pleoColor: null, pleoAmount: 0, label: 'diamond-blue' };
  }
  if (c.g > c.r * 1.25 && c.g > c.b * 1.25) {
    // fancy green/teal diamond
    return { species, tint: [0.50, 0.90, 0.58], absorb: +(1.4 * conc).toFixed(3), biref: 0, pleoColor: null, pleoAmount: 0, label: 'diamond-green' };
  }
  if (c.r > c.g * 1.2) {
    if (c.r > 0.6 && c.g < 0.34) {
      // vivid pink/red diamond (broad ~550nm absorption band)
      return { species, tint: [0.98, 0.20, 0.32], absorb: +(2.0 * conc).toFixed(3), biref: 0, pleoColor: null, pleoAmount: 0, label: 'diamond-pink' };
    }
    return { species, tint: [0.97, 0.56, 0.78], absorb: +(1.4 * conc).toFixed(3), biref: 0, pleoColor: null, pleoAmount: 0, label: 'diamond-pink' };
  }
  return { species, tint: [0.95, 0.95, 0.96], absorb: 0.8, biref: 0, pleoColor: null, pleoAmount: 0, label: 'diamond-colorless' };
}

export function installSparkleRealism(viewer, options = {}) {
  const cfg = { ...SPARKLE_REALISM_DEFAULTS, ...options };
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('real')) cfg.enabled = q.get('real') !== '0';
    for (const k of ['realSpec', 'realPath', 'realBiref', 'realPleo', 'realNeutral', 'realGlint']) {
      if (q.has(k)) {
        const val = q.get(k) !== '0';
        if (k === 'realSpec') cfg.spectralAbsorption = val;
        if (k === 'realPath') cfg.fullPathDispersion = val;
        if (k === 'realBiref') cfg.birefringence = val;
        if (k === 'realPleo') cfg.pleochroism = val;
        if (k === 'realNeutral') cfg.neutralArt = val;
        if (k === 'realGlint') cfg.glint = val;
      }
    }
    if (q.has('realBounces')) cfg.bounces = Number(q.get('realBounces')) || null;
    if (q.get('real') === '0') cfg.enabled = false;
  } catch { /* ignore */ }

  if (!cfg.enabled) {
    console.info('[sparkle-realism] disabled (?real=0 showcase mode)');
    return { enabled: false };
  }

  const materials = viewer.getManager().materials.getMaterialsOfType('dmat') || [];
  const result = { enabled: true, cfg, materials: materials.length, shaderReplaced: false, labels: {}, biref: 0, pleo: 0, calibration: [] };

  // 1) shader replacement (full-path 3-channel dispersion + birefringence + pleochroism)
  let ext = null;
  if (cfg.fullPathDispersion) {
    const key = 'sparkle-realism-v1';
    ext = {
      uuid: key,
      customCacheKey: key,
      isCompatible: (m) => m.isDiamondMaterial,
      extraUniforms: {
        uRealBiref: { value: 0 },
        uRealPleoColor: { value: new Vector3(0.74, 0.38, 0.86) },
        uRealPleoAmount: { value: 0 },
      },
      shaderExtender(shader) {
        const r = replaceRefractionShader(shader.fragmentShader);
        if (r.ok) {
          shader.fragmentShader = r.src;
          window.__sparkleRealismShaderOk = true;
        }
      },
      onObjectRender(object, material) {
        const m = (material && material.materialObject) || material;
        const ud = (m && m.userData) || {};
        ext.extraUniforms.uRealBiref.value = ud.__sparkleRealBiref || 0;
        const pc = ud.__sparkleRealPleoColor;
        if (pc) ext.extraUniforms.uRealPleoColor.value.set(pc[0], pc[1], pc[2]);
        ext.extraUniforms.uRealPleoAmount.value = ud.__sparkleRealPleoAmount || 0;
      },
    };
  }

  // 2) per-material physical calibration
  for (const m of materials) {
    const info = resolveGemSpecies(m);
    const cal = calibrateRealisticGem(m);
    const preset = info.species ? SPARKLE_SPECIES_PRESETS[info.species] : null;
    if (!m.userData) m.userData = {};
    if (cfg.physicalDispersion && preset) m.dispersion = preset.dispersion;
    if (cfg.spectralAbsorption) {
      if (m.color && typeof m.color.setRGB === 'function') m.color.setRGB(cal.tint[0], cal.tint[1], cal.tint[2]);
      m.absorptionFactor = cal.absorb;
    }
    if (cfg.neutralArt) {
      if (m.boostFactors && typeof m.boostFactors.set === 'function') m.boostFactors.set(1, 1, 1);
      m.reflectivity = 0.5;
    }
    if (cfg.bounces) m.rayBounces = cfg.bounces;
    m.userData.__sparkleRealBiref = cfg.birefringence ? cal.biref : 0;
    if (cfg.pleochroism && cal.pleoColor) {
      m.userData.__sparkleRealPleoColor = cal.pleoColor;
      m.userData.__sparkleRealPleoAmount = cal.pleoAmount;
      result.pleo++;
    } else {
      m.userData.__sparkleRealPleoColor = null;
      m.userData.__sparkleRealPleoAmount = 0;
    }
    if (cfg.birefringence && cal.biref > 0) result.biref++;
    result.labels[cal.label] = (result.labels[cal.label] || 0) + 1;
    result.calibration.push({ name: m.name, species: info.species, label: cal.label, tint: cal.tint, absorb: cal.absorb, biref: cal.biref, dispersion: m.dispersion, ior: m.refractiveIndex });
    if (ext) {
      if (!Array.isArray(m.materialExtensions)) m.materialExtensions = [];
      if (!m.materialExtensions.some((e) => e.uuid === ext.uuid)) m.registerMaterialExtensions([ext]);
      m.needsUpdate = true;
    }
  }
  result.shaderReplaced = !!window.__sparkleRealismShaderOk;

  // 3) star glint off in realistic mode (non-physical for the naked eye)
  if (!cfg.glint) {
    try {
      const cpp = viewer.getPluginByType('CombinedPostPlugin');
      const mat = cpp && cpp.pass && cpp.pass.passObject && cpp.pass.passObject.material;
      if (mat && mat.uniforms && mat.uniforms.uGlintIntensity) mat.uniforms.uGlintIntensity.value = 0;
    } catch { /* ignore */ }
  }

  viewer.setDirty && viewer.setDirty();
  console.info('[sparkle-realism]', JSON.stringify({ enabled: true, cfg, shaderReplaced: result.shaderReplaced, biref: result.biref, pleo: result.pleo, labels: result.labels }));
  return result;
}
