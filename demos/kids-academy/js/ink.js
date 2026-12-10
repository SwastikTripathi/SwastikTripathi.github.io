// Tiny hand-inked SVG kit. Every mark is a path with pathLength=1 so it can be
// "inked on" by animating stroke-dashoffset from 1 to 0. Marks are queued in the
// order they should be drawn; the panel's scroll progress then walks the queue.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n) => Math.round(n * 10) / 10;

export class Ink {
  constructor(w, h, seed = 1) {
    this.w = w; this.h = h; this.r = rng(seed);
    this.marks = []; // {d, cls, w, c, fill, op, weight, kind}
    this.defs = "";
  }
  j(a = 1) { return (this.r() - 0.5) * 2 * a; }

  // smooth path through points (Catmull-Rom to cubic Bezier)
  smooth(pts, closed = false) {
    if (pts.length < 2) return "";
    const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
    let d = `M${f1(p[1][0])} ${f1(p[1][1])}`;
    for (let i = 1; i < p.length - 2; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2];
      const c1x = x1 + (x2 - x0) / 6, c1y = y1 + (y2 - y0) / 6;
      const c2x = x2 - (x3 - x1) / 6, c2y = y2 - (y3 - y1) / 6;
      d += `C${f1(c1x)} ${f1(c1y)} ${f1(c2x)} ${f1(c2y)} ${f1(x2)} ${f1(y2)}`;
    }
    return closed ? d + "Z" : d;
  }
  // subdivide a polyline and wobble it so it reads as a pen line
  wobble(pts, amp = 0.8, step = 26) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / step));
      const nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1);
      for (let k = 0; k < n; k++) {
        const t = k / n, o = k === 0 && i === 0 ? 0 : this.j(amp);
        out.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]);
      }
    }
    const l = pts[pts.length - 1];
    out.push([l[0] + this.j(amp * 0.4), l[1] + this.j(amp * 0.4)]);
    return out;
  }
  len(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }

  push(m) { this.marks.push(m); return this; }

  // ---- primitives (o: {w, c, amp, raw, fill, op, at})
  path(pts, o = {}) {
    const amp = o.amp ?? 0.9;
    const P = o.raw ? pts : this.wobble(pts, amp, o.step ?? 26);
    return this.push({ kind: "s", d: this.smooth(P, false), w: o.w ?? 2, c: o.c ?? "ink", weight: this.len(pts) * (o.speed ?? 1), cap: o.cap, op: o.op });
  }
  seg(x1, y1, x2, y2, o = {}) { return this.path([[x1, y1], [x2, y2]], o); }
  poly(pts, o = {}) {
    const closedPts = [...pts, pts[0], [pts[1][0] * 0.85 + pts[0][0] * 0.15, pts[1][1] * 0.85 + pts[0][1] * 0.15]];
    if (o.fill) this.fill(pts, o.fill, o.fop ?? 1, true);
    return this.path(closedPts, o);
  }
  rect(x, y, w, h, o = {}) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
  ellipse(cx, cy, rx, ry, o = {}) {
    const n = Math.max(14, Math.round((rx + ry) / 3)), pts = [], a0 = o.a0 ?? -2.2;
    const over = o.over ?? 0.14;
    for (let i = 0; i <= n * (1 + over); i++) {
      const a = a0 + (i / n) * Math.PI * 2, wob = 1 + this.j(0.025);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob]);
    }
    if (o.fill) {
      const fp = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; fp.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      this.fill(fp, o.fill, o.fop ?? 1, true);
    }
    if (o.nostroke) return this;
    return this.push({ kind: "s", d: this.smooth(pts), w: o.w ?? 2, c: o.c ?? "ink", weight: Math.PI * (rx + ry), op: o.op });
  }
  arc(cx, cy, r, a0, a1, o = {}) {
    const n = Math.max(6, Math.round(Math.abs(a1 - a0) * r / 10)), pts = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return this.path(pts, { ...o, raw: true });
  }
  // filled shape that fades in after its outline (ink wash / halftone / spot colour)
  fill(pts, color = "ink", op = 1, late = false) {
    let d = `M${pts.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z`;
    return this.push({ kind: "f", d, c: color, op, weight: 0, late });
  }
  fillD(d, color = "ink", op = 1) { return this.push({ kind: "f", d, c: color, op, weight: 0 }); }
  // parallel hatching clipped to a polygon
  hatch(pts, angle = -0.8, gap = 7, o = {}) {
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const rot = pts.map(([x, y]) => [x * ca - y * sa, x * sa + y * ca]);
    const ys = rot.map((p) => p[1]);
    const y0 = Math.min(...ys), y1 = Math.max(...ys);
    const cb = Math.cos(angle), sb = Math.sin(angle);
    const back = ([x, y]) => [x * cb - y * sb, x * sb + y * cb];
    let flip = false;
    for (let y = y0 + gap * 0.5; y < y1; y += gap) {
      const xs = [];
      for (let i = 0; i < rot.length; i++) {
        const [ax, ay] = rot[i], [bx, by] = rot[(i + 1) % rot.length];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const a = back([xs[k] + 1.5, y + this.j(0.6)]), b = back([xs[k + 1] - 1.5, y + this.j(0.6)]);
        flip = !flip;
        this.path(flip ? [a, b] : [b, a], { w: o.w ?? 1, c: o.c ?? "ink", amp: 0.4, speed: o.speed ?? 0.12, op: o.op });
      }
    }
    return this;
  }
  hatchRect(x, y, w, h, angle, gap, o) { return this.hatch([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], angle, gap, o); }
  // lettering inside the art (balloons, signs, sound effects)
  text(x, y, str, o = {}) {
    return this.push({ kind: "t", x, y, str, size: o.size ?? 16, c: o.c ?? "ink", cls: o.cls ?? "lt", anchor: o.anchor ?? "middle", rot: o.rot ?? 0, weight: 0 });
  }
  balloon(x, y, w, h, tx, ty, lines, o = {}) {
    // oval balloon with a tail pointing at (tx, ty)
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2, pts = [], n = 44;
    const ta = Math.atan2(ty - cy, tx - cx);
    for (let i = 0; i <= n; i++) {
      const a = ta + 0.18 + (i / n) * (Math.PI * 2 - 0.36);
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    pts.push([tx, ty]); pts.push(pts[0]);
    this.fill(pts, "paper", 1);
    this.path(pts, { w: o.w ?? 1.8, amp: 0.3, raw: true });
    const sz = o.size ?? 13, lh = sz * 1.22, top = cy - ((lines.length - 1) * lh) / 2 + sz * 0.36;
    lines.forEach((l, i) => this.text(cx, top + i * lh, l, { size: sz, cls: "lb" }));
    return this;
  }
  rain(x, y, w, h, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const px = x + this.r() * w, py = y + this.r() * h, L = 10 + this.r() * 18;
      this.path([[px, py], [px - L * 0.28, py + L]], { w: o.w ?? 1, c: o.c ?? "ink", amp: 0, raw: true, speed: 0.12, op: o.op });
    }
    return this;
  }
  speedLines(cx, cy, r0, r1, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.j(0.04), rr = r0 + this.r() * (r1 - r0) * 0.25;
      this.path([[cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], { w: o.w ?? 1, c: o.c ?? "ink", raw: true, speed: 0.1, op: o.op });
    }
    return this;
  }

  // ---- render: assigns each mark a [start, end] window inside 0..1
  svg(o = {}) {
    const total = this.marks.reduce((s, m) => s + Math.max(m.weight, 0), 0) || 1;
    const span = o.span ?? 0.86; // fraction of progress used by strokes; fills land in the tail
    let acc = 0, html = "";
    const lastIdx = this.marks.length - 1;
    this.marks.forEach((m, i) => {
      if (m.kind === "s") {
        const s = (acc / total) * span; acc += m.weight;
        const e = Math.max(s + 0.012, (acc / total) * span);
        html += `<path class="ik c-${m.c}" d="${m.d}" pathLength="1" style="stroke-width:${m.w}${m.op ? ";opacity:" + m.op : ""}" data-s="${s.toFixed(4)}" data-e="${e.toFixed(4)}"/>`;
      } else if (m.kind === "f") {
        const nx = m.late ? this.marks.slice(i + 1).find((q) => q.kind === "s") : null;
        const s = Math.min(0.97, ((acc + (nx ? nx.weight : 0)) / total) * span + 0.015);
        html += `<path class="fl c-${m.c}" d="${m.d}" style="--o:${m.op}" data-s="${s.toFixed(4)}" data-e="${Math.min(1, s + 0.1).toFixed(4)}"/>`;
      } else if (m.kind === "t") {
        const s = Math.min(0.96, (acc / total) * span + 0.01);
        const tr = m.rot ? ` transform="rotate(${m.rot} ${m.x} ${m.y})"` : "";
        html += `<text class="tx ${m.cls} c-${m.c}" x="${f1(m.x)}" y="${f1(m.y)}" font-size="${m.size}" text-anchor="${m.anchor}"${tr} data-s="${s.toFixed(4)}" data-e="${Math.min(1, s + 0.08).toFixed(4)}">${m.str}</text>`;
      }
    });
    return `<svg viewBox="0 0 ${this.w} ${this.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${this.defs}${html}</svg>`;
  }
}

