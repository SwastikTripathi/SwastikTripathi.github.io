// Lookwell Eye Clinic: demo clinic site. The cast of service characters follows your cursor.
import { buildCharacter, buildLetterEye, MOUTH } from "./cast.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const pad = (n) => String(n).padStart(2, "0");
const inr = (n) => "₹" + n.toLocaleString("en-IN");

// ------------------------------------------------------------------ services
const SERVICES = [
  { id: "phoro", color: "#7FB2FF", nick: "Phoro, the tester", title: "Comprehensive eye test", price: 500, time: "30 min",
    tag: "Power, eye pressure and a look at eye health.", blurb: "Auto-refraction, fine-tuning on the phoropter, eye pressure and a slit lamp check. You leave with a printed prescription.",
    inc: ["Printed prescription", "Eye pressure", "Slit lamp check"] },
  { id: "beam", color: "#FFC94A", nick: "Beam, the laser expert", title: "LASIK and SMILE consult", price: 1200, time: "60 min",
    tag: "Find out if you can stop wearing glasses.", blurb: "Corneal mapping, thickness and tear tests, then an honest talk with Dr. Arjun about LASIK, SMILE or ICL, and whether you need any of them.",
    inc: ["Corneal topography", "Pachymetry", "Surgeon consult"] },
  { id: "kid", color: "#FF8A6B", nick: "Pip, the kids' expert", title: "Kids' eye test and squint check", price: 700, time: "40 min",
    tag: "Games, stickers, and a careful look.", blurb: "Picture charts for little ones, squint and lazy eye screening, and a plan for screen time and outdoor play. Saturday mornings are kids only.",
    inc: ["Squint screening", "Lazy eye check", "Screen time plan"] },
  { id: "specs", color: "#B79CFF", nick: "Specs, the stylist", title: "Frames and lenses", price: 1800, from: true, time: "20 min fitting",
    tag: "Around 600 frames, fitted by an optometrist.", blurb: "Frames from Indian and in-house labels, measured for your face and lenses cut in our lab. Ready in two days, adjustments free for life.",
    inc: ["Free fitting", "Lab in-house", "Lifetime adjustments"] },
  { id: "lens", color: "#5ED6C0", nick: "Dome, the contact lens", title: "Contact lens trial", price: 600, time: "45 min",
    tag: "Learn to wear lenses without the panic.", blurb: "Corneal measurement, a trial pair, and a patient lesson in putting them in and taking them out. Fee adjusted when you buy your first box.",
    inc: ["Trial pair", "Insertion lesson", "1 week follow-up"] },
  { id: "drop", color: "#8FD3FF", nick: "Drip, the dry eye expert", title: "Dry eye and screen strain", price: 900, time: "40 min",
    tag: "For gritty, tired, red eyes after work.", blurb: "Tear film tests, eyelid gland check and a treatment plan: drops, warm compresses, and the 20-20-20 habit that actually sticks.",
    inc: ["Tear break-up test", "Gland check", "Treatment plan"] },
  { id: "iris", color: "#FFE066", nick: "Iris, the retina watcher", title: "Diabetic and retina check", price: 1000, time: "45 min",
    tag: "A yearly must if you have diabetes.", blurb: "Dilated retina exam and a retina photograph you can keep, so changes are caught early and compared year on year.",
    inc: ["Dilated exam", "Retina photo", "Yearly reminder"] },
];
const byId = Object.fromEntries(SERVICES.map((s) => [s.id, s]));

// Headings where "(o)" becomes an eye letter.
const H = (s) => s.trim().split(/\s+/).map((w) => `<span class="wd">${w.replace(/\(o\)/g, '<span class="o-slot">o</span>')}</span>`).join(" ");

