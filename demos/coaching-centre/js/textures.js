// Procedural textures, drawn once into canvases and handed to CSS as data URLs.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function valueNoise(seed, gw, gh) {
  const r = rng(seed), g = new Float32Array((gw + 1) * (gh + 1));
  for (let i = 0; i < g.length; i++) g[i] = r();
  const sm = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x) % gw, yi = Math.floor(y) % gh, xf = sm(x - Math.floor(x)), yf = sm(y - Math.floor(y));
    const a = g[yi * (gw + 1) + xi], b = g[yi * (gw + 1) + xi + 1], c = g[(yi + 1) * (gw + 1) + xi], d = g[(yi + 1) * (gw + 1) + xi + 1];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

// Walnut grain, long fibres running horizontally.
export function wood(w = 1024, h = 256, seed = 7, base = [92, 52, 30], dark = [38, 20, 11]) {
  const [c, x] = canvas(w, h), img = x.createImageData(w, h), d = img.data;
  const n1 = valueNoise(seed, 64, 64), n2 = valueNoise(seed + 9, 64, 64), n3 = valueNoise(seed + 21, 64, 64);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w, v = j / h;
    const warp = n1(u * 3, v * 6) * 3.2 + n2(u * 9, v * 14) * 0.6;
    const ring = Math.sin((v * 22 + warp) * Math.PI);
    let t = 0.5 + 0.5 * ring;
    t = Math.pow(t, 2.4);
    const fleck = n3(u * 60, v * 40);
    const fibre = n2(u * 2, v * 120) * 0.35;
    let k = Math.min(1, t * 0.75 + fibre + (fleck > 0.82 ? 0.18 : 0));
    const p = (j * w + i) * 4;
    d[p] = base[0] + (dark[0] - base[0]) * k;
    d[p + 1] = base[1] + (dark[1] - base[1]) * k;
    d[p + 2] = base[2] + (dark[2] - base[2]) * k;
    d[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // lacquer sheen streaks
  const gr = x.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,220,170,0.08)"); gr.addColorStop(0.5, "rgba(255,220,170,0)"); gr.addColorStop(1, "rgba(0,0,0,0.12)");
  x.fillStyle = gr; x.fillRect(0, 0, w, h);
  return c.toDataURL("image/jpeg", 0.86);
}

// Laid paper: warm cream, faint chain lines, fibres and foxing.
export function paper(w = 512, h = 512, seed = 3) {
  const [c, x] = canvas(w, h), r = rng(seed);
  x.fillStyle = "#f1e7d0"; x.fillRect(0, 0, w, h);
  const img = x.getImageData(0, 0, w, h), d = img.data, n = valueNoise(seed, 32, 32);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (j * w + i) * 4, cloud = (n(i / 40, j / 40) - 0.5) * 14, grain = (r() - 0.5) * 10;
    const chain = (i % 26 < 1) ? -3 : 0, laid = (j % 3 === 0) ? -1.5 : 0;
    const v = cloud + grain + chain + laid;
    d[p] += v; d[p + 1] += v * 0.96; d[p + 2] += v * 0.86;
  }
  x.putImageData(img, 0, 0);
  x.lineCap = "round";
  for (let k = 0; k < 260; k++) {
    const px = r() * w, py = r() * h, a = r() * Math.PI * 2, L = 3 + r() * 12;
    x.strokeStyle = `rgba(${120 + r() * 40},${90 + r() * 30},${60},${0.05 + r() * 0.07})`; x.lineWidth = 0.6;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 1) * L * 0.5, py + Math.sin(a + 1) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
  }
  for (let k = 0; k < 4; k++) {
    const px = r() * w, py = r() * h, R = 2 + r() * 9, g = x.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, "rgba(150,95,45,0.05)"); g.addColorStop(1, "rgba(150,95,45,0)");
    x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill();
  }
  return c.toDataURL("image/jpeg", 0.88);
}

// Book cloth weave, neutral grey so CSS can tint it with blend modes.
export function cloth(w = 256, h = 256, seed = 11) {
  const [c, x] = canvas(w, h), img = x.createImageData(w, h), d = img.data, r = rng(seed), n = valueNoise(seed, 16, 16);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (j * w + i) * 4;
    const warp = Math.sin(i * 1.6) * 0.5 + 0.5, weft = Math.sin(j * 1.6 + (Math.floor(i / 2) % 2) * 1.5) * 0.5 + 0.5;
    let v = 128 + (warp * weft - 0.25) * 70 + (r() - 0.5) * 34 + (n(i / 32, j / 32) - 0.5) * 40;
    v = Math.max(0, Math.min(255, v));
    d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}

// Marbled endpaper in the volume's colour.
export function marble(hue, seed = 5, w = 360, h = 520) {
  const [c, x] = canvas(w, h), img = x.createImageData(w, h), d = img.data, n = valueNoise(seed, 24, 24), m = valueNoise(seed + 4, 24, 24);
  const hsl = (H, S, L) => { const k = (q) => (q + H / 30) % 12, a = S * Math.min(L, 1 - L), f = (q) => L - a * Math.max(-1, Math.min(k(q) - 3, 9 - k(q), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
  const c1 = hsl(hue, 0.45, 0.24), c2 = hsl((hue + 30) % 360, 0.35, 0.62), c3 = [228, 206, 160];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w * 4, v = j / h * 6;
    const q = n(u, v) * 4 + m(u * 2, v * 2) * 1.5;
    const s = Math.sin((u * 2 + q) * Math.PI * 1.3) * 0.5 + 0.5;
    const vein = Math.abs(Math.sin((v * 1.7 + q * 1.3) * Math.PI)) < 0.07 ? 1 : 0;
    const p = (j * w + i) * 4;
    let col = s > 0.55 ? c1 : c2;
    const t = Math.min(1, Math.abs(s - 0.55) * 6);
    col = col.map((cc, z) => cc * t + (c1[z] + c2[z]) / 2 * (1 - t));
    if (vein) col = c3;
    d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL("image/jpeg", 0.85);
}
