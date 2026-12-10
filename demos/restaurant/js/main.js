import { ART, seedOf, rng, hex } from "./art.js";
import { BRAND, COURSES, TASTING, inr } from "./data.js";
import { chrome, $, $$, esc, reduced } from "./site.js";

const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const narrowMQ = matchMedia("(max-width: 820px)");
const pad = (n) => String(n).padStart(2, "0");
const N = COURSES.length;
if (reduced) document.documentElement.classList.add("reduced");

// ---------------------------------------------------------------- markup
function render() {
  const plates = COURSES.map((p, i) => `
      <li class="plate${i === 0 ? " open" : ""}" style="--c:${p.color};--k:${i}" data-i="${i}">
        <div class="art"><div class="par"><div class="art-in"><canvas class="bake" aria-hidden="true"></canvas></div></div></div>
        <div class="shade" aria-hidden="true"></div>
        <button class="plate-btn" type="button" aria-expanded="${i === 0}" aria-controls="pb-${p.id}" id="pt-${p.id}">
          <span class="pl-i">${pad(i + 1)}</span>
          <span class="pl-t">${esc(p.title)}</span>
          <span class="pl-k">${esc(p.n)}</span>
          <span class="sr">, course ${i + 1}, ${esc(p.n)}. Open course</span>
        </button>
        <div class="pb" id="pb-${p.id}" role="region" aria-labelledby="pt-${p.id}" ${i === 0 ? "" : "inert"}>
          <p class="pb-num" aria-hidden="true"><em>Course</em> ${pad(i + 1)}</p>
          <div class="pb-in">
            <p class="pb-meta"><span>${esc(p.n)}</span><span>${esc(p.price)}</span></p>
            <h3 class="pb-t">${esc(p.title)}</h3>
            <p class="pb-tag">${esc(p.tag)}</p>
            <p class="pb-blurb">${esc(p.blurb)}</p>
            <div class="pb-foot">
              <ul class="pb-stack" aria-label="Notes">${p.notes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
              <a class="pb-link" href="reserve.html">Book the tasting<span aria-hidden="true"> &rarr;</span></a>
            </div>
          </div>
        </div>
      </li>`).join("");

  $("#app").innerHTML = `
  <main id="main">
    <section class="hero" id="top" aria-labelledby="h-name">
      <div class="hero-l">
        <p class="kicker"><span>Modern Indian kitchen &middot; ${esc(BRAND.area)}</span></p>
        <h1 id="h-name" class="name"><span class="ln"><span>Koyla</span></span> <span class="ln"><em>&amp; Kesar</em></span></h1>
      </div>
      <div class="hero-r">
        <p class="headline">Charcoal, saffron and seven courses, cooked over a fire that never quite goes out.</p>
        <p class="intro">A converted 1960s bungalow off 12th Main, a koyla tandoor at its heart, and a menu that moves between Lucknow and the Malabar coast. Come for the 48-hour dal. Stay for the chai.</p>
        <p class="status"><i aria-hidden="true"></i><span id="tonight">Tables tonight from 7 pm &middot; counter seats on Friday</span></p>
      </div>
    </section>

    <section class="plates" id="plates" aria-label="The tasting menu, seven courses. Each plate opens to show one course.">
      <ol class="acc" id="acc">${plates}</ol>
      <div class="cap">
        <p class="cap-l"><span id="capN">Course 01 of ${pad(N)}</span><em id="capT">${esc(COURSES[0].title)}</em></p>
        <p class="cap-m" aria-hidden="true">${fine ? "Hover a plate to open it. Arrow keys work too." : "Tap a plate to open it."}</p>
        <p class="cap-r"><a href="menu.html">The full menu with prices &rarr;</a></p>
      </div>
    </section>

    <section class="sec" id="tasting" aria-labelledby="h-tasting">
      <div class="sec-h"><p class="sec-n">&sect; 02</p><h2 id="h-tasting">The tasting, <em>three ways</em></h2></div>
      <ol class="str">
        ${TASTING.map((t, k) => `<li class="rv"><span class="str-n">${pad(k + 1)}</span><span class="str-k">${esc(t.name)}</span><span class="str-v"><b class="price">${inr(t.price)}</b>${esc(t.note)}</span></li>`).join("")}
      </ol>
      <p class="sec-cta rv"><a class="btn solid" href="reserve.html">Reserve a table</a><a class="btn" href="menu.html">See the à la carte menu</a></p>
    </section>

    <section class="sec split" id="kitchen" aria-labelledby="h-kitchen">
      <div class="sec-h"><p class="sec-n">&sect; 03</p><h2 id="h-kitchen">A kitchen built <em>around a fire</em></h2></div>
      <div class="split-in">
        <figure class="ember rv" aria-hidden="true"><canvas id="ember"></canvas><figcaption>The koyla tandoor, lit at 4 pm every day</figcaption></figure>
        <div class="split-t rv">
          <p class="lede">Chef Nandini grew up between her grandmother's kitchen in Lucknow and her father's fishing town near Mangaluru. Koyla &amp; Kesar is both of those kitchens at once.</p>
          <p>Everything that can be cooked over charcoal is. The dal sits on the embers for two days. The biryani is sealed in dough and opened at your table. Our milk comes from one dairy in Hosur, our fish from one boat, our clay cups from one potter in Channapatna.</p>
          <a class="arrow" href="story.html">Read the chef's story &rarr;</a>
        </div>
      </div>
    </section>

    <section class="sec" id="private" aria-labelledby="h-private">
      <div class="sec-h"><p class="sec-n">&sect; 04</p><h2 id="h-private">The Saffron Room, <em>for your people</em></h2></div>
      <div class="pd rv">
        <div class="pd-card"><p class="pd-k">Private dining</p><p class="pd-big">8 to 18 guests</p><p>A walled room off the courtyard with its own long table, its own server and a menu written with you. Birthdays, offsites, a proposal, a family that has not all been in one city for years.</p></div>
        <dl class="pd-facts">
          <div><dt>From</dt><dd>₹ 3,500 per guest</dd></div>
          <div><dt>Menu</dt><dd>Five or seven courses, written with you</dd></div>
          <div><dt>Notice</dt><dd>Five days is kind, two days is possible</dd></div>
          <div><dt>Extras</dt><dd>Printed menus, a cake from our pastry bench, a toast</dd></div>
        </dl>
        <a class="btn solid" href="reserve.html#private">Ask about a date</a>
      </div>
    </section>

    <section class="sec" id="visit" aria-labelledby="h-visit">
      <div class="sec-h"><p class="sec-n">&sect; 05</p><h2 id="h-visit">Find <em>the bungalow</em></h2></div>
      <div class="visit rv">
        <div class="map" aria-label="Map placeholder: Indiranagar, Bengaluru" role="img">${mapSVG()}</div>
        <div class="visit-t">
          <ul class="hours">${BRAND.hours.map(([a, b, c]) => `<li><span>${a}</span><b>${b}</b><span>${c}</span></li>`).join("")}</ul>
          <p>Off 12th Main, ${esc(BRAND.area)}. Valet from 7 pm; the metro is an eight-minute walk. Step-free entrance through the courtyard gate.</p>
          <p class="mono">${esc(BRAND.phone)} &middot; ${esc(BRAND.email)}</p>
          <a class="btn solid" href="reserve.html">Book a table</a>
        </div>
      </div>
    </section>
  </main>`;
}