function render() {
  $("#svcList").innerHTML = SERVICES.map((s, k) => `
    <li class="svc" id="s-${s.id}" style="--c:${s.color}" aria-labelledby="t-${s.id}">
      <div class="svc-stage"><button class="mascot" type="button" data-id="${s.id}" aria-label="Say hello to ${s.nick}"></button><span class="nick">${s.nick}</span></div>
      <div class="svc-body">
        <p class="svc-meta"><span class="kind">${pad(k + 1)}</span><span>${s.time}</span></p>
        <h3 id="t-${s.id}" class="svc-t">${s.title}</h3>
        <p class="svc-tag">${s.tag}</p>
        <p class="svc-blurb">${s.blurb}</p>
        <ul class="stack" aria-label="Included">${s.inc.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="svc-foot"><p class="price">${s.from ? "<small>from</small> " : ""}${inr(s.price)}</p><a class="visit" href="#book" data-pick="${s.title}">Book this</a></div>
      </div>
    </li>`).join("");

  // frame wall, drawn in SVG
  const FR = [
    ["Round, acetate", "Tortoise", 2200, `<circle cx="58" cy="50" r="30"/><circle cx="142" cy="50" r="30"/><path d="M88 46q12-10 24 0M28 44l-22-6M172 44l22-6"/>`, "#8A5A3C"],
    ["Cat-eye", "Rose", 2600, `<path d="M24 38q34-16 66 0q2 28-30 34q-34-2-36-34z"/><path d="M110 38q32-16 66 0q-2 32-36 34q-32-6-30-34z"/><path d="M90 42q10-6 20 0M24 38l-18-10M176 38l18-10"/>`, "#C24E6A"],
    ["Aviator, metal", "Gold", 3400, `<path d="M26 34h62q6 22-8 38q-26 10-46-6q-12-14-8-32z"/><path d="M112 34h62q4 18-8 32q-20 16-46 6q-14-16-8-38z"/><path d="M88 34h24M84 26q16-6 32 0"/>`, "#B8902F"],
    ["Rectangle, TR90", "Matte black", 1800, `<rect x="22" y="30" width="66" height="40" rx="8"/><rect x="112" y="30" width="66" height="40" rx="8"/><path d="M88 46h24M22 38l-16-4M178 38l16-4"/>`, "#17140F"],
    ["Kids' flexi", "Ocean blue", 1500, `<rect x="26" y="28" width="60" height="46" rx="22"/><rect x="114" y="28" width="60" height="46" rx="22"/><path d="M86 48q14-10 28 0M26 44q-14 6-16 20M174 44q14 6 16 20"/>`, "#2F6BFF"],
    ["Clubmaster", "Black and gold", 2900, `<path d="M22 32h68M110 32h68" stroke-width="10"/><path d="M26 36q2 30 30 32q30-2 32-30M112 38q2 28 32 30q28-2 30-32"/><path d="M90 40h20"/>`, "#3A2E22"],
  ];
  $("#wall").innerHTML = FR.map(([n, c, p, d, col]) => `
    <figure class="frame"><svg viewBox="0 0 200 100" aria-hidden="true"><g fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>
      <figcaption><b>${n}</b><span>${c}</span><span class="p">${inr(p)}</span></figcaption></figure>`).join("");

  // headings with eye letters; screen readers get the plain words
  $$("[data-eyes]").forEach((h) => {
    const raw = h.textContent;
    h.setAttribute("aria-label", raw.replace(/\(o\)/g, "o"));
    h.innerHTML = H(raw);
  });
  $$("[data-eyes]").forEach((h) => {
    const blinker = { blinkAt: -10, nextBlink: 1 + Math.random() * 4, dbl: false, last: -1, val: 0 };
    h.querySelectorAll(".o-slot").forEach((slot) => {
      const { span, eye } = buildLetterEye();
      slot.replaceWith(span);
      letterEyes.push({ el: span, svg: span.firstElementChild, eye, visible: false, blinker, gx: 0, gy: 0, nextGlance: 0 });
    });
  });
}
const letterEyes = [];

// ------------------------------------------------------------------ cast placement
const HERO_ORDER = ["kid", "beam", "phoro", "specs", "drop", "lens", "iris"];
const HERO_M = { kid: 0.92, beam: 1.06, phoro: 1.12, specs: 1, drop: 0.96, lens: 0.94, iris: 1.08 };
const WIDE_ONLY = new Set([]);
const MOBILE_SET = new Set(["kid", "phoro", "specs"]);
const insts = [];

