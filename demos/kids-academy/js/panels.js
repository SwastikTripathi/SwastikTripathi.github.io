// The art. Each function inks one panel of Mira's story with the Ink kit.
// Sizes: W = wide strip (900x500), N = regular panel (600x520), C = cover (600x760).
import { Ink, figure } from "./ink.js";

export const W = [900, 500], N = [600, 520], C = [600, 760];
const MIRA = { kid: "bunches", child: true, scarf: true };

function bg(k, color) { k.fill([[0, 0], [k.w, 0], [k.w, k.h], [0, k.h]], color, 1); }
function tinyCrowd(k, x0, x1, y, size, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * ((x1 - x0) / n) + k.j(size * 0.25), yy = y + k.j(size * 0.2);
    k.ellipse(x, yy - size * 1.15, size * 0.42, size * 0.46, { w: 1, c: o.c ?? "ink", fill: o.c ?? "ink", over: 0.05 });
    const body = [[x - size * 0.75, yy + size * 0.35], [x - size * 0.6, yy - size * 0.45], [x + size * 0.6, yy - size * 0.45], [x + size * 0.75, yy + size * 0.35]];
    k.path(body, { w: 1, c: o.c ?? "ink", amp: 0.2, speed: 0.4 });
    k.fill(body, o.c ?? "ink", 1, true);
  }
}
function arrow(k, x1, y1, x2, y2, o = {}) {
  k.seg(x1, y1, x2, y2, o);
  const a = Math.atan2(y2 - y1, x2 - x1), L = o.head ?? 12;
  k.path([[x2 - Math.cos(a - 0.45) * L, y2 - Math.sin(a - 0.45) * L], [x2, y2], [x2 - Math.cos(a + 0.45) * L, y2 - Math.sin(a + 0.45) * L]], { ...o, amp: 0.2 });
}
function block(k, x, y, s, label, fill = "paper", tc = "ink") {
  k.rect(x, y, s, s, { w: 2.2, fill, amp: 0.5 });
  k.rect(x + 5, y + 5, s - 10, s - 10, { w: 1, amp: 0.3, speed: 0.4 });
  if (label) k.text(x + s / 2, y + s * 0.68, label, { size: s * 0.5, cls: "sfx", c: tc });
}
function gear(k, cx, cy, r, teeth = 8, o = {}) {
  const pts = [];
  for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r : r * 0.78; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); pts.push([cx + Math.cos(a + Math.PI / teeth) * rr, cy + Math.sin(a + Math.PI / teeth) * rr]); }
  k.poly(pts, { w: o.w ?? 1.8, c: o.c ?? "ink", fill: o.fill, amp: 0.1, raw: true });
  k.ellipse(cx, cy, r * 0.3, r * 0.3, { w: 1.4, c: o.c ?? "ink", fill: o.hole ?? "paper" });
}
function bot(k, x, y, s = 1, o = {}) {
  // a little floor robot: dome shell, two wheels, an antenna light
  k.ellipse(x, y - 22 * s, 40 * s, 26 * s, { w: 2.4, fill: o.fill ?? "paper" });
  k.fill([[x - 40 * s, y - 22 * s], [x + 40 * s, y - 22 * s], [x + 40 * s, y - 4 * s], [x - 40 * s, y - 4 * s]], "paper", 1);
  k.seg(x - 42 * s, y - 20 * s, x + 42 * s, y - 20 * s, { w: 2.4 });
  k.ellipse(x - 24 * s, y - 4 * s, 9 * s, 9 * s, { w: 2, fill: "ink" }); k.ellipse(x + 24 * s, y - 4 * s, 9 * s, 9 * s, { w: 2, fill: "ink" });
  k.ellipse(x - 12 * s, y - 32 * s, 6 * s, 6 * s, { w: 1.6, fill: "ink" }); k.ellipse(x + 12 * s, y - 32 * s, 6 * s, 6 * s, { w: 1.6, fill: "ink" });
  k.seg(x, y - 48 * s, x + 4 * s, y - 66 * s, { w: 2 }); k.ellipse(x + 4 * s, y - 70 * s, 5 * s, 5 * s, { w: 1.4, c: "red", fill: "red" });
}

