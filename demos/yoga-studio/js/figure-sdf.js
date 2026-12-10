// Signed distance field of the floating statue (figure space: y up, facing +z, height ~1.64).
// Pure JS, no imports: used by the offline bake (tools/bake-figure.mjs) and as a runtime fallback.

const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
// a unit vector perpendicular to dir, leaning towards `hint`
const perp = (dir, hint) => V.norm(V.sub(hint, V.mul(dir, V.dot(hint, dir))));

// ---------------------------------------------------------------- primitives
function sph(x, y, z, c, r) { return Math.hypot(x - c[0], y - c[1], z - c[2]) - r; }
function ell(x, y, z, c, r) {
  const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2];
  const k0 = Math.sqrt(a * a + b * b + d * d);
  const a1 = a / r[0], b1 = b / r[1], d1 = d / r[2];
  const k1 = Math.sqrt(a1 * a1 + b1 * b1 + d1 * d1) || 1e-6;
  return (k0 * (k0 - 1)) / k1;
}
function cone(x, y, z, a, b, r1, r2) {
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r1 + (r2 - r1) * h);
}
// rounded box in a local frame (u, v, w orthonormal), half sizes hx,hy,hz, rounding r
function rbox(x, y, z, F, hx, hy, hz, r) {
  const px = x - F.c[0], py = y - F.c[1], pz = z - F.c[2];
  const qx = Math.abs(px * F.u[0] + py * F.u[1] + pz * F.u[2]) - hx + r;
  const qy = Math.abs(px * F.v[0] + py * F.v[1] + pz * F.v[2]) - hy + r;
  const qz = Math.abs(px * F.w[0] + py * F.w[1] + pz * F.w[2]) - hz + r;
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0), oz = Math.max(qz, 0);
  return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(qx, qy, qz), 0) - r;
}
// ellipsoid in a local frame
function oell(x, y, z, F, rx, ry, rz) {
  const px = x - F.c[0], py = y - F.c[1], pz = z - F.c[2];
  const a = px * F.u[0] + py * F.u[1] + pz * F.u[2];
  const b = px * F.v[0] + py * F.v[1] + pz * F.v[2];
  const c = px * F.w[0] + py * F.w[1] + pz * F.w[2];
  return ell(a, b, c, [0, 0, 0], [rx, ry, rz]);
}
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
function smax(a, b, k) { return -smin(-a, -b, k); }

