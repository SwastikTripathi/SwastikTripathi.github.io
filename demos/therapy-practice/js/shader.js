// Fullscreen raymarched marble bust. Under the lens the marble turns to glass
// and a spiral galaxy is visible inside the head. Everything is procedural.

export const VERT = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;        // drawing buffer size, px
uniform float uTime;
uniform vec3 uLens;       // x, y (buffer px, gl origin), radius px
uniform float uLensOn;    // 0..1
uniform vec2 uTurn;       // yaw, pitch of the bust
uniform vec2 uOffset;     // screen placement of the bust (uv units)
uniform float uZoom;
uniform float uQuality;   // 0 phone, 1 desktop
uniform float uScale;     // css px -> buffer px

const float CAMY = -0.72;
const float CAMD = 9.0;
const float FOC = 1.9;

// ------------------------------------------------------------- noise
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 hash33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
float fbm3(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.07 + vec3(4.1, 1.3, 7.7); a *= 0.5; } return s; }

// ------------------------------------------------------------- sdf kit
float sdEll(vec3 p, vec3 r) { float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float sdCap(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float sdBox(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// ------------------------------------------------------------- the bust
float hairField(vec3 p) {
  // hairline: high on the forehead, low at the nape
  float line = 0.40 - 0.62 * smoothstep(0.65, -0.55, p.z);
  return p.y - line;
}

float headSdf(vec3 p) {
  vec3 q = vec3(abs(p.x), p.y, p.z);
  // cranium
  float d = sdEll(p - vec3(0.0, 0.28, -0.08), vec3(0.72, 0.8, 0.86));
  // face mass and jaw
  d = smin(d, sdEll(p - vec3(0.0, -0.16, 0.2), vec3(0.54, 0.64, 0.6)), 0.25);
  d = smin(d, sdEll(q - vec3(0.27, -0.5, 0.16), vec3(0.2, 0.2, 0.38)), 0.24);
  d = smin(d, sdEll(p - vec3(0.0, -0.74, 0.46), vec3(0.19, 0.16, 0.16)), 0.18);
  // face details only when close to the face
  if (length(p - vec3(0.0, -0.15, 0.72)) < 0.75) {
    d = smin(d, sdEll(q - vec3(0.33, -0.08, 0.5), vec3(0.19, 0.14, 0.18)), 0.16);         // cheekbones
    d = smin(d, sdEll(q - vec3(0.2, 0.18, 0.66), vec3(0.25, 0.085, 0.14)), 0.12);          // brow ridge
    d = smax(d, -sdEll(q - vec3(0.215, 0.03, 0.8), vec3(0.14, 0.085, 0.14)), 0.08);        // sockets
    d = smin(d, sdEll(q - vec3(0.215, 0.025, 0.655), vec3(0.105, 0.072, 0.1)), 0.035);     // eyes
    d = smax(d, -sdEll(q - vec3(0.215, 0.085, 0.76), vec3(0.1, 0.012, 0.04)), 0.02);       // upper lid crease
    d = smin(d, sdCap(p, vec3(0.0, 0.13, 0.78), vec3(0.0, -0.19, 0.97), 0.062), 0.08);    // nose bridge
    d = smin(d, sdEll(p - vec3(0.0, -0.2, 0.94), vec3(0.075, 0.06, 0.07)), 0.04);          // tip
    d = smin(d, sdEll(q - vec3(0.07, -0.23, 0.87), vec3(0.06, 0.05, 0.06)), 0.04);         // wings
    d = smax(d, -sdEll(q - vec3(0.05, -0.27, 0.92), vec3(0.025, 0.012, 0.03)), 0.01);      // nostrils
    d = smin(d, sdEll(p - vec3(0.0, -0.385, 0.775), vec3(0.15, 0.04, 0.068)), 0.05);       // upper lip
    d = smin(d, sdEll(p - vec3(0.0, -0.48, 0.75), vec3(0.13, 0.05, 0.068)), 0.05);      // lower lip
    d = smax(d, -sdEll(p - vec3(0.0, -0.435, 0.85), vec3(0.15, 0.01, 0.08)), 0.015);       // mouth line
    d = smax(d, -sdEll(p - vec3(0.0, -0.6, 0.8), vec3(0.12, 0.03, 0.06)), 0.05);           // chin dimple
  }
  // ears
  d = smin(d, sdEll(q - vec3(0.7, -0.02, -0.04), vec3(0.07, 0.19, 0.12)), 0.08);
  // hair: a cap of carved curls
  float hf = hairField(p);
  if (hf > -0.12) {
    float m = smoothstep(-0.05, 0.12, hf);
    float curls = sin(p.x * 23.0 + sin(p.z * 7.0)) * sin(p.y * 21.0 + p.z * 5.0) * sin(p.z * 22.0 + p.x * 4.0);
    d -= m * (0.055 + 0.03 * curls);
  }
  return d;
}

float bustSdf(vec3 p) {
  float d = headSdf(p);
  // neck
  d = smin(d, sdCap(p, vec3(0.0, -0.55, -0.1), vec3(0.0, -1.5, -0.16), 0.38), 0.3);
  // chest and shoulders, cut flat underneath
  float b = sdEll(p - vec3(0.0, -1.82, -0.16), vec3(1.32, 0.56, 0.6));
  b = smax(b, -(p.y + 2.08), 0.04);
  d = smin(d, b, 0.32);
  // socle and plinth
  float s = sdCap(p, vec3(0.0, -2.08, -0.16), vec3(0.0, -2.2, -0.16), 0.36);
  s = min(s, sdBox(p - vec3(0.0, -2.27, -0.16), vec3(0.72, 0.065, 0.6), 0.02));
  s = min(s, sdBox(p - vec3(0.0, -3.3, -0.16), vec3(0.62, 1.0, 0.52), 0.015));
  return min(d, s);
}

vec3 toLocal(vec3 p) {
  p.xz = rot(uTurn.x) * p.xz;
  p.yz = rot(uTurn.y) * p.yz;
  return p;
}

float map(vec3 pl) { return bustSdf(pl); }

vec3 calcNormal(vec3 p) {
  const vec2 e = vec2(0.0015, -0.0015);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.02 + 0.11 * float(i);
    occ += (h - map(p + h * n)) * sca;
    sca *= 0.82;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}

float lightOcc(vec3 p, vec3 l) {
  float s = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.06 * float(i) * float(i);
    s = min(s, 6.0 * map(p + l * h) / h);
  }
  return clamp(s, 0.0, 1.0);
}

bool boxHit(vec3 ro, vec3 rd, out float t0, out float t1) {
  vec3 bmin = vec3(-1.5, -4.4, -1.15), bmax = vec3(1.5, 1.3, 1.25);
  vec3 inv = 1.0 / rd;
  vec3 a = (bmin - ro) * inv, b = (bmax - ro) * inv;
  vec3 lo = min(a, b), hi = max(a, b);
  t0 = max(max(lo.x, lo.y), lo.z); t1 = min(min(hi.x, hi.y), hi.z);
  return t1 > max(t0, 0.0);
}

// pa: angular size of one pixel. eT/eC: closest graze and its edge coverage, for soft silhouettes
float trace(vec3 ro, vec3 rd, float pa, out float eT, out float eC) {
  eT = -1.0; eC = 0.0;
  float t0, t1;
  if (!boxHit(ro, rd, t0, t1)) return -1.0;
  float t = max(t0, 0.0);
  float best = 1e9;
  int steps = uQuality > 0.5 ? 110 : 84;
  for (int i = 0; i < 110; i++) {
    if (i >= steps) break;
    float h = map(ro + rd * t);
    float fp = pa * t;
    if (h < 0.35 * fp) return t;
    float r = h / fp;
    if (r < best) { best = r; eT = t; }
    t += h * 0.82;
    if (t > t1) break;
  }
  eC = 1.0 - smoothstep(0.35, 1.25, best);
  return -1.0;
}

// ------------------------------------------------------------- marble
vec3 marble(vec3 p) {
  float w = fbm(p * 1.4 + vec3(3.0));
  float v = abs(sin(p.x * 2.1 + p.y * 3.3 - p.z * 1.2 + w * 7.0));
  float vein = smoothstep(0.09, 0.0, v) * 0.55 + smoothstep(0.3, 0.0, v) * 0.12;
  float cloud = fbm(p * 4.0);
  vec3 base = mix(vec3(0.86, 0.83, 0.78), vec3(0.95, 0.93, 0.89), cloud);
  return mix(base, vec3(0.52, 0.5, 0.49), vein * 0.55);
}

// ------------------------------------------------------------- cosmos
vec3 stars(vec3 d, float bright) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float s = 55.0 * pow(2.0, float(i));
    vec3 q = d * s; vec3 id = floor(q); vec3 f = fract(q) - 0.5;
    vec3 h = hash33(id + float(i) * 17.0);
    vec3 o = (h - 0.5) * 0.55;
    float dist = length(f - o);
    float keep = step(0.86 - 0.04 * float(i), h.x);
    float tw = 0.75 + 0.25 * sin(uTime * (1.0 + 3.0 * h.z) + h.y * 40.0);
    float star = smoothstep(0.16, 0.0, dist) * keep * tw;
    vec3 tint = mix(vec3(0.62, 0.74, 1.0), vec3(1.0, 0.86, 0.68), h.y);
    c += star * tint * (1.6 - 0.45 * float(i)) * bright;
  }
  return c;
}