// ---------------------------------------------------------------- cover
export function cover() {
  const k = new Ink(...C, 7);
  bg(k, "night");
  k.ellipse(300, 300, 185, 185, { w: 2, c: "paper", fill: "paper" });
  k.ellipse(300, 300, 185, 185, { nostroke: true, fill: "dots", fop: 0.35 });
  k.speedLines(300, 300, 205, 470, 44, { c: "paper", w: 1, op: 0.4 });
  // a tower of toy blocks as the hill she stands on
  const B = [[60, 590, 86, "A", "paper"], [146, 590, 86, "1", "red"], [232, 590, 86, "0", "paper"], [318, 590, 86, "1", "red"], [404, 590, 86, "B", "paper"], [490, 590, 86, "C", "paper"],
    [146, 504, 86, "", "dots"], [232, 504, 86, "Z", "paper"], [318, 504, 86, "", "dots"], [404, 504, 86, "7", "red"]];
  B.forEach(([x, y, s, l, f]) => block(k, x, y, s, l, f === "dots" ? "paper" : f, f === "red" ? "paper" : "ink"));
  B.filter((b) => b[4] === "dots").forEach(([x, y, s]) => k.hatchRect(x + 6, y + 6, s - 12, s - 12, -0.8, 7, { op: 0.6 }));
  k.poly([[0, 676], [600, 676], [600, 760], [0, 760]], { w: 2.5, c: "paper", fill: "ink" });
  k.hatch([[0, 690], [600, 690], [600, 760], [0, 760]], -0.25, 9, { c: "paper", op: 0.25 });
  const f = figure(k, 300, 504, 1.55, "hold", { ...MIRA, wind: 1.3 });
  bot(k, f.hand[0] + 6, f.hand[1] - 2, 0.62);
  k.text(f.hand[0] - 120, f.hand[1] - 40, "BEEP!", { size: 30, cls: "sfx", c: "red", rot: -12 });
  // orbiting gears, stars and code brackets
  const orbit = [["gear", 0.2], ["star", 1.1], ["brk", 1.8], ["gear", 2.7], ["star", 3.4], ["brk", 4.2], ["gear", 5.1], ["star", 5.8]];
  orbit.forEach(([t, a], i) => {
    const x = 300 + Math.cos(a) * 250, y = 300 + Math.sin(a) * 118;
    if (t === "gear") gear(k, x, y, 16, 8, { c: i % 2 ? "red" : "paper", fill: "night", hole: "night" });
    else if (t === "star") { const p = []; for (let q = 0; q < 10; q++) { const r = q % 2 ? 6 : 15, aa = q * Math.PI / 5 - Math.PI / 2; p.push([x + Math.cos(aa) * r, y + Math.sin(aa) * r]); } k.poly(p, { w: 1.6, c: "paper", fill: i % 3 ? "night" : "red", amp: 0.1, raw: true }); }
    else k.text(x, y + 10, "{ }", { size: 30, cls: "sfx", c: "paper" });
  });
  return k;
}

// ---------------------------------------------------------------- character sheet
export function powers(labels) {
  const k = new Ink(...N, 11);
  k.hatchRect(0, 0, 600, 520, -0.9, 16, { op: 0.18 });
  k.ellipse(300, 470, 110, 15, { nostroke: true, fill: "dots", fop: 0.8 });
  figure(k, 300, 470, 2.0, "stand", { ...MIRA, wind: 0.9 });
  const tips = [[300, 140], [330, 268], [272, 250], [312, 330], [284, 430]];
  const at = [[380, 90], [380, 230], [220, 210], [380, 380], [220, 450]];
  labels.forEach((l, i) => {
    const [tx, ty] = tips[i], [ax, ay] = at[i], right = ax > 300;
    k.seg(ax + (right ? -6 : 6), ay + 6, tx, ty, { w: 1.2 });
    k.ellipse(tx, ty, 4, 4, { w: 1, fill: "red", c: "red" });
    k.text(ax, ay - 6, `0${i + 1}`, { size: 12, cls: "lt", c: "red", anchor: right ? "start" : "end" });
    k.text(ax, ay + 12, l.toUpperCase(), { size: 16, cls: "lb", anchor: right ? "start" : "end" });
  });
  k.text(300, 40, "MIRA, AGE 6", { size: 22, cls: "sfx" });
  return k;
}

