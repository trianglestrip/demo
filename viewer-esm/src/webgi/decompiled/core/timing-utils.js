export function now() { return performance.now(); }

export function timeout(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

export class Damper {
  constructor(decayTime = 50) {
    this._decayTime = decayTime;
    this._lastValue = undefined;
  }
  setDecayTime(ms) { this._decayTime = ms; }
  update(current, target, deltaTime, speed = 1) {
    if (this._lastValue === undefined) {
      this._lastValue = current;
      return target;
    }
    const dt = Math.min(deltaTime / 1000, 0.064);
    const factor = this._decayTime > 0 ? 1 - Math.exp(-dt * 1000 / (this._decayTime * speed)) : 1;
    const result = current + (target - current) * factor;
    this._lastValue = result;
    return result;
  }
}

export function animateAsync(options, popAnimations) {
  const { from, to, duration = 300, ease, onUpdate, onComplete, onStop, driver } = options;
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const easeFn = typeof ease === 'function' ? ease : (t => t);
    let stopped = false;
    let rafId = null;
    let timerId = null;
    if (popAnimations) popAnimations.push(() => {
      stopped = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
    });
    function done() {
      onComplete?.();
      resolve();
    }
    function tick() {
      if (stopped) { onStop?.(); reject(new Error('stopped')); return; }
      const elapsed = performance.now() - start;
      let t = Math.min(elapsed / duration, 1);
      t = easeFn(t);
      if (from && to && typeof from.lerp === 'function') {
        onUpdate?.(from.clone().lerp(to, t));
      } else if (from !== undefined && to !== undefined) {
        onUpdate?.(from + (to - from) * t);
      }
      if (t >= 1) { done(); return; }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    timerId = setTimeout(done, duration + 100);
  });
}
