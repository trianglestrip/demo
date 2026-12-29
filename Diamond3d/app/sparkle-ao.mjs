/**
 * Diamond3d — runtime AO upgrade: GTAO-style horizon-based AO replacing the stock
 * spiral SAO shader of SSAOPass (same uniforms/packing/bilateral filter; toggleable).
 *
 * URL switches:
 *   ?ao=gtao   horizon-based ground-truth AO (default)
 *   ?ao=sa     original spiral SAO shader
 *   ?ao=off    disable SSAO pass entirely
 *   ?aoSlices=2&aoSteps=6&aoStrength=2.5&aoFloor=0.08&aoBias=0.004&aoRadius=1&aoIntensity=0.25
 *
 * Default strength 2.5 + floor 0.08: the old strength 3.0 mapping `1 - 3*(1-vis)`
 * clamped to pure black whenever visibility < 0.667, crushing ring crevices / wing holes
 * to 0 (4.9% of AO-affected pixels < 0.06 lum). 2.5 + 8% floor keeps contact depth while
 * cutting near-black pixels to ~1.5% (inter-reflection proxy; no pure black).
 *
 * Notes:
 *  - Uses existing GBuffer depth/normal (tNormalDepth), selection flag bit3 (SSAO cast)
 *    and writes AO to R + packed linear depth to GBA, so the stock bilateral filter
 *    (BilateralFilterPass) still runs unchanged.
 *  - Per-pixel/frame jitter (interleaved gradient noise + golden ratio * frameCount) is
 *    averaged by the existing 32-frame Progressive accumulation.
 */
export const SPARKLE_AO_DEFAULTS = {
  mode: 'gtao', // 'gtao' | 'sa' | 'off'
  slices: 2,
  steps: 6,
  strength: 2.5,
  bias: 0.004,
  radius: 1.0,
  intensity: 0.25,
  floor: 0.08, // AO lower bound: soft lift so deep crevices never crush to pure black
};

