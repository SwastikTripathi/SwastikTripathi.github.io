import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { renderSite, createMirror, drawBadge, tickerOffset } from "./site.js";

const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;

renderSite($("#s-main"));
const site = $("#site"), body = document.body;
const badge = $("#badge"), tkIn = $(".tk-in");
const mirror = createMirror(site);

const loader = $("#loader");
const hideLoader = () => loader.classList.add("gone");
setTimeout(hideLoader, 3000);

// live bits of the inner site run all the time (cheap), so DOM and screen stay in step
let liveT = 0;
function liveTick(t) {
  liveT = t;
  drawBadge(badge, t);
  if (tkIn) tkIn.style.transform = `translateX(${tickerOffset(t, mirror.tickW)}px)`;
}

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $("#gl"), antialias: true, powerPreference: "high-performance" }); }
catch (e) { renderer = null; }

// ------------------------------------------------------------------ state
let state = "desk"; // desk | flying-in | inside | flying-out
let p = 0; // 0 at the desk, 1 inside the screen
function goInside(instant = false) {
  if (state === "inside" || state === "flying-in") return;
  if (!renderer || instant || reduced) { p = 1; arrive(); return; }
  state = "flying-in"; body.classList.add("flying");
}
function arrive() {
  state = "inside";
  body.classList.remove("at-desk", "flying");
  body.classList.add("inside");
  site.focus({ preventScroll: true });
}
function goDesk() {
  if (state !== "inside") return;
  scrollTo(0, 0);
  body.classList.remove("inside"); body.classList.add("at-desk");
  requestAnimationFrame(() => mirror.build(innerWidth / innerHeight < 0.8 ? 900 : 1600));
  if (!renderer || reduced) { p = 0; state = "desk"; return; }
  state = "flying-out"; body.classList.add("flying");
}
$("#backBtn").addEventListener("click", goDesk);
$("#enterBtn").addEventListener("click", () => goInside());
$("#skip").addEventListener("click", (e) => { e.preventDefault(); goInside(true); });
site.addEventListener("focusin", () => { if (state === "desk") goInside(true); });
addEventListener("keydown", (e) => { if (state === "desk" && (e.key === "Enter" || e.key === " ") && e.target === body) { e.preventDefault(); goInside(); } });
addEventListener("wheel", (e) => { if (state === "desk" && e.deltaY > 12) goInside(); }, { passive: true });
let touchY = null;
addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
addEventListener("touchmove", (e) => { if (state === "desk" && touchY != null && touchY - e.touches[0].clientY > 40) { touchY = null; goInside(); } }, { passive: true });
if (location.hash && location.hash !== "#") goInside(true);

if (!renderer) {
  body.classList.add("no-gl");
  goInside(true);
  hideLoader();
  const t0 = performance.now();
  (function lite(now) { liveTick((now - t0) / 1000); requestAnimationFrame(lite); })(t0);
} else start();

