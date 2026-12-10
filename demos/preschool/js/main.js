import * as THREE from 'three';
import { gsap } from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildWorld } from './world.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const isSmall = () => innerWidth <= 720;
const mobile = coarse || isSmall();
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const inr = (n) => '₹' + n.toLocaleString('en-IN');

/* ---------------- content: what each campus object opens ---------------- */
const PROGRAMS = [
  { key: 'toddlers', name: 'Toddlers', age: '1.5 to 2.5 years', hours: '9:00 am to 12:00 pm', ratio: '1 teacher : 4 children', fee: 9500 },
  { key: 'nursery', name: 'Nursery', age: '2.5 to 3.5 years', hours: '9:00 am to 12:30 pm', ratio: '1 : 6', fee: 11000 },
  { key: 'kg', name: 'Junior and Senior KG', age: '3.5 to 6 years', hours: '9:00 am to 1:00 pm', ratio: '1 : 8', fee: 12500 },
];
const DAY = [['8:30', 'Arrival, hand-wash, free play'], ['9:15', 'Circle time: songs, weather, feelings'], ['9:45', 'Learning corners: blocks, pretend, puzzles, art'], ['10:30', 'Fruit snack'], ['10:45', 'Outdoor play and garden'], ['11:45', 'Stories, music and movement'], ['12:30', 'Lunch from our kitchen'], ['1:00', 'Nap (daycare)'], ['3:00', 'Evening snack, clubs, park time'], ['6:30', 'Last pickup']];
const ITEMS = [
  { key: 'about', label: 'About Little Banyan', short: 'About', obj: 'the flag on the roof', color: '#3f9f7f', sub: 'Preschool and daycare since 2016', view: [40, 8] },
  { key: 'toddlers', label: 'Toddler room', short: 'Toddlers', obj: 'the low table and blocks', color: '#ef6f5e', sub: 'Ages 1.5 to 2.5', view: [30, 30] },
  { key: 'nursery', label: 'Nursery', short: 'Nursery', obj: 'the easel', color: '#f2a93b', sub: 'Ages 2.5 to 3.5', view: [10, 18] },
  { key: 'kg', label: 'Junior and Senior KG', short: 'KG', obj: 'the board and book shelf', color: '#4f7fd1', sub: 'Ages 3.5 to 6', view: [10, 10] },
  { key: 'schedule', label: 'A day at Little Banyan', short: 'Our day', obj: 'the wall chart and clock', color: '#3f9f7f', sub: '8:30 am to 6:30 pm', view: [90, 6] },
  { key: 'play', label: 'Play area', short: 'Play', obj: 'the slide and swings', color: '#b06ad1', sub: 'Outdoor time every day', view: [30, 20] },
  { key: 'garden', label: 'Sand and garden', short: 'Garden', obj: 'the sandpit and veg bed', color: '#5aa64a', sub: 'Messy, sensory, outdoors', view: [20, 26] },
  { key: 'meals', label: 'Meals', short: 'Meals', obj: 'the kitchen and dining table', color: '#ef6f5e', sub: 'Cooked fresh on campus', view: [25, 18] },
  { key: 'safety', label: 'Safety', short: 'Safety', obj: 'the gate, cabin and camera', color: '#4f7fd1', sub: 'Gate, CCTV, verified pickup', view: [15, 14] },
  { key: 'transport', label: 'School bus', short: 'Bus', obj: 'the yellow bus', color: '#ffc83d', sub: 'GPS-tracked, with an attendant', view: [20, 14] },
  { key: 'fees', label: 'Fees and admissions', short: 'Fees', obj: 'the admissions kiosk', color: '#f2a93b', sub: 'Every fee, listed', view: [-10, 14] },
  { key: 'visit', label: 'Book a visit', short: 'Visit', obj: 'the post box', color: '#ef6f5e', sub: 'Come see the campus', view: [40, 10] },
];
const ZONES = [
  { name: 'Classrooms', keys: ['toddlers', 'nursery', 'kg', 'schedule'], at: [-4.6, 1.2, -4.4], r: 3.8, az: 32, el: 32 },
  { name: 'Play area', keys: ['play', 'garden'], at: [-3.6, 1.1, 3.3], r: 3.7, az: 10, el: 24 },
  { name: 'Meals', keys: ['meals', 'fees'], at: [3.6, 1.4, -4.2], r: 3.6, az: 20, el: 22 },
  { name: 'Safety', keys: ['safety', 'transport', 'visit'], at: [4.0, 1.2, 3.8], r: 3.6, az: 18, el: 22 },
  { name: 'About', keys: ['about'], at: [-8.4, 4.8, -6.4], r: 2.2, az: 50, el: 12 },
];
const zoneOf = (key) => Math.max(0, ZONES.findIndex(z => z.keys.includes(key)));
const byKey = Object.fromEntries(ITEMS.map(i => [i.key, i]));

