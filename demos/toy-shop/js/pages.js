// Listing, product and cart/checkout pages. Each page sets <body data-page="...">.
import { BRAND, PRODUCTS, CATS, $, $$, esc, inr, byId, href, img, defaults, unitPrice, optSummary,
  addToCart, lines, totals, clearCart, onCart, chrome, lineHTML, shipBar, reveals, reduced, variantOf } from "./store.js";
import { AGES, fitsAge } from "./catalog.js";

// age ruler: 0 to 10 years, the band this toy suits filled in
export function ageHTML(p) {
  const a = p.age; if (!a) return "";
  const MAX = 10, from = Math.min(a.from, MAX), to = Math.min(a.to, MAX);
  const ticks = [0, 1, 2, 3, 4, 5, 6, 8, 10];
  const pos = (v) => (v / MAX) * 100;
  return `<section class="ageguide" aria-labelledby="ag-h">
    <header><h2 id="ag-h">Age guide</h2><p class="ag-band">${esc(a.band)}</p></header>
    <div class="ruler" role="img" aria-label="Suits ${esc(a.band)}">
      <i class="r-fill${a.to >= 99 ? " open" : ""}" style="left:${pos(from)}%;width:${pos(to) - pos(from)}%"></i>
      ${ticks.map((t) => `<span style="left:${pos(t)}%"><b></b>${t === 10 ? "10+" : t}</span>`).join("")}
    </div>
    <p class="ag-haz ${a.safe ? "ok" : "warn"}"><svg viewBox="0 0 24 24" aria-hidden="true">${a.safe ? '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M12 3 22 20H2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.2v.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg><span><b>${a.safe ? "No small parts" : "Small parts and safety"}</b>${esc(a.hazard)}</span></p>
    <div class="ag-skills"><p>Skills it builds</p><ul>${a.skills.map((k) => `<li>${esc(k)}</li>`).join("")}</ul></div>
  </section>`;
}

export function card(p, i = 0) {
  return `<article class="pcard rv" style="--d:${(i % 4) * 70}ms">
    <a class="pc-img" href="${href(p)}" aria-label="${esc(p.name)}">
      <img src="${img(p, 0, 640)}" alt="${esc(p.alt || p.name)}" loading="lazy" width="640" height="640">
      <img class="alt" data-alt="${esc(p.id)}" alt="" width="640" height="640">
      ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
    </a>
    <div class="pc-body">
      <p class="pc-k">${esc(p.kicker || "")}</p>
      <h3><a href="${href(p)}">${esc(p.name)}</a></h3>
      <p class="pc-s">${esc(p.short)}</p>
      <div class="pc-row"><span class="price">${p.options && p.options.some((o) => !o.noFrom && o.type !== "check" && o.values && o.values.some((v) => v.add > 0)) ? "From " : ""}${inr(p.price)}${p.mrp ? ` <s>${inr(p.mrp)}</s>` : ""}</span>
      <button class="add" type="button" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to ${esc(BRAND.bag || "bag")}">${esc(BRAND.addShort || "Add")}</button></div>
    </div>
  </article>`;
}