function makeInst(id, where, extra = {}) {
  const p = byId[id];
  const c = buildCharacter(id, p.color, { title: p.title });
  const inst = Object.assign(c, {
    where, visible: false, rect: null,
    lean: 0, leanV: 0, jump: 0, jumpV: 0, fx: 0, fy: 0,
    lid: 0.86, base: 0.88 + Math.random() * 0.1,
    nextBlink: 0.6 + Math.random() * 3, blinkAt: -10, dbl: false,
    gx: 0, gy: 0, nextGlance: 0,
    mood: "rest", moodUntil: 0, mouthState: "", cheekO: 0.28, phase: Math.random() * 6.28,
  }, extra);
  insts.push(inst);
  return inst;
}

function place() {
  const crowd = $(".crowd");
  HERO_ORDER.forEach((id, k) => {
    const li = document.createElement("li");
    li.className = "cm" + (MOBILE_SET.has(id) ? " cm-m" : "") + (WIDE_ONLY.has(id) ? " cm-w" : "");
    li.style.setProperty("--i", k);
    li.style.setProperty("--m", HERO_M[id] || 1);
    const a = document.createElement("a");
    a.href = `#s-${id}`;
    a.className = "cm-a";
    a.setAttribute("aria-label", `${byId[id].title}, ${inr(byId[id].price)}. Jump to the service.`);
    const inst = makeInst(id, "hero");
    li.style.setProperty("--w", inst.w);
    a.appendChild(inst.svg);
    li.appendChild(a);
    crowd.appendChild(li);
    a.addEventListener("click", (e) => {
      e.preventDefault();
      react(inst);
      const t = document.getElementById(`s-${id}`);
      setTimeout(() => {
        t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        const m = t.querySelector(".mascot"); const ti = insts.find((x) => x.svg.parentNode === m);
        if (ti) setTimeout(() => react(ti), reduced ? 0 : 700);
        history.replaceState(null, "", `#s-${id}`);
      }, reduced ? 0 : 520);
    });
  });
  $$(".mascot").forEach((btn) => {
    const inst = makeInst(btn.dataset.id, "row");
    btn.appendChild(inst.svg);
    btn.addEventListener("click", () => react(inst));
  });
  const peek = $(".peek");
  ["iris", "drop", "phoro", "kid", "specs", "beam", "lens"].forEach((id) => {
    const d = document.createElement("div");
    d.className = "pk" + (["kid", "phoro", "specs", "lens"].includes(id) ? " pk-m" : "");
    const inst = makeInst(id, "peek");
    d.appendChild(inst.svg);
    d.addEventListener("pointerdown", () => react(inst));
    peek.appendChild(d);
  });
  insts.forEach((i) => { i.svg.style.setProperty("--ar", `${i.w} / ${i.h + 24}`); i.svg.style.setProperty("--w", i.w); });
}

function react(inst) {
  const now = performance.now() / 1000;
  inst.mood = "surprised";
  inst.moodUntil = now + 0.32;
  inst.after = "happy";
  if (!reduced) inst.jumpV -= 360;
}

// ------------------------------------------------------------------ input
const ptr = { x: innerWidth * 0.5, y: innerHeight * 0.45, t: -1e9, type: "mouse", speed: 0, has: false };
let lastKey = 0, focusEl = null, focusUntil = 0, scrollV = 0, lastScrollY = scrollY, lastScrollT = performance.now();

