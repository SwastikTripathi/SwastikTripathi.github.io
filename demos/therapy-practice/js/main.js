import { VERT, FRAG } from "./shader.js";
import { startSky } from "./sky.js";

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const inr = (n) => "₹" + n.toLocaleString("en-IN");

// ------------------------------------------------------------------ content
const HELP = [
  ["Anxiety", "Racing thoughts, panic, sleep that will not come, the 3 am spiral about work or health."],
  ["Low mood", "Burnout, flatness, losing interest in things you used to love, feeling far from people."],
  ["Relationships", "Couples, parents, in-laws, friendships that hurt. Patterns you keep repeating."],
  ["Grief and change", "Loss, a move, a breakup, a new baby, a diagnosis. Life rearranging itself."],
  ["Self-worth", "The inner critic, people-pleasing, identity, and figuring out what you actually want."],
];
const THERAPISTS = [
  { id: "nandini", name: "Dr. Nandini", cred: "Clinical psychologist, RCI registered", meta: ["14 years", "In person and online"], color: "#c9a86a",
    tag: "Steady, structured, quietly funny.", blurb: "Nandini founded Antarang after a decade in hospital psychiatry departments. She works with anxiety, OCD, depression and adults who have tried therapy before and want something more structured.",
    stack: ["CBT", "ACT", "Exposure work"], lang: "English, Kannada, Hindi" },
  { id: "arjun", name: "Arjun", cred: "Counselling psychologist, MA, MPhil", meta: ["9 years", "Evenings and Saturdays"], color: "#8fb4ff",
    tag: "For people who think for a living.", blurb: "Arjun sees a lot of founders, engineers and students. His sessions are conversational and he is good at slowing down a mind that will not stop analysing itself.",
    stack: ["Psychodynamic", "Mindfulness", "Schema therapy"], lang: "English, Hindi, Marathi" },
  { id: "farah", name: "Farah", cred: "Couples and family therapist, MSc", meta: ["11 years", "In person"], color: "#e39a8b",
    tag: "Two people, one room, both heard.", blurb: "Farah works with couples before marriage, during difficult years and through separation, and with families navigating caregiving or a child coming out.",
    stack: ["Emotionally focused", "Systemic", "Narrative"], lang: "English, Urdu, Hindi" },
  { id: "sneha", name: "Sneha", cred: "Child and adolescent counsellor, MA", meta: ["7 years", "Weekdays after school"], color: "#9fd3a8",
    tag: "Teenagers talk to her. Really.", blurb: "Sneha works with young people from 11 to 19 on exam stress, school refusal, friendships, screens and self-harm, and runs parent sessions alongside.",
    stack: ["Play and art based", "CBT for teens", "Parent coaching"], lang: "English, Tamil, Kannada" },
];
const APPROACHES = [
  ["CBT", "Cognitive behavioural therapy", "Practical tools for anxiety and low mood. Homework, but the kind that helps."],
  ["ACT", "Acceptance and commitment", "Making room for hard feelings and moving toward what matters anyway."],
  ["Depth", "Psychodynamic therapy", "Looking at where the patterns started, so they loosen their grip."],
  ["Trauma", "EMDR and trauma-informed care", "Slow, paced work on memories that still feel present. Only with trained staff."],
  ["Couples", "Emotionally focused couples work", "Getting underneath the same old argument to what each of you needs."],
];
const FEES = [
  { k: "First session", p: 1500, d: "50 minutes. We listen, ask, and agree whether we are the right fit. No pressure to continue.", star: true },
  { k: "Individual", p: 2200, d: "50 minutes in person. Online video sessions are ₹1,900." },
  { k: "Couples", p: 3200, d: "75 minutes, in person or online, with both partners." },
  { k: "Teens (11 to 19)", p: 2000, d: "50 minutes, plus a parent check-in every fourth session." },
];
const STEPS = [
  ["Day 1", "You fill the short form below. It asks only what we need to match you."],
  ["Within a day", "A 10-minute call from our coordinator, Rashmi, to suggest a therapist and a time."],
  ["Week 1", "Your first session. Questions, history, and what you hope will change."],
  ["Week 2 on", "Weekly or fortnightly sessions, with a review every sixth session."],
];
const FAQ = [
  ["How do I know therapy will help?", "Most people notice a difference within six to eight sessions. In the first session we will tell you honestly if someone else would suit you better, and refer you."],
  ["Do you prescribe medication?", "No. Our psychologists do not prescribe. If medication may help, we refer you to a psychiatrist we trust and coordinate with them, with your consent."],
  ["Will my family or employer find out?", "No. We do not share anything with anyone without your written consent. Invoices simply say 'professional services'."],
  ["Can I switch therapists?", "Yes, at any point, and without having to explain. Fit matters more than anything else."],
];

