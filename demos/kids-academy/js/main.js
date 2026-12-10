import * as A from "./panels.js";
import { Ink, figure } from "./ink.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const pad = (n) => String(n).padStart(2, "0");

// ---------------------------------------------------------------- the academy (invented)
const PROGRAMS = {
  little: { name: "Little Tinkerers", ages: [5, 7], acc: "#e8b04a", tag: "Blocks, floor robots and stories that teach a computer to listen.",
    blurb: "Screen-light and hands-on. Children sort, stack, pattern and sequence, then program a floor robot with arrow cards. The thinking behind code, before any code.",
    learn: ["Sequencing", "Patterns", "Floor robots", "Early logic", "Storytelling"], len: "60 to 90 min, twice a week", size: 8,
    slots: [["Tue and Thu", "4:00 to 5:00 pm"], ["Sat", "10:00 to 11:30 am"]], fee: [["Monthly", 3200], ["Per term, 3 months", 8900]], note: "All materials included." },
  junior: { name: "Junior Coders", ages: [8, 10], acc: "#d63f2a", tag: "Block code to real games, then a first taste of Python.",
    blurb: "Kids build games, animations and quizzes in block code, publish one project every month and finish the year writing their first lines of Python.",
    learn: ["Block coding", "Game design", "Loops and events", "Debugging", "Intro to Python"], len: "75 to 90 min, twice a week", size: 8,
    slots: [["Mon and Wed", "4:30 to 5:45 pm"], ["Sat", "12:00 to 1:30 pm"]], fee: [["Monthly", 3800], ["Per term, 3 months", 10500]], note: "Laptops provided in class." },
  robotics: { name: "Robotics Lab", ages: [11, 14], acc: "#1b2230", tag: "Microcontrollers, sensors and robots that make their own decisions.",
    blurb: "Real electronics on a starter kit: circuits, motors and sensors, programmed in Python. Line followers in term one, obstacle robots in term two, a free build for demo day.",
    learn: ["Circuits", "Sensors", "Motors", "Python", "Soldering, supervised"], len: "90 min twice a week, or Sunday 3 hours", size: 8,
    slots: [["Tue and Thu", "5:30 to 7:00 pm"], ["Sun", "10:00 am to 1:00 pm"]], fee: [["Monthly", 4600], ["Per term, 3 months", 12900], ["Robot kit, one time, theirs to keep", 3500]], note: "Safety goggles and supervised tools only." },
  maker: { name: "Sunday Maker Club", ages: [7, 14], acc: "#6a8f5b", tag: "Three open hours of building: cardboard, 3D printing, wood and wires.",
    blurb: "Mixed ages, one big project a month: a marble run, a cardboard arcade, a bird feeder with a sensor. Siblings welcome together.",
    learn: ["Design thinking", "3D printing", "Woodwork basics", "Teamwork", "Show and tell"], len: "3 hours, Sundays", size: 12,
    slots: [["Sun", "3:00 to 6:00 pm"]], fee: [["One session", 1200], ["Four sessions", 4200]], note: "Drop in once, or come every week." },
};
const CREW = [
  { n: "Anjali", r: "Founder · Robotics", l: "Ten years designing circuit boards before she opened the lab in 2019. Still solders every demo-day robot that refuses to work.", v: { kid: "bun", specs: true } },
  { n: "Rohit", r: "Junior Coders", l: "Game developer who teaches kids to make games instead of only playing them. Keeps a jar of debugging stickers.", v: { kid: "cap" } },
  { n: "Sana", r: "Little Tinkerers", l: "Montessori trained. Can turn any cardboard box into a lesson about sequencing.", v: { kid: "bunches" } },
  { n: "Joseph", r: "Sunday Maker Club", l: "Carpenter's son, mechanical engineer, runs the 3D printers and the glue guns.", v: {} },
];
const FAQ = [
  ["Does my child need a laptop?", "No. Laptops and kits are in the lab. Robotics students take their kit home at the end of the year."],
  ["What if they miss a class?", "Book a make-up slot in any batch of the same program that week. No charge."],
  ["Is the robotics work safe?", "Low-voltage kits only, goggles on, and soldering only with a teacher at the table."],
  ["Can we switch programs?", "Yes, any time. Many kids move up a level mid-year once they are ready."],
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ---------------------------------------------------------------- the script
const CHAPTERS = [
  { id: "meet", n: "", title: "Meet Mira", years: "One student, six years",
    items: [
      { art: () => A.powers(["Curiosity", "Logic", "Building", "Patience", "Teamwork"]), size: "n", alt: "Mira, a small ink silhouette with two bunches of hair and a red scarf, with five abilities labelled around her.",
        caps: [["tl", "Meet Mira. Six years old, takes everything apart."]] },
      { text: "learn" },
    ] },
  { id: "ch1", n: "I", title: "Block by block", years: "Ages 5 to 7",
    items: [
      { art: A.tower, size: "n", alt: "Mira points proudly at a wobbly tower of letter blocks shaped like a rocket. Her speech balloon says it goes to Mars.",
        caps: [["tl", "Age six. Everything is a rocket."], ["br", "A rocket is also a lesson in balance."]] },
      { prog: "little" },
      { art: A.floorbot, size: "w", alt: "A little dome robot on a floor mat follows a red arrow path home while Mira holds up arrow cards and shouts forward, forward, turn left.",
        caps: [["tl", "Then she learns to give instructions."], ["br", "Three arrow cards. Her first program."]] },
    ] },
  { id: "ch2", n: "II", title: "First code", years: "Ages 8 to 10",
    items: [
      { art: A.laptop, size: "w", alt: "Mira at a laptop; behind her a big screen shows stacked code blocks and a red ball moving. She says: it actually moves.",
        caps: [["tl", "Age eight. Block code on a real laptop."], ["br", "Every class ends with something that moves."]] },
      { art: A.game, size: "n", alt: "A handheld game screen: a mango jumps over an auto-rickshaw, score 42, level 3, Mango Jump.",
        caps: [["br", "Her first game: a mango that jumps auto-rickshaws."]] },
      { prog: "junior" },
    ] },
  { id: "ch3", n: "III", title: "Robots that move", years: "Ages 11 to 14",
    items: [
      { art: A.bench, size: "w", alt: "At a workbench Mira, in goggles, holds wires over a robot car while her teacher points and says check the wires, then check again.",
        caps: [["tl", "Twelve. Goggles on, soldering supervised."], ["br", "Real parts. And the kit is hers to keep."]] },
      { prog: "robotics" },
      { art: A.track, size: "n", alt: "Top view of a black line loop track with a red robot car following it, lap time 41 seconds.",
        caps: [["tl", "Her line follower laps the track in 41 seconds."]] },
    ] },
  { id: "ch4", n: "IV", title: "Demo day", years: "Every term",
    items: [
      { art: A.demoDay, size: "w", alt: "On a stage under bunting and a Demo Day sign, Mira waves beside her robot while a crowd of parents claps.",
        caps: [["tl", "Every term ends on a stage."], ["br", "Parents come for the robots and stay for the questions."]] },
      { art: A.nextBuild, size: "n", alt: "Under a pinned certificate that says Certified Young Engineer, Mira points up and asks: what do we build next?",
        caps: [["tl", "And then, always, the next build."]] },
      { prog: "maker" },
    ] },
  { id: "ch5", n: "V", title: "Your turn", years: "A free trial class",
    items: [
      { art: A.door, size: "w", alt: "The Tinkerpot shopfront with its door open and a free trial sign. A parent and a small child walk up while Mira, now a mentor, waves them in.",
        caps: [["tl", "Mira mentors the little ones now."], ["br", "The door is open every Saturday."]] },
      { text: "schedule" },
      { text: "crew" },
      { text: "book" },
      { text: "faq" },
      { text: "visit" },
    ] },
];

// ---------------------------------------------------------------- markup
let panelNo = 0;
const ageLabel = (p) => `Ages ${p.ages[0]} to ${p.ages[1]}`;

function progCard(id) {
  const p = PROGRAMS[id];
  return `<article class="file prog" id="p-${id}" style="--acc:${p.acc}" aria-labelledby="t-${id}">
    <p class="f-top"><span>Program · ${ageLabel(p)}</span><span>Max ${p.size} a batch</span></p>
    <h3 id="t-${id}">${esc(p.name)}</h3>
    <p class="f-role">${esc(p.len)}</p>
    <div class="f-body">
      <p class="f-tag">${esc(p.tag)}</p>
      <p class="f-blurb">${esc(p.blurb)}</p>
      <ul class="chips" aria-label="What they learn">${p.learn.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <dl class="facts">
        <div><dt>When</dt><dd>${p.slots.map(([d, t]) => `<span>${d} · ${t}</span>`).join("")}</dd></div>
        <div><dt>Fees</dt><dd>${p.fee.map(([l, n]) => `<span><b>${inr(n)}</b> ${esc(l.toLowerCase())}</span>`).join("")}</dd></div>
      </dl>
      <p class="f-note">${esc(p.note)} Sibling discount 10%.</p>
      <a class="visit" href="#book" data-prog="${id}">Book a free trial <span aria-hidden="true">→</span></a>
    </div>
  </article>`;
}

function portrait(i) {
  const c = CREW[i], k = new Ink(200, 200, 300 + i * 17);
  k.ellipse(100, 100, 92, 92, { w: 2, fill: "paper" });
  k.hatch(Array.from({ length: 30 }, (_, q) => [100 + Math.cos((q / 30) * Math.PI * 2) * 88, 100 + Math.sin((q / 30) * Math.PI * 2) * 88]), -0.8, 9, { op: 0.35 });
  figure(k, 100, 440, 2.3, "stand", { scarf: i === 0, wind: 0.5, ...c.v });
  return `<span class="crew-p static">${k.svg()}</span>`;
}

function textBlock(kind) {
  if (kind === "learn") return `<article class="file sheet" aria-labelledby="t-learn">
    <p class="f-top"><span>What every child takes home</span><span>05</span></p>
    <h3 id="t-learn">Five things, at every age</h3>
    <ol class="powers">${[["Curiosity", "Asking why it works, then opening it up to check."], ["Logic", "Breaking a big problem into small, ordered steps."], ["Building", "Turning an idea into something that runs, rolls or lights up."], ["Patience", "Debugging without tears. Mostly."], ["Teamwork", "Building with a partner and presenting on demo day."]].map(([k, v], i) => `<li><b>${pad(i + 1)}</b><span><strong>${k}</strong>${v}</span></li>`).join("")}</ol>
    <p class="f-blurb muted">Mira is an invented student, drawn from the journeys of many real ones. The programs, timings and fees are on the pages that follow.</p>
  </article>`;
  if (kind === "schedule") {
    const cells = DAYS.map((d) => {
      const items = [];
      Object.entries(PROGRAMS).forEach(([id, p]) => p.slots.forEach(([days, t]) => { if (days.split(" and ").includes(d)) items.push(`<li style="--acc:${p.acc}"><b>${esc(p.name)}</b><span>${t}</span></li>`); }));
      return `<div class="day"><h4>${d}</h4>${items.length ? `<ul>${items.join("")}</ul>` : `<p class="off">Lab closed</p>`}</div>`;
    }).join("");
    return `<article class="file wide sched" id="schedule" aria-labelledby="t-sch">
      <p class="f-top"><span>Weekly timetable</span><span>Jan to Mar 2027 term</span></p>
      <h3 id="t-sch">The week at the lab</h3>
      <div class="week">${cells}</div>
      <p class="f-note">Free trial classes run in any of these slots. Saturdays fill first, so book early.</p>
    </article>`;
  }
  if (kind === "crew") return `<article class="file wide crew" id="crew" aria-labelledby="t-crew">
    <p class="f-top"><span>The teachers</span><span>Four of us</span></p>
    <h3 id="t-crew">The crew</h3>
    <ul class="crew-l">${CREW.map((c, i) => `<li>${portrait(i)}<span><strong>${esc(c.n)}</strong><em>${esc(c.r)}</em>${esc(c.l)}</span></li>`).join("")}</ul>
  </article>`;
  if (kind === "faq") return `<article class="file faqc" id="faq" aria-labelledby="t-faq">
    <p class="f-top"><span>Parents ask</span><span>04</span></p>
    <h3 id="t-faq">Questions</h3>
    <div class="faq">${FAQ.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  </article>`;
  if (kind === "visit") return `<article class="file letters" id="visit" aria-labelledby="t-vis">
    <p class="f-top"><span>Visit the lab</span><span>HSR Layout</span></p>
    <h3 id="t-vis">Come say hello</h3>
    <p class="status"><i aria-hidden="true"></i>Free trial classes every Saturday. January batches filling now.</p>
    <a class="mail" href="mailto:hello@tinkerpot.example">hello@tinkerpot.example</a>
    <ul class="rows">
      <li><span><span>Where</span><em>Sector 2, HSR Layout, Bengaluru</em></span></li>
      <li><span><span>Call</span><em>+91 98XXX XXXXX</em></span></li>
      <li><span><span>Weekdays</span><em>3:30 to 8:00 pm</em></span></li>
      <li><span><span>Weekends</span><em>9:30 am to 7:00 pm</em></span></li>
    </ul>
  </article>`;
  if (kind === "book") return `<article class="file wide book" id="book" aria-labelledby="t-book">
    <p class="f-top"><span>Free trial class</span><span>No payment, no obligation</span></p>
    <h3 id="t-book">Book a free trial</h3>
    <p class="f-role">One class, a parent can sit in, and a five-minute chat after.</p>
    <form class="f-body trial" id="trial" novalidate>
      <div class="tg">
        <label><span>Child's first name</span><input name="child" autocomplete="off" required placeholder="Mira"></label>
        <label><span>Age</span><select name="age" required><option value="">Pick</option>${Array.from({ length: 10 }, (_, i) => `<option>${i + 5}</option>`).join("")}</select></label>
        <label class="w2"><span>Program</span><select name="prog" required><option value="">Choose a program</option>${Object.entries(PROGRAMS).map(([id, p]) => `<option value="${id}">${esc(p.name)} · ${ageLabel(p)}</option>`).join("")}</select></label>
        <fieldset class="w2 slots"><legend>Pick a slot</legend><div class="slot-list" id="slotList"><p class="hint">Choose a program to see its slots.</p></div></fieldset>
        <label><span>Parent's name</span><input name="parent" autocomplete="name" required></label>
        <label><span>Phone</span><input name="phone" inputmode="tel" autocomplete="tel" required placeholder="+91 98XXX XXXXX"></label>
      </div>
      <button class="visit go" type="submit">Book the trial <span aria-hidden="true">→</span></button>
      <p class="f-note">Demo form: nothing is sent anywhere. You will see a confirmation right here.</p>
      <div class="ticket" id="ticket" role="status" aria-live="polite"></div>
    </form>
  </article>`;
  return "";
}

function artPanel(it) {
  panelNo++;
  const k = it.art();
  const caps = (it.caps || []).map(([pos, t]) => `<p class="cap cap-${pos}">${esc(t)}</p>`).join("");
  return `<figure class="pnl ${it.size}" data-n="${panelNo}" style="--ar:${k.w}/${k.h};--r:${(k.h / k.w).toFixed(4)}">
    <div class="art" role="img" aria-label="${esc(it.alt)}">${k.svg()}</div>${caps}
  </figure>`;
}

function build() {
  let html = `
  <section class="cover" id="cover" aria-labelledby="name">
    <div class="cover-copy">
      <p class="issue"><span>Since 2019</span><span>HSR Layout, Bengaluru</span><span>Ages 5 to 14</span></p>
      <h1 id="name" class="mast"><span>Tinker</span><span>pot</span></h1>
      <p class="role">Coding · Robotics · Sunday Maker Club</p>
      <p class="headline">Kids here don't just use technology. They build it, break it and fix it.</p>
      <p class="intro">Tinkerpot is a small after-school lab run by Anjali, an electronics engineer who got tired of watching kids only swipe. Batches of eight, real tools, and a demo day every term where children show their parents what they made.</p>
      <p class="status"><i aria-hidden="true"></i>Free trial classes every Saturday. January batches are filling now.</p>
      <div class="cta"><a class="btn solid" href="#book">Book a free trial</a><a class="btn" href="#meet">Read Mira's story</a></div>
    </div>
    <figure class="pnl c cover-art" data-n="0" style="--ar:600/760">
      <div class="art" role="img" aria-label="Cover: a small girl with two bunches of hair and a red scarf stands on a tower of toy blocks under a huge moon, holding up a little robot that beeps, with gears and stars orbiting her.">${A.cover().svg({ span: 0.9 })}</div>
      <p class="cap cap-br">Issue 01 · Mira and the robot</p>
    </figure>
    <p class="scroll-hint" aria-hidden="true">Scroll, and the ink follows</p>
  </section>
  <nav class="ages" aria-label="Programs by age">
    ${Object.entries(PROGRAMS).map(([id, p]) => `<a href="#p-${id}" style="--acc:${p.acc}"><em>${ageLabel(p)}</em><b>${esc(p.name)}</b><span>from ${inr(p.fee[0][1])}${id === "maker" ? " a session" : " a month"}</span></a>`).join("")}
  </nav>`;
  CHAPTERS.forEach((ch) => {
    html += `<section class="chapter" id="${ch.id}" aria-labelledby="h-${ch.id}">
      <header class="ch-head">${ch.n ? `<span class="ch-n">Chapter ${ch.n}</span>` : `<span class="ch-n">Before chapter I</span>`}
        <h2 id="h-${ch.id}">${esc(ch.title)}</h2><span class="ch-y">${esc(ch.years)}</span></header>
      <div class="grid">`;
    ch.items.forEach((it) => {
      if (it.art) html += artPanel(it);
      else if (it.prog) html += progCard(it.prog);
      else html += textBlock(it.text);
    });
    html += `</div></section>`;
  });
  html += `<footer class="colophon"><p>Tinkerpot · Sector 2, HSR Layout, Bengaluru · +91 98XXX XXXXX. Every drawing on this page is inked live in your browser, one stroke at a time.</p><p>© 2027 Tinkerpot Learning</p></footer>`;
  $("#story").innerHTML = html;
  $("#pgt").textContent = pad(panelNo);
  const sub = { little: "p-little", junior: "p-junior", robotics: "p-robotics", maker: "p-maker" };
  $("#indexList").innerHTML = CHAPTERS.map((ch) => {
    const links = ch.items.filter((i) => i.prog || ["schedule", "crew", "faq", "book", "visit"].includes(i.text)).map((i) => i.prog ? `<li><a href="#${sub[i.prog]}">${esc(PROGRAMS[i.prog].name)}</a></li>` : `<li><a href="#${i.text}">${{ schedule: "Timetable", crew: "Teachers", faq: "Questions", book: "Book a trial", visit: "Visit" }[i.text]}</a></li>`).join("");
    return `<li><a href="#${ch.id}"><em>${ch.n || "·"}</em><span>${esc(ch.title)}</span><small>${esc(ch.years)}</small></a>${links ? `<ul>${links}</ul>` : ""}</li>`;
  }).join("");
}
build();

// ---------------------------------------------------------------- booking (local only)
const form = $("#trial"), slotList = $("#slotList"), ticket = $("#ticket");
function renderSlots(id) {
  const p = PROGRAMS[id];
  slotList.innerHTML = p ? p.slots.map(([d, t], i) => `<label class="chip"><input type="radio" name="slot" value="${d} · ${t}"${i === 0 ? " checked" : ""}><span>${d} · ${t}</span></label>`).join("") : `<p class="hint">Choose a program to see its slots.</p>`;
}
form.prog.addEventListener("change", () => renderSlots(form.prog.value));
form.age.addEventListener("change", () => {
  const a = +form.age.value; if (!a) return;
  const id = a <= 7 ? "little" : a <= 10 ? "junior" : "robotics";
  if (!form.prog.value || form.prog.value !== "maker") { form.prog.value = id; renderSlots(id); }
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const miss = [];
  [["child", "your child's name"], ["age", "an age"], ["prog", "a program"], ["parent", "your name"], ["phone", "a phone number"]].forEach(([k, l]) => {
    const bad = !d[k] || !String(d[k]).trim() || (k === "phone" && String(d[k]).replace(/\D/g, "").length < 6);
    form[k].toggleAttribute("aria-invalid", bad); if (bad) miss.push(l);
  });
  if (miss.length) { ticket.className = "ticket err"; ticket.textContent = `Almost there. Please add ${miss.join(", ")}.`; return; }
  const p = PROGRAMS[d.prog];
  ticket.className = "ticket on";
  ticket.innerHTML = `<span class="stamp">Booked!</span><b>Trial pass · TP-${String(Date.now()).slice(-4)}</b>
    <span>${esc(d.child.trim())}, age ${esc(d.age)} · ${esc(p.name)}</span><span>${esc(d.slot || p.slots[0].join(" · "))}</span>
    <small>Demo only: nothing was sent. On a real site, Anjali would call ${esc(d.parent.trim())} to confirm.</small>`;
  form.querySelector(".go").firstChild.textContent = "Booked ";
  ticket.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
});
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-prog]"); if (!a) return;
  form.prog.value = a.dataset.prog; renderSlots(a.dataset.prog);
});