function listing() {
  const q = new URLSearchParams(location.search);
  let cat = q.get("c") || "all";
  if (cat !== "all" && !CATS.find((c) => c.id === cat)) cat = "all";
  let age = q.get("age") || "all";
  if (age !== "all" && !AGES.find((a) => a.id === age)) age = "all";
  const main = $("#main");
  main.innerHTML = `
    <section class="page-head"><p class="kick">${esc(BRAND.shopKick)}</p><h1>${BRAND.shopTitle}</h1><p class="lede">${esc(BRAND.shopLede)}</p></section>
    <div class="filters" role="tablist" aria-label="Filter by collection">
      <button role="tab" data-c="all">All <span>${PRODUCTS.length}</span></button>
      ${CATS.map((c) => `<button role="tab" data-c="${c.id}">${esc(c.name)} <span>${PRODUCTS.filter((p) => p.cat === c.id).length}</span></button>`).join("")}
      <label class="sort"><span>Sort</span><select id="sort"><option value="feat">Featured</option><option value="lo">Price, low to high</option><option value="hi">Price, high to low</option></select></label>
    </div>
    <div class="agebar" role="group" aria-label="Filter by age"><span>Age</span>
      <button type="button" data-a="all">Any age</button>
      ${AGES.map((a) => `<button type="button" data-a="${a.id}">${esc(a.label)}</button>`).join("")}
    </div>
    <p class="cat-note" id="catNote"></p>
    <div class="grid" id="grid"></div>`;
  const paint = () => {
    const s = $("#sort").value;
    const A = AGES.find((x) => x.id === age);
    let list = PRODUCTS.filter((p) => (cat === "all" || p.cat === cat) && (!A || fitsAge(p, A)));
    if (s === "lo") list = [...list].sort((a, b) => a.price - b.price);
    if (s === "hi") list = [...list].sort((a, b) => b.price - a.price);
    $("#grid").innerHTML = list.length ? list.map(card).join("") : `<p class="none">Nothing on this shelf for that age yet. <button type="button" data-a="all" class="linkish">Show every age</button></p>`;
    $$(".agebar [data-a]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a === age));
    $$(".filters [data-c]").forEach((b) => b.setAttribute("aria-selected", b.dataset.c === cat));
    const c = CATS.find((x) => x.id === cat);
    $("#catNote").textContent = A ? A.blurb : c ? c.blurb : BRAND.allBlurb || "";
    reveals();
  };
  const url = () => { const u = new URLSearchParams(); if (cat !== "all") u.set("c", cat); if (age !== "all") u.set("age", age); const qs = u.toString(); history.replaceState(null, "", "shop.html" + (qs ? "?" + qs : "")); };
  $$(".filters [data-c]").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.c; url(); paint(); }));
  main.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; age = b.dataset.a; url(); paint(); });
  $("#sort").addEventListener("change", paint);
  paint();
}

function optionHTML(op, val) {
  const delta = (v) => (v.add ? ` <em>+${inr(v.add)}</em>` : v.pct ? ` <em>${v.pct > 0 ? "+" : ""}${v.pct}%</em>` : "");
  if (op.type === "radio") return `<fieldset class="opt" data-key="${op.key}"><legend>${esc(op.label)}${op.help ? ` <small>${esc(op.help)}</small>` : ""}</legend>
    <div class="pills ${op.swatch ? "sw" : ""}">${op.values.map((v) => `<label class="pill${v.disabled ? " off" : ""}"><input type="radio" name="${op.key}" value="${esc(v.v)}"${v.v === val ? " checked" : ""}${v.disabled ? " disabled" : ""}>${op.swatch ? `<i style="--sw:${v.sw}"></i>` : ""}<span>${esc(v.label)}${delta(v)}${v.sub ? `<small>${esc(v.sub)}</small>` : ""}</span></label>`).join("")}</div></fieldset>`;
  if (op.type === "select") return `<label class="opt sel" data-key="${op.key}"><span class="legend">${esc(op.label)}${op.help ? ` <small>${esc(op.help)}</small>` : ""}</span>
    <select name="${op.key}">${op.values.map((v) => `<option value="${esc(v.v)}"${v.v === val ? " selected" : ""}>${esc(v.label)}${v.add ? ` (+${inr(v.add)})` : ""}</option>`).join("")}</select></label>`;
  if (op.type === "check") return `<fieldset class="opt" data-key="${op.key}"><legend>${esc(op.label)}${op.help ? ` <small>${esc(op.help)}</small>` : ""}</legend>
    <div class="checks">${op.values.map((v) => `<label class="chk"><input type="checkbox" name="${op.key}" value="${esc(v.v)}"><span class="ck"></span><span class="ct">${esc(v.label)}${v.sub ? `<small>${esc(v.sub)}</small>` : ""}</span><em>+${inr(v.add)}</em></label>`).join("")}</div></fieldset>`;
  if (op.type === "text") return `<label class="opt txt" data-key="${op.key}"><span class="legend">${esc(op.label)}${op.help ? ` <small>${esc(op.help)}</small>` : ""}</span>
    <textarea name="${op.key}" maxlength="${op.max || 200}" rows="3" placeholder="${esc(op.placeholder || "")}"></textarea><span class="count"><b>0</b> / ${op.max || 200}</span></label>`;
  return "";
}

