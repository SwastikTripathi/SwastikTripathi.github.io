// Pixel-art pets, all drawn in code. Each maker returns { name, frames: [canvas...], flip: [canvas...], w, h }.
// Fish are generated from a few parameters (body, belly, stripes, tail, fins) with an outline pass,
// the rest are generated from small shape rules. Everything faces right; `flip` holds mirrored frames.

const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const shade = (h, f) => { const c = hexToRgb(h).map((v) => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))))); return `rgb(${c[0]},${c[1]},${c[2]})`; };

class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Array(w * h).fill(null); }
  set(x, y, col) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = col; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.c[y * this.w + x] : null; }
  outline(col) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push([x, y]);
    }
    for (const [x, y] of add) this.set(x, y, col);
  }
  toCanvas(flip = false) {
    const cv = document.createElement("canvas"); cv.width = this.w; cv.height = this.h;
    const g = cv.getContext("2d");
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const col = this.c[y * this.w + x]; if (!col) continue;
      g.fillStyle = col; g.fillRect(flip ? this.w - 1 - x : x, y, 1, 1);
    }
    return cv;
  }
}
const pack = (name, grids) => ({ name, w: grids[0].w, h: grids[0].h, frames: grids.map((g) => g.toCanvas()), flip: grids.map((g) => g.toCanvas(true)) });

// ---------------------------------------------------------------- fish
export function fish(o) {
  const { name, L, H, body, belly = shade(body, 1.35), line = shade(body, 0.35), stripes = [], stripeCol = "#ffffff",
    tail = "fork", tailCol = body, finCol = shade(body, 0.8), tall = false, mouth = true, spots = null, blush = true, rear = null } = o;
  const tl = Math.max(3, Math.round(L * 0.28));
  const W = L + tl + 4, Ht = H + 6;
  const cx = tl + 2 + L / 2, cy = 3 + H / 2;
  const grids = [0, 1].map((fr) => {
    const g = new Grid(W, Ht);
    // dorsal fin
    for (let i = 0; i < Math.round(L * 0.35); i++) {
      const x = cx - L * 0.15 + i, hgt = Math.round((1 - i / (L * 0.35)) * (tall ? 3 : 2));
      for (let k = 1; k <= hgt; k++) g.set(x, cy - H / 2 - k + 1, finCol);
    }
    // tail
    const sway = fr ? 1 : 0;
    for (let i = 0; i < tl; i++) {
      const x = tl + 2 - i, sp = Math.round(1 + (i / tl) * (H * 0.55));
      for (let k = -sp; k <= sp; k++) {
        if (tail === "fork" && i > tl * 0.45 && Math.abs(k) < sp * 0.45) continue;
        g.set(x, cy + k + (i > tl * 0.4 ? sway : 0), tailCol);
      }
    }
    // body
    for (let y = 0; y < Ht; y++) for (let x = tl + 1; x < W - 1; x++) {
      const dx = (x + 0.5 - cx) / (L / 2), dy = (y + 0.5 - cy) / (H / 2);
      const e = Math.pow(Math.abs(dx), dx > 0 ? 2.3 : 1.8) + Math.pow(Math.abs(dy), 2);
      if (e <= 1) {
        let col = dy > 0.25 ? belly : body;
        if (rear && dx < -0.15) col = rear;
        if (spots && ((x * 7 + y * 13) % 11 === 0)) col = spots;
        for (const s of stripes) if (Math.abs(x - (tl + 2 + s * L)) < 1.1) col = stripeCol;
        g.set(x, y, col);
      }
    }
    // pectoral fin, flaps between frames
    const px = Math.round(cx + L * 0.05), py = Math.round(cy + H * 0.12);
    g.set(px, py, finCol); g.set(px - 1, py + (fr ? 1 : 0), finCol); g.set(px - 2, py + 1, finCol);
    g.outline(line);
    // big eye with highlight, cheek
    const ex = Math.round(cx + L * 0.27), ey = Math.round(cy - H * 0.14);
    if (H >= 6) { g.set(ex, ey, "#11131f"); g.set(ex + 1, ey, "#11131f"); g.set(ex, ey + 1, "#11131f"); g.set(ex + 1, ey + 1, "#11131f"); g.set(ex, ey, "#ffffff"); }
    else g.set(ex, ey, "#11131f");
    if (blush && H >= 7) g.set(ex - 1, ey + 2, "#ff8fa3");
    if (mouth) g.set(Math.round(cx + L / 2 - 1), Math.round(cy + H * 0.12), line);
    return g;
  });
  return pack(name, grids);
}


