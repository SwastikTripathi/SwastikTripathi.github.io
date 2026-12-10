// WebGL stage: one Points draw for the bust/cloud, one fullscreen quad for the gallery light.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const TRAIL = 10;

const VERT = /* glsl */ `
uniform float uTime, uDis, uPR, uSize, uBurstT, uBurstAmp, uHover, uAspect, uFade, uCloudA, uTintK, uSpin;
uniform mat4 uBustM, uCloudM;
uniform vec2 uPtr;
uniform vec4 uTrail[${TRAIL}];
uniform vec3 uTint;
attribute vec3 aNormal;
attribute vec3 aCloud;
attribute vec4 aRand;
attribute float aMat;
varying vec3 vCol;
varying float vA;

mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }

void main(){
  vec3 wp = (uBustM * vec4(position, 1.)).xyz;
  vec3 N = normalize(mat3(uBustM) * aNormal);

  // nebula target: differential rotation, gentle drift
  float cr = length(aCloud.xz);
  vec3 c = rotY(uSpin * (0.35 + 1.6 / (1.0 + cr * 0.5))) * aCloud;
  c += 0.22 * vec3(sin(uTime*0.41 + aRand.x*9.), sin(uTime*0.33 + aRand.y*9.), cos(uTime*0.37 + aRand.z*9.));
  vec3 wc = (uCloudM * vec4(c, 1.)).xyz;

  // staggered dissolve: crown first, plinth last, with grain
  float hy = clamp((position.y + 2.31) / 4.25, 0., 1.);
  float order = aRand.w * 0.5 + (1.0 - hy) * 0.5;
  float d = clamp(uDis * 1.75 - order * 0.75, 0., 1.);
  d = d * d * (3. - 2. * d);
  float mid = sin(d * 3.14159);
  vec3 p = mix(wp, wc, d) + (aRand.xyz * 0.9 + vec3(0., 0.5, 0.)) * mid;

  // chisel: screen-space dents that spring back
  vec4 clip = projectionMatrix * viewMatrix * vec4(p, 1.);
  vec2 ndc = clip.xy / clip.w;
  vec2 asp = vec2(uAspect, 1.);
  vec3 push = vec3(0.);
  vec2 dv = (ndc - uPtr) * asp; float dl = length(dv);
  float fh = uHover * exp(-dl*dl / 0.012);
  push += (vec3(dv / (dl + 1e-4), 0.) * 0.55 + N * 0.5 + aRand.xyz * 0.35) * fh * 0.3;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec4 t = uTrail[i];
    if (t.w <= 0.) continue;
    vec2 tv = (ndc - t.xy) * asp; float tl = length(tv);
    float f = t.w * exp(-tl*tl / 0.02);
    float a = t.z;
    float spring = (1. - exp(-a*22.)) * exp(-a*2.6) * cos(a*7.5);
    push += (vec3(tv / (tl + 1e-4), 0.) * 0.55 + N * 0.45 + aRand.xyz * 0.55) * f * spring * 0.85;
  }
  p += push * (1. - d);
  float pm = length(push) * (1. - d);

  // burst and reform
  float b = uBurstAmp * (1. - exp(-uBurstT*7.)) * exp(-uBurstT*1.45);
  p += (aRand.xyz * (0.7 + aRand.w * 1.8) + N * 0.7) * b * (1. - d * 0.8);

  vec4 mv = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float tw = 0.5 + 0.5 * sin(uTime * 1.6 + aRand.w * 47.);
  float star = step(0.82, fract(aRand.w * 13.7));
  float sz = uSize * (0.7 + aRand.w * 0.6) * mix(1., mix(0.55, 1.25, star) * (0.7 + 0.6 * tw), d);
  gl_PointSize = sz * uPR * (10.0 / -mv.z);

  // plaster lighting: warm key from upper left, bronze rim from behind right
  vec3 V = normalize(cameraPosition - wp);
  vec3 L = normalize(vec3(-0.55, 0.78, 0.62));
  float wrap = clamp(dot(N, L) * 0.5 + 0.5, 0., 1.);
  float fac = dot(N, V);
  float rim = pow(1. - clamp(fac, 0., 1.), 2.4);
  float rl = clamp(dot(N, normalize(vec3(0.9, 0.2, -0.4))) * 0.5 + 0.5, 0., 1.);
  vec3 ivory = vec3(0.96, 0.91, 0.83);
  vec3 bronze = vec3(0.87, 0.56, 0.3);
  vec3 H = normalize(L + V);
  vec3 col = ivory * (0.05 + 1.02 * pow(wrap, 2.3)) + bronze * rim * (0.15 + 1.5 * rl * rl);
  col += vec3(1., 0.95, 0.86) * pow(max(dot(N, H), 0.), 30.) * 0.3;
  col *= mix(0.42, 1.06, smoothstep(0.0, 0.95, hy));
  float a = mix(0.035, 0.95, smoothstep(-0.12, 0.4, fac));
  if (aMat > 0.5) { col = vec3(0.8, 0.5, 0.27) * (0.45 + 0.6 * wrap) + vec3(0.2, 0.12, 0.06) * rim; a = 1.; }

  // nebula colour
  vec3 cc = mix(ivory, bronze, smoothstep(0.1, 0.9, aRand.x * 0.5 + 0.5));
  cc = mix(cc, uTint, uTintK * 0.55 * step(0.45, aRand.y * 0.5 + 0.5));
  col = mix(col, cc * (0.45 + 0.75 * tw), d);
  a = mix(a, uCloudA * mix(0.35, 1.0, star) * (0.35 + 0.65 * tw), d);
  col += bronze * b * 0.3 + vec3(1.0, 0.72, 0.42) * min(pm * 2.2, 1.2);
  a = max(a, min(pm * 3., 0.9) * (1. - d));
  vCol = col;
  vA = a * uFade;
}`;

