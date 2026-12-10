// Procedural flower painter. Every bloom is drawn with bezier petals and gradients,
// baked once into an offscreen sprite, then moved around by the garden.

export const PALETTE = {
  madder: ["#7d1f16", "#c8452f", "#ef8a6a"],
  coral: ["#9c3b28", "#e8775a", "#f8c2a6"],
  saffron: ["#9a5a10", "#e9a93b", "#f8dc93"],
  butter: ["#b08a2e", "#f2d27a", "#fff3c9"],
  blush: ["#a8615d", "#e9b4ae", "#fbe6df"],
  lilac: ["#4f3f86", "#9c8cc9", "#e3dcf5"],
  indigo: ["#1d2554", "#3b4a8c", "#8e9bd6"],
  ivory: ["#b9ab93", "#efe6d4", "#fffdf6"],
  plum: ["#3b1530", "#7b3a63", "#c98db0"],
};
export const LEAF = [["#26402c", "#4f6f4f", "#9fb894"], ["#3a4a2a", "#6f8a55", "#c2d1a0"], ["#1f3a35", "#477066", "#a6c4b8"]];

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];
const TAU = Math.PI * 2;

function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function jitter(hex, amt = 14) {
  const [r, g, b] = hexToRgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v + rnd(-amt, amt)))));
  return `rgb(${r},${g},${b})`;
}
function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }

// --- petal outlines, drawn from the origin upward (tip at y = -l)
function petalRound(c, l, w) {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(w * 0.9, -l * 0.18, w * 1.15, -l * 0.82, 0, -l);
  c.bezierCurveTo(-w * 1.15, -l * 0.82, -w * 0.9, -l * 0.18, 0, 0); c.closePath();
}
function petalNotch(c, l, w) {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(w * 0.8, -l * 0.15, w * 1.2, -l * 0.8, w * 0.42, -l * 0.98);
  c.quadraticCurveTo(w * 0.12, -l * 1.0, 0, -l * 0.86);
  c.quadraticCurveTo(-w * 0.12, -l * 1.0, -w * 0.42, -l * 0.98);
  c.bezierCurveTo(-w * 1.2, -l * 0.8, -w * 0.8, -l * 0.15, 0, 0); c.closePath();
}
function petalToothed(c, l, w) {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(w * 0.7, -l * 0.2, w * 1.05, -l * 0.7, w * 0.62, -l * 0.95);
  c.lineTo(w * 0.36, -l * 0.9); c.lineTo(w * 0.18, -l * 1.02); c.lineTo(0, -l * 0.93);
  c.lineTo(-w * 0.18, -l * 1.02); c.lineTo(-w * 0.36, -l * 0.9); c.lineTo(-w * 0.62, -l * 0.95);
  c.bezierCurveTo(-w * 1.05, -l * 0.7, -w * 0.7, -l * 0.2, 0, 0); c.closePath();
}
function petalThin(c, l, w) {
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(w, -l * 0.3, w * 0.9, -l * 0.9, 0, -l);
  c.bezierCurveTo(-w * 0.9, -l * 0.9, -w, -l * 0.3, 0, 0); c.closePath();
}
function petalCrinkle(c, l, w) {
  // broad poppy petal with a ruffled rim
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(w * 0.7, -l * 0.05, w * 1.05, -l * 0.45, w * 0.95, -l * 0.72);
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const a = Math.PI * (0.18 + 0.64 * (i / n));
    const x = Math.cos(Math.PI - a) * w * 0.95, y = -l * 0.72 - Math.sin(a) * l * 0.3;
    const pa = Math.PI * (0.18 + 0.64 * ((i - 0.5) / n));
    const k = rnd(1.0, 1.05);
    c.quadraticCurveTo(Math.cos(Math.PI - pa) * w * k, -l * 0.72 - Math.sin(pa) * l * 0.34 * k, x, y);
  }
  c.bezierCurveTo(-w * 1.05, -l * 0.45, -w * 0.7, -l * 0.05, 0, 0); c.closePath();
}

