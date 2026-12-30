/**
 * Diamond3d — runtime sparkle polish (non-invasive, no bundle edit).
 *
 * Applied from app/index.html after viewer.load(). Uses the public MaterialExtender /
 * DiamondPlugin APIs only:
 *   1. shader fixes (material extension `shaderExtender`):
 *        - f0 follows material.refractiveIndex instead of hard-coded 2.4
 *        - dispersion R/B channels swapped to physical direction (blue bends more)
 *        - boostFactors no longer compounded inside the bounce attenuation loop
 *   2. species-based physical presets (IOR + Abbe/Cauchy dispersion) by material name / body colour:
 *        - diamond (incl. diamond-blue, diamond-pink): n=2.417, Vd=55.3, half-spread 0.0128 (F-C/2)
 *        - sapphire-pink (corundum):                   n=1.77,  Vd=72.2, half-spread 0.0053
 *        - amethist (quartz):                          n=1.55,  Vd=69.7, half-spread 0.0039
 *        - peridot (olivine):                          n=1.67,  Vd=58.0, half-spread 0.0058
 *        - tansanit (zoisite):                         n=1.695, Vd=63.0, half-spread 0.0055
 *      Dispersion follows KHR_materials_dispersion / OpenPBR (Abbe number Vd, Cauchy n(λ)):
 *      shader maps R/G/B to Fraunhofer C/d/F (656.27 / 587.56 / 486.13 nm), so the ± rIndexDelta
 *      around n_d is (n_F - n_C)/2 = (n_d - 1)/(2*Vd). The previous presets used half of the
 *      B-G (687/431 nm) full-visible spread (diamond ±0.022), which over-dispersed by ~1.7x for
 *      C/d/F RGB channels.
 *      The 15 pink materials wrongly named `diamond-blue` (r > b) are split out at runtime
 *      as `diamond-pink`; both remain diamond species (only body absorption `color` differs).
 *      Art compensation (reflectivity scaled by old/new F0, absorptionFactor x species factor)
 *      keeps the artist-tuned brightness/body-colour saturation for lower-IOR species.
 *   3. optional dispersion multiplier on top of presets (default 1 = physical values).
 *   4. optional normal-capture cubemap re-bake at custom resolution. Default 0 = keep GLB 512:
 *      256/128 blur across facet edges and produce visible blocky / jagged internal reflections
 *      (confirmed by crop A/B: 128 heavy, 256 subtle, 512 clean).
 *
 * Options (all optional, also overridable via URL query for A/B testing):
 *   installSparklePolish(viewer, { f0, dispersionSwap, boostFix, speciesPresets, splitDiamondBlue,
 *                                  dispersionBoost, captureRes, capturePrecision })
 *   URL: ?sparkle=0  disables everything
 *        ?species=0&splitPink=0&reflMatch=0&absComp=0&f0=0&dispersionSwap=0&boostFix=0
 *        &dispersionBoost=1&captureRes=256
 *   Defaults: f0=true, dispersionSwap=true, boostFix=true, speciesPresets=true,
 *             splitDiamondBlue=true, speciesReflectivityMatch=true, speciesAbsorptionComp=true,
 *             dispersionBoost=1, captureRes=0
 */
import { DiamondMaterial } from './viewer-readable.mjs';

/**
 * Spectral channel wavelengths (nm): Fraunhofer C (red), d (green), F (blue) —
 * the same 656.27 / 587.56 / 486.13 nm convention as KHR_materials_dispersion.
 * The diamond shader maps R -> n - rIndexDelta, G -> n, B -> n + rIndexDelta, so
 * rIndexDelta = (n_F - n_C)/2 = (n_d - 1)/(2*Vd) is the physical half-spread.
 */
export const SPARKLE_CHANNEL_WAVELENGTHS = { r: 656.27, g: 587.56, b: 486.13 };

/** Cauchy IOR at wavelength (nm) from n_d and Abbe number Vd (KHR_materials_dispersion formula). */
export function cauchyIor(nd, abbe, lambdaNm) {
  return Math.max(nd + ((nd - 1) / abbe) * (523655 / (lambdaNm * lambdaNm) - 1.5168), 1);
}

/** Half of the F-C IOR spread: (n_F - n_C)/2 = (n_d - 1)/(2*Vd). */
export function abbeHalfSpread(ior, abbe) {
  return (ior - 1) / (2 * abbe);
}

// Vd values: diamond 55.3 (Sellmeier: n_C 2.4099, n_d 2.4175, n_F 2.4355), corundum ~72.2,
// quartz ~69.7, olivine ~58 (from B-G dispersion 0.020 scaled to F-C), zoisite ~63.
export const SPARKLE_SPECIES_PRESETS = {
  diamond: { ior: 2.417, abbe: 55.3, dispersion: +abbeHalfSpread(2.417, 55.3).toFixed(5) },   // 0.01281
  sapphire: { ior: 1.77, abbe: 72.2, dispersion: +abbeHalfSpread(1.77, 72.2).toFixed(5) },   // 0.00533 (birefringent 0.008)
  amethyst: { ior: 1.55, abbe: 69.7, dispersion: +abbeHalfSpread(1.55, 69.7).toFixed(5) },   // 0.00395 (birefringent 0.009)
  peridot: { ior: 1.67, abbe: 58.0, dispersion: +abbeHalfSpread(1.67, 58.0).toFixed(5) },    // 0.00578 (birefringent 0.036)
  tanzanite: { ior: 1.695, abbe: 63.0, dispersion: +abbeHalfSpread(1.695, 63.0).toFixed(5) },// 0.00552 (pleochroic)
};

