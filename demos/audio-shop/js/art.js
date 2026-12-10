// Product shots for KAAN, rendered once per product/view/colour in three.js and cached as JPEG data URLs.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const SHELL = { graphite: 0x2a2b2f, chalk: 0xe6e3dc, ember: 0xff5a1f, walnut: 0x6b4a33 };
const BG = ["#E7E5DF", "#DCD9D1", "#16171A"];
let R = null, env = null;

function renderer() {
  if (R) return R;
  const c = document.createElement("canvas");
  R = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true, alpha: false });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(R); env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  return R;
}

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.5, ...o });
const lathe = (pts, m, seg = 64) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);

function mats(variant) {
  const shell = SHELL[variant] ?? SHELL.graphite;
  const light = variant === "chalk";
  return {
    shell: mat(shell, { roughness: variant === "walnut" ? 0.55 : 0.38, clearcoat: variant === "walnut" ? 0.6 : 0.35 }),
    alu: new THREE.MeshPhysicalMaterial({ color: light ? 0xd9d8d4 : 0xb9babd, metalness: 1, roughness: 0.28 }),
    dark: mat(light ? 0x8e8b85 : 0x141518, { roughness: 0.7, clearcoat: 0 }),
    cushion: mat(light ? 0xd8d3ca : 0x1b1c1f, { roughness: 0.62, clearcoat: 0.15, sheen: 1, sheenColor: new THREE.Color(light ? 0xffffff : 0x55575c), sheenRoughness: 0.5 }),
    accent: mat(0xff5a1f, { roughness: 0.3, clearcoat: 1 }),
    steel: new THREE.MeshPhysicalMaterial({ color: 0xcfd0d2, metalness: 1, roughness: 0.18 }),
    tip: mat(light ? 0xcfcac1 : 0x232428, { roughness: 0.8, clearcoat: 0, transmission: 0 }),
  };
}

function cup(M, side, studio) {
  const g = new THREE.Group();
  const outer = lathe([[0, 0.34], [0.38, 0.33], [0.55, 0.28], [0.62, 0.18], [0.64, 0], [0.62, -0.12], [0.6, -0.16], [0, -0.16]], M.shell);
  g.add(outer);
  const cap = lathe([[0, 0.345], [0.36, 0.335], [0.4, 0.32]], studio ? M.alu : M.shell); g.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 12, 64), studio ? M.steel : M.accent); ring.rotation.x = Math.PI / 2; ring.position.y = 0.3; g.add(ring);
  const cush = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.17, 24, 72), M.cushion); cush.rotation.x = Math.PI / 2; cush.scale.z = 0.7; cush.position.y = -0.24; g.add(cush);
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.33, 48), M.dark); mesh.rotation.x = Math.PI / 2; mesh.position.y = -0.2; g.add(mesh);
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 12), M.dark); mic.position.set(0.5, 0.25, 0.24); g.add(mic);
  g.scale.set(1, 1, 1.2);
  g.rotation.z = side * Math.PI / 2;
  return g;
}

function overEar(M, studio) {
  const g = new THREE.Group();
  const cx = 1.08, cy = -0.35;
  [-1, 1].forEach((s) => {
    const c = cup(M, -s, studio); c.position.set(s * cx, cy, 0); g.add(c);
    // yoke: half ring around the cup
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.035, 12, 48, Math.PI), M.alu);
    yoke.rotation.y = Math.PI / 2; yoke.position.set(s * cx, cy, 0); g.add(yoke);
    [-1, 1].forEach((z) => { const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), M.steel); pin.rotation.x = Math.PI / 2; pin.position.set(s * cx, cy, z * 0.8); g.add(pin); });
    const slide = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 12), M.steel);
    slide.position.set(s * cx, cy + 1.05, 0); g.add(slide);
  });
  // headband
  const pts = [];
  for (let i = 0; i <= 64; i++) { const a = Math.PI * (0.06 + 0.88 * (i / 64)); pts.push(new THREE.Vector3(Math.cos(a) * 1.16, 0.55 + Math.sin(a) * 1.05, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const band = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.075, 16, false), M.shell); band.scale.z = 2.3; g.add(band);
  const pad = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(14, 51).map((p) => p.clone().multiplyScalar(0.94).setY((p.y - 0.55) * 0.94 + 0.55))), 64, 0.06, 12, false), M.cushion);
  pad.scale.z = 2.0; g.add(pad);
  return g;
}

