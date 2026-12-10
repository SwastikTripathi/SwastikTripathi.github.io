import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { boot as bootStore, card } from "./pages.js";
import { PRODUCTS, inr, byId, reveals } from "./store.js";

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

// ------------------------------------------------------------ parts of the KAAN One earcup
const PARTS = [
  { key: "glass", part: "Cover glass", name: "Touch cap", note: "Swipe for volume, tap to pause, hold to switch noise cancelling." },
  { key: "bezel", part: "Cap ring", name: "Machined aluminium", note: "Turned from one billet, anodised in Ember." },
  { key: "display", part: "Touch panel", name: "Capacitive sensor", note: "Reads a swipe through gloves and wet fingers." },
  { key: "light", part: "ANC array", name: "8 microphones", note: "Four outside, four inside. Re-tuned 48,000 times a second." },
  { key: "soc", part: "K2 chip", name: "Our own DSP", note: "Runs adaptive noise cancelling and the KAAN tuning curve." },
  { key: "board", part: "Logic board", name: "Bluetooth 5.4", note: "Multipoint, low-latency mode, USB-C audio." },
  { key: "coil", part: "Battery", name: "760 mAh cell", note: "60 hours. Ten minutes of charging gives six more." },
  { key: "sensor", part: "Driver", name: "40 mm bio-cellulose", note: "Stiff, light and quick, on a neodymium motor." },
  { key: "housing", part: "Earcup", name: "Recycled aluminium", note: "Four T5 screws. Open it, fix it, keep it." },
  { key: "base", part: "Cushion", name: "Memory foam", note: "Protein leather, twists off in ten seconds." },
];

// ------------------------------------------------------------ home content
function render() {
  const one = byId("kaan-one");
  $("#specList").innerHTML = PARTS.map((p, i) => `
    <li class="rv" style="--d:${(i % 3) * 60}ms"><span class="mono pn">KN-${pad(i + 1)}</span><span class="mono part">${esc(p.part)}</span>
    <h3>${esc(p.name)}</h3><p>${esc(p.note)}</p></li>`).join("") +
    `<li class="rv buy-cell"><span class="mono pn">KN-00</span><span class="mono part">Assembly</span><h3>KAAN One</h3><p>${inr(one.price)}, inclusive of GST. <a href="product.html?id=kaan-one">Choose a colour</a></p></li>`;
  $("#featured").innerHTML = ["kaan-one", "buds-pro", "kaan-one-studio", "buds-air"].map((id, i) => card(byId(id), i)).join("");
  $("#heroPrice").textContent = inr(one.price);
}
render();
bootStore();

// ------------------------------------------------------------ loader
const loader = $("#loader");
const progress = (p) => { $("#lbar").style.transform = `scaleX(${p})`; $("#lpct").textContent = String(Math.round(p * 100)).padStart(3, "0"); };
let loaded = false;
const doneLoading = () => { if (loaded) return; loaded = true; loader.classList.add("gone"); setTimeout(() => loader.remove(), 900); };
setTimeout(doneLoading, 6000);

