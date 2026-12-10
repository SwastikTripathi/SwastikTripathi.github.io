// The floating statue: a baked, welded mesh of the SDF in figure-sdf.js (see tools/bake-figure.mjs),
// shaded as polished porcelain-marble with faint veins, wrap lighting and a crisp dawn rim.
import * as THREE from 'three';
import { POSE } from './figure-sdf.js';

export async function loadFigureGeometry(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('figure mesh ' + res.status);
  const buf = await res.arrayBuffer();
  const dv = new DataView(buf);
  const nv = dv.getUint32(0, true), ni = dv.getUint32(4, true);
  let o = 8;
  const p16 = new Int16Array(buf, o, nv * 3); o += nv * 6;
  // baked at half scale so wide poses fit the int16 range
  const pos = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) pos[i] = (p16[i] / 32767) * 2;
  const nor = new Int8Array(buf, o, nv * 3); o += nv * 3;
  while (o % 4) o++;
  const idx = new Uint32Array(buf, o, ni);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

const NOISE3 = `
float zgHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float zgNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(zgHash(i+vec3(0,0,0)), zgHash(i+vec3(1,0,0)), f.x), mix(zgHash(i+vec3(0,1,0)), zgHash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(zgHash(i+vec3(0,0,1)), zgHash(i+vec3(1,0,1)), f.x), mix(zgHash(i+vec3(0,1,1)), zgHash(i+vec3(1,1,1)), f.x), f.y), f.z); }
float zgFbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * zgNoise(p); p = p * 2.07 + 1.7; a *= 0.5; } return s; }
`;

export function figureMaterial(envMap) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e8edf5'),
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.28,
    clearcoatRoughness: 0.3,
    sheen: 0.18,
    sheenColor: new THREE.Color('#eef2ff'),
    sheenRoughness: 0.45,
    specularIntensity: 0.5,
    ior: 1.52,
    envMap,
    envMapIntensity: 0.22,
  });
  const uniforms = {
    uTime: { value: 0 },
    uMotion: { value: 1 },
    uDrift: { value: 1 },
    uReveal: { value: 1 },
    uGlow: { value: new THREE.Color('#ffb98a') },
    uKeyDir: { value: new THREE.Vector3(0, 0, 1) },
    uRimDir: { value: new THREE.Vector3(0, 0, -1) },
    uRimColor: { value: new THREE.Color('#ffd2b0') },
    uRimCool: { value: new THREE.Color('#b8c8ff') },
    uScatter: { value: new THREE.Color('#dfe7ff') },
    uVein: { value: new THREE.Color('#8a93a3') },
  };
  mat.userData.uniforms = uniforms;
  const sl = POSE.shL;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uTime; uniform float uMotion; uniform float uDrift;
varying vec3 vObjPos;
mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void drift(inout vec3 p, inout vec3 n){
  float side = sign(p.x);
  float wa = smoothstep(0.17, 0.27, abs(p.x)) * smoothstep(-0.15, 0.05, p.y);
  vec3 piv = vec3(side * ${Math.abs(sl[0]).toFixed(3)}, ${sl[1].toFixed(3)}, ${sl[2].toFixed(3)});
  float a = uMotion * uDrift * wa * side * (0.06*sin(uTime*0.55 + side*1.3) + 0.025*sin(uTime*1.1));
  mat3 R = rotZ(a); p = piv + R*(p-piv); n = R*n;
  float wl = smoothstep(-0.08, -0.26, p.y);
  vec3 hp = vec3(0.078*side, -0.04, 0.0);
  float b = uMotion * uDrift * wl * (0.05*sin(uTime*0.42 + side*2.1));
  mat3 L = rotX(b); p = hp + L*(p-hp); n = L*n;
}`)
      .replace('#include <beginnormal_vertex>', `vec3 objectNormal = vec3( normal );
vec3 dpos = position; drift(dpos, objectNormal);
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = dpos; vObjPos = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uKeyDir, uRimDir, uRimColor, uRimCool, uScatter, uVein, uGlow;
uniform float uReveal;
varying vec3 vObjPos;
${NOISE3}
float zgVeins(vec3 p){
  float w = zgFbm(p * 3.2);
  float v = abs(sin((p.x * 1.3 + p.y * 2.4 + p.z * 0.8) * 7.0 + w * 7.5));
  float fine = abs(sin((p.x * -2.1 + p.y * 0.9 + p.z * 1.7) * 11.0 + zgFbm(p * 6.0 + 4.0) * 6.0));
  return (1.0 - smoothstep(0.0, 0.16, v)) * 0.75 + (1.0 - smoothstep(0.0, 0.06, fine)) * 0.3;
}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
// dissolve: the marble gathers from the feet up through drifting noise
float zgD = (vObjPos.y + 1.05) / 2.1 * 0.55 + zgFbm(vObjPos * 7.0) * 0.45;
float zgEdge = uReveal * 1.12 - 0.06 - zgD;
if (zgEdge < 0.0) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float zgV = zgVeins(vObjPos);
float zgM = zgFbm(vObjPos * 9.0);
diffuseColor.rgb *= 0.95 + 0.07 * zgM;
diffuseColor.rgb = mix(diffuseColor.rgb, uVein, clamp(zgV, 0.0, 1.0) * 0.2);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + (zgM - 0.5) * 0.14 + zgV * 0.08, 0.08, 0.6);`)
      .replace('#include <opaque_fragment>', `
{
  vec3 N = normalize(normal);
  vec3 Vv = normalize(vViewPosition);
  float ndl = dot(N, normalize(uKeyDir));
  float wrap = clamp((ndl + 0.55) / 1.55, 0.0, 1.0) - clamp(ndl, 0.0, 1.0);
  outgoingLight += uScatter * wrap * 0.1 * diffuseColor.rgb;
  float fr = pow(1.0 - clamp(dot(N, Vv), 0.0, 1.0), 6.0);
  float back = smoothstep(-0.25, 0.65, dot(N, normalize(uRimDir)));
  outgoingLight += fr * (uRimColor * back * 1.25 + uRimCool * (1.0 - back) * 0.05);
  outgoingLight += uGlow * (1.0 - smoothstep(0.0, 0.045, zgEdge)) * step(uReveal, 0.999) * 2.6;
}
#include <opaque_fragment>`);
  };
  return mat;
}
