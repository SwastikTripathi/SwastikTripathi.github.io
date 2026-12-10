// Three concept conversations, one per demo brand. Nothing is sent anywhere.
// ?c=booking | prices | reminder shows one chat full screen (used for the 390-wide captures).

const CHATS = {
  booking: {
    kind: "Booking", brand: "Muskaan Dental Studio", initials: "MD", hue: "#2f6f8f", sub: "Business account · replies instantly",
    day: "Today",
    msgs: [
      { me: 1, t: "Hi, my tooth has been hurting since last night. Can I come in today?", at: "6:02 pm" },
      { t: "Sorry to hear that. Dr. Ananya can see you today at Indiranagar. Two slots are free:", at: "6:02 pm",
        btns: ["7:15 pm", "8:00 pm", "Another day"] },
      { me: 1, t: "7:15 pm", at: "6:03 pm" },
      { t: "Done. Can I have the patient's name?", at: "6:03 pm" },
      { me: 1, t: "Rohit", at: "6:03 pm" },
      { card: { h: "Appointment confirmed", rows: [["Patient", "Rohit"], ["When", "Today, 7:15 pm"], ["With", "Dr. Ananya R."], ["Consultation", "₹500, X-ray if needed"]] },
        t: "I'll remind you at 6:30 pm. Reply 1 to change the time.", at: "6:03 pm" },
    ],
  },
  prices: {
    kind: "Prices", brand: "Saaj Salon", initials: "SS", hue: "#9a4a5f", sub: "Business account · Koramangala",
    day: "Today",
    msgs: [
      { me: 1, t: "Hi! How much is a haircut and global colour? I have long hair", at: "11:20 am" },
      { card: { h: "Cut and colour, long hair", rows: [["Signature cut", "₹1,200"], ["Global colour", "₹3,200"], ["Long hair", "+₹1,200"], ["Total", "₹5,600"]] },
        t: "About 3 hours with a blow-dry. Colour needs a patch test 48 hours before, it's free and takes 10 minutes.", at: "11:20 am" },
      { me: 1, t: "Can I do the patch test Thursday and colour on Saturday?", at: "11:22 am" },
      { t: "Yes. Thursday patch test at 6:00 pm, and Saturday has these slots for colour:", at: "11:22 am",
        btns: ["11:00 am", "12:30 pm", "4:00 pm"] },
      { me: 1, t: "12:30 pm", at: "11:23 am" },
      { t: "Booked both. Tanvi will do your colour. See you Thursday!", at: "11:23 am" },
    ],
  },
  reminder: {
    kind: "Reminder and follow-up", brand: "Koyla & Kesar", initials: "KK", hue: "#8a4b22", sub: "Business account · Indiranagar",
    day: "Saturday",
    msgs: [
      { t: "Hi Meera, a reminder of your table for 4 tonight at 8:00 pm at Koyla & Kesar.", at: "4:00 pm",
        btns: ["Confirm", "Change time"] },
      { me: 1, t: "Confirm. One of us is vegetarian", at: "4:12 pm" },
      { t: "Confirmed, and noted. Chef will plate the vegetarian tasting for one guest. Valet parking is at the gate.", at: "4:12 pm" },
      { day: "Sunday" },
      { t: "Thank you for dining with us last night, Meera. If you have a minute, a review helps a small kitchen a lot.", at: "11:00 am",
        btns: ["Leave a review"] },
      { me: 1, t: "Done! The 48-hour dal was the best part", at: "11:40 am" },
      { t: "That made the kitchen's day. Here's 10% off your next dinner with us: code MEERA10", at: "11:40 am" },
    ],
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const TICK = '<svg class="tk" viewBox="0 0 18 11" aria-label="Read"><path d="M1 6l3.5 3.5L11 2M7 9.5L8 10.5 16.5 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function msg(m) {
  if (m.day) return `<li class="day"><span>${esc(m.day)}</span></li>`;
  const card = m.card ? `<div class="card"><p class="card-h">${esc(m.card.h)}</p><dl>${m.card.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>` : "";
  const btns = m.btns ? `<div class="btns">${m.btns.map((b) => `<span>${esc(b)}</span>`).join("")}</div>` : "";
  return `<li class="b ${m.me ? "me" : "them"}"><div class="bub">${card}<p>${esc(m.t)}<span class="at">${esc(m.at)}${m.me ? TICK : ""}</span></p></div>${btns}</li>`;
}

function phone(id) {
  const c = CHATS[id];
  return `<section class="phone" aria-label="${esc(c.kind)} chat with ${esc(c.brand)}">
    <div class="sb"><b>9:41</b><span class="sb-r"><i></i><i></i><i></i></span></div>
    <header class="ch">
      <span class="back" aria-hidden="true"></span>
      <span class="av" style="background:${c.hue}">${esc(c.initials)}</span>
      <span class="ch-t"><b>${esc(c.brand)}</b><small>${esc(c.sub)}</small></span>
    </header>
    <ol class="thread">
      <li class="day"><span>${esc(c.day)}</span></li>
      <li class="sys"><span>Answered by the assistant from ${esc(c.brand)}'s own services, prices and timings. A person takes over when needed.</span></li>
      ${c.msgs.map(msg).join("")}
    </ol>
    <footer class="in"><span class="field">Message</span><span class="mic" aria-hidden="true"></span></footer>
  </section>`;
}

const one = new URLSearchParams(location.search).get("c");
const app = document.getElementById("app");
if (one && CHATS[one]) {
  document.body.classList.add("solo");
  document.title = `${CHATS[one].kind} · ${CHATS[one].brand} · WhatsApp assistant concept`;
  app.innerHTML = phone(one);
} else {
  app.innerHTML = `<div class="intro">
      <p class="eyebrow">Concept · WhatsApp assistant</p>
      <h1>Three conversations it handles while you work</h1>
      <p class="lede">A booking, a price question and a reminder with a follow-up, each answered from the business's own services, prices and timings. The brands are made-up demo businesses.</p>
    </div>
    <div class="row">${Object.keys(CHATS).map((k) => `<figure><a href="?c=${k}" aria-label="Open the ${esc(CHATS[k].kind)} chat on its own">${phone(k)}</a><figcaption>${esc(CHATS[k].kind)} · ${esc(CHATS[k].brand)}</figcaption></figure>`).join("")}</div>`;
}
