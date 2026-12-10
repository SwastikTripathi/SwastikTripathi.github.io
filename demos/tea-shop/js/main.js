import { createScene } from "./scene.js";
import { boot as bootStore, card } from "./pages.js";
import { PRODUCTS, inr, reveals, addToCart, byId } from "./store.js";
import { SEASON } from "./catalog.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const ICON = {
  spring: `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="7" r="3.2"/><circle cx="16.8" cy="10.5" r="3.2"/><circle cx="15" cy="16" r="3.2"/><circle cx="9" cy="16" r="3.2"/><circle cx="7.2" cy="10.5" r="3.2"/></g><circle cx="12" cy="12" r="2.2" fill="#f6c04a"/></svg>`,
  summer: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g></svg>`,
  autumn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 4.2 3.6-1.6-.8 4 4.4.6-3 3 2 2.3-4.4.8.4 3.6L12 17l-4 1.9.4-3.6-4.4-.8 2-2.3-3-3 4.4-.6-.8-4 3.6 1.6z"/><path d="M12 15v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  winter: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M4.6 10.2l3.4.9-.9 3.4M19.4 13.8l-3.4-.9.9-3.4M7.1 9.6 8 13M16 11 16.9 14.4"/></g></svg>`,
};
const ORDER = ["spring", "summer", "autumn", "winter"];
const BOX = { spring: 1590, summer: 1490, autumn: 1490, winter: 1190 };

