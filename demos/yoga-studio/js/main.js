// Halka Studio: page content, timetable, booking, and the marble statue that takes each class's pose.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { loadFigureGeometry, figureMaterial } from './figure.js';
import { makeSky, makeShafts, makeHalo, makeDust } from './scene.js';
import { CLASSES, TEACHERS, TIMETABLE, DAYS, PLANS, FAQ } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const MOBILE = matchMedia('(max-width: 760px)').matches || (matchMedia('(pointer: coarse)').matches && innerWidth < 900);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CL = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
const TE = Object.fromEntries(TEACHERS.map((t) => [t.id, t]));
const DSHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtT = (m) => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
const mins = (c, note) => (note && /(\d+) min/.test(note) ? +note.match(/(\d+) min/)[1] : c.mins);
// a stable "mats left" per slot so the page reads the same on every visit
const matsLeft = (i) => [4, 7, 2, 9, 0, 5, 3, 8, 6, 1, 10, 4, 7, 2, 5, 0, 6, 3, 9, 4, 8, 2, 5, 7, 1, 6, 3, 0, 8, 5, 4, 9, 2, 6][i % 34];
const todayIdx = () => (new Date().getDay() + 6) % 7;

// ---------------------------------------------------------------- content
const HEAT = (n) => `<span class="heat" aria-label="Intensity ${n} of 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
function renderSteps() {
  $('#steps').innerHTML = CLASSES.map((c, i) => `
    <article class="step" data-pose="${c.pose}" data-class="${c.id}" style="--c:${c.color}" aria-labelledby="st-${c.id}">
      <div class="step-card glass">
        <p class="st-num"><span>0${i + 1}</span><span class="pose-name">${esc(c.poseName)}</span></p>
        <h3 id="st-${c.id}">${esc(c.name)}</h3>
        <p class="st-line">${esc(c.line)}</p>
        <p class="st-body">${esc(c.body)}</p>
        <dl class="st-meta">
          <div><dt>Level</dt><dd>${esc(c.level)}</dd></div>
          <div><dt>Length</dt><dd>${c.mins} min</dd></div>
          <div><dt>Intensity</dt><dd>${HEAT(c.heat)}</dd></div>
        </dl>
        <p class="st-good"><span>Good for</span>${c.good.map((g) => `<em>${esc(g)}</em>`).join('')}</p>
        <div class="st-cta">
          <button type="button" class="pill" data-times="${c.id}">See times</button>
          <button type="button" class="linkish" data-trial="${c.id}">Try it free <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </article>`).join('');
}

let ttFilter = 'all', ttDay = todayIdx();
function renderFilters() {
  $('#filters').innerHTML = `<button type="button" data-f="all" aria-pressed="true">All</button>` +
    CLASSES.map((c) => `<button type="button" data-f="${c.id}" aria-pressed="false" style="--c:${c.color}"><i></i>${esc(c.short)}</button>`).join('');
  $('#filters').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) setFilter(b.dataset.f); });
}
function setFilter(f) {
  ttFilter = f;
  $$('#filters [data-f]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f));
  renderTT();
}
function renderTT() {
  const td = todayIdx();
  const nowM = new Date().getHours() * 60 + new Date().getMinutes();
  const tabs = `<div class="tt-tabs" role="tablist" aria-label="Day">${DSHORT.map((d, i) => `<button type="button" role="tab" data-day="${i}" aria-selected="${i === ttDay}">${d}${i === td ? '<small>Today</small>' : ''}</button>`).join('')}</div>`;
  const cols = DAYS.map((d, di) => {
    const slots = TIMETABLE.map((s, i) => [s, i]).filter(([s]) => s[0] === di);
    return `<div class="tt-col${di === td ? ' today' : ''}${di === ttDay ? ' cur' : ''}" role="group" aria-label="${d}">
      <h3>${d.slice(0, 3)}${di === td ? '<small>Today</small>' : ''}</h3>
      ${slots.map(([s, i]) => {
        const c = CL[s[2]], t = TE[s[3]], left = matsLeft(i), past = di === td && s[1] < nowM;
        const dim = ttFilter !== 'all' && ttFilter !== c.id;
        return `<button type="button" class="slot${dim ? ' dim' : ''}${past ? ' past' : ''}" data-slot="${i}" style="--c:${c.color}" ${dim ? 'tabindex="-1"' : ''}
          aria-label="${d} ${fmtT(s[1])}, ${c.name} with ${t.name}, ${s[4]} Room, ${left ? left + ' mats left' : 'waitlist'}">
          <span class="s-time">${fmtT(s[1])}<small>${mins(c, s[5])} min</small></span>
          <span class="s-name">${esc(c.name)}</span>
          <span class="s-who">${esc(t.name)} · ${esc(s[4])} Room</span>
          ${s[5] && !/min/.test(s[5]) ? `<span class="s-tag">${esc(s[5])}</span>` : ''}
          <span class="s-left${left ? '' : ' full'}">${past ? 'Done for today' : left ? `${left} mat${left === 1 ? '' : 's'} left` : 'Waitlist'}</span>
        </button>`;
      }).join('')}
    </div>`;
  }).join('');
  $('#tt').innerHTML = tabs + `<div class="tt-grid">${cols}</div>`;
}
function bindTT() {
  $('#tt').addEventListener('click', (e) => {
    const d = e.target.closest('[data-day]');
    if (d) { ttDay = +d.dataset.day; renderTT(); $(`#tt [data-day="${ttDay}"]`).focus(); return; }
    const s = e.target.closest('[data-slot]');
    if (s) pickSlot(+s.dataset.slot);
  });
}

