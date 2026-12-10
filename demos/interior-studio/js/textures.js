// Every image in the house is drawn here, on canvas, at load. No photos, no downloads.
import * as THREE from "three";

export const SERIF = '"Fraunces Variable", Georgia, serif';
export const ITAL = '"Instrument Serif", Georgia, serif';
export const SANS = '"Inter Tight Variable", system-ui, sans-serif';

let maxAniso = 4;
export function setAniso(n) { maxAniso = n; }

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function make(w, h, draw, { repeat = false, srgb = true } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

function grain(g, w, h, amt, seed = 7) {
  const r = rng(seed), img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amt;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------------------------------------------------------------- surfaces
export function plaster() {
  return make(512, 512, (g, w, h) => {
    g.fillStyle = "#e9e4dc"; g.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, rad = 6 + r() * 40;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const v = r() < 0.5 ? "255,255,255" : "190,180,168";
      gr.addColorStop(0, `rgba(${v},${0.05 + r() * 0.05})`); gr.addColorStop(1, `rgba(${v},0)`);
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    grain(g, w, h, 16);
  }, { repeat: true });
}

export function wood() {
  return make(1024, 1024, (g, w, h) => {
    const r = rng(23), rows = 8, ph = h / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 500;
      while (x < w) {
        const len = 380 + r() * 420, tone = 0.8 + r() * 0.35;
        const base = [120 * tone, 78 * tone, 48 * tone];
        g.fillStyle = `rgb(${base.map((v) => v | 0).join(",")})`;
        g.fillRect(x, i * ph, len, ph);
        // grain
        for (let k = 0; k < 26; k++) {
          const y = i * ph + r() * ph;
          g.strokeStyle = `rgba(${r() < 0.5 ? "40,22,10" : "190,140,90"},${0.08 + r() * 0.12})`;
          g.lineWidth = 0.6 + r() * 1.6;
          g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s <= len; s += 40) g.lineTo(x + s, y + Math.sin(s * 0.01 + k) * 2.2);
          g.stroke();
        }
        g.fillStyle = "rgba(20,10,4,0.55)"; g.fillRect(x, i * ph, 2, ph);
        x += len;
      }
      g.fillStyle = "rgba(20,10,4,0.6)"; g.fillRect(0, i * ph, w, 2);
    }
    grain(g, w, h, 14, 3);
  }, { repeat: true });
}

export function slate() {
  return make(512, 512, (g, w, h) => {
    g.fillStyle = "#4a4a54"; g.fillRect(0, 0, w, h);
    const r = rng(5), rows = 16, rh = h / rows;
    for (let i = 0; i < rows; i++) {
      const off = (i % 2) * 16;
      for (let x = -off; x < w; x += 32) {
        const t = 70 + r() * 26;
        g.fillStyle = `rgb(${t},${t},${t + 6})`; g.fillRect(x + 1, i * rh + 1, 30, rh - 2);
      }
      g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, i * rh + rh - 3, w, 3);
    }
    grain(g, w, h, 10);
  }, { repeat: true });
}

export function grass() {
  return make(512, 512, (g, w, h) => {
    g.fillStyle = "#1d2420"; g.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 4000; i++) {
      const x = r() * w, y = r() * h;
      g.strokeStyle = `rgba(${60 + r() * 50},${80 + r() * 60},${60 + r() * 40},${0.15 + r() * 0.2})`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6); g.stroke();
    }
    grain(g, w, h, 12);
  }, { repeat: true });
}

