// Tvacha Skin Studio: demo clinic site. Drag-divider before/after on procedurally drawn skin macros.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const inr = (n) => "₹" + n.toLocaleString("en-IN");

// ------------------------------------------------------------ treatments
const TREAT = [
  { cat: "Medical", name: "Dermatology consultation", price: 800, unit: "per visit", time: "30 min", note: "Dermoscope exam, written diagnosis, plan. Adjusted against your first procedure." },
  { cat: "Medical", name: "Acne control programme", price: 2500, unit: "per session", time: "40 min", note: "Extraction, medical peel and prescription. Usually 4 sessions, monthly." },
  { cat: "Medical", name: "Eczema, psoriasis and fungal care", price: 800, unit: "per visit", time: "20 min", note: "Medical treatment and follow-up. Medicines billed at pharmacy price." },
  { cat: "Scars", name: "Microneedling RF", price: 6500, unit: "per session", time: "60 min", note: "For rolling and boxcar acne scars. 4 to 6 sessions, 4 weeks apart." },
  { cat: "Scars", name: "Subcision with TCA CROSS", price: 8000, unit: "per session", time: "45 min", note: "Releases tethered scars and lifts ice-pick scars. Often paired with RF." },
  { cat: "Pigment", name: "Glycolic or mandelic peel", price: 2200, unit: "per session", time: "30 min", note: "Gentle resurfacing for tan and dullness. 6 sessions, two weeks apart." },
  { cat: "Pigment", name: "Melasma plan", price: 3800, unit: "per session", time: "40 min", note: "Low-fluence Q-switched laser with tranexamic peel. Plus a sunscreen you will use." },
  { cat: "Pigment", name: "Under-eye darkness", price: 3500, unit: "per session", time: "30 min", note: "Peels for pigment-type circles. Fillers discussed only where they fit." },
  { cat: "Laser", name: "Laser hair reduction, face", price: 2500, unit: "per session", time: "15 min", note: "Long-pulse diode and Nd:YAG for Indian skin. 6 to 8 sessions." },
  { cat: "Laser", name: "Laser hair reduction, full arms", price: 5500, unit: "per session", time: "40 min", note: "Patch test free. Package of 6 at five sessions' price." },
  { cat: "Hair", name: "PRP for hair fall", price: 5500, unit: "per session", time: "50 min", note: "After blood tests and a trichoscopy. 3 sessions, monthly." },
  { cat: "Glow", name: "Deep-cleanse hydration facial", price: 3500, unit: "per session", time: "45 min", note: "Medical-grade cleanse, extraction and serum infusion. No downtime." },
];
const CATS = ["All", ...new Set(TREAT.map((t) => t.cat))];
function renderMenu(cat = "All") {
  $("#menu").innerHTML = TREAT.filter((t) => cat === "All" || t.cat === cat).map((t) => `
    <article class="item">
      <p class="it-cat">${t.cat} &middot; ${t.time}</p>
      <h3>${t.name}</h3>
      <p class="it-note">${t.note}</p>
      <p class="it-price"><b>${inr(t.price)}</b><span>${t.unit}</span><a href="#book" data-pick="${t.name}">Book</a></p>
    </article>`).join("");
}
$("#filters").innerHTML = CATS.map((c, i) => `<button role="tab" aria-selected="${i === 0}" data-cat="${c}">${c}</button>`).join("");
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  $$("#filters button").forEach((x) => x.setAttribute("aria-selected", x === b));
  renderMenu(b.dataset.cat);
});
renderMenu();

// ticker
const tk = ["Acne", "Acne scars", "Melasma", "Tan and pigmentation", "Under-eye darkness", "Hair fall", "Laser hair reduction", "Eczema", "Psoriasis", "Open pores", "Dull skin"];
$(".tk-in").innerHTML = [...tk, ...tk].map((t) => `<span>${t}</span>`).join("");

// ------------------------------------------------------------ procedural skin
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
function makeNoise(seed) {
  const p = new Uint8Array(512), r = rng(seed);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const g = new Float32Array(256); for (let i = 0; i < 256; i++) g[i] = r();
  const f = (t) => t * t * (3 - 2 * t);
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const a = g[p[X + p[Y]]], b = g[p[X + 1 + p[Y]]], c = g[p[X + p[Y + 1]]], d = g[p[X + 1 + p[Y + 1]]];
    const u = f(xf), v = f(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y, oct = 4) => { let s = 0, amp = 0.5, fr = 1, tot = 0; for (let o = 0; o < oct; o++) { s += amp * n(x * fr, y * fr); tot += amp; amp *= 0.5; fr *= 2.03; } return s / tot; };
}