// ---------------------------------------------------------------- chapter I: blocks
export function tower() {
  const k = new Ink(...N, 21);
  k.hatchRect(0, 0, 600, 440, -0.85, 13, { op: 0.3 });
  // window with a crescent moon
  k.rect(400, 40, 160, 140, { w: 3, fill: "paper" });
  k.seg(480, 40, 480, 180, { w: 2.5 }); k.seg(400, 110, 560, 110, { w: 2.5 });
  k.ellipse(440, 74, 16, 16, { w: 1.6, fill: "dots" });
  k.seg(0, 440, 600, 440, { w: 3 });
  k.hatchRect(0, 444, 600, 76, -0.3, 6, { op: 0.6 });
  // a wobbly rocket of blocks
  const st = [[230, 384, 56, "R"], [286, 384, 56, ""], [244, 328, 56, "O"], [272, 272, 56, "C"], [258, 216, 56, "K"], [266, 160, 46, ""]];
  st.forEach(([x, y, s, l], i) => block(k, x, y, s, l, i % 2 ? "paper" : "paper", "ink"));
  k.poly([[266, 160], [312, 160], [289, 112]], { w: 2.4, fill: "red" });
  k.hatchRect(290, 390, 46, 44, -0.8, 6, { op: 0.5 });
  [[110, 410, 30, "3"], [150, 414, 26, ""], [470, 408, 32, "M"]].forEach(([x, y, s, l]) => block(k, x, y, s, l));
  const f = figure(k, 430, 440, 1.25, "point", { ...MIRA, flip: true, wind: 0.4 });
  k.balloon(30, 40, 250, 96, 250, 200, ["IT'S A ROCKET.", "IT GOES TO MARS."], { size: 16 });
  k.text(160, 330, "WOBBLE", { size: 30, cls: "sfx", c: "red", rot: -14 });
  return k;
}

export function floorbot() {
  const k = new Ink(...W, 31);
  k.hatchRect(0, 0, 900, 250, -0.9, 12, { op: 0.28 });
  // a perspective floor mat, five by four squares
  const mat = (u, v) => { const y = 250 + v * 58, sh = 1 - v * 0.0; return [450 + (u - 2.5) * (110 + v * 26), y]; };
  for (let v = 0; v <= 4; v++) k.path([mat(0, v), mat(5, v)], { w: 1.6, amp: 0.3, speed: 0.5 });
  for (let u = 0; u <= 5; u++) k.path([mat(u, 0), mat(u, 4)], { w: 1.6, amp: 0.3, speed: 0.5 });
  k.fill([mat(4, 0), mat(5, 0), mat(5, 1), mat(4, 1)], "redots", 1);
  k.text(mat(4.5, 0.62)[0], mat(4.5, 0.62)[1], "HOME", { size: 14, cls: "lt", c: "ink" });
  // the planned path, as arrows
  arrow(k, mat(0.5, 3.5)[0], mat(0.5, 3.5)[1], mat(2.5, 3.5)[0], mat(2.5, 3.5)[1], { w: 3, c: "red", head: 14 });
  arrow(k, mat(2.5, 3.5)[0], mat(2.5, 3.5)[1], mat(2.5, 1.5)[0], mat(2.5, 1.5)[1] + 6, { w: 3, c: "red", head: 14 });
  k.path([mat(2.5, 1.5), mat(4.4, 0.7)], { w: 3, c: "red", amp: 0.2, op: 0.5 });
  bot(k, mat(0.5, 3.6)[0], mat(0.5, 3.6)[1] + 14, 0.9);
  // Mira with her arrow cards
  const f = figure(k, 770, 440, 1.25, "hold", { ...MIRA, flip: true, wind: 0.6 });
  [[0, "↑"], [1, "↑"], [2, "←"]].forEach(([i, a]) => { const x = 40 + i * 64, y = 40; k.rect(x, y, 54, 64, { w: 2, fill: "paper" }); k.text(x + 27, y + 46, a, { size: 34, cls: "lb", c: i === 2 ? "red" : "ink" }); });
  k.rect(f.hand[0] - 30, f.hand[1] - 34, 30, 36, { w: 2, fill: "paper" }); k.text(f.hand[0] - 15, f.hand[1] - 8, "↑", { size: 22, cls: "lb" });
  k.balloon(520, 30, 280, 92, f.head[0] - 8, f.head[1] - 20, ["FORWARD, FORWARD,", "TURN LEFT!"], { size: 18 });
  k.text(250, 470 - 230, "BEEP BEEP", { size: 34, cls: "sfx", c: "red", rot: -8 });
  return k;
}

