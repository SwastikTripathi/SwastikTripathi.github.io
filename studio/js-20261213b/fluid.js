// Reused from portfolio/liquid-gradient/js/fluid.js (T579b): phones get a smaller sim/dye grid and dpr 1.
// A pool of colour: a mesh gradient advected by a small stable-fluids velocity field.
// The pointer stirs the velocity; the colour slowly heals back to the gradient.
const VS = `#version 300 es
in vec2 aPos; out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB; uniform vec2 uTexel;
void main(){ vUv = aPos * 0.5 + 0.5; vL = vUv - vec2(uTexel.x, 0.); vR = vUv + vec2(uTexel.x, 0.); vT = vUv + vec2(0., uTexel.y); vB = vUv - vec2(0., uTexel.y); gl_Position = vec4(aPos, 0., 1.); }`;

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB; out vec4 o;`;

const NOISE = `
vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1.0 + 2.0 * fract(sin(p) * 43758.5453123); }
float noise(vec2 p){ const float K1 = 0.366025404; const float K2 = 0.211324865; vec2 i = floor(p + (p.x + p.y) * K1); vec2 a = p - i + (i.x + i.y) * K2;
  float m = step(a.y, a.x); vec2 o = vec2(m, 1.0 - m); vec2 b = a - o + K2; vec2 c = a - 1.0 + 2.0 * K2;
  vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0); vec3 n = h * h * h * h * vec3(dot(a, hash2(i)), dot(b, hash2(i + o)), dot(c, hash2(i + 1.0))); return dot(n, vec3(70.0)); }
