// Mitti Art School: every piece of content, rendered as rooms of a working studio.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const d = (i) => `style="transition-delay:${(i * 0.08).toFixed(2)}s"`;
const inr = (n) => "₹" + n.toLocaleString("en-IN");

export const ROOMS = [];

const WHY = [
  ["Ten to a class", "Never more. Every student gets their easel or wheel and real time with the teacher."],
  ["Materials included", "Paper, charcoal, paint, clay, glazes and two firings a month. Just bring an apron."],
  ["Taught by artists", "Every teacher exhibits their own work and has taught for at least eight years."],
  ["Drawing from casts", "A room of plaster casts and still life, the old way to learn to really look."],
  ["A show every term", "Students hang and sell their work in our open studio weekend each April and October."],
];
const COURSES = [
  { id: "drawing", kind: "Drawing", color: "#d9b38c", title: "Foundations of drawing", lvl: "Beginners · Adults and teens 14+", tag: "Line, tone and proportion, from the ground up.",
    blurb: "Twelve weeks of pencil and charcoal: shapes, perspective, light and shadow, then still life and plaster casts. The course everyone starts with, and many repeat.", med: ["Graphite", "Charcoal", "Cartridge paper"], when: "Tue and Thu, 7 to 9 pm", fee: 9500, len: "12 weeks" },
  { id: "portrait", kind: "Drawing", color: "#c08a52", title: "Cast and figure drawing", lvl: "Intermediate", tag: "Draw the classical head before you draw a real one.",
    blurb: "Work from our plaster casts and clothed models, slowly, in long poses. Measuring, structure and the patience to get it right.", med: ["Charcoal", "Conte", "Toned paper"], when: "Saturdays, 10 am to 1 pm", fee: 11000, len: "10 weeks" },
  { id: "watercolour", kind: "Painting", color: "#7fb3c9", title: "Watercolour", lvl: "Beginners welcome", tag: "Loose, luminous, and a little unpredictable.",
    blurb: "Washes, wet-in-wet, colour mixing and the city around us: Bengaluru trees, rain, old houses. Plein-air mornings in Cubbon Park twice a term.", med: ["Watercolour", "Cotton paper", "Sable brushes"], when: "Wed, 6:30 to 8:30 pm", fee: 10500, len: "10 weeks" },
  { id: "painting", kind: "Painting", color: "#d98a6a", title: "Acrylic and oil painting", lvl: "After foundations", tag: "From a blank canvas to a finished painting.",
    blurb: "Underpainting, colour temperature, glazing and composition, ending with one larger canvas of your own choosing for the term show.", med: ["Acrylic", "Oil", "Stretched canvas"], when: "Sat, 2 to 5 pm", fee: 14500, len: "12 weeks" },
  { id: "clay", kind: "Clay", color: "#b87a5a", title: "Clay: hand-building and wheel", lvl: "Beginners · 12+", tag: "Pinch, coil, slab, then the wheel.",
    blurb: "Make cups, bowls and planters the old ways before learning to centre and throw. Glazing and two kiln firings included; you keep everything you make.", med: ["Stoneware", "Glazes", "Kiln firing"], when: "Mon and Fri, 6 to 8 pm", fee: 12500, len: "8 weeks" },
  { id: "sculpture", kind: "Clay", color: "#e6c9a8", title: "Sculpture: modelling the head", lvl: "Some experience helps", tag: "The class that made the bust at the top of this page.",
    blurb: "Build a life-size head in water clay on an armature, studying anatomy from casts, then cast it in plaster. Ten Saturdays, one piece, a lot of chiselling.", med: ["Water clay", "Armature", "Plaster casting"], when: "Saturdays, 10 am to 1 pm", fee: 16500, len: "10 weeks" },
];
const TEACHERS = [
  ["Meenakshi", "Founder · Drawing and painting", "Trained in Baroda, twenty years of teaching, still draws every morning."],
  ["Imran", "Sculpture and casting", "Restores old plaster cornices and ceilings when he is not in class."],
  ["Lalitha", "Clay and wheel", "Runs a small studio pottery; her glazes are the reason the waitlist exists."],
  ["Joel", "Watercolour", "Paints the city on location. Leads the Cubbon Park mornings."],
];
const WORKSHOPS = [
  ["Sat 20 Dec", "Charcoal portrait from a plaster cast", "3 hrs · " + inr(1800)],
  ["Sun 28 Dec", "Make a set of four cups on the wheel", "4 hrs · " + inr(2800)],
  ["Sat 10 Jan", "Ink and wash: Bengaluru rooftops", "3 hrs · " + inr(1600)],
  ["Sun 18 Jan", "Kids' clay animals (8 to 12)", "2 hrs · " + inr(1200)],
  ["Sat 31 Jan", "Mould-making and plaster casting", "5 hrs · " + inr(3500)],
  ["Sun 8 Feb", "Colour mixing intensive", "3 hrs · " + inr(1800)],
];

