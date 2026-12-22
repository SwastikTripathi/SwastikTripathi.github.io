import { DEMOS, GROUPS, TRAILER, PROOF, OSS, AFTER_HERO } from "./data.js";
import { PLANS, CUSTOM, CARE, PLANS_INTRO, LEAKS_INTRO, LEAKS, AUDIT, FAQ, FOR_YOU, EMAIL, LINKS, PLAN_PICKS, BIZ_TYPES, bizFor } from "./offer.js";
import { mountBeforeAfter } from "./ba.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = root.classList.contains("reduced");
const low = root.classList.contains("low");
const plain = root.classList.contains("plain");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const ARROW = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';
const planById = Object.fromEntries([...PLANS, CUSTOM].map((p) => [p.id, p]));
const firstOf = (g) => DEMOS.find((d) => d.group === g);
const demoBySlug = Object.fromEntries(DEMOS.map((d) => [d.slug, d]));
const fakeUrl = (d) => d.brand.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "") + ".in";
const go = (id) => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); };

// ------------------------------------------------------------ currency (same rule as his site: India -> INR, else USD)
let cur = null;
try { cur = localStorage.getItem("cur"); } catch (e) { /* private mode */ }
if (cur !== "inr" && cur !== "usd") {
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* ignore */ }
  const langs = navigator.languages || [navigator.language || ""];
  cur = /^Asia\/(Kolkata|Calcutta)$/.test(tz) || langs.some((l) => /-IN$/i.test(l || "")) ? "inr" : "usd";
}
function applyCur() {
  $$("[data-inr]").forEach((e) => { const v = e.dataset[cur]; if (v) e.textContent = v; });
  $$(".cur button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === cur)));
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".cur button"); if (!b) return;
  cur = b.dataset.c; try { localStorage.setItem("cur", cur); } catch (_) { /* ignore */ }
  applyCur();
});
const money = (inr, usd) => `<b data-inr="${esc(inr)}" data-usd="${esc(usd)}">${esc(inr)}</b>`;
const amt = (inr, usd) => `<span data-inr="${esc(inr)}" data-usd="${esc(usd)}">${esc(inr)}</span>`;

// ------------------------------------------------------------ hero: "stir the colour" (T579b)
// A WebGL fluid (js/fluid.js, reused from portfolio/liquid-gradient) in deep green and olive gold; the pointer or a
// finger drag stirs it. Reduced motion and plain view never start it: the CSS gradient behind it is the same palette.
// Phones run a smaller grid at dpr 1; it pauses when the hero is off screen or the tab is hidden.
(function hero() {
  const el = $(".hero"), canvas = $("#pool");
  if (!el || !canvas || plain) return; // T638: reduced motion runs a calmer pool instead of none
  const coarse = matchMedia("(pointer: coarse)").matches;
  const mobile = low || coarse || innerWidth < 760;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  // base, upper-left olive glow, right-hand green, lower gold, lower-left deep green
  const PAL = ["#12261a", "#a39c55", "#417c4c", "#7a6628", "#1d3a26"].map(hex);
  import("./fluid.js").then(({ createFluid }) => {
    let fluid;
    try { fluid = createFluid(canvas, { mobile, reduced }); } catch (e) { return; } // no WebGL2: the CSS gradient stays
    fluid.setPalette(PAL);
    el.classList.add("gl");
    let rect = el.getBoundingClientRect();
    const measure = () => { rect = el.getBoundingClientRect(); };
    addEventListener("resize", () => { fluid.resize(); measure(); }, { passive: true });
    addEventListener("scroll", measure, { passive: true });

    let px = -1, py = -1, lastT = performance.now(), idle = 99;
    const push = (x, y, force) => {
      const u = (x - rect.left) / rect.width, v = 1 - (y - rect.top) / rect.height, now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
      if (u < 0 || u > 1 || v < 0 || v > 1) { px = -1; return; }
      if (px >= 0) {
        const dx = (u - px) / dt, dy = (v - py) / dt, m = Math.hypot(dx, dy), k = Math.min(1, 6 / (m + 0.0001));
        if (m > 0.01) fluid.splat(u, v, dx * k * 0.55 * force, dy * k * 0.55 * force, mobile ? 0.0035 : 0.0022);
      }
      px = u; py = v; lastT = now; idle = 0;
    };
    el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.pointerType === "pen") push(e.clientX, e.clientY, 1); }, { passive: true });
    el.addEventListener("pointerleave", () => { px = -1; }, { passive: true });
    el.addEventListener("touchstart", (e) => { const t = e.touches[0]; px = -1; if (t) push(t.clientX, t.clientY, 1.4); }, { passive: true });
    el.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) push(t.clientX, t.clientY, 1.4); }, { passive: true });
    el.addEventListener("touchend", () => { px = -1; }, { passive: true });

    // a slow ghost keeps the pool moving when nobody touches it
    const t0 = performance.now(); let last = t0, raf = 0, running = false, onScreen = true, gx = 0.5, gy = 0.5;
    function frame() {
      raf = requestAnimationFrame(frame);
      const now = performance.now(), dt = Math.min(0.033, (now - last) / 1000), t = (now - t0) / 1000; last = now;
      idle += dt;
      if (idle > 2.5) {
        const g = reduced ? 0.5 : 1, tg = t * g;
        const nx = 0.5 + 0.34 * Math.sin(tg * 0.21) + 0.1 * Math.sin(tg * 0.53), ny = 0.5 + 0.3 * Math.cos(tg * 0.17 + 1) + 0.08 * Math.sin(tg * 0.41);
        fluid.splat(nx, ny, (nx - gx) / dt * 0.3 * g, (ny - gy) / dt * 0.3 * g, 0.004);
        gx = nx; gy = ny;
      }
      fluid.step(dt, t);
    }
    const sync = () => {
      const want = onScreen && !document.hidden;
      if (want && !running) { running = true; last = performance.now(); frame(); }
      else if (!want && running) { running = false; cancelAnimationFrame(raf); }
    };
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; measure(); sync(); }).observe(el);
    document.addEventListener("visibilitychange", sync);
    window.__heroFluid = { get running() { return running; } }; // read by the capture checks
    sync();
  }).catch(() => { /* module failed: the CSS gradient stays */ });
})();