vec3 nebula(vec3 d) {
  float n = fbm3(d * 3.0 + vec3(0.0, uTime * 0.01, 0.0));
  float m = fbm3(d * 6.0 - vec3(uTime * 0.015));
  vec3 c = mix(vec3(0.01, 0.01, 0.03), vec3(0.16, 0.05, 0.22), smoothstep(0.45, 0.8, n));
  c += vec3(0.05, 0.12, 0.3) * smoothstep(0.5, 0.8, m);
  return c * 0.7;
}

// inside the head: a tilted spiral galaxy plus violet haze
float innerMask(vec3 p) {
  float a = sdEll(p - vec3(0.0, 0.26, -0.06), vec3(0.64, 0.72, 0.78));
  float b = sdEll(p - vec3(0.0, -0.18, 0.18), vec3(0.46, 0.56, 0.52));
  return smoothstep(0.02, -0.12, min(a, b));
}

const vec3 GC = vec3(0.0, 0.22, 0.0);
vec3 toGal(vec3 v) { v.yz = rot(-1.15) * v.yz; v.xy = rot(0.3) * v.xy; v.xz = rot(-0.4) * v.xz; return v; }

vec3 diskColor(vec2 q, float spin) {
  float r = length(q);
  float th = atan(q.y, q.x);
  float sp = th - 3.1 * log(r + 0.012) - spin;
  float a1 = max(0.5 + 0.5 * cos(2.0 * sp), 0.0);
  float arms = pow(a1, 4.0);
  float soft = pow(a1, 1.5);
  float lanes = pow(max(0.5 + 0.5 * cos(2.0 * sp + 0.55), 0.0), 14.0);
  vec2 qr = rot(spin) * q;
  float n = fbm3(vec3(qr * 11.0, 2.0));
  float fall = exp(-r * 3.3);
  float body = fall * (0.08 + 0.45 * soft + 1.7 * arms * (0.35 + 1.0 * n)) * (1.0 - 0.85 * lanes);
  // star knots strung along the arms
  vec2 g = qr * 85.0; vec2 cell = floor(g); vec2 f = fract(g) - 0.5;
  float hh = hash12(cell); vec2 o = vec2(hash12(cell + 7.1), hash12(cell + 3.3)) - 0.5;
  float knot = smoothstep(0.32, 0.0, length(f - o * 0.6)) * step(0.5, hh) * (0.25 + arms) * exp(-r * 1.6);
  vec3 armCol = mix(vec3(1.0, 0.8, 0.58), vec3(0.42, 0.58, 1.0), smoothstep(0.03, 0.33, r));
  vec3 pink = vec3(1.0, 0.32, 0.62) * pow(n, 3.0) * arms * 2.6;
  float core = exp(-r * r * 160.0) * 2.2 + exp(-r * r * 22.0) * 0.45;
  vec3 c = armCol * body * 2.4 + pink * fall + vec3(0.85, 0.9, 1.0) * knot * 1.3 + vec3(1.0, 0.88, 0.7) * core;
  return c * smoothstep(0.66, 0.38, r);
}

