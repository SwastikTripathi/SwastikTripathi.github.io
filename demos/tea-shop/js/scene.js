// A procedural tree on a hill that lives through four seasons.
// Winter: bare branches with snow caps, snowfall. Spring: blossoms open, flowers grow from the hill.
// Summer: full green canopy, warm motes. Autumn: leaves turn, then blow away when winter comes.

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

export const SEASONS = {
  winter: { skyTop: "#bccbdb", skyBot: "#eef2f5", hill: "#f6f8fb", hill2: "#e3e9f0", bark: "#4a3f3a", sun: "#fdfbf5", sunA: 0.7, wind: 0.25 },
  spring: { skyTop: "#f3d9df", skyBot: "#fdf5ef", hill: "#b7d98b", hill2: "#9cc878", bark: "#5a4636", sun: "#fff4e0", sunA: 0.6, wind: 0.2 },
  summer: { skyTop: "#ffd98f", skyBot: "#fff4dc", hill: "#8dbf5f", hill2: "#77ad4c", bark: "#5b4331", sun: "#fff1b8", sunA: 1, wind: 0.12 },
  autumn: { skyTop: "#efc19a", skyBot: "#fbece0", hill: "#d8a35a", hill2: "#c98f45", bark: "#4f3a2c", sun: "#ffe3c2", sunA: 0.75, wind: 0.6 },
};
const LEAF = {
  spring: ["#a8d673", "#c2e38f"],
  summer: ["#3f7f33", "#4f9a3c", "#62ad48", "#2f6b2a"],
  autumn: ["#d9552b", "#e8892c", "#f2b134", "#b23a1f", "#c9661f"],
};
const BLOSSOM = ["#f7b6c8", "#fbd3de", "#ffffff", "#f29bb5"];

