import { gsap } from "gsap";
import { wood, paper, cloth, marble } from "./textures.js";
import { EMBLEM, DIYA, portrait } from "./emblems.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];
const BRAND = "Deepa Study Circle";
const inr = (n) => "₹" + n.toLocaleString("en-IN");

// ------------------------------------------------------------------ the business (invented)
const BATCH = {
  dawn: ["Morning", "Mon to Sat · 6:30 to 9:00 am"],
  eve: ["Evening", "Mon to Sat · 4:30 to 7:30 pm"],
  wknd: ["Weekend", "Sat and Sun · 9:00 am to 1:30 pm"],
  late: ["Late evening", "Mon to Fri · 7:00 to 9:00 pm"],
};
const COURSES = [
  { id: "jee2", title: "JEE Two-Year Programme", spine: "JEE Flagship", sub: "Class 11 and 12, Main and Advanced", hue: 4, who: "Students entering Class 11 (PCM)", dur: "2 years · June 2027 start",
    blurb: "Our flagship. Physics, Chemistry and Mathematics taught from first principles alongside the PU syllabus, so boards and JEE are prepared together rather than in a panic in Class 12.",
    syl: ["Mechanics, waves and thermodynamics", "Electrostatics, optics and modern physics", "Physical, organic and inorganic chemistry", "Calculus, algebra, coordinate geometry", "Vectors, 3D and probability", "Board practicals and record work"],
    batches: ["eve", "wknd"], fee: 165000, feeNote: "for two years, in four instalments", tests: "Sunday part test, monthly full JEE Main mock" },
  { id: "jee1", title: "JEE One-Year Target", spine: "JEE Target", sub: "Class 12 and repeaters", hue: 214, who: "Class 12 students and one-year droppers", dur: "11 months · April 2027 start",
    blurb: "A tight, test-heavy year. The full syllabus is finished by December, then three months of mocks, error logs and one-to-one doubt slots with the subject teacher.",
    syl: ["Full PCM syllabus in 36 weeks", "40 full-length JEE Main mocks", "12 JEE Advanced paper simulations", "Personal error log reviewed weekly", "Formula and revision booklets", "Rank-band counselling in May"],
    batches: ["dawn", "eve"], fee: 95000, feeNote: "for the year, in three instalments", tests: "Two mocks a week from January" },
  { id: "neet2", title: "NEET Two-Year Programme", spine: "NEET Flagship", sub: "Class 11 and 12, PCB", hue: 150, who: "Students entering Class 11 (PCB)", dur: "2 years · June 2027 start",
    blurb: "Biology taught chapter by chapter from the NCERT line, Physics made approachable for biology students, and Chemistry drilled until the reactions feel obvious.",
    syl: ["NCERT Biology, line by line", "Human physiology and genetics", "Plant biology and ecology", "Physics for medical aspirants", "Organic and physical chemistry", "Diagram and labelling practice"],
    batches: ["eve", "wknd"], fee: 155000, feeNote: "for two years, in four instalments", tests: "Sunday NEET pattern test, OMR every time" },
  { id: "neet1", title: "NEET Repeater Batch", spine: "NEET Repeater", sub: "One focused year after Class 12", hue: 170, who: "Students taking a year to improve their NEET score", dur: "10 months · July 2027 start",
    blurb: "A calm, structured year for students who missed their target. We start from your last scorecard, rebuild weak chapters first and keep a mentor on call through the year.",
    syl: ["Scorecard analysis in week one", "Weak-chapter rebuild plan", "Daily 90-question practice", "45 full NEET mocks", "Monthly parent and mentor review", "Stress and sleep routine sessions"],
    batches: ["dawn"], fee: 85000, feeNote: "for the year, in two instalments", tests: "Full mock every Thursday and Sunday" },
  { id: "found", title: "Class 9 and 10 Foundation", spine: "Foundation", sub: "Maths and Science, CBSE and State", hue: 38, who: "Class 9 and 10, CBSE, ICSE and State board", dur: "1 year · renews each June",
    blurb: "Strong basics before the pressure starts. School Maths and Science taught properly, with olympiad and NTSE-style problems for students who want a stretch.",
    syl: ["Number systems to quadratic equations", "Geometry and trigonometry", "Force, motion, electricity", "Chemical reactions and the periodic table", "Life processes and heredity", "Olympiad problem hour, Saturdays"],
    batches: ["eve"], fee: 48000, feeNote: "per year, monthly option at 4,400", tests: "Fortnightly chapter test" },
  { id: "caf", title: "CA Foundation", spine: "CA Foundation", sub: "After Class 12, all four papers", hue: 268, who: "Commerce students after Class 12", dur: "6 months · two intakes a year",
    blurb: "All four Foundation papers, taught by practising chartered accountants in the evening so working students and college-goers can attend.",
    syl: ["Accounting", "Business laws", "Quantitative aptitude", "Business economics", "Three full mock exams", "Answer writing workshops"],
    batches: ["late", "wknd"], fee: 32000, feeNote: "for all four papers", tests: "Chapter test every Saturday" },
  { id: "cai", title: "CA Intermediate", spine: "CA Inter", sub: "Both groups, six papers", hue: 226, who: "Students who have cleared CA Foundation", dur: "8 months · May and November attempts",
    blurb: "Six papers, two groups, one teacher per subject. Recorded backups of every class for articleship weeks when you cannot make it in person.",
    syl: ["Advanced accounting", "Corporate and other laws", "Taxation, direct and indirect", "Cost and management accounting", "Auditing and ethics", "Financial and strategic management"],
    batches: ["late", "wknd"], fee: 58000, feeNote: "both groups, or 32,000 for one group", tests: "Fortnightly paper, evaluated by a CA" },
  { id: "crash", title: "KCET and Boards Crash Course", spine: "KCET Crash", sub: "Six weeks, March to April", hue: 22, who: "Class 12 students in their final term", dur: "6 weeks · from 2 March 2027",
    blurb: "Six intense weeks for KCET and the board exams: past papers, chapter weightage, timing drills and one mock every other day.",
    syl: ["Ten years of KCET papers solved", "High-weightage chapter sprints", "Board answer-writing practice", "Timed mock every alternate day", "Kannada and English medium support", "Rank prediction after each mock"],
    batches: ["dawn", "eve"], fee: 18000, feeNote: "for the full six weeks", tests: "Mock every alternate day" },
];
const FACULTY = [
  { n: "Prakash sir", s: "Physics · Founder", y: 24, l: "Started the circle in 2009. Draws every problem on the board before he lets anyone touch a formula." },
  { n: "Meera ma'am", s: "Chemistry · Academic head", y: 13, l: "Runs Chemistry and the timetable. Famous for her one-page reaction maps." },
  { n: "Arvind sir", s: "Mathematics", y: 17, l: "Teaches JEE Maths. Keeps a notebook of every mistake a batch makes and reteaches them on Fridays." },
  { n: "Fathima ma'am", s: "Biology", y: 11, l: "NEET Biology, NCERT line by line. Her diagram tests are a rite of passage." },
  { n: "Suresh sir", s: "CA · Accounts and Tax", y: 15, l: "Practising chartered accountant who teaches the evening CA batches after office hours." },
  { n: "Kavya ma'am", s: "Foundation Maths and Science", y: 8, l: "Teaches Class 9 and 10. Patient, playful, and strict about homework." },
];
const RESULTS = {
  big: [["41", "of 118 students qualified JEE Advanced 2026"], ["63", "NEET 2026 students scored above 600"], ["82%", "first-attempt pass, CA Foundation"]],
  toppers: [["Aditya", "JEE Advanced 2026", "AIR 1,284"], ["Sneha", "NEET 2026", "671 / 720"], ["Rahul", "JEE Main 2026", "99.62 percentile"], ["Nikhita", "KCET 2026", "Engineering rank 412"], ["Imran", "CA Foundation", "318 / 400"], ["Diya", "Class 10 CBSE", "98.4%"]],
};
const FAQ = [
  ["How big is a batch?", "Never more than 30. If a batch fills up we open a second one with a different teacher rather than add chairs."],
  ["Can my child try a class first?", "Yes. Any student can sit two classes free before paying anything. Book it from the enquiry form."],
  ["Is there a scholarship?", "The Deepa Scholarship Test runs every Sunday in January. Fee waivers range from 10% to 60% based on the score."],
  ["What if we have to leave midway?", "Unused instalments are refunded in full if you inform us a month before the next instalment date."],
  ["Do you teach online?", "Classes are in person. Every class is recorded for students who miss one, and doubt sessions run on video on Sunday evenings."],
  ["How do parents know what is going on?", "A one-page report every Sunday: attendance, test scores, the teacher's note. Parent meetings every second Saturday."],
];