function renderHero() {
  $("#heroName").innerHTML = `<span>Antarang</span><em>Counselling</em>`;
  $("#heroRole").textContent = "Counselling · Psychotherapy · Couples · Teens";
  $("#heroHead").textContent = "A quiet room to look at what is inside, with someone trained to listen.";
  $("#heroIntro").textContent = "A small practice of four psychologists in Jayanagar, Bengaluru, and online across India. We work with adults, couples and teenagers on anxiety, low mood, relationships and the big changes life throws at you.";
  $("#heroStatus").textContent = "Taking new clients. First sessions open this Wednesday and Saturday.";
  $("#heroLoc").textContent = "Jayanagar, Bengaluru and online";
}

function renderSections() {
  let h = "";
  h += `
  <section class="sec" id="help" aria-labelledby="h-help">
    <header class="sec-head reveal">
      <p class="kicker">Room I</p>
      <h2 id="h-help">What people bring</h2>
      <p class="sec-note">You do not need a diagnosis or a crisis to start. Most people come because something feels heavier than it should.</p>
    </header>
    <ol class="strengths">
      ${HELP.map((s, i) => `
      <li class="reveal" style="--d:${i * 70}ms">
        <span class="num">${ROMAN[i]}</span>
        <h3>${esc(s[0])}</h3>
        <p>${esc(s[1])}</p>
      </li>`).join("")}
    </ol>
  </section>`;

  h += `
  <section class="sec" id="therapists" aria-labelledby="h-therapists">
    <header class="sec-head reveal">
      <p class="kicker">Room II</p>
      <h2 id="h-therapists">The therapists</h2>
      <p class="sec-note">Four of us, all with a master's degree or more and supervised every month. Each one gets a small galaxy instead of a headshot.</p>
    </header>
    <div class="works">
      ${THERAPISTS.map((p, i) => `
      <article class="work reveal" id="t-${p.id}" style="--acc:${p.color}" aria-labelledby="tn-${p.id}">
        <div class="w-orb"><canvas data-color="${p.color}" data-seed="${i + 3}" aria-hidden="true"></canvas></div>
        <div class="w-meta">
          <p class="acc">No. ${pad(i + 1)}</p>
          ${p.meta.map((m) => `<p>${esc(m)}</p>`).join("")}
        </div>
        <div class="w-body">
          <h3 id="tn-${p.id}">${esc(p.name)}</h3>
          <p class="w-role">${esc(p.cred)}</p>
          <p class="w-tag">${esc(p.tag)}</p>
          <p class="w-blurb">${esc(p.blurb)}</p>
        </div>
        <div class="w-side">
          <p class="lab">Works with</p>
          <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          <p class="lab lab2">Languages</p>
          <p class="langs">${esc(p.lang)}</p>
          <a class="w-link" href="#book" data-ther="${esc(p.name)}">Book with ${esc(p.name.replace("Dr. ", ""))}<span aria-hidden="true"> →</span></a>
        </div>
      </article>`).join("")}
    </div>
  </section>`;

  h += `
  <section class="sec" id="approaches" aria-labelledby="h-approaches">
    <header class="sec-head reveal">
      <p class="kicker">Room III</p>
      <h2 id="h-approaches">How we work</h2>
      <p class="sec-note">Evidence-based approaches, chosen for you rather than for us. We explain the why in plain words.</p>
    </header>
    <ul class="writing approaches">
      ${APPROACHES.map((a, i) => `
      <li class="reveal" style="--d:${i * 80}ms">
        <div class="ap">
          <span class="wr-where">${esc(a[0])}</span>
          <span class="wr-title">${esc(a[1])}</span>
          <span class="ap-d">${esc(a[2])}</span>
        </div>
      </li>`).join("")}
    </ul>
  </section>`;

  h += `
  <section class="sec" id="fees" aria-labelledby="h-fees">
    <header class="sec-head reveal">
      <p class="kicker">Room IV</p>
      <h2 id="h-fees">Session fees</h2>
      <p class="sec-note">Paid after each session by UPI or card. Ask about our reduced-fee hours for students and caregivers.</p>
    </header>
    <div class="fees">
      ${FEES.map((f, i) => `
      <div class="fee reveal${f.star ? " star" : ""}" style="--d:${i * 70}ms">
        <p class="fee-k">${esc(f.k)}</p>
        <p class="fee-p">${inr(f.p)}</p>
        <p class="fee-d">${esc(f.d)}</p>
      </div>`).join("")}
    </div>
    <p class="fee-note reveal">Cancel or move a session up to 24 hours before at no charge. Later cancellations are charged at half the fee.</p>
  </section>`;

  h += `
  <section class="sec" id="book" aria-labelledby="h-book">
    <header class="sec-head reveal">
      <p class="kicker">Room V</p>
      <h2 id="h-book">Book a first session</h2>
      <p class="sec-note">Two minutes. Share only what you are comfortable with; we will ask the rest in person.</p>
    </header>
    <div class="book-grid">
      <ol class="prov steps reveal">
        ${STEPS.map((t) => `<li><span class="when">${esc(t[0])}</span><span class="what">${esc(t[1])}</span></li>`).join("")}
      </ol>
      <div class="book-card reveal">
        <form id="bookForm" class="form" novalidate>
          <label class="f"><span>Who would you like to see?</span>
            <select id="fTher"><option>Match me with someone</option>${THERAPISTS.map((t) => `<option>${esc(t.name)}</option>`).join("")}</select></label>
          <fieldset class="f chips"><legend>Session for</legend>
            ${["Myself", "Us, as a couple", "My teenager"].map((s, k) => `<label><input type="radio" name="who" value="${s}"${k ? "" : " checked"}><span>${s}</span></label>`).join("")}
          </fieldset>
          <fieldset class="f chips"><legend>How</legend>
            ${["In person, Jayanagar", "Online video"].map((s, k) => `<label><input type="radio" name="mode" value="${s}"${k ? "" : " checked"}><span>${s}</span></label>`).join("")}
          </fieldset>
          <fieldset class="f chips"><legend>Days that usually work</legend>
            ${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((s) => `<label><input type="checkbox" name="days" value="${s}"><span>${s}</span></label>`).join("")}
          </fieldset>
          <div class="f2">
            <label class="f"><span>First name</span><input id="fName" autocomplete="given-name" placeholder="Or any name you like"></label>
            <label class="f"><span>Mobile or email</span><input id="fReach" autocomplete="email" placeholder="+91 98XXX XXXXX"></label>
          </div>
          <label class="f"><span>Anything you would like us to know (optional)</span><textarea id="fNote" rows="3" placeholder="A line is plenty."></textarea></label>
          <p class="ferr" id="fErr" role="alert" hidden></p>
          <button class="btn solid" type="submit">Request a first session</button>
          <p class="fine">Demo site: this form confirms on this page only and sends nothing anywhere.</p>
        </form>
        <div id="bookDone" class="done" hidden tabindex="-1">
          <p class="kicker">Request noted</p>
          <p class="done-t" id="doneT"></p>
          <p class="fine">Demo only: nothing was sent. At the real practice, Rashmi would call within one working day.</p>
          <button class="btn" type="button" id="bookAgain">Start again</button>
        </div>
      </div>
    </div>
  </section>`;

  h += `
  <section class="sec" id="privacy" aria-labelledby="h-privacy">
    <header class="sec-head reveal">
      <p class="kicker">Room VI</p>
      <h2 id="h-privacy">What stays in the room</h2>
      <p class="sec-note">Privacy is the whole point of therapy, so here is exactly how we handle it.</p>
    </header>
    <div class="priv">
      <ul class="priv-list reveal">
        <li><b>Confidential by default.</b> What you say is not shared with family, employers or insurers without your written consent.</li>
        <li><b>Notes kept minimal.</b> Session notes are brief, stored encrypted, and you can ask to read them.</li>
        <li><b>The one exception.</b> If we believe you or someone else is at serious risk of harm, we may need to involve others. We will always tell you first where we can.</li>
        <li><b>Online, never recorded.</b> Video sessions run on an encrypted service and are never recorded or transcribed.</li>
      </ul>
      <aside class="crisis reveal" aria-labelledby="h-crisis">
        <p class="kicker" id="h-crisis">If you are in crisis right now</p>
        <p class="crisis-t">We are not an emergency service and cannot respond to messages around the clock.</p>
        <p>If you or someone you know is in immediate danger or thinking about ending their life, please contact your local emergency services or go to the nearest hospital emergency department now. You can also call a trusted friend or family member to be with you.</p>
      </aside>
    </div>
    <div class="faq reveal">
      ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
    </div>
  </section>`;

  h += `
  <section class="sec contact" id="contact" aria-labelledby="h-contact">
    <div class="c-in reveal">
      <p class="kicker">Visit</p>
      <h2 id="h-contact">Come as you are.</h2>
      <a class="c-mail" href="#book">Book a first session</a>
      <p class="c-status"><span class="dot" aria-hidden="true"></span>Jayanagar 4th Block area, Bengaluru. Exact address shared after booking. Ground floor, step-free.</p>
      <ul class="c-links">
        <li><a href="tel:+910000000000">+91 98XXX XXXXX</a></li>
        <li><span class="c-pill">Mon to Fri 9 to 8</span></li>
        <li><span class="c-pill">Sat 9 to 2</span></li>
      </ul>
    </div>
    <footer class="foot">
      <p>Antarang Counselling · Jayanagar, Bengaluru</p>
      <p>The marble and the galaxy are drawn live in your browser. No photographs, no faces.</p>
    </footer>
  </section>`;

  $("#content").innerHTML = h;
}

