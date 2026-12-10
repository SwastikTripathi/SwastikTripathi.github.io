import * as THREE from "three";

// Low-poly builders. Everything is flat-shaded primitives; no models are loaded.
const M = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!M.has(key)) M.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...o }));
  return M.get(key);
}
function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 8) => new THREE.CylinderGeometry(rt, rb, h, s);

export const PAL = {
  sand: 0xf1d9a7, grass: 0x8fcf7b, grass2: 0x79bd6a, road: 0x4b4f5c, line: 0xfff6dc,
  sea: 0x5cc2d0, deep: 0x3a9db8, ink: 0x2b2d3a, white: 0xfffaf0, wood: 0x9a6a46, leaf: 0x4fa86a, leaf2: 0x6cbf5b, rock: 0xb9b2a6, coral: 0xff6b4a,
};

// one builder per landmark; each returns a Group sitting on y = 0, roughly within radius 3
const B = {
  scooter(c) {
    const g = new THREE.Group();
    g.add(mesh(cyl(1.7, 1.9, 0.4, 12), mat(PAL.white), 0, 0.2, 0));
    const s = new THREE.Group(); s.position.y = 0.4; s.userData.spin = 0.5; g.add(s);
    for (const z of [-1.1, 1.1]) { const w = mesh(cyl(0.5, 0.5, 0.26, 12), mat(PAL.ink), 0, 0.5, z); w.rotation.z = Math.PI / 2; s.add(w); const h = mesh(cyl(0.2, 0.2, 0.28, 6), mat(PAL.white), 0, 0.5, z); h.rotation.z = Math.PI / 2; s.add(h); }
    s.add(mesh(box(0.7, 0.35, 1.9), mat(c), 0, 0.85, -0.15));
    s.add(mesh(box(0.65, 0.22, 0.9), mat(PAL.ink), 0, 1.15, -0.45));
    const stem = mesh(box(0.5, 1.4, 0.3), mat(c), 0, 1.35, 0.85); stem.rotation.x = -0.3; s.add(stem);
    s.add(mesh(box(1.3, 0.1, 0.12), mat(PAL.ink), 0, 2.05, 1.05));
    s.add(mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: 0.9 }), 0, 1.75, 1.18));
    return g;
  },
  manual(c) {
    // a giant gear knob over its H-pattern plate
    const g = new THREE.Group();
    g.add(mesh(box(3.4, 0.35, 3.4), mat(PAL.ink), 0, 0.18, 0));
    g.add(mesh(box(2.2, 0.05, 0.14), mat(PAL.white), 0, 0.38, 0));
    for (const x of [-1, 0, 1]) g.add(mesh(box(0.14, 0.05, 2.2), mat(PAL.white), x, 0.38, 0));
    g.add(mesh(cyl(0.16, 0.2, 2.6, 8), mat(0x9aa0ab, { metalness: 0.4, roughness: 0.4 }), 0.0, 1.6, 0));
    g.add(mesh(new THREE.ConeGeometry(0.75, 0.9, 10), mat(PAL.ink), 0, 0.8, 0));
    const t = new THREE.Group(); t.position.y = 3.15; t.userData.bob = 1; g.add(t);
    t.add(mesh(new THREE.SphereGeometry(0.75, 14, 10), mat(c), 0, 0, 0));
    t.add(mesh(cyl(0.5, 0.5, 0.08, 14), mat(PAL.white), 0, 0.62, 0));
    return g;
  },
  auto(c) {
    // a little hatchback on a turntable
    const g = new THREE.Group();
    g.add(mesh(cyl(2.3, 2.4, 0.3, 20), mat(PAL.white), 0, 0.15, 0));
    const t = new THREE.Group(); t.position.y = 0.3; t.userData.spin = 0.45; g.add(t);
    const car = makeCarBody(c); car.scale.setScalar(1.25); t.add(car);
    return g;
  },
  signal(c) {
    const g = new THREE.Group();
    g.add(mesh(cyl(1.2, 1.4, 0.4, 10), mat(PAL.rock), 0, 0.2, 0));
    g.add(mesh(cyl(0.14, 0.18, 4.2, 8), mat(PAL.ink), 0, 2.4, 0));
    g.add(mesh(box(0.9, 2.3, 0.7), mat(PAL.ink), 0, 4.9, 0));
    [[0xff4b3a, 5.6], [0xffc43a, 4.9], [0x3fd07a, 4.2]].forEach(([col, y], i) => {
      const l = mesh(new THREE.SphereGeometry(0.27, 10, 8), mat(col, { emissive: col, emissiveIntensity: i === 2 ? 1.4 : 0.25 }), 0, y, 0.36); l.castShadow = false; g.add(l);
      g.add(mesh(box(0.7, 0.08, 0.3), mat(PAL.ink), 0, y + 0.34, 0.45));
    });
    // a zebra crossing at its foot
    for (let i = 0; i < 5; i++) g.add(mesh(box(0.35, 0.04, 2.2), mat(PAL.white), -1.6 + i * 0.7, 0.42, 1.9));
    return g;
  },
  rto(c) {
    // the licence office: columns, steps and a flagpole
    const g = new THREE.Group();
    g.add(mesh(box(3.8, 0.3, 2.8), mat(PAL.rock), 0, 0.15, 0));
    g.add(mesh(box(3.4, 0.25, 2.4), mat(PAL.white), 0, 0.42, 0));
    g.add(mesh(box(3.0, 1.9, 1.6), mat(0xf6e9cf), 0, 1.5, -0.3));
    for (let i = 0; i < 4; i++) g.add(mesh(cyl(0.16, 0.16, 1.9, 8), mat(PAL.white), -1.2 + i * 0.8, 1.5, 0.7));
    const roof = mesh(new THREE.CylinderGeometry(0.01, 2.2, 0.8, 4), mat(c), 0, 2.85, 0.1); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.75); g.add(roof);
    g.add(mesh(box(0.8, 1.1, 0.08), mat(PAL.ink), 0, 1.0, 0.52));
    g.add(mesh(cyl(0.05, 0.05, 3.2, 4), mat(PAL.ink), 1.7, 2.1, -1.1));
    const f = mesh(box(0.9, 0.55, 0.05), mat(c), 2.15, 3.4, -1.1); f.userData.flag = 1; g.add(f);
    // a big licence card leaning on the steps
    const card = mesh(box(1.6, 1.0, 0.08), mat(PAL.white), -1.2, 1.1, 1.45); card.rotation.x = -0.4; g.add(card);
    const stripe = mesh(box(1.6, 0.22, 0.1), mat(c), -1.2, 1.44, 1.32); stripe.rotation.x = -0.4; g.add(stripe);
    return g;
  },
  track(c) {
    // figure-of-eight test track drawn in cones
    const g = new THREE.Group();
    g.add(mesh(cyl(3.2, 3.3, 0.12, 24), mat(0x5a5f6d, { roughness: 0.95 }), 0, 0.06, 0));
    for (let i = 0; i < 26; i++) {
      const t = (i / 26) * Math.PI * 2, x = Math.sin(t) * 2.4, z = Math.sin(t) * Math.cos(t) * 2.2;
      g.add(mesh(new THREE.ConeGeometry(0.17, 0.5, 8), mat(i % 2 ? c : PAL.white), x, 0.37, z));
    }
    const flag = new THREE.Group(); flag.position.set(0, 0, 0);
    flag.add(mesh(cyl(0.05, 0.05, 2.6, 4), mat(PAL.ink), 0, 1.4, 0));
    const f = mesh(box(0.8, 0.5, 0.05), mat(PAL.ink), 0.4, 2.45, 0); f.userData.flag = 1; flag.add(f);
    g.add(flag);
    return g;
  },
  instructors(c) {
    // four instructors as standing figures around a steering wheel
    const g = new THREE.Group();
    g.add(mesh(cyl(1.9, 2.1, 0.35, 14), mat(PAL.white), 0, 0.18, 0));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4, x = Math.cos(a) * 1.35, z = Math.sin(a) * 1.35;
      g.add(mesh(new THREE.CapsuleGeometry(0.34, 0.9, 3, 8), mat(i === 0 ? c : [PAL.ink, 0x5a7bd0, 0x3f9a6a][i - 1]), x, 1.05, z));
      g.add(mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0x8a5a3c), x, 2.0, z));
    }
    const wheel = new THREE.Group(); wheel.position.y = 2.8; wheel.userData.spin = 0.8;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.1, 8, 24), mat(PAL.ink)); rim.castShadow = true; wheel.add(rim);
    for (let k = 0; k < 3; k++) { const arm = new THREE.Group(); arm.rotation.z = k * 2.094; arm.add(mesh(box(0.08, 0.72, 0.08), mat(PAL.ink), 0, -0.36, 0)); wheel.add(arm); }
    const hubc = mesh(cyl(0.2, 0.2, 0.12, 10), mat(c), 0, 0, 0); hubc.rotation.x = Math.PI / 2; wheel.add(hubc);
    g.add(wheel);
    return g;
  },
  packages(c) {
    // a giant swing price tag with a rupee mark
    const g = new THREE.Group();
    g.add(mesh(cyl(1.3, 1.5, 0.4, 10), mat(PAL.white), 0, 0.2, 0));
    g.add(mesh(cyl(0.07, 0.07, 2.2, 4), mat(PAL.ink), 0, 1.5, 0));
    const tag = new THREE.Group(); tag.position.y = 3.6; tag.userData.flag = 1;
    const shape = new THREE.Shape(); shape.moveTo(-1.1, -1.0); shape.lineTo(1.1, -1.0); shape.lineTo(1.1, 0.5); shape.lineTo(0, 1.4); shape.lineTo(-1.1, 0.5); shape.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0.75, 0.18, 0, Math.PI * 2, true); shape.holes.push(hole);
    const tg = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }), mat(c), 0, 0, -0.09); tag.add(tg);
    const rc = document.createElement("canvas"); rc.width = rc.height = 128; const x = rc.getContext("2d"); x.fillStyle = "#fffaf0"; x.font = "700 104px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("₹", 64, 70);
    const tx = new THREE.CanvasTexture(rc); tx.colorSpace = THREE.SRGBColorSpace;
    for (const sd of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); p.position.set(0, -0.3, sd * 0.1); if (sd < 0) p.rotation.y = Math.PI; tag.add(p); }
    g.add(tag);
    return g;
  },
  book(c) {
    // a clock tower: pick your slot
    const g = new THREE.Group();
    g.add(mesh(box(2.4, 0.4, 2.4), mat(PAL.rock), 0, 0.2, 0));
    g.add(mesh(box(1.6, 4.2, 1.6), mat(PAL.white), 0, 2.5, 0));
    g.add(mesh(box(1.8, 0.2, 1.8), mat(c), 0, 4.7, 0));
    const roof = mesh(new THREE.ConeGeometry(1.35, 1.3, 4), mat(c), 0, 5.45, 0); roof.rotation.y = Math.PI / 4; g.add(roof);
    for (let sd = 0; sd < 4; sd++) {
      const face = new THREE.Group(); face.rotation.y = sd * Math.PI / 2; face.position.y = 3.6; g.add(face);
      const dial = mesh(cyl(0.6, 0.6, 0.06, 20), mat(0xfffaf0), 0, 0, 0.82); dial.rotation.x = Math.PI / 2; face.add(dial);
      const h = new THREE.Group(); h.position.z = 0.87; h.userData.spin = 0; face.add(h);
      h.add(mesh(box(0.06, 0.4, 0.04), mat(PAL.ink), 0, 0.18, 0)); const m2 = mesh(box(0.05, 0.5, 0.04), mat(PAL.ink), 0.18, 0.1, 0); m2.rotation.z = -1.2; h.add(m2);
    }
    g.add(mesh(box(0.7, 1.1, 0.06), mat(PAL.ink), 0, 0.95, 0.82));
    return g;
  },
  contact(c) {
    // the office: a lighthouse by the shore
    const g = new THREE.Group();
    g.add(mesh(cyl(1.6, 1.8, 0.6, 10), mat(PAL.rock), 0, 0.3, 0));
    for (let i = 0; i < 5; i++) g.add(mesh(cyl(0.95 - i * 0.1, 1.05 - i * 0.1, 1, 10), mat(i % 2 ? PAL.white : c), 0, 1.1 + i, 0));
    g.add(mesh(cyl(0.7, 0.7, 0.12, 10), mat(PAL.ink), 0, 5.6, 0));
    const lamp = mesh(cyl(0.45, 0.45, 0.8, 8), mat(0xfff2b0, { emissive: 0xffd76a, emissiveIntensity: 1.2 }), 0, 6.05, 0); lamp.castShadow = false; g.add(lamp);
    g.add(mesh(new THREE.ConeGeometry(0.7, 0.7, 10), mat(PAL.ink), 0, 6.8, 0));
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.z = Math.PI / 2; beam.position.set(4.5, 0, 0);
    const pivot = new THREE.Group(); pivot.position.y = 6.05; pivot.add(beam); pivot.userData.spin = 0.7; g.add(pivot);
    return g;
  },
};
export function landmark(id, color) {
  const c = new THREE.Color(color).getHex();
  return (B[id] || B.contact)(c);
}

