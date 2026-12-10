// Procedural rigged hand: an SDF sculpt (smooth-blended palm, thenar, 5 digits, nails),
// polygonised with surface nets, then skinned to a 20-bone skeleton.
import * as THREE from 'three';

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- rig definition (rest pose, hand-local: fingers +y, palm faces +z) ----------
const FINGERS = [
  { id: 'i', knuckle: [-0.265, 0.93, 0.0], ang: -0.1, len: [0.46, 0.28, 0.225], r: [0.108, 0.098, 0.088, 0.074] },
  { id: 'm', knuckle: [-0.085, 0.97, 0.0], ang: -0.025, len: [0.51, 0.315, 0.25], r: [0.112, 0.101, 0.09, 0.076] },
  { id: 'r', knuckle: [0.098, 0.935, 0.0], ang: 0.06, len: [0.47, 0.295, 0.235], r: [0.105, 0.095, 0.085, 0.072] },
  { id: 'p', knuckle: [0.262, 0.85, 0.0], ang: 0.17, len: [0.37, 0.23, 0.205], r: [0.092, 0.083, 0.075, 0.064] },
];
const THUMB = { id: 't', joints: [[-0.16, 0.16, 0.07], [-0.47, 0.47, 0.2], [-0.645, 0.75, 0.27], [-0.745, 0.99, 0.3]], r: [0.15, 0.122, 0.106, 0.084] };

function buildDigits() {
  const digits = FINGERS.map((f) => {
    const d = new THREE.Vector3(Math.sin(f.ang), Math.cos(f.ang), 0);
    const j = [new THREE.Vector3(...f.knuckle)];
    for (let k = 0; k < 3; k++) j.push(j[k].clone().addScaledVector(d, f.len[k]));
    const base = new THREE.Vector3(f.knuckle[0] * 0.45, 0.16, 0);
    return { id: f.id, joints: j, r: f.r, dir: d, base, thumb: false };
  });
  const tj = THUMB.joints.map((a) => new THREE.Vector3(...a));
  digits.push({ id: 't', joints: tj, r: THUMB.r, dir: tj[3].clone().sub(tj[0]).normalize(), thumb: true });
  return digits;
}

// ---------- SDF ----------
function segDist(px, py, pz, a, b, ra, rb, zs) {
  const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z;
  const qx = px - a.x, qy = py - a.y, qz = pz - a.z;
  const t = clamp((qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  const dx = qx - bx * t, dy = qy - by * t, dz = (qz - bz * t) * zs;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t);
}
function ellip(px, py, pz, cx, cy, cz, rx, ry, rz) {
  const x = (px - cx) / rx, y = (py - cy) / ry, z = (pz - cz) / rz;
  const k0 = Math.sqrt(x * x + y * y + z * z);
  const k1 = Math.sqrt(x * x / (rx * rx) + y * y / (ry * ry) + z * z / (rz * rz));
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}
function roundBox(px, py, pz, cx, cy, cz, hx, hy, hz, r) {
  const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy, qz = Math.abs(pz - cz) - hz;
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0), oz = Math.max(qz, 0);
  return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(qx, qy, qz), 0) - r;
}

