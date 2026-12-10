// Wagmore Pet Clinic: demo clinic site. Pixel pets walk the park behind the page.
import { makeAll, icons as makeIcons } from "./sprites.js";
import { pixelCanvas, draw as pxDraw, measure } from "./pixfont.js";
import { startPark } from "./park.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = (n) => "₹" + n.toLocaleString("en-IN");

const SPR = makeAll();
const ICO = makeIcons();
const img = (spr, scale = 3, frame = 0) => { const f = spr.frames[frame]; return `<img class="ico" src="${f.toDataURL()}" width="${f.width * scale}" height="${f.height * scale}" alt="">`; };

// ------------------------------------------------------------ services
const SERVICES = [
  { g: "Care", ico: "cross", name: "Consultation", note: "Full check-up, weight, teeth, ears and a plan.", price: 600 },
  { g: "Care", ico: "house", name: "Home visit", note: "Vaccines and check-ups at home, within 5 km.", price: 1200 },
  { g: "Care", ico: "cross", name: "Emergency consult", note: "Walk-in during hours, on-call until 11 pm.", price: 1000 },
  { g: "Vaccines", ico: "syringe", name: "Puppy vaccine course", note: "Three combination shots, anti-rabies, deworming.", price: 3200 },
  { g: "Vaccines", ico: "syringe", name: "Kitten vaccine course", note: "Two to three shots, anti-rabies, deworming.", price: 2600 },
  { g: "Vaccines", ico: "syringe", name: "Annual booster", note: "Booster, anti-rabies and a yearly health check.", price: 1400 },
  { g: "Grooming", ico: "scissors", name: "Bath and blow-dry", note: "Small breeds. Medium and large from ₹1,500.", price: 1100 },
  { g: "Grooming", ico: "scissors", name: "Full groom", note: "Bath, haircut, nails, ears and paw trim.", price: 2200 },
  { g: "Grooming", ico: "scissors", name: "Tick and flea bath", note: "Medicated bath and a prevention plan.", price: 900 },
  { g: "Surgery", ico: "cross", name: "Spay or neuter, cat", note: "Pre-op bloods, anaesthesia, cone, one review.", price: 4500 },
  { g: "Surgery", ico: "cross", name: "Spay or neuter, dog", note: "Price depends on weight. Includes overnight stay.", price: 7500, from: true },
  { g: "Surgery", ico: "tooth", name: "Dental scaling", note: "Under anaesthesia, with polishing and extractions if needed.", price: 4000, from: true },
];
const GROUPS = ["All", "Care", "Vaccines", "Grooming", "Surgery"];
function renderSvc(gr = "All") {
  $("#svcList").innerHTML = SERVICES.filter((s) => gr === "All" || s.g === gr).map((s) => `
    <li><span class="si">${img(ICO[s.ico], 3)}</span><div><b>${s.name}</b><span>${s.note}</span></div><em>${s.from ? "<small>from</small> " : ""}${inr(s.price)}</em></li>`).join("");
}
$("#svcTabs").innerHTML = GROUPS.map((g, i) => `<button role="tab" aria-selected="${i === 0}" data-g="${g}">${g}</button>`).join("");
$("#svcTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("#svcTabs button").forEach((x) => x.setAttribute("aria-selected", x === b)); renderSvc(b.dataset.g); });
renderSvc();

// pixel headings and avatars
$$(".pxh").forEach((el) => {
  const hero = el.dataset.size === "hero";
  el.appendChild(pixelCanvas(el.dataset.px.split("|"), { color: "#10233f", shadow: hero ? "#fffaf0" : "#b9e3a8", align: el.dataset.align || "left" }));
});
$("#brandPx").appendChild(pixelCanvas("WAGMORE", { color: "#fffaf0", shadow: "#0b2f5c" }));
$$(".ava").forEach((el) => { el.innerHTML = img(SPR[el.dataset.ico], 4, 2); });

// pixel map
{
  const c = $("#mapPx"), g = c.getContext("2d");
  g.fillStyle = "#cfe8b8"; g.fillRect(0, 0, 96, 56);
  g.fillStyle = "#fffaf0"; [[0, 14, 96, 4], [0, 38, 96, 3], [24, 0, 4, 56], [62, 0, 3, 56], [82, 0, 2, 56]].forEach((r) => g.fillRect(...r));
  g.fillStyle = "#8cc97a"; g.fillRect(30, 20, 28, 15);
  g.fillStyle = "#5fb768"; for (let i = 0; i < 6; i++) g.fillRect(33 + i * 4, 23 + (i % 2) * 6, 3, 3);
  g.fillStyle = "#e6d3b0"; [[4, 20, 16, 14], [68, 20, 12, 14], [4, 44, 18, 10], [30, 44, 26, 10], [68, 44, 12, 10], [4, 2, 16, 9], [32, 2, 24, 9]].forEach((r) => g.fillRect(...r));
  g.fillStyle = "#ff6b4a"; g.fillRect(70, 22, 8, 7); g.fillStyle = "#fffaf0"; g.fillRect(73, 23, 2, 5); g.fillRect(72, 24, 4, 2);
  g.fillStyle = "#10233f"; g.fillRect(70, 29, 8, 1);
}

// ------------------------------------------------------------ booking
const bk = { step: 0, species: null, concern: null, day: null, slot: null };
const SPECIES = [["Dog", "indie"], ["Cat", "grey"], ["Rabbit", "rabbit"], ["Other", "tortoise"]];
$("#bkSpecies").innerHTML = SPECIES.map(([n, k]) => `<label class="sp"><input type="radio" name="species" value="${n}"><span>${img(SPR[k], 3, 2)}<b>${n}</b></span></label>`).join("");
const VISITS = ["Consultation", "Vaccination", "Grooming", "Surgery consult", "Dental check", "Something is wrong"];
$("#bkConcern").innerHTML = VISITS.map((c) => `<label class="chip"><input type="radio" name="concern" value="${c}"><span>${c}</span></label>`).join("");
const days = [];
{ const now = new Date(); for (let i = 1; days.length < 7; i++) { const d = new Date(now); d.setDate(now.getDate() + i); days.push(d); } }
const fmtDay = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
$("#bkDays").innerHTML = days.map((d, i) => { const [w, ...rest] = fmtDay(d).split(" "); return `<label class="day"><input type="radio" name="day" value="${i}"><span><b>${w.replace(",", "")}</b>${rest.join(" ")}</span></label>`; }).join("");
function renderSlots(di) {
  const d = days[di], sun = d && d.getDay() === 0, out = [];
  for (let h = sun ? 10 : 9; h < (sun ? 14 : 21); h++) for (const m of [0, 30]) {
    const label = `${((h + 11) % 12) + 1}:${m ? "30" : "00"} ${h < 12 ? "am" : "pm"}`;
    const taken = ((h * 3 + m + di * 7) % 5) === 0;
    out.push(`<label class="slot${taken ? " taken" : ""}"><input type="radio" name="slot" value="${label}"${taken ? " disabled" : ""}><span>${label}</span></label>`);
  }
  $("#bkSlots").innerHTML = out.join("");
}
renderSlots(0);
const form = $("#booker");
form.addEventListener("change", (e) => {
  const n = e.target.name;
  if (n === "species") bk.species = e.target.value;
  if (n === "concern") bk.concern = e.target.value;
  if (n === "day") { bk.day = +e.target.value; bk.slot = null; renderSlots(bk.day); }
  if (n === "slot") bk.slot = e.target.value;
  $("#bkErr").textContent = "";
});
function go(n) {
  bk.step = n;
  $$(".bk-pane", form).forEach((p) => p.classList.toggle("on", +p.dataset.step === n));
  $$(".bk-steps li", form).forEach((l, i) => { l.classList.toggle("on", i === n); l.classList.toggle("done", i < n); });
  $("#bkBack").disabled = n === 0;
  $("#bkNext").textContent = n === 3 ? "Request appointment" : "Continue";
  $(".bk-nav", form).hidden = n === 4;
}
$("#bkNext").addEventListener("click", () => {
  const err = $("#bkErr"), F = form.elements;
  if (bk.step === 0) {
    if (!bk.species) return (err.textContent = "Choose dog, cat, rabbit or other.");
    if (F.pet.value.trim().length < 1) return (err.textContent = "What is your pet called?");
  }
  if (bk.step === 1 && !bk.concern) return (err.textContent = "Choose what the visit is for.");
  if (bk.step === 2 && (bk.day == null || !bk.slot)) return (err.textContent = "Pick a day and a time.");
  if (bk.step === 3) {
    const name = F.name.value.trim(), phone = F.phone.value.replace(/\D/g, "");
    if (name.length < 2) return (err.textContent = "Please add your name.");
    if (phone.length < 10) return (err.textContent = "Please add a 10 digit mobile number.");
    const pet = F.pet.value.trim().replace(/[<>&]/g, "");
    const ref = "WM-" + String(Math.floor(1000 + Math.random() * 9000));
    const sp = SPECIES.find(([n]) => n === bk.species);
    $("#doneIco").innerHTML = img(SPR[sp[1]], 5, 2);
    $("#bkSummary").innerHTML = `<b>${pet}</b> (${bk.species.toLowerCase()}), ${bk.concern.toLowerCase()}<br>${fmtDay(days[bk.day])} at ${bk.slot}<br>Reference ${ref} &middot; booked by ${name.replace(/[<>&]/g, "")}`;
  }
  go(bk.step + 1);
});
$("#bkBack").addEventListener("click", () => go(Math.max(0, bk.step - 1)));
$("#bkAgain").addEventListener("click", () => { form.reset(); Object.assign(bk, { species: null, concern: null, day: null, slot: null }); renderSlots(0); go(0); });

// ------------------------------------------------------------ loader dog + park
{
  const g = $("#ldog").getContext("2d"); const f = SPR.indie.frames;
  let k = 0; const iv = setInterval(() => { g.clearRect(0, 0, 40, 20); g.drawImage(f[k++ % 2], 8, 20 - f[0].height); }, 180);
  const hide = () => { clearInterval(iv); $("#loader").classList.add("gone"); };
  setTimeout(hide, 2400);
  window.__hideLoader = hide;
}
const cTime = $("#cTime"), cZone = $("#cZone");
let lastZone = "";
startPark({
  canvas: $("#park"), sprites: SPR, icons: ICO, font: { draw: pxDraw, measure },
  onReady: () => window.__hideLoader(),
  onPhase: (f) => {
    const mins = Math.round((7.5 + f * 11.25) * 60 / 15) * 15, h = Math.floor(mins / 60), m = mins % 60;
    const txt = `${String(((h + 11) % 12) + 1).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
    if (cTime.textContent !== txt) cTime.textContent = txt;
    const z = f < 0.3 ? "Morning walk" : f < 0.7 ? "Afternoon nap" : "Evening walk";
    if (z !== lastZone) { lastZone = z; cZone.textContent = z; }
  },
});
