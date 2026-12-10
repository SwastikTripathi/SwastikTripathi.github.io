// Food plates drawn in code, one per course. Top-down, like an overhead food photograph.
//   bake(ctx, w, h, col, R, S)        the dish, drawn once into the plate canvas
//   anim(ctx, w, h, t, dt, col, S)    steam, embers or glints, drawn only for the open plate (screen blend)

export const seedOf = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TAU = Math.PI * 2;

function noise(R) {
  const N = 256, p = new Float32Array(N * N);
  for (let i = 0; i < p.length; i++) p[i] = R();
  const g = (i, j) => p[((j & 255) << 8) | (i & 255)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
const fbm = (n, x, y, o = 4) => { let s = 0, a = 0.5, f = 1, m = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); m += a; a *= 0.5; f *= 2.03; } return s / m; };

let GRAIN;
function grain() {
  if (GRAIN) return GRAIN;
  const c = document.createElement("canvas"); c.width = c.height = 180;
  const x = c.getContext("2d"), d = x.createImageData(180, 180);
  for (let i = 0; i < 180 * 180; i++) { const v = 100 + Math.random() * 155; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); return (GRAIN = c);
}

// a low-res noise field painted with a colour ramp, scaled up smoothly: cheap textured surfaces
function field(w, h, R, ramp, { sc = 0.012, oct = 4, warp = 0, streak = 0, res = 0.25 } = {}) {
  const cw = Math.max(8, Math.round(w * res)), ch = Math.max(8, Math.round(h * res));
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const g = c.getContext("2d"), img = g.createImageData(cw, ch), n = noise(R);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    let x = (i / res) * sc, y = (j / res) * sc;
    if (streak) { x *= 0.18; y *= streak; }
    if (warp) { const q = fbm(n, x + 5.2, y + 1.3, 3); x += q * warp; y += q * warp; }
    const v = fbm(n, x, y, oct);
    const k = Math.max(0, Math.min(ramp.length - 1.001, v * (ramp.length - 1) * 1.25 - 0.12 * (ramp.length - 1)));
    const a = ramp[Math.floor(k)], b = ramp[Math.floor(k) + 1], f = k - Math.floor(k), o = (j * cw + i) * 4;
    img.data[o] = a[0] + (b[0] - a[0]) * f; img.data[o + 1] = a[1] + (b[1] - a[1]) * f; img.data[o + 2] = a[2] + (b[2] - a[2]) * f; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

function table(ctx, w, h, R, ramp, opts) {
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  ctx.drawImage(field(w, h, R, ramp, opts), 0, 0, w, h);
  // warm key light from top-left, falling off to the corners
  const g = ctx.createRadialGradient(w * 0.62, h * 0.3, 0, w * 0.62, h * 0.3, Math.max(w, h) * 0.85);
  g.addColorStop(0, "rgba(255,214,160,.14)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function finish(ctx, w, h) {
  ctx.save(); ctx.globalAlpha = 0.08; ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = ctx.createPattern(grain(), "repeat"); ctx.fillRect(0, 0, w, h); ctx.restore();
  const v = ctx.createRadialGradient(w * 0.6, h * 0.36, Math.min(w, h) * 0.3, w * 0.6, h * 0.36, Math.max(w, h) * 0.85);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
}
function shadow(ctx, x, y, r, a = 0.6, off = 0.08) {
  const g = ctx.createRadialGradient(x + r * off, y + r * off * 1.4, r * 0.7, x + r * off, y + r * off * 1.4, r * 1.18);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + r * off, y + r * off * 1.4, r * 1.18, 0, TAU); ctx.fill();
}
function glow(ctx, x, y, r, c, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgb(c, a)); g.addColorStop(1, rgb(c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// a ceramic plate: rim, well, glaze highlight and speckle
function plateDisc(ctx, x, y, r, R, { rim = [232, 226, 214], well = [240, 236, 228], speck = 0.5, lip = 0.8 } = {}) {
  shadow(ctx, x, y, r, 0.65);
  let g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, rgb(rim.map((v) => Math.min(255, v + 14)))); g.addColorStop(0.85, rgb(rim)); g.addColorStop(1, rgb(rim.map((v) => v * 0.7)));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  g = ctx.createRadialGradient(x + r * 0.08, y + r * 0.1, r * lip * 0.2, x, y, r * lip);
  g.addColorStop(0, rgb(well)); g.addColorStop(0.92, rgb(well.map((v) => v * 0.93))); g.addColorStop(1, rgb(well.map((v) => v * 0.8)));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * lip, 0, TAU); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = r * 0.025; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y, r * 0.93, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = r * 0.012;
  ctx.beginPath(); ctx.arc(x, y, r * lip * 0.99, Math.PI * 0.1, Math.PI * 0.5); ctx.stroke();
  for (let i = 0; i < 260 * speck; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * r * 0.98;
    ctx.fillStyle = `rgba(60,45,35,${0.15 + R() * 0.3})`;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.4 + R() * 1.2, 0, TAU); ctx.fill();
  }
}
function wobble(ctx, x, y, r, R, amt = 0.08, n = 28) {
  const ph = Array.from({ length: 4 }, () => R() * TAU);
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const k = 1 + amt * (Math.sin(a * 2 + ph[0]) * 0.5 + Math.sin(a * 3 + ph[1]) * 0.3 + Math.sin(a * 5 + ph[2]) * 0.2);
    const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
function leaf(ctx, x, y, len, ang, col, wid = 0.42, vein = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, -len * wid, 0, len * wid);
  g.addColorStop(0, rgb(col.map((v) => Math.min(255, v * 1.35)))); g.addColorStop(1, rgb(col.map((v) => v * 0.7)));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * wid, len, 0); ctx.quadraticCurveTo(len * 0.45, len * wid, 0, 0); ctx.fill();
  if (vein) { ctx.strokeStyle = "rgba(255,255,230,.28)"; ctx.lineWidth = Math.max(0.6, len * 0.03); ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke(); }
  ctx.restore();
}
function coriander(ctx, x, y, s, ang, R) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  for (let k = 0; k < 3; k++) {
    const a = -0.9 + k * 0.9, cx = Math.cos(a) * s * 0.55, cy = Math.sin(a) * s * 0.55;
    ctx.fillStyle = rgb([60 + R() * 30, 130 + R() * 40, 50 + R() * 20]);
    wobble(ctx, cx, cy, s * 0.36, R, 0.35, 18); ctx.fill();
    ctx.strokeStyle = "rgba(220,255,200,.25)"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx, cy); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ animated layers (screen blend: light only)