// ------------------------------------------------------------ textures
function canvasTex(size, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

const pcbTex = () => canvasTex(1024, (g, s) => {
  const r = rng(7);
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, "#173a2b"); gr.addColorStop(1, "#0c1f17");
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  g.strokeStyle = "#c9a24a"; g.lineCap = "round";
  for (let i = 0; i < 170; i++) {
    const ra = r() * Math.PI * 2, rr = Math.sqrt(r()) * 440;
    let x = s / 2 + Math.cos(ra) * rr, y = s / 2 + Math.sin(ra) * rr;
    let a = Math.floor(r() * 4) * (Math.PI / 2);
    g.lineWidth = r() < 0.15 ? 6 : 2.4; g.globalAlpha = 0.45 + r() * 0.35;
    g.beginPath(); g.moveTo(x, y); g.lineJoin = "round";
    g.fillStyle = "#d8b45a"; g.fillRect(x - 7, y - 5, 14, 10);
    for (let k = 0; k < 3; k++) {
      const L = 30 + r() * (k === 1 ? 50 : 140); x += Math.cos(a) * L; y += Math.sin(a) * L; g.lineTo(x, y);
      a += (k === 0 ? 1 : -1) * (r() < 0.5 ? 1 : -1) * Math.PI / 4;
    }
    g.stroke();
    g.fillStyle = "#d8b45a"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    g.fillStyle = "#0c1f17"; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = "rgba(240,240,230,.85)"; g.font = "600 26px monospace";
  g.fillText("KN-1  REV C", 330, 860); g.fillText("BT1", 760, 300); g.fillText("ANC 8CH", 640, 760);
  g.strokeStyle = "rgba(240,240,230,.6)"; g.lineWidth = 3; g.strokeRect(410, 410, 204, 204);
});

const displayTex = () => canvasTex(1024, (g, s) => {
  const c = s / 2;
  g.fillStyle = "#0a0b0d"; g.fillRect(0, 0, s, s);
  const gl = g.createRadialGradient(c, c * 0.8, 0, c, c, c);
  gl.addColorStop(0, "#1c1e22"); gl.addColorStop(1, "#0a0b0d");
  g.fillStyle = gl; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  for (let i = 0; i < 120; i++) {
    const t = (i / 120) * Math.PI * 2 - Math.PI / 2, long = i % 10 === 0;
    const r0 = long ? 410 : 432, r1 = 455;
    g.strokeStyle = i < 82 ? (long ? "#ff6a2e" : "rgba(255,106,46,.75)") : "rgba(255,255,255,.22)";
    g.lineWidth = long ? 6 : 3;
    g.beginPath(); g.moveTo(c + Math.cos(t) * r0, c + Math.sin(t) * r0); g.lineTo(c + Math.cos(t) * r1, c + Math.sin(t) * r1); g.stroke();
  }
  g.fillStyle = "#f2efe8"; g.textAlign = "center";
  g.font = '650 190px "Space Grotesk Variable", sans-serif'; g.fillText("KAAN", c, c + 66);
  g.fillStyle = "rgba(242,239,232,.6)"; g.font = '500 30px "JetBrains Mono Variable", monospace';
  g.fillText("SWIPE  ·  TAP  ·  HOLD", c, c + 160); g.fillText("ANC ADAPTIVE", c, c + 202);
  g.fillStyle = "#ff6a2e"; g.font = '600 30px "JetBrains Mono Variable", monospace'; g.fillText("● 60 H", c, c - 210);
  g.strokeStyle = "#ff6a2e"; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = c - 170 + i * (340 / 60); const y = c - 140 + Math.sin(i * 0.22) * 18 - i * 0.5; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
});

const chipTex = () => canvasTex(256, (g, s) => {
  g.fillStyle = "#1a1b1e"; g.fillRect(0, 0, s, s);
  g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 3; g.strokeRect(14, 14, s - 28, s - 28);
  g.fillStyle = "rgba(240,238,230,.8)"; g.font = '600 34px "JetBrains Mono Variable", monospace'; g.textAlign = "center";
  g.fillText("KN·K2", s / 2, s / 2 + 4); g.font = '500 18px "JetBrains Mono Variable", monospace'; g.fillStyle = "rgba(240,238,230,.45)"; g.fillText("AUDIO DSP", s / 2, s / 2 + 36);
  g.fillStyle = "#ff5a1f"; g.beginPath(); g.arc(40, 40, 9, 0, 7); g.fill();
});

const shadowTex = () => canvasTex(256, (g, s) => {
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, "rgba(22,23,26,.55)"); gr.addColorStop(0.5, "rgba(22,23,26,.22)"); gr.addColorStop(1, "rgba(22,23,26,0)");
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
}, false);