function fromStrings(name, rows, pal, bob = true) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const grids = [0, 1].map((fr) => {
    const g = new Grid(w, h + 1);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) g.set(x, y + (bob && fr ? 1 : 0), pal[ch]); }));
    return g;
  });
  return pack(name, grids);
}

// ---------------------------------------------------------------- four-legged pets, generated from a few parameters
// Everything faces right and stands on the bottom row. Frame 0 and 1 are a walk cycle, frame 2 is sitting still.
export function quad(o) {
  const { name, L, H, leg, r, col, belly = shade(col, 1.22), line = shade(col, 0.3), ear = "flop", tail = "up", snout = 2,
    headCol = col, earCol = shade(headCol, 0.72), patch = null, stripes = null, collar = null, hop = false, muzzle = belly } = o;
  const earH = ear === "long" ? 6 : ear === "point" ? 2 : 0;
  const tailRoom = 4;
  const W = tailRoom + L + 2 * r + snout + 3, Ht = leg + H + 2 * r + earH + 2;
  const grids = [0, 1, 2].map((fr) => {
    const g = new Grid(W, Ht);
    const sit = fr === 2;
    const yo = hop && fr === 1 ? -1 : 0;
    const ground = Ht - 1;
    const bottom = ground - leg + yo, top = bottom - H + 1;
    const x0 = tailRoom + 1, x1 = x0 + L - 1;
    const hx = x1 + r - 1, hy = top - r + 2 - (sit ? 1 : 0);
    // legs (far pair darker)
    const legs = [[x0 + 1, 1, -1], [x0 + 3, 0, 0], [x1 - 3, 0, 0], [x1 - 1, 1, 1]];
    legs.forEach(([lx, near, swing], i) => {
      const c = near ? col : shade(col, 0.78);
      let len = ground - bottom, dx = 0;
      if (!sit && fr === 1 && !hop) { if (near) dx = swing; else len -= 1; }
      if (sit && i < 2) len = 1;
      for (let k = 1; k <= len; k++) g.set(lx + (k > len / 2 ? dx : 0), bottom + k, c);
      if (sit && i < 2) { g.set(lx - 1, ground, c); g.set(lx, ground, c); g.set(lx + 1, ground, c); }
    });
    // body (sitting tilts the rear down)
    for (let y = top; y <= bottom; y++) for (let x = x0; x <= x1; x++) {
      if ((x === x0 || x === x1) && (y === top || y === bottom)) continue;
      let c = y > top + H * 0.55 ? belly : col;
      if (stripes && (x - x0) % 3 === 0 && y < top + H * 0.6) c = stripes;
      if (patch && x > x0 + L * 0.22 && x < x0 + L * 0.68 && y < top + H * 0.62) c = patch;
      g.set(x, y + (sit && x < x0 + L / 2 ? Math.round((x0 + L / 2 - x) / 3) : 0), c);
    }
    // tail
    const ty = top + 1 + (sit ? 2 : 0), wag = fr === 1 ? 1 : 0;
    if (tail === "up") { g.set(x0 - 1, ty - 1, col); g.set(x0 - 2, ty - 2, col); g.set(x0 - 2 - wag, ty - 3, col); g.set(x0 - 3 - wag, ty - 4, belly); }
    if (tail === "curl") { g.set(x0 - 1, ty - 1, col); g.set(x0 - 2, ty - 2, col); g.set(x0 - 1, ty - 3, col); g.set(x0, ty - 3 + wag, belly); }
    if (tail === "long") { g.set(x0 - 1, ty, col); g.set(x0 - 2, ty - 1, col); g.set(x0 - 3, ty - 2, col); g.set(x0 - 3, ty - 3, col); g.set(x0 - 3 + wag, ty - 4, col); g.set(x0 - 2 + wag, ty - 5, col); }
    if (tail === "fluffy") { g.set(x0 - 1, ty, "#ffffff"); g.set(x0 - 2, ty, "#ffffff"); g.set(x0 - 1, ty + 1, "#ffffff"); g.set(x0 - 2, ty - 1 + wag, "#ffffff"); }
    if (tail === "stub") { g.set(x0 - 1, ty - 1, col); }
    // head
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) if (x * x + y * y <= r * r + r * 0.6) g.set(hx + x, hy + y, headCol);
    // muzzle and nose
    const my = hy + Math.max(0, Math.round(r * 0.2));
    for (let x = 0; x < snout; x++) for (let y = 0; y <= Math.max(1, Math.round(r * 0.55)); y++) g.set(hx + r + x, my + y, muzzle);
    // ears
    if (ear === "flop") for (let k = 0; k <= r; k++) { g.set(hx - 1, hy - r + 1 + k, earCol); g.set(hx - 2, hy - r + 1 + k, earCol); }
    if (ear === "point") { g.set(hx - 1, hy - r, headCol); g.set(hx - 1, hy - r - 1, headCol); g.set(hx - 2, hy - r, headCol); g.set(hx + 1, hy - r, headCol); g.set(hx + 1, hy - r - 1, headCol); g.set(hx + 2, hy - r, headCol); }
    if (ear === "long") for (let k = 1; k <= earH; k++) { g.set(hx - 1, hy - r - k + (k > 4 && fr === 1 ? 1 : 0), headCol); g.set(hx, hy - r - k, k > 1 && k < earH ? "#ffb3c1" : headCol); g.set(hx + 2, hy - r - k + 1, headCol); }
    // collar
    if (collar) for (let k = -1; k <= 1; k++) g.set(x1 + k, top - (k === 1 ? 1 : 0), collar), g.set(x1 + k, top + 1, collar);
    g.outline(line);
    // face details after the outline so they stay crisp
    g.set(hx + Math.round(r * 0.35), hy - Math.round(r * 0.3), "#11131f");
    if (r >= 4) g.set(hx + Math.round(r * 0.35), hy - Math.round(r * 0.3) - 1, "#11131f");
    g.set(hx + r + snout - 1, my, "#2a1610");
    if (ear === "point" || ear === "long") g.set(hx + Math.round(r * 0.35) - 1, hy + 1, "#ff9fb0");
    if (collar) g.set(x1, top + 2, "#ffd23f");
    return g;
  });
  return pack(name, grids);
}