const FRAG = /* glsl */ `
varying vec3 vCol;
varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = dot(c, c) * 4.;
  if (r > 1.) discard;
  gl_FragColor = vec4(vCol, vA * (1. - r) * (1. - r * 0.4));
}`;

const BG_VERT = `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`;
const BG_FRAG = /* glsl */ `
uniform vec2 uRes, uSpot, uFloor;
uniform float uR, uDis, uTime;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 f = gl_FragCoord.xy;
  vec3 col = vec3(0.05, 0.042, 0.034);
  vec2 q = (f - uSpot) / uR; q.x *= 1.15;
  float glow = exp(-dot(q, q) * 1.3);
  float top = clamp((f.y - uFloor.y) / (uRes.y - uFloor.y + 1.), 0., 1.);
  float w = uR * (0.38 + 0.55 * (1. - top));
  float beam = exp(-pow((f.x - uSpot.x) / w, 2.)) * smoothstep(0., 0.9, top) * (0.6 + 0.4 * top);
  vec2 g = (f - uFloor) / vec2(uR * 1.25, uR * 0.2);
  float pool = exp(-dot(g, g) * 1.4) * step(f.y, uFloor.y + uR * 0.25);
  float k = 1. - uDis * 0.75;
  col += vec3(0.15, 0.1, 0.062) * glow * (0.45 * k + 0.12);
  col += vec3(0.1, 0.075, 0.05) * beam * 0.32 * k;
  col += vec3(0.2, 0.14, 0.085) * pool * 0.55 * k;
  // wide warm haze when the cloud is out
  vec2 cq = (f - uRes * 0.5) / max(uRes.x, uRes.y);
  col += vec3(0.07, 0.05, 0.032) * exp(-dot(cq, cq) * 5.) * uDis;
  col += (hash(f + fract(uTime) * 61.) - 0.5) / 255. * 2.;
  gl_FragColor = vec4(col, 1.);
}`;

