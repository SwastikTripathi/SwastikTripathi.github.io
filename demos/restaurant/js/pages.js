import { BRAND, MENU, TASTING, COURSES, inr } from "./data.js";
import { chrome, $, $$, esc, reduced } from "./site.js";

const page = document.body.dataset.page;
const main = $("#main");
const pad = (n) => String(n).padStart(2, "0");

// ------------------------------------------------------------------ menu
function menuPage() {
  main.innerHTML = `
  <section class="pg-hero">
    <p class="kicker"><span>Menu &middot; served Tuesday to Sunday</span></p>
    <h1 class="pg-h">The <em>menu</em></h1>
    <p class="pg-lede">À la carte at lunch and dinner, or the seven-course tasting at dinner. Prices in rupees and inclusive of GST; a 10% service charge is optional, and our team shares all of it.</p>
    <nav class="jump" aria-label="Menu sections">${MENU.map((s, i) => `<a href="#m-${i}">${esc(s.h)}</a>`).join("")}<a href="#m-tasting">Tasting</a></nav>
  </section>
  <div class="menu">
    ${MENU.map((s, i) => `
    <section class="m-sec rv" id="m-${i}" aria-labelledby="mh-${i}">
      <header><span class="sec-n">${pad(i + 1)}</span><h2 id="mh-${i}">${esc(s.h)}</h2>${s.note ? `<p>${esc(s.note)}</p>` : ""}</header>
      <ul>${s.items.map(([n, d, p, v]) => `<li><div><b>${esc(n)}${v ? ' <i class="veg" title="Vegetarian" aria-label="Vegetarian"></i>' : ""}</b>${d ? `<span>${esc(d)}</span>` : ""}</div><span class="dots" aria-hidden="true"></span><span class="pr">${inr(p)}</span></li>`).join("")}</ul>
    </section>`).join("")}
    <section class="m-sec m-tasting rv" id="m-tasting" aria-labelledby="mh-t">
      <header><span class="sec-n">07</span><h2 id="mh-t">The tasting</h2><p>Dinner only, the whole table</p></header>
      <ol class="t-courses">${COURSES.map((c, i) => `<li style="--c:${c.color}"><span>${pad(i + 1)}</span><b>${esc(c.title)}</b><i>${esc(c.tag)}</i></li>`).join("")}</ol>
      <ul>${TASTING.map((t) => `<li><div><b>${esc(t.name)}</b><span>${esc(t.note)}</span></div><span class="dots" aria-hidden="true"></span><span class="pr">${inr(t.price)}</span></li>`).join("")}</ul>
      <a class="btn solid" href="reserve.html">Reserve the tasting</a>
    </section>
  </div>
  <p class="fine wrapx"><i class="veg" aria-hidden="true"></i> Vegetarian. Tell us about allergies when you book; most dishes can be made without nuts, gluten or dairy. Menu changes with the market.</p>`;
}

