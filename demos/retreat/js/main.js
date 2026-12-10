import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RETREAT, STAYS, EXPERIENCES, inr } from "./data.js";
const projects = STAYS;
import { buildWorld } from "./world.js";

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const mobile = coarse || innerWidth < 760;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
if (coarse) document.body.classList.add("is-touch");

// ------------------------------------------------------------------ stations: where the camera stands for each section
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const steleZ = (k) => 25 + Math.floor(k / 2) * 8 + (k % 2) * 4;
const portrait = innerWidth / innerHeight < 0.8;
const ST = [
  { id: "hero", place: "The sun", pos: portrait ? V(0, 2.05, 4.6) : V(0.7, 2.1, 3.3), look: portrait ? V(0, 1.15, 0) : V(-0.95, 2.05, 0), side: "left" },
  { id: "about", place: "The sun court", pos: portrait ? V(0.4, 2.6, 9.4) : V(1.6, 2.5, 8.6), look: portrait ? V(0, 0.6, 0) : V(-0.3, 2.0, 0), side: "right" },
  ...projects.map((p, k) => { const s = k % 2 ? 1 : -1, z = steleZ(k);
    return portrait ? { id: p.id, place: p.title, pos: V(-s * 0.6, 2.4, z + 4.6), look: V(s * 4.2, 0.9, z - 0.4), side: "left", stele: k }
      : { id: p.id, place: p.title, pos: V(-s * 0.9, 2.3, z + 6.2), look: V(s * 2.6, 2.3, z - 4), side: s > 0 ? "left" : "right", stele: k }; }),
  { id: "experiences", place: "The avenue", pos: V(0, 5.5, 72), look: V(0, portrait ? 1 : 3.5, 18), side: "left" },
  { id: "plan", place: "The dunes", pos: V(-24, 10, 74), look: V(0, portrait ? 0 : 3, 24), side: "right" },
  { id: "getting", place: "The road in", pos: V(30, 14, 86), look: V(0, portrait ? 0 : 3, 26), side: "left" },
  { id: "contact", place: "From above", pos: V(14, 24, 98), look: V(0, portrait ? -2 : 3, 22), side: "left" },
];