// ------------------------------------------------------------ what I build: one concept build per kind of product, no prices
{
  const PICKS = [["website", "skin-clinic"], ["shop", "skincare-shop"], ["whatsapp", "dental-clinic"], ["portal", "coaching-centre"], ["tool", "saas"], ["website", "restaurant"]];
  const bg = $("#buildGrid"); if (bg) bg.innerHTML = PICKS.map(([pid, slug]) => {
    const d = demoBySlug[slug]; const p = planById[pid]; if (!d || !p) return "";
    return `<li class="rv"><a href="${d.href}"><span class="b-pic"><img src="${d.thumb}" alt="${esc(d.brand)}, a concept site for a ${esc(d.type.toLowerCase())}" loading="lazy" width="960" height="600"></span><span class="b-kind">${esc(p.name)}</span><span class="b-name">${esc(d.brand)} <span class="label">Concept site</span></span><span class="b-pitch">${esc(d.pitch)}</span></a></li>`;
  }).join("");
}

// ------------------------------------------------------------ leaks picker
$("#leaksIntro").textContent = LEAKS_INTRO;
$("#picker").innerHTML = LEAKS.map((k, i) => `<button type="button" data-k="${k.k}" aria-pressed="${i === 0}">${esc(k.label)}</button>`).join("");
let leakNow = LEAKS[0];
function showLeak(k, first) {
  leakNow = k;
  $$("#picker button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k.k)));
  const list = $("#leakList"), fix = $("#fix");
  list.innerHTML = k.l.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#fixPkg").textContent = k.p;
  const fn = $("#fixNum"), ft = $("#fixTime");
  fn.dataset.inr = k.n[0]; fn.dataset.usd = k.n[1]; ft.dataset.inr = k.t[0]; ft.dataset.usd = k.t[1];
  applyCur();
  const d = (k.k === "salon" && DEMOS.find((x) => /salon|spa/i.test(x.type))) || (k.k === "clinic" && demoBySlug["dental-clinic"]) || (k.k === "estate" && demoBySlug["interior-studio"]) || firstOf(k.group) || DEMOS[0];
  const pic = $("#leakPic");
  const swap = () => { $("#leakImg").src = d.thumb; $("#leakImg").alt = `${d.brand}, a concept site for a ${d.type.toLowerCase()}`; $("#leakUrl").textContent = fakeUrl(d); $("#leakCap").innerHTML = `<span class="label">Concept site</span> ${esc(d.brand)} · ${esc(d.type)}. <a class="link" href="${d.href}">Open it</a>`; pic.classList.remove("swapping"); };
  if (first || reduced) swap(); else { pic.classList.add("swapping"); setTimeout(swap, 200); }
  if (!first && !reduced) [list, fix].forEach((el) => { el.classList.remove("swap-in"); void el.offsetWidth; el.classList.add("swap-in"); });
}
$("#picker").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showLeak(LEAKS.find((k) => k.k === b.dataset.k)); });
$("#fixPick").addEventListener("click", () => preset({ plan: leakNow.plan, type: leakNow.k }));
showLeak(LEAKS[0], true);

