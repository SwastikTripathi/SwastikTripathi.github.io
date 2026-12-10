import * as THREE from "three";
import { boot as bootStore } from "./pages.js";
import { PRODUCTS, inr, addToCart } from "./store.js";
import { COLLECTIONS } from "./catalog.js";
import { paint } from "./art.js";

const projects = PRODUCTS.map((p) => ({ ...p, title: p.name, tagline: p.short, color: COLLECTIONS.find((c) => c.id === p.col).color }));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const n = projects.length;
const colName = (p) => COLLECTIONS.find((c) => c.id === p.col).name;

function render() {
  $("#chips").innerHTML = projects.map((p, i) => `<li><button type="button" data-open="${i}" style="--c:${p.color}"><i aria-hidden="true"></i>${esc(p.title)}</button></li>`).join("");
  $("#plist").innerHTML = COLLECTIONS.map((c) => `
    <li class="coll" style="--c:${c.color}"><p class="c-h"><span class="t">${esc(c.name)}</span><span class="g">${esc(c.line)}</span></p>
      <div class="c-items">${projects.map((p, i) => p.col !== c.id ? "" : `<button class="prow" type="button" data-open="${i}" aria-label="Quick view ${esc(p.title)}"><span class="n">${pad(i + 1)}</span><span class="t2">${esc(p.title)}</span><span class="g">${esc(p.short)}</span><span class="y">${inr(p.price)}</span></button>`).join("")}</div></li>`).join("");
  $("#sizes").innerHTML = [["Size 8", "14.7 mm across, a common index finger"], ["Size 12", "16.0 mm, our most ordered"], ["Size 16", "17.3 mm, a common thumb"], ["Free resizing", "Within 30 days, both ways shipped"]]
    .map(([t, m]) => `<li><div class="r"><span class="t">${esc(t)}</span><span class="m">${esc(m)}</span></div></li>`).join("");
  $("#words").innerHTML = [["Take it off to swim", "Chlorine and salt are hard on gold"], ["\u201CWore the Lehar ring every day for a year. Sent it back, came home looking new.\u201D", "Isha, Mumbai"], ["\u201CThe star pendant is tiny and perfect. My mother stole it.\u201D", "Aditi, Bengaluru"]]
    .map(([t, m]) => `<li><div class="r"><span class="t">${esc(t)}</span><span class="m">${esc(m)}</span></div></li>`).join("");
}
render();
bootStore();