// ---------------------------------------------------------------- ink engine
const panels = [...document.querySelectorAll(".pnl")].map((fig) => {
  const els = [...fig.querySelectorAll("[data-s]")].map((el) => ({
    el, s: +el.dataset.s, e: +el.dataset.e,
    k: el.classList.contains("ik") ? 0 : el.classList.contains("fl") ? 1 : 2,
    o: el.classList.contains("fl") ? +(el.style.getPropertyValue("--o") || 1) : 1, last: -1,
  }));
  return { fig, els, cur: 0, target: 0, n: +fig.dataset.n, caps: [...fig.querySelectorAll(".cap")], vis: false };
});
const cover = panels.find((p) => p.n === 0);

function paint(pn, p) {
  for (const it of pn.els) {
    let t = (p - it.s) / (it.e - it.s); t = t < 0 ? 0 : t > 1 ? 1 : t;
    if (it.k === 0) t = 1 - (1 - t) * (1 - t);
    const q = Math.round(t * 400) / 400;
    if (q === it.last) continue;
    it.last = q;
    if (it.k === 0) { it.el.style.strokeDashoffset = 1 - q; it.el.style.visibility = q > 0 ? "visible" : "hidden"; }
    else it.el.style.opacity = q * it.o;
  }
  pn.caps.forEach((c, i) => c.classList.toggle("on", p > (pn.caps.length > 1 ? (i === 0 ? 0.12 : 0.7) : 0.35)));
  pn.fig.classList.toggle("done", p >= 0.999);
}

