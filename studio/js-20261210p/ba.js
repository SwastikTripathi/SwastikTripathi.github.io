// Before / after: two live hero sections for the same (made-up) dental clinic, each rendered in its own shadow root
// at a real page width and scaled to fit the slider. The "after" side uses the dental demo's exported hero when
// build.py has inlined it (AFTER_HERO); otherwise the built-in calm hero below.

const BEFORE = `
<style>
  html,body{margin:0;height:100%;overflow:hidden}
  .p{font-family:"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#333;background:#fff;width:100%;height:100%;overflow:hidden;display:flex;flex-direction:column}
  .bar{background:#0d6efd;color:#fff;font-size:12px;display:flex;justify-content:space-between;padding:6px 32px}
  .nav{display:flex;align-items:center;gap:18px;padding:14px 32px;box-shadow:0 2px 6px rgba(0,0,0,.08);position:relative;z-index:2;background:#fff}
  .logo{display:flex;align-items:center;gap:8px;font-weight:700;font-size:20px;color:#0d6efd;margin-right:auto}
  .logo i{width:30px;height:30px;border-radius:50%;background:#0d6efd;display:inline-block}
  .nav a{font-size:14px;color:#333;text-decoration:none;white-space:nowrap}
  .nav .cta{background:#ff6b35;color:#fff;padding:9px 16px;border-radius:4px;font-weight:600}
  .hero{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:40px;
    background:linear-gradient(rgba(13,40,90,.62),rgba(13,40,90,.62)),radial-gradient(60% 80% at 30% 40%,#9fb9cf,transparent),radial-gradient(50% 70% at 75% 60%,#d9c7b8,transparent),linear-gradient(120deg,#7d97ad,#c9d4dc 50%,#8ea3b5)}
  .hero small{font-size:14px;letter-spacing:2px;text-transform:uppercase;opacity:.9}
  .hero h1{font-size:54px;margin:12px 0 10px;font-weight:700;line-height:1.1}
  .hero p{font-size:18px;opacity:.92;margin:0 0 26px}
  .hero .b{display:flex;gap:12px}
  .hero .b span{background:#ff6b35;padding:14px 30px;border-radius:4px;font-weight:600}
  .hero .b span+span{background:transparent;border:2px solid #fff}
  .feat{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:26px 32px;background:#f4f7fb}
  .feat div{background:#fff;padding:20px;text-align:center;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.06)}
  .feat svg{width:34px;height:34px;color:#0d6efd}
  .feat b{display:block;margin:8px 0 4px;font-size:16px}
  .feat p{margin:0;font-size:13px;color:#666}
  @media (max-width:600px){.bar,.nav a:not(.cta){display:none}.nav{padding:12px 16px}.hero{padding:24px 18px}.hero h1{font-size:34px}.hero p{font-size:15px}.hero .b{flex-direction:column}.feat{grid-template-columns:1fr;padding:14px 16px;gap:10px}.feat div{display:flex;gap:12px;align-items:center;text-align:left;padding:12px}.feat b{margin:0}.feat p{display:none}}
</style>
<div class="p">
  <div class="bar"><span>Call us: +91 00000 00000</span><span>Mon to Sat, 10 am to 7 pm</span></div>
  <div class="nav"><span class="logo"><i></i>Muskaan Dental Clinic</span><a>Home</a><a>About Us</a><a>Services</a><a>Treatments</a><a>Gallery</a><a>Testimonials</a><a>Blog</a><a>Contact</a><a class="cta">Book Appointment</a></div>
  <div class="hero"><small>Welcome to Muskaan Dental Clinic</small><h1>Your Smile Is Our Priority</h1><p>Advanced dental care with experienced doctors and modern technology</p><div class="b"><span>Book Now</span><span>Learn More</span></div></div>
  <div class="feat">
    <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><b>Experienced Doctors</b><p>Our team has years of experience.</p></div>
    <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8"/></svg><b>Modern Equipment</b><p>Latest technology for your care.</p></div>
    <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg><b>Affordable Prices</b><p>Quality treatment for everyone.</p></div>
  </div>
</div>`;