// ---------------------------------------------------------------- tortoise
export function tortoise() {
  const grids = [0, 1, 2].map((fr) => {
    const W = 20, H = 10, g = new Grid(W, H);
    const cx = 9, base = 7;
    for (let y = 0; y < 6; y++) { const w = Math.round(Math.sqrt(1 - ((5 - y) / 6) ** 2) * 7); for (let x = -w; x <= w; x++) g.set(cx + x, base - 5 + y, ((x + y) % 3 === 0) ? "#6f8f3a" : (y > 3 ? "#9c7a3c" : "#8aa84a")); }
    for (let x = cx - 7; x <= cx + 7; x++) g.set(x, base + 1, "#c9a46a");
    const st = fr === 1 ? 1 : 0;
    [[cx - 5 - st, base + 2], [cx - 2 + st, base + 2], [cx + 3 - st, base + 2], [cx + 6 + st, base + 2]].forEach(([x, y]) => g.set(x, y, "#9fbf6a"));
    const hx = 17 + (fr === 2 ? -1 : 0);
    g.set(hx, base - 1, "#9fbf6a"); g.set(hx + 1, base - 1, "#9fbf6a"); g.set(hx, base, "#9fbf6a"); g.set(hx + 1, base, "#9fbf6a"); g.set(hx - 1, base, "#9fbf6a");
    g.outline("#2f3a14");
    g.set(hx + 1, base - 1, "#11131f");
    return g;
  });
  return pack("Star tortoise", grids);
}

// ---------------------------------------------------------------- birds (flying, two frames)
const BIRD_UP = [
  "..k......",
  ".kgk.....",
  ".kggk.kk.",
  "..kgggyyek",
  "...kggyyk.",
  "....kkkk..",
];
const BIRD_DN = [
  ".........",
  ".........",
  "......kk.",
  ".kkkggyyek",
  "kggggggyk.",
  ".kkgkkkk..",
  "...k......",
];
export function bird(name, g1, g2) {
  const pal = { k: "#1d2b1a", g: g1, y: g2, e: "#11131f" };
  const a = fromStrings(name, BIRD_UP, pal, false), b = fromStrings(name, BIRD_DN, pal, false);
  const W = Math.max(a.w, b.w), H = Math.max(a.h, b.h);
  const fit = (cv) => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(cv, 0, H - cv.height); return c; };
  return { name, w: W, h: H, frames: [fit(a.frames[0]), fit(b.frames[0])], flip: [fit(a.flip[0]), fit(b.flip[0])] };
}