function kickerHTML(color, text) { return `<p class="kicker" style="--c:${color}"><b></b>${esc(text)}</p>`; }
const rows = (list) => `<ul class="rows">${list.map(([a, b]) => `<li><span class="when">${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>`;
function programHTML(p, it, lede, bullets) {
  return kickerHTML(it.color, `Program · ${p.age}`) +
    `<h2 class="p-title" id="panelTitle">${esc(p.name)}</h2><p class="p-role">${esc(p.hours)} · ${esc(p.ratio)}</p>` +
    `<p class="p-tag">${esc(lede)}</p>` +
    `<div class="p-sec"><h3>What a week looks like</h3><ul class="stack">${bullets.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` +
    `<div class="p-sec"><h3>Fee</h3><p class="fee-big">${inr(p.fee)}<span> a month</span></p><p class="p-blurb">Full-day daycare can be added for ${inr(6500)} a month. Meals included.</p></div>` +
    `<button class="cta" data-open="visit">Book a visit${arrow}</button>`;
}
function panelHTML(it) {
  const P = Object.fromEntries(PROGRAMS.map(p => [p.key, p]));
  switch (it.key) {
    case 'about': return kickerHTML(it.color, 'HSR Layout, Bengaluru') +
      `<h2 class="p-title" id="panelTitle">Little Banyan</h2><p class="p-role">Preschool and daycare for ages 1.5 to 6</p>` +
      `<p class="p-tag">A small campus with a big tree, where children learn by playing, outdoors as much as in.</p>` +
      `<p class="p-blurb">Started in 2016 by two Montessori-trained teachers, Kavya and Ruth, in a house with a garden. We still keep groups small, cook every meal on campus and send a short photo note home every evening.</p>` +
      `<div class="p-sec"><h3>At a glance</h3><ul class="facts"><li><b>72</b>children, never more</li><li><b>1:6</b>average ratio</li><li><b>14</b>teachers and caregivers</li><li><b>9 yrs</b>on this campus</li></ul></div>` +
      `<button class="cta" data-open="visit">Book a visit${arrow}</button>`;
    case 'toddlers': return programHTML(P.toddlers, it, 'Gentle first steps away from home, with the same two teachers every day.', ['Sensory trays', 'Songs and rhymes', 'Stacking and sorting', 'Water play', 'Toilet training support']);
    case 'nursery': return programHTML(P.nursery, it, 'Big feelings, first friends, and a lot of paint. Language grows through play.', ['Art and easel time', 'Pretend kitchen', 'Picture books', 'Kannada and English rhymes', 'Garden jobs']);
    case 'kg': return programHTML(P.kg, it, 'Phonics, numbers and curiosity, at a pace that keeps learning fun before big school.', ['Jolly phonics', 'Number sense', 'Show and tell', 'Simple science', 'Field trips']);
    case 'schedule': return kickerHTML(it.color, 'Monday to Friday') + `<h2 class="p-title" id="panelTitle">Our day</h2><p class="p-role">Preschool ends by 1 pm. Daycare runs until 6:30 pm.</p>` +
      `<div class="p-sec"><h3>The rhythm</h3>${rows(DAY)}</div><p class="p-blurb">Saturdays: optional 9 am to 1 pm play club for enrolled children.</p>`;
    case 'play': return kickerHTML(it.color, 'Outdoors') + `<h2 class="p-title" id="panelTitle">Play area</h2><p class="p-role">45 minutes outside, twice a day</p>` +
      `<p class="p-tag">A slide, swings and a climbing tower on soft rubber flooring, shaded by the banyan.</p>` +
      `<p class="p-blurb">Equipment is checked every morning before children go out. On rainy days, play moves to the covered verandah with a ball pit and balance beams.</p>` +
      `<div class="p-sec"><h3>Good for</h3><ul class="stack"><li>Gross motor skills</li><li>Turn-taking</li><li>Confidence</li><li>Burning energy before lunch</li></ul></div>`;
    case 'garden': return kickerHTML(it.color, 'Outdoors') + `<h2 class="p-title" id="panelTitle">Sand and garden</h2><p class="p-role">Messy play is part of the plan</p>` +
      `<p class="p-tag">A clean sandpit refilled every term and a vegetable bed the children water themselves.</p>` +
      `<p class="p-blurb">Each class grows something: tomatoes, spinach, marigolds. The kitchen cooks whatever the children harvest, which helps with picky eaters more than any rule.</p>`;
    case 'meals': return kickerHTML(it.color, 'Kitchen on campus') + `<h2 class="p-title" id="panelTitle">Meals</h2><p class="p-role">Vegetarian, cooked fresh every morning. Egg on request.</p>` +
      `<div class="p-sec"><h3>A sample day</h3>${rows([['10:30', 'Seasonal fruit bowl'], ['12:30', 'Rice, dal, a vegetable, curd'], ['3:00', 'Ragi ladoo or poha, milk']])}</div>` +
      `<div class="p-sec"><h3>Allergies and habits</h3><p class="p-blurb">Nut-free kitchen. Allergies are printed on each child's cubby. We never force food; we note what was eaten in the evening photo note.</p></div>` +
      `<div class="p-sec"><h3>Included</h3><p class="p-blurb">Meals are included in every program fee. Bringing a tiffin from home is fine too.</p></div>`;
    case 'safety': return kickerHTML(it.color, 'Peace of mind') + `<h2 class="p-title" id="panelTitle">Safety</h2><p class="p-role">The things parents ask about first</p>` +
      `<ul class="checks"><li><b>One gate, always staffed.</b> Visitors sign in; children never leave the gate without an adult.</li><li><b>Verified pickup.</b> Only adults on your list, with a photo ID and a pickup code.</li><li><b>CCTV in every room.</b> Parents get a live view in the app during school hours.</li><li><b>Background-checked staff.</b> Police verification for everyone, women caregivers for toileting and naps.</li><li><b>First aid and drills.</b> All staff first-aid trained, fire drills every term, a paediatrician on call.</li></ul>`;
    case 'transport': return kickerHTML(it.color, 'Optional') + `<h2 class="p-title" id="panelTitle">School bus</h2><p class="p-role">Within 5 km of campus</p>` +
      `<p class="p-tag">Door-to-gate pickup with a trained woman attendant on every trip.</p>` +
      `<div class="p-sec"><h3>Details</h3>${rows([['GPS', 'Live bus location in the parent app'], ['Seats', 'Child seats and belts, no standing'], ['Fee', inr(3200) + ' a month, both ways'], ['Half', inr(2000) + ' a month, one way']])}</div>`;
    case 'fees': return kickerHTML(it.color, 'Academic year 2026 to 2027') + `<h2 class="p-title" id="panelTitle">Fees</h2><p class="p-role">Every fee, listed. No hidden charges.</p>` +
      `<div class="p-sec"><h3>Monthly, by program</h3><table class="ftable"><tbody>${PROGRAMS.map(p => `<tr><th>${esc(p.name)}<small>${esc(p.age)}</small></th><td>${inr(p.fee)}</td></tr>`).join('')}<tr><th>Daycare add-on<small>till 6:30 pm</small></th><td>${inr(6500)}</td></tr></tbody></table></div>` +
      `<div class="p-sec"><h3>Once a year</h3><table class="ftable"><tbody><tr><th>Admission<small>one time</small></th><td>${inr(15000)}</td></tr><tr><th>Annual materials<small>books, art supplies, uniform</small></th><td>${inr(8000)}</td></tr></tbody></table></div>` +
      `<p class="p-blurb">10% off for a second child. Fees can be paid monthly or termly by UPI or bank transfer.</p><button class="cta" data-open="visit">Book a visit${arrow}</button>`;
    case 'visit': return kickerHTML(it.color, 'Weekdays 10 am to 4 pm, Saturdays 10 to 12') + `<h2 class="p-title" id="panelTitle">Book a visit</h2><p class="p-role">A 40-minute walk around campus with our head teacher. Bring your child.</p>` +
      `<form class="vform" id="visitForm" novalidate>
        <label class="f"><span>Child's age</span><select id="vAge"><option>1.5 to 2.5 years</option><option>2.5 to 3.5 years</option><option selected>3.5 to 4.5 years</option><option>4.5 to 6 years</option></select></label>
        <label class="f"><span>Preferred date</span><input type="date" id="vDate"></label>
        <fieldset class="f vchips"><legend>Time</legend>${['10:00', '11:30', '2:30', '3:30'].map((s, k) => `<label><input type="radio" name="vt" value="${s}"${k ? '' : ' checked'}><span>${s}</span></label>`).join('')}</fieldset>
        <label class="f"><span>Parent's name</span><input id="vName" autocomplete="name" placeholder="First name is enough"></label>
        <label class="f"><span>Mobile</span><input id="vPhone" inputmode="tel" autocomplete="tel" placeholder="+91 98XXX XXXXX"></label>
        <p class="ferr" id="vErr" role="alert" hidden></p>
        <button class="cta" type="submit">Request a visit${arrow}</button>
        <p class="fine">Demo site: this form confirms on this page only and sends nothing anywhere.</p>
      </form>
      <div class="vdone" id="visitDone" hidden tabindex="-1"><p class="kicker" style="--c:#3f9f7f"><b></b>Visit requested</p><p class="p-tag" id="vDoneT"></p><p class="fine">Demo only: nothing was sent. At the real school, the office would confirm on WhatsApp the same day.</p></div>
      <div class="p-sec"><h3>Find us</h3><p class="p-blurb">HSR Layout, Bengaluru. Exact address shared when your visit is confirmed. Call +91 98XXX XXXXX.</p></div>`;
  }
  return '';
}