// ------------------------------------------------------------ before / after: two live heroes (see ba.js)
{
  const box = $("#ba"), handle = $("#baHandle");
  mountBeforeAfter(box, AFTER_HERO);
  let x = 50, dragging = false;
  const set = (v) => { x = Math.max(2, Math.min(98, v)); box.style.setProperty("--x", x + "%"); handle.setAttribute("aria-valuenow", String(Math.round(x))); };
  const at = (e) => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest(".ba-handle")) return; dragging = true; try { box.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } at(e); });
  box.addEventListener("pointermove", (e) => { if (dragging) at(e); });
  const end = () => { dragging = false; };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  handle.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { set(x - 5); e.preventDefault(); } if (e.key === "ArrowRight") { set(x + 5); e.preventDefault(); } });
  if (!reduced) new IntersectionObserver((es, o) => es.forEach((en) => { if (en.isIntersecting) { box.classList.add("hint"); o.disconnect(); } }), { threshold: 0.6 }).observe(box);
}

// ------------------------------------------------------------ plans: accordion (adapted from image-accordion/), each with "Built like this"
$("#plansIntro").textContent = PLANS_INTRO;
function builtLike(planId) {
  const pick = [];
  const add = (d) => { if (d && !pick.includes(d) && pick.length < 3) pick.push(d); };
  (PLAN_PICKS[planId] || []).forEach((s) => add(demoBySlug[s]));
  DEMOS.filter((d) => d.plans && d.plans[0] === planId).forEach(add); // best fits first
  DEMOS.filter((d) => d.plans && d.plans.includes(planId)).forEach(add);
  return pick;
}
const builtRow = (planId) => {
  const ds = builtLike(planId); if (!ds.length) return "";
  return `<div class="built"><p class="built-h">Built like this:</p><ul class="built-row">${ds.map((d) => `
    <li class="mini">
      <a class="mini-shot" href="${d.href}" aria-label="Open ${esc(d.brand)}, a concept site"><img src="${d.thumb}" alt="" loading="lazy" width="960" height="600"></a>
      <div class="mini-b"><span class="label">Concept site</span><a class="mini-t" href="${d.href}">${esc(d.brand)}</a><span class="mini-ty">${esc(d.type)}</span><button type="button" class="mini-get" data-get="${d.slug}" data-plan="${planId}">Get one like this</button></div>
    </li>`).join("")}</ul></div>`;
};
// Product screens per plan: what the thing itself looks like (T559). Captured into assets/plan-shots/.
const PLAN_SHOTS = {
  whatsapp: { phone: true, h: "What your customers see", shots: [
    ["Books a slot", "Muskaan Dental Studio", "../demos/whatsapp-assistant/?c=booking"],
    ["Answers prices", "Saaj Salon", "../demos/whatsapp-assistant/?c=prices"],
    ["Reminds and follows up", "Koyla & Kesar", "../demos/whatsapp-assistant/?c=reminder"]] },
  shop: { h: "What your shop looks like", shots: [
    ["Shop landing page", "Kaavi skincare", "../demos/skincare-shop/"],
    ["Category page", "Lattu Toy Works", "../demos/toy-shop/shop.html"],
    ["Product page with basket", "Gulmohar & Co.", "../demos/florist-shop/product.html"]] },
  portal: { h: "What your students see", shots: [
    ["Course catalogue", "Deepa Study Circle", "../demos/coaching-centre/portal/catalogue.html"],
    ["Lesson player", "Deepa Study Circle", "../demos/coaching-centre/portal/lesson.html"],
    ["Student dashboard", "Deepa Study Circle", "../demos/coaching-centre/portal/dashboard.html"]] },
  tool: { h: "What your team works in", shots: [
    ["Bookings dashboard", "Slotwala", "../demos/saas/admin.html"],
    ["Follow-up pipeline", "Slotwala", "../demos/saas/pipeline.html"],
    ["GST invoices", "Slotwala", "../demos/saas/invoices.html"]] },
};
const shotsRow = (planId) => {
  const s = PLAN_SHOTS[planId]; if (!s) return builtRow(planId);
  const sites = builtLike(planId).filter((d) => planId !== "tool" || d.slug !== "saas");
  return `<div class="pshots${s.phone ? " phones" : ""}"><p class="built-h">${esc(s.h)}:</p><ul class="ps-row">${s.shots.map(([cap, brand, href], i) => `
    <li class="ps">
      <a class="ps-pic" href="${href}" aria-label="Open the ${esc(cap.toLowerCase())} concept, ${esc(brand)}"><img src="assets/plan-shots/${planId}-${i + 1}.jpg" alt="${esc(cap)}, ${esc(brand)} concept" loading="lazy" width="${s.phone ? 780 : 1440}" height="${s.phone ? 1688 : 900}"></a>
      <p class="ps-cap"><span class="label">Concept</span><a href="${href}">${esc(cap)}</a><small>${esc(brand)}</small></p>
    </li>`).join("")}</ul>
    ${sites.length ? `<p class="ps-sites"><span>Built like this:</span>${sites.map((d) => `<a href="${d.href}">${esc(d.brand)}</a>`).join("")}<button type="button" class="mini-get" data-get="${sites[0].slug}" data-plan="${planId}">Get one like this</button></p>` : ""}</div>`;
};
const ALL = [...PLANS, CUSTOM];
$("#acc").innerHTML = ALL.map((p, i) => {
  const custom = p.id === "custom";
  return `<li class="plate${i === 0 ? " open" : ""}${custom ? " custom" : ""}${PLAN_SHOTS[p.id] ? " has-shots" : ""}" data-plan="${p.id}">
    <button type="button" class="plate-btn" aria-expanded="${i === 0}" aria-controls="pb-${p.id}"><span class="pl-n">${pad(i + 1)}</span><span class="pl-p">${custom ? "Quote" : amt(p.inr, p.usd)}</span><span class="pl-r">${esc(custom ? "After a free call" : p.ready)}</span><span class="pl-v">${esc(custom ? "Something else" : p.name)}</span></button>
    <div class="pb" id="pb-${p.id}">
      <div class="pb-l">
        <p class="pl-n">${pad(i + 1)} / ${pad(ALL.length)}</p>
        <h3>${esc(p.name)}</h3>
        <p class="who2">${esc(p.who)}</p>
        <ul>${p.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="cost">
          ${custom ? `<p class="cost-row"><b class="q">${esc(p.price)}</b></p>` : `<p class="cost-row"><span class="k">One-time, from</span>${money(p.inr, p.usd)}<span class="w">to build it</span></p>
          ${p.monthly ? `<p class="cost-row m"><span class="k">${p.monthly.k}</span>${money(p.monthly.inr, p.monthly.usd)}<span class="w">hosting, updates and support</span></p>` : ""}
          <p class="ready">${esc(p.ready)}</p>`}
          <button type="button" class="btn inv" data-choose="${p.id}">${custom ? "Tell me what you need" : "Choose this plan"} ${ARROW}</button>
        </div>
      </div>
      <div class="pb-r">${custom ? `<div class="custom-note"><p>Dashboards, booking systems, staff apps, WhatsApp and payment automations: if it would bring you customers or save you hours, describe it and I'll scope it with you on a free call.</p></div>` : shotsRow(p.id)}</div>
    </div>
  </li>`;
}).join("");
function openPlate(id) {
  $$(".plate").forEach((pl) => { const on = pl.dataset.plan === id; pl.classList.toggle("open", on); pl.querySelector(".plate-btn").setAttribute("aria-expanded", String(on)); });
}
$("#acc").addEventListener("click", (e) => {
  const g = e.target.closest("[data-get]"); if (g) return getOne(g.dataset.get, g.dataset.plan);
  const c = e.target.closest("[data-choose]"); if (c) return preset({ plan: c.dataset.choose });
  const b = e.target.closest(".plate-btn"); if (b) openPlate(b.closest(".plate").dataset.plan);
});
$("#acc").addEventListener("mouseover", (e) => { if (!matchMedia("(hover:hover) and (min-width:861px)").matches) return; const b = e.target.closest(".plate-btn"); if (b) openPlate(b.closest(".plate").dataset.plan); });
$("#care").innerHTML = `<div><h3>${CARE.name}, optional</h3><p class="cp">${amt(CARE.inr.replace(" a month", ""), CARE.usd.replace(" a month", ""))}<small>a month</small></p><p class="cw">From this price: ${CARE.what}.</p></div><ul>${CARE.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><button type="button" class="btn ghost" data-care>Add the care plan</button>`;
$("#care").addEventListener("click", (e) => { if (e.target.closest("[data-care]")) preset({ plan: "care" }); });

// ------------------------------------------------------------ reel: lazy, muted autoplay in view, sound toggle
{
  const v = $("#reelVid"), box = $("#reelBox"), portrait = () => matchMedia("(max-width:600px) and (orientation:portrait)").matches;
  box.style.backgroundImage = `url(${portrait() ? TRAILER.posterPortrait : TRAILER.poster})`;
  v.poster = portrait() ? TRAILER.posterPortrait : TRAILER.poster;
  const load = () => { if (!v.src) v.src = portrait() ? TRAILER.srcPortrait : TRAILER.src; };
  const playBtn = $("#reelPlay"), snd = $("#reelSound");
  const sync = () => { playBtn.textContent = v.paused ? "Play" : "Pause"; snd.textContent = v.muted ? "Sound off" : "Sound on"; snd.setAttribute("aria-pressed", String(!v.muted)); };
  playBtn.addEventListener("click", () => { load(); if (v.paused) v.play().catch(() => {}); else v.pause(); });
  snd.addEventListener("click", () => { load(); v.muted = !v.muted; if (v.paused) v.play().catch(() => {}); sync(); });
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting && en.intersectionRatio > 0.5) { if (!reduced && !low) { load(); v.play().catch(() => {}); } }
    else if (!v.paused) v.pause();
  }), { threshold: [0, 0.5] }).observe(box);
  sync();
}

// ------------------------------------------------------------ proof we ship: real product screenshots copied by tools/build.py
const META = { cicada: ["Founder", "Web"], lightstick: ["Designed and built", "Web"], split: ["Designed and built", "Android, iOS web app"], jarvis: ["Designed and built", "iPhone, Mac, WhatsApp"], "search-base": ["Designed and built", "Mac, automation"], wmm: ["Designed and built", "iPhone"] };
$("#cases").innerHTML = PROOF.map((p) => `
  <article class="case" style="--acc:${p.color}">
    <div class="case-h">
      <h3>${esc(p.title)}</h3>
      <p class="pitch">${esc(p.tagline)}</p>
      <dl class="case-meta"><dt>Role</dt><dd>${esc((META[p.id] || [])[0] || "Builder")}</dd><dt>Platform</dt><dd>${esc((META[p.id] || [])[1] || "")}</dd><dt>Built with</dt><dd>${esc(p.stack.join(", "))}</dd>${p.url ? `<dt>Live</dt><dd><a href="${p.url}" target="_blank" rel="noopener">${esc(host(p.url))}</a></dd>` : `<dt>Live</dt><dd>Private build, in daily use</dd>`}</dl>
    </div>
    <div class="case-body">
      <figure class="shot"><img src="assets/proof/${p.id}.webp?v=5" alt="${esc(p.title)}: ${esc(p.tagline)}" loading="lazy" decoding="async" width="1800" height="1200"></figure>
      <div class="case-cols">
        <div><h4>What I built</h4><p>${esc(p.blurb)}</p></div>
        <div class="you"><h4>What it means for you</h4><p>${esc(FOR_YOU[p.id] || "")}</p></div>
      </div>
    </div>
  </article>`).join("");
// T586/T588: "Proof we ship". With motion: a tall section whose sticky inner pane slides the projects sideways
// in step with ordinary vertical page scroll (no wheel or touch hijack). Plain view / reduced motion: the T586
// horizontal snap scroller. Previous/Next and Left/Right move the page (pinned) or the scroller (plain).
{
  const sc = $("#cases"), cards = $$(".case", sc), n = cards.length, proof = $("#proof");
  sc.tabIndex = 0; sc.setAttribute("role", "region"); sc.setAttribute("aria-roledescription", "carousel"); sc.setAttribute("aria-label", "Projects, one at a time");
  cards.forEach((c, i) => { c.setAttribute("aria-roledescription", "slide"); c.setAttribute("aria-label", `${i + 1} of ${n}`); });
  const nav = document.createElement("div"); nav.className = "proof-nav";
  nav.innerHTML = `<p class="pn-count" aria-live="polite"></p><button type="button" class="pn-prev" aria-controls="cases">${ARROW}Previous</button><button type="button" class="pn-next" aria-controls="cases">Next ${ARROW}</button>`;
  sc.before(nav);
  const prev = $(".pn-prev", nav), next = $(".pn-next", nav), count = $(".pn-count", nav);
  const pinned = !plain && n > 1; // T638: scroll-linked, so it stays on under reduced motion
  let cur = -1;
  const show = (i) => { if (i === cur) return; cur = i; prev.disabled = i <= 0; next.disabled = i >= n - 1; count.textContent = `${pad(i + 1)} / ${pad(n)}`; };
  let idx, to;
  if (pinned) {
    const pin = document.createElement("div"), stick = document.createElement("div");
    pin.className = "proof-pin"; stick.className = "proof-stick";
    pin.style.setProperty("--n", n);
    sc.before(pin); pin.append(stick); stick.append(nav, sc);
    proof.classList.add("hz");
    // light easing inside each step: half linear, half smoothstep, so a slide settles briefly at rest but never stops responding
    const ease = (t) => 0.5 * t + 0.5 * t * t * (3 - 2 * t);
    let top = 0, dist = 1, w = 1, raf = 0, pos = 0;
    const measure = () => { top = pin.getBoundingClientRect().top + scrollY; dist = Math.max(1, pin.offsetHeight - stick.offsetHeight); w = sc.clientWidth; };
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, (scrollY - top) / dist)) * (n - 1), k = Math.min(n - 2, Math.floor(p));
      pos = k + ease(p - k);
      sc.style.transform = `translate3d(${(-pos * w).toFixed(2)}px,0,0)`;
      show(Math.round(pos));
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(update); };
    idx = () => cur;
    to = (i) => { cancelSnap(); i = Math.max(0, Math.min(n - 1, i)); measure(); scrollTo({ top: Math.round(top + (dist * i) / (n - 1)), behavior: "smooth" }); };
    // T589: when scrolling stops with the track between two slides, ease the PAGE to the nearer one (~400 ms).
    // Only while pinned; any wheel, touch, key or pointer input cancels a pending or running snap; never while a finger is down.
    const IDLE = 150, DUR = 400, outCubic = (t) => 1 - Math.pow(1 - t, 3);
    let snapT = 0, snapRaf = 0, own = false, held = false;
    const cancelSnap = () => { clearTimeout(snapT); snapT = 0; if (snapRaf) { cancelAnimationFrame(snapRaf); snapRaf = 0; } own = false; };
    const snap = () => {
      snapT = 0;
      if (held) return;
      measure();
      const rel = scrollY - top;
      if (rel <= 0 || rel >= dist) return;                       // above, below or exactly at an end: leave it alone
      const step = dist / (n - 1), goal = Math.round(top + Math.round(rel / step) * step), from = scrollY, d = goal - from;
      if (Math.abs(d) < 1) return;
      const t0 = performance.now(); own = true;
      const run = (now) => {
        const t = Math.min(1, (now - t0) / DUR);
        scrollTo({ top: from + d * outCubic(t), behavior: "instant" });
        if (t < 1) snapRaf = requestAnimationFrame(run); else { snapRaf = 0; requestAnimationFrame(() => { own = false; }); }
      };
      snapRaf = requestAnimationFrame(run);
    };
    const later = () => { clearTimeout(snapT); snapT = setTimeout(snap, IDLE); };
    addEventListener("scroll", () => { tick(); if (!own) later(); }, { passive: true });
    ["wheel", "keydown"].forEach((t) => addEventListener(t, cancelSnap, { passive: true, capture: true }));
    addEventListener("touchstart", () => { held = true; cancelSnap(); }, { passive: true, capture: true });
    addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { held = true; cancelSnap(); } }, { passive: true, capture: true });
    ["touchend", "touchcancel", "pointerup", "pointercancel"].forEach((t) => addEventListener(t, (e) => { if (e.pointerType === "touch") return; held = false; later(); }, { passive: true, capture: true }));
    addEventListener("resize", () => { measure(); tick(); }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(() => { measure(); tick(); }).observe(document.body);
    // Left/Right while the pane is pinned (or the scroller has focus) step through the projects
    const engaged = () => { const r = pin.getBoundingClientRect(); return r.top <= 1 && r.bottom >= innerHeight - 1; };
    document.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t !== sc && !(engaged() && (t === document.body || proof.contains(t)) && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault(); to(cur + (e.key === "ArrowRight" ? 1 : -1));
    });
    measure(); update();
  } else {
    idx = () => Math.round(sc.scrollLeft / Math.max(1, sc.clientWidth));
    to = (i) => { i = Math.max(0, Math.min(n - 1, i)); sc.scrollTo({ left: i * sc.clientWidth, behavior: reduced || plain ? "auto" : "smooth" }); };
    const sync = () => show(idx());
    sc.addEventListener("keydown", (e) => { if (e.target !== sc) return; if (e.key === "ArrowRight") { to(idx() + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { to(idx() - 1); e.preventDefault(); } });
    let t = 0; sc.addEventListener("scroll", () => { cancelAnimationFrame(t); t = requestAnimationFrame(sync); }, { passive: true });
    addEventListener("resize", sync, { passive: true });
    sync();
  }
  prev.addEventListener("click", () => to(idx() - 1));
  next.addEventListener("click", () => to(idx() + 1));
}
if (OSS) {
  const f = OSS.feature;
  const tiles = f.slice(0, 7).map((r, k) => `<a class="tile ${["t2", "t2", "t3", "t3", "t4", "t4", "t4"][k]}" href="https://github.com/${r.repo}/pulls?q=is%3Apr+author%3ASwastikTripathi+is%3Amerged" target="_blank" rel="noopener"><span class="n">${r.merged}</span><span class="r">${esc(r.repo.split("/")[1])}<span>merged</span></span></a>`).join("");
  $("#oss").innerHTML = `<div class="oss-head"><h3>and looooots of open source contributions</h3><p>Merged pull requests in tools that developers use every day. Every one was reviewed and accepted by the project's own maintainers.</p></div>
    <div class="wall"><a class="tile t1" href="https://github.com/SwastikTripathi" target="_blank" rel="noopener"><span class="n">${OSS.merged}</span><span class="r">merged pull requests<span>across ${OSS.repos} open-source projects</span></span></a>${tiles}</div>`;
}

// ------------------------------------------------------------ audit, steps, faq
$("#auditTag").textContent = AUDIT.tag;
$("#auditH").textContent = AUDIT.h;
$("#auditIntro").textContent = AUDIT.intro;
$("#steps").innerHTML = AUDIT.steps.map(([b, p]) => `<li><b>${esc(b)}</b><p>${esc(p)}</p></li>`).join("");
$("#auditGo").addEventListener("click", () => setTimeout(() => { if (!$("#fMsg").value) $("#fMsg").value = "I'd like a free audit of my website."; }, 50));
$("#faqList").innerHTML = FAQ.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><div class="ans"><p>${esc(a)}</p></div></details>`).join("");

// ------------------------------------------------------------ contact form (local only: validates, confirms, sends nothing)
const form = $("#form");
$("#mail").textContent = EMAIL; $("#fDoneMail").textContent = EMAIL;
$("#links").innerHTML = LINKS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");
$("#copyMail").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = "Copied"; }
  catch (_) { const r = document.createRange(); r.selectNodeContents($("#mail")); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selected, press copy"; }
  setTimeout(() => (b.textContent = "Copy email"), 2200);
});
// form: name, business, email or phone, and an optional note. "Get one like this" pre-fills the note.
function preset({ plan, demo }) {
  const p = plan === "care" ? CARE : planById[plan];
  const note = demo ? `I liked the ${demo.brand} concept site${p ? ` (${p.name})` : ""}.` : p ? `I'm interested in: ${p.name}.` : "";
  const m = $("#fMsg"); if (note && (!m.value || m.dataset.auto === "1")) { m.value = note; m.dataset.auto = "1"; }
  form.hidden = false; $("#fDone").hidden = true;
  if (innerWidth < 861) { const c = $(".fa-card"); scrollTo({ top: c.getBoundingClientRect().top + scrollY - 70, behavior: reduced ? "auto" : "smooth" }); }
  else go("contact");
  setTimeout(() => $("#fName").focus({ preventScroll: true }), reduced ? 0 : 900);
}
function getOne(slug, plan) { const d = demoBySlug[slug]; if (d) preset({ demo: d, plan: plan || (d.plans && d.plans[0]) || "website" }); }
$("#fMsg").addEventListener("input", (e) => { e.target.dataset.auto = "0"; });
const okContact = (v) => { v = v.trim(); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || (v.replace(/[^0-9]/g, "").length >= 10 && /^[+0-9 ()-]+$/.test(v)); };
const RULES = {
  name: [() => $("#fName").value.trim().length >= 2, "Please add your name."],
  biz: [() => $("#fBiz").value.trim().length >= 2, "Please add your business name."],
  contact: [() => okContact($("#fContact").value), "Add an email, or a phone number with at least 10 digits."],
};
const FIELD = { name: "#fName", biz: "#fBiz", contact: "#fContact" };
const ERR = { name: "#eName", biz: "#eBiz", contact: "#eContact" };
function showErr(k, msg) {
  $(ERR[k]).textContent = msg;
  const el = $(FIELD[k]);
  if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
}
const check = (k) => { const [ok, msg] = RULES[k]; const good = ok(); showErr(k, good ? "" : msg); return good; };
// phone numbers get a numeric keyboard once the first character is a digit or +
$("#fContact").addEventListener("input", (e) => { const v = e.target.value.trim(); e.target.inputMode = /^[+0-9]/.test(v) ? "tel" : "email"; });
Object.entries(FIELD).forEach(([k, sel]) => {
  $(sel).addEventListener("blur", () => { if ($(sel).value) check(k); });
  $(sel).addEventListener("input", () => { if ($(sel).getAttribute("aria-invalid")) check(k); });
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = Object.keys(RULES).filter((k) => !check(k));
  if (bad.length) { $(FIELD[bad[0]]).focus(); return; }
  const rows = [["Name", $("#fName").value], ["Business", $("#fBiz").value], ["Contact", $("#fContact").value]];
  if ($("#fMsg").value.trim()) rows.push(["Note", $("#fMsg").value]);
  $("#fDoneH").textContent = `Thank you, ${$("#fName").value.trim().split(" ")[0]}. Your request is ready.`;
  $("#fDoneList").innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(String(v).trim())}</dd>`).join("");
  // T766: one tap sends it from the visitor's own email or WhatsApp (the page itself still sends nothing)
  const body = "Hi Swastik, I'd like a free audit.\n\n" + rows.map(([k, v]) => `${k}: ${String(v).trim()}`).join("\n");
  $("#fSendMail").href = `mailto:${EMAIL}?subject=${encodeURIComponent("Free audit request: " + $("#fBiz").value.trim())}&body=${encodeURIComponent(body)}`;
  $("#fSendWa").href = `https://wa.me/919123998339?text=${encodeURIComponent(body)}`;
  form.hidden = true; $("#fDone").hidden = false; $("#fDone").focus();
});
$("#fAgain").addEventListener("click", () => { $("#fDone").hidden = true; form.hidden = false; $("#fName").focus(); });

