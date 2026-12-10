// Procedural abstract bust: Brancusi-like ovoid head, neck, lathe shoulders, round socle,
// square plinth with an engraved M monogram. Sampled into points with per-point normals.
// Not a likeness of anyone: no eyes, no mouth, only a soft brow and nose ridge.
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---- signed distance sculpture: one continuous plaster surface (smooth unions)
const smin = (a, b, k) => { const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
function sdEll(x, y, z, rx, ry, rz) {
  const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 === 0 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}
function sdCap(x, y, z, ax, ay, az, bx, by, bz, r) {
  const px = x - ax, py = y - ay, pz = z - az, bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = Math.max(0, Math.min(1, (px * bax + py * bay + pz * baz) / (bax * bax + bay * bay + baz * baz)));
  return Math.hypot(px - bax * h, py - bay * h, pz - baz * h) - r;
}
const HT = { cx: Math.cos(0.17), sx: Math.sin(0.17), cz: Math.cos(-0.09), sz: Math.sin(-0.09) };
function sdHead(x, y, z) {
  // into head space: tilt forward (chin down) and lean a little
  let hx = x - 0.02, hy = y - 1.16, hz = z - 0.05;
  let tx = hx * HT.cz - hy * HT.sz, ty = hx * HT.sz + hy * HT.cz; hx = tx; hy = ty;
  ty = hy * HT.cx - hz * HT.sx; let tz = hy * HT.sx + hz * HT.cx; hy = ty; hz = tz;
  // egg taper: full crown, narrow chin
  const t = 1 + 0.17 * Math.max(-1, Math.min(1, hy / 0.74));
  let d = sdEll(hx / t, hy, hz / t, 0.47, 0.74, 0.56) * t;
  // the back of the skull is fuller
  d = smin(d, sdEll(hx, hy - 0.12, hz + 0.12, 0.44, 0.52, 0.48), 0.12);
  // soft brow and nose ridge, nothing more
  d = smin(d, sdEll(hx, hy - 0.1, hz - 0.42, 0.32, 0.07, 0.1), 0.13);
  d = smin(d, sdCap(hx, hy, hz, 0, 0.06, 0.44, 0, -0.14, 0.515, 0.05), 0.16);
  return d;
}
function sdTorso(x, y, z) {
  const sh = sdCap(x, y, z * 1.35, -0.7, -0.04, 0, 0.7, -0.04, 0, 0.23) / 1.35;
  const ch = sdEll(x, y + 0.42, z - 0.02, 0.8, 0.6, 0.42);
  let d = smin(sh, ch, 0.28);
  // classical bust cut, curving up at the arms
  d = smax(d, (-0.92 + 0.34 * x * x) - y, 0.04);
  return d;
}
function sdSocle(x, y, z) {
  const yy = y + 1.11, q = Math.max(0, Math.min(1, (0.25 - yy) / 0.5));
  const r = 0.27 + 0.17 * q * q;
  const body = Math.max(Math.hypot(x, z) - r, Math.abs(yy) - 0.25);
  const lip = Math.max(Math.hypot(x, z) - 0.47, Math.abs(y + 1.33) - 0.03);
  return Math.min(body, lip);
}
function sdf(x, y, z) {
  const head = sdHead(x, y, z);
  const neck = sdCap(x, y, z, 0, 0.12, -0.02, 0, 0.78, 0.05, 0.19);
  let d = smin(head, neck, 0.11);
  d = smin(d, sdTorso(x, y, z), 0.2);
  return Math.min(d, sdSocle(x, y, z));
}
function sampleSDF(count, out, o, rand) {
  const e = 0.0025, eps = 0.012;
  let i = 0, guard = 0;
  while (i < count && guard++ < count * 400) {
    let x = -1.12 + 2.24 * rand(), y = -1.37 + 3.3 * rand(), z = -0.72 + 1.5 * rand();
    let d = sdf(x, y, z);
    if (Math.abs(d) > eps) continue;
    // focus density on the head
    const w = y > 0.45 ? 1 : y > -0.95 ? 0.85 : 0.6;
    if (rand() > w) continue;
    let nx = 0, ny = 1, nz = 0;
    for (let k = 0; k < 2; k++) {
      nx = sdf(x + e, y, z) - sdf(x - e, y, z); ny = sdf(x, y + e, z) - sdf(x, y - e, z); nz = sdf(x, y, z + e) - sdf(x, y, z - e);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      x -= nx * d; y -= ny * d; z -= nz * d; d = sdf(x, y, z);
    }
    const j = o + i;
    out.pos[j * 3] = x; out.pos[j * 3 + 1] = y; out.pos[j * 3 + 2] = z;
    out.nrm[j * 3] = nx; out.nrm[j * 3 + 1] = ny; out.nrm[j * 3 + 2] = nz;
    out.mat[j] = 0; i++;
  }
  return o + count;
}

function plinthGeo() {
  // all faces except the front, which is sampled separately for the engraving
  const g = new THREE.BoxGeometry(1.8, 0.95, 1.25, 8, 6, 6);
  g.translate(0, -1.835, 0);
  // remove front face (normal +z) by keeping only other groups
  const idx = g.index.array, n = g.attributes.normal, keep = [];
  for (let i = 0; i < idx.length; i += 3) if (n.getZ(idx[i]) < 0.5) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  g.setIndex(keep);
  return g;
}

function sample(geo, count, out, o, rand, mat = 0) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
  const s = new MeshSurfaceSampler(mesh).setRandomGenerator(rand).build();
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    s.sample(p, n);
    out.pos.set([p.x, p.y, p.z], (o + i) * 3);
    out.nrm.set([n.x, n.y, n.z], (o + i) * 3);
    out.mat[o + i] = mat;
  }
  return o + count;
}