const CLOTH = (h, L = 0.27, S = 0.42) => ({ h, css: `hsl(${h} ${Math.round(S * 100)}% ${Math.round(L * 100)}%)`, dark: `hsl(${h} ${Math.round(S * 90)}% ${Math.round(L * 55)}%)` });
const DIMS = [
  { h: 248, t: 58, style: "half", L: 0.27, S: 0.48 }, { h: 222, t: 47, style: "bands", L: 0.28, S: 0.42 }, { h: 240, t: 55, style: "label", L: 0.24, S: 0.38 },
  { h: 214, t: 44, style: "half", L: 0.24, S: 0.36 }, { h: 206, t: 42, style: "bands", L: 0.34, S: 0.5 }, { h: 232, t: 50, style: "label", L: 0.26, S: 0.34 },
  { h: 244, t: 52, style: "bands", L: 0.26, S: 0.4 }, { h: 200, t: 38, style: "label", L: 0.32, S: 0.48 },
];
const SHELVES = [
  { label: "Courses and batches", vols: COURSES.map((c, k) => ({ id: c.id, kind: "Course", title: c.title, spine: c.spine, sub: c.sub, emblem: c.id, cloth: CLOTH(c.hue, DIMS[k].L, DIMS[k].S), ...DIMS[k], c })) },
  { label: "The circle", vols: [
    { id: "story", kind: "Our story", title: "A lamp above a stationery shop", spine: "Our Story", sub: "Since 2009, still family run", emblem: "story", cloth: CLOTH(4, 0.3, 0.46), h: 246, t: 56, style: "half" },
    { id: "faculty", kind: "Faculty", title: "The teachers", spine: "Faculty", sub: "Six teachers, 88 years in the classroom", emblem: "faculty", cloth: CLOTH(152, 0.21, 0.34), h: 218, t: 46, style: "bands" },
    { id: "results", kind: "Results", title: "Results, 2026", spine: "Results 2026", sub: "Ranks, scores and pass rates", emblem: "results", cloth: { h: 40, css: "hsl(38 24% 66%)", dark: "hsl(38 18% 40%)", light: true }, h: 236, t: 52, style: "label" },
    { id: "timetable", kind: "Timetable", title: "Batch timings", spine: "Timetable", sub: "Morning, evening and weekend", emblem: "timetable", cloth: CLOTH(222, 0.24, 0.36), h: 212, t: 44, style: "bands" },
    { id: "fees", kind: "Fees", title: "Fees and scholarships", spine: "Fees", sub: "In rupees, no hidden charges", emblem: "fees", cloth: CLOTH(28, 0.34, 0.46), h: 226, t: 48, style: "label" },
    { id: "faq", kind: "Questions", title: "What parents ask", spine: "Questions", sub: "Batch size, trials, refunds", emblem: "faq", cloth: CLOTH(330, 0.24, 0.3), h: 208, t: 40, style: "bands" },
    { id: "enquire", kind: "Enquiry", title: "Book a counselling visit", spine: "Enquire", sub: "Free, thirty minutes, parents welcome", emblem: "enquire", cloth: CLOTH(18, 0.36, 0.5), h: 204, t: 44, style: "label", lean: true },
  ] },
];
const VOLS = SHELVES.flatMap((s) => s.vols);
VOLS.forEach((v, i) => { v.n = i; v.roman = ROMAN[i]; });
const N = VOLS.length;
const IDX = Object.fromEntries(VOLS.map((v) => [v.id, v.n]));

