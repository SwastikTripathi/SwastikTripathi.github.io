// Shared chrome for every page: header, footer, demo label, reveal-on-scroll.
import { BRAND } from "./data.js";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export const LOGO = `<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M20 8c3.5 4.2 6 7.6 6 11.4A6 6 0 0 1 20 26a6 6 0 0 1-6-6.6C14 16 16.3 12.2 20 8Z" fill="var(--acc)"/><path d="M20 15.5c1.6 2 2.6 3.4 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.6 1-3 2.6-5Z" fill="#f2c14e"/><path d="M11 31h18" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`;

export function chrome(page) {
  const links = [["index.html", "Courses", "home"], ["menu.html", "Menu", "menu"], ["story.html", "Our story", "story"]];
  const head = document.createElement("header");
  head.className = "top";
  head.innerHTML = `
    <a class="mark" href="index.html" aria-label="${esc(BRAND.name)}, home">${LOGO}<span class="mark-n">Koyla <em>&amp;</em> Kesar</span></a>
    <p class="top-mid" aria-hidden="true">Modern Indian <i></i> ${esc(BRAND.area)} <i></i> Since 2021</p>
    <nav class="nav" aria-label="Site">
      ${links.map(([u, t, k]) => `<a href="${u}"${k === page ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
      <a class="nav-cta" href="reserve.html"${page === "reserve" ? ' aria-current="page"' : ""}>Book a table</a>
    </nav>`;
  document.body.prepend(head);
  const skip = document.createElement("a"); skip.className = "skip"; skip.href = "#main"; skip.textContent = "Skip to content";
  document.body.prepend(skip);

  const foot = document.createElement("footer");
  foot.className = "foot";
  foot.innerHTML = `
    <div class="f-brand"><a class="mark" href="index.html" aria-label="Home">${LOGO}<span class="mark-n">Koyla <em>&amp;</em> Kesar</span></a>
      <p>Charcoal, saffron and seven courses in a converted bungalow off 12th Main. A modern Indian kitchen, run by the people who cook in it.</p></div>
    <div class="f-col"><h3>Hours</h3><ul>${BRAND.hours.map(([a, b, c]) => `<li><b>${a}</b> ${b}<br><span>${c}</span></li>`).join("")}</ul></div>
    <div class="f-col"><h3>Find us</h3><ul><li>${esc(BRAND.area)}</li><li>${esc(BRAND.phone)}</li><li>${esc(BRAND.email)}</li></ul></div>
    <div class="f-col"><h3>Visit</h3><ul><li><a href="menu.html">Menu and prices</a></li><li><a href="reserve.html">Reservations</a></li><li><a href="reserve.html#private">Private dining</a></li><li><a href="story.html">The chef's story</a></li></ul></div>
    <p class="f-legal">Koyla &amp; Kesar is an invented restaurant. This is a demo website: prices, people and places are placeholders, and no form sends anything.</p>`;
  document.body.append(foot);

  const tag = document.createElement("a");
  tag.className = "demo-tag"; tag.href = "../index.html"; tag.textContent = "Demo site by Swastik Tripathi";
  document.body.append(tag);

  const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // reveal blocks as they enter
  const io = "IntersectionObserver" in window && !reduced ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".rv").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
}

export function revealLater(root) {
  $$(".rv", root).forEach((el) => el.classList.add("in"));
}
