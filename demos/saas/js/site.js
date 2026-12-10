// Slotwala: the marketing site that lives inside the screen. Its first viewport is the live product,
// and the "mirror" paints that viewport onto a canvas so the 3D screen shows exactly what you land on.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inr = (n) => "₹ " + Math.round(n).toLocaleString("en-IN");
const TICK = "Dental clinics · Salons · Physiotherapy · Skin clinics · Spas · Pet groomers · Yoga studios · Tutors · Eye clinics · ";

const today = new Date();
const DAY = today.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const APPTS = [
  ["10:00", "Ananya R.", "Haircut and blow-dry", "", "Paid · UPI", "ok"],
  ["10:30", "Farhan S.", "Beard trim", "", "Confirmed on WhatsApp", "wa"],
  ["11:15", "Lakshmi P.", "Root canal, sitting 2", "", "Reminder sent", "rem"],
  ["12:00", "Rohit M.", "Physio, knee", "", "Confirmed on WhatsApp", "wa"],
  ["12:45", "Meher K.", "Facial, hydra", "", "Paid · UPI", "ok"],
  ["14:00", "Joseph T.", "Consultation", "", "Rescheduled by patient", "rs"],
];

export const FEATURES = [
  ["Booking on WhatsApp", "Customers message your number. Slotwala replies with open slots, books the one they tap and puts it on the right calendar. No app for them to download."],
  ["Reminders that work", "A reminder the evening before and two hours before, with buttons to confirm or move. Our clinics see about a third fewer no-shows in the first month."],
  ["UPI links, not chasing", "Send a payment link with the booking or after the visit. Takes deposits for long sittings. Money lands in your own account, not ours."],
  ["GST invoices in one tap", "Proper tax invoices with your GSTIN, HSN codes and a running number, sent to the customer on WhatsApp and saved for your CA."],
  ["Every chair, one calendar", "Each stylist, doctor or therapist gets their own column, hours and leave. Front desk sees the whole day; staff see their own."],
  ["A report at 9 pm", "Bookings, money collected, no-shows and tomorrow's first slot, sent to the owner's WhatsApp every night. In English, Hindi, Kannada or Tamil."],
];
export const PLANS = [
  { k: "solo", name: "Solo", m: 499, who: "One chair, one doctor, one you.", items: ["1 staff calendar", "300 bookings a month", "WhatsApp booking and reminders", "UPI payment links"], cta: "Start free" },
  { k: "studio", name: "Studio", m: 1499, who: "Most salons and clinics.", items: ["Up to 8 staff calendars", "Unlimited bookings", "GST invoices and daily report", "Deposits and packages", "Hindi, Kannada and Tamil replies"], cta: "Start free", hot: true },
  { k: "multi", name: "Multi-branch", m: 3999, who: "Two or more locations.", items: ["Unlimited staff and branches", "Central customer list", "Branch-wise reports", "Priority support on WhatsApp", "Onboarding call with our team"], cta: "Talk to us" },
];
export const FAQ = [
  ["Do my customers need to install anything?", "No. They talk to your business number on WhatsApp like they already do. Slotwala sits behind it and does the booking and the reminders."],
  ["Can I keep my existing WhatsApp number?", "Yes. We move it to the WhatsApp Business Platform for you, usually in a day. Your chat history on the phone stays as it is."],
  ["Who pays for WhatsApp messages?", "Meta charges a small fee per conversation. Studio includes 1,000 conversations a month; beyond that it is passed through at cost, shown on your bill."],
  ["Is the GST invoice valid?", "Yes. It carries your GSTIN, place of supply, HSN or SAC code and a sequential number. You can export a month for your CA as a spreadsheet."],
  ["What happens after the 14 day trial?", "Nothing, unless you choose a plan. We do not ask for a card to start. Your data stays for 60 days if you come back."],
  ["Is my customers' data safe?", "Data is stored in India, encrypted at rest, and never used to market to your customers. You can export or delete it any time."],
];

