// Jewellery still lifes painted on canvas: metallic gradients, faceted stones, soft velvet light.
const METALS = {
  gold: ["#7a5418", "#c99a3e", "#f7e2a4", "#fff6d8", "#b8862f"],
  rose: ["#7b3f2a", "#c07a5c", "#f5c9b2", "#fff0e6", "#a8634a"],
  silver: ["#55585e", "#a4a7ad", "#eceef0", "#ffffff", "#8f9196"],
};
const BGS = [["#1a1714", "#07080D"], ["#efe4d2", "#cdbb9f"], ["#20263a", "#0b0d16"]];
const TAU = Math.PI * 2;
function seeded(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 13) || 5;

function metalGrad(g, x0, y0, x1, y1, m) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, m[0]); gr.addColorStop(0.22, m[1]); gr.addColorStop(0.42, m[2]); gr.addColorStop(0.5, m[3]); gr.addColorStop(0.62, m[1]); gr.addColorStop(0.85, m[2]); gr.addColorStop(1, m[0]);
  return gr;
}
function band(g, cx, cy, rx, ry, w, m, back = true) {
  // a ring band seen at an angle: back half darker, front half bright
  g.lineCap = "round";
  if (back) { g.strokeStyle = metalGrad(g, cx - rx, cy, cx + rx, cy, m.map((c, i) => (i === 3 ? m[1] : c))); g.globalAlpha = 0.75; g.lineWidth = w * 0.8; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU); g.stroke(); g.globalAlpha = 1; }
  g.strokeStyle = metalGrad(g, cx - rx, cy - ry, cx + rx, cy + ry, m); g.lineWidth = w;
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.stroke();
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = w * 0.14; g.beginPath(); g.ellipse(cx, cy - w * 0.22, rx * 0.97, ry * 0.95, 0, 0.35, 1.25); g.stroke();
}
function gem(g, x, y, r, kind) {
  if (kind === "pearl") {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.5, "#f1e7da"); gr.addColorStop(0.85, "#cbb9a6"); gr.addColorStop(1, "#9c8a78");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,220,230,.25)"; g.beginPath(); g.arc(x + r * 0.3, y + r * 0.3, r * 0.4, 0, TAU); g.fill(); return;
  }
  if (kind === "moon") {
    const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, "#f4f8ff"); gr.addColorStop(0.45, "#c9d6ee"); gr.addColorStop(0.75, "#8aa6d8"); gr.addColorStop(1, "#6a7fa8");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 0.86, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(140,190,255,.35)"; g.beginPath(); g.ellipse(x + r * 0.2, y, r * 0.5, r * 0.25, -0.5, 0, TAU); g.fill(); return;
  }
  // faceted white stone
  const n = 8; g.fillStyle = "#e9eef5"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU;
    g.fillStyle = i % 2 ? "rgba(160,180,210,.55)" : "rgba(255,255,255,.9)";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); g.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.arc(x, y, r * 0.38, 0, TAU); g.fill();
  sparkle(g, x + r * 0.5, y - r * 0.6, r * 1.1);
}
function sparkle(g, x, y, s) {
  g.save(); g.translate(x, y); g.fillStyle = "rgba(255,255,255,.9)";
  g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(0, 0, s * 0.18, 0); g.quadraticCurveTo(0, 0, 0, s); g.quadraticCurveTo(0, 0, -s * 0.18, 0); g.quadraticCurveTo(0, 0, 0, -s); g.fill();
  g.beginPath(); g.moveTo(-s * 0.6, 0); g.quadraticCurveTo(0, 0, 0, s * 0.1); g.quadraticCurveTo(0, 0, s * 0.6, 0); g.quadraticCurveTo(0, 0, 0, -s * 0.1); g.fill(); g.restore();
}
function setting(g, x, y, r, m) { g.fillStyle = metalGrad(g, x - r, y - r, x + r, y + r, m); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function star(g, x, y, r, m, rot = -Math.PI / 2) {
  g.fillStyle = metalGrad(g, x - r, y - r, x + r, y + r, m); g.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + (i / 10) * TAU, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = r * 0.05; g.stroke();
}
function crescent(g, x, y, r, m, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = metalGrad(g, -r, -r, r, r, m);
  g.beginPath(); g.arc(0, 0, r, 0.5, TAU - 0.5); g.arc(r * 0.42, 0, r * 0.78, TAU - 0.75, 0.75, true); g.closePath(); g.fill(); g.restore();
}
function chain(g, pts, m, s) {
  g.strokeStyle = metalGrad(g, pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], m); g.lineWidth = s * 0.004; g.setLineDash([s * 0.006, s * 0.004]);
  g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc); } g.lineTo(...pts[pts.length - 1]); g.stroke(); g.setLineDash([]);
}
function shadow(g, x, y, rx, ry, a) { g.save(); const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.scale(1, ry / rx); g.fillStyle = gr; g.beginPath(); g.arc(x, y * rx / ry, rx, 0, TAU); g.fill(); g.restore(); }