function onPtr(e) {
  const now = performance.now();
  const dt = Math.max(1, now - ptr.t);
  const d = Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y);
  ptr.speed = ptr.speed * 0.7 + (d / dt) * 1000 * 0.3;
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; ptr.type = e.pointerType || "mouse"; ptr.has = true;
  focusUntil = 0;
}
addEventListener("pointermove", onPtr, { passive: true });
addEventListener("pointerdown", onPtr, { passive: true });
document.documentElement.addEventListener("pointerleave", () => { ptr.t = performance.now() - 3800; });
addEventListener("keydown", () => { lastKey = performance.now(); });
addEventListener("focusin", (e) => {
  if (performance.now() - lastKey < 600) { focusEl = e.target; focusUntil = performance.now() + 3000; }
});
addEventListener("scroll", () => {
  const now = performance.now();
  const v = (scrollY - lastScrollY) / Math.max(8, now - lastScrollT) * 1000;
  scrollV = scrollV * 0.6 + v * 0.4; lastScrollY = scrollY; lastScrollT = now;
  document.body.classList.toggle("scrolled", scrollY > innerHeight * 0.6);
}, { passive: true });

// ------------------------------------------------------------------ the fly (idle attract mode)
const fly = { el: null, x: innerWidth * 1.05, y: innerHeight * 0.2, vx: -260, vy: 60, tx: 0, ty: 0, state: "wander", until: 0, on: 0, target: null, ang: 0 };
function pickWaypoint(now) {
  const vis = insts.filter((i) => i.visible && i.rect && i.rect.top > 60 && i.rect.top < innerHeight - 40);
  const m = 60;
  if (vis.length && Math.random() < 0.38) {
    const t = vis[(Math.random() * vis.length) | 0];
    fly.state = "land"; fly.target = t;
  } else {
    fly.state = "wander"; fly.target = null;
    fly.tx = m + Math.random() * (innerWidth - 2 * m);
    fly.ty = 90 + Math.random() * (innerHeight * 0.75 - 90);
  }
}
function stepFly(dt, now, active) {
  fly.on += ((active ? 1 : 0) - fly.on) * Math.min(1, dt * 4);
  if (fly.on < 0.01 && !active) { fly.el.style.opacity = "0"; return; }
  if (fly.state === "land" && fly.target && fly.target.rect) {
    const r = fly.target.rect;
    fly.tx = r.left + r.width * 0.5; fly.ty = r.top + r.height * 0.08;
  }
  const dx = fly.tx - fly.x, dy = fly.ty - fly.y, d = Math.hypot(dx, dy);
  if (fly.state === "perch") {
    fly.vx *= 0.8; fly.vy *= 0.8;
    fly.x += (fly.tx - fly.x) * Math.min(1, dt * 10); fly.y += (fly.ty - fly.y) * Math.min(1, dt * 10);
    if (now > fly.until) { pickWaypoint(now); fly.vy = -240; }
  } else {
    const sp = coarse ? 300 : 420;
    const wob = Math.sin(now * 7.3) * 0.6 + Math.sin(now * 3.1) * 0.4;
    const ux = dx / (d || 1), uy = dy / (d || 1);
    const desVx = ux * sp + -uy * wob * 120, desVy = uy * sp + ux * wob * 120;
    const k = Math.min(1, dt * 2.6);
    fly.vx += (desVx - fly.vx) * k; fly.vy += (desVy - fly.vy) * k;
    if (d < 26) {
      if (fly.state === "land") { fly.state = "perch"; fly.until = now + 1.3 + Math.random() * 0.9; }
      else pickWaypoint(now);
    }
    fly.x += fly.vx * dt; fly.y += fly.vy * dt;
  }
  const a = fly.state === "perch" ? 0 : Math.atan2(fly.vy, fly.vx) * 57.3 + 90;
  fly.ang += ((((a - fly.ang) % 360) + 540) % 360 - 180) * Math.min(1, dt * 8);
  fly.el.style.opacity = String(Math.min(1, fly.on));
  fly.el.style.transform = `translate3d(${fly.x - 14}px, ${fly.y - 14}px, 0) rotate(${fly.ang}deg)`;
  fly.el.classList.toggle("perched", fly.state === "perch");
}