// ------------------------------------------------------------------ content
const nights = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5));
const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date(); today.setHours(12);
const d1 = new Date(today.getTime() + 21 * 864e5), d2 = new Date(today.getTime() + 24 * 864e5);
function panel(s, i) {
  const n = `<p class="k"><span>${pad(i + 1)}</span><i>${esc(s.place)}</i></p>`;
  if (s.id === "hero") return `${n}
    <h1 class="name" id="h-hero">Dhora<br><em>desert retreat</em></h1>
    <p class="role">${esc(RETREAT.where)}</p>
    <p class="lead">Wake to the sun coming up over the dunes. Sleep under more stars than you knew there were.</p>
    <p class="body">Twenty-two rooms, tents and villas in sandstone and lime, forty minutes into the Thar. No television, a very good kitchen, and a sky that does the rest.</p>
    <p class="status"><b aria-hidden="true"></b>Open October to March. A few new-moon weekends left in January.</p>
    <p class="cue" aria-hidden="true"><span class="desk">Scroll to step back from the sun</span><span class="touch">Swipe up to step back from the sun</span></p>`;
  if (s.id === "about") return `${n}<h2 class="t" id="h-about">The retreat</h2>
    <p class="body">Built by local stonemasons from yellow Jaisalmer sandstone, around courtyards that stay cool through the afternoon. Water is harvested, power is solar, and most of the team grew up within ten kilometres.</p>
    <ol class="str">${[["Slow", "Three nights is the minimum. Most guests wish they had booked five."], ["Local", "Food from the village farms, music from the next village, guides who know every dune."], ["Quiet", "No generators, no loudspeakers, a no-phones terrace at sunset."], ["Well", "A hammam, daily yoga at the sun court, and Ayurvedic massage."]].map(([k, v], j) => `<li><span class="n">${ROMAN[j]}</span><b>${k}</b><span>${v}</span></li>`).join("")}</ol>`;
  if (s.stele !== undefined) { const p = STAYS[s.stele]; return `${n}
    <p class="meta"><span>${esc(p.sleeps)}</span><span>${esc(p.size)}</span></p>
    <h2 class="t" id="h-${p.id}" style="--c:${p.color}">${esc(p.title)}</h2>
    <p class="price"><b>${inr(p.price)}</b> per night, taxes extra</p>
    <p class="lead">${esc(p.tag)}</p>
    <p class="body">${esc(p.blurb)}</p>
    <ul class="stack">${p.feats.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <a class="link" href="#plan" data-stay="${p.id}">Plan a stay here <span aria-hidden="true">→</span></a>`; }
  if (s.id === "experiences") return `${n}<h2 class="t" id="h-experiences">Days in the desert</h2>
    <ul class="ex">${EXPERIENCES.map(([k, v, p]) => `<li><b>${esc(k)}</b><em>${esc(p)}</em><span>${esc(v)}</span></li>`).join("")}</ul>`;
  if (s.id === "plan") return `${n}<h2 class="t" id="h-plan">Plan your journey</h2>
    <form class="jp" id="jp" novalidate>
      <div class="jp-g">
        <label>Arrive<input type="date" name="in" value="${iso(d1)}" min="${iso(today)}"></label>
        <label>Leave<input type="date" name="out" value="${iso(d2)}" min="${iso(today)}"></label>
        <label>Stay<select name="stay">${STAYS.map((p) => `<option value="${p.id}">${esc(p.title)} · ${inr(p.price)}</option>`).join("")}</select></label>
        <label>Guests<select name="guests">${[1, 2, 3, 4, 5, 6].map((g) => `<option${g === 2 ? " selected" : ""}>${g}</option>`).join("")}</select></label>
      </div>
      <fieldset class="jp-x"><legend>Add to the stay</legend>${EXPERIENCES.map(([k, , p], j) => /₹/.test(p) ? `<label><input type="checkbox" name="x" value="${j}"><span>${esc(k)}</span></label>` : "").join("")}</fieldset>
      <label class="jp-w">Name<input name="name" autocomplete="name" placeholder="Your name"></label>
      <label class="jp-w">Mobile or email<input name="contact" placeholder="+91 98XXX XXXXX"></label>
      <div class="jp-sum" aria-live="polite"></div>
      <button class="link" type="submit">Send the enquiry</button>
      <p class="jp-ok" role="status"></p>
    </form>`;
  if (s.id === "getting") return `${n}<h2 class="t" id="h-getting">Getting here</h2>
    <ol class="tl">${[["By air", "Fly to Jaisalmer, 55 km, or Jodhpur, 290 km. We meet every flight."], ["By train", "Overnight trains reach Jaisalmer from Delhi and Jodhpur. Pickup from the station is free."], ["By road", "Five hours from Jodhpur on a good highway. The last 6 km are sand; we send a jeep."], ["Best time", "October to March. Days are warm, nights are cold, bring a jacket."]].map(([k, v]) => `<li><span>${k}</span>${v}</li>`).join("")}</ol>`;
  if (s.id === "contact") return `${n}<h2 class="t" id="h-contact">Write to us</h2>
    <p class="lead">A real person answers every enquiry, usually within a few hours.</p>
    <a class="mail" href="mailto:${RETREAT.email}">${esc(RETREAT.email)}</a>
    <p class="body">${esc(RETREAT.phone)} · Reservations desk, 9 am to 9 pm</p>
    <p class="foot">${esc(RETREAT.where)} · An invented retreat for a demo site</p>`;
  return "";
}
$("#sections").innerHTML = ST.map((s, i) => `<section class="st st-${s.side}${s.id === "hero" ? " st-hero" : ""}" id="${s.id}" aria-labelledby="h-${s.id}"><div class="panel">${panel(s, i)}</div></section>`).join("");
$("#rail").innerHTML = ST.map((s, i) => `<a href="#${s.id}" aria-label="${esc(s.place)}"><i></i><span>${esc(s.place)}</span></a>`).join("");

// journey planner: live estimate, local confirmation only
const jp = $("#jp"), sum = $(".jp-sum", jp);
function estimate() {
  const d = new FormData(jp), st = STAYS.find((p) => p.id === d.get("stay")), g = +d.get("guests");
  const nt = nights(d.get("in"), d.get("out")), rooms = st.id === "family" ? 1 : Math.ceil(g / (st.id === "haveli" ? 3 : 2));
  const room = st.price * nt * rooms, per = [0, 3200, 4800, 0, 6500, 2400];
  const extra = d.getAll("x").reduce((a, j) => a + per[+j] * g, 0), tax = Math.round((room + extra) * 0.18);
  sum.innerHTML = `<p><span>${nt} night${nt > 1 ? "s" : ""} · ${rooms} ${st.id === "family" ? "haveli" : rooms > 1 ? "rooms" : "room"}</span><b>${inr(room)}</b></p>${extra ? `<p><span>Experiences for ${g}</span><b>${inr(extra)}</b></p>` : ""}<p><span>GST 18%</span><b>${inr(tax)}</b></p><p class="tot"><span>Estimate</span><b>${inr(room + extra + tax)}</b></p>`;
  return { st, nt, g, total: room + extra + tax };
}
jp.addEventListener("input", estimate); estimate();
jp.addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = $(".jp-ok", jp), d = new FormData(jp);
  if (new Date(d.get("out")) <= new Date(d.get("in"))) { ok.className = "jp-ok err"; ok.textContent = "Your leaving date needs to be after your arrival."; return; }
  if (!d.get("name").trim() || d.get("contact").trim().length < 6) { ok.className = "jp-ok err"; ok.textContent = "Please add your name and a mobile number or email."; return; }
  const r = estimate();
  ok.className = "jp-ok on";
  ok.innerHTML = `<b>Thank you, ${esc(d.get("name").trim().split(" ")[0])}.</b> Enquiry DH-${String(Date.now()).slice(-5)} for the ${esc(r.st.title)}, ${r.nt} nights for ${r.g}, about ${inr(r.total)}. On a real site our desk would reply with availability. This demo sent nothing.`;
  $("button[type=submit]", jp).textContent = "Enquiry noted";
});
document.addEventListener("click", (e) => { const a = e.target.closest("[data-stay]"); if (a) { jp.stay.value = a.dataset.stay; estimate(); } });

