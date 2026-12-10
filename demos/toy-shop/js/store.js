// Store core: catalog lookups, a localStorage cart, the shared header/footer, the cart drawer and toasts.
// Nothing here talks to a network. The checkout is a local mock.
import { BRAND, PRODUCTS, CATS } from "./catalog.js";
import { art } from "./art.js";

export { BRAND, PRODUCTS, CATS, art };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const href = (p) => `product.html?id=${encodeURIComponent(p.id)}`;

// ------------------------------------------------------------ pricing with options
// option types: radio/select (values with optional add or pct), check (add-ons, each with add), text (free note)
export function defaults(p) {
  const o = {};
  (p.options || []).forEach((op) => {
    if (op.type === "radio" || op.type === "select") o[op.key] = (op.values.find((v) => v.default) || op.values[0]).v;
    else if (op.type === "check") o[op.key] = [];
    else if (op.type === "text") o[op.key] = "";
  });
  return o;
}
export function unitPrice(p, opts = {}) {
  let add = 0, pct = 0;
  (p.options || []).forEach((op) => {
    const val = opts[op.key];
    if (op.type === "radio" || op.type === "select") { const v = op.values.find((x) => x.v === val); if (v) { add += v.add || 0; pct += v.pct || 0; } }
    if (op.type === "check" && Array.isArray(val)) val.forEach((k) => { const v = op.values.find((x) => x.v === k); if (v) add += v.add || 0; });
  });
  return Math.round((p.price + add) * (1 + pct / 100));
}
export function optSummary(p, opts = {}) {
  const out = [];
  (p.options || []).forEach((op) => {
    const val = opts[op.key];
    if ((op.type === "radio" || op.type === "select") && val) { const v = op.values.find((x) => x.v === val); if (v && !op.quiet) out.push(`${op.short || op.label}: ${v.label}`); }
    if (op.type === "check" && val && val.length) out.push(val.map((k) => (op.values.find((x) => x.v === k) || {}).label).filter(Boolean).join(", "));
    if (op.type === "text" && val) out.push(`${op.short || op.label}: “${val.length > 60 ? val.slice(0, 58) + "…" : val}”`);
  });
  return out;
}

// ------------------------------------------------------------ cart (localStorage)
const KEY = "demo-cart:" + BRAND.key;
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter((l) => byId(l.id)); } catch (e) { cart = []; }
const subs = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ } subs.forEach((f) => f()); };
export const onCart = (f) => { subs.add(f); return () => subs.delete(f); };
const lineKey = (id, opts) => id + "|" + JSON.stringify(opts || {});
export function addToCart(id, opts, qty = 1) {
  const p = byId(id); if (!p) return;
  if (!opts && (p.options || []).some((o) => o.required)) { location.href = href(p) + "&pick=1"; return; }
  opts = opts || defaults(p);
  const k = lineKey(id, opts), l = cart.find((x) => x.k === k);
  if (l) l.qty = Math.min(20, l.qty + qty); else cart.push({ k, id, opts, qty });
  save();
  toast(`<b>${esc(p.name)}</b> added to your ${esc(BRAND.bag || "bag")}`, true);
}
export function setQty(k, q) { const l = cart.find((x) => x.k === k); if (!l) return; if (q <= 0) cart = cart.filter((x) => x.k !== k); else l.qty = Math.min(20, q); save(); }
export function removeLine(k) { cart = cart.filter((x) => x.k !== k); save(); }
export function clearCart() { cart = []; save(); }
export function lines() { return cart.map((l) => { const p = byId(l.id); const unit = unitPrice(p, l.opts); return { ...l, p, unit, total: unit * l.qty }; }); }
export const count = () => cart.reduce((a, l) => a + l.qty, 0);
export const subtotal = () => lines().reduce((a, l) => a + l.total, 0);
export function totals() {
  const sub = subtotal();
  const ship = sub === 0 || sub >= BRAND.freeShip ? 0 : BRAND.shipFee;
  return { sub, ship, total: sub + ship, toFree: Math.max(0, BRAND.freeShip - sub) };
}