export function render(main, pointCount) {
  main.insertAdjacentHTML("beforeend", `
  <section id="hero" class="hero" data-room="Studio, The class piece" aria-labelledby="h-hero">
    <div class="hero-text">
      <p class="kicker rv" ${d(0)}>Art school · Frazer Town, Bengaluru · Since 2011</p>
      <h1 id="h-hero" class="name rv" ${d(1)}><span>Mitti</span><em>Art School</em></h1>
      <p class="role rv" ${d(2)}>Drawing · Painting · Clay and sculpture</p>
      <p class="headline rv" ${d(3)}>Learn to see, then learn to make. Small classes for adults and teens, taught by working artists.</p>
      <p class="intro rv" ${d(4)}>Three studios in an old bungalow: a drawing room full of plaster casts, a painting room with north light, and a clay room with four wheels and a kiln. Every material is included.</p>
      <p class="status rv" ${d(5)}><span class="dot" aria-hidden="true"></span><span>New batches start 5 January. Trial classes every Saturday morning.</span></p>
      <div class="cta rv" ${d(6)}>
        <a class="btn solid" href="#contact">Book a trial class</a>
        <a class="btn" href="#courses">See the courses</a>
      </div>
    </div>
    <figure class="placard rv" ${d(7)}>
      <p class="pl-n">Class piece 00</p>
      <p class="pl-t"><em>Untitled (Head study)</em>, 2026</p>
      <p class="pl-m">Saturday sculpture class, plaster, <span id="ptCount">${pointCount.toLocaleString("en-IN")}</span> points. An abstract study, not a portrait. Go on, chisel it.</p>
    </figure>
    <p class="hint rv" ${d(8)}><span class="desk">Move to chisel · Click to shatter · Scroll to dissolve</span><span class="touch">Drag sideways to turn · Tap to shatter · Scroll to dissolve</span></p>
  </section>

  <section id="why" class="room" data-room="Studio, Why Mitti" aria-labelledby="h-why">
    <div class="room-head">
      <p class="kicker rv">The school</p>
      <h2 id="h-why" class="h2 rv">A proper <em>studio</em>, not a hobby class</h2>
    </div>
    <ol class="strengths">
      ${WHY.map((s, i) => `<li class="rv" ${d(i)}><span class="s-n">No. ${pad(i + 1)}</span><span class="s-k">${esc(s[0])}</span><span class="s-v">${esc(s[1])}</span></li>`).join("")}
    </ol>
  </section>

  <section id="courses" class="room" data-room="Studio, Courses" aria-labelledby="h-courses">
    <div class="room-head">
      <p class="kicker rv">Courses · January term · ${COURSES.length} courses</p>
      <h2 id="h-courses" class="h2 rv">Drawing, painting <em>and clay</em></h2>
      <p class="lede rv">Every course runs in a batch of ten with all materials included. Fees are for the full course; pay in two parts if you like.</p>
    </div>
    <div class="works">
      ${COURSES.map((p, i) => `
      <article class="work rv" id="c-${p.id}" data-color="${p.color}" style="--acc:${p.color}" aria-labelledby="h-${p.id}">
        <p class="w-no">Course<b>${pad(i + 1)}</b></p>
        <div class="w-body">
          <p class="w-meta"><span class="chip">${esc(p.kind)}</span><span>${esc(p.len)}</span></p>
          <h3 id="h-${p.id}">${esc(p.title)}</h3>
          <p class="w-role">${esc(p.lvl)} · ${esc(p.when)}</p>
          <p class="w-tag">${esc(p.tag)}</p>
          <p class="w-blurb">${esc(p.blurb)}</p>
          <div class="w-foot">
            <p class="w-med"><span>Medium</span>${p.med.map(esc).join(", ")}</p>
            <p class="w-fee">${inr(p.fee)}</p>
          </div>
          <a class="visit" href="#contact" data-course="${esc(p.title)}">Book a trial class <span aria-hidden="true">→</span></a>
        </div>
      </article>`).join("")}
    </div>
  </section>

  <section id="teachers" class="room room-split" data-room="Studio, Teachers and workshops" aria-label="Teachers and workshop calendar">
    <div class="split">
      <div>
        <p class="sub-k rv">The teachers</p>
        <h2 id="h-teachers" class="sub-h rv">Working <em>artists</em></h2>
        <ul class="reads teach">
          ${TEACHERS.map((t, i) => `<li class="rv" ${d(i)}><div class="t-row"><span class="r-t">${esc(t[0])}</span><span class="r-w">${esc(t[1])}</span><span class="t-b">${esc(t[2])}</span></div></li>`).join("")}
        </ul>
      </div>
      <div id="workshops" data-room="Studio, Workshop calendar">
        <p class="sub-k rv">Weekend workshops</p>
        <h2 id="h-workshops" class="sub-h rv">The <em>calendar</em></h2>
        <ol class="prov">
          ${WORKSHOPS.map((t, i) => `<li class="rv" ${d(i)}><span class="p-w">${esc(t[0])}</span><span class="p-x">${esc(t[1])}<small>${esc(t[2])}</small></span></li>`).join("")}
        </ol>
        <p class="ws-note rv">One-off sessions, no experience needed. Materials and chai included.</p>
      </div>
    </div>
  </section>

  <section id="contact" class="room contact" data-room="Studio, Trial class" aria-labelledby="h-contact">
    <div class="contact-in">
      <p class="kicker rv">Trial class · ${inr(600)}, adjusted in your course fee</p>
      <h2 id="h-contact" class="h2 rv">Try a <em>Saturday</em></h2>
      <form id="trialForm" class="tform rv" novalidate>
        <label class="f"><span>Course</span><select id="tCourse">${COURSES.map((c) => `<option>${esc(c.title)}</option>`).join("")}</select></label>
        <fieldset class="f tchips"><legend>Saturday</legend>
          ${nextSaturdays().map((s, k) => `<label><input type="radio" name="sat" value="${s}"${k ? "" : " checked"}><span>${s}</span></label>`).join("")}
        </fieldset>
        <div class="f2">
          <label class="f"><span>Name</span><input id="tName" autocomplete="name" placeholder="First name is enough"></label>
          <label class="f"><span>Mobile</span><input id="tPhone" inputmode="tel" autocomplete="tel" placeholder="+91 98XXX XXXXX"></label>
        </div>
        <p class="ferr" id="tErr" role="alert" hidden></p>
        <button class="btn solid" type="submit">Hold my easel</button>
        <p class="fine">Demo site: this form confirms on this page only and sends nothing anywhere.</p>
      </form>
      <div id="trialDone" class="tdone" hidden tabindex="-1">
        <p class="kicker">Easel held</p>
        <p class="done-t" id="tDoneT"></p>
        <p class="fine">Demo only: nothing was sent. At the real school, the studio manager would confirm on WhatsApp.</p>
        <button class="btn" type="button" id="tAgain">Book another</button>
      </div>
      <p class="status"><span class="dot" aria-hidden="true"></span><span>Frazer Town, Bengaluru. Exact address shared on booking. Open Tue to Sun, 10 am to 9 pm. +91 98XXX XXXXX</span></p>
    </div>
    <footer class="foot"><span>Mitti Art School</span><span>Frazer Town, Bengaluru</span><span>The bust is drawn live from points, no photographs</span></footer>
  </section>`);

  const list = document.getElementById("indexList");
  const items = [
    ["01", "#hero", "Mitti Art School", "Welcome"],
    ["02", "#why", "Why study here", "The school"],
    ...COURSES.map((c, i) => [`03.${pad(i + 1)}`, `#c-${c.id}`, c.title, `${c.kind} · ${inr(c.fee)}`]),
    ["04", "#teachers", "Teachers", "Working artists"],
    ["05", "#workshops", "Workshop calendar", "Weekends"],
    ["06", "#contact", "Book a trial class", inr(600)],
  ];
  list.innerHTML = items.map(([n, h, t, k]) => `<li><a href="${h}"><span class="i-n">${n}</span><span class="i-t">${esc(t)}</span><span class="i-k">${esc(k)}</span></a></li>`).join("");

  // trial form: local only
  const form = document.getElementById("trialForm"), doneEl = document.getElementById("trialDone"), err = document.getElementById("tErr");
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-course]"); if (a) document.getElementById("tCourse").value = a.dataset.course; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("tName").value.trim(), phone = document.getElementById("tPhone").value.replace(/\D/g, "");
    const msg = !name ? "Please add your name." : phone.length < 10 ? "Please add a 10-digit mobile number." : "";
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;
    const sat = form.querySelector("input[name=sat]:checked").value;
    document.getElementById("tDoneT").textContent = `${name}, an easel is yours in ${document.getElementById("tCourse").value} on Saturday ${sat}, 10 am.`;
    form.hidden = true; doneEl.hidden = false; doneEl.focus();
  });
  document.getElementById("tAgain").addEventListener("click", () => { form.reset(); doneEl.hidden = true; form.hidden = false; });
}

function nextSaturdays() {
  const out = [], t = new Date();
  t.setDate(t.getDate() + ((6 - t.getDay() + 7) % 7 || 7));
  for (let i = 0; i < 4; i++) { out.push(t.toLocaleDateString("en-IN", { day: "numeric", month: "short" })); t.setDate(t.getDate() + 7); }
  return out;
}