// ------------------------------------------------------------------ loop
let last = performance.now(), running = true, raf = 0, started = false, heroH = innerHeight;
const IDLE_FIRST = 0, IDLE_AFTER = coarse ? 2600 : 4200;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function frame(nowMs) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (nowMs - last) / 1000); last = nowMs;
  const now = nowMs / 1000;
  if (nowMs - lastScrollT > 120) scrollV *= 0.85;
  ptr.speed *= 0.9;

  // read phase
  for (const i of insts) if (i.visible) i.rect = i.svg.getBoundingClientRect();
  for (const l of letterEyes) if (l.visible) l.rect = l.svg.getBoundingClientRect();

  // target
  const since = nowMs - ptr.t;
  let tx, ty, mode;
  if (focusEl && nowMs < focusUntil) {
    const r = focusEl.getBoundingClientRect(); tx = r.left + r.width / 2; ty = r.top + r.height / 2; mode = "focus";
  } else if (ptr.has && since < IDLE_AFTER) {
    tx = ptr.x; ty = ptr.y; mode = "ptr";
  } else if (!reduced && scrollY < heroH * 0.62) {
    tx = fly.x; ty = fly.y; mode = "fly";
  } else if (!reduced) {
    tx = innerWidth / 2; ty = innerHeight / 2; mode = "glance";
  } else {
    tx = innerWidth / 2; ty = innerHeight * 0.55; mode = "calm";
  }
  const sOff = clamp(scrollV * 0.35, -320, 320);
  if (coarse) ty += sOff;
  if (!reduced) stepFly(dt, now, mode === "fly");

  for (const i of insts) if (i.visible && i.rect) {
    if (mode === "glance") { glance(i, now); updateChar(i, i.gx, i.gy + sOff, dt, now, mode); }
    else updateChar(i, tx, ty, dt, now, mode);
  }
  for (const l of letterEyes) if (l.visible && l.rect) {
    if (mode === "glance") { glance(l, now); updateLetter(l, l.gx, l.gy + sOff, dt, now); }
    else updateLetter(l, tx, ty, dt, now);
  }
}

// Idle below the hero: everyone glances about on their own, and toward the scroll.
function glance(o, now) {
  if (now < o.nextGlance) return;
  const r = o.rect;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 500;
  if (Math.random() < 0.45) { o.gx = innerWidth * (0.3 + Math.random() * 0.4); o.gy = innerHeight * (0.35 + Math.random() * 0.3); }
  else { o.gx = cx + Math.cos(a) * d; o.gy = cy + Math.sin(a) * d * 0.7; }
  o.nextGlance = now + 1.1 + Math.random() * 2.8;
}

function springEye(e, gx, gy, dt) {
  if (reduced) {
    const k = Math.min(1, dt * 6);
    e.px += (gx - e.px) * k; e.py += (gy - e.py) * k;
  } else {
    const K = 190, D = 15.5;
    e.vx += ((gx - e.px) * K - e.vx * D) * dt; e.vy += ((gy - e.py) * K - e.vy * D) * dt;
    e.px += e.vx * dt; e.py += e.vy * dt;
  }
}

function blinkAmount(o, now) {
  if (now > o.nextBlink) {
    o.blinkAt = now;
    o.dbl = Math.random() < 0.18;
    o.nextBlink = now + (reduced ? 5 + Math.random() * 6 : 2.2 + Math.random() * 4.2) + (o.dbl ? 0.32 : 0);
  }
  const t = now - o.blinkAt;
  const one = (u) => (u > 0 && u < 0.17 ? Math.sin((u / 0.17) * Math.PI) : 0);
  return Math.max(one(t), o.dbl ? one(t - 0.24) : 0);
}