function steam(ctx, x, y, t, spread, height, n = 5, a = 0.11) {
  ctx.save(); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.22 + i / n) % 1, x0 = x + (i - (n - 1) / 2) * spread / n;
    const yy = y - ph * height, alpha = Math.sin(ph * Math.PI) * a;
    ctx.strokeStyle = `rgba(255,246,232,${alpha})`; ctx.lineWidth = spread * (0.1 + ph * 0.16);
    ctx.filter = `blur(${(6 + ph * 14).toFixed(1)}px)`;
    ctx.beginPath(); ctx.moveTo(x0, yy + height * 0.18);
    ctx.bezierCurveTo(x0 + Math.sin(t * 0.9 + i) * spread * 0.25, yy + height * 0.06, x0 - Math.sin(t * 0.7 + i * 2) * spread * 0.3, yy - height * 0.06, x0 + Math.sin(t * 0.5 + i) * spread * 0.2, yy - height * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
function glints(ctx, pts, t, r, c = [255, 240, 210]) {
  for (const [x, y, ph] of pts) {
    const k = Math.max(0, Math.sin(t * 1.6 + ph * 9)) ** 6;
    if (k < 0.02) continue;
    glow(ctx, x, y, r * (0.6 + k), c, 0.55 * k);
  }
}

const geom = (w, h, S, k = 0.42) => {
  const narrow = S.hs >= 1;
  return { cx: w * (narrow ? 0.54 : 0.6), cy: h * (narrow ? 0.33 : 0.37), r: Math.min(narrow ? w * 0.5 : w * 0.4, h * k) };
};

// ------------------------------------------------------------------ 1. pani puri
const puri = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[22, 20, 18], [34, 31, 28], [46, 42, 37], [30, 28, 25]], { sc: 0.02 });
    const { cx, cy, r } = geom(w, h, S); S.g = { cx, cy, r }; S.pts = [];
    plateDisc(ctx, cx, cy, r, R, { rim: [196, 186, 170], well: [214, 205, 190], speck: 1.2, lip: 0.84 });
    const gr = r * 0.25;
    shadow(ctx, cx, cy, gr, 0.5, 0.2);
    let g = ctx.createRadialGradient(cx - gr * 0.2, cy - gr * 0.2, gr * 0.1, cx, cy, gr);
    g.addColorStop(0, "rgba(150,200,90,.95)"); g.addColorStop(0.7, "rgba(70,130,50,.95)"); g.addColorStop(1, "rgba(30,70,30,.95)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, gr, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = gr * 0.07; ctx.beginPath(); ctx.arc(cx, cy, gr * 0.97, 0, TAU); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = gr * 0.05; ctx.beginPath(); ctx.arc(cx, cy, gr * 0.8, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
    for (let i = 0; i < 9; i++) { const a = R() * TAU, d = R() * gr * 0.6; leaf(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, gr * 0.22, R() * TAU, [60, 120, 50], 0.3, false); }
    S.glass = [cx, cy, gr];
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k / 6) * TAU + 0.2, d = r * 0.56, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, pr = r * 0.17;
      shadow(ctx, x, y, pr, 0.55, 0.16);
      g = ctx.createRadialGradient(x - pr * 0.35, y - pr * 0.4, pr * 0.1, x, y, pr);
      g.addColorStop(0, "#f2c578"); g.addColorStop(0.6, "#d08f3b"); g.addColorStop(1, "#8a4f1a");
      ctx.fillStyle = g; wobble(ctx, x, y, pr, R, 0.05); ctx.fill();
      for (let i = 0; i < 14; i++) { const b = R() * TAU, e = Math.sqrt(R()) * pr * 0.85; ctx.fillStyle = `rgba(${150 + R() * 60},${80 + R() * 40},20,.35)`; ctx.beginPath(); ctx.arc(x + Math.cos(b) * e, y + Math.sin(b) * e, pr * (0.04 + R() * 0.08), 0, TAU); ctx.fill(); }
      const hx = x + pr * 0.06, hy = y + pr * 0.04, hr = pr * 0.5;
      ctx.fillStyle = "#3a2210"; wobble(ctx, hx, hy, hr, R, 0.25, 14); ctx.fill();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = R() < 0.5 ? "#e3c07a" : "#c59a52"; ctx.beginPath(); ctx.arc(hx + (R() - 0.5) * hr, hy + (R() - 0.5) * hr, hr * (0.18 + R() * 0.12), 0, TAU); ctx.fill(); }
      ctx.strokeStyle = "#f0c33c"; ctx.lineWidth = Math.max(1, pr * 0.035); ctx.lineCap = "round";
      for (let i = 0; i < 14; i++) { const sx = hx + (R() - 0.5) * hr * 1.6, sy = hy + (R() - 0.5) * hr * 1.6, l = pr * (0.15 + R() * 0.2), aa = R() * TAU; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + Math.cos(aa) * l * 0.6, sy + Math.sin(aa + 1) * l * 0.4, sx + Math.cos(aa) * l, sy + Math.sin(aa) * l); ctx.stroke(); }
      coriander(ctx, hx + hr * 0.3, hy - hr * 0.3, pr * 0.22, R() * TAU, R);
      ctx.fillStyle = "rgba(255,240,210,.5)"; ctx.beginPath(); ctx.ellipse(x - pr * 0.45, y - pr * 0.5, pr * 0.2, pr * 0.08, -0.7, 0, TAU); ctx.fill();
      S.pts.push([x - pr * 0.45, y - pr * 0.5, R()]);
    }
    for (let i = 0; i < 7; i++) { const a = R() * TAU, d = r * (0.82 + R() * 0.06); ctx.fillStyle = "rgba(90,40,15,.85)"; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.008 + R() * 0.012), 0, TAU); ctx.fill(); }
    finish(ctx, w, h);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    const [x, y, r] = S.glass;
    for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; ctx.strokeStyle = `rgba(220,255,200,${0.35 * (1 - ph)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + r * 0.1, y + r * 0.05, r * 0.15 + ph * r * 0.7, 0, TAU); ctx.stroke(); }
    glints(ctx, S.pts, t, S.g.r * 0.08);
  },
};

// ------------------------------------------------------------------ 2. tandoor: paneer tikka on slate
const tandoor = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[38, 26, 18], [58, 40, 26], [74, 52, 34], [46, 32, 22]], { streak: 0.9, sc: 0.03 });
    const { cx, cy, r } = geom(w, h, S); S.g = { cx, cy, r };
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.32);
    const bw = r * 2.3, bh = r * 1.25;
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.filter = "blur(14px)"; ctx.fillRect(-bw / 2 + 14, -bh / 2 + 22, bw, bh); ctx.filter = "none";
    ctx.drawImage(field(bw, bh, R, [[30, 31, 33], [44, 45, 48], [36, 37, 40], [52, 53, 56]], { sc: 0.03, streak: 0.4 }), -bw / 2, -bh / 2, bw, bh);
    ctx.strokeStyle = "rgba(255,255,255,.08)"; ctx.lineWidth = 2; ctx.strokeRect(-bw / 2 + 1, -bh / 2 + 1, bw - 2, bh - 2);
    ctx.lineCap = "round";
    const sw = (lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-bw * 0.36, bh * 0.28); ctx.bezierCurveTo(-bw * 0.15, bh * 0.38, bw * 0.12, bh * 0.18, bw * 0.36, bh * 0.3); ctx.stroke(); };
    sw(r * 0.13, "#2f6d2a"); sw(r * 0.09, "#4f9a3a"); sw(r * 0.025, "rgba(230,255,200,.35)");
    ctx.strokeStyle = "#9a9a9e"; ctx.lineWidth = r * 0.025; ctx.beginPath(); ctx.moveTo(-bw * 0.46, -bh * 0.02); ctx.lineTo(bw * 0.46, -bh * 0.08); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = r * 0.008; ctx.beginPath(); ctx.moveTo(-bw * 0.46, -bh * 0.03); ctx.lineTo(bw * 0.46, -bh * 0.09); ctx.stroke();
    ctx.fillStyle = "#6b4a2a"; ctx.beginPath(); ctx.ellipse(-bw * 0.47, -bh * 0.02, r * 0.05, r * 0.035, 0, 0, TAU); ctx.fill();
    const kinds = ["p", "o", "p", "g", "p", "o", "p", "r", "p"];
    S.pts = [];
    kinds.forEach((k, i) => {
      const x = -bw * 0.36 + (i / (kinds.length - 1)) * bw * 0.72, y = -bh * 0.02 - (i / (kinds.length - 1)) * bh * 0.06 + (R() - 0.5) * 4, s = r * 0.17;
      ctx.save(); ctx.translate(x, y); ctx.rotate((R() - 0.5) * 0.5);
      ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.filter = "blur(6px)"; ctx.fillRect(-s / 2 + 6, -s / 2 + 8, s, s); ctx.filter = "none";
      if (k === "p") {
        const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
        g.addColorStop(0, "#f2a14e"); g.addColorStop(0.5, "#d9622a"); g.addColorStop(1, "#8f2f14");
        ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-s / 2, -s * 0.55, s, s * 1.1, s * 0.16); ctx.fill();
        ctx.fillStyle = "rgba(250,236,214,.9)"; ctx.beginPath(); ctx.roundRect(-s * 0.36, -s * 0.12, s * 0.5, s * 0.22, s * 0.08); ctx.fill();
        for (let c = 0; c < 9; c++) { ctx.fillStyle = `rgba(25,10,4,${0.4 + R() * 0.4})`; wobble(ctx, (R() - 0.5) * s * 0.8, (R() - 0.5) * s * 0.9, s * (0.05 + R() * 0.09), R, 0.4, 10); ctx.fill(); }
        S.pts.push([cx + Math.cos(-0.32) * x - Math.sin(-0.32) * y, cy + Math.sin(-0.32) * x + Math.cos(-0.32) * y, R()]);
      } else if (k === "o") {
        for (let l = 0; l < 3; l++) { ctx.strokeStyle = l % 2 ? "#e6b8c8" : "#b55a7a"; ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.arc(0, 0, s * (0.42 - l * 0.12), 0.3, Math.PI - 0.3); ctx.stroke(); }
      } else {
        const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0);
        const c0 = k === "g" ? ["#5ea13c", "#2c6a1e"] : ["#e2432a", "#8e1a10"];
        g.addColorStop(0, c0[0]); g.addColorStop(1, c0[1]); ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(-s * 0.4, -s * 0.5, s * 0.8, s, s * 0.3); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.ellipse(-s * 0.15, -s * 0.2, s * 0.08, s * 0.25, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "rgba(20,8,2,.5)"; ctx.beginPath(); ctx.arc(s * 0.1, s * 0.2, s * 0.1, 0, TAU); ctx.fill();
      }
      ctx.restore();
    });
    ctx.save(); ctx.translate(bw * 0.3, -bh * 0.32);
    ctx.fillStyle = "#9ccf3a"; ctx.beginPath(); ctx.arc(0, 0, r * 0.15, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#e8f5b8"; ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, Math.PI); ctx.fill();
    for (let s = 0; s < 5; s++) { ctx.strokeStyle = "rgba(160,200,60,.8)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); const a = (s + 0.5) / 5 * Math.PI; ctx.lineTo(Math.cos(a) * r * 0.11, Math.sin(a) * r * 0.11); ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? "rgba(220,170,190,.9)" : "rgba(170,80,120,.9)"; ctx.lineWidth = r * 0.025; ctx.beginPath(); ctx.arc(-bw * 0.32 + i * r * 0.12, -bh * 0.34 + (i % 2) * 8, r * (0.09 - i * 0.01), 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 400; i++) { ctx.fillStyle = `rgba(${180 + R() * 50},${60 + R() * 40},30,${0.25 + R() * 0.4})`; ctx.fillRect((R() - 0.5) * bw * 0.9, (R() - 0.5) * bh * 0.8, 1.6, 1.6); }
    ctx.restore();
    finish(ctx, w, h);
    S.sparks = Array.from({ length: 40 }, () => [R(), R(), R()]);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    const { cx, cy, r } = S.g;
    for (const [a, b, c] of S.sparks) {
      const ph = (t * (0.12 + c * 0.16) + a) % 1;
      const x = cx + (b - 0.5) * r * 2.2 + Math.sin(t * 2 + c * 9) * 10, y = cy + r * 0.1 - ph * h * 0.6;
      const al = Math.sin(ph * Math.PI) * (0.5 + c * 0.5);
      glow(ctx, x, y, 3 + c * 5, [255, 150, 60], al * 0.7);
      ctx.fillStyle = `rgba(255,220,160,${al})`; ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    }
    steam(ctx, cx, cy - r * 0.1, t, r * 1.6, r * 1.4, 4, 0.06);
    glints(ctx, S.pts, t, r * 0.07, [255, 200, 140]);
  },
};

// ------------------------------------------------------------------ 3. dal: black dal, cream, butter
const dal = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[60, 44, 30], [86, 62, 40], [104, 76, 50], [70, 50, 34]], { streak: 1.1, sc: 0.028 });
    const { cx, cy, r } = geom(w, h, S); S.g = { cx, cy, r };
    const nx = cx - r * 1.25, ny = cy + r * 0.55, nr = r * 0.62;
    shadow(ctx, nx, ny, nr, 0.55);
    let g = ctx.createRadialGradient(nx, ny, nr * 0.1, nx, ny, nr);
    g.addColorStop(0, "#f0d6a2"); g.addColorStop(0.8, "#d9a865"); g.addColorStop(1, "#a86f34");
    ctx.fillStyle = g; ctx.save(); ctx.translate(nx, ny); ctx.scale(1.25, 0.85); wobble(ctx, 0, 0, nr * 0.85, R, 0.1); ctx.restore(); ctx.fill();
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * nr * 0.8; ctx.fillStyle = `rgba(${50 + R() * 40},${25 + R() * 20},10,${0.5 + R() * 0.4})`; ctx.save(); ctx.translate(nx + Math.cos(a) * d * 1.2, ny + Math.sin(a) * d * 0.8); wobble(ctx, 0, 0, nr * (0.03 + R() * 0.07), R, 0.5, 10); ctx.restore(); ctx.fill(); }
    ctx.fillStyle = "rgba(255,220,120,.25)"; ctx.beginPath(); ctx.ellipse(nx, ny, nr * 0.8, nr * 0.5, 0, 0, TAU); ctx.fill();
    shadow(ctx, cx, cy, r * 0.92, 0.7);
    g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r * 0.92);
    g.addColorStop(0, "#f3d38a"); g.addColorStop(0.55, "#b8862f"); g.addColorStop(1, "#5a3b10");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 0.92, 0, TAU); ctx.fill();
    ctx.fillStyle = "#2a160e"; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.79, 0, TAU); ctx.clip();
    ctx.drawImage(field(r * 1.6, r * 1.6, R, [[42, 16, 10], [70, 28, 16], [96, 44, 22], [58, 22, 12]], { sc: 0.05, warp: 2.5, res: 0.35 }), cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6);
    g = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 0.8); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.lineCap = "round";
    for (const [lw, c] of [[r * 0.06, "rgba(250,244,230,.85)"], [r * 0.025, "rgba(255,255,255,.7)"]]) {
      ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const a = i * 0.12, d = r * 0.04 + i * r * 0.0048; const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    g = ctx.createRadialGradient(cx + r * 0.22, cy - r * 0.2, 0, cx + r * 0.22, cy - r * 0.2, r * 0.18);
    g.addColorStop(0, "rgba(255,236,150,1)"); g.addColorStop(0.5, "rgba(250,200,70,.8)"); g.addColorStop(1, "rgba(230,160,40,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + r * 0.22, cy - r * 0.2, r * 0.18, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff3bf"; ctx.beginPath(); ctx.roundRect(cx + r * 0.16, cy - r * 0.26, r * 0.12, r * 0.1, r * 0.03); ctx.fill();
    for (let i = 0; i < 6; i++) coriander(ctx, cx + (R() - 0.5) * r * 0.9, cy + (R() - 0.5) * r * 0.9, r * 0.07, R() * TAU, R);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,${180 + R() * 60},90,${0.15 + R() * 0.25})`; ctx.beginPath(); ctx.arc(cx + (R() - 0.5) * r * 1.4, cy + (R() - 0.5) * r * 1.4, 1 + R() * 3, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = "rgba(255,240,200,.6)"; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
    S.pts = [[cx + r * 0.22, cy - r * 0.22, 0.2], [cx - r * 0.3, cy - r * 0.78, 0.6], [cx + r * 0.1, cy + r * 0.1, 0.9]];
    finish(ctx, w, h);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    const { cx, cy, r } = S.g;
    steam(ctx, cx, cy - r * 0.1, t, r * 1.2, r * 1.5, 5, 0.12);
    glints(ctx, S.pts, t, r * 0.09);
  },
};

