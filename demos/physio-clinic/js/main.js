import { HeatSim, FieldGL, ramp } from "./field.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const pad = (n) => String(n).padStart(2, "0");
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const toC = (h) => 31.2 + h * 7.4; // skin-ish display temperature for a heat value

document.documentElement.classList.toggle("is-touch", coarse);

// ---------------------------------------------------------------- conditions (also the pain points on the body)
// x, y: position on the abstract figure, x in figure heights from the centre line, y from the top of the head
const COND = [
  { id: "neck", key: "Neck", x: 0, y: 0.155, title: "Neck pain and a stiff upper back", desc: "Usually desk posture, phone neck or a bad night's sleep. We loosen it up, then strengthen the deep neck and upper back muscles so it stays loose.", plan: "Usually 4 to 6 sessions", price: 900, hot: 34 },
  { id: "shoulder", key: "Shoulder", x: -0.125, y: 0.215, title: "Frozen shoulder and rotator cuff pain", desc: "Pain lifting your arm or sleeping on that side. Frozen shoulder needs patience and the right dose of stretching, not forcing it.", plan: "Usually 8 to 12 sessions", price: 900, hot: 62 },
  { id: "back", key: "Lower back", x: 0.012, y: 0.44, title: "Lower back pain and slipped disc", desc: "The most common reason people walk in. Most back pain, even with a disc bulge on the scan, gets better with the right movement and strength work.", plan: "Usually 6 to 8 sessions", price: 900, hot: 88 },
  { id: "elbow", key: "Elbow and wrist", x: 0.2, y: 0.37, title: "Tennis elbow and wrist pain from desk work", desc: "Pain gripping a mug, a racket or a mouse. Load the tendon gradually, fix the desk setup, and it settles.", plan: "Usually 4 to 6 sessions", price: 900, hot: 46 },
  { id: "knee", key: "Knee", x: -0.066, y: 0.715, title: "Knee pain, ACL and post-surgery rehab", desc: "Runner's knee, meniscus trouble, or rehab after ACL reconstruction. We test strength and hop symmetry before you go back to sport.", plan: "12 to 24 sessions after surgery", price: 1050, hot: 74 },
  { id: "ankle", key: "Ankle", x: 0.062, y: 0.915, title: "Ankle sprains that keep coming back", desc: "One bad sprain often leads to the next. Balance and calf work rebuild the ankle so it stops rolling.", plan: "Usually 6 to 8 sessions", price: 900, hot: 56 },
];

// condition list
$("#condList").innerHTML = COND.map((c, k) => `
  <li style="--hot:${c.hot}%">
    <span class="r-ch">CH ${pad(k + 1)}</span>
    <span class="r-k">${c.key}</span>
    <span class="r-v">${c.desc}<em>${c.plan} &middot; from ${inr(c.price)} a session</em></span>
    <span class="r-strip" aria-hidden="true"></span>
  </li>`).join("");

// headings warm up as they come into view
const warmIO = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("on")), { threshold: 0.6 });
$$(".warm, .readings li, .log li").forEach((el) => warmIO.observe(el));

// ---------------------------------------------------------------- hero field
const hero = $("#hero");
const canvas = $("#field");
const cross = $("#cross");
const pinsEl = $("#pins");
let gl = null;
try { gl = new FieldGL(canvas); } catch (e) { document.body.classList.add("no-gl"); }

const S = { w: 0, h: 0, sp: 9, cols: 0, rows: 0, R: 5, sim: null, fig: null, spots: [] };
const P = { x: -1, y: -1, px: -1, py: -1, inside: false, last: -1e9 };
const G = { x: 0, y: 0, px: null, py: null, t: 0 };
let visible = true, raf = 0, t0 = performance.now(), lastT = t0, acc = 0, frame = 0;
let sweep = reduced ? 1 : 0;
let sel = 2, userPicked = false, lastAuto = 0;

