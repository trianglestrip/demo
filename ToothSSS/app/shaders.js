/**
 * shaders.js — Tooth SSS 渲染管线全部 GLSL
 *
 * 管线：
 *   ① 几何 Pass ×3（同一网格，三个片元着色器）：
 *        light → RT_Light : RGB = 辐照度（直射漫反射 + 半球环境光），A = 牙体遮罩
 *        data  → RT_Data  : RGB = 世界法线（编码），A = 视空间线性深度
 *        attr  → RT_Attr  : v4: RGB = 线性顶点色, A = 烘焙厚度(mm)；v2: 厚度/AO/zone；v3: 贴图 albedo/厚度
 *   ② 可分离 SSS 高斯模糊：RT_Light → RT_BlurH → RT_BlurV
 *        逐通道不同 σ(R>G>B)，深度感知权重 + 牙体遮罩；二次间距采样，近密远疏
 *   ③ 合成 Pass → 画布：
 *        v4 顶点色分区（牙釉质 / 牙龈）× 扩散辐照度
 *        + 背光透射（Beer-Lambert 逐通道吸收 + 前向相位）+ 牙龈次表面散射
 *        + 切端乳光 + 环境反射 / 釉质光泽 / 清漆亮斑 / 背光轮廓光
 *        + ACES 色调映射、程序化影棚背景与背光光晕、暗角、抖动
 */

/* -------------------------------------------------------------------------- */
/*  几何 Pass（三次复用同一顶点着色器）                                         */
/* -------------------------------------------------------------------------- */
export const GEOM_VERT = /* glsl */ `
attribute float aThickness;
attribute float aAo;
attribute float aZone;
attribute vec3 aColor;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vModelPos;
varying float vThickness;
varying float vAo;
varying float vZone;
varying vec2 vUv2;
varying vec3 vColor;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vModelPos = position;
  vThickness = aThickness;
  vAo = aAo;
  vZone = aZone;
  vUv2 = uv;
  vColor = aColor;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const LIGHT_FRAG = /* glsl */ `
varying vec3 vWorldNormal;
varying float vAo;
varying vec2 vUv2;
varying vec3 vColor;

uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uFillDir;
uniform vec3 uFillColor;
uniform vec3 uRimDir;
uniform vec3 uRimColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform float uWrap;
uniform float uUseUv;
uniform sampler2D tAlbedo;

float saturate(float x) { return clamp(x, 0.0, 1.0); }

void main() {
  vec3 N = normalize(vWorldNormal);

  // 直接漫反射：wrapped Lambert，让明暗交界线天然柔和
  float kd = saturate((dot(N, uKeyDir) + uWrap) / (1.0 + uWrap));
  float fd = saturate((dot(N, uFillDir) + uWrap) / (1.0 + uWrap));
  float rd = saturate((dot(N, uRimDir) + uWrap) / (1.0 + uWrap));

  vec3 irradiance = uKeyColor * kd + uFillColor * fd + uRimColor * rd;

  // 半球环境光（乘以烘焙 AO）
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5) * vAo;
  irradiance += ambient;

  vec3 col = irradiance;
  if (uUseUv > 1.5) {
    // v4（Tooth-mode 扫描重建）：vColor 为线性顶点色（釉质 / 牙龈）；输出「顶点色 × 辐照度」，
    // 随后 SSS 模糊直接扩散颜色本身；同时用 SDF 烘焙 AO 压暗牙缝，找回体积感
    col *= mix(0.28, 1.0, vAo);
    col *= vColor;
  } else if (uUseUv > 0.5) {
    // v3（旧贴图模型）：贴图以原始 sRGB 值采样（NoColorSpace），这里统一 pow 2.2 转线性
    col *= mix(0.28, 1.0, vAo);
    vec3 tex = texture2D(tAlbedo, vUv2).rgb;
    col *= pow(max(tex, vec3(0.0)), vec3(2.2));
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

export const DATA_FRAG = /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vec3 N = normalize(vWorldNormal);
  float viewDepth = -(viewMatrix * vec4(vWorldPos, 1.0)).z;
  gl_FragColor = vec4(N * 0.5 + 0.5, viewDepth);
}
`;

export const ATTR_FRAG = /* glsl */ `
varying float vThickness;
varying float vAo;
varying float vZone;
varying vec2 vUv2;
varying vec3 vColor;
uniform float uUseUv;
uniform sampler2D tAlbedo;

