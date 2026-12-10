import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import Lenis from 'lenis';
import { buildHand, makeHandMaterial, makeEnv } from './hand.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const isMobile = () => innerWidth <= 760;
const coarse = matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;

// =============== three ===============
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance', premultipliedAlpha: true });
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const DPR = Math.min(devicePixelRatio || 1, isMobile() ? 1.75 : 2);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight, false);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 60);
camera.position.set(0, 0, 10);
const VIS_H = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(15));
let W = innerWidth, H = innerHeight, VIS_W = VIS_H * W / H;
const toWorld = (px, py) => [(px / W - 0.5) * VIS_W, (0.5 - py / H) * VIS_H];

const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(-3, 5, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xff7a4a, 2.4); rim.position.set(4, -2, -5); scene.add(rim);

const rt = new THREE.WebGLRenderTarget(W * DPR, H * DPR, { type: THREE.HalfFloatType, samples: isMobile() ? 2 : 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(DPR);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), isMobile() ? 0.22 : 0.28, 0.45, 0.95);
// keep scene alpha: bloom adds light (rgb) only, so it glows over the page as premultiplied light
bloom.blendMaterial.blending = THREE.CustomBlending;
bloom.blendMaterial.blendSrc = THREE.OneFactor; bloom.blendMaterial.blendDst = THREE.OneFactor;
bloom.blendMaterial.blendSrcAlpha = THREE.ZeroFactor; bloom.blendMaterial.blendDstAlpha = THREE.OneFactor;
composer.addPass(bloom);
composer.addPass(new OutputPass());

// =============== pose state ===============
// finger curls 0 (straight) .. 1 (fist); splays; thumb fold t + abduction tA; hand orientation rx/ry/rz; scale multiplier sc
const P = { i: .1, m: .14, r: .18, p: .22, t: .15, tA: 0, iS: 0, mS: 0, rS: 0, pS: 0, rx: 0, ry: 0, rz: 0, sc: 1, hook: 0 };
const FINGER = {
  relaxed: { i: .1, m: .16, r: .22, p: .28, t: .12, tA: 0, iS: 0, mS: 0, rS: 0, pS: 0, hook: 0 },
  open: { i: 0, m: 0, r: 0, p: 0, t: 0, tA: 0, iS: -.06, mS: 0, rS: .06, pS: .16, hook: 0 },
  point: { i: 0, m: 1, r: 1, p: 1, t: .85, tA: .15, iS: 0, mS: 0, rS: 0, pS: 0, hook: 0 },
  call: { i: 1, m: 1, r: 1, p: 0, t: 0, tA: -.35, iS: 0, mS: 0, rS: 0, pS: .45, hook: 0 },
  deck: { i: .16, m: .22, r: .28, p: .34, t: .32, tA: .3, iS: .02, mS: 0, rS: 0, pS: .05, hook: 0 },
  walk: { i: .04, m: .04, r: 1, p: 1, t: 1, tA: .35, iS: .06, mS: -.06, rS: 0, pS: 0, hook: 0 },
};
const COUNT = (n) => ({ i: n >= 1 ? 0 : 1, m: n >= 2 ? 0 : 1, r: n >= 3 ? 0 : 1, p: n >= 4 ? 0 : 1, t: n >= 5 ? 0 : .95, tA: n >= 5 ? -.2 : .15, iS: n >= 2 ? -.08 : 0, mS: 0, rS: n >= 3 ? .06 : 0, pS: n >= 4 ? .18 : 0, hook: 0 });
const STAGES = {
  hero: { f: 'relaxed', o: { rx: .12, ry: -.42, rz: .14, sc: 1.3 }, follow: .3 },
  path: { f: 'walk', o: { rx: .05, ry: 1.5, rz: Math.PI - .06, sc: .9 }, follow: .05 },
  work: { f: 'deck', o: { rx: .15, ry: .05, rz: -.38, sc: .9 }, follow: .15 },
  oss: { f: 'point', o: { rx: .1, ry: 2.7, rz: 0, sc: .8 }, follow: 0 },
  skills: { f: 'open', o: { rx: .1, ry: -.3, rz: .1, sc: .95 }, follow: .15 },
  contact: { f: 'call', o: { rx: .1, ry: -.35, rz: -.42, sc: .98 }, follow: .2 },
};
const POINT_O = { rx: .1, ry: -.75, rz: 0 };