// pins
pinsEl.innerHTML = COND.map((c, k) => `<button type="button" class="pin" data-k="${k}" aria-pressed="false"><i aria-hidden="true"></i><span>${c.key}</span></button>`).join("");
const pins = $$(".pin", pinsEl);
const panel = $("#panel");
function select(k, byUser) {
  sel = k;
  const c = COND[k];
  panel.setAttribute("aria-live", byUser ? "polite" : "off");
  $("#pKey").textContent = c.key;
  $("#pTitle").textContent = c.title;
  $("#pDesc").textContent = c.desc;
  $("#pPlan").textContent = c.plan;
  $("#pPrice").textContent = `from ${inr(c.price)} a session`;
  pins.forEach((p, i) => { p.classList.toggle("on", i === k); p.setAttribute("aria-pressed", String(i === k)); });
  panel.classList.remove("flash"); void panel.offsetWidth; panel.classList.add("flash");
  if (S.sim && S.spots[k]) { const s = S.spots[k]; S.sim.splat(s.x / S.sp, s.y / S.sp, S.R * 1.6, 0.8); }
}
pinsEl.addEventListener("click", (e) => {
  const b = e.target.closest(".pin"); if (!b) return;
  userPicked = true; select(+b.dataset.k, true); P.last = performance.now();
  preArea(COND[+b.dataset.k].key);
});

// figure layout in hero px
function layoutFigure() {
  const { w, h } = S;
  const copy = $(".hero-copy");
  if (w >= 900) {
    const FH = Math.min(h - 170, 780);
    return { cx: w * 0.7, top: (h - FH) / 2 + 14, FH };
  }
  const top = 78, bottom = copy.offsetTop - 18;
  const FH = Math.max(260, bottom - top);
  return { cx: w * 0.5, top, FH };
}

function buildBase() {
  const { cols, rows, sp, w, h } = S;
  const sim = new HeatSim(cols, rows);
  const rnd = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const u = i / cols, v = j / rows;
    const a = 0.5 + 0.5 * Math.sin(u * 4.1 + Math.sin(v * 3.3) * 1.7) * Math.cos(v * 3.2 - u * 1.3);
    const floor = 0.05 + 0.05 * a * (0.55 + 0.45 * v) + rnd(i, j) * 0.02;
    sim.amb[j * cols + i] = floor; sim.h[j * cols + i] = floor;
  }
  // abstract body, seen from behind, drawn as body heat
  const F = layoutFigure();
  S.fig = F;
  const c = document.createElement("canvas"); c.width = cols; c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true });
  const k = F.FH / sp;
  x.translate(F.cx / sp, F.top / sp); x.scale(k, k);
  x.lineCap = "round"; x.lineJoin = "round";
  const cap = (ax, ay, bx, by, r, a) => { x.globalAlpha = a; x.lineWidth = r * 2; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); };
  x.strokeStyle = "#fff"; x.fillStyle = "#fff";
  // limbs first, cooler
  for (const s of [-1, 1]) {
    cap(s * 0.14, 0.215, s * 0.19, 0.36, 0.033, 0.72);   // upper arm
    cap(s * 0.19, 0.36, s * 0.222, 0.5, 0.026, 0.62);     // forearm
    x.globalAlpha = 0.55; x.beginPath(); x.ellipse(s * 0.228, 0.535, 0.024, 0.036, 0, 0, 7); x.fill();
    cap(s * 0.058, 0.5, s * 0.066, 0.715, 0.05, 0.78);     // thigh
    cap(s * 0.066, 0.715, s * 0.062, 0.915, 0.035, 0.66);  // shin
    x.globalAlpha = 0.5; x.beginPath(); x.ellipse(s * 0.068, 0.952, 0.03, 0.018, 0, 0, 7); x.fill();
  }
  // torso and pelvis, warmest
  x.globalAlpha = 0.95;
  x.beginPath();
  x.moveTo(-0.03, 0.17); x.quadraticCurveTo(-0.11, 0.175, -0.135, 0.205);
  x.quadraticCurveTo(-0.13, 0.31, -0.088, 0.39); x.quadraticCurveTo(-0.1, 0.46, -0.108, 0.515);
  x.quadraticCurveTo(0, 0.55, 0.108, 0.515); x.quadraticCurveTo(0.1, 0.46, 0.088, 0.39);
  x.quadraticCurveTo(0.13, 0.31, 0.135, 0.205); x.quadraticCurveTo(0.11, 0.175, 0.03, 0.17); x.closePath(); x.fill();
  cap(0, 0.11, 0, 0.18, 0.028, 0.9);                       // neck
  x.globalAlpha = 0.9; x.beginPath(); x.ellipse(0, 0.068, 0.05, 0.06, 0, 0, 7); x.fill(); // head
  const d = x.getImageData(0, 0, cols, rows).data;
  for (let q = 0; q < cols * rows; q++) sim.base[q] = (d[q * 4 + 3] / 255) * 0.42;
  // spine line, faintly cooler so the back reads as a back
  S.spots = COND.map((p) => ({ x: F.cx + p.x * F.FH, y: F.top + p.y * F.FH }));
  S.sim = sim;
  pins.forEach((b, i) => { const s = S.spots[i]; b.style.transform = `translate(${s.x}px, ${s.y}px)`; b.classList.toggle("left", w < 900 ? s.x > w * 0.5 + 4 : COND[i].x < -0.02 || COND[i].x <= 0.02); });
}

