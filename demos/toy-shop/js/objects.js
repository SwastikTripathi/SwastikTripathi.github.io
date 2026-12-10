// Lattu Toy Works: each toy in the shop as a small handmade 3D object. Lacquered wood is a little glossy,
// paper is matte, everything carries a paper grain in its map. Builders take an optional main colour.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { canvas, texturize } from "./paper.js";

let grainTex = null;
function grain() {
  if (grainTex) return grainTex;
  const c = canvas(256, 256), g = c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  texturize(g, 256, 256, 42, 1.6);
  grainTex = new THREE.CanvasTexture(c);
  grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping;
  grainTex.colorSpace = THREE.SRGBColorSpace;
  return grainTex;
}
let woodTex = null;
function woodGrain() {
  if (woodTex) return woodTex;
  const c = canvas(256, 256), g = c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(120,80,40,${0.05 + (i % 5) * 0.03})`; g.lineWidth = 1 + (i % 3);
    g.beginPath(); const y = i * 5.6 + Math.sin(i) * 3;
    for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.03 + i * 0.7) * 3);
    g.stroke();
  }
  texturize(g, 256, 256, 7, 0.8);
  woodTex = new THREE.CanvasTexture(c);
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.colorSpace = THREE.SRGBColorSpace;
  return woodTex;
}

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, flatShading: true, map: grain(), ...o });
const LAC = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0, map: grain() });
const WOOD = (color = "#dcb380") => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, map: woodGrain() });
const PAPER = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, flatShading: true, map: grain(), side: THREE.DoubleSide });
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r);
  if (typeof s === "number") m.scale.setScalar(s); else m.scale.set(...s);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
const INK = "#1d1d2c";
export const COL = { red: "#d8432c", haldi: "#efb12f", neel: "#2f5fa8", leaf: "#3c8a52", pink: "#ef8fa0", cream: "#f6eedd", teal: "#2f7f78", plum: "#7b3f73", orange: "#f08a2c" };

// spinning top off the lathe, lacquer bands
function lattu({ c = COL.red } = {}) {
  const g = new THREE.Group();
  const prof = [[0, -0.26], [0.03, -0.2], [0.12, -0.08], [0.2, 0.03], [0.215, 0.07], [0.19, 0.12], [0.09, 0.15], [0.05, 0.17], [0.045, 0.3], [0.06, 0.32], [0, 0.33]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(mesh(new THREE.LatheGeometry(prof, 28), LAC(c)));
  g.add(mesh(new THREE.TorusGeometry(0.205, 0.018, 8, 32), LAC(c === COL.haldi ? COL.red : COL.haldi), [0, 0.055, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 28), LAC(COL.leaf), [0, -0.035, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 24), LAC(INK), [0, -0.12, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.018, 0.08, 8), M("#b9b4a8", { metalness: 0.5, roughness: 0.4 }), [0, -0.29, 0], [Math.PI, 0, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.05, 12, 8), LAC(c === COL.haldi ? COL.red : COL.haldi), [0, 0.33, 0]));
  return g;
}

// pull-along engine with one carriage
function engine({ c = COL.neel } = {}) {
  const g = new THREE.Group();
  const body = LAC(c), red = LAC(COL.red), wood = WOOD(), ink = LAC(INK);
  g.add(mesh(new RoundedBoxGeometry(0.42, 0.05, 0.2, 2, 0.015), wood, [0.02, -0.06, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 18), body, [-0.06, 0.03, 0], [0, 0, Math.PI / 2]));
  g.add(mesh(new RoundedBoxGeometry(0.14, 0.2, 0.18, 2, 0.02), body, [0.13, 0.06, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.17, 0.03, 0.21, 2, 0.01), red, [0.13, 0.175, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.1, 10), ink, [-0.13, 0.14, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), LAC(COL.haldi), [-0.03, 0.11, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.07, 0.005), LAC(COL.cream), [0.13, 0.09, 0.091]));
  const wheel = new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16);
  [[-0.12, 0.11], [0.12, 0.11], [-0.12, -0.11], [0.12, -0.11]].forEach(([x, z]) => {
    g.add(mesh(wheel, red, [x, -0.075, z], [Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.035, 8), LAC(COL.haldi), [x, -0.075, z + Math.sign(z) * 0.004], [Math.PI / 2, 0, 0]));
  });
  const car = new THREE.Group(); car.position.set(-0.4, 0, 0);
  car.add(mesh(new RoundedBoxGeometry(0.26, 0.05, 0.2, 2, 0.015), wood, [0, -0.06, 0]));
  car.add(mesh(new RoundedBoxGeometry(0.22, 0.12, 0.18, 2, 0.02), LAC(COL.leaf), [0, 0.03, 0]));
  [[-0.08, 0.11], [0.08, 0.11], [-0.08, -0.11], [0.08, -0.11]].forEach(([x, z]) => car.add(mesh(wheel, red, [x, -0.075, z], [Math.PI / 2, 0, 0])));
  [[-0.05, COL.haldi], [0.05, COL.pink]].forEach(([x, col]) => car.add(mesh(new THREE.SphereGeometry(0.04, 12, 8), LAC(col), [x, 0.12, 0])));
  g.add(car);
  g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), M("#7a5a3a"), [-0.215, -0.06, 0], [0, 0, Math.PI / 2]));
  return g;
}

// stacking rings on a peg
function rings({ c } = {}) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 24), WOOD(), [0, -0.2, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), WOOD(), [0, 0, 0]));
  const cols = c && c !== "rainbow" ? [c, c, c, c, c] : [COL.red, COL.orange, COL.haldi, COL.leaf, COL.neel];
  [0.17, 0.145, 0.12, 0.1, 0.08].forEach((r, i) => g.add(mesh(new THREE.TorusGeometry(r, 0.04, 12, 28), LAC(cols[i]), [0, -0.135 + i * 0.075, 0], [Math.PI / 2, 0, 0])));
  g.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), LAC(COL.plum), [0, 0.24, 0]));
  return g;
}

// ring rattle with lacquered beads
function rattle({ c = COL.pink } = {}) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.TorusGeometry(0.16, 0.03, 12, 32), WOOD(), [0, 0.04, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.28, 12), LAC(c), [0, -0.24, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), LAC(c), [0, -0.39, 0]));
  [[0, 0.2], [0.16, 0.04], [-0.16, 0.04], [0.113, 0.153], [-0.113, 0.153], [0.113, -0.073], [-0.113, -0.073]].forEach(([x, y], i) => g.add(mesh(new THREE.SphereGeometry(0.042, 12, 8), LAC([COL.haldi, COL.leaf, COL.neel, COL.red][i % 4]), [x, y, 0])));
  g.add(mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16), LAC(COL.haldi), [0, -0.1, 0], [Math.PI / 2, 0, 0]));
  return g;
}

// tabletop rocking horse
function horse({ c = COL.cream } = {}) {
  const g = new THREE.Group();
  const red = LAC(COL.red), body = LAC(c), ink = LAC(INK);
  const rock = new THREE.TorusGeometry(0.6, 0.022, 6, 40, 0.95);
  [0.08, -0.08].forEach((z) => g.add(mesh(rock, red, [0, 0.4, z], [0, 0, -Math.PI / 2 - 0.475])));
  g.add(mesh(new THREE.CapsuleGeometry(0.08, 0.22, 6, 14), body, [0, 0.03, 0], [0, 0, Math.PI / 2]));
  [[-0.1, 0.06], [0.1, 0.06], [-0.1, -0.06], [0.1, -0.06]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.16, 8), body, [x * 1.1, -0.1, z], [z * 1.5, 0, x * 1.6])));
  g.add(mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.18, 12), body, [0.17, 0.14, 0], [0, 0, -0.55]));
  g.add(mesh(new RoundedBoxGeometry(0.18, 0.09, 0.09, 2, 0.035), body, [0.25, 0.22, 0], [0, 0, -0.35]));
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.18, 0.1), ink, [0.13, 0.17, 0], [0, 0, -0.55]));
  g.add(mesh(new THREE.ConeGeometry(0.02, 0.06, 6), body, [0.2, 0.29, 0.03], [0, 0, -0.3]));
  g.add(mesh(new THREE.SphereGeometry(0.014, 6, 4), ink, [0.27, 0.24, 0.045]));
  g.add(mesh(new THREE.SphereGeometry(0.014, 6, 4), ink, [0.27, 0.24, -0.045]));
  g.add(mesh(new RoundedBoxGeometry(0.12, 0.02, 0.17, 2, 0.008), LAC(COL.neel), [-0.02, 0.105, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.03, 0.12, 6), ink, [-0.2, 0.0, 0], [0, 0, 2.3]));
  return g;
}

// patang: diamond paper kite with tail
function kite({ c = COL.pink } = {}) {
  const g = new THREE.Group();
  const half = (sx, col) => {
    const s = new THREE.Shape(); s.moveTo(0, 0.3); s.lineTo(sx * 0.26, 0.02); s.lineTo(0, -0.26); s.closePath();
    return mesh(new THREE.ShapeGeometry(s), PAPER(col));
  };
  g.add(half(1, c)); g.add(half(-1, COL.haldi));
  const s2 = new THREE.Shape(); s2.moveTo(0, 0.3); s2.lineTo(0.08, 0.2); s2.lineTo(-0.08, 0.2); s2.closePath();
  g.add(mesh(new THREE.ShapeGeometry(s2), PAPER(COL.neel), [0, 0, 0.003]));
  g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.56, 5), WOOD(), [0, 0.02, 0.01]));
  g.add(mesh(new THREE.TorusGeometry(0.27, 0.006, 4, 24, 2.2), WOOD(), [0, -0.21, 0.01], [0, 0, 0.47]));
  const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.lineTo(0.06, -0.12); tail.lineTo(-0.06, -0.12); tail.closePath();
  g.add(mesh(new THREE.ShapeGeometry(tail), PAPER(COL.red), [0, -0.25, 0.004]));
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.02, 0.02), new THREE.Vector3(0.12, -0.22, 0.12), new THREE.Vector3(0.05, -0.42, 0.05), new THREE.Vector3(0.18, -0.56, 0)]);
  g.add(mesh(new THREE.TubeGeometry(curve, 20, 0.004, 4), M("#efe6d2")));
  return g;
}

// folded paper bird (origami crane), flat triangles
function crane({ c = COL.teal } = {}) {
  const g = new THREE.Group();
  const tri = (a, b, cc, col) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...cc], 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    geo.computeVertexNormals();
    return mesh(geo, PAPER(col));
  };
  const light = "#" + new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.3).getHexString();
  const dark = "#" + new THREE.Color(c).lerp(new THREE.Color("#000000"), 0.22).getHexString();
  g.add(tri([-0.12, 0, 0], [0.12, 0, 0], [0, 0.07, 0.05], light));
  g.add(tri([-0.12, 0, 0], [0.12, 0, 0], [0, 0.07, -0.05], c));
  g.add(tri([-0.12, 0, 0], [0.12, 0, 0], [0, -0.06, 0], dark));
  g.add(tri([-0.07, 0.05, 0.02], [0.07, 0.05, 0.02], [0.02, 0.2, 0.26], light));
  g.add(tri([-0.07, 0.05, -0.02], [0.07, 0.05, -0.02], [0.02, 0.2, -0.26], c));
  g.add(tri([0.08, 0, 0], [0.11, 0.02, 0], [0.26, 0.22, 0], dark));
  g.add(tri([0.24, 0.2, 0], [0.26, 0.22, 0], [0.31, 0.17, 0], dark));
  g.add(tri([-0.08, 0, 0], [-0.11, 0.02, 0], [-0.27, 0.2, 0], c));
  g.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.3, 4), M("#efe6d2"), [0, 0.22, 0]));
  return g;
}

// paper boat
function boat({ c = COL.cream } = {}) {
  const g = new THREE.Group();
  const hull = new THREE.Shape(); hull.moveTo(-0.3, 0.06); hull.lineTo(0.3, 0.06); hull.lineTo(0.2, -0.08); hull.lineTo(-0.2, -0.08); hull.closePath();
  g.add(mesh(new THREE.ExtrudeGeometry(hull, { depth: 0.12, bevelEnabled: false }), PAPER(c), [0, 0, -0.06]));
  const sail = new THREE.Shape(); sail.moveTo(-0.16, 0.06); sail.lineTo(0.16, 0.06); sail.lineTo(0, 0.28); sail.closePath();
  g.add(mesh(new THREE.ShapeGeometry(sail), PAPER(COL.haldi), [0, 0, 0]));
  [[-0.1, 0], [0.02, -0.02], [-0.06, -0.045]].forEach(([x, y], i) => g.add(mesh(new THREE.BoxGeometry(0.16 - i * 0.03, 0.008, 0.002), M("#9c9484"), [x + 0.04, y, 0.062])));
  g.add(mesh(new THREE.BoxGeometry(0.08, 0.008, 0.002), M(COL.red), [0, 0.15, 0.002]));
  return g;
}

// counting abacus
function abacus({ c = COL.red } = {}) {
  const g = new THREE.Group();
  const wood = WOOD();
  g.add(mesh(new RoundedBoxGeometry(0.04, 0.42, 0.06, 2, 0.012), wood, [-0.23, 0, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.04, 0.42, 0.06, 2, 0.012), wood, [0.23, 0, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.5, 0.04, 0.07, 2, 0.012), wood, [0, 0.19, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.56, 0.05, 0.14, 2, 0.015), wood, [0, -0.21, 0]));
  const cols = [c, COL.haldi, COL.leaf, COL.neel];
  const bead = new THREE.SphereGeometry(0.03, 12, 8);
  [0.11, 0.03, -0.05, -0.13].forEach((y, r) => {
    g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.44, 5), M("#b9b4a8"), [0, y, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 5; i++) {
      const x = (r % 2 ? -0.17 : -0.1) + i * 0.058 + (i > 2 && r % 2 ? 0.12 : 0);
      g.add(mesh(bead, LAC(cols[r]), [x, y, 0], [0, 0, Math.PI / 2], [0.85, 1.25, 1.25]));
    }
  });
  return g;
}

// three alphabet blocks
function blockTex(ch, bg, fg) {
  const c = canvas(128, 128), x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(12, 12, 104, 104);
  x.fillStyle = fg; x.font = "800 74px 'Fraunces Variable', Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 64, 70);
  texturize(x, 128, 128, ch.charCodeAt(0), 0.7);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function blocks({ c = COL.red } = {}) {
  const g = new THREE.Group();
  const geo = new RoundedBoxGeometry(0.2, 0.2, 0.2, 2, 0.02);
  const spec = [["A", c, [-0.11, -0.1, 0], 0.15], ["B", COL.neel, [0.11, -0.1, 0.01], -0.12], ["C", COL.leaf, [0, 0.1, 0], 0.32]];
  spec.forEach(([ch, col, p, ry]) => {
    const face = new THREE.MeshStandardMaterial({ map: blockTex(ch, "#f3e6cc", col), roughness: 0.6 });
    const side = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, map: grain() });
    const top = new THREE.MeshStandardMaterial({ map: blockTex(ch === "A" ? "1" : ch === "B" ? "2" : "3", "#f3e6cc", col), roughness: 0.6 });
    const m = new THREE.Mesh(geo, [side, side, top, side, face, face]);
    m.position.set(...p); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m);
  });
  return g;
}

// family of peg dolls
function dolls({ c = COL.red } = {}) {
  const g = new THREE.Group();
  const skin = WOOD("#e2b98c");
  [[-0.17, 0.85, COL.neel], [0, 1, c], [0.16, 0.7, COL.leaf]].forEach(([x, s, col]) => {
    const d = new THREE.Group(); d.position.set(x, -0.2 + 0.2 * s, 0); d.scale.setScalar(s);
    const prof = [[0, -0.2], [0.08, -0.2], [0.085, -0.1], [0.07, 0.04], [0.05, 0.09], [0, 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
    d.add(mesh(new THREE.LatheGeometry(prof, 20), LAC(col)));
    d.add(mesh(new THREE.TorusGeometry(0.078, 0.012, 6, 20), LAC(COL.haldi), [0, -0.12, 0], [Math.PI / 2, 0, 0]));
    d.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), skin, [0, 0.16, 0]));
    d.add(mesh(new THREE.SphereGeometry(0.079, 16, 10, 0, Math.PI * 2, 0, 1.3), LAC(INK), [0, 0.17, -0.01]));
    d.add(mesh(new THREE.SphereGeometry(0.011, 6, 4), LAC(COL.red), [0, 0.18, 0.073]));
    g.add(d);
  });
  return g;
}

// auto rickshaw push toy
function auto({ c = COL.leaf } = {}) {
  const g = new THREE.Group();
  const body = LAC(c), top = LAC(COL.haldi), ink = LAC(INK), wood = WOOD();
  g.add(mesh(new RoundedBoxGeometry(0.36, 0.13, 0.25, 3, 0.04), body, [-0.03, 0, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.13, 0.17, 0.13, 3, 0.04), body, [0.18, 0.03, 0], [0, 0, -0.18]));
  g.add(mesh(new RoundedBoxGeometry(0.34, 0.045, 0.28, 3, 0.02), top, [-0.03, 0.27, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.06, 0.22, 0.27, 3, 0.025), top, [-0.18, 0.16, 0]));
  [0.115, -0.115].forEach((z) => g.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.2, 8), ink, [0.12, 0.16, z])));
  g.add(mesh(new THREE.BoxGeometry(0.008, 0.11, 0.2), new THREE.MeshStandardMaterial({ color: "#cfe3ea", roughness: 0.15, transparent: true, opacity: 0.55 }), [0.125, 0.18, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), ink, [0.2, 0.135, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.026, 10, 8), LAC(COL.cream), [0.255, 0.04, 0]));
  g.add(mesh(new RoundedBoxGeometry(0.1, 0.03, 0.2, 2, 0.01), LAC(INK), [-0.07, 0.08, 0]));
  const wh = new THREE.CylinderGeometry(0.058, 0.058, 0.035, 18);
  [[-0.12, 0.135], [-0.12, -0.135], [0.2, 0]].forEach(([x, z]) => {
    g.add(mesh(wh, ink, [x, -0.08, z], [Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 10), wood, [x, -0.08, z], [Math.PI / 2, 0, 0]));
  });
  g.add(mesh(new THREE.BoxGeometry(0.22, 0.018, 0.004), LAC(COL.cream), [-0.04, 0.01, 0.126]));
  g.add(mesh(new THREE.BoxGeometry(0.22, 0.018, 0.004), LAC(COL.cream), [-0.04, 0.01, -0.126]));
  return g;
}

function cloud() {
  const g = new THREE.Group();
  const w = M("#f7f2e8");
  [[0, 0, 0, 0.16], [0.15, -0.03, 0, 0.12], [-0.15, -0.04, 0, 0.11], [0.06, 0.09, 0, 0.12]].forEach(([x, y, z, r]) => g.add(mesh(new THREE.SphereGeometry(r, 10, 8), w, [x, y, z])));
  return g;
}

export const BUILDERS = { lattu, engine, rings, rattle, horse, kite, crane, boat, abacus, blocks, dolls, auto, cloud };