const AFTER_FALLBACK = `
<style>
  html,body{margin:0;height:100%;overflow:hidden}
  .p{--ink:#1d2a2a;--soft:#5d6b69;--line:#e4e8e4;font-family:"Inter Tight Variable","Inter Tight",system-ui,sans-serif;color:var(--ink);background:#fbfbf8;width:100%;height:100%;overflow:hidden;display:grid;grid-template-rows:auto 1fr;letter-spacing:-.01em}
  .nav{display:flex;align-items:center;gap:30px;padding:26px 64px;font-size:14px}
  .logo{font-family:"Instrument Serif",Georgia,serif;font-size:26px;margin-right:auto;letter-spacing:0}
  .logo em{color:#3d8a7a}
  .nav a{color:var(--soft);text-decoration:none}
  .nav .cta{color:var(--ink);border:1px solid var(--ink);border-radius:99px;padding:9px 18px}
  .main{display:grid;grid-template-columns:1.15fr 1fr;gap:56px;align-items:center;padding:10px 64px 48px}
  .k{font-family:"JetBrains Mono Variable",monospace;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#3d8a7a;margin:0 0 22px}
  h1{font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:84px;line-height:.95;letter-spacing:-.02em;margin:0 0 22px}
  h1 em{color:#3d8a7a}
  .sub{font-size:19px;line-height:1.45;color:var(--soft);max-width:34ch;margin:0 0 30px}
  .go{display:inline-flex;align-items:center;gap:10px;background:var(--ink);color:#fff;padding:16px 26px;border-radius:99px;font-weight:600;font-size:16px}
  .trust{display:flex;gap:26px;margin-top:34px;padding-top:22px;border-top:1px solid var(--line);font-size:13px;color:var(--soft)}
  .trust b{display:block;color:var(--ink);font-size:15px;margin-bottom:2px}
  .art{position:relative;aspect-ratio:4/5;border-radius:200px 200px 24px 24px;overflow:hidden;background:radial-gradient(70% 55% at 50% 35%,#ffffff,#e9f1ed 60%,#d6e6df)}
  .art svg{position:absolute;inset:16% 18% auto;width:64%;color:#3d8a7a}
  .chip{position:absolute;left:-26px;bottom:34px;background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 20px 40px -20px rgba(29,42,42,.35);font-size:13px;color:var(--soft)}
  .chip b{display:block;color:var(--ink);font-size:15px}
  @media (max-width:600px){.nav{padding:18px 20px}.nav a:not(.cta){display:none}.main{grid-template-columns:1fr;gap:18px;padding:6px 20px 20px}h1{font-size:46px}.sub{font-size:16px;margin-bottom:20px}.trust{gap:14px;margin-top:18px;padding-top:14px}.art{display:none}}
</style>
<div class="p">
  <div class="nav"><span class="logo">Muskaan <em>Dental</em></span><a>Treatments</a><a>Our team</a><a>Visit</a><a class="cta">Book a visit</a></div>
  <div class="main">
    <div>
      <p class="k">Dental studio · Indiranagar</p>
      <h1>Calm, careful <em>dentistry</em>.</h1>
      <p class="sub">Unhurried appointments, clear prices before we start, and a dentist who explains every step.</p>
      <span class="go">Book a visit →</span>
      <div class="trust"><span><b>Same-week slots</b>Book online in a minute</span><span><b>Prices up front</b>No surprises on the bill</span><span><b>Sterilised kits</b>Fresh for every patient</span></div>
    </div>
    <div class="art"><svg viewBox="0 0 100 110" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M50 18c-10-10-34-8-34 16 0 18 8 26 10 44 2 16 6 26 12 26 6 0 6-22 12-22s6 22 12 22c6 0 10-10 12-26 2-18 10-26 10-44 0-24-24-26-34-16z"/><path d="M38 34c4-3 9-3 12 0" opacity=".5"/></svg><div class="chip"><b>Next free slot</b>Tomorrow, 11:30 am</div></div>
  </div>
</div>`;

// the demo pill ("Demo site by ...") never shows inside the slider: hide it in each side's own document
const NO_PILL = "<style>.demo-badge,.demo-tag{display:none!important}</style>";
const doc = (html) => (/<html/i.test(html) ? (/<\/head>/i.test(html) ? html.replace(/<\/head>/i, NO_PILL + "</head>") : NO_PILL + html) : `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${new URL("../../_shared/node_modules/@fontsource-variable/inter-tight/index.css", import.meta.url)}"><link rel="stylesheet" href="${new URL("../../_shared/node_modules/@fontsource/instrument-serif/400.css", import.meta.url)}">${NO_PILL}</head><body>${html}</body></html>`);

// Each side is a sandboxed iframe at a real page width (1280 desktop, 390 phone), so the page's own media queries
// and viewport units behave as on a real site; it is then scaled to fit the slider. No scripts run inside.
export function mountBeforeAfter(box, afterHtml) {
  const sides = [[box.querySelector("#baBefore"), BEFORE, "A typical template website for a dental clinic"], [box.querySelector("#baAfter"), afterHtml || AFTER_FALLBACK, "The same dental clinic, built the way I build"]];
  const pages = sides.map(([host, html, title]) => {
    const f = document.createElement("iframe");
    f.className = "ba-page"; f.title = title; f.tabIndex = -1; f.setAttribute("sandbox", ""); f.setAttribute("loading", "lazy");
    f.setAttribute("aria-hidden", "true");
    f.srcdoc = doc(html);
    host.appendChild(f);
    return f;
  });
  const fit = () => {
    const w = box.clientWidth, h = box.clientHeight, vw = w < 600 ? 390 : 1600, k = w / vw;
    pages.forEach((p) => { p.style.width = vw + "px"; p.style.height = Math.round(h / k) + "px"; p.style.transform = `scale(${k})`; });
  };
  fit(); new ResizeObserver(fit).observe(box);
}