// ---------------------------------------------------------------- the character
// A faceless brush-stroke silhouette with a red scarf: the hero of every panel.
const POSES = {
  stand: { head: [0, -150], neck: [0, -136], sh: [[-15, -127], [15, -127]], hip: [0, -80], el: [[-20, -103], [20, -103]], ha: [[-22, -80], [22, -80]], kn: [[-7, -40], [7, -40]], ft: [[-9, 0], [9, 0]] },
  point: { head: [2, -150], neck: [0, -136], sh: [[-15, -127], [15, -127]], hip: [0, -80], el: [[-20, -103], [36, -122]], ha: [[-22, -80], [60, -134]], kn: [[-7, -40], [8, -40]], ft: [[-11, 0], [12, 0]] },
  wave: { head: [0, -150], neck: [0, -136], sh: [[-15, -127], [15, -127]], hip: [0, -80], el: [[-20, -103], [30, -140]], ha: [[-22, -80], [34, -170]], kn: [[-7, -40], [7, -40]], ft: [[-9, 0], [9, 0]] },
  sit: { head: [14, -132], neck: [10, -118], sh: [[-2, -110], [20, -108]], hip: [0, -62], el: [[24, -86], [34, -84]], ha: [[46, -92], [56, -90]], kn: [[36, -64], [38, -62]], ft: [[36, -4], [40, -2]] },
  walk: { head: [4, -150], neck: [2, -136], sh: [[-12, -127], [16, -127]], hip: [0, -80], el: [[-24, -104], [26, -100]], ha: [[-30, -84], [34, -82]], kn: [[-16, -42], [14, -44]], ft: [[-26, 0], [24, -2]] },
  hold: { head: [0, -150], neck: [0, -136], sh: [[-15, -127], [15, -127]], hip: [0, -80], el: [[-20, -103], [28, -110]], ha: [[-22, -80], [30, -150]], kn: [[-7, -40], [7, -40]], ft: [[-9, 0], [9, 0]] },
};