function updateChar(i, tx, ty, dt, now, mode) {
  const r = i.rect;
  const sc = r.width / i.w;
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
  const dxc = tx - cx, dyc = ty - cy, dc = Math.hypot(dxc, dyc);
  const hover = mode === "ptr" && ptr.type === "mouse" && tx > r.left && tx < r.right && ty > r.top && ty < r.bottom;
  const near = dc < Math.max(220, r.height * 1.1);
  const startle = !reduced && mode === "ptr" && ptr.speed > 2600 && dc < 420;

  // mood machine
  if (i.mood !== "rest" && now > i.moodUntil) {
    if (i.after) { i.mood = i.after; i.after = null; i.moodUntil = now + 1.15; }
    else i.mood = "rest";
  }
  if (i.mood === "rest" && startle) { i.mood = "startled"; i.moodUntil = now + 0.45; }
  const mood = i.mood !== "rest" ? i.mood : hover ? "hover" : "rest";

  // lids
  let open = i.base;
  let ppS = near ? 1.22 : 1;
  if (mood === "hover") { open = 0.5; ppS = 1.3; }
  if (mood === "startled") { open = 1.12; ppS = 0.72; }
  if (mood === "surprised") { open = 1.16; ppS = 0.6; }
  if (mood === "happy") open = 0;
  open -= clamp(dyc / 900, -0.08, 0.1);
  const b = mood === "happy" ? 0 : blinkAmount(i, now);
  i.lid += (open - i.lid) * Math.min(1, dt * 16);
  const eff = Math.max(0, i.lid * (1 - b));

  // body
  if (!reduced) {
    const leanT = clamp(dxc / (r.width * 5), -1, 1) * 5 + (mood === "hover" ? Math.sin(now * 9) * 1.2 : 0);
    i.leanV += ((leanT - i.lean) * 60 - i.leanV * 9) * dt; i.lean += i.leanV * dt;
    i.jumpV += (-i.jump * 320 - i.jumpV * 14) * dt; i.jump += i.jumpV * dt;
  } else {
    i.lean += (clamp(dxc / (r.width * 5), -1, 1) * 2 - i.lean) * Math.min(1, dt * 4);
  }
  const br = reduced ? 0 : Math.sin(now * 1.7 + i.phase);
  i.root.style.transform = `translateY(${i.jump.toFixed(2)}px) rotate(${i.lean.toFixed(2)}deg) scale(${(1 - br * 0.006).toFixed(4)}, ${(1 + br * 0.013).toFixed(4)})`;

  // face parallax
  const fm = (1 - Math.exp(-dc / 260)) * 5;
  i.fx += ((dxc / (dc || 1)) * fm - i.fx) * Math.min(1, dt * 8);
  i.fy += ((dyc / (dc || 1)) * fm * 0.7 - i.fy) * Math.min(1, dt * 8);
  i.face.style.transform = `translate(${i.fx.toFixed(2)}px, ${i.fy.toFixed(2)}px)`;

  // eyes
  for (const e of i.eyes) {
    const ex = r.left + e.x * sc, ey = r.top + (e.y + 12) * sc;
    const dx = tx - ex, dy = ty - ey, d = Math.hypot(dx, dy) || 1;
    const maxR = e.r * 0.5;
    const mag = maxR * (1 - Math.exp(-d / (130 * Math.max(0.6, sc))));
    springEye(e, (dx / d) * mag, (dy / d) * mag, dt);
    e.pupil.style.transform = `translate(${e.px.toFixed(2)}px, ${e.py.toFixed(2)}px)`;
    e.ppS += (ppS - e.ppS) * Math.min(1, dt * 10);
    const pr = (e.ppR * e.ppS).toFixed(2);
    if (pr !== e.prS) { e.pp.setAttribute("r", pr); e.prS = pr; }
    // Upper lid falls further than the lower one rises; they meet just below centre, lash line showing.
    const c = 1 - eff;
    const ly = (1.22 * e.r * c).toFixed(2);
    if (ly !== e.lyS) { e.lid.style.transform = `translateY(${ly}px)`; e.lid2.style.transform = `translateY(${(-0.78 * e.r * c).toFixed(2)}px)`; e.lyS = ly; }
    const hp = mood === "happy";
    if (hp !== e.happyOn) { e.happy.setAttribute("opacity", hp ? "1" : "0"); e.happyOn = hp; }
  }
  // mouth + cheeks
  const ms = mood === "happy" ? "grin" : mood === "surprised" || mood === "startled" ? "o" : mood === "hover" ? "smile" : "rest";
  if (ms !== i.mouthState) {
    i.mouth.setAttribute("d", MOUTH[ms](i.mw));
    i.mouth.setAttribute("fill-opacity", ms === "grin" || ms === "o" ? "1" : "0");
    i.mouthState = ms;
    i.cheeks.setAttribute("opacity", ms === "rest" ? ".28" : ".6");
  }
}