// ------------------------------------------------------------------ textures
const TX = {};
function bakeTextures() {
  TX.wood = wood(1024, 256, 7, [104, 60, 34], [40, 21, 11]);
  TX.woodDark = wood(1024, 600, 19, [50, 29, 17], [27, 15, 8]);
  TX.paper = paper(512, 512, 3);
  TX.cloth = cloth(256, 256, 11);
  const r = document.documentElement.style;
  r.setProperty("--wood", `url(${TX.wood})`);
  r.setProperty("--wood-dark", `url(${TX.woodDark})`);
  r.setProperty("--paper", `url(${TX.paper})`);
  r.setProperty("--cloth", `url(${TX.cloth})`);
}
const marbleCache = {};
const marbleFor = (v) => (marbleCache[v.id] ||= marble(v.cloth.h, v.n * 7 + 3));

// ------------------------------------------------------------------ shelf
function spineHTML(v) {
  const bands = `<i class="band b-top"></i><i class="band b-bot"></i>`;
  const long = v.spine.length > 22;
  const glyph = `<span class="sp-glyph">${EMBLEM[v.emblem]}</span>`;
  const title = `<span class="sp-title${long ? " long" : ""}">${esc(v.spine)}</span>`;
  const foot = `<span class="sp-foot">${v.roman}</span>`;
  if (v.style === "label") return `${bands}${glyph}<span class="sp-label">${title}</span>${foot}`;
  if (v.style === "half") return `<i class="half h-top"></i><i class="half h-bot"></i><i class="rib r1"></i><i class="rib r2"></i><i class="rib r3"></i><i class="rib r4"></i>${title}${foot}`;
  return `${bands}${glyph}${title}${foot}`;
}
function coverHTML(v, big = false) {
  return `<span class="cv-frame"></span><span class="cv-in">
    <span class="cv-kind">${esc(v.kind)}</span>
    <span class="cv-emb">${EMBLEM[v.emblem]}</span>
    <span class="cv-title">${esc(v.title)}</span>
    ${big ? `<span class="cv-sub">${esc(v.sub)}</span>` : ""}
    <span class="cv-auth">${BRAND}</span></span>`;
}
const bookVars = (v) => `--h:${v.h};--t:${v.t};--c:${v.cloth.css};--cd:${v.cloth.dark}`;
function renderShelf() {
  const decor = [`<span class="bookend" aria-hidden="true"></span>`, `<span class="stack" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><span class="globe"><b></b><em></em></span></span>`];
  const decor2 = [`<span class="candle" aria-hidden="true"><span class="flame"></span><span class="wax"></span><span class="dish"></span></span>`, ``];
  $("#bay").innerHTML = SHELVES.map((s, si) => `
    <div class="shelf" data-shelf="${si}">
      <div class="row" role="list" aria-label="${esc(s.label)}">
        ${si === 0 ? decor[0] : decor2[0]}
        ${s.vols.map((v) => `<div role="listitem" class="slot${v.lean ? " lean" : ""}${v.cloth.light ? " light" : ""}" style="${bookVars(v)}">
          <button class="bk" type="button" data-i="${v.n}" aria-label="Open ${esc(v.title)}. ${esc(v.sub)}">
            <span class="bk-3d">
              <span class="f sp st-${v.style}">${spineHTML(v)}</span>
              <span class="f cv">${coverHTML(v)}</span>
              <span class="f bc"></span>
              <span class="f tp"></span>
            </span>
          </button></div>`).join("")}
        ${si === 0 ? decor[1] : decor2[1]}
      </div>
      <div class="plank"><span class="tag"><b>${ROMAN[si]}</b>${esc(s.label)}</span></div>
    </div>`).join("");
}

// ------------------------------------------------------------------ shared fragments
const batchList = (ids) => `<ul class="bt">${ids.map((b) => `<li><b>${BATCH[b][0]}</b><span>${BATCH[b][1]}</span></li>`).join("")}</ul>`;
const courseOptions = (sel) => `<option value="">Choose a course</option>${COURSES.map((c) => `<option value="${c.id}"${c.id === sel ? " selected" : ""}>${esc(c.title)}</option>`).join("")}<option value="undecided">Not sure yet, need advice</option>`;
function enquiryForm(idp, sel = "") {
  return `<form class="enq" data-enq novalidate>
    <div class="enq-grid">
      <label><span>Student's name</span><input name="name" id="${idp}-name" autocomplete="name" required placeholder="First name is fine"></label>
      <label><span>Parent's phone</span><input name="phone" inputmode="tel" autocomplete="tel" required placeholder="+91 98XXX XXXXX"></label>
      <label><span>Course</span><select name="course" required>${courseOptions(sel)}</select></label>
      <label><span>Preferred batch</span><select name="batch">${Object.entries(BATCH).map(([k, b]) => `<option value="${k}">${b[0]}, ${b[1].split(" · ")[1].replace(/ (am|pm)/g, "$1")}</option>`).join("")}</select></label>
      <label class="wide"><span>Class and school, or anything we should know</span><textarea name="note" rows="2" placeholder="Class 10, CBSE, strong in Maths, nervous about Chemistry"></textarea></label>
    </div>
    <label class="chk"><input type="checkbox" name="trial" checked> Also book two free trial classes</label>
    <button class="enq-go" type="submit">Request a counselling visit</button>
    <p class="enq-note">Demo form. Nothing is sent anywhere; you will see a confirmation on this page only.</p>
    <div class="enq-ok" role="status" aria-live="polite"></div>
  </form>`;
}

