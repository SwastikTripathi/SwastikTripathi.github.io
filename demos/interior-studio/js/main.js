import * as THREE from "three";
import { gsap } from "gsap";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { STUDIO, SERVICES, PROJECTS, PROCESS, PACKAGES } from "./data.js";
import { buildWorld, DOORS, EYE, WINDOW } from "./world.js";
import { setAniso } from "./textures.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const portrait = () => innerWidth < 820 || innerHeight > innerWidth * 1.25;
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const projects = PROJECTS;

const ROOMS = [
  { key: "studio", nav: "Studio", name: "The entrance", view: [[4.8, EYE, -1.5], [5.5, 1.78, -9]] },
  { key: "services", nav: "Services", name: "The study", view: [[14.1, EYE, -1.9], [15.25, 1.75, -9]] },
  { key: "work", nav: "Portfolio", name: "The living room", view: [[22.4, EYE, -1.2], [27.2, 1.95, -9]] },
  { key: "process", nav: "Process", name: "The reading room", view: [[30.4, EYE, -10.5], [25.6, 1.45, -17.6]] },
  { key: "packages", nav: "Packages", name: "The long hall", view: [[15.0, EYE, -9.55], [15.0, 1.9, -18]] },
  { key: "book", nav: "Book a visit", name: "The garden room", view: [[7.7, EYE, -10.5], [4.2, 1.55, -18]] },
];
const OUTSIDE = [[13.2, 3.1, 18.5], [8.6, 2.4, 0]];
const OUTSIDE_M = [[9.0, 2.7, 31], [7.4, 2.6, 0]];

