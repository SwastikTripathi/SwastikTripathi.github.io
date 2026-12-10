// The desert temple: procedural textures, architecture, sun, sand, sky. Axis runs along +z from the sanctum.
import * as THREE from "three";

export function rng(seed = 1) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// ------------------------------------------------------------------ textures
function stoneCanvas(seed = 3, base = [201, 167, 122], course = 64) {
  const c = cv(512, 512), g = c.getContext("2d"), r = rng(seed);
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += course) {
    const off = (y / course) % 2 ? 0 : 64 + r() * 40;
    for (let x = -off; x < 512; x += 120 + r() * 70) {
      const v = (r() - 0.5) * 26;
      g.fillStyle = `rgba(${base[0] + v},${base[1] + v * 0.9},${base[2] + v * 0.8},1)`;
      g.fillRect(x, y, 200, course);
      g.fillStyle = "rgba(60,40,20,0.45)"; g.fillRect(x, y, 2, course);
    }
    g.fillStyle = "rgba(60,40,20,0.5)"; g.fillRect(0, y, 512, 2);
    g.fillStyle = "rgba(255,240,210,0.12)"; g.fillRect(0, y + 2, 512, 1);
  }
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 30; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "90,60,30" : "255,235,200"},${0.05 + r() * 0.08})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 7, 0, 7); g.fill(); }
  return c;
}
function tex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sandCanvas() {
  const c = cv(512, 512), g = c.getContext("2d"), r = rng(9);
  g.fillStyle = "#c79a68"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 1) { const v = Math.sin(y * 0.35 + Math.sin(y * 0.05) * 4) * 10; g.fillStyle = `rgba(${v > 0 ? "255,230,190" : "90,60,30"},${Math.abs(v) / 90})`; g.fillRect(0, y, 512, 1); }
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 34; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  return c;
}
function pavingCanvas() {
  const c = cv(512, 512), g = c.getContext("2d"), r = rng(21);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
    const v = (r() - 0.5) * 24; g.fillStyle = `rgb(${186 + v},${152 + v},${112 + v})`; g.fillRect(x, y, 128, 128);
    g.strokeStyle = "rgba(60,40,20,0.55)"; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, 125, 125);
  }
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  // drifted sand at the joints
  for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(205,165,115,0.25)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 6 + r() * 14, r() * 3, 0, 7); g.fill(); }
  return c;
}
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const GLYPH = {
  tent(g) { g.beginPath(); g.moveTo(52, 300); g.lineTo(128, 180); g.lineTo(204, 300); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(128, 180); g.lineTo(128, 300); g.moveTo(108, 300); g.lineTo(128, 250); g.lineTo(148, 300); g.stroke(); g.beginPath(); g.moveTo(128, 180); g.lineTo(128, 160); g.stroke(); },
  court(g) { g.strokeRect(60, 180, 136, 120); g.strokeRect(96, 216, 64, 64); g.beginPath(); g.arc(128, 248, 16, 0, 7); g.stroke(); },
  haveli(g) { g.beginPath(); g.moveTo(70, 300); g.lineTo(70, 220); g.quadraticCurveTo(70, 180, 128, 172); g.quadraticCurveTo(186, 180, 186, 220); g.lineTo(186, 300); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(88 + i * 30, 300); g.lineTo(88 + i * 30, 250); g.arc(101 + i * 30, 250, 13, Math.PI, 0); g.lineTo(114 + i * 30, 300); g.stroke(); } },
  pool(g) { for (let i = 0; i < 4; i++) g.strokeRect(60 + i * 16, 180 + i * 16, 136 - i * 32, 120 - i * 32); },
  stars(g) { const st = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.42 : r; i ? g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) : g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.stroke(); }; st(128, 220, 40); st(78, 286, 16); st(184, 280, 20); },
  family(g) { [[88, 0.8], [128, 1], [168, 0.8]].forEach(([x, s]) => { g.beginPath(); g.arc(x, 222 - 4 * s, 16 * s, 0, 7); g.stroke(); g.beginPath(); g.arc(x, 290, 34 * s, Math.PI, 0); g.stroke(); }); },
};
export function steleCanvas(p, k) {
  const c = cv(256, 512), g = c.getContext("2d");
  g.fillStyle = "#2a2019"; g.fillRect(0, 0, 256, 512);
  const r = rng(40 + k); const img = g.getImageData(0, 0, 256, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  g.strokeStyle = p.color; g.fillStyle = p.color; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
  g.strokeRect(22, 22, 212, 468); g.lineWidth = 2; g.strokeRect(34, 34, 188, 444);
  g.font = "600 46px Fraunces Variable, Georgia, serif"; g.textAlign = "center"; g.fillText(ROMAN[k] || "", 128, 120);
  g.lineWidth = 7; (GLYPH[p.id] || GLYPH.tent)(g);
  const tt = p.title.toUpperCase(); let fs = 22; do { g.font = `600 ${fs}px JetBrains Mono Variable, monospace`; fs--; } while (g.measureText(tt).width > 180 && fs > 10); g.fillText(tt, 128, 384);
  g.lineWidth = 3; g.beginPath(); g.moveTo(70, 408); g.lineTo(186, 408); g.stroke();
  g.font = "400 30px Fraunces Variable, Georgia, serif"; g.fillText("₹ " + p.price.toLocaleString("en-IN"), 128, 448);
  return c;
}
function coronaCanvas() {
  const c = cv(512, 512), g = c.getContext("2d"), gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  gr.addColorStop(0, "rgba(255,200,130,0)"); gr.addColorStop(0.2, "rgba(255,190,120,0.35)"); gr.addColorStop(0.255, "rgba(255,180,100,0.5)"); gr.addColorStop(0.33, "rgba(255,140,60,0.2)"); gr.addColorStop(0.55, "rgba(255,110,40,0.06)"); gr.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  return c;
}
function dotCanvas() {
  const c = cv(64, 64), g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,230,180,1)"); gr.addColorStop(0.4, "rgba(255,200,130,0.4)"); gr.addColorStop(1, "rgba(255,180,100,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}

// ------------------------------------------------------------------ shaders
const NOISE3 = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;} vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);} vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){ const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx); vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy; i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx; vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y); vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0)); vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m; return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3))); }`;

// ------------------------------------------------------------------ build
export function buildWorld(scene, { mobile, projects }) {
  const up = {};
  const stoneT = stoneCanvas(3), stoneDark = stoneCanvas(5, [170, 136, 98], 48);
  const M = (c, rx, ry, color = "#ffffff") => new THREE.MeshStandardMaterial({ map: tex(c, rx, ry), color, roughness: 0.95, metalness: 0 });
  const wallMat = M(stoneT, 2, 1.5), colMat = M(stoneDark, 2, 3), pylonMat = M(stoneT, 3, 4, "#f1e2c8"), darkMat = M(stoneDark, 1, 1, "#d8c3a2");

  // ---------- sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform float uTime;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main(){ float y = vDir.y;
        vec3 zen = vec3(0.035, 0.04, 0.11), mid = vec3(0.22, 0.12, 0.28), hor = vec3(0.95, 0.46, 0.22);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, y)); c = mix(c, zen, smoothstep(0.15, 0.7, y));
        c = mix(c, vec3(0.42, 0.24, 0.2), smoothstep(0.0, -0.2, y));
        vec3 sp = floor(vDir * 420.0); float s = step(0.9965, h(sp)) * smoothstep(0.12, 0.5, y);
        c += s * (0.6 + 0.4 * sin(uTime * 2.0 + h(sp) * 30.0));
        gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment>
      }`.replace("#include <colorspace_fragment>", "\n#include <colorspace_fragment>\n"),
  }));
  sky.renderOrder = -10; scene.add(sky); up.sky = sky;

  // ---------- dunes
  const seg = mobile ? 110 : 180;
  const dg = new THREE.PlaneGeometry(500, 500, seg, seg); dg.rotateX(-Math.PI / 2);
  const pos = dg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    let y = Math.sin(x * 0.035 + z * 0.012) * 3.2 + Math.sin(x * 0.011 - z * 0.03 + 1.3) * 5 + Math.sin(x * 0.08 + z * 0.05) * 0.8 + Math.cos(z * 0.021 + x * 0.006) * 4;
    y = y * 0.9 + 3.2;
    // flatten the temple precinct
    const dx = Math.max(0, Math.abs(x) - 16), dz = Math.max(0, -12 - z, z - 70);
    const d = Math.hypot(dx, dz), k = Math.min(1, d / 40);
    pos.setY(i, y * k * k - 0.05);
  }
  dg.computeVertexNormals();
  const dunes = new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ map: tex(sandCanvas(), 60, 60), color: "#f4cfa0", roughness: 1 }));
  dunes.receiveShadow = true; scene.add(dunes);

  // ---------- paving: precinct + avenue
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(26, 82), new THREE.MeshStandardMaterial({ map: tex(pavingCanvas(), 6, 19), roughness: 0.92 }));
  pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.01, 29); pave.receiveShadow = true; scene.add(pave);

  const shadowers = [];
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); shadowers.push(m); return m; };

  // ---------- sanctum: walls around the sun, a door on +z
  const H = 5.2;
  box(0.6, H, 8, wallMat, -4, H / 2, 0); box(0.6, H, 8, wallMat, 4, H / 2, 0); box(8.6, H, 0.6, wallMat, 0, H / 2, -4);
  box(2.9, H, 0.6, wallMat, -2.85, H / 2, 4); box(2.9, H, 0.6, wallMat, 2.85, H / 2, 4); box(2.8, 1.4, 0.6, wallMat, 0, H - 0.7, 4);
  box(9.2, 0.5, 9.2, darkMat, 0, H + 0.25, 0); // roof slab with a cornice
  box(9.8, 0.35, 9.8, darkMat, 0, H + 0.65, 0);
  // altar, stepped
  box(2.6, 0.35, 2.6, darkMat, 0, 0.175, 0); box(2.0, 0.35, 2.0, darkMat, 0, 0.525, 0); box(1.4, 0.4, 1.4, darkMat, 0, 0.9, 0);

  // ---------- the sun
  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHot: { value: 2.6 } },
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime; uniform float uHot; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE3}
      void main(){ vec3 p = normalize(vP);
        // granulation: bright convection cells with dark lanes, plus slow large-scale plage
        float g1 = snoise(p * 26.0 + vec3(0.0, uTime * 0.25, uTime * 0.1));
        float g2 = snoise(p * 64.0 - vec3(uTime * 0.3, 0.0, 0.0));
        float big = snoise(p * 2.2 + vec3(uTime * 0.05));
        float gran = 0.5 + 0.3 * g1 + 0.2 * g2; float fil = smoothstep(0.35, 0.7, abs(snoise(p * 4.0 + uTime * 0.04)));
        float mu = max(dot(vN, vV), 0.0);
        float limb = pow(mu, 0.55);
        vec3 hot = vec3(1.0, 0.74, 0.4), warm = vec3(1.0, 0.42, 0.08), deep = vec3(0.7, 0.12, 0.01);
        vec3 c = mix(warm, hot, smoothstep(0.25, 0.95, gran) * limb);
        c = mix(deep, c, smoothstep(0.0, 0.55, mu));
        c *= 0.8 + 0.28 * gran + 0.12 * big - 0.12 * fil;
        float I = mix(1.0, uHot, limb);
        gl_FragColor = vec4(c * I, 1.0); }`,
  });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.95, 64, 48), sunMat);
  sun.position.set(0, 2.15, 0); scene.add(sun); up.sun = sun; up.sunMat = sunMat;
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(coronaCanvas()), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9, color: "#ffb870" }));
  corona.scale.set(7.5, 7.5, 1); corona.position.copy(sun.position); scene.add(corona); up.corona = corona;
  const sunLight = new THREE.PointLight("#ffa65a", 10, 80, 1.5); sunLight.position.copy(sun.position); scene.add(sunLight); up.sunLight = sunLight;

  // ---------- hypostyle hall: columns (one instanced draw call) and architraves
  const prof = [[0, 0], [0.62, 0], [0.62, 0.22], [0.5, 0.3], [0.44, 0.5], [0.42, 3.4], [0.47, 3.7], [0.66, 4.0], [0.72, 4.15], [0.7, 4.25], [0.58, 4.3], [0.58, 4.55], [0, 4.55]].map(([x, y]) => new THREE.Vector2(x, y));
  const colGeo = new THREE.LatheGeometry(prof, mobile ? 14 : 22);
  const cols = [];
  for (let z = 6.5; z <= 15.5; z += 3) for (const x of [-2.6, 2.6, -5.4, 5.4]) cols.push([x, z]);
  const colMesh = new THREE.InstancedMesh(colGeo, colMat, cols.length);
  const mtx = new THREE.Matrix4();
  cols.forEach(([x, z], i) => { mtx.makeTranslation(x, 0, z); colMesh.setMatrixAt(i, mtx); });
  colMesh.castShadow = colMesh.receiveShadow = true; scene.add(colMesh);
  for (const x of [-2.6, 2.6, -5.4, 5.4]) box(0.9, 0.55, 10.6, darkMat, x, 4.82, 11);
  for (let z = 6.5; z <= 15.5; z += 3) { box(2.2, 0.45, 0.8, darkMat, -4, 5.3, z); box(2.2, 0.45, 0.8, darkMat, 4, 5.3, z); }
  // hall side walls (low, broken)
  box(0.6, 3.2, 11, wallMat, -7.2, 1.6, 11); box(0.6, 2.1, 11, wallMat, 7.2, 1.05, 11);

  // ---------- pylon gate
  const pylonGeo = new THREE.BoxGeometry(7, 12, 3, 1, 1, 1);
  const pp = pylonGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) if (pp.getY(i) > 0) { pp.setX(i, pp.getX(i) * 0.8); pp.setZ(i, pp.getZ(i) * 0.75); }
  pylonGeo.computeVertexNormals();
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(pylonGeo, pylonMat); m.position.set(s * 5.2, 6, 19); m.castShadow = m.receiveShadow = true; scene.add(m); shadowers.push(m);
    box(6.0, 0.7, 2.6, darkMat, s * 5.2, 12.35, 19);
  }
  box(3.6, 1.6, 3, darkMat, 0, 7.4, 19); // lintel over the gate
  // a carved sun disc over the gate
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 32), new THREE.MeshStandardMaterial({ color: "#e9c27a", roughness: 0.5, metalness: 0.4, emissive: "#6b3a10", emissiveIntensity: 0.4 }));
  disc.rotation.x = Math.PI / 2; disc.position.set(0, 7.4, 20.55); scene.add(disc);
  // obelisks flanking the gate
  for (const s of [-1, 1]) {
    const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 9, 4, 1), pylonMat); ob.rotation.y = Math.PI / 4; ob.position.set(s * 9.8, 4.5, 21.5); ob.castShadow = true; scene.add(ob);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 4), new THREE.MeshStandardMaterial({ color: "#e9c27a", roughness: 0.4, metalness: 0.6 })); cap.rotation.y = Math.PI / 4; cap.position.set(s * 9.8, 9.4, 21.5); scene.add(cap);
  }

  // ---------- avenue of stelae: one per project
  const steles = [];
  projects.forEach((p, k) => {
    const side = k % 2 ? 1 : -1, z = 25 + Math.floor(k / 2) * 8 + (k % 2) * 4;
    const g = new THREE.Group(); g.position.set(side * 4.2, 0, z); g.rotation.y = -side * 0.42;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.5, 1.0), darkMat); base.position.y = 0.25; base.castShadow = base.receiveShadow = true; g.add(base);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.6, 0.5), wallMat); slab.position.y = 2.3; slab.castShadow = slab.receiveShadow = true; g.add(slab);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.7, 4), darkMat); cap.rotation.y = Math.PI / 4; cap.scale.z = 0.4; cap.position.y = 4.45; g.add(cap);
    const t = tex(steleCanvas(p, k));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.16 * 1.0), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.25, roughness: 0.7 }));
    face.position.set(0, 2.35, side > 0 ? 0.252 : 0.252); g.add(face);
    // the inlay faces the avenue axis
    scene.add(g);
    steles.push({ g, face, z, side, p });
  });
  up.steles = steles;

  // ---------- light beam out of the sanctum door
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 5, 46, 24, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uO: { value: 1 } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vY; varying vec3 vN; varying vec3 vV; uniform float uO; void main(){ float a = pow(vY, 2.2) * pow(abs(dot(vN, vV)), 2.0) * 0.16 * uO; gl_FragColor = vec4(vec3(1.0, 0.72, 0.4) * a, a); }`,
  }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(0, 2.4, 4 + 23); scene.add(beam); up.beam = beam;

  // ---------- drifting dust motes in the sanctum and hall
  const nD = mobile ? 500 : 1400, dp = new Float32Array(nD * 3), r = rng(77);
  for (let i = 0; i < nD; i++) { dp[i * 3] = (r() - 0.5) * 12; dp[i * 3 + 1] = r() * 6; dp[i * 3 + 2] = -3.5 + r() * 24; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.07, map: tex(dotCanvas()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#ffcf96", opacity: 0.8, sizeAttenuation: true }));
  scene.add(dust); up.dust = dust;

  // ---------- night light from above (moon), plus sky fill
  scene.add(new THREE.HemisphereLight("#9a8ccf", "#8a5a3a", 1.05));
  const moon = new THREE.DirectionalLight("#c4c8ff", 1.5);
  moon.position.set(-70, 38, 60); moon.target.position.set(0, 0, 25); scene.add(moon, moon.target);
  if (!mobile) {
    moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
    Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 50, bottom: -30, near: 10, far: 200 });
    moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.05;
  }
  // a low warm rim from the horizon glow
  const rim = new THREE.DirectionalLight("#ff9a5a", 1.1); rim.position.set(40, 14, -80); scene.add(rim);

  up.update = (t, active) => {
    sunMat.uniforms.uTime.value = t;
    sky.material.uniforms.uTime.value = t;
    corona.material.rotation = t * 0.03;
    const pulse = 1 + Math.sin(t * 1.3) * 0.03;
    corona.scale.set(7.5 * pulse, 7.5 * pulse, 1);
    sunLight.intensity = 10 * (0.96 + Math.sin(t * 2.1) * 0.04);
    const a = dust.geometry.attributes.position.array;
    for (let i = 0; i < nD; i++) { a[i * 3 + 1] += 0.004 + Math.sin(t + i) * 0.002; if (a[i * 3 + 1] > 6) a[i * 3 + 1] = 0; a[i * 3] += Math.sin(t * 0.5 + i * 0.7) * 0.0015; }
    dust.geometry.attributes.position.needsUpdate = true;
    steles.forEach((s, k) => { const target = active === k ? 1.6 : 0.22; s.face.material.emissiveIntensity += (target - s.face.material.emissiveIntensity) * 0.06; });
  };
  return up;
}