let bill = 'm';
function renderPlans() {
  const v = (x) => (typeof x === 'object' ? x[bill] : x);
  $('#plans').innerHTML = PLANS.map((p) => `
    <article class="plan glass${p.featured ? ' featured' : ''}">
      ${p.featured ? '<span class="flag">Most chosen</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <p class="price"><b>${p.price[bill] ? inr(p.price[bill]) : 'Free'}</b><span>${esc(v(p.unit))}</span></p>
      <p class="pnote">${esc(v(p.note))}</p>
      <ul>${p.perks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="pill${p.featured || p.id === 'trial' ? ' pill-solid' : ''} wide" href="#book" data-plan="${p.id}">${esc(p.cta)}</a>
    </article>`).join('');
}
function bindPlans() {
  $$('.switch [data-bill]').forEach((b) => b.addEventListener('click', () => {
    bill = b.dataset.bill; $$('.switch [data-bill]').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderPlans();
  }));
  $('#plans').addEventListener('click', (e) => {
    const a = e.target.closest('[data-plan]');
    if (a && a.dataset.plan !== 'trial') {
      const p = PLANS.find((x) => x.id === a.dataset.plan);
      $('#bookForm').dataset.plan = p.name;
      $('#bookErr').textContent = '';
      planHint(p.name);
    }
  });
}
function planHint(name) {
  let h = $('#planHint');
  if (!h) { h = document.createElement('p'); h.id = 'planHint'; h.className = 'plan-hint'; $('#bookForm .demo-note').after(h); }
  h.innerHTML = `Interested in <b>${esc(name)}</b>. Start with the free class; you can sign up at the desk after, with no joining fee.`;
}