function makeCarBody(color) {
  const body = new THREE.Group();
  const paint = mat(color, { roughness: 0.45 }), dark = mat(PAL.ink), glass = mat(0x9fd8ef, { roughness: 0.2, metalness: 0.1 });
  body.add(mesh(box(1.5, 0.55, 2.6), paint, 0, 0.62, 0));
  body.add(mesh(box(1.3, 0.5, 1.3), paint, 0, 1.12, -0.25));
  body.add(mesh(box(1.32, 0.36, 0.06), glass, 0, 1.12, 0.42));
  body.add(mesh(box(1.32, 0.3, 0.06), glass, 0, 1.12, -0.92));
  for (const s of [-1, 1]) { body.add(mesh(box(0.06, 0.32, 1.0), glass, s * 0.66, 1.12, -0.25)); body.add(mesh(box(0.3, 0.16, 0.06), mat(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: 0.9 }), s * 0.5, 0.66, 1.31)); body.add(mesh(box(0.3, 0.14, 0.06), mat(0xff3b3b, { emissive: 0xff2020, emissiveIntensity: 0.6 }), s * 0.5, 0.7, -1.31)); }
  body.add(mesh(box(1.52, 0.12, 0.3), dark, 0, 0.42, 1.25)); body.add(mesh(box(1.52, 0.12, 0.3), dark, 0, 0.42, -1.25));
  for (const [x, z] of [[-0.78, 0.82], [0.78, 0.82], [-0.78, -0.85], [0.78, -0.85]]) { const w = mesh(cyl(0.36, 0.36, 0.3, 10), dark, x, 0.36, z); w.rotation.z = Math.PI / 2; body.add(w); }
  return body;
}
let LTEX = null;
function lBoard() {
  if (!LTEX) { const c = document.createElement("canvas"); c.width = 128; c.height = 96; const x = c.getContext("2d"); x.fillStyle = "#fffaf0"; x.fillRect(0, 0, 128, 96); x.strokeStyle = "#2b2d3a"; x.lineWidth = 6; x.strokeRect(3, 3, 122, 90); x.fillStyle = "#e23b2e"; x.font = "800 76px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("L", 64, 52); LTEX = new THREE.CanvasTexture(c); LTEX.colorSpace = THREE.SRGBColorSpace; }
  const g = new THREE.Group();
  for (const sd of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({ map: LTEX, roughness: 0.8 })); p.position.z = sd * 0.03; if (sd < 0) p.rotation.y = Math.PI; g.add(p); }
  g.add(mesh(box(0.6, 0.44, 0.04), mat(PAL.white), 0, 0, 0));
  return g;
}
export function car() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = mat(PAL.coral, { roughness: 0.45 }), dark = mat(PAL.ink), glass = mat(0x9fd8ef, { roughness: 0.2, metalness: 0.1 });
  body.add(mesh(box(1.5, 0.55, 2.6), paint, 0, 0.62, 0));
  body.add(mesh(box(1.3, 0.5, 1.3), paint, 0, 1.12, -0.25));
  body.add(mesh(box(1.32, 0.36, 0.06), glass, 0, 1.12, 0.42));
  body.add(mesh(box(1.32, 0.3, 0.06), glass, 0, 1.12, -0.92));
  for (const s of [-1, 1]) { body.add(mesh(box(0.06, 0.32, 1.0), glass, s * 0.66, 1.12, -0.25)); body.add(mesh(box(0.3, 0.16, 0.06), mat(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: 0.9 }), s * 0.5, 0.66, 1.31)); body.add(mesh(box(0.3, 0.14, 0.06), mat(0xff3b3b, { emissive: 0xff2020, emissiveIntensity: 0.6 }), s * 0.5, 0.7, -1.31)); }
  body.add(mesh(box(1.52, 0.12, 0.3), dark, 0, 0.42, 1.25)); body.add(mesh(box(1.52, 0.12, 0.3), dark, 0, 0.42, -1.25));
  // the learner's L board on a little roof mount
  body.add(mesh(box(0.08, 0.16, 0.08), dark, 0, 1.45, -0.25));
  const L = lBoard(); L.position.set(0, 1.75, -0.25); body.add(L);
  const wheels = [];
  for (const [x, z] of [[-0.78, 0.82], [0.78, 0.82], [-0.78, -0.85], [0.78, -0.85]]) {
    const piv = new THREE.Group(); piv.position.set(x, 0.36, z);
    const w = mesh(cyl(0.36, 0.36, 0.3, 10), dark); w.rotation.z = Math.PI / 2; piv.add(w);
    const hub = mesh(cyl(0.16, 0.16, 0.32, 6), mat(PAL.white)); hub.rotation.z = Math.PI / 2; piv.add(hub);
    g.add(piv); wheels.push(piv);
  }
  g.userData = { body, wheels };
  return g;
}

