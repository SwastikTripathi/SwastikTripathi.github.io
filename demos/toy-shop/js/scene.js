import * as THREE from "three";
import { canvas, paperPiece, spline, resample, ragged, pathOf, texturize, rng } from "./paper.js";
import { BUILDERS } from "./objects.js";

const W = 1024, H = 1280, S = 3.6 / H; // px -> world
const wx = (px) => (px - W / 2) * S, wy = (py) => (H / 2 - py) * S;

// stylised profile facing left, unit space (u right, v up)
const PROFILE = [
  [0.72, -0.03], [0.7, 0.16], [0.77, 0.29], [0.9, 0.43], [0.97, 0.6], [0.97, 0.79], [0.91, 0.96], [0.79, 1.09],
  [0.61, 1.17], [0.42, 1.17], [0.27, 1.1], [0.18, 0.99], [0.135, 0.87], [0.115, 0.79], [0.09, 0.735], [0.035, 0.66],
  [0.0, 0.605], [0.04, 0.575], [0.085, 0.56], [0.075, 0.525], [0.085, 0.495], [0.07, 0.47], [0.085, 0.44], [0.1, 0.4],
  [0.105, 0.37], [0.15, 0.325], [0.27, 0.3], [0.38, 0.27], [0.37, 0.15], [0.355, -0.03], [0.54, -0.05],
];
const toPx = ([u, v]) => [70 + u * 880, 1250 - v * 1000];
const OUTLINE = resample(spline(PROFILE.map(toPx), 18), 3);

function cutLine(seed, shift = 0) {
  const r = rng(seed), pts = [];
  for (let x = -10; x <= W + 10; x += 14) {
    const base = 392 + shift - (x - 512) * 0.06 + Math.sin(x * 0.011 + seed) * 10;
    pts.push([x, base + (r() * 2 - 1) * 7]);
  }
  return pts;
}
function maskBelow(ctx, line) {
  ctx.save(); ctx.globalCompositeOperation = "destination-in";
  pathOf(ctx, [...line, [W + 10, H + 10], [-10, H + 10]]); ctx.fill(); ctx.restore();
}
function maskAbove(ctx, line) {
  ctx.save(); ctx.globalCompositeOperation = "destination-in";
  pathOf(ctx, [[-10, -10], [W + 10, -10], ...line.slice().reverse()]); ctx.fill(); ctx.restore();
}
function headFill(color, { seed, rimBias = 6, inset = 0, rim = true }) {
  const c = canvas(W, H), g = c.getContext("2d");
  if (rim) { g.fillStyle = "#f6efe2"; pathOf(g, ragged(OUTLINE, { amp: 6, bias: rimBias + inset, seed: seed + 9, jitter: 0.6 })); g.fill(); }
  const face = canvas(W, H), f = face.getContext("2d");
  f.fillStyle = color; pathOf(f, ragged(OUTLINE, { amp: 4, bias: inset, seed, jitter: 0.35 })); f.fill();
  texturize(f, W, H, seed + 2, 1);
  return { rimC: c, faceC: face };
}