// per-case recipe: features in unit coords so callouts line up
const CASES = {
  scars: {
    cap: "Rolling acne scars on the cheek, four sessions of microneedling RF with subcision.", sess: "4 sessions", seed: 7,
    base: [176, 122, 92], craters: 46, spots: 10, red: 0.45, rough: 0.5, melasma: 0,
    after: { craters: 0.18, spots: 0.15, red: 0.08 },
    callouts: [[0.3, 0.36, "Rolling scar"], [0.66, 0.64, "Post-acne mark"]],
  },
  pigment: {
    cap: "Melasma and sun spots on the upper cheek, a 12 week melasma plan with daily sunscreen.", sess: "12 weeks", seed: 21,
    base: [184, 132, 98], craters: 0, spots: 34, red: 0.1, rough: 0.35, melasma: 1,
    after: { craters: 0, spots: 0.22, red: 0.05, melasma: 0.18 },
    callouts: [[0.38, 0.32, "Melasma patch"], [0.7, 0.7, "Sun spot"]],
  },
  texture: {
    cap: "Open pores and dull, uneven texture, three peels and a hydration facial.", sess: "3 peels", seed: 3,
    base: [170, 124, 96], craters: 6, spots: 6, red: 0.2, rough: 1, melasma: 0, dull: 1,
    after: { craters: 0.1, spots: 0.2, red: 0.05, rough: 0.25 },
    callouts: [[0.34, 0.6, "Open pores"], [0.68, 0.3, "Dull, uneven tone"]],
  },
};
const cache = new Map();
function paintSkin(name, after, W, H) {
  const key = `${name}|${after}|${W}x${H}`;
  if (cache.has(key)) return cache.get(key);
  const C = CASES[name], noise = makeNoise(C.seed), r = rng(C.seed * 13 + 1);
  const A = after ? C.after : {};
  const k = (prop, def = 1) => (after ? (A[prop] ?? 0.3) : def);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d"), img = g.createImageData(W, H), d = img.data;
  const sc = W / 600;
  // feature lists (same positions before and after, faded after)
  const craters = Array.from({ length: C.craters }, () => ({ x: r() * W, y: r() * H, rad: (5 + r() * 12) * sc, s: r() }));
  const spots = Array.from({ length: C.spots }, () => ({ x: r() * W, y: r() * H, rad: (4 + r() * 16) * sc, s: 0.4 + r() * 0.6 }));
  C.callouts.forEach(([ux, uy], i) => {
    if (name === "scars" && i === 0) craters.push({ x: ux * W, y: uy * H, rad: 22 * sc, s: 1 });
    if (name === "scars" && i === 1) spots.push({ x: ux * W, y: uy * H, rad: 18 * sc, s: 1 });
    if (name === "pigment" && i === 1) spots.push({ x: ux * W, y: uy * H, rad: 20 * sc, s: 1 });
  });
  const cr = k("craters"), sp = k("spots"), rd = after ? (A.red ?? 0.05) : C.red, ro = after ? (A.rough ?? 0.3) : C.rough;
  const mel = after ? (A.melasma ?? 0) : C.melasma, dull = after ? 0 : (C.dull || 0);
  const [br, bgc, bb] = C.base;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ux = x / sc, uy = y / sc;
    const tone = noise(ux / 220, uy / 220, 3) - 0.5;
    const fine = noise(ux / 9, uy / 9, 2) - 0.5;
    const micro = noise(ux / 2.6 + 50, uy / 2.6, 1) - 0.5;
    let R = br + tone * (after ? 16 : 34), G = bgc + tone * (after ? 12 : 26), B = bb + tone * (after ? 10 : 20);
    const tex = fine * 22 * ro + micro * 14 * ro;
    R += tex; G += tex; B += tex;
    // pores: dark pits on a cell grid
    const cell = 11 * sc, cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    const h = Math.sin(cx * 127.1 + cy * 311.7) * 43758.5453, hr = h - Math.floor(h);
    const px = (cx + 0.2 + 0.6 * hr) * cell, py = (cy + 0.2 + 0.6 * ((h * 7.3) % 1 + 1) % 1) * cell;
    const pd = Math.hypot(x - px, y - py) / ((1.1 + hr * 1.4) * sc * (after ? 0.75 : 1 + ro * 0.6));
    if (pd < 1) { const dk = (1 - pd) * (after ? 14 : 26 + ro * 18); R -= dk; G -= dk * 1.1; B -= dk; }
    // redness
    const redF = clamp((noise(ux / 70 + 9, uy / 70, 3) - 0.45) * 3) * rd;
    R += redF * 30; G -= redF * 18; B -= redF * 8;
    // melasma: broad brown cloud
    if (mel > 0) { const m = clamp((noise(ux / 140 + 3, uy / 140 + 7, 4) - 0.44) * 4) * mel; R -= m * 48; G -= m * 46; B -= m * 36; }
    if (dull > 0) { const gy = (R + G + B) / 3; R = R * 0.82 + gy * 0.18 - 8; G = G * 0.82 + gy * 0.18 - 6; B = B * 0.82 + gy * 0.18 - 2; }
    if (after) { // soft glow
      const gl = Math.exp(-(((x / W - 0.62) ** 2) / 0.06 + ((y / H - 0.32) ** 2) / 0.05));
      R += gl * 24; G += gl * 18; B += gl * 14;
    }
    const i = (y * W + x) * 4; d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // spots (post-inflammatory marks, sun spots)
  spots.forEach((s) => {
    const a = s.s * sp; if (a < 0.02) return;
    const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.rad);
    gr.addColorStop(0, `rgba(92,48,30,${0.55 * a})`); gr.addColorStop(0.6, `rgba(110,60,38,${0.3 * a})`); gr.addColorStop(1, "rgba(110,60,38,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(s.x, s.y, s.rad, s.rad * 0.8, s.s * 3, 0, 7); g.fill();
  });
  // craters: shaded dips (light on top-left rim, shadow bottom-right)
  craters.forEach((c) => {
    const a = (0.5 + c.s * 0.5) * cr; if (a < 0.02) return;
    const sh = g.createRadialGradient(c.x + c.rad * 0.25, c.y + c.rad * 0.25, c.rad * 0.1, c.x, c.y, c.rad);
    sh.addColorStop(0, `rgba(70,36,24,${0.45 * a})`); sh.addColorStop(0.7, `rgba(90,46,30,${0.18 * a})`); sh.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = sh; g.beginPath(); g.arc(c.x, c.y, c.rad, 0, 7); g.fill();
    g.strokeStyle = `rgba(255,228,205,${0.35 * a})`; g.lineWidth = 1.4 * sc;
    g.beginPath(); g.arc(c.x, c.y, c.rad * 0.92, Math.PI * 0.95, Math.PI * 1.75); g.stroke();
  });
  // fine creases
  g.strokeStyle = `rgba(80,44,30,${after ? 0.05 : 0.12 + ro * 0.08})`; g.lineWidth = 0.8 * sc;
  for (let i = 0; i < 26; i++) { let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (8 + r() * 10) * sc; y += (r() - 0.5) * 8 * sc; g.lineTo(x, y); } g.stroke(); }
  // vignette like a dermoscope
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(40,20,12,.35)");
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  cache.set(key, cv);
  return cv;
}
function drawInto(canvas, name, after) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = Math.max(2, Math.round(r.width * dpr)), H = Math.max(2, Math.round(r.height * dpr));
  // render the texture at capped resolution and upscale (skin is soft anyway)
  const s = Math.min(1, 720 / W);
  const tex = paintSkin(name, after, Math.round(W * s), Math.round(H * s));
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(tex, 0, 0, W, H);
}