// ---------------------------------------------------------------- rugs
const RUGS = {
  foyer: ["#6b2732", "#d8b98a", "#2b1a1f"],
  study: ["#24384a", "#c9a46a", "#14202b"],
  library: ["#3c4a2f", "#d6c19a", "#1e2618"],
  hall: ["#5a3226", "#e0c39a", "#2a1813"],
  porch: ["#2d2b45", "#d8b98a", "#17162a"],
};
export function rug(key) {
  const [a, b, c] = RUGS[key] || RUGS.foyer;
  return make(512, 768, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.strokeStyle = b; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44);
    g.lineWidth = 2; g.strokeRect(40, 40, w - 80, h - 80);
    g.fillStyle = c; g.fillRect(52, 52, w - 104, h - 104);
    g.save(); g.translate(w / 2, h / 2);
    g.strokeStyle = b; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const s = 40 + i * 30;
      g.globalAlpha = 0.85 - i * 0.12;
      g.beginPath(); g.moveTo(0, -s * 1.4); g.lineTo(s, 0); g.lineTo(0, s * 1.4); g.lineTo(-s, 0); g.closePath(); g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
    // fringe-ish tick border
    g.fillStyle = b;
    for (let x = 60; x < w - 60; x += 18) { g.fillRect(x, 60, 6, 6); g.fillRect(x, h - 66, 6, 6); }
    grain(g, w, h, 30, 17);
  });
}

// ---------------------------------------------------------------- foyer: the studio's crest, a jaali screen behind a J
export function monogram(studio) {
  return make(800, 1040, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#23312b"); bg.addColorStop(1, "#121b17");
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // jaali lattice: interlocking circles
    g.strokeStyle = "rgba(233,197,143,0.2)"; g.lineWidth = 2;
    for (let y = -40; y < h + 40; y += 64) for (let x = -40; x < w + 40; x += 64) { g.beginPath(); g.arc(x + ((y / 64) % 2 ? 32 : 0), y, 32, 0, Math.PI * 2); g.stroke(); }
    const arch = new Path2D(); arch.moveTo(180, h * 0.76); arch.lineTo(180, h * 0.34); arch.quadraticCurveTo(180, 140, w / 2, 130); arch.quadraticCurveTo(w - 180, 140, w - 180, h * 0.34); arch.lineTo(w - 180, h * 0.76); arch.closePath();
    g.fillStyle = "#121b17"; g.fill(arch);
    g.strokeStyle = "rgba(233,197,143,0.7)"; g.lineWidth = 4; g.stroke(arch);
    const gold = g.createLinearGradient(0, h * 0.2, 0, h * 0.7);
    gold.addColorStop(0, "#f6dcaa"); gold.addColorStop(0.5, "#d9a560"); gold.addColorStop(1, "#a8743a");
    g.fillStyle = gold; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.font = `italic 300 440px ${SERIF}`;
    g.fillText("J", w / 2, h * 0.66);
    g.fillStyle = "rgba(246,220,170,0.9)";
    g.font = `500 34px ${SANS}`; g.letterSpacing = "12px";
    g.fillText(studio.name.toUpperCase(), w / 2 + 6, h * 0.86);
    g.font = `italic 400 34px ${ITAL}`; g.letterSpacing = "0px";
    g.fillStyle = "rgba(246,220,170,0.6)";
    g.fillText("Interiors for Indian homes", w / 2, h * 0.91);
    grain(g, w, h, 18);
  });
}

// ---------------------------------------------------------------- study: the services moodboard, pinned swatches on linen
export function blackboard(services) {
  return make(1280, 800, (g, w, h) => {
    g.fillStyle = "#d8ccb6"; g.fillRect(0, 0, w, h);
    const r = rng(31);
    for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,100,70" : "255,250,240"},${0.05 + r() * 0.08})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
    g.fillStyle = "#2a2118"; g.font = `italic 400 80px ${ITAL}`;
    g.fillText("What we do", 70, 120);
    const sw = ["#b98b5c", "#5d6b47", "#d9785a", "#2f4a6a", "#e8dcc6", "#9a3a2a"];
    sw.forEach((c, i) => { const x = 820 + (i % 3) * 140, y = 50 + Math.floor(i / 3) * 140; g.save(); g.translate(x + 60, y + 60); g.rotate((r() - 0.5) * 0.16); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-56, -52, 120, 120); g.fillStyle = c; g.fillRect(-60, -60, 120, 120); g.fillStyle = "#b8342a"; g.beginPath(); g.arc(0, -48, 7, 0, 7); g.fill(); g.restore(); });
    services.forEach((s, i) => {
      const y = 360 + i * 86;
      g.fillStyle = "#8a5a2a"; g.font = `500 26px ${SANS}`;
      g.fillText(String(i + 1).padStart(2, "0"), 74, y);
      g.fillStyle = "#2a2118"; g.font = `500 50px ${SERIF}`;
      g.fillText(s.k, 140, y + 4);
    });
    grain(g, w, h, 14);
  });
}

