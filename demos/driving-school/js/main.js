import * as THREE from "three";
import { PAL, mat, landmark, car as makeCar, tree, label } from "./world.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const small = () => innerWidth < 760;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const inr = (n) => "₹" + n.toLocaleString("en-IN");
if (coarse) document.body.classList.add("touch");

// ---------------------------------------------------------------- the school (invented)
const BRAND = "Chakra Driving School";
const COURSES = {
  scooter: { k: "Course · Two-wheeler", title: "Two-wheeler", tag: "Scooter or geared motorcycle, from balancing to busy junctions.",
    blurb: "We start in the empty lane behind the office: balance, braking, slow-speed control. By session six you are riding to the market and back with an instructor on a second bike beside you.",
    facts: [["Sessions", "10 sessions of 30 minutes"], ["Vehicles", "Gearless scooter or 125cc motorcycle"], ["Helmet", "Provided, or bring your own"], ["Fee", `${inr(3500)} scooter · ${inr(4500)} motorcycle`]], chips: ["Balance and braking", "Indicators and mirrors", "U-turns", "Rain riding", "Night riding"] },
  manual: { k: "Course · Car, manual", title: "Car, manual", tag: "Clutch, gears and the hill start everyone fears.",
    blurb: "A dual-control hatchback, an instructor who never shouts, and a plan that moves from empty roads at 6 am to peak-hour Whitefield in fifteen sessions.",
    facts: [["Sessions", "15 sessions of 45 minutes"], ["Car", "Dual-control hatchback"], ["Pickup", "From home, within 5 km"], ["Fee", inr(6500)]], chips: ["Clutch control", "Hill starts", "Parallel parking", "Lane discipline", "Highway merge"] },
  auto: { k: "Course · Car, automatic", title: "Car, automatic", tag: "No clutch, all the confidence. Popular with first-time drivers.",
    blurb: "If you will drive an automatic, learn on one. Fewer things to juggle means more attention on traffic, mirrors and the bus that will not wait.",
    facts: [["Sessions", "12 sessions of 45 minutes"], ["Car", "Dual-control automatic hatchback"], ["Pickup", "From home, within 5 km"], ["Fee", inr(7500)]], chips: ["Creep control", "Parking", "Signals and junctions", "Defensive driving", "Night drive"] },
  signal: { k: "Course · Confidence refresher", title: "Refresher", tag: "You have a licence. You have not driven in years. We get it.",
    blurb: "For licence holders who freeze in traffic. Six longer sessions on the roads you actually use: your office route, your school run, the flyover you avoid.",
    facts: [["Sessions", "6 sessions of 60 minutes"], ["Car", "Ours, or your own car with our L board"], ["Who", "Licence holders only"], ["Fee", inr(4200)]], chips: ["Your own route", "Peak traffic", "Flyovers", "Parking in malls", "Calm techniques"] },
  rto: { k: "Licence help", title: "Licence help", tag: "Learner's licence to driving licence, without the running around.",
    blurb: "We prepare you for the learner's licence test, book your slots, check every document twice and come with you on test day in the car you trained in.",
    facts: [["Learner's licence", "Mock tests, slot booking, documents"], ["Driving licence", "Test-day car and an instructor with you"], ["Service fee", inr(2500)], ["Government fees", "Paid at actuals, receipt given"]], chips: ["Age proof", "Address proof", "Photos", "Medical form for 40+", "Slot booking"] },
  track: { k: "Practice track", title: "Test track", tag: "Practise the figure-of-eight and the reverse park until they are boring.",
    blurb: "Our fenced practice ground has the same markings as the test track. Book an hour on your own after your course, or a guided hour before test day.",
    facts: [["Open", "Daily, 6 am to 9 pm"], ["Self practice", `${inr(800)} an hour, with our car`], ["Guided", `${inr(1100)} an hour`], ["Two-wheeler", `${inr(500)} an hour`]], chips: ["Figure of eight", "Reverse parking", "Gradient start", "Cone slalom"] },
};
const TEAM = [
  ["Ravi", "Founder · car", "22 years", "Started the school in 2011 with one car and a lot of patience. Still takes every nervous first session himself."],
  ["Lakshmi", "Car and scooter", "14 years", "Runs the women-only batches. Famous for getting people through hill starts on the first try."],
  ["Imran", "Two-wheeler", "9 years", "Former delivery rider who now teaches safe riding. Strict about helmets and mirrors."],
  ["Priya", "Licence desk", "7 years", "Knows every form, every slot and every document the office will ask for."],
];
const PACKS = [
  ["Two-wheeler starter", "10 sessions, helmet, learner's licence help", 5500, ""],
  ["Car learner", "15 manual sessions, home pickup", 6500, ""],
  ["Car and licence", "21 sessions, learner's and driving licence help, test-day car", 9900, "Most chosen"],
  ["Car and two-wheeler", "15 car and 10 two-wheeler sessions, both licences", 13500, ""],
  ["Confidence refresher", "6 longer sessions on your own routes", 4200, ""],
];
const SLOTS = ["6:00 to 8:00 am", "8:00 to 10:00 am", "4:00 to 6:00 pm", "6:00 to 8:00 pm"];
const CHOICES = [["scooter", "Two-wheeler"], ["manual", "Car, manual"], ["auto", "Car, automatic"], ["signal", "Confidence refresher"], ["pack", "Car and licence package"], ["track", "Practice track hour"]];