// ------------------------------------------------------------------ 4. meen moilee on banana leaf
const moilee = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[70, 58, 44], [96, 82, 64], [118, 100, 78], [84, 70, 54]], { streak: 1.2, sc: 0.03 });
    const { cx, cy, r } = geom(w, h, S); S.g = { cx, cy, r };
    ctx.save(); ctx.translate(cx - r * 0.1, cy + r * 0.05); ctx.rotate(-0.42);
    const L = r * 2.6, Wd = r * 1.05;
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.filter = "blur(16px)"; ctx.beginPath(); ctx.ellipse(12, 20, L / 2, Wd / 2, 0, 0, TAU); ctx.fill(); ctx.filter = "none";
    let g = ctx.createLinearGradient(0, -Wd / 2, 0, Wd / 2);
    g.addColorStop(0, "#5aa04a"); g.addColorStop(0.48, "#2f7a2e"); g.addColorStop(0.52, "#3b8a36"); g.addColorStop(1, "#1f5a22");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-L / 2, -Wd * 0.38); ctx.quadraticCurveTo(0, -Wd * 0.6, L / 2, -Wd * 0.3); ctx.lineTo(L / 2, Wd * 0.34); ctx.quadraticCurveTo(0, Wd * 0.6, -L / 2, Wd * 0.4); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = -60; i <= 60; i++) { const x = (i / 60) * L * 0.5; ctx.strokeStyle = `rgba(${i % 3 ? 20 : 160},${i % 3 ? 60 : 210},${i % 3 ? 20 : 120},${i % 3 ? 0.18 : 0.12})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + Wd * 0.12, -Wd * 0.3, x + Wd * 0.16, -Wd); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + Wd * 0.12, Wd * 0.3, x + Wd * 0.16, Wd); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = "#a9c96a"; ctx.lineWidth = r * 0.035; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, -Wd * 0.02); ctx.stroke();
    ctx.restore();
    const bx = cx + r * 0.1, by = cy - r * 0.02, br = r * 0.78;
    plateDisc(ctx, bx, by, br, R, { rim: [236, 232, 224], well: [244, 240, 232], speck: 0.2, lip: 0.86 });
    ctx.save(); ctx.beginPath(); wobble(ctx, bx, by, br * 0.8, R, 0.03); ctx.clip();
    ctx.drawImage(field(br * 1.6, br * 1.6, R, [[236, 196, 92], [246, 214, 120], [250, 226, 150], [232, 186, 80]], { sc: 0.04, warp: 2, res: 0.35 }), bx - br * 0.8, by - br * 0.8, br * 1.6, br * 1.6);
    for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(230,110,30,${0.2 + R() * 0.3})`; ctx.beginPath(); ctx.arc(bx + (R() - 0.5) * br * 1.5, by + (R() - 0.5) * br * 1.5, 1 + R() * 5, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(bx - br * 0.05, by + br * 0.05); ctx.rotate(0.35);
    ctx.fillStyle = "rgba(120,70,10,.35)"; ctx.filter = "blur(5px)"; ctx.beginPath(); ctx.ellipse(6, 8, br * 0.5, br * 0.24, 0, 0, TAU); ctx.fill(); ctx.filter = "none";
    g = ctx.createLinearGradient(0, -br * 0.24, 0, br * 0.24);
    g.addColorStop(0, "#f7e4b8"); g.addColorStop(0.6, "#e8b860"); g.addColorStop(1, "#b87a2a");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-br * 0.5, 0); ctx.bezierCurveTo(-br * 0.4, -br * 0.28, br * 0.4, -br * 0.26, br * 0.5, -br * 0.02); ctx.bezierCurveTo(br * 0.42, br * 0.22, -br * 0.4, br * 0.26, -br * 0.5, 0); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,240,.45)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) { const x = -br * 0.36 + i * br * 0.12; ctx.beginPath(); ctx.moveTo(x, -br * 0.18); ctx.quadraticCurveTo(x + br * 0.05, 0, x, br * 0.18); ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < 7; i++) { const a = R() * TAU, d = br * (0.35 + R() * 0.35); leaf(ctx, bx + Math.cos(a) * d, by + Math.sin(a) * d, br * 0.2, R() * TAU, [40, 90, 30], 0.34); }
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(bx + (R() - 0.2) * br * 0.8, by - br * 0.4 + R() * br * 0.2); ctx.rotate(R() * TAU); g = ctx.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, "#e2402a"); g.addColorStop(1, "#7a140a"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, br * 0.13, br * 0.035, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    for (let i = 0; i < 70; i++) { ctx.fillStyle = "rgba(30,20,10,.8)"; ctx.beginPath(); ctx.arc(bx + (R() - 0.5) * br * 1.3, by + (R() - 0.5) * br * 1.3, 1.2 + R(), 0, TAU); ctx.fill(); }
    ctx.restore();
    S.pts = Array.from({ length: 6 }, () => [bx + (R() - 0.5) * br, by + (R() - 0.5) * br, R()]);
    const kx = cx - r * 1.2, ky = cy + r * 0.45;
    shadow(ctx, kx, ky, r * 0.28, 0.5);
    g = ctx.createRadialGradient(kx, ky, 0, kx, ky, r * 0.28); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.75, "#f1e8d8"); g.addColorStop(0.8, "#6a4426"); g.addColorStop(1, "#3a2414");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, ky, r * 0.28, 0, TAU); ctx.fill();
    finish(ctx, w, h);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    const { cx, cy, r } = S.g;
    steam(ctx, cx + r * 0.1, cy - r * 0.1, t, r * 1.1, r * 1.3, 4, 0.1);
    glints(ctx, S.pts, t, r * 0.08, [255, 236, 170]);
  },
};

