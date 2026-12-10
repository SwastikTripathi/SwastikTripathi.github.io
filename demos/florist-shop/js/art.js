// Bouquet portraits painted on canvas from the procedural flower painter. Seeded, so every view is stable.
import { bake, PALETTE, LEAF } from "./flowers.js";

const PAPER = {
  kraft: ["#b98a5a", "#d3a877", "#8f6640"], cream: ["#efe4cf", "#fbf4e6", "#cdbf9f"], pink: ["#e7b1a8", "#f6d3cb", "#c98a80"],
  blue: ["#9fb0c9", "#c9d4e4", "#7b8daa"], dark: ["#3a3733", "#55514b", "#24221f"], box: ["#d9c9ae", "#efe4cf", "#b9a685"],
};
const BG = [["#f4eee2", "#e9dfcc"], ["#e7ddca", "#d8cab0"], ["#f1e6e0", "#e6d2c8"]];

function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function withSeed(seed, fn) { const r = Math.random; Math.random = seeded(seed); try { return fn(); } finally { Math.random = r; } }

function grain(c, W, H, a = 0.05) {
  const n = Math.round(W * H / 90);
  for (let i = 0; i < n; i++) { c.fillStyle = Math.random() < 0.5 ? `rgba(60,40,20,${a})` : `rgba(255,255,255,${a * 1.4})`; c.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
}
function background(c, W, H, k) {
  const [a, b] = BG[k]; const g = c.createRadialGradient(W * 0.5, H * 0.38, W * 0.05, W * 0.5, H * 0.5, W * 0.78);
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); grain(c, W, H);
}
function parse(m) { const [kind, col] = m.split(":"); return { kind, color: col ? PALETTE[col] : undefined }; }
function shadowEllipse(c, x, y, rx, ry, a = 0.22) {
  const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(70,45,20,${a})`); g.addColorStop(1, "rgba(70,45,20,0)");
  c.save(); c.scale(1, ry / rx); c.fillStyle = g; c.beginPath(); c.arc(x, y * rx / ry, rx, 0, 7); c.fill(); c.restore();
}

function blooms(c, mix, cx, cy, rx, ry, n, sz, W) {
  // foliage first, then blooms from back (top) to front (bottom)
  const items = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random());
    const m = parse(mix[i % mix.length]);
    const foliage = m.kind === "sprig" || m.kind === "berries";
    items.push({ x: cx + Math.cos(a) * rx * rr * (foliage ? 1.25 : 1), y: cy + Math.sin(a) * ry * rr * (foliage ? 1.2 : 1) - (foliage ? ry * 0.2 : 0), ...m, s: sz * (foliage ? 1.25 : 0.75 + Math.random() * 0.5), f: foliage });
  }
  items.sort((p, q) => (q.f - p.f) || (p.y - q.y));
  items.forEach((it) => {
    const sp = bake({ kind: it.kind, size: it.s, dpr: 1, color: it.color || (it.kind === "sprig" ? LEAF[(Math.random() * 3) | 0] : undefined) });
    const h = sp.half;
    c.save(); c.translate(it.x, it.y); c.rotate((Math.random() - 0.5) * 0.8); c.drawImage(sp.canvas, -h, -h, h * 2, h * 2); c.restore();
  });
}

function bouquet(c, p, W, H) {
  const P = PAPER[p.paper] || PAPER.kraft, small = p.small;
  const cx = W * 0.5, neck = H * (small ? 0.68 : 0.64), top = H * (small ? 0.42 : 0.36);
  shadowEllipse(c, cx, H * 0.93, W * 0.3, W * 0.05, 0.28);
  // stems
  c.strokeStyle = "#5d7a4c"; c.lineWidth = W * 0.008; c.lineCap = "round";
  for (let i = 0; i < 9; i++) { const x = cx + (i - 4) * W * 0.008; c.beginPath(); c.moveTo(x, neck); c.lineTo(x + (i - 4) * W * 0.01, H * 0.92); c.stroke(); }
  // back paper fan
  const fw = W * (small ? 0.26 : 0.36);
  c.fillStyle = P[2];
  c.beginPath(); c.moveTo(cx - fw * 0.22, neck + H * 0.04); c.lineTo(cx - fw * 1.05, top - H * 0.04); c.quadraticCurveTo(cx, top - H * 0.16, cx + fw * 1.05, top - H * 0.04); c.lineTo(cx + fw * 0.22, neck + H * 0.04); c.fill();
  // blooms
  withRand(() => blooms(c, p.mix, cx, top - H * 0.01, fw * 0.98, H * (small ? 0.11 : 0.16), small ? 14 : 26, W * (small ? 0.17 : 0.2), W));
  // front wrap: two folded sheets
  const sheet = (dx, flip, col) => {
    c.save(); c.translate(cx + dx, 0);
    const g = c.createLinearGradient(-fw, 0, fw, 0); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[0]);
    c.fillStyle = g; c.beginPath();
    c.moveTo(0, H * 0.93); c.lineTo(flip * -fw * 0.95, top + H * 0.1); c.quadraticCurveTo(flip * -fw * 0.4, top + H * 0.16, flip * fw * 0.3, top + H * 0.2); c.closePath(); c.fill();
    c.strokeStyle = "rgba(60,40,20,.18)"; c.lineWidth = 1.2; c.stroke(); c.restore();
  };
  sheet(-W * 0.01, 1, P); sheet(W * 0.01, -1, [P[0], P[1]]);
  grain(c, W, H, 0.03);
  // ribbon
  const ry = neck + H * 0.02;
  c.fillStyle = "#f3ece0"; c.fillRect(cx - W * 0.07, ry - H * 0.012, W * 0.14, H * 0.024);
  c.strokeStyle = "#f3ece0"; c.lineWidth = W * 0.012;
  c.beginPath(); c.moveTo(cx, ry); c.quadraticCurveTo(cx - W * 0.09, ry - H * 0.05, cx - W * 0.06, ry + H * 0.005); c.stroke();
  c.beginPath(); c.moveTo(cx, ry); c.quadraticCurveTo(cx + W * 0.09, ry - H * 0.05, cx + W * 0.06, ry + H * 0.005); c.stroke();
  c.beginPath(); c.moveTo(cx, ry); c.quadraticCurveTo(cx - W * 0.03, ry + H * 0.06, cx - W * 0.05, ry + H * 0.1); c.moveTo(cx, ry); c.quadraticCurveTo(cx + W * 0.02, ry + H * 0.06, cx + W * 0.045, ry + H * 0.11); c.stroke();
  c.fillStyle = "#e8dfcf"; c.beginPath(); c.arc(cx, ry, W * 0.014, 0, 7); c.fill();
}
let withRand = (f) => f();

function hatbox(c, p, W, H) {
  const cx = W * 0.5, cy = H * 0.5, rx = W * 0.34, ry = W * 0.13, bh = H * 0.22;
  shadowEllipse(c, cx, cy + bh + ry * 0.6, rx * 1.2, ry * 0.8, 0.3);
  const P = PAPER.box;
  const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, P[2]); g.addColorStop(0.45, P[1]); g.addColorStop(1, P[2]);
  c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy + bh, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, cy); c.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
  c.fillStyle = "#c8452f"; c.fillRect(cx - rx, cy + bh * 0.55, rx * 2, bh * 0.1);
  c.fillStyle = "#3f5a3a"; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill();
  blooms(c, p.mix, cx, cy - ry * 0.1, rx * 0.86, ry * 0.75, 26, W * 0.14, W);
  c.fillStyle = "#1d1b17"; c.font = `italic ${W * 0.035}px "Instrument Serif", serif`; c.textAlign = "center";
  c.fillText("Gulmohar & Co.", cx, cy + bh * 0.85);
}

function overhead(c, p, W, H) {
  // close crop of the blooms from above, on linen
  blooms(c, p.mix.filter((m) => m !== "berries"), W * 0.5, H * 0.52, W * 0.42, H * 0.38, 34, W * 0.24, W);
}

function card(c, p, W, H) {
  shadowEllipse(c, W * 0.52, H * 0.82, W * 0.36, W * 0.05, 0.22);
  c.save(); c.translate(W * 0.56, H * 0.6); c.rotate(-0.08);
  c.shadowColor = "rgba(70,45,20,.25)"; c.shadowBlur = W * 0.03; c.shadowOffsetY = W * 0.01;
  c.fillStyle = "#fbf7ef"; c.fillRect(-W * 0.25, -H * 0.15, W * 0.5, H * 0.3); c.shadowColor = "transparent";
  c.strokeStyle = "rgba(29,27,23,.12)"; c.setLineDash([4, 4]); c.strokeRect(-W * 0.23, -H * 0.13, W * 0.46, H * 0.26); c.setLineDash([]);
  c.fillStyle = "#1d1b17"; c.textAlign = "center"; c.font = `italic ${W * 0.06}px "Instrument Serif", serif`;
  c.fillText("For you,", 0, -H * 0.02); c.font = `${W * 0.04}px "Instrument Serif", serif`; c.fillText("with love from Bengaluru", 0, H * 0.06);
  c.restore();
  blooms(c, p.mix, W * 0.28, H * 0.35, W * 0.18, H * 0.14, 9, W * 0.2, W);
}

export function art(p, { view = 0, size = 800 } = {}) {
  const W = size, H = size, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  withSeed(hash(p.id) + view * 101, () => {
    background(c, W, H, view);
    if (view === 0) (p.paper === "box" ? hatbox : bouquet)(c, p, W, H);
    else if (view === 1) overhead(c, p, W, H);
    else card(c, p, W, H);
  });
  return cv.toDataURL("image/jpeg", 0.88);
}