// ------------------------------------------------------------ card art (canvas)
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
const hexRgb = (h) => { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const CREAM = [243, 235, 221];

function wrap(g, text, maxW) {
  const words = text.split(" "), lines = []; let line = "";
  words.forEach((w) => { const t = line ? line + " " + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
  if (line) lines.push(line); return lines;
}
function drawCard(p, i, W = 640, H = 860) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), col = hexRgb(p.color), r = rng(31 + i * 97), u = W / 640;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, `rgb(${col.map((v) => Math.round(v * 0.22 + 10)).join(",")})`);
  bg.addColorStop(0.6, "#0b0c13"); bg.addColorStop(1, "#08090e");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // still life of the piece
  { const sz = Math.round(W * 1.3), art = document.createElement("canvas"); art.width = art.height = sz;
    paint(art.getContext("2d"), p, sz, "gold", 0);
    g.save(); g.beginPath(); g.rect(0, 0, W, H * 0.62); g.clip(); g.drawImage(art, (W - sz) / 2, H * 0.31 - sz * 0.5, sz, sz); g.restore(); }
  // fade art into the text area
  const fd = g.createLinearGradient(0, H * 0.4, 0, H * 0.62); fd.addColorStop(0, "rgba(11,12,19,0)"); fd.addColorStop(1, "rgba(11,12,19,1)");
  g.fillStyle = fd; g.fillRect(0, H * 0.4, W, H * 0.22);
  // frame
  g.strokeStyle = rgba(CREAM, 0.22); g.lineWidth = 2 * u;
  g.beginPath(); g.roundRect(18 * u, 18 * u, W - 36 * u, H - 36 * u, 22 * u); g.stroke();
  // labels
  g.fillStyle = rgba(CREAM, 0.8); g.font = `500 ${19 * u}px "JetBrains Mono Variable", monospace`; g.textBaseline = "alphabetic";
  g.textAlign = "left"; g.fillText(colName(p).toUpperCase(), 44 * u, 66 * u);
  g.textAlign = "right"; g.fillStyle = rgba(col, 1); g.fillText(inr(p.price), W - 44 * u, 66 * u);
  // title
  g.textAlign = "left"; g.fillStyle = "#F3EBDD";
  let fs = 92 * u; g.font = `400 ${fs}px "Instrument Serif", Georgia, serif`;
  let tl = wrap(g, p.title, W - 88 * u);
  while ((tl.length > 2 || tl.some((l) => g.measureText(l).width > W - 88 * u)) && fs > 50 * u) { fs -= 6 * u; g.font = `400 ${fs}px "Instrument Serif", Georgia, serif`; tl = wrap(g, p.title, W - 88 * u); }
  let y = H * 0.6 + fs * 0.4;
  tl.forEach((l) => { g.fillText(l, 42 * u, y); y += fs * 0.92; });
  // tagline
  g.font = `400 ${27 * u}px "Inter Tight Variable", sans-serif`; g.fillStyle = rgba(CREAM, 0.72);
  y += 8 * u;
  wrap(g, p.tagline, W - 92 * u).slice(0, 3).forEach((l) => { g.fillText(l, 44 * u, y); y += 36 * u; });
  // role
  g.font = `500 ${16 * u}px "JetBrains Mono Variable", monospace`; g.fillStyle = rgba(CREAM, 0.5);
  g.fillText("18K GOLD VERMEIL · 925 SILVER", 44 * u, H - 48 * u);
  g.fillStyle = rgba(col, 1); g.beginPath(); g.arc(W - 52 * u, H - 54 * u, 8 * u, 0, 7); g.fill();
  return c;
}
function drawBack(p) {
  const W = 320, H = 430, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), col = hexRgb(p.color);
  g.fillStyle = `rgb(${col.map((v) => Math.round(v * 0.12 + 9)).join(",")})`; g.fillRect(0, 0, W, H);
  g.strokeStyle = rgba(col, 0.5); g.lineWidth = 2; g.beginPath(); g.roundRect(10, 10, W - 20, H - 20, 12); g.stroke();
  g.fillStyle = rgba(col, 0.85); g.font = `italic 400 64px "Instrument Serif", serif`; g.textAlign = "center"; g.fillText("T", W / 2, H / 2 + 20);
  g.fillStyle = rgba(CREAM, 0.45); g.font = `500 12px "JetBrains Mono Variable", monospace`; g.fillText(p.title.toUpperCase(), W / 2, H - 40);
  return c;
}
function drawHeadline(mobile) {
  const W = 2048, H = 920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#F3EBDD"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.font = `400 ${mobile ? 360 : 340}px "Instrument Serif", Georgia, serif`;
  g.fillText("Tara", W / 2 - 170, 380);
  g.font = `italic 400 ${mobile ? 360 : 340}px "Instrument Serif", Georgia, serif`;
  g.fillText("Atelier", W / 2 + 150, 700);
  g.font = `500 34px "JetBrains Mono Variable", monospace`; g.fillStyle = "rgba(243,235,221,.6)";
  g.fillText("RINGS  ·  EARRINGS  ·  NECKLACES  ·  JAIPUR", W / 2, 840);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { tex: t, aspect: W / H };
}