// ------------------------------------------------------------ device
function buildDevice(mobile) {
  const seg = mobile ? 72 : 128;
  const M = {
    alu: new THREE.MeshPhysicalMaterial({ color: 0xd6d6d2, metalness: 1, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
    aluDark: new THREE.MeshPhysicalMaterial({ color: 0x8d8f93, metalness: 1, roughness: 0.38 }),
    graphite: new THREE.MeshPhysicalMaterial({ color: 0x232427, metalness: 0.2, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.5 }),
    orange: new THREE.MeshPhysicalMaterial({ color: 0xff4310, metalness: 0.1, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 }),
    copper: new THREE.MeshPhysicalMaterial({ color: 0xd08350, metalness: 1, roughness: 0.25 }),
    black: new THREE.MeshPhysicalMaterial({ color: 0x0e0f11, metalness: 0.3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.9 }),
    diffuser: new THREE.MeshPhysicalMaterial({ color: 0x2b2c30, roughness: 0.5, clearcoat: 0.6 }),
    led: new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.3, clearcoat: 1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xeaf2f2, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, depthWrite: false }),
    mask: new THREE.MeshPhysicalMaterial({ color: 0x0d0e10, roughness: 0.2, clearcoat: 1, side: THREE.DoubleSide }),
  };
  const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat);
  const parts = {};

  { // housing: aluminium cup with a port
    const g = new THREE.Group();
    g.add(lathe([[1.47, -0.5], [1.56, -0.5], [1.6, -0.45], [1.62, 0.33], [1.6, 0.37], [1.5, 0.37], [1.47, 0.33], [1.47, -0.5]], M.alu));
    const groove = new THREE.Mesh(new THREE.TorusGeometry(1.621, 0.006, 6, seg), M.aluDark); groove.rotation.x = Math.PI / 2; groove.position.y = -0.18; g.add(groove);
    const port = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 4, 8), M.black); port.rotation.z = Math.PI / 2; port.position.set(0, -0.26, 1.615); g.add(port);
    parts.housing = { g, y0: 0, y1: -2.2, r: 1.62 };
  }
  { // cushion: memory foam ring with a mesh
    const g = new THREE.Group();
    const foam = new THREE.MeshPhysicalMaterial({ color: 0x1c1d20, roughness: 0.6, sheen: 1, sheenColor: new THREE.Color(0x66676c), sheenRoughness: 0.45, clearcoat: 0.2 });
    const t = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.36, 28, seg), foam); t.rotation.x = Math.PI / 2; t.scale.z = 0.62; g.add(t);
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.9, seg), new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.9, side: THREE.DoubleSide })); mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.08; g.add(mesh);
    parts.base = { g, y0: -0.72, y1: -3.2, r: 1.48 };
  }
  { // screws
    const geo = new THREE.LatheGeometry([[0, 0], [0.075, 0], [0.08, 0.02], [0.08, 0.05], [0.03, 0.05], [0.03, 0.34], [0, 0.37]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
    const im = new THREE.InstancedMesh(geo, M.aluDark, 4);
    const g = new THREE.Group(); g.add(im);
    parts.screws = { g, im, y0: -0.5, y1: -2.6, r: 1.3 };
  }
  { // driver: cone, surround, dust cap, voice coil, magnet
    const g = new THREE.Group();
    const paper = new THREE.MeshPhysicalMaterial({ color: 0xcfc6b4, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide });
    g.add(lathe([[0.2, -0.16], [0.5, -0.1], [0.9, 0.0], [1.12, 0.05]], paper));
    const sur = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.06, 10, seg), M.rubber); sur.rotation.x = Math.PI / 2; sur.position.y = 0.05; g.add(sur);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.04, 8, seg), M.graphite); frame.rotation.x = Math.PI / 2; frame.position.y = 0.04; g.add(frame);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.orange); cap.scale.y = 0.45; cap.position.y = -0.15; g.add(cap);
    const vc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 32, 1, true), M.copper); vc.position.y = -0.24; g.add(vc);
    const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 40), M.aluDark); mag.position.y = -0.36; g.add(mag);
    parts.sensor = { g, y0: -0.3, y1: -1.62, r: 1.3 };
  }
  { // battery: pouch cell with a label
    const g = new THREE.Group();
    const lab = canvasTex(512, (c, s) => { c.fillStyle = "#1d1e21"; c.fillRect(0, 0, s, s); c.fillStyle = "#ff5a1f"; c.fillRect(0, 0, s, 70);
      c.fillStyle = "#f2efe8"; c.font = '600 64px "JetBrains Mono Variable", monospace'; c.textAlign = "center"; c.fillText("760 mAh", s / 2, 290);
      c.font = '500 30px "JetBrains Mono Variable", monospace'; c.fillStyle = "rgba(242,239,232,.6)"; c.fillText("Li-ion  3.85 V  KN-1", s / 2, 350); });
    const box = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.14, 1.15, 4, 0.05), [M.graphite, M.graphite, new THREE.MeshPhysicalMaterial({ map: lab, roughness: 0.5, clearcoat: 0.4 }), M.graphite, M.graphite, M.graphite]);
    g.add(box);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.2), M.copper); tab.position.set(0.5, 0.03, -0.62); g.add(tab);
    parts.coil = { g, y0: -0.2, y1: -0.82, r: 0.95 };
  }
  { // logic board with 12 cores
    const g = new THREE.Group();
    const pcb = pcbTex();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.035, seg), [new THREE.MeshStandardMaterial({ color: 0x0f2a20, roughness: 0.6 }), new THREE.MeshPhysicalMaterial({ map: pcb, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 }), M.graphite]));
    const chip = new THREE.BoxGeometry(0.2, 0.05, 0.2); const im = new THREE.InstancedMesh(chip, M.black, 12); const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); m.compose(new THREE.Vector3(Math.cos(a) * 0.98, 0.04, Math.sin(a) * 0.98), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m); }
    g.add(im);
    const capG = new THREE.CylinderGeometry(0.03, 0.03, 0.07, 8); const caps = new THREE.InstancedMesh(capG, M.aluDark, 28); const r = rng(3);
    for (let i = 0; i < 28; i++) { const a = r() * Math.PI * 2, rr = 0.5 + r() * 0.2; m.makeTranslation(Math.cos(a) * rr, 0.05, Math.sin(a) * rr); caps.setMatrixAt(i, m); }
    g.add(caps);
    parts.board = { g, y0: -0.1, y1: 0.0, r: 1.42 };
  }
  { // processor
    const g = new THREE.Group();
    const ct = chipTex();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.62), [M.aluDark, M.aluDark, new THREE.MeshPhysicalMaterial({ map: ct, roughness: 0.35, clearcoat: 0.5 }), M.aluDark, M.aluDark, M.aluDark]));
    const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.02, 0.08), M.copper, 32); const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) { const off = -0.245 + i * 0.07, a = (s * Math.PI) / 2; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a); const v = new THREE.Vector3(off, -0.03, 0.34).applyQuaternion(q); m.compose(v, q, new THREE.Vector3(1, 1, 1)); pins.setMatrixAt(s * 8 + i, m); }
    g.add(pins);
    parts.soc = { g, y0: -0.04, y1: 0.68, r: 0.44 };
  }
  { // light ring
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.05, 12, seg), M.diffuser); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.5; g.add(ring);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), M.led, 8); const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); m.compose(new THREE.Vector3(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m); }
    g.add(im);
    const carrier = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.32, seg), M.graphite); carrier.rotation.x = -Math.PI / 2; carrier.position.y = -0.02; g.add(carrier);
    parts.light = { g, y0: 0.12, y1: 1.32, r: 1.41 };
  }
  { // display
    const g = new THREE.Group();
    const dt = displayTex();
    const scr = new THREE.MeshBasicMaterial({ map: dt });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.05, seg), [M.graphite, scr, M.graphite]));
    parts.display = { g, y0: 0.27, y1: 2.0, r: 1.26, tex: dt };
  }
  { // rotary bezel, knurled
    const g = new THREE.Group();
    g.add(lathe([[1.3, 0], [1.64, 0], [1.66, 0.03], [1.66, 0.15], [1.63, 0.18], [1.34, 0.18], [1.3, 0.15], [1.3, 0]], M.orange));
    const n = mobile ? 90 : 140; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.1, 0.03), M.orange, n); const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); m.compose(new THREE.Vector3(Math.cos(a) * 1.665, 0.09, Math.sin(a) * 1.665), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m); }
    g.add(im);
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.16), M.graphite); tick.position.set(0, 0.185, 1.48); g.add(tick);
    parts.bezel = { g, y0: 0.37, y1: 2.72, r: 1.67 };
  }
  { // cover glass
    const g = new THREE.Group();
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([t * 1.31, 0.075 * (1 - t * t)]); }
    for (let i = 16; i >= 0; i--) { const t = i / 16; pts.push([t * 1.31, 0.075 * (1 - t * t) - 0.035]); }
    g.add(lathe(pts, M.glass));
    const mask = new THREE.Mesh(new THREE.RingGeometry(1.13, 1.31, seg), M.mask); mask.rotation.x = -Math.PI / 2; mask.position.y = 0.002; g.add(mask);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.018, 8, seg), M.glass); edge.rotation.x = Math.PI / 2; edge.position.y = 0.02; g.add(edge);
    parts.glass = { g, y0: 0.48, y1: 3.45, r: 1.31 };
  }

  const device = new THREE.Group();
  const order = ["glass", "bezel", "display", "light", "soc", "board", "coil", "sensor", "housing", "screws", "base"];
  order.forEach((k, i) => { parts[k].i = i; parts[k].spin = (i % 2 ? 1 : -1) * (0.25 + (i % 3) * 0.12); device.add(parts[k].g); });
  return { device, parts, order, M };
}