function makeSDF(digits) {
  const palm = (x, y, z) => {
    // taper towards the wrist, slight dorsal arch
    const taper = 1 + 0.22 * sstep(0.55, -0.05, y);
    const zz = z + 0.03 * (x * x) * 3.0;
    let d = roundBox(x * taper, y, zz, -0.005, 0.56, 0.0, 0.24, 0.29, 0.0, 0.15);
    d = smin(d, ellip(x * taper, y, zz, 0.0, 0.6, 0.012, 0.41, 0.47, 0.155), 0.12);
    // wrist / forearm stub (flattened)
    const wz = 1.38;
    const w = segDist(x, y, z, { x: 0, y: 0.25, z: 0 }, { x: 0, y: -0.9, z: 0 }, 0.215, 0.235, wz);
    d = smin(d, w, 0.16);
    // hypothenar pad
    d = smin(d, ellip(x, y, z, 0.24, 0.42, 0.055, 0.13, 0.3, 0.085), 0.06);
    // knuckle ridge on the back
    for (let f = 0; f < 4; f++) {
      const k = digits[f].joints[0];
      d = smin(d, ellip(x, y, z, k.x, k.y - 0.02, -0.045, 0.085, 0.075, 0.06), 0.05);
    }
    return d;
  };
  const digit = (f, x, y, z) => {
    const g = digits[f];
    const j = g.joints, r = g.r;
    const zs = g.thumb ? 1.0 : 1.12;
    let d = segDist(x, y, z, j[0], j[1], r[0], r[1], zs);
    d = smin(d, segDist(x, y, z, j[1], j[2], r[1], r[2], zs), 0.03);
    d = smin(d, segDist(x, y, z, j[2], j[3], r[2], r[3], zs), 0.025);
    // fingertip pad toward the palm side
    const tipC = j[3].clone().addScaledVector(g.dir, -r[3] * 1.1);
    if (!g.thumb) {
      d = smin(d, ellip(x, y, z, tipC.x, tipC.y, tipC.z + r[3] * 0.25, r[3] * 0.95, r[3] * 1.5, r[3] * 0.9), 0.02);
      // nail plate on the back
      const nC = j[3].clone().addScaledVector(g.dir, -r[3] * 1.35);
      const nail = ellip(x, y, z, nC.x, nC.y, nC.z - r[3] * 0.82, r[3] * 0.72, r[3] * 1.15, r[3] * 0.28);
      d = smin(d, nail, 0.012);
    } else {
      const nC = j[3].clone().addScaledVector(g.dir, -r[3] * 1.3);
      const n = new THREE.Vector3(0.55, -0.1, -0.83).normalize();
      const nail = ellip(x, y, z, nC.x + n.x * r[3] * 0.8, nC.y + n.y * r[3] * 0.8, nC.z + n.z * r[3] * 0.8, r[3] * 0.75, r[3] * 1.1, r[3] * 0.5);
      d = smin(d, nail, 0.012);
    }
    return d;
  };
  const nailD = (f, x, y, z) => {
    const g = digits[f], j = g.joints, r = g.r;
    if (!g.thumb) {
      const nC = j[3].clone().addScaledVector(g.dir, -r[3] * 1.35);
      return ellip(x, y, z, nC.x, nC.y, nC.z - r[3] * 0.82, r[3] * 0.72, r[3] * 1.15, r[3] * 0.28);
    }
    const nC = j[3].clone().addScaledVector(g.dir, -r[3] * 1.3);
    const n = new THREE.Vector3(0.55, -0.1, -0.83).normalize();
    return ellip(x, y, z, nC.x + n.x * r[3] * 0.8, nC.y + n.y * r[3] * 0.8, nC.z + n.z * r[3] * 0.8, r[3] * 0.75, r[3] * 1.1, r[3] * 0.5);
  };
  const thenar = (x, y, z) => ellip(x, y, z, -0.2, 0.33, 0.075, 0.2, 0.27, 0.12);
  const sdf = (x, y, z) => {
    let d = palm(x, y, z);
    d = smin(d, thenar(x, y, z), 0.09);
    if (y > 0.55) for (let f = 0; f < 4; f++) d = smin(d, digit(f, x, y, z), 0.055);
    if (x < 0.15) d = smin(d, digit(4, x, y, z), 0.085);
    return d;
  };
  return { sdf, palm, digit, thenar, nailD };
}