export function tree(kind, s) {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.12 * s, 0.18 * s, 0.9 * s, 5), mat(PAL.wood), 0, 0.45 * s, 0));
  if (kind === 0) { g.add(mesh(new THREE.ConeGeometry(0.9 * s, 1.6 * s, 6), mat(PAL.leaf), 0, 1.5 * s, 0)); g.add(mesh(new THREE.ConeGeometry(0.7 * s, 1.2 * s, 6), mat(PAL.leaf), 0, 2.2 * s, 0)); }
  else g.add(mesh(new THREE.IcosahedronGeometry(0.85 * s, 0), mat(PAL.leaf2), 0, 1.5 * s, 0));
  return g;
}

export function label(text, sub, color) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const g = c.getContext("2d");
  g.font = "700 54px 'Space Grotesk Variable', system-ui, sans-serif";
  const w = Math.min(500, Math.max(g.measureText(text).width, 180) + 76);
  const x0 = (512 - w) / 2;
  g.fillStyle = "rgba(43,45,58,.18)"; round(g, x0 + 4, 14, w, 96, 48); g.fill();
  g.fillStyle = "#fffaf0"; round(g, x0, 8, w, 96, 48); g.fill();
  g.fillStyle = color; g.beginPath(); g.arc(x0 + 40, 56, 12, 0, 7); g.fill();
  g.fillStyle = "#2b2d3a"; g.textBaseline = "middle"; g.fillText(text, x0 + 62, 58);
  g.font = "600 26px 'Space Grotesk Variable', system-ui, sans-serif"; g.fillStyle = "#fffaf0"; g.textAlign = "center";
  g.strokeStyle = "rgba(43,45,58,.55)"; g.lineWidth = 6; g.strokeText(sub, 256, 136); g.fillText(sub, 256, 136);
  // little stem
  g.fillStyle = "#fffaf0"; g.beginPath(); g.moveTo(244, 103); g.lineTo(268, 103); g.lineTo(256, 116); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
  s.scale.set(6.4, 2, 1); s.renderOrder = 10;
  return s;
}
function round(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
