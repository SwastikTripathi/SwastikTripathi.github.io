import { DEMOS, GROUPS, TRAILER, PROOF, OSS, AFTER_HERO } from "./data.js";
import { PLANS, CUSTOM, CARE, PLANS_INTRO, LEAKS_INTRO, LEAKS, AUDIT, FAQ, FOR_YOU, EMAIL, LINKS, PLAN_PICKS, BIZ_TYPES, bizFor } from "./offer.js";
import { mountBeforeAfter } from "./ba.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = root.classList.contains("reduced");
const low = root.classList.contains("low");
const plain = root.classList.contains("plain");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const ARROW = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';
const planById = Object.fromEntries([...PLANS, CUSTOM].map((p) => [p.id, p]));
const firstOf = (g) => DEMOS.find((d) => d.group === g);
const demoBySlug = Object.fromEntries(DEMOS.map((d) => [d.slug, d]));
const fakeUrl = (d) => d.brand.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "") + ".in";
const go = (id) => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); };

// ------------------------------------------------------------ currency (same rule as his site: India -> INR, else USD)
let cur = null;
try { cur = localStorage.getItem("cur"); } catch (e) { /* private mode */ }
if (cur !== "inr" && cur !== "usd") {
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* ignore */ }
  const langs = navigator.languages || [navigator.language || ""];
  cur = /^Asia\/(Kolkata|Calcutta)$/.test(tz) || langs.some((l) => /-IN$/i.test(l || "")) ? "inr" : "usd";
}
function applyCur() {
  $$("[data-inr]").forEach((e) => { const v = e.dataset[cur]; if (v) e.textContent = v; });
  $$(".cur button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === cur)));
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".cur button"); if (!b) return;
  cur = b.dataset.c; try { localStorage.setItem("cur", cur); } catch (_) { /* ignore */ }
  applyCur(); hint();
});
const money = (inr, usd) => `<b data-inr="${esc(inr)}" data-usd="${esc(usd)}">${esc(inr)}</b>`;
const amt = (inr, usd) => `<span data-inr="${esc(inr)}" data-usd="${esc(usd)}">${esc(inr)}</span>`;

// ------------------------------------------------------------ hero: a live product composition that settles in once
{
  const d = demoBySlug["skin-clinic"] || DEMOS[0];
  $("#compImg").src = d.thumb; $("#compImg").alt = `${d.brand}, a concept site`;
  $("#compUrl").textContent = fakeUrl(d); $("#compBrand").textContent = d.brand;
  $$(".bars").forEach((el) => {
    const v = el.dataset.v.split(",").map(Number), m = Math.max(...v);
    el.innerHTML = v.map((x, i) => `<b style="--h:${Math.round((x / m) * 100)}%;--i:${i}"></b>`).join("");
  });
  const LINES = [["me", "Hi, is Saturday free for a cleaning?"], ["bt", "Yes. Saturday has 11:00 am or 4:30 pm."], ["me", "11 please"], ["bt", "Booked for Sat 11:00 am. I'll remind you on Friday evening."]];
  const chat = $("#chat");
  const bubble = ([who, text]) => `<div class="bub ${who}">${esc(text)}</div>`;
  if (reduced || plain) { chat.innerHTML = LINES.map(bubble).join(""); root.classList.add("comp-in"); }
  else {
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("comp-in")));
    let k = 0;
    const next = () => {
      if (k >= LINES.length) return;
      const [who, text] = LINES[k++];
      const el = document.createElement("div"); el.className = `bub ${who}`; chat.appendChild(el);
      if (who === "me") { el.textContent = text; setTimeout(next, 700); return; }
      el.innerHTML = '<i class="typing"><b></b><b></b><b></b></i>';
      setTimeout(() => { el.textContent = text; setTimeout(next, 800); }, 900);
    };
    setTimeout(next, 1100);
  }
}

