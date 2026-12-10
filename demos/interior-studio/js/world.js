// The house: procedural walls, furniture and garden, merged by material to keep draw calls low.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "./textures.js";

export const H = 4.2;          // wall height
const WT = 0.24;               // wall thickness
export const COLS = [[0, 10], [10, 20], [20, 34]];
export const ROWS = [[0, -9], [-9, -18]];
export const ROOM_CELLS = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]]; // foyer, study, gallery, library, hall, porch
export const EYE = 1.66;
// door between room i and i+1: centre and unit direction of travel
export const DOORS = [
  { p: [10, -4.5], d: [1, 0] },
  { p: [20, -4.5], d: [1, 0] },
  { p: [31.8, -9], d: [0, -1] },
  { p: [20, -13.5], d: [-1, 0] },
  { p: [10, -13.5], d: [-1, 0] },
];
export const WINDOW = { x: 5, y0: 0.85, h: 2.15, w: 2.4 };

const C = (h) => new THREE.Color(h);
const ROOM_WALL = ["#d9cbb6", "#a9b3a4", "#e4e0d8", "#b8a58a", "#c9b29a", "#8d93a8"].map(C);
const EXT = C("#5a4c42"), TRIM = C("#efe7da");

// ---------------------------------------------------------------- merge helpers
function bucket() { return []; }
function push(list, geo, color, m) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (m) g.applyMatrix4(m);
  if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const n = g.attributes.position.count, col = new Float32Array(n * 3), c = color instanceof THREE.Color ? color : C(color);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) g.deleteAttribute(k);
  list.push(g);
  return g;
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
function mat(x, y, z, ry = 0, rx = 0, rz = 0) { E.set(rx, ry, rz); Q.setFromEuler(E); return M.clone().compose(V.set(x, y, z), Q, S); }
const BOX = new THREE.BoxGeometry(1, 1, 1);
function box(list, w, h, d, x, y, z, color, ry = 0, rx = 0, rz = 0) {
  const m = mat(x, y, z, ry, rx, rz).multiply(new THREE.Matrix4().makeScale(w, h, d));
  return push(list, BOX, color, m);
}
function cyl(list, rt, rb, h, x, y, z, color, seg = 18, rx = 0, rz = 0) {
  return push(list, new THREE.CylinderGeometry(rt, rb, h, seg), color, mat(x, y, z, 0, rx, rz));
}
function sph(list, r, x, y, z, color, sx = 1, sy = 1, sz = 1, seg = 14) {
  const m = mat(x, y, z).multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
  return push(list, new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.66 | 0)), color, m);
}

// ---------------------------------------------------------------- walls
// wall from a to b (x,z), holes in world coords along the axis. colA faces +normal (local +Z after rotation).
function wall(list, ax, az, bx, bz, holes, colA, colB) {
  const len = Math.hypot(bx - ax, bz - az), dirx = (bx - ax) / len, dirz = (bz - az) / len;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.lineTo(len, 0); shape.lineTo(len, H); shape.lineTo(0, H); shape.closePath();
  for (const h of holes) {
    const c = (h.at - (dirx ? ax : az)) / (dirx || dirz);
    const p = new THREE.Path();
    p.moveTo(c - h.w / 2, h.y0); p.lineTo(c - h.w / 2, h.y0 + h.h); p.lineTo(c + h.w / 2, h.y0 + h.h); p.lineTo(c + h.w / 2, h.y0); p.closePath();
    shape.holes.push(p);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: WT, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, -WT / 2);
  const ang = Math.atan2(-dirz, dirx);
  const m = new THREE.Matrix4().makeTranslation(ax, 0, az).multiply(new THREE.Matrix4().makeRotationY(ang));
  const g = push(list, geo, TRIM, m);
  // colour faces by side
  const nrm = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang));
  const n = g.attributes.normal, col = g.attributes.color, uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < n.count; i++) {
    const d = n.getX(i) * nrm.x + n.getZ(i) * nrm.z;
    const c = d > 0.5 ? colA : d < -0.5 ? colB : TRIM;
    col.setXYZ(i, c.r, c.g, c.b);
    // world-space uv for the plaster texture, picked per face so jambs do not streak
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ay > 0.5) uv.setXY(i, pos.getX(i) * 0.25, pos.getZ(i) * 0.25);
    else if (ax > 0.5) uv.setXY(i, pos.getZ(i) * 0.25, pos.getY(i) * 0.25);
    else uv.setXY(i, pos.getX(i) * 0.25, pos.getY(i) * 0.25);
  }
}