const io = new IntersectionObserver((ents) => ents.forEach((e) => {
  const pn = panels.find((p) => p.fig === e.target); if (pn) pn.vis = e.isIntersecting;
}), { rootMargin: "20% 0px 20% 0px" });
panels.forEach((p) => io.observe(p.fig));

let coverStart = 0;
const mobile = () => innerWidth < 760;
function targets() {
  const vh = innerHeight;
  for (const pn of panels) {
    if (pn === cover || !pn.vis) continue;
    const r = pn.fig.getBoundingClientRect();
    const start = vh * 0.96, end = vh * (mobile() ? 0.55 : 0.52) - r.height * 0.5;
    let p = (start - r.top) / (start - end + 1);
    if (!mobile() && pn.fig.offsetLeft > pn.fig.parentElement.offsetWidth * 0.4 && !pn.fig.classList.contains("w")) p -= 0.08;
    pn.target = Math.min(1, Math.max(0, p));
  }
}

let last = performance.now(), running = true;
function frame(now) {
  if (!running) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  targets();
  if (cover) cover.target = Math.min(1, (now - coverStart) / 2800);
  for (const pn of panels) {
    if (!pn.vis && pn !== cover) continue;
    const prev = pn.cur;
    pn.cur += (pn.target - pn.cur) * (1 - Math.exp(-dt * 7));
    if (Math.abs(pn.target - pn.cur) < 0.0005) pn.cur = pn.target;
    if (pn.cur !== prev || pn.first !== true) { paint(pn, pn.cur); pn.first = true; }
  }
  requestAnimationFrame(frame);
}

