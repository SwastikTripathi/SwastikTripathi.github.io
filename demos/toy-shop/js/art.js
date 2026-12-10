// Product photos, made on the spot: each toy's 3D model (the same one that sits in the paper head) is lit and
// shot on a torn-paper backdrop. One small WebGL renderer, shared; a painted fallback if WebGL is missing.
import * as THREE from "three";
import { BUILDERS, COL } from "./objects.js";
import { canvas, paperPiece, texturize, rng, spline } from "./paper.js";

const VCOL = { ...COL, ink: "#2a2a3a", cream: "#f6eedd" };
let R = null, scene, cam, holder, failed = false;

function setup() {
  try {
    const c = document.createElement("canvas"); c.width = c.height = 16;
    R = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.setPixelRatio(1);
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight("#fff6e8", "#c8b393", 1.9));
    const key = new THREE.DirectionalLight("#fff1dc", 2.1);
    key.position.set(-1.6, 3.2, 2.6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.5, far: 8 });
    key.shadow.radius = 7; key.shadow.blurSamples = 14; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.01;
    scene.add(key);
    const fill = new THREE.DirectionalLight("#ffe2c8", 0.5); fill.position.set(2, 1, 2); scene.add(fill);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.22 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.1 }));
    wall.position.set(0, 0, -1.3); wall.receiveShadow = true; scene.add(wall);
    cam = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
    holder = new THREE.Group(); scene.add(holder);
  } catch (e) { failed = true; R = null; }
}

const models = new Map();
function model(p, variant) {
  const k = p.id + ":" + variant;
  if (!models.has(k)) {
    const opts = {}; if (variant && variant !== "rainbow" && VCOL[variant]) opts.c = VCOL[variant];
    if (variant === "rainbow") opts.c = "rainbow";
    models.set(k, BUILDERS[p.id](opts));
  }
  return models.get(k);
}

const VIEWS = [
  { yaw: 0, cam: [0, 0.62, 2.7], look: 0.42, fit: 1.0 },
  { yaw: 0.95, cam: [0.25, 1.15, 2.4], look: 0.36, fit: 0.95 },
  { yaw: -0.35, cam: [0, 0.5, 1.75], look: 0.5, fit: 1.05 },
];

function backdrop(g, S, p, view) {
  const lk = p.look || {};
  const r = rng((p.id.length * 97 + view * 13) | 0);
  const bgs = [lk.bg || "#efe6d4", "#ece3d1", lk.bg || "#efe6d4"];
  g.fillStyle = bgs[view]; g.fillRect(0, 0, S, S);
  const discCol = view === 1 ? "#f8f3e8" : lk.disc || "#e9b44c";
  if (view === 2) {
    // a strip of coloured card behind the close-up
    const pts = [[S * -0.05, S * 0.22], [S * 1.05, S * 0.14], [S * 1.05, S * 0.66], [S * -0.05, S * 0.74]];
    paperPiece(g, pts, discCol, { seed: 7 + p.id.length, amp: S / 180, rim: S / 150 });
  } else {
    const n = 48, cx = S * (0.5 + (r() - 0.5) * 0.08), cy = S * 0.46, rad = S * (view ? 0.36 : 0.34);
    const circ = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; circ.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
    paperPiece(g, spline(circ, 3), discCol, { seed: 11 + p.id.length + view, amp: S / 170, rim: S / 140 });
    if (view === 0) {
      // halftone dots on the disc, like the head
      g.save(); g.fillStyle = "rgba(120,70,20,0.16)";
      const step = S / 46;
      for (let y = cy - rad; y < cy + rad; y += step) for (let x = cx - rad; x < cx + rad; x += step) {
        const d = Math.hypot(x - cx, y - cy); if (d > rad * 0.94) continue;
        const k = Math.max(0, 1 - Math.hypot(x - (cx - rad * 0.6), y - (cy + rad * 0.6)) / (rad * 1.5));
        if (k > 0.05) { g.beginPath(); g.arc(x, y, step * 0.32 * k, 0, 6.283); g.fill(); }
      }
      g.restore();
    }
  }
  // two confetti scraps
  ["#1d1d2c", "#e2553b", "#2f6f6a"].slice(view % 2, view % 2 + 2).forEach((c, i) => {
    const x = S * (0.12 + r() * 0.76), y = S * (i ? 0.84 + r() * 0.06 : 0.08 + r() * 0.08), s = S * 0.022;
    paperPiece(g, [[x, y - s], [x + s * 1.2, y + s * 0.6], [x - s, y + s]], c, { seed: 30 + i + view, amp: 1, rim: 1.5 });
  });
  // tape
  if (view !== 2) {
    g.save(); g.translate(S * 0.78, S * 0.13); g.rotate(0.6); g.fillStyle = "rgba(236,224,196,0.85)"; g.fillRect(-S * 0.09, -S * 0.024, S * 0.18, S * 0.048); g.restore();
  }
}

function painted(g, S, p) {
  g.fillStyle = "#1d1d2c"; g.font = `800 ${S * 0.07}px 'Fraunces Variable', Georgia, serif`; g.textAlign = "center";
  g.fillText(p.name, S / 2, S * 0.5);
}

export function art(p, { view = 0, size = 800, variant } = {}) {
  const S = Math.min(1100, size);
  const out = canvas(S, S), g = out.getContext("2d");
  backdrop(g, S, p, view);
  if (!R && !failed) setup();
  if (R && BUILDERS[p.id]) {
    try {
      const V = VIEWS[view % VIEWS.length], lk = p.look || {};
      const m = model(p, variant);
      holder.clear(); holder.add(m);
      m.position.set(0, 0, 0); m.rotation.set(0, (lk.yaw || 0) + V.yaw, 0); m.scale.setScalar(1);
      m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3());
      const f = V.fit / Math.max(sz.x, sz.y * 1.1, sz.z * 0.9);
      m.scale.setScalar(f); m.updateMatrixWorld(true);
      box.setFromObject(m); const ctr = box.getCenter(new THREE.Vector3());
      m.position.set(-ctr.x, -box.min.y + (lk.hang ? 0.14 : 0), -ctr.z);
      cam.position.set(...V.cam); cam.lookAt(0, V.look, 0); cam.aspect = 1; cam.updateProjectionMatrix();
      R.setSize(S, S, false);
      R.clear(); R.render(scene, cam);
      g.drawImage(R.domElement, 0, 0, S, S);
    } catch (e) { painted(g, S, p); }
  } else painted(g, S, p);
  // overall grain so the 3D and the paper sit together
  g.save(); g.globalAlpha = 0.55; texturize(g, S, S, 5 + view, 0.6); g.restore();
  return out.toDataURL("image/jpeg", 0.88);
}
