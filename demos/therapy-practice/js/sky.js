// Below the hero the lens keeps working: wherever the pointer goes, a faint
// field of stars shows through the dark gallery wall. Cheap 2D canvas, drawn
// only while the lens is visible.

export function startSky({ reduced }) {
  const cv = document.getElementById("sky");
  const hero = document.getElementById("hero");
  if (!cv) return;
  const g = cv.getContext("2d");
  const tile = document.createElement("canvas");
  const tg = tile.getContext("2d");
  let W = 0, H = 0, dpr = 1;

  function bake() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    tile.width = cv.width; tile.height = cv.height;
    tg.setTransform(dpr, 0, 0, dpr, 0, 0);
    tg.clearRect(0, 0, W, H);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // nebula wash, drawn with vertical wrap so the tile repeats without a seam
    for (let i = 0; i < 5; i++) {
      const x = rnd() * W, y = rnd() * H, r = 160 + rnd() * 320;
      const hue = rnd() < 0.5 ? "120,80,200" : "70,110,220";
      for (const oy of [-H, 0, H]) {
        const gr = tg.createRadialGradient(x, y + oy, 0, x, y + oy, r);
        gr.addColorStop(0, `rgba(${hue},0.24)`); gr.addColorStop(1, `rgba(${hue},0)`);
        tg.fillStyle = gr; tg.fillRect(x - r, y + oy - r, r * 2, r * 2);
      }
    }
    const n = Math.round((W * H) / 900);
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * H, b = rnd();
      const s = b > 0.985 ? 1.7 : b > 0.9 ? 1.1 : 0.7;
      tg.globalAlpha = 0.5 + rnd() * 0.5;
      tg.fillStyle = rnd() < 0.7 ? "#dfe6ff" : rnd() < 0.5 ? "#ffe3bd" : "#c9b4ff";
      tg.beginPath(); tg.arc(x, y, s, 0, 6.283); tg.fill();
      if (b > 0.985) { tg.globalAlpha = 0.15; tg.beginPath(); tg.arc(x, y, 4, 0, 6.283); tg.fill(); }
    }
    tg.globalAlpha = 1;
  }
  bake();
  addEventListener("resize", bake);

  const lens = { x: -999, y: -999, tx: -999, ty: -999, a: 0, ta: 0 };
  let lastMove = 0, running = false, touchTimer = 0;
  const R = () => Math.min(240, Math.max(130, Math.min(W, H) * 0.26));
  const overHero = (y) => { const r = hero.getBoundingClientRect(); return y < r.bottom; };

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    lens.tx = e.clientX; lens.ty = e.clientY;
    if (lens.a < 0.02) { lens.x = lens.tx; lens.y = lens.ty; }
    lens.ta = overHero(e.clientY) ? 0 : 1; lastMove = performance.now(); kick();
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    lens.tx = lens.x = e.clientX; lens.ty = lens.y = e.clientY;
    lens.ta = overHero(e.clientY) ? 0 : 1; lastMove = performance.now();
    clearTimeout(touchTimer); touchTimer = setTimeout(() => { lens.ta = 0; kick(); }, 1400); kick();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { lens.ta = 0; kick(); });
  addEventListener("scroll", () => { if (lens.a > 0 || lens.ta > 0) { lens.ta = overHero(lens.ty) ? 0 : lens.ta; kick(); } }, { passive: true });

  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = 1 - Math.exp(-dt * 12);
    lens.x += (lens.tx - lens.x) * k; lens.y += (lens.ty - lens.y) * k;
    lens.a += (lens.ta - lens.a) * (1 - Math.exp(-dt * 5));
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    if (lens.a > 0.01) {
      const r = R(), x = lens.x, y = lens.y;
      const off = reduced ? 0 : (scrollY * 0.25) % H;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.save();
      g.beginPath(); g.arc(x, y, r, 0, 6.283); g.clip();
      // tile the baked field vertically with a slow parallax
      for (let ty = -off; ty < H; ty += H) g.drawImage(tile, 0, 0, tile.width, tile.height, 0, ty, W, H);
      g.globalCompositeOperation = "destination-in";
      const m = g.createRadialGradient(x, y, 0, x, y, r);
      m.addColorStop(0, `rgba(0,0,0,${lens.a})`); m.addColorStop(0.55, `rgba(0,0,0,${lens.a * 0.75})`); m.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
      g.strokeStyle = `rgba(201,168,106,${0.16 * lens.a})`; g.lineWidth = 1;
      g.beginPath(); g.arc(x, y, r * 0.62, 0, 6.283); g.stroke();
    }
    const busy = Math.abs(lens.ta - lens.a) > 0.005 || Math.hypot(lens.tx - lens.x, lens.ty - lens.y) > 0.3;
    if (busy && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
}
