import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import Lenis from 'lenis';
import { BRAND, SERVICES, MENU, SHADES, NAILS, TEAM, BRIDAL, PACKAGES, SLOTS } from './data.js';
import { buildHand, makeHandMaterial, makeEnv } from './hand.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const isMobile = () => innerWidth <= 760;
const coarse = matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// =============== content ===============
const CATC = { Hair: '#f2b38f', Colour: '#e8566f', Treatment: '#c4a0f0', Nails: '#f26f8f', Skin: '#86d1bd' };
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const BOOK_KEY = 'demo-booking:saaj';
let picked = [];
try { picked = JSON.parse(localStorage.getItem(BOOK_KEY) || '[]').filter((id) => MENU.some((m) => m.id === id)); } catch (e) { picked = []; }
const savePicked = () => { try { localStorage.setItem(BOOK_KEY, JSON.stringify(picked)); } catch (e) { /* private mode */ } };
const mins = (m) => (m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);

function openNow() {
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60, day = d.getDay();
  if (day === 1) return 'Closed today. Open Tuesday from 10 am';
  if (h < 10) return 'Opens today at 10 am';
  if (h >= 20) return day === 0 ? 'Closed now. Open Tuesday from 10 am' : 'Closed now. Open tomorrow from 10 am';
  return 'Open now, until 8 pm today';
}