float fbm(vec2 p){ float f = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { f += a * noise(p); p = p * 2.03 + 1.7; a *= 0.5; } return f; }`;

const BASE = `
uniform vec3 uC0, uC1, uC2, uC3, uC4; uniform float uTime, uAspect;
vec3 baseCol(vec2 uv){
  vec2 p = vec2(uv.x * uAspect, uv.y);
  float t = uTime;
  vec2 q = vec2(fbm(p * 1.1 + vec2(0.0, t * 0.035)), fbm(p * 1.1 + vec2(5.2, 1.3) - t * 0.03));
  vec2 r = p + 0.55 * q;
  vec2 c1 = vec2(0.25 * uAspect, 0.78) + 0.18 * vec2(sin(t * 0.11), cos(t * 0.09));
  vec2 c2 = vec2(0.82 * uAspect, 0.68) + 0.2 * vec2(cos(t * 0.07 + 1.0), sin(t * 0.1));
  vec2 c3 = vec2(0.62 * uAspect, 0.18) + 0.2 * vec2(sin(t * 0.08 + 2.0), cos(t * 0.12 + 1.0));
  vec2 c4 = vec2(0.12 * uAspect, 0.12) + 0.16 * vec2(cos(t * 0.1 + 3.0), sin(t * 0.07));
  float w1 = exp(-dot(r - c1, r - c1) * 4.2), w2 = exp(-dot(r - c2, r - c2) * 3.4), w3 = exp(-dot(r - c3, r - c3) * 3.8), w4 = exp(-dot(r - c4, r - c4) * 5.0);
  float w0 = 0.5;
  vec3 col = (uC0 * w0 + uC1 * w1 + uC2 * w2 + uC3 * w3 + uC4 * w4) / (w0 + w1 + w2 + w3 + w4);
  // silky banding along the warp
  col += 0.05 * sin(6.2831 * (q.x * 1.4 + q.y)) * (col + 0.08);
  return col;
}`;

const SHADERS = {
  advect: `${HEAD} uniform sampler2D uVel, uSrc; uniform float uDt, uDiss; uniform vec2 uSrcTexel;
    void main(){ vec2 c = vUv - uDt * texture(uVel, vUv).xy; o = uDiss * texture(uSrc, c); }`,
  advectColor: `${HEAD} ${NOISE} ${BASE} uniform sampler2D uVel, uSrc; uniform float uDt, uRelax;
    void main(){ vec2 c = vUv - uDt * texture(uVel, vUv).xy; vec3 s = texture(uSrc, c).rgb; o = vec4(mix(s, baseCol(vUv), uRelax), 1.0); }`,
  initColor: `${HEAD} ${NOISE} ${BASE} void main(){ o = vec4(baseCol(vUv), 1.0); }`,
  splat: `${HEAD} uniform sampler2D uTarget; uniform vec2 uPoint; uniform vec3 uValue; uniform float uRadius, uAspect;
    void main(){ vec2 p = vUv - uPoint; p.x *= uAspect; float g = exp(-dot(p, p) / uRadius); o = vec4(texture(uTarget, vUv).xyz + g * uValue, 1.0); }`,
  curl: `${HEAD} uniform sampler2D uVel;
    void main(){ float L = texture(uVel, vL).y, R = texture(uVel, vR).y, T = texture(uVel, vT).x, B = texture(uVel, vB).x; o = vec4(0.5 * (R - L - T + B), 0., 0., 1.); }`,
  vorticity: `${HEAD} uniform sampler2D uVel, uCurl; uniform float uCurlK, uDt;
    void main(){ float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x, T = texture(uCurl, vT).x, B = texture(uCurl, vB).x, C = texture(uCurl, vUv).x;
      vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L)); f /= length(f) + 0.0001; f *= uCurlK * C; f.y *= -1.0;
      vec2 v = texture(uVel, vUv).xy + f * uDt; o = vec4(clamp(v, -2.0, 2.0), 0., 1.); }`,
  divergence: `${HEAD} uniform sampler2D uVel;
    void main(){ float L = texture(uVel, vL).x, R = texture(uVel, vR).x, T = texture(uVel, vT).y, B = texture(uVel, vB).y; vec2 C = texture(uVel, vUv).xy;
      if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x; if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y; o = vec4(0.5 * (R - L + T - B), 0., 0., 1.); }`,
  clear: `${HEAD} uniform sampler2D uTex; uniform float uK; void main(){ o = uK * texture(uTex, vUv); }`,
  pressure: `${HEAD} uniform sampler2D uP, uDiv;
    void main(){ float L = texture(uP, vL).x, R = texture(uP, vR).x, T = texture(uP, vT).x, B = texture(uP, vB).x, d = texture(uDiv, vUv).x; o = vec4((L + R + B + T - d) * 0.25, 0., 0., 1.); }`,
  gradient: `${HEAD} uniform sampler2D uP, uVel;
    void main(){ float L = texture(uP, vL).x, R = texture(uP, vR).x, T = texture(uP, vT).x, B = texture(uP, vB).x; vec2 v = texture(uVel, vUv).xy - vec2(R - L, T - B); o = vec4(v, 0., 1.); }`,
  display: `${HEAD} uniform sampler2D uColor, uVel; uniform float uTime, uGrain; uniform vec2 uRes;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture(uColor, vUv).rgb;
      vec2 v = texture(uVel, vUv).xy;
      // light catching the ripples
      float e = 1.0 / uRes.y * 3.0;
      float lum = dot(texture(uColor, vUv + vec2(e, e)).rgb - texture(uColor, vUv - vec2(e, e)).rgb, vec3(0.33));
      c += clamp(lum, -0.2, 0.2) * 0.7 + length(v) * 0.04;
      // vignette, then film grain
      vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.7;
      c += (h(vUv * uRes + fract(uTime) * 91.7) - 0.5) * uGrain;
      o = vec4(max(c, 0.0), 1.0);
    }`,
};

export function createFluid(canvas, { mobile, reduced }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");
  const extF = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  gl.getExtension("OES_texture_float_linear");
  const fType = extF ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, fIF = extF ? gl.RGBA16F : gl.RGBA8;

  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function compile(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  const vs = compile(gl.VERTEX_SHADER, VS);
  const P = {};
  for (const [k, src] of Object.entries(SHADERS)) {
    const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src)); gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    P[k] = { p, u };
  }

  function target(w, h, filter) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, fIF, w, h, 0, gl.RGBA, fType, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fb, w, h, tx: 1 / w, ty: 1 / h };
  }
  const pair = (w, h, f) => { const a = target(w, h, f), b = target(w, h, f); return { read: a, write: b, swap() { const t = this.read; this.read = this.write; this.write = t; } }; };

  let vel, dye, div, curl, pres, simW, simH, dyeW, dyeH, aspect = 1;
  function alloc() {
    const W = canvas.width, H = canvas.height; aspect = W / H;
    const simRes = mobile ? 64 : 128, dyeRes = mobile ? 256 : 640;
    if (aspect >= 1) { simW = Math.round(simRes * aspect); simH = simRes; dyeW = Math.round(dyeRes * aspect); dyeH = dyeRes; }
    else { simW = simRes; simH = Math.round(simRes / aspect); dyeW = dyeRes; dyeH = Math.round(dyeRes / aspect); }
    const lin = gl.LINEAR;
    vel = pair(simW, simH, lin); dye = pair(dyeW, dyeH, lin); pres = pair(simW, simH, gl.NEAREST);
    div = target(simW, simH, gl.NEAREST); curl = target(simW, simH, gl.NEAREST);
    initColor();
  }
  function use(name, texel) { const s = P[name]; gl.useProgram(s.p); if (texel) gl.uniform2f(s.u.uTexel, texel.tx, texel.ty); return s.u; }
  function bindTex(u, name, tex, unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u[name], unit); }
  function draw(t) { if (t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, t.w, t.h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); } gl.drawArrays(gl.TRIANGLES, 0, 3); }

  const pal = [new Float32Array(3), new Float32Array(3), new Float32Array(3), new Float32Array(3), new Float32Array(3)];
  let time = 0;
  function setBase(u) {
    gl.uniform3fv(u.uC0, pal[0]); gl.uniform3fv(u.uC1, pal[1]); gl.uniform3fv(u.uC2, pal[2]); gl.uniform3fv(u.uC3, pal[3]); gl.uniform3fv(u.uC4, pal[4]);
    gl.uniform1f(u.uTime, time); gl.uniform1f(u.uAspect, aspect);
  }
  function initColor() { for (const t of [dye.read, dye.write]) { const u = use("initColor", t); setBase(u); draw(t); } }

  const splats = [];
  function splat(x, y, dx, dy, radius = 0.0022) { splats.push([x, y, dx, dy, radius]); }

  function step(dt) {
    gl.disable(gl.BLEND);
    // splats into velocity
    for (const [x, y, dx, dy, r] of splats) {
      const u = use("splat", vel.read); bindTex(u, "uTarget", vel.read.tex, 0);
      gl.uniform2f(u.uPoint, x, y); gl.uniform3f(u.uValue, dx, dy, 0); gl.uniform1f(u.uRadius, r); gl.uniform1f(u.uAspect, aspect);
      draw(vel.write); vel.swap();
    }
    splats.length = 0;
    let u = use("curl", vel.read); bindTex(u, "uVel", vel.read.tex, 0); draw(curl);
    u = use("vorticity", vel.read); bindTex(u, "uVel", vel.read.tex, 0); bindTex(u, "uCurl", curl.tex, 1); gl.uniform1f(u.uCurlK, 18); gl.uniform1f(u.uDt, dt); draw(vel.write); vel.swap();
    u = use("divergence", vel.read); bindTex(u, "uVel", vel.read.tex, 0); draw(div);
    u = use("clear", pres.read); bindTex(u, "uTex", pres.read.tex, 0); gl.uniform1f(u.uK, 0.8); draw(pres.write); pres.swap();
    u = use("pressure", pres.read); bindTex(u, "uDiv", div.tex, 1);
    for (let i = 0; i < (mobile ? 12 : 20); i++) { bindTex(u, "uP", pres.read.tex, 0); draw(pres.write); pres.swap(); }
    u = use("gradient", vel.read); bindTex(u, "uP", pres.read.tex, 0); bindTex(u, "uVel", vel.read.tex, 1); draw(vel.write); vel.swap();
    u = use("advect", vel.read); bindTex(u, "uVel", vel.read.tex, 0); bindTex(u, "uSrc", vel.read.tex, 0); gl.uniform1f(u.uDt, dt); gl.uniform1f(u.uDiss, Math.pow(0.35, dt)); draw(vel.write); vel.swap();
    u = use("advectColor", dye.read); bindTex(u, "uVel", vel.read.tex, 0); bindTex(u, "uSrc", dye.read.tex, 1); gl.uniform1f(u.uDt, dt); gl.uniform1f(u.uRelax, 1 - Math.pow(0.55, dt)); setBase(u); draw(dye.write); dye.swap();
  }
  function display() {
    const u = use("display"); bindTex(u, "uColor", dye.read.tex, 0); bindTex(u, "uVel", vel.read.tex, 1);
    gl.uniform1f(u.uTime, time); gl.uniform1f(u.uGrain, 0.045); gl.uniform2f(u.uRes, canvas.width, canvas.height);
    draw(null);
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio, mobile ? 1 : 1.25);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w === canvas.width && h === canvas.height && vel) return;
    canvas.width = w; canvas.height = h; alloc();
  }
  resize();
  return {
    resize, splat, step(dt, t) { time = reduced ? 0 : t; step(dt); display(); },
    still(t) { time = t; initColor(); display(); },
    setPalette(cols) { cols.forEach((c, i) => pal[i].set(c)); },
    get aspect() { return aspect; },
  };
}