function avatar(t) {
  // abstract arch portrait: no faces, just the teacher's colours and initial
  return `<svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="av-${t.id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${t.hue[0]}"/><stop offset="1" stop-color="${t.hue[1]}"/></linearGradient></defs>
    <path d="M10 150V60a50 50 0 0 1 100 0v90Z" fill="url(#av-${t.id})"/>
    <circle cx="60" cy="58" r="16" fill="rgba(255,255,255,.28)"/>
    <path d="M28 150c4-30 18-48 32-48s28 18 32 48" fill="rgba(255,255,255,.18)"/>
    <text x="60" y="140" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-style="italic" font-size="30" fill="rgba(26,22,54,.75)">${t.name[0]}</text></svg>`;
}
function renderTeachers() {
  $('#teacherList').innerHTML = TEACHERS.map((t) => `
    <article class="teacher glass">
      <div class="av">${avatar(t)}</div>
      <div class="t-body">
        <h3>${esc(t.name)}</h3>
        <p class="t-role">${esc(t.role)} · ${t.years} years teaching</p>
        <p>${esc(t.bio)}</p>
        <p class="t-classes">${t.teaches.map((id) => `<span style="--c:${CL[id].color}"><i></i>${esc(CL[id].short)}</span>`).join('')}</p>
      </div>
    </article>`).join('');
}
function renderFAQ() {
  $('#faqList').innerHTML = FAQ.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
}