function renderContent() {
  $$('[data-open-now]').forEach((s) => (s.textContent = openNow()));

  $('.s-list').innerHTML = SERVICES.map((s, i) => `
    <li${i === 0 ? ' class="on"' : ''}><span class="n">0${i + 1}</span><span class="k">${esc(s.k)} <small class="from">from ${inr(s.from)}</small></span><p class="v">${esc(s.v)}</p></li>`).join('');

  $('.w-grid').innerHTML = MENU.map((p, i) => {
    const no = String(i + 1).padStart(2, '0');
    return `
    <article class="card${reduce ? "" : " undealt"}" style="--c:${CATC[p.cat]}" data-point data-id="${p.id}">
      <div class="card-inner">
        <button class="face front" type="button" aria-label="${esc(p.title)}, ${inr(p.price)}. ${esc(p.tag)} Turn over for details">
          <span class="c-top"><span class="c-no">${no}</span><span>${esc(p.cat)}</span></span>
          <span class="c-pip" aria-hidden="true"></span>
          <span class="c-num" aria-hidden="true">${inr(p.price).replace('₹', '')}</span>
          <span class="c-title">${esc(p.title)}</span>
          <span class="c-tag">${esc(p.tag)}</span>
          <span class="c-meta"><span>${mins(p.mins)}</span><span>${p.id === 'art' ? 'from ' : ''}${inr(p.price)}</span></span>
        </button>
        <div class="face back" inert>
          <div class="cover"></div>
          <div class="c-top"><span class="c-no">${no}</span><span>${esc(p.title)}</span></div>
          <p class="c-blurb">${esc(p.blurb)}</p>
          <ul class="c-stack">${p.inc.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          <p class="c-note mono">${esc(p.note)}</p>
          <div class="c-foot">
            <button class="c-link c-add" type="button" data-pick="${p.id}">Add to booking</button>
            <button class="c-turn" type="button">Turn back</button>
          </div>
        </div>
      </div>
    </article>`;
  }).join('');

  $('.swatches').innerHTML = SHADES.map((s, i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="sw" style="--sw:${s.hex}" data-shade="${i}" data-point><i></i><span>${esc(s.name)}</span></button>`).join('');
  $('.n-menu').innerHTML = NAILS.map(([n, t, p]) => `<li><span>${esc(n)}</span><i></i><small class="mono">${esc(t)}</small><b>${inr(p)}</b></li>`).join('');

  $('.team-list').innerHTML = TEAM.map((t) => `<li><div class="wr-item" data-point tabindex="0">
      <span class="av" style="--h:${t.hue}" aria-hidden="true">${esc(t.n[0])}</span>
      <span class="t">${esc(t.n)}<small>${esc(t.note)}</small></span>
      <span class="w">${esc(t.r)}<br>${t.y} years</span></div></li>`).join('');

  $('.tl').innerHTML = BRIDAL.map((t) => `<li><div class="when">${esc(t.when)}</div><div class="what">${esc(t.what)}</div></li>`).join('');
  $('.packages').innerHTML = PACKAGES.map((p) => `<article class="pk${p.star ? ' star' : ''}">
      ${p.star ? '<span class="pk-star mono">Most booked</span>' : ''}
      <h4>${esc(p.name)}</h4><p class="pk-p">${inr(p.price)}<small>${esc(p.unit)}</small></p>
      <ul>${p.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <button type="button" class="pk-b" data-enquire="${esc(p.name)}" data-point>Ask about this</button></article>`).join('');

  $('.hours').innerHTML = BRAND.hours.map(([d, h]) => `<div><dt class="mono">${esc(d)}</dt><dd>${esc(h)}</dd></div>`).join('');

  // plain price list overlay: everything, readable without the hand
  $('.ix-body').innerHTML = `
    <section><h3>Saaj Salon</h3><p><b>Hair, nails and bridal</b>, ${esc(BRAND.area)}</p><p class="muted">${BRAND.hours.map(([d, h]) => `${esc(d)}: ${esc(h)}`).join('<br>')}</p><p class="muted">Prices include GST. Final price confirmed at consultation for long or very thick hair.</p></section>
    <section><h3>What we do</h3><ol>${SERVICES.map((s) => `<li><b>${esc(s.k)}</b>, from ${inr(s.from)}. <span class="muted">${esc(s.v)}</span></li>`).join('')}</ol></section>
    <section class="wide"><h3>Menu</h3><ul class="ix-proj">${MENU.map((p) => `<li><b>${esc(p.title)}</b> <span class="muted">${esc(p.cat)}, ${mins(p.mins)}</span><br><b>${p.id === 'art' ? 'from ' : ''}${inr(p.price)}</b> <span class="muted">${esc(p.note)}</span><br>${esc(p.blurb)}<br><button type="button" class="linkish" data-pick="${p.id}">Add to booking</button></li>`).join('')}</ul></section>
    <section><h3>Nail bar</h3><ul>${NAILS.map(([n, t, p]) => `<li>${esc(n)} <span class="muted">${esc(t)}</span> ${inr(p)}</li>`).join('')}</ul></section>
    <section><h3>Stylists</h3><ul>${TEAM.map((t) => `<li><b>${esc(t.n)}</b>, ${esc(t.r)} <span class="muted">${t.y} years. ${esc(t.note)}</span></li>`).join('')}</ul></section>
    <section class="wide"><h3>Bridal packages</h3><ul class="ix-proj">${PACKAGES.map((p) => `<li><b>${esc(p.name)}</b>, ${inr(p.price)} <span class="muted">${esc(p.unit)}</span><br>${p.items.map(esc).join(' / ')}</li>`).join('')}</ul></section>
    <section class="wide"><h3>Book</h3><p><a href="#book" data-close-index>Go to the booking form</a>. Call or WhatsApp ${esc(BRAND.phone)}.</p></section>`;
}

// =============== booking ===============
let toastT = 0;
function toast(html) {
  const t = $('.toast'); t.innerHTML = html; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
}
const bk = { who: 'Any', day: 0, time: null };
function days() {
  const out = [], d0 = new Date();
  const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let k = 0; out.length < 7 && k < 10; k++) {
    const d = new Date(d0); d.setDate(d0.getDate() + k);
    if (d.getDay() === 1) continue;
    out.push({ k, label: k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DN[d.getDay()], sub: `${d.getDate()} ${MN[d.getMonth()]}`, today: k === 0 });
  }
  return out;
}
function slotTaken(day, i) { return ((day * 7 + i * 3) % 5) === 0; }
function paintBooking() {
  const list = picked.map((id) => MENU.find((m) => m.id === id));
  $('#bkPicked').innerHTML = list.length ? list.map((m) => `<span class="pick">${esc(m.title)} <b>${m.id === 'art' ? 'from ' : ''}${inr(m.price)}</b><button type="button" data-unpick="${m.id}" aria-label="Remove ${esc(m.title)}">×</button></span>`).join('')
    : '<p class="bk-empty">Nothing picked yet. Add from the menu cards above, or here.</p>';
  $('#bkAdd').innerHTML = '<option value="">+ Add a service</option>' + MENU.filter((m) => !picked.includes(m.id)).map((m) => `<option value="${m.id}">${esc(m.title)}, ${inr(m.price)}</option>`).join('');
  const total = list.reduce((a, m) => a + m.price, 0), time = list.reduce((a, m) => a + m.mins, 0);
  const dd = days()[bk.day];
  $('#bkSum').innerHTML = list.length ? `<span>${list.length} service${list.length > 1 ? 's' : ''} · about ${mins(time)}</span><span>${dd ? dd.label + ', ' + dd.sub : ''}${bk.time ? ' at ' + bk.time : ''}</span><b>${inr(total)}</b>` : '';
  $$('[data-cart-n]').forEach((b) => (b.textContent = picked.length));
}
function setupBooking() {
  $('#bkWho').innerHTML = ['Any', ...TEAM.map((t) => t.n)].map((n) => `<button type="button" class="chip" data-who="${n}" aria-pressed="${n === bk.who}">${n === 'Any' ? 'First free' : esc(n)}</button>`).join('');
  const dd = days();
  $('#bkDay').innerHTML = dd.map((d, i) => `<button type="button" class="chip day" data-day="${i}" aria-pressed="${i === 0}"><b>${d.label}</b><small>${d.sub}</small></button>`).join('');
  const paintTimes = () => {
    const now = new Date(), h = now.getHours() + now.getMinutes() / 60;
    $('#bkTime').innerHTML = SLOTS.map((s, i) => {
      const [hh, mm] = s.split(':').map(Number);
      const past = dd[bk.day].today && hh + mm / 60 < h + 1;
      const off = past || slotTaken(bk.day, i);
      const lbl = `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'pm' : 'am'}`;
      return `<button type="button" class="chip" data-time="${lbl}" aria-pressed="${bk.time === lbl}"${off ? ' disabled' : ''}>${lbl}${off ? '<small>taken</small>' : ''}</button>`;
    }).join('');
  };
  paintTimes();
  const f = $('#booking');
  f.addEventListener('click', (e) => {
    const w = e.target.closest('[data-who]'), d = e.target.closest('[data-day]'), t = e.target.closest('[data-time]'), u = e.target.closest('[data-unpick]');
    if (w) { bk.who = w.dataset.who; $$('[data-who]').forEach((b) => b.setAttribute('aria-pressed', b === w)); }
    if (d) { bk.day = +d.dataset.day; bk.time = null; $$('[data-day]').forEach((b) => b.setAttribute('aria-pressed', b === d)); paintTimes(); }
    if (t && !t.disabled) { bk.time = t.dataset.time; $$('[data-time]').forEach((b) => b.setAttribute('aria-pressed', b === t)); }
    if (u) { picked = picked.filter((x) => x !== u.dataset.unpick); savePicked(); }
    paintBooking();
  });
  $('#bkAdd').addEventListener('change', (e) => { if (e.target.value) { picked.push(e.target.value); savePicked(); paintBooking(); } });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = [];
    if (!picked.length) err.push('pick at least one service');
    if (!bk.time) err.push('choose a time');
    const bad = $$('input[required]', f).filter((i) => !i.checkValidity());
    $$('input', f).forEach((i) => i.classList.toggle('bad', bad.includes(i)));
    if (bad.length) err.push('add your name and a 10-digit mobile (any sample number works)');
    if (err.length) { $('#bkErr').textContent = 'Almost there: ' + err.join(', ') + '.'; return; }
    $('#bkErr').textContent = '';
    const data = Object.fromEntries(new FormData(f));
    const list = picked.map((id) => MENU.find((m) => m.id === id));
    const d = days()[bk.day];
    const ref = 'SAAJ-' + String(Math.floor(1000 + Math.random() * 8999));
    f.hidden = true;
    const done = $('#bkDone');
    done.hidden = false;
    done.innerHTML = `<p class="mono">Demo booking ${ref}</p>
      <h3>See you ${esc(d.label === 'Today' || d.label === 'Tomorrow' ? d.label.toLowerCase() : ({ Sun: 'Sunday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' })[d.label])}, ${esc((data.name || 'friend').split(' ')[0])}.</h3>
      <ul>${list.map((m) => `<li><span>${esc(m.title)}</span><b>${inr(m.price)}</b></li>`).join('')}<li class="t"><span>${d.sub}, ${bk.time} · with ${bk.who === 'Any' ? 'the first free stylist' : esc(bk.who)}</span><b>${inr(list.reduce((a, m) => a + m.price, 0))}</b></li></ul>
      <p class="bk-fine">This is a demo site. Nothing was sent, no chair is held and no one will call. In a real booking you would get a WhatsApp confirmation here.</p>
      <button type="button" class="cta" id="bkAgain">Book something else</button>`;
    picked = []; savePicked(); paintBooking();
    done.focus({ preventScroll: true });
    const r = done.getBoundingClientRect(); snap(r.left + 40, r.top + 30);
    $('#bkAgain').addEventListener('click', () => { done.hidden = true; f.hidden = false; f.reset(); bk.time = null; paintTimes(); paintBooking(); });
  });
  document.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pick]');
    if (p) {
      const m = MENU.find((x) => x.id === p.dataset.pick);
      if (!picked.includes(m.id)) { picked.push(m.id); savePicked(); }
      paintBooking();
      toast(`<span><b>${esc(m.title)}</b> added to your booking</span><a href="#book">Book now</a>`);
      p.textContent = 'Added'; setTimeout(() => (p.textContent = 'Add to booking'), 1400);
    }
    const q = e.target.closest('[data-enquire]');
    if (q) {
      const name = q.dataset.enquire;
      if (!picked.includes('blow')) { picked.push('blow'); savePicked(); }
      paintBooking();
      bk.who = 'Roshni'; $$('[data-who]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.who === 'Roshni'));
      toast(`<span>We will start with a trial for <b>${esc(name)}</b>. Pick a day below.</span>`);
      const t = $('#book'); if (lenis) lenis.scrollTo(t, { duration: 1.2 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  });
  paintBooking();
}

// =============== nail shades ===============
const polish = { c: null, to: null };
function setPolish(hex, dur = .6) {
  if (!mat) return;
  const u = mat.userData.uniforms.uPolish.value;
  const to = new THREE.Color(hex);
  if (reduce || dur === 0) { u.copy(to); return; }
  const from = u.clone(), o = { t: 0 };
  gsap.to(o, { t: 1, duration: dur, ease: 'power2.inOut', overwrite: true, onUpdate: () => u.copy(from).lerp(to, o.t) });
}
let shadeIdx = 0;
function setupShades() {
  const paint = () => {
    $$('.sw').forEach((b, i) => b.setAttribute('aria-checked', i === shadeIdx));
    $('.n-picked').textContent = `On the hand: ${SHADES[shadeIdx].name}. Gel manicure ${inr(900)}.`;
  };
  $('.swatches').addEventListener('click', (e) => {
    const b = e.target.closest('[data-shade]'); if (!b) return;
    shadeIdx = +b.dataset.shade; paint(); setPolish(SHADES[shadeIdx].hex);
    if (!reduce && hand) {
      const tl = gsap.timeline();
      tl.to(P, { ...FINGER.open, i: .02, m: .02, duration: .25, ease: 'power2.out' }).to(P, { rz: STAGES.nails.o.rz + .18, duration: .25, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
    }
  });
  $('.swatches').addEventListener('keydown', (e) => {
    if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
    e.preventDefault(); shadeIdx = (shadeIdx + (/Right|Down/.test(e.key) ? 1 : -1) + SHADES.length) % SHADES.length;
    paint(); setPolish(SHADES[shadeIdx].hex); $$('.sw')[shadeIdx].focus();
  });
  paint();
}

// =============== index overlay ===============
function setupIndex() {
  const panel = $('#index-panel');
  let last = null;
  const open = (e) => { e && e.preventDefault(); last = document.activeElement; panel.hidden = false; document.body.style.overflow = 'hidden'; lenis && lenis.stop(); $('.ix-close').focus(); };
  const close = () => { panel.hidden = true; document.body.style.overflow = ''; lenis && lenis.start(); last && last.focus && last.focus(); };
  $$('[data-open-index]').forEach((b) => b.addEventListener('click', open));
  $$('[data-close-index]').forEach((b) => b.addEventListener('click', close));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) close();
    if ((e.key === 'i' || e.key === 'I') && panel.hidden && !/input|textarea/i.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey) open();
  });
}

let lenis = null;
renderContent();
setupIndex();
setupBooking();

// =============== three ===============
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance', premultipliedAlpha: true });
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const DPR = Math.min(devicePixelRatio || 1, isMobile() ? 1.75 : 2);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight, false);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 60);
camera.position.set(0, 0, 10);
const VIS_H = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(15));
let W = innerWidth, H = innerHeight, VIS_W = VIS_H * W / H;
const toWorld = (px, py) => [(px / W - 0.5) * VIS_W, (0.5 - py / H) * VIS_H];

const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(-3, 5, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xff7a96, 2.4); rim.position.set(4, -2, -5); scene.add(rim);

const rt = new THREE.WebGLRenderTarget(W * DPR, H * DPR, { type: THREE.HalfFloatType, samples: isMobile() ? 2 : 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(DPR);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), isMobile() ? 0.35 : 0.42, 0.5, 0.93);
// keep scene alpha: bloom adds light (rgb) only, so it glows over the page as premultiplied light
bloom.blendMaterial.blending = THREE.CustomBlending;
bloom.blendMaterial.blendSrc = THREE.OneFactor; bloom.blendMaterial.blendDst = THREE.OneFactor;
bloom.blendMaterial.blendSrcAlpha = THREE.ZeroFactor; bloom.blendMaterial.blendDstAlpha = THREE.OneFactor;
composer.addPass(bloom);
composer.addPass(new OutputPass());

// =============== pose state ===============
// finger curls 0 (straight) .. 1 (fist); splays; thumb fold t + abduction tA; hand orientation rx/ry/rz; scale multiplier sc
const P = { i: .1, m: .14, r: .18, p: .22, t: .15, tA: 0, iS: 0, mS: 0, rS: 0, pS: 0, rx: 0, ry: 0, rz: 0, sc: 1, hook: 0 };
const FINGER = {
  relaxed: { i: .1, m: .16, r: .22, p: .28, t: .12, tA: 0, iS: 0, mS: 0, rS: 0, pS: 0, hook: 0 },
  open: { i: 0, m: 0, r: 0, p: 0, t: 0, tA: 0, iS: -.06, mS: 0, rS: .06, pS: .16, hook: 0 },
  point: { i: 0, m: 1, r: 1, p: 1, t: .85, tA: .15, iS: 0, mS: 0, rS: 0, pS: 0, hook: 0 },
  call: { i: 1, m: 1, r: 1, p: 0, t: 0, tA: -.35, iS: 0, mS: 0, rS: 0, pS: .45, hook: 0 },
  deck: { i: .16, m: .22, r: .28, p: .34, t: .32, tA: .3, iS: .02, mS: 0, rS: 0, pS: .05, hook: 0 },
  walk: { i: .04, m: .04, r: 1, p: 1, t: 1, tA: .35, iS: .06, mS: -.06, rS: 0, pS: 0, hook: 0 },
};
const COUNT = (n) => ({ i: n >= 1 ? 0 : 1, m: n >= 2 ? 0 : 1, r: n >= 3 ? 0 : 1, p: n >= 4 ? 0 : 1, t: n >= 5 ? 0 : .95, tA: n >= 5 ? -.2 : .15, iS: n >= 2 ? -.08 : 0, mS: 0, rS: n >= 3 ? .06 : 0, pS: n >= 4 ? .18 : 0, hook: 0 });
const STAGES = {
  hero: { f: 'relaxed', o: { rx: .12, ry: -.42, rz: .14, sc: 1.3 }, follow: .45 },
  strengths: { f: 'count', o: { rx: .05, ry: -.2, rz: .04, sc: 1.12 }, follow: .12 },
  work: { f: 'deck', o: { rx: .15, ry: .05, rz: -.38, sc: .9 }, follow: .2 },
  nails: { f: 'open', o: { rx: .08, ry: Math.PI - .12, rz: .06, sc: 1.15 }, follow: .12 },
  writing: { f: 'point', o: { rx: .1, ry: 2.7, rz: 0, sc: .8 }, follow: 0 },
  path: { f: 'walk', o: { rx: .05, ry: 1.5, rz: Math.PI - .06, sc: .78 }, follow: .05 },
  contact: { f: 'call', o: { rx: .1, ry: -.35, rz: -.42, sc: .98 }, follow: .3 },
};
const POINT_O = { rx: .1, ry: -.75, rz: 0 };

// =============== the hand ===============
let hand = null, mat = null, group = null, deck = null, deckTex = null, deckS = 0;
function makeCoverTexture() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 430;
  const g = c.getContext('2d');
  g.fillStyle = '#141210'; g.fillRect(0, 0, 300, 430);
  g.save(); g.translate(150, 215);
  for (let k = 0; k < 36; k++) { g.rotate(Math.PI * 2 / 36); g.fillStyle = k % 2 ? 'rgba(242,111,143,.85)' : 'rgba(240,235,226,.08)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-6, -260); g.lineTo(6, -260); g.fill(); }
  g.fillStyle = '#141210'; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#f26f8f'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f0ebe2'; g.font = '800 54px Syne, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S', 0, 4);
  g.restore();
  g.strokeStyle = '#141210'; g.lineWidth = 34; g.strokeRect(0, 0, 300, 430);
  g.strokeStyle = 'rgba(240,235,226,.45)'; g.lineWidth = 2; g.strokeRect(20, 20, 260, 390);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let tipLocal = [-0.37, 1.88];

function initHand() {
  const env = makeEnv(renderer);
  const built = buildHand({ quality: isMobile() ? 0 : 1 });
  mat = makeHandMaterial(env, 0xf26f8f);
  const mesh = new THREE.SkinnedMesh(built.geo, mat);
  mesh.add(built.root);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(built.bones));
  mesh.frustumCulled = false;
  group = new THREE.Group();
  group.add(mesh);
  scene.add(group);
  hand = built;
  hand.mesh = mesh;
  // a deck of cards that lives in the palm during the Work section
  deckTex = makeCoverTexture();
  const side = new THREE.MeshStandardMaterial({ color: 0x6d675f, roughness: .6, metalness: 0 });
  const face = new THREE.MeshStandardMaterial({ map: deckTex, roughness: .38, metalness: .1, envMap: mat.envMap, envMapIntensity: .6 });
  const geo = new RoundedBoxGeometry(0.6, 0.86, 0.016, 2, 0.006);
  deck = new THREE.Group();
  for (let k = 0; k < 7; k++) {
    const c = new THREE.Mesh(geo, [side, side, side, side, face, face]);
    c.position.set((Math.random() - .5) * .02, (Math.random() - .5) * .02, k * 0.019);
    c.rotation.z = (Math.random() - .5) * .06;
    deck.add(c);
  }
  deck.position.set(-0.05, 0.66, 0.19);
  deck.rotation.z = 0.12;
  deck.scale.setScalar(0.001); deck.visible = false;
  hand.bones[0].add(deck);
  const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  hand.set = (bi, ax, az = 0) => {
    const b = hand.bones[bi];
    b.quaternion.copy(b.userData.rest).multiply(qa.setFromAxisAngle(X, ax)).multiply(qb.setFromAxisAngle(Z, az));
  };
}

const noise = (t, s) => Math.sin(t * 0.9 + s * 1.7) * 0.6 + Math.sin(t * 2.13 + s * 4.1) * 0.3 + Math.sin(t * 0.37 + s) * 0.4;
const extra = { i: 0, m: 0, r: 0, p: 0, t: 0 };
const WALK = { w: 0, ph: 0 };
function applyPose(time, amp) {
  const keys = ['i', 'm', 'r', 'p'];
  for (let k = 0; k < 4; k++) {
    const f = keys[k], ch = hand.chains[k];
    const c = clamp(P[f] + extra[f] + amp * 0.05 * noise(time, k), -0.15, 1.08);
    const lagN = amp * 0.05 * noise(time - 0.25, k + 0.5);
    const hook = P.hook;
    let a1 = c * 1.5 - hook * .4, a2 = (c + lagN) * 1.72 + hook * .9, a3 = (c + lagN * 1.4) * 1.05 + hook * .5;
    if (WALK.w > .001 && k < 2) {
      // legs: hip swings at the knuckle, knee bends on the swing-through
      const ph = WALK.ph + k * Math.PI;
      const w1 = Math.sin(ph) * .55, w2 = Math.max(0, Math.cos(ph)) * .9, w3 = w2 * .35;
      a1 += (w1 - a1) * WALK.w; a2 += (w2 - a2) * WALK.w; a3 += (w3 - a3) * WALK.w;
    }
    hand.set(ch.bones[1], a1, P[f + 'S']);
    hand.set(ch.bones[2], a2);
    hand.set(ch.bones[3], a3);
    hand.set(ch.bones[0], c * 0.06 * (k - 1.5) * 0.5);
  }
  const t = clamp(P.t + extra.t + amp * 0.04 * noise(time, 7), -0.2, 1.1);
  const tc = hand.chains[4];
  hand.set(tc.bones[1], t * 0.55 + P.tA * .2, -P.tA + t * 0.35);
  hand.set(tc.bones[2], t * 0.75);
  hand.set(tc.bones[3], t * 0.85);
}

// =============== stage / interaction state ===============
const st = {
  stage: null, stageEl: null, pointEl: null, pointUntil: 0, hoverEl: null, cursor: null, touching: false,
  pos: new THREE.Vector2(0, 0), vel: new THREE.Vector2(), aim: 0, pitch: 0, count: 1, lastWave: -10, booted: false,
};
let poseMode = '';
function tweenTo(obj, dur = .7, ease = 'power3.inOut') {
  if (reduce) dur = Math.min(dur, .25);
  return gsap.to(P, { ...obj, duration: dur, ease, overwrite: 'auto' });
}
function fingerPose(name) {
  if (name === 'count') return COUNT(st.count);
  return FINGER[name];
}
function settle(dur = .8) {
  const S = STAGES[st.stage] || STAGES.hero;
  poseMode = 'stage';
  tweenTo({ ...fingerPose(S.f), ...S.o }, dur);
}
function pointMode() {
  if (poseMode === 'point') return;
  poseMode = 'point';
  tweenTo({ ...FINGER.point, ...POINT_O, sc: .95 }, .55, 'power3.out');
}

function wave() {
  if (reduce) return;
  st.lastWave = performance.now();
  const base = STAGES.hero.o.rz;
  const tl = gsap.timeline();
  tl.to(P, { ...FINGER.open, ry: -.2, duration: .45, ease: 'power2.out' }, 0);
  const amps = [.5, -.18, .46, -.14, .36, -.08];
  amps.forEach((a, k) => tl.to(P, { rz: a, duration: .26, ease: 'sine.inOut' }, .2 + k * .26));
  tl.to(P, { i: .05, m: .03, duration: .18, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .25);
  tl.to(P, { rz: base, ...FINGER.relaxed, ry: STAGES.hero.o.ry, duration: .9, ease: 'power2.inOut' }, '+=0.05');
}
function flick() {
  if (reduce || poseMode === 'point' || st.stage !== 'work') return;
  const tl = gsap.timeline();
  tl.to(P, { t: .05, i: .2, rz: STAGES.work.o.rz + .22, duration: .12, ease: 'power2.out' })
    .to(P, { t: FINGER.deck.t, i: FINGER.deck.i, rz: STAGES.work.o.rz, duration: .35, ease: 'power3.inOut' });
}
function snap(px, py) {
  if (reduce) return;
  const back = poseMode === 'point' ? { ...FINGER.point } : { ...fingerPose((STAGES[st.stage] || STAGES.hero).f) };
  const tl = gsap.timeline();
  tl.to(P, { m: .25, t: .55, i: .55, r: .6, p: .6, tA: .4, duration: .18, ease: 'power2.out', overwrite: 'auto' })
    .to(P, { m: 1.02, t: -.05, i: .4, duration: .09, ease: 'power4.in' })
    .add(() => ring(px, py))
    .to(P, { ...back, duration: .6, ease: 'power3.out' }, '+=.15');
}
function ring(px, py) {
  const fx = $('.snap-fx');
  for (let k = 0; k < 2; k++) {
    const r = document.createElement('i'); fx.appendChild(r);
    gsap.set(fx, { x: px, y: py });
    gsap.fromTo(r, { scale: .2, opacity: .9 }, { scale: 1.4 + k * .8, opacity: 0, duration: .7 + k * .2, delay: k * .06, ease: 'power2.out', onComplete: () => r.remove() });
  }
}

// =============== geometry helpers ===============
const tmpV = new THREE.Vector3();
function tipScreen(chain = 0) {
  if (!hand) return [W * .7, H * .5];
  const ch = hand.chains[chain], b = hand.bones[ch.bones[3]];
  const j = ch.dg.joints;
  const len = j[3].distanceTo(j[2]);
  tmpV.set(0, len, 0).applyMatrix4(b.matrixWorld).project(camera);
  return [(tmpV.x * .5 + .5) * W, (.5 - tmpV.y * .5) * H];
}
function deckScreen() {
  if (!deck || deckS < .3) return tipScreen(0);
  deck.children[deck.children.length - 1].getWorldPosition(tmpV).project(camera);
  return [(tmpV.x * .5 + .5) * W, (.5 - tmpV.y * .5) * H];
}
function stageAnchor(el) {
  const peek = el.dataset.m === 'peek' && isMobile();
  if (peek) return [W * .84, H * .93];
  if (el.dataset.stage === 'path' && !isMobile()) {
    const t = $('.tl').getBoundingClientRect();
    return [t.left - 14, H * .42];
  }
  const r = el.getBoundingClientRect();
  if (!r.width) return [W * .78, H * .55];
  return [r.left + r.width / 2, clamp(r.top + r.height / 2, H * (isMobile() ? .3 : .22), H * .7)];
}
function nearestPoint(el, ax, ay) {
  const r = el.getBoundingClientRect();
  const x = clamp(ax, r.left + 8, r.right - 8), y = clamp(ay, r.top + 6, r.bottom - 6);
  return [x, y, r];
}

// =============== section tracking ===============
const stageEls = $$('[data-stage]');
const sections = stageEls.map((el) => el.closest('section'));
const navLinks = $$('.nav nav a');
function pickStage() {
  const mid = H * .5;
  let best = 0;
  sections.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) best = k; });
  if (sections[sections.length - 1].getBoundingClientRect().top < H * .45) best = sections.length - 1;
  return best;
}
function onStageChange(name, el) {
  st.stage = name; st.stageEl = el;
  navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + el.closest('section').id));
  if (!st.booted) return;
  const head = el.closest('section').querySelector('h2, h1');
  if (!reduce && !isMobile() && head && name !== 'hero' && !st.hoverEl) { st.pointEl = head; st.pointUntil = performance.now() + 1100; }
  else settle();
  if (name === 'hero' && performance.now() - st.lastWave > 9000) setTimeout(wave, 250);
  if (name === 'nails') setPolish(SHADES[shadeIdx].hex);
  else if (name === 'strengths') setPolish(SERVICES[st.count - 1].shade, .4);
  else if (name === 'path') setPolish('#b8222c');
  else if (name === 'hero') setPolish('#e8507a');
}

// strengths progress -> count on fingers
const sSec = $('#services'), sItems = () => $$('.s-list li'), sBig = $('.s-big');
function updateCount() {
  const r = sSec.getBoundingClientRect();
  const prog = clamp(-r.top / (r.height - H), 0, .9999);
  const n = Math.floor(prog * 5) + 1;
  if (n !== st.count) {
    st.count = n;
    sItems().forEach((li, k) => li.classList.toggle('on', k === n - 1));
    sBig.textContent = n;
    const sv = SERVICES[n - 1];
    $('.s-shade').innerHTML = `<i style="background:${sv.shade}"></i>${esc(sv.shadeName)} on the nails`;
    if (st.stage === 'strengths') setPolish(sv.shade, .5);
    if (!reduce) gsap.fromTo(sBig, { scale: .86, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)' });
    if (st.stage === 'strengths' && poseMode === 'stage') {
      tweenTo({ ...COUNT(n) }, .45, 'back.out(1.6)');
      if (!reduce) gsap.fromTo(P, { rx: .25 }, { rx: STAGES.strengths.o.rx, duration: .5, ease: 'power2.out' });
    }
  }
}
// timeline items
const tlItems = () => $$('.tl li');

// =============== input ===============
addEventListener('pointermove', (e) => { st.cursor = [e.clientX, e.clientY]; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { if (!coarse) st.cursor = null; });
addEventListener('touchstart', (e) => { st.touching = true; const t = e.touches[0]; st.cursor = [t.clientX, t.clientY]; }, { passive: true });
addEventListener('touchmove', (e) => { const t = e.touches[0]; st.cursor = [t.clientX, t.clientY]; }, { passive: true });
addEventListener('touchend', () => { st.touching = false; setTimeout(() => { if (!st.touching) st.cursor = null; }, 900); }, { passive: true });

function bindPointTargets() {
  $$('[data-point]').forEach((el) => {
    const on = () => { st.hoverEl = el; };
    const off = () => { if (st.hoverEl === el) st.hoverEl = null; };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
    el.addEventListener('pointerleave', off);
    el.addEventListener('focusin', on);
    el.addEventListener('focusout', off);
  });
}
bindPointTargets();
setupShades();

// cards: flip on click, the hand snaps
function setupCards() {
  $$('.card').forEach((card) => {
    const inner = $('.card-inner', card), front = $('.front', card), back = $('.back', card);
    let flipped = false;
    const flip = (to) => {
      flipped = to;
      card.classList.remove('dealing');
      front.toggleAttribute('inert', flipped); back.toggleAttribute('inert', !flipped);
      gsap.to(inner, { rotationY: flipped ? 180 : 0, duration: reduce ? .01 : .85, ease: 'power3.inOut' });
      if (!reduce) gsap.fromTo(card, { y: 0 }, { y: -14, duration: .42, yoyo: true, repeat: 1, ease: 'power2.out' });
      const r = card.getBoundingClientRect();
      snap(r.left + r.width / 2, r.top + r.height / 2);
      setTimeout(() => (flipped ? $('.c-turn:last-child', back) : front).focus({ preventScroll: true }), 450);
    };
    front.addEventListener('click', () => flip(true));
    $('.c-turn:last-child', back).addEventListener('click', () => flip(false));
    back.addEventListener('click', (e) => { if (!e.target.closest('a, button')) flip(false); });
  });
}
setupCards();

function setupDeal() {
  if (reduce) return;
  ScrollTrigger.batch('.card.undealt', {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => batch.forEach((card, k) => setTimeout(() => deal(card), k * 170)),
  });
}
function deal(card) {
  const inner = $('.card-inner', card);
  const [ox, oy] = hand ? deckScreen() : [W * .2, H * .6];
  if (deck && deckS > .5) {
    const top = deck.children[deck.children.length - 1];
    gsap.fromTo(top.position, { y: 0 }, { y: .7, duration: .22, ease: 'power2.in', onComplete: () => gsap.to(top.position, { y: 0, duration: .25, ease: 'power2.out' }) });
  }
  const r = card.getBoundingClientRect();
  if (r.bottom < 0 || r.top > H) { card.classList.remove('undealt'); return; }
  const dx = ox - (r.left + r.width / 2), dy = oy - (r.top + r.height / 2);
  card.classList.remove('undealt'); card.classList.add('dealing');
  flick();
  const spin = (Math.random() - .5) * 50;
  gsap.fromTo(card, { x: dx, y: dy, rotation: spin - 30, scale: .28, zIndex: 3 },
    { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.0, ease: 'expo.out', onComplete: () => gsap.set(card, { clearProps: 'zIndex' }) });
  gsap.fromTo(inner, { rotationY: -180, rotationX: 22 }, {
    rotationY: 0, rotationX: 0, duration: 1.05, ease: 'power3.inOut',
    onComplete: () => card.classList.remove('dealing'),
  });
}

// =============== resize ===============
function resize() {
  W = innerWidth; H = innerHeight; VIS_W = VIS_H * W / H;
  camera.aspect = W / H; camera.updateProjectionMatrix();
  renderer.setSize(W, H, false);
  composer.setSize(W, H);
  bloom.resolution.set(W, H);
}
addEventListener('resize', resize);

// =============== frame loop ===============
const clock = new THREE.Clock();
let activeIdx = -1;
const qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), qx = new THREE.Quaternion();
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const wrapPI = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let lastHx = 0, lastHy = 0;

function baseScale() {
  return Math.min(0.5 * VIS_H / 2.7, 0.6 * VIS_W / 2.7);
}

function frame() {
  requestAnimationFrame(frame);
  if (document.hidden || !hand) return;
  const dt = Math.min(clock.getDelta(), 1 / 20);
  const time = clock.elapsedTime;
  const now = performance.now();

  const idx = pickStage();
  if (idx !== activeIdx) { activeIdx = idx; onStageChange(stageEls[idx].dataset.stage, stageEls[idx]); }
  updateCount();

  const S = STAGES[st.stage];
  const [ax, ay] = stageAnchor(st.stageEl);
  WALK.w += ((st.stage === 'path' && poseMode === 'stage' ? 1 : 0) - WALK.w) * (1 - Math.exp(-dt * 6));
  const scale = baseScale() * P.sc * (isMobile() && st.stageEl.dataset.m === 'peek' ? .62 : 1);

  // who are we pointing at?
  let target = null;
  if (st.hoverEl && st.hoverEl.isConnected) target = st.hoverEl;
  else if (st.pointEl && now < st.pointUntil) target = st.pointEl;
  else if (st.pointEl) { st.pointEl = null; }
  if (!target && st.stage === 'writing' && !isMobile()) {
    // reads along: point at the entry nearest the stage height
    let best = null, bd = 1e9;
    $$('.wr-item').forEach((el) => { const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - ay); if (d < bd) { bd = d; best = el; } });
    target = best;
  }
  $$('.wr-item.on').forEach((el) => el !== target && el.classList.remove('on'));
  if (target && target.classList.contains('wr-item')) target.classList.add('on');

  let tx, ty, aimT;
  if (target) {
    pointMode();
    let [px, py, tr] = nearestPoint(target, ax, ay);
    if (target.closest('.card')) { px = tr.left + tr.width * .5; py = tr.top + tr.height * .42; }
    const [wx, wy] = toWorld(px, py);
    const [hx, hy] = toWorld(ax, ay);
    let dx = wx - hx, dy = wy - hy;
    const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const cx = tipLocal[0] * Math.cos(P.ry), cy = tipLocal[1] * Math.cos(P.rx);
    const reach = Math.hypot(cx, cy) * scale;
    // aim from the stage when the target is close; travel only as far as needed to reach it
    const aimOnly = !isMobile() && target.closest('.card');
    const near = reach * 1.15;
    const travel = aimOnly ? 0 : Math.max(0, len - near);
    const c0 = 0.3 * scale;
    tx = hx + dx * travel - dx * c0; ty = hy + dy * travel - dy * c0;
    aimT = Math.atan2(dy, dx) - Math.PI / 2 - Math.atan2(-cx, cy) - P.rz;
  } else {
    if (poseMode !== 'stage') settle(.7);
    const [hx, hy] = toWorld(ax, ay);
    // visual centre of the hand sits on the anchor
    const c = 0.85 * scale;
    const rzc = P.rz + st.aim;
    tx = hx + Math.sin(rzc) * c; ty = hy - Math.cos(rzc) * c;
    let fol = reduce ? 0 : S.follow;
    if (coarse && !st.touching && !st.cursor) fol = 0;
    if (st.cursor && fol > 0) {
      const [cx, cy] = toWorld(st.cursor[0], st.cursor[1]);
      let ox = (cx - hx) * fol, oy = (cy - hy) * fol;
      const lim = 1.6 * scale, l = Math.hypot(ox, oy);
      if (l > lim) { ox *= lim / l; oy *= lim / l; }
      tx += ox; ty += oy;
      aimT = clamp(-(cx - hx) * 0.07, -.3, .3);
      st.pitch += (clamp((cy - hy) * -0.05, -.25, .25) - st.pitch) * (1 - Math.exp(-dt * 4));
    } else aimT = 0;
    if (st.stage === 'path' && poseMode === 'stage') {
      // two fingers walk down the timeline as you scroll
      const ph = scrollY * 0.014;
      WALK.ph = ph;
      ty += Math.abs(Math.cos(ph)) * .05 * scale;
      const items = tlItems(); let on = -1;
      items.forEach((li, k) => { if (li.getBoundingClientRect().top < H * .62) on = k; });
      items.forEach((li, k) => li.classList.toggle('on', k === on));
    }
    if (st.stage === 'contact' && poseMode === 'stage' && !reduce) {
      // ringing: little rocking bursts
      const ringPh = time % 2.6;
      aimT += ringPh < .7 ? Math.sin(ringPh * 34) * .07 * Math.sin(ringPh / .7 * Math.PI) : 0;
    }
    if (!reduce) { ty += Math.sin(time * 1.1) * .035; tx += Math.sin(time * .7) * .02; }
  }
  if (!target) st.pitch *= 1 - Math.min(1, dt * 2);

  // springs
  const k = reduce ? 9 : target ? 7 : 5.2;
  const prevX = st.pos.x, prevY = st.pos.y;
  if (!st.booted) { st.pos.set(tx, ty); }
  st.pos.x += (tx - st.pos.x) * (1 - Math.exp(-dt * k));
  st.pos.y += (ty - st.pos.y) * (1 - Math.exp(-dt * k));
  const vx = (st.pos.x - prevX) / Math.max(dt, 1e-3), vy = (st.pos.y - prevY) / Math.max(dt, 1e-3);
  st.vel.x += (vx - st.vel.x) * .2; st.vel.y += (vy - st.vel.y) * .2;
  st.aim += wrapPI(aimT - st.aim) * (1 - Math.exp(-dt * (target ? 9 : 4)));

  // secondary motion: drag leans the wrist, fingers trail
  const drag = reduce ? 0 : 1;
  const lean = clamp(st.vel.x * .045, -.35, .35) * drag;
  const trail = clamp(-st.vel.y * .035, -.12, .12) * drag;
  extra.i = trail; extra.m = trail * 1.1; extra.r = trail * 1.2; extra.p = trail * 1.3; extra.t = trail * .5;

  group.position.set(st.pos.x, st.pos.y, 0);
  group.scale.setScalar(scale);
  qz.setFromAxisAngle(AZ, P.rz + st.aim + lean);
  qy.setFromAxisAngle(AY, P.ry + (reduce ? 0 : Math.sin(time * .6) * .06));
  qx.setFromAxisAngle(AX, P.rx + st.pitch + clamp(st.vel.y * .03, -.2, .2) * drag);
  group.quaternion.copy(qz).multiply(qy).multiply(qx);
  applyPose(time, reduce ? 0 : 1);

  mat.userData.uniforms.uTime.value = time;
  const deckT = st.stage === 'work' && poseMode === 'stage' ? 1 : 0;
  deckS += (deckT - deckS) * (1 - Math.exp(-dt * 7));
  deck.visible = deckS > .01; deck.scale.setScalar(Math.max(deckS, .001));
  composer.render();

  // move the page's spotlight with the hand
  const sx = (st.pos.x / VIS_W + .5) * W, sy = (.5 - (st.pos.y + 0.9 * scale) / VIS_H) * H;
  if (Math.abs(sx - lastHx) > 2 || Math.abs(sy - lastHy) > 2) {
    lastHx = sx; lastHy = sy;
    document.body.style.setProperty('--hx', sx.toFixed(0) + 'px');
    document.body.style.setProperty('--hy', sy.toFixed(0) + 'px');
  }
  if (!st.booted) st.booted = true;
}

// =============== boot ===============
function boot() {
  const num = $('.loader-num');
  let n = 0;
  const tick = setInterval(() => { n = Math.min(n + 7, 92); num.textContent = String(n).padStart(2, '0'); }, 40);
  requestAnimationFrame(() => setTimeout(() => {
    try {
      initHand();
    } catch (err) {
      console.warn('hand failed', err);
      $$('.card.undealt').forEach((c) => c.classList.remove('undealt'));
    }
    clearInterval(tick);
    num.textContent = '100';
    if (!reduce && !coarse) {
      lenis = new Lenis({ lerp: .1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    if (document.fonts) document.fonts.load('800 54px Syne').then(() => { if (deckTex) { const t = makeCoverTexture(); deckTex.image = t.image; deckTex.needsUpdate = true; } });
    $$('.nav a[href^="#"], .brand').forEach((a) => a.addEventListener('click', (e) => {
      const t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: 0, duration: 1.4 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }));
    setupDeal();
    setPolish('#e8507a', 0);
    setTimeout(() => {
      document.body.classList.remove('is-loading');
      if (hand) {
        Object.assign(P, FINGER.fist, { rz: .2, sc: .6, ry: -1.2 });
        requestAnimationFrame(frame);
        if (!reduce) {
          gsap.to(P, { sc: STAGES.hero.o.sc, ry: STAGES.hero.o.ry, duration: 1.3, ease: 'expo.out' });
          gsap.to(P, { ...FINGER.open, duration: .9, ease: 'back.out(1.4)', delay: .25, onComplete: () => { if (st.stage === 'hero') wave(); else settle(); } });
        } else settle(.01);
      }
      if (!reduce) {
        gsap.from('.hero-name span', { yPercent: 40, opacity: 0, duration: 1.2, stagger: .12, ease: 'expo.out' });
        gsap.from('.hero-bottom > *, .hero-top', { y: 24, opacity: 0, duration: 1, stagger: .08, delay: .3, ease: 'power3.out' });
      }
    }, 120);
  }, 30));
}
boot();

// debug hook for capture scripts
window.__hand = { P, st, tweenTo, wave, snap, FINGER, COUNT, get lenis() { return lenis; } };