// ---------------------------------------------------------------- poses
// Classical proportions (~7.5 heads). Torso and neck are fixed; limbs and head move per pose.
// thigh ~0.40, shin ~0.42, upper arm ~0.24, forearm ~0.22.
const SH_L = [-0.18, 0.445, 0.02], SH_R = [0.17, 0.44, 0.02], HIP_L = [-0.078, -0.04, 0.0], HIP_R = [0.078, -0.04, 0.0];
export const POSES = {
  // drifting: left knee raised, right leg long, left arm floating up, right arm loose
  float: {
    shL: SH_L, shR: SH_R, elL: [-0.33, 0.53, 0.06], wrL: [-0.45, 0.665, 0.1],
    elR: [0.262, 0.222, 0.072], wrR: [0.312, 0.03, 0.15],
    hipL: HIP_L, hipR: HIP_R, knL: [-0.1, -0.17, 0.37], anL: [-0.11, -0.58, 0.27],
    knR: [0.095, -0.42, 0.12], anR: [0.105, -0.83, 0.03],
  },
  // vrikshasana: standing leg long, other foot pressed to the inner thigh, palms together overhead
  tree: {
    shL: SH_L, shR: SH_R, elL: [-0.215, 0.69, 0.07], wrL: [-0.05, 0.885, 0.085],
    elR: [0.195, 0.69, 0.07], wrR: [0.03, 0.885, 0.085], bendL: 0.05, bendR: 0.05, palmL: [1, 0, 0], palmR: [-1, 0, 0],
    hipL: HIP_L, hipR: HIP_R, knL: [-0.42, -0.2, 0.12], anL: [-0.03, -0.37, 0.04],
    knR: [0.08, -0.44, 0.015], anR: [0.08, -0.86, -0.01], head: [0.06, 0.0, 0.0],
  },
  // virabhadrasana II: wide stance, front knee over the ankle, arms long, gaze past the front hand
  warrior: {
    shL: SH_L, shR: SH_R, elL: [-0.415, 0.452, 0.02], wrL: [-0.635, 0.455, 0.02],
    elR: [0.405, 0.447, 0.02], wrR: [0.625, 0.45, 0.02], bendL: 0.08, bendR: 0.08, palmL: [0, -1, 0], palmR: [0, -1, 0],
    hipL: HIP_L, hipR: HIP_R, knL: [-0.4, -0.3, 0.05], anL: [-0.42, -0.72, 0.0],
    knR: [0.324, -0.37, 0.0], anR: [0.57, -0.7, -0.02], head: [0.02, 0.0, -1.2],
  },
  // pilates teaser, baked upright: legs and arms reach forward together; the scene tilts it back into a V
  teaser: {
    shL: SH_L, shR: SH_R, elL: [-0.165, 0.49, 0.255], wrL: [-0.15, 0.535, 0.47],
    elR: [0.155, 0.485, 0.255], wrR: [0.14, 0.53, 0.47], bendL: 0.1, bendR: 0.1, palmL: [1, 0, 0], palmR: [-1, 0, 0],
    hipL: HIP_L, hipR: HIP_R, knL: [-0.062, 0.04, 0.39], anL: [-0.05, 0.125, 0.8],
    knR: [0.062, 0.04, 0.39], anR: [0.05, 0.125, 0.8], head: [-0.05, 0.0, 0.0],
  },
  // padmasana: seated, knees wide, feet resting on the opposite thighs, hands on the knees
  lotus: {
    shL: SH_L, shR: SH_R, elL: [-0.255, 0.215, 0.07], wrL: [-0.33, 0.01, 0.2],
    elR: [0.245, 0.21, 0.07], wrR: [0.32, 0.005, 0.2], bendL: 0.45, bendR: 0.45, palmL: [0, 1, 0.3], palmR: [0, 1, 0.3],
    hipL: HIP_L, hipR: HIP_R, knL: [-0.37, -0.13, 0.24], anL: [0.06, -0.085, 0.25],
    knR: [0.37, -0.13, 0.24], anR: [-0.06, -0.035, 0.29], head: [0.2, 0.0, 0.0],
  },
};
export const POSE = POSES.float;

export function makeFigureSDF(P) {


function limbFrame(a, b, hint) {
  const d = V.norm(V.sub(b, a));
  const ant = perp(d, hint);
  return { d, ant, side: V.cross(d, ant) };
}
// relaxed hand: palm continues the forearm, fingers curl softly toward the palm
function handFrames(el, wr, bend, palmHint) {
  const fd = V.norm(V.sub(wr, el));
  const n0 = perp(fd, palmHint);
  const d = V.norm(V.add(fd, V.mul(n0, bend * 0.5)));
  const n = perp(d, palmHint);
  const s = V.norm(V.cross(d, n));
  const palm = { c: V.add(wr, V.mul(d, 0.042)), u: s, v: d, w: n };
  const knuck = V.add(wr, V.mul(d, 0.08));
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const off = (i - 1.5) * 0.016;
    const len = [0.052, 0.062, 0.06, 0.048][i];
    const curl = bend + i * 0.08;
    const a = V.add(knuck, V.mul(s, off));
    const d1 = V.norm(V.add(d, V.mul(n, curl * 0.6)));
    const mid = V.add(a, V.mul(d1, len * 0.5));
    const d2 = V.norm(V.add(d, V.mul(n, curl * 1.5)));
    const tip = V.add(mid, V.mul(d2, len * 0.5));
    fingers.push([a, mid, tip]);
  }
  const ts = s[2] >= 0 ? 1 : -1;
  const tb = V.add(V.add(wr, V.mul(d, 0.022)), V.add(V.mul(s, 0.028 * ts), V.mul(n, 0.012)));
  const tm = V.add(tb, V.add(V.mul(d, 0.032), V.add(V.mul(s, 0.01 * ts), V.mul(n, 0.016))));
  const tt = V.add(tm, V.add(V.mul(d, 0.026), V.mul(n, 0.014)));
  return { palm, fingers, thumb: [tb, tm, tt] };
}
const HL = handFrames(P.elL, P.wrL, P.bendL ?? 0.35, P.palmL || [0, -0.6, 0.8]);   // raised hand, palm turned down and forward
const HR = handFrames(P.elR, P.wrR, P.bendR ?? 0.3, P.palmR || [-1, 0.1, 0.3]);    // low hand, palm toward the thigh