function bud(M, stem = 0.0, accent = true) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), M.shell); body.scale.set(1, 0.92, 0.82); g.add(body);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 40), accent ? M.alu : M.shell); face.rotation.x = Math.PI / 2; face.position.z = 0.27; g.add(face);
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), M.accent); dot.rotation.x = Math.PI / 2; dot.position.set(0.12, 0.08, 0.305); g.add(dot);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 24), M.dark); nozzle.rotation.x = Math.PI / 2; nozzle.position.set(-0.08, 0.02, -0.3); nozzle.rotation.y = -0.4; g.add(nozzle);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), M.tip); tip.scale.set(1, 1, 0.8); tip.position.set(-0.14, 0.02, -0.4); g.add(tip);
  if (stem) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, stem, 8, 16), M.shell); s.position.set(0.05, -0.2 - stem / 2, 0.05); g.add(s); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.05, 16), M.alu); cap.position.set(0.05, -0.24 - stem, 0.05); g.add(cap); }
  return g;
}

function budCase(M, wide = 1) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5 * wide, 0.62, 0.72, 6, 0.3), M.shell); base.position.y = -0.31; g.add(base);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(1.5 * wide, 0.36, 0.72, 6, 0.3), M.shell); lid.position.y = 0.2; g.add(lid);
  const badge = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 30), M.alu); badge.position.set(0, 0.2, 0.362); g.add(badge);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(1.5 * wide - 0.1, 0.02, 0.6), M.dark); seam.position.y = 0.005; g.add(seam);
  const led = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 16), M.accent); led.rotation.x = Math.PI / 2; led.position.set(0, -0.3, 0.365); g.add(led);
  return g;
}

function neckband(M) {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * 0.15 + (i / 60) * Math.PI * 1.7; pts.push(new THREE.Vector3(Math.cos(a) * 1.1, Math.sin(a * 0.5) * 0.06, Math.sin(a) * 0.9)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.07, 14, false), M.shell));
  [pts[0], pts[60]].forEach((p, i) => {
    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 16), M.shell); pod.position.copy(p); pod.rotation.z = Math.PI / 2; pod.rotation.y = i ? 0.5 : -0.5; g.add(pod);
    const cablePts = [p.clone(), p.clone().add(new THREE.Vector3(i ? -0.15 : 0.15, -0.4, 0.3)), p.clone().add(new THREE.Vector3(i ? -0.3 : 0.3, -0.7, 0.55))];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 30, 0.018, 8, false), M.dark));
    const b = bud(M, 0, false); b.scale.setScalar(0.55); b.position.copy(cablePts[2]).add(new THREE.Vector3(0, -0.12, 0)); b.rotation.y = i ? -0.6 : 0.6; g.add(b);
  });
  return g;
}

function hardCase(M) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), M.shell); shell.scale.set(1.45, 0.38, 1.12); g.add(shell);
  const zip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 120), M.dark); zip.rotation.x = Math.PI / 2; zip.scale.set(1.45, 1.12, 1); g.add(zip);
  const pull = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.05, 0.3, 3, 0.02), M.accent); pull.position.set(1.0, 0, 0.82); pull.rotation.y = 0.7; g.add(pull);
  const logo = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 40), M.alu); logo.rotation.x = Math.PI / 2; logo.position.y = 0.38; g.add(logo);
  return g;
}

function cushions(M) {
  const g = new THREE.Group();
  [-0.62, 0.62].forEach((x, i) => {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.2, 28, 80), M.cushion); c.scale.set(1, 1.2, 0.62); c.position.set(x, i ? 0.05 : 0, i * -0.3); c.rotation.set(-0.9, i ? 0.3 : -0.2, 0); g.add(c);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 60), M.dark); ring.scale.set(1, 1.2, 1); ring.position.copy(c.position); ring.rotation.copy(c.rotation); ring.translateZ(-0.12); g.add(ring);
  });
  return g;
}