// =============== the hand ===============
let hand = null, mat = null, group = null, deck = null, deckTex = null, deckS = 0;
function makeCoverTexture() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 430;
  const g = c.getContext('2d');
  g.fillStyle = '#141210'; g.fillRect(0, 0, 300, 430);
  g.save(); g.translate(150, 215);
  for (let k = 0; k < 36; k++) { g.rotate(Math.PI * 2 / 36); g.fillStyle = k % 2 ? 'rgba(255,91,46,.85)' : 'rgba(240,235,226,.08)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-6, -260); g.lineTo(6, -260); g.fill(); }
  g.fillStyle = '#141210'; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ff5b2e'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f0ebe2'; g.font = '800 54px Syne, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ST', 0, 4);
  g.restore();
  g.strokeStyle = '#141210'; g.lineWidth = 34; g.strokeRect(0, 0, 300, 430);
  g.strokeStyle = 'rgba(240,235,226,.45)'; g.lineWidth = 2; g.strokeRect(20, 20, 260, 390);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let tipLocal = [-0.37, 1.88];

function initHand() {
  const env = makeEnv(renderer);
  const built = buildHand({ quality: isMobile() ? 0 : 1 });
  mat = makeHandMaterial(env, 0xff5b2e);
  const mesh = new THREE.SkinnedMesh(built.geo, mat);
  mesh.add(built.root);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(built.bones));
  mesh.frustumCulled = false;
  group = new THREE.Group();
  group.add(mesh);
  scene.add(group);
  hand = built;
  hand.mesh = mesh;
  // a deck of cards that lives in the palm during the Work section
  deckTex = makeCoverTexture();
  const side = new THREE.MeshStandardMaterial({ color: 0x6d675f, roughness: .6, metalness: 0 });
  const face = new THREE.MeshStandardMaterial({ map: deckTex, roughness: .38, metalness: .1, envMap: mat.envMap, envMapIntensity: .6 });
  const geo = new RoundedBoxGeometry(0.6, 0.86, 0.016, 2, 0.006);
  deck = new THREE.Group();
  for (let k = 0; k < 7; k++) {
    const c = new THREE.Mesh(geo, [side, side, side, side, face, face]);
    c.position.set((Math.random() - .5) * .02, (Math.random() - .5) * .02, k * 0.019);
    c.rotation.z = (Math.random() - .5) * .06;
    deck.add(c);
  }
  deck.position.set(-0.05, 0.66, 0.19);
  deck.rotation.z = 0.12;
  deck.scale.setScalar(0.001); deck.visible = false;
  hand.bones[0].add(deck);
  const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  hand.set = (bi, ax, az = 0) => {
    const b = hand.bones[bi];
    b.quaternion.copy(b.userData.rest).multiply(qa.setFromAxisAngle(X, ax)).multiply(qb.setFromAxisAngle(Z, az));
  };
}

const noise = (t, s) => Math.sin(t * 0.9 + s * 1.7) * 0.6 + Math.sin(t * 2.13 + s * 4.1) * 0.3 + Math.sin(t * 0.37 + s) * 0.4;
const extra = { i: 0, m: 0, r: 0, p: 0, t: 0 };
const WALK = { w: 0, ph: 0 };
function applyPose(time, amp) {
  const keys = ['i', 'm', 'r', 'p'];
  for (let k = 0; k < 4; k++) {
    const f = keys[k], ch = hand.chains[k];
    const c = clamp(P[f] + extra[f] + amp * 0.05 * noise(time, k), -0.15, 1.08);
    const lagN = amp * 0.05 * noise(time - 0.25, k + 0.5);
    const hook = P.hook;
    let a1 = c * 1.5 - hook * .4, a2 = (c + lagN) * 1.72 + hook * .9, a3 = (c + lagN * 1.4) * 1.05 + hook * .5;
    if (WALK.w > .001 && k < 2) {
      // legs: hip swings at the knuckle, knee bends on the swing-through
      const ph = WALK.ph + k * Math.PI;
      const w1 = Math.sin(ph) * .55, w2 = Math.max(0, Math.cos(ph)) * .9, w3 = w2 * .35;
      a1 += (w1 - a1) * WALK.w; a2 += (w2 - a2) * WALK.w; a3 += (w3 - a3) * WALK.w;
    }
    hand.set(ch.bones[1], a1, P[f + 'S']);
    hand.set(ch.bones[2], a2);
    hand.set(ch.bones[3], a3);
    hand.set(ch.bones[0], c * 0.06 * (k - 1.5) * 0.5);
  }
  const t = clamp(P.t + extra.t + amp * 0.04 * noise(time, 7), -0.2, 1.1);
  const tc = hand.chains[4];
  hand.set(tc.bones[1], t * 0.55 + P.tA * .2, -P.tA + t * 0.35);
  hand.set(tc.bones[2], t * 0.75);
  hand.set(tc.bones[3], t * 0.85);
}

