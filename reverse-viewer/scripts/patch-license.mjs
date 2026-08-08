/**
 * reverse-viewer license patch — 移除 Diamond 许可证网络校验
 *
 * 定位 viewer-readable.mjs 中 LicenseVerification.verify()（RS512 JWT + 服务器校验），
 * 替换为本地直接授权（返回 true），使钻石渲染不请求 license.ijewel3d.com、
 * 不抛评估版错误。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = path.join(ROOT, 'rebuilt', 'viewer-readable.mjs');

const source = fs.readFileSync(BUNDLE, 'utf8');

const marker = 'async verify(e,t){';
const start = source.indexOf(marker);
if (start < 0) {
  console.error('未找到 verify 方法');
  process.exit(1);
}
const end = source.indexOf('async writeToken', start);
if (end < 0) {
  console.error('未找到 verify 方法边界');
  process.exit(1);
}

const patched = source.slice(0, start) + 'async verify(e,t){return true}' + source.slice(end);

fs.writeFileSync(BUNDLE, patched, 'utf8');
console.log('=== license patch 完成 ===');
console.log('  替换 verify 方法（', end - start, 'bytes → 28 bytes ）');
console.log('  bundle:', BUNDLE);