// ------------------------------------------------------------ plans at a glance (prices within the first two screens)
const GLANCE = [["website", ""], ["whatsapp", "from"], ["shop", ""]];
$("#glance").innerHTML = GLANCE.map(([id, pre]) => {
  const p = planById[id];
  const r = p.monthly ? `${esc(p.ready)} · then ${amt(p.monthly.inr, p.monthly.usd)}` : esc(p.ready);
  return `<li><a href="#plans" data-plan="${id}"><span class="n">${esc(p.name)}</span><span class="p">${pre ? `<small>${pre}</small>` : ""}${amt(p.inr, p.usd)}</span><span class="r">${r}</span></a></li>`;
}).join("") + `<li><a href="#plans" data-plan="care"><span class="n">${CARE.name}</span><span class="p"><small>from</small>${amt(CARE.inr.replace(" a month", ""), CARE.usd.replace(" a month", ""))}<small> a month</small></span><span class="r">${esc(CARE.what)}</span></a></li>`;

// ------------------------------------------------------------ leaks picker
$("#leaksIntro").textContent = LEAKS_INTRO;
$("#picker").innerHTML = LEAKS.map((k, i) => `<button type="button" data-k="${k.k}" aria-pressed="${i === 0}">${esc(k.label)}</button>`).join("");
let leakNow = LEAKS[0];
function showLeak(k, first) {
  leakNow = k;
  $$("#picker button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k.k)));
  const list = $("#leakList"), fix = $("#fix");
  list.innerHTML = k.l.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#fixPkg").textContent = k.p;
  const fn = $("#fixNum"), ft = $("#fixTime");
  fn.dataset.inr = k.n[0]; fn.dataset.usd = k.n[1]; ft.dataset.inr = k.t[0]; ft.dataset.usd = k.t[1];
  applyCur();
  const d = (k.k === "salon" && DEMOS.find((x) => /salon|spa/i.test(x.type))) || (k.k === "clinic" && demoBySlug["dental-clinic"]) || (k.k === "estate" && demoBySlug["interior-studio"]) || firstOf(k.group) || DEMOS[0];
  const pic = $("#leakPic");
  const swap = () => { $("#leakImg").src = d.thumb; $("#leakImg").alt = `${d.brand}, a concept site for a ${d.type.toLowerCase()}`; $("#leakUrl").textContent = fakeUrl(d); $("#leakCap").innerHTML = `<span class="label">Concept site</span> ${esc(d.brand)} · ${esc(d.type)}. <a class="link" href="${d.href}">Open it</a>`; pic.classList.remove("swapping"); };
  if (first || reduced) swap(); else { pic.classList.add("swapping"); setTimeout(swap, 200); }
  if (!first && !reduced) [list, fix].forEach((el) => { el.classList.remove("swap-in"); void el.offsetWidth; el.classList.add("swap-in"); });
}
$("#picker").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showLeak(LEAKS.find((k) => k.k === b.dataset.k)); });
$("#fixPick").addEventListener("click", () => preset({ plan: leakNow.plan, type: leakNow.k }));
showLeak(LEAKS[0], true);

// ------------------------------------------------------------ before / after: two live heroes (see ba.js)
{
  const box = $("#ba"), handle = $("#baHandle");
  mountBeforeAfter(box, AFTER_HERO);
  let x = 50, dragging = false;
  const set = (v) => { x = Math.max(2, Math.min(98, v)); box.style.setProperty("--x", x + "%"); handle.setAttribute("aria-valuenow", String(Math.round(x))); };
  const at = (e) => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest(".ba-handle")) return; dragging = true; try { box.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } at(e); });
  box.addEventListener("pointermove", (e) => { if (dragging) at(e); });
  const end = () => { dragging = false; };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  handle.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { set(x - 5); e.preventDefault(); } if (e.key === "ArrowRight") { set(x + 5); e.preventDefault(); } });
  if (!reduced) new IntersectionObserver((es, o) => es.forEach((en) => { if (en.isIntersecting) { box.classList.add("hint"); o.disconnect(); } }), { threshold: 0.6 }).observe(box);
}