function updateLetter(l, tx, ty, dt, now) {
  const r = l.rect, e = l.eye;
  const ex = r.left + r.width / 2, ey = r.top + r.height / 2;
  const dx = tx - ex, dy = ty - ey, d = Math.hypot(dx, dy) || 1;
  const mag = 17 * (1 - Math.exp(-d / 160));
  springEye(e, (dx / d) * mag, (dy / d) * mag, dt);
  e.pupil.style.transform = `translate(${e.px.toFixed(2)}px, ${e.py.toFixed(2)}px)`;
  const bl = l.blinker;
  if (bl.last !== now) { bl.val = blinkAmount(bl, now); bl.last = now; }
  const b = bl.val;
  const ly = (86 * (0.06 + b * 0.94)).toFixed(1);
  if (ly !== e.lyS) { e.lid.style.transform = `translateY(${ly}px)`; e.lyS = ly; }
}

// ------------------------------------------------------------------ layout helpers
function fitCrowd() {
  const hero = $(".hero");
  heroH = hero.offsetHeight;
  const small = innerWidth < 760;
  const wide = innerWidth >= 2100;
  const ids = HERO_ORDER.filter((id) => (small ? MOBILE_SET.has(id) : wide || !WIDE_ONLY.has(id)));
  const get = (id) => insts.find((x) => x.id === id && x.where === "hero");
  const sumW = ids.reduce((a, id) => a + get(id).w * HERO_M[id] * 0.89, 0);
  const maxH = Math.max(...ids.map((id) => (get(id).h + 12) * HERO_M[id]));
  // The tallest head may rise to just under the copy, never into it.
  const inn = $(".hero-in");
  const copyBottom = inn.offsetTop + inn.offsetHeight;
  let s;
  if (small) {
    // phones: size the crowd by width and let the hero end just under it, no empty band
    s = clamp((innerWidth * 1.05) / sumW, 0.3, 1.3);
    hero.style.minHeight = Math.round(copyBottom + maxH * s + 14) + "px";
    heroH = hero.offsetHeight;
  } else {
    hero.style.minHeight = "";
    const room = heroH - copyBottom - 26;
    s = clamp(Math.min((innerWidth * 1.08) / sumW, room / maxH), 0.3, 1.3);
  }
  hero.style.setProperty("--s", s.toFixed(4));
  hero.classList.toggle("wide", wide);
}