function booking() {
  const form = $("#bookForm"), done = $("#bookDone"), err = $("#fErr");
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-ther]"); if (a) $("#fTher").value = a.dataset.ther;
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fName").value.trim(), reach = $("#fReach").value.trim();
    let msg = "";
    if (!name) msg = "Any name is fine, so Rashmi knows who she is calling.";
    else if (reach.replace(/\D/g, "").length < 10 && !/@/.test(reach)) msg = "Please add a mobile number or an email so we can reach you.";
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;
    const ther = $("#fTher").value, mode = form.querySelector("input[name=mode]:checked").value.toLowerCase();
    const days = [...form.querySelectorAll("input[name=days]:checked")].map((d) => d.value);
    $("#doneT").textContent = `Thank you, ${name}. ${ther === "Match me with someone" ? "We will match you with a therapist" : "We have asked " + ther} for a first session, ${mode}${days.length ? ", on a " + days.join(" or ") : ""}.`;
    form.hidden = true; done.hidden = false; done.focus();
  });
  $("#bookAgain").addEventListener("click", () => { form.reset(); done.hidden = true; form.hidden = false; });
}

// tiny per-project galaxies, drawn once on 2D canvas
function drawOrbs() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  document.querySelectorAll(".w-orb canvas").forEach((cv) => {
    const S = 132; cv.width = S * dpr; cv.height = S * dpr;
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const col = cv.dataset.color; let seed = +cv.dataset.seed * 9301;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const cx = S / 2, cy = S / 2;
    const halo = g.createRadialGradient(cx, cy, 0, cx, cy, S / 2);
    halo.addColorStop(0, hexA(col, 0.32)); halo.addColorStop(0.45, hexA(col, 0.08)); halo.addColorStop(1, hexA(col, 0));
    g.fillStyle = halo; g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = "lighter";
    const arms = 2 + (+cv.dataset.seed % 2), tilt = 0.45 + rnd() * 0.25, rot0 = rnd() * 6.28;
    for (let i = 0; i < 1500; i++) {
      const r = Math.pow(rnd(), 1.2) * S * 0.47;
      const arm = Math.floor(rnd() * arms);
      const a = rot0 + arm * (6.283 / arms) + Math.log(r + 2) * 2.3 + (rnd() - 0.5) * (0.75 - 0.6 * r / S);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * tilt;
      const s = rnd() < 0.05 ? 1.4 : rnd() < 0.5 ? 0.75 : 0.5;
      const w = r < S * 0.08 ? "#fff4df" : (rnd() < 0.7 ? col : "#dfe8ff");
      g.globalAlpha = Math.max(0.08, 0.3 + rnd() * 0.7 * (1 - r / (S * 0.5)));
      g.fillStyle = w; g.beginPath(); g.arc(x, y, s, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;
    const core = g.createRadialGradient(cx, cy, 0, cx, cy, S * 0.12);
    core.addColorStop(0, "rgba(255,246,228,0.95)"); core.addColorStop(1, "rgba(255,246,228,0)");
    g.fillStyle = core; g.beginPath(); g.ellipse(cx, cy, S * 0.12, S * 0.12 * tilt * 1.4, 0, 0, 6.283); g.fill();
  });
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function revealOnScroll() {
  const els = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach((e) => io.observe(e));
}

// ------------------------------------------------------------------ WebGL bust
const CAMY = -0.72, CAMD = 9.0, FOC = 1.9;

function startGL() {
  const hero = $("#hero");
  const cv = $("#gl");
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) { document.body.classList.add("no-gl"); return null; }

  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ["uRes", "uTime", "uLens", "uLensOn", "uTurn", "uOffset", "uZoom", "uQuality", "uScale"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

  const phone = coarse || innerWidth < 700;
  const maxScale = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5);
  let scale = maxScale;
  let W = 0, H = 0;
  const layout = { off: [0, 0], zoom: 1 };

  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    gl.viewport(0, 0, cv.width, cv.height);
    const aspect = W / H;
    if (aspect > 1.05) { layout.off = [Math.min(0.24 * aspect, 0.5), -0.015]; layout.zoom = aspect > 1.4 ? 1.0 : 0.92; }
    else if (aspect > 0.75) { layout.off = [0.18 * aspect, 0.02]; layout.zoom = 0.86; }
    else { layout.off = [0.0, 0.03]; layout.zoom = 0.95; }
  }
  resize();
  addEventListener("resize", resize);

  // world point -> css px inside the hero
  const toScreen = (x, y) => [
    0.5 * W + (layout.off[0] + layout.zoom * x * FOC / CAMD) * H,
    0.5 * H - (layout.off[1] + layout.zoom * (y - CAMY) * FOC / CAMD) * H,
  ];

  // pointer state
  const lens = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 1, r: 0 };
  let lastInput = -1e9, userActive = false, inHero = false;
  const headPos = () => toScreen(0.0, 0.2);
  [lens.x, lens.y] = headPos(); lens.tx = lens.x; lens.ty = lens.y;

  const setFromEvent = (e) => {
    const r = cv.getBoundingClientRect();
    lens.tx = e.clientX - r.left; lens.ty = e.clientY - r.top;
    lastInput = performance.now(); userActive = true; lens.ton = 1;
  };
  hero.addEventListener("pointermove", (e) => { inHero = true; setFromEvent(e); });
  hero.addEventListener("pointerdown", (e) => { inHero = true; setFromEvent(e); });
  hero.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { inHero = false; lastInput = performance.now() - 1200; } });

  // keyboard: the lens can be steered with arrows when the stage is focused
  const stage = $("#stage");
  stage.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!k) return;
    e.preventDefault();
    if (!userActive) { lens.tx = lens.x; lens.ty = lens.y; }
    lens.tx = Math.min(W, Math.max(0, lens.tx + k[0])); lens.ty = Math.min(H, Math.max(0, lens.ty + k[1]));
    lastInput = performance.now() + 4000; userActive = true;
  });

  let running = true, visible = true, t0 = performance.now(), last = t0, firstFrame = false;
  let frameAvg = 16.7, slowN = 0, fastN = 0;
  const yaw0 = -0.5;
  const turn = { x: yaw0, y: 0.03 };

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = reduced ? 8.0 + (now - t0) / 1000 * 0.15 : (now - t0) / 1000;

    // adaptive resolution keeps the frame inside budget
    frameAvg += (dt * 1000 - frameAvg) * 0.08;
    if (frameAvg > 21) { if (++slowN > 25 && scale > 0.55) { scale = Math.max(0.55, scale - 0.1); resize(); slowN = 0; frameAvg = 16.7; } } else slowN = 0;
    if (frameAvg < 17.6) { if (++fastN > 180 && scale < maxScale) { scale = Math.min(maxScale, scale + 0.05); resize(); fastN = 0; } } else fastN = 0;

    const idle = now - lastInput > 1600;
    if (idle && !reduced) {
      // attract mode: the lens drifts across the skull on its own
      const s = (now - t0) / 1000;
      const [hx, hy] = toScreen(0.12 + 0.3 * Math.sin(s * 0.55 - 1.9), 0.3 + 0.24 * Math.sin(s * 0.83 - 2.9));
      lens.tx = hx; lens.ty = hy; lens.ton = 1;
    } else if (idle && reduced) {
      [lens.tx, lens.ty] = headPos(); lens.ton = 1;
    }
    const k = 1 - Math.exp(-dt * (idle ? 3.2 : 14));
    lens.x += (lens.tx - lens.x) * k; lens.y += (lens.ty - lens.y) * k;
    lens.on += (lens.ton - lens.on) * (1 - Math.exp(-dt * 4));
    const baseR = Math.min(W, H) * (W < 700 ? 0.25 : 0.175);
    lens.r = Math.max(70, Math.min(190, baseR));

    // the bust turns a little toward the lens
    const tx = yaw0 + ((lens.x / W) - 0.6) * (W < 700 ? 0.3 : 0.38);
    const ty = 0.03 + ((lens.y / H) - 0.45) * 0.14;
    const kt = 1 - Math.exp(-dt * 1.6);
    turn.x += (tx - turn.x) * kt; turn.y += (ty - turn.y) * kt;

    gl.uniform2f(U.uRes, cv.width, cv.height);
    gl.uniform1f(U.uTime, t);
    gl.uniform3f(U.uLens, lens.x * scale, (H - lens.y) * scale, lens.r * scale);
    gl.uniform1f(U.uLensOn, lens.on);
    gl.uniform2f(U.uTurn, turn.x, turn.y);
    gl.uniform2f(U.uOffset, layout.off[0], layout.off[1]);
    gl.uniform1f(U.uZoom, layout.zoom);
    gl.uniform1f(U.uQuality, phone ? 0 : 1);
    gl.uniform1f(U.uScale, scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!firstFrame) { firstFrame = true; hideLoader(); }
  }
  lens.on = reduced ? 1 : 0;

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.hidden; }, { threshold: 0 });
  io.observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) visible = false;
    else { const r = hero.getBoundingClientRect(); visible = r.bottom > 0 && r.top < innerHeight; }
  });
  requestAnimationFrame(frame);
  return { stop: () => (running = false) };
}

// ------------------------------------------------------------------ chrome
function hideLoader() { const l = $("#loader"); if (l && !l.classList.contains("gone")) l.classList.add("gone"); }

function nav() {
  const top = $(".top");
  const onScroll = () => top.classList.toggle("solid", scrollY > innerHeight * 0.7);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
}

renderHero();
renderSections();
booking();
drawOrbs();
revealOnScroll();
nav();
setTimeout(hideLoader, 2500);
startSky({ reduced });
try { startGL(); } catch (err) { console.warn(err); document.body.classList.add("no-gl"); hideLoader(); }