function product() {
  const id = new URLSearchParams(location.search).get("id");
  const p = byId(id) || PRODUCTS[0];
  document.title = `${p.name} · ${BRAND.name}`;
  const opts = defaults(p);
  const views = p.views || 3;
  const cat = CATS.find((c) => c.id === p.cat);
  const main = $("#main");
  main.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="shop.html">Shop</a><span>/</span>${cat ? `<a href="shop.html?c=${cat.id}">${esc(cat.name)}</a><span>/</span>` : ""}<span aria-current="page">${esc(p.name)}</span></nav>
    <section class="pdp">
      <div class="gallery">
        <div class="g-main"><img id="gMain" src="${img(p, 0, 1100)}" alt="${esc(p.alt || p.name)}" width="1100" height="1100">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}</div>
        <div class="g-thumbs" role="group" aria-label="More views">${Array.from({ length: views }, (_, v) => `<button type="button" data-v="${v}" aria-label="View ${v + 1}"${v === 0 ? ' aria-pressed="true"' : ""}><img src="${img(p, v, 240)}" alt="" width="120" height="120"></button>`).join("")}</div>
      </div>
      <div class="buy">
        <p class="kick">${esc(p.kicker || (cat ? cat.name : ""))}</p>
        <h1>${esc(p.name)}</h1>
        <p class="tagline">${esc(p.short)}</p>
        <p class="price big"><span id="price">${inr(unitPrice(p, opts))}</span>${p.mrp ? ` <s>${inr(p.mrp)}</s>` : ""}<small>Inclusive of all taxes</small></p>
        ${p.rating ? `<p class="rating" aria-label="Rated ${p.rating[0]} out of 5 from ${p.rating[1]} reviews"><span class="stars" style="--r:${p.rating[0]}"></span>${p.rating[0]} · ${p.rating[1]} reviews</p>` : ""}
        <form id="buyForm" novalidate>
          ${(p.options || []).map((op) => optionHTML(op, opts[op.key])).join("")}
          <div class="buy-row">
            <div class="qty big" role="group" aria-label="Quantity"><button type="button" id="qm" aria-label="One fewer">−</button><span id="qn" aria-live="polite">1</span><button type="button" id="qp" aria-label="One more">+</button></div>
            <button class="btn solid wide" type="submit" id="addBtn">${esc(BRAND.addLong || "Add to bag")} · <span id="btnPrice">${inr(unitPrice(p, opts))}</span></button>
          </div>
          <p class="assure">${BRAND.assure.map((a) => `<span>${esc(a)}</span>`).join("")}</p>
        </form>
        ${ageHTML(p)}
        <div class="acc">
          ${(p.details || []).map(([h, b], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(h)}</summary>${Array.isArray(b) ? `<dl>${b.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : `<p>${esc(b)}</p>`}</details>`).join("")}
        </div>
      </div>
    </section>
    ${p.story ? `<section class="pstory rv"><p class="kick">${esc(p.story[0])}</p><p class="pq">${esc(p.story[1])}</p></section>` : ""}
    <section class="related"><header class="sec-h"><h2>${esc(BRAND.relatedTitle || "You may also like")}</h2><a href="shop.html">See everything</a></header>
      <div class="grid four">${PRODUCTS.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4).map(card).join("")}</div></section>`;

  let qty = 1, curView = 0, lastVr = variantOf(p, opts);
  const form = $("#buyForm");
  const read = () => {
    (p.options || []).forEach((op) => {
      if (op.type === "radio") opts[op.key] = (form.querySelector(`input[name="${op.key}"]:checked`) || {}).value;
      if (op.type === "select") opts[op.key] = form.querySelector(`select[name="${op.key}"]`).value;
      if (op.type === "check") opts[op.key] = $$(`input[name="${op.key}"]:checked`, form).map((x) => x.value);
      if (op.type === "text") { const t = form.querySelector(`textarea[name="${op.key}"]`); opts[op.key] = t.value.trim(); t.parentElement.querySelector(".count b").textContent = t.value.length; }
    });
    const u = unitPrice(p, opts);
    $("#price").textContent = inr(u); $("#btnPrice").textContent = inr(u * qty); $("#qn").textContent = qty;
    const vr = variantOf(p, opts);
    if (vr !== lastVr) { lastVr = vr; $("#gMain").src = img(p, curView, 1100, vr); $$(".g-thumbs button").forEach((b) => { b.querySelector("img").src = img(p, +b.dataset.v, 240, vr); }); }
  };
  form.addEventListener("input", read); form.addEventListener("change", read);
  $("#qm").addEventListener("click", () => { qty = Math.max(1, qty - 1); read(); });
  $("#qp").addEventListener("click", () => { qty = Math.min(10, qty + 1); read(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault(); read();
    const missing = (p.options || []).find((op) => op.required && !opts[op.key]);
    if (missing) { const el = form.querySelector(`[data-key="${missing.key}"]`); el.classList.add("need"); el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }); return; }
    addToCart(p.id, JSON.parse(JSON.stringify(opts)), qty);
    const b = $("#addBtn"); b.classList.add("done"); setTimeout(() => b.classList.remove("done"), 1200);
  });
  $$(".g-thumbs button").forEach((b) => b.addEventListener("click", () => {
    curView = +b.dataset.v; $("#gMain").src = img(p, curView, 1100, variantOf(p, opts));
    $$(".g-thumbs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
  read();
  if (new URLSearchParams(location.search).get("pick")) { const r = (p.options || []).find((o) => o.required); if (r) { const el = form.querySelector(`[data-key="${r.key}"]`); el.classList.add("need"); setTimeout(() => el.querySelector("select, input")?.focus(), 300); } }
  reveals();
}

function cartPage() {
  const main = $("#main");
  const extra = BRAND.checkoutExtra || "";
  main.innerHTML = `
    <section class="page-head slim"><p class="kick">Checkout</p><h1>Your ${esc(BRAND.bag || "bag")}</h1></section>
    <p class="demo-note" role="note"><b>Demo checkout.</b> This is a sample store. Nothing you type here is sent anywhere, no payment is taken and no order is placed.</p>
    <div class="cart-wrap">
      <div class="cart-l">
        <ul class="cart-lines" id="cartLines"></ul>
        <form id="co" class="co" novalidate hidden>
          <h2>Delivery details</h2>
          <div class="f2">
            <label><span>Full name</span><input name="name" autocomplete="off" required placeholder="Ananya R"></label>
            <label><span>Mobile</span><input name="phone" inputmode="numeric" autocomplete="off" required placeholder="98XXX XXXXX" pattern="[0-9 ]{10,11}"></label>
          </div>
          <label><span>Email</span><input name="email" type="email" autocomplete="off" required placeholder="you@example.com"></label>
          <label><span>Address</span><input name="addr" autocomplete="off" required placeholder="Flat, street, area"></label>
          <div class="f2">
            <label><span>City</span><input name="city" autocomplete="off" required placeholder="Bengaluru"></label>
            <label><span>PIN code</span><input name="pin" inputmode="numeric" autocomplete="off" required placeholder="560038" pattern="[0-9]{6}"></label>
          </div>
          ${extra}
          <fieldset class="pay"><legend>Payment</legend>
            <label class="pill"><input type="radio" name="pay" value="UPI" checked><span>UPI<small>Any UPI app</small></span></label>
            <label class="pill"><input type="radio" name="pay" value="Card"><span>Card<small>Debit or credit</small></span></label>
            <label class="pill"><input type="radio" name="pay" value="Cash on delivery"><span>Cash on delivery<small>Up to ${inr(BRAND.codMax || 10000)}</small></span></label>
          </fieldset>
          <p class="err" id="coErr" role="alert"></p>
          <button class="btn solid wide" type="submit">Place demo order · <span id="coTotal"></span></button>
          <p class="fine">Placing the order only shows a confirmation on this screen. It sends nothing.</p>
        </form>
      </div>
      <aside class="summary" id="summary" aria-label="Order summary"></aside>
    </div>
    <section class="done" id="done" hidden tabindex="-1" aria-live="polite"></section>`;

  const paint = () => {
    const ls = lines(), T = totals();
    $("#cartLines").innerHTML = ls.length ? ls.map(lineHTML).join("") : `<li class="empty big"><p>Your ${esc(BRAND.bag || "bag")} is empty.</p><a class="btn solid" href="shop.html">${esc(BRAND.browse || "Browse the shop")}</a></li>`;
    $("#co").hidden = !ls.length;
    $("#summary").hidden = !ls.length;
    $("#summary").innerHTML = `<h2>Order summary</h2>
      <div class="ship-bar">${shipBar(T)}</div>
      <div class="row"><span>Subtotal · ${ls.reduce((a, l) => a + l.qty, 0)} item${ls.reduce((a, l) => a + l.qty, 0) === 1 ? "" : "s"}</span><b>${inr(T.sub)}</b></div>
      <div class="row"><span>${esc(BRAND.shipLabel || "Shipping")}</span><b>${T.ship ? inr(T.ship) : "Free"}</b></div>
      <div class="row tot"><span>Total</span><b>${inr(T.total)}</b></div>
      <p class="fine">Inclusive of GST. ${esc(BRAND.summaryNote || "")}</p>`;
    $("#coTotal").textContent = inr(T.total);
  };
  onCart(paint); paint();

  $("#co").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, bad = $$("input[required]", f).filter((i) => !i.checkValidity());
    $$("input", f).forEach((i) => i.classList.toggle("bad", bad.includes(i)));
    if (bad.length) { $("#coErr").textContent = "Please fill the highlighted fields. Any sample values will do: nothing is sent."; bad[0].focus(); return; }
    $("#coErr").textContent = "";
    const ls = lines(), T = totals(), data = Object.fromEntries(new FormData(f));
    const no = "DEMO-" + String(Math.floor(100000 + Math.random() * 899999));
    clearCart();
    $(".cart-wrap").hidden = true; $(".page-head").hidden = true; $(".demo-note").hidden = true;
    const d = $("#done");
    d.hidden = false;
    d.innerHTML = `<div class="done-in">
      <p class="kick">Demo order ${esc(no)}</p>
      <h1>${esc(BRAND.thanks || "Thank you")}, ${esc((data.name || "friend").split(" ")[0])}.</h1>
      <p class="lede">${esc(BRAND.thanksLine || "")}</p>
      <p class="demo-note"><b>This was a demo.</b> No order was placed, no payment was taken and nothing left this page. Your ${esc(BRAND.bag || "bag")} has been emptied.</p>
      <ul class="recap">${ls.map((l) => `<li><img src="${img(l.p, 0, 160, variantOf(l.p, l.opts))}" alt="" width="64" height="64"><span><b>${esc(l.p.name)}</b> × ${l.qty}${optSummary(l.p, l.opts).length ? `<small>${esc(optSummary(l.p, l.opts).join(" · "))}</small>` : ""}</span><em>${inr(l.total)}</em></li>`).join("")}
        <li class="t"><span>Total, paid by ${esc(data.pay || "UPI")} (not really)</span><em>${inr(T.total)}</em></li></ul>
      <a class="btn solid" href="shop.html">Keep browsing</a></div>`;
    d.focus(); scrollTo(0, 0);
  });
}

export function boot() {
  chrome();
  const pg = document.body.dataset.page;
  if (pg === "shop") listing();
  else if (pg === "product") product();
  else if (pg === "cart") cartPage();
  reveals();
}