// ------------------------------------------------------------------ book pages
const FLEURON = `<svg class="pg-fleuron" viewBox="0 0 60 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M2 8h18M40 8h18"/><path d="M30 2c-4 0-6 3-6 6s2 6 6 6 6-3 6-6-2-6-6-6z"/><path d="M24 8c-2-3-5-3-6 0 1 3 4 3 6 0zM36 8c2-3 5-3 6 0-1 3-4 3-6 0z"/><circle cx="30" cy="8" r="1.4" fill="currentColor"/></svg>`;
const folio = (n) => `<p class="folio"><i></i>${n}<i></i></p>`;
const runHead = (l, r) => `<p class="runhead"><span>${esc(l)}</span><span>${esc(r)}</span></p>`;
function titleBlock(v, extra = "") {
  return `<p class="pg-kicker">Book ${v.roman} <i></i> ${esc(v.kind)}</p>
    <div class="pg-emb">${EMBLEM[v.emblem]}</div>
    <h2 class="pg-title" id="rdTitle">${esc(v.title)}</h2>
    <p class="pg-tag">${esc(v.sub)}</p>${extra}`;
}
let pref = "";
function pages(v) {
  const pn = 2 * v.n + 3;
  let left = "", right = "";
  if (v.c) {
    const c = v.c;
    left = `<p class="pg-fee"><span>Fee</span><b>${inr(c.fee)}</b><em>${esc(c.feeNote)}</em></p><p class="pg-meta"><span>${esc(c.dur)}</span><span>Max 30 a batch</span></p>`;
    right = `${runHead(c.title, "Course")}
      <p class="pg-body drop">${esc(c.blurb)}</p>
      <h3 class="pg-h">What you study</h3>
      <ol class="syl">${c.syl.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <dl class="pg-dl">
        <div><dt>For</dt><dd>${esc(c.who)}</dd></div>
        <div><dt>Length</dt><dd>${esc(c.dur)}</dd></div>
        <div><dt>Batches</dt><dd>${batchList(c.batches)}</dd></div>
        <div><dt>Tests</dt><dd>${esc(c.tests)}</dd></div>
        <div><dt>Fee</dt><dd><b class="fee-b">${inr(c.fee)}</b> ${esc(c.feeNote)}</dd></div>
      </dl>
      <button type="button" class="pg-link" data-ask="${c.id}">Enquire about this course <span aria-hidden="true">&rarr;</span></button>`;
  } else if (v.id === "story") {
    left = `<p class="pg-meta"><span>Jayanagar, Bengaluru</span><span>Est. 2009</span></p>`;
    right = `${runHead("Our story", "Since 2009")}
      <p class="pg-pull">Eleven students, one blackboard and a lamp that Prakash sir refused to switch off until every doubt was answered.</p>
      <p class="pg-body drop">The circle began in 2009 in a two-room flat above a stationery shop in Jayanagar. Seventeen years on we have four classrooms, a small library and six teachers, and the lamp is still the first thing switched on every morning.</p>
      <p class="pg-body">We stay small on purpose. No batch crosses thirty, every student has a named mentor, and parents hear from us every Sunday, not only on result day.</p>
      <p class="pg-status"><span class="dot"></span>Admissions open for 2027 to 2029. Scholarship test every Sunday in January.</p>`;
  } else if (v.id === "faculty") {
    left = `<p class="pg-meta"><span>Six teachers</span><span>88 years teaching</span></p>`;
    right = `${runHead("Faculty", "The teachers")}
      <ul class="fac">${FACULTY.map((f, k) => `<li><span class="fac-p">${portrait(k)}</span><span><b>${esc(f.n)}</b><em>${esc(f.s)} · ${f.y} years</em><span>${esc(f.l)}</span></span></li>`).join("")}</ul>`;
  } else if (v.id === "results") {
    left = `<p class="pg-meta"><span>Batch of 2026</span><span>First names only</span></p>`;
    right = `${runHead("Results", "2026")}
      <ul class="big">${RESULTS.big.map(([n, t]) => `<li><b>${n}</b><span>${esc(t)}</span></li>`).join("")}</ul>
      <h3 class="pg-h">From the honours board</h3>
      <ul class="hon">${RESULTS.toppers.map(([n, e, s]) => `<li><b>${esc(n)}</b><span>${esc(e)}</span><em>${esc(s)}</em></li>`).join("")}</ul>
      <p class="pg-note">First names only, at families' request. Figures on this demo site are illustrative.</p>`;
  } else if (v.id === "timetable") {
    left = `<p class="pg-meta"><span>2027 to 2028</span><span>Closed Mondays</span></p>`;
    right = `${runHead("Timetable", "Batch timings")}
      <table class="tt"><thead><tr><th>Course</th><th>Batches</th></tr></thead><tbody>${COURSES.map((c) => `<tr><td>${esc(c.spine)}</td><td>${c.batches.map((b) => `<span><b>${BATCH[b][0]}</b> ${BATCH[b][1].split(" · ")[1]}</span>`).join("")}</td></tr>`).join("")}</tbody></table>
      <p class="pg-note">Doubt clearing every day 3:00 to 4:30 pm. Sunday doubt hour on video, 6 to 7 pm.</p>`;
  } else if (v.id === "fees") {
    left = `<p class="pg-meta"><span>Fees in rupees</span><span>GST included</span></p>`;
    right = `${runHead("Fees", "2027 to 2028")}
      <table class="tt fees"><tbody>${COURSES.map((c) => `<tr><td>${esc(c.spine)}<small>${esc(c.feeNote)}</small></td><td>${inr(c.fee)}</td></tr>`).join("")}</tbody></table>
      <h3 class="pg-h">Scholarships</h3>
      <p class="pg-body">The Deepa Scholarship Test, every Sunday in January. Fee waivers from 10% to 60%. Siblings get 10% off, and no deserving student is turned away for money: ask Meera ma'am.</p>`;
  } else if (v.id === "faq") {
    left = `<p class="pg-meta"><span>Six questions</span><span>Asked most</span></p>`;
    right = `${runHead("Questions", "From parents")}
      <div class="faq">${FAQ.map(([q, a], k) => `<details${k === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`;
  } else if (v.id === "enquire") {
    left = `<p class="pg-meta"><span>+91 98XXX XXXXX</span><span>Tue to Sun</span></p>`;
    right = `${runHead("Enquiry", "Free counselling")}
      <p class="pg-body">Thirty minutes with a teacher, a look at the classrooms and an honest view of which course fits. Bring last year's marks card.</p>
      ${enquiryForm("bk", pref)}`;
  }
  return {
    left: `<div class="pg-in">${titleBlock(v, left)}</div>${folio(pn - 1)}`,
    right: `<div class="pg-in"><div class="pg-dup">${titleBlock(v, left).replace('id="rdTitle"', "")}</div>${right}${FLEURON}<p class="pg-colophon">${BRAND} · Book ${v.roman}</p></div>${folio(pn)}`,
  };
}

// ------------------------------------------------------------------ prospectus (plain catalogue)
function renderCatalogue() {
  $("#brandMark").innerHTML = DIYA;
  const card = (c) => {
    const v = VOLS[IDX[c.id]];
    return `<article class="card" style="--acc:${v.cloth.css}">
      <p class="call"><span>Book ${v.roman}</span><span>${esc(c.dur.split(" · ")[0])}</span></p>
      <h4>${esc(c.title)}</h4>
      <p class="c-role">${esc(c.who)}</p>
      <p class="c-blurb">${esc(c.blurb)}</p>
      <ul class="stamps">${c.batches.map((b) => `<li>${BATCH[b][0]} · ${BATCH[b][1].split(" · ")[1]}</li>`).join("")}</ul>
      <p class="c-act"><span class="c-fee">${inr(c.fee)} <small>${esc(c.feeNote)}</small></span>
      <button type="button" class="open-vol" data-i="${v.n}">Open the book</button></p>
    </article>`;
  };
  $("#cat").innerHTML = `
    <section class="cat-sec" id="c-courses" aria-labelledby="c-h-courses" tabindex="-1">
      <p class="cat-n">I</p>
      <div><h3 id="c-h-courses">Courses and batches</h3>
        <p class="cat-lead">Eight courses, four batch slots, never more than thirty in a room.</p>
        <div class="cards">${COURSES.map(card).join("")}</div></div>
    </section>
    <section class="cat-sec" id="c-faculty" aria-labelledby="c-h-fac" tabindex="-1">
      <p class="cat-n">II</p>
      <div><h3 id="c-h-fac">Faculty</h3>
        <ul class="fac fac-cat">${FACULTY.map((f, k) => `<li><span class="fac-p">${portrait(k)}</span><span><b>${esc(f.n)}</b><em>${esc(f.s)} · ${f.y} years</em><span>${esc(f.l)}</span></span></li>`).join("")}</ul></div>
    </section>
    <section class="cat-sec" id="c-results" aria-labelledby="c-h-res" tabindex="-1">
      <p class="cat-n">III</p>
      <div><h3 id="c-h-res">Results, 2026</h3>
        <ul class="big big-cat">${RESULTS.big.map(([n, t]) => `<li><b>${n}</b><span>${esc(t)}</span></li>`).join("")}</ul>
        <ul class="hon hon-cat">${RESULTS.toppers.map(([n, e, s]) => `<li><b>${esc(n)}</b><span>${esc(e)}</span><em>${esc(s)}</em></li>`).join("")}</ul>
        <p class="small-note">First names only, at families' request. Figures on this demo site are illustrative.</p></div>
    </section>
    <section class="cat-sec" id="c-timetable" aria-labelledby="c-h-tt" tabindex="-1">
      <p class="cat-n">IV</p>
      <div><h3 id="c-h-tt">Batch timings</h3>
        <div class="slots">${Object.entries(BATCH).map(([k, b]) => `<div><b>${b[0]}</b><span>${b[1]}</span><em>${COURSES.filter((c) => c.batches.includes(k)).map((c) => esc(c.spine)).join(", ")}</em></div>`).join("")}</div>
        <p class="small-note">Doubt clearing daily 3:00 to 4:30 pm. Closed on Mondays.</p></div>
    </section>
    <section class="cat-sec" id="c-fees" aria-labelledby="c-h-fees" tabindex="-1">
      <p class="cat-n">V</p>
      <div><h3 id="c-h-fees">Fees and scholarships</h3>
        <table class="feetab"><thead><tr><th>Course</th><th>Terms</th><th>Fee</th></tr></thead><tbody>${COURSES.map((c) => `<tr><td>${esc(c.title)}</td><td>${esc(c.feeNote)}</td><td>${inr(c.fee)}</td></tr>`).join("")}</tbody></table>
        <p class="small-note">All fees include GST. Scholarship test every Sunday in January, waivers from 10% to 60%. Sibling discount 10%.</p></div>
    </section>
    <section class="cat-sec" id="c-faq" aria-labelledby="c-h-faq" tabindex="-1">
      <p class="cat-n">VI</p>
      <div><h3 id="c-h-faq">What parents ask</h3>
        <div class="faq faq-cat">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div>
    </section>
    <section class="cat-sec cat-contact" id="c-enquire" aria-labelledby="c-h-enq" tabindex="-1">
      <p class="cat-n">VII</p>
      <div><h3 id="c-h-enq">Book a free counselling visit</h3>
        <div class="enq-wrap">
          <div class="enq-paper">${enquiryForm("cat")}</div>
          <aside class="visit">
            <svg class="map" viewBox="0 0 320 220" role="img" aria-label="Map placeholder showing the circle near a park in 3rd Block, Jayanagar">
              <rect width="320" height="220" rx="6" fill="#1b120b"/>
              <g stroke="#3a2a1b" stroke-width="10" fill="none"><path d="M0 60h320M0 150h320M80 0v220M210 0v220"/></g>
              <g stroke="#2a1d12" stroke-width="4" fill="none"><path d="M0 105h320M145 0v220M265 0v220M30 0v220"/></g>
              <rect x="152" y="112" width="50" height="32" rx="3" fill="#24331f"/><text x="177" y="132" text-anchor="middle" font-size="9" fill="#7d9a6a" font-family="Inter Tight Variable, sans-serif">Park</text>
              <circle cx="222" cy="118" r="22" fill="rgba(223,189,120,.12)"/>
              <path d="M222 96c-8 0-13 6-13 12 0 9 13 22 13 22s13-13 13-22c0-6-5-12-13-12z" fill="#dfbd78"/><circle cx="222" cy="108" r="4.5" fill="#1b120b"/>
              <text x="12" y="208" font-size="9" fill="#8a7558" font-family="JetBrains Mono Variable, monospace">MAP PLACEHOLDER · 3RD BLOCK, JAYANAGAR</text>
            </svg>
            <dl class="pg-dl visit-dl">
              <div><dt>Where</dt><dd>3rd Block, Jayanagar, Bengaluru, two lanes from the park</dd></div>
              <div><dt>Phone</dt><dd>+91 98XXX XXXXX</dd></div>
              <div><dt>Office</dt><dd>Tue to Sun, 9 am to 8 pm</dd></div>
              <div><dt>Email</dt><dd>hello@deepastudycircle.example</dd></div>
            </dl>
          </aside>
        </div></div>
    </section>`;
}

// ------------------------------------------------------------------ forms (local only)
function wireForms(root = document) {
  $$("form[data-enq]", root).forEach((f) => {
    if (f.dataset.wired) return; f.dataset.wired = "1";
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const ok = f.querySelector(".enq-ok");
      const bad = [];
      if (!d.name || !d.name.trim()) bad.push("the student's name");
      if (!d.phone || d.phone.replace(/\D/g, "").length < 6) bad.push("a phone number");
      if (!d.course) bad.push("a course");
      f.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
      if (bad.length) {
        if (!d.name.trim()) f.name.setAttribute("aria-invalid", "true");
        if (d.phone.replace(/\D/g, "").length < 6) f.phone.setAttribute("aria-invalid", "true");
        if (!d.course) f.course.setAttribute("aria-invalid", "true");
        ok.className = "enq-ok err"; ok.textContent = `Please add ${bad.join(", ")}.`; return;
      }
      const c = COURSES.find((x) => x.id === d.course);
      const ref = "DSC-" + String(Date.now()).slice(-5);
      ok.className = "enq-ok on";
      ok.innerHTML = `<b>Thank you, ${esc(d.name.trim())}.</b> Request ${ref} noted for ${esc(c ? c.title : "course advice")}, ${esc(BATCH[d.batch][0].toLowerCase())} batch${d.trial ? ", with two free trial classes" : ""}. In a real site Meera ma'am would call within a day. This demo sent nothing.`;
      f.querySelector(".enq-go").textContent = "Request noted";
      requestAnimationFrame(() => ok.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }));
    });
  });
}