// =============== stage / interaction state ===============
const st = {
  stage: null, stageEl: null, pointEl: null, pointUntil: 0, hoverEl: null, cursor: null, touching: false,
  pos: new THREE.Vector2(0, 0), vel: new THREE.Vector2(), aim: 0, pitch: 0, count: 1, lastWave: -10, booted: false,
};
let poseMode = '';
function tweenTo(obj, dur = .7, ease = 'power3.inOut') {
  if (reduce) dur = Math.min(dur, .25);
  return gsap.to(P, { ...obj, duration: dur, ease, overwrite: 'auto' });
}
function fingerPose(name) {
  return FINGER[name];
}
function settle(dur = .8) {
  const S = STAGES[st.stage] || STAGES.hero;
  poseMode = 'stage';
  tweenTo({ ...fingerPose(S.f), ...S.o }, dur);
}
function pointMode() {
  if (poseMode === 'point') return;
  poseMode = 'point';
  tweenTo({ ...FINGER.point, ...POINT_O, sc: .95 }, .55, 'power3.out');
}

function wave() {
  if (reduce) return;
  st.lastWave = performance.now();
  const base = STAGES.hero.o.rz;
  const tl = gsap.timeline();
  tl.to(P, { ...FINGER.open, ry: -.2, duration: .45, ease: 'power2.out' }, 0);
  const amps = [.5, -.18, .46, -.14, .36, -.08];
  amps.forEach((a, k) => tl.to(P, { rz: a, duration: .26, ease: 'sine.inOut' }, .2 + k * .26));
  tl.to(P, { i: .05, m: .03, duration: .18, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .25);
  tl.to(P, { rz: base, ...FINGER.relaxed, ry: STAGES.hero.o.ry, duration: .9, ease: 'power2.inOut' }, '+=0.05');
}

// =============== geometry helpers ===============
const tmpV = new THREE.Vector3();
function tipScreen(chain = 0) {
  if (!hand) return [W * .7, H * .5];
  const ch = hand.chains[chain], b = hand.bones[ch.bones[3]];
  const j = ch.dg.joints;
  const len = j[3].distanceTo(j[2]);
  tmpV.set(0, len, 0).applyMatrix4(b.matrixWorld).project(camera);
  return [(tmpV.x * .5 + .5) * W, (.5 - tmpV.y * .5) * H];
}
function deckScreen() {
  if (!deck || deckS < .3) return tipScreen(0);
  deck.children[deck.children.length - 1].getWorldPosition(tmpV).project(camera);
  return [(tmpV.x * .5 + .5) * W, (.5 - tmpV.y * .5) * H];
}
function stageAnchor(el) {
  const peek = el.dataset.m === 'peek' && isMobile();
  if (peek) return [W * .84, H * .93];
  if (el.dataset.stage === 'path' && !isMobile()) {
    const t = $('.tl').getBoundingClientRect();
    return [t.left - 14, H * .42];
  }
  const r = el.getBoundingClientRect();
  if (!r.width) return [W * .78, H * .55];
  return [r.left + r.width / 2, clamp(r.top + r.height / 2, H * (isMobile() ? .3 : .22), H * .7)];
}
function nearestPoint(el, ax, ay) {
  const r = el.getBoundingClientRect();
  const x = clamp(ax, r.left + 8, r.right - 8), y = clamp(ay, r.top + 6, r.bottom - 6);
  return [x, y, r];
}

// =============== section tracking ===============
const stageEls = $$('[data-stage]');
$$('.print-btn').forEach((b) => b.addEventListener('click', () => print()));
const sections = stageEls.map((el) => el.closest('section'));
const navLinks = $$('.nav nav a');
function pickStage() {
  const mid = H * .5;
  let best = 0;
  sections.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) best = k; });
  if (sections[sections.length - 1].getBoundingClientRect().top < H * .45) best = sections.length - 1;
  return best;
}
function onStageChange(name, el) {
  st.stage = name; st.stageEl = el;
  document.body.classList.toggle('peek', el.dataset.m === 'peek');
  navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + el.closest('section').id));
  if (!st.booted) return;
  const head = el.closest('section').querySelector('h2, h1');
  if (!reduce && !isMobile() && head && name !== 'hero' && !st.hoverEl) { st.pointEl = head; st.pointUntil = performance.now() + 1100; }
  else settle();
  if (name === 'hero' && performance.now() - st.lastWave > 9000) setTimeout(wave, 250);
}

