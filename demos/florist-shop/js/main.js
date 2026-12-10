import { createGarden } from "./garden.js";
import { bake, randomKind, PALETTE } from "./flowers.js";
import { boot as bootStore, card } from "./pages.js";
import { byId, reveals } from "./store.js";
import { slots } from "./catalog.js";

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const small = () => innerWidth < 900;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const dpr = Math.min(devicePixelRatio || 1, 2);
const rnd = (a, b) => a + Math.random() * (b - a);

// ------------------------------------------------------------------ content
function letters(el, word, offset = 0) {
  el.innerHTML = [...word].map((ch, i) => `<span class="ch" style="--i:${i + offset}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
}
letters($("#n1"), "Gulmohar"); letters($("#n2"), "& Co.", 8);

$("#featured").innerHTML = ["gulmohar", "monsoon-lilac", "blush-hour"].map((id, i) => card(byId(id), i)).join("");

// slot board from the visitor's clock
(() => {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60;
  const all = [[10, "10 am to 1 pm"], [13, "1 to 4 pm"], [16, "4 to 7 pm"], [19, "7 to 10 pm"], [23, "11 pm to midnight"]];
  const left = slots(now).filter((s) => s.day === "today").length;
  $("#cutoff").textContent = left ? `${left} same-day slot${left > 1 ? "s" : ""} still open today. Order now and pick yours at checkout.` : "Today's slots are full. Tomorrow's open from 10 am.";
  $("#slotboard").innerHTML = all.map(([a, l], i) => {
    const open = a === 23 ? h < 21 : a - 2 > h;
    const seats = open ? 3 + ((a * 7 + now.getDate()) % 9) : 0;
    return `<li class="rv${open ? "" : " gone"}" style="--d:${i * 60}ms"><span class="s-when">Today</span><b>${l}</b><span class="s-left">${open ? `${seats} riders free` : "Closed"}</span>${a === 23 ? '<em>+ ₹250</em>' : ""}</li>`;
  }).join("") + `<li class="rv tm" style="--d:320ms"><span class="s-when">Tomorrow</span><b>All four windows</b><span class="s-left">From 10 am</span></li>`;
})();

const OCC = [
  ["Birthdays", "The Gulmohar, loud and coral, with a note they will keep.", "gulmohar", "poppy", PALETTE.coral],
  ["Anniversaries", "Blush Hour, grand size, delivered at the stroke of midnight.", "blush-hour", "ranunculus", PALETTE.blush],
  ["I'm sorry", "Ivory Mornings. Quiet flowers for saying the hard thing.", "ivory-mornings", "daisy", PALETTE.ivory],
  ["New baby", "A Petite Posy and a vetiver candle for the tired new parents.", "petite-posy", "blossom", PALETTE.lilac],
  ["Just because", "The Hat Box. No reason needed, no vase either.", "hatbox", "anemone", PALETTE.indigo],
];
$("#occList").innerHTML = OCC.map(([k, v, id], i) => `
  <li class="rv"><span class="s-k"><canvas data-g="${i}" aria-hidden="true"></canvas>${pad(i + 1)}</span>
  <a class="s-t" href="product.html?id=${id}">${esc(k)}</a><p class="s-v">${esc(v)}</p></li>`).join("");

const NOTES = [
  ["Care", "Cut the stems, change the water every two days, and keep them away from the fruit bowl."],
  ["Gifting", "Office gifting for twenty or two hundred, invoiced with GST. Write to the studio."],
  ["Kind words", "“They sent me a photo before it left. My mother cried, in the good way.” Kavya, Jayanagar"],
  ["Kind words", "“Midnight delivery on our anniversary, exactly at twelve.” Rohan, Whitefield"],
];
$("#notes").innerHTML = NOTES.map(([m, t]) => `<li class="rv"><div class="note-row"><span class="w-m">${esc(m)}</span><span class="w-t">${esc(t)}</span></div></li>`).join("");

function paintStatic() {
  document.querySelectorAll("canvas[data-g]").forEach((cv) => {
    const o = OCC[+cv.dataset.g], sp = bake({ kind: o[3], size: 50, dpr, color: o[4] });
    put(cv, sp, 64);
  });
}

function put(cv, sp, css) {
  cv.width = Math.round(css * dpr); cv.height = Math.round(css * dpr);
  const c = cv.getContext("2d"), s = sp.canvas.width;
  c.drawImage(sp.canvas, (cv.width - s) / 2, (cv.height - s) / 2);
}

// ------------------------------------------------------------------ hero layout
function relRect(el, base) {
  const a = el.getBoundingClientRect(), b = base.getBoundingClientRect();
  return { left: a.left - b.left, right: a.right - b.left, top: a.top - b.top, bottom: a.bottom - b.top, w: a.width, h: a.height };
}

function scatterIn(out, n, zone, sizes, opts) {
  const { layer, z = 1, blur = 0, clear, minGap = 0.5, weights, W, H } = opts;
  for (let i = 0; i < n; i++) {
    let best = null;
    for (let tries = 0; tries < 40; tries++) {
      const x = rnd(zone.x0, zone.x1), y = rnd(zone.y0, zone.y1);
      const size = rnd(sizes[0], sizes[1]);
      if (clear && clear.some((c) => x + size * 0.32 > c.left && x - size * 0.32 < c.right && y + size * 0.32 > c.top && y - size * 0.32 < c.bottom)) continue;
      const ok = out.every((f) => f.layer !== layer || Math.hypot(f.x - x, f.y - y) > (f.size + size) * 0.5 * minGap);
      if (ok) { best = { x, y, size }; break; }
    }
    if (!best) continue;
    out.push({ ...best, layer, z, blur: typeof blur === "function" ? blur(best.size) : blur, kind: randomKind(weights) });
  }
}

function heroLayout(W, H) {
  const hero = $("#hero");
  const L1 = relRect($("#n1"), hero), L2 = relRect($("#n2"), hero), T = relRect($("#heroText"), hero), K = relRect($(".kicker"), hero);
  const m = small() || coarse;
  const u = Math.min(W, 1600) / 1440;
  const out = [];
  const clearT = { left: T.left - 10, right: T.right + 10, top: T.top - 16, bottom: H + 200 };
  const nav = { left: 0, right: W, top: -200, bottom: 62 };
  const BLOOMS = { cosmos: 3, daisy: 3, poppy: 3, blossom: 3, ranunculus: 3, anemone: 2, sprig: 0, berries: 0 };
  const FOLIAGE = { cosmos: 1, daisy: 1, poppy: 1, blossom: 1, ranunculus: 1, anemone: 1, sprig: 4, berries: 1 };
  const kick = { left: K.left - 12, right: K.left + Math.min(K.w, 420) + 12, top: K.top - 8, bottom: K.bottom + 6 };
  const base = { W, H, clear: [clearT, nav, kick] };
  if (!m) {
    // back: bouquet right of the first line, bouquet left of the second line, scattered filler
    scatterIn(out, 7, { x0: L1.right + 10, x1: W - 40, y0: L1.top + 10, y1: L2.top + 30 }, [150 * u, 250 * u], { ...base, layer: 0, z: 0.8, weights: BLOOMS, minGap: 0.55 });
    scatterIn(out, 5, { x0: 20, x1: L2.left + 10, y0: L2.top - 10, y1: L2.bottom + 10 }, [120 * u, 220 * u], { ...base, layer: 0, z: 0.8, weights: BLOOMS, minGap: 0.55 });
    scatterIn(out, 9, { x0: L1.right - 40, x1: W, y0: 70, y1: L2.bottom }, [130 * u, 230 * u], { ...base, layer: 0, z: 0.6, weights: FOLIAGE, minGap: 0.4 });
    scatterIn(out, 6, { x0: 0, x1: L2.left + 60, y0: L1.bottom - 40, y1: T.top - 10 }, [110 * u, 200 * u], { ...base, layer: 0, z: 0.6, weights: FOLIAGE, minGap: 0.4 });
    scatterIn(out, 10, { x0: 0, x1: W, y0: 70, y1: T.top - 20 }, [40 * u, 90 * u], { ...base, layer: 0, z: 0.5, minGap: 0.9 });
    // front: blooms sitting on the edges of the letters, plus two big out-of-focus ones at the frame
    const edges = [
      { x0: L1.left + L1.w * 0.15, x1: L1.right - 20, y0: L1.top + L1.h * 0.05, y1: L1.top + L1.h * 0.3 },
      { x0: L1.left + L1.w * 0.4, x1: L1.right + 40, y0: L1.bottom - L1.h * 0.25, y1: L1.bottom + 10 },
      { x0: L2.left + L2.w * 0.1, x1: L2.right - 40, y0: L2.bottom - L2.h * 0.3, y1: L2.bottom - 10 },
      { x0: L2.right - 40, x1: L2.right + 90, y0: L2.top + 10, y1: L2.bottom - 30 },
    ];
    edges.forEach((e, k) => scatterIn(out, k === 1 ? 3 : 2, e, [62 * u, 112 * u], { ...base, layer: 1, z: 1.15, weights: BLOOMS, minGap: 1.4 }));
    out.push({ x: -70 * u, y: L1.bottom + 30, size: 300 * u, layer: 1, z: 1.6, blur: 7, kind: "poppy" });
    out.push({ x: W + 20 * u, y: L2.top - 10, size: 270 * u, layer: 1, z: 1.6, blur: 7, kind: "ranunculus" });
  } else {
    const topBand = { x0: 0, x1: W, y0: L2.bottom - 10, y1: T.top - 8 };
    scatterIn(out, 7, topBand, [92, 150], { ...base, layer: 0, z: 0.8, weights: BLOOMS, minGap: 0.5 });
    scatterIn(out, 5, topBand, [90, 140], { ...base, layer: 0, z: 0.6, weights: FOLIAGE, minGap: 0.35 });
    scatterIn(out, 5, { x0: L1.right - 10, x1: W, y0: L1.top - 10, y1: L2.top + 20 }, [60, 110], { ...base, layer: 0, z: 0.7, weights: BLOOMS, minGap: 0.6 });
    scatterIn(out, 3, { x0: 0, x1: L2.left + 10, y0: L2.top, y1: L2.bottom }, [50, 90], { ...base, layer: 0, z: 0.7, weights: BLOOMS, minGap: 0.6 });
    scatterIn(out, 1, { x0: L1.right - 30, x1: L1.right + 10, y0: L1.top + 10, y1: L1.top + 40 }, [46, 64], { ...base, layer: 1, z: 1.15, weights: BLOOMS, minGap: 1.4 });
    scatterIn(out, 2, { x0: L2.left, x1: L2.right, y0: L2.bottom - 12, y1: L2.bottom + 30 }, [52, 80], { ...base, layer: 1, z: 1.15, weights: BLOOMS, minGap: 1.4 });
    out.push({ x: W + 10, y: L1.top - 20, size: 150, layer: 1, z: 1.5, blur: 4, kind: "poppy" });
    out.push({ x: -16, y: T.top - 40, size: 140, layer: 1, z: 1.5, blur: 4, kind: "cosmos" });
  }
  // bloom in from the centre of the name outwards
  const cx = (L1.left + L2.right) / 2, cy = (L1.top + L2.bottom) / 2;
  out.forEach((f) => (f.delay = 0.25 + Math.hypot(f.x - cx, f.y - cy) / Math.max(W, H) * 1.6 + Math.random() * 0.2));
  // big background blooms first in paint order, small ones on top
  return out.sort((a, b) => a.layer - b.layer || b.size - a.size);
}

function bedLayout(W, H) {
  const out = [], m = small() || coarse, u = Math.min(W, 1600) / 1440;
  const base = { W, H, clear: [] };
  scatterIn(out, m ? 8 : 16, { x0: -20, x1: W + 20, y0: H * 0.55, y1: H + 20 }, m ? [80, 130] : [130 * u, 220 * u], { ...base, layer: 0, z: 0.6, weights: { sprig: 5, berries: 1, cosmos: 1 }, minGap: 0.3 });
  scatterIn(out, m ? 10 : 22, { x0: -10, x1: W + 10, y0: H * 0.35, y1: H * 0.95 }, m ? [56, 100] : [80 * u, 170 * u], { ...base, layer: 0, z: 0.9, minGap: 0.55, weights: { cosmos: 3, daisy: 3, poppy: 3, blossom: 3, ranunculus: 3, anemone: 2 } });
  scatterIn(out, m ? 3 : 6, { x0: 0, x1: W, y0: H * 0.75, y1: H + 10 }, m ? [80, 120] : [140 * u, 220 * u], { ...base, layer: 1, z: 1.3, minGap: 1.2, blur: (s) => (s > 170 ? 4 : 0) });
  out.forEach((f) => (f.delay = Math.random() * 0.8));
  return out.sort((a, b) => a.layer - b.layer || b.size - a.size);
}

// ------------------------------------------------------------------ boot
const loader = $("#loader");
let booted = false;
function done() {
  if (booted) return; booted = true;
  document.body.classList.add("ready");
  loader.classList.add("gone"); setTimeout(() => loader.remove(), 900);
}
const failsafe = setTimeout(done, 3000);

async function boot() {
  bootStore();
  try {
    await Promise.race([
      Promise.all([document.fonts.load('400 120px "Instrument Serif"'), document.fonts.load('italic 400 120px "Instrument Serif"'), document.fonts.load('500 16px "Inter Tight Variable"')]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* system fonts are fine */ }
  try {
    const hero = $("#hero");
    window.__garden = createGarden({ host: hero, back: $(".g-back", hero), front: $(".g-front", hero), layout: heroLayout, reduced, mobile: small() || coarse });
    let bedG = null;
    const bed = $("#bed");
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      bedG = createGarden({ host: bed, back: $(".g-back", bed), front: $(".g-front", bed), layout: bedLayout, reduced, mobile: small() || coarse });
    }, { rootMargin: "200px" }).observe(bed);
  } catch (e) { console.warn("Garden could not start", e); }
  try { paintStatic(); } catch (e) { console.warn(e); }
  clearTimeout(failsafe);
  requestAnimationFrame(done);
}
boot();

// header state + reveals
const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 30);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".rv").forEach((el) => rio.observe(el));

// in-page links: move focus to the section heading
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href^='#']");
  if (!a) return;
  const id = a.getAttribute("href").slice(1), t = document.getElementById(id);
  if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", "#" + id);
  const h = t.querySelector("h1,h2"); if (h) { h.tabIndex = -1; setTimeout(() => h.focus({ preventScroll: true }), reduced ? 0 : 650); }
});