export function figure(ink, x, y, s = 1, pose = "stand", o = {}) {
  const P = POSES[pose] || POSES.stand, fl = o.flip ? -1 : 1, c = o.c ?? "ink";
  const T = ([px, py]) => [x + px * s * fl, y + py * s];
  const [sl, sr] = P.sh.map(T), hip = T(P.hip), neck = T(P.neck), head = T(P.head);
  const hipL = T([P.hip[0] - 13, P.hip[1]]), hipR = T([P.hip[0] + 13, P.hip[1]]);
  // legs, back leg first
  ink.path([T([P.hip[0] - 8, P.hip[1]]), T(P.kn[0]), T(P.ft[0])], { w: 13 * s, c, amp: 0.3, step: 60 });
  ink.path([T([P.hip[0] + 8, P.hip[1]]), T(P.kn[1]), T(P.ft[1])], { w: 13 * s, c, amp: 0.3, step: 60 });
  // torso (hoodie): rounded shoulders tapering to the hips
  const torso = [T([P.sh[0][0] - 3, P.sh[0][1] + 6]), T([P.sh[0][0] + 2, P.sh[0][1] - 3]), T([P.neck[0], P.neck[1] + 2]), T([P.sh[1][0] - 2, P.sh[1][1] - 3]),
    T([P.sh[1][0] + 3, P.sh[1][1] + 6]), T([P.hip[0] + 12, P.hip[1] + 3]), T([P.hip[0] - 12, P.hip[1] + 3])];
  ink.fillD(ink.smooth(torso, true), c, 1);
  ink.path([...torso, torso[0]], { w: 2 * s, c, amp: 0.3 });
  // the hood, bunched behind the neck
  ink.ellipse(neck[0] - 6 * s * fl, neck[1] + 1 * s, 10 * s, 7 * s, { w: 1.5 * s, c, fill: c, over: 0.05 });
  // arms
  ink.path([sl, T(P.el[0]), T(P.ha[0])], { w: 8.5 * s, c, amp: 0.3, step: 60 });
  ink.path([sr, T(P.el[1]), T(P.ha[1])], { w: 8.5 * s, c, amp: 0.3, step: 60 });
  // head + hair (kids get a bigger head and two bunches tied with red bands)
  const hk = o.child ? 1.38 : 1, hx = head[0], hy = head[1] - (o.child ? 4 * s : 0);
  ink.seg(neck[0], neck[1] + 4 * s, head[0], head[1] + 10 * s, { w: 9 * s, c });
  ink.ellipse(hx, hy, 13 * s * hk, 14 * s * hk, { w: 2 * s, c, fill: c });
  if (o.kid === "bunches") {
    for (const d of [-1, 1]) {
      ink.ellipse(hx + d * 21 * s, hy - 8 * s, 7 * s, 8 * s, { w: 1.6 * s, c, fill: c, over: 0.05 });
      ink.ellipse(hx + d * 16 * s, hy - 10 * s, 2.6 * s, 2.6 * s, { w: 1.2 * s, c: "red", fill: "red", over: 0.05 });
    }
  } else if (o.kid === "cap") {
    ink.poly([[hx - 18 * s, hy - 4 * s], [hx - 14 * s, hy - 17 * s], [hx + 10 * s, hy - 19 * s], [hx + 18 * s, hy - 6 * s]], { w: 1.5 * s, c: "red", fill: "red" });
    ink.seg(hx + 12 * s * fl, hy - 5 * s, hx + 30 * s * fl, hy - 3 * s, { w: 4 * s, c: "red", amp: 0.1 });
  } else if (o.kid === "bun") {
    ink.ellipse(hx - 4 * s * fl, hy - 20 * s, 7 * s, 6 * s, { w: 1.6 * s, c, fill: c, over: 0.05 });
  } else {
    ink.path([[hx - 12 * s * fl * hk, hy - 4 * s], [hx - 2 * s * fl, hy - 19 * s * hk], [hx + 13 * s * fl * hk, hy - 8 * s]], { w: 5 * s, c, amp: 0.4 });
  }
  if (o.goggles) { ink.ellipse(hx + 4 * s * fl, hy - 2 * s, 5 * s, 4 * s, { w: 2 * s, c: "paper" }); ink.ellipse(hx + 15 * s * fl, hy - 2 * s, 4 * s, 4 * s, { w: 2 * s, c: "paper" }); }
  if (o.specs) { ink.ellipse(hx + 6 * s * fl, hy - 1 * s, 4 * s, 3.4 * s, { w: 1.4 * s, c: "paper" }); ink.ellipse(hx + 15 * s * fl, hy - 1 * s, 3.4 * s, 3.4 * s, { w: 1.4 * s, c: "paper" }); }
  // the red scarf, tail streaming behind
  if (o.scarf !== false) {
    const wind = o.wind ?? 1;
    ink.path([[neck[0] - 10 * s * fl, neck[1] + 2 * s], [neck[0] + 10 * s * fl, neck[1] + 1 * s]], { w: 6.5 * s, c: "red", amp: 0.2 });
    const w2 = Math.min(1.6, wind);
    ink.path([[neck[0] - 8 * s * fl, neck[1] + 3 * s], [neck[0] - 20 * s * fl * w2, neck[1] + (10 - 6 * w2) * s], [neck[0] - 32 * s * fl * w2, neck[1] + (20 - 12 * w2) * s], [neck[0] - 46 * s * fl * w2, neck[1] + (26 - 20 * w2) * s]], { w: 5 * s, c: "red", amp: 0.3, step: 40 });
  }
  return { head, hand: T(P.ha[1]), hand2: T(P.ha[0]) };
}
