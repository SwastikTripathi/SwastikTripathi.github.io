// Home: the shelf as big rows that recolour the pool, ingredients, a compact routine builder, the story.
import { boot } from "./pages.js";
import { PRODUCTS, $, $$, esc, inr, href, img, byId } from "./store.js";
import { INGREDIENTS } from "./catalog.js";
import { mountRoutine } from "./routine.js";
import { setPool, HOUSE } from "./pool.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
if (coarse) document.body.classList.add("is-touch");

boot(() => {
  setPool(HOUSE, true);
  if (coarse) $("#shelf .hs-sub").textContent = "Scroll past a product and the pool behind the page turns to it.";
  if (innerWidth <= 820) $("#heroBottle").src = img(byId("saffron-niacinamide-serum"), 3, 640);
  $("#rows").innerHTML = PRODUCTS.map((p, i) => `
    <li class="row rv" data-pid="${p.id}" style="--d:${(i % 3) * 60}ms; --c1:${p.pal[1]}; --c2:${p.pal[2]}">
      <a class="row-link" href="${href(p)}">
        <span class="row-n">${String(i + 1).padStart(2, "0")}</span>
        <span class="row-thumb"><img src="${img(p, 0, 240)}" alt="" width="120" height="120" loading="lazy"></span>
        <span class="row-name">${esc(p.name)}</span>
        <span class="row-k">${esc(p.kicker)}</span>
      </a>
      <span class="row-end"><span class="row-p">${inr(p.price)}</span><button class="add" type="button" data-add="${p.id}" aria-label="Add ${esc(p.name)} to bag">Add</button></span>
    </li>`).join("");
  $("#ingCards").innerHTML = INGREDIENTS.slice(0, 4).map((g) => `
    <li class="ic rv" data-pal="${g.pal.join(",")}" style="--c1:${g.pal[1]}; --c2:${g.pal[2]}">
      <a href="ingredients.html#${g.id}"><span class="ic-pct">${esc(g.pct)}</span><span class="ic-name">${esc(g.name)}</span><span class="ic-from">${esc(g.from)}</span><span class="ic-does">${esc(g.does)}</span></a>
    </li>`).join("");
  mountRoutine($("#rbHome"), { compact: true });

  // a cut-out bottle floats beside the cursor while you browse the rows
  const fl = $("#float"), fimg = $("img", fl), shelf = $("#shelf");
  if (!coarse) {
    let cur = null, ty = 0, y = 0, raf = 0;
    const tick = () => { y += (ty - y) * (reduced ? 1 : 0.14); fl.style.transform = `translate3d(0, ${y}px, 0)`; if (Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(tick); else raf = 0; };
    $$(".row").forEach((r) => {
      r.addEventListener("pointerenter", () => {
        const p = byId(r.dataset.pid);
        if (cur !== p.id) { cur = p.id; fimg.src = img(p, 3, 640); fl.classList.remove("pop"); void fl.offsetWidth; fl.classList.add("pop"); }
        fl.classList.add("on");
        window.__poolStir && window.__poolStir(0.72, 0.5);
      });
    });
    shelf.addEventListener("pointermove", (e) => {
      const b = shelf.getBoundingClientRect();
      ty = Math.max(0, Math.min(b.height - 520, e.clientY - b.top - 260));
      if (!raf) raf = requestAnimationFrame(tick);
    });
    $("#rows").addEventListener("pointerleave", () => { fl.classList.remove("on"); cur = null; });
  }
  // when the hero is back in view, return to the house colours
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setPool(HOUSE, true); }), { threshold: 0.6 });
  io.observe($(".hero"));
  $("#loader").classList.add("gone");
});