export function mapSVG() {
  return `<svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice"><rect width="600" height="380" fill="#e8e1d3"/>
    <g fill="#ddd4c2">${Array.from({ length: 24 }, (_, i) => `<rect x="${(i % 6) * 104 + 8}" y="${Math.floor(i / 6) * 96 + 8}" width="${86 - (i % 3) * 6}" height="${78 - (i % 2) * 8}" rx="6"/>`).join("")}</g>
    <path d="M-10 196 H610" stroke="#f6f1e7" stroke-width="22"/><path d="M300 -10 V390" stroke="#f6f1e7" stroke-width="16"/>
    <path d="M-10 92 H610 M-10 290 H610 M98 -10 V390 M506 -10 V390" stroke="#f6f1e7" stroke-width="9"/>
    <path d="M-10 330 C 160 300 260 360 610 250" stroke="#cfdcc4" stroke-width="30" fill="none" opacity=".8"/>
    <circle cx="420" cy="150" r="26" fill="#b3361b" opacity=".15"/><circle cx="420" cy="150" r="9" fill="#b3361b"/>
    <text x="440" y="132" font-family="Instrument Serif, serif" font-size="22" fill="#161512">Koyla &amp; Kesar</text>
    <text x="22" y="186" font-family="JetBrains Mono Variable, monospace" font-size="10" letter-spacing="2" fill="#79736a">12TH MAIN</text>
    <text x="310" y="40" font-family="JetBrains Mono Variable, monospace" font-size="10" letter-spacing="2" fill="#79736a" transform="rotate(90 310 40)">100 FEET ROAD</text>
    <text x="22" y="372" font-family="JetBrains Mono Variable, monospace" font-size="9" letter-spacing="1.5" fill="#79736a">MAP PLACEHOLDER</text></svg>`;
}

render();
chrome("home");

