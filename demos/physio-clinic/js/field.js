// Thermal dot field: CPU heat simulation (diffusion + cooling + sources) on a coarse grid,
// drawn by one WebGL2 fragment pass as ironbow-coloured dots with a soft glow between them.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uF;
uniform vec2 uGrid;     // cols, rows
uniform float uSp;      // cell size in device px
uniform vec2 uRes;      // canvas size in device px
uniform float uTime;
uniform float uMotion;
out vec4 o;

vec3 ramp(float t){
  // ironbow: cold indigo -> violet -> magenta -> red -> orange -> yellow -> white hot
  const vec3 c0 = vec3(0.075, 0.055, 0.180);
  const vec3 c1 = vec3(0.165, 0.060, 0.360);
  const vec3 c2 = vec3(0.357, 0.059, 0.525);
  const vec3 c3 = vec3(0.640, 0.075, 0.490);
  const vec3 c4 = vec3(0.878, 0.196, 0.184);
  const vec3 c5 = vec3(1.000, 0.478, 0.071);
  const vec3 c6 = vec3(1.000, 0.788, 0.157);
  const vec3 c7 = vec3(1.000, 0.965, 0.850);
  t = clamp(t, 0., 1.);
  float s = t * 7.;
  float f = fract(s);
  if (s < 1.) return mix(c0, c1, f);
  if (s < 2.) return mix(c1, c2, f);
  if (s < 3.) return mix(c2, c3, f);
  if (s < 4.) return mix(c3, c4, f);
  if (s < 5.) return mix(c4, c5, f);
  if (s < 6.) return mix(c5, c6, f);
  if (s < 7.) return mix(c6, c7, f);
  return c7;
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 g = p / uSp;
  vec2 cell = floor(g);
  vec3 bg = vec3(0.027, 0.020, 0.047);
  // soft heat haze between dots (bilinear field)
  float tg = texture(uF, g / uGrid).r * 1.25;
  float haze = smoothstep(0.18, 1.1, tg);
  vec3 col = bg + ramp(tg) * haze * haze * 0.42;
  if (cell.x < uGrid.x && cell.y < uGrid.y) {
    float t = texelFetch(uF, ivec2(cell), 0).r * 1.25;
    float n = hash(cell + floor(uTime * 14.) * 0.137) - 0.5;
    t = max(0., t + n * 0.035 * uMotion);
    vec2 l = (fract(g) - 0.5) * uSp;
    float r = uSp * mix(0.12, 0.47, smoothstep(0.0, 0.95, t));
    float d = length(l);
    float disk = 1. - smoothstep(r - 0.9, r + 0.6, d);
    vec3 dc = ramp(t) * mix(0.75, 1.15, smoothstep(0.0, 0.25, t));
    col = mix(col, dc, disk);
  }
  // sensor vignette + faint scanlines
  vec2 uv = gl_FragCoord.xy / uRes;
  float v = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.15, 1.0)));
  col *= mix(0.55, 1.0, v);
  col *= 0.96 + 0.04 * sin(gl_FragCoord.y * 1.4);
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;
  o = vec4(col, 1.);
}`;

export function ramp(t) {
  const C = [[19, 14, 46], [42, 15, 92], [91, 15, 134], [163, 19, 125], [224, 50, 47], [255, 122, 18], [255, 201, 40], [255, 246, 217]];
  t = Math.max(0, Math.min(1, t)) * 7;
  const i = Math.min(6, Math.floor(t)), f = t - i, a = C[i], b = C[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

export class HeatSim {
  constructor(cols, rows) {
    this.cols = cols; this.rows = rows;
    const n = cols * rows;
    this.h = new Float32Array(n); this.t = new Float32Array(n);
    this.base = new Float32Array(n); this.amb = new Float32Array(n);
    this.max = 0; this.avg = 0;
  }
  // gaussian splat in cell coords
  splat(x, y, R, amt) {
    const { cols, rows, h } = this;
    const s2 = 2 * (R * 0.45) ** 2;
    const x0 = Math.max(1, Math.floor(x - R)), x1 = Math.min(cols - 2, Math.ceil(x + R));
    const y0 = Math.max(1, Math.floor(y - R)), y1 = Math.min(rows - 2, Math.ceil(y + R));
    for (let j = y0; j <= y1; j++) {
      const dy = j + 0.5 - y;
      for (let i = x0; i <= x1; i++) {
        const dx = i + 0.5 - x, d2 = dx * dx + dy * dy;
        if (d2 > R * R) continue;
        const k = j * cols + i;
        h[k] = Math.min(1.3, h[k] + amt * Math.exp(-d2 / s2));
      }
    }
  }
  stroke(ax, ay, bx, by, R, amt) {
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.ceil(len / 0.6));
    for (let s = 1; s <= n; s++) this.splat(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, R, amt);
  }
  step(D, cool, breath) {
    const { cols, rows, h, t, base, amb } = this;
    let mx = 0, sum = 0;
    for (let j = 1; j < rows - 1; j++) {
      let k = j * cols + 1;
      for (let i = 1; i < cols - 1; i++, k++) {
        const c = h[k];
        let v = (c + D * (h[k - 1] + h[k + 1] + h[k - cols] + h[k + cols] - 4 * c)) * cool;
        const fl = amb[k] + base[k] * breath * 0.25;
        if (v < fl) v = fl;
        t[k] = v; sum += v; if (v > mx) mx = v;
      }
    }
    this.h = t; this.t = h; this.max = mx; this.avg = sum / ((cols - 2) * (rows - 2));
  }
  sample(x, y) {
    const { cols, rows, h } = this;
    const i = Math.max(1, Math.min(cols - 2, Math.floor(x))), j = Math.max(1, Math.min(rows - 2, Math.floor(y)));
    let s = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += h[(j + b) * cols + i + a];
    return s / 9;
  }
}

export class FieldGL {
  constructor(canvas) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl; this.canvas = canvas;
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.pr = pr;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.u = {};
    for (const n of ["uF", "uGrid", "uSp", "uRes", "uTime", "uMotion"]) this.u[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(this.u.uF, 0);
  }
  resize(w, h, dpr, cols, rows, sp) {
    const { gl, canvas } = this;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.cols = cols; this.rows = rows;
    this.bytes = new Uint8Array(cols * rows);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, this.bytes);
    gl.uniform2f(this.u.uGrid, cols, rows);
    gl.uniform1f(this.u.uSp, sp * dpr);
    gl.uniform2f(this.u.uRes, canvas.width, canvas.height);
  }
  draw(h, base, breath, time, motion) {
    const { gl, bytes } = this;
    for (let k = 0; k < bytes.length; k++) {
      const a = h[k], b = base[k] * breath;
      const v = (a > b ? a + b * 0.3 : b + a * 0.3) * 204;
      bytes[k] = v > 255 ? 255 : v;
    }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.cols, this.rows, gl.RED, gl.UNSIGNED_BYTE, bytes);
    gl.uniform1f(this.u.uTime, time);
    gl.uniform1f(this.u.uMotion, motion);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