void main() {
  // v4：RGB = 线性顶点色，A = 厚度
  // v3：逐像素采样贴图写入线性 albedo，A = 厚度
  // v2（程序化）：R = 厚度, G = AO, B = zone, A = 1
  if (uUseUv > 1.5) {
    gl_FragColor = vec4(vColor, vThickness);
  } else if (uUseUv > 0.5) {
    vec3 tex = texture2D(tAlbedo, vUv2).rgb;
    tex = pow(max(tex, vec3(0.0)), vec3(2.2));
    gl_FragColor = vec4(tex, vThickness);
  } else {
    gl_FragColor = vec4(vThickness, vAo, vZone, 1.0);
  }
}
`;

/* -------------------------------------------------------------------------- */
/*  全屏 Pass 通用顶点着色器                                                    */
/* -------------------------------------------------------------------------- */
export const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/* -------------------------------------------------------------------------- */
/*  可分离 SSS 高斯模糊（水平 / 垂直）                                          */
/* -------------------------------------------------------------------------- */
export const BLUR_FRAG = /* glsl */ `
#define TAPS 20

varying vec2 vUv;

uniform sampler2D tLight;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform vec2 uDir;            // (1,0) 水平 | (0,1) 垂直
uniform vec3 uSigma;          // 逐通道标准差（像素）
uniform float uDepthFalloff;  // 深度穿透衰减（每 mm）

float saturate(float x) { return clamp(x, 0.0, 1.0); }

void main() {
  // 显式 LOD 采样，避免循环内隐式导数告警
  vec4 center = textureLod(tLight, vUv, 0.0);
  if (center.a < 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float centerDepth = textureLod(tDepth, vUv, 0.0).a;
  vec3 sigma = max(uSigma, vec3(0.4));
  float maxSigma = max(sigma.r, max(sigma.g, sigma.b));

  vec3 acc = center.rgb;
  vec3 wsum = vec3(1.0);

  // 距离按 i² 增长：中心附近采样更密（照顾小 σ 的蓝通道），远端覆盖 3σ
  for (int i = 1; i <= TAPS; i++) {
    float fi = float(i) / float(TAPS);
    float dist = 3.0 * maxSigma * fi * fi;
    vec2 offset = uDir * dist * uTexel;

    vec2 uvA = vUv + offset;
    vec2 uvB = vUv - offset;
    vec4 sA = textureLod(tLight, uvA, 0.0);
    vec4 sB = textureLod(tLight, uvB, 0.0);
    float dA = textureLod(tDepth, uvA, 0.0).a;
    float dB = textureLod(tDepth, uvB, 0.0).a;

    // 深度感知：较远的背面样本只允许有限渗透，避免前景被背面污染
    float depthWA = saturate(1.0 - max(0.0, dA - centerDepth) * uDepthFalloff);
    float depthWB = saturate(1.0 - max(0.0, dB - centerDepth) * uDepthFalloff);

    // 逐通道高斯权重
    vec3 g = exp(-0.5 * (dist * dist) / (sigma * sigma));

    acc += sA.rgb * (sA.a * depthWA) * g + sB.rgb * (sB.a * depthWB) * g;
    wsum += (sA.a * depthWA + sB.a * depthWB) * g;
  }

  gl_FragColor = vec4(acc / max(wsum, vec3(1e-4)), 1.0);
}
`;

/* -------------------------------------------------------------------------- */
/*  合成 Pass                                                                  */
/* -------------------------------------------------------------------------- */
export const COMPOSITE_FRAG = /* glsl */ `
varying vec2 vUv;

uniform sampler2D tRaw;
uniform sampler2D tBlur;
uniform sampler2D tData;
uniform sampler2D tAttr;
uniform sampler2D tAlbedo;
uniform float uHasAlbedoMap;
uniform float uDebugAlbedo;

uniform int uViewMode;        // 0 成片 | 1 关闭 SSS | 2 散射缓冲 | 3 厚度图
uniform float uTime;
uniform float uAspect;
uniform float uTanHalfFov;
uniform mat3 uCamRot;
uniform float uExposure;

// ---- 材质 ----
uniform vec3 uColCervical;
uniform vec3 uColBody;
uniform vec3 uColIncisal;
uniform vec3 uColRoot;
uniform float uCool;
uniform float uSssStrength;
uniform float uTransStrength;
uniform float uTransPhase;
uniform vec3 uAbsorb;
uniform vec3 uTransTint;
uniform float uOpalStrength;

uniform float uF0;
uniform float uSpecBroad;
uniform float uSpecCoat;
uniform float uGlossExp;
uniform float uCoatExp;
uniform float uRough;
uniform float uEnvStrength;

// ---- 灯光 ----
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uBackDir;
uniform vec3 uBackColor;
uniform float uBackIntensity;
uniform vec3 uBackGlowColor;
uniform float uBackGlow;
uniform vec2 uBackUv;

float saturate(float x) { return clamp(x, 0.0, 1.0); }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i), b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, c * 12.92, step(c, vec3(0.0031308)));
}