// ------------------------------------------------------------ chrome: top bar, reveals, plain toggle
{
  const hero = $(".hero"), bar = $("#topbar");
  new IntersectionObserver(([en]) => bar.classList.toggle("on", !en.isIntersecting), { threshold: 0.05 }).observe(hero);
  const links = $$(".topbar nav a");
  ["leaks", "plans", "proof", "faq"].forEach((id) => {
    new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + id)); }), { rootMargin: "-45% 0px -50% 0px" }).observe(document.getElementById(id));
  });
  const rio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv").forEach((el) => rio.observe(el));
  window.__studioOK = true;
  const t = $("#plainToggle");
  t.textContent = plain ? "Turn the motion back on" : "Plain view: no motion";
  t.addEventListener("click", () => { try { localStorage.setItem("studio-plain", plain ? "0" : "1"); } catch (_) { /* ignore */ } location.search = plain ? "" : "?plain"; });
}
applyCur();

// ------------------------------------------------------------ concept sites showcase (every demo, grouped)
(function showcase() {
  const tabs = $("#csTabs"); if (!tabs) return;
  const groups = GROUPS.map((g) => ({ g, list: DEMOS.filter((d) => d.group === g) })).filter((x) => x.list.length);
  let gi = 0, di = 0, timer = 0, hover = false, inView = false;
  tabs.innerHTML = groups.map((x, i) => `<button type="button" role="tab" id="csT${i}" aria-selected="${i === 0}" aria-current="${i === 0}" data-g="${i}">${esc(x.g)}<span>${pad(x.list.length)}</span></button>`).join("");
  const scr = $("#csScr"), img = $("#csImg"), ph = $("#csPh"), info = $("#csInfo"), dots = $("#csDots");
  function render(anim) {
    const list = groups[gi].list, d = list[di];
    $$("button", tabs).forEach((b, i) => { b.setAttribute("aria-selected", i === gi); b.setAttribute("aria-current", i === gi); });
    info.innerHTML = `<p class="st-label"><span class="label">Concept site</span>${esc(d.type)}</p><h3>${esc(d.brand)}</h3><p class="st-pitch">${esc(d.pitch)}</p><div class="st-acts"><a class="btn" href="${d.href}">Open site ${ARROW}</a><button type="button" class="btn ghost" data-get="${d.slug}">Get one like this</button></div>`;
    if (anim && !reduced) { info.classList.toggle("swap", false); void info.offsetWidth; info.classList.add("swap"); }
    dots.innerHTML = list.map((x, i) => `<button type="button" aria-label="${esc(x.brand)}" aria-current="${i === di}" data-d="${i}"></button>`).join("");
    $("#csUrl").textContent = fakeUrl(d);
    scr.href = d.href;
    img.src = d.thumb; img.alt = `${d.brand}, a concept site for a ${d.type.toLowerCase()}, on a laptop`;
    ph.src = d.iphone || d.thumb; ph.alt = `${d.brand} on a phone`;
  }
  function next() { const list = groups[gi].list; di = (di + 1) % list.length; if (di === 0) gi = (gi + 1) % groups.length; render(true); }
  function arm() { clearTimeout(timer); if (reduced || plain || hover || document.hidden || !inView) return; timer = setTimeout(() => { next(); arm(); }, 5200); }
  const cs = $("#cs");
  new IntersectionObserver((es) => { inView = es[0].isIntersecting; arm(); }, { threshold: 0.35 }).observe(cs);
  cs.addEventListener("pointerenter", () => { hover = true; clearTimeout(timer); });
  cs.addEventListener("pointerleave", () => { hover = false; arm(); });
  cs.addEventListener("focusin", () => { hover = true; clearTimeout(timer); });
  cs.addEventListener("focusout", () => { hover = false; arm(); });
  document.addEventListener("visibilitychange", arm);
  tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (!b) return; gi = +b.dataset.g; di = 0; render(true); arm(); });
  tabs.addEventListener("keydown", (e) => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); gi = (gi + (e.key === "ArrowRight" ? 1 : groups.length - 1)) % groups.length; di = 0; render(true); $(`#csT${gi}`).focus(); });
  info.addEventListener("click", (e) => { const g = e.target.closest("[data-get]"); if (g) getOne(g.dataset.get); });
  dots.addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b) return; di = +b.dataset.d; render(true); arm(); });
  render(false);
})();

window.__studio = { getOne, preset };