function fillPetal(c, shape, l, w, col, opts = {}) {
  shape(c, l, w);
  const g = c.createLinearGradient(0, 0, 0, -l);
  g.addColorStop(0, jitter(col[0], 10));
  g.addColorStop(opts.mid ?? 0.38, jitter(col[1], 12));
  g.addColorStop(1, jitter(col[2], 8));
  c.fillStyle = g; c.fill();
  // soft side shading for a cupped look
  const s = c.createLinearGradient(-w, 0, w, 0);
  s.addColorStop(0, "rgba(40,20,10,0.16)"); s.addColorStop(0.45, "rgba(255,255,255,0.0)");
  s.addColorStop(0.62, "rgba(255,255,255,0.10)"); s.addColorStop(1, "rgba(40,20,10,0.12)");
  c.fillStyle = s; c.fill();
  if (opts.veins !== false) {
    c.save(); c.clip();
    c.strokeStyle = rgba(col[0], opts.veinA ?? 0.22); c.lineWidth = Math.max(0.6, w * 0.035);
    const vn = opts.veinN ?? 5;
    for (let i = 0; i < vn; i++) {
      const t = (i / (vn - 1) - 0.5) * 2;
      c.beginPath(); c.moveTo(0, -l * 0.04);
      c.quadraticCurveTo(t * w * 0.5, -l * 0.5, t * w * 0.7, -l * 0.95); c.stroke();
    }
    c.restore();
  }
  c.strokeStyle = opts.edge ?? "rgba(50,25,15,0.14)"; c.lineWidth = Math.max(0.6, w * 0.02); shape(c, l, w); c.stroke();
}

function disc(c, r, col, dots = true) {
  const g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, col[2]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[0]);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = g; c.fill();
  if (!dots) return;
  const n = Math.round(r * r * 0.35);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, rr = Math.sqrt(i / n) * r * 0.92;
    c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(0.5, r * 0.045), 0, TAU);
    c.fillStyle = Math.random() < 0.68 ? rgba(col[0], 0.42) : rgba("#fff8e0", 0.42); c.fill();
  }
}

function stamens(c, r0, r1, n, line, tip) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU), rr = rnd(r0, r1);
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    c.strokeStyle = line; c.lineWidth = Math.max(0.5, r1 * 0.02);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(x, y); c.stroke();
    c.beginPath(); c.arc(x, y, Math.max(0.8, r1 * 0.045), 0, TAU); c.fillStyle = tip; c.fill();
  }
}

// --- flower recipes; r = outer radius in px (sprite space)
const RECIPES = {
  cosmos(c, r, col) {
    const n = 8, off = rnd(0, TAU);
    for (let i = 0; i < n; i++) { c.save(); c.rotate(off + (i / n) * TAU + rnd(-0.06, 0.06)); fillPetal(c, petalToothed, r * rnd(0.92, 1), r * 0.36, col, { veinN: 6 }); c.restore(); }
    disc(c, r * 0.2, PALETTE.saffron);
  },
  daisy(c, r, col) {
    for (let layer = 0; layer < 2; layer++) {
      const n = layer ? 18 : 22, off = rnd(0, TAU);
      for (let i = 0; i < n; i++) {
        c.save(); c.rotate(off + (i / n) * TAU + rnd(-0.05, 0.05));
        fillPetal(c, petalThin, r * (layer ? 0.86 : 1) * rnd(0.9, 1), r * 0.1, col, { veinN: 2, veinA: 0.12 });
        c.restore();
      }
    }
    disc(c, r * 0.26, PALETTE.saffron);
  },
  poppy(c, r, col) {
    const n = 4, off = rnd(0, TAU);
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      c.save(); c.rotate(off + (i / n) * TAU + (k ? TAU / 8 : 0) + rnd(-0.1, 0.1));
      fillPetal(c, petalRound, r * (k ? 0.8 : 1) * rnd(0.94, 1), r * (k ? 0.56 : 0.66), col, { veinN: 11, veinA: 0.13, mid: 0.3 });
      c.restore();
    }
    // dark blotch + seed head
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.34);
    g.addColorStop(0, "rgba(20,14,18,0.95)"); g.addColorStop(0.6, "rgba(30,18,22,0.75)"); g.addColorStop(1, "rgba(30,18,22,0)");
    c.beginPath(); c.arc(0, 0, r * 0.34, 0, TAU); c.fillStyle = g; c.fill();
    stamens(c, r * 0.12, r * 0.26, 42, "rgba(25,18,20,0.75)", "#2a2026");
    disc(c, r * 0.1, ["#3e4a2a", "#7d8a52", "#c9cf9a"], false);
    c.strokeStyle = "rgba(30,30,20,0.6)"; c.lineWidth = r * 0.012;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1); c.stroke(); }
  },
  blossom(c, r, col) {
    const n = 5, off = rnd(0, TAU);
    for (let i = 0; i < n; i++) { c.save(); c.rotate(off + (i / n) * TAU + rnd(-0.05, 0.05)); fillPetal(c, petalNotch, r * rnd(0.94, 1), r * 0.5, col, { veinN: 5, veinA: 0.15 }); c.restore(); }
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
    g.addColorStop(0, rgba(col[0], 0.6)); g.addColorStop(1, rgba(col[0], 0));
    c.beginPath(); c.arc(0, 0, r * 0.3, 0, TAU); c.fillStyle = g; c.fill();
    stamens(c, r * 0.14, r * 0.3, 18, rgba(col[0], 0.7), "#e9a93b");
    disc(c, r * 0.07, PALETTE.butter, false);
  },
  ranunculus(c, r, col) {
    const rings = 6;
    for (let k = 0; k < rings; k++) {
      const t = k / rings, rr = r * (1 - t * 0.82), n = Math.max(5, Math.round(12 - k * 1.2)), off = rnd(0, TAU);
      for (let i = 0; i < n; i++) {
        c.save(); c.rotate(off + (i / n) * TAU);
        fillPetal(c, petalRound, rr, rr * 0.42, [col[0], k > 3 ? col[0] : col[1], k > 2 ? col[1] : col[2]], { veinN: 3, veinA: 0.1, mid: 0.5 });
        c.restore();
      }
    }
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.2);
    g.addColorStop(0, rgba(col[0], 0.9)); g.addColorStop(1, rgba(col[0], 0));
    c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fillStyle = g; c.fill();
  },
  anemone(c, r, col) {
    const n = 6, off = rnd(0, TAU);
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      c.save(); c.rotate(off + (i / n) * TAU + (k ? TAU / 12 : 0));
      fillPetal(c, petalRound, r * (k ? 0.8 : 1), r * 0.42, col, { veinN: 7, veinA: 0.14 });
      c.restore();
    }
    c.beginPath(); c.arc(0, 0, r * 0.3, 0, TAU); c.fillStyle = "rgba(25,22,40,0.88)"; c.fill();
    stamens(c, r * 0.16, r * 0.3, 60, "rgba(20,18,30,0.8)", "#1b1830");
    disc(c, r * 0.13, ["#0f1020", "#2b2d4a", "#5a5f8a"], true);
  },
};