// ------------------------------------------------------------ before/after sliders
const sliders = [];
function makeSlider(el) {
  const st = parseFloat(el.dataset.start) || 0.5;
  const s = { el, x: st, target: st, drag: false, handle: $(".handle", el) };
  const set = (e) => { const r = el.getBoundingClientRect(); s.target = clamp((e.clientX - r.left) / r.width, 0.02, 0.98); };
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    s.drag = true; s.intro = null; el.classList.add("dragging", "touched");
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    set(e); kick();
  });
  el.addEventListener("pointermove", (e) => { if (s.drag) { set(e); kick(); } });
  const end = () => { s.drag = false; el.classList.remove("dragging"); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("lostpointercapture", end);
  s.handle.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 0.2 : 0.05;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") s.target = clamp(s.target - step, 0.02, 0.98);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") s.target = clamp(s.target + step, 0.02, 0.98);
    else if (e.key === "Home") s.target = 0.02; else if (e.key === "End") s.target = 0.98; else return;
    e.preventDefault(); s.intro = null; el.classList.add("touched"); kick();
  });
  sliders.push(s);
  return s;
}
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let running = false, last = 0;
function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let busy = false;
  sliders.forEach((s) => {
    if (s.intro) {
      if (!s.intro.t0) s.intro.t0 = now;
      const t = (now - s.intro.t0) / 1000, K = s.intro.keys;
      let v = K[K.length - 1][1];
      for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t < K[i + 1][0]) { const u = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); v = K[i][1] + (K[i + 1][1] - K[i][1]) * easeIO(u); break; }
      s.target = v; if (t > K[K.length - 1][0]) s.intro = null; busy = true;
    }
    const kk = reduced ? 1 : 1 - Math.pow(s.drag ? 1e-7 : 1e-4, dt);
    s.x += (s.target - s.x) * kk;
    if (Math.abs(s.target - s.x) > 0.0005 || s.drag) busy = true; else s.x = s.target;
    s.el.style.setProperty("--x", (s.x * 100).toFixed(2) + "%");
    const v = Math.round(s.x * 100);
    if (v !== s.aria) { s.aria = v; s.handle.setAttribute("aria-valuenow", v); s.handle.setAttribute("aria-valuetext", `${v} percent before, ${100 - v} percent after`); }
  });
  if (busy && !document.hidden) requestAnimationFrame(loop); else running = false;
}

