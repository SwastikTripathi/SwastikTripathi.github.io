// Tea tins, cups and pouches drawn as SVG. Colours come from the product; the backdrop from its season.
const BG = { spring: ["#fdf5ef", "#f3d9df"], summer: ["#fff4dc", "#ffd98f"], autumn: ["#fbece0", "#efc19a"], winter: ["#eef2f5", "#bccbdb"] };
const SEAS = { spring: "FIRST FLUSH", summer: "SECOND FLUSH", autumn: "AUTUMN FLUSH", winter: "WINTER BLEND" };

function seeded(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 11) || 7;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))); return `rgb(${c.join(",")})`; }

function leaf(x, y, r, rot, fill) {
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="M0 ${-r}C${r * 0.62} ${-r * 0.4} ${r * 0.62} ${r * 0.4} 0 ${r}C${-r * 0.62} ${r * 0.4} ${-r * 0.62} ${-r * 0.4} 0 ${-r}Z" fill="${fill}"/><path d="M0 ${-r * 0.9}V${r * 0.9}" stroke="rgba(255,255,255,.35)" stroke-width="${(r * 0.06).toFixed(2)}"/></g>`;
}
function backdrop(p, R) {
  const [a, b] = BG[p.cat];
  let s = `<defs><radialGradient id="bg" cx="50%" cy="36%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>
    <linearGradient id="tin" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.tin, 0.72)}"/><stop offset=".35" stop-color="${shade(p.tin, 1.18)}"/><stop offset=".6" stop-color="${p.tin}"/><stop offset="1" stop-color="${shade(p.tin, 0.62)}"/></linearGradient>
    <linearGradient id="lid" x1="0" x2="1"><stop offset="0" stop-color="#8f8a82"/><stop offset=".35" stop-color="#f4f1ea"/><stop offset=".7" stop-color="#c9c4bb"/><stop offset="1" stop-color="#7d786f"/></linearGradient>
    <radialGradient id="liq" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${shade(p.liquor, 1.25)}"/><stop offset=".7" stop-color="${p.liquor}"/><stop offset="1" stop-color="${shade(p.liquor, 0.6)}"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <rect width="1000" height="1000" fill="url(#bg)"/>`;
  // drifting leaves in the backdrop
  for (let i = 0; i < 9; i++) s += leaf(R() * 1000, R() * 1000, 10 + R() * 16, R() * 360, `${shade(p.tin, 0.85)}`).replace("<g ", `<g opacity="${(0.18 + R() * 0.2).toFixed(2)}" `);
  return s;
}
function label(p, cx, y, w) {
  const words = p.name.split(" "), lines = []; let line = "";
  words.forEach((wd) => { if ((line + " " + wd).trim().length > 10 && line) { lines.push(line); line = wd; } else line = (line + " " + wd).trim(); });
  lines.push(line);
  const fs = lines.length > 2 ? 38 : 44;
  return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="300" rx="6" fill="#fbf6ee"/>
    <rect x="${cx - w / 2 + 12}" y="${y + 12}" width="${w - 24}" height="276" rx="3" fill="none" stroke="${shade(p.tin, 0.6)}" stroke-width="1.5" opacity=".5"/>
    <text x="${cx}" y="${y + 58}" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="17" letter-spacing="4" fill="${shade(p.tin, 0.45)}">${SEAS[p.cat]}</text>
    ${lines.map((l, i) => `<text x="${cx}" y="${y + 128 + i * fs * 0.98}" text-anchor="middle" font-family="Fraunces Variable, Georgia, serif" font-size="${fs}" fill="#2a221d">${esc(l)}</text>`).join("")}
    <path d="M${cx - 60} ${y + 250}h120" stroke="${shade(p.tin, 0.6)}" stroke-width="1.5"/>
    <text x="${cx}" y="${y + 278}" text-anchor="middle" font-family="Fraunces Variable, Georgia, serif" font-style="italic" font-size="22" fill="#6f6259">Ritu Tea Co. · 100 g</text>`;
}
function tin(p, R) {
  const cx = 500, top = 250, w = 380, h = 560, ry = 46;
  return `<ellipse cx="${cx + 20}" cy="${top + h + 20}" rx="${w * 0.62}" ry="38" fill="rgba(60,40,20,.28)" filter="url(#soft)"/>
    <path d="M${cx - w / 2} ${top}V${top + h}A${w / 2} ${ry} 0 0 0 ${cx + w / 2} ${top + h}V${top}Z" fill="url(#tin)"/>
    ${label(p, cx, top + 150, w * 0.74)}
    <path d="M${cx - w / 2 - 6} ${top - 70}V${top + 20}A${w / 2 + 6} ${ry + 2} 0 0 0 ${cx + w / 2 + 6} ${top + 20}V${top - 70}Z" fill="url(#lid)"/>
    <ellipse cx="${cx}" cy="${top - 70}" rx="${w / 2 + 6}" ry="${ry + 2}" fill="#e9e5dd"/>
    <ellipse cx="${cx}" cy="${top - 70}" rx="${w / 2 - 20}" ry="${ry - 8}" fill="none" stroke="#bdb8ae" stroke-width="3"/>
    ${leaf(cx + w / 2 - 10, top + h - 30, 48, 30, "#5f8a3c")}${leaf(cx + w / 2 + 50, top + h - 10, 34, 70, "#7aa34f")}`;
}
function cup(p, R) {
  let s = `<ellipse cx="520" cy="540" rx="330" ry="330" fill="rgba(60,40,20,.22)" filter="url(#soft)"/>
    <circle cx="500" cy="500" r="320" fill="#fbf8f2"/><circle cx="500" cy="500" r="300" fill="none" stroke="#e7e0d3" stroke-width="3"/>
    <circle cx="500" cy="500" r="205" fill="#f4efe6"/><circle cx="500" cy="500" r="188" fill="url(#liq)"/>
    <ellipse cx="455" cy="440" rx="70" ry="26" fill="rgba(255,255,255,.22)" transform="rotate(-30 455 440)"/>
    <path d="M800 420c70 0 90 160 0 160" fill="none" stroke="#fbf8f2" stroke-width="34" stroke-linecap="round"/>`;
  for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = 360 + R() * 120; s += leaf(500 + Math.cos(a) * d, 500 + Math.sin(a) * d * 0.95, 12 + R() * 10, R() * 360, R() < 0.5 ? shade(p.liquor, 0.45) : "#5a4a2a"); }
  return s;
}
function pouch(p, R) {
  return `<ellipse cx="520" cy="870" rx="260" ry="34" fill="rgba(60,40,20,.28)" filter="url(#soft)"/>
    <path d="M300 200h400l30 660q-230 26-460 0z" fill="#c9a77c"/><path d="M300 200h400l30 660q-230 26-460 0z" fill="url(#tin)" opacity=".35"/>
    <rect x="300" y="200" width="400" height="34" fill="${shade(p.tin, 0.8)}"/><path d="M300 248h400" stroke="rgba(60,40,20,.25)" stroke-width="3" stroke-dasharray="10 8"/>
    ${label(p, 515, 380, 300)}
    ${leaf(260, 820, 40, -30, "#5f8a3c")}${leaf(220, 760, 28, -70, "#7aa34f")}`;
}
export function art(p, { view = 0 } = {}) {
  const R = seeded(hash(p.id) + view * 977);
  const body = view === 1 ? cup(p, R) : view === 2 ? pouch(p, R) : tin(p, R);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${backdrop(p, R)}${body}</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