vec3 galaxyMarch(vec3 ro, vec3 rd) {
  vec3 col = vec3(0.0);
  vec3 gro = toGal(ro - GC), grd = toGal(rd);
  float spin = uTime * 0.12;
  // the disk itself: one crisp sample where the ray crosses the galactic plane
  if (abs(grd.y) > 1e-4) {
    float t = -gro.y / grd.y;
    if (t > 0.0) {
      float m = innerMask(ro + rd * t);
      if (m > 0.0) {
        vec3 gp = gro + grd * t;
        col += diskColor(gp.xz, spin) * m * min(1.0 / abs(grd.y), 2.5) * 0.62;
      }
    }
  }
  // halo and violet haze: a few soft volume samples
  float dt = 2.2 / 12.0;
  float tt = dt * (0.25 + 0.5 * hash12(gl_FragCoord.xy));
  for (int i = 0; i < 12; i++) {
    vec3 p = ro + rd * tt;
    float m = innerMask(p);
    if (m > 0.001) {
      vec3 g = toGal(p - GC) * vec3(1.0, 2.6, 1.0);
      float halo = exp(-dot(g, g) * 10.0);
      float hz = fbm3(p * 2.4 + vec3(uTime * 0.03));
      vec3 hazeCol = mix(vec3(0.18, 0.05, 0.3), vec3(0.03, 0.09, 0.32), hz) * smoothstep(0.45, 0.85, hz);
      col += (vec3(1.0, 0.78, 0.58) * halo * 0.8 + hazeCol * 0.55) * m * dt;
    }
    tt += dt;
  }
  return col;
}