/* ---------------- static UI ---------------- */
$('#heroName').innerHTML = `Little <br><em>Banyan</em>`;
$('#heroStatus').textContent = 'Admissions open for June 2027. Campus visits every weekday.';
$('#heroRole').textContent = 'Preschool and daycare · HSR Layout';
$('#heroLine').textContent = 'A small campus with a big tree. Tap around: classrooms, play area, meals, safety.';
$('#statusLine').textContent = 'Admissions open for June 2027. Campus visits every weekday, 10 am to 4 pm.';
$('#menuList').innerHTML = ITEMS.map((it, i) => `<li><button data-key="${it.key}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span><span class="t">${esc(it.label)}</span><span class="s">${esc(it.sub)}</span><span class="o">${esc(it.obj)}</span></span></button></li>`).join('');
$('#doc').innerHTML = `<div class="doc-inner"><button class="icon-btn doc-close" id="docClose">Back to the campus</button>
  <p class="kicker" style="--c:#3f9f7f"><b></b>Preschool and daycare · HSR Layout, Bengaluru</p>
  <h1>Little Banyan</h1><p class="lead">A small campus with a big tree, where children learn by playing.</p>
  <p>Ages 1.5 to 6. Small groups, meals cooked on campus, and a photo note home every evening. Admissions open for June 2027.</p>
  <h2>Programs and fees</h2>${PROGRAMS.map(p => `<div class="proj"><h3>${esc(p.name)}</h3><p class="meta">${esc(p.age)} · ${esc(p.hours)} · ${esc(p.ratio)}</p><p>${inr(p.fee)} a month, meals included.</p></div>`).join('')}
  <p>Daycare add-on till 6:30 pm: ${inr(6500)} a month. Admission ${inr(15000)} once, annual materials ${inr(8000)}. School bus ${inr(3200)} a month within 5 km. 10% off for a second child.</p>
  <h2>A day at Little Banyan</h2>${rows(DAY)}
  <h2>Meals</h2><p>Vegetarian, cooked fresh every morning, egg on request. Nut-free kitchen.</p>
  <h2>Safety</h2><p>One staffed gate, verified pickup with photo ID and a code, CCTV with a parent live view, police-verified staff, first-aid training and termly fire drills.</p>
  <h2>Visit</h2><p>Weekdays 10 am to 4 pm and Saturdays 10 to 12. Call +91 98XXX XXXXX or use the post box on the island to book a visit.</p></div>`;