// ---------------------------------------------------------------- booking
function upcoming() {
  // the next 7 days of classes from now, in order
  const now = new Date(), out = [];
  const nowM = now.getHours() * 60 + now.getMinutes();
  for (let k = 0; k < 7; k++) {
    const d = new Date(now); d.setDate(now.getDate() + k);
    const di = (d.getDay() + 6) % 7;
    TIMETABLE.forEach((s, i) => {
      if (s[0] !== di || (k === 0 && s[1] <= nowM + 30)) return;
      out.push({ i, s, date: d, k, key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}|${i}` });
    });
  }
  return out.sort((a, b) => a.k - b.k || a.s[1] - b.s[1]);
}
const dayLabel = (u) => (u.k === 0 ? 'Today' : u.k === 1 ? 'Tomorrow' : DSHORT[(u.date.getDay() + 6) % 7]) + ` ${u.date.getDate()} ${MON[u.date.getMonth()]}`;
let UP = [];
function renderSlotSelect() {
  UP = upcoming();
  $('#slotSel').innerHTML = `<option value="">Choose a class</option>` + [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const list = UP.filter((u) => u.k === k);
    if (!list.length) return '';
    return `<optgroup label="${esc(dayLabel(list[0]))}">${list.map((u) => { const c = CL[u.s[2]], left = matsLeft(u.i);
      return `<option value="${u.key}"${left ? '' : ' disabled'}>${fmtT(u.s[1])} · ${esc(c.name)} with ${esc(TE[u.s[3]].name)}${left ? '' : ' (waitlist)'}</option>`; }).join('')}</optgroup>`;
  }).join('');
  const n = UP.find((u) => matsLeft(u.i));
  if (n) $('#nowLine span:last-child').textContent = `Next class: ${CL[n.s[2]].name} with ${TE[n.s[3]].name}, ${dayLabel(n).replace(/ \d+ \w+$/, '').toLowerCase()} at ${fmtT(n.s[1])}. ${matsLeft(n.i)} mats left.`;
}
function goBook() {
  const el = $('#book');
  el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
}
function pickSlot(i) {
  const u = UP.find((x) => x.i === i && matsLeft(i));
  if (u) { $('#slotSel').value = u.key; flash($('#slotSel')); }
  else { $('#slotSel').value = ''; $('#bookErr').textContent = 'That class is full this week. Here are the others with mats free.'; }
  showForm(); goBook();
}
function pickClass(id) {
  const u = UP.find((x) => x.s[2] === id && matsLeft(x.i));
  if (u) { $('#slotSel').value = u.key; flash($('#slotSel')); }
  showForm(); goBook();
}
function flash(el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
function showForm() { $('#ticket').hidden = true; $('#bookForm').hidden = false; }
function bindBooking() {
  const f = $('#bookForm');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('input[required], select[required]', f).filter((x) => !x.checkValidity());
    $$('input, select', f).forEach((x) => x.classList.toggle('bad', bad.includes(x)));
    if (bad.length) { $('#bookErr').textContent = 'Please fill the highlighted fields. Sample values are fine: nothing is sent.'; bad[0].focus(); return; }
    $('#bookErr').textContent = '';
    const data = Object.fromEntries(new FormData(f));
    const u = UP.find((x) => x.key === data.slot), c = CL[u.s[2]], t = TE[u.s[3]];
    const ref = 'HLK-' + String(Math.floor(1000 + Math.random() * 8999));
    const first = (data.name || 'friend').trim().split(/\s+/)[0];
    $('#ticket').innerHTML = `
      <p class="eyebrow">Mat held · demo ref ${ref}</p>
      <h3>See you ${u.k === 0 ? 'today' : u.k === 1 ? 'tomorrow' : 'on ' + DAYS[(u.date.getDay() + 6) % 7]}, ${esc(first)}.</h3>
      <dl>
        <div><dt>Class</dt><dd>${esc(c.name)}, ${mins(c, u.s[5])} min</dd></div>
        <div><dt>When</dt><dd>${esc(dayLabel(u))}, ${fmtT(u.s[1])}</dd></div>
        <div><dt>Teacher</dt><dd>${esc(t.name)}, ${esc(u.s[4])} Room</dd></div>
        <div><dt>You said</dt><dd>${esc(data.lvl)}${data.note ? `. ${esc(data.note.slice(0, 80))}` : ''}</dd></div>
        ${f.dataset.plan ? `<div><dt>Asked about</dt><dd>${esc(f.dataset.plan)}</dd></div>` : ''}
      </dl>
      <p class="arrive">Arrive ten minutes early. Your mat will be by the window with your name on a card.</p>
      <p class="demo-note"><b>This was a demo.</b> No booking was made and nothing left this page.</p>
      <button type="button" class="pill" id="again">Book another class</button>`;
    f.hidden = true; $('#ticket').hidden = false; $('#ticket').focus();
    $('#again').addEventListener('click', () => { f.reset(); delete f.dataset.plan; $('#planHint')?.remove(); showForm(); $('#slotSel').focus(); });
  });
}

function bindCTAs() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-times]');
    if (t) { setFilter(t.dataset.times); $('#timetable').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }
    const r = e.target.closest('[data-trial]');
    if (r) pickClass(r.dataset.trial);
  });
  const top = $('#top');
  const onS = () => top.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onS, { passive: true }); onS();
}

renderSteps(); renderFilters(); renderTT(); bindTT(); renderPlans(); bindPlans(); renderTeachers(); renderFAQ();
renderSlotSelect(); bindBooking(); bindCTAs();

// ---------------------------------------------------------------- statue
const loader = $('#loader');
const hideLoader = () => loader.classList.add('done');
const failSafe = setTimeout(hideLoader, 6000);
const POSE_VIEW = {
  float: { y: 0.45, tilt: 0, s: 1, drift: 1 },
  tree: { y: 0.3, tilt: 0, s: 1, drift: 0.15 },
  warrior: { y: 0.18, tilt: 0, s: 0.98, drift: 0.2 },
  teaser: { y: 1.1, tilt: -0.68, s: 1.12, drift: 0.12 },
  lotus: { y: 0.35, tilt: 0, s: 1.22, drift: 0.12 },
};
const GLOW = { float: '#9fc4ff', tree: '#ffc59a', warrior: '#ff9f86', teaser: '#c9b4ff', lotus: '#ffe2a6' };

async function boot() {
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  const res = MOBILE ? 'lo' : 'hi';
  const first = await loadFigureGeometry(`assets/float-${res}.bin`);
  const api = start(first);
  // the other poses load quietly after the first frame
  for (const p of ['tree', 'warrior', 'teaser', 'lotus']) {
    try { api.addPose(p, await loadFigureGeometry(`assets/${p}-${res}.bin`)); } catch (e) { console.warn(e); }
  }
}
boot().catch((e) => { console.warn(e); clearTimeout(failSafe); hideLoader(); document.body.classList.add('nogl'); });

function start(floatGeo) {
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const DPR = Math.min(devicePixelRatio || 1, MOBILE ? 1.75 : 2);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(MOBILE ? 50 : 38, innerWidth / innerHeight, 0.1, 200);
  const CAM_BASE = MOBILE ? new THREE.Vector3(0, 0.2, 10.2) : new THREE.Vector3(0, 0.15, 8.6);
  camera.position.copy(CAM_BASE);

  const sky = makeSky(); scene.add(sky);
  const halo = makeHalo(); scene.add(halo);
  const shafts = makeShafts(MOBILE ? 3 : 5); scene.add(shafts);
  const dust = makeDust(MOBILE ? 380 : 1100); scene.add(dust);
  dust.material.uniforms.uPx.value = DPR;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); envScene.add(makeSky());
  const envRT = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight('#d6dcff', '#b9a6b4', 0.3));
  const key = new THREE.DirectionalLight('#f6f7ff', 3.2); key.position.set(-4, 3, 2.2); scene.add(key);
  const fill = new THREE.DirectionalLight('#a9b8ff', 0.3); fill.position.set(4, 0.5, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight('#ffe0c8', 3.0); rim.position.set(3, 2.5, -4); scene.add(rim);
  const under = new THREE.DirectionalLight('#c9b0c8', 0.35); under.position.set(-1, -4, 1); scene.add(under);

  const FIG_S = MOBILE ? 1.42 : 1.6;
  const figRoot = new THREE.Group(); scene.add(figRoot);
  const poses = {};
  function addPose(name, geo) {
    const mat = figureMaterial(envRT.texture);
    mat.userData.uniforms.uGlow.value.set(GLOW[name]);
    mat.userData.uniforms.uDrift.value = POSE_VIEW[name].drift;
    const mesh = new THREE.Mesh(geo, mat);
    const c = geo.boundingBox.getCenter(new THREE.Vector3());
    mesh.position.copy(c).multiplyScalar(-1);
    const tilt = new THREE.Group(); tilt.add(mesh); tilt.rotation.x = POSE_VIEW[name].tilt;
    const holder = new THREE.Group(); holder.add(tilt); holder.scale.setScalar(FIG_S * POSE_VIEW[name].s);
    figRoot.add(holder);
    const st = { name, mesh, mat, holder, reveal: name === target && REDUCED ? 1 : 0 };
    holder.visible = st.reveal > 0;
    mat.userData.uniforms.uReveal.value = st.reveal;
    poses[name] = st;
    renderer.compile(scene, camera);
    return st;
  }

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: MOBILE ? 2 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), MOBILE ? 0.32 : 0.4, 0.55, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let W = innerWidth, H = innerHeight;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    composer.setPixelRatio(DPR); composer.setSize(W, H);
    camera.aspect = W / H;
    const offX = MOBILE ? 0 : -Math.min(0.2, Math.max(0.08, (W - 900) / 4000 + 0.1)) * W;
    const offY = MOBILE ? 0.13 * H : 0;
    camera.setViewOffset(W, H, offX, offY, W, H);
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', () => { if (Math.abs(innerWidth - W) > 2 || !MOBILE) resize(); });

  // ------------------------------------------------------------ pose choreography from scroll
  let target = 'float';
  addPose('float', floatGeo);
  poses.float.reveal = REDUCED ? 1 : 0;
  const steps = $$('[data-pose]');
  const veil = $('#veil');
  let veilAmt = 0, depth = 0;
  function readScroll() {
    let want = 'float';
    const mid = H * 0.5;
    for (const el of steps) {
      const r = el.getBoundingClientRect();
      if (r.top < mid && r.bottom > mid) { want = el.dataset.pose; el.classList.add('active'); } else el.classList.remove('active');
    }
    const cls = $('#classes').getBoundingClientRect();
    depth = Math.min(1, Math.max(0, (H * 0.7 - cls.bottom) / (H * 0.7)));
    // past the classes the statue dissolves into the light and leaves the page to the content
    target = depth > 0.45 ? 'none' : want;
    veilAmt = depth * (MOBILE ? 0.62 : 0.5);
    veil.style.opacity = veilAmt.toFixed(3);
  }
  addEventListener('scroll', readScroll, { passive: true });
  readScroll();

  // ------------------------------------------------------------ pointer parallax
  const ptr = { nx: 0, ny: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { ptr.nx = (e.clientX / W) * 2 - 1; ptr.ny = (e.clientY / H) * 2 - 1; } }, { passive: true });

  const cap = $('#poseCap');
  const CAP = Object.fromEntries(CLASSES.map((c) => [c.pose, c.poseName.split(', ').pop()]));
  function caption(name) {
    const v = $('.pc-v', cap); cap.classList.add('swap');
    setTimeout(() => { v.textContent = CAP[name] ? CAP[name][0].toUpperCase() + CAP[name].slice(1) : ''; cap.classList.remove('swap'); }, REDUCED ? 0 : 250);
  }
  const clock = new THREE.Clock();
  let T = 0, raf = 0, frames = 0, spinV = 0, yaw = POSE_VIEW.float.y, shown = 'float';
  function step(dt) {
    T += dt;
    const motion = REDUCED ? 0 : 1;
    // dissolve the current pose out, then gather the next one in
    const ready = target === 'none' ? 'none' : poses[target] ? target : shown;
    let othersOut = true;
    for (const k in poses) {
      const p = poses[k];
      const want = k === ready ? 1 : 0;
      if (want === 0 && p.reveal > 0.28) othersOut = false;
    }
    for (const k in poses) {
      const p = poses[k];
      const want = k === ready ? (othersOut ? 1 : 0) : 0;
      if (REDUCED) p.reveal = k === ready ? 1 : 0;
      else p.reveal += Math.sign(want - p.reveal) * Math.min(Math.abs(want - p.reveal), dt * (want ? 0.95 : 1.5));
      p.mat.userData.uniforms.uReveal.value = p.reveal;
      p.holder.visible = p.reveal > 0.001;
      const u = p.mat.userData.uniforms;
      u.uTime.value = T; u.uMotion.value = motion;
      u.uKeyDir.value.copy(key.position).normalize().transformDirection(camera.matrixWorldInverse);
      u.uRimDir.value.copy(rim.position).normalize().transformDirection(camera.matrixWorldInverse);
    }
    if (ready !== shown && poses[ready] && poses[ready].reveal > 0.05) { shown = ready; spinV += motion * 0.9; caption(shown); }
    cap.classList.toggle('off', ready === 'none' || !poses[ready]);
    // each pose has a best viewing angle; the statue swings gently around it
    const base = (POSE_VIEW[shown] || POSE_VIEW.float).y;
    yaw += (base - yaw) * Math.min(1, dt * 1.6);
    spinV *= Math.exp(-dt * 1.4);
    figRoot.rotation.y = yaw + motion * (Math.sin(T * 0.23) * 0.42 + spinV * 0.6);
    figRoot.rotation.z = motion * Math.sin(T * 0.21) * 0.04;
    figRoot.position.y = (MOBILE ? 0.08 : 0.06) + motion * Math.sin(T * 0.55) * 0.08;

    sky.material.uniforms.uTime.value = T;
    halo.material.uniforms.uTime.value = T;
    shafts.userData.mats.forEach((m) => { m.uniforms.uTime.value = T; });
    dust.material.uniforms.uTime.value = REDUCED ? 0 : T;

    const tx = CAM_BASE.x + (MOBILE ? 0 : ptr.nx * 0.3), ty = CAM_BASE.y + (MOBILE ? 0 : -ptr.ny * 0.2) + depth * 0.3;
    camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 2);
    camera.position.y += (ty - camera.position.y) * Math.min(1, dt * 2);
    camera.lookAt(0, (MOBILE ? -0.1 : 0.05) + depth * 0.3, 0);
    camera.updateMatrixWorld();
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 1 / 30);
    step(dt);
    composer.render();
    if (++frames === 2) { clearTimeout(failSafe); hideLoader(); }
  }
  renderer.compile(scene, camera);
  loop();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) { clock.getDelta(); loop(); }
  });
  window.__halka = { get target() { return target; }, get shown() { return shown; }, poses, fps: () => frames };
  return { addPose };
}