const GTAO_FRAGMENT = `
varying vec2 vUv;
uniform vec2 cameraNearFar;
uniform mat4 projection;
uniform vec2 screenSize;
uniform sampler2D tNormalDepth;
uniform sampler2D tGBufferFlags;
uniform vec4 saoData;
uniform vec4 saoBiasEpsilon;
uniform float frameCount;
uniform float uGtaoSlices;
uniform float uGtaoSteps;
uniform float uGtaoStrength;
uniform float uGtaoBias;
uniform float uGtaoFloor;

float unpack16_c(const in vec2 value) { return value.x + value.y / 255.0; }
float decodeDepthC(const in vec2 uv) {
  vec4 t = texture2D(tNormalDepth, uv);
  float d = unpack16_c(t.xy);
  return d * d;
}
float viewZFromDepthC(const in float d) { return -mix(cameraNearFar.x, cameraNearFar.y, d); }
vec3 viewPosFromZ(vec2 uv, float viewZ) {
  vec2 uv_ = 2.0 * uv - 1.0;
  float xe = -(uv_.x + projection[2][0]) * viewZ / projection[0][0];
  float ye = -(uv_.y + projection[2][1]) * viewZ / projection[1][1];
  return vec3(xe, ye, viewZ);
}
vec3 decodeNormalC(const in vec2 uv) {
  vec2 enc = texture2D(tNormalDepth, uv).zw;
  vec2 fenc = enc * 4.0 - 2.0;
  float f = dot(fenc, fenc);
  float g = sqrt(max(0.0, 1.0 - f / 4.0));
  return vec3(fenc * g, 1.0 - f / 2.0);
}
vec3 packFloatToRGB_c(const in float x) {
  const vec3 code = vec3(1.0, 255.0, 65025.0);
  vec3 pack = vec3(code * x);
  pack.gb = fract(pack.gb);
  pack.rg -= pack.gb * (1.0 / 256.0);
  return pack;
}
float selBitC(const in vec2 uv) {
  float a = texture2D(tGBufferFlags, uv).a;
  int n = int(a * 255.0 + 0.5);
  return float((n / 8) % 2);
}
float cavityAOC() {
  float cutoff = -0.65;
  float curvature = float(texture2D(tGBufferFlags, vUv).r * 255.0 + 0.5) / 255.0;
  curvature = 2.0 * curvature - 1.0;
  curvature = curvature * 4.0;
  float smoothCurvature = smoothstep(0.0, 1.0, curvature - cutoff);
  smoothCurvature += saoData.x;
  smoothCurvature = clamp(smoothCurvature, 0.0, 1.0);
  return 1.0 - smoothCurvature;
}
void main() {
  float centerD = decodeDepthC(vUv);
  float centerZ = viewZFromDepthC(centerD);
  vec3 P = viewPosFromZ(vUv, centerZ);
  vec3 N = decodeNormalC(vUv);
  // screen-space radius in pixels: same 0.09 factor as stock SSAO (saoData.z = radius * projScale)
  float radiusPx = clamp(0.09 * saoData.z / max(0.001, -P.z), 2.0, 160.0);
  // interleaved gradient noise + golden-ratio temporal jitter (averaged by Progressive frames)
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float jitter = fract(ign + frameCount * 0.61803398875);
  int slices = int(uGtaoSlices + 0.5);
  int steps = int(uGtaoSteps + 0.5);
  float visSum = 0.0;
  float sliceCount = 0.0;
  for (int s = 0; s < 4; s++) {
    if (s >= slices) break;
    sliceCount += 1.0;
    float angle = (float(s) + jitter) * 3.14159265 / float(slices);
    vec2 dir = vec2(cos(angle), sin(angle));
    float hPos = 0.0;
    float hNeg = 0.0;
    for (int i = 1; i <= 8; i++) {
      if (i > steps) break;
      float t = float(i) / float(steps);
      float distPx = radiusPx * t * t; // denser near the center
      vec2 off = dir * distPx / screenSize;
      vec2 uv1 = vUv + off;
      if (uv1.x > 0.0 && uv1.x < 1.0 && uv1.y > 0.0 && uv1.y < 1.0) {
        float d1 = decodeDepthC(uv1);
        if (d1 < 0.995) {
          bool cast1 = true;
          #if CHECK_GBUFFER_FLAG == 1
          cast1 = selBitC(uv1) > 0.5;
          #endif
          if (cast1) {
            vec3 Q1 = viewPosFromZ(uv1, viewZFromDepthC(d1));
            vec3 V1 = Q1 - P;
            float len1 = length(V1);
            if (len1 > 1e-4) {
              hPos = max(hPos, dot(V1 / len1, N) - uGtaoBias);
            }
          }
        }
      }
      vec2 uv2 = vUv - off;
      if (uv2.x > 0.0 && uv2.x < 1.0 && uv2.y > 0.0 && uv2.y < 1.0) {
        float d2 = decodeDepthC(uv2);
        if (d2 < 0.995) {
          bool cast2 = true;
          #if CHECK_GBUFFER_FLAG == 1
          cast2 = selBitC(uv2) > 0.5;
          #endif
          if (cast2) {
            vec3 Q2 = viewPosFromZ(uv2, viewZFromDepthC(d2));
            vec3 V2 = Q2 - P;
            float len2 = length(V2);
            if (len2 > 1e-4) {
              hNeg = max(hNeg, dot(V2 / len2, N) - uGtaoBias);
            }
          }
        }
      }
    }
    hPos = clamp(hPos, 0.0, 1.0);
    hNeg = clamp(hNeg, 0.0, 1.0);
    float visPos = sqrt(max(0.0, 1.0 - hPos * hPos));
    float visNeg = sqrt(max(0.0, 1.0 - hNeg * hNeg));
    visSum += 0.5 * (visPos + visNeg);
  }
  float vis = visSum / max(1.0, sliceCount);
  // strength: stock SSAO intensity 0.25 -> 1.0 base; uGtaoStrength >1 extrapolates darker crevices
  float strength = max(0.0, saoData.y * 4.0 * uGtaoStrength);
  float aoValue = clamp(1.0 - strength * (1.0 - vis), 0.0, 1.0);
  if (saoData.w > 0.5) {
    aoValue = max(aoValue, cavityAOC());
  }
  // soft floor: lift deepest occlusion so crevices never crush to pure black (inter-reflection proxy)
  aoValue = uGtaoFloor + (1.0 - uGtaoFloor) * clamp(aoValue, 0.0, 1.0);
  gl_FragColor.gba = packFloatToRGB_c(centerD);
  gl_FragColor.r = aoValue;
}
`;

let state = null;