// the little ember illustration next to the kitchen story
function ember() {
  const cv = $("#ember"); if (!cv) return;
  const g = cv.getContext("2d"), d = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, pts = [];
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    pts = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]); };
  size(); addEventListener("resize", size);
  let raf = 0, on = false;
  const draw = (now) => {
    const t = now / 1000;
    g.fillStyle = "#14110e"; g.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.78;
    // the clay mouth of the tandoor
    let gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.5);
    gr.addColorStop(0, `rgba(255,${150 + Math.sin(t * 3) * 20},60,.95)`); gr.addColorStop(0.25, "rgba(220,80,20,.7)"); gr.addColorStop(0.6, "rgba(90,20,5,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(180,110,70,.5)"; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(cx, cy, W * (0.18 + i * 0.07), W * (0.05 + i * 0.02), 0, Math.PI, TAU()); g.stroke(); }
    for (const [a, b, c] of pts) {
      const ph = ((reduced ? 0.4 : t * (0.05 + c * 0.1)) + a) % 1;
      const x = cx + (b - 0.5) * W * 0.5 + Math.sin(t * 1.4 + c * 12) * 14 * ph, y = cy - ph * H * 0.85;
      const al = Math.sin(ph * Math.PI);
      g.fillStyle = `rgba(255,${180 + c * 60},${90 + c * 60},${al})`; g.beginPath(); g.arc(x, y, 0.6 + c * 1.8, 0, TAU()); g.fill();
    }
    if (on && !reduced) raf = requestAnimationFrame(draw);
  };
  const TAU = () => Math.PI * 2;
  draw(performance.now());
  new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on || reduced) raf = requestAnimationFrame(draw); }).observe(cv);
}
ember();

// ---------------------------------------------------------------- accordion
const acc = $("#acc"), plates = $$(".plate", acc), btns = plates.map((p) => $(".plate-btn", p));
const bakes = plates.map((p) => $(".bake", p)), ins = plates.map((p) => $(".art-in", p)), pars = plates.map((p) => $(".par", p));
const states = plates.map(() => null);
const ov = document.createElement("canvas"); ov.className = "ov"; ov.setAttribute("aria-hidden", "true");
const octx = ov.getContext("2d");
let cur = 0, openedAt = performance.now(), narrow = narrowMQ.matches;
let W = 0, H = 0, DPR = 1, PADX = 0;

function setOpen(i, { focus = false } = {}) {
  if (i === cur || i < 0 || i >= N) { if (focus) btns[i]?.focus(); return; }
  const prev = cur; cur = i; openedAt = performance.now();
  plates[prev].classList.remove("open"); btns[prev].setAttribute("aria-expanded", "false"); $(".pb", plates[prev]).inert = true;
  pars[prev].style.transform = "";
  plates[i].classList.add("open"); btns[i].setAttribute("aria-expanded", "true"); $(".pb", plates[i]).inert = false;
  $("#capN").textContent = `Course ${pad(i + 1)} of ${pad(N)}`; $("#capT").textContent = COURSES[i].title;
  ov.classList.remove("on"); octx.clearRect(0, 0, ov.width, ov.height);
  ins[i].appendChild(ov);
  px = py = tx = ty = 0;
  if (reduced) { drawOverlay(2.4, 0.016); ov.classList.add("on"); } else requestAnimationFrame(() => ov.classList.add("on"));
  if (focus) btns[i].focus();
  if (narrow) {
    // where this plate's top will land once the others have collapsed
    const gap = parseFloat(getComputedStyle(acc).rowGap) || 5;
    const top = acc.getBoundingClientRect().top + i * (68 + gap);
    if (top < 64 || top > innerHeight * 0.42) scrollTo({ top: scrollY + top - 72, behavior: reduced ? "auto" : "smooth" });
  }
}

let hoverT;
plates.forEach((p, i) => {
  if (fine) {
    p.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(hoverT); hoverT = setTimeout(() => setOpen(i), cur === i ? 0 : 90); });
    p.addEventListener("pointerleave", () => clearTimeout(hoverT));
  }
  btns[i].addEventListener("click", () => setOpen(i));
  btns[i].addEventListener("focus", () => { if (!fromPointer) setOpen(i); });
  btns[i].addEventListener("keydown", (e) => {
    const k = e.key; let j = null;
    if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % N;
    else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + N) % N;
    else if (k === "Home") j = 0; else if (k === "End") j = N - 1;
    if (j !== null) { e.preventDefault(); setOpen(j, { focus: true }); }
  });
});
let fromPointer = false;
addEventListener("pointerdown", () => { fromPointer = true; setTimeout(() => (fromPointer = false), 300); }, true);

$$(".cat-open").forEach((b) => b.addEventListener("click", () => {
  const i = +b.dataset.open; setOpen(i);
  $("#plates").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  setTimeout(() => btns[i].focus({ preventScroll: true }), reduced ? 0 : 700);
}));