// timeline items
const tlItems = () => $$('.tl > li');

// =============== input ===============
addEventListener('pointermove', (e) => { st.cursor = [e.clientX, e.clientY]; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { if (!coarse) st.cursor = null; });
addEventListener('touchstart', (e) => { st.touching = true; const t = e.touches[0]; st.cursor = [t.clientX, t.clientY]; }, { passive: true });
addEventListener('touchmove', (e) => { const t = e.touches[0]; st.cursor = [t.clientX, t.clientY]; }, { passive: true });
addEventListener('touchend', () => { st.touching = false; setTimeout(() => { if (!st.touching) st.cursor = null; }, 900); }, { passive: true });

function bindPointTargets() {
  $$('[data-point]').forEach((el) => {
    const on = () => { st.hoverEl = el; };
    const off = () => { if (st.hoverEl === el) st.hoverEl = null; };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
    el.addEventListener('pointerleave', off);
    el.addEventListener('focusin', on);
    el.addEventListener('focusout', off);
  });
}
bindPointTargets();

// =============== resize ===============
function resize() {
  W = innerWidth; H = innerHeight; VIS_W = VIS_H * W / H;
  camera.aspect = W / H; camera.updateProjectionMatrix();
  renderer.setSize(W, H, false);
  composer.setSize(W, H);
  bloom.resolution.set(W, H);
}
addEventListener('resize', resize);

// =============== frame loop ===============
const clock = new THREE.Clock();
let activeIdx = -1;
const qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), qx = new THREE.Quaternion();
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const wrapPI = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let lastHx = 0, lastHy = 0;

function baseScale() {
  return Math.min(0.5 * VIS_H / 2.7, 0.6 * VIS_W / 2.7);
}