// ------------------------------------------------------------------ reader
const reader = $("#reader"), tome = $("#tome"), cover = $("#tCover"), stage = $("#rdStage"), back = $("#rdBack");
const shadeF = $("#cShadeF"), shadeIn = $("#cShadeIn"), cIn = $(".c-in");
const st = { open: false, busy: false, i: 0, P: 440, H: 620, T: 80, single: false, lastFocus: null };

function layout() {
  const vw = innerWidth, vh = innerHeight;
  st.single = vw < 820;
  if (st.single) { st.P = Math.min(vw - 30, 460); st.H = Math.min(vh - 150, 720); }
  else { st.P = Math.min(500, (vw - 140) / 2); st.H = Math.min(vh - 150, st.P * 1.42, 700); }
  tome.style.setProperty("--P", st.P + "px");
  tome.style.setProperty("--H", st.H + "px");
  tome.style.setProperty("--T", st.T + "px");
  reader.classList.toggle("single", st.single);
}
const closedX = () => -st.P / 2;
const openX = () => (st.single ? -st.P / 2 : 0);

function fill(i) {
  const v = VOLS[i], pg = pages(v);
  $("#pLeft").innerHTML = pg.left;
  $("#pRight").innerHTML = pg.right;
  $("#cFront").innerHTML = coverHTML(v, true);
  $("#tSpine").innerHTML = `<span class="f sp st-${v.style}">${spineHTML(v)}</span>`;
  st.T = Math.max(36, Math.min(160, (v.t * st.H) / v.h));
  tome.style.setProperty("--T", st.T + "px");
  tome.style.setProperty("--k", (st.H / v.h).toFixed(4));
  tome.style.setProperty("--t", v.t); tome.style.setProperty("--h", v.h);
  tome.style.setProperty("--c", v.cloth.css);
  tome.style.setProperty("--cd", v.cloth.dark);
  tome.style.setProperty("--marble", `url(${marbleFor(v)})`);
  tome.classList.toggle("light", !!v.cloth.light);
  $("#rdCount").textContent = `${v.roman} of ${ROMAN[N - 1]}`;
  $$(".pg-in", reader).forEach((p) => (p.scrollTop = 0));
  wireForms(reader);
}
const shelfBook = (i) => $(`.bk[data-i="${i}"]`);
function shade(a) {
  const k = Math.abs(a) / 180;
  shadeF.style.opacity = (Math.sin(k * Math.PI) * 0.55).toFixed(3);
  shadeIn.style.opacity = ((1 - k) * 0.7).toFixed(3);
  if (st.single) cIn.style.opacity = k > 0.62 ? Math.max(0, 1 - (k - 0.62) / 0.3).toFixed(3) : 1;
}
function startPose(i) {
  const b = shelfBook(i), sp = b && b.querySelector(".sp");
  const sr = stage.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
  if (!sp) return { x: 0, y: innerHeight * 0.6, scale: 0.4, rotationY: 90, opacity: 0 };
  const r = sp.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return { x: closedX(), y: innerHeight * 0.55, scale: 0.5, rotationY: 70, opacity: 0 };
  const s = r.height / st.H;
  return { x: r.left + r.width / 2 + (s * st.T) / 2 - cx, y: r.top + r.height / 2 - cy, scale: s, rotationY: 90, opacity: 1 };
}
function setAway(i, on) { const b = shelfBook(i); if (b) b.parentElement.classList.toggle("away", on); }