/* visit form (inside the panel, sends nothing) */
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'visitForm') return;
  e.preventDefault();
  const f = e.target, err = $('#vErr');
  const name = $('#vName').value.trim(), phone = $('#vPhone').value.replace(/\D/g, '');
  const msg = !name ? 'Please add your name.' : phone.length < 10 ? 'Please add a 10-digit mobile number.' : !$('#vDate').value ? 'Please pick a date.' : '';
  if (msg) { err.textContent = msg; err.hidden = false; return; }
  const when = new Date($('#vDate').value + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#vDoneT').textContent = `See you on ${when} at ${f.querySelector('input[name=vt]:checked').value}, ${name}. Bring your little one.`;
  f.hidden = true; $('#visitDone').hidden = false; $('#visitDone').focus();
});
const setVisitDate = () => { const d = $('#vDate'); if (!d) return; const t = new Date(); t.setDate(t.getDate() + 2); const iso = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; d.min = iso; d.value = iso; };
new MutationObserver(setVisitDate).observe($('#panelBody'), { childList: true });

/* ---------------- loader safety ---------------- */
const loader = $('#loader');
const hideLoader = () => loader.classList.add('done');
setTimeout(hideLoader, 6000);

let api = null;
try { api = await start(); } catch (e) {
  console.warn('3D unavailable, showing text version', e);
  hideLoader(); openDoc(); $('#docClose').textContent = 'Text version';
}

/* ---------------- doc / menu (work without WebGL) ---------------- */
function openDoc() { const d = $('#doc'); d.hidden = false; d.scrollTop = 0; d.focus(); }
function closeDoc() { $('#doc').hidden = true; $('#docBtn').focus(); }
$('#docBtn').onclick = openDoc;
$('#menuDoc').onclick = () => { const m = $('#menu'); m.classList.remove('open'); m.hidden = true; openDoc(); };
$('#docClose').onclick = () => api ? closeDoc() : null;
$('#visitBtn').onclick = () => { if (api) api.open('visit'); else openDoc(); };
$('#skipLink').onclick = (e) => { e.preventDefault(); openDoc(); };

