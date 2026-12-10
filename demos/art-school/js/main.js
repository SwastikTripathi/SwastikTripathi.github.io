import { render as renderContent, ROOMS } from "./content.js";

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const mobile = coarse || innerWidth < 900;
const N = mobile ? 40000 : 92000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------ loader
const loader = $("#loader"), lbar = $("#lbar"), lpct = $("#lpct");
let shown = 0;
const progress = (p) => { shown = Math.max(shown, p); lbar.style.transform = `scaleX(${shown})`; lpct.textContent = String(Math.round(shown * 100)).padStart(3, "0"); };
let finished = false;
function done() {
  if (finished) return; finished = true; progress(1);
  setTimeout(() => { loader.classList.add("gone"); document.body.classList.add("ready"); revealHero(); setTimeout(() => loader.remove(), 1100); }, reduced ? 0 : 250);
}
setTimeout(done, 5000); // never hang

// ------------------------------------------------------------ content
const main = $("#main");
renderContent(main, N);
progress(0.15);

// grain texture
(() => {
  const c = document.createElement("canvas"); c.width = c.height = 180;
  const x = c.getContext("2d"), im = x.createImageData(180, 180);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0);
  $(".grain").style.backgroundImage = `url(${c.toDataURL()})`;
})();

// reveal on scroll
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".room .rv, .contact .rv").forEach((el) => io.observe(el));
function revealHero() { document.querySelectorAll(".hero .rv").forEach((el) => el.classList.add("in")); }

// room label in the header
const roRoom = $("#roRoom");
const roomEls = [...document.querySelectorAll("[data-room]")];
let curRoom = "";
function updateRoom() {
  const mid = innerHeight * 0.42; let best = roomEls[0];
  for (const el of roomEls) { const r = el.getBoundingClientRect(); if (r.top <= mid) best = el; }
  const name = best.dataset.room;
  if (name !== curRoom) { curRoom = name; roRoom.textContent = name; }
}