// ---------------------------------------------------------------- chapter II: first code
export function laptop() {
  const k = new Ink(...W, 41);
  k.hatchRect(0, 0, 900, 470, -0.85, 13, { op: 0.28 });
  // a big projected screen with block code
  k.rect(370, 30, 500, 300, { w: 3.4, fill: "paper" });
  k.rect(370, 30, 500, 34, { w: 2, fill: "ink" });
  k.text(390, 54, "MY_GAME.BLOCKS", { size: 14, cls: "lt", c: "paper", anchor: "start" });
  const B = [["WHEN START IS PRESSED", "red", 0], ["REPEAT FOREVER", "ink", 0], ["MOVE 6 STEPS", "paper", 1], ["IF TOUCHING AUTO", "ink", 1], ["JUMP 40", "paper", 2], ["SCORE + 1", "paper", 2]];
  B.forEach(([t, c, d], i) => {
    const x = 400 + d * 30, y = 84 + i * 38, w = 250 - d * 14;
    k.rect(x, y, w, 30, { w: 2, fill: c, amp: 0.2 });
    k.text(x + 12, y + 20, t, { size: 13, cls: "lt", c: c === "paper" ? "ink" : "paper", anchor: "start" });
  });
  k.rect(720, 90, 126, 210, { w: 2, fill: "paper" });
  k.hatchRect(722, 92, 122, 206, -0.7, 9, { op: 0.3 });
  k.ellipse(780, 230, 22, 20, { w: 2, fill: "red", c: "red" }); k.path([[780, 210], [786, 196], [796, 192]], { w: 2.4, c: "ink" });
  k.text(784, 130, "PLAY", { size: 18, cls: "sfx" });
  // the desk, Mira at a laptop
  k.seg(40, 380, 600, 380, { w: 3.4 });
  k.rect(60, 380, 520, 20, { w: 2, fill: "paper" });
  k.seg(80, 400, 80, 470, { w: 4 }); k.seg(560, 400, 560, 470, { w: 4 });
  k.seg(300, 378, 400, 378, { w: 4 }); k.seg(400, 378, 424, 300, { w: 4.5 });
  k.path([[196, 420], [260, 420]], { w: 4 }); k.path([[200, 420], [186, 330]], { w: 4 });
  figure(k, 224, 470, 1.25, "sit", { ...MIRA, wind: 0.3 });
  k.seg(0, 470, 900, 470, { w: 2.5 });
  k.hatchRect(0, 474, 900, 26, -0.3, 6, { op: 0.6 });
  k.balloon(40, 40, 260, 96, 236, 290, ["IT MOVES.", "IT ACTUALLY MOVES!"], { size: 17 });
  return k;
}