// ------------------------------------------------------------ dialog
const dlg = $("#dlg"); let cur = -1, lastFocus = null, cardCanvases = [];
function openProject(i) {
  cur = (i + n) % n; const p = projects[cur];
  $("#d-meta").textContent = `${colName(p)} collection · ${pad(cur + 1)} / ${pad(n)}`;
  $("#d-title").textContent = p.title; $("#d-tag").textContent = p.short; $("#d-blurb").textContent = (p.story ? p.story[1] + " " : "") + "18k gold vermeil on recycled 925 silver, made by hand in Jaipur.";
  $("#d-price").textContent = inr(p.price);
  $("#d-visit").href = `product.html?id=${p.id}`;
  const needs = (p.options || []).some((o) => o.required);
  $("#d-add").hidden = needs; $("#d-visit").textContent = needs ? "Choose finish and size" : "See details";
  const dc = $("#d-img"), src = cardCanvases[cur] || drawCard(p, cur);
  dc.width = src.width; dc.height = Math.round(src.width * 2.2 / 3);
  dc.getContext("2d").drawImage(src, 0, -Math.round(src.width * 0.13));
  if (dlg.hidden) { lastFocus = document.activeElement; dlg.hidden = false; document.body.style.overflow = "hidden"; $(".dlg-x").focus(); }
  $$("#chips button").forEach((b, k) => b.classList.toggle("on", k === cur));
}
function closeDlg() { dlg.hidden = true; document.body.style.overflow = ""; cur = -1; $$("#chips button").forEach((b) => b.classList.remove("on")); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
dlg.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDlg(); });
$("#d-prev").addEventListener("click", () => openProject(cur - 1));
$("#d-next").addEventListener("click", () => openProject(cur + 1));
$("#d-add").addEventListener("click", () => { addToCart(projects[cur].id); });
addEventListener("keydown", (e) => {
  if (dlg.hidden) return;
  if (e.key === "Escape") closeDlg();
  else if (e.key === "ArrowRight") openProject(cur + 1);
  else if (e.key === "ArrowLeft") openProject(cur - 1);
  else if (e.key === "Tab") {
    const f = $$("button:not([hidden]), a[href]", dlg).filter((x) => !x.hidden && x.offsetParent !== null);
    if (!f.length) return; const a = f[0], b = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
  }
});
document.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) openProject(+b.dataset.open); });