// ------------------------------------------------------------------ booking
const bk = { step: 0, concern: null, day: null, slot: null };
$("#bkConcern").innerHTML = SERVICES.map((s) => `<label class="chip"><input type="radio" name="concern" value="${s.title}"><span><b>${s.title}</b><em>${s.from ? "from " : ""}${inr(s.price)}</em></span></label>`).join("");
const days = [];
{ const now = new Date(); for (let i = 1; days.length < 7; i++) { const d = new Date(now); d.setDate(now.getDate() + i); days.push(d); } }
const fmtDay = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
$("#bkDays").innerHTML = days.map((d, i) => { const [w, ...rest] = fmtDay(d).split(" "); return `<label class="day"><input type="radio" name="day" value="${i}"><span><b>${w.replace(",", "")}</b>${rest.join(" ")}</span></label>`; }).join("");
function renderSlots(di) {
  const d = days[di], sun = d && d.getDay() === 0, out = [];
  if (sun) { $("#bkSlots").innerHTML = `<p class="slot-note">Sundays are optical store only. Pick another day for a test.</p>`; return; }
  for (let h = 10; h < 20; h++) for (const m of [0, 30]) {
    const label = `${((h + 11) % 12) + 1}:${m ? "30" : "00"} ${h < 12 ? "am" : "pm"}`;
    const taken = ((h * 5 + m + di * 11) % 4) === 0;
    out.push(`<label class="slot${taken ? " taken" : ""}"><input type="radio" name="slot" value="${label}"${taken ? " disabled" : ""}><span>${label}</span></label>`);
  }
  $("#bkSlots").innerHTML = out.join("");
}
renderSlots(0);
const form = $("#booker");
form.addEventListener("change", (e) => {
  if (e.target.name === "concern") bk.concern = e.target.value;
  if (e.target.name === "day") { bk.day = +e.target.value; bk.slot = null; renderSlots(bk.day); }
  if (e.target.name === "slot") bk.slot = e.target.value;
  $("#bkErr").textContent = "";
});
function go(n) {
  bk.step = n;
  $$(".bk-pane", form).forEach((p) => p.classList.toggle("on", +p.dataset.step === n));
  $$(".bk-steps li", form).forEach((l, i) => { l.classList.toggle("on", i === n); l.classList.toggle("done", i < n); });
  $("#bkBack").disabled = n === 0;
  $("#bkNext").textContent = n === 2 ? "Request appointment" : "Continue";
  $(".bk-nav", form).hidden = n === 3;
}
$("#bkNext").addEventListener("click", () => {
  const err = $("#bkErr");
  if (bk.step === 0 && !bk.concern) return (err.textContent = "Choose a service to continue.");
  if (bk.step === 1 && (bk.day == null || !bk.slot)) return (err.textContent = "Pick a day and a time.");
  if (bk.step === 2) {
    const name = form.elements.name.value.trim(), phone = form.elements.phone.value.replace(/\D/g, "");
    if (name.length < 2) return (err.textContent = "Please add the patient's name.");
    if (phone.length < 10) return (err.textContent = "Please add a 10 digit mobile number.");
    const s = SERVICES.find((x) => x.title === bk.concern);
    const ref = "LW-" + String(Math.floor(1000 + Math.random() * 9000));
    $("#bkSummary").innerHTML = `<b>${name.replace(/[<>&]/g, "")}</b>, ${bk.concern.toLowerCase()}<br>${fmtDay(days[bk.day])} at ${bk.slot}<br>Reference ${ref} &middot; ${s.from ? "from " : ""}${inr(s.price)}, pay at the clinic`;
    insts.forEach((i) => { if (i.visible) react(i); });
  }
  go(bk.step + 1);
});
$("#bkBack").addEventListener("click", () => go(Math.max(0, bk.step - 1)));
$("#bkAgain").addEventListener("click", () => { form.reset(); Object.assign(bk, { concern: null, day: null, slot: null }); renderSlots(0); go(0); });
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-pick]"); if (!a) return;
  const inp = $$("#bkConcern input").find((i) => i.value === a.dataset.pick);
  if (inp) { inp.checked = true; bk.concern = inp.value; }
  go(0);
});

// ------------------------------------------------------------------ boot
render();
place();
fitCrowd();
fly.el = $("#fly");
if (reduced) fly.el.style.display = "none";
pickWaypoint(0);
fly.tx = innerWidth * 0.62; fly.ty = innerHeight * 0.42; fly.state = "wander";

const io = new IntersectionObserver((ents) => {
  for (const en of ents) {
    const o = en.target.__inst;
    if (o) o.visible = en.isIntersecting;
  }
}, { rootMargin: "120px 0px" });
insts.forEach((i) => { i.svg.__inst = i; io.observe(i.svg); });
letterEyes.forEach((l) => { l.svg.__inst = l; io.observe(l.svg); });

addEventListener("resize", () => fitCrowd());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { cancelAnimationFrame(raf); running = false; }
  else if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
});

function reveal() {
  if (started) return; started = true;
  document.body.classList.add("ready");
  const ld = $("#loader"); ld.classList.add("gone");
  setTimeout(() => ld.remove(), 900);
}
raf = requestAnimationFrame((t) => { last = t; frame(t); });
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => { fitCrowd(); requestAnimationFrame(reveal); });
setTimeout(reveal, 2500);