function open(i, opener) {
  if (st.busy) return;
  if (st.open) { if (i !== st.i) turnTo(i); return; }
  st.busy = true; st.open = true; st.i = i; st.lastFocus = opener || shelfBook(i);
  layout(); fill(i);
  reader.hidden = false; document.body.classList.add("reading");
  const from = startPose(i);
  setAway(i, true);
  gsap.killTweensOf([tome, cover, back]);
  gsap.set(cover, { rotationY: 0 }); shade(0); cIn.style.opacity = 1;
  gsap.set(tome, from);
  const d = reduced ? 0 : 1;
  const tl = gsap.timeline({ onComplete: () => { st.busy = false; $("#rdClose").focus({ preventScroll: true }); } });
  tl.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.5 * d || 0.01 }, 0)
    .fromTo(".rd-ui, .rd-close", { opacity: 0 }, { opacity: 1, duration: 0.4 * d || 0.01 }, 0.9 * d)
    .to(tome, { x: closedX(), y: 0, scale: 1, rotationY: 0, opacity: 1, duration: 0.95 * d || 0.01, ease: "power3.inOut" }, 0)
    .to(tome, { z: 90, duration: 0.47 * d || 0.01, ease: "sine.out", yoyo: true, repeat: 1 }, 0)
    .to(cover, { rotationY: -180, duration: 1.05 * d || 0.01, ease: "power2.inOut", onUpdate() { shade(gsap.getProperty(cover, "rotationY")); } }, 0.85 * d)
    .to(tome, { x: openX(), duration: 1.05 * d || 0.01, ease: "power2.inOut" }, 0.85 * d);
}
function close() {
  if (!st.open || st.busy) return;
  st.busy = true;
  const i = st.i, d = reduced ? 0 : 1, to = startPose(i);
  const tl = gsap.timeline({
    onComplete: () => {
      reader.hidden = true; document.body.classList.remove("reading"); setAway(i, false);
      st.open = false; st.busy = false; motes.wake && motes.wake();
      const f = st.lastFocus && !st.lastFocus.classList.contains("bk") && document.contains(st.lastFocus) ? st.lastFocus : shelfBook(i);
      f && requestAnimationFrame(() => f.focus({ preventScroll: true }));
    },
  });
  tl.to(".rd-ui, .rd-close", { opacity: 0, duration: 0.25 * d || 0.01 }, 0)
    .to(cover, { rotationY: 0, duration: 0.8 * d || 0.01, ease: "power2.inOut", onUpdate() { shade(gsap.getProperty(cover, "rotationY")); } }, 0)
    .to(tome, { x: closedX(), duration: 0.8 * d || 0.01, ease: "power2.inOut" }, 0)
    .to(tome, { ...to, duration: 0.75 * d || 0.01, ease: "power3.inOut" }, 0.8 * d)
    .to(back, { opacity: 0, duration: 0.6 * d || 0.01 }, 0.9 * d);
}
function turnTo(i) {
  if (st.busy || i === st.i) return;
  st.busy = true;
  const d = reduced ? 0 : 1, prev = st.i;
  const tl = gsap.timeline({ onComplete: () => { st.busy = false; } });
  tl.to(cover, { rotationY: 0, duration: 0.5 * d || 0.01, ease: "power2.in", onUpdate() { shade(gsap.getProperty(cover, "rotationY")); } })
    .to(tome, { x: closedX(), duration: 0.5 * d || 0.01, ease: "power2.in" }, 0)
    .to(tome, { rotationY: i > prev ? -14 : 14, z: -40, duration: 0.22 * d || 0.01, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.45 * d)
    .add(() => { setAway(prev, false); st.i = i; fill(i); setAway(i, true); cIn.style.opacity = 1; }, 0.6 * d)
    .to(cover, { rotationY: -180, duration: 0.8 * d || 0.01, ease: "power2.out", onUpdate() { shade(gsap.getProperty(cover, "rotationY")); } }, 0.9 * d)
    .to(tome, { x: openX(), duration: 0.8 * d || 0.01, ease: "power2.out" }, 0.9 * d);
}
const step = (k) => (st.open ? turnTo((st.i + k + N) % N) : null);

// ------------------------------------------------------------------ motes (dust in the lamp light)
function motes() {
  const cv = $("#motes"), cx = cv.getContext("2d");
  if (reduced) { cv.remove(); return; }
  const n = coarse || innerWidth < 820 ? 26 : 70; let W, H, dpr, raf = 0, ps = [];
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; };
  size(); addEventListener("resize", size);
  for (let k = 0; k < n; k++) ps.push({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.4, s: 0.2 + Math.random() * 0.8, p: Math.random() * 6.28 });
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; tick(); }).observe($("#top"));
  document.addEventListener("visibilitychange", tick);
  function tick() { if (!raf && visible && !document.hidden && !st.open) raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = 0;
    cx.clearRect(0, 0, W, H);
    for (const q of ps) {
      q.y -= 0.00006 * q.s * 16; q.x += Math.sin(t * 0.0003 * q.s + q.p) * 0.00012;
      if (q.y < -0.02) { q.y = 1.02; q.x = Math.random(); }
      const px = q.x * W, py = q.y * H;
      const cone = Math.max(0, 1 - Math.abs(q.x - (innerWidth < 820 ? 0.5 : 0.66)) / 0.42) * (0.35 + 0.65 * (1 - q.y));
      const a = cone * (0.35 + 0.35 * Math.sin(t * 0.002 * q.s + q.p));
      if (a <= 0.01) continue;
      cx.fillStyle = `rgba(255,214,150,${a.toFixed(3)})`;
      cx.beginPath(); cx.arc(px, py, q.r * dpr, 0, 6.283); cx.fill();
    }
    tick();
  }
  motes.wake = tick;
  tick();
}