// ------------------------------------------------------------ plans: accordion (adapted from image-accordion/), each with "Built like this"
$("#plansIntro").textContent = PLANS_INTRO;
function builtLike(planId) {
  const pick = [];
  const add = (d) => { if (d && !pick.includes(d) && pick.length < 3) pick.push(d); };
  (PLAN_PICKS[planId] || []).forEach((s) => add(demoBySlug[s]));
  DEMOS.filter((d) => d.plans && d.plans[0] === planId).forEach(add); // best fits first
  DEMOS.filter((d) => d.plans && d.plans.includes(planId)).forEach(add);
  return pick;
}
const builtRow = (planId) => {
  const ds = builtLike(planId); if (!ds.length) return "";
  return `<div class="built"><p class="built-h">Built like this:</p><ul class="built-row">${ds.map((d) => `
    <li class="mini">
      <a class="mini-shot" href="${d.href}" aria-label="Open ${esc(d.brand)}, a concept site"><img src="${d.thumb}" alt="" loading="lazy" width="960" height="600"></a>
      <div class="mini-b"><span class="label">Concept site</span><a class="mini-t" href="${d.href}">${esc(d.brand)}</a><span class="mini-ty">${esc(d.type)}</span><button type="button" class="mini-get" data-get="${d.slug}" data-plan="${planId}">Get one like this</button></div>
    </li>`).join("")}</ul></div>`;
};
const ALL = [...PLANS, CUSTOM];
$("#acc").innerHTML = ALL.map((p, i) => {
  const custom = p.id === "custom";
  return `<li class="plate${i === 0 ? " open" : ""}${custom ? " custom" : ""}" data-plan="${p.id}">
    <button type="button" class="plate-btn" aria-expanded="${i === 0}" aria-controls="pb-${p.id}"><span class="pl-n">${pad(i + 1)}</span><span class="pl-p">${custom ? "Quote" : amt(p.inr, p.usd)}</span><span class="pl-r">${esc(custom ? "After a free call" : p.ready)}</span><span class="pl-v">${esc(custom ? "Something else" : p.name)}</span></button>
    <div class="pb" id="pb-${p.id}">
      <div class="pb-l">
        <p class="pl-n">${pad(i + 1)} / ${pad(ALL.length)}</p>
        <h3>${esc(p.name)}</h3>
        <p class="who2">${esc(p.who)}</p>
        <ul>${p.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="cost">
          ${custom ? `<p class="cost-row"><b class="q">${esc(p.price)}</b></p>` : `<p class="cost-row"><span class="k">One-time, from</span>${money(p.inr, p.usd)}<span class="w">to build it</span></p>
          ${p.monthly ? `<p class="cost-row m"><span class="k">${p.monthly.k}</span>${money(p.monthly.inr, p.monthly.usd)}<span class="w">hosting, updates and support</span></p>` : ""}
          <p class="ready">${esc(p.ready)}</p>`}
          <button type="button" class="btn inv" data-choose="${p.id}">${custom ? "Tell me what you need" : "Choose this plan"} ${ARROW}</button>
        </div>
      </div>
      <div class="pb-r">${custom ? `<div class="custom-note"><p>Dashboards, booking systems, staff apps, WhatsApp and payment automations: if it would bring you customers or save you hours, describe it and I'll scope it with you on a free call.</p></div>` : builtRow(p.id)}</div>
    </div>
  </li>`;
}).join("");
function openPlate(id) {
  $$(".plate").forEach((pl) => { const on = pl.dataset.plan === id; pl.classList.toggle("open", on); pl.querySelector(".plate-btn").setAttribute("aria-expanded", String(on)); });
}
$("#acc").addEventListener("click", (e) => {
  const g = e.target.closest("[data-get]"); if (g) return getOne(g.dataset.get, g.dataset.plan);
  const c = e.target.closest("[data-choose]"); if (c) return preset({ plan: c.dataset.choose });
  const b = e.target.closest(".plate-btn"); if (b) openPlate(b.closest(".plate").dataset.plan);
});
$("#acc").addEventListener("mouseover", (e) => { if (!matchMedia("(hover:hover) and (min-width:861px)").matches) return; const b = e.target.closest(".plate-btn"); if (b) openPlate(b.closest(".plate").dataset.plan); });
$("#care").innerHTML = `<div><h3>${CARE.name}, optional</h3><p class="cp">${amt(CARE.inr.replace(" a month", ""), CARE.usd.replace(" a month", ""))}<small>a month</small></p><p class="cw">From this price: ${CARE.what}.</p></div><ul>${CARE.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><button type="button" class="btn ghost" data-care>Add the care plan</button>`;
$("#care").addEventListener("click", (e) => { if (e.target.closest("[data-care]")) preset({ plan: "care" }); });
$("#glance").addEventListener("click", (e) => { const a = e.target.closest("[data-plan]"); if (a && a.dataset.plan !== "care") openPlate(a.dataset.plan); });

// ------------------------------------------------------------ reel: lazy, muted autoplay in view, sound toggle
{
  const v = $("#reelVid"), box = $("#reelBox"), portrait = () => matchMedia("(max-width:600px) and (orientation:portrait)").matches;
  box.style.backgroundImage = `url(${portrait() ? TRAILER.posterPortrait : TRAILER.poster})`;
  v.poster = portrait() ? TRAILER.posterPortrait : TRAILER.poster;
  const load = () => { if (!v.src) v.src = portrait() ? TRAILER.srcPortrait : TRAILER.src; };
  const playBtn = $("#reelPlay"), snd = $("#reelSound");
  const sync = () => { playBtn.textContent = v.paused ? "Play" : "Pause"; snd.textContent = v.muted ? "Sound off" : "Sound on"; snd.setAttribute("aria-pressed", String(!v.muted)); };
  playBtn.addEventListener("click", () => { load(); if (v.paused) v.play().catch(() => {}); else v.pause(); });
  snd.addEventListener("click", () => { load(); v.muted = !v.muted; if (v.paused) v.play().catch(() => {}); sync(); });
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting && en.intersectionRatio > 0.5) { if (!reduced && !low) { load(); v.play().catch(() => {}); } }
    else if (!v.paused) v.pause();
  }), { threshold: [0, 0.5] }).observe(box);
  sync();
}

// ------------------------------------------------------------ proof we ship: real product screenshots copied by tools/build.py
const META = { cicada: ["Founder", "Web"], lightstick: ["Designed and built", "Web"], split: ["Designed and built", "Android, iOS web app"], jarvis: ["Designed and built", "iPhone, Mac, WhatsApp"], "search-base": ["Designed and built", "Mac, automation"], wmm: ["Designed and built", "iPhone"] };
$("#cases").innerHTML = PROOF.map((p) => `
  <article class="case" style="--acc:${p.color}">
    <div class="case-h">
      <h3>${esc(p.title)}</h3>
      <p class="pitch">${esc(p.tagline)}</p>
      <dl class="case-meta"><dt>Role</dt><dd>${esc((META[p.id] || [])[0] || "Builder")}</dd><dt>Platform</dt><dd>${esc((META[p.id] || [])[1] || "")}</dd><dt>Built with</dt><dd>${esc(p.stack.join(", "))}</dd>${p.url ? `<dt>Live</dt><dd><a href="${p.url}" target="_blank" rel="noopener">${esc(host(p.url))}</a></dd>` : `<dt>Live</dt><dd>Private build, in daily use</dd>`}</dl>
    </div>
    <div class="case-body">
      <figure class="shot"><img src="assets/proof/${p.id}.jpg" alt="${esc(p.title)}: ${esc(p.tagline)}" loading="lazy" width="1600" height="1040"></figure>
      <div class="case-cols">
        <div><h4>What I built</h4><p>${esc(p.blurb)}</p></div>
        <div class="you"><h4>What it means for you</h4><p>${esc(FOR_YOU[p.id] || "")}</p></div>
      </div>
    </div>
  </article>`).join("");
if (OSS) {
  const f = OSS.feature;
  const tiles = f.slice(0, 7).map((r, k) => `<a class="tile ${["t2", "t2", "t3", "t3", "t4", "t4", "t4"][k]}" href="https://github.com/${r.repo}/pulls?q=is%3Apr+author%3ASwastikTripathi+is%3Amerged" target="_blank" rel="noopener"><span class="n">${r.merged}</span><span class="r">${esc(r.repo.split("/")[1])}<span>merged</span></span></a>`).join("");
  $("#oss").innerHTML = `<div class="oss-head"><h3>and looooots of open source contributions</h3><p>Merged pull requests in tools that developers use every day. Every one was reviewed and accepted by the project's own maintainers.</p></div>
    <div class="wall"><a class="tile t1" href="https://github.com/SwastikTripathi" target="_blank" rel="noopener"><span class="n">${OSS.merged}</span><span class="r">merged pull requests<span>across ${OSS.repos} open-source projects</span></span></a>${tiles}</div>`;
}

// ------------------------------------------------------------ audit, steps, faq
$("#auditTag").textContent = AUDIT.tag;
$("#auditH").textContent = AUDIT.h;
$("#auditIntro").textContent = AUDIT.intro;
$("#steps").innerHTML = AUDIT.steps.map(([b, p]) => `<li><b>${esc(b)}</b><p>${esc(p)}</p></li>`).join("");
$("#auditGo").addEventListener("click", () => setTimeout(() => { if (!$("#fMsg").value) $("#fMsg").value = "I'd like a free audit of my website."; }, 50));
$("#faqList").innerHTML = FAQ.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><div class="ans"><p>${esc(a)}</p></div></details>`).join("");

// ------------------------------------------------------------ contact form (local only: validates, confirms, sends nothing)
const form = $("#form");
$("#mail").textContent = EMAIL; $("#fDoneMail").textContent = EMAIL;
$("#links").innerHTML = LINKS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");
$("#copyMail").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = "Copied"; }
  catch (_) { const r = document.createRange(); r.selectNodeContents($("#mail")); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selected, press copy"; }
  setTimeout(() => (b.textContent = "Copy email"), 2200);
});
const chip = (name, v, l, sub = "") => `<label class="chip-o"><input type="radio" name="${name}" value="${v}"><span>${esc(l)}${sub ? `<small>${sub}</small>` : ""}</span></label>`;
$("#typeChips").innerHTML = BIZ_TYPES.map(([v, l]) => chip("type", v, l)).join("");
$("#planChips").innerHTML = [...PLANS.map((p) => chip("plan", p.id, p.name, `from ${amt(p.inr, p.usd)}`)), chip("plan", "custom", "Custom", "Quoted after a free call"), chip("plan", "care", "Care plan only", `from ${amt(CARE.inr, CARE.usd)}`), chip("plan", "", "Not sure yet", "Start with the audit")].join("");
$("#fDemo").innerHTML = `<option value="">None in particular</option>` + GROUPS.map((g) => { const ds = DEMOS.filter((d) => d.group === g); return ds.length ? `<optgroup label="${esc(g)}">${ds.map((d) => `<option value="${d.slug}">${esc(d.brand)} (${esc(d.type)})</option>`).join("")}</optgroup>` : ""; }).join("");
const planLabel = (id) => (id === "care" ? CARE : planById[id]);
const radio = (n) => { const el = form.querySelector(`input[name="${n}"]:checked`); return el ? el.value : ""; };
function hint() {
  const id = radio("plan"), p = planLabel(id), demo = demoBySlug[$("#fDemo").value];
  if (!p) { $("#fHint").textContent = demo ? `You liked ${demo.brand}. Pick a plan, or leave it to the audit.` : ""; return; }
  const price = id === "custom" ? "quoted after a free call" : id === "care" ? `from ${cur === "usd" ? CARE.usd : CARE.inr}` : `from ${cur === "usd" ? p.usd : p.inr}, ${p.ready.toLowerCase()}`;
  $("#fHint").textContent = demo ? `You liked ${demo.brand}. Suggested plan: ${p.name}, ${price}.` : `Selected: ${p.name}, ${price}.`;
}
const flash = (el) => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); };
function setRadio(name, v) { const el = form.querySelector(`input[name="${name}"][value="${v}"]`); if (el) { el.checked = true; flash(el.closest(".chip-o")); } }
function preset({ plan, type, demo }) {
  if (demo) { $("#fDemo").value = demo.slug; flash($("#fDemo").closest(".fl")); }
  if (type) { setRadio("type", type); showErr("type", ""); }
  if (plan != null) setRadio("plan", plan);
  hint();
  form.hidden = false; $("#fDone").hidden = true;
  if (innerWidth < 861) { const c = $(".fa-card"); scrollTo({ top: c.getBoundingClientRect().top + scrollY - 70, behavior: reduced ? "auto" : "smooth" }); }
  else go("contact");
  setTimeout(() => $("#fName").focus({ preventScroll: true }), reduced ? 0 : 900);
}
function getOne(slug, plan) { const d = demoBySlug[slug]; if (d) preset({ demo: d, type: bizFor(d), plan: plan || (d.plans && d.plans[0]) || "website" }); }
form.addEventListener("change", (e) => {
  if (e.target.name === "type") showErr("type", "");
  if (e.target.id === "fDemo" && !radio("plan")) { const d = demoBySlug[e.target.value]; if (d && d.plans) setRadio("plan", d.plans[0]); }
  if (e.target.name === "plan" || e.target.id === "fDemo") hint();
});
const okContact = (v) => { v = v.trim(); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || (v.replace(/[^0-9]/g, "").length >= 10 && /^[+0-9 ()-]+$/.test(v)); };
const RULES = {
  name: [() => $("#fName").value.trim().length >= 2, "Please add your name."],
  biz: [() => $("#fBiz").value.trim().length >= 2, "Please add your business name."],
  contact: [() => okContact($("#fContact").value), "Add an email, or a phone number with at least 10 digits."],
  type: [() => !!radio("type"), "Pick the closest kind of business."],
  msg: [() => $("#fMsg").value.trim().length >= 5, "A line about what you need helps me prepare."],
};
const FIELD = { name: "#fName", biz: "#fBiz", contact: "#fContact", msg: "#fMsg" };
const ERR = { name: "#eName", biz: "#eBiz", contact: "#eContact", type: "#eType", msg: "#eMsg" };
function showErr(k, msg) {
  $(ERR[k]).textContent = msg;
  const el = FIELD[k] ? $(FIELD[k]) : $("#fType");
  if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
}
const check = (k) => { const [ok, msg] = RULES[k]; const good = ok(); showErr(k, good ? "" : msg); return good; };
// phone numbers get a numeric keyboard once the first character is a digit or +
$("#fContact").addEventListener("input", (e) => { const v = e.target.value.trim(); e.target.inputMode = /^[+0-9]/.test(v) ? "tel" : "email"; });
Object.entries(FIELD).forEach(([k, sel]) => {
  $(sel).addEventListener("blur", () => { if ($(sel).value) check(k); });
  $(sel).addEventListener("input", () => { if ($(sel).getAttribute("aria-invalid")) check(k); });
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = Object.keys(RULES).filter((k) => !check(k));
  if (bad.length) { const k = bad[0]; (FIELD[k] ? $(FIELD[k]) : form.querySelector('input[name="type"]')).focus(); return; }
  const d = demoBySlug[$("#fDemo").value], id = radio("plan"), p = planLabel(id);
  const typeL = (BIZ_TYPES.find(([v]) => v === radio("type")) || [, ""])[1];
  const rows = [["Name", $("#fName").value], ["Business", $("#fBiz").value], ["Type", typeL], ["Plan", p ? (id === "custom" ? "Custom, quoted after a free call" : p.name) : "Not sure yet, audit first"], ["Concept site", d ? d.brand : "None in particular"], ["Contact", $("#fContact").value], ["Message", $("#fMsg").value]];
  $("#fDoneH").textContent = `Thank you, ${$("#fName").value.trim().split(" ")[0]}. Your request is ready.`;
  $("#fDoneList").innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(String(v).trim())}</dd>`).join("");
  form.hidden = true; $("#fDone").hidden = false; $("#fDone").focus();
});
$("#fAgain").addEventListener("click", () => { $("#fDone").hidden = true; form.hidden = false; $("#fName").focus(); });

// ------------------------------------------------------------ chrome: top bar, reveals, plain toggle
{
  const hero = $(".hero"), bar = $("#topbar");
  new IntersectionObserver(([en]) => bar.classList.toggle("on", !en.isIntersecting), { threshold: 0.05 }).observe(hero);
  const links = $$(".topbar nav a");
  ["leaks", "plans", "proof", "faq"].forEach((id) => {
    new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + id)); }), { rootMargin: "-45% 0px -50% 0px" }).observe(document.getElementById(id));
  });
  const rio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv").forEach((el) => rio.observe(el));
  const t = $("#plainToggle");
  t.textContent = plain ? "Turn the motion back on" : "Plain view: no motion";
  t.addEventListener("click", () => { try { localStorage.setItem("studio-plain", plain ? "0" : "1"); } catch (_) { /* ignore */ } location.search = plain ? "" : "?plain"; });
}
applyCur();
window.__studio = { getOne, preset };