/**
 * Art compensation for lower-IOR species: physically lower IOR also means larger critical
 * angle / fewer internal bounces / weaker body-colour absorption, which would make coloured
 * stones look pale & washed out. `reflectivity` and `absorptionFactor` are already
 * non-physical art parameters, so we remap them to keep the artist-tuned brilliance & saturation:
 *   - reflectivity: scaled by F0(oldIor) / F0(newIor)  -> external reflection brightness kept
 *   - absorptionFactor: species multiplier below      -> body colour saturation kept
 */
export const SPARKLE_SPECIES_ABSORPTION_COMP = {
  diamond: 1.0,
  sapphire: 1.8,
  amethyst: 1.8,
  peridot: 2.0,
  tanzanite: 1.6,
};

export const SPARKLE_POLISH_DEFAULTS = {
  f0: true,
  dispersionSwap: true,
  boostFix: true,
  speciesPresets: true,
  splitDiamondBlue: true,
  speciesReflectivityMatch: true, // keep external reflection brightness across IOR change
  speciesAbsorptionComp: true,    // keep colour saturation for lower-IOR species
  dispersionBoost: 1,
  captureRes: 0, // keep GLB's 512 capture cubemaps: 256/128 cause blocky internal facet aliasing
  capturePrecision: 'medium',
};

const f0FromIor = (ior) => {
  const t = (ior - 1) / (ior + 1);
  return t * t;
};

/** Resolve physical species + display name from material name and linear body colour. */
export function resolveGemSpecies(material) {
  const rawName = String(material.name || '').toLowerCase();
  const c = material.color || { r: 1, g: 1, b: 1 };
  if (rawName.includes('sapphire')) return { species: 'sapphire', name: 'sapphire-pink' };
  if (rawName.includes('ameth')) return { species: 'amethyst', name: 'amethist' };
  if (rawName.includes('peridot')) return { species: 'peridot', name: 'peridot' };
  if (rawName.includes('tansan')) return { species: 'tanzanite', name: 'tansanit' };
  if (rawName.includes('diamond')) {
    // linear r > b means pink/red body colour: split mislabelled pink "diamond-blue" materials
    if (rawName === 'diamond-blue' && c.r > c.b * 1.05) return { species: 'diamond', name: 'diamond-pink' };
    return { species: 'diamond', name: material.name };
  }
  return { species: null, name: material.name };
}

