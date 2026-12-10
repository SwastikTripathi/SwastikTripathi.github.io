// Routine builder: pick a skin type and up to three concerns, get a morning and night routine,
// add the lot to the bag in one tap. Also the ingredients page.
import { SKIN, CONCERNS, buildRoutine, INGREDIENTS, LEAVE_OUT } from "./catalog.js";
import { $, $$, esc, inr, byId, href, img, addToCart, toast, BRAND } from "./store.js";
import { setPool } from "./pool.js";

const SKIN_PAL = {
  oily: ["#06140f", "#2fbf8f", "#1f6f9a", "#bfe36a", "#0d3b33"],
  combo: ["#120614", "#ff6a1f", "#d63a7a", "#ffd166", "#3a0a2a"],
  dry: ["#0f0612", "#b04ad6", "#ff6f8e", "#6ad0ff", "#2d0d3d"],
  sensitive: ["#0a0c14", "#c9d6ff", "#7aa0ff", "#f4e3c1", "#1a2440"],
};

export function mountRoutine(root, { compact = false } = {}) {
  let skin = "combo"; const concerns = new Set(["tan"]);
  root.innerHTML = `
    <div class="rb">
      <div class="rb-pick">
        <fieldset class="rb-set"><legend><span class="rb-n">1</span>Your skin, most days</legend>
          <div class="rb-skins">${SKIN.map((s) => `<label class="rb-skin" data-pal="${SKIN_PAL[s.id].join(",")}"><input type="radio" name="skin" value="${s.id}"${s.id === skin ? " checked" : ""}><span><b>${esc(s.name)}</b><small>${esc(s.note)}</small></span></label>`).join("")}</div>
        </fieldset>
        <fieldset class="rb-set"><legend><span class="rb-n">2</span>What you want to work on <small>Up to three</small></legend>
          <div class="rb-cons">${CONCERNS.map((c) => `<label class="rb-con"><input type="checkbox" name="con" value="${c.id}"${concerns.has(c.id) ? " checked" : ""}><span>${esc(c.name)}</span></label>`).join("")}</div>
        </fieldset>
        ${compact ? "" : `<p class="rb-fine">This is a starting point written by our formulator, not medical advice. If you are pregnant, on prescription skincare or treating a skin condition, check with your dermatologist first.</p>`}
      </div>
      <div class="rb-out" aria-live="polite"></div>
    </div>`;
  const out = $(".rb-out", root);
  const row = ([step, id]) => { const p = byId(id); return `<li class="rb-step"><span class="rb-sn">${esc(step)}</span><a class="rb-img" href="${href(p)}"><img src="${img(p, 0, 200)}" alt="" width="64" height="64"></a><a class="rb-name" href="${href(p)}">${esc(p.name)}<small>${esc(p.kicker.split("·")[1] || "")}</small></a><b>${inr(p.price)}</b></li>`; };
  const paint = () => {
    const r = buildRoutine(skin, [...concerns]);
    const ids = [...new Set([...r.am, ...r.pm, ...r.weekly].map(([, id]) => id))];
    const total = ids.reduce((a, id) => a + byId(id).price, 0);
    out.innerHTML = `
      <div class="rb-cols">
        <div><h3><span class="sun" aria-hidden="true"></span>Morning</h3><ol>${r.am.map(row).join("")}</ol></div>
        <div><h3><span class="moon" aria-hidden="true"></span>Night</h3><ol>${r.pm.map(row).join("")}</ol></div>
      </div>
      ${r.weekly.length ? `<div class="rb-wk"><h3>Extras</h3><ol>${r.weekly.map(row).join("")}</ol></div>` : ""}
      ${r.notes.length && !compact ? `<ul class="rb-notes">${r.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
      <div class="rb-total"><p><span>${ids.length} products, about two months of use</span><b>${inr(total)}</b></p>
        <button class="btn solid" type="button" id="rbAdd">Add all ${ids.length} to bag</button></div>`;
    $("#rbAdd", out).addEventListener("click", (e) => {
      ids.forEach((id) => addToCart(id, undefined, 1));
      toast(`<b>Your ${ids.length}-step routine</b> is in your ${esc(BRAND.bag)}`, true);
      e.currentTarget.classList.add("done"); e.currentTarget.textContent = "Added. Open your bag to check out";
    });
  };
  root.addEventListener("change", (e) => {
    if (e.target.name === "skin") { skin = e.target.value; setPool(SKIN_PAL[skin], true); window.__poolStir && window.__poolStir(0.3, 0.5); }
    if (e.target.name === "con") {
      if (e.target.checked) { if (concerns.size >= 3) { e.target.checked = false; toast("Three concerns at a time keeps a routine simple."); return; } concerns.add(e.target.value); }
      else concerns.delete(e.target.value);
    }
    paint();
  });
  paint();
  return { palette: () => SKIN_PAL[skin] };
}

export function routinePage() {
  const main = $("#main");
  main.innerHTML = `
    <section class="page-head"><p class="kick">Routine builder</p><h1>Four questions fewer than <em>a dermatologist would ask.</em></h1>
      <p class="lede">Tell us how your skin behaves on an ordinary weekday. We will put together a morning and a night routine from our shelf, with nothing you do not need.</p></section>
    <div id="rb"></div>
    <section class="rb-how rv"><h2>How we decide</h2>
      <div class="how3"><div><b>Fewer steps</b><p>Three to five products is plenty. Anything more and most of us stop by week two.</p></div>
      <div><b>Sunscreen every morning</b><p>It is the one step that works on every concern. Tan, spots, lines: all of them.</p></div>
      <div><b>One active at a time</b><p>Niacinamide in the day, bakuchiol at night. Never two strong things on the same skin.</p></div></div></section>`;
  mountRoutine($("#rb"));
  setPool(SKIN_PAL.combo, true);
}

export function ingredientsPage() {
  const main = $("#main");
  main.innerHTML = `
    <section class="page-head"><p class="kick">Ingredients</p><h1>We print the percentage <em>on the front.</em></h1>
      <p class="lede">Eight ingredients do most of the work across our shelf. Here is where each one comes from, how much we use and what it does. Hover over one and the pool takes its colour.</p></section>
    <ol class="ing">${INGREDIENTS.map((g, i) => `<li class="ing-row rv" data-pal="${g.pal.join(",")}" id="${g.id}">
      <span class="ing-n">${String(i + 1).padStart(2, "0")}</span>
      <div class="ing-a"><h2>${esc(g.name)}</h2><p class="ing-from">${esc(g.from)}</p></div>
      <p class="ing-pct">${esc(g.pct)}</p>
      <div class="ing-b"><p>${esc(g.does)}</p><p class="ing-in">Found in ${g.in.map((id) => `<a href="${href(byId(id))}">${esc(byId(id).name)}</a>`).join(", ")}</p></div>
    </li>`).join("")}</ol>
    <section class="out rv" id="out"><h2>What we leave out</h2><p class="lede">Some things never go in a Kaavi bottle, and one thing never goes on a Kaavi label.</p>
      <ul class="out-list">${LEAVE_OUT.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`;
}
