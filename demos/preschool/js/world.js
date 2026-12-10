// Procedural diorama: a floating island at golden hour. Every named group is a button.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
let rnd = mulberry(7);
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = (a, b) => a + (b - a) * rnd();

/* ---------- helpers ---------- */
const mats = new Map();
function mat(color, o = {}) {
  const k = color + '|' + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o }));
  return mats.get(k);
}
function glow(color, intensity = 2.5, o = {}) {
  return new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 1, ...o });
}
const geos = new Map();
function rb(w, h, d, r = 0.05, seg = 2) {
  const k = [w, h, d, r, seg].join(',');
  if (!geos.has(k)) geos.set(k, new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2 - 0.001)));
  return geos.get(k);
}
function M(geo, material, p = [0, 0, 0], r = [0, 0, 0], s) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.set(r[0], r[1], r[2]);
  if (s !== undefined) Array.isArray(s) ? m.scale.set(s[0], s[1], s[2]) : m.scale.setScalar(s);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function G(p = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); g.rotation.y = ry; return g; }
function add(parent, ...kids) { kids.forEach(k => parent.add(k)); return parent; }
const cyl = (rt, rb_, h, s = 24, o = false, ts = 0, tl = TAU) => new THREE.CylinderGeometry(rt, rb_, h, s, 1, o, ts, tl);
const sph = (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);

function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"Inter Tight Variable", "Inter Tight", system-ui, sans-serif';
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';

let blobTex;
function blob(w, d, opacity = 0.45, y = 0.012) {
  if (!blobTex) blobTex = canvasTex(128, 128, (x, W) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.45, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, W);
  }, { srgb: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false, color: 0x2a1a20 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 1; m.userData.noPick = true; m.userData.blob = true;
  return m;
}
let softTex;
function softSprite(color, size, opacity = 1, additive = true) {
  if (!softTex) softTex = canvasTex(128, 128, (x, W) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, W);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.setScalar(size); s.userData.noPick = true;
  return s;
}