export function game() {
  const k = new Ink(...N, 51);
  // a handheld game screen
  k.rect(40, 40, 520, 440, { w: 4, fill: "ink" });
  k.rect(70, 70, 460, 300, { w: 2.5, fill: "paper" });
  k.text(86, 98, "SCORE 0042", { size: 16, cls: "lt", anchor: "start" });
  k.text(514, 98, "LEVEL 3", { size: 16, cls: "lt", c: "red", anchor: "end" });
  k.seg(70, 330, 530, 330, { w: 2.5 });
  k.hatchRect(72, 332, 456, 36, -0.4, 6, { op: 0.5 });
  // an auto-rickshaw rolling in
  const ax = 380;
  k.poly([[ax, 330], [ax, 270], [ax + 20, 248], [ax + 96, 248], [ax + 110, 290], [ax + 110, 330]], { w: 2.4, fill: "paper" });
  k.fill([[ax + 2, 268], [ax + 22, 250], [ax + 94, 250], [ax + 98, 268]], "ink", 1);
  k.ellipse(ax + 20, 330, 12, 12, { w: 2, fill: "ink" }); k.ellipse(ax + 92, 330, 12, 12, { w: 2, fill: "ink" });
  k.hatchRect(ax + 30, 274, 60, 30, -0.7, 6, { op: 0.6 });
  // the jumping mango, mid-air
  k.path([[150, 320], [190, 220], [230, 180], [280, 210]], { w: 1.5, c: "red", amp: 0.2, op: 0.6 });
  k.ellipse(250, 190, 24, 20, { w: 2.4, fill: "red", c: "ink" });
  k.path([[252, 170], [258, 156], [272, 150]], { w: 2.6 }); k.ellipse(276, 150, 8, 4, { w: 1.4, fill: "ink" });
  k.text(330, 170, "BOING", { size: 34, cls: "sfx", c: "red", rot: 10 });
  // buttons
  k.ellipse(150, 425, 26, 26, { w: 2.4, c: "paper", fill: "red" });
  k.rect(400, 412, 26, 26, { w: 2, c: "paper" }); k.rect(440, 412, 26, 26, { w: 2, c: "paper", fill: "paper" });
  k.text(300, 432, "MANGO JUMP", { size: 18, cls: "sfx", c: "paper" });
  return k;
}

// ---------------------------------------------------------------- chapter III: robots
export function bench() {
  const k = new Ink(...W, 61);
  k.hatchRect(0, 0, 900, 380, -0.9, 13, { op: 0.28 });
  // pegboard with tools
  k.rect(40, 30, 340, 200, { w: 3, fill: "paper" });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 11; c++) k.ellipse(62 + c * 30, 50 + r * 32, 2.2, 2.2, { w: 0.8, fill: "ink", over: 0.02 });
  k.path([[90, 70], [90, 170]], { w: 6 }); k.rect(76, 60, 28, 22, { w: 2, fill: "red", c: "ink" });
  k.path([[160, 66], [160, 190]], { w: 3 }); k.poly([[150, 190], [170, 190], [160, 212]], { w: 2, fill: "ink" });
  k.ellipse(260, 120, 40, 40, { w: 3 }); k.ellipse(260, 120, 26, 26, { w: 1.6 });
  k.text(330, 216, "LAB", { size: 22, cls: "sfx", c: "red" });
  // bench
  k.seg(20, 380, 880, 380, { w: 4 }); k.rect(30, 380, 840, 24, { w: 2, fill: "paper" });
  k.seg(60, 404, 60, 500, { w: 5 }); k.seg(840, 404, 840, 500, { w: 5 });
  // the robot car under construction
  const rx = 470, ry = 378;
  k.rect(rx - 90, ry - 60, 180, 44, { w: 2.6, fill: "paper" });
  k.rect(rx - 70, ry - 96, 110, 36, { w: 2.2, fill: "dots" });
  for (let i = 0; i < 9; i++) k.ellipse(rx - 60 + i * 11, ry - 78, 1.6, 1.6, { w: 0.6, fill: "ink", over: 0.02 });
  k.ellipse(rx - 64, ry - 12, 20, 20, { w: 3, fill: "ink" }); k.ellipse(rx + 64, ry - 12, 20, 20, { w: 3, fill: "ink" });
  k.rect(rx + 52, ry - 104, 30, 22, { w: 2, fill: "red", c: "ink" });
  k.path([[rx - 40, ry - 96], [rx - 30, ry - 140], [rx + 10, ry - 150], [rx + 66, ry - 104]], { w: 2, c: "red" });
  k.path([[rx - 20, ry - 96], [rx - 6, ry - 126], [rx + 30, ry - 128], [rx + 70, ry - 104]], { w: 2 });
  // Mira, older now, in goggles; her teacher pointing
  const f = figure(k, 290, 380, 1.35, "hold", { kid: "bunches", child: true, goggles: true, wind: 0.3 });
  figure(k, 720, 380, 1.55, "point", { flip: true, scarf: false, specs: true, kid: "bun" });
  k.balloon(560, 26, 300, 96, 700, 128, ["CHECK THE WIRES.", "THEN CHECK AGAIN."], { size: 17 });
  k.text(470, 196, "BZZT", { size: 36, cls: "sfx", c: "red", rot: -10 });
  return k;
}