// ------------------------------------------------------------ spiral
function createSpiral() {
  const canvas = $("#gl");
  const mobile = innerWidth < 720 || coarse;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b0d16, 10.5, 19);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  // stars
  {
    const N = mobile ? 350 : 700, pos = new Float32Array(N * 3), r = rng(7);
    for (let i = 0; i < N; i++) { const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), d = 22 + r() * 18; pos[i * 3] = Math.sin(b) * Math.cos(a) * d; pos[i * 3 + 1] = Math.cos(b) * d * 0.6; pos[i * 3 + 2] = -Math.abs(Math.sin(b) * Math.sin(a) * d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf3ebdd, size: mobile ? 0.09 : 0.07, transparent: true, opacity: 0.55, fog: false, sizeAttenuation: true })));
  }
  // faint helix guide line
  const guide = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf3ebdd, transparent: true, opacity: 0.09 }));
  scene.add(guide);

  // headline
  const hl = drawHeadline(mobile);
  const hw = mobile ? 3.3 : 6.2;
  const head = new THREE.Mesh(new THREE.PlaneGeometry(hw, hw / hl.aspect), new THREE.MeshBasicMaterial({ map: hl.tex, transparent: true, depthWrite: false, fog: false }));
  scene.add(head);

  // cards
  const CW = mobile ? 1.0 : 1.5, CH = CW * 860 / 640;
  const geo = new THREE.PlaneGeometry(CW, CH);
  const cards = projects.map((p, i) => {
    const cv = drawCard(p, i); cardCanvases[i] = cv;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const bt = new THREE.CanvasTexture(drawBack(p)); bt.colorSpace = THREE.SRGBColorSpace;
    const front = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.FrontSide }));
    const back = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: bt, transparent: true, side: THREE.FrontSide }));
    back.rotation.y = Math.PI;
    const g = new THREE.Group(); g.add(front, back); scene.add(g);
    front.userData.i = i;
    return { g, front, back, hover: 0 };
  });

  const R = mobile ? 1.95 : 3.85, dTheta = (Math.PI * 2) / 5.2, dY = mobile ? 0.6 : 0.58;
  // guide geometry
  { const pts = []; for (let s = -n / 2; s <= n / 2; s += 0.05) pts.push(new THREE.Vector3(Math.sin(s * dTheta) * R, -s * dY, Math.cos(s * dTheta) * R)); guide.geometry.setFromPoints(pts); }

  let W = 0, H = 0;
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H;
    camera.fov = mobile ? 44 : 35;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0.15, mobile ? 9.6 : 11.6); camera.lookAt(0, 0, 0);
  }
  resize(); addEventListener("resize", resize);

  // interaction
  const track = $("#hero"); let pT = 0, pS = 0, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(track);
  const readScroll = () => { const r = track.getBoundingClientRect(); pT = clamp(-r.top / (r.height - innerHeight)); };
  addEventListener("scroll", readScroll, { passive: true }); readScroll();
  let drag = null, dragOff = 0, vel = 0, hovered = -1;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9);
  const tip = $("#tip");
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId, t: performance.now() }; vel = 0; });
  addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx);
      if (drag.moved > 6) { canvas.classList.add("drag"); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } }
      const d = -dx * (mobile ? 0.012 : 0.0065); dragOff += d; vel = d;
    }
  }, { passive: true });
  const endDrag = (e) => {
    if (!drag) return;
    const click = drag.moved < 6 && performance.now() - drag.t < 600;
    drag = null; canvas.classList.remove("drag");
    if (click && e.type === "pointerup") {
      const r = canvas.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(cards.filter((c) => c.g.visible).map((c) => c.front))[0];
      if (hit && hit.object.material.opacity > 0.3) openProject(hit.object.userData.i);
    }
  };
  addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => { mouse.set(-9, -9); });

  let last = performance.now(), auto = 0, off = 0;
  const v3 = new THREE.Vector3();
  const prog = $("#prog");
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || !dlg.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced) auto += dt * 0.16;
    if (!drag) { dragOff += vel; vel *= 0.93; }
    pS += (pT - pS) * (reduced ? 1 : 1 - Math.pow(0.002, dt));
    const target = auto + pS * n + dragOff;
    off += (target - off) * (reduced ? 1 : 1 - Math.pow(0.001, dt));
    prog.style.transform = `scaleX(${pS})`;
    head.position.y = 0.05; head.rotation.y = Math.sin(now * 0.0003) * 0.05;
    guide.rotation.y = 0;

    // hover
    ray.setFromCamera(mouse, camera);
    const hit = coarse ? null : ray.intersectObjects(cards.map((c) => c.front))[0];
    const h = hit && hit.object.material.opacity > 0.3 ? hit.object.userData.i : -1;
    if (h !== hovered) {
      hovered = h; canvas.classList.toggle("hover", h >= 0);
      tip.classList.toggle("on", h >= 0);
      if (h >= 0) { tip.querySelector("b").textContent = projects[h].title; tip.querySelector("span").textContent = projects[h].tagline + " · Click to open"; }
    }
    cards.forEach((c, i) => {
      let s = ((i - off) % n + n) % n; if (s > n / 2) s -= n;
      const th = s * dTheta, y = -s * dY;
      c.hover += ((i === hovered ? 1 : 0) - c.hover) * 0.15;
      const rr = R + c.hover * 0.35;
      c.g.position.set(Math.sin(th) * rr, y, Math.cos(th) * rr);
      c.g.rotation.set(0, th, 0);
      c.g.scale.setScalar(1 + c.hover * 0.1);
      const fade = clamp((n / 2 - Math.abs(s)) / 1.4);
      c.front.material.opacity = fade; c.back.material.opacity = fade * 0.9;
      c.g.visible = fade > 0.01;
    });
    if (hovered >= 0) {
      const c = cards[hovered]; v3.set(0, CH * 0.55, 0); c.g.localToWorld(v3); v3.project(camera);
      tip.style.left = ((v3.x * 0.5 + 0.5) * W) + "px"; tip.style.top = ((-v3.y * 0.5 + 0.5) * H) + "px";
    }
    renderer.render(scene, camera);
  }
  return { start: () => requestAnimationFrame(frame) };
}

// ------------------------------------------------------------ boot
const loader = $("#loader");
const done = () => { loader.classList.add("gone"); setTimeout(() => loader.remove(), 900); };
const failsafe = setTimeout(done, 6000);
(async () => {
  try {
    await Promise.race([Promise.all([document.fonts.load('400 100px "Instrument Serif"'), document.fonts.load('italic 400 100px "Instrument Serif"'), document.fonts.load('400 20px "Inter Tight Variable"'), document.fonts.load('500 20px "JetBrains Mono Variable"')]), new Promise((r) => setTimeout(r, 2500))]);
  } catch (e) { /* fallback fonts */ }
  try { createSpiral().start(); } catch (e) { console.warn("WebGL unavailable", e); document.body.classList.add("no-gl"); }
  clearTimeout(failsafe); setTimeout(done, 200);
})();