// ------------------------------------------------------------------ story
function storyPage() {
  const tl = [
    ["2006", "Learns to fold a biryani handi shut at her grandmother's elbow in Lucknow."],
    ["2011", "Hotel management in Manipal, then three years on a five-star tandoor line in Mumbai."],
    ["2016", "Two years cooking coastal food in a small kitchen near Mangaluru, from her father's side of the family."],
    ["2019", "Runs pop-up dinners in Bengaluru living rooms, sixteen seats at a time."],
    ["2021", "Koyla & Kesar opens in a 1960s bungalow off 12th Main, with one tandoor and nine tables."],
    ["2025", "The Saffron Room opens for private dinners. The dal is still on the embers."],
  ];
  const people = [
    ["Our dairy", "One family farm near Hosur sends milk and paneer every morning before six."],
    ["Our boat", "Seer, prawns and mackerel come from one crew out of Mangaluru, three days a week."],
    ["Our potter", "Every kulhad is thrown in Channapatna and fired in a wood kiln. They go home with you if you like."],
    ["Our spice", "Kashmiri saffron and Mathania chillies, bought whole and ground in the kitchen each week."],
  ];
  main.innerHTML = `
  <section class="pg-hero story-hero">
    <div>
      <p class="kicker"><span>Our story</span></p>
      <h1 class="pg-h">Two kitchens, <em>one fire</em></h1>
      <p class="pg-lede">Chef Nandini cooks the food she grew up between: slow Awadhi dishes from her grandmother in Lucknow and the bright coconut cooking of her father's family on the Karnataka coast.</p>
    </div>
    <figure class="portrait" aria-label="Illustration: the charcoal tandoor seen from above, naan on its walls">${handsSVG()}</figure>
  </section>
  <section class="sec quote rv"><blockquote><p>&ldquo;I wanted a restaurant that smells like charcoal from the gate. If you can't smell the fire, we've done something wrong.&rdquo;</p><footer>Chef Nandini, on the first night</footer></blockquote></section>
  <section class="sec" aria-labelledby="h-road">
    <div class="sec-h"><p class="sec-n">&sect; 01</p><h2 id="h-road">The road <em>here</em></h2></div>
    <ol class="tl">${tl.map(([w, t]) => `<li class="rv"><span class="tl-w">${w}</span><span class="tl-x">${esc(t)}</span></li>`).join("")}</ol>
  </section>
  <section class="sec" aria-labelledby="h-people">
    <div class="sec-h"><p class="sec-n">&sect; 02</p><h2 id="h-people">Who we <em>cook with</em></h2></div>
    <ol class="str">${people.map(([k, v], i) => `<li class="rv"><span class="str-n">${pad(i + 1)}</span><span class="str-k">${esc(k)}</span><span class="str-v">${esc(v)}</span></li>`).join("")}</ol>
  </section>
  <section class="sec cta-band rv"><h2>Come and <em>eat with us.</em></h2><p><a class="btn solid" href="reserve.html">Book a table</a><a class="btn" href="menu.html">Read the menu</a></p></section>`;
}
function handsSVG() {
  // a tandoor seen from above: clay rings, a glowing core, naan on the wall, skewers resting on the rim
  const rings = [200, 168, 140, 118].map((r, i) => `<circle cx="210" cy="250" r="${r}" fill="none" stroke="${["#6e3a20", "#8a4a28", "#5a2c16", "#40200e"][i]}" stroke-width="${[34, 20, 14, 10][i]}"/>`).join("");
  const naans = [[-0.9, 1], [0.4, 0.9], [2.2, 1.05], [3.4, 0.95]].map(([a, s]) => { const x = 210 + Math.cos(a) * 92, y = 250 + Math.sin(a) * 92; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57.3 + 90).toFixed(0)}) scale(${s})"><ellipse rx="26" ry="38" fill="#e8c088"/><ellipse rx="20" ry="30" fill="#f3d9a8"/><circle cx="-6" cy="-10" r="4" fill="#7a4a1e"/><circle cx="7" cy="6" r="5" fill="#8a5424"/><circle cx="-3" cy="16" r="3" fill="#6a3a14"/></g>`; }).join("");
  const sparks = Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, d = 10 + ((i * 37) % 70); return `<circle cx="${(210 + Math.cos(a) * d).toFixed(1)}" cy="${(250 + Math.sin(a) * d).toFixed(1)}" r="${1 + (i % 3) * 0.8}" fill="#ffe2a0" opacity="${(0.3 + (i % 5) / 7).toFixed(2)}"/>`; }).join("");
  return `<svg viewBox="0 0 420 520" role="presentation">
    <defs><radialGradient id="core" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff1b8"/><stop offset=".3" stop-color="#ffb347"/><stop offset=".7" stop-color="#d8501c"/><stop offset="1" stop-color="#3a1406"/></radialGradient>
    <radialGradient id="room" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#4a2414"/><stop offset="1" stop-color="#14110e"/></radialGradient></defs>
    <rect width="420" height="520" fill="url(#room)"/>
    ${rings}
    <circle cx="210" cy="250" r="112" fill="url(#core)"/>
    ${naans}${sparks}
    <g stroke="#b9b9bd" stroke-width="4" stroke-linecap="round"><path d="M60 470 L250 230"/><path d="M380 450 L190 236"/></g>
    <g fill="#d9622a"><rect x="96" y="410" width="22" height="22" rx="4" transform="rotate(-51 107 421)"/><rect x="128" y="372" width="22" height="22" rx="4" transform="rotate(-51 139 383)"/><rect x="318" y="384" width="22" height="22" rx="4" transform="rotate(48 329 395)"/><rect x="290" y="352" width="22" height="22" rx="4" transform="rotate(48 301 363)"/></g>
    <text x="24" y="500" font-family="JetBrains Mono Variable, monospace" font-size="10" letter-spacing="2" fill="#e8c088" opacity=".7">THE KOYLA, FROM ABOVE</text>
  </svg>`;
}