function piece(g, p, S, m, R) {
  const c = S / 2;
  switch (p.kind) {
    case "ring-wave": case "ring-moon": case "ring-stack": {
      const rings = p.kind === "ring-stack" ? 3 : 1;
      for (let k = rings - 1; k >= 0; k--) {
        const cy = c + S * 0.04 + (k - (rings - 1) / 2) * S * 0.09;
        shadow(g, c, cy + S * 0.16, S * 0.3, S * 0.05, 0.45);
        band(g, c, cy, S * 0.25, S * 0.11, S * (p.kind === "ring-moon" ? 0.05 : 0.032), m);
        if (p.kind !== "ring-moon" && (rings === 1 || k === 1)) { // wave crest on the front
          g.strokeStyle = metalGrad(g, c - S * 0.12, cy, c + S * 0.12, cy, m); g.lineWidth = S * 0.035;
          g.beginPath(); g.moveTo(c - S * 0.13, cy + S * 0.1); g.bezierCurveTo(c - S * 0.05, cy + S * 0.02, c + S * 0.02, cy + S * 0.18, c + S * 0.13, cy + S * 0.09); g.stroke();
        }
      }
      if (p.kind === "ring-moon") { setting(g, c, c + S * 0.12, S * 0.085, m); gem(g, c, c + S * 0.12, S * 0.066, "moon"); }
      break;
    }
    case "studs-moon": case "drops-moon": case "hoops-pearl": case "cuff":
      [-1, 1].forEach((s) => {
        const x = c + s * S * 0.17, y = c + (s > 0 ? S * 0.03 : -S * 0.02);
        shadow(g, x, y + S * 0.22, S * 0.12, S * 0.03, 0.4);
        if (p.kind === "studs-moon") crescent(g, x, y, S * 0.11, m, s * 0.3 - 0.4);
        if (p.kind === "drops-moon") { crescent(g, x, y - S * 0.12, S * 0.06, m, -0.3); g.strokeStyle = m[2]; g.lineWidth = S * 0.004; g.beginPath(); g.moveTo(x, y - S * 0.07); g.lineTo(x, y); g.stroke(); setting(g, x, y + S * 0.07, S * 0.07, m); gem(g, x, y + S * 0.07, S * 0.056, "moon"); }
        if (p.kind === "hoops-pearl") { g.strokeStyle = metalGrad(g, x - S * 0.1, y, x + S * 0.1, y, m); g.lineWidth = S * 0.018; g.beginPath(); g.arc(x, y, S * 0.1, 0, TAU); g.stroke(); gem(g, x, y + S * 0.13, S * 0.035, "pearl"); }
        if (p.kind === "cuff") { g.strokeStyle = metalGrad(g, x - S * 0.1, y - S * 0.1, x + S * 0.1, y + S * 0.1, m); g.lineWidth = S * 0.02; g.beginPath(); g.arc(x, y, S * 0.09, -2.6 * s, 2.2 * s, s < 0); g.stroke(); g.lineWidth = S * 0.014; g.beginPath(); g.arc(x, y, S * 0.065, -2.4 * s, 2.0 * s, s < 0); g.stroke(); }
      });
      break;
    case "pendant-star": case "necklace-stars": {
      const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = Math.PI * (0.08 + 0.84 * t); pts.push([c + Math.cos(a) * S * 0.38, S * 0.05 + Math.sin(a) * S * 0.62]); }
      chain(g, pts, m, S);
      if (p.kind === "pendant-star") { const y = S * 0.67; shadow(g, c, y + S * 0.12, S * 0.08, S * 0.02, 0.35); star(g, c, y, S * 0.075, m); gem(g, c, y, S * 0.02, "white"); }
      else [0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75].forEach((t, i) => { const a = Math.PI * (0.08 + 0.84 * t); star(g, c + Math.cos(a) * S * 0.38, S * 0.05 + Math.sin(a) * S * 0.62, S * (i === 3 ? 0.035 : 0.022), m, R() * 2); });
      break;
    }
    case "bracelet": {
      shadow(g, c, c + S * 0.2, S * 0.36, S * 0.06, 0.45);
      band(g, c, c + S * 0.02, S * 0.3, S * 0.15, S * 0.012, m);
      for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; const x = c + Math.cos(a) * S * 0.3, y = c + S * 0.02 + Math.sin(a) * S * 0.15; setting(g, x, y, S * 0.024, m); gem(g, x, y, S * 0.017, "white"); }
      break;
    }
  }
}