// ---------------------------------------------------------------- the stops
const STOPS = [
  { id: "scooter", title: "Two-wheeler", sub: `From ${inr(3500)}`, color: "#ffb347" },
  { id: "manual", title: "Car, manual", sub: `15 sessions · ${inr(6500)}`, color: "#ff6b4a" },
  { id: "auto", title: "Car, automatic", sub: `12 sessions · ${inr(7500)}`, color: "#7c8cff" },
  { id: "signal", title: "Refresher", sub: "For licence holders", color: "#3fbf7f" },
  { id: "rto", title: "Licence help", sub: "LL and DL, sorted", color: "#4aa3df" },
  { id: "track", title: "Test track", sub: `${inr(800)} an hour`, color: "#ff8fa3" },
  { id: "instructors", title: "Instructors", sub: "Four of us", color: "#ffd166" },
  { id: "packages", title: "Packages", sub: `From ${inr(4200)}`, color: "#f25f5c" },
  { id: "book", title: "Book a slot", sub: "Pick a time", color: "#ff6b4a" },
  { id: "contact", title: "Office", sub: "Whitefield", color: "#2bb3a3" },
];
const NS = STOPS.length, RR = 27, RL = 33.5, ISLAND = 40;
STOPS.forEach((s, i) => { s.a = -Math.PI / 2 + (i / NS) * Math.PI * 2 + 0.12; s.x = Math.cos(s.a) * RL; s.z = Math.sin(s.a) * RL; s.n = i + 1; });
const IDX = Object.fromEntries(STOPS.map((s, i) => [s.id, i]));

// ---------------------------------------------------------------- html
$("#iCount").textContent = `Drive to ${NS} stops on the island`;
const factsHTML = (f) => `<dl class="facts">${f.map(([a, b]) => `<div${/\u20B9/.test(b) && /fee/i.test(a) ? ' class="price"' : ""}><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const courseHTML = (id, h2 = true) => { const c = COURSES[id]; return `<p class="p-k">${esc(c.k)}</p><h2${h2 ? ' id="pTitle"' : ""}>${esc(c.title)}</h2><p class="p-tag">${esc(c.tag)}</p><p class="p-blurb">${esc(c.blurb)}</p>${factsHTML(c.facts)}<ul class="chips">${c.chips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><button type="button" class="btn solid sm" data-book="${id}">Book this course</button>`; };
const avatar = (n, i) => `<span class="av av${i}" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19"/><circle cx="20" cy="20" r="11" fill="none" stroke-width="2.4"/><path d="M9 20h22M20 20v11" stroke-width="2.4"/></svg><b>${n[0]}</b></span>`;
const teamHTML = `<ul class="team">${TEAM.map(([n, r, y, l], i) => `<li>${avatar(n, i)}<span><strong>${esc(n)}</strong><em>${esc(r)} · ${esc(y)}</em>${esc(l)}</span></li>`).join("")}</ul>`;
const packsHTML = `<ol class="packs">${PACKS.map(([n, d, p, b]) => `<li${b ? ' class="best"' : ""}><span><strong>${esc(n)}</strong>${b ? `<i>${esc(b)}</i>` : ""}<em>${esc(d)}</em></span><b>${inr(p)}</b></li>`).join("")}</ol><p class="fine">Prices include GST. Government licence fees are extra, paid at actuals. Women-only batches with a woman instructor at the same price.</p>`;
const contactHTML = `<ul class="rows"><li><span>Where</span><em>Whitefield, Bengaluru</em></li><li><span>Call</span><em>+91 98XXX XXXXX</em></li><li><span>Office</span><em>Mon to Sat, 8 am to 7 pm</em></li><li><span>Classes</span><em>Daily, 6 am to 8 pm</em></li></ul>`;
let bookN = 0;
const bookHTML = (pre = "") => { const u = "b" + (++bookN); return `<form class="bk" novalidate>
  <label><span>Your name</span><input name="name" autocomplete="name" required></label>
  <label><span>Phone</span><input name="phone" inputmode="tel" autocomplete="tel" placeholder="+91 98XXX XXXXX" required></label>
  <label><span>Course</span><select name="course" required><option value="">Choose</option>${CHOICES.map(([v, t]) => `<option value="${v}"${v === pre ? " selected" : ""}>${t}</option>`).join("")}</select></label>
  <label><span>First class on</span><input type="date" name="date" required></label>
  <fieldset><legend>Time</legend><div class="sl">${SLOTS.map((s, i) => `<label class="slot"><input type="radio" name="slot" value="${s}"${i === 0 ? " checked" : ""}><span>${s}</span></label>`).join("")}</div></fieldset>
  <label><span>Pickup area</span><input name="area" placeholder="Hoodi, Brookefield, ITPL..."></label>
  <label class="ck"><input type="checkbox" name="women"> I would prefer a woman instructor</label>
  <button class="btn solid" type="submit">Request this slot</button>
  <p class="fine">Demo form: nothing is sent. You will see a confirmation here.</p>
  <div class="okbox" role="status" aria-live="polite"></div>
</form>`; };