// ------------------------------------------------------------------ reserve
const SLOTS = ["7:00", "7:30", "8:00", "8:30", "9:00", "9:30", "10:00"];
const SEAT = [["room", "Dining room", "Our nine tables under the old teak beams"], ["counter", "Chef's counter", "Six stools facing the tandoor, Fri and Sat"], ["court", "Courtyard", "Under the jamun tree, weather allowing"]];
function reservePage() {
  const days = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 0; i < 14; i++) { const d = new Date(today); d.setDate(today.getDate() + i); days.push(d); }
  const fmt = (d, o) => d.toLocaleDateString("en-IN", o);
  main.innerHTML = `
  <section class="pg-hero">
    <p class="kicker"><span>Reservations</span></p>
    <h1 class="pg-h">Book a <em>table</em></h1>
    <p class="pg-lede">We hold tables for fifteen minutes. For parties of more than eight, the <a href="#private">Saffron Room</a> is the better fit.</p>
  </section>
  <div class="book">
    <form class="bk" id="bk" novalidate>
      <fieldset class="bk-step"><legend><span>01</span>Pick a date</legend>
        <div class="days" role="radiogroup" aria-label="Date">${days.map((d, i) => { const closed = d.getDay() === 1; return `<label class="day${closed ? " off" : ""}"><input type="radio" name="date" value="${d.toISOString().slice(0, 10)}"${closed ? " disabled" : ""}${!closed && !days.slice(0, i).some((x) => x.getDay() !== 1) ? " checked" : ""}><span class="dw">${i === 0 ? "Today" : fmt(d, { weekday: "short" })}</span><b>${fmt(d, { day: "numeric" })}</b><span class="dm">${closed ? "Closed" : fmt(d, { month: "short" })}</span></label>`; }).join("")}</div>
      </fieldset>
      <fieldset class="bk-step"><legend><span>02</span>Choose a time</legend>
        <div class="slots" id="slots" role="radiogroup" aria-label="Time"></div>
        <p class="fine" id="slotNote">Dinner seatings. Times marked waitlist are full; we will call if a table opens.</p>
      </fieldset>
      <fieldset class="bk-step"><legend><span>03</span>How many of you?</legend>
        <div class="party"><button type="button" class="pm" data-d="-1" aria-label="One fewer guest">&minus;</button><output id="partyOut" aria-live="polite">2 guests</output><button type="button" class="pm" data-d="1" aria-label="One more guest">+</button><input type="hidden" name="party" value="2"></div>
        <div class="seats" role="radiogroup" aria-label="Seating">${SEAT.map(([v, t, d], i) => `<label class="seat"><input type="radio" name="seat" value="${v}"${i === 0 ? " checked" : ""}><b>${t}</b><span>${d}</span></label>`).join("")}</div>
      </fieldset>
      <fieldset class="bk-step"><legend><span>04</span>Your details</legend>
        <div class="fields">
          <label>Name<input name="name" autocomplete="name" required placeholder="Who should we ask for?"></label>
          <label>Mobile<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required placeholder="+91 98XXX XXXXX"></label>
          <label>Occasion<select name="occ"><option value="">Just dinner</option><option>Birthday</option><option>Anniversary</option><option>Business</option><option>First date</option></select></label>
          <label>Tasting menu<select name="menu"><option value="alc">À la carte</option><option value="t">Seven courses, ${inr(2800)} each</option><option value="tp">Seven courses with pairing, ${inr(4200)} each</option></select></label>
          <label class="wide">Anything we should know?<textarea name="notes" rows="3" placeholder="Allergies, a high chair, a surprise you want us to keep"></textarea></label>
        </div>
      </fieldset>
      <p class="bk-err" id="bkErr" role="alert"></p>
    </form>
    <aside class="ticket" id="ticket" aria-live="polite">
      <div class="tk-in" id="tkIn"></div>
      <button class="btn solid wide" type="submit" form="bk" id="bkGo">Confirm the table</button>
      <p class="fine">This is a demo. Confirming shows a booking on this screen only; nothing is sent anywhere.</p>
    </aside>
  </div>

  <section class="sec" id="private" aria-labelledby="h-pd">
    <div class="sec-h"><p class="sec-n">&sect; 02</p><h2 id="h-pd">The Saffron Room, <em>private dining</em></h2></div>
    <div class="pd-grid">
      <div class="pd-copy rv">
        <p class="lede">A walled room off the courtyard with one long table for 8 to 18 guests, your own server and a menu written with you. From ${inr(3500)} per guest.</p>
        <ul class="ticks"><li>Five or seven courses, vegetarian or not</li><li>Printed menus with your names</li><li>Cake from our pastry bench, candles included</li><li>Exclusive use for lunch or dinner</li></ul>
      </div>
      <form class="pd-form rv" id="pdForm" novalidate>
        <div class="fields">
          <label>Your name<input name="name" required autocomplete="name"></label>
          <label>Mobile<input name="phone" type="tel" required inputmode="tel" placeholder="+91 98XXX XXXXX"></label>
          <label>Preferred date<input name="date" type="date"></label>
          <label>Guests<select name="guests">${Array.from({ length: 11 }, (_, i) => `<option>${i + 8}</option>`).join("")}</select></label>
          <label class="wide">The occasion<textarea name="msg" rows="3" placeholder="A fortieth, a team dinner, a family reunion"></textarea></label>
        </div>
        <button class="btn solid" type="submit">Send the enquiry</button>
        <p class="pd-ok" role="status" aria-live="polite"></p>
      </form>
    </div>
  </section>

  <section class="sec" id="visit" aria-labelledby="h-visit">
    <div class="sec-h"><p class="sec-n">&sect; 03</p><h2 id="h-visit">Hours and <em>finding us</em></h2></div>
    <div class="visit rv">
      <div class="map" role="img" aria-label="Map placeholder: Indiranagar, Bengaluru">${mapLite()}</div>
      <div class="visit-t">
        <ul class="hours">${BRAND.hours.map(([a, b, c]) => `<li><span>${a}</span><b>${b}</b><span>${c}</span></li>`).join("")}</ul>
        <p>Off 12th Main, ${esc(BRAND.area)}. Valet from 7 pm. Step-free entrance through the courtyard gate.</p>
        <p class="mono">${esc(BRAND.phone)} &middot; ${esc(BRAND.email)}</p>
      </div>
    </div>
  </section>`;

  const form = $("#bk"), slotsEl = $("#slots");
  let party = 2;
  // a deterministic "full" pattern per date so the board looks real
  const full = (date, s) => { let h = 0; for (const c of date + s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 5 === 0; };
  function drawSlots() {
    const date = form.date.value || "";
    const prev = form.querySelector('input[name="time"]:checked')?.value;
    slotsEl.innerHTML = SLOTS.map((s) => { const f = full(date, s); return `<label class="slot${f ? " wl" : ""}"><input type="radio" name="time" value="${s}"${s === prev ? " checked" : ""}><b>${s} pm</b><span>${f ? "Waitlist" : "Open"}</span></label>`; }).join("");
    if (!form.querySelector('input[name="time"]:checked')) { const o = [...slotsEl.querySelectorAll("input")].find((i) => !i.closest(".wl")); if (o) o.checked = true; }
  }
  function ticket() {
    const d = new FormData(form), date = d.get("date"), time = d.get("time"), seat = SEAT.find((s) => s[0] === d.get("seat"));
    const when = date ? new Date(date + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "Pick a date";
    const wl = !!form.querySelector('input[name="time"]:checked')?.closest(".wl");
    const menu = d.get("menu"), per = menu === "t" ? 2800 : menu === "tp" ? 4200 : 0;
    $("#tkIn").innerHTML = `
      <p class="tk-k">Your table</p>
      <p class="tk-when">${esc(when)}</p>
      <dl>
        <div><dt>Time</dt><dd>${time ? esc(time) + " pm" : "Choose a time"}${wl ? " &middot; waitlist" : ""}</dd></div>
        <div><dt>Guests</dt><dd>${party}</dd></div>
        <div><dt>Seating</dt><dd>${seat ? esc(seat[1]) : ""}</dd></div>
        <div><dt>Menu</dt><dd>${per ? `Tasting, about ${inr(per * party)}` : "À la carte"}</dd></div>
      </dl>
      ${party > 8 ? `<p class="tk-warn">More than eight? The <a href="#private">Saffron Room</a> seats up to eighteen.</p>` : ""}`;
    $("#bkGo").textContent = wl ? "Join the waitlist" : "Confirm the table";
  }
  form.addEventListener("change", (e) => { if (e.target.name === "date") drawSlots(); ticket(); });
  form.addEventListener("input", ticket);
  $$(".pm", form).forEach((b) => b.addEventListener("click", () => { party = Math.max(1, Math.min(12, party + +b.dataset.d)); form.party.value = party; $("#partyOut").textContent = `${party} guest${party > 1 ? "s" : ""}`; ticket(); }));
  drawSlots(); ticket();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form), err = $("#bkErr");
    $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid"));
    const bad = [];
    if (!d.get("name").trim()) { bad.push("your name"); form.name.setAttribute("aria-invalid", "true"); }
    if (d.get("phone").replace(/\D/g, "").length < 8) { bad.push("a mobile number"); form.phone.setAttribute("aria-invalid", "true"); }
    if (bad.length) { err.textContent = `Please add ${bad.join(" and ")}.`; (form.querySelector("[aria-invalid]") || form.name).focus(); return; }
    err.textContent = "";
    const wl = !!form.querySelector('input[name="time"]:checked')?.closest(".wl");
    const ref = "KK-" + String(Date.now()).slice(-5);
    const when = new Date(d.get("date") + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
    $("#ticket").classList.add("done");
    $("#tkIn").innerHTML = `
      <p class="tk-k">${wl ? "On the waitlist" : "Table held"} &middot; ${ref}</p>
      <p class="tk-when">See you ${esc(when)}, ${esc(d.get("name").trim().split(" ")[0])}.</p>
      <p>${wl ? "You are first in line" : "A table"} for ${party} at ${esc(d.get("time"))} pm. On a real site you would get an SMS now and a reminder on the day. <b>This demo sent nothing.</b></p>
      <button type="button" class="btn wide" id="again">Make another booking</button>`;
    $("#bkGo").hidden = true;
    $("#again").addEventListener("click", () => { $("#ticket").classList.remove("done"); $("#bkGo").hidden = false; ticket(); form.name.focus(); });
    $("#again").focus();
  });

  $("#pdForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, d = new FormData(f), ok = $(".pd-ok", f);
    if (!d.get("name").trim() || d.get("phone").replace(/\D/g, "").length < 8) { ok.className = "pd-ok err"; ok.textContent = "Please add your name and a mobile number."; return; }
    ok.className = "pd-ok on";
    ok.innerHTML = `<b>Thank you, ${esc(d.get("name").trim().split(" ")[0])}.</b> Enquiry PD-${String(Date.now()).slice(-4)} for ${esc(d.get("guests"))} guests noted. Our events lead would call within a day on a real site. This demo sent nothing.`;
  });
}
function mapLite() {
  return `<svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice"><rect width="600" height="380" fill="#e8e1d3"/>
    <g fill="#ddd4c2">${Array.from({ length: 24 }, (_, i) => `<rect x="${(i % 6) * 104 + 8}" y="${Math.floor(i / 6) * 96 + 8}" width="${86 - (i % 3) * 6}" height="${78 - (i % 2) * 8}" rx="6"/>`).join("")}</g>
    <path d="M-10 196 H610" stroke="#f6f1e7" stroke-width="22"/><path d="M300 -10 V390" stroke="#f6f1e7" stroke-width="16"/>
    <path d="M-10 92 H610 M-10 290 H610 M98 -10 V390 M506 -10 V390" stroke="#f6f1e7" stroke-width="9"/>
    <circle cx="420" cy="150" r="26" fill="#b3361b" opacity=".15"/><circle cx="420" cy="150" r="9" fill="#b3361b"/>
    <text x="440" y="132" font-family="Instrument Serif, serif" font-size="22" fill="#161512">Koyla &amp; Kesar</text>
    <text x="22" y="372" font-family="JetBrains Mono Variable, monospace" font-size="9" letter-spacing="1.5" fill="#79736a">MAP PLACEHOLDER</text></svg>`;
}

if (page === "menu") menuPage();
else if (page === "story") storyPage();
else if (page === "reserve") reservePage();
chrome(page);
if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ behavior: "auto" }), 50); }