// ---------------------------------------------------------------- small icons
const BONE = ["kk...kk", "kwkkkwk", ".kwwwk.", "kwkkkwk", "kk...kk"];
const SYRINGE = ["........kk", ".......kgk", "kkkkkkkk..", "kwwbbbbbkk", "kkkkkkkk..", ".......k.."];
const SCISSORS = [".kk...kk.", "kwwk.kwwk", ".kk.k.kk.", "....k....", "...k.k...", "..k...k..", ".k.....k."];
const CROSS = ["..kkk..", "..krk..", "kkkrkkk", "krrrrrk", "kkkrkkk", "..krk..", "..kkk.."];
const HOUSE = ["...kk...", "..krrk..", ".krrrrk.", "kkkkkkkk", ".kwwwwk.", ".kwkkwk.", ".kwkkwk.", ".kkkkkk."];
const TOOTH = [".kkkkk.", "kwwwwwk", "kwwwwwk", ".kwwwk.", ".kwkwk.", ".kk.kk."];
const BALL = [".kkk.", "kyyyk", "kywyk", "kyyyk", ".kkk."];
const icoPal = { k: "#10233f", w: "#ffffff", g: "#9fd8ff", b: "#4fa3ff", r: "#ff5a5a", y: "#d8f05a" };
export const icons = () => ({
  bone: fromStrings("Bone", BONE, icoPal, false), syringe: fromStrings("Vaccine", SYRINGE, icoPal, false),
  scissors: fromStrings("Grooming", SCISSORS, icoPal, false), cross: fromStrings("Care", CROSS, icoPal, false),
  house: fromStrings("Visit", HOUSE, icoPal, false), tooth: fromStrings("Dental", TOOTH, icoPal, false),
  ball: fromStrings("Ball", BALL, icoPal, false),
});

// ---------------------------------------------------------------- catalogue
export function makeAll() {
  return {
    indie: quad({ name: "Indie dog", L: 11, H: 5, leg: 4, r: 3, col: "#c98a4b", ear: "point", tail: "curl", collar: "#e2453c" }),
    golden: quad({ name: "Golden retriever", L: 13, H: 6, leg: 4, r: 4, col: "#e3ad52", ear: "flop", tail: "up", collar: "#2f6fe0" }),
    beagle: quad({ name: "Beagle", L: 11, H: 5, leg: 3, r: 4, col: "#f4ecdc", headCol: "#b8743a", earCol: "#8a4f22", patch: "#3a2a20", ear: "flop", tail: "up", muzzle: "#f4ecdc", collar: "#2fbf71" }),
    pug: quad({ name: "Pug", L: 8, H: 5, leg: 3, r: 4, col: "#e8cf9f", headCol: "#e8cf9f", earCol: "#3a2a20", muzzle: "#3a2a20", snout: 1, ear: "flop", tail: "curl" }),
    ginger: quad({ name: "Ginger cat", L: 9, H: 4, leg: 3, r: 3, col: "#ec8f45", stripes: "#c4672a", ear: "point", tail: "long", snout: 1, belly: "#fbe3c8" }),
    grey: quad({ name: "Grey cat", L: 9, H: 4, leg: 3, r: 3, col: "#9aa3ad", ear: "point", tail: "long", snout: 1, belly: "#e6ebef" }),
    rabbit: quad({ name: "Rabbit", L: 7, H: 4, leg: 2, r: 3, col: "#efe8dc", belly: "#ffffff", ear: "long", tail: "fluffy", snout: 1, hop: true }),
    tortoise: tortoise(),
    budgie: bird("Budgie", "#62d26f", "#ffe14d"),
    mynah: bird("Mynah", "#3a3340", "#ffc43d"),
    goldfish: fish({ name: "Goldfish", L: 9, H: 6, body: "#ff8a2a", tail: "round", line: "#5a2406" }),
  };
}
