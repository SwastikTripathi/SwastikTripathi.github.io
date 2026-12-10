// The colour pool behind every page. Pages ask it to take a product's palette; it eases there and the
// pointer stirs it. One fluid, fixed behind the content, paused when the tab is hidden.
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const mobile = coarse || innerWidth < 760;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export const HOUSE = ["#0d0614", "#e4572e", "#8a3ffc", "#ffb46a", "#2a0c3a"];
let target = HOUSE.map(hex), now = HOUSE.map(hex), fluid = null, home = HOUSE;
let paintStill = null;

export function setPool(pal, isHome) {
  if (!pal) pal = home;
  if (isHome) home = pal;
  target = pal.map(hex);
  document.documentElement.style.setProperty("--pool-a", pal[1]);
  document.documentElement.style.setProperty("--pool-b", pal[2]);
  if (paintStill) paintStill();
}
export const resetPool = () => setPool(home);

// hover or focus on anything with data-pal (comma-separated hexes) or data-pid recolours the pool
export function bindPool(lookup) {
  const pick = (el) => {
    const h = el.closest("[data-pal],[data-pid]"); if (!h) return null;
    if (h.dataset.pal) return h.dataset.pal.split(",");
    const p = lookup && lookup(h.dataset.pid); return p ? p.pal : null;
  };
  let t = 0;
  const over = (e) => { const pal = pick(e.target); if (pal) { clearTimeout(t); setPool(pal); } };
  const out = (e) => { if (pick(e.target) && !(e.relatedTarget && pick(e.relatedTarget))) { clearTimeout(t); t = setTimeout(resetPool, 700); } };
  document.addEventListener("pointerover", (e) => { if (e.pointerType !== "touch") over(e); });
  document.addEventListener("pointerout", (e) => { if (e.pointerType !== "touch") out(e); });
  document.addEventListener("focusin", over);
  // on touch, whichever product card sits mid-screen tints the pool
  if (coarse) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const pal = pick(e.target); if (pal) setPool(pal); } }), { rootMargin: "-45% 0px -45% 0px" });
    const watch = () => document.querySelectorAll("[data-pal],[data-pid]").forEach((el) => { if (!el.dataset.pw) { el.dataset.pw = 1; io.observe(el); } });
    watch(); new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  }
}

export async function initPool() {
  const canvas = document.createElement("canvas");
  canvas.id = "pool"; canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  try {
    const { createFluid } = await import("./fluid.js");
    fluid = createFluid(canvas, { mobile, reduced });
  } catch (e) { document.body.classList.add("no-gl"); canvas.remove(); return; }
  addEventListener("resize", () => fluid.resize());
  if (reduced) {
    paintStill = () => { fluid.setPalette(target); fluid.still(4); };
    paintStill();
    return;
  }
  let px = -1, py = -1, lastT = performance.now(), idle = 99;
  const push = (x, y, force = 1) => {
    const u = x / innerWidth, v = 1 - y / innerHeight, tnow = performance.now(), dt = Math.max(8, tnow - lastT) / 1000;
    if (px >= 0) {
      const dx = (u - px) / dt, dy = (v - py) / dt, m = Math.hypot(dx, dy), k = Math.min(1, 6 / (m + 0.0001));
      if (m > 0.01) fluid.splat(u, v, dx * k * 0.5 * force, dy * k * 0.5 * force, mobile ? 0.0035 : 0.0022);
    }
    px = u; py = v; lastT = tnow; idle = 0;
  };
  addEventListener("pointermove", (e) => push(e.clientX, e.clientY), { passive: true });
  addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) push(t.clientX, t.clientY, 1.4); }, { passive: true });
  addEventListener("touchend", () => { px = py = -1; }, { passive: true });
  let t0 = performance.now(), last = t0, raf = 0, running = false, gx = 0.5, gy = 0.5;
  function frame() {
    raf = requestAnimationFrame(frame);
    const tn = performance.now(), dt = Math.min(0.033, (tn - last) / 1000); last = tn;
    const t = (tn - t0) / 1000; idle += dt;
    if (idle > 2.5) {
      const nx = 0.5 + 0.34 * Math.sin(t * 0.21) + 0.1 * Math.sin(t * 0.53), ny = 0.5 + 0.3 * Math.cos(t * 0.17 + 1) + 0.08 * Math.sin(t * 0.41);
      fluid.splat(nx, ny, (nx - gx) / dt * 0.3, (ny - gy) / dt * 0.3, 0.004); gx = nx; gy = ny;
    }
    const k = Math.min(1, dt * 2.6);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) now[i][j] += (target[i][j] - now[i][j]) * k;
    fluid.setPalette(now); fluid.step(dt, t);
  }
  const start = () => { if (!running) { running = true; last = performance.now(); frame(); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  start();
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  // a little stir when the pool changes colour, so the change reads as liquid, not a fade
  window.__poolStir = (x = 0.5, y = 0.5) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; fluid.splat(x + Math.cos(a) * 0.01, y + Math.sin(a) * 0.01, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.002); } };
}