// pointer parallax on the open plate
let tx = 0, ty = 0, px = 0, py = 0;
acc.addEventListener("pointermove", (e) => {
  const r = plates[cur].getBoundingClientRect();
  tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
  ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
});
acc.addEventListener("pointerleave", () => { tx = ty = 0; });

// ---------------------------------------------------------------- sizing + baking
function measure() {
  narrow = narrowMQ.matches;
  const cs = getComputedStyle(acc), gap = parseFloat(cs.columnGap || cs.gap) || 6;
  const ar = acc.getBoundingClientRect();
  if (narrow) {
    const openH = parseFloat(cs.getPropertyValue("--open-h")) || 560;
    W = Math.round(ar.width); H = Math.round(openH + 24); PADX = 0;
  } else {
    const F = parseFloat(cs.getPropertyValue("--flex-open")) || 9;
    const closedW = (ar.width - gap * (N - 1)) / (N - 1 + F);
    PADX = 26; W = Math.round(closedW * F + PADX * 2); H = Math.round(ar.height + 30);
    acc.style.setProperty("--pw", `${Math.round(closedW * F)}px`);
  }
  acc.style.setProperty("--aw", `${W}px`); acc.style.setProperty("--ah", `${H}px`);
  DPR = Math.min(devicePixelRatio || 1, 2);
}

function bakeOne(i) {
  const c = bakes[i], p = COURSES[i];
  c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
  const ctx = c.getContext("2d"); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const S = (states[i] = { pad: PADX, fy: narrow ? 0.34 : 0.31, hs: narrow ? 1 : 0.84 });
  ART[p.id].bake(ctx, W, H, hex(p.color), rng(seedOf(p.id)), S);
}
function sizeOverlay() {
  const d = Math.min(DPR, 1.5);
  ov.width = Math.round(W * d); ov.height = Math.round(H * d);
  octx.setTransform(d, 0, 0, d, 0, 0);
}
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const loader = $("#loader"), lbar = $("#lbar"), lnum = $("#lnum");
let ready = false;
function finishLoading() {
  if (ready) return; ready = true;
  loader.classList.add("gone"); document.body.classList.add("ready");
  setTimeout(() => loader.remove(), 900);
  start();
}
setTimeout(finishLoading, 4500); // never hang

async function bakeAll(progress) {
  // the visible-open plate first, then the rest
  const order = [cur, ...COURSES.map((_, i) => i).filter((i) => i !== cur)];
  for (let k = 0; k < order.length; k++) {
    try { bakeOne(order[k]); } catch (e) { console.warn("plate", COURSES[order[k]].id, e); }
    if (progress) { lnum.textContent = pad(Math.min(N, k + 2)); lbar.style.transform = `scaleX(${(k + 1) / N})`; }
    await frame();
  }
}

async function boot() {
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]); } catch {}
  measure(); sizeOverlay(); ins[cur].appendChild(ov);
  await bakeAll(true);
  finishLoading();
  if (reduced) { drawOverlay(2.4, 0.016); ov.classList.add("on"); } else requestAnimationFrame(() => ov.classList.add("on"));
}
boot();

let rT, lastKey = "";
addEventListener("resize", () => {
  clearTimeout(rT);
  rT = setTimeout(async () => {
    const pw = W, ph = H, pn = narrow; measure();
    if (narrow !== pn || Math.abs(W - pw) / pw > 0.08 || Math.abs(H - ph) / ph > 0.08) { sizeOverlay(); await bakeAll(false); if (reduced) drawOverlay(2.4, 0.016); }
  }, 260);
});

// ---------------------------------------------------------------- animation loop (open plate only)
let raf = 0, last = 0, visible = true;
function drawOverlay(t, dt) {
  const p = COURSES[cur], S = states[cur];
  if (!S) return;
  try { ART[p.id].anim(octx, W, H, t, dt, hex(p.color), S); } catch (e) { console.warn(e); }
}
function loop(now) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  px += (tx - px) * 0.07; py += (ty - py) * 0.07;
  pars[cur].style.transform = `translate3d(${(-px * 18).toFixed(2)}px, ${(-py * 12).toFixed(2)}px, 0)`;
  drawOverlay((now - openedAt) / 1000 + 1.2, dt);
}
function start() { if (reduced || raf || !visible || document.hidden || !ready) return; last = performance.now(); raf = requestAnimationFrame(loop); }
function stop() { cancelAnimationFrame(raf); raf = 0; }
document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { rootMargin: "80px" }).observe(acc);


narrowMQ.addEventListener("change", () => { plates.forEach((p) => ($(".par", p).style.transform = "")); });