// ---------------------------------------------------------------- markup
function projectDetail(p, i) {
  return `<p class="pd-meta"><span>${pad(i + 1)} / ${pad(projects.length)}</span><span>${esc(p.kind)} · ${esc(p.year)}</span></p>
    <h3 class="pd-title" style="--acc:${p.color}">${esc(p.title)}</h3>
    <p class="pd-role">${esc(p.place)}, Bengaluru · ${esc(p.size)}</p>
    <p class="pd-tag">${esc(p.tagline)}</p>
    <p class="pd-blurb">${esc(p.blurb)}</p>
    <ul class="chips" aria-label="Materials">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
}
const servicesList = () => `<ol class="strengths">${SERVICES.map((s, k) => `<li><span class="n">${pad(k + 1)}</span><div><b>${esc(s.k)}</b><span>${esc(s.v)}</span></div></li>`).join("")}</ol>`;
const processList = () => `<ol class="tl">${PROCESS.map(([k, v], i) => `<li><span class="r-m">${pad(i + 1)} ${esc(k)}</span><span class="r-t">${esc(v)}</span></li>`).join("")}</ol>`;
const packagesList = () => `<ul class="pk">${PACKAGES.map((p) => `<li><div><b>${esc(p.name)}</b><span>${esc(p.what)}</span></div><p><em>${esc(p.price)}</em><span>${esc(p.unit)}</span></p></li>`).join("")}</ul>
    <p class="fine">Prices include design, material and labour, exclude GST and appliances. Every quote is itemised; nothing is a surprise at handover.</p>`;
const bookForm = (id) => `<form class="bk" id="${id}" novalidate>
      <div class="bk-g">
        <label>Your name<input name="name" autocomplete="name" required></label>
        <label>Mobile<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91 98XXX XXXXX" required></label>
        <label>Home<select name="home"><option>2BHK apartment</option><option>3BHK apartment</option><option>Villa or bungalow</option><option>One or two rooms</option><option>Office</option></select></label>
        <label>Budget<select name="budget"><option>Under ₹ 5 lakh</option><option selected>₹ 5 to 15 lakh</option><option>₹ 15 to 30 lakh</option><option>Above ₹ 30 lakh</option></select></label>
        <label>Locality<input name="area" placeholder="Whitefield, Bengaluru"></label>
        <label>Preferred date<input name="date" type="date"></label>
      </div>
      <fieldset class="bk-v"><legend>Where should we meet?</legend>
        <label><input type="radio" name="where" value="site" checked><span>At my home</span></label>
        <label><input type="radio" name="where" value="studio"><span>At the studio</span></label>
        <label><input type="radio" name="where" value="video"><span>On video</span></label>
      </fieldset>
      <button class="btn btn-solid" type="submit">Book the consultation</button>
      <p class="bk-ok" role="status" aria-live="polite"></p>
      <p class="fine">A demo: booking shows a confirmation here and sends nothing.</p>
    </form>`;

function renderMarkup() {
  $("#oKicker").textContent = `Lights on in Whitefield`;
  $("#o-name").innerHTML = `<span>Jaali</span> <span>Studio</span>`;
  $("#oRole").textContent = STUDIO.role;
  $("#oHead").textContent = STUDIO.headline;

  $("#roomsNav").innerHTML = ROOMS.map((r, i) => `<button type="button" data-room="${i}"><i>${pad(i + 1)}</i>${r.nav}</button>`).join("");

  const panels = [];
  panels.push(`
    <p class="kicker">Room 01 · ${ROOMS[0].name}</p>
    <h2 class="p-name" id="h-studio">${esc(STUDIO.name)}</h2>
    <p class="p-role">${esc(STUDIO.role)} · ${esc(STUDIO.location)}</p>
    <p class="lead">${esc(STUDIO.headline)}</p>
    <p class="body">${esc(STUDIO.intro)}</p>
    <p class="status"><span class="dot" aria-hidden="true"></span>${esc(STUDIO.status)}</p>
    <div class="cta"><button class="btn btn-solid" type="button" data-room="2">See the living room <span aria-hidden="true">&rarr;</span></button><button class="btn" type="button" data-room="5">Book a visit</button></div>`);
  panels.push(`
    <p class="kicker">Room 02 · ${ROOMS[1].name}</p>
    <h2 class="p-h" id="h-services">What we do</h2>
    ${servicesList()}
    <div class="cta"><button class="btn" type="button" data-room="4">See packages and prices <span aria-hidden="true">&rarr;</span></button></div>`);
  panels.push(`
    <p class="kicker">Room 03 · ${ROOMS[2].name}</p>
    <h2 class="p-h" id="h-work">Rooms we have finished</h2>
    <div class="pd" id="pd" aria-live="polite">${projectDetail(projects[0], 0)}</div>
    <div class="pd-nav"><button type="button" id="pPrev" aria-label="Previous project">&larr;</button><button type="button" id="pNext" aria-label="Next project">&rarr;</button><span class="pd-hint">Pick a frame to walk up to it</span></div>
    <ol class="pgrid">${projects.map((p, i) => `<li><button type="button" data-proj="${i}" style="--acc:${p.color}"><i>${pad(i + 1)}</i>${esc(p.title)}</button></li>`).join("")}</ol>`);
  panels.push(`
    <p class="kicker">Room 04 · ${ROOMS[3].name}</p>
    <h2 class="p-h" id="h-process">How we work</h2>
    <p class="body">Five steps, one site lead, and a fixed timeline written into the contract. Most full homes take twelve to sixteen weeks from the first visit.</p>
    ${processList()}`);
  panels.push(`
    <p class="kicker">Room 05 · ${ROOMS[4].name}</p>
    <h2 class="p-h" id="h-packages">Packages</h2>
    ${packagesList()}
    <div class="cta"><button class="btn btn-solid" type="button" data-room="5">Book a consultation <span aria-hidden="true">&rarr;</span></button></div>`);
  panels.push(`
    <p class="kicker">Room 06 · ${ROOMS[5].name}</p>
    <h2 class="p-h" id="h-book">Book a consultation</h2>
    <p class="body">An hour with one of our designers, at your home, our studio or on video. ₹ 15,000, adjusted against your project if you go ahead.</p>
    ${bookForm("bk1")}
    <p class="fine">${esc(STUDIO.location)} · ${esc(STUDIO.phone)} · ${esc(STUDIO.email)} · Mon to Sat, 10 am to 7 pm</p>`);
  $("#panels").innerHTML = panels.map((h, i) => `<section class="panel" data-panel="${i}" aria-labelledby="h-${ROOMS[i].key}" inert><div class="panel-in">${h}</div></section>`).join("");

  $("#evBody").innerHTML = `
    <header class="ev-hero"><p class="kicker">${esc(STUDIO.location)}</p><h2>${esc(STUDIO.name)}</h2><p class="p-role">${esc(STUDIO.role)}</p>
      <p class="lead">${esc(STUDIO.headline)}</p><p>${esc(STUDIO.intro)}</p><p class="status"><span class="dot" aria-hidden="true"></span>${esc(STUDIO.status)}</p></header>
    <section id="ev-services"><h3>Services</h3>${servicesList()}</section>
    <section id="ev-work"><h3>Portfolio</h3>${projects.map((p, i) => `<article class="ev-p" style="--acc:${p.color}">${projectDetail(p, i)}</article>`).join("")}</section>
    <section id="ev-process"><h3>Process</h3>${processList()}</section>
    <section id="ev-packages"><h3>Packages</h3>${packagesList()}</section>
    <section id="ev-book"><h3>Book a consultation</h3>${bookForm("bk2")}<p class="fine">${esc(STUDIO.location)} · ${esc(STUDIO.phone)} · ${esc(STUDIO.email)}</p></section>`;

  const cells = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]], cx = [0, 10, 20, 34];
  $("#plan").innerHTML = `<svg viewBox="-1.5 -1.5 37 21" aria-hidden="true">
    ${cells.map(([c, r], i) => `<rect data-room="${i}" x="${cx[c]}" y="${r * 9}" width="${cx[c + 1] - cx[c]}" height="9"/><text x="${(cx[c] + cx[c + 1]) / 2}" y="${r * 9 + 5.6}">${pad(i + 1)}</text>`).join("")}
    ${DOORS.map((d) => d.d[0] ? `<line class="door" x1="${d.p[0]}" y1="${-d.p[1] - 0.75}" x2="${d.p[0]}" y2="${-d.p[1] + 0.75}"/>` : `<line class="door" x1="${d.p[0] - 0.75}" y1="${-d.p[1]}" x2="${d.p[0] + 0.75}" y2="${-d.p[1]}"/>`).join("")}
    <line class="door win" x1="${WINDOW.x - 1.2}" y1="0" x2="${WINDOW.x + 1.2}" y2="0"/>
    <g id="me"><path d="M0 0 L-3 5 A6 6 0 0 0 3 5 Z" class="cone"/><circle r="0.9"/></g></svg>`;

  // consultation forms: local confirmation only
  $$("form.bk").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(f), ok = $(".bk-ok", f);
    $$("[aria-invalid]", f).forEach((x) => x.removeAttribute("aria-invalid"));
    const bad = [];
    if (!d.get("name").trim()) { bad.push("your name"); f.name.setAttribute("aria-invalid", "true"); }
    if (d.get("phone").replace(/\D/g, "").length < 8) { bad.push("a mobile number"); f.phone.setAttribute("aria-invalid", "true"); }
    if (bad.length) { ok.className = "bk-ok err"; ok.textContent = `Please add ${bad.join(" and ")}.`; return; }
    const where = { site: "at your home", studio: "at our Indiranagar studio", video: "on a video call" }[d.get("where")];
    const when = d.get("date") ? new Date(d.get("date") + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "a day that suits you";
    ok.className = "bk-ok on";
    ok.innerHTML = `<b>Thank you, ${esc(d.get("name").trim().split(" ")[0])}.</b> Consultation JS-${String(Date.now()).slice(-4)} requested ${where} on ${esc(when)}, for ${/^[0-9]/.test(d.get("home")) ? "a " + esc(d.get("home")) : esc(d.get("home").replace(/^One/, "one").replace(/^Villa/, "a villa").replace(/^Office/, "an office"))}. On a real site a designer would call to confirm within a day. This demo sent nothing.`;
    $("button[type=submit]", f).textContent = "Request noted";
  }));
}
renderMarkup();

// ---------------------------------------------------------------- state
let room = -1;            // -1 = outside
let proj = 0;
let busy = false, queued = null;
let world, renderer, composer, camera, bloom;
const baseQ = new THREE.Quaternion();
const offset = { x: 0, y: 0 };
const par = { x: 0, y: 0, tx: 0, ty: 0 };
const body = document.body;

const qLook = (from, to) => {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...from), new THREE.Vector3(...to), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
};
const v3 = (a) => new THREE.Vector3(...a);

function viewFor(i) {
  if (i === 2 && proj >= 0 && galleryFocus) {
    const f = world.frames[proj], back = portrait() ? 4.2 : 3.4;
    return [[f.x, Math.min(EYE + 0.1, f.y * 0.4 + 1.0), f.z + back], [f.x, f.y, f.z]];
  }
  const v = ROOMS[i].view;
  if (portrait() && i >= 0) { // step back a little on phones
    const p = v3(v[0]), t = v3(v[1]), d = p.clone().sub(t).setY(0).normalize().multiplyScalar(i === 4 ? 0.2 : 0.9);
    return [p.add(d).toArray(), v[1]];
  }
  return v;
}
let galleryFocus = false;

function targetOffset() {
  const w = innerWidth, h = innerHeight;
  if (portrait()) return room < 0 ? { x: 0, y: -0.23 * h } : { x: 0, y: 0.24 * h };
  const panelW = Math.min(500, w * 0.38) + 40;
  return { x: -(room < 0 ? Math.min(560, w * 0.42) : panelW) / 2, y: 0 };
}
function applyOffset() {
  if (!camera) return;
  camera.setViewOffset(innerWidth, innerHeight, offset.x, offset.y, innerWidth, innerHeight);
}
function tweenOffset(d = 1.2) {
  const t = targetOffset();
  if (reduced || d === 0) { Object.assign(offset, t); applyOffset(); return; }
  gsap.to(offset, { x: t.x, y: t.y, duration: d, ease: "power3.inOut", onUpdate: applyOffset });
}

// ---------------------------------------------------------------- travel
function buildPath(from, to) {
  const pts = [camera.position.clone()];
  let cur = from;
  if (cur < 0) {
    pts.push(new THREE.Vector3(7.0, 2.6, 9.5), new THREE.Vector3(5.1, 1.98, 2.4), new THREE.Vector3(WINDOW.x, 1.9, 0.2), new THREE.Vector3(4.9, 1.78, -0.9));
    cur = 0;
  }
  const step = Math.sign(to - cur);
  while (cur !== to) {
    const di = step > 0 ? cur : cur - 1, d = DOORS[di], s = step;
    const dir = new THREE.Vector3(d.d[0] * s, 0, d.d[1] * s);
    const c = new THREE.Vector3(d.p[0], EYE, d.p[1]);
    pts.push(c.clone().addScaledVector(dir, -1.3), c.clone(), c.clone().addScaledVector(dir, 1.3));
    cur += step;
  }
  pts.push(v3(viewFor(to)[0]));
  // drop near-duplicates
  return pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.25);
}

function travel(pts, qEnd, { tangent = true, speed = 4.6, min = 1.2, max = 5.2, center = true } = {}) {
  return new Promise((resolve) => {
    if (pts.length < 2) pts.push(pts[0].clone().add(new THREE.Vector3(0, 0, 0.001)));
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
    const len = curve.getLength(), dur = Math.min(max, Math.max(min, len / speed));
    const q0 = baseQ.clone(), qa = new THREE.Quaternion(), tmp = new THREE.Vector3(), m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
    const st = { t: 0 }, off0 = { ...offset };
    const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    gsap.to(st, {
      t: 1, duration: dur, ease: "power2.inOut",
      onUpdate() {
        const t = st.t, p = curve.getPointAt(t);
        if (tangent) {
          const tg = curve.getTangentAt(Math.min(0.999, t + 0.02));
          tg.y *= 0.35;
          m.lookAt(p, tmp.copy(p).add(tg), up); qa.setFromRotationMatrix(m);
          const q = q0.clone().slerp(qa, sm(0, 0.22, t)).slerp(qEnd, sm(0.68, 1, t));
          baseQ.copy(q);
        } else baseQ.copy(q0).slerp(qEnd, sm(0, 1, t));
        p.y += Math.sin(t * len * 2.1) * 0.022 * Math.sin(Math.PI * t);
        // look straight down the path while walking, then make room for the panel on arrival
        if (center) {
          const to = targetOffset(), k0 = 1 - sm(0, 0.25, t), k1 = sm(0.62, 1, t);
          offset.x = off0.x * k0 * (1 - k1) + to.x * k1; offset.y = off0.y * k0 * (1 - k1) + to.y * k1; applyOffset();
        }
        camera.position.copy(p);
      },
      onComplete: resolve,
    });
  });
}

function setActiveUI(i) {
  $$("#roomsNav button").forEach((b, k) => b.setAttribute("aria-current", k === i ? "true" : "false"));
  $$("#plan rect").forEach((r, k) => r.classList.toggle("on", k === i));
  $("#hudN").textContent = pad(i + 1); $("#hudName").textContent = ROOMS[i].name;
}
function showPanel(i) {
  $$(".panel").forEach((p, k) => {
    const on = k === i;
    p.classList.toggle("on", on);
    if (on) { p.removeAttribute("inert"); p.querySelector(".panel-in").scrollTop = 0; } else p.setAttribute("inert", "");
  });
}

async function goTo(i, { focus = false } = {}) {
  i = Math.max(0, Math.min(ROOMS.length - 1, i));
  if (busy) { queued = i; return; }
  if (i === room && !galleryFocus) return;
  busy = true;
  const from = room;
  galleryFocus = false;
  body.classList.remove("outside"); body.classList.add("inside", "moving");
  showPanel(-1);
  setActiveUI(i);
  room = i;
  if (reduced || !world) tweenOffset(0);
  const v = viewFor(i), qEnd = qLook(v[0], v[1]);
  if (reduced || !world) {
    await fadeJump(v, qEnd);
  } else {
    await travel(buildPath(from, i), qEnd, from < 0 ? { speed: 6.5, min: 3.2, max: 6.2 } : {});
  }
  body.classList.remove("moving");
  showPanel(i);
  history.replaceState(null, "", "#" + ROOMS[i].key);
  if (focus) { const h = $(`.panel[data-panel="${i}"] h2`); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  busy = false;
  if (queued !== null) { const q = queued; queued = null; if (q !== room) goTo(q, { focus }); }
}

function fadeJump(v, qEnd) {
  return new Promise((res) => {
    const f = $("#fade");
    f.classList.add("on");
    setTimeout(() => { camera.position.set(...v[0]); baseQ.copy(qEnd); f.classList.remove("on"); setTimeout(res, 260); }, 260);
  });
}

async function focusProject(k) {
  proj = (k + projects.length) % projects.length;
  $("#pd").innerHTML = projectDetail(projects[proj], proj);
  $$(".pgrid button").forEach((b, n) => b.setAttribute("aria-pressed", n === proj ? "true" : "false"));
  if (room !== 2) { galleryFocus = true; await goTo(2); return; }
  if (busy) return;
  galleryFocus = true; busy = true;
  const v = viewFor(2), qEnd = qLook(v[0], v[1]);
  if (reduced) await fadeJump(v, qEnd);
  else {
    const a = camera.position.clone(), b = v3(v[0]);
    const mid = a.clone().lerp(b, 0.5); mid.z = Math.max(a.z, b.z) + 0.35;
    await travel([a, mid, b], qEnd, { tangent: false, speed: 2.4, min: 0.9, max: 1.8, center: false });
  }
  busy = false;
}

// ---------------------------------------------------------------- input
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-room]");
  if (r && !r.closest("#everything")) { e.preventDefault(); goTo(+r.dataset.room, { focus: e.detail === 0 }); return; }
  const pj = e.target.closest("[data-proj]");
  if (pj) { focusProject(+pj.dataset.proj); return; }
  if (e.target.closest("[data-open-all]")) { e.preventDefault(); openAll(true); }
});
$("#enterBtn").addEventListener("click", () => goTo(0, { focus: true }));
$("#pPrev").addEventListener("click", () => focusProject(proj - 1));
$("#pNext").addEventListener("click", () => focusProject(proj + 1));
$("#plan").addEventListener("click", (e) => { const r = e.target.closest("rect"); if (r) goTo(+r.dataset.room); });

const next = (d) => {
  if (!$("#everything").hidden) return;
  if (room < 0) { if (d > 0) goTo(0); return; }
  goTo(room + d);
};

let wheelAcc = 0, lastNav = 0;
addEventListener("wheel", (e) => {
  if (!$("#everything").hidden) return;
  const sc = e.target.closest && e.target.closest(".panel-in");
  if (sc) {
    const down = e.deltaY > 0;
    if ((down && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) || (!down && sc.scrollTop > 0)) return;
  }
  wheelAcc += e.deltaY;
  const now = performance.now();
  if (Math.abs(wheelAcc) > 70 && now - lastNav > 1100 && !busy) { next(Math.sign(wheelAcc)); lastNav = now; wheelAcc = 0; }
  clearTimeout(next._t); next._t = setTimeout(() => (wheelAcc = 0), 220);
}, { passive: true });

let ts = null;
addEventListener("touchstart", (e) => { if (e.target.closest(".panel-in,#everything,.top")) { ts = null; return; } ts = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
addEventListener("touchend", (e) => {
  if (!ts) return;
  const t = e.changedTouches[0], dx = t.clientX - ts[0], dy = t.clientY - ts[1]; ts = null;
  if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx)) next(dy < 0 ? 1 : -1);
  else if (Math.abs(dx) > 60 && room === 2) focusProject(proj + (dx < 0 ? 1 : -1));
}, { passive: true });

addEventListener("keydown", (e) => {
  if (!$("#everything").hidden) { if (e.key === "Escape") openAll(false); return; }
  if (e.target.closest && e.target.closest("a,button") && (e.key === "Enter" || e.key === " ")) return;
  if (["ArrowDown", "PageDown"].includes(e.key)) { e.preventDefault(); next(1); }
  else if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); next(-1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); room === 2 ? focusProject(proj + 1) : next(1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); room === 2 ? focusProject(proj - 1) : next(-1); }
  else if (e.key === "Enter" && room < 0) goTo(0, { focus: true });
  else if (e.key === "Home") goTo(0); else if (e.key === "End") goTo(ROOMS.length - 1);
});

addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") return;
  par.tx = (e.clientX / innerWidth - 0.5) * 2; par.ty = (e.clientY / innerHeight - 0.5) * 2;
}, { passive: true });

// everything overlay
let lastFocus = null;
function openAll(open) {
  const ev = $("#everything");
  if (open) { lastFocus = document.activeElement; ev.hidden = false; body.classList.add("ev-open"); ev.querySelector(".ev-in").scrollTop = 0; $("#evClose").focus(); }
  else { ev.hidden = true; body.classList.remove("ev-open"); (lastFocus || $("#enterBtn")).focus?.({ preventScroll: true }); }
}
$("#evClose").addEventListener("click", () => openAll(false));
$("#everything").addEventListener("click", (e) => { if (e.target.id === "everything") openAll(false); });
$("#everything").addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const f = $$("#everything a, #everything button"), a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
});

// ---------------------------------------------------------------- boot
const loader = $("#loader"), lbar = $("#lbar");
let loaded = false;
function doneLoading() {
  if (loaded) return; loaded = true;
  loader.classList.add("gone"); setTimeout(() => loader.remove(), 1000);
  body.classList.add("ready");
}
const failsafe = setTimeout(doneLoading, 7000);
const progress = (p) => (lbar.style.transform = `scaleX(${p})`);

async function boot() {
  progress(0.15);
  try {
    await Promise.race([
      Promise.all(['500 80px "Fraunces Variable"', 'italic 300 80px "Fraunces Variable"', '400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"', '500 20px "Inter Tight Variable"'].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* system fonts are fine */ }
  progress(0.4);
  await new Promise((r) => requestAnimationFrame(r));
  try { initGL(); } catch (e) {
    console.warn("WebGL unavailable, showing the plain house", e);
    body.classList.add("no-gl");
  }
  progress(1);
  clearTimeout(failsafe);
  setTimeout(doneLoading, 300);
  const start = ROOMS.findIndex((r) => "#" + r.key === location.hash);
  if (start >= 0) { setTimeout(() => goTo(start), 600); }
}

function initGL() {
  const canvas = $("#gl");
  const mobile = portrait() || coarse;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.6 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

  world = buildWorld({ person: STUDIO, strengths: SERVICES, projects, writing: [{ live: true, where: "How we work", title: "From first visit to keys in hand" }], timeline: PACKAGES, mobile });
  camera = new THREE.PerspectiveCamera(fov(), innerWidth / innerHeight, 0.05, 400);
  const O = portrait() ? OUTSIDE_M : OUTSIDE;
  camera.position.set(...O[0]); baseQ.copy(qLook(...O));
  Object.assign(offset, targetOffset()); applyOffset();

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(world.scene, camera));
  if (!mobile) {
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.55, 0.6, 0.92);
    composer.addPass(bloom);
  }
  composer.addPass(new OutputPass());
  const px = renderer.getPixelRatio();
  world.starMat.uniforms.uPx.value = px; world.moteMat.uniforms.uPx.value = px;
  renderer.compile(world.scene, camera);

  addEventListener("resize", () => {
    renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight; camera.fov = fov(); camera.updateProjectionMatrix();
    tweenOffset(0);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
  start();
}
const fov = () => (innerHeight > innerWidth ? 64 : 50);

let raf = 0, last = 0, clockT = 0;
const parQ = new THREE.Quaternion(), parE = new THREE.Euler(0, 0, 0, "YXZ");
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
  clockT += dt;
  world.update(clockT);
  // gentle head-turn toward the cursor, plus breathing
  const k = 1 - Math.pow(0.0025, dt);
  par.x += (par.tx - par.x) * k; par.y += (par.ty - par.y) * k;
  const amt = reduced ? 0 : (body.classList.contains("moving") ? 0.3 : 1);
  parE.set(-par.y * 0.035 * amt + Math.sin(clockT * 0.6) * 0.003 * amt, -par.x * 0.06 * amt, 0);
  parQ.setFromEuler(parE);
  camera.quaternion.copy(baseQ).multiply(parQ);
  // casement sashes open as you approach
  const z = camera.position.z;
  const open = room < 0 && !body.classList.contains("moving") ? 0.08 + Math.sin(clockT * 0.8) * 0.03 : Math.min(1, Math.max(0, (11 - z) / 8));
  const ang = (1 - Math.pow(1 - open, 3)) * 1.85;
  for (const s of world.sashes) s.hinge.rotation.y = s.s * ang;
  // plan marker
  const me = $("#me");
  if (me) {
    me.style.display = camera.position.z > 0.3 ? "none" : "";
    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, "YXZ");
    me.setAttribute("transform", `translate(${camera.position.x} ${-camera.position.z}) rotate(${(e.y * 180) / Math.PI})`);
  }
  composer.render();
}
function start() { if (!raf && renderer) { last = 0; raf = requestAnimationFrame(frame); } }
function stop() { cancelAnimationFrame(raf); raf = 0; }

boot();