function sprig(c, r, col) {
  // a curved stem with alternating leaves
  const len = r * 1.9, bend = rnd(-0.5, 0.5);
  c.save(); c.translate(0, len * 0.5);
  c.strokeStyle = col[0]; c.lineWidth = Math.max(1.2, r * 0.035); c.lineCap = "round";
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(bend * r, -len * 0.5, 0, -len); c.stroke();
  const n = 7;
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), y = -len * t, x = bend * r * 2 * t * (1 - t);
    const side = i % 2 ? 1 : -1, s = r * (0.55 - t * 0.28);
    c.save(); c.translate(x, y); c.rotate(side * rnd(0.7, 1.1));
    fillPetal(c, petalRound, s, s * 0.34, [col[0], col[1], col[2]], { veinN: 1, veinA: 0.35, edge: "rgba(20,30,15,0.2)" });
    c.strokeStyle = rgba(col[2], 0.35); c.lineWidth = Math.max(0.5, s * 0.03); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.9); c.stroke();
    c.restore();
  }
  c.save(); c.translate(0, -len); fillPetal(c, petalRound, r * 0.32, r * 0.12, col, { veinN: 1 }); c.restore();
  c.restore();
}

function berries(c, r) {
  c.strokeStyle = "#4f6f4f"; c.lineWidth = Math.max(1, r * 0.03); c.lineCap = "round";
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = rnd(-2.6, -0.5), l = rnd(r * 0.4, r * 0.95);
    const x = Math.cos(a) * l, y = Math.sin(a) * l + r * 0.4;
    c.beginPath(); c.moveTo(0, r * 0.5); c.quadraticCurveTo(x * 0.3, y * 0.5 + r * 0.3, x, y); c.stroke();
    const br = r * rnd(0.09, 0.14), g = c.createRadialGradient(x - br * 0.4, y - br * 0.4, br * 0.1, x, y, br);
    const col = pick([PALETTE.madder, PALETTE.plum, PALETTE.indigo]);
    g.addColorStop(0, col[2]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[0]);
    c.beginPath(); c.arc(x, y, br, 0, TAU); c.fillStyle = g; c.fill();
  }
}

export const KINDS = ["cosmos", "daisy", "poppy", "blossom", "ranunculus", "anemone"];
const KIND_COLORS = {
  cosmos: ["lilac", "blush", "madder", "plum"],
  daisy: ["ivory", "ivory", "butter"],
  poppy: ["madder", "coral", "saffron"],
  blossom: ["blush", "ivory", "lilac"],
  ranunculus: ["coral", "butter", "blush", "madder"],
  anemone: ["ivory", "indigo", "lilac"],
};

