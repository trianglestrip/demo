import { MathUtils, Spherical, Vector3 } from '../three.js';
import { animateAsync } from '../generated/remaining-stubs.js';

export const EasingFunctions = {
  linear: t => t,
  easeIn: t => t * t,
  easeOut: t => t * (2 - t),
  easeInOut: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInSine: t => 1 - Math.cos(t * Math.PI / 2),
  easeOutSine: t => Math.sin(t * Math.PI / 2),
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => (--t) * t * t + 1,
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeInQuart: t => t * t * t * t,
  easeOutQuart: t => 1 - (--t) * t * t * t,
  easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
  easeInQuint: t => t * t * t * t * t,
  easeOutQuint: t => 1 + (--t) * t * t * t * t,
  easeInOutQuint: t => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
  bounceIn: t => 1 - EasingFunctions.bounceOut(1 - t),
  bounceOut: t => {
    if (t < 1 / 2.75) return 7.5625 * t * t;
    if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
  },
  bounceInOut: t => t < 0.5 ? (1 - EasingFunctions.bounceOut(1 - 2 * t)) / 2 : (1 + EasingFunctions.bounceOut(2 * t - 1)) / 2,
  backIn: t => t * t * (2.70158 * t - 1.70158),
  backOut: t => (--t) * t * (2.70158 * t + 1.70158) + 1,
  backInOut: t => {
    const s = 1.70158 * 1.525;
    if ((t *= 2) < 1) return 0.5 * (t * t * ((s + 1) * t - s));
    return 0.5 * ((t -= 2) * t * ((s + 1) * t + s) + 2);
  },
  elasticIn: t => t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI),
  elasticOut: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1,
  elasticInOut: t => t === 0 ? 0 : t === 1 ? 1 : t < 0.5
    ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * 2 * Math.PI / 4.5)) / 2
    : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * 2 * Math.PI / 4.5)) / 2 + 1,
};

function sphericalFromObject(e, t) {
  const offset = e.position.clone().sub(t);
  const spherical = new Spherical().setFromVector3(offset);
  return spherical.makeSafe();
}

function lerpAngle(a, b, t) {
  const delta = b - a;
  return delta >= Math.PI
    ? a + (delta - 2 * Math.PI) * t
    : delta <= -Math.PI
      ? a + (delta + 2 * Math.PI) * t
      : a + delta * t;
}

export function animateCameraToViewSpherical(activeCamera, view, duration, ease, driver, popAnimations, overrides) {
  const startTarget = activeCamera.target.clone();
  const tmpTarget = new Vector3();
  const tmpPos = new Vector3();
  const parent = activeCamera.cameraObject.parent;
  const up = activeCamera.cameraObject.up.clone();
  const startSpherical = sphericalFromObject({
    position: activeCamera.cameraObject.getWorldPosition(new Vector3()),
    up: parent ? up.transformDirection(parent.matrixWorld) : up,
  }, startTarget);
  const viewSpherical = sphericalFromObject(view, view.target);
  const spherical = new Spherical();

  function apply() {
    activeCamera.position.copy(parent ? parent.worldToLocal(tmpPos) : tmpPos);
    activeCamera.target.copy(tmpTarget);
    activeCamera.positionUpdated();
  }

  return animateAsync({
    from: 0,
    to: 1,
    duration,
    ease,
    driver,
    ...(overrides || {}),
    onUpdate: (t) => {
      spherical.phi = lerpAngle(startSpherical.phi, viewSpherical.phi, t);
      spherical.theta = lerpAngle(startSpherical.theta, viewSpherical.theta, t);
      spherical.radius = MathUtils.lerp(startSpherical.radius, viewSpherical.radius, t);
      tmpTarget.copy(startTarget).lerp(view.target, t);
      tmpPos.setFromSpherical(spherical).add(tmpTarget);
      apply();
    },
    onComplete: () => {
      tmpPos.copy(view.position);
      tmpTarget.copy(view.target);
      apply();
    },
    onStop: () => {
      throw new Error('Animation Stopped');
    },
  }, popAnimations);
}

export function generateUiConfig(...args) { return []; }