/* ================= 3D ================= */
async function start() {
  if (isSmall()) document.body.classList.add('zoned', 'flying');
  await Promise.race([Promise.all([document.fonts.load('400 40px "Instrument Serif"'), document.fonts.load('italic 40px "Instrument Serif"'), document.fonts.load('600 20px "Inter Tight Variable"'), document.fonts.load('500 20px "JetBrains Mono Variable"')]), new Promise(r => setTimeout(r, 1500))]);
  const canvas = $('#scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no webgl');
  const DPR = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  const scene = new THREE.Scene();
  // sky: painted gradient
  const skyC = document.createElement('canvas'); skyC.width = 16; skyC.height = 512;
  const sx = skyC.getContext('2d'); const sg = sx.createLinearGradient(0, 0, 0, 512);
  sg.addColorStop(0, '#5fa8e8'); sg.addColorStop(0.35, '#8cc4f2'); sg.addColorStop(0.62, '#c4e2f7'); sg.addColorStop(0.85, '#ffe9cf'); sg.addColorStop(1, '#fff1dc');
  sx.fillStyle = sg; sx.fillRect(0, 0, 16, 512);
  const skyT = new THREE.CanvasTexture(skyC); skyT.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyT;
  scene.fog = new THREE.Fog('#cfe6f7', 60, 140);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  // lights
  const hemi = new THREE.HemisphereLight('#e4f2ff', '#c9a77d', 1.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d6', 3.0);
  sun.position.set(16, 13, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 60 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#bcd8ff', 0.7); rim.position.set(-14, 8, -12); scene.add(rim);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlow(), color: '#ffcf96', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  sunGlow.position.set(60, 30, -40); sunGlow.scale.setScalar(70); scene.add(sunGlow);

  const W = buildWorld({}, { mobile });
  scene.add(W.world);

  const camera = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.5, 400);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.07; controls.enablePan = false;
  controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.6;
  controls.enableZoom = true;

  // composer
  const rt = new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(DPR); composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  const outline = new OutlinePass(new THREE.Vector2(innerWidth, innerHeight), scene, camera);
  Object.assign(outline, { edgeStrength: 5, edgeGlow: 0.6, edgeThickness: 1.6, pulsePeriod: 0 });
  outline.visibleEdgeColor.set('#fff1d6'); outline.hiddenEdgeColor.set('#7a5a6a');
  composer.addPass(outline);
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.22, 0.4, 0.985);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ------ framing ------ */
  const HOME = { az: 42, el: 27, target: new THREE.Vector3(-0.2, -1.2, -0.4) };
  const shift = { x: 0, y: 0 };
  let homeDist = 50, homeShift = { x: 0, y: 0 };
  const deg = THREE.MathUtils.degToRad;
  function fitDist(r, fx = 1, fy = 1) {
    const hv = deg(camera.fov / 2), aspect = innerWidth / innerHeight;
    const tv = Math.tan(hv) * fy, th = Math.tan(hv) * aspect * fx;
    return r / Math.min(tv, th);
  }
  function sphPos(target, az, el, d) {
    return new THREE.Vector3(target.x + d * Math.sin(deg(az)) * Math.cos(deg(el)), target.y + d * Math.sin(deg(el)), target.z + d * Math.cos(deg(az)) * Math.cos(deg(el)));
  }
  function layout() {
    const small = isSmall();
    homeDist = small ? fitDist(11.0, 1, 0.62) : fitDist(12.4, 0.86, 1.0);
    homeShift = small ? { x: 0, y: -innerHeight * 0.03 } : { x: -innerWidth * 0.05, y: -innerHeight * 0.015 };
    scene.fog.near = homeDist * 1.12; scene.fog.far = homeDist * 2.6;
    controls.minDistance = homeDist * 0.62; controls.maxDistance = homeDist * 1.12;
    const a = deg(HOME.az); controls.minAzimuthAngle = a - 0.62; controls.maxAzimuthAngle = a + 0.5;
    controls.minPolarAngle = deg(90 - HOME.el - 16); controls.maxPolarAngle = deg(90 - HOME.el + 14);
  }
  layout();
  camera.position.copy(sphPos(HOME.target, HOME.az + (reduced ? 0 : -16), HOME.el + (reduced ? 0 : 10), homeDist * (reduced ? 1 : 1.25)));
  controls.target.copy(HOME.target);
  Object.assign(shift, homeShift);
  camera.lookAt(controls.target);

  /* ------ anchors & pins ------ */
  const anchors = {};
  const box = new THREE.Box3(), tmp = new THREE.Vector3(), sz = new THREE.Vector3();
  W.island.updateMatrixWorld(true);
  for (const it of ITEMS) {
    const item = W.items[it.key];
    box.setFromObject(item.group);
    box.getCenter(tmp); box.getSize(sz);
    const fo = item.focusOffset || [0, 0, 0];
    const center = W.island.worldToLocal(tmp.clone());
    anchors[it.key] = {
      top: W.island.worldToLocal(new THREE.Vector3(tmp.x, box.max.y + 0.35, tmp.z)),
      center: it.at ? new THREE.Vector3(...it.at) : center,
      radius: it.r || item.radius || sz.length() * 0.5,
    };
  }
  const pinsEl = $('#pins');
  ITEMS.forEach((it, i) => {
    const b = document.createElement('button');
    b.className = 'pin'; b.dataset.key = it.key; b.style.setProperty('--c', it.color);
    b.setAttribute('aria-label', `${it.label}: ${it.sub}. Opens ${it.obj}.`);
    b.innerHTML = `<span class="ring"><i></i></span><span class="lab"><span class="ll">${esc(it.label)}</span><span class="ls">${esc(it.short)}</span><small>${esc(it.obj)}</small></span>`;
    b.addEventListener('click', () => open(it.key, b));
    b.addEventListener('mouseenter', () => setHover(it.key));
    b.addEventListener('mouseleave', () => setHover(null));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) setHover(it.key); });
    b.addEventListener('blur', () => setHover(null));
    pinsEl.appendChild(b); it.pin = b;
  });

  /* ------ picking ------ */
  const pickables = [];
  W.world.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o.userData.key) pickables.push(o); });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(cx, cy) {
    ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.key : null;
  }
  let hovered = null, focused = null, lastOpener = null;
  function setHover(key) {
    if (key === hovered) return;
    if (hovered) { gsap.to(W.items[hovered].lift.position, { y: 0, duration: 0.5, ease: 'power3.out' }); byKey[hovered].pin.classList.remove('on'); }
    hovered = key;
    if (key) { gsap.to(W.items[key].lift.position, { y: 0.1, duration: 0.5, ease: 'power3.out' }); byKey[key].pin.classList.add('on'); }
    outline.selectedObjects = key ? [W.items[key].group] : [];
    canvas.style.cursor = key ? 'pointer' : 'grab';
  }
  let down = null, moveQueued = null;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; if (!focused) canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') moveQueued = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerleave', () => { moveQueued = null; if (!focused) setHover(null); });
  canvas.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null; canvas.style.cursor = hovered ? 'pointer' : 'grab';
    if (zoneMode && !focused && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { goZone(zi + (dx < 0 ? 1 : -1)); return; }
    if (moved > 7) return;
    const key = pick(e.clientX, e.clientY);
    if (key) open(key); else if (focused) close();
  });

  /* ------ camera flights ------ */
  let tl = null;
  function fly(pos, target, sh, onDone) {
    tl?.kill();
    const dur = reduced ? 0 : 1.6;
    const from = { p: camera.position.clone(), t: controls.target.clone(), sx: shift.x, sy: shift.y };
    // arc: lift the camera mid flight for a gentle swoop
    const lift = Math.min(6, from.p.distanceTo(pos) * 0.12);
    const s = { k: 0 };
    document.body.classList.add('flying');
    tl = gsap.to(s, {
      k: 1, duration: dur, ease: 'power3.inOut',
      onUpdate() {
        const k = s.k;
        camera.position.lerpVectors(from.p, pos, k); camera.position.y += Math.sin(k * Math.PI) * lift;
        controls.target.lerpVectors(from.t, target, k);
        shift.x = from.sx + (sh.x - from.sx) * k; shift.y = from.sy + (sh.y - from.sy) * k;
        camera.lookAt(controls.target);
      },
      onComplete() { document.body.classList.remove('flying'); onDone && onDone(); },
    });
  }
  function focusShift() {
    if (isSmall()) return { x: 0, y: innerHeight * 0.56 / 2 };
    const pw = Math.min(460, innerWidth * 0.4) + 24;
    return { x: pw / 2, y: 0 };
  }
  function focusView(key) {
    const it = byKey[key], a = anchors[key];
    const small = isSmall();
    if (small && it.m) {
      const target = W.island.localToWorld(new THREE.Vector3(...it.m.at));
      const d = fitDist(it.m.r, 0.95, 0.44 * 0.95);
      return { pos: sphPos(target, it.m.view[0], it.m.view[1], d), target };
    }
    const fx = small ? 1 : (innerWidth - Math.min(460, innerWidth * 0.4) - 24) / innerWidth;
    const fy = small ? 0.42 : 1;
    const d = fitDist(a.radius, fx * (small ? 0.86 : 0.72), fy * (small ? 0.86 : 0.72));
    const target = W.island.localToWorld(a.center.clone());
    return { pos: sphPos(target, it.view[0], it.view[1], Math.max(d, 3.2)), target };
  }
  const panel = $('#panel');
  function open(key, opener) {
    if (!byKey[key]) return;
    closeMenu(true);
    lastOpener = opener || null;
    focused = key;
    if (zoneMode) { zi = zoneOf(key); renderChips(); }
    document.body.classList.add('focused');
    controls.enabled = false;
    setHover(null); outline.selectedObjects = [];
    const v = focusView(key);
    fly(v.pos, v.target, focusShift());
    const i = ITEMS.findIndex(x => x.key === key);
    $('#panelBody').innerHTML = panelHTML(byKey[key]);
    $('#panelBody').scrollTop = 0;
    $('#panelCount').textContent = `${String(i + 1).padStart(2, '0')} / ${ITEMS.length}`;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('open'));
    history.replaceState(null, '', '#' + key);
    setTimeout(() => { if (focused === key) $('#backBtn').focus({ preventScroll: true, focusVisible: false }); }, 60);
  }
  function close() {
    if (!focused) return;
    const was = focused; focused = null;
    panel.classList.remove('open');
    setTimeout(() => { if (!focused) panel.hidden = true; }, 500);
    document.body.classList.remove('focused');
    outline.selectedObjects = [];
    if (zoneMode) { const v = zoneView(zi); fly(v.pos, v.target, v.sh); }
    else fly(sphPos(HOME.target, HOME.az, HOME.el, homeDist), HOME.target.clone(), homeShift, () => { controls.enabled = true; controls.update(); });
    history.replaceState(null, '', location.pathname);
    if (lastOpener && lastOpener.isConnected) lastOpener.focus({ preventScroll: true }); else document.activeElement?.blur();
  }
  const step = (d) => { const i = ITEMS.findIndex(x => x.key === focused); open(ITEMS[(i + d + ITEMS.length) % ITEMS.length].key); };
  $('#backBtn').onclick = close; $('#panelBody').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); }); $('#prevBtn').onclick = () => step(-1); $('#nextBtn').onclick = () => step(1);

  /* zones (phones) */
  let zoneMode = false, zi = 0;
  const zchips = $('#zchips'), leaders = $('#leaders');
  zchips.innerHTML = ZONES.map((z, i) => `<button data-z="${i}">${esc(z.name)}</button>`).join('');
  zchips.addEventListener('click', (e) => { const b = e.target.closest('button[data-z]'); if (b) goZone(+b.dataset.z); });
  function renderChips() {
    zchips.querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-current', i === zi ? 'true' : 'false'); if (i === zi) b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
  }
  function zoneArea() {
    const top = $('#hero').getBoundingClientRect().bottom + 14;
    const bot = $('#zonebar').getBoundingClientRect().top - 6;
    return { top, bot };
  }
  function zoneView(i) {
    const z = ZONES[i], { top, bot } = zoneArea(), H = innerHeight;
    const d = fitDist(z.r, 0.96, ((bot - top) / H) * 0.96);
    const target = W.island.localToWorld(new THREE.Vector3(...z.at));
    return { pos: sphPos(target, z.az, z.el, d), target, sh: { x: 0, y: -((top + bot) / 2 - H / 2) } };
  }
  function goZone(i, instant) {
    zi = (i + ZONES.length) % ZONES.length; renderChips();
    const v = zoneView(zi);
    if (instant) { camera.position.copy(v.pos); controls.target.copy(v.target); Object.assign(shift, v.sh); camera.lookAt(v.target); }
    else fly(v.pos, v.target, v.sh);
  }
  function setZoneMode(on) {
    zoneMode = on; document.body.classList.toggle('zoned', on);
    if (on) controls.enabled = false;
    leaders.innerHTML = ''; leaders._s = '';
    ITEMS.forEach(it => { it._w = 0; });
  }
  setZoneMode(isSmall());
  if (zoneMode) document.body.classList.add('flying');

  /* menu */
  const menu = $('#menu');
  function openMenu() { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); menu.querySelector('button[data-key]').focus(); }
  function closeMenu(silent) { if (menu.hidden) return; menu.classList.remove('open'); setTimeout(() => menu.hidden = true, 300); if (!silent) $('#menuBtn').focus(); }
  $('#menuBtn').onclick = openMenu; $('#menuClose').onclick = () => closeMenu();
  menu.addEventListener('click', (e) => { const b = e.target.closest('button[data-key]'); if (b) open(b.dataset.key, $('#menuBtn')); else if (e.target === menu) closeMenu(); });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('#doc').hidden) return closeDoc(); if (!menu.hidden) return closeMenu(); if (focused) return close(); }
    if (focused && !e.target.closest('input,textarea')) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }
  });

  /* resize */
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.setSize(w / 2, h / 2);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    layout();
    const wasZ = zoneMode; setZoneMode(isSmall());
    if (!focused && zoneMode) { goZone(zi, true); return; }
    if (!focused && wasZ && !zoneMode) { controls.enabled = true; camera.position.copy(sphPos(HOME.target, HOME.az, HOME.el, homeDist)); controls.target.copy(HOME.target); Object.assign(shift, homeShift); camera.lookAt(HOME.target); return; }
    if (focused) { const v = focusView(focused); camera.position.copy(v.pos); controls.target.copy(v.target); Object.assign(shift, focusShift()); camera.lookAt(v.target); }
    else { Object.assign(shift, homeShift); const off = camera.position.clone().sub(controls.target).setLength(homeDist); camera.position.copy(controls.target).add(off); }
  }
  addEventListener('resize', resize);

  /* loop */
  const clock = new THREE.Clock();
  let t = 0, running = true;
  const proj = new THREE.Vector3();
  function applyShift() {
    const w = innerWidth, h = innerHeight;
    if (Math.abs(shift.x) > 0.5 || Math.abs(shift.y) > 0.5) camera.setViewOffset(w, h, shift.x, shift.y, w, h);
    else camera.clearViewOffset();
  }
  function zonePins() {
    const keys = ZONES[zi].keys, W_ = innerWidth, { top, bot } = zoneArea();
    const boxes = [];
    for (const it of ITEMS) {
      const inZ = keys.includes(it.key);
      it.pin.classList.toggle('hide', !inZ);
      if (!inZ) continue;
      proj.copy(anchors[it.key].top); W.island.localToWorld(proj); proj.project(camera);
      const ax = (proj.x * 0.5 + 0.5) * W_, ay = (-proj.y * 0.5 + 0.5) * innerHeight;
      const w = it._w || (it._w = it.pin.offsetWidth) || 110, h = 40;
      boxes.push({ it, ax, ay, w, h, x: ax - w / 2, y: ay - h - 22 });
    }
    const clamp = (b) => { b.x = Math.min(Math.max(b.x, 10), W_ - 10 - b.w); b.y = Math.min(Math.max(b.y, top), bot - b.h); };
    boxes.forEach(clamp);
    for (let n = 0; n < 60; n++) {
      let moved = false;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 8, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 8;
        if (ox > 0 && oy > 0) {
          moved = true;
          if (oy < ox) { const s = oy / 2 * (a.y + a.h / 2 <= b.y + b.h / 2 ? -1 : 1); a.y += s; b.y -= s; }
          else { const s = ox / 2 * (a.x + a.w / 2 <= b.x + b.w / 2 ? -1 : 1); a.x += s; b.x -= s; }
          clamp(a); clamp(b);
        }
      }
      if (!moved) break;
    }
    let svg = '';
    for (const b of boxes) {
      b.it.pin.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0)`;
      const ex = Math.min(Math.max(b.ax, b.x + 18), b.x + b.w - 18), ey = b.y + b.h;
      svg += `<line x1="${b.ax.toFixed(1)}" y1="${b.ay.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/><circle cx="${b.ax.toFixed(1)}" cy="${b.ay.toFixed(1)}" r="3.5"/>`;
    }
    if (leaders._s !== svg) { leaders.innerHTML = svg; leaders._s = svg; }
  }
  function updatePins() {
    if (focused) { if (zoneMode && leaders._s) { leaders.innerHTML = ''; leaders._s = ''; } return; }
    if (zoneMode) return zonePins();
    const hr = isSmall() ? 10 : 14;
    for (const it of ITEMS) {
      proj.copy(anchors[it.key].top); W.island.localToWorld(proj); proj.project(camera);
      const x = (proj.x * 0.5 + 0.5) * innerWidth, y = (-proj.y * 0.5 + 0.5) * innerHeight;
      const off = proj.z > 1 || x < -40 || x > innerWidth + 40 || y < -40 || y > innerHeight + 40;
      it.pin.style.transform = `translate3d(${(x - hr).toFixed(1)}px,${(y - hr).toFixed(1)}px,0)`;
      it.pin.classList.toggle('hide', off);
    }
  }
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    t += reduced ? dt * 0.15 : dt;
    for (const f of W.anims) f(t, reduced ? dt * 0.15 : dt);
    if (moveQueued && !focused) { const [x, y] = moveQueued; moveQueued = null; setHover(pick(x, y)); }
    if (controls.enabled) controls.update();
    applyShift();
    updatePins();
    composer.render();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { running = false; clock.stop(); }
    else if (!running) { running = true; clock.start(); frame(); }
  });

  // first frame, then reveal + intro flight
  frame();
  requestAnimationFrame(() => {
    hideLoader();
    const home = sphPos(HOME.target, HOME.az, HOME.el, homeDist);
    if (zoneMode) goZone(0, reduced);
    else if (reduced) { camera.position.copy(home); controls.update(); }
    else {
      controls.enabled = false;
      fly(home, HOME.target.clone(), homeShift, () => { controls.enabled = true; controls.update(); });
    }
    const k = location.hash.slice(1);
    if (byKey[k]) setTimeout(() => open(k), reduced ? 0 : 900);
  });

  const api = {
    open, close,
    screen(key) { const p = anchors[key].center.clone(); W.island.localToWorld(p); p.project(camera); return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight }; },
    pinScreen(key) { const r = byKey[key].pin.getBoundingClientRect(); return { x: r.left + 14, y: r.top + 14 }; },
    info() { return renderer.info.render; },
  };
  window.__island = api;
  return api;
}

function makeGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,240,210,.9)'); g.addColorStop(0.15, 'rgba(255,200,150,.45)'); g.addColorStop(1, 'rgba(255,150,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
