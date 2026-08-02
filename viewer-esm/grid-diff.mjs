/**
 * grid-diff.mjs — 网格级差异分析: 对比两张截图，输出每个网格单元的亮度差。
 * 用法: node grid-diff.mjs results/compare17/orig.png results/compare17/esm.png [--grid=8x6]
 */
import { readFileSync } from 'fs';
import { chromium } from 'playwright';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const [aPath, bPath, gridArg] = process.argv.slice(2);
const [gx, gy] = (gridArg || '--grid=8x6').split('=')[1].split('x').map(Number);
const CHROMIUM_PATH = 'C:\\Users\\Administrator\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe';

const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
const res = await page.evaluate(async ({ aB64, bB64, gx, gy }) => {
  const load = (b64) => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('img load failed'));
    img.src = 'data:image/png;base64,' + b64;
  });
  const [imgA, imgB] = [await load(aB64), await load(bB64)];
  const w = Math.max(imgA.width, imgB.width), h = Math.max(imgA.height, imgB.height);
  const mk = (img) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, w, h).data;
  };
  const dA = mk(imgA), dB = mk(imgB);
  const rows = [];
  for (let gyi = 0; gyi < gy; gyi++) {
    const cells = [];
    for (let gxi = 0; gxi < gx; gxi++) {
      const x0 = Math.floor(gxi * w / gx), x1 = Math.floor((gxi + 1) * w / gx);
      const y0 = Math.floor(gyi * h / gy), y1 = Math.floor((gyi + 1) * h / gy);
      let sumA = 0, sumB = 0, sumDiff = 0, n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * w + x) * 4;
        const lumaA = (dA[i] + dA[i + 1] + dA[i + 2]) / 3;
        const lumaB = (dB[i] + dB[i + 1] + dB[i + 2]) / 3;
        sumA += lumaA; sumB += lumaB; sumDiff += Math.abs(lumaA - lumaB); n++;
      }
      cells.push({
        gx: gxi, gy: gyi,
        avgA: +(sumA / n).toFixed(1),
        avgB: +(sumB / n).toFixed(1),
        avgDiff: +(sumDiff / n).toFixed(1),
      });
    }
    rows.push(cells);
  }
  return { w, h, rows };
}, { aB64: readFileSync(aPath).toString('base64'), bB64: readFileSync(bPath).toString('base64'), gx, gy });

console.log(`image ${res.w}x${res.h}  (A=${aPath.split('/').pop()} B=${bPath.split('/').pop()})`);
const header = '      ' + res.rows[0].map(c => String(c.gx).padStart(6)).join('');
console.log(header);
for (const row of res.rows) {
  const label = `y${String(row[0].gy).padStart(2)} `;
  const cellStr = row.map(c => `A${c.avgA}/${c.avgB}`.padStart(9)).join('');
  console.log(label + cellStr);
}
console.log('\nGrid of |diff| (A vs B):');
for (const row of res.rows) {
  console.log('y' + String(row[0].gy).padStart(2) + ' ' + row.map(c => String(c.avgDiff).padStart(8)).join(''));
}
await browser.close();
