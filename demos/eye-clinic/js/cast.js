// The cast: one stylised character per clinic service, drawn as SVG in code.
// Every character stands on the floor line y = h of its own viewBox.
export const INK = "#17140F";

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };

// Body shapes. Each returns { w, h, back, body, front, eyes:[[x,y,r]], mouth:[x,y,w], cheeks:[[x,y]], glasses? }
// `F` is the body gradient fill, `S` the shade colour, `L` a light tint, `C` the base colour.
const SHAPES = {
  // Phoropter: the eye-test machine, two lens wheels for eyes
  phoro: ({ F, S, L }) => ({
    w: 260, h: 250,
    back: `<rect x="118" y="196" width="24" height="54" rx="6" fill="${INK}"/><rect x="84" y="236" width="92" height="14" rx="7" fill="${INK}"/>`,
    body: `<rect x="112" y="34" width="36" height="26" rx="8" fill="${INK}"/><circle cx="130" cy="28" r="12" fill="${L}" stroke="${INK}" stroke-width="3"/>
           <rect x="8" y="58" width="244" height="146" rx="58" fill="${F}"/>
           <circle cx="80" cy="128" r="46" fill="${INK}"/><circle cx="180" cy="128" r="46" fill="${INK}"/>
           <circle cx="80" cy="128" r="40" fill="none" stroke="${L}" stroke-width="3" stroke-dasharray="4 7"/><circle cx="180" cy="128" r="40" fill="none" stroke="${L}" stroke-width="3" stroke-dasharray="4 7"/>
           <rect x="124" y="104" width="12" height="40" rx="6" fill="${S}"/>
           <circle cx="22" cy="96" r="9" fill="${S}"/><circle cx="238" cy="96" r="9" fill="${S}"/>`,
    eyes: [[80, 128, 31], [180, 128, 31]], mouth: [130, 180, 24], cheeks: [[40, 170], [220, 170]],
  }),
  // A tall beam with a laser bulb: LASIK
  beam: ({ F, S, C }) => ({
    w: 140, h: 352,
    back: `<circle cx="70" cy="36" r="58" fill="url(#glow-${C.slice(1)})"/>`,
    body: `<rect x="22" y="62" width="96" height="290" rx="48" fill="${F}"/>
           <circle cx="70" cy="36" r="22" fill="#FFF8DE" stroke="${INK}" stroke-width="3"/>
           <path d="M70 22v28M56 36h28" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
           <path d="M58 62 v-8 h24 v8" fill="${INK}"/>
           <rect x="22" y="282" width="96" height="9" fill="${S}" opacity=".45"/><rect x="22" y="302" width="96" height="9" fill="${S}" opacity=".45"/>`,
    eyes: [[70, 140, 36]], mouth: [70, 214, 26], cheeks: [[38, 190], [102, 190]],
  }),
  // Kid with a cap and tiny round specs
  kid: ({ F, S }) => ({
    w: 210, h: 222,
    body: `<rect x="30" y="74" width="150" height="148" rx="60" fill="${F}"/>
           <path d="M36 98 Q105 22 174 98 Z" fill="${INK}"/><path d="M150 92 Q196 88 206 100 Q180 108 150 102 Z" fill="${INK}"/>
           <circle cx="105" cy="48" r="7" fill="${S}"/>`,
    eyes: [[80, 140, 19], [130, 140, 19]], mouth: [105, 186, 22], cheeks: [[56, 172], [154, 172]],
    glasses: [[80, 140, 26], [130, 140, 26]],
  }),
  // Round blob in big frames: the optical shop
  specs: ({ F }) => ({
    w: 240, h: 240,
    body: `<path d="${blob(120, 134, 104, 240)}" fill="${F}"/>`,
    eyes: [[94, 124, 23], [148, 124, 23]], mouth: [121, 186, 28], cheeks: [[70, 168], [172, 168]],
    glasses: [[94, 124, 33], [148, 124, 33]],
  }),
  // Contact lens dome
  lens: ({ F, S, L }) => ({
    w: 250, h: 210,
    body: `<path d="M14 210 V150 A111 111 0 0 1 236 150 V210 Z" fill="${F}"/>
           <path d="M44 120 A86 86 0 0 1 120 66" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round" opacity=".9"/>
           <path d="M14 186 H236" stroke="${S}" stroke-width="5" opacity=".35"/>`,
    eyes: [[98, 128, 25], [152, 128, 25]], mouth: [125, 172, 28], cheeks: [[66, 162], [184, 162]],
  }),
  // Eye-drop bottle: dry eyes and screen strain
  drop: ({ F, S, L }) => ({
    w: 190, h: 300,
    body: `<path d="M84 8 Q95 -4 106 8 L112 40 H78 Z" fill="${INK}"/>
           <rect x="66" y="38" width="58" height="34" rx="8" fill="${INK}"/>
           <path d="M60 72 H130 Q170 72 174 120 L180 262 Q182 300 146 300 H44 Q8 300 10 262 L16 120 Q20 72 60 72 Z" fill="${F}"/>
           <rect x="24" y="214" width="142" height="44" rx="10" fill="${L}" opacity=".75"/>
           <path d="M44 236 h70" stroke="${S}" stroke-width="6" stroke-linecap="round" opacity=".6"/>`,
    eyes: [[72, 150, 21], [118, 150, 21]], mouth: [95, 192, 22], cheeks: [[48, 182], [142, 182]],
  }),
  // Iris, the flower: retina and diabetic eye checks
  iris: ({ F, S, L }) => {
    let petals = "";
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      petals += `<circle cx="${(115 + Math.cos(a) * 70).toFixed(1)}" cy="${(112 + Math.sin(a) * 70).toFixed(1)}" r="34" fill="${L}" stroke="${S}" stroke-width="2.5" stroke-opacity=".45"/>`;
    }
    return {
      w: 230, h: 302,
      back: `<path d="M115 180 C120 226 106 256 115 302" fill="none" stroke="#3F6B3B" stroke-width="10" stroke-linecap="round"/>
             <path d="M113 258 C90 236 64 240 52 254 C74 270 98 268 113 258 Z" fill="#5C8F4F"/>
             <path d="M117 232 C140 210 166 214 178 228 C156 244 132 242 117 232 Z" fill="#5C8F4F"/>`,
      body: `${petals}<circle cx="115" cy="112" r="74" fill="${F}"/>`,
      eyes: [[93, 106, 21], [137, 106, 21]], mouth: [115, 150, 26], cheeks: [[74, 138], [156, 138]],
    };
  },
  // Eye chart on legs
  chart: ({ F, S }) => ({
    w: 200, h: 300,
    back: `<path d="M50 250 L36 300 M150 250 L164 300" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`,
    body: `<rect x="20" y="10" width="160" height="246" rx="26" fill="${F}"/>
           <rect x="34" y="24" width="132" height="218" rx="16" fill="#FFFDF7" opacity=".92"/>
           <text x="100" y="74" text-anchor="middle" font-family="Syne, sans-serif" font-weight="800" font-size="46" fill="${INK}">E</text>
           <text x="100" y="186" text-anchor="middle" font-family="Syne, sans-serif" font-weight="800" font-size="17" letter-spacing="5" fill="${INK}">FPTOZ</text>
           <text x="100" y="208" text-anchor="middle" font-family="Syne, sans-serif" font-weight="800" font-size="12" letter-spacing="5" fill="${INK}" opacity=".85">LPEDTCF</text>
           <text x="100" y="226" text-anchor="middle" font-family="Syne, sans-serif" font-weight="800" font-size="8" letter-spacing="4" fill="${INK}" opacity=".7">EDFCZPOT</text>`,
    eyes: [[72, 116, 19], [128, 116, 19]], mouth: [100, 152, 20], cheeks: [[50, 142], [150, 142]],
  }),
};