function getSSAO(viewer) {
  const plugin = viewer.getPluginByType('SSAO');
  const pass = plugin && plugin.passes && plugin.passes.ssao && plugin.passes.ssao.passObject;
  return { plugin, pass };
}

function applyMode(viewer, mode, cfg) {
  const { plugin, pass } = getSSAO(viewer);
  if (!pass) { console.warn('[sparkle-ao] SSAOPass not found'); return false; }
  const mat = pass.material;
  if (!state) {
    state = {
      plugin, pass, mat,
      origFragment: mat.fragmentShader,
      origDefines: { ...mat.defines },
      origParams: { ...pass.parameters },
    };
  }
  if (mode === 'off') {
    if (plugin) plugin.enabled = false;
    pass.enabled = false;
    return true;
  }
  if (plugin) plugin.enabled = true;
  pass.enabled = true;
  if (mode === 'sa') {
    // preserve dynamically updated defines (e.g. CHECK_GBUFFER_FLAG set by SSAOPlugin.updateGBuffer)
    const checkFlag = mat.defines.CHECK_GBUFFER_FLAG;
    mat.fragmentShader = state.origFragment;
    Object.assign(mat.defines, state.origDefines);
    if (checkFlag !== undefined) mat.defines.CHECK_GBUFFER_FLAG = checkFlag;
    Object.assign(pass.parameters, state.origParams);
    mat.needsUpdate = true;
    return true;
  }
  // gtao
  const u = pass.uniforms || mat.uniforms;
  u.uGtaoSlices = u.uGtaoSlices || { value: cfg.slices };
  u.uGtaoSteps = u.uGtaoSteps || { value: cfg.steps };
  u.uGtaoStrength = u.uGtaoStrength || { value: cfg.strength };
  u.uGtaoBias = u.uGtaoBias || { value: cfg.bias };
  u.uGtaoFloor = u.uGtaoFloor || { value: cfg.floor };
  u.uGtaoSlices.value = cfg.slices;
  u.uGtaoSteps.value = cfg.steps;
  u.uGtaoStrength.value = cfg.strength;
  u.uGtaoBias.value = cfg.bias;
  u.uGtaoFloor.value = cfg.floor;
  if (!u.tGBufferFlags) u.tGBufferFlags = { value: null };
  pass.parameters.occlusionWorldRadius = cfg.radius;
  pass.parameters.intensity = cfg.intensity;
  mat.fragmentShader = GTAO_FRAGMENT;
  mat.defines.LINEAR_DEPTH = 1;
  mat.defines.PERSPECTIVE_CAMERA = 1;
  mat.defines.DEPTH_NORMAL_TEXTURE = 1;
  mat.defines.DEPTH_PACKING_MODE = 2;
  mat.defines.NUM_SAMPLES = 11;
  mat.defines.NUM_SPIRAL_TURNS = 3;
  mat.defines.CHECK_GBUFFER_FLAG = 1;
  mat.needsUpdate = true;
  return true;
}

export function installSparkleAO(viewer, options = {}) {
  const cfg = { ...SPARKLE_AO_DEFAULTS, ...options };
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('ao')) {
      const m = String(q.get('ao')).toLowerCase();
      if (['gtao', 'sa', 'off'].includes(m)) cfg.mode = m;
    }
    for (const k of ['aoSlices', 'aoSteps', 'aoStrength', 'aoBias', 'aoRadius', 'aoIntensity', 'aoFloor']) {
      if (q.has(k)) {
        const v = Number(q.get(k));
        if (Number.isFinite(v)) {
          const map = { aoSlices: 'slices', aoSteps: 'steps', aoStrength: 'strength', aoBias: 'bias', aoRadius: 'radius', aoIntensity: 'intensity', aoFloor: 'floor' };
          cfg[map[k]] = v;
        }
      }
    }
  } catch { /* ignore */ }

  const api = {
    setMode: (mode, over = {}) => applyMode(viewer, mode, { ...cfg, ...over }),
    getState: () => state,
    cfg,
  };
  window.__sparkleAO = api;
  const ok = applyMode(viewer, cfg.mode, cfg);
  console.info('[sparkle-ao]', JSON.stringify({ mode: cfg.mode, ok, cfg }));
  viewer.setDirty && viewer.setDirty();
  return { enabled: ok, cfg };
}