function resize() {
  const r = hero.getBoundingClientRect();
  S.w = r.width; S.h = r.height;
  const mobile = S.w < 700;
  S.sp = mobile ? 5 : S.w > 1800 ? 10 : 8;
  S.R = mobile ? 4.5 : 4.2;
  S.cols = Math.ceil(S.w / S.sp) + 1; S.rows = Math.ceil(S.h / S.sp) + 1;
  const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
  buildBase();
  if (gl) gl.resize(S.w, S.h, dpr, S.cols, S.rows, S.sp);
  if (reduced && gl && S.sim) drawStill();
}

// pointer: mouse and pen via pointer events, touch via touch events so scrolling still works
function setPointer(cx, cy) {
  const r = hero.getBoundingClientRect();
  const x = cx - r.left, y = cy - r.top;
  P.inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
  if (!P.inside) { P.px = P.py = -1; return; }
  P.x = x; P.y = y; P.last = performance.now();
}
addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") setPointer(e.clientX, e.clientY); }, { passive: true });
document.addEventListener("pointerleave", () => { P.inside = false; P.px = P.py = -1; });
hero.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch" || !S.sim || e.target.closest("a,button")) return;
  setPointer(e.clientX, e.clientY);
  S.sim.splat(P.x / S.sp, P.y / S.sp, S.R * 1.7, reduced ? 0.4 : 0.9);
  nearestPin(P.x, P.y);
});
const onTouch = (e) => { const t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); };
hero.addEventListener("touchstart", (e) => { onTouch(e); P.px = P.py = -1; }, { passive: true });
hero.addEventListener("touchmove", onTouch, { passive: true });
hero.addEventListener("touchend", () => { P.inside = false; P.px = P.py = -1; P.last = performance.now(); }, { passive: true });
function nearestPin(x, y) {
  let best = -1, bd = 1e9;
  S.spots.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = i; } });
  if (best >= 0 && bd < S.fig.FH * 0.09) { userPicked = true; select(best, true); }
}

const el = { spVal: $("#spVal"), spTag: $("#spTag"), max: $("#roMax"), avg: $("#roAvg"), scMax: $("#scMax"), scMin: $("#scMin"), tick: $("#scTick"), clock: $("#clock") };

function pulse(time, dt) {
  // each pain point throbs on its own beat; the chosen one burns brightest
  const sim = S.sim, sp = S.sp;
  S.spots.forEach((s, i) => {
    const on = i === sel;
    const beat = Math.max(0, Math.sin(time * (on ? 3.2 : 1.7) + i * 1.9));
    const amt = (on ? 0.05 : 0.016) * beat * beat * dt * 60;
    if (amt > 0.0005) sim.splat(s.x / sp, s.y / sp, S.R * (on ? 1.25 : 0.95), amt);
  });
}

function tick(now) {
  raf = 0;
  if (!visible || document.hidden || !S.sim) return;
  raf = requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const sim = S.sim, sp = S.sp;
  const time = (now - t0) / 1000;

  if (sweep < 1) {
    sweep = Math.min(1, sweep + dt / 1.15);
    const cx = sweep * (S.cols + 12) - 6;
    for (let j = 1; j < S.rows - 1; j += 2) sim.splat(cx, j, 3.2, 0.05);
  }

  const idle = now - P.last > 1800;
  let hx = -1, hy = -1, label = "SP1";
  if (P.inside && !idle) {
    hx = P.x; hy = P.y;
    if (P.px >= 0) sim.stroke(P.px / sp, P.py / sp, hx / sp, hy / sp, S.R, 0.07);
    sim.splat(hx / sp, hy / sp, S.R * 0.8, 0.014 * dt * 60);
    P.px = hx; P.py = hy; G.px = null;
  } else if (time > 0.8) {
    // scanner: drifts to the chosen pain point and circles it
    if (!userPicked && now - lastAuto > 5200) { lastAuto = now; if (time > 2) select((sel + 1) % COND.length, false); }
    const s = S.spots[sel];
    G.t += dt;
    const rr = S.fig.FH * 0.035;
    const tx = s.x + Math.cos(G.t * 2.4) * rr, ty = s.y + Math.sin(G.t * 2.4) * rr;
    G.x += (tx - G.x) * Math.min(1, dt * 3.2); G.y += (ty - G.y) * Math.min(1, dt * 3.2);
    if (G.px != null) sim.stroke(G.px / sp, G.py / sp, G.x / sp, G.y / sp, S.R * 0.8, 0.05);
    G.px = G.x; G.py = G.y;
    hx = G.x; hy = G.y; label = COND[sel].key.split(" ")[0].toUpperCase();
  }
  pulse(time, dt);

  acc += dt;
  const breath = 1 + 0.06 * Math.sin(time * 1.6);
  let n = 0;
  while (acc >= 1 / 60 && n < 3) { sim.step(0.15, 0.988, breath); acc -= 1 / 60; n++; }
  if (n === 3) acc = 0;
  gl.draw(sim.h, sim.base, breath, time, 1);
  hud(hx, hy, label);
  frame++;
  if (frame === 2) hideLoader();
}