function buildTextures() {
  const lineA = cutLine(3), lineRim = cutLine(8, -9), lineLid = cutLine(3, -2), lineLidRim = cutLine(13, 8);
  // face: everything below the cut
  const { rimC, faceC } = headFill("#e2553b", { seed: 21 });
  const fg = faceC.getContext("2d");
  maskBelow(fg, lineA);
  maskBelow(rimC.getContext("2d"), lineRim);
  // details on the face
  fg.save(); fg.globalCompositeOperation = "source-atop";
  const blush = fg.createRadialGradient(300, 640, 0, 300, 640, 75);
  blush.addColorStop(0, "rgba(255,170,150,0.75)"); blush.addColorStop(1, "rgba(255,170,150,0)");
  fg.fillStyle = blush; fg.fillRect(200, 540, 220, 220);
  // jaw shade
  fg.fillStyle = "rgba(60,10,10,0.16)";
  fg.beginPath(); fg.moveTo(170, 960); fg.quadraticCurveTo(330, 1010, 410, 990); fg.lineTo(430, 1290); fg.lineTo(330, 1290); fg.closePath(); fg.fill();
  fg.restore();
  fg.strokeStyle = "#1d1d2c"; fg.lineCap = "round"; fg.lineJoin = "round";
  fg.lineWidth = 8; fg.beginPath(); fg.moveTo(196, 528); fg.quadraticCurveTo(232, 556, 270, 530); fg.stroke();
  fg.lineWidth = 5;
  [[205, 538, 196, 556], [224, 546, 220, 566], [246, 545, 248, 566]].forEach(([a, b, c, d]) => { fg.beginPath(); fg.moveTo(a, b); fg.lineTo(c, d); fg.stroke(); });
  fg.lineWidth = 9; fg.beginPath(); fg.moveTo(188, 482); fg.quadraticCurveTo(232, 464, 284, 478); fg.stroke();
  // ear: a separate scrap glued on
  const ear = spline([[600, 520], [650, 500], [690, 540], [690, 610], [660, 660], [630, 690], [600, 660], [610, 600]].map((p) => p), 10);
  paperPiece(fg, ear, "#f2a99b", { seed: 31, amp: 3, rim: 4 });
  fg.lineWidth = 6; fg.strokeStyle = "#b8473a";
  fg.beginPath(); fg.moveTo(640, 545); fg.quadraticCurveTo(668, 575, 650, 612); fg.quadraticCurveTo(636, 632, 646, 650); fg.stroke();
  // pencil hatching on neck
  fg.strokeStyle = "rgba(29,29,44,0.35)"; fg.lineWidth = 3;
  for (let i = 0; i < 7; i++) { fg.beginPath(); fg.moveTo(470 + i * 16, 1060 + i * 4); fg.lineTo(440 + i * 16, 1120 + i * 4); fg.stroke(); }
  const face = canvas(W, H), fc = face.getContext("2d");
  fc.drawImage(rimC, 0, 0); fc.drawImage(faceC, 0, 0);

  // lid: the skull above the cut, cropped
  const lid0 = headFill("#e2553b", { seed: 41 });
  maskAbove(lid0.faceC.getContext("2d"), lineLid);
  maskAbove(lid0.rimC.getContext("2d"), lineLidRim);
  const LH = 470, lid = canvas(W, LH), lc = lid.getContext("2d");
  lc.drawImage(lid0.rimC, 0, 0); lc.drawImage(lid0.faceC, 0, 0);
  // a strip of tape on the lid
  // cavity: dark inside of the head
  const cav0 = headFill("#23263a", { seed: 51, inset: -16, rim: false });
  maskAbove(cav0.faceC.getContext("2d"), cutLine(3, 40));
  const cav = canvas(W, LH), cc = cav.getContext("2d");
  cc.drawImage(cav0.faceC, 0, 0);
  // faint inner shading on cavity
  cc.save(); cc.globalCompositeOperation = "source-atop";
  const sh = cc.createLinearGradient(0, 80, 0, LH); sh.addColorStop(0, "rgba(255,255,255,0.05)"); sh.addColorStop(1, "rgba(0,0,0,0.35)");
  cc.fillStyle = sh; cc.fillRect(0, 0, W, LH); cc.restore();

  // collar
  const col = canvas(W, 360), kc = col.getContext("2d");
  paperPiece(kc, [[250, 120], [520, 70], [820, 110], [900, 330], [190, 340]], "#2f6f6a", { seed: 61, amp: 5, rim: 6 });
  kc.strokeStyle = "rgba(246,239,226,0.55)"; kc.lineWidth = 5;
  for (let i = 0; i < 6; i++) { kc.beginPath(); kc.moveTo(300 + i * 95, 130 - i * 4); kc.lineTo(270 + i * 105, 330); kc.stroke(); }

  // backdrop disc with halftone
  const disc = canvas(1024, 1024), dc = disc.getContext("2d");
  const circ = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; circ.push([512 + Math.cos(a) * 470, 512 + Math.sin(a) * 470]); }
  paperPiece(dc, spline(circ, 4), "#e9b44c", { seed: 71, amp: 7, rim: 7 });
  dc.save(); dc.globalCompositeOperation = "source-atop"; dc.fillStyle = "rgba(160,90,20,0.28)";
  for (let y = 0; y < 1024; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < 1024; x += 22) {
    const d = Math.hypot(x - 300, y - 800) / 900; const r = Math.max(0, 6.5 * (1 - d));
    if (r > 0.4) { dc.beginPath(); dc.arc(x, y, r, 0, 6.283); dc.fill(); }
  }
  dc.restore();

  // tape
  const tape = canvas(320, 96), tc = tape.getContext("2d");
  const tp = []; const r = rng(81);
  for (let x = 6; x <= 314; x += 8) tp.push([x, 8 + r() * 3]);
  for (let y = 8; y <= 88; y += 6) tp.push([314 - (r() * 8) * (y % 12 ? 1 : 0.2), y]);
  for (let x = 314; x >= 6; x -= 8) tp.push([x, 88 - r() * 3]);
  for (let y = 88; y >= 8; y -= 6) tp.push([6 + r() * 8, y]);
  tc.fillStyle = "rgba(236,224,196,0.82)"; pathOf(tc, tp); tc.fill(); texturize(tc, 320, 96, 82, 0.6);

  // confetti scraps
  const scraps = ["#2f6f6a", "#1d1d2c", "#8db7d9", "#f2a99b", "#e9b44c"].map((c, i) => {
    const s = canvas(160, 160), sg = s.getContext("2d"), q = rng(90 + i);
    const n = 3 + (i % 2);
    const pts = Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.283 + q() * 0.6; const rr = 45 + q() * 30; return [80 + Math.cos(a) * rr, 80 + Math.sin(a) * rr]; });
    paperPiece(sg, pts, c, { seed: 100 + i, amp: 2.5, rim: 3 });
    return s;
  });
  return { face, lid, cav, col, disc, tape, scraps };
}