const LL = { th: limbFrame(P.hipL, P.knL, [0, 1, 0.3]), sh: limbFrame(P.knL, P.anL, [0, 0, 1]) };
const LR = { th: limbFrame(P.hipR, P.knR, [0, 0.3, 1]), sh: limbFrame(P.knR, P.anR, [0, 0, 1]) };
// dancer's point: the instep continues the shin with a raised arch, the toes curl into a soft wedge
function footFrames(an, shin) {
  const d1 = V.norm(V.add(shin.d, V.mul(shin.ant, 0.28)));
  const ball = V.add(an, V.mul(d1, 0.1));
  const d2 = V.norm(V.sub(shin.d, V.mul(shin.ant, 0.4)));
  const n1 = perp(shin.ant, d1);
  const inst = { c: V.add(V.add(an, V.mul(d1, 0.052)), V.mul(shin.ant, 0.004)), u: shin.side, v: d1, w: perp(d1, shin.ant) };
  const toeN = perp(d2, shin.ant);
  const toes = { c: V.add(ball, V.mul(d2, 0.026)), u: shin.side, v: d2, w: toeN };
  return { inst, toes, ball, d1, n1 };
}
const FL = footFrames(P.anL, LL.sh), FR = footFrames(P.anR, LR.sh);
const ALL = { th: limbFrame(P.shL, P.elL, [0, 1, 0.2]) };
const ARR = { th: limbFrame(P.shR, P.elR, [0, 0, 1]) };

const at = (a, f, t, off) => V.add(V.lerp(a, f, t), off || [0, 0, 0]);