function cable(M) {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 400; i++) { const t = i / 400, a = t * Math.PI * 2 * 3.2, r = 0.85 + Math.sin(t * 9) * 0.04; pts.push(new THREE.Vector3(Math.cos(a) * r, t * 0.22 - 0.1, Math.sin(a) * r * 0.82)); }
  const braid = mat(0x1d1e21, { roughness: 0.75, clearcoat: 0, sheen: 1, sheenColor: new THREE.Color(0x77787c) });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.04, 10, false), braid));
  const end = pts[400];
  [[end, 1], [pts[0], -1]].forEach(([p, s]) => {
    const h = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.12, 0.42, 4, 0.05), M.alu); h.position.copy(p).add(new THREE.Vector3(s * 0.18, 0.02, s * 0.32)); h.rotation.y = s * 0.5; g.add(h);
    const plug = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.04, 0.16, 3, 0.015), M.steel); plug.position.copy(h.position); plug.rotation.y = h.rotation.y; plug.translateZ(s * 0.28); g.add(plug);
  });
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 30), M.accent); tie.position.set(0.85, 0, 0); tie.rotation.y = Math.PI / 2; tie.scale.set(1, 1.8, 1); g.add(tie);
  return g;
}

const shadowTex = (() => { let t = null; return () => {
  if (t) return t;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(20,20,22,.5)"); gr.addColorStop(0.55, "rgba(20,20,22,.16)"); gr.addColorStop(1, "rgba(20,20,22,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t = new THREE.CanvasTexture(c); return t; }; })();

function build(p, variant, view) {
  const M = mats(variant);
  const root = new THREE.Group();
  let obj, shadowY = -1.1, shadowS = 3.6;
  switch (p.model) {
    case "over": case "studio": obj = overEar(M, p.model === "studio"); shadowY = -1.12; break;
    case "buds": case "air": {
      obj = new THREE.Group();
      const stem = p.model === "air" ? 0.42 : 0;
      const c = budCase(M, p.model === "air" ? 0.92 : 1); c.position.set(0.15, -0.45, -0.3); obj.add(c);
      const b1 = bud(M, stem); b1.position.set(-0.95, -0.25, 0.55); b1.rotation.set(0.1, 0.5, 0.15); obj.add(b1);
      const b2 = bud(M, stem); b2.position.set(1.05, 0.05 + stem * 0.3, 0.4); b2.rotation.set(-0.2, -1.6, -0.3); obj.add(b2);
      shadowY = -0.78; shadowS = 3.8; break;
    }
    case "loop": obj = neckband(M); obj.rotation.x = 0.35; shadowY = -0.7; break;
    case "case": obj = hardCase(M); shadowY = -0.42; break;
    case "cushion": obj = cushions(M); shadowY = -0.7; break;
    case "cable": obj = cable(M); shadowY = -0.2; break;
    default: obj = new THREE.Group();
  }
  root.add(obj);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(shadowS, shadowS), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = shadowY; root.add(sh);
  // views
  if (view === 0) { root.rotation.y = -0.55; }
  if (view === 1) { root.rotation.y = 0.9; root.rotation.x = 0.05; }
  if (view === 2) { root.rotation.y = -1.45; }
  return root;
}

export function art(p, { view = 0, size = 800, variant } = {}) {
  try {
    const r = renderer();
    r.setPixelRatio(1); r.setSize(size, size, false);
    const scene = new THREE.Scene();
    const bgc = view === 2 ? BG[2] : view === 1 ? BG[1] : BG[0];
    scene.background = new THREE.Color(bgc);
    scene.environment = env;
    const key = new THREE.DirectionalLight(0xffffff, view === 2 ? 2.4 : 1.6); key.position.set(-3, 5, 4); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffd9c4, view === 2 ? 2.2 : 0.8); rim.position.set(4, 2, -3); scene.add(rim);
    scene.add(build(p, variant, view));
    const cam = new THREE.PerspectiveCamera(view === 1 ? 24 : 28, 1, 0.1, 50);
    const zoom = { over: 7.6, studio: 7.6, buds: 7.4, air: 7.4, loop: 7.0, case: 7.2, cushion: 6.2, cable: 6.4 }[p.model] || 7;
    const d = zoom * (view === 1 ? 1.05 : 1);
    cam.position.set(0, d * 0.34, d); cam.lookAt(0, view === 1 ? 0.0 : -0.05, 0);
    r.render(scene, cam);
    const url = r.domElement.toDataURL("image/jpeg", 0.9);
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); });
    return url;
  } catch (e) {
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#E7E5DF"/><circle cx="50" cy="50" r="22" fill="none" stroke="#FF5A1F" stroke-width="6"/></svg>`);
  }
}
