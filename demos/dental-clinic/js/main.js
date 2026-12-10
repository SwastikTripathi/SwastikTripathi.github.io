/* Muskaan Dental Studio: content, gentle reveal, 4-step local booking. Sends nothing. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const inr = (n) => "₹" + n.toLocaleString("en-IN");
  const pad = (n) => String(n).padStart(2, "0");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TOOTH = "M9.5 12.5c0-3.6 2.9-5.6 6.5-5.6s6.5 2 6.5 5.6c0 2.1-.7 3.4-1.3 5.4-.6 2.6-1 6.4-2.6 6.4-1.4 0-1.2-4.1-2.6-4.1s-1.2 4.1-2.6 4.1c-1.6 0-2-3.8-2.6-6.4-.6-2-1.3-3.3-1.3-5.4z";
  const ICONS = {
    cleaning: `<path d="${TOOTH}"/><path d="M25 4.5v4M23 6.5h4M6 4v3M4.5 5.5h3"/>`,
    aligners: `<path d="M6 11c0 8 4.5 13 10 13s10-5 10-13"/><path d="M10 11c0 5.5 2.7 9 6 9s6-3.5 6-9"/><path d="M6 11h4M22 11h4"/>`,
    implants: `<path d="M10 9.5c0-2.4 2.7-3.6 6-3.6s6 1.2 6 3.6c0 1.7-.6 2.9-1.2 3.9H11.2C10.6 12.4 10 11.2 10 9.5z"/><path d="M13 16.5h6M13.6 19.5h4.8M14.2 22.5h3.6M16 13.4v12"/>`,
    kids: `<path d="M8 14.5c0-2.8 2.2-4.4 5-4.4s5 1.6 5 4.4c0 1.6-.5 2.6-1 4.1-.5 2-.8 4.9-2 4.9-1 0-.9-3.1-2-3.1s-1 3.1-2 3.1c-1.2 0-1.5-2.9-2-4.9-.5-1.5-1-2.5-1-4.1z"/><path d="M23.5 5.5l1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>`,
  };
  const ARROW = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const TREAT = [
    { id: "cleaning", title: "Cleaning and check-ups", kick: "Every six months", lede: "A proper look and a proper clean. We chart every tooth, take a low-dose digital X-ray only if we need one, and show you the screen while we explain.",
      rows: [["Consultation and oral exam", 500, "20 min"], ["Digital X-ray, per film", 300, "5 min"], ["Scaling and polishing", 1800, "40 min"], ["Deep cleaning, per quadrant", 2500, "45 min"], ["In-clinic whitening", 12000, "75 min"]],
      foot: "Consultation fee is adjusted if you go ahead with treatment the same day." },
    { id: "aligners", title: "Clear aligners", kick: "Straighter, quietly", lede: "Removable clear trays planned on a 3D scan of your teeth. You see the simulated end result before you pay anything beyond the scan.",
      rows: [["3D scan and smile simulation", 2500, "45 min"], ["Mild correction, up to 14 trays", 65000, "4 to 6 months"], ["Moderate, up to 30 trays", 98000, "8 to 12 months"], ["Comprehensive, unlimited trays", 140000, "12 to 18 months"], ["Retainers after treatment, pair", 6500, "one visit"]],
      foot: "No-cost EMI over 6 to 12 months on aligner plans. Scan fee is adjusted in the plan." },
    { id: "implants", title: "Implants and crowns", kick: "Replace, don't hide", lede: "A missing tooth replaced with a titanium post and a ceramic crown that looks and bites like your own. Planned on a 3D CBCT scan, placed under local anaesthesia.",
      rows: [["CBCT 3D scan and planning", 3500, "30 min"], ["Single implant with crown", 38000, "2 visits, 3 months apart"], ["Premium implant, zirconia crown", 52000, "2 visits"], ["Zirconia crown on your own tooth", 14000, "2 visits"], ["Root canal treatment, molar", 7500, "1 to 2 visits"]],
      foot: "Every implant comes with a written 10-year warranty on the post and 5 years on the crown." },
    { id: "kids", title: "Kids' dentistry", kick: "From the first tooth", lede: "Short, cheerful visits in a room with a ceiling to look at. We explain everything with a puppet first, and parents stay in the room.",
      rows: [["First visit and happy-teeth check", 600, "20 min"], ["Fluoride varnish", 1200, "10 min"], ["Pit and fissure sealant, per tooth", 900, "15 min"], ["Tooth-coloured filling, milk tooth", 1500, "25 min"], ["Space maintainer", 4500, "2 visits"]],
      foot: "We see children from age 1. Saturday mornings are kept only for kids." },
  ];

  // ------------------------------------------------ treatments
  $("#treatGrid").innerHTML = TREAT.map((t, i) => `
    <article class="card rv" id="t-${t.id}" style="--d:${(i % 2) * 0.08}s" aria-labelledby="h-${t.id}">
      <div class="card-top">
        <span class="ico"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[t.id]}</svg></span>
        <div><p class="kick">${esc(t.kick)}</p><h3 id="h-${t.id}">${esc(t.title)}</h3></div>
      </div>
      <p class="blurb">${esc(t.lede)}</p>
      <ul class="price">${t.rows.map(([n, p, d]) => `<li><span class="pr-n">${esc(n)}<small>${esc(d)}</small></span><span class="pr-p">${p >= 30000 ? "<i>from</i>" : ""}${inr(p)}</span></li>`).join("")}</ul>
      <p class="foot-note">${esc(t.foot)}</p>
      <a class="more" href="#book" data-treat="${t.id}">Book ${esc(t.title.toLowerCase())} ${ARROW}</a>
    </article>`).join("");

  // ------------------------------------------------ header + menu
  const top = $("#top"), menuBtn = $("#menuBtn");
  const onScroll = () => top.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const setMenu = (open) => { document.body.classList.toggle("menu-open", open); menuBtn.setAttribute("aria-expanded", String(open)); };
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $("#nav").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // ------------------------------------------------ reveal
  const rv = $$(".rv");
  // stagger siblings inside the hero copy
  $$(".hero .rv").forEach((el, i) => { if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (i * 0.07).toFixed(2) + "s"); });
  $$(".steps .rv").forEach((el, i) => el.style.setProperty("--d", (i * 0.08).toFixed(2) + "s"));
  if (reduce || !("IntersectionObserver" in window)) rv.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach((el) => io.observe(el));
  }

  // ------------------------------------------------ booking, 4 steps, local only
  const OPTS = [
    ["checkup", "Check-up and consultation", "₹500, 20 min"],
    ["cleaning", "Cleaning and polishing", "₹1,800, 40 min"],
    ["aligners", "Clear aligners scan", "₹2,500, 45 min"],
    ["implants", "Implant or crown consult", "₹3,500 with CBCT scan"],
    ["kids", "Kids' visit", "₹600, 20 min"],
    ["pain", "Tooth pain, soonest slot", "Seen the same day"],
  ];
  const MAP = { cleaning: "cleaning", aligners: "aligners", implants: "implants", kids: "kids" };
  const SLOTS = ["10:00", "11:30", "13:00", "16:00", "17:30", "19:00"];
  const SAT = ["09:30", "10:30", "11:30", "12:30", "13:00", "13:30"];
  $("#optTreat").innerHTML = OPTS.map(([v, t, s], k) => `<label class="opt"><input type="radio" name="treat" value="${v}"${k === 0 ? " checked" : ""}><span><b>${esc(t)}</b><small>${esc(s)}</small></span></label>`).join("");

  const days = [];
  for (let d = new Date(), n = 0; days.length < 6 && n < 14; n++) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) days.push(new Date(d));
  }
  const dayName = (d, f) => d.toLocaleDateString("en-IN", f);
  $("#optDays").innerHTML = days.map((d, k) => `<label class="day"><input type="radio" name="day" value="${k}"${k === 0 ? " checked" : ""}><span><small>${dayName(d, { weekday: "short" })}</small><b>${d.getDate()}</b><small>${dayName(d, { month: "short" })}</small></span></label>`).join("");
  const renderSlots = () => {
    const d = days[+$("input[name=day]:checked").value];
    const list = d.getDay() === 6 ? SAT : SLOTS;
    $("#optSlots").innerHTML = list.map((s, k) => `<label class="slot"><input type="radio" name="slot" value="${s}"${k === 1 ? " checked" : ""}><span>${s}</span></label>`).join("");
  };
  renderSlots();
  $("#optDays").addEventListener("change", renderSlots);

  const form = $("#bookForm"), panes = $$(".pane", form), steps = $$("#stepper li");
  const err = $("#fErr"), back = $("#bBack"), next = $("#bNext"), done = $("#bookDone");
  let step = 1;
  const val = (n) => (form.querySelector(`input[name=${n}]:checked`) || {}).value;
  const show = (s, focus = true) => {
    step = s;
    panes.forEach((p) => { const on = +p.dataset.step === s; p.hidden = !on; if (on && !reduce) { p.classList.remove("enter"); void p.offsetWidth; p.classList.add("enter"); } });
    steps.forEach((li, i) => { li.classList.toggle("on", i + 1 === s); li.classList.toggle("ok", i + 1 < s); if (i + 1 === s) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    back.hidden = s === 1;
    next.textContent = s === 4 ? "Confirm this visit" : "Continue";
    err.hidden = true;
    if (s === 4) {
      const t = OPTS.find((o) => o[0] === val("treat"));
      const d = days[+val("day")];
      const note = $("#fNote").value.trim();
      const rows = [["Visit", t[1]], ["Fee", t[2]], ["When", `${dayName(d, { weekday: "long", day: "numeric", month: "long" })}, ${val("slot")}`], ["Name", $("#fName").value.trim()], ["Mobile", $("#fPhone").value.trim()]];
      if (note) rows.push(["Note", note]);
      $("#review").innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
    }
    if (focus) { const first = panes[s - 1].querySelector("input:checked, input, textarea"); if (first) first.focus({ preventScroll: true }); }
  };
  const check = () => {
    if (step !== 3) return "";
    if (!$("#fName").value.trim()) return "Please add your name so the desk knows who to expect.";
    if ($("#fPhone").value.replace(/\D/g, "").length < 10) return "Please add a 10-digit mobile number.";
    return "";
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = check();
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    if (step < 4) return show(step + 1);
    const t = OPTS.find((o) => o[0] === val("treat"));
    const d = days[+val("day")];
    $("#doneT").textContent = `${$("#fName").value.trim()}, we have you down for ${t[1].toLowerCase()} on ${dayName(d, { weekday: "long", day: "numeric", month: "long" })} at ${val("slot")}.`;
    form.hidden = true; $("#stepper").hidden = true; done.hidden = false; done.focus();
  });
  back.addEventListener("click", () => show(Math.max(1, step - 1)));
  $("#bookAgain").addEventListener("click", () => {
    form.reset(); renderSlots(); done.hidden = true; form.hidden = false; $("#stepper").hidden = false; show(1);
  });
  // "Book this" links preselect the treatment
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-treat]"); if (!a) return;
    const v = MAP[a.dataset.treat]; const r = v && form.querySelector(`input[name=treat][value=${v}]`);
    if (r) { r.checked = true; if (!form.hidden) show(1, false); }
  });
})();