function arm(x, y, z, sh, el, wr, F, H) {
  let d = cone(x, y, z, sh, el, 0.046, 0.034);
  d = smin(d, cone(x, y, z, at(sh, el, 0.25, V.mul(F.th.ant, 0.01)), at(sh, el, 0.75, V.mul(F.th.ant, 0.008)), 0.033, 0.029), 0.045);
  d = smin(d, cone(x, y, z, at(sh, el, 0.2, V.mul(F.th.ant, -0.01)), at(sh, el, 0.7, V.mul(F.th.ant, -0.008)), 0.032, 0.027), 0.045);
  d = smin(d, sph(x, y, z, el, 0.03), 0.035);
  d = smin(d, cone(x, y, z, el, at(el, wr, 0.35), 0.031, 0.031), 0.04);
  d = smin(d, cone(x, y, z, at(el, wr, 0.35), wr, 0.031, 0.02), 0.04);
  d = smin(d, rbox(x, y, z, H.palm, 0.031, 0.04, 0.011, 0.01), 0.016);
  for (const f of H.fingers) {
    let fd = cone(x, y, z, f[0], f[1], 0.0085, 0.0078);
    fd = smin(fd, cone(x, y, z, f[1], f[2], 0.0078, 0.0062), 0.006);
    d = smin(d, fd, 0.007);
  }
  d = smin(d, cone(x, y, z, H.thumb[0], H.thumb[1], 0.011, 0.0088), 0.012);
  d = smin(d, cone(x, y, z, H.thumb[1], H.thumb[2], 0.0088, 0.0072), 0.006);
  return d;
}
function leg(x, y, z, hip, kn, an, L, Fo, side) {
  const th = L.th, sh = L.sh;
  let d = cone(x, y, z, hip, kn, 0.072, 0.042);
  d = smin(d, cone(x, y, z, at(hip, kn, 0.15, V.mul(th.ant, 0.016)), at(hip, kn, 0.8, V.mul(th.ant, 0.01)), 0.054, 0.037), 0.05);
  d = smin(d, cone(x, y, z, at(hip, kn, 0.2, V.mul(th.ant, -0.016)), at(hip, kn, 0.72, V.mul(th.ant, -0.012)), 0.05, 0.034), 0.05);
  d = smin(d, cone(x, y, z, at(hip, kn, 0.08, [-side * 0.024, 0, 0]), at(hip, kn, 0.5, [-side * 0.014, 0, 0]), 0.044, 0.03), 0.04);
  d = smin(d, sph(x, y, z, V.add(kn, V.mul(th.ant, 0.024)), 0.022), 0.025);
  d = smin(d, sph(x, y, z, kn, 0.036), 0.04);
  // long shin with a high, tapering calf
  d = smin(d, cone(x, y, z, kn, an, 0.038, 0.02), 0.03);
  d = smin(d, cone(x, y, z, at(kn, an, 0.1, V.mul(sh.ant, -0.018)), at(kn, an, 0.62, V.mul(sh.ant, -0.006)), 0.042, 0.022), 0.045);
  // achilles to a small heel
  d = smin(d, cone(x, y, z, at(kn, an, 0.7, V.mul(sh.ant, -0.012)), V.add(an, V.mul(sh.ant, -0.016)), 0.016, 0.016), 0.02);
  // instep and toe wedge
  d = smin(d, oell(x, y, z, Fo.inst, 0.024, 0.066, 0.021), 0.03);
  d = smin(d, oell(x, y, z, Fo.toes, 0.022, 0.04, 0.012), 0.03);
  return d;
}

// head in its own upright frame, then bowed and turned
const H0 = [-0.016, 0.585, 0.045];
const [HP, HR_, HY] = P.head || [0.24, 0.12, 0.18]; // pitch (down), roll, yaw
const cP = Math.cos(HP), sP = Math.sin(HP), cR = Math.cos(HR_), sR = Math.sin(HR_), cY = Math.cos(HY), sY = Math.sin(HY);
function headLocal(x, y, z) {
  let px = x - H0[0], py = y - H0[1], pz = z - H0[2];
  // inverse of Ry(yaw) * Rx(pitch) * Rz(roll): apply Ry^-1, Rx^-1, Rz^-1
  let tx = cY * px - sY * pz, tz = sY * px + cY * pz; px = tx; pz = tz;
  let ty = cP * py + sP * pz; tz = -sP * py + cP * pz; py = ty; pz = tz;
  tx = cR * px + sR * py; ty = -sR * px + cR * py; px = tx; py = ty;
  return [px, py, pz];
}
function head(x, y, z) {
  const [hx, hy, hz] = headLocal(x, y, z);
  let h = ell(hx, hy, hz, [0, 0.105, -0.018], [0.077, 0.097, 0.094]);
  h = smin(h, ell(hx, hy, hz, [0, 0.07, 0.03], [0.064, 0.094, 0.07]), 0.04);
  h = smin(h, cone(hx, hy, hz, [0, 0.085, 0.038], [0, 0.0, 0.052], 0.058, 0.026), 0.05);
  h = smin(h, cone(hx, hy, hz, [-0.036, 0.108, 0.086], [0.036, 0.108, 0.086], 0.01, 0.01), 0.045);
  h = smin(h, cone(hx, hy, hz, [0, 0.106, 0.094], [0, 0.06, 0.108], 0.006, 0.011), 0.022);
  return h;
}