function blob(cx, cy, R, floor) {
  const pts = [];
  const n = 64;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = R * (1 + 0.055 * Math.sin(3 * a + 0.8) + 0.035 * Math.sin(5 * a + 2.1));
    pts.push([cx + Math.cos(a) * r * 1.06, Math.min(floor, cy + Math.sin(a) * r * 0.98)]);
  }
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    d += i === 0 ? `M${m[0].toFixed(1)} ${m[1].toFixed(1)}` : "";
    const nq = pts[(i + 2) % n];
    const m2 = [(q[0] + nq[0]) / 2, (q[1] + nq[1]) / 2];
    d += ` Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m2[0].toFixed(1)} ${m2[1].toFixed(1)}`;
  }
  return d + "Z";
}

let UID = 0;

export const MOUTH = {
  rest: (w) => `M${-w / 2} 0 Q0 ${w * 0.42} ${w / 2} 0`,
  smile: (w) => `M${-w * 0.62} -2 Q0 ${w * 0.75} ${w * 0.62} -2`,
  grin: (w) => `M${-w * 0.7} -3 Q0 ${w * 1.05} ${w * 0.7} -3 Z`,
  o: (w) => `M0 ${-w * 0.2} a${w * 0.2} ${w * 0.26} 0 1 0 0.01 0 Z`,
  flat: (w) => `M${-w * 0.36} 2 L${w * 0.36} 2`,
};