function frame() {
  requestAnimationFrame(frame);
  if (document.hidden || !hand) return;
  const dt = Math.min(clock.getDelta(), 1 / 20);
  const time = clock.elapsedTime;
  const now = performance.now();

  const idx = pickStage();
  if (idx !== activeIdx) { activeIdx = idx; onStageChange(stageEls[idx].dataset.stage, stageEls[idx]); }

  const S = STAGES[st.stage];
  const [ax, ay] = stageAnchor(st.stageEl);
  WALK.w += ((st.stage === 'path' && poseMode === 'stage' ? 1 : 0) - WALK.w) * (1 - Math.exp(-dt * 6));
  const scale = baseScale() * P.sc * (isMobile() && st.stageEl.dataset.m === 'peek' ? .8 : 1);

  // who are we pointing at?
  let target = null;
  if (st.hoverEl && st.hoverEl.isConnected) target = st.hoverEl;
  else if (st.pointEl && now < st.pointUntil) target = st.pointEl;
  else if (st.pointEl) { st.pointEl = null; }
  if (!target && st.stage === 'oss' && !isMobile()) {
    // reads along: point at the entry nearest the stage height
    let best = null, bd = 1e9;
    $$('.oss-row').forEach((el) => { const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - ay); if (d < bd) { bd = d; best = el; } });
    target = best;
  }
  $$('.oss-row.on').forEach((el) => el !== target && el.classList.remove('on'));
  if (target && target.classList.contains('oss-row')) target.classList.add('on');

  let tx, ty, aimT;
  if (target) {
    pointMode();
    let [px, py, tr] = nearestPoint(target, ax, ay);
    if (target.closest('.card')) { px = tr.left + tr.width * .5; py = tr.top + tr.height * .42; }
    const [wx, wy] = toWorld(px, py);
    const [hx, hy] = toWorld(ax, ay);
    let dx = wx - hx, dy = wy - hy;
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const cx = tipLocal[0] * Math.cos(P.ry), cy = tipLocal[1] * Math.cos(P.rx);
    const reach = Math.hypot(cx, cy) * scale;
    // aim from the stage when the target is close; travel only as far as needed to reach it
    const aimOnly = !isMobile() && target.closest('.card');
    const near = reach * 1.15;
    const travel = aimOnly ? 0 : Math.max(0, len - near);
    const c0 = 0.3 * scale;
    tx = hx + dx * travel - dx * c0; ty = hy + dy * travel - dy * c0;
    aimT = Math.atan2(dy, dx) - Math.PI / 2 - Math.atan2(-cx, cy) - P.rz;
  } else {
    if (poseMode !== 'stage') settle(.7);
    const [hx, hy] = toWorld(ax, ay);
    // visual centre of the hand sits on the anchor
    const c = 0.85 * scale;
    const rzc = P.rz + st.aim;
    tx = hx + Math.sin(rzc) * c; ty = hy - Math.cos(rzc) * c;
    let fol = reduce ? 0 : S.follow;
    if (coarse && !st.touching && !st.cursor) fol = 0;
    if (st.cursor && fol > 0) {
      const [cx, cy] = toWorld(st.cursor[0], st.cursor[1]);
      let ox = (cx - hx) * fol, oy = (cy - hy) * fol;
      const lim = 1.6 * scale, l = Math.hypot(ox, oy);
      if (l > lim) { ox *= lim / l; oy *= lim / l; }
      tx += ox; ty += oy;
      aimT = clamp(-(cx - hx) * 0.07, -.3, .3);
      st.pitch += (clamp((cy - hy) * -0.05, -.25, .25) - st.pitch) * (1 - Math.exp(-dt * 4));
    } else aimT = 0;
    if (st.stage === 'path' && poseMode === 'stage') {
      // two fingers walk down the timeline as you scroll
      const ph = scrollY * 0.014;
      WALK.ph = ph;
      ty += Math.abs(Math.cos(ph)) * .05 * scale;
      const items = tlItems(); let on = -1;
      items.forEach((li, k) => { if (li.getBoundingClientRect().top < H * .62) on = k; });
      items.forEach((li, k) => li.classList.toggle('on', k === on));
    }
    if (false) {
      // ringing: little rocking bursts
      const ringPh = time % 2.6;
      aimT += ringPh < .7 ? Math.sin(ringPh * 34) * .07 * Math.sin(ringPh / .7 * Math.PI) : 0;
    }
    if (!reduce) { ty += Math.sin(time * 1.1) * .035; tx += Math.sin(time * .7) * .02; }
  }
  if (!target) st.pitch *= 1 - Math.min(1, dt * 2);

  // springs
  const k = reduce ? 9 : target ? 7 : 5.2;
  const prevX = st.pos.x, prevY = st.pos.y;
  if (!st.booted) { st.pos.set(tx, ty); }
  st.pos.x += (tx - st.pos.x) * (1 - Math.exp(-dt * k));
  st.pos.y += (ty - st.pos.y) * (1 - Math.exp(-dt * k));
  const vx = (st.pos.x - prevX) / Math.max(dt, 1e-3), vy = (st.pos.y - prevY) / Math.max(dt, 1e-3);
  st.vel.x += (vx - st.vel.x) * .2; st.vel.y += (vy - st.vel.y) * .2;
  st.aim += wrapPI(aimT - st.aim) * (1 - Math.exp(-dt * (target ? 9 : 4)));

  // secondary motion: drag leans the wrist, fingers trail
  const drag = reduce ? 0 : 1;
  const lean = clamp(st.vel.x * .045, -.35, .35) * drag;
  const trail = clamp(-st.vel.y * .035, -.12, .12) * drag;
  extra.i = trail; extra.m = trail * 1.1; extra.r = trail * 1.2; extra.p = trail * 1.3; extra.t = trail * .5;

  group.position.set(st.pos.x, st.pos.y, 0);
  group.scale.setScalar(scale);
  qz.setFromAxisAngle(AZ, P.rz + st.aim + lean);
  qy.setFromAxisAngle(AY, P.ry + (reduce ? 0 : Math.sin(time * .6) * .06));
  qx.setFromAxisAngle(AX, P.rx + st.pitch + clamp(st.vel.y * .03, -.2, .2) * drag);
  group.quaternion.copy(qz).multiply(qy).multiply(qx);
  applyPose(time, reduce ? 0 : 1);

  mat.userData.uniforms.uTime.value = time;
  const deckT = st.stage === 'work' && poseMode === 'stage' ? 1 : 0;
  deckS += (deckT - deckS) * (1 - Math.exp(-dt * 7));
  deck.visible = deckS > .01; deck.scale.setScalar(Math.max(deckS, .001));
  if (!(isMobile() && st.stageEl.dataset.m === 'peek')) composer.render();

  // move the page's spotlight with the hand
  const sx = (st.pos.x / VIS_W + .5) * W, sy = (.5 - (st.pos.y + 0.9 * scale) / VIS_H) * H;
  if (Math.abs(sx - lastHx) > 2 || Math.abs(sy - lastHy) > 2) {
    lastHx = sx; lastHy = sy;
    document.body.style.setProperty('--hx', sx.toFixed(0) + 'px');
    document.body.style.setProperty('--hy', sy.toFixed(0) + 'px');
  }
  if (!st.booted) st.booted = true;
}