return function figureSDF(x, y, z) {
  let h = head(x, y, z);
  // neck, sternomastoids, trapezius, clavicles
  let t = cone(x, y, z, [-0.012, 0.47, 0.03], [-0.016, 0.6, 0.05], 0.042, 0.036);
  t = smin(t, cone(x, y, z, [-0.064, 0.6, 0.03], [-0.026, 0.488, 0.07], 0.011, 0.011), 0.025);
  t = smin(t, cone(x, y, z, [0.036, 0.6, 0.03], [0.006, 0.488, 0.07], 0.011, 0.011), 0.025);
  t = smin(t, cone(x, y, z, [-0.012, 0.55, -0.015], [-0.165, 0.465, 0.0], 0.02, 0.028), 0.04);
  t = smin(t, cone(x, y, z, [-0.012, 0.55, -0.015], [0.155, 0.46, 0.0], 0.02, 0.028), 0.04);
  t = smin(t, cone(x, y, z, [-0.022, 0.475, 0.078], [-0.15, 0.47, 0.048], 0.008, 0.008), 0.02);
  t = smin(t, cone(x, y, z, [0.0, 0.475, 0.078], [0.138, 0.468, 0.048], 0.008, 0.008), 0.02);

  // torso along a soft forward curve, tapering front to back
  let b = ell(x, y, z, [-0.006, 0.345, 0.018], [0.142, 0.138, 0.09]);
  b = smin(b, ell(x, y, z, [-0.07, 0.398, 0.068], [0.066, 0.04, 0.028]), 0.035);
  b = smin(b, ell(x, y, z, [0.058, 0.396, 0.068], [0.066, 0.04, 0.028]), 0.035);
  b = smin(b, ell(x, y, z, [-0.006, 0.325, -0.006], [0.158, 0.1, 0.072]), 0.04);
  b = smin(b, ell(x, y, z, [0, 0.19, 0.036], [0.084, 0.11, 0.056]), 0.05);
  b = smin(b, cone(x, y, z, [-0.003, 0.25, 0.012], [0, 0.07, 0.002], 0.092, 0.088), 0.06);
  b = smin(b, ell(x, y, z, [0, -0.002, -0.004], [0.12, 0.09, 0.084]), 0.06);
  b = smin(b, ell(x, y, z, [-0.088, 0.058, 0.03], [0.022, 0.02, 0.026]), 0.035);
  b = smin(b, ell(x, y, z, [0.088, 0.058, 0.03], [0.022, 0.02, 0.026]), 0.035);
  b = smin(b, ell(x, y, z, [-0.054, -0.036, -0.05], [0.058, 0.07, 0.05]), 0.04);
  b = smin(b, ell(x, y, z, [0.054, -0.036, -0.05], [0.058, 0.07, 0.05]), 0.04);
  b = smin(b, ell(x, y, z, [-0.188, 0.436, 0.022], [0.05, 0.06, 0.052]), 0.055);
  b = smin(b, ell(x, y, z, [0.178, 0.43, 0.022], [0.05, 0.06, 0.052]), 0.055);

  let d = smin(h, t, 0.035);
  d = smin(d, b, 0.045);
  d = smin(d, arm(x, y, z, P.shL, P.elL, P.wrL, ALL, HL), 0.035);
  d = smin(d, arm(x, y, z, P.shR, P.elR, P.wrR, ARR, HR), 0.035);
  d = smin(d, leg(x, y, z, P.hipL, P.knL, P.anL, LL, FL, -1), 0.05);
  d = smin(d, leg(x, y, z, P.hipR, P.knR, P.anR, LR, FR, 1), 0.05);
  return d;
};
}
export const figureSDF = makeFigureSDF(POSES.float);