$("#lCourses").innerHTML = Object.keys(COURSES).map((id) => `<li style="--acc:${STOPS[IDX[id]].color}">${courseHTML(id, false).replace("<h2", "<h3").replace("</h2>", "</h3>")}<button type="button" class="pill go" data-go="${id}">Drive there</button></li>`).join("");
$("#lTeam").innerHTML = teamHTML; $("#lPacks").innerHTML = packsHTML; $("#lBook").innerHTML = bookHTML(); $("#lContact").innerHTML = contactHTML;

function stopHTML(s) {
  if (COURSES[s.id]) return courseHTML(s.id);
  if (s.id === "instructors") return `<p class="p-k">The people in the passenger seat</p><h2 id="pTitle">Instructors</h2><p class="p-tag">Calm, licensed, and in the school for years, not weeks.</p>${teamHTML}`;
  if (s.id === "packages") return `<p class="p-k">Packages in rupees</p><h2 id="pTitle">Packages</h2>${packsHTML}<button type="button" class="btn solid sm" data-book="pack">Book a package</button>`;
  if (s.id === "book") return `<p class="p-k">Book a slot</p><h2 id="pTitle">Pick your time</h2><p class="p-tag">Choose a course and a slot. We confirm by phone within a day.</p>${bookHTML(pendingCourse)}`;
  return `<p class="p-k">The office</p><h2 id="pTitle">Come say hello</h2><p class="status"><i aria-hidden="true"></i><span>New batches start every Monday. Women-only batches on weekends.</span></p><a class="mail" href="mailto:hello@chakradriving.example">hello@chakradriving.example</a>${contactHTML}`;
}
let pendingCourse = "";
function wireForms(root) {
  $$("form.bk", root).forEach((f) => {
    if (f.dataset.w) return; f.dataset.w = 1;
    const d0 = new Date(Date.now() + 2 * 864e5); f.date.min = new Date().toISOString().slice(0, 10); if (!f.date.value) f.date.value = d0.toISOString().slice(0, 10);
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)), ok = f.querySelector(".okbox"), miss = [];
      [["name", "your name"], ["phone", "a phone number"], ["course", "a course"], ["date", "a date"]].forEach(([k, l]) => {
        const bad = !d[k] || !String(d[k]).trim() || (k === "phone" && String(d[k]).replace(/\D/g, "").length < 6);
        f[k].toggleAttribute("aria-invalid", bad); if (bad) miss.push(l);
      });
      if (miss.length) { ok.className = "okbox err"; ok.textContent = `Please add ${miss.join(", ")}.`; return; }
      const c = CHOICES.find((x) => x[0] === d.course)[1];
      const day = new Date(d.date + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      ok.className = "okbox on";
      ok.innerHTML = `<b>Slot requested, ${esc(d.name.trim())}.</b><span>${esc(c)} · ${esc(day)} · ${esc(d.slot)}${d.area ? ` · pickup ${esc(d.area)}` : ""}${d.women ? " · woman instructor" : ""}</span><small>Demo only: nothing was sent. A real school would call you to confirm. Ref CDS-${String(Date.now()).slice(-4)}</small>`;
      ok.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    });
  });
}
wireForms(document);