export function renderSite(root) {
  const row = ([t, n, s, , st, k]) => `<li class="ap" data-m><span class="ap-t" data-m>${t}</span><span class="ap-n" data-m>${esc(n)}</span><span class="ap-s" data-m>${esc(s)}</span><span class="pill ${k}" data-m>${esc(st)}</span></li>`;
  root.innerHTML = `
  <section class="s-hero" id="s-hero" aria-labelledby="h-name">
    <div class="h-wrap">
      <div class="h-copy">
        <p class="h-kick" data-m>For clinics and salons in India</p>
        <h1 id="h-name" class="h-name"><span data-m>Bookings and</span><span data-m>bills, on</span><span class="wa" data-m>WhatsApp.</span></h1>
        <p class="h-intro" data-m>Slotwala books appointments from your WhatsApp, reminds people so they turn up, and sends a UPI link and a GST bill when they leave.</p>
        <div class="h-cta"><a class="btn" href="#s-signup" data-m>Start 14 days free</a><a class="btn ghost" href="#s-pricing" data-m>See pricing</a></div>
        <p class="h-status"><i aria-hidden="true" data-m></i><span data-m>No card needed. Set up in an afternoon.</span></p>
      </div>
      <div class="app" data-m role="img" aria-label="The Slotwala dashboard: today's appointments, money collected and a WhatsApp booking conversation">
        <div class="app-bar" data-m><i data-m></i><i data-m></i><i data-m></i><span class="url" data-m>app.slotwala.example/today</span></div>
        <div class="app-body">
          <aside class="app-side" data-m>
            <p class="as-brand" data-m>Glow Studio</p>
            <p class="as-sub" data-m>Koramangala</p>
            <ul class="as-nav">${[["Today", 1], ["Chats", 0, 3], ["Calendar", 0], ["Billing", 0], ["Customers", 0], ["Reports", 0]].map(([t, on, n]) => `<li class="${on ? "on" : ""}" data-m><span data-m>${t}</span>${n ? `<b data-m>${n}</b>` : ""}</li>`).join("")}</ul>
          </aside>
          <div class="app-main">
            <div class="am-head"><p class="am-h" data-m>Today, ${esc(DAY)}</p><span class="am-btn" data-m>+ New booking</span></div>
            <div class="stats">
              <div class="stat" data-m><p class="st-k" data-m>Bookings</p><p class="st-v" data-m>23</p><p class="st-d up" data-m>+4 vs last ${today.toLocaleDateString("en-IN", { weekday: "short" })}</p></div>
              <div class="stat wide" data-m><p class="st-k" data-m>Collected today</p><p class="st-v" data-m>${inr(18450)}</p><canvas class="spark" id="badge" data-m aria-hidden="true"></canvas></div>
              <div class="stat" data-m><p class="st-k" data-m>No-shows</p><p class="st-v" data-m>1</p><p class="st-d" data-m>Down from 5 a day</p></div>
            </div>
            <ul class="aps">${APPTS.map(row).join("")}</ul>
          </div>
          <aside class="chat" data-m>
            <div class="ch-head" data-m><span class="ch-av" data-m>AR</span><div><p class="ch-n" data-m>Ananya R.</p><p class="ch-s" data-m>WhatsApp · online</p></div></div>
            <div class="ch-body">
              <p class="bub in" data-m>Hi, can I get a haircut this Saturday evening?</p>
              <p class="bub out" data-m>Hi Ananya! Saturday with Priya is open at:</p>
              <div class="slots"><span data-m>5:00 pm</span><span class="on" data-m>5:45 pm</span><span data-m>6:30 pm</span></div>
              <p class="bub in" data-m>5:45 please</p>
              <p class="bub out" data-m>Booked: Sat, 5:45 pm with Priya. Haircut ₹ 650. We will remind you on Friday.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
    <div class="ticker" data-ticker aria-hidden="true"><div class="tk-in"><span>${TICK.repeat(4)}</span></div></div>
  </section>

  <section class="s-sec" id="s-how" aria-labelledby="h-how">
    <div class="s-head"><span class="s-n">01</span><h2 id="h-how">How it works</h2></div>
    <ol class="steps">
      <li><span class="s-i">Step 1</span><h3>They message you</h3><p>Customers write to your usual WhatsApp number, or tap the booking link on your Instagram and Google profile.</p></li>
      <li><span class="s-i">Step 2</span><h3>Slotwala books and reminds</h3><p>It offers only real free slots, books the one they pick, and reminds them the evening before and two hours before.</p></li>
      <li><span class="s-i">Step 3</span><h3>You get paid, with a bill</h3><p>A UPI link goes out with the booking or at checkout, and a proper GST invoice follows on WhatsApp.</p></li>
    </ol>
  </section>

  <section class="s-sec" id="s-features" aria-labelledby="h-feat">
    <div class="s-head"><span class="s-n">02</span><h2 id="h-feat">What it does</h2></div>
    <div class="feats">${FEATURES.map(([h, p], i) => `<article class="feat"><span class="f-ic" aria-hidden="true">${ICONS[i]}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
  </section>

  <section class="s-sec calc" id="s-calc" aria-labelledby="h-calc">
    <div class="s-head"><span class="s-n">03</span><h2 id="h-calc">What no-shows cost you</h2></div>
    <div class="calc-in">
      <form class="calc-f" id="calcF" onsubmit="return false">
        <label><span>Appointments a day</span><input type="range" name="n" min="5" max="80" value="24"><output name="no">24</output></label>
        <label><span>Average bill</span><input type="range" name="b" min="200" max="5000" step="50" value="900"><output name="bo">₹ 900</output></label>
        <label><span>No-shows today</span><input type="range" name="r" min="1" max="30" value="12"><output name="ro">12%</output></label>
      </form>
      <div class="calc-out" aria-live="polite">
        <p class="co-k">Lost to empty chairs each month</p>
        <p class="co-v" id="coLost">₹ 0</p>
        <p class="co-k">Back in your pocket with reminders</p>
        <p class="co-v good" id="coSaved">₹ 0</p>
        <p class="fine">Assumes 26 working days and a one-third drop in no-shows, which is typical for our clinics in month one. Your numbers will differ.</p>
      </div>
    </div>
  </section>

  <section class="s-sec" id="s-pricing" aria-labelledby="h-price">
    <div class="s-head"><span class="s-n">04</span><h2 id="h-price">Pricing</h2>
      <div class="bill" role="radiogroup" aria-label="Billing period"><button type="button" role="radio" aria-checked="true" data-bill="m">Monthly</button><button type="button" role="radio" aria-checked="false" data-bill="y">Yearly <b>2 months free</b></button></div>
    </div>
    <div class="plans">${PLANS.map((p) => `
      <article class="plan${p.hot ? " hot" : ""}" aria-labelledby="pl-${p.k}">
        ${p.hot ? '<span class="pl-tag">Most picked</span>' : ""}
        <h3 id="pl-${p.k}">${p.name}</h3>
        <p class="pl-who">${esc(p.who)}</p>
        <p class="pl-price"><b data-m-price="${p.m}">${inr(p.m)}</b><span class="per">/ month</span></p>
        <p class="pl-note" data-note="${p.m}">Billed monthly, plus GST</p>
        <ul>${p.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <a class="btn${p.hot ? "" : " ghost"}" href="#s-signup" data-plan="${p.k}">${p.cta}</a>
      </article>`).join("")}</div>
    <p class="fine center">Prices in rupees, exclusive of 18% GST. WhatsApp conversation fees beyond your plan are passed through at cost.</p>
  </section>

  <section class="s-sec two" id="s-faq" aria-labelledby="h-faq">
    <div><div class="s-head"><span class="s-n">05</span><h2 id="h-faq">Questions</h2></div>
      <p class="faq-side">Still unsure? Message us on WhatsApp at +91 98XXX XXXXX and a real person from our Bengaluru team replies, usually within the hour.</p></div>
    <div class="faq">${FAQ.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  </section>

  <section class="s-contact" id="s-signup" aria-labelledby="h-signup">
    <div class="su">
      <div>
        <div class="s-head"><span class="s-n">06</span><h2 id="h-signup">Start free for 14 days</h2></div>
        <p class="big">Your first week of bookings, <em>on WhatsApp</em>, by this evening.</p>
        <ul class="su-ticks"><li>No card needed</li><li>We move your number for you</li><li>Cancel with one message</li></ul>
      </div>
      <form class="su-f" id="suF" novalidate>
        <label>Business name<input name="biz" autocomplete="organization" placeholder="Glow Studio" required></label>
        <label>Type<select name="type"><option>Salon</option><option>Dental clinic</option><option>Skin clinic</option><option>Physiotherapy</option><option>Spa</option><option>Other</option></select></label>
        <label>City<input name="city" autocomplete="address-level2" placeholder="Bengaluru"></label>
        <label>WhatsApp number<input name="wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="+91 98XXX XXXXX" required></label>
        <label>Plan<select name="plan">${PLANS.map((p) => `<option value="${p.k}"${p.hot ? " selected" : ""}>${p.name}, ${inr(p.m)} a month</option>`).join("")}</select></label>
        <label>Staff<select name="staff"><option>Just me</option><option>2 to 4</option><option>5 to 8</option><option>9 or more</option></select></label>
        <button class="btn big-btn" type="submit">Create my workspace</button>
        <p class="su-ok" role="status" aria-live="polite"></p>
        <p class="fine">Demo only: this form shows a result on this screen and sends nothing.</p>
      </form>
    </div>
    <p class="foot">Slotwala is an invented product. This is a demo website by Swastik Tripathi; prices, businesses and numbers are placeholders. The desk, the lamp and the screen you flew through are drawn in code.</p>
  </section>`;
  wire(root);
}

const ICONS = [
  '<svg viewBox="0 0 32 32"><path d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.6A12 12 0 1 0 16 4Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 13h10M11 18h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 11v6l4 3M6 6l4-2M26 6l-4-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 32 32"><rect x="4" y="8" width="24" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 13h24M9 19h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 32 32"><path d="M8 4h12l6 6v18H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 15h10M12 20h10M12 25h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 12h24M11 6v22M18 6v22" stroke="currentColor" stroke-width="2"/></svg>',
  '<svg viewBox="0 0 32 32"><path d="M5 26V14M12 26V8M19 26v-9M26 26V4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
];

function wire(root) {
  const $ = (s) => root.querySelector(s);
  const f = $("#calcF");
  const calc = () => {
    const n = +f.n.value, b = +f.b.value, r = +f.r.value / 100;
    f.no.value = n; f.bo.value = inr(b); f.ro.value = `${f.r.value}%`;
    const lost = n * r * b * 26;
    $("#coLost").textContent = inr(lost); $("#coSaved").textContent = inr(lost / 3);
  };
  f.addEventListener("input", calc); calc();
  root.querySelectorAll("[data-bill]").forEach((b) => b.addEventListener("click", () => {
    const y = b.dataset.bill === "y";
    root.querySelectorAll("[data-bill]").forEach((x) => x.setAttribute("aria-checked", x === b ? "true" : "false"));
    root.querySelectorAll("[data-m-price]").forEach((el) => { const m = +el.dataset.mPrice; el.textContent = inr(y ? (m * 10) / 12 : m); });
    root.querySelectorAll("[data-note]").forEach((el) => { const m = +el.dataset.note; el.textContent = y ? `${inr(m * 10)} billed yearly, plus GST` : "Billed monthly, plus GST"; });
  }));
  root.querySelectorAll("[data-plan]").forEach((a) => a.addEventListener("click", () => { $("#suF").plan.value = a.dataset.plan; }));
  const su = $("#suF");
  su.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(su), ok = su.querySelector(".su-ok");
    su.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
    const bad = [];
    if (!d.get("biz").trim()) { bad.push("your business name"); su.biz.setAttribute("aria-invalid", "true"); }
    if (d.get("wa").replace(/\D/g, "").length < 8) { bad.push("a WhatsApp number"); su.wa.setAttribute("aria-invalid", "true"); }
    if (bad.length) { ok.className = "su-ok err"; ok.textContent = `Please add ${bad.join(" and ")}.`; return; }
    const slug = d.get("biz").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "studio";
    const plan = PLANS.find((p) => p.k === d.get("plan"));
    ok.className = "su-ok on";
    ok.innerHTML = `<b>${esc(d.get("biz").trim())} is set up.</b> Your booking link would be slotwala.example/${esc(slug)}, on the ${esc(plan.name)} plan, free until ${new Date(Date.now() + 14 * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}. In a real signup we would now verify your WhatsApp number. This demo sent nothing.`;
    su.querySelector("button").textContent = "Workspace created";
  });
}

// ---------------------------------------------------------------- live bits shared by DOM and mirror
export function tickerOffset(t, w) { return -((t * 46) % w); }

const SPARK = [2, 3.5, 3, 5, 4.6, 6.2, 7, 6.6, 8.4, 9.1, 10.5, 11.2, 12.6, 14.1, 15, 16.4, 18.45];
export function drawBadge(cv, t) {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = Math.max(2, Math.round(r.width * dpr)), H = Math.max(2, Math.round(r.height * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (W < 4) return;
  const n = SPARK.length, max = 20, pad = 4 * dpr;
  const k = Math.max(0, Math.min(1, (Math.abs(t) % 9) / 2.2));
  const pts = SPARK.map((v, i) => [pad + (i / (n - 1)) * (W - pad * 2), H - pad - (v / max) * (H - pad * 2)]);
  const upto = k * (n - 1);
  const li = Math.min(n - 1, Math.floor(upto)), fr = upto - li;
  const last = li < n - 1 ? [pts[li][0] + (pts[li + 1][0] - pts[li][0]) * fr, pts[li][1] + (pts[li + 1][1] - pts[li][1]) * fr] : pts[n - 1];
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, "rgba(37,166,96,.28)"); grd.addColorStop(1, "rgba(37,166,96,0)");
  g.beginPath(); g.moveTo(pts[0][0], H); g.lineTo(...pts[0]);
  for (let i = 1; i <= li; i++) g.lineTo(...pts[i]);
  g.lineTo(...last); g.lineTo(last[0], H); g.closePath(); g.fillStyle = grd; g.fill();
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i <= li; i++) g.lineTo(...pts[i]);
  g.lineTo(...last); g.strokeStyle = "#1f9d58"; g.lineWidth = 2 * dpr; g.lineJoin = "round"; g.stroke();
  g.fillStyle = `rgba(31,157,88,${0.25 * (1 + Math.sin(t * 4)) / 2})`; g.beginPath(); g.arc(last[0], last[1], 7 * dpr, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1f9d58"; g.beginPath(); g.arc(last[0], last[1], 3.2 * dpr, 0, Math.PI * 2); g.fill();
}

// ---------------------------------------------------------------- mirror: paint the first viewport of the site
export function createMirror(site) {
  const out = document.createElement("canvas");
  const g = out.getContext("2d");
  const stat = document.createElement("canvas");
  const sg = stat.getContext("2d");
  let scale = 1, VW = 1, VH = 1, ticker = null, badge = null, tickText = "", tickW = 1;

  function build(texW) {
    VW = innerWidth; VH = innerHeight; scale = texW / VW;
    out.width = stat.width = Math.round(VW * scale); out.height = stat.height = Math.round(VH * scale);
    const s = scale;
    const cs = getComputedStyle(site);
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.fillStyle = cs.backgroundColor || "#f4f2ec"; sg.fillRect(0, 0, stat.width, stat.height);
    sg.strokeStyle = "rgba(18,18,18,0.04)"; sg.lineWidth = Math.max(1, s);
    for (let x = 0; x < VW; x += 96) { sg.beginPath(); sg.moveTo(x * s, 0); sg.lineTo(x * s, VH * s); sg.stroke(); }
    for (let y = 0; y < VH; y += 96) { sg.beginPath(); sg.moveTo(0, y * s); sg.lineTo(VW * s, y * s); sg.stroke(); }
    const sr = site.getBoundingClientRect();
    const ox = -sr.left, oy = -sr.top;
    const top = site.querySelector(".s-top");
    if (top) { const r = top.getBoundingClientRect(); sg.fillStyle = "rgba(18,18,18,0.12)"; sg.fillRect(0, (r.bottom + oy) * s - s, VW * s, Math.max(1, s)); }
    badge = site.querySelector("#badge");
    ticker = site.querySelector("[data-ticker]");
    for (const el of site.querySelectorAll("[data-m]")) {
      if (el.tagName === "CANVAS") continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.bottom + oy < 0 || r.top + oy > VH) continue;
      const st = getComputedStyle(el);
      if (st.visibility === "hidden") continue;
      const bg = st.backgroundColor, bw = parseFloat(st.borderTopWidth) || 0;
      const rad = Math.min(parseFloat(st.borderTopLeftRadius) || 0, r.height / 2);
      const shadow = st.boxShadow && st.boxShadow !== "none";
      if ((bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") || bw > 0) {
        sg.save();
        sg.beginPath(); sg.roundRect((r.left + ox) * s, (r.top + oy) * s, r.width * s, r.height * s, rad * s);
        if (shadow) { sg.shadowColor = "rgba(20,20,30,.16)"; sg.shadowBlur = 40 * s; sg.shadowOffsetY = 18 * s; }
        if (bg && bg !== "rgba(0, 0, 0, 0)") { sg.fillStyle = bg; sg.fill(); }
        sg.shadowColor = "transparent";
        if (bw > 0) { sg.strokeStyle = st.borderTopColor; sg.lineWidth = bw * s; sg.stroke(); }
        sg.restore();
      }
      sg.fillStyle = st.color;
      sg.font = `${st.fontStyle} ${st.fontWeight} ${parseFloat(st.fontSize) * s}px ${st.fontFamily}`;
      sg.letterSpacing = st.letterSpacing === "normal" ? "0px" : `${parseFloat(st.letterSpacing) * s}px`;
      sg.textBaseline = "alphabetic";
      const upper = st.textTransform === "uppercase";
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const text = node.textContent;
        const re = /[^\s-]+-?|-/g; let m; const lines = [];
        const range = document.createRange();
        while ((m = re.exec(text))) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
          const rr = range.getClientRects()[0]; if (!rr) continue;
          const sp = m.index > 0 && /\s/.test(text[m.index - 1]);
          const last = lines[lines.length - 1];
          if (last && Math.abs(last.top - rr.top) < 2) { last.str += (sp ? " " : "") + m[0]; last.right = rr.right; }
          else lines.push({ top: rr.top, left: rr.left, right: rr.right, h: rr.height, str: m[0] });
        }
        const met = sg.measureText("Hg");
        const asc = met.fontBoundingBoxAscent, desc = met.fontBoundingBoxDescent;
        sg.save(); sg.beginPath(); sg.rect((r.left + ox) * s, (r.top + oy) * s, r.width * s, r.height * s); sg.clip();
        for (const ln of lines) {
          const base = (ln.top + oy) * s + (ln.h * s - (asc + desc)) / 2 + asc;
          sg.fillText(upper ? ln.str.toUpperCase() : ln.str, (ln.left + ox) * s, base, Math.max(1, (ln.right - ln.left) * s * 1.02));
        }
        sg.restore();
      }
    }
    sg.letterSpacing = "0px";
    if (ticker) {
      const tr = ticker.getBoundingClientRect(); const st = getComputedStyle(ticker.querySelector("span"));
      tickText = TICK; ticker._r = { x: tr.left + ox, y: tr.top + oy, w: tr.width, h: tr.height, font: `${st.fontStyle} ${st.fontWeight} ${parseFloat(st.fontSize)}px ${st.fontFamily}`, color: st.color, bg: getComputedStyle(ticker).backgroundColor, ls: parseFloat(st.letterSpacing) || 0 };
      tickW = ticker.querySelector("span").getBoundingClientRect().width / 4;
    }
    if (badge) { const br = badge.getBoundingClientRect(); badge._r = { x: br.left + ox, y: br.top + oy, w: br.width, h: br.height }; }
  }

  function paint(t) {
    const s = scale;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(stat, 0, 0);
    if (badge && badge._r && badge._r.w > 1) g.drawImage(badge, badge._r.x * s, badge._r.y * s, badge._r.w * s, badge._r.h * s);
    if (ticker && ticker._r) {
      const r = ticker._r;
      g.fillStyle = r.bg; g.fillRect(r.x * s, r.y * s, r.w * s, r.h * s);
      g.save(); g.beginPath(); g.rect(r.x * s, r.y * s, r.w * s, r.h * s); g.clip();
      g.font = r.font.replace(/([\d.]+)px/, (m0, n) => `${parseFloat(n) * s}px`);
      g.letterSpacing = `${r.ls * s}px`;
      g.fillStyle = r.color; g.textBaseline = "middle";
      const off = tickerOffset(t, tickW);
      const pl = parseFloat(getComputedStyle(ticker.querySelector(".tk-in")).paddingLeft) || 0;
      for (let k = 0; k < 4; k++) g.fillText(tickText.toUpperCase(), (r.x + pl + off + k * tickW) * s, (r.y + r.h / 2) * s);
      g.restore();
    }
  }
  return { canvas: out, build, paint, get tickW() { return tickW; } };
}