document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
});
const panels = [...document.querySelectorAll(".st")];
const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)), { rootMargin: "-18% 0px -18% 0px" });
panels.forEach((p) => io.observe(p));

// ------------------------------------------------------------------ renderer
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
const DPR = Math.min(devicePixelRatio, mobile ? 1.5 : 1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2("#3b2733", mobile ? 0.011 : 0.0105);
const camera = new THREE.PerspectiveCamera(mobile ? 62 : 48, 1, 0.05, 900);
await Promise.all([document.fonts.load('600 46px "Fraunces Variable"'), document.fonts.load('600 22px "JetBrains Mono Variable"')]).catch(() => {});
const world = buildWorld(scene, { mobile, projects });

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), mobile ? 0.85 : 0.95, 0.75, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  bloom.resolution.set(Math.round(w * DPR / 2), Math.round(h * DPR / 2));
  camera.aspect = w / h; camera.fov = w / h < 0.8 ? 62 : 48; camera.updateProjectionMatrix();
  measure();
}

// ------------------------------------------------------------------ scroll -> camera
let anchors = [];
function measure() { anchors = panels.map((el) => el.offsetTop + el.offsetHeight / 2 - innerHeight / 2); }
const posCurve = new THREE.CatmullRomCurve3(ST.map((s) => s.pos), false, "centripetal", 0.5);
const lookCurve = new THREE.CatmullRomCurve3(ST.map((s) => s.look), false, "centripetal", 0.5);
function stationAt(y) {
  if (y <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i++) if (y < anchors[i + 1]) return i + (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
  return anchors.length - 1;
}
const ease = (x) => x * x * (3 - 2 * x);
let f = 0, fT = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });
const P = new THREE.Vector3(), T = new THREE.Vector3();
function placeCamera() {
  // hold each station a little, then glide to the next
  const i = Math.floor(f), fr = f - i;
  const g = Math.min(ST.length - 1, i + ease(Math.min(1, Math.max(0, (fr - 0.12) / 0.76))));
  const u = g / (ST.length - 1);
  posCurve.getPoint(u, P); lookCurve.getPoint(u, T);
  camera.position.copy(P);
  camera.position.x += mx * (0.25 + g * 0.06); camera.position.y -= my * (0.18 + g * 0.04);
  camera.lookAt(T);
  // the sun fades its corona as we step away, the beam appears
  world.beam.material.uniforms.uO.value = Math.min(1, Math.max(0, (g - 1.2) / 2));
  // close to the sun the bloom is held back so its surface stays readable; it blooms as we step away
  const near = Math.min(1, g);
  bloom.strength = (mobile ? 0.85 : 0.95) * (0.32 + 0.68 * near);
  bloom.radius = 0.45 + 0.3 * near;
  world.sunMat.uniforms.uHot.value = 1.75 + 0.85 * near;
  return g;
}

// ------------------------------------------------------------------ loop
let raf = 0, running = false, t0 = performance.now(), last = t0, activeStele = -1, lastPlace = "";
const placeEl = $("#place"), railLinks = [...document.querySelectorAll("#rail a")];
function frame() {
  raf = requestAnimationFrame(frame);
  const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = reduced ? 3 : (now - t0) / 1000;
  fT = stationAt(scrollY);
  f += (fT - f) * (reduced ? 1 : Math.min(1, dt * 3.2));
  mx += (tmx - mx) * Math.min(1, dt * 2.5); my += (tmy - my) * Math.min(1, dt * 2.5);
  if (reduced) mx = my = 0;
  const g = placeCamera();
  const near = Math.round(g);
  activeStele = ST[near] && ST[near].stele !== undefined ? ST[near].stele : -1;
  if (ST[near] && ST[near].place !== lastPlace) {
    lastPlace = ST[near].place; placeEl.textContent = lastPlace;
    railLinks.forEach((a, k) => a.classList.toggle("on", k === near));
  }
  if (!reduced) world.update(t, activeStele); else world.update(3, activeStele);
  composer.render();
}
function start() { if (!running) { running = true; last = performance.now(); frame(); } }
function stop() { running = false; cancelAnimationFrame(raf); }
document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
addEventListener("resize", resize);
new ResizeObserver(() => measure()).observe(document.body);

document.fonts.ready.then(() => {
  resize();
  f = fT = stationAt(scrollY);
  start();
  $("#loader").classList.add("gone");
  document.body.classList.add("ready");
});