// ---------------------------------------------------------------- ui state
const panel = $("#panel"), list = $("#list"), intro = $("#intro");
let openS = -1, driving = false, auto = reduced ? null : { mode: "cruise" };
function openStop(i) {
  const s = STOPS[i]; openS = i;
  panel.style.setProperty("--acc", s.color);
  $("#pNum").textContent = `Landmark ${pad(s.n)} of ${NS}`;
  $("#pBody").innerHTML = stopHTML(s); wireForms(panel); pendingCourse = "";
  const nx = STOPS[(i + 1) % NS];
  $("#pNext").textContent = `Drive to ${nx.title} →`;
  panel.hidden = false; requestAnimationFrame(() => panel.classList.add("on"));
  document.body.classList.add("reading");
  $("#pClose").focus({ preventScroll: true });
  if (auto && auto.mode === "goto") auto = null;
}
function closeStop() {
  if (openS < 0) return; openS = -1;
  panel.classList.remove("on"); document.body.classList.remove("reading");
  setTimeout(() => { if (openS < 0) panel.hidden = true; }, 420);
  canvas.focus({ preventScroll: true });
}
function takeWheel() { if (!driving) { driving = true; document.body.classList.add("driving"); } }
function goto(i) { closeStop(); closeList(); takeWheel(); auto = { mode: "goto", k: i }; canvas.focus({ preventScroll: true }); }
function openList() { list.hidden = false; document.body.classList.add("listing"); list.scrollTop = 0; list.focus({ preventScroll: true }); }
function closeList() { if (list.hidden) return; list.hidden = true; document.body.classList.remove("listing"); canvas.focus({ preventScroll: true }); }
$("#pClose").addEventListener("click", closeStop);
$("#pNext").addEventListener("click", () => goto((openS + 1) % NS));
$("#listBtn").addEventListener("click", openList); $("#listBtn2").addEventListener("click", openList); $("#lClose").addEventListener("click", closeList);
$("#contactBtn").addEventListener("click", () => openStop(IDX.book));
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-book]"); if (!b) return;
  pendingCourse = b.dataset.book;
  if (!list.hidden) { const f = $("#lBook form"); f.course.value = pendingCourse; pendingCourse = ""; f.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); return; }
  openStop(IDX.book);
});
$("#brandBtn").addEventListener("click", () => { driving = false; document.body.classList.remove("driving"); closeStop(); });
$("#driveBtn").addEventListener("click", () => { takeWheel(); auto = null; canvas.focus({ preventScroll: true }); });
$("#nearOpen").addEventListener("click", () => near >= 0 && openStop(near));
list.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) goto(STOPS.findIndex((s) => s.id === b.dataset.go)); });


// ---------------------------------------------------------------- input
const keys = new Set();
const KEYMAP = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (!list.hidden) closeList(); else closeStop(); return; }
  if (!list.hidden || e.target.closest?.("#panel a, #panel button, #panel input, #panel select, #panel label, .list")) return;
  if (e.code === "KeyL" && !e.metaKey && !e.ctrlKey) { openList(); return; }
  if (e.key === "Enter" && (e.target === canvas || e.target === document.body) && near >= 0 && openS < 0) { e.preventDefault(); openStop(near); return; }
  const k = KEYMAP[e.code];
  if (k && (e.target === canvas || e.target === document.body || openS >= 0)) {
    e.preventDefault(); keys.add(k); auto = null; takeWheel();
    if (openS >= 0) closeStop();
  }
});
addEventListener("keyup", (e) => { const k = KEYMAP[e.code]; if (k) keys.delete(k); });
addEventListener("blur", () => keys.clear());

const joy = $("#joy"), knob = joy.firstElementChild, J = { x: 0, y: 0, on: false, id: null };
joy.addEventListener("pointerdown", (e) => { J.on = true; J.id = e.pointerId; joy.setPointerCapture(e.pointerId); moveJoy(e); auto = null; takeWheel(); if (openS >= 0) closeStop(); });
joy.addEventListener("pointermove", (e) => { if (J.on && e.pointerId === J.id) moveJoy(e); });
const endJoy = () => { J.on = false; J.x = J.y = 0; knob.style.transform = ""; };
joy.addEventListener("pointerup", endJoy); joy.addEventListener("pointercancel", endJoy);
function moveJoy(e) {
  const r = joy.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const d = Math.hypot(dx, dy), m = R * 0.62;
  if (d > m) { dx *= m / d; dy *= m / d; }
  J.x = dx / m; J.y = dy / m; knob.style.transform = `translate(${dx}px, ${dy}px)`;
}

// ---------------------------------------------------------------- three
const canvas = $("#gl");
let renderer, scene, camera, sun, carObj, stopMeshes = [], rings = [], anim = [], foam, raf = 0, running = true;
const solids = [], signs = []; // solids: [x, z, r]
const C = { x: 0, z: 0, h: 0, v: 0, steer: 0 };
let near = -1;

