import { PRODUCTS } from "./catalog.js";
// Product photography, painted on canvas: glass, frosted plastic and paper packaging over a soft pool of the
// product's own colours. Seeded, so every view is stable. view 0: hero, 1: texture swatch, 2: with its box.

function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const hexRgb = (h) => { if (h.length === 4) h = "#" + [...h.slice(1)].map((x) => x + x).join(""); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
const mix = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

const SANS = '"Inter Tight Variable", "Inter Tight", system-ui, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';

function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// a soft pool: base plus three warped blobs from the product palette, then grain
function pool(c, S, p, R, light) {
  const pal = p.pal;
  c.fillStyle = light ? mix(pal[3], "#fff6ee", 0.55) : pal[0]; c.fillRect(0, 0, S, S);
  const blobs = [[pal[1], 0.22, 0.25, 0.62], [pal[2], 0.82, 0.3, 0.55], [pal[3], 0.7, 0.9, 0.6], [pal[4], 0.1, 0.85, 0.5]];
  c.save(); c.globalCompositeOperation = light ? "multiply" : "screen";
  blobs.forEach(([col, x, y, r], i) => {
    const cx = (x + (R() - 0.5) * 0.18) * S, cy = (y + (R() - 0.5) * 0.18) * S, rad = r * S;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, rad);
    g.addColorStop(0, rgba(col, light ? 0.35 : 0.85 - i * 0.12)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(0, 0, S, S);
  });
  c.restore();
  // vignette
  const v = c.createRadialGradient(S / 2, S * 0.45, S * 0.2, S / 2, S / 2, S * 0.78);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, light ? "rgba(60,30,10,.12)" : "rgba(0,0,0,.45)");
  c.fillStyle = v; c.fillRect(0, 0, S, S);
}
function grain(c, S, R, a = 0.06) {
  const n = Math.round(S * S / 70);
  for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; c.fillRect(R() * S, R() * S, 1.3, 1.3); }
}
// a floor: soft elliptical shadow and a faint reflection plane
function floor(c, S, cx, by, w) {
  const g = c.createRadialGradient(cx, by, 0, cx, by, w * 0.9);
  g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.5, "rgba(0,0,0,.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.save(); c.translate(cx, by); c.scale(1, 0.16); c.translate(-cx, -by); c.fillStyle = g; c.beginPath(); c.arc(cx, by, w * 0.9, 0, Math.PI * 2); c.fill(); c.restore();
}
// cylinder shading across a shape currently set as clip
function shade(c, x, w, y, h, base, opts = {}) {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  const d = mix(base, "#000000", opts.dark ?? 0.45), l = mix(base, "#ffffff", opts.light ?? 0.55);
  g.addColorStop(0, d); g.addColorStop(0.12, base); g.addColorStop(0.28, l); g.addColorStop(0.36, base); g.addColorStop(0.8, mix(base, "#000000", 0.15)); g.addColorStop(1, d);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function gloss(c, x, w, y, h, a = 0.55) {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.18, `rgba(255,255,255,${a})`); g.addColorStop(0.26, "rgba(255,255,255,0)");
  g.addColorStop(0.84, "rgba(255,255,255,0)"); g.addColorStop(0.9, `rgba(255,255,255,${a * 0.4})`); g.addColorStop(0.95, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(x, y, w, h);
}

// the label: paper band with wordmark, name and a key line
function label(c, p, x, y, w, h, opts = {}) {
  const dark = !!opts.dark;
  c.save();
  rr(c, x, y, w, h, Math.min(w, h) * 0.04); c.clip();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  const paper = dark ? "#1b1418" : "#f7f1e8";
  g.addColorStop(0, mix(paper, "#000000", 0.18)); g.addColorStop(0.3, paper); g.addColorStop(0.7, paper); g.addColorStop(1, mix(paper, "#000000", 0.22));
  c.fillStyle = g; c.fillRect(x, y, w, h);
  const ink = dark ? "#f4e9dc" : "#1d1517", acc = p.colors[2];
  c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "alphabetic";
  const cx = x + w / 2, u = w / 100;
  c.font = `italic ${Math.round(u * 19)}px ${SERIF}`; c.fillText("kaavi", cx, y + h * 0.22);
  c.fillStyle = acc; c.fillRect(cx - u * 6, y + h * 0.28, u * 12, Math.max(1, u * 0.7));
  c.fillStyle = ink;
  const words = (opts.title || p.name).split(" ");
  const lines = []; let cur = "";
  c.font = `600 ${Math.round(u * 8.6)}px ${SANS}`;
  words.forEach((wd) => { const t = cur ? cur + " " + wd : wd; if (c.measureText(t.toUpperCase()).width > w * 0.78 && cur) { lines.push(cur); cur = wd; } else cur = t; });
  lines.push(cur);
  lines.slice(0, 3).forEach((ln, i) => c.fillText(ln.toUpperCase(), cx, y + h * 0.42 + i * u * 10.5));
  c.globalAlpha = 0.72; c.font = `${Math.round(u * 5.6)}px ${MONO}`;
  const key = (p.hero || "").split(",")[0];
  if (h > w * 0.75) c.fillText(key.length > 26 ? key.slice(0, 25) : key, cx, y + h * 0.78);
  c.fillText(opts.vol || ((p.options || []).find((o) => o.key === "size") || { values: [{ label: "" }] }).values[0].label, cx, y + h * 0.9);
  c.restore();
}

// ------------------------------------------------------------ packs. Each draws centred at cx with its base at by, height scale H.
function dropper(c, p, cx, by, H) {
  const w = H * 0.46, bh = H * 0.62, top = by - bh;
  const glass = p.dark ? "#3a1a26" : mix(p.colors[1], "#2a1208", 0.35);
  c.save(); rr(c, cx - w / 2, top, w, bh, w * 0.16); c.clip();
  shade(c, cx - w / 2, w, top, bh, glass, { light: 0.35 });
  // liquid line
  c.fillStyle = rgba(p.liquid, 0.25); c.fillRect(cx - w / 2, top + bh * 0.22, w, bh);
  gloss(c, cx - w / 2, w, top, bh, 0.5);
  c.restore();
  label(c, p, cx - w * 0.4, top + bh * 0.26, w * 0.8, bh * 0.56, { dark: p.dark });
  // collar and bulb
  const cw = w * 0.42, ch = H * 0.1;
  c.save(); rr(c, cx - cw / 2, top - ch, cw, ch + 2, cw * 0.1); c.clip(); shade(c, cx - cw / 2, cw, top - ch, ch + 2, "#c9a46a", { light: 0.7, dark: 0.5 }); c.restore();
  const bw = cw * 0.78, bh2 = H * 0.24;
  c.save(); rr(c, cx - bw / 2, top - ch - bh2, bw, bh2 + 4, bw * 0.5); c.clip(); shade(c, cx - bw / 2, bw, top - ch - bh2, bh2 + 4, "#211a1c", { light: 0.3 }); c.restore();
}
function pump(c, p, cx, by, H) {
  const w = H * 0.38, bh = H * 0.64, top = by - bh;
  c.save(); rr(c, cx - w / 2, top, w, bh, w * 0.12); c.clip();
  shade(c, cx - w / 2, w, top, bh, p.colors[0], { light: 0.6, dark: 0.35 }); gloss(c, cx - w / 2, w, top, bh, 0.45); c.restore();
  label(c, p, cx - w * 0.42, top + bh * 0.18, w * 0.84, bh * 0.6);
  const nw = w * 0.36, nh = H * 0.06;
  c.save(); rr(c, cx - nw / 2, top - nh, nw, nh + 2, 3); c.clip(); shade(c, cx - nw / 2, nw, top - nh, nh + 2, "#efe7da"); c.restore();
  const sw = w * 0.12, sh = H * 0.1;
  c.save(); c.beginPath(); c.rect(cx - sw / 2, top - nh - sh, sw, sh); c.clip(); shade(c, cx - sw / 2, sw, top - nh - sh, sh, "#efe7da"); c.restore();
  const hw = w * 0.5, hh = H * 0.07, hy = top - nh - sh - hh;
  c.save(); rr(c, cx - hw / 2, hy, hw, hh, hh * 0.3); c.clip(); shade(c, cx - hw / 2, hw, hy, hh, "#f4ede2"); c.restore();
  c.save(); rr(c, cx + hw * 0.3, hy + hh * 0.25, hw * 0.55, hh * 0.38, hh * 0.18); c.clip(); shade(c, cx + hw * 0.3, hw * 0.55, hy, hh, "#e6dccd"); c.restore();
}
function tall(c, p, cx, by, H) {
  const w = H * 0.34, bh = H * 0.68, top = by - bh;
  c.save(); rr(c, cx - w / 2, top, w, bh, w * 0.2); c.clip();
  shade(c, cx - w / 2, w, top, bh, mix(p.colors[0], "#ffffff", 0.2), { light: 0.7, dark: 0.3 });
  c.fillStyle = rgba(p.colors[1], 0.22); c.fillRect(cx - w / 2, top + bh * 0.12, w, bh);
  gloss(c, cx - w / 2, w, top, bh, 0.6); c.restore();
  label(c, p, cx - w * 0.42, top + bh * 0.24, w * 0.84, bh * 0.56);
  const nw = w * 0.4, nh = H * 0.05;
  c.save(); rr(c, cx - nw / 2, top - nh + 2, nw, nh, 3); c.clip(); shade(c, cx - nw / 2, nw, top - nh, nh + 2, mix(p.colors[0], "#ffffff", 0.3)); c.restore();
  const capw = w * 0.5, caph = H * 0.2;
  c.save(); rr(c, cx - capw / 2, top - nh - caph + 4, capw, caph, capw * 0.12); c.clip(); shade(c, cx - capw / 2, capw, top - nh - caph, caph + 4, p.colors[2], { light: 0.35 });
  c.globalAlpha = 0.18; for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#000" : "#fff"; c.fillRect(cx - capw / 2 + (i / 16) * capw, top - nh - caph, capw / 32, caph + 4); }
  c.restore();
}
function jar(c, p, cx, by, H) {
  const w = H * 0.78, bh = H * 0.38, top = by - bh;
  const body = p.id === "haldi-rice-mask" ? "#2b2420" : "#f1ece4";
  c.save(); rr(c, cx - w / 2, top, w, bh, w * 0.08); c.clip(); shade(c, cx - w / 2, w, top, bh, body, { light: body === "#f1ece4" ? 0.6 : 0.25 }); gloss(c, cx - w / 2, w, top, bh, 0.35); c.restore();
  label(c, p, cx - w * 0.3, top + bh * 0.14, w * 0.6, bh * 0.72, { dark: body !== "#f1ece4", vol: p.id === "haldi-rice-mask" ? "80 g" : "50 g" });
  const lw = w * 1.02, lh = H * 0.15, ly = top - lh + 3;
  c.save(); rr(c, cx - lw / 2, ly, lw, lh, lh * 0.22); c.clip(); shade(c, cx - lw / 2, lw, ly, lh, p.colors[1], { light: 0.45 });
  c.globalAlpha = 0.12; for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? "#000" : "#fff"; c.fillRect(cx - lw / 2 + (i / 40) * lw, ly, lw / 80, lh); }
  c.restore();
  c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(cx - lw / 2 + 4, ly + 2, lw - 8, 2);
}
function tube(c, p, cx, by, H) {
  const capw = H * 0.24, caph = H * 0.12, tw = H * 0.4, th = H * 0.72, top = by - caph - th;
  // flip cap
  c.save(); rr(c, cx - capw / 2, by - caph, capw, caph, capw * 0.14); c.clip(); shade(c, cx - capw / 2, capw, by - caph, caph, p.colors[1], { light: 0.4 }); c.restore();
  // tube body: wide crimp at top, narrowing to the cap
  c.save(); c.beginPath();
  c.moveTo(cx - tw / 2, top); c.lineTo(cx + tw / 2, top);
  c.bezierCurveTo(cx + tw / 2, top + th * 0.5, cx + capw * 0.62, by - caph - th * 0.2, cx + capw * 0.5, by - caph);
  c.lineTo(cx - capw * 0.5, by - caph);
  c.bezierCurveTo(cx - capw * 0.62, by - caph - th * 0.2, cx - tw / 2, top + th * 0.5, cx - tw / 2, top); c.closePath(); c.clip();
  shade(c, cx - tw / 2, tw, top, th + 2, p.colors[0], { light: 0.6, dark: 0.3 }); gloss(c, cx - tw / 2, tw, top, th, 0.4);
  // printed type straight on the tube
  c.fillStyle = "#1d1517"; c.textAlign = "center"; const u = tw / 100;
  c.font = `italic ${Math.round(u * 17)}px ${SERIF}`; c.fillText("kaavi", cx, top + th * 0.24);
  c.font = `600 ${Math.round(u * 8)}px ${SANS}`; c.fillText("DAYLIGHT", cx, top + th * 0.36); c.fillText("SPF 50 PA++++", cx, top + th * 0.36 + u * 10);
  c.fillStyle = p.colors[2]; c.fillRect(cx - u * 16, top + th * 0.5, u * 32, u * 1.2);
  c.fillStyle = "#1d1517"; c.globalAlpha = 0.7; c.font = `${Math.round(u * 5.4)}px ${MONO}`; c.fillText("NO WHITE CAST", cx, top + th * 0.58); c.fillText("50 ML", cx, top + th * 0.64);
  c.restore();
  // crimp
  c.save(); c.beginPath(); c.rect(cx - tw / 2, top - H * 0.04, tw, H * 0.045); c.clip(); shade(c, cx - tw / 2, tw, top - H * 0.04, H * 0.05, mix(p.colors[0], "#000000", 0.08));
  c.globalAlpha = 0.18; for (let i = 0; i < 30; i++) { c.fillStyle = "#000"; c.fillRect(cx - tw / 2 + (i / 30) * tw, top - H * 0.04, tw / 90, H * 0.05); }
  c.restore();
}
function stick(c, p, cx, by, H, variant) {
  const sw = { clear: "#e9d6c6", rose: "#c0564a", berry: "#7a2440" }[variant || "clear"] || "#e9d6c6";
  const w = H * 0.2, bh = H * 0.48, top = by - bh;
  c.save(); rr(c, cx - w / 2, top, w, bh, w * 0.12); c.clip(); shade(c, cx - w / 2, w, top, bh, "#f2e6d6", { light: 0.6, dark: 0.3 }); gloss(c, cx - w / 2, w, top, bh, 0.4); c.restore();
  c.save(); c.translate(cx, top + bh * 0.55); c.rotate(-Math.PI / 2); c.fillStyle = "#1d1517"; c.textAlign = "center";
  c.font = `italic ${Math.round(w * 0.36)}px ${SERIF}`; c.fillText("kaavi", 0, -w * 0.04); c.font = `600 ${Math.round(w * 0.13)}px ${SANS}`; c.fillText("AMLA LIP BUTTER", 0, w * 0.2); c.restore();
  // bullet beside it, cap off
  const bx = cx + w * 1.05, bw = w * 0.86, bulletH = H * 0.16, base = H * 0.3, btop = by - base;
  c.save(); rr(c, bx - bw / 2, btop, bw, base, bw * 0.1); c.clip(); shade(c, bx - bw / 2, bw, btop, base, "#c9a46a", { light: 0.7 }); c.restore();
  c.save(); c.beginPath(); c.moveTo(bx - bw * 0.38, btop); c.lineTo(bx - bw * 0.38, btop - bulletH * 0.7); c.quadraticCurveTo(bx - bw * 0.3, btop - bulletH * 1.1, bx + bw * 0.38, btop - bulletH * 1.25); c.lineTo(bx + bw * 0.38, btop); c.closePath(); c.clip();
  shade(c, bx - bw * 0.38, bw * 0.76, btop - bulletH * 1.3, bulletH * 1.3, sw, { light: 0.45 }); c.restore();
}
function box(c, p, cx, by, w, h) {
  const top = by - h, paper = "#e9dccb";
  c.save(); rr(c, cx - w / 2, top, w, h, 4); c.clip();
  const g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, mix(paper, "#000", 0.2)); g.addColorStop(0.5, paper); g.addColorStop(1, mix(paper, "#000", 0.12));
  c.fillStyle = g; c.fillRect(cx - w / 2, top, w, h);
  // colour band
  const b = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); b.addColorStop(0, p.pal[1]); b.addColorStop(0.5, p.pal[2]); b.addColorStop(1, p.pal[4]);
  c.fillStyle = b; c.fillRect(cx - w / 2, top + h * 0.7, w, h * 0.3);
  c.fillStyle = "#1d1517"; c.textAlign = "center"; const u = w / 100;
  c.font = `italic ${Math.round(u * 18)}px ${SERIF}`; c.fillText("kaavi", cx, top + h * 0.22);
  c.font = `600 ${Math.round(u * 6.2)}px ${SANS}`; c.fillText(p.name.toUpperCase(), cx, top + h * 0.34);
  c.globalAlpha = .7; c.font = `${Math.round(u * 4.6)}px ${MONO}`; c.fillText("MADE IN KOCHI · BATCH 14", cx, top + h * 0.42); c.fillText("MFD 09 / 2026", cx, top + h * 0.48);
  c.restore();
}
const PACK = { dropper, pump, tall, jar, tube, stick };