function seeded(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export function createScene(canvas) {
  const g = canvas.getContext("2d");
  const DPR = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
  let W = 0, H = 0, small = false;
  let segs = [], slots = [], flowers = [], parts = [], groundY = 0, base = { x: 0, y: 0 };
  let season = "winter", from = SEASONS.winter, mixT = 1;
  let skyTop = hex(from.skyTop), skyBot = hex(from.skyBot), hill = hex(from.hill), hill2 = hex(from.hill2), bark = hex(from.bark);
  let snowCap = 1, sunA = from.sunA, baseWind = from.wind, gust = 0, pwind = 0;
  const pointer = { x: -1, y: -1, vx: 0 };

  // blossom sprite
  const blossom = (col) => {
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const x = c.getContext("2d"); x.translate(16, 16); x.fillStyle = col;
    for (let i = 0; i < 5; i++) { x.rotate((Math.PI * 2) / 5); x.beginPath(); x.ellipse(0, -7, 5, 7.5, 0, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = "#f6c04a"; x.beginPath(); x.arc(0, 0, 3.2, 0, Math.PI * 2); x.fill();
    return c;
  };
  const BL = BLOSSOM.map(blossom);

  // ---------------------------------------------------------- build
  function build() {
    W = innerWidth; H = innerHeight; small = W < 760;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    groundY = small ? H * 0.44 : H * 0.84;
    base = { x: small ? W * 0.56 : W * 0.71, y: groundY + (small ? 4 : 8) };
    const rnd = seeded(20261210);
    segs = []; slots = [];
    const trunk = small ? Math.min(H * 0.078, W * 0.19) : H * 0.18;
    const maxD = small ? 8 : 9;
    const grow = (x, y, ang, len, w, d, parent) => {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      const s = { x1: x, y1: y, x2, y2, ang, len, w, d, parent, kids: [] };
      segs.push(s);
      if (parent) parent.kids.push(s);
      if (d >= maxD || len < 4) {
        // leaf slots around the tip
        const n = small ? 3 : 4;
        for (let i = 0; i < n; i++) slots.push(slot(s, rnd, 0.55 + rnd() * 0.45, rnd));
        return;
      }
      if (d >= maxD - 3) for (let i = 0; i < 2; i++) slots.push(slot(s, rnd, rnd(), rnd));
      const spread = 0.42 + rnd() * 0.25;
      const k = d < 2 ? 2 : rnd() < 0.18 ? 3 : 2;
      for (let i = 0; i < k; i++) {
        const a = ang + (k === 2 ? (i ? spread : -spread * 0.9) : (i - 1) * spread) + (rnd() - 0.5) * 0.3 - (ang + Math.PI / 2) * 0.12;
        grow(x2, y2, a, len * (0.72 + rnd() * 0.12), w * 0.68, d + 1, s);
      }
    };
    grow(base.x, base.y, -Math.PI / 2 - 0.04, trunk, small ? 11 : 20, 0, null);
    // flowers along the hill (spring/summer)
    flowers = [];
    const nf = small ? 12 : 26;
    for (let i = 0; i < nf; i++) {
      const fx = small ? rnd() * W : rnd() * W * 0.98;
      if (Math.abs(fx - base.x) < 30) continue;
      flowers.push({ x: fx, h: 18 + rnd() * (small ? 26 : 46), col: ["#e86a92", "#f6c04a", "#ffffff", "#c779d0", "#ff8a5c"][i % 5], ph: rnd() * 6, g: 0, open: 0, delay: rnd() * 1.2, type: i % 3 });
    }
    setSeason(season, true);
  }
  function slot(s, rnd, along, r2) {
    return { s, along, off: (r2() - 0.5) * 18, side: (rnd() - 0.5) * 2, rot: rnd() * Math.PI * 2, size: 0, target: 0, col: hex("#4f9a3c"), tcol: hex("#4f9a3c"), kind: 0, tkind: 0, delay: 0, seed: rnd(), bl: Math.floor(rnd() * BL.length) };
  }
  const hillY = (x) => groundY + Math.sin(x * 0.004 + 1.2) * (small ? 8 : 16) + Math.pow((x - base.x) / W, 2) * (small ? 60 : 110);

  // ---------------------------------------------------------- season change
  function setSeason(next, instant = reduced) {
    const prev = season; season = next;
    const S = SEASONS[next];
    from = { skyTop, skyBot, hill, hill2, bark, sunA, baseWind };
    mixT = instant ? 1 : 0;
    for (const sl of slots) {
      const dist = Math.hypot(sl.s.x2 - base.x, sl.s.y2 - base.y) / (H * 0.5);
      sl.delay = instant ? 0 : dist * 0.5 + sl.seed * 0.35;
      if (next === "winter") {
        if (sl.size > 0.15 && !instant) blowAway(sl, prev);
        sl.target = 0; sl.size = 0;
      } else if (next === "spring") {
        const isBlossom = sl.seed < 0.66;
        sl.tkind = isBlossom ? 1 : 0;
        sl.target = isBlossom ? 0.9 + sl.seed * 0.3 : 0.55;
        sl.tcol = hex(LEAF.spring[Math.floor(sl.seed * 7) % 2]);
        if (sl.kind !== sl.tkind) sl.size = Math.min(sl.size, 0.01);
        sl.kind = sl.tkind;
      } else if (next === "summer") {
        sl.tkind = 0; sl.target = 0.95 + sl.seed * 0.25;
        sl.tcol = hex(LEAF.summer[Math.floor(sl.seed * 13) % 4]);
        if (sl.kind !== 0) { sl.size = 0; sl.col = sl.tcol; }
        sl.kind = 0;
        if (sl.size < 0.05) sl.col = hex("#a8d673");
      } else {
        sl.tkind = 0; sl.target = sl.seed < 0.2 ? 0 : 0.9 + sl.seed * 0.25;
        sl.tcol = hex(LEAF.autumn[Math.floor(sl.seed * 17) % 5]);
        if (sl.kind !== 0) { sl.size = 0; sl.col = hex(LEAF.summer[1]); }
        sl.kind = 0;
        sl.delay = instant ? 0 : sl.seed * 0.8;
      }
      if (instant) { sl.size = sl.target; sl.col = sl.tcol; sl.kind = sl.tkind; }
    }
    for (const f of flowers) f.delay = instant ? 0 : Math.random() * 1.4;
    gust = instant ? 0 : next === "winter" ? 2.2 : next === "autumn" ? 1.2 : 0.4;
  }
  function blowAway(sl, prev) {
    const p = tipPos(sl, 0);
    parts.push({ k: sl.kind ? "petal" : "leaf", x: p.x, y: p.y, vx: 40 + Math.random() * 160, vy: -30 - Math.random() * 60, rot: sl.rot, vr: (Math.random() - 0.5) * 8, s: (sl.kind ? 4 : 6) * sl.size, col: sl.col, life: 6, fixed: true, a: 1 });
  }

  // ---------------------------------------------------------- particles (weather)
  const MAX = { winter: small => (small ? 110 : 220), spring: small => (small ? 30 : 60), summer: small => (small ? 24 : 44), autumn: small => (small ? 26 : 50) };
  function spawn(dt) {
    if (reduced) return;
    const target = MAX[season](small);
    const have = parts.filter((p) => p.season === season).length;
    const rate = season === "winter" ? 60 : 14;
    let n = Math.min(target - have, Math.ceil(rate * dt * (have < target * 0.5 ? 3 : 1)));
    while (n-- > 0) {
      if (season === "winter") parts.push({ season, k: "snow", x: Math.random() * (W + 200) - 200, y: -10, vx: 0, vy: 30 + Math.random() * 50, s: 1 + Math.random() * (Math.random() < 0.15 ? 3.4 : 1.8), ph: Math.random() * 6, a: 0.6 + Math.random() * 0.4 });
      else if (season === "spring") parts.push({ season, k: "petal", x: Math.random() * W, y: -10, vx: 10, vy: 20 + Math.random() * 25, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 3, s: 3 + Math.random() * 3, col: hex(BLOSSOM[Math.floor(Math.random() * 3)]), ph: Math.random() * 6, a: 0.9 });
      else if (season === "summer") parts.push({ season, k: "mote", x: Math.random() * W, y: groundY - Math.random() * H * 0.6, vx: 0, vy: 0, s: 1.4 + Math.random() * 2, ph: Math.random() * 6, a: 0, life: 4 + Math.random() * 5 });
      else {
        const sl = slots[Math.floor(Math.random() * slots.length)];
        if (!sl || sl.size < 0.3) return;
        const p = tipPos(sl, 0);
        parts.push({ season, k: "leaf", x: p.x, y: p.y, vx: 20, vy: 10, rot: sl.rot, vr: (Math.random() - 0.5) * 5, s: 6, col: sl.col, ph: Math.random() * 6, a: 1 });
      }
    }
  }

  // ---------------------------------------------------------- geometry with sway
  let swayT = 0;
  function sway(d) { return reduced ? 0 : Math.sin(swayT * 1.3 + d * 0.7) * 0.006 * d * (1 + windNow() * 2.4); }
  const tips = new Map();
  function layoutTree() {
    // rotate each branch by the accumulated sway of its ancestors
    tips.clear();
    for (const s of segs) {
      let x1, y1, a;
      if (s.parent) { const pt = tips.get(s.parent); x1 = pt.x; y1 = pt.y; a = s.ang + pt.da; }
      else { x1 = s.x1; y1 = s.y1; a = s.ang; }
      const da = (s.parent ? tips.get(s.parent).da : 0) + sway(s.d);
      a = s.ang + da;
      tips.set(s, { x0: x1, y0: y1, x: x1 + Math.cos(a) * s.len, y: y1 + Math.sin(a) * s.len, da, a });
    }
  }
  function tipPos(sl) {
    const t = tips.get(sl.s) || { x0: sl.s.x1, y0: sl.s.y1, x: sl.s.x2, y: sl.s.y2, a: sl.s.ang };
    const x = lerp(t.x0, t.x, sl.along), y = lerp(t.y0, t.y, sl.along);
    return { x: x + Math.cos(t.a + Math.PI / 2) * sl.off * 0.6, y: y + Math.sin(t.a + Math.PI / 2) * sl.off * 0.6 };
  }
  const windNow = () => baseWind + gust + pwind;

  // ---------------------------------------------------------- update + draw
  function frame(dt, t) {
    swayT = t;
    const S = SEASONS[season];
    if (mixT < 1) mixT = Math.min(1, mixT + dt / 1.2);
    const e = mixT * mixT * (3 - 2 * mixT);
    skyTop = mixc(from.skyTop, hex(S.skyTop), e); skyBot = mixc(from.skyBot, hex(S.skyBot), e);
    hill = mixc(from.hill, hex(S.hill), e); hill2 = mixc(from.hill2, hex(S.hill2), e); bark = mixc(from.bark, hex(S.bark), e);
    sunA = lerp(from.sunA, S.sunA, e); baseWind = lerp(from.baseWind, S.wind, e);
    gust *= Math.pow(0.45, dt); pwind *= Math.pow(0.2, dt);
    snowCap = clamp(snowCap + (season === "winter" ? dt * 0.35 : -dt * 0.9), 0, 1);

    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    // sky
    const sky = g.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, css(skyTop)); sky.addColorStop(1, css(skyBot));
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // sun
    const sx = small ? W * 0.2 : W * 0.86, sy = small ? H * 0.12 : H * 0.2, sr = small ? 26 : 46;
    const sg = g.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3.2);
    sg.addColorStop(0, `rgba(255,250,230,${0.55 * sunA})`); sg.addColorStop(1, "rgba(255,250,230,0)");
    g.fillStyle = sg; g.fillRect(sx - sr * 3.2, sy - sr * 3.2, sr * 6.4, sr * 6.4);
    g.fillStyle = css(hex(S.sun), 0.9 * sunA); g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();

    // distant hills
    g.fillStyle = css(mixc(hill2, skyBot, 0.55));
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x < W + 16; x += 16) g.lineTo(x, groundY - (small ? 26 : 60) + Math.sin(x * 0.0035 + 0.4) * (small ? 14 : 30) + Math.sin(x * 0.011) * 8);
    g.lineTo(W, H); g.fill();

    layoutTree();

    // tree: branches
    g.lineCap = "round";
    g.strokeStyle = css(bark);
    for (const s of segs) {
      const p = tips.get(s);
      g.lineWidth = Math.max(1, s.w);
      g.beginPath(); g.moveTo(p.x0, p.y0); g.lineTo(p.x, p.y); g.stroke();
    }
    // snow caps on branches
    if (snowCap > 0.01) {
      g.strokeStyle = `rgba(255,255,255,${0.95 * snowCap})`;
      for (const s of segs) {
        const p = tips.get(s);
        const flat = Math.abs(Math.cos(p.a));
        if (flat < 0.25 || s.w < 1.6) continue;
        g.lineWidth = Math.max(1.2, s.w * 0.55 * flat) * snowCap;
        g.beginPath(); g.moveTo(p.x0, p.y0 - s.w * 0.45); g.lineTo(p.x, p.y - s.w * 0.45); g.stroke();
      }
    }

    // leaves and blossoms
    for (const sl of slots) {
      if (sl.delay > 0) { sl.delay -= dt; continue; }
      sl.size += (sl.target - sl.size) * Math.min(1, dt * (sl.target > sl.size ? 3.4 : 5));
      sl.col = mixc(sl.col, sl.tcol, Math.min(1, dt * 2));
      if (sl.size < 0.03) continue;
      const p = tipPos(sl);
      const fl = reduced ? 0 : Math.sin(t * 2.2 + sl.seed * 9) * 0.25 * (0.5 + windNow());
      if (sl.kind === 1) {
        const r = (small ? 7 : 11) * sl.size;
        g.drawImage(BL[sl.bl], p.x - r, p.y - r, r * 2, r * 2);
      } else {
        const r = (small ? 4.6 : 7) * sl.size;
        g.fillStyle = css(sl.col);
        g.beginPath(); g.ellipse(p.x, p.y, r, r * 0.55, sl.rot + fl, 0, Math.PI * 2); g.fill();
      }
    }

    // hill
    g.fillStyle = css(hill);
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x < W + 12; x += 12) g.lineTo(Math.min(x, W), hillY(Math.min(x, W)));
    g.lineTo(W, H); g.fill();
    // hill shading band
    g.fillStyle = css(hill2, 0.6);
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x < W + 12; x += 12) { const xx = Math.min(x, W); g.lineTo(xx, hillY(xx) + (small ? 18 : 34) + Math.sin(xx * 0.006) * 10); }
    g.lineTo(W, H); g.fill();

    // flowers on the hill
    const fT = season === "spring" ? 1 : season === "summer" ? 0.85 : season === "autumn" ? 0.25 : 0;
    for (const f of flowers) {
      if (f.delay > 0) { f.delay -= dt; continue; }
      f.g += (fT - f.g) * Math.min(1, dt * 1.6);
      f.open += ((fT > 0.5 ? 1 : 0) - f.open) * Math.min(1, dt * (f.g > 0.7 ? 2 : 0.5));
      if (f.g < 0.02) continue;
      const by = hillY(f.x) + 4, h = f.h * f.g;
      const bend = (reduced ? 0 : Math.sin(t * 1.6 + f.ph) * 3 * (0.4 + windNow())) * f.g;
      g.strokeStyle = season === "autumn" ? "#9b7a3e" : "#4d8a38"; g.lineWidth = small ? 1.6 : 2.2;
      g.beginPath(); g.moveTo(f.x, by); g.quadraticCurveTo(f.x + bend * 0.3, by - h * 0.6, f.x + bend, by - h); g.stroke();
      // a leaf on the stem
      g.fillStyle = season === "autumn" ? "#b0894a" : "#5c9c43";
      g.beginPath(); g.ellipse(f.x + 4, by - h * 0.35, 5 * f.g, 2.2 * f.g, -0.6, 0, Math.PI * 2); g.fill();
      if (f.open > 0.02) {
        const hx = f.x + bend, hy = by - h, o = f.open * (small ? 0.8 : 1);
        g.fillStyle = season === "autumn" ? "#a5713a" : f.col;
        if (f.type === 0) { // tulip
          g.beginPath(); g.moveTo(hx - 5 * o, hy); g.quadraticCurveTo(hx - 6 * o, hy - 10 * o, hx - 2 * o, hy - 12 * o); g.lineTo(hx, hy - 8 * o); g.lineTo(hx + 2 * o, hy - 12 * o); g.quadraticCurveTo(hx + 6 * o, hy - 10 * o, hx + 5 * o, hy); g.closePath(); g.fill();
        } else { // daisy
          for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + f.ph; g.beginPath(); g.ellipse(hx + Math.cos(a) * 4.5 * o, hy + Math.sin(a) * 4.5 * o, 3.6 * o, 1.8 * o, a, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = "#f2b134"; g.beginPath(); g.arc(hx, hy, 2.4 * o, 0, Math.PI * 2); g.fill();
        }
      }
    }

    // weather
    spawn(dt);
    const w = windNow();
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.k === "snow") {
        p.x += (Math.sin(t * 0.8 + p.ph) * 14 + w * 60 * (p.s / 2)) * dt; p.y += p.vy * dt * (0.6 + p.s * 0.2);
        g.fillStyle = `rgba(255,255,255,${p.a})`; g.beginPath(); g.arc(p.x, p.y, p.s, 0, Math.PI * 2); g.fill();
        if (p.y > hillY(p.x) + 6 + p.s * 6) parts.splice(i, 1);
        continue;
      }
      if (p.k === "mote") {
        p.life -= dt; p.a = clamp(Math.min(p.life, 4.5 - p.life), 0, 1) * 0.9;
        p.x += (Math.sin(t * 0.7 + p.ph) * 12 + w * 20) * dt; p.y += Math.cos(t * 0.9 + p.ph) * 10 * dt;
        const rg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 4);
        rg.addColorStop(0, `rgba(255,236,150,${p.a})`); rg.addColorStop(1, "rgba(255,236,150,0)");
        g.fillStyle = rg; g.fillRect(p.x - p.s * 4, p.y - p.s * 4, p.s * 8, p.s * 8);
        if (p.life <= 0) parts.splice(i, 1);
        continue;
      }
      // leaves and petals flutter
      const flutter = Math.sin(t * 3 + (p.ph || 0)) * 30;
      p.vx += ((w * 120 + (p.fixed ? 60 : 0)) - p.vx) * dt * 0.8 + flutter * dt;
      p.vy += (p.k === "petal" ? 18 : 40) * dt; p.vy *= Math.pow(0.6, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.vr || 1) * dt;
      if (p.life != null) { p.life -= dt; if (p.life < 1) p.a = Math.max(0, p.life); }
      g.fillStyle = css(p.col, p.a);
      g.beginPath(); g.ellipse(p.x, p.y, p.s, p.s * (0.5 + 0.3 * Math.abs(Math.sin(p.rot))), p.rot, 0, Math.PI * 2); g.fill();
      if (p.x > W + 40 || p.x < -40 || p.y > hillY(clamp(p.x, 0, W)) + 4 || (p.life != null && p.life <= 0)) parts.splice(i, 1);
    }
    if (parts.length > 600) parts.splice(0, parts.length - 600);
  }

  function shake() {
    gust += 1.6;
    if (season === "winter") for (let i = 0; i < 40; i++) { const s = segs[Math.floor(Math.random() * segs.length)]; parts.push({ season, k: "snow", x: s.x2, y: s.y2, vx: 0, vy: 40 + Math.random() * 40, s: 1 + Math.random() * 2, ph: Math.random() * 6, a: 0.95 }); }
    else for (let i = 0; i < 14; i++) { const sl = slots[Math.floor(Math.random() * slots.length)]; if (sl.size > 0.3) { const p = tipPos(sl); parts.push({ season, k: sl.kind ? "petal" : "leaf", x: p.x, y: p.y, vx: 30, vy: -20, rot: sl.rot, vr: 4, s: sl.kind ? 4 : 6, col: sl.col, ph: Math.random() * 6, a: 1, life: 6 }); } }
  }
  function onPointer(x, y) {
    if (pointer.x >= 0) { const vx = x - pointer.x; pwind = clamp(pwind + vx * 0.004, -1.5, 1.5); }
    pointer.x = x; pointer.y = y;
  }
  const nearTree = (x, y) => Math.abs(x - base.x) < (small ? W * 0.35 : H * 0.42) && y < groundY && y > groundY - (small ? H * 0.4 : H * 0.75);

  build();
  return { build, setSeason, frame, shake, onPointer, nearTree, get season() { return season; } };
}