function build() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  const SKY = 0xbfe6f0;
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 110, 280);
  camera = new THREE.PerspectiveCamera(small() ? 55 : 42, innerWidth / innerHeight, 0.5, 400);

  scene.add(new THREE.HemisphereLight(0xe8f6ff, 0xe9cf9a, 1.35));
  sun = new THREE.DirectionalLight(0xfff0d8, 2.1);
  sun.castShadow = true; const S = small() ? 30 : 36;
  sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 140 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // sea, shallows, foam
  const sea = new THREE.Mesh(new THREE.CircleGeometry(400, 48), new THREE.MeshStandardMaterial({ color: PAL.sea, roughness: 0.35, metalness: 0.05 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -1.2; sea.receiveShadow = true; scene.add(sea);
  const shallow = new THREE.Mesh(new THREE.RingGeometry(ISLAND + 2, ISLAND + 13, 64), new THREE.MeshBasicMaterial({ color: 0x9fe0dc, transparent: true, opacity: 0.55, depthWrite: false }));
  shallow.rotation.x = -Math.PI / 2; shallow.position.y = -1.15; scene.add(shallow);
  foam = new THREE.Mesh(new THREE.RingGeometry(ISLAND + 3.4, ISLAND + 4.2, 72), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }));
  foam.rotation.x = -Math.PI / 2; foam.position.y = -1.1; scene.add(foam);

  // island: sand skirt, grass top
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(ISLAND + 3.5, ISLAND + 6, 2.4, 40), mat(PAL.sand));
  sand.position.y = -1.25; sand.receiveShadow = true; scene.add(sand);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(ISLAND + 0.5, ISLAND + 1.6, 0.8, 40), mat(PAL.grass));
  grass.position.y = -0.4; grass.receiveShadow = true; scene.add(grass);
  // road ring with dashes
  const road = new THREE.Mesh(new THREE.RingGeometry(RR - 2.3, RR + 2.3, 120, 1), new THREE.MeshStandardMaterial({ color: PAL.road, roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);
  for (const r of [RR - 2.45, RR + 2.45]) { const kerb = new THREE.Mesh(new THREE.RingGeometry(r - 0.15, r + 0.15, 120), new THREE.MeshStandardMaterial({ color: PAL.white, roughness: 0.9 })); kerb.rotation.x = -Math.PI / 2; kerb.position.y = 0.025; kerb.receiveShadow = true; scene.add(kerb); }
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 1.5), new THREE.MeshBasicMaterial({ color: PAL.line }), 64);
  const o = new THREE.Object3D();
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; o.position.set(Math.cos(a) * RR, 0.03, Math.sin(a) * RR); o.rotation.set(-Math.PI / 2, 0, -a); o.updateMatrix(); dash.setMatrixAt(i, o.matrix); }
  scene.add(dash);

  // the landmarks, their pads, driveways and signs
  STOPS.forEach((s, i) => {
    const drive = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RL - RR - 2), new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 1 }));
    drive.rotation.set(-Math.PI / 2, 0, -s.a + Math.PI / 2); drive.position.set(Math.cos(s.a) * (RR + (RL - RR) / 2), 0.015, Math.sin(s.a) * (RR + (RL - RR) / 2)); drive.receiveShadow = true; scene.add(drive);
    const pad_ = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), new THREE.MeshStandardMaterial({ color: 0xf3e8cf, roughness: 1 }));
    pad_.rotation.x = -Math.PI / 2; pad_.position.set(s.x, 0.02, s.z); pad_.receiveShadow = true; scene.add(pad_);
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.4, 4.9, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(s.color), transparent: true, opacity: 0.55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(s.x, 0.04, s.z); scene.add(ring); rings.push(ring);
    const lm = landmark(s.id, s.color); lm.position.set(s.x, 0, s.z); lm.rotation.y = -s.a - Math.PI / 2; lm.userData.i = i; scene.add(lm); stopMeshes.push(lm);
    lm.traverse((m) => { if (m.userData.spin || m.userData.bob || m.userData.wing || m.userData.flag) anim.push(m); });
    const sign = label(s.title, s.sub, s.color); sign.position.set(s.x, 8.6, s.z); sign.userData.i = i; scene.add(sign); stopMeshes.push(sign); signs.push(sign);
    solids.push([s.x, s.z, 2.7]);
  });

  // the hill in the middle with his name on a billboard
  const hill = new THREE.Mesh(new THREE.CylinderGeometry(4, 10.5, 2.6, 9), mat(PAL.grass2)); hill.position.y = 1.0; hill.castShadow = hill.receiveShadow = true; scene.add(hill);
  const bc = document.createElement("canvas"); bc.width = 1024; bc.height = 400;
  { const g = bc.getContext("2d"); g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 1024, 400); g.fillStyle = "#ff6b4a"; g.fillRect(0, 0, 1024, 26);
    g.fillStyle = "#2b2d3a"; g.font = "600 120px 'Fraunces Variable', Georgia, serif"; g.textAlign = "center"; g.fillText("Chakra", 512, 170);
    g.font = "600 44px 'Space Grotesk Variable', system-ui"; g.fillStyle = "#5c5f70"; g.fillText("DRIVING SCHOOL  ·  SINCE 2011", 512, 250);
    g.font = "500 32px 'JetBrains Mono Variable', monospace"; g.fillStyle = "#9a8f80"; g.fillText("Two-wheeler · Car · Licence help", 512, 330);
    g.fillStyle = "#ff6b4a"; g.fillRect(452, 352, 120, 8); }
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8;
  const board = new THREE.Group(); board.position.y = 2.3;
  const face = new THREE.Mesh(new THREE.BoxGeometry(12, 4.7, 0.3), [mat(PAL.ink), mat(PAL.ink), mat(PAL.ink), mat(PAL.ink), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.8 })]);
  face.position.y = 4.6; face.castShadow = true; board.add(face);
  for (const x of [-4, 4]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 0.35), mat(PAL.ink)); post.position.set(x, 1.9, -0.1); post.castShadow = true; board.add(post); }
  scene.add(board); board.userData.face = true; anim.push(board);
  solids.push([0, 0, 10.5]);

  // trees and rocks, kept off the road and the pads
  const rnd = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  const nTrees = coarse ? 55 : 90;
  for (let t = 0, tries = 0; t < nTrees && tries < 3000; tries++) {
    const a = rnd() * Math.PI * 2, r = 11 + rnd() * (ISLAND - 12), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(r - RR) < 4) continue;
    if (STOPS.some((s) => Math.hypot(s.x - x, s.z - z) < 6.2 || (Math.abs(wrap(a - s.a)) < 0.09 && r > RR))) continue;
    const s = 0.8 + rnd() * 0.7, tr = tree(rnd() > 0.45 ? 0 : 1, s); tr.position.set(x, 0, z); tr.rotation.y = rnd() * 6; scene.add(tr);
    solids.push([x, z, 0.5 * s]); t++;
  }
  for (let k = 0; k < 14; k++) { const a = rnd() * Math.PI * 2, r = ISLAND + 1 + rnd() * 3, rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + rnd() * 0.9, 0), mat(PAL.rock)); rk.position.set(Math.cos(a) * r, -0.3, Math.sin(a) * r); rk.rotation.set(rnd(), rnd(), rnd()); rk.castShadow = true; scene.add(rk); }
  carObj = makeCar(); scene.add(carObj);
  const s0 = STOPS[0]; const a0 = s0.a - 0.42; C.x = Math.cos(a0) * RR; C.z = Math.sin(a0) * RR; C.h = Math.atan2(-Math.sin(a0), Math.cos(a0));
  camH = C.h;

  resize(); addEventListener("resize", resize);

  // click / tap a landmark or its sign
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let down = null;
  canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    v2.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(v2, camera);
    const hit = ray.intersectObjects(stopMeshes, true)[0];
    if (!hit) return; let o = hit.object; while (o && o.userData.i === undefined) o = o.parent;
    if (!o) return; const i = o.userData.i;
    if (Math.hypot(STOPS[i].x - C.x, STOPS[i].z - C.z) < 9) openStop(i); else goto(i);
  });
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.fov = small() ? 55 : 42; camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------- the minimap
const map = $("#map"), mg = map.getContext("2d");
function drawMap() {
  const W = map.width, c = W / 2, k = (W / 2 - 10) / (ISLAND + 4);
  mg.clearRect(0, 0, W, W);
  mg.fillStyle = "rgba(92,194,208,.9)"; mg.beginPath(); mg.arc(c, c, W / 2 - 2, 0, 7); mg.fill();
  mg.fillStyle = "#f1d9a7"; mg.beginPath(); mg.arc(c, c, (ISLAND + 3) * k, 0, 7); mg.fill();
  mg.fillStyle = "#8fcf7b"; mg.beginPath(); mg.arc(c, c, ISLAND * k, 0, 7); mg.fill();
  mg.strokeStyle = "#4b4f5c"; mg.lineWidth = 4.6 * k; mg.beginPath(); mg.arc(c, c, RR * k, 0, 7); mg.stroke();
  mg.fillStyle = "#79bd6a"; mg.beginPath(); mg.arc(c, c, 10 * k, 0, 7); mg.fill();
  STOPS.forEach((s, i) => { mg.fillStyle = s.color; mg.strokeStyle = "#2b2d3a"; mg.lineWidth = i === near ? 4 : 2; mg.beginPath(); mg.arc(c + s.x * k, c + s.z * k, i === near ? 11 : 8, 0, 7); mg.fill(); mg.stroke(); });
  mg.save(); mg.translate(c + C.x * k, c + C.z * k); mg.rotate(-C.h + Math.PI);
  mg.fillStyle = "#fffaf0"; mg.strokeStyle = "#ff6b4a"; mg.lineWidth = 3; mg.beginPath(); mg.moveTo(0, 13); mg.lineTo(9, -9); mg.lineTo(0, -4); mg.lineTo(-9, -9); mg.closePath(); mg.fill(); mg.stroke();
  mg.restore();
}
map.addEventListener("click", (e) => {
  const r = map.getBoundingClientRect(), W = map.width, k = (W / 2 - 10) / (ISLAND + 4);
  const x = ((e.clientX - r.left) / r.width * W - W / 2) / k, z = ((e.clientY - r.top) / r.height * W - W / 2) / k;
  let best = -1, bd = 9; STOPS.forEach((s, i) => { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = i; } });
  if (best >= 0) goto(best);
});