const read = $("#read"), pg = $("#pg");
function onScroll() {
  const h = document.documentElement.scrollHeight - innerHeight;
  read.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  let n = 0; const mid = innerHeight * 0.6;
  for (const pn of panels) if (pn.fig.getBoundingClientRect().top < mid) n = Math.max(n, pn.n);
  pg.textContent = pad(Math.max(1, n));
  document.body.classList.toggle("scrolled", scrollY > 40);
}
addEventListener("scroll", onScroll, { passive: true });

// ---------------------------------------------------------------- contents overlay + anchors
const indexEl = $("#index"), indexBtn = $("#indexBtn");
function setIndex(open) {
  indexEl.hidden = !open; indexBtn.setAttribute("aria-expanded", open);
  document.body.classList.toggle("locked", open);
  if (open) $("#indexList a").focus(); else indexBtn.focus({ preventScroll: true });
}
indexBtn.addEventListener("click", () => setIndex(indexEl.hidden));
$("#indexClose").addEventListener("click", () => setIndex(false));
indexEl.addEventListener("click", (e) => { if (e.target === indexEl) setIndex(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !indexEl.hidden) setIndex(false); });
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href^='#']"); if (!a) return;
  const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
  e.preventDefault();
  if (!indexEl.hidden) { indexEl.hidden = true; indexBtn.setAttribute("aria-expanded", false); document.body.classList.remove("locked"); }
  t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", "#" + t.id);
  const h = t.matches("h1,h2,h3") ? t : t.querySelector("h1,h2,h3");
  if (h) { h.tabIndex = -1; setTimeout(() => h.focus({ preventScroll: true }), reduced ? 0 : 650); }
});

// ---------------------------------------------------------------- boot
const loader = $("#loader");
let started = false;
function start() {
  if (started) return; started = true;
  loader.classList.add("gone"); setTimeout(() => loader.remove(), 700);
  document.body.classList.add("ready");
  if (reduced) { panels.forEach((p) => { p.cur = p.target = 1; paint(p, 1); }); onScroll(); return; }
  coverStart = performance.now() + 250;
  onScroll();
  requestAnimationFrame(frame);
}
const failsafe = setTimeout(start, 2500);
Promise.race([
  Promise.all(['800 80px "Syne"', '600 16px "Space Grotesk Variable"', '400 20px "Instrument Serif"'].map((f) => document.fonts.load(f))),
  new Promise((r) => setTimeout(r, 1800)),
]).catch(() => {}).then(() => { clearTimeout(failsafe); $("#lbar").style.transform = "scaleX(1)"; setTimeout(start, 200); });

document.addEventListener("visibilitychange", () => {
  if (reduced) return;
  if (document.hidden) running = false;
  else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
});