function hud(hx, hy, label) {
  const sim = S.sim, sp = S.sp;
  if (hx >= 0) {
    cross.style.transform = `translate3d(${hx - 32}px, ${hy - 32}px, 0)`;
    cross.classList.add("on");
    if ((frame & 3) === 0) {
      const v = sim.sample(hx / sp, hy / sp);
      el.spVal.textContent = toC(v).toFixed(1);
      el.spTag.textContent = label;
      const c = ramp(Math.min(1, v));
      cross.style.color = `rgb(${c.map(Math.round).join(",")})`;
    }
  } else cross.classList.remove("on");
  if ((frame % 6) === 0) {
    el.max.textContent = toC(sim.max).toFixed(1);
    el.avg.textContent = toC(sim.avg).toFixed(1);
    el.scMax.textContent = toC(Math.max(0.62, sim.max)).toFixed(1);
    el.scMin.textContent = toC(0.05).toFixed(1);
    el.tick.style.transform = `translateY(${(1 - Math.min(1, sim.max / 1.25)) * 100}%)`;
  }
}

// reduced motion: one settled still frame with every pain point lit, no scanner
function drawStill() {
  const sim = S.sim, sp = S.sp;
  S.spots.forEach((s, i) => sim.splat(s.x / sp, s.y / sp, S.R * (i === sel ? 1.4 : 1), i === sel ? 0.9 : 0.5));
  for (let i = 0; i < 6; i++) sim.step(0.15, 0.998, 1);
  gl.draw(sim.h, sim.base, 1, 0, 0);
  hud(-1, -1, "");
  hideLoader();
}

function start() {
  if (reduced) return;
  if (!raf && visible && !document.hidden && gl) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
}
new IntersectionObserver((es) => { visible = es[0].isIntersecting; start(); }, { threshold: 0 }).observe(hero);
document.addEventListener("visibilitychange", start);

let rT = 0;
addEventListener("resize", () => {
  clearTimeout(rT);
  rT = setTimeout(() => { const r = hero.getBoundingClientRect(); if (Math.abs(r.width - S.w) > 2 || Math.abs(r.height - S.h) > 120) resize(); }, 150);
});
if (reduced) pinsEl.addEventListener("click", () => S.sim && drawStill());