// ---------------------------------------------------------------- drive
let camH = 0, last = performance.now(), nearShown = -2;
const camPos = new THREE.Vector3(0, 60, 70), camLook = new THREE.Vector3(), tmp = new THREE.Vector3(), vo = { x: 0, y: 0 };
function steerTo(tx, tz, speed) {
  const want = Math.atan2(tx - C.x, tz - C.z), d = wrap(want - C.h);
  return { s: clamp(d * 2.2, -1, 1), t: C.v < speed ? 0.75 : C.v > speed + 1 ? -0.4 : 0 };
}
function physics(dt) {
  let t = 0, s = 0;
  if (keys.has("u")) t += 1; if (keys.has("d")) t -= 1; if (keys.has("l")) s += 1; if (keys.has("r")) s -= 1;
  if (J.on) { t = clamp(-J.y * 1.15, -1, 1); s = clamp(-J.x * 1.1, -1, 1); }
  if (auto && openS < 0) {
    const ang = Math.atan2(C.z, C.x);
    if (auto.mode === "cruise") { const a = ang + 0.32; ({ s, t } = steerTo(Math.cos(a) * RR, Math.sin(a) * RR, 8)); }
    else {
      const st = STOPS[auto.k], da = wrap(st.a - ang);
      if (Math.abs(da) < 0.16 || Math.hypot(st.x - C.x, st.z - C.z) < 9) {
        const ax = Math.cos(st.a) * (RL - 3.6), az = Math.sin(st.a) * (RL - 3.6), d = Math.hypot(ax - C.x, az - C.z);
        ({ s, t } = steerTo(ax, az, Math.min(7, d * 1.2)));
        if (d < 1.6) { t = C.v > 0.4 ? -1 : 0; if (C.v < 1.2) { C.v = 0; openStop(auto.k); auto = null; } }
      } else { const a = ang + Math.sign(da) * 0.3; ({ s, t } = steerTo(Math.cos(a) * RR, Math.sin(a) * RR, 12)); }
    }
  }
  if (openS >= 0 && !auto) { t = C.v > 0.2 ? -0.6 : C.v < -0.2 ? 0.6 : 0; s = 0; }
  const acc = t * (t * C.v < 0 ? 30 : 15);
  C.v += acc * dt; C.v -= C.v * (t === 0 ? 1.4 : 0.55) * dt; C.v = clamp(C.v, -7, 17);
  if (Math.abs(C.v) < 0.05 && t === 0) C.v = 0;
  C.steer += (s - C.steer) * Math.min(1, dt * 8);
  C.h += C.steer * clamp(C.v / 5, -1, 1) * 2.1 * dt;
  let nx = C.x + Math.sin(C.h) * C.v * dt, nz = C.z + Math.cos(C.h) * C.v * dt;
  for (const [sx, sz, sr] of solids) { const dx = nx - sx, dz = nz - sz, d = Math.hypot(dx, dz), m = sr + 1.2; if (d < m) { nx = sx + (dx / d) * m; nz = sz + (dz / d) * m; C.v *= 0.86; } }
  const r = Math.hypot(nx, nz); if (r > ISLAND - 1.2) { nx *= (ISLAND - 1.2) / r; nz *= (ISLAND - 1.2) / r; C.v *= 0.8; }
  C.x = nx; C.z = nz;
}
function tick(now) {
  if (!running) return;
  raf = requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const time = now / 1000;
  physics(dt);
  carObj.position.set(C.x, 0, C.z); carObj.rotation.y = C.h;
  const { body, wheels } = carObj.userData;
  body.rotation.z = -C.steer * clamp(C.v / 17, -1, 1) * 0.07; body.rotation.x = -clamp(C.v, -5, 5) * 0.004; body.position.y = Math.abs(Math.sin(time * 18)) * 0.02 * Math.min(1, Math.abs(C.v) / 6);
  wheels.forEach((w, i) => { w.children[0].rotation.x += (C.v * dt) / 0.36; w.children[1].rotation.x = w.children[0].rotation.x; if (i < 2) w.rotation.y = C.steer * 0.45; });

  // nearest landmark
  let nb = -1, bd = 8.5; STOPS.forEach((s, i) => { const d = Math.hypot(s.x - C.x, s.z - C.z); if (d < bd) { bd = d; nb = i; } });
  near = nb;
  if (near !== nearShown) {
    nearShown = near; const el = $("#near");
    if (near >= 0) { const s = STOPS[near]; el.style.setProperty("--acc", s.color); $("#nearN").textContent = `${pad(s.n)} / ${NS}`; $("#nearT").textContent = s.title; el.hidden = false; }
    else el.hidden = true;
  }
  for (const sg of signs) { const f = clamp(camera.position.distanceTo(sg.position) / 30, 0.45, 2.0); sg.scale.set(6.4 * f, 2 * f, 1); }
  rings.forEach((r, i) => { const on = i === near || i === openS; r.material.opacity += ((on ? 0.95 : 0.4) - r.material.opacity) * 0.1; const sc = on ? 1 + Math.sin(time * 4) * 0.03 : 1; r.scale.set(sc, sc, 1); });
  if (!reduced) {
    for (const m of anim) {
      if (m.userData.spin) m.rotation.y += m.userData.spin * dt;
      if (m.userData.bob) m.position.y += Math.sin(time * 2 + m.id) * 0.004;
      if (m.userData.wing) m.rotation.x = Math.sin(time * 9) * 0.12;
      if (m.userData.flag) m.rotation.y = Math.sin(time * 3) * 0.3;
    }
    foam.material.opacity = 0.45 + Math.sin(time * 1.6) * 0.25; const fs = 1 + Math.sin(time * 1.6) * 0.012; foam.scale.set(fs, fs, 1);
  }
  document.body.classList.toggle("autopilot", !!auto && driving);

  // camera: wide establishing view until he takes the wheel, then a chase cam
  camH += wrap(C.h - camH) * Math.min(1, dt * 2.4);
  const chase = driving || openS >= 0;
  const D = chase ? (small() ? 15 : 12.5) : small() ? 58 : 60, H = chase ? (small() ? 11 : 7.6) : small() ? 92 : 50;
  const yaw = chase ? camH : camH * 0.0 + 0.6 + (reduced ? 0 : time * 0.03);
  const ov = small() ? 0.1 : 0.35, cx = chase ? C.x : C.x * ov, cz = chase ? C.z : C.z * ov;
  tmp.set(cx - Math.sin(yaw) * D, H, cz - Math.cos(yaw) * D);
  const k = reduced ? 1 : 1 - Math.exp(-dt * (chase ? 3.2 : 1.2));
  camPos.lerp(tmp, k);
  tmp.set(chase ? C.x + Math.sin(C.h) * 4 : cx, chase ? 1.2 : -2, chase ? C.z + Math.cos(C.h) * 4 : cz);
  camLook.lerp(tmp, k);
  camera.position.copy(camPos); camera.lookAt(camLook);
  // keep the subject clear of the intro card and the reading panel
  let ox = 0, oy = 0;
  if (!small()) { if (openS >= 0) ox = Math.min(460, innerWidth) / 2; else if (!driving) ox = -Math.min(520, innerWidth * 0.4) / 2; }
  else if (openS >= 0) oy = innerHeight * 0.33; else if (!driving) oy = innerHeight * 0.22;
  vo.x += (ox - vo.x) * k; vo.y += (oy - vo.y) * k;
  if (Math.abs(vo.x) + Math.abs(vo.y) > 0.5) camera.setViewOffset(innerWidth, innerHeight, vo.x, vo.y, innerWidth, innerHeight); else if (camera.view && camera.view.enabled) camera.clearViewOffset();

  sun.position.set(C.x + 24, 46, C.z + 16); sun.target.position.set(C.x, 0, C.z); sun.target.updateMatrixWorld();
  renderer.render(scene, camera);
  drawMap();
}

document.addEventListener("visibilitychange", () => {
  if (!renderer) return;
  if (document.hidden) { running = false; cancelAnimationFrame(raf); keys.clear(); }
  else if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
});

const loader = $("#loader");
function done() { loader.classList.add("gone"); setTimeout(() => loader.remove(), 900); document.body.classList.add("ready"); }
const failsafe = setTimeout(done, 4000);
(async () => {
  try { await Promise.race([Promise.all(['600 120px "Fraunces Variable"', '700 54px "Space Grotesk Variable"', '500 30px "JetBrains Mono Variable"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2000))]); } catch (e) { /* fine */ }
  try { build(); raf = requestAnimationFrame(tick); }
  catch (err) { console.warn("WebGL unavailable, showing the list", err); document.body.classList.add("no-gl"); list.hidden = false; }
  clearTimeout(failsafe); setTimeout(done, 200);
})();