// ------------------------------------------------------------------ wiring
function goEnquire(courseId) {
  pref = courseId || "";
  const k = IDX.enquire;
  if (st.open) turnTo(k);
}
function wire() {
  const slip = $("#slip");
  const showSlip = (v) => {
    slip.classList.add("on");
    const extra = v.c ? ` · ${inr(v.c.fee)}` : "";
    slip.innerHTML = `<span class="slip-k">Book ${v.roman} · ${esc(v.kind)}</span><span class="slip-t"><b>${esc(v.title)}</b> ${esc(v.sub)}${extra}</span><span class="slip-a">${coarse ? "Tap to open" : "Click to open"}</span>`;
  };
  $$(".bk").forEach((b) => {
    const v = VOLS[+b.dataset.i];
    b.addEventListener("pointerenter", () => showSlip(v));
    b.addEventListener("focus", () => showSlip(v));
    b.addEventListener("click", () => open(v.n, b));
  });
  document.addEventListener("click", (e) => {
    const ask = e.target.closest("[data-ask]"); if (ask) { goEnquire(ask.dataset.ask); return; }
    const o = e.target.closest(".open-vol"); if (o) { open(+o.dataset.i, o); return; }
    const a = e.target.closest("a[href^='#']"); if (!a || st.open) return;
    const id = a.getAttribute("href").slice(1), t = document.getElementById(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", "#" + id);
    if (t.matches("[tabindex]")) setTimeout(() => t.focus({ preventScroll: true }), reduced ? 0 : 600);
  });
  $("#openFirst").addEventListener("click", (e) => open(0, e.currentTarget));
  $("#rdClose").addEventListener("click", close);
  back.addEventListener("click", close);
  $("#rdPrev").addEventListener("click", () => step(-1));
  $("#rdNext").addEventListener("click", () => step(1));
  addEventListener("keydown", (e) => {
    if (!st.open) return;
    const typing = e.target.closest && e.target.closest("input, textarea, select");
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowRight" && !typing) step(1);
    else if (e.key === "ArrowLeft" && !typing) step(-1);
    else if (e.key === "Tab") {
      const f = $$("a[href], button, input, select, textarea, summary", reader).filter((x) => x.offsetParent !== null || x.closest(".tome"));
      const vis = f.filter((x) => !x.closest(".c-in") || !st.single);
      const first = vis[0], last = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let sx = null;
  stage.addEventListener("touchstart", (e) => { sx = e.target.closest("input, textarea, select, details") ? null : e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  });
  addEventListener("resize", () => {
    if (!st.open || st.busy) return;
    layout(); gsap.set(tome, { x: openX(), y: 0, scale: 1, rotationY: 0, z: 0 }); shade(-180);
  });
  wireForms(document);
}

// ------------------------------------------------------------------ boot
const loader = $("#loader"), lbar = $("#lbar");
let done = false;
const finish = () => {
  if (done) return; done = true;
  loader.classList.add("gone"); setTimeout(() => loader.remove(), 900);
  document.body.classList.add("ready");
};
const failsafe = setTimeout(finish, 2600);
const prog = (p) => { lbar.style.transform = `scaleX(${p})`; };

async function boot() {
  prog(0.15);
  renderCatalogue(); renderShelf();
  prog(0.3);
  try {
    await Promise.race([Promise.all([document.fonts.load('600 40px "Fraunces Variable"'), document.fonts.load('italic 400 40px "Fraunces Variable"'), document.fonts.load('400 16px "Inter Tight Variable"')]), new Promise((r) => setTimeout(r, 1200))]);
  } catch (e) { /* system fonts are fine */ }
  prog(0.55);
  await new Promise((r) => requestAnimationFrame(r));
  try { bakeTextures(); } catch (e) { console.warn("textures skipped", e); }
  prog(0.9);
  wire(); layout(); motes();
  const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  prog(1);
  clearTimeout(failsafe);
  setTimeout(finish, reduced ? 0 : 250);
  const h = location.hash.slice(1);
  if (h.startsWith("book-")) { const k = IDX[h.slice(5)]; if (k != null) setTimeout(() => open(k), 900); }
}
boot();