function render() {
  const panels = Object.fromEntries(ORDER.map((k, i) => {
    const m = SEASON[k], list = PRODUCTS.filter((p) => p.cat === k);
    return [k, `
      <header class="ph"><p class="ph-k">${String(i + 1).padStart(2, "0")} · ${esc(m.sub)}</p><h2 id="h-${k}">${esc(m.name)}</h2><p class="ph-l">${esc(m.line)}</p></header>
      <div class="grid">${list.map(card).join("")}</div>
      <div class="block sbox"><div><p class="ph-k">The ${esc(m.name)} box</p><h3 class="bh">All three, every season</h3>
        <p class="sb-l">50 g of each ${esc(m.name.toLowerCase())} tea, a brewing card and a note from the garden. Subscribe and the next season's box arrives on its own.</p></div>
        <div class="sb-r"><p class="sb-p">${inr(BOX[k])}<small>per box, or ${inr(Math.round(BOX[k] * 0.85))} on subscription</small></p>
        <a class="btn solid" href="product.html?id=${list[0].id}">Start with ${esc(list[0].name)}</a></div></div>`];
  }));
  $("#main").innerHTML = `
  <section class="hero" id="hero" aria-labelledby="h-name">
    <div class="hero-in">
      <p class="kick">Family gardens · Darjeeling to the Nilgiris</p>
      <h1 id="h-name">Ritu <em>Tea Co.</em></h1>
      <p class="role">Tea, one season at a time</p>
      <p class="headline">The same bush tastes different in March and November. We sell both.</p>
      <p class="intro">Four flushes a year, bought in small lots from the families who grow them, packed within a week of picking. Choose a season below and the shelf changes with it.</p>
      <div class="cta"><a class="btn solid" href="#seasons">Shop this season</a><a class="btn" href="#subscribe">Subscribe and save 15%</a></div>
    </div>
    <p class="hint" aria-hidden="true"><span class="d">Pick a season below, or click the tree to shake it</span><span class="t">Pick a season below, or tap the tree to shake it</span></p>
  </section>
  <section class="seasons" id="seasons" aria-label="Teas by season">
    <div class="tabs-wrap"><div class="tabs" role="tablist" aria-label="Seasons">
      ${ORDER.map((k) => `<button role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="false" tabindex="-1" data-s="${k}" type="button">${ICON[k]}<span class="tn">${SEASON[k].name}</span><span class="ts">${SEASON[k].sub}</span></button>`).join("")}
      <i class="tab-ink" aria-hidden="true"></i>
    </div></div>
    ${ORDER.map((k) => `<div class="panel" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}" tabindex="0" hidden>${panels[k]}</div>`).join("")}
  </section>
  <section class="after" id="subscribe" aria-labelledby="h-sub">
    <div class="block wide">
      <p class="ph-k">Subscriptions</p><h2 class="bh big" id="h-sub">Never run out in the middle of winter.</h2>
      <ol class="steps">
        <li><b>Pick any tea</b><span>Choose a size and "Subscribe, every 4 weeks" on its page. You save 15% on every tin.</span></li>
        <li><b>We send it fresh</b><span>Packed in the week it ships, never from a warehouse shelf.</span></li>
        <li><b>Change your mind</b><span>Skip, pause or swap to the next season's tea in two taps. No calls, no forms.</span></li>
      </ol>
      <a class="btn solid" href="product.html?id=masala-chai">Subscribe to House Masala Chai</a>
    </div>
    <div class="block wide" id="brew">
      <p class="ph-k">Brewing guide</p><h2 class="bh big">Three grams, the right heat, a timer.</h2>
      <ul class="brew">
        <li><b>First flush</b><span>90°C · 3 min · no milk</span></li>
        <li><b>Second flush</b><span>95°C · 4 min · a splash if you must</span></li>
        <li><b>Assam and chai</b><span>Boil with milk · 4 to 5 min</span></li>
        <li><b>Green and white</b><span>80°C · 2 to 4 min</span></li>
      </ul>
      <p class="quote">“The Muscatel Reserve made me stop adding sugar. I didn't think that was possible.” <span>Nandini, Chennai</span></p>
    </div>
  </section>`;
}
render();
bootStore();

// ------------------------------------------------------------------ scene
const scene = createScene($("#scene"));
const loader = $("#loader");
const hide = () => loader.classList.add("gone");
setTimeout(hide, 2200);

// ------------------------------------------------------------------ tabs
const tabs = $$('[role="tab"]');
const ink = $(".tab-ink");
function moveInk(btn) {
  const r = btn.getBoundingClientRect(), pr = btn.parentElement.getBoundingClientRect();
  ink.style.transform = `translateX(${r.left - pr.left}px)`; ink.style.width = `${r.width}px`;
}
let initial = true;
function select(k, { focus = false, scroll = false } = {}) {
  for (const t of tabs) {
    const on = t.dataset.s === k;
    t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
    if (on) { moveInk(t); if (focus) t.focus(); }
  }
  for (const p of $$(".panel")) {
    const on = p.id === "panel-" + k;
    if (!document.body.classList.contains("all")) {
      if (on) { p.hidden = false; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); } else p.hidden = true;
    }
  }
  document.body.dataset.season = k;
  if (scene.season !== k) scene.setSeason(k);
  if (scroll) { const top = $(".seasons").getBoundingClientRect().top + scrollY - 8; if (scrollY > top) scrollTo({ top, behavior: reduced ? "auto" : "smooth" }); }
  if (!initial) history.replaceState(null, "", "#" + k);
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t.dataset.s, { scroll: true }));
  t.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (e.key === "Home" || e.key === "End") { e.preventDefault(); select(ORDER[e.key === "Home" ? 0 : 3], { focus: true }); }
    if (d) { e.preventDefault(); select(ORDER[(i + d + 4) % 4], { focus: true }); }
  });
});
addEventListener("resize", () => { const s = tabs.find((t) => t.getAttribute("aria-selected") === "true"); if (s) moveInk(s); scene.build(); });

// deep links: #spring, or a project id, opens the right season
const owner = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.cat])); owner.subscribe = null; owner.brew = null;
const h = location.hash.slice(1);
const mo = new Date().getMonth(), NOW = mo >= 2 && mo <= 3 ? "spring" : mo >= 4 && mo <= 8 ? "summer" : mo >= 9 && mo <= 10 ? "autumn" : "winter";
$(`#tab-${NOW} .ts`).textContent = "In season now";
select(ORDER.includes(h) ? h : owner[h] || NOW);
if (h === "subscribe" || h === "brew") requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView());
scene.setSeason(document.body.dataset.season, true);
initial = false;
if (owner[h]) requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView());

// ------------------------------------------------------------------ input
addEventListener("pointermove", (e) => scene.onPointer(e.clientX, e.clientY), { passive: true });
addEventListener("pointerdown", (e) => {
  if (e.target.closest("a, button, .pcard, .block, .tabs, .ph, .top, .foot, .drawer")) return;
  if (scene.nearTree(e.clientX, e.clientY)) scene.shake();
}, { passive: true });

// ------------------------------------------------------------------ loop
let last = performance.now(), running = true, first = true;
document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(loop); } });
function loop(now) {
  if (!running) return;
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  scene.frame(reduced ? 0.05 : dt, reduced ? 0 : now / 1000);
  if (first) { first = false; setTimeout(hide, 200); }
  requestAnimationFrame(loop);
}
document.fonts.ready.then(() => { const s = tabs.find((t) => t.getAttribute("aria-selected") === "true"); if (s) moveInk(s); });
requestAnimationFrame(loop);