// catalogue dialog
const indexEl = $("#index"), indexBtn = $("#indexBtn");
function setIndex(open) {
  indexEl.hidden = !open; indexBtn.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("index-open", open);
  if (open) $("#index a").focus(); else indexBtn.focus({ preventScroll: true });
}
indexBtn.addEventListener("click", () => setIndex(indexEl.hidden));
$("#indexClose").addEventListener("click", () => setIndex(false));
indexEl.addEventListener("click", (e) => { if (e.target === indexEl) setIndex(false); });
addEventListener("keydown", (e) => {
  if (indexEl.hidden) return;
  if (e.key === "Escape") setIndex(false);
  if (e.key === "Tab") { // trap focus
    const f = [...indexEl.querySelectorAll("a,button")]; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.querySelector(a.getAttribute("href")); if (!t) return;
  e.preventDefault();
  if (!indexEl.hidden) { indexEl.hidden = true; indexBtn.setAttribute("aria-expanded", "false"); document.body.classList.remove("index-open"); }
  t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  const h = t.querySelector("h1,h2,h3") || t; h.tabIndex = -1;
  setTimeout(() => h.focus({ preventScroll: true }), reduced ? 0 : 800);
  history.replaceState(null, "", a.getAttribute("href"));
});

// ------------------------------------------------------------ sculpture
async function boot() {
  let THREE, buildBust, createStage;
  try {
    [THREE, { buildBust }, { createStage }] = await Promise.all([import("three"), import("./bust.js"), import("./scene.js")]);
  } catch (err) { console.error(err); document.body.classList.add("no-gl"); return done(); }
  progress(0.35);
  // the monogram is engraved with the display face: wait for it, briefly
  try { await Promise.race([document.fonts.load('italic 300 190px "Fraunces Variable"'), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  progress(0.5);
  await new Promise((r) => requestAnimationFrame(r));
  const data = buildBust(N);
  progress(0.8);

  let S;
  try { S = createStage($("#gl"), data, { mobile, reduced }); }
  catch (err) { console.error(err); document.body.classList.add("no-gl"); return done(); }
  const U = S.U;

  // input state
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, inside: false, last: 0 };
  let hover = 0, rotY = 0, rotX = 0, drag = 0, dragV = 0;
  let trailI = 0, lastPush = 0, lastNdc = null;
  let burstAt = -99, burstAmp = 0;
  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;

  const ndcOf = (cx, cy) => [cx / innerWidth * 2 - 1, -(cy / innerHeight * 2 - 1)];
  function chisel(cx, cy, force = 1) {
    const [nx, ny] = ndcOf(cx, cy), t = now();
    ptr.tx = nx; ptr.ty = ny; ptr.inside = true; ptr.last = t;
    if (lastNdc && t - lastPush > 0.04) {
      const dist = Math.hypot(nx - lastNdc[0], ny - lastNdc[1]);
      if (dist > 0.008) {
        const s = clamp(dist * 9, 0.25, 1) * force;
        S.trail[trailI].set(nx, ny, 0, s); S.trail[trailI].birth = t;
        trailI = (trailI + 1) % S.trail.length; lastPush = t; lastNdc = [nx, ny];
      }
    } else if (!lastNdc) lastNdc = [nx, ny];
  }
  const interactive = (el) => el.closest("a,button,input,select,textarea,label,form,[role=dialog]");
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") chisel(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener("mouseleave", () => { ptr.inside = false; lastNdc = null; });

  // touch: horizontal drag turns and chisels; taps shatter
  let touch = null;
  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    touch = { x: e.clientX, y: e.clientY, sx: e.clientX, t: now(), moved: false, el: e.target };
    lastNdc = null; chisel(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || !touch) return;
    const dx = e.clientX - touch.x;
    if (Math.abs(e.clientX - touch.sx) > 6 || Math.abs(e.clientY - touch.y) > 6) touch.moved = true;
    dragV = dx / innerWidth * 4.2; drag += dragV;
    touch.x = e.clientX; touch.y = e.clientY;
    chisel(e.clientX, e.clientY, 1.1);
  }, { passive: true });
  const endTouch = (e) => {
    if (!touch) return;
    if (e.type === "pointerup" && !touch.moved && now() - touch.t < 0.35 && !interactive(touch.el)) shatter();
    touch = null; ptr.inside = false; lastNdc = null;
  };
  addEventListener("pointerup", endTouch, { passive: true });
  addEventListener("pointercancel", endTouch, { passive: true });
  addEventListener("click", (e) => { if (e.pointerType !== "mouse" && e.pointerType !== "") return; if (!interactive(e.target) && !getSelection().toString()) shatter(); });
  function shatter() { if (reduced || U.uDis.value > 0.6) return; burstAt = now(); burstAmp = 1.15; }

  // scroll drives dissolve; contact room brings the bust back on wide screens
  const contact = $("#contact");
  let disT = 0, tintT = 0, tintC = new THREE.Color(1, 1, 1);
  function readScroll() {
    const h = innerHeight;
    let t = clamp(scrollY / (h * 0.8), 0, 1);
    if (innerWidth >= 900) {
      const r = contact.getBoundingClientRect();
      const k = clamp((h * 0.55 - r.top) / (h * 0.5), 0, 1);
      t *= 1 - k;
    }
    disT = t;
    // project tint
    tintT = 0;
    for (const w of works) { const r = w.getBoundingClientRect(); if (r.top < h * 0.55 && r.bottom > h * 0.45) { tintT = 1; tintC.set(w.dataset.color); break; } }
    updateRoom();
    document.body.classList.toggle("scrolled", scrollY > 40);
  }
  const works = [...document.querySelectorAll(".work")];
  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", () => { S.resize(); readScroll(); if (reduced) frame(); });

  // ---------------- loop
  let raf = 0, prev = now(), fade = 0;
  function frame() {
    const t = now(), dt = Math.min(0.05, t - prev); prev = t;
    if (reduced) {
      fade = 1; U.uDis.value = 0; U.uFade.value = 1 - clamp(scrollY / innerHeight, 0, 1) * 0.75;
      S.setPose(-0.04, -0.32); S.setCloud(0, 0); S.render(0); return;
    }
    fade = Math.min(1, fade + dt * 0.9);
    U.uFade.value = fade * fade * (3 - 2 * fade);
    U.uDis.value = lerp(U.uDis.value, disT, 1 - Math.exp(-dt * 3.2));
    // pointer smoothing and hover dent
    ptr.x = lerp(ptr.x, ptr.tx, 1 - Math.exp(-dt * 14)); ptr.y = lerp(ptr.y, ptr.ty, 1 - Math.exp(-dt * 14));
    const active = ptr.inside && (coarse ? !!touch : true);
    hover = lerp(hover, active ? 1 : 0, 1 - Math.exp(-dt * (active ? 6 : 3)));
    U.uPtr.value.set(ptr.x, ptr.y); U.uHover.value = hover * (1 - U.uDis.value);
    for (const tr of S.trail) { if (tr.w > 0) { tr.z = t - tr.birth; if (tr.z > 2.6) tr.w = 0; } }
    // orbit: cursor tilt, idle sway, touch drag with inertia
    if (!touch) { dragV *= Math.exp(-dt * 3); drag += dragV * dt * 60 * 0.15; drag *= Math.exp(-dt * 0.35); }
    const idle = Math.sin(t * 0.21) * 0.22;
    const tgY = -0.28 + idle + (coarse ? 0 : ptr.x * 0.45) + drag;
    const tgX = -0.03 + (coarse ? 0 : -ptr.y * 0.1) + Math.sin(t * 0.17) * 0.02;
    rotY = lerp(rotY, tgY, 1 - Math.exp(-dt * 2.4)); rotX = lerp(rotX, tgX, 1 - Math.exp(-dt * 2.4));
    S.setPose(rotX, rotY, Math.sin(t * 0.6) * 0.015);
    U.uSpin.value += dt * 0.05;
    S.setCloud(-ptr.y * 0.06, ptr.x * 0.12 + drag * 0.2);
    U.uBurstT.value = t - burstAt; U.uBurstAmp.value = burstAmp;
    // tint toward the exhibit in view
    U.uTintK.value = lerp(U.uTintK.value, tintT, 1 - Math.exp(-dt * 2));
    U.uTint.value.lerp(tintC, 1 - Math.exp(-dt * 2.5));
    S.setBloom(lerp(0.42, 0.7, U.uDis.value));
    S.render(t);
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf && !reduced) { prev = now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if (reduced) addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });

  readScroll();
  if (!reduced) U.uDis.value = 1; // arrive as a cloud, settle into the bust
  // first frame compiles shaders, then lift the curtain
  try { frame(); } catch (err) { console.error(err); document.body.classList.add("no-gl"); }
  progress(0.95);
  requestAnimationFrame(() => done());
}
boot();