export function buildWorld({ person, strengths, projects, writing, timeline, mobile }) {
  const scene = new THREE.Scene();
  const fogCol = C("#2a2136");
  scene.fog = new THREE.Fog(fogCol, 18, 120);
  scene.background = fogCol;

  const tex = { plaster: T.plaster(), wood: T.wood(), slate: T.slate(), grass: T.grass() };
  const walls = [], stone = [], furn = [], metal = [], bulbs = [], dark = [];

  // ---- walls
  const rc = (col, row) => ROOM_WALL[ROOM_CELLS.findIndex(([c, r]) => c === col && r === row)];
  const e = WT / 2;
  // front exterior z=0 (normal +z = outside)
  wall(walls, -e, 0, 10, 0, [{ at: WINDOW.x, w: WINDOW.w, y0: WINDOW.y0, h: WINDOW.h }], EXT, rc(0, 0));
  wall(walls, 10, 0, 20, 0, [{ at: 15, w: 2.2, y0: 0.9, h: 2.0 }], EXT, rc(1, 0));
  wall(walls, 20, 0, 34 + e, 0, [{ at: 23.6, w: 1.5, y0: 0.7, h: 2.6 }, { at: 30.4, w: 1.5, y0: 0.7, h: 2.6 }], EXT, rc(2, 0));
  // back exterior z=-18 (normal +z = inside)
  wall(walls, -e, -18, 10, -18, [{ at: 5, w: 4.4, y0: 0, h: 3.0 }], rc(0, 1), EXT);
  wall(walls, 10, -18, 20, -18, [], rc(1, 1), EXT);
  wall(walls, 20, -18, 34 + e, -18, [], rc(2, 1), EXT);
  // left exterior x=0, a->b along -z: normal +x = inside
  wall(walls, 0, 0, 0, -9, [{ at: -4.5, w: 1.4, y0: 0.9, h: 2.1 }], rc(0, 0), EXT);
  wall(walls, 0, -9, 0, -18, [], rc(0, 1), EXT);
  // right exterior x=34: normal +x = outside
  wall(walls, 34, 0, 34, -9, [], EXT, rc(2, 0));
  wall(walls, 34, -9, 34, -18, [], EXT, rc(2, 1));
  // interior z=-9: +z faces the front row
  wall(walls, 0, -9, 10, -9, [], rc(0, 0), rc(0, 1));
  wall(walls, 10, -9, 20, -9, [], rc(1, 0), rc(1, 1));
  wall(walls, 20, -9, 34, -9, [{ at: 31.8, w: 1.5, y0: 0, h: 2.7 }], rc(2, 0), rc(2, 1));
  // interior x=10 and x=20: +x faces the right column
  for (const x of [10, 20]) {
    const ci = x === 10 ? 1 : 2;
    wall(walls, x, 0, x, -9, [{ at: -4.5, w: 1.5, y0: 0, h: 2.7 }], rc(ci, 0), rc(ci - 1, 0));
    wall(walls, x, -9, x, -18, [{ at: -13.5, w: 1.5, y0: 0, h: 2.7 }], rc(ci, 1), rc(ci - 1, 1));
  }
  // skirting + door casings
  for (const d of DOORS) {
    const along = d.d[0] !== 0 ? "x" : "z";
    for (const s of [-1, 1]) {
      if (along === "x") box(furn, 0.32, 2.8, 0.08, d.p[0], 1.4, d.p[1] + s * 0.79, "#efe7da");
      else box(furn, 0.08, 2.8, 0.32, d.p[0] + s * 0.79, 1.4, d.p[1], "#efe7da");
    }
    if (along === "x") box(furn, 0.32, 0.1, 1.66, d.p[0], 2.75, d.p[1], "#efe7da");
    else box(furn, 1.66, 0.1, 0.32, d.p[0], 2.75, d.p[1], "#efe7da");
  }

  // skirting, chair rail and crown, with gaps for doors and windows
  const doorGaps = { "x:10": [[-5.25, -3.75], [-14.25, -12.75]], "x:20": [[-5.25, -3.75], [-14.25, -12.75]], "z:-9": [[31.05, 32.55]], "z:-18": [[2.8, 7.2]] };
  const winGaps = { "z:0": [[3.75, 6.25], [13.85, 16.15], [22.8, 24.4], [29.6, 31.2]], "x:0": [[-5.25, -3.75]] };
  const strip = (axis, fixed, a, b, gaps, y, h, d, color) => {
    const segs = []; let s0 = Math.min(a, b); const s1 = Math.max(a, b);
    for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g1 <= s0 || g0 >= s1) continue; if (g0 > s0) segs.push([s0, g0]); s0 = Math.max(s0, g1); }
    if (s1 > s0) segs.push([s0, s1]);
    for (const [u0, u1] of segs) axis === "x" ? box(furn, u1 - u0, h, d, (u0 + u1) / 2, y, fixed, color) : box(furn, d, h, u1 - u0, fixed, y, (u0 + u1) / 2, color);
  };
  const cx = [0, 10, 20, 34], rz = [0, -9, -18];
  ROOM_CELLS.forEach(([c, r], ri) => {
    const x0 = cx[c], x1 = cx[c + 1], z0 = rz[r], z1 = rz[r + 1], i = 0.12;
    const walls4 = [["x", z0 - i, x0 + i, x1 - i, `z:${z0}`, -1], ["x", z1 + i, x0 + i, x1 - i, `z:${z1}`, 1], ["z", x0 + i, z1 + i, z0 - i, `x:${x0}`, 1], ["z", x1 - i, z1 + i, z0 - i, `x:${x1}`, -1]];
    for (const [ax, f, a, b, key, sg] of walls4) {
      const dg = doorGaps[key] || [], wg = winGaps[key] || [];
      strip(ax, f + sg * 0.012, a, b, dg, 0.08, 0.16, 0.024, "#2e221b");
      if (ri !== 2 && ri !== 4) strip(ax, f + sg * 0.015, a, b, [...dg, ...wg], 0.94, 0.05, 0.03, "#efe7da");
      strip(ax, f + sg * 0.03, a, b, [], H - 0.07, 0.12, 0.06, "#efe7da");
    }
  });

  const wallMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex.plaster, roughness: 0.92 });
  const wallMesh = new THREE.Mesh(mergeGeometries(walls), wallMat);
  scene.add(wallMesh);

  // ---- floor + ceiling + plinth
  tex.wood.repeat.set(34 / 5, 18 / 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.55, color: "#c9a888" }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(17, 0, -9); scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), new THREE.MeshStandardMaterial({ color: "#efe8dc", roughness: 1 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(17, H - 0.02, -9); scene.add(ceil);
  box(stone, 35.4, 0.6, 19.4, 17, -0.32, -9, "#3a3632");
  for (let i = 0; i < 3; i++) box(stone, 2.2 + i * 0.5, 0.2, 0.5, 8.3, -0.1 - i * 0.2, 0.95 + i * 0.5, "#4a4540");
  // ceiling beams in foyer and library
  for (const [x0, x1, z0, z1] of [[0, 10, 0, -9], [20, 34, -9, -18]]) for (let z = z0 - 1.5; z > z1; z -= 2) box(furn, x1 - x0, 0.22, 0.18, (x0 + x1) / 2, H - 0.11, z, "#6b4a33");

  // ---- roof (gable along x)
  const rs = new THREE.Shape();
  rs.moveTo(-0.9, H + 0.03); rs.lineTo(18.9, H + 0.03); rs.lineTo(9, H + 3.8); rs.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(rs, { depth: 35.6, bevelEnabled: false });
  roofGeo.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.8, 0, 0).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)));
  {
    const uv = roofGeo.attributes.uv, pos = roofGeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) * 0.25, (pos.getY(i) + pos.getZ(i)) * 0.25);
  }
  const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ map: tex.slate, roughness: 0.8, color: "#8f8a93", emissive: "#3a3350", emissiveMap: tex.slate, emissiveIntensity: 0.55 }));
  scene.add(roof);
  box(dark, 1.2, 3.2, 1.2, 26, H + 2.6, -5.5, "#2b2724");
  box(furn, 36, 0.16, 0.12, 17, H + 0.06, 0.95, "#4a3c33"); // fascia
  // eaves glow strip
  box(furn, 34.6, 0.02, 0.8, 17, H + 0.015, 0.52, "#7a5a40"); // soffit
  const washTex = T.wash();
  const washMat = new THREE.MeshBasicMaterial({ map: washTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.25, 0.95, 0.68), fog: false });
  const washGeos = [];
  for (const x of [1.7, 11.0, 19.0, 27.0, 33.0]) {
    const g = new THREE.PlaneGeometry(2.6, 3.6); g.applyMatrix4(mat(x, H - 1.8, 0.14)); washGeos.push(g);
    cyl(dark, 0.07, 0.07, 0.03, x, H - 0.0, 0.42, "#141212", 12); sph(bulbs, 0.05, x, H - 0.03, 0.42, "#fff", 1, 0.4, 1);
  }
  scene.add(new THREE.Mesh(mergeGeometries(washGeos), washMat));

  // ---- window frames (non-fly windows get mullions)
  const frame = (x, z, w, y0, h, side) => {
    const t = 0.06, depth = WT + 0.04;
    if (side === "z") {
      box(dark, w + t * 2, t, depth, x, y0 - t / 2, z, "#141212"); box(dark, w + t * 2, t, depth, x, y0 + h + t / 2, z, "#141212");
      box(dark, t, h, depth, x - w / 2 - t / 2, y0 + h / 2, z, "#141212"); box(dark, t, h, depth, x + w / 2 + t / 2, y0 + h / 2, z, "#141212");
    } else {
      box(dark, depth, t, w + t * 2, x, y0 - t / 2, z, "#141212"); box(dark, depth, t, w + t * 2, x, y0 + h + t / 2, z, "#141212");
      box(dark, depth, h, t, x, y0 + h / 2, z - w / 2 - t / 2, "#141212"); box(dark, depth, h, t, x, y0 + h / 2, z + w / 2 + t / 2, "#141212");
    }
  };
  frame(WINDOW.x, 0, WINDOW.w, WINDOW.y0, WINDOW.h, "z");
  frame(15, 0, 2.2, 0.9, 2.0, "z"); box(dark, 0.04, 2.0, 0.05, 15, 1.9, 0.0, "#141212"); box(dark, 2.2, 0.04, 0.05, 15, 1.9, 0, "#141212");
  for (const x of [23.6, 30.4]) { frame(x, 0, 1.5, 0.7, 2.6, "z"); box(dark, 1.5, 0.04, 0.05, x, 1.6, 0, "#141212"); }
  frame(0, -4.5, 1.4, 0.9, 2.1, "x");
  frame(5, -18, 4.4, 0, 3.0, "z"); for (const x of [3.9, 6.1]) box(dark, 0.05, 3.0, 0.05, x, 1.5, -18, "#141212"); box(dark, 4.4, 0.05, 0.05, 5, 2.3, -18, "#141212");
  // window sills
  box(stone, 2.8, 0.08, 0.5, WINDOW.x, WINDOW.y0 - 0.04, 0.1, "#55504a");
  box(stone, 2.6, 0.08, 0.45, 15, 0.86, 0.1, "#55504a");

  // glass on the static windows
  const glassMat = new THREE.MeshStandardMaterial({ color: "#a9bcd6", roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.16, depthWrite: false });
  const glassGeos = [];
  const pane = (w, h, x, y, z, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); g.applyMatrix4(mat(x, y, z, ry)); glassGeos.push(g); };
  pane(2.2, 2.0, 15, 1.9, 0.02); pane(1.5, 2.6, 23.6, 2.0, 0.02); pane(1.5, 2.6, 30.4, 2.0, 0.02);
  pane(1.4, 2.1, 0.02, 1.95, -4.5, Math.PI / 2); pane(4.4, 3.0, 5, 1.5, -18.02);
  scene.add(new THREE.Mesh(mergeGeometries(glassGeos), glassMat));

  // fly-through casement sashes
  const sashes = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(WINDOW.x + s * WINDOW.w / 2, WINDOW.y0, 0.13);
    const sw = WINDOW.w / 2, sh = WINDOW.h, t = 0.055, parts = [];
    const ox = -s * sw / 2;
    box(parts, sw, t, 0.05, ox, t / 2, 0, "#141212"); box(parts, sw, t, 0.05, ox, sh - t / 2, 0, "#141212");
    box(parts, t, sh, 0.05, ox - sw / 2 + t / 2, sh / 2, 0, "#141212"); box(parts, t, sh, 0.05, ox + sw / 2 - t / 2, sh / 2, 0, "#141212");
    box(parts, sw, 0.035, 0.04, ox, sh * 0.62, 0, "#141212");
    const fm = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.4 }));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(sw - t, sh - t), glassMat);
    gl.position.set(ox, sh / 2, 0);
    hinge.add(fm, gl); scene.add(hinge);
    sashes.push({ hinge, s });
  }

  // ---- front door, wall lamp
  box(furn, 1.3, 2.5, 0.1, 8.3, 1.25, 0.14, "#5a3a26");
  for (let i = 0; i < 6; i++) box(furn, 0.03, 2.4, 0.02, 7.75 + i * 0.22, 1.25, 0.2, "#3f2819");
  box(metal, 0.04, 0.5, 0.06, 8.8, 1.15, 0.24, "#c9a46a");
  box(dark, 2.1, 0.08, 0.9, 8.3, 2.7, 0.45, "#141212");
  box(dark, 0.14, 0.34, 0.14, 9.3, 2.1, 0.2, "#141212");
  sph(bulbs, 0.07, 9.3, 2.05, 0.3, "#ffffff");

  // ---------------------------------------------------------------- rooms
  const art = []; // textured meshes

  const plane = (w, h, x, y, z, ry, material, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0, "YXZ"); scene.add(m); art.push(m); return m;
  };
  const artMat = (map, glow = 0.25) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: new THREE.Color(glow, glow, glow), roughness: 0.75 });
  const rugMat = (k) => new THREE.MeshStandardMaterial({ map: T.rug(k), roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });

  const pendant = (x, z, y = 3.0) => {
    cyl(dark, 0.008, 0.008, H - y, x, (H + y) / 2 + 0.15, z, "#111", 4);
    push(metal, new THREE.ConeGeometry(0.36, 0.34, 28, 1, true), "#b88b4a", mat(x, y + 0.17, z));
    sph(bulbs, 0.09, x, y + 0.02, z, "#fff");
  };
  const plant = (x, z, s = 1) => {
    cyl(furn, 0.22 * s, 0.17 * s, 0.5 * s, x, 0.25 * s, z, "#c8b9a6");
    const r = Math.sin(x * 12.9 + z * 78.2) * 43758.5;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + r, h = (0.6 + (i % 3) * 0.3) * s, d = 0.18 * s;
      push(furn, new THREE.SphereGeometry(0.16 * s, 8, 6), i % 2 ? "#2f4a2c" : "#3f6136", mat(x + Math.cos(a) * d, 0.5 * s + h, z + Math.sin(a) * d, a, 0.6, 0.0).multiply(new THREE.Matrix4().makeScale(0.55, 1.9, 0.3)));
      cyl(furn, 0.01, 0.01, h, x + Math.cos(a) * d * 0.5, 0.5 * s + h / 2, z + Math.sin(a) * d * 0.5, "#2b3a22", 4);
    }
  };
  const chair = (x, z, ry, col) => {
    const m = mat(x, 0, z, ry);
    const add = (w, h, d, px, py, pz, c) => push(furn, BOX, c, m.clone().multiply(mat(px, py, pz)).multiply(new THREE.Matrix4().makeScale(w, h, d)));
    add(0.5, 0.05, 0.5, 0, 0.46, 0, col); add(0.5, 0.55, 0.05, 0, 0.75, -0.23, col);
    for (const [a, b] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) add(0.04, 0.46, 0.04, a, 0.23, b, "#2a1b12");
  };
  const armchair = (x, z, ry, col) => {
    const m = mat(x, 0, z, ry);
    const add = (w, h, d, px, py, pz, c) => push(furn, BOX, c, m.clone().multiply(mat(px, py, pz)).multiply(new THREE.Matrix4().makeScale(w, h, d)));
    add(0.9, 0.22, 0.8, 0, 0.32, 0, col); add(0.9, 0.7, 0.18, 0, 0.66, -0.36, col);
    add(0.16, 0.42, 0.8, -0.45, 0.5, 0, col); add(0.16, 0.42, 0.8, 0.45, 0.5, 0, col);
    add(0.7, 0.1, 0.62, 0, 0.47, 0.05, new THREE.Color(col).multiplyScalar(1.15));
    for (const [a, b] of [[-0.38, -0.32], [0.38, -0.32], [-0.38, 0.32], [0.38, 0.32]]) add(0.05, 0.2, 0.05, a, 0.1, b, "#2a1b12");
  };
  const floorLamp = (x, z) => {
    cyl(metal, 0.16, 0.18, 0.03, x, 0.015, z, "#b88b4a"); cyl(metal, 0.015, 0.015, 1.5, x, 0.77, z, "#b88b4a", 6);
    push(furn, new THREE.CylinderGeometry(0.2, 0.28, 0.32, 24, 1, true), "#efe2c6", mat(x, 1.6, z));
    sph(bulbs, 0.06, x, 1.52, z, "#fff");
  };
  const books = [];
  const shelf = (x0, x1, z, rows, h0, face = 1, axis = "x") => {
    // carcass
    const len = x1 - x0, mid = (x0 + x1) / 2, depth = 0.36, top = h0 + rows * 0.62;
    const B = (w, h, d, px, py) => axis === "x" ? box(furn, w, h, d, px, py, z + face * depth / 2, "#4a3020") : box(furn, d, h, w, z + face * depth / 2, py, px, "#4a3020");
    B(len, 0.05, depth, mid, top);
    for (let r = 0; r <= rows; r++) B(len, 0.04, depth, mid, h0 + r * 0.62);
    for (let s = 0; s <= Math.round(len / 1.4); s++) B(0.05, top, depth, x0 + (len * s) / Math.round(len / 1.4), top / 2);
    // books
    let seed = Math.abs(x0 * 13 + z * 7) + 1;
    const rr = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < rows; r++) {
      let p = x0 + 0.06;
      while (p < x1 - 0.12) {
        if (rr() < 0.06) { p += 0.2 + rr() * 0.3; continue; }
        const w = 0.035 + rr() * 0.05, h = 0.36 + rr() * 0.18, d = 0.22 + rr() * 0.08;
        const y = h0 + r * 0.62 + 0.02 + h / 2, tilt = rr() < 0.05 ? 0.2 : 0;
        books.push({ axis, x: p + w / 2, y, z: z + face * (depth - d / 2 - 0.02), w, h, d, tilt, c: rr() });
        p += w + 0.004;
      }
    }
  };

  // --- 0 foyer (x 0..10, z 0..-9)
  const mono = artMat(T.monogram(person), 0.28);
  box(furn, 2.0, 2.56, 0.08, 5.6, 2.1, -8.84, "#1a1412");
  box(metal, 1.86, 2.42, 0.04, 5.6, 2.1, -8.8, "#b88b4a");
  plane(1.66, 2.16, 5.6, 2.1, -8.77, 0, mono);
  box(furn, 2.3, 0.06, 0.46, 5.6, 0.84, -8.6, "#3b281c");
  for (const dx of [-1.05, 1.05]) box(furn, 0.06, 0.82, 0.4, 5.6 + dx, 0.41, -8.6, "#3b281c");
  cyl(furn, 0.12, 0.09, 0.34, 4.9, 1.04, -8.62, "#e6dccb", 20);
  for (let i = 0; i < 5; i++) cyl(dark, 0.008, 0.008, 0.9, 4.9 + (i - 2) * 0.06, 1.55, -8.62, "#2a1d14", 4, 0, (i - 2) * 0.16);
  sph(metal, 0.16, 6.5, 0.95, -8.6, "#b88b4a", 1, 0.45, 1);
  pendant(5, -4.5, 2.7);
  plant(9.1, -8.2, 1.1); plant(0.8, -8.2, 0.9);
  box(furn, 0.5, 0.06, 2.2, 0.55, 0.46, -6.6, "#5a3a26");
  for (const dz of [-0.95, 0.95]) box(furn, 0.42, 0.44, 0.06, 0.55, 0.22, -6.6 + dz, "#3b281c");
  plane(3.6, 5.2, 5, 0.012, -4.6, 0, rugMat("foyer"), -Math.PI / 2);

  // --- 1 study (x 10..20)
  const board = artMat(T.blackboard(strengths), 0.2);
  box(furn, 2.95, 1.86, 0.08, 15.2, 2.45, -8.84, "#4a3020");
  plane(2.8, 1.75, 15.2, 2.45, -8.78, 0, board);
  box(furn, 2.6, 0.06, 0.95, 15.2, 0.76, -8.2, "#6b4a33");
  for (const dx of [-1.2, 1.2]) for (const dz of [-0.38, 0.38]) box(furn, 0.05, 0.74, 0.05, 15.2 + dx, 0.37, -8.2 + dz, "#2a1b12");
  box(furn, 0.7, 0.4, 0.8, 16.1, 0.55, -8.2, "#5a3d2a");
  chair(15.0, -7.4, Math.PI, "#6b2732");
  // desk lamp
  cyl(metal, 0.1, 0.12, 0.03, 14.2, 0.8, -8.35, "#b88b4a"); cyl(metal, 0.012, 0.012, 0.5, 14.2, 1.04, -8.35, "#b88b4a", 6, 0, 0.3);
  push(metal, new THREE.ConeGeometry(0.13, 0.2, 20, 1, true), "#1f3a2f", mat(14.12, 1.28, -8.3, 0, 0, 0.9));
  sph(bulbs, 0.05, 14.06, 1.22, -8.3, "#fff");
  // papers + laptop
  box(furn, 0.36, 0.01, 0.26, 15.5, 0.795, -8.0, "#f1ebdf", 0.2); box(furn, 0.3, 0.01, 0.22, 15.6, 0.8, -7.95, "#e6ddd0", -0.1);
  box(dark, 0.5, 0.02, 0.34, 15.0, 0.8, -8.1, "#2b2b30"); box(dark, 0.5, 0.32, 0.02, 15.0, 0.96, -8.27, "#2b2b30", 0, -0.2);
  shelf(10.4, 12.6, -9, 5, 0.12, 1);
  // globe
  cyl(metal, 0.18, 0.2, 0.04, 19.0, 0.02, -7.9, "#3b281c"); cyl(metal, 0.02, 0.02, 0.8, 19.0, 0.42, -7.9, "#b88b4a", 6);
  sph(furn, 0.28, 19.0, 1.08, -7.9, "#3d6b7a"); push(metal, new THREE.TorusGeometry(0.31, 0.012, 6, 40), "#b88b4a", mat(19.0, 1.08, -7.9, 0.4, 0, 0.4));
  armchair(18.4, -3.2, -2.2, "#24384a"); floorLamp(19.3, -2.2);
  pendant(15.2, -4.5, 3.1);
  plane(3.4, 4.6, 15.2, 0.012, -5.2, 0, rugMat("study"), -Math.PI / 2);

  // --- 2 gallery (x 20..34)
  const frames = [];
  const fw = 1.46, fh = 1.1;
  projects.forEach((p, i) => {
    const col = i % 5, row = i < 5 ? 0 : 1;
    const x = 21.9 + (row ? col + 1 : col) * 1.92, y = row ? 1.38 : 2.82, z = -8.88;
    box(furn, fw + 0.1, fh + 0.1, 0.06, x, y, z - 0.02, "#141212");
    box(furn, fw - 0.06, fh - 0.06, 0.02, x, y, z + 0.015, "#f2ede4");
    const m = plane(fw - 0.24, (fw - 0.24) * 0.75, x, y, z + 0.03, 0, artMat(T.poster(p, i), 0.32));
    box(furn, 0.22, 0.06, 0.01, x - fw / 2 + 0.14, y - fh / 2 - 0.1, z + 0.01, "#f2ede4");
    frames.push({ x, y, z: z + 0.03, mesh: m });
  });
  {
    const wm = new THREE.MeshBasicMaterial({ map: T.wash(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.55, 0.45, 0.34) });
    const gs = [];
    for (let i = 0; i < 5; i++) { const g = new THREE.PlaneGeometry(1.9, 3.2); g.applyMatrix4(mat(21.9 + i * 1.92, H - 1.75, -8.865)); gs.push(g); }
    scene.add(new THREE.Mesh(mergeGeometries(gs), wm));
  }
  // track lights
  box(dark, 11, 0.04, 0.06, 26, H - 0.3, -7.0, "#141212");
  for (let i = 0; i < 5; i++) {
    const x = 21.9 + i * 1.92;
    cyl(dark, 0.006, 0.006, 0.3, x, H - 0.15, -7.0, "#111", 4);
    push(dark, new THREE.CylinderGeometry(0.06, 0.08, 0.24, 12), "#141212", mat(x, H - 0.4, -7.1, 0, -0.7));
    sph(bulbs, 0.05, x, H - 0.48, -7.2, "#fff");
  }
  box(furn, 2.6, 0.08, 0.62, 26.4, 0.46, -4.6, "#3b281c");
  for (const dx of [-1.1, 1.1]) box(furn, 0.08, 0.44, 0.5, 26.4 + dx, 0.22, -4.6, "#1a1412");
  box(furn, 0.7, 1.1, 0.7, 32.6, 0.55, -2.2, "#efe9df");
  push(metal, new THREE.TorusKnotGeometry(0.22, 0.07, 120, 14), "#c9a46a", mat(32.6, 1.42, -2.2, 0.6));
  box(furn, 0.7, 1.1, 0.7, 21.2, 0.55, -2.0, "#efe9df");
  sph(metal, 0.26, 21.2, 1.36, -2.0, "#d8d2c8", 1, 1.2, 1, 24);

  // --- 3 library (x 20..34, z -9..-18)
  shelf(20.4, 33.6, -18, 6, 0.1, 1);
  shelf(-17.6, -9.6, 34, 6, 0.1, -1, "z");
  // ladder
  for (const dx of [-0.22, 0.22]) box(furn, 0.05, 3.9, 0.06, 29.5 + dx, 1.95, -17.35, "#5a3a26", 0, 0.12);
  for (let i = 0; i < 11; i++) box(furn, 0.44, 0.03, 0.04, 29.5, 0.25 + i * 0.34, -17.38 + i * 0.041 - 0.2, "#5a3a26");
  // lectern + open book
  box(furn, 0.12, 1.0, 0.12, 26.5, 0.5, -14.2, "#3b281c");
  box(furn, 0.6, 0.04, 0.6, 26.5, 0.02, -14.2, "#3b281c");
  box(furn, 0.8, 0.04, 0.56, 26.5, 1.06, -14.2, "#3b281c", 0, 0.35);
  const featured = writing.find((w) => w.live && w.where === "Medium") || writing[0];
  { const bm = artMat(T.openBook(featured), 0.0); bm.color.setScalar(0.55); plane(0.72, 0.45, 26.5, 1.1, -14.17, 0, bm, -Math.PI / 2 + 0.35); }
  armchair(22.9, -15.6, 0.7, "#3c4a2f"); floorLamp(21.4, -16.8);
  box(furn, 0.6, 0.5, 0.6, 24.2, 0.25, -16.7, "#4a3020");
  for (let i = 0; i < 4; i++) box(furn, 0.32 - i * 0.02, 0.05, 0.24, 24.2, 0.53 + i * 0.05, -16.7, ["#6b2732", "#24384a", "#d8c9a6", "#3c4a2f"][i], i * 0.3);
  pendant(27, -13.5, 2.9);
  plane(4.2, 3.0, 26.2, 0.012, -13.3, 0, rugMat("library"), -Math.PI / 2);

  // --- 4 hall (x 10..20, z -9..-18)
  const plq = new THREE.MeshStandardMaterial({ map: T.plaques(timeline), emissive: new THREE.Color(0.18, 0.18, 0.18), roughness: 0.6 });
  plq.emissiveMap = plq.map;
  const pg = [];
  timeline.forEach((t, i) => {
    const x = 11.8 + i * 1.6;
    const g = new THREE.PlaneGeometry(1.2, 1.53);
    const uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / timeline.length);
    g.applyMatrix4(mat(x, 2.05, -17.82)); pg.push(g);
    box(metal, 1.3, 1.63, 0.05, x, 2.05, -17.87, "#9a7440");
    box(dark, 0.4, 0.03, 0.08, x, 3.02, -17.8, "#141212"); sph(bulbs, 0.035, x, 2.99, -17.74, "#fff", 4, 0.5, 1);
    cyl(metal, 0.07, 0.07, 0.02, x, 0.95, -17.86, "#c9a46a", 20, Math.PI / 2);
  });
  const plaqueMesh = new THREE.Mesh(mergeGeometries(pg), plq); scene.add(plaqueMesh);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.4, 0.8) }));
  rail.position.set(15, 0.95, -17.84); rail.scale.x = 0.95; scene.add(rail);
  plant(10.8, -17.2, 1.2); plant(19.2, -17.2, 1.1);
  box(furn, 2.4, 0.07, 0.5, 15, 0.44, -15.9, "#6b4a33");
  for (const dx of [-1.0, 1.0]) box(furn, 0.07, 0.42, 0.42, 15 + dx, 0.21, -15.9, "#2a1b12");
  plane(1.5, 8.4, 15, 0.012, -13.5, Math.PI / 2, rugMat("hall"), -Math.PI / 2);
  pendant(15, -13.5, 3.0);

  // --- 5 porch (x 0..10, z -9..-18)
  const neonMat = new THREE.MeshBasicMaterial({ map: T.neon("come over"), transparent: true, depthWrite: false, color: new THREE.Color(1.8, 1.6, 1.5), blending: THREE.AdditiveBlending, fog: false });
  plane(2.1, 0.62, 5, 3.55, -17.84, 0, neonMat);
  armchair(6.7, -15.7, -0.45, "#2d2b45");
  armchair(3.3, -15.7, 0.45, "#6b2732");
  cyl(furn, 0.36, 0.36, 0.04, 5.0, 0.6, -14.4, "#3b281c", 28); cyl(furn, 0.04, 0.04, 0.58, 5.0, 0.3, -14.4, "#2a1b12", 8); cyl(furn, 0.22, 0.22, 0.02, 5.0, 0.01, -14.4, "#2a1b12", 20);
  box(furn, 0.3, 0.008, 0.2, 5.05, 0.625, -14.35, "#f4eee3", 0.3); box(furn, 0.3, 0.004, 0.2, 4.95, 0.632, -14.45, "#e9dccb", -0.25);
  cyl(furn, 0.05, 0.04, 0.12, 4.82, 0.68, -14.25, "#efe2c6");
  // lantern
  box(dark, 0.3, 0.02, 0.3, 8.6, 0.01, -16.9, "#141212"); box(dark, 0.3, 0.02, 0.3, 8.6, 0.56, -16.9, "#141212");
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(dark, 0.02, 0.56, 0.02, 8.6 + a * 0.14, 0.28, -16.9 + b * 0.14, "#141212");
  sph(bulbs, 0.07, 8.6, 0.24, -16.9, "#fff", 1, 1.3, 1);
  plant(1.0, -17.2, 1.3); plant(9.0, -9.8, 0.9);
  pendant(5, -13.5, 3.0);
  plane(3.4, 4.0, 5, 0.012, -14.0, Math.PI / 2, rugMat("porch"), -Math.PI / 2);
  // deck outside the glass doors
  box(stone, 8, 0.1, 4, 5, -0.05, -20.2, "#4a3a2c");
  for (let i = 0; i < 12; i++) box(stone, 8, 0.012, 0.02, 5, 0.006, -18.4 - i * 0.33, "#2d241b");

  // ---------------------------------------------------------------- garden
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ map: tex.grass, roughness: 1, color: "#7c8a80" }));
  tex.grass.repeat.set(80, 80);
  ground.rotation.x = -Math.PI / 2; ground.position.set(17, -0.6, -9); scene.add(ground);
  for (let i = 0; i < 9; i++) box(stone, 0.9, 0.06, 0.6, 8.3 + Math.sin(i * 1.3) * 0.3, -0.57, 3 + i * 1.3, "#56504a", i * 0.2);
  const trees = [[40, 2, 1.5], [43, -10, 1.8], [38, -22, 1.3], [14, -44, 2.4], [28, -40, 1.9], [48, 9, 1.4], [36, -52, 2.4]];
  for (const [x, z, s] of trees) {
    cyl(furn, 0.12 * s, 0.18 * s, 2.2 * s, x, -0.6 + 1.1 * s, z, "#1c1613", 7);
    const cypress = (x * 7 + z) % 3 > 1;
    if (cypress) push(furn, new THREE.IcosahedronGeometry(1, 1), "#16231c", mat(x, -0.6 + 3.4 * s, z).multiply(new THREE.Matrix4().makeScale(0.9 * s, 2.6 * s, 0.9 * s)));
    else for (let k = 0; k < 4; k++) push(furn, new THREE.IcosahedronGeometry(1, 1), k % 2 ? "#1b2b21" : "#142019", mat(x + Math.sin(k * 2.1) * 0.8 * s, -0.6 + (2.6 + k * 0.4) * s, z + Math.cos(k * 2.1) * 0.8 * s).multiply(new THREE.Matrix4().makeScale(1.3 * s, 1.1 * s, 1.3 * s)));
  }
  for (let i = 0; i < 26; i++) { const x = -3 + i * 1.6; if (x > 6.6 && x < 10.2) continue; sph(furn, 0.55, x, -0.45, 2.4 + Math.sin(i) * 0.15, i % 2 ? "#1d2c22" : "#223327", 1.1, 0.8, 1, 8); }
  for (const [x, z] of [[6.6, 6], [10, 6], [6.6, 11], [10, 11]]) { cyl(dark, 0.07, 0.08, 0.7, x, -0.25, z, "#141212", 8); sph(bulbs, 0.06, x, 0.12, z, "#fff"); }

  // ---------------------------------------------------------------- merged meshes
  const furnMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
  scene.add(new THREE.Mesh(mergeGeometries(furn), furnMat));
  scene.add(new THREE.Mesh(mergeGeometries(stone), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
  scene.add(new THREE.Mesh(mergeGeometries(dark), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.5 })));
  scene.add(new THREE.Mesh(mergeGeometries(metal), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 })));
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 2.9, 1.8), fog: false });
  scene.add(new THREE.Mesh(mergeGeometries(bulbs), bulbMat));

  // books (one instanced draw)
  const bookCols = ["#6b2732", "#24384a", "#3c4a2f", "#b88b4a", "#d8c9a6", "#2d2b45", "#8a3b22", "#1e2a25", "#c9b29a", "#4a3020", "#5d6f7a", "#9c4a3a"].map(C);
  const bk = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), books.length);
  books.forEach((b, i) => {
    const m = b.axis === "x" ? mat(b.x, b.y, b.z, 0, 0, b.tilt).multiply(new THREE.Matrix4().makeScale(b.w, b.h, b.d)) : mat(b.z, b.y, b.x, 0, b.tilt, 0).multiply(new THREE.Matrix4().makeScale(b.d, b.h, b.w));
    bk.setMatrixAt(i, m); bk.setColorAt(i, bookCols[Math.floor(b.c * bookCols.length)]);
  });
  scene.add(bk);

  // ---------------------------------------------------------------- sky, stars, moon
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP;
      void main(){
        float y = vP.y;
        vec3 top = vec3(0.035,0.03,0.08), mid = vec3(0.16,0.11,0.26), hor = vec3(0.86,0.45,0.32), low = vec3(0.165,0.13,0.21);
        vec3 c = mix(mid, top, smoothstep(0.08, 0.6, y));
        c = mix(hor, c, smoothstep(-0.02, 0.16, y));
        c = mix(low, c, smoothstep(-0.08, -0.01, y));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.position.set(17, 0, -9); scene.add(sky);
  const nStars = mobile ? 500 : 1100, sp = new Float32Array(nStars * 3), ss = new Float32Array(nStars);
  for (let i = 0; i < nStars; i++) {
    const u = Math.random() * Math.PI * 2, v = 0.12 + Math.pow(Math.random(), 0.7) * 0.86;
    const r = 180, cy = Math.sqrt(1 - v * v);
    sp[i * 3] = 17 + Math.cos(u) * cy * r; sp[i * 3 + 1] = v * r; sp[i * 3 + 2] = -9 + Math.sin(u) * cy * r; ss[i] = Math.random();
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("seed", new THREE.BufferAttribute(ss, 1));
  const starMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `attribute float seed; uniform float uTime; uniform float uPx; varying float vA;
      void main(){ vA = (0.45 + 0.55 * sin(uTime * (0.6 + seed * 1.8) + seed * 40.0)) * (0.35 + seed * 0.65);
        gl_PointSize = (1.0 + seed * 1.8) * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0,0.95,0.88) * vA * smoothstep(0.5,0.0,d), 1.0); }`,
  });
  scene.add(new THREE.Points(sg, starMat));
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.moon(), fog: false, depthWrite: false, transparent: true }));
  moon.position.set(-62, 42, -170); moon.scale.setScalar(16); scene.add(moon);

  // dust motes in the light
  const nM = mobile ? 160 : 380, mp = new Float32Array(nM * 3);
  for (let i = 0; i < nM; i++) { mp[i * 3] = Math.random() * 34; mp[i * 3 + 1] = 0.3 + Math.random() * 3.6; mp[i * 3 + 2] = -Math.random() * 18; }
  const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
  const moteMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `uniform float uTime; uniform float uPx; varying float vA;
      void main(){ vec3 p = position; float s = fract(sin(dot(p.xz, vec2(12.9,78.2))) * 43758.5);
        p.y += sin(uTime * 0.2 + s * 30.0) * 0.25; p.x += sin(uTime * 0.13 + s * 11.0) * 0.3; p.z += cos(uTime * 0.11 + s * 7.0) * 0.3;
        vec4 mv = modelViewMatrix * vec4(p,1.0); vA = 0.5 + 0.5 * sin(uTime * 0.7 + s * 20.0);
        gl_PointSize = uPx * 22.0 / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0,0.85,0.6) * 0.32 * vA * smoothstep(0.5,0.1,d), 1.0); }`,
  });
  scene.add(new THREE.Points(mg, moteMat));

  // ---------------------------------------------------------------- lights
  scene.add(new THREE.HemisphereLight("#8f86c4", "#2a1e16", 0.55));
  const moonLight = new THREE.DirectionalLight("#a9b6ff", 0.7); moonLight.position.set(-30, 40, 20); scene.add(moonLight);
  const roomLights = [];
  const lp = [[5, 2.6, -4.6], [15.2, 2.8, -5.0], [26.6, 2.9, -4.4], [26.5, 2.8, -13.2], [15, 2.8, -13.8], [5, 2.8, -13.6]];
  const li = [22, 20, 17, 22, 20, 16];
  lp.forEach((p, i) => { const l = new THREE.PointLight("#ffc48a", li[i], 13, 1.7); l.position.set(...p); scene.add(l); roomLights.push(l); });
  const doorLight = new THREE.PointLight("#ffb46b", 8, 9, 1.6); doorLight.position.set(9.3, 2.2, 1.0); scene.add(doorLight);
  const deskLight = new THREE.PointLight("#ffd2a0", 3, 3, 2); deskLight.position.set(14.0, 1.15, -8.2); scene.add(deskLight);
  const neonLight = new THREE.PointLight("#ff9a78", 4, 5, 2); neonLight.position.set(5, 3.4, -17.2); scene.add(neonLight);

  return {
    scene, sashes, frames, starMat, moteMat, roomLights,
    update(t) {
      starMat.uniforms.uTime.value = t; moteMat.uniforms.uTime.value = t;
      neonLight.intensity = 4 + Math.sin(t * 9) * 0.15 + (Math.sin(t * 1.3) > 0.985 ? -2 : 0);
    },
  };
}