// ---------- surface nets ----------
function surfaceNets(sdf, min, max, h, onProgress) {
  const nx = Math.ceil((max.x - min.x) / h) + 1, ny = Math.ceil((max.y - min.y) / h) + 1, nz = Math.ceil((max.z - min.z) / h) + 1;
  const F = new Float32Array(nx * ny * nz);
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) {
    const z = min.z + k * h;
    for (let j = 0; j < ny; j++) {
      const y = min.y + j * h;
      for (let i = 0; i < nx; i++) F[id(i, j, k)] = sdf(min.x + i * h, y, z);
    }
  }
  const cx = nx - 1, cy = ny - 1, cz = nz - 1;
  const cell = new Int32Array(cx * cy * cz).fill(-1);
  const cid = (i, j, k) => i + cx * (j + cy * k);
  const pos = [];
  const edges = [];
  for (let c = 0; c < 8; c++) for (let b = 0; b < 3; b++) if (!(c & (1 << b))) edges.push([c, c | (1 << b)]);
  const v = new Float32Array(8);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) {
      const val = F[id(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))];
      v[c] = val; if (val < 0) mask |= 1 << c;
    }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      const ax = a & 1, ay = (a >> 1) & 1, az = (a >> 2) & 1;
      const bx = b & 1, by = (b >> 1) & 1, bz = (b >> 2) & 1;
      sx += ax + (bx - ax) * t; sy += ay + (by - ay) * t; sz += az + (bz - az) * t; n++;
    }
    cell[cid(i, j, k)] = pos.length / 3;
    pos.push(min.x + (i + sx / n) * h, min.y + (j + sy / n) * h, min.z + (k + sz / n) * h);
  }
  const quads = [];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if ((F[id(i, j, k)] < 0) === (F[id(i + 1, j, k)] < 0)) continue;
    quads.push(cell[cid(i, j - 1, k - 1)], cell[cid(i, j, k - 1)], cell[cid(i, j, k)], cell[cid(i, j - 1, k)]);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    if ((F[id(i, j, k)] < 0) === (F[id(i, j + 1, k)] < 0)) continue;
    quads.push(cell[cid(i - 1, j, k - 1)], cell[cid(i, j, k - 1)], cell[cid(i, j, k)], cell[cid(i - 1, j, k)]);
  }
  for (let k = 0; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    if ((F[id(i, j, k)] < 0) === (F[id(i, j, k + 1)] < 0)) continue;
    quads.push(cell[cid(i - 1, j - 1, k)], cell[cid(i, j - 1, k)], cell[cid(i, j, k)], cell[cid(i - 1, j, k)]);
  }
  return { pos: new Float32Array(pos), quads };
}