setInterval(() => {
  const d = new Date();
  el.clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${Math.floor(d.getMilliseconds() / 100)}`;
}, 100);

// loader, never hangs
let lp = 0;
const lpI = setInterval(() => { lp = Math.min(100, lp + 9 + Math.random() * 14); $("#lpct").textContent = String(Math.round(lp)).padStart(3, "0"); $("#lbar").style.transform = `scaleX(${lp / 100})`; }, 60);
function hideLoader() {
  clearInterval(lpI); $("#lpct").textContent = "100"; $("#lbar").style.transform = "scaleX(1)";
  setTimeout(() => $("#loader").classList.add("gone"), 120);
}
setTimeout(hideLoader, 2500);

async function boot() {
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1000))]); } catch (e) {}
  select(sel, false);
  resize();
  const s = S.spots[sel]; G.x = s ? s.x - 120 : 0; G.y = s ? s.y - 80 : 0;
  if (gl) start(); else hideLoader();
  initMinis();
}
boot();

// ---------------------------------------------------------------- physio monograms as small thermograms
function initMinis() {
  const minis = [];
  $$(".pj-thermo canvas").forEach((cv) => {
    const cols = 34, rows = 21;
    const sim = new HeatSim(cols, rows);
    const seed = +cv.dataset.seed;
    const rnd = (q) => { const s = Math.sin(seed * 91.7 + q * 17.3) * 43758.5453; return s - Math.floor(s); };
    const g = document.createElement("canvas"); g.width = cols; g.height = rows;
    const x = g.getContext("2d", { willReadFrequently: true });
    x.font = '700 15px "Space Grotesk Variable", system-ui, sans-serif';
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    x.fillText(cv.dataset.code, cols / 2, rows / 2 + 1);
    const d = x.getImageData(0, 0, cols, rows).data;
    const bx = 4 + rnd(1) * (cols - 8), by = 3 + rnd(2) * (rows - 6);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const q = j * cols + i;
      const blob = Math.exp(-((i - bx) ** 2 + (j - by) ** 2) / (30 + rnd(3) * 40)) * (0.22 + rnd(4) * 0.16);
      sim.amb[q] = 0.05 + 0.05 * (j / rows) + blob;
      sim.base[q] = (d[q * 4 + 3] / 255) * 0.42;
      sim.h[q] = sim.amb[q];
    }
    const m = { cv, sim, ctx: cv.getContext("2d"), cols, rows, active: 0, w: 0, h: 0, prev: null };
    minis.push(m);
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cols, (e.clientY - r.top) / r.height * rows]; };
    cv.parentElement.addEventListener("pointermove", (e) => {
      const p = pos(e);
      if (m.prev) sim.stroke(m.prev[0], m.prev[1], p[0], p[1], 3, reduced ? 0.05 : 0.1); else sim.splat(p[0], p[1], 3, 0.25);
      m.prev = p; wake(m);
    });
    cv.parentElement.addEventListener("pointerdown", (e) => { const p = pos(e); sim.splat(p[0], p[1], 4.5, 0.8); m.prev = p; wake(m); });
    cv.parentElement.addEventListener("pointerleave", () => { m.prev = null; });
  });
  const sizeAll = () => minis.forEach((m) => {
    const r = m.cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    m.w = r.width; m.h = r.height; m.cv.width = Math.round(r.width * dpr); m.cv.height = Math.round(r.height * dpr);
    m.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawMini(m);
  });
  sizeAll(); addEventListener("resize", sizeAll);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const m = minis.find((q) => q.cv === e.target);
    if (e.isIntersecting && !m.seen) {
      m.seen = true;
      if (!reduced) { const r = Math.random(); m.sim.splat(6 + r * (m.cols - 12), 5 + (1 - r) * (m.rows - 10), 5, 0.75); wake(m); }
    }
  }), { threshold: 0.4 });
  minis.forEach((m) => io.observe(m.cv));
}
const awake = new Set();
let mraf = 0;
function wake(m) { m.active = 150; awake.add(m); if (!mraf) mraf = requestAnimationFrame(miniLoop); }
function miniLoop() {
  mraf = 0;
  if (document.hidden) { awake.clear(); return; }
  awake.forEach((m) => { m.sim.step(0.14, 0.975, 1); drawMini(m); if (--m.active <= 0) awake.delete(m); });
  if (awake.size) mraf = requestAnimationFrame(miniLoop);
}
function drawMini(m) {
  const { ctx, sim, cols, rows, w, h } = m;
  if (!w) return;
  ctx.fillStyle = "#08060e"; ctx.fillRect(0, 0, w, h);
  const cw = w / cols, ch = h / rows, s = Math.min(cw, ch);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const q = j * cols + i, a = sim.h[q], b = sim.base[q];
    const t = Math.min(1.2, (a > b ? a + b * 0.3 : b + a * 0.3) * 1.25);
    const c = ramp(t);
    ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    ctx.beginPath(); ctx.arc((i + 0.5) * cw, (j + 0.5) * ch, s * (0.12 + 0.36 * Math.min(1, t / 0.95)), 0, 6.2832); ctx.fill();
  }
}

// ---------------------------------------------------------------- booking
const AREAS = [...COND.map((c) => c.key), "Hip or groin", "Not sure yet"];
const PLANS = [["Assessment", 900], ["Recovery 8", 7200], ["Sports rehab 12", 12600], ["Single session", 1100], ["Home visit", 1500]];
const bk = { step: 0, area: null, plan: null, day: null, slot: null };
$("#bkArea").innerHTML = AREAS.map((a) => `<label class="chip"><input type="radio" name="area" value="${a}"><span>${a}</span></label>`).join("");
$("#bkConcern").innerHTML = PLANS.map(([p, v]) => `<label class="chip"><input type="radio" name="plan" value="${p}"><span>${p}<small>${inr(v)}</small></span></label>`).join("");
const days = [];
{ const now = new Date(); for (let i = 1; days.length < 7; i++) { const d = new Date(now); d.setDate(now.getDate() + i); if (d.getDay() !== 0) days.push(d); } }
const fmtDay = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
$("#bkDays").innerHTML = days.map((d, i) => { const [w, ...rest] = fmtDay(d).split(" "); return `<label class="day"><input type="radio" name="day" value="${i}"><span><b>${w.replace(",", "")}</b>${rest.join(" ")}</span></label>`; }).join("");
function renderSlots(di) {
  const d = days[di], sat = d && d.getDay() === 6, out = [];
  for (let h = 7; h < (sat ? 14 : 21); h++) {
    if (h === 13 && !sat) continue;
    const label = `${((h + 11) % 12) + 1}:00 ${h < 12 ? "am" : "pm"}`;
    const taken = ((h * 5 + di * 11) % 4) === 0;
    out.push(`<label class="slot${taken ? " taken" : ""}"><input type="radio" name="slot" value="${label}"${taken ? " disabled" : ""}><span>${label}</span></label>`);
  }
  $("#bkSlots").innerHTML = out.join("");
}
renderSlots(0);
const form = $("#booker");
form.addEventListener("change", (e) => {
  const t = e.target;
  if (t.name === "area") bk.area = t.value;
  if (t.name === "plan") bk.plan = t.value;
  if (t.name === "day") { bk.day = +t.value; bk.slot = null; renderSlots(bk.day); }
  if (t.name === "slot") bk.slot = t.value;
  $("#bkErr").textContent = "";
});
function go(n) {
  bk.step = n;
  $$(".bk-pane", form).forEach((p) => p.classList.toggle("on", +p.dataset.step === n));
  $$(".bk-steps li", form).forEach((l, i) => { l.classList.toggle("on", i === n); l.classList.toggle("done", i < n); });
  $("#bkBack").disabled = n === 0;
  $("#bkNext").textContent = n === 3 ? "Request appointment" : "Continue";
  $(".bk-nav", form).hidden = n === 4;
}
$("#bkNext").addEventListener("click", () => {
  const err = $("#bkErr");
  if (bk.step === 0 && !bk.area) return (err.textContent = "Choose where it hurts.");
  if (bk.step === 1 && !bk.plan) return (err.textContent = "Choose what to book.");
  if (bk.step === 2 && (bk.day == null || !bk.slot)) return (err.textContent = "Pick a day and a time.");
  if (bk.step === 3) {
    const name = form.name.value.trim(), phone = form.phone.value.replace(/\D/g, "");
    if (name.length < 2) return (err.textContent = "Please add your name.");
    if (phone.length < 10) return (err.textContent = "Please add a 10 digit mobile number.");
    const ref = "BB-" + String(Math.floor(1000 + Math.random() * 9000));
    const price = PLANS.find((p) => p[0] === bk.plan)[1];
    $("#bkSummary").innerHTML = `<b>${name.replace(/[<>&]/g, "")}</b>, ${bk.plan.toLowerCase()} for ${bk.area.toLowerCase()}<br>${fmtDay(days[bk.day])} at ${bk.slot}<br>Reference ${ref} &middot; ${inr(price)}, pay at the clinic`;
  }
  go(bk.step + 1);
});
$("#bkBack").addEventListener("click", () => go(Math.max(0, bk.step - 1)));
$("#bkAgain").addEventListener("click", () => { form.reset(); Object.assign(bk, { area: null, plan: null, day: null, slot: null }); renderSlots(0); go(0); });
function preArea(a) { const inp = $$("#bkArea input").find((i) => i.value === a); if (inp && bk.step === 0) { inp.checked = true; bk.area = a; } }
function prePlan(p) { const inp = $$("#bkConcern input").find((i) => i.value === p); if (inp) { inp.checked = true; bk.plan = p; } }
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-pick]"); if (a) { prePlan(a.dataset.pick); go(0); return; }
  if (e.target.closest(".hero .btn-hot")) { preArea(COND[sel].key); prePlan("Assessment"); }
});