function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function plane(c, wWorld, opts = {}) {
  const t = tex(c);
  const h = (wWorld * c.height) / c.width;
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 1, metalness: 0, side: THREE.DoubleSide, ...opts });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wWorld, h), m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function createScene(el, { mobile, reduced, onHover, onPick }) {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 2 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  scene.add(new THREE.HemisphereLight("#fff6e8", "#c8b393", 1.9));
  const key = new THREE.DirectionalLight("#fff1dc", 1.9);
  key.position.set(-3.5, 4.5, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 25 });
  key.shadow.radius = 6; key.shadow.blurSamples = 12; key.shadow.bias = -0.0008; key.shadow.normalBias = 0.01;
  scene.add(key);

  const T = buildTextures();
  const rig = new THREE.Group(); scene.add(rig);
  const head = new THREE.Group(); rig.add(head);

  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2 }));
  catcher.position.z = -1.15; catcher.receiveShadow = true; rig.add(catcher);

  const disc = plane(T.disc, 3.9); disc.position.set(-0.55, 0.55, -1.0); disc.castShadow = false; head.add(disc);
  const cav = plane(T.cav, W * S); cav.position.set(0, wy(T.cav.height / 2), -0.42); head.add(cav);
  const face = plane(T.face, W * S); face.position.set(0, 0, 0.24); head.add(face);
  const collar = plane(T.col, W * S); collar.position.set(0, wy(H - 180) + 0.02, 0.3); head.add(collar);
  const lidPivot = new THREE.Group(); lidPivot.position.set(1.35, 1.25, -0.55); head.add(lidPivot);
  const lid = plane(T.lid, W * S); lid.position.set(-1.0, wy(T.lid.height / 2) - 1.25, 0); lidPivot.add(lid);
  const LID_ROT = -0.3, LID_UP = 1.62;
  const tape1 = plane(T.tape, 0.9, { alphaTest: 0.05, opacity: 0.95 }); tape1.position.set(0.55, -1.45, 0.34); tape1.rotation.z = 0.5; tape1.castShadow = false; head.add(tape1);
  const tape2 = plane(T.tape, 0.7, { alphaTest: 0.05 }); tape2.position.set(-1.55, 1.55, -0.95); tape2.rotation.z = -0.7; tape2.castShadow = false; head.add(tape2);

  const scraps = T.scraps.map((c, i) => {
    const p = plane(c, 0.32 + (i % 3) * 0.07);
    const pos = [[-1.55, 1.55, 0.4], [1.95, 1.0, 0.3], [-1.75, 0.35, 0.5], [1.7, -0.35, 0.45], [0.75, 3.15, 0.35]][i];
    p.position.set(...pos); p.userData.base = pos; p.userData.spin = (i % 2 ? 1 : -1) * (0.2 + i * 0.05);
    head.add(p); return p;
  });

  // objects: [id, x, y, z, scale, rx, ry, rz]
  const LAYOUT = [
    ["rings", -0.5, 0.86, -0.18, 1.25, 0.25, 0.3, 0.12],
    ["abacus", 0.22, 0.86, -0.15, 1.15, 0.15, 0.4, -0.08],
    ["blocks", 0.86, 0.9, -0.12, 1.2, 0.2, -0.5, 0.05],
    ["engine", -0.82, 1.4, 0.1, 1.05, 0.25, 0.55, 0.18],
    ["auto", 0.08, 1.46, 0.08, 1.3, 0.2, -0.6, -0.06],
    ["lattu", 0.82, 1.5, 0.12, 1.35, 0.15, 0, -0.22],
    ["dolls", 1.24, 1.34, 0.04, 1.05, 0.1, -0.3, 0.08],
    ["crane", -1.0, 2.04, 0.5, 1.4, 0.35, 0.5, 0.2],
    ["horse", -0.1, 2.2, 0.35, 1.25, 0.1, 0.35, 0.12],
    ["rattle", 0.72, 2.18, 0.3, 1.1, 0.1, -0.2, -0.35],
    ["kite", 0.12, 2.98, 0.42, 1.25, 0.1, 0.25, 0.42],
    ["boat", -1.62, 2.7, 0.3, 1.05, 0.15, 0.4, -0.1],
  ];
  const items = LAYOUT.map(([id, x, y, z, s, rx, ry, rz], i) => {
    const o = BUILDERS[id]();
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s);
    o.userData = { ...o.userData, id, base: new THREE.Vector3(x, y, z), rot: new THREE.Euler(rx, ry, rz), s, i, hover: 0, kick: new THREE.Vector3(), kv: new THREE.Vector3(), pick: id !== "cloud", spin: id === "lattu" };
    head.add(o);
    return o;
  });
  const pickables = items.filter((o) => o.userData.pick);

  head.position.y = -0.78;

  // ---- thumbnails of each object, rendered once
  function thumbs() {
    const out = {};
    const ts = new THREE.Scene();
    ts.add(new THREE.HemisphereLight("#fff6e8", "#c8b393", 2.0));
    const d = new THREE.DirectionalLight("#fff1dc", 2.0); d.position.set(-2, 3, 4); ts.add(d);
    const tc = new THREE.PerspectiveCamera(30, 1, 0.1, 20); tc.position.set(0, 0.25, 2.4); tc.lookAt(0, 0, 0);
    const size = 256;
    const rt = new THREE.WebGLRenderTarget(size, size, { samples: 4 });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    const buf = new Uint8Array(size * size * 4);
    const c = canvas(size, size), g = c.getContext("2d"), img = g.createImageData(size, size);
    for (const o of pickables) {
      const k = o.clone(true); k.position.set(0, 0, 0); k.scale.setScalar(1.55);
      const box = new THREE.Box3().setFromObject(k); const ctr = box.getCenter(new THREE.Vector3()); k.position.sub(ctr);
      ts.add(k);
      renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear();
      renderer.render(ts, tc);
      renderer.readRenderTargetPixels(rt, 0, 0, size, size, buf);
      for (let y = 0; y < size; y++) img.data.set(buf.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
      g.putImageData(img, 0, 0);
      out[o.userData.id] = c.toDataURL("image/png");
      ts.remove(k);
    }
    renderer.setRenderTarget(null); rt.dispose();
    return out;
  }

  // ---- layout
  let vw = 1, vh = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    vw = Math.max(1, r.width); vh = Math.max(1, r.height);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    const wide = vw / vh > 1.05;
    // fit the composition: ~5.6 units tall, ~4.4 wide
    const needH = 6.9, needW = 4.7;
    const fovR = THREE.MathUtils.degToRad(camera.fov / 2);
    const distH = needH / 2 / Math.tan(fovR), distW = needW / 2 / (Math.tan(fovR) * camera.aspect);
    camera.position.z = wide ? Math.max(distH, 10) : Math.max(distH, distW);
    const visW = 2 * camera.position.z * Math.tan(fovR) * camera.aspect;
    rig.position.x = wide ? visW * 0.21 : 0.1;
    camera.updateProjectionMatrix();
  }

  // ---- interaction
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, inside: false };
  let hovered = null, shake = 0, t0 = performance.now(), tStart = 0;
  function setPointer(cx, cy) {
    const r = el.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    mouse.tx = ndc.x; mouse.ty = ndc.y;
  }
  function pick() {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, true)[0];
    if (!hit) return null;
    let o = hit.object; while (o && !o.userData.id) o = o.parent;
    return o;
  }
  function hitsHead() {
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects([face, lid, collar], false).length > 0;
  }
  el.addEventListener("pointermove", (e) => { setPointer(e.clientX, e.clientY); mouse.inside = true; });
  el.addEventListener("pointerleave", () => { mouse.inside = false; ndc.set(9, 9); mouse.tx = mouse.ty = 0; });
  el.addEventListener("click", (e) => {
    setPointer(e.clientX, e.clientY);
    const o = pick();
    if (o) { o.userData.kv.set(0, 0, 2.2); onPick(o.userData.id); return; }
    if (hitsHead()) jostle();
  });
  function jostle() {
    shake = 1;
    items.forEach((o) => o.userData.kv.set((Math.random() - 0.5) * 2, 2.2 + Math.random() * 2.4, (Math.random() - 0.3) * 1.2));
  }

  // ---- loop
  const clock = new THREE.Clock();
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const back = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const layers = [disc, cav, face, collar, tape1, tape2];
  const v3 = new THREE.Vector3();
  let running = false, raf = 0, frames = 0;

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = (performance.now() - t0) / 1000;
    frames++;
    if (!tStart) tStart = performance.now();
    const it = reduced ? 99 : (performance.now() - tStart) / 1000;

    // parallax
    mouse.x += (mouse.tx - mouse.x) * (reduced ? 1 : 0.06);
    mouse.y += (mouse.ty - mouse.y) * (reduced ? 1 : 0.06);
    const par = reduced ? 0 : 1;
    rig.rotation.y = mouse.x * 0.24 * par + (reduced ? 0 : Math.sin(t * 0.3) * 0.04);
    rig.rotation.x = -mouse.y * 0.1 * par;
    shake *= 0.9;
    head.rotation.z = Math.sin(t * 30) * 0.025 * shake;

    // intro: layers settle like paper dropped on a table
    layers.forEach((L, k) => {
      const p = reduced ? 1 : ease(Math.min(1, Math.max(0, (it - k * 0.12) / 0.8)));
      if (L.userData.z0 === undefined) L.userData.z0 = L.position.z;
      L.position.z = L.userData.z0 + (1 - p) * 2.5;
      L.material.opacity = p;
      L.visible = p > 0.01;
    });
    const lp = reduced ? 1 : back(Math.min(1, Math.max(0, (it - 0.9) / 0.9)));
    lidPivot.rotation.z = LID_ROT * lp + (reduced ? 0 : Math.sin(t * 0.8) * 0.03);
    lidPivot.position.y = 1.25 + LID_UP * lp + (reduced ? 0 : Math.sin(t * 0.9) * 0.03);
    lid.material.opacity = Math.min(1, it * 1.2);

    // hover
    const h = mouse.inside ? pick() : null;
    if (h !== hovered) { hovered = h; el.style.cursor = h ? "pointer" : hitsHead() ? "grab" : ""; }
    else if (!h && mouse.inside && frames % 6 === 0) el.style.cursor = hitsHead() ? "grab" : "";

    items.forEach((o) => {
      const u = o.userData;
      const k = u.i;
      const p = reduced ? 1 : back(Math.min(1, Math.max(0, (it - 1.2 - k * 0.09) / 0.7)));
      u.hover += ((hovered === o ? 1 : 0) - u.hover) * 0.15;
      // springy kick
      u.kick.addScaledVector(u.kv, dt);
      u.kv.addScaledVector(u.kick, -dt * 60).multiplyScalar(Math.pow(0.02, dt));
      const bob = reduced ? 0 : Math.sin(t * (0.9 + (k % 4) * 0.17) + k) * 0.045;
      o.position.set(u.base.x + u.kick.x * 0.25, u.base.y + bob + u.hover * 0.12 + u.kick.y * 0.25, u.base.z + u.hover * 0.5 + u.kick.z * 0.25);
      const sway = reduced ? 0 : Math.sin(t * 0.7 + k * 1.3) * 0.12;
      o.rotation.set(u.rot.x + sway * 0.4 + u.kick.y * 0.3, u.rot.y + sway + u.hover * 0.5 + u.kick.x * 0.6 + (u.spin && !reduced ? (u.ang = (u.ang || 0) + dt * (2.5 + u.hover * 12)) : 0), u.rot.z + u.kick.x * 0.2);
      o.scale.setScalar(u.s * p * (1 + u.hover * 0.14));
      o.visible = p > 0.01;
      if (u.wings && !reduced) { const f = Math.abs(Math.sin(t * (hovered === o ? 26 : 2.2))) * (hovered === o ? 0.9 : 0.12); u.wings.forEach((w) => { w.rotation.y = -w.userData.sx * f; w.rotation.z = w.userData.sx * (0.12 + f * 0.5); }); }
    });
    scraps.forEach((s, k) => {
      const b = s.userData.base;
      const p = reduced ? 1 : ease(Math.min(1, Math.max(0, (it - 1.6 - k * 0.1) / 0.6)));
      s.position.set(b[0], b[1] + (reduced ? 0 : Math.sin(t * 0.6 + k) * 0.08), b[2] + (1 - p) * 2);
      s.rotation.z = reduced ? k : t * s.userData.spin * 0.3 + k;
      s.material.opacity = p;
    });

    // hover label position
    if (hovered) {
      hovered.getWorldPosition(v3); v3.y += 0.42; v3.project(camera);
      onHover(hovered.userData.id, (v3.x * 0.5 + 0.5) * vw, (-v3.y * 0.5 + 0.5) * vh);
    } else onHover(null);

    renderer.render(scene, camera);
  }
  function start() { if (!running) { running = true; clock.getDelta(); frame(); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize();
  const thumbsOut = {};
  renderer.setClearColor(0x000000, 0);
  return { start, stop, resize, thumbs: thumbsOut, jostle, setPointer, pointerOut: () => { mouse.inside = false; ndc.set(9, 9); }, pointerIn: () => (mouse.inside = true) };
}