// ---------- build ----------
export function buildHand({ quality = 1 } = {}) {
  const digits = buildDigits();
  const S = makeSDF(digits);
  const h = quality >= 1 ? 0.0135 : 0.018;
  const { pos, quads } = surfaceNets(S.sdf, { x: -0.92, y: -1.3, z: -0.36 }, { x: 0.58, y: 2.08, z: 0.4 }, h);
  const nv = pos.length / 3;
  const e = 0.0015;
  const grad = (x, y, z, out) => {
    out[0] = S.sdf(x + e, y, z) - S.sdf(x - e, y, z);
    out[1] = S.sdf(x, y + e, z) - S.sdf(x, y - e, z);
    out[2] = S.sdf(x, y, z + e) - S.sdf(x, y, z - e);
    const l = Math.hypot(out[0], out[1], out[2]) || 1;
    out[0] /= l; out[1] /= l; out[2] /= l;
  };
  const g = [0, 0, 0];
  // project onto the true surface (Newton), then normals from the field
  for (let v = 0; v < nv; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    for (let it = 0; it < 3; it++) {
      const d = S.sdf(x, y, z); grad(x, y, z, g);
      const s = clamp(d, -h, h);
      x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
    }
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
  }
  const nor = new Float32Array(nv * 3);
  const ao = new Float32Array(nv);
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    grad(x, y, z, g);
    nor[v * 3] = g[0]; nor[v * 3 + 1] = g[1]; nor[v * 3 + 2] = g[2];
    let occ = 0, w = 1;
    for (let s = 1; s <= 5; s++) {
      const hh = 0.03 * s;
      occ += (hh - S.sdf(x + g[0] * hh, y + g[1] * hh, z + g[2] * hh)) * w; w *= 0.6;
    }
    ao[v] = clamp(1 - occ * 3.2, 0, 1);
  }
  // triangles with orientation fixed against the field normal
  const idx = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  for (let q = 0; q < quads.length; q += 4) {
    const a = quads[q], b = quads[q + 1], c = quads[q + 2], d = quads[q + 3];
    if (a < 0 || b < 0 || c < 0 || d < 0) continue;
    A.fromArray(pos, a * 3); B.fromArray(pos, b * 3); C.fromArray(pos, c * 3);
    N.subVectors(B, A).cross(C.sub(A));
    const flip = N.x * nor[a * 3] + N.y * nor[a * 3 + 1] + N.z * nor[a * 3 + 2] < 0;
    if (!flip) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c);
  }

  // ---------- skeleton ----------
  const bones = [];
  const root = new THREE.Bone(); root.name = 'root'; bones.push(root);
  const worldRest = [new THREE.Matrix4()];
  const frame = (o, y, flexDir) => {
    const Y = y.clone().normalize();
    const X = new THREE.Vector3().crossVectors(Y, flexDir).normalize();
    const Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(o);
  };
  const addBone = (name, parentIdx, m) => {
    const b = new THREE.Bone(); b.name = name;
    const local = new THREE.Matrix4().copy(worldRest[parentIdx]).invert().multiply(m);
    local.decompose(b.position, b.quaternion, b.scale);
    bones[parentIdx].add(b); bones.push(b); worldRest.push(m);
    b.userData.rest = b.quaternion.clone();
    return bones.length - 1;
  };
  const chains = [];
  const zf = new THREE.Vector3(0, 0, 1);
  digits.forEach((dg) => {
    const j = dg.joints;
    if (!dg.thumb) {
      const meta = addBone(dg.id + '0', 0, frame(dg.base, j[0].clone().sub(dg.base), zf));
      const b1 = addBone(dg.id + '1', meta, frame(j[0], j[1].clone().sub(j[0]), zf));
      const b2 = addBone(dg.id + '2', b1, frame(j[1], j[2].clone().sub(j[1]), zf));
      const b3 = addBone(dg.id + '3', b2, frame(j[2], j[3].clone().sub(j[2]), zf));
      chains.push({ dg, bones: [meta, b1, b2, b3], blend: [0.07, 0.045, 0.04] });
    } else {
      const flex = new THREE.Vector3(0.78, -0.12, 0.62).normalize();
      const b1 = addBone('t1', 0, frame(j[0], j[1].clone().sub(j[0]), flex));
      const b2 = addBone('t2', b1, frame(j[1], j[2].clone().sub(j[1]), flex));
      const b3 = addBone('t3', b2, frame(j[2], j[3].clone().sub(j[2]), flex));
      chains.push({ dg, bones: [0, b1, b2, b3], blend: [0.15, 0.07, 0.05] });
    }
  });

  // ---------- skin weights ----------
  const skinIndex = new Uint16Array(nv * 4), skinWeight = new Float32Array(nv * 4);
  const W = new Float32Array(bones.length);
  const U = chains.map((c) => {
    const j = c.dg.joints;
    const d01 = j[1].clone().sub(j[0]).normalize(), d12 = j[2].clone().sub(j[1]).normalize(), d23 = j[3].clone().sub(j[2]).normalize();
    const d0 = c.dg.thumb ? d01 : d01;
    return [d0, d01.clone().add(d12).normalize(), d12.clone().add(d23).normalize()];
  });
  const metaSeg = chains.slice(0, 4).map((c) => [c.dg.base, c.dg.joints[0]]);
  const ds = new Float32Array(6);
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    W.fill(0);
    ds[0] = S.palm(x, y, z);
    for (let f = 0; f < 5; f++) ds[f + 1] = S.digit(f, x, y, z);
    ds[5] = Math.min(ds[5], S.thenar(x, y, z) + 0.03);
    let dmin = Infinity; for (let f = 0; f < 6; f++) dmin = Math.min(dmin, ds[f]);
    let osum = 0; const o = [];
    for (let f = 0; f < 6; f++) { o[f] = Math.exp(-(ds[f] - dmin) / 0.022); osum += o[f]; }
    // palm owner: metacarpals by proximity, root near the wrist
    {
      const op = o[0] / osum;
      const wr = sstep(0.3, -0.1, y);
      let ss = 0; const sw = [];
      for (let f = 0; f < 4; f++) { const [a, b] = metaSeg[f]; sw[f] = Math.exp(-Math.max(segDist(x, y, z, a, b, 0, 0, 1), 0) / 0.07); ss += sw[f]; }
      W[0] += op * wr;
      for (let f = 0; f < 4; f++) W[chains[f].bones[0]] += op * (1 - wr) * sw[f] / ss;
    }
    for (let f = 0; f < 5; f++) {
      const of = o[f + 1] / osum; if (of < 1e-4) continue;
      const c = chains[f], j = c.dg.joints, u = U[f];
      const hk = [0, 1, 2].map((k) => sstep(-c.blend[k], c.blend[k], (x - j[k].x) * u[k].x + (y - j[k].y) * u[k].y + (z - j[k].z) * u[k].z));
      W[c.bones[0]] += of * (1 - hk[0]);
      W[c.bones[1]] += of * hk[0] * (1 - hk[1]);
      W[c.bones[2]] += of * hk[1] * (1 - hk[2]);
      W[c.bones[3]] += of * hk[2];
    }
    // top 4
    const top = [];
    for (let b = 0; b < W.length; b++) if (W[b] > 1e-4) top.push([b, W[b]]);
    top.sort((a, b) => b[1] - a[1]);
    let s = 0; for (let k = 0; k < Math.min(4, top.length); k++) s += top[k][1];
    for (let k = 0; k < 4; k++) {
      if (k < top.length) { skinIndex[v * 4 + k] = top[k][0]; skinWeight[v * 4 + k] = top[k][1] / s; }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
  // nail mask: vertices on the nail plates, for the polish
  const nail = new Float32Array(nv);
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    if (y < 0.7 && x > -0.5) continue;
    let d = 1e9;
    for (let f = 0; f < 5; f++) d = Math.min(d, S.nailD(f, x, y, z));
    nail[v] = sstep(0.02, 0.004, d);
  }
  geo.setAttribute('aNail', new THREE.BufferAttribute(nail, 1));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
  geo.setIndex(idx.length > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.computeBoundingSphere();

  return { geo, bones, chains, digits, root };
}