export function installSparklePolish(viewer, options = {}) {
  const cfg = { ...SPARKLE_POLISH_DEFAULTS, ...options };
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('sparkle') === '0') {
      console.info('[sparkle-polish] disabled by ?sparkle=0');
      return { enabled: false };
    }
    for (const k of ['f0', 'dispersionSwap', 'boostFix', 'speciesPresets', 'splitDiamondBlue', 'speciesReflectivityMatch', 'speciesAbsorptionComp']) {
      if (q.has(k)) cfg[k] = q.get(k) !== '0';
    }
    if (q.has('species')) cfg.speciesPresets = q.get('species') !== '0';
    if (q.has('splitPink')) cfg.splitDiamondBlue = q.get('splitPink') !== '0';
    if (q.has('reflMatch')) cfg.speciesReflectivityMatch = q.get('reflMatch') !== '0';
    if (q.has('absComp')) cfg.speciesAbsorptionComp = q.get('absComp') !== '0';
    if (q.has('dispersionBoost')) cfg.dispersionBoost = Number(q.get('dispersionBoost')) || 1;
    if (q.has('captureRes')) cfg.captureRes = Number(q.get('captureRes')) || 0;
  } catch { /* non-browser context */ }

  const result = {
    enabled: true, cfg, materials: 0, dispersionChanged: 0, captureRebaked: 0,
    species: {}, renamed: 0, presetApplied: 0,
  };
  const materials = viewer.getManager().materials.getMaterialsOfType(DiamondMaterial.TypeSlug) || [];
  result.materials = materials.length;

  // 1) shader fixes via runtime material extension
  if (cfg.f0 || cfg.dispersionSwap || cfg.boostFix) {
    const key = `sparkle-polish-v1-${+cfg.f0}${+cfg.dispersionSwap}${+cfg.boostFix}`;
    const ext = {
      uuid: key,
      isCompatible: (m) => m.isDiamondMaterial,
      customCacheKey: key,
      shaderExtender(shader) {
        if (cfg.f0) {
          shader.fragmentShader = shader.fragmentShader.replaceAll(
            'float f0=(2.4-n1)/(2.4+n1);',
            'float f0=(refractiveIndex-n1)/(refractiveIndex+n1);'
          );
        }
        if (cfg.dispersionSwap) {
          // blue bends more than red (higher IOR), original mapped +delta to R and -delta to B
          shader.fragmentShader = shader.fragmentShader.replace(
            'vec3 dir1=refract(oldDir,mappedNormal,(refractiveIndex+rIndexDelta)/n1);vec3 dir2=refract(oldDir,mappedNormal,(refractiveIndex-rIndexDelta)/n1);',
            'vec3 dir1=refract(oldDir,mappedNormal,(refractiveIndex-rIndexDelta)/n1);vec3 dir2=refract(oldDir,mappedNormal,(refractiveIndex+rIndexDelta)/n1);'
          );
        }
        if (cfg.boostFix) {
          // boostFactors was multiplied into attenuationFactor on every internal bounce
          // and again on every exit -> depth-dependent colour/brightness compounding.
          shader.fragmentShader = shader.fragmentShader.replace(
            'attenuationFactor*=brdfReflected*boostFactors;',
            'attenuationFactor*=brdfReflected;'
          );
        }
      },
    };
    for (const m of materials) {
      if (!Array.isArray(m.materialExtensions)) m.materialExtensions = [];
      if (!m.materialExtensions.some((e) => e.uuid === key)) {
        m.registerMaterialExtensions([ext]);
      }
      m.needsUpdate = true;
    }
  }

  // 2) species-based physical presets (IOR + dispersion) + split mislabelled pink diamonds
  if (cfg.speciesPresets || cfg.splitDiamondBlue) {
    for (const m of materials) {
      const info = resolveGemSpecies(m);
      if (cfg.speciesPresets && info.species && SPARKLE_SPECIES_PRESETS[info.species]) {
        const p = SPARKLE_SPECIES_PRESETS[info.species];
        const oldIor = m.refractiveIndex;
        const oldRefl = m.reflectivity;
        const oldAbs = m.absorptionFactor;
        if (!m.userData) m.userData = {};
        if (!m.userData.__sparkleOrig) {
          m.userData.__sparkleOrig = { ior: oldIor, dispersion: m.dispersion, reflectivity: oldRefl, absorptionFactor: oldAbs };
        }
        m.refractiveIndex = p.ior;
        m.dispersion = p.dispersion;
        if (cfg.speciesReflectivityMatch && oldRefl > 0 && oldIor > 1 && p.ior > 1) {
          // keep external reflection (F0 * reflectivity * 2) at the artist-tuned brightness
          const scale = f0FromIor(oldIor) / f0FromIor(p.ior);
          m.reflectivity = Math.min(2, +(oldRefl * scale).toFixed(4));
        }
        if (cfg.speciesAbsorptionComp) {
          const k = SPARKLE_SPECIES_ABSORPTION_COMP[info.species] ?? 1;
          if (k !== 1) m.absorptionFactor = Math.min(15, +(oldAbs * k).toFixed(4));
        }
        result.dispersionChanged++;
        result.presetApplied++;
        result.species[info.species] = (result.species[info.species] || 0) + 1;
      }
      if (cfg.splitDiamondBlue && info.name && info.name !== m.name) {
        if (!m.userData) m.userData = {};
        if (!m.userData.__sparkleOriginalName) m.userData.__sparkleOriginalName = m.name;
        m.name = info.name;
        result.renamed++;
      }
    }
  }

  // 3) optional dispersion multiplier on top of presets (default 1: physical values)
  if (cfg.dispersionBoost && cfg.dispersionBoost !== 1) {
    for (const m of materials) {
      if (typeof m.dispersion === 'number' && m.dispersion > 0) {
        m.dispersion = Math.min(0.1, +(m.dispersion * cfg.dispersionBoost).toFixed(5));
      }
    }
  }

  // 4) re-bake normal-capture cubemaps at custom resolution (default off: keep GLB 512)
  if (cfg.captureRes) {
    const dp = viewer.getPluginByType('Diamond');
    if (dp && typeof dp.unprepareDiamondMesh === 'function' && typeof dp.prepareDiamondMesh === 'function') {
      const seen = new Set();
      const t0 = performance.now();
      viewer.scene.modelObject.traverse((o) => {
        if (!o.isMesh || !o.material || !o.material.isDiamondMaterial || !o.geometry) return;
        const geo = o.geometry;
        if (seen.has(geo.uuid)) return;
        seen.add(geo.uuid);
        const prev = geo.userData && geo.userData._normalsCaptureMap;
        if (prev && prev.width === cfg.captureRes) return;
        dp.unprepareDiamondMesh(o);
        dp.prepareDiamondMesh(o, { normalMapRes: cfg.captureRes, normalMapPrecision: cfg.capturePrecision });
        result.captureRebaked++;
      });
      result.captureBakeMs = +(performance.now() - t0).toFixed(1);
    }
  }

  viewer.setDirty && viewer.setDirty();
  console.info('[sparkle-polish]', JSON.stringify({ ...result, cfg }));
  return result;
}