// hero case
const hero = $(".ba.big");
const heroS = makeSlider(hero);
function showCase(name) {
  const C = CASES[name];
  hero.dataset.case = name;
  drawInto($(".before", hero), name, false);
  drawInto($(".after", hero), name, true);
  $(".cap").textContent = C.cap; $(".sess", hero).textContent = C.sess;
  $(".callouts", hero).innerHTML = C.callouts.map(([x, y, t]) => `<span style="left:${x * 100}%;top:${y * 100}%"><i></i>${t}</span>`).join("");
}
$(".cases").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  $$(".cases button").forEach((x) => x.setAttribute("aria-selected", x === b));
  showCase(b.dataset.case);
  if (!reduced) { heroS.intro = { t0: 0, keys: [[0, heroS.x], [0.5, 0.86], [1.3, 0.5]] }; kick(); }
});

// result plates
const PLATES = [
  { c: "scars", t: "Acne scars", d: "Microneedling RF and subcision", n: "4 to 6 sessions", p: "from ₹6,500 a session" },
  { c: "pigment", t: "Melasma", d: "Low-fluence laser and peels", n: "12 to 16 weeks", p: "from ₹3,800 a session" },
  { c: "texture", t: "Pores and dullness", d: "Peels and hydration facial", n: "3 to 6 sessions", p: "from ₹2,200 a session" },
];
$("#plates").innerHTML = PLATES.map((p, i) => `
  <figure class="plate">
    <div class="ba sm" data-start="${[0.42, 0.55, 0.5][i]}">
      <canvas class="layer before" aria-hidden="true"></canvas>
      <canvas class="layer after" aria-hidden="true"></canvas>
      <p class="tag tag-l" aria-hidden="true">Before</p><p class="tag tag-r" aria-hidden="true">After</p>
      <div class="divider" aria-hidden="true"><i></i></div>
      <div class="handle" role="slider" tabindex="0" aria-label="${p.t} before and after divider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M25 22l-9 10 9 10M39 22l9 10-9 10"/></svg></div>
    </div>
    <figcaption><h3>${p.t}</h3><p>${p.d}</p><p class="m"><span>${p.n}</span><span>${p.p}</span></p></figcaption>
  </figure>`).join("");
const plateSliders = $$("#plates .ba").map((el, i) => ({ el, s: makeSlider(el), c: PLATES[i].c }));

function paintAll() {
  showCase(hero.dataset.case);
  plateSliders.forEach(({ el, c }) => { drawInto($(".before", el), c, false); drawInto($(".after", el), c, true); });
  sliders.forEach((s) => s.el.style.setProperty("--x", (s.x * 100).toFixed(2) + "%"));
}
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(innerWidth - (paintAll.w || 0)) > 40) { paintAll.w = innerWidth; paintAll(); } }, 200); });