// ---------------------------------------------------------------- living room: framed renders of eight finished rooms
function room(g, w, h, s, r) {
  // back wall and floor in one-point perspective
  const vx = w * 0.5, vy = h * 0.46, bx0 = w * 0.18, bx1 = w * 0.82, by0 = h * 0.12, by1 = h * 0.66;
  g.fillStyle = s.wall; g.fillRect(0, 0, w, h);
  g.fillStyle = shadeHex(s.wall, -0.12); g.beginPath(); g.moveTo(0, 0); g.lineTo(bx0, by0); g.lineTo(bx0, by1); g.lineTo(0, h); g.fill();
  g.beginPath(); g.moveTo(w, 0); g.lineTo(bx1, by0); g.lineTo(bx1, by1); g.lineTo(w, h); g.fill();
  g.fillStyle = shadeHex(s.wall, 0.06); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(bx1, by0); g.lineTo(bx0, by0); g.fill();
  g.fillStyle = s.floor; g.beginPath(); g.moveTo(0, h); g.lineTo(bx0, by1); g.lineTo(bx1, by1); g.lineTo(w, h); g.fill();
  g.strokeStyle = shadeHex(s.floor, -0.15); g.lineWidth = 1.5;
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(vx + (i / 8) * (bx1 - bx0) / 2, by1); g.lineTo(vx + (i / 8) * w * 0.9, h); g.stroke(); }
  // window or jaali on the back wall
  if (s.win) { const ww = s.win === 2 ? 300 : 170; g.fillStyle = "#f6efe0"; g.fillRect(vx - ww / 2, by0 + 40, ww, 190); g.fillStyle = s.win === 2 ? "#9fb7c4" : "#cfe0d8"; g.fillRect(vx - ww / 2 + 10, by0 + 50, ww - 20, 170); if (s.win === 2) { g.fillStyle = "#6f8a98"; g.fillRect(vx - ww / 2 + 10, by0 + 170, ww - 20, 50); } g.fillStyle = "#f6efe0"; g.fillRect(vx - 4, by0 + 50, 8, 170);
    const lg = g.createRadialGradient(vx, by1, 10, vx, by1, 260); lg.addColorStop(0, "rgba(255,240,210,.35)"); lg.addColorStop(1, "rgba(255,240,210,0)"); g.fillStyle = lg; g.fillRect(0, 0, w, h); }
  if (s.jaali) { const jx = s.jaali === 2 ? vx - 70 : bx0 + 60, jw = 140, jy = by0 + 40; g.fillStyle = shadeHex(s.sofa, -0.1); g.fillRect(jx, jy, jw, 230); g.strokeStyle = "#f3d9a0"; g.lineWidth = 2.5; for (let y = jy + 14; y < jy + 225; y += 22) for (let x = jx + 14; x < jx + jw - 6; x += 22) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); } const lg = g.createRadialGradient(jx + jw / 2, jy + 115, 10, jx + jw / 2, jy + 115, 200); lg.addColorStop(0, "rgba(255,200,110,.4)"); lg.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = lg; g.fillRect(0, 0, w, h); }
  // slatted accent wall panel
  if (!s.kitchen && !s.jaali) { g.fillStyle = s.accent; for (let i = 0; i < 9; i++) g.fillRect(bx1 - 140 + i * 14, by0 + 10, 8, by1 - by0 - 10); }
  // furniture
  const fy = by1 + 40;
  if (s.kitchen) { g.fillStyle = s.sofa; g.fillRect(bx0 + 10, by0 + 150, bx1 - bx0 - 20, by1 - by0 - 150); g.fillStyle = "#e8e2d6"; g.fillRect(bx0 + 10, by0 + 140, bx1 - bx0 - 20, 14); g.fillStyle = shadeHex(s.sofa, -0.2); for (let i = 0; i < 5; i++) g.fillRect(bx0 + 30 + i * 90, by0 + 190, 4, 60); g.fillStyle = s.accent; g.fillRect(vx - 180, fy, 360, 70); g.fillStyle = "#d8d2c6"; g.fillRect(vx - 190, fy - 10, 380, 14); for (const dx of [-120, 0, 120]) { g.fillStyle = "#c9a46a"; g.beginPath(); g.arc(vx + dx, by0 + 60, 18, 0, Math.PI); g.fill(); g.fillRect(vx + dx - 1, by0, 2, 60); } }
  else if (s.bed) { g.fillStyle = shadeHex(s.floor, -0.25); g.fillRect(vx - 170, fy - 30, 340, 110); g.fillStyle = s.sofa; g.fillRect(vx - 160, fy - 40, 320, 80); g.fillStyle = "#f6efe0"; g.fillRect(vx - 150, fy - 54, 90, 30); g.fillRect(vx + 60, fy - 54, 90, 30); g.fillStyle = s.accent; g.fillRect(vx - 160, fy + 10, 320, 30); if (s.bed === 2) { g.fillStyle = shadeHex(s.floor, -0.3); g.fillRect(vx - 170, fy - 170, 340, 14); g.fillRect(vx - 170, fy - 170, 10, 170); g.fillRect(vx + 160, fy - 170, 10, 170); g.fillStyle = s.sofa; g.fillRect(vx - 160, fy - 200, 320, 34); } }
  else if (s.desk) { g.fillStyle = shadeHex(s.floor, -0.3); g.fillRect(vx - 220, fy - 20, 440, 18); for (const dx of [-200, 190]) g.fillRect(vx + dx, fy - 2, 10, 80); for (let i = 0; i < 5; i++) { g.fillStyle = s.sofa; g.fillRect(vx - 190 + i * 90, fy + 30, 50, 50); } g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(bx0 + 20, by0 + 60, 120, 200); g.strokeStyle = "rgba(0,0,0,.15)"; for (let x = bx0 + 26; x < bx0 + 140; x += 10) { g.beginPath(); g.moveTo(x, by0 + 60); g.lineTo(x, by0 + 260); g.stroke(); } }
  else { // sofa, coffee table, rug
    g.fillStyle = shadeHex(s.accent, 0.25); g.beginPath(); g.ellipse(vx, fy + 70, 260, 60, 0, 0, 7); g.fill();
    g.fillStyle = shadeHex(s.sofa, -0.2); g.fillRect(vx - 210, fy - 70, 420, 60);
    g.fillStyle = s.sofa; g.fillRect(vx - 230, fy - 20, 460, 70); g.fillRect(vx - 240, fy - 50, 34, 100); g.fillRect(vx + 206, fy - 50, 34, 100);
    g.fillStyle = shadeHex(s.sofa, 0.18); for (const dx of [-150, -20, 110]) g.fillRect(vx + dx, fy - 64, 90, 40);
    g.fillStyle = "#3a2a1c"; g.beginPath(); g.ellipse(vx, fy + 92, 90, 18, 0, 0, 7); g.fill();
    g.fillStyle = s.accent; g.beginPath(); g.arc(vx - 30, fy + 82, 10, 0, 7); g.fill();
  }
  // plant and lamp
  g.fillStyle = "#7a4a2a"; g.fillRect(bx0 - 40, fy + 20, 46, 60);
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#3f6136" : "#2f4a2c"; g.save(); g.translate(bx0 - 17, fy + 20); g.rotate(-1.3 + i * 0.32); g.beginPath(); g.ellipse(0, -60, 12, 56, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = "#2a2118"; g.fillRect(bx1 + 40, fy - 140, 4, 220); g.fillStyle = "#f3e4c4"; g.beginPath(); g.moveTo(bx1 + 18, fy - 140); g.lineTo(bx1 + 66, fy - 140); g.lineTo(bx1 + 56, fy - 180); g.lineTo(bx1 + 28, fy - 180); g.fill();
  const lg = g.createRadialGradient(bx1 + 42, fy - 140, 4, bx1 + 42, fy - 140, 180); lg.addColorStop(0, "rgba(255,220,160,.45)"); lg.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = lg; g.fillRect(0, 0, w, h);
}
function shadeHex(hex, k) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v + (k > 0 ? (255 - v) * k : v * k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

export function poster(p, i) {
  return make(800, 600, (g, w, h) => {
    room(g, w, h, p.scene, rng(100 + i * 17));
    const shade = g.createLinearGradient(0, h * 0.58, 0, h);
    shade.addColorStop(0, "rgba(21,18,26,0)"); shade.addColorStop(1, "rgba(21,18,26,0.88)");
    g.fillStyle = shade; g.fillRect(0, h * 0.58, w, h * 0.42);
    g.fillStyle = "#f6eee2"; g.font = `600 20px ${SANS}`; g.letterSpacing = "4px";
    g.fillText(`${String(i + 1).padStart(2, "0")}  ${p.kind.toUpperCase()}  ${p.year}`, 40, h - 112); g.letterSpacing = "0px";
    g.font = `500 ${p.title.length > 22 ? 46 : 58}px ${SERIF}`;
    g.fillText(p.title, 38, h - 58);
    g.fillStyle = "rgba(246,238,226,0.72)"; g.font = `italic 400 28px ${ITAL}`;
    g.fillText(p.tagline, 40, h - 22);
    grain(g, w, h, 12, 40 + i);
  });
}

// ---------------------------------------------------------------- hall: brass plaques, one per package
export function plaques(items) {
  const W = 360, H = 460;
  return make(W * items.length, H, (g) => {
    items.forEach((t, i) => {
      const x = i * W;
      const bg = g.createLinearGradient(x, 0, x, H);
      bg.addColorStop(0, "#22201f"); bg.addColorStop(1, "#141212");
      g.fillStyle = bg; g.fillRect(x, 0, W, H);
      g.strokeStyle = "rgba(226,186,120,0.55)"; g.lineWidth = 3; g.strokeRect(x + 18, 18, W - 36, H - 36);
      g.textAlign = "center";
      g.fillStyle = "rgba(233,197,143,0.8)"; g.font = `500 24px ${SANS}`; g.letterSpacing = "3px";
      g.fillText(t.name.toUpperCase(), x + W / 2, 96); g.letterSpacing = "0px";
      g.fillStyle = "#e9c58f"; g.font = `300 ${t.price.length > 7 ? 64 : 80}px ${SERIF}`;
      g.fillText(t.price, x + W / 2, 196);
      g.font = `italic 400 30px ${ITAL}`; g.fillStyle = "rgba(233,197,143,0.7)";
      g.fillText(t.unit, x + W / 2, 240);
      g.fillStyle = "rgba(246,238,226,0.9)"; g.font = `500 26px ${SANS}`;
      const words = t.what.split(" "); let line = "", y = 316;
      for (const wd of words) { if (g.measureText(line + wd).width > W - 80) { g.fillText(line.trim(), x + W / 2, y); line = ""; y += 36; } line += wd + " "; }
      g.fillText(line.trim(), x + W / 2, y);
      g.textAlign = "left";
    });
    grain(g, W * items.length, H, 12);
  });
}

// ---------------------------------------------------------------- reading room: an open sketchbook with a floor plan
export function openBook(item) {
  return make(1024, 640, (g, w, h) => {
    g.fillStyle = "#efe6d4"; g.fillRect(0, 0, w, h);
    const sh = g.createLinearGradient(w / 2 - 60, 0, w / 2 + 60, 0);
    sh.addColorStop(0, "rgba(60,40,20,0)"); sh.addColorStop(0.5, "rgba(60,40,20,0.35)"); sh.addColorStop(1, "rgba(60,40,20,0)");
    g.fillStyle = sh; g.fillRect(w / 2 - 60, 0, 120, h);
    g.fillStyle = "#2a1d14"; g.font = `500 22px ${SANS}`; g.letterSpacing = "4px";
    g.fillText(item.where.toUpperCase(), 70, 90); g.letterSpacing = "0px";
    g.font = `500 48px ${SERIF}`;
    const words = item.title.split(" "); let line = "", y = 166;
    for (const wd of words) { if (g.measureText(line + wd).width > 360) { g.fillText(line.trim(), 70, y); line = ""; y += 58; } line += wd + " "; }
    g.fillText(line.trim(), 70, y);
    g.fillStyle = "rgba(42,29,20,0.6)"; g.font = `italic 400 30px ${ITAL}`;
    ["Visit", "Concept", "Design", "Build", "Handover"].forEach((s, k) => g.fillText(`${k + 1}. ${s}`, 70, y + 70 + k * 40));
    // floor plan sketch on the right page
    g.strokeStyle = "#2a1d14"; g.lineWidth = 4; g.strokeRect(w / 2 + 60, 80, 380, 460);
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2 + 60, 300); g.lineTo(w / 2 + 300, 300); g.moveTo(w / 2 + 300, 80); g.lineTo(w / 2 + 300, 420); g.moveTo(w / 2 + 300, 420); g.lineTo(w / 2 + 440, 420); g.stroke();
    g.beginPath(); g.arc(w / 2 + 300, 330, 40, -Math.PI / 2, 0); g.stroke();
    g.fillStyle = "rgba(184,106,58,.25)"; g.fillRect(w / 2 + 80, 320, 200, 200);
    g.fillStyle = "#b86a3a"; g.font = `italic 400 30px ${ITAL}`; g.fillText("living", w / 2 + 130, 430); g.fillText("bed 1", w / 2 + 140, 200); g.fillText("kitchen", w / 2 + 320, 260);
    grain(g, w, h, 10);
  });
}

