// Home: the paper head stuffed with toys. Every toy in the head is a product; click one to open it.
import { boot as bootStore, card } from "./pages.js";
import { byId, inr, esc, href, reveals, PRODUCTS } from "./store.js";
import { AGES, fitsAge } from "./catalog.js";
import { tornClip } from "./paper.js";

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
if (coarse) document.body.classList.add("is-touch");
if (reduced) document.body.classList.add("is-reduced");

bootStore();

// ship day: two working days from now
(() => {
  const d = new Date(); let n = 0;
  while (n < 2) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) n++; }
  $("#shipday").textContent = d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });
})();

const PAPERS = ["#f8f3e8", "#f1e0ab", "#d3e2ec", "#f4d5cb", "#d7e6d3"];
$("#ageNotes").innerHTML = AGES.map((a, k) => {
  const list = PRODUCTS.filter((p) => fitsAge(p, a));
  return `<li class="note n${k}" style="--paper:${PAPERS[(k + 1) % PAPERS.length]}"><a class="paper torn" data-seed="${40 + k}" href="shop.html?age=${encodeURIComponent(a.id)}">
    <span class="n-num">${esc(a.short)} · ${list.length} toys</span><h3 class="n-k">${esc(a.label)}</h3><p class="n-v">${esc(a.blurb)}</p>
    <span class="n-toys">${list.slice(0, 4).map((p) => esc(p.name.replace(/^The /, ""))).join(", ")}</span><span class="n-go">Shop this age</span></a></li>`;
}).join("");

document.querySelectorAll(".torn").forEach((el) => {
  const s = +el.dataset.seed || 1;
  el.style.clipPath = tornClip(s, { depth: +el.dataset.depth || 1.3, steps: el.dataset.depth ? 18 : 34 });
});

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".note,.clip,.stub,.postcard,.sec-head,.faqs").forEach((el) => io.observe(el));

// ------------------------------------------------------------------ scene
const loader = $("#loader");
const done = () => { document.body.classList.add("ready"); loader.classList.add("gone"); setTimeout(() => loader.remove(), 800); };
const failsafe = setTimeout(done, 4000);
const tag = $("#tag");

try {
  const { createScene } = await import("./scene.js");
  const sc = createScene($("#gl"), {
    mobile: coarse || innerWidth < 760, reduced,
    onHover(id, x, y) {
      if (!id) { tag.classList.remove("on"); return; }
      const p = byId(id);
      if (tag.dataset.id !== id) { tag.dataset.id = id; tag.querySelector("b").textContent = p.name; tag.querySelector("span").textContent = p.kicker; tag.querySelector("i").textContent = inr(p.price); }
      tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%) rotate(-2deg)`;
      tag.classList.add("on");
    },
    onPick(id) { const p = byId(id); if (p) setTimeout(() => (location.href = href(p)), reduced ? 0 : 380); },
  });
  addEventListener("resize", () => sc.resize());
  let inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView && !document.hidden ? sc.start() : sc.stop(); }).observe($(".hero"));
  document.addEventListener("visibilitychange", () => (document.hidden || !inView ? sc.stop() : sc.start()));
  sc.start();
  clearTimeout(failsafe);
  requestAnimationFrame(done);
} catch (err) {
  console.warn(err);
  document.body.classList.add("no-gl");
  clearTimeout(failsafe); done();
}

// featured cards after the head (their photos share the toy models)
$("#featured").innerHTML = ["lattu", "auto", "rattle", "engine"].map((id, i) => card(byId(id), i)).join("");
reveals();

// keyboard and screen-reader route into the head: a plain list of the toys in it
const sr = document.createElement("nav");
sr.className = "sr-only"; sr.setAttribute("aria-label", "Toys in the head");
sr.innerHTML = `<ul>${PRODUCTS.map((p) => `<li><a href="${href(p)}">${esc(p.name)}, ${inr(p.price)}</a></li>`).join("")}</ul>`;
$("#gl").after(sr);