export function track() {
  const k = new Ink(...N, 71);
  k.hatchRect(0, 0, 600, 520, -0.9, 18, { op: 0.16 });
  // a race track seen from above: a thick black line loop
  const loop = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2; loop.push([300 + Math.cos(a) * 220 + Math.cos(a * 2) * 30, 270 + Math.sin(a) * 160 + Math.sin(a * 3) * 18]); }
  k.path(loop, { w: 18, raw: true });
  k.path(loop.map(([x, y]) => [x + 1, y]), { w: 3, c: "paper", raw: true, op: 0.4 });
  // start flag
  k.seg(512, 210, 512, 150, { w: 3 }); k.rect(512, 150, 40, 26, { w: 1.6, fill: "paper" });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2) k.fill([[512 + c * 10, 150 + r * 13], [522 + c * 10, 150 + r * 13], [522 + c * 10, 163 + r * 13], [512 + c * 10, 163 + r * 13]], "ink", 1);
  // the robot car following the line, with sensor beams
  const cx = 160, cy = 160;
  k.rect(cx - 34, cy - 24, 68, 48, { w: 2.6, fill: "red", c: "ink" });
  k.rect(cx - 44, cy - 30, 14, 20, { w: 2, fill: "ink" }); k.rect(cx + 30, cy - 30, 14, 20, { w: 2, fill: "ink" });
  k.rect(cx - 44, cy + 10, 14, 20, { w: 2, fill: "ink" }); k.rect(cx + 30, cy + 10, 14, 20, { w: 2, fill: "ink" });
  k.fill([[cx - 14, cy + 24], [cx + 14, cy + 24], [cx + 30, cy + 70], [cx - 30, cy + 70]], "dots", 0.9);
  k.speedLines(cx, cy, 50, 90, 12, { op: 0.5 });
  k.text(300, 290, "LINE FOLLOWER", { size: 26, cls: "sfx" });
  k.text(300, 320, "LAP TIME 00:41", { size: 14, cls: "lt", c: "red" });
  k.text(110, 470, "WHIRRR", { size: 40, cls: "sfx", c: "red", rot: -8 });
  return k;
}

// ---------------------------------------------------------------- chapter IV: demo day
export function demoDay() {
  const k = new Ink(...W, 81);
  k.hatchRect(0, 0, 900, 330, -0.9, 10, { op: 0.4 });
  k.fill([[600, 0], [670, 0], [790, 330], [600, 330]], "paper", 1);
  k.fill([[600, 0], [670, 0], [790, 330], [600, 330]], "dots", 0.6);
  // bunting
  const bunt = []; for (let i = 0; i <= 12; i++) bunt.push([i * 75, 30 + Math.sin(i * 0.9) * 8 + 14]);
  k.path(bunt, { w: 1.6, raw: true });
  bunt.slice(0, 12).forEach(([x, y], i) => k.poly([[x + 8, y], [x + 50, y + 2], [x + 29, y + 34]], { w: 1.4, fill: i % 2 ? "red" : "paper", amp: 0.1, raw: true }));
  k.rect(160, 70, 400, 160, { w: 3, fill: "paper" });
  k.text(360, 142, "DEMO DAY", { size: 46, cls: "sfx" });
  k.text(360, 186, "TINKERPOT · TERM 3", { size: 15, cls: "lt", c: "red" });
  k.poly([[90, 330], [810, 330], [840, 380], [60, 380]], { w: 3, fill: "paper" });
  k.hatch([[90, 334], [810, 334], [840, 378], [60, 378]], 0, 6, { op: 0.6 });
  const f = figure(k, 640, 330, 1.05, "wave", { ...MIRA, wind: 0.5 });
  // her robot on a little table
  k.rect(400, 270, 120, 60, { w: 2.4, fill: "paper" });
  k.rect(420, 236, 80, 34, { w: 2.2, fill: "red", c: "ink" });
  k.ellipse(430, 272, 10, 10, { w: 2, fill: "ink" }); k.ellipse(490, 272, 10, 10, { w: 2, fill: "ink" });
  for (let r = 0; r < 3; r++) tinyCrowd(k, -20 + r * 20, 920 - r * 20, 430 + r * 40, 22 + r * 7, 13 - r * 2);
  k.text(150, 300, "CLAP", { size: 44, cls: "sfx", c: "red", rot: -12 });
  k.text(800, 290, "CLAP!", { size: 46, cls: "sfx", c: "red", rot: 7 });
  return k;
}