// Build one SVG instance of a character. Returns the element plus handles for animation.
export function buildCharacter(id, color, { title = "" } = {}) {
  const uid = "c" + UID++;
  const C = color;
  const S = mix(C, INK, 0.26);
  const L = mix(C, "#ffffff", 0.38);
  const lidC = mix(C, INK, 0.14);
  const iris = mix(C, INK, 0.62);
  const F = `url(#g-${uid})`;
  const shape = SHAPES[id]({ F, S, L, C });
  const { w, h } = shape;
  const ns = "http://www.w3.org/2000/svg";

  let eyesSvg = "";
  shape.eyes.forEach(([x, y, r], k) => {
    const cid = `${uid}-e${k}`;
    eyesSvg += `
      <g class="eye" transform="translate(${x} ${y})">
        <clipPath id="clip-${cid}"><circle r="${r}"/></clipPath>
        <circle r="${r + 2.2}" fill="${S}" opacity=".55"/>
        <circle r="${r}" fill="url(#eyeWhite)"/>
        <g clip-path="url(#clip-${cid})">
          <g class="pupil">
            <circle r="${(r * 0.56).toFixed(2)}" fill="${iris}"/>
            <circle r="${(r * 0.56).toFixed(2)}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="${(r * 0.07).toFixed(2)}"/>
            <circle class="pp" r="${(r * 0.31).toFixed(2)}" fill="${INK}"/>
            <circle cx="${(-r * 0.2).toFixed(2)}" cy="${(-r * 0.22).toFixed(2)}" r="${(r * 0.13).toFixed(2)}" fill="#fff"/>
            <circle cx="${(r * 0.17).toFixed(2)}" cy="${(r * 0.15).toFixed(2)}" r="${(r * 0.055).toFixed(2)}" fill="#fff" opacity=".8"/>
          </g>
          <ellipse cy="${-r * 0.95}" rx="${r}" ry="${r * 0.5}" fill="${INK}" opacity=".08"/>
          <g class="lid2"><rect x="${-r - 3}" y="${r}" width="${2 * r + 6}" height="${r * 2.4}" fill="${lidC}"/></g>
          <g class="lid">
            <rect x="${-r - 3}" y="${-r * 3.4}" width="${2 * r + 6}" height="${r * 2.4}" fill="${lidC}"/>
            <path d="M${-r - 2} ${-r} H${r + 2}" stroke="${INK}" stroke-width="${Math.max(2.4, r * 0.11).toFixed(2)}"/>
          </g>
        </g>
        <path class="happy" d="M${-r * 0.62} ${r * 0.18} Q0 ${-r * 0.62} ${r * 0.62} ${r * 0.18}" fill="none" stroke="${INK}" stroke-width="${Math.max(3, r * 0.17).toFixed(2)}" stroke-linecap="round" opacity="0"/>
      </g>`;
  });
  const glasses = shape.glasses
    ? `<g fill="none" stroke="${INK}" stroke-width="5">${shape.glasses.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".14"/>`).join("")}
       <path d="M${shape.glasses[0][0] + shape.glasses[0][2]} ${shape.glasses[0][1] - 2} Q${(shape.glasses[0][0] + shape.glasses[1][0]) / 2} ${shape.glasses[0][1] - 12} ${shape.glasses[1][0] - shape.glasses[1][2]} ${shape.glasses[1][1] - 2}"/></g>`
    : "";
  const [mx, my, mw] = shape.mouth;
  const cheeks = shape.cheeks.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6.5" fill="#FF6F61"/>`).join("");

  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 -12 ${w} ${h + 24}`);
  svg.setAttribute("class", "char");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.dataset.w = w;
  svg.dataset.h = h;
  svg.innerHTML = `
    <defs>
      <linearGradient id="g-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}">
        <stop offset="0" stop-color="${L}"/><stop offset=".45" stop-color="${C}"/><stop offset="1" stop-color="${S}"/>
      </linearGradient>
      <radialGradient id="glow-${C.slice(1)}"><stop offset="0" stop-color="${C}" stop-opacity=".75"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse class="shadow" cx="${w / 2}" cy="${h - 1}" rx="${w * 0.4}" ry="9" fill="${INK}" opacity=".16"/>
    <g class="root">
      ${shape.back || ""}
      ${shape.body}
      <path d="${bodySheen(id, w, h)}" fill="url(#sheen)" opacity=".9"/>
      <g class="face">
        <g class="cheeks" opacity=".28">${cheeks}</g>
        ${eyesSvg}
        ${glasses}
        <path class="mouth" transform="translate(${mx} ${my})" d="${MOUTH.rest(mw)}" fill="${INK}" fill-opacity="0" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;

  const eyeEls = [...svg.querySelectorAll(".eye")].map((g, k) => {
    const [x, y, r] = shape.eyes[k];
    return {
      x, y, r,
      pupil: g.querySelector(".pupil"), pp: g.querySelector(".pp"), lid: g.querySelector(".lid"), lid2: g.querySelector(".lid2"),
      happy: g.querySelector(".happy"),
      px: 0, py: 0, vx: 0, vy: 0, lidY: -1, ppS: 1, happyOn: false,
      ppR: r * 0.31,
    };
  });
  return {
    id, title, svg, w, h, color: C,
    root: svg.querySelector(".root"), face: svg.querySelector(".face"),
    mouth: svg.querySelector(".mouth"), mw, cheeks: svg.querySelector(".cheeks"),
    eyes: eyeEls,
  };
}