// ---------------------------------------------------------------- porch neon
export function neon(text) {
  return make(1024, 300, (g, w, h) => {
    g.font = `italic 400 190px ${ITAL}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "rgba(255,150,110,1)";
    for (const [blur, a] of [[40, 0.6], [18, 0.8], [4, 1]]) {
      g.shadowBlur = blur; g.fillStyle = `rgba(255,200,170,${a})`; g.fillText(text, w / 2, h / 2);
    }
    g.shadowBlur = 0; g.fillStyle = "#fff4ec"; g.fillText(text, w / 2, h / 2);
  });
}

export function wash() {
  return make(256, 384, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h);
    gr.addColorStop(0, "rgba(255,214,160,0.55)"); gr.addColorStop(0.35, "rgba(255,190,130,0.22)"); gr.addColorStop(1, "rgba(255,170,110,0)");
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(w * 0.47, 0); g.lineTo(w * 0.53, 0); g.lineTo(w, h * 0.8); g.quadraticCurveTo(w / 2, h * 1.05, 0, h * 0.8); g.closePath(); g.fill();
    g.globalCompositeOperation = "destination-in";
    const fx = g.createLinearGradient(0, 0, w, 0);
    fx.addColorStop(0, "rgba(0,0,0,0)"); fx.addColorStop(0.3, "rgba(0,0,0,1)"); fx.addColorStop(0.7, "rgba(0,0,0,1)"); fx.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = fx; g.fillRect(0, 0, w, h);
  });
}

export function moon() {
  return make(256, 256, (g, w) => {
    const c = w / 2;
    const halo = g.createRadialGradient(c, c, 0, c, c, c);
    halo.addColorStop(0, "rgba(255,246,228,0.5)"); halo.addColorStop(0.16, "rgba(255,240,215,0.35)"); halo.addColorStop(0.4, "rgba(240,210,200,0.08)"); halo.addColorStop(1, "rgba(220,190,200,0)");
    g.fillStyle = halo; g.fillRect(0, 0, w, w);
    const disc = g.createRadialGradient(c - 6, c - 6, 2, c, c, 26);
    disc.addColorStop(0, "#fffaf0"); disc.addColorStop(1, "#f1e4cc");
    g.fillStyle = disc; g.beginPath(); g.arc(c, c, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(200,180,160,0.25)";
    for (const [x, y, r] of [[-7, -4, 6], [6, 7, 4], [8, -9, 3]]) { g.beginPath(); g.arc(c + x, c + y, r, 0, 7); g.fill(); }
  });
}

export function glow(inner = "rgba(255,240,210,1)") {
  return make(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, inner); gr.addColorStop(0.25, "rgba(255,220,170,0.45)"); gr.addColorStop(1, "rgba(255,200,150,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
}