// texture swatches: what the formula looks like out of the bottle
function swatch(c, S, p, R) {
  const kind = p.pack, col = p.liquid;
  c.save();
  if (kind === "dropper" || kind === "tall") {
    // droplets and a spreading pool
    for (let i = 0; i < 14; i++) {
      const x = S * (0.2 + R() * 0.6), y = S * (0.2 + R() * 0.6), r = S * (0.015 + R() * (i < 3 ? 0.09 : 0.035));
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.25, rgba(col, kind === "tall" ? 0.35 : 0.75)); g.addColorStop(0.9, rgba(mix(col, "#000", 0.35), kind === "tall" ? 0.4 : 0.85)); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x + r * 0.15, y + r * 0.25, r, r * 0.92, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2); c.fill();
    }
  } else {
    // a thick cream or gel smear along a curve
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([S * (0.18 + t * 0.64), S * (0.55 + Math.sin(t * 3.2 + R()) * 0.12 - t * 0.08)]); }
    const lw = S * (kind === "stick" ? 0.07 : 0.16);
    for (let pass = 0; pass < 3; pass++) {
      c.lineCap = "round"; c.lineJoin = "round";
      c.strokeStyle = pass === 0 ? "rgba(0,0,0,.28)" : pass === 1 ? col : "rgba(255,255,255,.55)";
      c.lineWidth = pass === 2 ? lw * 0.18 : lw * (pass === 0 ? 1.04 : 1);
      c.beginPath(); pts.forEach(([x, y], i) => { const ox = pass === 0 ? lw * 0.08 : pass === 2 ? -lw * 0.12 : 0, oy = pass === 0 ? lw * 0.14 : pass === 2 ? -lw * 0.22 : 0; i ? c.lineTo(x + ox, y + oy) : c.moveTo(x + ox, y + oy); }); c.stroke();
    }
    // ridges in the cream
    c.globalAlpha = 0.25; c.strokeStyle = mix(col, "#000", 0.3); c.lineWidth = 1.4;
    for (let k = -2; k <= 2; k++) { c.beginPath(); pts.forEach(([x, y], i) => { const yy = y + k * lw * 0.16 + Math.sin(i * 0.9 + k) * 2; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke(); }
    c.globalAlpha = 1;
    // a dollop at the start
    const [x0, y0] = pts[0], r0 = lw * 0.9;
    const g = c.createRadialGradient(x0 - r0 * 0.3, y0 - r0 * 0.4, r0 * 0.1, x0, y0, r0);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, col); g.addColorStop(1, mix(col, "#000", 0.3));
    c.fillStyle = g; c.beginPath(); c.arc(x0, y0, r0, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

const cache = new Map();
export function art(p, { view = 0, size = 800, variant } = {}) {
  const k = `${p.id}:${view}:${size}:${variant}`; if (cache.has(k)) return cache.get(k);
  const S = size, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const c = cv.getContext("2d"), R = seeded(hash(p.id) + view * 977);
  const light = view === 1, cut = view === 3;
  if (!cut) pool(c, S, p, R, light);
  if (view === 1) {
    swatch(c, S, p, R);
    c.fillStyle = "rgba(29,21,23,.7)"; c.font = `${Math.round(S * 0.022)}px ${MONO}`; c.textAlign = "left";
    c.fillText(`TEXTURE · ${p.name.toUpperCase()}`, S * 0.07, S * 0.93);
  } else if (p.pack === "set") {
    const H = S * 0.5, by = S * 0.8;
    box(c, p, S * 0.5, by - S * 0.04, S * 0.62, S * 0.46);
    floor(c, S, S * 0.5, by, S * 0.42);
    const items = [["pump", 0.27, 0.92], ["dropper", 0.43, 0.82], ["jar", 0.63, 0.62], ["tube", 0.8, 0.82]];
    const sub = { pump: "monsoon-gel-cleanser", dropper: "saffron-niacinamide-serum", jar: "kokum-gel-cream", tube: "daylight-spf50" };
    items.forEach(([pk, x, sc]) => PACK[pk](c, PRODUCTS.find((q) => q.id === sub[pk]) || p, S * x, by, H * sc));
  } else {
    const H = S * (p.pack === "jar" ? 0.58 : p.pack === "stick" ? 0.7 : 0.66), by = S * 0.84;
    const cx = view === 2 ? S * 0.6 : S * (p.pack === "stick" ? 0.44 : 0.5);
    if (view === 2) { box(c, p, S * 0.36, by - S * 0.01, S * 0.3, S * 0.5); floor(c, S, S * 0.36, by, S * 0.22); }
    floor(c, S, cx, by, H * 0.45);
    PACK[p.pack](c, p, cx, by, view === 2 ? H * 0.92 : H, variant);
  }
  // caption marks for a studio feel
  if (cut) { const url = cv.toDataURL("image/png"); cache.set(k, url); return url; }
  if (view !== 1) { c.fillStyle = "rgba(255,255,255,.55)"; c.font = `${Math.round(S * 0.02)}px ${MONO}`; c.textAlign = "right"; c.fillText(view === 2 ? "IN ITS BOX" : "KAAVI · KOCHI", S * 0.93, S * 0.93); }
  grain(c, S, R, 0.045);
  const url = cv.toDataURL("image/jpeg", 0.86);
  cache.set(k, url); return url;
}
