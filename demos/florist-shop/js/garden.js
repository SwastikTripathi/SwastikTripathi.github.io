// A field of baked flowers on two canvases (behind and in front of the type).
// Flowers flee the pointer, spin, shed petals, then drift home on a soft spring.
import { bake, bakePetal } from "./flowers.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export function createGarden({ host, back, front, layout, reduced = false, mobile = false, onStir }) {
  const bctx = back.getContext("2d"), fctx = front.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, flowers = [], petals = [], petalSprites = [];
  let running = false, visible = true, raf = 0, last = 0, clock = 0, bornAt = 0;
  const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, active: false, nx: 0.5, ny: 0.5, sx: 0.5, sy: 0.5, lastMove: 0 };
  let stir = 0;

  function size() {
    const r = host.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    for (const cv of [back, front]) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + "px"; cv.style.height = H + "px";
    }
  }

  function build() {
    size();
    const specs = layout(W, H);
    const prev = flowers;
    flowers = specs.map((s, i) => {
      const sp = bake({ kind: s.kind, size: s.size, dpr, blur: s.blur || 0, color: s.color });
      const old = prev[i];
      return {
        ...s, sprite: sp,
        hx: s.x, hy: s.y, x: old ? old.x : s.x, y: old ? old.y : s.y, vx: 0, vy: 0,
        a: s.rot ?? Math.random() * 6.28, ha: 0, va: 0, phase: Math.random() * 6.28,
        z: s.z ?? 1, delay: s.delay ?? i * 0.03, mass: 0.6 + (s.size / 220),
      };
    });
    flowers.forEach((f) => (f.ha = f.a));
    petalSprites = ["blush", "madder", "lilac", "ivory", "coral", "butter"].map((c) => bakePetal(c, dpr, mobile ? 14 : 18));
  }

  function hit(x, y, vx, vy) {
    const sp = Math.min(Math.hypot(vx, vy), 50);
    for (const f of flowers) {
      const R = (mobile ? 130 : 190) + f.size * 0.5;
      const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1;
      if (d > R) continue;
      const fall = (1 - d / R) ** 1.6;
      const s = fall * (1.4 + sp * 0.16) * (0.75 + f.z * 0.35) / f.mass;
      f.vx += (dx / d) * s + vx * fall * 0.18;
      f.vy += (dy / d) * s + vy * fall * 0.18;
      f.va += ((dx * vy - dy * vx) / (d * 60)) * fall * 0.5;
      if (s > 3.2 && petals.length < (mobile ? 40 : 90) && Math.random() < 0.22) shed(f, dx / d, dy / d, s * 0.6);
      stir = Math.min(1, stir + fall * 0.05);
    }
  }

  function shed(f, nx, ny, s) {
    const n = 1 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) {
      petals.push({
        x: f.x + (Math.random() - 0.5) * f.size * 0.4, y: f.y + (Math.random() - 0.5) * f.size * 0.4,
        vx: nx * s * 0.8 + (Math.random() - 0.5) * 2, vy: ny * s * 0.8 - Math.random() * 1.5,
        a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.2, life: 1, flip: Math.random() * 6.28,
        sp: petalSprites[(Math.random() * petalSprites.length) | 0],
      });
    }
  }

  function burst(x, y) {
    const R = mobile ? 360 : 560;
    for (const f of flowers) {
      const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1;
      if (d > R) continue;
      const fall = 1 - d / R, s = (mobile ? 22 : 30) * fall * (0.7 + f.z * 0.3) / f.mass;
      f.vx += (dx / d) * s; f.vy += (dy / d) * s - fall * 4;
      f.va += (Math.random() - 0.5) * 0.5 * fall;
      if (petals.length < 140) shed(f, dx / d, dy / d, 3 + s * 0.4);
    }
  }

  function step(dt) {
    clock += dt;
    const k = 60 * dt; // frame-normalised
    const t = clock;
    // pointer parallax target
    ptr.sx += (ptr.nx - ptr.sx) * 0.05 * k; ptr.sy += (ptr.ny - ptr.sy) * 0.05 * k;
    if (ptr.active) hit(ptr.x, ptr.y, ptr.vx, ptr.vy);
    ptr.vx *= 0.5; ptr.vy *= 0.5;
    if (performance.now() - ptr.lastMove > 120) ptr.active = false;
    stir *= Math.pow(0.96, k);

    for (const f of flowers) {
      const swayX = Math.sin(t * 0.55 + f.phase) * 5 * f.z, swayY = Math.cos(t * 0.42 + f.phase * 1.3) * 4 * f.z;
      const spring = 0.0062 * k, damp = Math.pow(0.935, k);
      f.vx += (f.hx + swayX - f.x) * spring; f.vy += (f.hy + swayY - f.y) * spring;
      f.va += (f.ha + Math.sin(t * 0.35 + f.phase) * 0.08 - f.a) * 0.006 * k;
      f.vx *= damp; f.vy *= damp; f.va *= Math.pow(0.94, k);
      f.vx = clamp(f.vx, -40, 40); f.vy = clamp(f.vy, -40, 40); f.va = clamp(f.va, -0.4, 0.4);
      f.x += f.vx * k; f.y += f.vy * k; f.a += f.va * k;
    }
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.vy += 0.045 * k; p.vx *= Math.pow(0.975, k); p.vy *= Math.pow(0.975, k);
      p.vx += Math.sin(t * 2 + p.flip) * 0.04 * k;
      p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k; p.flip += 0.08 * k;
      p.life -= 0.0055 * k;
      if (p.life <= 0 || p.y > H + 40) petals.splice(i, 1);
    }
    if (onStir) onStir(stir);
  }

  function draw() {
    const now = clock - bornAt;
    for (const [ctx, layer] of [[bctx, 0], [fctx, 1]]) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const f of flowers) {
        if (f.layer !== layer) continue;
        const g = reduced ? 1 : clamp((now - f.delay) / 1.1, 0, 1);
        if (g <= 0) continue;
        const s = reduced ? 1 : easeOutBack(g);
        const px = (ptr.sx - 0.5) * -26 * (f.z - 0.4), py = (ptr.sy - 0.5) * -18 * (f.z - 0.4);
        ctx.setTransform(dpr * s, 0, 0, dpr * s, (f.x + px) * dpr, (f.y + py) * dpr);
        ctx.rotate(f.a + (1 - g) * -1.2);
        ctx.globalAlpha = Math.min(1, g * 1.6) * (f.alpha ?? 1);
        const h = f.sprite.half;
        ctx.drawImage(f.sprite.canvas, -h, -h, h * 2, h * 2);
      }
      ctx.globalAlpha = 1;
    }
    for (const p of petals) {
      fctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr);
      fctx.rotate(p.a); fctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.8 + 0.2);
      fctx.globalAlpha = clamp(p.life * 1.4, 0, 1);
      const h = p.sp.half; fctx.drawImage(p.sp.canvas, -h, -h, h * 2, h * 2);
    }
    fctx.globalAlpha = 1;
  }

  function frame(ts) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    step(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function play() { if (!running && visible && !document.hidden && !reduced) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
  function pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

  // ---- input
  function local(cx, cy) { const r = host.getBoundingClientRect(); return [cx - r.left, cy - r.top]; }
  function move(cx, cy) {
    const [x, y] = local(cx, cy);
    if (ptr.x > -9000) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; }
    ptr.x = x; ptr.y = y; ptr.active = true; ptr.lastMove = performance.now();
    ptr.nx = clamp(x / W, 0, 1); ptr.ny = clamp(y / H, 0, 1);
  }
  if (!reduced) {
    addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") move(e.clientX, e.clientY); }, { passive: true });
    host.addEventListener("pointerleave", () => { ptr.active = false; ptr.x = -9999; });
    host.addEventListener("touchstart", (e) => { const t = e.touches[0]; ptr.x = -9999; move(t.clientX, t.clientY); }, { passive: true });
    host.addEventListener("touchmove", (e) => { const t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });
    host.addEventListener("click", (e) => {
      if (e.target.closest("a,button")) return;
      const [x, y] = local(e.clientX, e.clientY); burst(x, y);
    });
  }
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : pause(); });
  io.observe(host);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  let rt = 0, lastW = 0;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const w = Math.round(host.getBoundingClientRect().width);
      if (Math.abs(w - lastW) < 40 && !reduced) { size(); const specs = layout(W, H); specs.forEach((s, i) => { if (flowers[i]) { flowers[i].hx = s.x; flowers[i].hy = s.y; } }); return; }
      lastW = w; build(); if (reduced) draw();
    }, 180);
  });

  build(); lastW = W;
  bornAt = clock;
  if (reduced) draw(); else play();

  return {
    burst, play, pause,
    rebloom() { bornAt = clock; },
    scatterFrom(x, y) { burst(x, y); },
    get count() { return flowers.length; },
  };
}