/* ---------- textures ---------- */
function roundRect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function signTex(text, bg, fg) {
  return canvasTex(512, 128, (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = fg; x.font = `600 64px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.letterSpacing = '18px'; x.fillText(text, W / 2 + 9, H / 2 + 4);
  });
}

/* ---------- preschool textures ---------- */
function grassTex() {
  return canvasTex(512, 512, (x, W) => {
    x.fillStyle = '#9cc96a'; x.fillRect(0, 0, W, W);
    for (let i = 0; i < 2600; i++) {
      const l = R(-12, 12), r = R(2, 9);
      x.fillStyle = `hsla(${R(80, 102)},${R(40, 55)}%,${52 + l}%,${R(0.08, 0.22)})`;
      x.beginPath(); x.arc(R(0, W), R(0, W), r, 0, TAU); x.fill();
    }
  });
}
function woodTex() {
  return canvasTex(512, 512, (x, W) => {
    const rows = 8, h = W / rows;
    for (let i = 0; i < rows; i++) {
      const off = R(0, W);
      for (let j = -1; j < 3; j++) {
        x.fillStyle = `hsl(${R(30, 36)},${R(45, 55)}%,${66 + R(-5, 5)}%)`;
        x.fillRect(off + j * W * 0.62 - W * 0.62, i * h, W * 0.62, h); x.fillRect(off + j * W * 0.62, i * h, W * 0.62, h);
      }
      x.fillStyle = 'rgba(120,70,30,.25)'; x.fillRect(0, i * h, W, 2);
    }
  }, { repeat: [1.6, 1.2] });
}
function plasterTex() {
  return canvasTex(256, 256, (x, W) => {
    x.fillStyle = '#fbe9b9'; x.fillRect(0, 0, W, W);
    for (let i = 0; i < 1200; i++) { x.fillStyle = `rgba(${R(170, 220)},${R(140, 180)},${R(80, 120)},${R(0.02, 0.05)})`; x.fillRect(R(0, W), R(0, W), R(1, 4), R(1, 4)); }
    // a painted wave border near the floor
    x.fillStyle = 'rgba(126,196,184,.55)'; x.fillRect(0, W - 26, W, 26);
  }, { repeat: [3, 2] });
}
function windowTex() {
  return canvasTex(256, 160, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fc1f2'); g.addColorStop(1, '#d9efff');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#fff'; for (const [cx, cy] of [[60, 50], [180, 80]]) { x.beginPath(); x.arc(cx, cy, 18, 0, TAU); x.arc(cx + 20, cy - 6, 22, 0, TAU); x.arc(cx + 42, cy, 16, 0, TAU); x.fill(); }
    x.fillStyle = '#7fb85a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 32, H, R(20, 34), 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(W / 2 - 3, 0, 6, H); x.fillRect(0, H / 2 - 3, W, 6);
  });
}
function boardTex() {
  return canvasTex(768, 420, (x, W, H) => {
    x.fillStyle = '#fdfcf7'; x.fillRect(0, 0, W, H);
    const cols = ['#e4664f', '#f2a93b', '#3f9f7f', '#4f7fd1', '#b06ad1'];
    x.font = `700 120px ${SANS}`; x.textBaseline = 'alphabetic';
    'ABC'.split('').forEach((c, i) => { x.fillStyle = cols[i]; x.fillText(c, 50 + i * 105, 150); });
    x.font = `700 96px ${SANS}`; '123'.split('').forEach((c, i) => { x.fillStyle = cols[(i + 3) % 5]; x.fillText(c, 60 + i * 95, 290); });
    // sun and a rainbow
    x.lineWidth = 16; ['#e4664f', '#f2a93b', '#ffd34d', '#3f9f7f', '#4f7fd1'].forEach((c, i) => { x.strokeStyle = c; x.beginPath(); x.arc(560, 330, 150 - i * 18, Math.PI, 0); x.stroke(); });
    x.fillStyle = '#ffcf3f'; x.beginPath(); x.arc(660, 90, 40, 0, TAU); x.fill();
    x.strokeStyle = '#ffcf3f'; x.lineWidth = 6; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(660 + Math.cos(a) * 52, 90 + Math.sin(a) * 52); x.lineTo(660 + Math.cos(a) * 70, 90 + Math.sin(a) * 70); x.stroke(); }
    x.fillStyle = '#6a6470'; x.font = `500 26px ${MONO}`; x.fillText('Today: shapes and colours', 50, 380);
  });
}
function drawingTex() {
  return canvasTex(300, 380, (x, W, H) => {
    x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H);
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(230, 70, 34, 0, TAU); x.fill();
    x.strokeStyle = '#ffb02e'; x.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.moveTo(230 + Math.cos(a) * 44, 70 + Math.sin(a) * 44); x.lineTo(230 + Math.cos(a) * 62, 70 + Math.sin(a) * 62); x.stroke(); }
    x.fillStyle = '#ef6f5e'; x.beginPath(); x.moveTo(50, 210); x.lineTo(130, 140); x.lineTo(210, 210); x.closePath(); x.fill();
    x.fillStyle = '#f3c27a'; x.fillRect(65, 210, 130, 100);
    x.fillStyle = '#4f7fd1'; x.fillRect(110, 250, 36, 60); x.fillStyle = '#7fc1f2'; x.fillRect(150, 228, 32, 28);
    x.fillStyle = '#5aa64a'; x.fillRect(0, 310, W, 70);
    x.strokeStyle = '#7a4a2a'; x.lineWidth = 10; x.beginPath(); x.moveTo(250, 310); x.lineTo(250, 240); x.stroke();
    x.fillStyle = '#3f9f5f'; x.beginPath(); x.arc(250, 220, 34, 0, TAU); x.fill();
    x.strokeStyle = '#b06ad1'; x.lineWidth = 5; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(30 + i * 60, 350); x.quadraticCurveTo(45 + i * 60, 335, 60 + i * 60, 350); x.stroke(); }
  });
}
function scheduleTex() {
  return canvasTex(520, 700, (x, W, H) => {
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#3f9f7f'; x.fillRect(0, 0, W, 110);
    x.fillStyle = '#fff'; x.font = `italic 64px ${SERIF}`; x.fillText('Our day', 36, 78);
    const rows = [['8:30', 'Hello and free play', '#f2a93b'], ['9:15', 'Circle time', '#e4664f'], ['9:45', 'Learning corners', '#4f7fd1'], ['10:30', 'Fruit snack', '#3f9f7f'], ['10:45', 'Outdoor play', '#b06ad1'], ['11:45', 'Stories and music', '#f2a93b'], ['12:30', 'Lunch', '#e4664f'], ['1:00', 'Nap (daycare)', '#4f7fd1']];
    rows.forEach(([t, w, c], i) => {
      const y = 160 + i * 66;
      x.fillStyle = c; x.beginPath(); x.arc(46, y - 8, 12, 0, TAU); x.fill();
      x.fillStyle = '#6a6470'; x.font = `500 24px ${MONO}`; x.fillText(t, 74, y);
      x.fillStyle = '#2a2230'; x.font = `500 28px ${SANS}`; x.fillText(w, 180, y);
    });
  });
}
function clockTex() {
  return canvasTex(256, 256, (x, W) => {
    x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill();
    x.fillStyle = '#2a2230'; x.font = `600 30px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - Math.PI / 2; x.fillStyle = ['#e4664f', '#f2a93b', '#3f9f7f', '#4f7fd1'][i % 4]; x.fillText(String(i), 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); }
  });
}
function flagTex() {
  return canvasTex(512, 320, (x, W, H) => {
    x.fillStyle = '#3f9f7f'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffd34d'; x.fillRect(0, H - 34, W, 34);
    // banyan leaf
    x.fillStyle = '#fff8e6'; x.beginPath(); x.moveTo(150, 250); x.bezierCurveTo(40, 190, 60, 70, 150, 50); x.bezierCurveTo(240, 70, 260, 190, 150, 250); x.fill();
    x.strokeStyle = '#3f9f7f'; x.lineWidth = 6; x.beginPath(); x.moveTo(150, 240); x.lineTo(150, 70); x.stroke();
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(150, 200 - i * 34); x.lineTo(110, 170 - i * 34); x.moveTo(150, 200 - i * 34); x.lineTo(190, 170 - i * 34); x.stroke(); }
    x.fillStyle = '#fff8e6'; x.font = `italic 92px ${SERIF}`; x.fillText('Little', 270, 140); x.fillText('Banyan', 250, 225);
  });
}
function stripeTex() {
  return canvasTex(256, 64, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff6e0' : '#3f9f7f'; x.fillRect(i * W / 8, 0, W / 8, H); } });
}
function busSignTex() {
  return canvasTex(768, 96, (x, W, H) => {
    x.fillStyle = '#2a2230'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffd34d'; x.font = `700 52px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('LITTLE BANYAN  ·  SCHOOL BUS', W / 2, H / 2 + 3);
  });
}

function wideSign(text, bg, fg) {
  return canvasTex(1024, 144, (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = 84; x.font = `700 ${size}px ${SANS}`;
    const w = x.measureText(text).width + text.length * 10; if (w > W * 0.86) size *= (W * 0.86) / w;
    x.font = `700 ${size}px ${SANS}`; if ('letterSpacing' in x) x.letterSpacing = '10px';
    x.fillText(text, W / 2 + 5, H / 2 + 4);
  });
}

/* ---------- build ---------- */
export function buildWorld(content, { mobile = false } = {}) {
  rnd = mulberry(11);
  const world = new THREE.Group();
  const island = new THREE.Group(); world.add(island);
  const items = {};
  const anims = [];
  const reg = (key, group, extra = {}) => {
    const lift = new THREE.Group();
    group.children.filter(c => !c.userData.blob).forEach(c => lift.add(c));
    group.add(lift);
    group.userData.key = key;
    group.traverse(o => { if (o.isMesh && !o.userData.noPick) o.userData.key = key; });
    items[key] = { group, lift, ...extra };
    island.add(group);
    return lift;
  };

  /* ground */
  const grass = mat('#ffffff', { map: grassTex(), roughness: 0.95 });
  island.add(M(rb(18, 0.6, 14, 0.3, 3), grass, [0, -0.3, 0]));
  island.add(M(rb(17.7, 1.5, 13.7, 0.35, 3), mat('#a0694a', { roughness: 1 }), [0, -1.25, 0]));
  island.add(M(rb(17.5, 0.3, 13.5, 0.12, 2), mat('#80513a', { roughness: 1 }), [0, -1.95, 0]));
  const rockGeo = new THREE.CylinderGeometry(1, 0.04, 1, 16, 10);
  const pos = rockGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 0.5 - v.y;
    const j = (1 + (rnd() - 0.5) * 0.3 * (k > 0.02 ? 1 : 0.15)) * (1 - 0.35 * Math.pow(k, 0.7) + 0.35 * k);
    v.x *= j; v.z *= j; v.y += (rnd() - 0.5) * 0.05 * k;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  rockGeo.computeVertexNormals();
  const rockMat = mat('#8f6a55', { roughness: 1, flatShading: true });
  for (const [p, r, s, c] of [[[0, -8.3, 0], 0.3, [8.7, 12.6, 6.7], '#8f6a55'], [[3.2, -6.0, 1.6], 1.2, [4.6, 8.4, 3.9], '#7d5a4c'], [[-3.6, -5.2, -1.0], 2.2, [4.2, 6.6, 3.6], '#9a735a']]) {
    const rk = M(rockGeo, mat(c, { roughness: 1, flatShading: true }), p, [0, r, 0], s); rk.castShadow = false; island.add(rk);
  }

  /* classroom: floor + walls */
  island.add(M(rb(8.4, 0.16, 6.6, 0.05), mat('#ffffff', { map: woodTex(), roughness: 0.6 }), [-4.8, 0.08, -3.7]));
  const plaster = mat('#ffffff', { map: plasterTex(), roughness: 0.9 });
  const trim = mat('#7ec4b8', { roughness: 0.7 });
  island.add(M(rb(8.7, 3.5, 0.3, 0.06), plaster, [-4.7, 1.91, -6.95]));
  island.add(M(rb(0.3, 3.5, 6.9, 0.06), plaster, [-8.95, 1.91, -3.55]));
  island.add(M(rb(8.8, 0.14, 0.42, 0.05), trim, [-4.7, 3.7, -6.95]));
  island.add(M(rb(0.42, 0.14, 7.0, 0.05), trim, [-8.95, 3.7, -3.55]));
  // window on the back wall
  const win = G([-1.7, 2.45, -6.78]);
  add(win, M(rb(1.7, 1.15, 0.1, 0.04), mat('#ffffff'), [0, 0, 0]),
    (() => { const g = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), new THREE.MeshBasicMaterial({ map: windowTex(), color: 0xdddddd })); g.position.z = 0.056; g.userData.noPick = true; return g; })());
  island.add(win);
  // nap mats in the corner
  ['#f4a7a0', '#a9d3f5', '#ffe08a'].forEach((c, i) => island.add(M(rb(1.0, 0.07, 0.6, 0.03), mat(c), [-7.9, 0.2 + i * 0.07, -6.05 + i * 0.02], [0, 0.05 * i, 0])));
  // floor rug: a big round play mat
  const rugTex = canvasTex(256, 256, (x, W) => { const cols = ['#ffd34d', '#7ec4b8', '#ef8f7e', '#a9c7f5', '#c6a6e8', '#9fd08a']; for (let i = 0; i < 6; i++) { x.fillStyle = cols[i]; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 126, i / 6 * TAU, (i + 1) / 6 * TAU); x.fill(); } });
  const rug = M(cyl(1, 1, 0.03, 48), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 }), [-4.2, 0.175, -3.6], [0, 0, 0], [1.5, 1, 1.5]);
  rug.castShadow = false; island.add(rug);
  island.add(plant([-0.95, 0.16, -6.4], 0.8));

  const kidCols = ['#ef6f5e', '#ffd34d', '#3f9f7f', '#4f7fd1', '#b06ad1', '#f2a93b'];

  /* 1. Toddlers: low round table, stools, block tower */
  {
    const g = G([-6.4, 0.16, -2.3]);
    const wood = mat('#e8c08a', { roughness: 0.6 });
    add(g, M(cyl(0.75, 0.75, 0.07, 32), wood, [0, 0.5, 0]));
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; g.add(M(cyl(0.04, 0.04, 0.5, 8), wood, [Math.cos(a) * 0.5, 0.25, Math.sin(a) * 0.5])); }
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * TAU; const st = G([Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05]);
      add(st, M(cyl(0.2, 0.2, 0.06, 20), mat(kidCols[i], { roughness: 0.5 }), [0, 0.3, 0]), M(cyl(0.05, 0.07, 0.3, 8), mat(kidCols[i], { roughness: 0.5 }), [0, 0.15, 0]));
      g.add(st);
    }
    const tower = G([0.05, 0.54, -0.05]);
    for (let i = 0; i < 5; i++) tower.add(M(rb(0.2, 0.2, 0.2, 0.03), mat(kidCols[i], { roughness: 0.45 }), [Math.sin(i) * 0.025, 0.1 + i * 0.2, 0], [0, i * 0.35, 0]));
    g.add(tower);
    for (const [x, z, c] of [[0.42, 0.18, 5], [-0.35, 0.3, 1], [0.2, -0.45, 3]]) g.add(M(rb(0.16, 0.16, 0.16, 0.03), mat(kidCols[c], { roughness: 0.45 }), [x, 0.62, z], [0, x * 3, 0]));
    anims.push((t) => { tower.rotation.z = Math.sin(t * 1.3) * 0.03; });
    reg('toddlers', g, { radius: 1.6 });
  }

  /* 2. Nursery: easel with a drawing, paint pots */
  {
    const g = G([-2.2, 0.16, -2.1], -0.5);
    const wood = mat('#c88f5a', { roughness: 0.6 });
    for (const x of [-0.42, 0.42]) g.add(M(rb(0.07, 2.0, 0.07, 0.02), wood, [x, 1.0, 0.12], [-0.12, 0, 0]));
    g.add(M(rb(0.07, 1.9, 0.07, 0.02), wood, [0, 0.95, -0.35], [0.25, 0, 0]));
    g.add(M(rb(1.0, 0.06, 0.18, 0.02), wood, [0, 0.62, 0.2]));
    const board = G([0, 1.25, 0.17]); board.rotation.x = -0.12;
    board.add(M(rb(0.86, 1.06, 0.04, 0.02), mat('#f3efe5'), [0, 0, 0]));
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.96), new THREE.MeshStandardMaterial({ map: drawingTex(), roughness: 0.95 }));
    paper.position.z = 0.024; board.add(paper); g.add(board);
    kidCols.slice(0, 4).forEach((c, i) => { g.add(M(cyl(0.07, 0.06, 0.1, 14), mat('#f6f2ea'), [-0.3 + i * 0.2, 0.7, 0.22])); g.add(M(cyl(0.06, 0.06, 0.02, 14), mat(c, { roughness: 0.3 }), [-0.3 + i * 0.2, 0.75, 0.22])); });
    reg('nursery', g, { radius: 1.3 });
  }

  /* 3. KG: whiteboard and a low bookshelf of picture books */
  {
    const g = G([-4.8, 0.16, -6.55]);
    const board = G([0, 2.05, -0.2]);
    board.add(M(rb(2.7, 1.5, 0.06, 0.03), mat('#7ec4b8'), [0, 0, 0]));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.38), new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.5 }));
    face.position.z = 0.035; board.add(face); g.add(board);
    // bunting above the board
    for (let i = 0; i < 9; i++) { const f = M(new THREE.ConeGeometry(0.1, 0.2, 3), mat(kidCols[i % 6]), [-1.3 + i * 0.325, 3.0 - Math.sin(i / 8 * Math.PI) * 0.12, -0.12], [Math.PI, 0, 0]); f.castShadow = false; g.add(f); }
    const wood = mat('#e8c08a', { roughness: 0.6 });
    const shelf = G([0, 0, 0.25]);
    add(shelf, M(rb(2.2, 0.06, 0.4, 0.02), wood, [0, 0.9, 0]), M(rb(2.2, 0.06, 0.4, 0.02), wood, [0, 0.45, 0]), M(rb(2.2, 0.06, 0.4, 0.02), wood, [0, 0.03, 0]));
    for (const x of [-1.08, 1.08]) shelf.add(M(rb(0.06, 0.93, 0.4, 0.02), wood, [x, 0.46, 0]));
    const books = [];
    for (const y of [0.06, 0.48]) { let x = -1.0; while (x < 0.95) { const w = R(0.07, 0.12), h = R(0.26, 0.36); if (x + w > 1.02) break; books.push([x + w / 2, y + h / 2, w, h, kidCols[(rnd() * 6) | 0]]); x += w + 0.01; } }
    const inst = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.08), mat('#ffffff', { roughness: 0.6 }), books.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    books.forEach(([x, y, w, h, col], i) => { m4.compose(new THREE.Vector3(x, y, 0), q, new THREE.Vector3(w, h, 0.3)); inst.setMatrixAt(i, m4); inst.setColorAt(i, c.set(col)); });
    inst.castShadow = true; shelf.add(inst);
    shelf.add(M(sph(0.16, 20, 14), mat('#4f7fd1', { roughness: 0.4 }), [-0.6, 1.1, 0]));
    shelf.add(plant([0.65, 0.93, 0], 0.45));
    g.add(shelf);
    reg('kg', g, { radius: 1.8 });
  }

  /* 4. Schedule: day chart and a wall clock on the left wall */
  {
    const g = G([-8.77, 0, -2.4], Math.PI / 2);
    add(g, M(rb(1.18, 1.56, 0.05, 0.02), mat('#3f9f7f'), [0, 2.15, 0]));
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.45), new THREE.MeshStandardMaterial({ map: scheduleTex(), roughness: 0.95 }));
    paper.position.set(0, 2.15, 0.03); g.add(paper);
    const clock = G([-2.0, 2.6, 0.03]);
    clock.add(M(cyl(0.42, 0.42, 0.08, 40), mat('#ef6f5e'), [0, 0, 0], [Math.PI / 2, 0, 0]));
    const cf = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 })); cf.position.z = 0.045; clock.add(cf);
    const hh = M(rb(0.04, 0.2, 0.01, 0.005), mat('#2a2230'), [0, 0, 0.06]), mh = M(rb(0.03, 0.3, 0.01, 0.005), mat('#2a2230'), [0, 0, 0.065]);
    hh.geometry = hh.geometry.clone(); hh.geometry.translate(0, 0.08, 0); mh.geometry = mh.geometry.clone(); mh.geometry.translate(0, 0.13, 0);
    clock.add(hh, mh); g.add(clock);
    anims.push((t) => { mh.rotation.z = -t * 0.5; hh.rotation.z = -t * 0.04 - 1.2; });
    reg('schedule', g, { radius: 1.4 });
  }

  /* 5. About: flag on the roof */
  {
    const g = G([-8.9, 3.77, -6.9]);
    add(g, M(rb(0.36, 0.12, 0.36, 0.04), mat('#d8cfc4'), [0, 0.06, 0]), M(cyl(0.04, 0.045, 2.6, 12), mat('#e9e4ec', { metalness: 0.6, roughness: 0.3 }), [0, 1.3, 0]), M(sph(0.08, 16, 12), mat('#ffd34d', { metalness: 0.5, roughness: 0.3 }), [0, 2.64, 0]));
    const fg = new THREE.PlaneGeometry(1.6, 1.0, 20, 8); fg.translate(0.8, 0, 0);
    const base = fg.attributes.position.array.slice();
    const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 }));
    flag.position.set(0.04, 2.05, 0); flag.rotation.y = 0.6; flag.castShadow = true; g.add(flag);
    anims.push((t) => {
      const a = fg.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { const x = base[i]; const k = x / 1.6; a[i + 2] = Math.sin(x * 3.2 - t * 3.4 + base[i + 1] * 0.8) * 0.13 * k; a[i + 1] = base[i + 1] - k * k * 0.06; }
      fg.attributes.position.needsUpdate = true; fg.computeVertexNormals();
    });
    reg('about', g, { radius: 1.7 });
  }

  /* 6. Play area: climbing tower, slide, swings on soft-fall flooring */
  {
    const g = G([-5.6, 0, 3.1], 0.15);
    const soft = M(rb(4.6, 0.08, 3.2, 0.04), mat('#5fb3a6', { roughness: 1 }), [0.4, 0.04, 0]); soft.castShadow = false; g.add(soft);
    const post = mat('#ef6f5e', { roughness: 0.5 }), deck = mat('#ffd34d', { roughness: 0.5 });
    for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) g.add(M(cyl(0.06, 0.06, 2.3, 10), post, [x - 0.6, 1.15, z]));
    g.add(M(rb(1.2, 0.1, 1.2, 0.03), deck, [-0.6, 1.25, 0]));
    const roof = M(new THREE.ConeGeometry(0.95, 0.7, 4), mat('#4f7fd1', { roughness: 0.5 }), [-0.6, 2.62, 0], [0, Math.PI / 4, 0]); g.add(roof);
    // ladder at the back
    for (let i = 0; i < 5; i++) g.add(M(cyl(0.03, 0.03, 0.8, 8), mat('#ffffff'), [-1.2, 0.25 + i * 0.25, 0], [Math.PI / 2, 0, 0]));
    // slide down to the right
    const slide = G([0.0, 1.25, 0]); slide.rotation.z = -0.62;
    add(slide, M(rb(2.1, 0.06, 0.6, 0.03), mat('#3f9f7f', { roughness: 0.35 }), [1.05, 0, 0]), M(rb(2.1, 0.16, 0.05, 0.02), mat('#3f9f7f', { roughness: 0.35 }), [1.05, 0.08, 0.3]), M(rb(2.1, 0.16, 0.05, 0.02), mat('#3f9f7f', { roughness: 0.35 }), [1.05, 0.08, -0.3]));
    g.add(slide);
    // swings
    const sw = G([1.9, 0, -0.9]);
    const frame = mat('#b06ad1', { roughness: 0.5 });
    for (const z of [-0.8, 0.8]) for (const x of [-0.45, 0.45]) sw.add(M(cyl(0.05, 0.05, 2.1, 8), frame, [x * 0.6, 0.98, z], [0, 0, x > 0 ? -0.22 : 0.22]));
    sw.add(M(cyl(0.05, 0.05, 1.75, 8), frame, [0, 1.98, 0], [Math.PI / 2, 0, 0]));
    const seats = [];
    for (const z of [-0.35, 0.35]) {
      const s = G([0, 1.95, z]);
      add(s, M(cyl(0.012, 0.012, 1.4, 4), mat('#dddddd'), [0.0, -0.7, -0.12]), M(cyl(0.012, 0.012, 1.4, 4), mat('#dddddd'), [0.0, -0.7, 0.12]), M(rb(0.18, 0.05, 0.34, 0.02), mat('#ffd34d'), [0, -1.4, 0]));
      sw.add(s); seats.push(s);
    }
    g.add(sw);
    anims.push((t) => { seats[0].rotation.z = Math.sin(t * 1.8) * 0.35; seats[1].rotation.z = Math.sin(t * 1.8 + 1.4) * 0.25; });
    reg('play', g, { radius: 2.6 });
  }

  /* 7. Sand and garden: sandpit with a bucket, raised vegetable bed */
  {
    const g = G([-1.6, 0, 3.6], -0.2);
    const wood = mat('#c88f5a', { roughness: 0.7 });
    for (const [x, z, w, d] of [[0, -0.8, 1.7, 0.12], [0, 0.8, 1.7, 0.12], [-0.8, 0, 0.12, 1.5], [0.8, 0, 0.12, 1.5]]) g.add(M(rb(w, 0.22, d, 0.03), wood, [x, 0.11, z]));
    const sand = M(rb(1.5, 0.14, 1.5, 0.05), mat('#f1d79a', { roughness: 1 }), [0, 0.07, 0]); g.add(sand);
    g.add(M(cyl(0.12, 0.09, 0.18, 16, true), mat('#ef6f5e', { roughness: 0.4, side: THREE.DoubleSide }), [0.3, 0.23, 0.2]));
    g.add(M(rb(0.06, 0.02, 0.3, 0.01), mat('#4f7fd1'), [-0.3, 0.16, -0.25], [0, 0.6, 0.2]));
    g.add(M(sph(0.2, 16, 10), mat('#f1d79a', { roughness: 1 }), [-0.2, 0.12, 0.25], [0, 0, 0], [1, 0.5, 1]));
    const bed = G([0, 0, -1.85]);
    add(bed, M(rb(1.8, 0.45, 0.8, 0.04), wood, [0, 0.22, 0]), M(rb(1.66, 0.06, 0.66, 0.03), mat('#6b4632', { roughness: 1 }), [0, 0.45, 0]));
    for (let i = 0; i < 8; i++) { const x = -0.7 + (i % 4) * 0.46, z = i < 4 ? -0.15 : 0.15; bed.add(M(new THREE.IcosahedronGeometry(0.12, 0), mat(i % 3 ? '#5aa64a' : '#7cc35a', { flatShading: true }), [x, 0.56, z], [0, i, 0], [1, 0.8, 1])); if (i % 3 === 0) bed.add(M(sph(0.06, 10, 8), mat('#ef4f3e'), [x + 0.06, 0.62, z])); }
    g.add(bed);
    // watering can
    const can = G([1.15, 0, -1.4]);
    add(can, M(cyl(0.15, 0.17, 0.3, 16), mat('#4f7fd1', { roughness: 0.4 }), [0, 0.15, 0]), M(cyl(0.025, 0.035, 0.34, 8), mat('#4f7fd1', { roughness: 0.4 }), [0.2, 0.26, 0], [0, 0, -0.9]), M(new THREE.TorusGeometry(0.1, 0.02, 6, 16, Math.PI), mat('#4f7fd1'), [0, 0.32, 0], [0, Math.PI / 2, 0]));
    g.add(can);
    reg('garden', g, { radius: 1.9 });
  }

  /* 8. Meals: a little kitchen cottage and a low dining table */
  {
    const g = G([4.8, 0, -4.2]);
    const wall = mat('#ffe2c4', { roughness: 0.85 });
    const house = G([0, 0, -1.0]);
    add(house, M(rb(3.0, 2.0, 2.2, 0.06), wall, [0, 1.0, 0]));
    const roofG = new THREE.CylinderGeometry(1.35, 1.35, 3.3, 3, 1); roofG.rotateZ(Math.PI / 2);
    house.add(M(roofG, mat('#ef6f5e', { roughness: 0.6 }), [0, 2.55, 0], [0, 0, 0], [1, 0.62, 0.95]));
    house.add(M(rb(0.4, 0.9, 0.4, 0.04), mat('#c9b29a'), [0.8, 3.0, -0.4]));
    house.add(M(rb(0.7, 1.3, 0.06, 0.03), mat('#3f9f7f'), [-0.7, 0.66, 1.11]));
    const wl = M(rb(0.9, 0.6, 0.06, 0.03), glow('#ffe0a0', 1.4), [0.6, 1.2, 1.11]); wl.castShadow = false; house.add(wl);
    house.add(M(rb(1.05, 0.08, 0.16, 0.02), mat('#ffffff'), [0.6, 0.86, 1.16]));
    const sign = M(rb(1.4, 0.32, 0.05, 0.02), new THREE.MeshStandardMaterial({ map: wideSign('KITCHEN', '#3f9f7f', '#fff8e6'), roughness: 0.6 }), [0, 1.78, 1.12]); house.add(sign);
    g.add(house);
    const steam = [];
    for (let i = 0; i < 5; i++) { const s = softSprite('#ffffff', 0.4, 0, false); s.position.set(0.8, 3.5, -1.4); g.add(s); steam.push(s); }
    anims.push((t) => steam.forEach((s, i) => { const p = (t * 0.25 + i / 5) % 1; s.position.set(0.8 + Math.sin(p * 5 + i) * 0.15, 3.5 + p * 1.6, -1.4); s.material.opacity = Math.sin(p * Math.PI) * 0.5; s.scale.setScalar(0.3 + p * 0.6); }));
    // dining table with plates and tiffins
    const tbl = G([0, 0, 1.25]);
    const wood = mat('#e8c08a', { roughness: 0.6 });
    tbl.add(M(rb(2.6, 0.07, 0.8, 0.03), wood, [0, 0.55, 0]));
    for (const [x, z] of [[-1.15, -0.3], [1.15, -0.3], [-1.15, 0.3], [1.15, 0.3]]) tbl.add(M(rb(0.07, 0.52, 0.07, 0.02), wood, [x, 0.27, z]));
    for (let i = 0; i < 4; i++) for (const z of [-0.65, 0.65]) tbl.add(M(rb(0.4, 0.3, 0.3, 0.05), mat(kidCols[(i + (z > 0 ? 2 : 0)) % 6], { roughness: 0.5 }), [-0.9 + i * 0.6, 0.15, z]));
    const steel = mat('#d9dde3', { metalness: 0.8, roughness: 0.25 });
    for (let i = 0; i < 4; i++) for (const z of [-0.2, 0.2]) { tbl.add(M(cyl(0.14, 0.12, 0.03, 20), steel, [-0.9 + i * 0.6, 0.6, z])); tbl.add(M(sph(0.06, 10, 8), mat(['#f2c94c', '#e9e2cf', '#7cc35a'][i % 3], { roughness: 0.9 }), [-0.9 + i * 0.6, 0.63, z], [0, 0, 0], [1, 0.5, 1])); }
    const tiff = G([1.0, 0.59, 0]);
    for (let i = 0; i < 3; i++) tiff.add(M(cyl(0.1, 0.1, 0.1, 18), steel, [0, 0.06 + i * 0.11, 0]));
    tiff.add(M(new THREE.TorusGeometry(0.07, 0.012, 6, 16, Math.PI), steel, [0, 0.37, 0]));
    tbl.add(tiff); g.add(tbl);
    g.add(blob(3.6, 2.2, 0.3));
    reg('meals', g, { radius: 2.8 });
  }

  /* 9. Admissions kiosk */
  {
    const g = G([1.3, 0, -3.4], -0.35);
    const wood = mat('#c88f5a', { roughness: 0.55 }), cream = mat('#fff6e0');
    add(g, M(rb(1.8, 0.95, 0.8, 0.06), cream, [0, 0.475, 0]), M(rb(1.9, 0.07, 0.9, 0.03), wood, [0, 0.98, 0]), M(rb(1.76, 0.5, 0.02, 0.01), mat('#3f9f7f', { roughness: 0.5 }), [0, 0.5, 0.405]));
    for (const x of [-0.88, 0.88]) for (const z of [-0.36, 0.36]) g.add(M(cyl(0.035, 0.035, 2.0, 8), wood, [x, 1.0, z]));
    g.add(M(rb(2.1, 0.05, 1.15, 0.02), new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.7 }), [0, 2.05, 0.15], [0.32, 0, 0]));
    g.add(M(rb(1.6, 0.36, 0.06, 0.03), new THREE.MeshStandardMaterial({ map: wideSign('ADMISSIONS', '#2a2230', '#ffd34d'), roughness: 0.5 }), [0, 2.48, -0.2]));
    for (const x of [-0.5, 0.5]) g.add(M(cyl(0.015, 0.015, 0.3, 6), mat('#34343f'), [x, 2.25, -0.2]));
    // brochures and a little bell
    for (let i = 0; i < 3; i++) g.add(M(rb(0.22, 0.02, 0.3, 0.01), mat(kidCols[i * 2]), [-0.5 + i * 0.26, 1.03 + i * 0.012, 0.1], [0, 0.2 * i, 0]));
    g.add(M(new THREE.SphereGeometry(0.08, 16, 10, 0, TAU, 0, Math.PI / 2), mat('#ffd34d', { metalness: 0.7, roughness: 0.3 }), [0.5, 1.02, 0.15]));
    g.add(plant([0.72, 1.01, -0.2], 0.32));
    g.add(blob(2.4, 1.4, 0.4));
    reg('fees', g, { radius: 1.6 });
  }

  /* 10. Transport: the school bus */
  {
    const g = G([5.2, 0, 1.4], -0.12);
    const yel = mat('#ffc83d', { roughness: 0.45 }), dark = mat('#2a2230', { roughness: 0.4 });
    add(g, M(rb(3.2, 1.15, 1.25, 0.18, 3), yel, [0, 0.95, 0]), M(rb(0.7, 0.65, 1.2, 0.14, 3), yel, [1.8, 0.7, 0]));
    g.add(M(rb(2.6, 0.4, 1.27, 0.06), mat('#6aa9d6', { roughness: 0.15, metalness: 0.2 }), [-0.15, 1.2, 0]));
    for (let i = 0; i < 5; i++) g.add(M(rb(0.06, 0.42, 1.28, 0.01), yel, [-1.35 + i * 0.6, 1.2, 0]));
    g.add(M(rb(0.06, 0.4, 1.0, 0.04), mat('#6aa9d6', { roughness: 0.15 }), [1.6, 1.2, 0], [0, 0, -0.2]));
    const side = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.24), new THREE.MeshStandardMaterial({ map: busSignTex(), roughness: 0.6 }));
    side.position.set(-0.15, 0.72, 0.63); g.add(side);
    g.add(M(rb(3.3, 0.08, 1.3, 0.03), dark, [0, 0.42, 0]));
    const wheels = [];
    for (const x of [-1.0, 1.35]) for (const z of [-0.6, 0.6]) { const w = M(cyl(0.28, 0.28, 0.2, 20), dark, [x, 0.3, z], [Math.PI / 2, 0, 0]); g.add(w); wheels.push(w); g.add(M(cyl(0.12, 0.12, 0.21, 12), mat('#d9dde3', { metalness: 0.7 }), [x, 0.3, z], [Math.PI / 2, 0, 0])); }
    for (const z of [-0.4, 0.4]) { const l = M(sph(0.08, 12, 8), glow('#fff2c0', 2), [2.16, 0.72, z]); l.castShadow = false; g.add(l); }
    const stop = G([0.2, 1.0, 0.66]); add(stop, M(cyl(0.16, 0.16, 0.02, 8), mat('#ef4f3e'), [0, 0, 0], [Math.PI / 2, 0, 0])); g.add(stop);
    g.add(blob(3.8, 1.8, 0.45));
    reg('transport', g, { radius: 2.2 });
  }

  /* 11. Safety: front gate, guard cabin, CCTV */
  {
    const g = G([4.4, 0, 6.35]);
    const pill = mat('#fff6e0', { roughness: 0.8 }), cap = mat('#3f9f7f');
    for (const x of [-1.25, 1.25]) { g.add(M(rb(0.45, 2.0, 0.45, 0.05), pill, [x, 1.0, 0])); g.add(M(rb(0.55, 0.12, 0.55, 0.04), cap, [x, 2.06, 0])); }
    g.add(M(rb(2.9, 0.4, 0.2, 0.06), new THREE.MeshStandardMaterial({ map: wideSign('LITTLE BANYAN', '#3f9f7f', '#fff8e6'), roughness: 0.6 }), [0, 2.35, 0]));
    // sliding gate, half open
    const gate = G([0.35, 0, 0.05]);
    const bar = mat('#4f7fd1', { roughness: 0.4, metalness: 0.3 });
    gate.add(M(rb(1.4, 0.06, 0.06, 0.02), bar, [0, 1.1, 0])); gate.add(M(rb(1.4, 0.06, 0.06, 0.02), bar, [0, 0.18, 0]));
    for (let i = 0; i < 8; i++) gate.add(M(cyl(0.02, 0.02, 0.92, 6), bar, [-0.63 + i * 0.18, 0.64, 0]));
    g.add(gate);
    anims.push((t) => { gate.position.x = 0.35 + Math.sin(t * 0.5) * 0.3; });
    // guard cabin
    const cab = G([2.65, 0, -0.65], -0.3);
    add(cab, M(rb(1.1, 1.7, 1.0, 0.05), mat('#d9eef0', { roughness: 0.7 }), [0, 0.85, 0]), M(rb(1.3, 0.12, 1.2, 0.04), cap, [0, 1.76, 0]));
    const cw = M(rb(0.7, 0.45, 0.04, 0.02), glow('#bfe6ff', 0.6), [0, 1.15, 0.5]); cw.castShadow = false; cab.add(cw);
    cab.add(M(rb(0.4, 0.9, 0.04, 0.02), mat('#4f7fd1'), [0.0, 0.45, 0.51]));
    g.add(cab);
    // CCTV on the left pillar
    const cam = G([-1.25, 2.2, 0.15]);
    add(cam, M(rb(0.16, 0.14, 0.34, 0.04), mat('#f2f2f2', { roughness: 0.3 }), [0, 0.1, 0.12], [0.35, 0, 0]), M(cyl(0.05, 0.05, 0.02, 12), mat('#2a2230'), [0, 0.04, 0.3], [Math.PI / 2 + 0.35, 0, 0]));
    const led = M(sph(0.02, 8, 6), glow('#ff4d4d', 3), [0.05, 0.18, 0.26]); led.castShadow = false; cam.add(led);
    anims.push((t) => { cam.rotation.y = Math.sin(t * 0.6) * 0.5; led.material.emissiveIntensity = (Math.sin(t * 4) > 0) ? 3 : 0.3; });
    g.add(cam);
    reg('safety', g, { radius: 2.4 });
  }

  /* 12. Book a visit: the visitor post box */
  {
    const g = G([0.4, 0, 5.6], 0.6);
    const red = mat('#ef6f5e', { roughness: 0.45 });
    add(g, M(rb(0.14, 1.15, 0.14, 0.03), mat('#8c5a3a'), [0, 0.57, 0]), M(rb(0.55, 0.36, 0.85, 0.04), red, [0, 1.32, 0]));
    const top = M(cyl(0.275, 0.275, 0.85, 24, false, Math.PI / 2, Math.PI), red, [0, 1.5, 0]); top.rotation.set(Math.PI / 2, 0, 0); g.add(top);
    g.add(M(rb(0.5, 0.52, 0.03, 0.04), mat('#d95a4c', { roughness: 0.4 }), [0, 1.42, 0.43]));
    const fl = G([0.29, 1.4, -0.15]);
    add(fl, M(rb(0.025, 0.55, 0.04, 0.01), mat('#ffd34d'), [0, 0.22, 0]), M(rb(0.025, 0.16, 0.24, 0.01), mat('#ffd34d'), [0, 0.43, -0.1]));
    g.add(fl);
    const env = G([0, 1.25, 0.47]); env.rotation.x = -0.25;
    add(env, M(rb(0.38, 0.26, 0.02, 0.01), mat('#fbf4e8'), [0, 0.04, 0]), M(rb(0.07, 0.08, 0.005, 0.002), mat('#3f9f7f'), [0.12, 0.09, 0.012]));
    g.add(env);
    anims.push((t) => { fl.rotation.x = Math.sin(t * 1.4) * 0.05; env.position.y = 1.25 + Math.max(0, Math.sin(t * 1.1)) * 0.05; });
    g.add(blob(1.0, 1.0, 0.45));
    reg('visit', g, { radius: 1.3 });
  }

  /* scenery */
  const scen = new THREE.Group(); island.add(scen);
  const greens = ['#6fae58', '#5c9f4f', '#86c064'];
  // the banyan: a wide old tree with hanging roots
  const ban = tree([7.6, 0, -1.6], 1.45, greens); scen.add(ban);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const r = M(cyl(0.025, 0.02, R(1.4, 2.2), 5), mat('#7a5a44'), [7.6 + Math.cos(a) * 0.9, 1.9, -1.6 + Math.sin(a) * 0.7]); r.castShadow = false; scen.add(r); }
  scen.add(tree([-8.0, 0, 6.0], 1.0, ['#f2b84b', '#e9a23b', '#ffd06a']));
  scen.add(tree([-8.3, 0, 0.6], 0.8, greens));
  scen.add(tree([2.6, 0, 3.6], 0.7, ['#ef8f7e', '#f4a7a0', '#ffc2b8']));
  for (const [x, z, s] of [[-4.0, 6.2, 0.45], [-1.9, 1.0, 0.4], [8.2, 4.2, 0.45], [8.2, -5.9, 0.5], [-8.4, 3.6, 0.4], [1.6, 0.9, 0.35], [-0.6, 6.4, 0.38], [3.2, -6.3, 0.4]]) {
    scen.add(M(new THREE.IcosahedronGeometry(s, 1), mat(rnd() > 0.5 ? '#6fae58' : '#8dc462', { flatShading: true }), [x, s * 0.6, z], [0, rnd() * 3, 0], [1, 0.75, 1]));
  }
  // path: from the gate to the classroom door
  const stoneM = mat('#ece3d6', { roughness: 0.9 });
  for (let i = 0; i < 12; i++) { const t = i / 11; scen.add(M(cyl(0.32, 0.34, 0.08, 9), stoneM, [4.4 - t * 4.6 + Math.sin(t * 3.1) * 0.6, 0.04, 5.6 - t * 5.4], [0, rnd() * 3, 0], [1, 1, 0.8])); }
  // driveway under the bus
  const drive = M(rb(4.6, 0.05, 1.9, 0.04), mat('#c9c2bb', { roughness: 0.95 }), [5.3, 0.025, 1.5], [0, -0.12, 0]); drive.castShadow = false; scen.add(drive);
  // flowers
  const flw = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), mat('#ffffff', { roughness: 0.6 }), 140);
  const fc = ['#ffd34d', '#ff8ac7', '#fff3e2', '#ff8a6e', '#c79bff']; const m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < 140; i++) {
    let x, z, n = 0; do { x = R(-8.6, 8.6); z = R(-0.2, 6.7); n++; } while (n < 20 && ((x < -2.8 && z > 1.3 && z < 4.9) || (x > 2.8 && z > 0.2 && z < 2.6)));
    m4.makeTranslation(x, 0.07, z); flw.setMatrixAt(i, m4); flw.setColorAt(i, c.set(fc[i % fc.length]));
  }
  scen.add(flw);
  const tg = new THREE.ConeGeometry(0.05, 0.26, 4); tg.translate(0, 0.13, 0);
  const tf = new THREE.InstancedMesh(tg, mat('#86b85e', { roughness: 0.9 }), mobile ? 260 : 520);
  for (let i = 0; i < tf.count; i++) {
    let x = R(-8.8, 8.8), z = R(-6.8, 6.8);
    if (x < -0.6 && z < -0.5) { x = R(-8.6, 8.6); z = R(0, 6.8); }
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R(-0.3, 0.3), 0, R(-0.3, 0.3)));
    m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, R(0.6, 1.3), 1)); tf.setMatrixAt(i, m4);
  }
  tf.castShadow = false; tf.receiveShadow = true; scen.add(tf);
  // fence: front edge (with the gate gap) and right edge
  const fenceM = mat('#fff6e0', { roughness: 0.8 }), railM = mat('#7ec4b8');
  const fence = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 0.5)), a = Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i <= n; i++) { const t = i / n; scen.add(M(rb(0.1, 0.6, 0.1, 0.03), fenceM, [x0 + (x1 - x0) * t, 0.3, z0 + (z1 - z0) * t])); }
    for (const y of [0.22, 0.46]) scen.add(M(rb(L, 0.06, 0.05, 0.02), railM, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0, -a, 0]));
  };
  fence(-8.7, 6.75, 2.9, 6.75); fence(5.9, 6.75, 8.7, 6.75); fence(8.75, 6.75, 8.75, -6.6);

  /* floating rocks + clouds */
  const floaters = [];
  for (const [x, y, z, s] of [[-12.5, -2.5, 4, 1], [12.5, -1.0, -3.5, 0.8], [-10.5, -4.6, -6, 0.6], [11, -5, 6, 0.55], [3, -9, 9, 0.5]]) {
    const fr = G([x, y, z]);
    add(fr, M(new THREE.DodecahedronGeometry(1, 0), rockMat, [0, -0.45 * s, 0], [0, 0, 0], [s, s * 1.2, s]), M(rb(1.5 * s, 0.25 * s, 1.5 * s, 0.1 * s), grass, [0, 0.25 * s, 0]));
    if (s > 0.7) fr.add(tree([0, 0.3 * s, 0], 0.45, greens));
    fr.userData.y = y; fr.userData.p = rnd() * 6; world.add(fr); floaters.push(fr);
  }
  const cloudM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#dbeeff', emissiveIntensity: 0.35, roughness: 1, transparent: true, opacity: 0.95 });
  const farClouds = [];
  for (const [x, y, z, s] of [[-24, -15, -16, 3], [24, -12, -14, 3.6], [-14, -22, 8, 2.6], [34, -15, -30, 4], [-32, -16, -26, 3.4], [6, -25, -12, 3], [-18, 8, -30, 3.2], [20, 10, -34, 3.8]]) {
    const cg = G([x, y, z]);
    for (let i = 0; i < 6; i++) { const cm = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), cloudM); cm.position.set(R(-1.8, 1.8) * s * 0.5, R(-0.2, 0.4) * s * 0.4, R(-0.8, 0.8) * s * 0.4); cm.scale.set(s * R(0.5, 0.8), s * R(0.35, 0.5), s * R(0.5, 0.7)); cm.userData.noPick = true; cg.add(cm); }
    world.add(cg); farClouds.push(cg);
  }
  anims.push((t) => {
    floaters.forEach(f => { f.position.y = f.userData.y + Math.sin(t * 0.5 + f.userData.p) * 0.25; f.rotation.y = Math.sin(t * 0.1 + f.userData.p) * 0.2; });
    farClouds.forEach((cl, i) => { cl.position.x += Math.sin(i) * 0.002; });
  });
  // butterflies instead of dust: small paired wings drifting over the garden
  const bflies = [];
  for (let i = 0; i < (mobile ? 4 : 7); i++) {
    const b = G([R(-7, 7), R(1, 3), R(0, 6)]);
    const col = ['#ffd34d', '#ff8ac7', '#9fd3ff', '#ffffff'][i % 4];
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.6 })); w.position.x = s * 0.07; w.userData.noPick = true; w.userData.s = s; b.add(w); }
    b.userData.p = rnd() * 6; b.userData.o = b.position.clone(); world.add(b); bflies.push(b);
  }
  anims.push((t) => bflies.forEach((b) => { const p = b.userData.p, o = b.userData.o; b.position.set(o.x + Math.sin(t * 0.3 + p) * 1.6, o.y + Math.sin(t * 0.9 + p * 2) * 0.4, o.z + Math.cos(t * 0.25 + p) * 1.2); b.children.forEach(w => { w.rotation.y = w.userData.s * (0.3 + Math.abs(Math.sin(t * 14 + p)) * 1.1); }); b.rotation.y = t * 0.3 + p; }));

  anims.push((t) => { island.position.y = Math.sin(t * 0.4) * 0.08; });
  return { world, island, items, anims };
}

