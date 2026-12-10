// The park behind the page: a low-resolution canvas scaled up with crisp pixels.
// Pets walk along the path at the bottom of the screen, birds cross the sky, and the day moves
// from morning to evening as you scroll. Click or tap the grass to throw a ball for the dogs.

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function startPark({ canvas, sprites: S, icons: I, font, onReady, onPhase }) {
  const g = canvas.getContext("2d");
  let PX = 5, CW = 0, CH = 0, VW = 0, VH = 0, horizon = 0, groundY = 0, lanes = [];
  let trees = [], flowers = [], posts = [];

  function layout() {
    VW = innerWidth; VH = innerHeight;
    PX = VW < 760 ? 4 : 5;
    CW = Math.ceil(VW / PX); CH = Math.ceil(VH / PX);
    canvas.width = CW; canvas.height = CH;
    g.imageSmoothingEnabled = false;
    groundY = Math.round(CH - Math.max(30, Math.min(46, CH * 0.24)));
    horizon = groundY - Math.round(CH * 0.12);
    lanes = [groundY + 9, groundY + 20, groundY + 31].map((y) => Math.min(CH - 2, y));
    trees = []; flowers = []; posts = [];
    for (let x = 6; x < CW; x += Math.round(rnd(28, 52))) trees.push({ x, r: Math.round(rnd(6, 11)), h: Math.round(rnd(6, 12)), c: Math.random() < 0.5 ? "#4fa35a" : "#5fb768" });
    for (let i = 0; i < CW / 6; i++) flowers.push({ x: Math.round(rnd(0, CW)), y: Math.round(rnd(groundY + 2, CH)), c: ["#ffd23f", "#ffffff", "#ff7fa8", "#b48cff"][i % 4] });
    for (let x = 2; x < CW; x += 12) posts.push(x);
    if (!A.length) placeAnimals();
    else for (const a of A) a.x = clamp(a.x, 0, CW);
  }

  // ---------------------------------------------------------- animals
  const A = [], birds = [];
  function placeAnimals() {
    const m = innerWidth < 760;
    const add = (key, lane, speed, opts = {}) => A.push({ key, lane, x: rnd(10, CW - 10), dir: Math.random() < 0.5 ? 1 : -1, sp: speed * rnd(0.8, 1.2), state: "walk", until: rnd(2, 6), frame: 0, ft: rnd(0, 1), jump: 0, ...opts });
    add("golden", 2, 9, { dog: true });
    add("indie", 1, 11, { dog: true });
    add("beagle", 2, 8, { dog: true });
    add("ginger", 0, 5, { cat: true });
    add("rabbit", 1, 7, { hop: true });
    add("tortoise", 0, 1.2);
    if (!m) { add("pug", 1, 6, { dog: true }); add("grey", 0, 5, { cat: true }); add("indie", 2, 10, { dog: true }); }
    for (let i = 0; i < (m ? 2 : 4); i++) birds.push({ key: i % 2 ? "mynah" : "budgie", x: rnd(0, CW), y: 0, fy: rnd(0.12, 0.5), dir: Math.random() < 0.5 ? 1 : -1, sp: rnd(10, 18), ph: rnd(0, 6), perch: 0 });
  }

  // ---------------------------------------------------------- input
  const P = { x: -999, y: -999, on: false };
  let label = null, ball = null;
  const hearts = [];
  addEventListener("pointermove", (e) => { P.x = e.clientX / PX; P.y = e.clientY / PX; P.on = e.pointerType === "mouse"; hover(); }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.target.closest(".card, a, button, input, select, textarea, label, .top, summary")) return;
    const x = e.clientX / PX, y = e.clientY / PX;
    ball = { x, y: Math.min(y, groundY - 2), vx: rnd(-12, 12), vy: -20, bounce: 0, rest: false, t: 0 };
    for (const a of A) if (a.dog) { a.state = "chase"; a.until = 6; }
    for (const a of A) if (a.cat && Math.abs(a.x - x) < 30) { a.state = "walk"; a.dir = a.x < x ? -1 : 1; a.until = 2; a.sp0 = a.sp0 || a.sp; a.sp = a.sp0 * 3; }
    hover(true);
  }, { passive: true });
  function rectOf(a) { const s = S[a.key]; const y = lanes[a.lane] ?? groundY; return [a.x - s.w / 2, y - s.h - a.jump, s.w, s.h]; }
  function hover(force) {
    for (const a of [...A].reverse()) { const [x, y, w, h] = rectOf(a); if (P.x > x && P.x < x + w && P.y > y && P.y < y + h) { label = { a, t: 2.2 }; if (a.state !== "chase") { a.state = "sit"; a.until = 1.6; } return; } }
    if (force) label = null;
  }

  // ---------------------------------------------------------- update
  function update(dt, t) {
    if (ball) {
      ball.t += dt;
      const floor = lanes[1];
      if (!ball.rest) {
        ball.vy += 60 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.y >= floor) { ball.y = floor; ball.vy = -ball.vy * 0.45; ball.vx *= 0.7; if (Math.abs(ball.vy) < 4) { ball.rest = true; ball.vy = 0; } }
        ball.x = clamp(ball.x, 3, CW - 3);
      }
      if (ball.t > 9) ball = null;
    }
    for (const a of A) {
      const s = S[a.key];
      a.until -= dt;
      a.jump = Math.max(0, a.jump - dt * 14);
      if (a.state === "chase") {
        if (!ball) { a.state = "walk"; a.until = rnd(2, 4); }
        else {
          const dx = ball.x - a.x;
          a.dir = dx > 0 ? 1 : -1;
          a.x += a.dir * Math.min(Math.abs(dx), a.sp * 3.2 * dt);
          if (Math.abs(dx) < 3 && ball.rest) {
            hearts.push({ x: a.x, y: (lanes[a.lane] - s.h) - 4, t: 1.6 }); a.jump = 5;
            ball = null; for (const b of A) if (b.state === "chase") { b.state = "sit"; b.until = rnd(1.2, 2.4); }
          }
        }
      } else if (a.state === "sit") {
        if (a.until < 0) { a.state = "walk"; a.until = rnd(3, 8); if (Math.random() < 0.4) a.dir *= -1; }
      } else {
        a.x += a.dir * a.sp * dt * (a.hop ? (Math.sin(t * 9 + a.x) > 0 ? 1.6 : 0.2) : 1);
        if (a.until < 0) { a.state = "sit"; a.until = rnd(1.5, 4); if (a.sp0) { a.sp = a.sp0; a.sp0 = null; } }
        if (a.x < 6) { a.x = 6; a.dir = 1; } if (a.x > CW - 6) { a.x = CW - 6; a.dir = -1; }
      }
      // shy cats: keep away from the cursor
      if (a.cat && P.on) { const [x, y, w, h] = rectOf(a); const d = Math.hypot(P.x - (x + w / 2), P.y - (y + h / 2)); if (d < 16) { a.state = "walk"; a.dir = P.x < a.x ? 1 : -1; a.until = 1; } }
      const moving = a.state !== "sit";
      a.ft += dt * (a.state === "chase" ? 9 : a.key === "tortoise" ? 1.6 : 5);
      a.frame = moving ? Math.floor(a.ft) % 2 : 2;
    }
    for (const b of birds) {
      b.x += b.dir * b.sp * dt;
      if (b.x > CW + 12) { b.x = -12; b.fy = rnd(0.12, 0.5); } if (b.x < -12) { b.x = CW + 12; b.fy = rnd(0.12, 0.5); }
      b.y = horizon * b.fy + Math.sin(t * 2 + b.ph) * 2;
    }
    for (let i = hearts.length - 1; i >= 0; i--) { hearts[i].t -= dt; hearts[i].y -= 6 * dt; if (hearts[i].t < 0) hearts.splice(i, 1); }
    if (label) { label.t -= dt; if (label.t < 0) label = null; }
  }

  // ---------------------------------------------------------- draw
  const HEART = [".#.#.", "#####", "#####", ".###.", "..#.."];
  let phase = 0;
  function draw(t) {
    const f = phase;
    // sky: morning to evening
    const top = f < 0.6 ? mixc("#8fd3ff", "#7fb8ff", f / 0.6) : mixc("#7fb8ff", "#5d5aa8", (f - 0.6) / 0.4);
    const bot = f < 0.6 ? mixc("#fff3d6", "#e8f7ff", f / 0.6) : mixc("#e8f7ff", "#ffb27a", (f - 0.6) / 0.4);
    const grd = g.createLinearGradient(0, 0, 0, horizon);
    grd.addColorStop(0, top); grd.addColorStop(1, bot);
    g.fillStyle = grd; g.fillRect(0, 0, CW, horizon + 1);
    // sun arcs across the sky with the scroll
    const sx = Math.round(lerp(CW * 0.5, CW * 0.93, f)), sy = Math.round(horizon * (0.2 + f * 0.62)), r = 8;
    g.fillStyle = f > 0.7 ? "#ffd08a" : "#fff3b0";
    for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) if (x * x + y * y <= (r + 3) ** 2 && x * x + y * y > r * r && (x + y) % 2 === 0) g.fillRect(sx + x, sy + y, 1, 1);
    g.fillStyle = f > 0.7 ? "#ff9a4a" : "#ffd166";
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(sx - w, sy + y, w * 2, 1); }
    // clouds
    g.fillStyle = f > 0.75 ? "#ffe1cf" : "#ffffff";
    for (let i = 0; i < 5; i++) {
      const cx = Math.round(((i * 83 + t * (1.5 + i * 0.5)) % (CW + 60)) - 30), cy = Math.round(horizon * (0.14 + (i % 3) * 0.13));
      g.fillRect(cx, cy, 20, 3); g.fillRect(cx + 3, cy - 2, 11, 2); g.fillRect(cx + 7, cy - 4, 5, 2);
    }
    // far hills and trees
    const hillA = mixc("#a8dba0", "#8f9fc4", clamp((f - 0.6) / 0.4)), hillB = mixc("#7cc47f", "#6f8f9e", clamp((f - 0.6) / 0.4));
    for (let x = 0; x < CW; x++) {
      const h1 = Math.round(Math.sin(x * 0.035) * 5 + Math.sin(x * 0.011 + 1) * 7);
      g.fillStyle = hillA; g.fillRect(x, horizon - 8 + h1, 1, groundY);
    }
    for (const tr of trees) {
      const tx = tr.x, ty = horizon + 4 - Math.round(Math.sin(tr.x * 0.05) * 2);
      g.fillStyle = "#6b4a2a"; g.fillRect(tx, ty - tr.h, 2, tr.h);
      g.fillStyle = tr.c;
      for (let y = -tr.r; y <= tr.r; y++) { const w = Math.round(Math.sqrt(tr.r * tr.r - y * y)); g.fillRect(tx + 1 - w, ty - tr.h - tr.r + y, w * 2, 1); }
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(tx - Math.round(tr.r * 0.4), ty - tr.h - tr.r - Math.round(tr.r * 0.5), 3, 2);
    }
    for (let x = 0; x < CW; x++) {
      const h2 = Math.round(Math.sin(x * 0.02 + 2) * 3 + Math.sin(x * 0.07) * 1.5);
      g.fillStyle = hillB; g.fillRect(x, horizon + 6 + h2, 1, groundY);
    }
    // fence
    g.fillStyle = "#f2e3c4";
    g.fillRect(0, groundY - 6, CW, 1); g.fillRect(0, groundY - 3, CW, 1);
    for (const x of posts) { g.fillRect(x, groundY - 8, 2, 8); }
    // lawn and the walking path
    g.fillStyle = "#6cbf5e"; g.fillRect(0, groundY, CW, CH - groundY);
    for (let x = 0; x < CW; x += 2) { g.fillStyle = (x / 2) % 3 ? "#62b555" : "#78ca69"; g.fillRect(x, groundY + ((x * 7) % 5), 1, 1); }
    g.fillStyle = "#e9d6a8"; g.fillRect(0, lanes[0] - 2, CW, lanes[2] - lanes[0] + 4);
    g.fillStyle = "#dcc38e"; for (let x = 0; x < CW; x += 5) g.fillRect(x + ((x * 3) % 4), lanes[1] + ((x * 5) % 6) - 3, 1, 1);
    for (const fl of flowers) if (fl.y < lanes[0] - 3 || fl.y > lanes[2] + 3) { g.fillStyle = fl.c; g.fillRect(fl.x, fl.y, 1, 1); }
    if (f > 0.75) { g.fillStyle = `rgba(255,140,90,${(f - 0.75) * 0.5})`; g.fillRect(0, 0, CW, CH); }

    // birds
    for (const b of birds) { const s = S[b.key]; const img = (b.dir > 0 ? s.frames : s.flip)[Math.floor(t * 5 + b.ph) % 2]; g.drawImage(img, Math.round(b.x - s.w / 2), Math.round(b.y - s.h / 2)); }
    // pets, back lane first
    const sorted = [...A].sort((p, q) => p.lane - q.lane);
    for (const a of sorted) {
      const s = S[a.key]; const img = (a.dir > 0 ? s.frames : s.flip)[a.frame % s.frames.length];
      const y = lanes[a.lane];
      g.fillStyle = "rgba(60,80,40,.25)"; g.fillRect(Math.round(a.x - s.w / 2) + 2, y, s.w - 4, 1);
      g.drawImage(img, Math.round(a.x - s.w / 2), Math.round(y - s.h - a.jump));
    }
    // ball
    if (ball) { const b = I.ball.frames[0]; g.drawImage(b, Math.round(ball.x - 2), Math.round(ball.y - 5)); }
    // hearts
    for (const h of hearts) {
      g.fillStyle = `rgba(255,95,135,${Math.min(1, h.t)})`;
      HEART.forEach((row, ry) => { for (let rx = 0; rx < 5; rx++) if (row[rx] === "#") g.fillRect(Math.round(h.x) - 2 + rx, Math.round(h.y) + ry, 1, 1); });
    }
    // name tag
    if (label) {
      const a = label.a, name = S[a.key].name, w = font.measure(name) + 4;
      const [rx, ry, rw] = rectOf(a);
      const x = Math.round(clamp(rx + rw / 2, w / 2 + 2, CW - w / 2 - 2)), y = Math.round(ry - 13);
      g.fillStyle = "#10233f"; g.fillRect(x - (w >> 1) - 1, y - 1, w + 2, 11);
      g.fillStyle = "#fffaf0"; g.fillRect(x - (w >> 1), y, w, 9);
      font.draw(g, name, x - (w >> 1) + 2, y + 1, "#10233f");
      g.fillStyle = "#fffaf0"; g.fillRect(x - 1, y + 9, 3, 1); g.fillRect(x, y + 10, 1, 1);
    }
  }

  function readPhase() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    phase = clamp(scrollY / max);
    onPhase && onPhase(phase);
  }

  // ---------------------------------------------------------- loop
  let last = performance.now(), running = true, first = true, rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { layout(); if (reduced) { readPhase(); draw(0); } }, 150); });
  addEventListener("scroll", () => { if (reduced) { readPhase(); draw(0); } }, { passive: true });
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running && !reduced) { last = performance.now(); requestAnimationFrame(loop); } });
  layout();
  function loop(now) {
    if (!running) return;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    const t = now / 1000;
    readPhase();
    if (!reduced) update(dt, t); else if (first) update(0.016, t);
    draw(reduced ? 0 : t);
    if (first) { first = false; onReady && setTimeout(onReady, 250); }
    if (!reduced) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