function start() {
  const DPR = Math.min(devicePixelRatio || 1, coarse ? 1.6 : 2);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0f0d0c");
  scene.fog = new THREE.Fog("#0f0d0c", 3.2, 7);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.01, 20);
  const phone = () => innerWidth / innerHeight < 0.8;

  // ---------------------------------------------------------------- materials and textures
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const wood = tex(1024, 512, (g, w, h) => {
    g.fillStyle = "#5a3a24"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * h, a = 0.04 + Math.random() * 0.08;
      g.strokeStyle = Math.random() < 0.5 ? `rgba(30,16,8,${a})` : `rgba(140,96,60,${a})`;
      g.lineWidth = 0.6 + Math.random() * 2.2; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 6 + Math.sin(x * 0.02 + i * 3) * 1.5);
      g.stroke();
    }
  });
  const wall = tex(512, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.75);
    gr.addColorStop(0, "#2e2925"); gr.addColorStop(1, "#141210"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const d = g.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - 0.5) * 10; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0);
  });
  const print = tex(400, 500, (g, w, h) => {
    g.fillStyle = "#e9e4d8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1f9d58"; g.beginPath(); g.roundRect(w * 0.2, h * 0.14, w * 0.6, h * 0.42, 40); g.fill();
    g.beginPath(); g.moveTo(w * 0.3, h * 0.52); g.lineTo(w * 0.26, h * 0.64); g.lineTo(w * 0.42, h * 0.55); g.fill();
    g.fillStyle = "#f3f0e8"; for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(w * 0.3, h * (0.22 + i * 0.09), w * (0.4 - i * 0.08), h * 0.045, 9); g.fill(); }
    g.fillStyle = "#121212"; g.font = "800 34px Syne, sans-serif"; g.fillText("FEWER", 34, h - 74); g.fillText("NO-SHOWS.", 34, h - 38);
  });
  const M = {
    alu: new THREE.MeshStandardMaterial({ color: "#2a2b2e", metalness: 0.85, roughness: 0.32 }),
    alu2: new THREE.MeshStandardMaterial({ color: "#a9adb3", metalness: 0.9, roughness: 0.28 }),
    black: new THREE.MeshStandardMaterial({ color: "#0b0b0c", roughness: 0.4 }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55, metalness: 0.0 }),
    wall: new THREE.MeshStandardMaterial({ map: wall, roughness: 0.95 }),
    key: new THREE.MeshStandardMaterial({ color: "#d8d4cc", roughness: 0.6 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#c9a46a", metalness: 0.8, roughness: 0.35 }),
    pot: new THREE.MeshStandardMaterial({ color: "#b8643d", roughness: 0.85 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#2f6b3a", roughness: 0.6, side: THREE.DoubleSide }),
    mug: new THREE.MeshStandardMaterial({ color: "#efe9df", roughness: 0.35 }),
    coffee: new THREE.MeshStandardMaterial({ color: "#2b160b", roughness: 0.15 }),
    paper: new THREE.MeshStandardMaterial({ color: "#ece6da", roughness: 0.9 }),
    print: new THREE.MeshStandardMaterial({ map: print, roughness: 0.9 }),
    frame: new THREE.MeshStandardMaterial({ color: "#191716", roughness: 0.6 }),
  };
  const add = (geo, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
    (o.parent || scene).add(m); return m;
  };

  // ---------------------------------------------------------------- room
  add(new THREE.BoxGeometry(3.2, 0.06, 1.3), M.wood, 0, -0.03, 0.05);
  add(new THREE.PlaneGeometry(8, 4), M.wall, 0, 1.0, -0.62, { cast: false });
  add(new THREE.BoxGeometry(0.4, 0.5, 0.02), M.frame, 0.86, 0.84, -0.6);
  add(new THREE.PlaneGeometry(0.35, 0.445), M.print, 0.86, 0.84, -0.588, { cast: false });

  // ---------------------------------------------------------------- the device
  let screen, screenCenter = new THREE.Vector3(), screenH = 0, screenW = 0, deviceGroup = null, screenMat, screenTex, areaLight;
  const props = new THREE.Group(); scene.add(props);
  function buildDevice() {
    if (deviceGroup) { scene.remove(deviceGroup); deviceGroup.traverse((o) => o.geometry && o.geometry.dispose()); }
    deviceGroup = new THREE.Group(); scene.add(deviceGroup);
    const aspect = innerWidth / innerHeight;
    if (!phone()) {
      screenW = 0.92; screenH = screenW / aspect;
      const cy = 0.2 + screenH / 2, cz = -0.16;
      add(new RoundedBoxGeometry(screenW + 0.034, screenH + 0.034, 0.028, 4, 0.012), M.alu, 0, cy, cz, { parent: deviceGroup });
      add(new RoundedBoxGeometry(screenW + 0.01, screenH + 0.01, 0.002, 2, 0.004), M.black, 0, cy, cz + 0.0145, { parent: deviceGroup });
      add(new RoundedBoxGeometry(0.085, 0.34, 0.01, 2, 0.004), M.alu, 0, 0.17, cz - 0.075, { parent: deviceGroup, rx: -0.2 });
      add(new RoundedBoxGeometry(0.28, 0.012, 0.21, 2, 0.005), M.alu2, 0, 0.006, cz - 0.02, { parent: deviceGroup });
      screenCenter.set(0, cy, cz + 0.0158);
    } else {
      screenH = 0.165; screenW = screenH * aspect;
      const cy = 0.05 + screenH / 2, cz = 0.04;
      add(new RoundedBoxGeometry(screenW + 0.008, screenH + 0.008, 0.009, 4, 0.006), M.alu, 0, cy, cz, { parent: deviceGroup });
      // dock
      add(new RoundedBoxGeometry(0.075, 0.008, 0.06, 2, 0.003), M.alu, 0, 0.004, cz - 0.012, { parent: deviceGroup });
      add(new RoundedBoxGeometry(0.03, 0.055, 0.006, 2, 0.002), M.alu, 0, 0.032, cz - 0.022, { parent: deviceGroup, rx: -0.18 });
      add(new RoundedBoxGeometry(screenW * 0.9, 0.008, 0.016, 2, 0.003), M.alu, 0, 0.046, cz + 0.002, { parent: deviceGroup });
      screenCenter.set(0, cy, cz + 0.0047);
    }
    // the screen: the mirror canvas as a live texture, not tone mapped so it matches the page exactly
    const texW = phone() ? 900 : 1600;
    mirror.build(texW);
    if (screenTex) screenTex.dispose();
    screenTex = new THREE.CanvasTexture(mirror.canvas);
    screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
    screenTex.minFilter = THREE.LinearMipmapLinearFilter;
    screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
    screen = add(new THREE.PlaneGeometry(screenW, screenH), screenMat, screenCenter.x, screenCenter.y, screenCenter.z, { parent: deviceGroup, cast: false });
    // screen light on the desk
    if (areaLight) scene.remove(areaLight);
    areaLight = new THREE.RectAreaLight("#e8ecff", phone() ? 6 : 3.2, screenW, screenH);
    areaLight.position.copy(screenCenter).add(new THREE.Vector3(0, 0, 0.01));
    areaLight.lookAt(screenCenter.x, screenCenter.y, screenCenter.z + 1);
    scene.add(areaLight);
    buildProps();
  }

  // ---------------------------------------------------------------- props around it
  function buildProps() {
    props.clear();
    const ph = phone();
    const P = (x, z) => (ph ? [x * 0.26, z * 0.4 - 0.02] : [x, z]);
    // keyboard
    if (!ph) {
      const kb = new THREE.Group(); props.add(kb); kb.position.set(-0.02, 0, 0.3);
      add(new RoundedBoxGeometry(0.44, 0.012, 0.14, 2, 0.004), M.alu2, 0, 0.006, 0, { parent: kb });
      const keyGeo = new RoundedBoxGeometry(0.022, 0.006, 0.022, 1, 0.002);
      const keys = new THREE.InstancedMesh(keyGeo, M.key, 15 * 5); keys.castShadow = true;
      const mtx = new THREE.Matrix4(); let n = 0;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { mtx.makeTranslation(-0.196 + c * 0.028, 0.014, -0.05 + r * 0.026); keys.setMatrixAt(n++, mtx); }
      kb.add(keys);
      add(new THREE.CapsuleGeometry(0.022, 0.03, 6, 12), M.alu2, 0.33, 0.014, 0.32, { rx: Math.PI / 2, parent: props }).scale.set(1, 1, 0.45);
      // notebook and pen
      add(new THREE.BoxGeometry(0.2, 0.012, 0.27), M.paper, -0.46, 0.006, 0.28, { ry: 0.25, parent: props });
      add(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 8), M.black, -0.42, 0.016, 0.28, { rz: Math.PI / 2, ry: 0.9, parent: props });
    }
    // mug
    const [mx, mz] = ph ? [0.085, -0.03] : [0.52, 0.2];
    const mugR = ph ? 0.022 : 0.04, mugH = ph ? 0.05 : 0.09;
    add(new THREE.CylinderGeometry(mugR, mugR * 0.92, mugH, 28), M.mug, mx, mugH / 2, mz, { parent: props });
    add(new THREE.CylinderGeometry(mugR * 0.88, mugR * 0.88, 0.002, 28), M.coffee, mx, mugH - 0.008, mz, { parent: props });
    add(new THREE.TorusGeometry(mugR * 0.45, mugR * 0.13, 10, 20), M.mug, mx + (ph ? -mugR * 1.05 : mugR * 1.05), mugH * 0.55, mz, { parent: props });
    // plant
    const [px, pz] = ph ? [-0.08, -0.06] : [0.82, -0.22];
    const sc = ph ? 0.45 : 1;
    const plant = new THREE.Group(); plant.position.set(px, 0, pz); plant.scale.setScalar(sc); props.add(plant);
    add(new THREE.CylinderGeometry(0.085, 0.065, 0.16, 28), M.pot, 0, 0.08, 0, { parent: plant });
    add(new THREE.CylinderGeometry(0.078, 0.078, 0.01, 24), M.coffee, 0, 0.155, 0, { parent: plant });
    const leafGeo = new THREE.SphereGeometry(1, 12, 16);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2, tilt = 0.08 + (i % 3) * 0.08, hgt = 0.22 + ((i * 37) % 10) / 60;
      const lf = add(leafGeo, M.leaf, Math.cos(a) * 0.025, 0.16 + hgt / 2, Math.sin(a) * 0.025, { parent: plant });
      lf.scale.set(0.022, hgt / 2, 0.006); lf.rotation.set(Math.sin(a) * tilt, a, -Math.cos(a) * tilt);
    }
    // lamp
    if (!ph) {
      const L = new THREE.Group(); L.position.set(-0.86, 0, -0.18); props.add(L);
      add(new THREE.CylinderGeometry(0.085, 0.095, 0.022, 32), M.lamp, 0, 0.011, 0, { parent: L });
      const arm = (a, b) => { const d = new THREE.Vector3().subVectors(b, a); const m = add(new THREE.CylinderGeometry(0.008, 0.008, d.length(), 10), M.lamp, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { parent: L }); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
      const e1 = new THREE.Vector3(0.05, 0.5, -0.05), e2 = new THREE.Vector3(0.3, 0.66, 0.12);
      arm(new THREE.Vector3(0, 0.02, 0), e1); arm(e1, e2);
      add(new THREE.SphereGeometry(0.016, 12, 12), M.lamp, e1.x, e1.y, e1.z, { parent: L });
      const shade = add(new THREE.ConeGeometry(0.075, 0.12, 28, 1, true), M.lamp, e2.x + 0.03, e2.y - 0.03, e2.z + 0.02, { parent: L, rz: 0.5, rx: -0.25 });
      shade.material = M.lamp.clone(); shade.material.side = THREE.DoubleSide;
      const bulb = add(new THREE.SphereGeometry(0.022, 16, 16), new THREE.MeshBasicMaterial({ color: "#fff2d6" }), e2.x + 0.045, e2.y - 0.075, e2.z + 0.03, { parent: L, cast: false });
      spot.position.set(-0.86 + e2.x + 0.05, e2.y - 0.07, -0.18 + e2.z + 0.03);
    } else {
      spot.position.set(-0.3, 0.5, 0.25);
    }
    spot.intensity = ph ? 2.6 : 5;
    spot.target.position.set(ph ? 0 : -0.25, 0, ph ? 0.05 : 0.2);
  }

  // ---------------------------------------------------------------- lights
  scene.add(new THREE.HemisphereLight("#3b3f4a", "#1a120c", 0.55));
  const spot = new THREE.SpotLight("#ffcf94", 5, 3.2, 0.95, 0.7, 1.6);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; spot.shadow.radius = 4;
  scene.add(spot, spot.target);
  const rim = new THREE.DirectionalLight("#90a4ff", 0.5); rim.position.set(1.5, 1.4, -1.2); scene.add(rim);
  const fill = new THREE.PointLight("#ffb27a", 0.6, 3, 2); fill.position.set(1.2, 0.8, 1.2); scene.add(fill);

  // ---------------------------------------------------------------- post
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.28, 0.6, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---------------------------------------------------------------- camera poses
  const idle = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  const inside = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  function poses() {
    const ph = phone();
    camera.fov = ph ? 38 : 30;
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    if (ph) { idle.pos.set(0.0, 0.25, 0.62); idle.look.set(0, 0.11, 0); }
    else { idle.pos.set(0.0, 0.66, 2.05); idle.look.set(0, 0.42, 0); }
    const d = (screenH / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    inside.pos.copy(screenCenter).add(new THREE.Vector3(0, 0, d * 0.992));
    inside.look.copy(screenCenter);
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setSize(innerWidth, innerHeight);
    bloom.resolution.set(innerWidth / 2, innerHeight / 2);
    buildDevice(); poses();
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });

  // ---------------------------------------------------------------- pointer
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let hover = false;
  addEventListener("pointermove", (e) => {
    mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5;
    if (state !== "desk") return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    hover = !!(screen && ray.intersectObject(screen).length);
    body.classList.toggle("hover-screen", hover);
  }, { passive: true });
  $("#desk").addEventListener("click", (e) => {
    if (state !== "desk") return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (screen && ray.intersectObject(screen).length) goInside();
    else if (coarse) goInside(); // on touch, any tap on the scene goes in
  });

  // ---------------------------------------------------------------- loop
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let last = performance.now(), t0 = last, first = true, texClock = 0;
  const FLY = 1.55;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(loop); } });
  function loop(now) {
    if (document.hidden) return;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    const t = (now - t0) / 1000;
    liveTick(t);
    if (state === "inside") { requestAnimationFrame(loop); return; } // the DOM site is showing; the 3D desk sleeps
    if (state === "flying-in") { p = Math.min(1, p + dt / FLY); if (p >= 1) { arrive(); } }
    if (state === "flying-out") { p = Math.max(0, p - dt / (FLY * 0.8)); if (p <= 0) { state = "desk"; body.classList.remove("flying"); } }
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;

    // screen texture, refreshed at ~30 fps
    texClock += dt;
    if (texClock > 1 / 30 || first) { texClock = 0; mirror.paint(t); screenTex.needsUpdate = true; }

    const e = ease(p);
    const par = reduced ? 0 : (1 - e);
    pos.copy(idle.pos).add(new THREE.Vector3(mouse.x * 0.22 * par, -mouse.y * 0.1 * par, 0));
    if (!reduced && state === "desk") pos.y += Math.sin(t * 0.5) * 0.006;
    pos.lerp(inside.pos, e);
    look.copy(idle.look).lerp(inside.look, Math.min(1, e * 1.25));
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(look);
    bloom.strength = 0.28 * (1 - e);
    screenMat.color.setScalar(THREE.MathUtils.lerp(hover && state === "desk" ? 0.89 : 0.84, 1, e));
    if (state === "inside") { requestAnimationFrame(loop); return; }
    composer.render();
    if (first) { first = false; setTimeout(hideLoader, 300); }
    requestAnimationFrame(loop);
  }

  resize();
  document.fonts.ready.then(() => { mirror.build(phone() ? 900 : 1600); });
  requestAnimationFrame(loop);
}