export function createStage(canvas, data, opts) {
  const { mobile, reduced } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x0d0b09, 1);
  const DPR = Math.min(devicePixelRatio || 1, mobile ? 1.6 : 2);
  renderer.setPixelRatio(DPR);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);

  // background light
  const bgU = { uRes: { value: new THREE.Vector2() }, uSpot: { value: new THREE.Vector2() }, uFloor: { value: new THREE.Vector2() },
    uR: { value: 300 }, uDis: { value: 0 }, uTime: { value: 0 } };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: BG_VERT, fragmentShader: BG_FRAG, uniforms: bgU, depthTest: false, depthWrite: false }));
  bg.frustumCulled = false; bg.renderOrder = -1;
  scene.add(bg);

  const N = data.pos.length / 3;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(data.pos, 3));
  geo.setAttribute("aNormal", new THREE.BufferAttribute(data.nrm, 3));
  geo.setAttribute("aCloud", new THREE.BufferAttribute(data.cloud, 3));
  geo.setAttribute("aRand", new THREE.BufferAttribute(data.rnd, 4));
  geo.setAttribute("aMat", new THREE.BufferAttribute(data.mat, 1));
  const trail = Array.from({ length: TRAIL }, () => new THREE.Vector4(0, 0, 9, 0));
  const U = {
    uTime: { value: 0 }, uDis: { value: 0 }, uPR: { value: DPR }, uSize: { value: mobile ? 2.9 : 2.95 },
    uBurstT: { value: 99 }, uBurstAmp: { value: 0 }, uHover: { value: 0 }, uAspect: { value: 1 }, uFade: { value: 0 },
    uCloudA: { value: mobile ? 0.36 : 0.42 }, uTintK: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uSpin: { value: 0 },
    uBustM: { value: new THREE.Matrix4() }, uCloudM: { value: new THREE.Matrix4() }, uPtr: { value: new THREE.Vector2(9, 9) },
    uTrail: { value: trail },
  };
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending }));
  pts.frustumCulled = false;
  scene.add(pts);

  let composer = null, bloom = null;
  if (!mobile) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.42, 0.55, 0.62);
    composer.addPass(bloom);
  }

  // layout: where the bust stands on screen
  const lay = { scale: 1, x: 0, y: 0, cloudS: 0.5 };
  let W = 1, Hh = 1;
  function resize() {
    W = innerWidth; Hh = innerHeight;
    renderer.setSize(W, Hh, false);
    if (composer) { composer.setPixelRatio(DPR); composer.setSize(W, Hh); }
    camera.aspect = W / Hh; camera.updateProjectionMatrix();
    U.uAspect.value = W / Hh;
    const visH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(15)), visW = visH * W / Hh;
    const narrow = W < 900;
    if (narrow) {
      lay.scale = Math.min(0.44 * visH / 4.25, 0.8 * visW / 2.1);
      const sy = 0.33; // screen fraction from top for bust centre
      lay.x = 0; lay.y = (0.5 - sy) * visH + 0.2 * lay.scale;
      lay.cloudS = 0.36;
    } else {
      lay.scale = Math.min(0.82 * visH / 4.25, 0.42 * visW / 2.1);
      lay.x = visW * 0.17; lay.y = 0.2 * lay.scale - 0.02 * visH;
      lay.cloudS = 0.5;
    }
    // screen positions for background light
    const toPx = (wx, wy) => [W / 2 + (wx / visW) * W, Hh / 2 + (wy / visH) * Hh];
    const pr = DPR;
    const [hx, hy] = toPx(lay.x, lay.y + 1.0 * lay.scale);
    const [fx, fy] = toPx(lay.x, lay.y - 2.31 * lay.scale);
    bgU.uRes.value.set(W * pr, Hh * pr);
    bgU.uSpot.value.set(hx * pr, hy * pr);
    bgU.uFloor.value.set(fx * pr, fy * pr);
    bgU.uR.value = lay.scale * (Hh / visH) * 1.5 * pr;
  }

  const qB = new THREE.Quaternion(), e = new THREE.Euler(), vS = new THREE.Vector3(), vP = new THREE.Vector3();
  function setPose(rx, ry, lift = 0) {
    e.set(rx, ry, 0, "YXZ"); qB.setFromEuler(e);
    vS.setScalar(lay.scale); vP.set(lay.x, lay.y + lift, 0);
    U.uBustM.value.compose(vP, qB, vS);
  }
  function setCloud(rx, ry) {
    e.set(0.42 + rx, ry, 0.08, "XYZ"); qB.setFromEuler(e);
    vS.setScalar(lay.cloudS); vP.set(0, 0, -1.5);
    U.uCloudM.value.compose(vP, qB, vS);
  }
  function render(t) {
    U.uTime.value = t; bgU.uTime.value = t; bgU.uDis.value = U.uDis.value;
    if (composer) composer.render(); else renderer.render(scene, camera);
  }
  function setBloom(s) { if (bloom) bloom.strength = s; }
  resize();
  return { U, trail, resize, render, setPose, setCloud, setBloom, count: N, renderer };
}
