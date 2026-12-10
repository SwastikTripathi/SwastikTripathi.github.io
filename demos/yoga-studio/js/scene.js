// Atmosphere: dawn sky dome, light shafts, sun bloom, dust motes.
import * as THREE from 'three';

const NOISE = `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=0.5, s=0.; for(int i=0;i<5;i++){ s+=a*vnoise(p); p*=2.03; a*=0.5; } return s; }
`;

export const SUN_DIR = new THREE.Vector3(0.0, 0.06, -1).normalize();

export function makeSky() {
  const uniforms = {
    uTime: { value: 0 },
    uSun: { value: SUN_DIR.clone() },
    cTop: { value: new THREE.Color('#04051a') },
    cHigh: { value: new THREE.Color('#11133c') },
    cMid: { value: new THREE.Color('#382f68') },
    cLow: { value: new THREE.Color('#a65a78') },
    cHorizon: { value: new THREE.Color('#f09878') },
    cDeep: { value: new THREE.Color('#2a1a40') },
    cSun: { value: new THREE.Color('#fff0d8') },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position);
      vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: `${NOISE}
      uniform float uTime; uniform vec3 uSun, cTop, cHigh, cMid, cLow, cHorizon, cSun, cDeep; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        // bright haze band at the horizon, falling to a deep violet below and night above
        vec3 col = mix(cDeep, cLow, smoothstep(-0.55, -0.16, h));
        col = mix(col, cHorizon, exp(-pow((h + 0.02) * 7.0, 2.0)) * 0.85);
        col = mix(col, cMid, smoothstep(0.04, 0.24, h));
        col = mix(col, cHigh, smoothstep(0.18, 0.5, h));
        col = mix(col, cTop, smoothstep(0.45, 0.95, h));
        float s = max(dot(d, uSun), 0.);
        col += cSun * (pow(s, 1400.) * 1.2 + pow(s, 90.) * 0.22 + pow(s, 10.) * 0.14);
        col += cHorizon * pow(s, 3.) * 0.08;
        // thin drifting cloud bands near the glow
        vec2 cp = vec2(atan(d.x, -d.z) * 2.2 + uTime*0.004, h * 9.0);
        float c = fbm(cp * vec2(1.0, 2.6) + vec2(0., uTime*0.01));
        float band = smoothstep(0.48, 0.85, c) * smoothstep(0.35, 0.02, abs(h - 0.06));
        col = mix(col, mix(cLow*1.1, cSun, pow(s,4.)), band * 0.35);
        // a few late stars high up
        vec2 sp = d.xz / (d.y + 1.2) * 220.;
        float st = step(0.9965, hash(floor(sp))) * smoothstep(0.35, 0.8, h);
        st *= 0.6 + 0.4*sin(uTime*1.7 + hash(floor(sp)+3.)*30.);
        col += vec3(st) * 0.7;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 32), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

// Soft volumetric-looking shafts falling from the dawn glow across the figure.
export function makeShafts(count = 5) {
  const group = new THREE.Group();
  const mats = [];
  for (let i = 0; i < count; i++) {
    const w = 0.5 + Math.random() * 1.6;
    const geo = new THREE.PlaneGeometry(w, 22, 1, 1);
    geo.translate(0, -8, 0);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uSeed: { value: Math.random() * 10 }, uAmp: { value: 0.08 + Math.random() * 0.08 },
        uColor: { value: new THREE.Color(i % 2 ? '#ffd3a8' : '#ffe6c9') } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `${NOISE}
        uniform float uTime, uSeed, uAmp; uniform vec3 uColor; varying vec2 vUv;
        void main(){
          float x = abs(vUv.x - 0.5) * 2.;
          float across = exp(-x*x*3.2);
          float along = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          float flick = 0.65 + 0.35 * fbm(vec2(vUv.x*3. + uSeed, vUv.y*1.5 - uTime*0.03 + uSeed));
          float pulse = 0.75 + 0.25 * sin(uTime*0.25 + uSeed*4.);
          gl_FragColor = vec4(uColor * across * along * flick * pulse * uAmp, 1.);
        }`,
    });
    mats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(-1.2 + i * 0.7 + Math.random() * 0.4, 6.5, -2.5 - Math.random() * 3);
    m.rotation.z = -0.42 + i * 0.16 + (Math.random() - 0.5) * 0.1;
    group.add(m);
  }
  group.userData.mats = mats;
  return group;
}

// Glow halo behind the figure (backlight), plus a faint secondary ring.
export function makeHalo() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#ffb98f') }, uCool: { value: new THREE.Color('#8fa8ff') } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor, uCool; varying vec2 vUv;
      void main(){ vec2 p = vUv*2.-1.; float r = length(p);
        float g = exp(-r*r*5.5) * 0.42 + exp(-r*r*24.) * 0.18;
        float ring = exp(-pow((r-0.62)*16., 2.)) * 0.05 * (0.8+0.2*sin(uTime*0.4));
        vec3 c = uColor * g + mix(uCool, uColor, 0.4) * ring;
        gl_FragColor = vec4(c, 1.); }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), mat);
  m.position.set(0, 0.15, -2.2);
  return m;
}

function spriteTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); return t;
}

export function makeDust(n) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
    seed[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uTex: { value: spriteTex() }, uPx: { value: 1 }, uSun: { value: SUN_DIR.clone() } },
    vertexShader: `attribute float seed; uniform float uTime, uPx; varying float vA; varying float vWarm;
      void main(){
        vec3 p = position;
        float t = uTime * (0.04 + seed*0.05);
        p.x += sin(t*2. + seed*40.) * 0.5 + uTime*0.02*(seed-0.3);
        p.y += cos(t*1.6 + seed*17.) * 0.4 + uTime*0.03*(0.5+seed);
        p.z += sin(t*1.3 + seed*9.) * 0.4;
        p.y = mod(p.y + 5., 10.) - 5.;
        p.x = mod(p.x + 8., 16.) - 8.;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float tw = 0.55 + 0.45*sin(uTime*(0.6+seed*1.4) + seed*60.);
        // brighter inside the diagonal light band
        float band = exp(-pow(p.x*0.3, 2.)) * smoothstep(-4., 3., p.y);
        vA = tw * (0.22 + 0.78*band) * smoothstep(-14., -2., mv.z) * smoothstep(-0.6, -2.4, mv.z);
        vWarm = band;
        gl_PointSize = uPx * (2.0 + seed*5.5) * (7.5 / -mv.z);
      }`,
    fragmentShader: `uniform sampler2D uTex; varying float vA; varying float vWarm;
      void main(){ float a = texture2D(uTex, gl_PointCoord).a;
        vec3 c = mix(vec3(0.75,0.82,1.0), vec3(1.0,0.86,0.7), vWarm);
        gl_FragColor = vec4(c * a * vA * 0.9, 1.); }`,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  return pts;
}