// ------------------------------------------------------------- tone
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec2 frag = gl_FragCoord.xy;
  float lensR = uLens.z * uLensOn;
  vec2 dl = frag - uLens.xy;
  float ld = length(dl);
  float inLens = lensR > 1.0 ? smoothstep(lensR, lensR - 1.5 * uScale, ld) : 0.0;

  // magnify under the glass, with a touch of barrel near the rim
  vec2 f2 = frag;
  if (inLens > 0.0) {
    float rr = ld / max(lensR, 1.0);
    f2 = uLens.xy + dl * (0.8 + 0.12 * rr * rr);
  }

  vec2 uv = (f2 - 0.5 * uRes) / uRes.y;
  uv = (uv - uOffset) / uZoom;
  vec3 ro = vec3(0.0, CAMY, CAMD);
  vec3 rd = normalize(vec3(uv, -FOC));
  vec3 rol = toLocal(ro), rdl = toLocal(rd);

  // gallery wall: warm dark plaster with a spotlight pool behind the bust
  vec2 suv = (frag - 0.5 * uRes) / uRes.y;
  vec2 hc = uOffset + uZoom * vec2(0.0, 0.25 - CAMY) * FOC / CAMD;
  float pool = exp(-dot((suv - hc) * vec2(1.0, 0.8), (suv - hc) * vec2(1.0, 0.8)) * 5.0);
  float plaster = fbm3(vec3(suv * 7.0, 1.0));
  vec3 wall = vec3(0.016, 0.014, 0.012) * (0.8 + 0.4 * plaster) + vec3(0.16, 0.12, 0.08) * pool * 0.32;

  float pa = 1.0 / (uRes.y * uZoom * FOC);
  float eT, eC;
  float t = trace(rol, rdl, pa, eT, eC);
  float cov = 1.0;
  if (t < 0.0 && eC > 0.0) { t = eT; cov = eC; }
  vec3 col = wall;
  vec3 space = nebula(rd) + stars(rd, 0.9);
  vec3 lensCol = space;

  if (t > 0.0) {
    vec3 p = rol + rdl * t;
    vec3 n = calcNormal(p);
    // lights live in world space; rotate into local
    vec3 L1 = toLocal(normalize(vec3(-0.62, 0.72, 0.55)));
    vec3 L2 = toLocal(normalize(vec3(0.85, 0.05, 0.35)));
    vec3 L3 = toLocal(normalize(vec3(0.55, 0.45, -0.75)));
    vec3 V = -rdl;
    float ao = calcAO(p, n);
    float sh = uQuality > 0.5 ? lightOcc(p + n * 0.01, L1) : 1.0;
    float w = 0.28;
    float d1 = clamp((dot(n, L1) + w) / (1.0 + w), 0.0, 1.0) * mix(0.25, 1.0, sh);
    float d2 = clamp((dot(n, L2) + w) / (1.0 + w), 0.0, 1.0);
    float rim = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 3.0) * clamp(dot(n, L3) + 0.4, 0.0, 1.0);
    vec3 H = normalize(L1 + V);
    float spec = pow(clamp(dot(n, H), 0.0, 1.0), 48.0) * sh;
    vec3 alb = marble(p);
    // a hint of subsurface: light bleeds into the shadow side
    float sss = pow(clamp(dot(V, -L1) + 0.35, 0.0, 1.0), 2.0) * 0.18;
    vec3 c = alb * (vec3(1.0, 0.9, 0.76) * d1 * 1.45 + vec3(0.3, 0.36, 0.5) * d2 * 0.35 + vec3(0.12, 0.11, 0.1) * ao)
           + alb * vec3(1.0, 0.62, 0.45) * sss * ao
           + vec3(0.65, 0.78, 1.0) * rim * 0.55
           + vec3(1.0, 0.95, 0.85) * spec * 0.22;
    c *= mix(0.45, 1.0, ao);
    // plinth reads darker and stonier
    float plinth = step(p.y, -2.2);
    c *= mix(1.0, 0.55, plinth);
    // fade the plinth into the floor darkness
    c *= mix(1.0, 0.0, smoothstep(-2.6, -4.0, p.y));
    col = mix(wall, c, cov);

    // glass head under the lens
    if (inLens > 0.0) {
      float headish = smoothstep(-1.7, -1.3, p.y);
      float fres = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 3.6);
      vec3 rr = refract(rdl, n, 0.78);
      vec3 g = galaxyMarch(p, rdl);
      vec3 inner = g + stars(rr, 1.0) * 0.9 + nebula(rr) * 0.3;
      vec3 shell = inner + vec3(0.5, 0.66, 1.0) * fres * 0.6 + c * 0.012 + vec3(1.0, 0.95, 0.9) * spec * 0.1;
      // the stone body and plinth turn to dark glass, only the head holds the galaxy
      vec3 dark = space * 0.5 + vec3(0.5, 0.65, 1.0) * fres * 0.45 + c * 0.03;
      lensCol = mix(space, mix(dark, shell, headish), cov);
    }
  }

  col = mix(col, lensCol, inLens);

  // lens rim, glints and shadow
  if (lensR > 1.0) {
    float px = uScale;
    float ring = smoothstep(2.2 * px, 0.0, abs(ld - lensR));
    float a = atan(dl.y, dl.x);
    float glint = pow(0.5 + 0.5 * cos(a - 2.2), 10.0);
    col += vec3(0.95, 0.78, 0.5) * ring * (0.55 + 0.9 * glint) * uLensOn;
    float inner = smoothstep(7.0 * px, 0.0, abs(ld - (lensR - 6.0 * px)));
    vec3 spectral = 0.5 + 0.5 * cos(6.2831 * (ld / (14.0 * px)) + vec3(0.0, 2.1, 4.2));
    col += spectral * inner * 0.06 * uLensOn;
    float outer = smoothstep(lensR + 26.0 * px, lensR, ld) * (1.0 - inLens);
    col *= 1.0 - outer * 0.45 * uLensOn;
    // soft glass reflection
    float sheen = smoothstep(lensR, 0.0, length(dl - vec2(-0.35, 0.4) * lensR)) * inLens;
    col += vec3(0.9, 0.95, 1.0) * pow(sheen, 4.0) * 0.06;
  }

  // vignette, tone, grain
  vec2 vq = frag / uRes - 0.5;
  col *= 1.0 - dot(vq, vq) * 0.9;
  col = aces(col * 1.05);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash12(frag + fract(uTime * 7.0) * 113.0) - 0.5) * 0.028;
  outColor = vec4(col, 1.0);
}
`;
