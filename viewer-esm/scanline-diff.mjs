/**
 * scanline-diff.mjs — 比较两张截图的水平扫描线（在指定 y 处采样像素亮度）。
 * 用法: node scanline-diff.mjs results/compare22/orig.png results/compare22/esm.png <y> [step]
 */
import { readFileSync } from 'fs';
import { chromium } from 'playwright';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const [aPath, bPath, yArg, stepArg] = process.argv.slice(2);
const y = Number(yArg || 300);
const step = Number(stepArg || 4);
const CHROMIUM_PATH = 'C:\\Users\\Administrator\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe';

const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
const res = await page.evaluate(async ({ aB64, bB64, y, step }) => {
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
  const out = [];
  for (let x = 0; x < w; x += step) {
    const i = (y * w + x) * 4;
    const lA = (dA[i] + dA[i + 1] + dA[i + 2]) / 3;
    const lB = (dB[i] + dB[i + 1] + dB[i + 2]) / 3;
    const rA = dA[i], gA = dA[i + 1], bA = dA[i + 2];
    const rB = dB[i], gB = dB[i + 1], bB = dB[i + 2];
    if (Math.abs(lA - lB) > 12) {
      out.push({ x, A: [rA, gA, bA], B: [rB, gB, bB], d: Math.round(lA - lB) });
    }
  }
  return out;
}, { aB64: readFileSync(aPath).toString('base64'), bB64: readFileSync(bPath).toString('base64'), y, step });
console.log(`scanline y=${y} (${aPath.split('/').pop()} A vs ${bPath.split('/').pop()} B), diffs > 12:`);
for (const r of res) console.log(`x=${String(r.x).padStart(4)} A=rgb(${r.A}) B=rgb(${r.B}) dLuma=${r.d}`);
await browser.close();