// =============== boot ===============
function boot() {
  const num = $('.loader-num');
  let n = 0;
  const tick = setInterval(() => { n = Math.min(n + 7, 92); num.textContent = String(n).padStart(2, '0'); }, 40);
  requestAnimationFrame(() => setTimeout(() => {
    try {
      initHand();
    } catch (err) {
      console.warn('hand failed', err);
    }
    clearInterval(tick);
    num.textContent = '100';
    if (!reduce && !coarse) {
      lenis = new Lenis({ lerp: .1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    if (document.fonts) document.fonts.load('800 54px Syne').then(() => { if (deckTex) { const t = makeCoverTexture(); deckTex.image = t.image; deckTex.needsUpdate = true; } }).catch(() => {});
    $$('.nav a[href^="#"], .brand').forEach((a) => a.addEventListener('click', (e) => {
      const t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: 0, duration: 1.4 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }));
    setTimeout(() => {
      document.body.classList.remove('is-loading');
      if (hand) {
        Object.assign(P, FINGER.fist, { rz: .2, sc: .6, ry: -1.2 });
        requestAnimationFrame(frame);
        if (!reduce) {
          gsap.to(P, { sc: STAGES.hero.o.sc, ry: STAGES.hero.o.ry, duration: 1.3, ease: 'expo.out' });
          gsap.to(P, { ...FINGER.open, duration: .9, ease: 'back.out(1.4)', delay: .25, onComplete: () => { if (st.stage === 'hero') wave(); else settle(); } });
        } else settle(.01);
      }
      if (!reduce) {
        gsap.from('.hero-name span', { yPercent: 40, opacity: 0, duration: 1.2, stagger: .12, ease: 'expo.out' });
        gsap.from('.hero-bottom > *, .hero-top', { y: 24, opacity: 0, duration: 1, stagger: .08, delay: .3, ease: 'power3.out' });
      }
    }, 120);
  }, 30));
}
boot();

// debug hook for capture scripts
window.__hand = { P, st, tweenTo, wave, FINGER, get lenis() { return lenis; } };