// ------------------------------------------------------------ image cache
const imgCache = new Map();
export const visOpt = (p) => (p.options || []).find((o) => o.swatch || o.visual);
export const variantOf = (p, opts) => { const o = visOpt(p); return o && opts ? opts[o.key] : undefined; };
export function img(p, view = 0, size = 800, variant) {
  if (variant === undefined) { const o = visOpt(p); if (o) variant = (o.values.find((v) => v.default) || o.values[0]).v; }
  const k = p.id + ":" + view + ":" + size + ":" + variant;
  if (!imgCache.has(k)) imgCache.set(k, art(p, { view, size, variant }));
  return imgCache.get(k);
}

// ------------------------------------------------------------ chrome
const BAG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
export function chrome() {
  const page = document.body.dataset.page;
  const nav = BRAND.nav.map(([t, u]) => `<a href="${u}"${(u.split("#")[0] === location.pathname.split("/").pop() || (u === "index.html" && /\/$/.test(location.pathname))) && !u.includes("#") ? ' aria-current="page"' : ""}>${esc(t)}</a>`).join("");
  const head = document.createElement("header");
  head.className = "top";
  head.innerHTML = `
    <a class="brand" href="index.html" aria-label="${esc(BRAND.name)}, home">${BRAND.logo}</a>
    <nav class="nav" aria-label="Shop">${nav}</nav>
    <button class="cartbtn" type="button" aria-label="Open ${esc(BRAND.bag || "bag")}" data-open-cart>${BAG}<span class="cl">${esc(BRAND.bagLabel || "Bag")}</span><b data-cart-count>0</b></button>`;
  document.body.prepend(head);
  const skip = document.createElement("a"); skip.className = "skip"; skip.href = "#main"; skip.textContent = "Skip to content";
  document.body.prepend(skip);
  const strip = document.createElement("div"); strip.className = "strip"; strip.innerHTML = `<span>${esc(BRAND.strip)}</span>`;
  if (BRAND.strip && page !== "home") head.after(strip);

  const foot = document.createElement("footer");
  foot.className = "foot";
  foot.innerHTML = `
    <div class="f-brand"><a class="brand" href="index.html">${BRAND.logo}</a><p>${esc(BRAND.footLine)}</p></div>
    ${BRAND.footCols.map(([h, items]) => `<div class="f-col"><h3>${esc(h)}</h3><ul>${items.map(([t, u]) => `<li>${u ? `<a href="${u}">${esc(t)}</a>` : esc(t)}</li>`).join("")}</ul></div>`).join("")}
    <p class="f-legal">${esc(BRAND.legal)}</p>`;
  document.body.append(foot);

  // demo label, always on
  const tag = document.createElement("a");
  tag.className = "demo-tag"; tag.href = "../index.html"; tag.textContent = "Demo site by Swastik Tripathi";
  document.body.append(tag);

  // drawer + toast
  const dr = document.createElement("div");
  dr.className = "drawer"; dr.hidden = true;
  dr.innerHTML = `<div class="dr-scrim" data-close-cart></div>
    <aside class="dr-panel" role="dialog" aria-modal="true" aria-labelledby="dr-h">
      <header><h2 id="dr-h">Your ${esc(BRAND.bag || "bag")}</h2><button type="button" class="dr-x" data-close-cart aria-label="Close">×</button></header>
      <div class="dr-ship" data-ship></div>
      <ul class="dr-lines" data-lines></ul>
      <footer class="dr-foot"><div class="row"><span>Subtotal</span><b data-sub></b></div><p class="fine">Prices include GST. Shipping worked out at checkout.</p>
      <a class="btn solid wide" href="cart.html">View ${esc(BRAND.bag || "bag")} and check out</a></footer>
    </aside>`;
  document.body.append(dr);
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite");
  document.body.append(t);

  let lastFocus = null;
  const open = () => { lastFocus = document.activeElement; dr.hidden = false; requestAnimationFrame(() => dr.classList.add("on")); document.documentElement.classList.add("lock"); $(".dr-x", dr).focus(); };
  const close = () => { dr.classList.remove("on"); document.documentElement.classList.remove("lock"); setTimeout(() => (dr.hidden = true), reduced ? 0 : 320); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-cart]")) { e.preventDefault(); open(); }
    else if (e.target.closest("[data-close-cart]")) close();
    const add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.dataset.add); }
    const st = e.target.closest("[data-step]");
    if (st) { const l = cart.find((x) => x.k === st.dataset.k); if (l) setQty(l.k, l.qty + +st.dataset.step); }
    const rm = e.target.closest("[data-rm]");
    if (rm) removeLine(rm.dataset.rm);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !dr.hidden) close(); });
  addEventListener("scroll", () => head.classList.toggle("scrolled", scrollY > 20), { passive: true });
  head.classList.toggle("scrolled", scrollY > 20);

  const paint = () => {
    const n = count();
    $$("[data-cart-count]").forEach((b) => { b.textContent = n; b.classList.toggle("has", n > 0); });
    const ls = lines(), T = totals();
    $("[data-lines]", dr).innerHTML = ls.length ? ls.map(lineHTML).join("") : `<li class="empty"><p>Your ${esc(BRAND.bag || "bag")} is empty.</p><a class="btn" href="shop.html">${esc(BRAND.browse || "Browse the shop")}</a></li>`;
    $("[data-sub]", dr).textContent = inr(T.sub);
    $("[data-ship]", dr).innerHTML = shipBar(T);
    $(".dr-foot", dr).hidden = !ls.length;
  };
  onCart(paint); paint();
  return { open, close };
}
export function shipBar(T) {
  if (T.sub === 0) return "";
  const pct = Math.min(100, (T.sub / BRAND.freeShip) * 100);
  return `<p>${T.toFree > 0 ? `Add ${inr(T.toFree)} more for free ${esc(BRAND.shipWord || "shipping")}` : `You have free ${esc(BRAND.shipWord || "shipping")}`}</p><i><b style="width:${pct}%"></b></i>`;
}
export function lineHTML(l) {
  const sum = optSummary(l.p, l.opts);
  return `<li class="line">
    <a class="l-img" href="${href(l.p)}"><img src="${img(l.p, 0, 240, variantOf(l.p, l.opts))}" alt="" width="120" height="120"></a>
    <div class="l-mid"><a class="l-name" href="${href(l.p)}">${esc(l.p.name)}</a>
      ${sum.map((s) => `<span class="l-opt">${esc(s)}</span>`).join("")}
      <div class="qty" role="group" aria-label="Quantity for ${esc(l.p.name)}"><button type="button" data-step="-1" data-k="${esc(l.k)}" aria-label="One fewer">−</button><span aria-live="polite">${l.qty}</span><button type="button" data-step="1" data-k="${esc(l.k)}" aria-label="One more">+</button></div>
    </div>
    <div class="l-end"><b>${inr(l.total)}</b>${l.qty > 1 ? `<small>${inr(l.unit)} each</small>` : ""}<button type="button" class="l-rm" data-rm="${esc(l.k)}">Remove</button></div>
  </li>`;
}

let tt = 0;
export function toast(html, withCart) {
  const t = $(".toast"); if (!t) return;
  t.innerHTML = `<span>${html}</span>${withCart ? `<button type="button" data-open-cart>View ${esc(BRAND.bag || "bag")}</button>` : ""}`;
  t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3200);
  $$("[data-cart-count]").forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
}

// reveal on scroll
export function reveals() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach((el) => io.observe(el));
  // second product views are photographed after the page settles, a few at a time
  const todo = $$("img[data-alt]");
  const step = () => { const el = todo.shift(); if (!el) return; const p = byId(el.dataset.alt); if (p) el.src = img(p, 1, 640); el.removeAttribute("data-alt"); setTimeout(step, 30); };
  if (todo.length) setTimeout(step, 600);
}