export function nextBuild() {
  const k = new Ink(...N, 91);
  k.hatchRect(0, 0, 600, 440, -0.85, 14, { op: 0.25 });
  // a certificate pinned to the wall
  k.rect(60, 50, 230, 170, { w: 3, fill: "paper" });
  k.rect(72, 62, 206, 146, { w: 1.2 });
  k.text(175, 104, "CERTIFIED", { size: 20, cls: "sfx" });
  k.text(175, 128, "YOUNG ENGINEER", { size: 12, cls: "lt", c: "red" });
  k.seg(110, 168, 240, 168, { w: 1.2 });
  k.ellipse(250, 196, 18, 18, { w: 2, fill: "red", c: "ink" });
  k.poly([[240, 210], [236, 240], [250, 230], [264, 240], [260, 210]], { w: 1.6, fill: "red", c: "ink", raw: true });
  k.seg(0, 440, 600, 440, { w: 3 });
  k.hatchRect(0, 444, 600, 76, -0.3, 6, { op: 0.6 });
  const f = figure(k, 410, 440, 1.45, "point", { kid: "bunches", child: true, wind: 0.8 });
  k.balloon(250, 250, 250, 88, f.head[0] - 10, f.head[1] + 10, ["WHAT DO WE", "BUILD NEXT?"], { size: 18 });
  k.ellipse(f.hand[0] + 20, f.hand[1] - 18, 22, 22, { w: 2.4, fill: "paper" });
  k.text(f.hand[0] + 20, f.hand[1] - 9, "?", { size: 28, cls: "sfx", c: "red" });
  return k;
}

// ---------------------------------------------------------------- chapter V: your turn
export function door() {
  const k = new Ink(...W, 101);
  k.speedLines(450, 250, 140, 640, 64, { c: "red", op: 0.45 });
  // the academy front: door open, sign above
  k.rect(300, 90, 300, 330, { w: 3.4, fill: "paper" });
  k.rect(250, 40, 400, 56, { w: 3, fill: "ink" });
  k.text(450, 78, "TINKERPOT", { size: 32, cls: "sfx", c: "paper" });
  k.rect(390, 180, 120, 240, { w: 3, fill: "ink" });
  k.fill([[392, 182], [508, 182], [508, 418], [392, 418]], "dots", 0.3);
  k.poly([[510, 180], [560, 196], [560, 404], [510, 420]], { w: 2.6, fill: "paper" });
  k.rect(320, 130, 50, 40, { w: 2, fill: "dots" }); k.rect(530, 130, 50, 40, { w: 2, fill: "dots" });
  k.rect(318, 200, 60, 70, { w: 2.2, fill: "paper" }); k.text(348, 230, "FREE", { size: 14, cls: "sfx", c: "red" }); k.text(348, 252, "TRIAL", { size: 13, cls: "lt" });
  k.seg(0, 420, 900, 420, { w: 3 });
  k.poly([[0, 420], [900, 420], [900, 500], [0, 500]], { w: 2, fill: "paper" });
  k.hatch([[0, 426], [900, 426], [900, 500], [0, 500]], -0.3, 8, { op: 0.4 });
  // a new kid and a parent walking up
  figure(k, 200, 470, 1.35, "walk", { scarf: false, kid: "bun" });
  figure(k, 268, 470, 0.95, "walk", { kid: "cap", child: true, wind: 0.6 });
  // Mira, now a mentor, waving from the door
  figure(k, 450, 420, 1.05, "wave", { ...MIRA, flip: true, wind: 0.8 });
  k.balloon(620, 230, 240, 84, 486, 290, ["COME IN!", "WE'RE BUILDING ROBOTS."], { size: 15 });
  return k;
}
