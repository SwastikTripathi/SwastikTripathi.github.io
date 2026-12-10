// Procedural torn paper: canvas textures with ragged edges, a white fibrous rim, grain and fibres.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1D fractal noise built from random sines (cheap, smooth, seedable)
function wave(seed) {
  const r = rng(seed);
  const parts = Array.from({ length: 6 }, (_, k) => ({ f: (0.004 + r() * 0.01) * (k + 1) * 1.9, p: r() * 6.283, a: 1 / (k + 1.2) }));
  return (s) => parts.reduce((acc, q) => acc + Math.sin(s * q.f + q.p) * q.a, 0) / 1.6;
}

// Catmull-Rom through control points, closed or open
export function spline(pts, per = 24, closed = true) {
  const out = [];
  const n = pts.length;
  const get = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

// resample a polyline at a fixed spacing
export function resample(pts, step = 3, closed = true) {
  const src = closed ? [...pts, pts[0]] : pts;
  const out = [src[0]];
  let carry = 0;
  for (let i = 1; i < src.length; i++) {
    const [ax, ay] = src[i - 1], [bx, by] = src[i];
    const d = Math.hypot(bx - ax, by - ay);
    let s = step - carry;
    while (s <= d) { const t = s / d; out.push([ax + (bx - ax) * t, ay + (by - ay) * t]); s += step; }
    carry = d - (s - step);
  }
  return out;
}

// push every point along its normal by bias + amp * noise (positive = outward for CCW-in-screen paths)
export function ragged(pts, { amp = 4, bias = 0, seed = 1, jitter = 0.45 } = {}) {
  const w = wave(seed), r = rng(seed * 7 + 3), n = pts.length;
  // signed area to know which way is outward
  let area = 0;
  for (let i = 0; i < n; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n]; area += x1 * y2 - x2 * y1; }
  const sgn = area > 0 ? -1 : 1;
  let s = 0;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1]);
    const off = bias + amp * (w(s) * (1 - jitter) + (r() * 2 - 1) * jitter);
    return [p[0] + nx * off * sgn, p[1] + ny * off * sgn];
  });
}

export function pathOf(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

let grainPat = null;
function grainCanvas() {
  if (grainPat) return grainPat;
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), img = g.createImageData(256, 256), r = rng(99);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r();
    const dark = v < 0.5;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = dark ? 40 : 255;
    img.data[i + 3] = Math.floor(Math.pow(Math.abs(v - 0.5) * 2, 3) * 70);
  }
  g.putImageData(img, 0, 0);
  grainPat = c;
  return c;
}

// grain + fibres + a faint mottled tone, painted only on existing pixels
export function texturize(ctx, w, h, seed = 5, strength = 1) {
  const r = rng(seed);
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  // mottling
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = r() * h, rad = (0.08 + r() * 0.25) * Math.max(w, h);
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const light = r() > 0.5;
    gr.addColorStop(0, light ? `rgba(255,250,240,${0.07 * strength})` : `rgba(60,40,20,${0.06 * strength})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  }
  ctx.globalAlpha = 0.9 * strength;
  ctx.fillStyle = ctx.createPattern(grainCanvas(), "repeat");
  ctx.fillRect(0, 0, w, h);
  // fibres
  ctx.globalAlpha = 1;
  ctx.lineCap = "round";
  for (let i = 0; i < (w * h) / 2600; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.28, l = 4 + r() * 14;
    ctx.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.08 * strength})` : `rgba(40,25,10,${0.07 * strength})`;
    ctx.lineWidth = 0.6 + r() * 0.8;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  ctx.restore();
}

// A torn paper piece: white rim (larger, rougher) under the coloured face.
export function paperPiece(ctx, outline, color, { seed = 1, amp = 4, rim = 5, rimColor = "#f6efe2", grain = 1 } = {}) {
  const base = resample(outline, 3);
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
  const t = tmp.getContext("2d");
  if (rim > 0) { t.fillStyle = rimColor; pathOf(t, ragged(base, { amp: amp * 1.5, bias: rim, seed: seed + 11, jitter: 0.6 })); t.fill(); }
  t.fillStyle = color; pathOf(t, ragged(base, { amp, bias: 0, seed, jitter: 0.35 })); t.fill();
  texturize(t, w, h, seed + 3, grain);
  ctx.drawImage(tmp, 0, 0);
}

export function canvas(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; return c;
}

// clip-path polygon string for DOM cards with torn edges (percent based)
export function tornClip(seed, { depth = 1.2, steps = 28, sides = "tblr" } = {}) {
  const r = rng(seed), pts = [];
  const j = () => (r() * depth).toFixed(2);
  const S = sides;
  for (let i = 0; i <= steps; i++) pts.push(`${((i / steps) * 100).toFixed(2)}% ${S.includes("t") ? j() : 0}%`);
  const vs = Math.round(steps * 0.6);
  for (let i = 1; i <= vs; i++) pts.push(`${S.includes("r") ? (100 - r() * depth * 0.6).toFixed(2) : 100}% ${((i / vs) * 100).toFixed(2)}%`);
  for (let i = steps; i >= 0; i--) pts.push(`${((i / steps) * 100).toFixed(2)}% ${S.includes("b") ? (100 - r() * depth).toFixed(2) : 100}%`);
  for (let i = vs - 1; i >= 1; i--) pts.push(`${S.includes("l") ? (r() * depth * 0.6).toFixed(2) : 0}% ${((i / vs) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(",")})`;
}