vec3 acesFilm(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

/* 厚度热力图（输出 sRGB 显示色）：薄 → 明亮暖色，厚 → 深靛蓝 */
vec3 thicknessRamp(float t) {
  vec3 c0 = vec3(1.000, 0.965, 0.830);
  vec3 c1 = vec3(1.000, 0.710, 0.370);
  vec3 c2 = vec3(0.930, 0.440, 0.300);
  vec3 c3 = vec3(0.590, 0.280, 0.570);
  vec3 c4 = vec3(0.190, 0.210, 0.450);
  vec3 c5 = vec3(0.050, 0.070, 0.170);
  vec3 col = mix(c0, c1, smoothstep(0.00, 0.20, t));
  col = mix(col, c2, smoothstep(0.20, 0.42, t));
  col = mix(col, c3, smoothstep(0.42, 0.64, t));
  col = mix(col, c4, smoothstep(0.64, 0.84, t));
  col = mix(col, c5, smoothstep(0.84, 1.00, t));
  return col;
}

/* 程序化影棚背景 + 背光灯光晕（线性空间，返回线性颜色） */
vec3 background(vec2 uv) {
  vec2 p = (uv - vec2(0.46, 0.50)) * vec2(uAspect, 1.0);
  float r = length(p);

  // 深墨青基底：光源方向稍亮，四周沉入暗部
  vec3 base = mix(vec3(0.030, 0.074, 0.086), vec3(0.004, 0.011, 0.016), smoothstep(0.02, 0.70, r));
  base += vec3(0.012, 0.030, 0.036) * smoothstep(0.95, -0.05, uv.y) * 0.35;

  // 背光光源：暖色灯芯 + 紧凑双层光晕 + 极细环纹（避免冲淡暗部）
  vec2 lp = (uv - uBackUv) * vec2(uAspect, 1.0);
  float ld = length(lp);
  float halo = exp(-ld * 11.0) * 0.30 + exp(-ld * 4.6) * 0.075;
  float core = smoothstep(0.040, 0.008, ld);
  float ring = exp(-pow((ld - 0.155) * 15.0, 2.0)) * 0.022;
  base += uBackGlowColor * (halo + core * 0.90 + ring) * uBackGlow;
  return base;
}

/* 程序化影棚环境（用于釉质/清漆反射） */
vec3 studioEnv(vec3 d, float rough) {
  vec3 col = mix(vec3(0.020, 0.034, 0.044), vec3(0.052, 0.090, 0.110), smoothstep(-0.7, 0.9, d.y));

  // 主柔光箱：跟随主光方向
  float k = saturate(dot(d, normalize(uKeyDir)));
  col += uKeyColor * pow(k, mix(28.0, 3.0, rough)) * mix(1.35, 0.30, rough);

  // 冷色条形灯（右后上方）
  vec3 stripDir = normalize(vec3(0.66, 0.30, -0.42));
  float s = saturate(dot(d, stripDir));
  col += vec3(0.36, 0.62, 0.78) * pow(s, mix(34.0, 4.0, rough)) * mix(0.95, 0.22, rough);

  // 底部暖色反光板
  col += vec3(0.075, 0.052, 0.038) * smoothstep(0.05, -0.95, d.y);
  return col;
}

void main() {
  vec2 uv = vUv;
  vec4 rawT = texture2D(tRaw, uv);
  float mask = rawT.a;

  vec3 bg = linearToSrgb(acesFilm(background(uv) * uExposure));
  vec3 col = bg;

  if (mask > 0.002) {
    vec4 data = texture2D(tData, uv);
    vec4 attr = texture2D(tAttr, uv);

    float thick = (uHasAlbedoMap > 0.5) ? attr.a : attr.r;
    float ao = (uHasAlbedoMap > 0.5) ? 1.0 : attr.g;
    float zone = attr.b;

    vec3 toothCol;

    if (uViewMode == 3) {
      /* ---------- 厚度图 ---------- */
      float t = clamp(thick / 8.0, 0.0, 1.0);
      toothCol = thicknessRamp(t);
      // 等厚线：每 1 mm 一条细线
      float iso = abs(fract(thick + 0.5) - 0.5);
      toothCol *= mix(0.74, 1.0, smoothstep(0.012, 0.050, iso));
      // 轻微立体感（用 N·V 做一点明暗，避免完全平板）
      vec3 Nt = normalize(data.rgb * 2.0 - 1.0);
      float nr = saturate(dot(Nt, normalize(vec3(-0.35, 0.45, 0.82))));
      toothCol *= 0.80 + 0.26 * nr;
    } else {
      vec3 N = normalize(data.rgb * 2.0 - 1.0);
      float depth = data.a;
      vec2 ndc = uv * 2.0 - 1.0;
      vec3 viewPos = vec3(ndc.x * uTanHalfFov * uAspect, ndc.y * uTanHalfFov, -1.0) * depth;
      vec3 worldPos = cameraPosition + uCamRot * viewPos;
      vec3 V = normalize(cameraPosition - worldPos);
      float ndv = saturate(dot(N, V));

      /* ---------- 固有色分区 ---------- */
      float gumMask = 0.0;
      float incisalW = 0.0;
      float cervicalW = 0.0;
      float enamel = 0.0;
      float crownT = clamp(zone, 0.0, 1.0);
      float rootMask = (1.0 - smoothstep(-0.05, 0.03, zone)) * (1.0 - gumMask);
      float isCrown = (1.0 - rootMask) * (1.0 - gumMask);
      float rootDeep = smoothstep(0.0, 1.0, -zone) * (1.0 - gumMask);
      vec3 albedo = mix(uColCervical, uColBody, smoothstep(0.00, 0.40, crownT));
      albedo = mix(albedo, uColIncisal, smoothstep(0.56, 0.98, crownT) * uCool * isCrown);
      albedo = mix(albedo, uColRoot * mix(1.0, 0.82, rootDeep), rootMask);
      vec3 gumAlbedo = mix(vec3(0.62, 0.24, 0.28), vec3(0.78, 0.38, 0.40), smoothstep(2.0, 12.0, thick));
      gumAlbedo *= mix(0.82, 1.0, ao);
      albedo = mix(albedo, gumAlbedo, gumMask);
      float dentin = smoothstep(2.6, 5.2, thick) * smoothstep(0.06, 0.34, crownT) * (1.0 - smoothstep(0.72, 0.98, crownT)) * isCrown;
      albedo *= mix(vec3(1.0), vec3(1.03, 0.93, 0.80), dentin * 0.34);

      if (uHasAlbedoMap > 0.5) {
        vec3 tex = attr.rgb; // ATTR pass 已写入线性 albedo（v3 贴图 / v4 顶点色）
        // 牙龈：v4 顶点色中牙龈红通道显著占优（rd = r - max(g,b) ≥ 0.30）；釉质 rd ≈ 0.07–0.10
        float rd = tex.r - max(tex.g, tex.b);
        gumMask = smoothstep(0.17, 0.31, rd);
        enamel = 1.0 - gumMask;
        isCrown = enamel;
        rootMask = 0.0;
        crownT = clamp((tex.r + tex.g + tex.b) / 3.0, 0.0, 1.0);
        // 垂直分层（Tooth-mode：咬合面 |y|≈0.5 切端，CEJ/龈缘 |y|≈6–7）
        float wyT = abs(worldPos.y);
        incisalW = (1.0 - smoothstep(1.8, 4.4, wyT)) * enamel;
        cervicalW = smoothstep(4.0, 5.8, wyT) * (1.0 - smoothstep(7.2, 9.0, wyT)) * enamel;
        vec3 toothCol = tex * vec3(0.97, 0.91, 0.81);
        toothCol *= mix(vec3(1.0), vec3(1.0, 0.90, 0.78), cervicalW * 0.6);
        toothCol = mix(toothCol, toothCol * vec3(0.90, 0.95, 1.05) + 0.02, incisalW * 0.55);
        albedo = mix(toothCol, tex * vec3(1.0, 0.985, 0.975), gumMask);
      }

      vec3 rawIrr = rawT.rgb;
      vec3 blurIrr = texture2D(tBlur, uv).rgb;

      if (uDebugAlbedo > 0.5) {
        gl_FragColor = vec4(linearToSrgb(albedo), mask);
        return;
      }

      if (uViewMode == 2) {
        /* ---------- 散射缓冲：SSS 扩散后的辐射度（暖色温映射：暗 → 亮） ---------- */
        float lum = dot(blurIrr, vec3(0.28, 0.56, 0.16)) * (uHasAlbedoMap > 0.5 ? 2.0 : 1.0);
        vec3 c = mix(vec3(0.035, 0.078, 0.108), vec3(0.62, 0.26, 0.15), smoothstep(0.015, 0.48, lum));
        c = mix(c, vec3(1.00, 0.66, 0.34), smoothstep(0.38, 0.86, lum));
        c = mix(c, vec3(1.00, 0.94, 0.82), smoothstep(0.80, 1.24, lum));
        toothCol = c;
      } else {
        /* ---------- 成片 / 关闭 SSS 对照 ---------- */
        bool sssOn = (uViewMode == 0);
        // 散射权重：保留部分原始直接光以维持体感与对比，其余替换为扩散后的辐射度（柔和透亮）
        float sssW = sssOn ? clamp(uSssStrength, 0.0, 1.0) * 0.78 : 0.0;
        vec3 diffIrr;
        vec3 diffuse;
        if (uHasAlbedoMap > 0.5) {
          // 真实模型：RT_Light 已是 albedo × 辐照度，直接对辐射度做 SSS 混合
          diffIrr = rawIrr;
          diffuse = sssOn ? mix(rawIrr, blurIrr, sssW) : rawIrr;
          // 基底分级：釉质暖象牙 + 颈缘暖黄；牙龈保持顶点色
          vec3 toothMul = vec3(0.97, 0.91, 0.81);
          toothMul *= mix(vec3(1.0), vec3(1.0, 0.90, 0.78), cervicalW * 0.6);
          diffuse *= mix(mix(vec3(1.0), toothMul, enamel), vec3(1.0, 0.98, 0.97), gumMask);
          // 切端冷白通透（+ 轻微提亮）
          vec3 incisalTint = vec3(0.88, 0.93, 1.05);
          diffuse = mix(diffuse, diffuse * incisalTint + 0.035 * diffuse.g, incisalW * 0.55);
          // 釉质厚度分层：厚处偏暖象牙（牙本质透出），薄处偏冷白通透
          diffuse *= mix(vec3(1.0), vec3(1.06, 0.95, 0.82), smoothstep(3.0, 6.0, thick) * enamel * 0.75);
          diffuse *= mix(vec3(1.0), vec3(1.03, 1.07, 1.14), (1.0 - smoothstep(1.2, 4.2, thick)) * 0.35 * enamel);
          // 釉质细微不均（打破塑料感）
          float n1 = vnoise(vec2(worldPos.x * 2.1 + worldPos.z * 1.4, worldPos.y * 2.1));
          float n2 = vnoise(vec2(worldPos.x * 7.0 - worldPos.z * 4.0, worldPos.y * 6.5));
          float nv = 1.0 + ((n1 - 0.5) * 0.07 + (n2 - 0.5) * 0.035) * enamel;
          diffuse *= vec3(nv, nv * 0.995, nv * 0.985);
          // 牙龈黏膜细微色斑（打破塑料感）
          float gn1 = vnoise(vec2(worldPos.x * 5.5 + worldPos.z * 3.1, worldPos.y * 5.8));
          float gn2 = vnoise(vec2(worldPos.x * 14.0 - worldPos.z * 9.0, worldPos.y * 15.0));
          vec3 gumVar = vec3(1.0) + (gn1 - 0.5) * vec3(0.18, 0.11, 0.09) + (gn2 - 0.5) * vec3(0.08, 0.06, 0.05);
          diffuse *= mix(vec3(1.0), gumVar, gumMask);
        } else {
          diffIrr = sssOn ? mix(rawIrr, blurIrr, sssW) : rawIrr;
          diffuse = albedo * diffIrr;
        }

        vec3 trans = vec3(0.0);
        vec3 opal = vec3(0.0);
        if (sssOn) {
          float sssAmt = clamp(uSssStrength, 0.0, 1.0);
          float backLit = saturate((-dot(N, uBackDir) + 0.55) / 1.55);
          float phase = pow(saturate(dot(V, -uBackDir)), uTransPhase);
          float exitW = 0.40 + 0.60 * ndv;
          float rim = pow(1.0 - ndv, 2.0);

          if (uHasAlbedoMap > 0.5) {
            /* ---------- Tooth-mode（SDF 烘焙）：牙釉质 / 牙龈 按厚度做 SSS ---------- */
            float thinT = 1.0 - smoothstep(1.6, 5.4, thick);   // 牙冠薄处（切端 1–3mm 最薄）
            thinT = max(thinT, incisalW * 0.90);               // 切端三分之一：随高度渐透
            float thinG = 1.0 - smoothstep(4.0, 12.5, thick);  // 牙龈薄处（游离龈缘 / 龈乳头）
            float edge = pow(thinT, 1.4) * enamel;
            float toothMask = enamel;
            vec3 milkCol = mix(albedo, vec3(1.0), 0.30 * toothMask);

            // 体内散射提亮：薄处发光、厚处沉稳（用扩散后的辐射度，保持散射颜色）
            diffuse += blurIrr * mix(0.008, 0.11, thinT * thinT) * (0.65 + 0.35 * sssAmt) * enamel;
            // 牙龈次表面散射：红润散射叠加（薄龈缘更亮更透）
            diffuse += blurIrr * vec3(0.95, 0.23, 0.18) * gumMask * (0.10 + 0.22 * thinG) * (0.6 + 0.4 * sssAmt);

            // 边缘次表面辉光：散射光 + 背光共同点亮薄边（切端偏冷白）
            vec3 glowTooth = mix(vec3(1.0, 0.97, 0.94), vec3(0.83, 0.92, 1.08), incisalW * 0.75);
            vec3 glowTint = mix(glowTooth, vec3(0.96, 0.34, 0.26), gumMask);
            diffuse += glowTint * blurIrr * (edge * 0.30 + gumMask * thinG * 0.07) * sssAmt;
            diffuse += glowTint * uBackColor * uBackIntensity * 0.09 * (0.30 + 0.70 * backLit)
                     * (edge * 0.95 + gumMask * thinG * 0.28) * sssAmt;

            // 背光透射：切端冷白透亮，牙龈红润
            vec3 T = exp(-vec3(0.12, 0.27, 0.43) * thick);
            vec3 transTintUse = mix(vec3(1.0), albedo, 0.32);
            transTintUse = mix(transTintUse, vec3(0.80, 0.90, 1.06), incisalW * toothMask * 0.70);
            vec3 backTint = mix(uBackColor, vec3(0.84, 0.91, 1.08), incisalW * toothMask * 0.60);
            trans = transTintUse * T * backTint
                  * (uBackIntensity * uTransStrength * 0.24)
                  * (0.12 + 0.88 * backLit) * mix(0.10, 1.0, thinT) * phase * exitW * enamel;

            // 透射泛光：背光透过薄壁后溢出表面的柔光
            trans += milkCol * backTint * (uBackIntensity * uTransStrength * 0.045)
                   * thinT * (0.25 + 0.75 * thinT) * enamel;

            // 牙龈背光透射（薄龈缘红润透光）
            vec3 Tg = exp(-vec3(0.55, 1.30, 1.60) * thick);
            trans += vec3(0.95, 0.28, 0.22) * Tg * backTint * (uBackIntensity * uTransStrength * 0.15)
                   * (0.20 + 0.80 * backLit) * phase * exitW * gumMask * mix(0.25, 1.0, thinG);

            // 切端乳光（牙齿）：冷色掠射边缘
            opal = vec3(0.50, 0.73, 1.00) * rim * (0.45 + 0.55 * thinT) * (0.6 + 0.8 * thinT)
                 * uOpalStrength * toothMask * (0.55 + 0.35 * incisalW);

            // 透射轮廓光：薄边描边（牙齿冷白 / 牙龈红润轮廓光）
            vec3 rimCol = mix(vec3(1.0, 0.94, 0.86), vec3(0.96, 0.36, 0.28), gumMask);
            trans += rimCol * uBackColor * uBackIntensity * rim * (0.25 + 0.75 * mix(thinT, thinG, gumMask))
                   * 0.14 * mix(1.0, 0.85, gumMask);
            trans += vec3(0.96, 0.32, 0.24) * uBackColor * uBackIntensity * rim * 0.16
                   * (0.35 + 0.65 * backLit) * gumMask * sssAmt;
          } else {
            /* ---------- 程序化几何（备用） ---------- */
            float thin = smoothstep(6.2, 0.8, thick);
            vec3 T = exp(-uAbsorb * thick);
            float rootAtten = mix(1.0, 0.22, rootMask);
            float hairBack = saturate((-dot(N, uBackDir) + 0.42) / 1.42);
            float thickAtten = mix(0.30, 1.0, thin);
            float incisal = smoothstep(0.30, 0.92, crownT) * isCrown;
            vec3 transTintUse = uTransTint;
            trans = transTintUse * T * uBackColor * uBackIntensity * uTransStrength
                  * (0.15 + 0.85 * hairBack) * thickAtten * (0.65 + 0.35 * incisal)
                  * phase * exitW * rootAtten * (1.0 - gumMask);

            vec3 milkCol = mix(albedo, transTintUse, 0.35);
            float milkW = mix(0.02, 0.20, thin * thin) * (0.55 + 0.45 * incisal);
            diffuse += milkCol * diffIrr * milkW * (1.0 - gumMask);

            float halo = mix(0.0, 0.17, thin);
            trans += milkCol * uBackColor * uBackIntensity * uTransStrength
                   * halo * (0.30 + 0.70 * thin) * (1.0 - gumMask);

            opal = vec3(0.50, 0.73, 1.00) * rim * (0.40 + 0.60 * thin) * mix(0.70, 1.70, thin)
                 * (0.55 + 0.45 * incisal) * uOpalStrength * (1.0 - gumMask);
            trans += transTintUse * uBackColor * uBackIntensity * uTransStrength * rim
                   * (0.20 + 0.80 * thin) * 0.075 * (1.0 - gumMask);

            // 牙龈：柔和的红色次表面散射（背光透过薄龈缘）+ 湿润黏膜散射
            float gumThin = smoothstep(10.0, 1.2, thick);
            vec3 gumT = exp(-vec3(0.65, 1.25, 1.45) * thick);
            float gumBack = saturate((-dot(N, uBackDir) + 0.35) / 1.35);
            trans += vec3(0.90, 0.28, 0.28) * gumT * uBackColor * uBackIntensity * 0.75
                   * (0.25 + 0.75 * gumBack) * mix(0.30, 1.0, gumThin) * phase * gumMask;
            diffuse += vec3(0.18, 0.03, 0.04) * blurIrr * gumMask * 0.55;
            diffuse += vec3(0.10, 0.02, 0.02) * rawIrr * gumMask * 0.18;
          }
        }

        /* ---------- 高光：环境反射 + 釉质宽高光 + 清漆亮斑 + 背光轮廓光 ---------- */
        vec3 R = reflect(-V, N);
        float roughT = clamp(uRough, 0.0, 1.0);
        float roughG = clamp(uRough + 0.30, 0.0, 0.95);
        vec3 env = mix(studioEnv(R, roughT), studioEnv(R, roughG), gumMask);
        float fres = uF0 + (1.0 - uF0) * pow(1.0 - ndv, 5.0);
        vec3 spec = env * uEnvStrength * mix(0.50, 1.0, fres) * mix(0.65, 1.0, ao) * mix(1.30, 0.30, gumMask);

        float ndh = saturate(dot(N, normalize(V + uKeyDir)));
        float wrapL = saturate((dot(N, uKeyDir) + 0.20) / 1.20);
        float gExp = mix(uGlossExp, mix(uGlossExp, 14.0, 0.55), gumMask);
        float cExp = mix(uCoatExp, mix(uCoatExp, 140.0, 0.55), gumMask);
        spec += uKeyColor * (pow(ndh, gExp) * (gExp + 8.0) / 25.13) * wrapL * uSpecBroad * mix(1.18, 0.56, gumMask);
        spec += uKeyColor * (pow(ndh, cExp) * (cExp + 8.0) / 25.13) * wrapL * uSpecCoat * mix(1.12, 0.40, gumMask);

        vec3 Hb = normalize(V + uBackDir + vec3(0.0, 0.0, 1e-4));
        float ndhb = saturate(dot(N, Hb));
        float ndlb = saturate(dot(N, uBackDir));
        float be = uCoatExp * 0.42;
        spec += uBackColor * uBackIntensity * (pow(ndhb, be) * (be + 8.0) / 25.13) * ndlb * uSpecCoat * 0.45;

        if (uHasAlbedoMap > 0.5) {
          // 大面积柔光在湿润釉质 / 黏膜上的宽高光（「湿亮」光泽）：让门牙与牙龈有真实高光带
          vec3 Hf = normalize(vec3(-0.24, 0.42, 0.88));
          float sheen = pow(saturate(dot(N, Hf)), mix(14.0, 26.0, gumMask));
          spec += uKeyColor * sheen * mix(0.42, 0.05, gumMask) * (0.35 + 0.65 * ndv);
          // 右侧冷色条形灯的窄高光
          float kS = saturate(dot(R, normalize(vec3(0.52, 0.34, 0.78))));
          spec += vec3(0.62, 0.82, 0.98) * pow(kS, mix(26.0, 40.0, gumMask)) * mix(0.55, 0.10, gumMask);
        }

        vec3 c = diffuse + trans + opal + spec * mix(1.0, 0.55, gumMask);
        toothCol = linearToSrgb(acesFilm(c * uExposure));
      }
    }

    // 利用 RT_Light 的 MSAA 解析 alpha 作为边缘覆盖度，做轮廓抗锯齿
    col = mix(bg, toothCol, mask);
  }

  // 暗角（显示空间）
  float vig = smoothstep(1.32, 0.42, length((uv - 0.5) * vec2(uAspect * 0.70, 1.0)));
  col *= mix(0.74, 1.0, vig);

  // 细微抖动消除暗部渐变色带
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 97.0) - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;