// A soft highlight across the upper left of each body.
function bodySheen(id, w, h) {
  const top = { phoro: 64, beam: 64, kid: 80, specs: 36, lens: 50, drop: 80, iris: 42, chart: 20 }[id] || 40;
  const cx = w * 0.36, cy = top + (h - top) * 0.22, rx = w * 0.2, ry = (h - top) * 0.16;
  return `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
}

// A letter "o" that is also an eye, for headings.
export function buildLetterEye() {
  const uid = "l" + UID++;
  const span = document.createElement("span");
  span.className = "oeye";
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = `<svg viewBox="-50 -50 100 100" focusable="false">
    <clipPath id="clip-${uid}"><circle r="36"/></clipPath>
    <circle r="43" fill="#fff" stroke="${INK}" stroke-width="15"/>
    <g clip-path="url(#clip-${uid})">
      <g class="pupil"><circle class="pp" r="19" fill="${INK}"/><circle cx="-7" cy="-8" r="6" fill="#fff"/></g>
      <g class="lid"><rect x="-40" y="-122" width="80" height="86" fill="${INK}"/></g>
    </g></svg>`;
  const svg = span.querySelector("svg");
  const eye = {
    x: 0, y: 0, r: 36, pupil: svg.querySelector(".pupil"), pp: svg.querySelector(".pp"), lid: svg.querySelector(".lid"),
    px: 0, py: 0, vx: 0, vy: 0, lidY: -1, ppS: 1, ppR: 19, letter: true,
  };
  return { span, svg, eye };
}