function plant(p, s = 1) {
  const g = G(p);
  add(g, M(cyl(0.16 * s, 0.12 * s, 0.3 * s, 16), mat('#d9805c', { roughness: 0.7 }), [0, 0.15 * s, 0]));
  const lm = mat('#4f8a4c', { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + rnd();
    const l = M(new THREE.SphereGeometry(0.16 * s, 10, 6), lm, [Math.cos(a) * 0.1 * s, 0.42 * s + rnd() * 0.18 * s, Math.sin(a) * 0.1 * s], [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], [0.35, 1.5, 0.12]);
    l.rotation.y = -a; g.add(l);
  }
  return g;
}
function tree(p, s, cols) {
  const g = G(p);
  add(g, M(cyl(0.1 * s, 0.16 * s, 1.6 * s, 8), mat('#6b4a3a', { roughness: 0.9 }), [0, 0.8 * s, 0]));
  add(g, M(cyl(0.05 * s, 0.06 * s, 0.6 * s, 6), mat('#6b4a3a'), [0.18 * s, 1.4 * s, 0], [0, 0, -0.7]));
  const blobs = [[0, 2.0, 0, 0.9], [0.55, 1.75, 0.2, 0.62], [-0.5, 1.8, -0.15, 0.66], [0.1, 2.5, -0.1, 0.62], [-0.2, 1.7, 0.5, 0.55]];
  blobs.forEach(([x, y, z, r], i) => g.add(M(new THREE.IcosahedronGeometry(r * s, 1), mat(cols[i % cols.length], { flatShading: true, roughness: 0.85 }), [x * s, y * s, z * s], [rnd(), rnd(), 0])));
  g.add(blob(2.2 * s, 2.2 * s, 0.35));
  return g;
}