// ------------------------------------------------------------ scene
function createScene() {
  const canvas = $("#gl");
  const mobile = innerWidth < 720 || coarse;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 2 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-4, 7, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2cc, 0.8); rim.position.set(5, 2, -4); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

  const { device, parts, order } = buildDevice(mobile);
  const rig = new THREE.Group(); rig.add(device); scene.add(rig);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; rig.add(shadow);

  // labels + leader lines
  const labEl = $("#labels"), svg = $("#leaders");
  const L = PARTS.map((p, i) => {
    const el = document.createElement("div");
    const side = i % 2 ? "left" : "right";
    el.className = "lab " + side;
    el.innerHTML = `<span class="pn">KN-${pad(i + 1)} · ${esc(p.part)}</span><b>${esc(p.name)}</b><small>${esc(p.note)}</small>`;
    labEl.appendChild(el);
    const ns = "http://www.w3.org/2000/svg";
    const path = document.createElementNS(ns, "path"), a = document.createElementNS(ns, "circle"), b = document.createElementNS(ns, "circle");
    a.setAttribute("class", "a"); a.setAttribute("r", "3.5"); b.setAttribute("class", "b"); b.setAttribute("r", "2.5");
    svg.append(path, a, b);
    return { p, el, side, path, a, b, part: parts[p.key], w: 0, h: 0, vis: 0 };
  });

  let W = 0, H = 0, isSmall = false;
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; isSmall = W < 720;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    L.forEach((l) => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; });
  }
  resize(); addEventListener("resize", resize);

  const track = $("#hero");
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(track);
  let pTarget = 0, p = 0, t0 = performance.now(), time = 0;
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", (e) => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  function readScroll() { const r = track.getBoundingClientRect(); pTarget = clamp(-r.top / (r.height - innerHeight)); document.body.classList.toggle("past", r.bottom < 70); }
  addEventListener("scroll", readScroll, { passive: true }); readScroll();

  const tanH = Math.tan(THREE.MathUtils.degToRad(15));
  const dir = new THREE.Vector3(0, 0.2, 1).normalize();
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), q = new THREE.Quaternion(), mtx = new THREE.Matrix4();
  const heroCopy = $("#heroCopy"), outro = $("#outro"), cue = $("#cue"), hView = $("#hView"), hExp = $("#hExp"), hRot = $("#hRot");
  const project = (vec) => { vec.project(camera); return [(vec.x * 0.5 + 0.5) * W, (-vec.y * 0.5 + 0.5) * H]; };
  let last = performance.now(), lastLabelSort = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced) time += dt;
    p += (pTarget - p) * (reduced ? 1 : 1 - Math.pow(0.0015, dt));
    ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05;

    const e = smooth(0.08, 0.4, p) - smooth(0.7, 0.93, p);
    const eE = ease(clamp(e));
    const sc = isSmall ? 1.9 : 1.22;
    const aspect = W / H;
    // camera framing: assembled vs exploded
    const distA = isSmall ? 5.9 / (2 * tanH * aspect) : 7.0 / (2 * tanH);
    const distE = Math.max((7.9 * sc) / (2 * tanH * 0.84), (3.4 / (isSmall ? 0.3 : 0.24)) / (2 * tanH * aspect));
    const dist = lerp(distA, distE, eE);
    camera.position.copy(dir).multiplyScalar(dist); camera.lookAt(0, 0, 0);
    const visH = 2 * tanH * dist, visW = visH * aspect;
    const cen = Math.max(eE, smooth(0.3, 0.5, p));
    const dist2 = lerp(dist, distA * (isSmall ? 1.12 : 1.18), smooth(0.8, 0.97, p) * (1 - eE));
    if (dist2 !== dist) camera.position.copy(dir).multiplyScalar(dist2);
    rig.position.x = isSmall ? 0 : lerp(visW * 0.17, 0, cen);
    rig.position.y = isSmall ? lerp(visH * 0.24, -visH * 0.02, eE) + smooth(0.8, 0.97, p) * (1 - eE) * visH * 0.0 : lerp(0.15, -0.1, eE) + smooth(0.8, 0.97, p) * (1 - eE) * 0.45;
    rig.rotation.x = 0.14 + eE * 0.06 + ptr.sy * 0.06;
    rig.rotation.z = -ptr.sx * 0.04;
    device.rotation.y = time * 0.18 + p * Math.PI * 1.6 + ptr.sx * 0.25;

    order.forEach((k, i) => {
      const pt = parts[k];
      const ei = ease(clamp(e * 1.4 - (i / (order.length - 1)) * 0.4));
      pt.e = ei;
      pt.g.position.y = lerp(pt.y0, pt.y1 * sc, ei);
      pt.g.rotation.y = ei * pt.spin;
      if (k === "screws") {
        for (let s = 0; s < 4; s++) {
          const a = (s / 4) * Math.PI * 2 + Math.PI / 4, r = lerp(1.3, 1.75, ei);
          mtx.makeTranslation(Math.cos(a) * r, -lerp(0, 0.25 * s, ei) * 0.3, Math.sin(a) * r); pt.im.setMatrixAt(s, mtx);
        }
        pt.im.instanceMatrix.needsUpdate = true;
      }
    });
    shadow.position.y = parts.base.g.position.y - 0.3 - eE * 0.5;
    shadow.material.opacity = lerp(1, 0.45, eE);
    shadow.scale.setScalar(lerp(1, 1.5, eE));

    renderer.render(scene, camera);

    // labels
    rig.updateMatrixWorld();
    v.set(0, 0, 0); rig.localToWorld(v); const [cx] = project(v.clone());
    v2.set(1.7, 0, 0).add(v); const [rx] = project(v2); const rpx = Math.abs(rx - cx);
    const gap = isSmall ? 10 : 64;
    L.forEach((l) => {
      const pt = l.part;
      const on = e > 0.55 && pt.e > 0.9;
      if (on !== l.on) { l.on = on; l.el.classList.toggle("on", on); }
      l.vis += ((on ? 1 : 0) - l.vis) * 0.14;
      pt.g.getWorldPosition(v);
      const [, ay] = project(v.clone());
      // anchor at the silhouette edge
      const side = l.side === "right" ? 1 : -1;
      const pr = pt.r || 1.4;
      v2.set(side * pr, 0, 0).add(v); const [ax] = project(v2);
      const col = side > 0 ? cx + rpx + gap : cx - rpx - gap;
      const lx = side > 0 ? col + 8 : col - 8 - l.w;
      const ly = ay - 16;
      l.el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
      const ex = lerp(ax, col, l.vis);
      l.path.setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)}H${ex.toFixed(1)}`);
      l.path.style.opacity = l.vis; l.a.style.opacity = l.vis; l.b.style.opacity = l.vis;
      l.a.setAttribute("cx", ax.toFixed(1)); l.a.setAttribute("cy", ay.toFixed(1));
      l.b.setAttribute("cx", ex.toFixed(1)); l.b.setAttribute("cy", ay.toFixed(1));
    });

    // overlay copy + HUD
    const copyO = 1 - smooth(0.02, 0.14, p);
    heroCopy.style.opacity = copyO; heroCopy.style.visibility = copyO < 0.01 ? "hidden" : "visible";
    heroCopy.style.translate = `${-(1 - copyO) * 40}px 0`;
    outro.classList.toggle("on", p > 0.9);
    cue.style.opacity = 1 - smooth(0.01, 0.05, p);
    if (now - lastLabelSort > 120) {
      lastLabelSort = now;
      hView.textContent = e < 0.03 ? "Assembled" : e > 0.97 ? "Exploded" : p < 0.5 ? "Separating" : "Reassembling";
      hExp.textContent = String(Math.round(e * 100)).padStart(3, "0") + "%";
      hRot.textContent = String(Math.round(((THREE.MathUtils.radToDeg(device.rotation.y) % 360) + 360) % 360)).padStart(3, "0") + "°";
    }
  }
  return { start: () => requestAnimationFrame(frame) };
}

async function boot() {
  progress(0.15);
  try { await Promise.race([Promise.all([document.fonts.load('600 200px "Space Grotesk Variable"'), document.fonts.load('500 30px "JetBrains Mono Variable"')]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* system fonts */ }
  progress(0.45);
  let sc = null;
  try { sc = createScene(); } catch (e) { console.warn("WebGL unavailable, static layout", e); document.body.classList.add("no-gl"); }
  progress(1);
  setTimeout(doneLoading, 200);
  sc && sc.start();
}
boot();