function monogramMask() {
  const W = 512, H = 270, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = 'italic 300 190px "Fraunces Variable", Georgia, serif';
  x.fillText("M", W / 2 + 4, H * 0.74);
  x.fillRect(W * 0.18, H * 0.88, W * 0.64, 3);
  const d = x.getImageData(0, 0, W, H).data;
  return (u, v) => d[(Math.min(H - 1, Math.floor(v * H)) * W + Math.min(W - 1, Math.floor(u * W))) * 4] > 110;
}

function front(count, out, o, rand) {
  // front face of plinth: x in [-0.9, 0.9], y in [-2.31, -1.36], z = 0.625; engraving inset
  const inside = monogramMask();
  const x0 = -0.9, x1 = 0.9, y0 = -2.31, y1 = -1.36, z = 0.625;
  // monogram sits in the face's central band
  const mx0 = -0.62, mx1 = 0.62, my0 = -2.2, my1 = -1.47;
  let i = 0, guard = 0;
  const glyphShare = Math.floor(count * 0.42);
  let g = 0;
  while (i < count && guard++ < count * 40) {
    const x = x0 + (x1 - x0) * rand(), y = y0 + (y1 - y0) * rand();
    const u = (x - mx0) / (mx1 - mx0), v = 1 - (y - my0) / (my1 - my0);
    const ins = u > 0 && u < 1 && v > 0 && v < 1 && inside(u, v);
    if (ins && g >= glyphShare) continue;
    if (!ins && i - g >= count - glyphShare) continue;
    const k = o + i;
    out.pos.set([x, y, ins ? z - 0.035 : z], k * 3);
    out.nrm.set([0, 0, 1], k * 3);
    out.mat[k] = ins ? 1 : 0;
    if (ins) g++;
    i++;
  }
  for (; i < count; i++) { const k = o + i; out.pos.set([0, -1.8, z], k * 3); out.nrm.set([0, 0, 1], k * 3); out.mat[k] = 0; }
  return o + count;
}

export function buildBust(N, seed = 7) {
  const rand = rng(seed);
  const out = { pos: new Float32Array(N * 3), nrm: new Float32Array(N * 3), mat: new Float32Array(N) };
  let o = 0;
  o = sampleSDF(Math.floor(N * 0.8), out, o, rand);
  o = sample(plinthGeo(), Math.floor(N * 0.11), out, o, rand);
  front(N - o, out, o, rand);

  // cloud targets + random vectors
  const cloud = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const r = rand(), arm = Math.floor(rand() * 3);
    let x, y, z;
    if (r < 0.78) {
      // three-armed spiral nebula, thick and dusty
      const t = Math.pow(rand(), 0.75);
      const rad = 1.4 + t * 8.5;
      const a = arm * (Math.PI * 2 / 3) + t * 5.2 + (rand() - 0.5) * (0.9 - t * 0.4);
      const spread = 0.35 + t * 1.1;
      x = Math.cos(a) * rad + (rand() - 0.5) * spread;
      z = Math.sin(a) * rad + (rand() - 0.5) * spread;
      y = (rand() - 0.5) * (0.9 + (1 - t) * 1.3) * (rand() < 0.5 ? 0.6 : 1);
    } else {
      // diffuse halo
      const u = rand() * 2 - 1, ph = rand() * Math.PI * 2, rr = 2 + Math.pow(rand(), 0.5) * 9;
      const sq = Math.sqrt(1 - u * u);
      x = sq * Math.cos(ph) * rr; y = u * rr * 0.55; z = sq * Math.sin(ph) * rr;
    }
    cloud.set([x, y, z], i * 3);
    // random unit vector
    const u = rand() * 2 - 1, ph = rand() * Math.PI * 2, sq = Math.sqrt(1 - u * u);
    rnd.set([sq * Math.cos(ph), u, sq * Math.sin(ph), rand()], i * 4);
  }
  return { ...out, cloud, rnd };
}
