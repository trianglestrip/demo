/**
 * Summarize bench results JSON into console tables.
 *   node bench/summarize.mjs bench/out/before/results.json [bench/out/after/results.json]
 */
import fs from 'node:fs';

const files = process.argv.slice(2);
for (const file of files) {
  const r = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`\n=== ${r.stage} (${r.startedAt}) ===`);
  const rows = Object.values(r.variants).map(v => {
    if (v.error) return { id: v.id, error: v.error.slice(0, 60) };
    const d = v.stats.diamond || {}, w = v.stats.whole;
    return {
      id: v.id,
      perfRatio: v.perf?.ratio,
      perfDeltaPct: v.perf?.deltaPct,
      baseMedMs: v.perf?.baselineMedianMs,
      varMedMs: v.perf?.variantMedianMs,
      dMean: d.meanLum, dP99: d.p99, dB90: d.b90, dB95: d.b95, dClip: d.clipped,
      chroma: d.chromaMean, firePct: d.satFirePct, glints: d.glints, cGlints: d.coloredGlints,
      glintE: d.glintEnergy, hf: d.hfEnergy,
      wMean: w.meanLum,
      diff: v.diffVsRef?.meanAbsDiff, diff4: +((v.diffVsRef?.pctDiff4 ?? 0)).toFixed(2), diff16: v.diffVsRef?.pctDiff16,
    };
  });
  console.table(rows);
  if (r.info) {
    const i = r.info;
    console.log('env:', i.gpu, '| stage start', r.startedAt);
    console.log('capture:', i.capture.count, 'maps', i.capture.captureMiB, 'MiB', JSON.stringify(i.capture.mapInfo[0]));
    console.log('scene:', JSON.stringify(i.scene));
    console.log('plugins:', JSON.stringify(i.plugins));
  }
}