// ------------------------------------------------------------ booking
const bk = { step: 0, concern: null, day: null, slot: null };
const CONCERNS = ["Acne or breakouts", "Acne scars", "Pigmentation or melasma", "Hair fall", "Laser hair reduction", "Eczema, rash or itching", "Glow and texture", "Something else"];
$("#bkConcern").innerHTML = CONCERNS.map((c) => `<label class="chip"><input type="radio" name="concern" value="${c}"><span>${c}</span></label>`).join("");
const days = [];
{ const now = new Date(); for (let i = 1; days.length < 7; i++) { const d = new Date(now); d.setDate(now.getDate() + i); if (d.getDay() !== 0) days.push(d); } }
const fmtDay = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
$("#bkDays").innerHTML = days.map((d, i) => { const [w, ...rest] = fmtDay(d).split(" "); return `<label class="day"><input type="radio" name="day" value="${i}"><span><b>${w.replace(",", "")}</b>${rest.join(" ")}</span></label>`; }).join("");
function renderSlots(di) {
  const d = days[di], sat = d && d.getDay() === 6, out = [];
  for (let h = 10; h < (sat ? 18 : 20); h++) for (const m of [0, 30]) {
    const label = `${((h + 11) % 12) + 1}:${m ? "30" : "00"} ${h < 12 ? "am" : "pm"}`;
    const taken = ((h * 7 + m + di * 13) % 5) === 0;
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
  $("#bkBack").disabled = n === 0 || n === 3;
  $("#bkNext").textContent = n === 2 ? "Request appointment" : "Continue";
  $(".bk-nav", form).hidden = n === 3;
}
$("#bkNext").addEventListener("click", () => {
  const err = $("#bkErr");
  if (bk.step === 0 && !bk.concern) return (err.textContent = "Choose one to continue.");
  if (bk.step === 1 && (bk.day == null || !bk.slot)) return (err.textContent = "Pick a day and a time.");
  if (bk.step === 2) {
    const name = form.name.value.trim(), phone = form.phone.value.replace(/\D/g, "");
    if (name.length < 2) return (err.textContent = "Please add your name.");
    if (phone.length < 10) return (err.textContent = "Please add a 10 digit mobile number.");
    const ref = "TV-" + String(Math.floor(1000 + Math.random() * 9000));
    $("#bkSummary").innerHTML = `<b>${name.replace(/[<>&]/g, "")}</b>, ${bk.concern.toLowerCase()}<br>${fmtDay(days[bk.day])} at ${bk.slot} with Dr. Meera<br>Reference ${ref} &middot; consultation ${inr(800)}, pay at the clinic`;
  }
  go(bk.step + 1);
});
$("#bkBack").addEventListener("click", () => go(Math.max(0, bk.step - 1)));
$("#bkAgain").addEventListener("click", () => { form.reset(); Object.assign(bk, { concern: null, day: null, slot: null }); renderSlots(0); go(0); });
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-pick]"); if (!a) return;
  const t = a.dataset.pick, map = { Scars: "Acne scars", Pigment: "Pigmentation or melasma", Laser: "Laser hair reduction", Hair: "Hair fall", Glow: "Glow and texture" };
  const item = TREAT.find((x) => x.name === t);
  const c = (item && map[item.cat]) || (/acne/i.test(t) ? "Acne or breakouts" : /eczema/i.test(t) ? "Eczema, rash or itching" : "Something else");
  const inp = $$("#bkConcern input").find((i) => i.value === c); if (inp) { inp.checked = true; bk.concern = c; }
  go(0);
});

// ------------------------------------------------------------ chrome
$("#menuBtn").addEventListener("click", (e) => {
  const open = document.body.classList.toggle("nav-open");
  e.currentTarget.setAttribute("aria-expanded", open);
});
$$("#nav a").forEach((a) => a.addEventListener("click", () => { document.body.classList.remove("nav-open"); $("#menuBtn").setAttribute("aria-expanded", "false"); }));
addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 30), { passive: true });

// ------------------------------------------------------------ boot
const loader = $("#loader");
const done = () => { loader.classList.add("gone"); setTimeout(() => loader.remove(), 700); };
const failsafe = setTimeout(done, 3500);
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('400 40px "Instrument Serif"'), document.fonts.load('italic 40px "Instrument Serif"')]), new Promise((r) => setTimeout(r, 1800))]); } catch (e) { /* system fonts */ }
  paintAll.w = innerWidth; paintAll();
  clearTimeout(failsafe); done();
  if (!reduced) { heroS.x = heroS.target = 0.96; heroS.intro = { t0: 0, keys: [[0, 0.96], [0.7, 0.96], [1.7, 0.14], [2.7, 0.5]] }; kick(); }
})();