// ------------------------------------------------------------------ 5. dum biryani in a sealed handi
const biryani = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[26, 22, 20], [40, 34, 30], [52, 44, 38], [34, 29, 26]], { sc: 0.018, warp: 1.5 });
    const { cx, cy, r } = geom(w, h, S, 0.44); S.g = { cx, cy, r };
    shadow(ctx, cx, cy, r, 0.75);
    let g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r);
    g.addColorStop(0, "#f5b27a"); g.addColorStop(0.45, "#b8582a"); g.addColorStop(0.85, "#6e2a10"); g.addColorStop(1, "#3a1406");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    for (let i = 0; i < 60; i++) { ctx.strokeStyle = `rgba(255,${200 + R() * 40},170,${0.04 + R() * 0.06})`; ctx.lineWidth = 1 + R() * 2; ctx.beginPath(); ctx.arc(cx, cy, r * (0.86 + R() * 0.13), R() * TAU, R() * TAU); ctx.stroke(); }
    ctx.lineCap = "round";
    const seal = (a0, a1) => {
      for (const [lw, c] of [[r * 0.13, "#8a5a2a"], [r * 0.11, "#d9a866"], [r * 0.06, "#ecc690"]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, a0, a1); ctx.stroke(); }
      for (let i = 0; i < 40; i++) { const a = a0 + R() * (a1 - a0), d = r * (0.76 + R() * 0.08); ctx.fillStyle = `rgba(110,60,20,${0.3 + R() * 0.4})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1 + R() * 3, 0, TAU); ctx.fill(); }
    };
    seal(-0.2, Math.PI * 1.5);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.73, 0, TAU); ctx.clip();
    ctx.fillStyle = "#e9dcc0"; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    const pat = field(r * 1.5, r * 1.5, R, [[250, 244, 228], [246, 232, 200], [242, 180, 70], [230, 120, 30]], { sc: 0.03, res: 0.3 });
    ctx.drawImage(pat, cx - r * 0.75, cy - r * 0.75, r * 1.5, r * 1.5);
    const n = Math.round(r * r * 0.11);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, d = Math.sqrt(R()) * r * 0.74, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      const sf = R(); ctx.fillStyle = sf < 0.12 ? "#f0a43c" : sf < 0.2 ? "#f6c766" : sf < 0.24 ? "#d8742a" : `rgba(255,252,242,${0.7 + R() * 0.3})`;
      ctx.save(); ctx.translate(x, y); ctx.rotate(R() * Math.PI); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.028, r * 0.008, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.65; ctx.strokeStyle = `rgba(${110 + R() * 40},${50 + R() * 20},15,.9)`; ctx.lineWidth = r * 0.012; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.03 + R() * 0.03), R() * TAU, R() * TAU + 2.5); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.6; leaf(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.08, R() * TAU, [50, 120, 50], 0.45); }
    const ex = cx + r * 0.25, ey = cy + r * 0.18;
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(ex + 3, ey + 4, r * 0.13, r * 0.1, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fbf8f0"; ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.13, r * 0.1, 0.4, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r * 0.06); g.addColorStop(0, "#ffd34a"); g.addColorStop(1, "#f0a020"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, r * 0.06, 0, TAU); ctx.fill();
    for (let i = 0; i < 30; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.7, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, b = R() * TAU; ctx.strokeStyle = "#c8341a"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(b) * 5, y + Math.sin(b + 1) * 5, x + Math.cos(b) * r * 0.05, y + Math.sin(b) * r * 0.05); ctx.stroke(); }
    g = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, r * 0.74); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(40,10,0,.6)"); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    seal(Math.PI * 1.56, Math.PI * 1.92);
    ctx.strokeStyle = "rgba(255,230,200,.6)"; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(cx, cy, r * 0.96, Math.PI * 1.05, Math.PI * 1.4); ctx.stroke();
    const rx = cx - r * 1.15, ry = cy - r * 0.35;
    plateDisc(ctx, rx, ry, r * 0.3, R, { rim: [120, 70, 40], well: [244, 238, 226], speck: 0.3, lip: 0.8 });
    for (let i = 0; i < 20; i++) { ctx.fillStyle = R() < 0.5 ? "rgba(80,150,60,.8)" : "rgba(200,60,40,.7)"; ctx.fillRect(rx + (R() - 0.5) * r * 0.36, ry + (R() - 0.5) * r * 0.36, 3, 3); }
    S.pts = [[ex - r * 0.04, ey - r * 0.04, 0.1], [cx - r * 0.5, cy - r * 0.62, 0.5], [cx + r * 0.6, cy + r * 0.55, 0.8]];
    finish(ctx, w, h);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    const { cx, cy, r } = S.g;
    steam(ctx, cx, cy - r * 0.05, t, r * 1.3, r * 1.6, 6, 0.13);
    steam(ctx, cx + r * 0.55, cy - r * 0.55, t + 2, r * 0.5, r * 0.9, 3, 0.1);
    glints(ctx, S.pts, t, r * 0.08);
  },
};

// ------------------------------------------------------------------ 6. kesar kulfi, pistachio, rose
const kulfi = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[58, 26, 34], [78, 38, 46], [96, 50, 58], [66, 30, 40]], { sc: 0.016, warp: 1.2 });
    const { cx, cy, r } = geom(w, h, S); S.g = { cx, cy, r };
    plateDisc(ctx, cx, cy, r * 0.95, R, { rim: [30, 30, 34], well: [42, 42, 46], speck: 0.6, lip: 0.84 });
    ctx.save(); ctx.globalAlpha = 0.9;
    let g = ctx.createRadialGradient(cx + r * 0.1, cy + r * 0.1, 0, cx + r * 0.1, cy + r * 0.1, r * 0.55);
    g.addColorStop(0, "rgba(220,60,90,.9)"); g.addColorStop(1, "rgba(150,20,50,.0)"); ctx.fillStyle = g; wobble(ctx, cx + r * 0.1, cy + r * 0.1, r * 0.55, R, 0.12); ctx.fill(); ctx.restore();
    S.pts = [];
    for (const [dx, dy, a] of [[-0.12, -0.08, -0.55], [0.2, 0.15, -0.3]]) {
      const x = cx + dx * r, y = cy + dy * r;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.filter = "blur(10px)"; ctx.beginPath(); ctx.roundRect(-r * 0.5 + 10, -r * 0.15 + 14, r * 0.9, r * 0.3, r * 0.15); ctx.fill(); ctx.filter = "none";
      ctx.fillStyle = "#c9a074"; ctx.beginPath(); ctx.roundRect(r * 0.3, -r * 0.035, r * 0.42, r * 0.07, r * 0.03); ctx.fill();
      g = ctx.createLinearGradient(0, -r * 0.15, 0, r * 0.15);
      g.addColorStop(0, "#fff2d0"); g.addColorStop(0.45, "#f4d48e"); g.addColorStop(1, "#d9a04a");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.1); ctx.quadraticCurveTo(-r * 0.55, 0, -r * 0.5, r * 0.1); ctx.lineTo(r * 0.36, r * 0.15); ctx.quadraticCurveTo(r * 0.42, 0, r * 0.36, -r * 0.15); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${200 + R() * 40},${120 + R() * 40},40,${0.2 + R() * 0.3})`; ctx.beginPath(); ctx.arc((R() - 0.55) * r * 0.85, (R() - 0.5) * r * 0.24, 1 + R() * 2.5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.ellipse(-r * 0.1, -r * 0.08, r * 0.3, r * 0.02, -0.04, 0, TAU); ctx.fill();
      ctx.restore();
      S.pts.push([x - Math.cos(a) * r * 0.1, y - r * 0.08, R()]);
    }
    for (let i = 0; i < 120; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.72; ctx.fillStyle = R() < 0.5 ? "#8bbf3e" : R() < 0.5 ? "#c4d96a" : "#6a9a2a"; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.5 + R() * 3, 1 + R() * 2, R() * TAU, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.7, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, b = R() * TAU; ctx.strokeStyle = "#d8401c"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(b + 1) * 6, y + Math.sin(b) * 6, x + Math.cos(b) * r * 0.06, y + Math.sin(b) * r * 0.06); ctx.stroke(); }
    for (let i = 0; i < 9; i++) {
      const a = R() * TAU, d = r * (0.45 + R() * 0.3), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.07); g.addColorStop(0, "#f06a8a"); g.addColorStop(1, "#a01840");
      ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.rotate(R() * TAU); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.07, r * 0.045, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = "rgba(235,235,240,.85)"; ctx.save(); ctx.translate(cx + r * 0.12, cy + r * 0.1); ctx.rotate(-0.3); wobble(ctx, 0, 0, r * 0.06, R, 0.5, 12); ctx.restore(); ctx.fill();
    finish(ctx, w, h);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    const { cx, cy, r } = S.g;
    ctx.save(); ctx.filter = "blur(18px)";
    for (let i = 0; i < 4; i++) { const ph = (t * 0.06 + i / 4) % 1, x = cx - r * 0.8 + ph * r * 1.8, y = cy + r * 0.3 + Math.sin(t * 0.4 + i) * r * 0.1; ctx.fillStyle = `rgba(230,240,255,${Math.sin(ph * Math.PI) * 0.12})`; ctx.beginPath(); ctx.ellipse(x, y, r * 0.35, r * 0.1, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    glints(ctx, S.pts, t, r * 0.09, [255, 250, 235]);
  },
};

// ------------------------------------------------------------------ 7. cutting chai and rusk
const chai = {
  bake(ctx, w, h, col, R, S) {
    table(ctx, w, h, R, [[92, 60, 36], [120, 82, 52], [140, 98, 64], [104, 70, 44]], { streak: 1.3, sc: 0.03 });
    const { cx, cy, r } = geom(w, h, S); S.g = { cx, cy, r };
    shadow(ctx, cx, cy, r, 0.6);
    let g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, "#f8dc92"); g.addColorStop(0.6, "#c4953c"); g.addColorStop(1, "#6e4c14");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,10,.45)"; ctx.lineWidth = 1.2;
    for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.arc(cx, cy, r * (0.2 + i * 0.085), 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, r * 0.03, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,245,210,.5)"; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(cx, cy, r * 0.97, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
    S.cups = [];
    for (const [dx, dy, s] of [[-0.25, -0.15, 0.34], [0.3, 0.2, 0.3]]) {
      const x = cx + dx * r, y = cy + dy * r, kr = r * s;
      shadow(ctx, x, y, kr, 0.6, 0.18);
      g = ctx.createRadialGradient(x - kr * 0.3, y - kr * 0.3, kr * 0.1, x, y, kr);
      g.addColorStop(0, "#d9825a"); g.addColorStop(0.7, "#a24a28"); g.addColorStop(1, "#5e2410");
      ctx.fillStyle = g; wobble(ctx, x, y, kr, R, 0.03); ctx.fill();
      ctx.fillStyle = "#4a2010"; ctx.beginPath(); ctx.arc(x, y, kr * 0.84, 0, TAU); ctx.fill();
      g = ctx.createRadialGradient(x - kr * 0.15, y - kr * 0.15, 0, x, y, kr * 0.8);
      g.addColorStop(0, "#e6c39a"); g.addColorStop(0.6, "#c48f5c"); g.addColorStop(1, "#8a5a32");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, kr * 0.8, 0, TAU); ctx.fill();
      for (let i = 0; i < 40; i++) { const a = R() * TAU, d = kr * (0.5 + R() * 0.28); ctx.strokeStyle = `rgba(255,240,215,${0.2 + R() * 0.3})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + R() * 3, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255,240,215,.3)"; ctx.lineWidth = kr * 0.04; ctx.beginPath(); ctx.arc(x, y, kr * 0.3, 0.4, 3.6); ctx.stroke();
      ctx.strokeStyle = "rgba(255,230,200,.55)"; ctx.lineWidth = kr * 0.05; ctx.beginPath(); ctx.arc(x, y, kr * 0.92, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      S.cups.push([x, y, kr]);
    }
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(cx + r * (-0.38 + i * 0.12), cy + r * (0.45 - i * 0.02)); ctx.rotate(0.5 + i * 0.12);
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.filter = "blur(6px)"; ctx.fillRect(-r * 0.2 + 5, -r * 0.06 + 8, r * 0.4, r * 0.12); ctx.filter = "none";
      g = ctx.createLinearGradient(0, -r * 0.06, 0, r * 0.06); g.addColorStop(0, "#e8b06a"); g.addColorStop(1, "#a8642a");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-r * 0.2, -r * 0.06, r * 0.4, r * 0.12, r * 0.04); ctx.fill();
      for (let k = 0; k < 30; k++) { ctx.fillStyle = `rgba(120,60,20,${0.2 + R() * 0.3})`; ctx.fillRect((R() - 0.5) * r * 0.38, (R() - 0.5) * r * 0.1, 2, 2); }
      ctx.restore();
    }
    for (let i = 0; i < 6; i++) { const x = cx + r * (0.25 + R() * 0.4), y = cy - r * (0.35 + R() * 0.3); ctx.save(); ctx.translate(x, y); ctx.rotate(R() * TAU); g = ctx.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, "#a8c46a"); g.addColorStop(1, "#4e6a22"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.04, r * 0.022, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(cx + r * 0.62, cy - r * 0.15); ctx.rotate(1.2);
    for (let k = 0; k < 2; k++) { g = ctx.createLinearGradient(0, -r * 0.03, 0, r * 0.03); g.addColorStop(0, "#9a5a32"); g.addColorStop(1, "#4a2412"); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-r * 0.22, -r * 0.03 + k * r * 0.05, r * 0.44, r * 0.04, r * 0.02); ctx.fill(); }
    ctx.restore();
    finish(ctx, w, h);
  },
  anim(ctx, w, h, t, dt, col, S) {
    ctx.clearRect(0, 0, w, h);
    S.cups.forEach(([x, y, kr], i) => steam(ctx, x, y - kr * 0.2, t + i * 1.7, kr * 1.6, kr * 3.2, 4, 0.14));
    for (const [x, y, kr] of S.cups) { const k = (Math.sin(t * 0.8) + 1) / 2; ctx.strokeStyle = `rgba(255,240,220,${0.08 + 0.1 * k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, kr * (0.4 + 0.2 * k), 0, TAU); ctx.stroke(); }
  },
};

export const ART = { puri, tandoor, dal, moilee, biryani, kulfi, chai };
