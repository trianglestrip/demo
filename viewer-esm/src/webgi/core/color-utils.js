import { Color } from '../three.js';

export const RGBM16ColorSpace_ = 'rgbm-16';

export function cRGBMToLinear(color, maxVal = 7) {
  const r = color.x * color.w * (maxVal || 7);
  const g = color.y * color.w * (maxVal || 7);
  const b = color.z * color.w * (maxVal || 7);
  return new Color(r, g, b);
}