// ---------- material ----------
export function makeHandMaterial(envMap, ringColor) {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xf2f2f5, metalness: 1.0, roughness: 0.16,
    envMap, envMapIntensity: 1.25,
    iridescence: 0.85, iridescenceIOR: 1.45, iridescenceThicknessRange: [180, 620],
    clearcoat: 0.35, clearcoatRoughness: 0.12,
  });
  m.userData.uniforms = { uRing: { value: new THREE.Color(ringColor) }, uTime: { value: 0 }, uPolish: { value: new THREE.Color(0x9b1b30) }, uPolishOn: { value: 1 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAO;\nattribute float aNail;\nvarying float vAO;\nvarying float vNail;\nvarying float vRestY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAO = aAO; vNail = aNail; vRestY = position.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAO;\nvarying float vNail;\nvarying float vRestY;\nuniform vec3 uRing;\nuniform vec3 uPolish;\nuniform float uPolishOn;\nuniform float uTime;')
      .replace('#include <opaque_fragment>', `
        #include <opaque_fragment>
        float ao = clamp(vAO, 0.0, 1.0);
        gl_FragColor.rgb *= mix(0.2, 1.0, ao * ao);
        float nl = clamp(vNail * uPolishOn, 0.0, 1.0);
        float lu = dot(gl_FragColor.rgb, vec3(0.3333));
        vec3 lac = uPolish * (0.55 + 0.9 * lu) + vec3(pow(clamp(lu, 0.0, 1.0), 3.0) * 0.9);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, lac, nl);
        float fade = smoothstep(-0.5, -0.04, vRestY);
        float rq = (vRestY + 0.17) / 0.018;
        float ring = exp(-rq * rq) * (0.85 + 0.15 * sin(uTime * 3.0));
        gl_FragColor = vec4(gl_FragColor.rgb * fade + uRing * ring * 2.2, max(fade, ring * 0.9));
      `);
  };
  return m;
}

// ---------- studio environment for the chrome ----------
export function makeEnv(renderer) {
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; void main(){
      float t = vP.y*0.5+0.5;
      vec3 c = mix(vec3(0.015,0.014,0.02), vec3(0.09,0.085,0.1), smoothstep(0.2,1.0,t));
      c += vec3(0.25,0.08,0.03) * pow(max(0.0, -vP.z*0.6 + vP.x*0.4), 4.0);
      gl_FragColor = vec4(c,1.); }`,
  }));
  scene.add(dome);
  const panel = (w, h, col, p, look) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, toneMapped: false }));
    mesh.position.set(...p); mesh.lookAt(...look); scene.add(mesh);
  };
  panel(4.2, 1.6, new THREE.Color(1.9, 1.8, 1.7), [-5, 6, 3], [0, 0, 0]);      // key softbox
  panel(1.0, 9, new THREE.Color(0.9, 1.7, 3.6), [7, 0.5, 1.5], [0, 0, 0]);   // cool strip
  panel(1.2, 8, new THREE.Color(3.6, 1.3, 0.7), [-7, -0.5, -2], [0, 0, 0]);  // warm strip
  panel(10, 2.0, new THREE.Color(2.2, 0.55, 1.6), [0, -5, -6], [0, 0, 0]);   // magenta rim from behind
  panel(6, 6, new THREE.Color(0.35, 0.33, 0.32), [0, -7, 3], [0, 0, 0]);     // floor bounce
  panel(1.6, 0.6, new THREE.Color(0.9, 0.9, 0.95), [4, 3, 8], [0, 0, 0]);             // front fill
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(scene, 0.03);
  pm.dispose();
  return rt.texture;
}