// Bake one flower into a canvas sprite. size = on-screen diameter in CSS px.
export function bake({ kind, size, dpr = 1, blur = 0, color }) {
  const pad = 1.35 + blur * 0.02 + (size < 80 ? 0.25 : 0);
  const px = Math.ceil(size * pad * dpr);
  const cv = document.createElement("canvas"); cv.width = cv.height = px;
  const c = cv.getContext("2d");
  const tmp = document.createElement("canvas"); tmp.width = tmp.height = px;
  const t = tmp.getContext("2d");
  t.translate(px / 2, px / 2); t.scale(dpr, dpr);
  const r = size / 2;
  if (kind === "sprig") sprig(t, r * 0.9, color ? color : pick(LEAF));
  else if (kind === "berries") berries(t, r);
  else {
    const col = color || PALETTE[pick(KIND_COLORS[kind])];
    // tilt some blooms so they read as three-quarter views
    if (Math.random() < 0.35) t.scale(1, rnd(0.72, 0.9));
    RECIPES[kind](t, r, col);
  }
  // composite with a soft paper shadow, plus optional depth-of-field blur
  c.save();
  if (blur > 0) c.filter = `blur(${blur * dpr}px)`;
  else { c.shadowColor = "rgba(70,45,20,0.22)"; c.shadowBlur = Math.min(14, size * 0.09) * dpr; c.shadowOffsetY = Math.min(6, size * 0.04) * dpr; }
  c.drawImage(tmp, 0, 0);
  c.restore();
  return { canvas: cv, half: (px / dpr) / 2 };
}

export function randomKind(weights) {
  const w = weights || { cosmos: 3, daisy: 3, poppy: 2, blossom: 3, ranunculus: 2, anemone: 2, sprig: 3, berries: 1 };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  let x = Math.random() * tot;
  for (const k in w) { x -= w[k]; if (x <= 0) return k; }
  return "cosmos";
}

// single loose petals for the scatter flurry
export function bakePetal(colName, dpr = 1, size = 18) {
  const col = PALETTE[colName] || PALETTE.blush;
  const px = Math.ceil(size * 1.4 * dpr);
  const cv = document.createElement("canvas"); cv.width = cv.height = px;
  const c = cv.getContext("2d");
  c.translate(px / 2, px / 2 + size * 0.5 * dpr); c.scale(dpr, dpr);
  fillPetal(c, Math.random() < 0.5 ? petalNotch : petalRound, size, size * 0.42, col, { veinN: 3 });
  return { canvas: cv, half: (px / dpr) / 2 };
}

// A named "species" for a project, seeded by its colour.
export function specimen(hex, kind, size, dpr) {
  const base = hexToRgb(hex);
  const dark = `#${base.map((v) => Math.round(v * 0.45).toString(16).padStart(2, "0")).join("")}`;
  const light = `#${base.map((v) => Math.round(v + (255 - v) * 0.6).toString(16).padStart(2, "0")).join("")}`;
  const mid = `#${base.map((v) => Math.round(v * 0.86).toString(16).padStart(2, "0")).join("")}`;
  return bake({ kind, size, dpr, color: [dark, mid, light] });
}

// A pressed herbarium sheet: stem, two leaves, the bloom, and a strip of paper tape.
export function pressed(hex, kind, w, h, dpr) {
  const cv = document.createElement("canvas"); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const c = cv.getContext("2d"); c.scale(dpr, dpr);
  const fx = w * 0.5, fy = w * 0.42, leaf = LEAF[1];
  c.save();
  c.shadowColor = "rgba(70,45,20,0.18)"; c.shadowBlur = 6; c.shadowOffsetY = 3;
  c.strokeStyle = "#4f6f4f"; c.lineWidth = Math.max(1.4, w * 0.014); c.lineCap = "round";
  const bend = rnd(-0.12, 0.12) * w;
  c.beginPath(); c.moveTo(fx, fy); c.bezierCurveTo(fx + bend, h * 0.62, fx - bend * 1.4, h * 0.8, fx + bend * 0.5, h - 6); c.stroke();
  for (const [t, side] of [[0.6, 1], [0.76, -1]]) {
    const y = h * t, x = fx + bend * (t < 0.7 ? 0.7 : -0.6);
    c.save(); c.translate(x, y); c.rotate(side * rnd(0.9, 1.2));
    fillPetal(c, petalRound, w * 0.3, w * 0.1, leaf, { veinN: 1, veinA: 0.35, edge: "rgba(20,30,15,0.2)" });
    c.restore();
  }
  c.restore();
  const sp = specimen(hex, kind, w * 0.66, dpr);
  const s2 = sp.canvas.width / dpr;
  c.drawImage(sp.canvas, fx - s2 / 2, fy - s2 / 2, s2, s2);
  // tape
  c.save(); c.translate(fx + bend * 0.3, h * 0.86); c.rotate(rnd(-0.25, 0.25));
  c.fillStyle = "rgba(236, 226, 200, 0.78)"; c.fillRect(-w * 0.16, -7, w * 0.32, 14);
  c.strokeStyle = "rgba(120, 100, 70, 0.18)"; c.lineWidth = 1; c.strokeRect(-w * 0.16, -7, w * 0.32, 14);
  c.restore();
  return cv;
}