export function paint(g, p, S, variant = "gold", view = 0) {
  const R = seeded(hash(p.id) + view * 31);
  const m = METALS[variant] || METALS.gold;
  const [a, b] = BGS[view] || BGS[0];
  const bg = g.createRadialGradient(S * 0.5, S * 0.42, S * 0.05, S * 0.5, S * 0.5, S * 0.75); bg.addColorStop(0, a); bg.addColorStop(1, b);
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // velvet grain
  for (let i = 0; i < S * 3; i++) { g.fillStyle = view === 1 ? `rgba(90,60,30,${R() * 0.05})` : `rgba(255,240,220,${R() * 0.025})`; g.fillRect(R() * S, R() * S, 1.5, 1.5); }
  if (view === 2) { // open box
    g.fillStyle = "#151a2a"; g.beginPath(); g.roundRect(S * 0.12, S * 0.2, S * 0.76, S * 0.62, S * 0.04); g.fill();
    g.fillStyle = "#273049"; g.beginPath(); g.roundRect(S * 0.15, S * 0.23, S * 0.7, S * 0.56, S * 0.03); g.fill();
    g.fillStyle = "rgba(232,199,126,.7)"; g.font = `italic ${S * 0.04}px "Instrument Serif", Georgia, serif`; g.textAlign = "center"; g.fillText("Tara Atelier", S * 0.5, S * 0.76);
    g.save(); g.translate(S * 0.5, S * 0.47); g.scale(0.7, 0.7); g.translate(-S * 0.5, -S * 0.5); piece(g, p, S, m, R); g.restore();
  } else if (view === 1) {
    g.save(); g.translate(S * 0.5, S * 0.5); g.scale(1.35, 1.35); g.rotate(-0.12); g.translate(-S * 0.5, -S * 0.5); piece(g, p, S, m, R); g.restore();
  } else piece(g, p, S, m, R);
  // light bloom
  const lb = g.createRadialGradient(S * 0.3, S * 0.2, 0, S * 0.3, S * 0.2, S * 0.6); lb.addColorStop(0, view === 1 ? "rgba(255,255,255,.18)" : "rgba(255,210,150,.08)"); lb.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = lb; g.fillRect(0, 0, S, S);
}

export function art(p, { view = 0, size = 800, variant } = {}) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  paint(c.getContext("2d"), p, size, variant, view);
  return c.toDataURL("image/jpeg", 0.9);
}
