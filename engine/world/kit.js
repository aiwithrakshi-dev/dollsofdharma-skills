// Small helpers shared by the world: easing, keyframe tracks, seeded randomness, materials.
// Everything here is a pure function of its inputs, so any frame can be drawn on its own.
import * as THREE from "../vendor/three.module.min.js";

export { THREE };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

// Eases, named after the GSAP curve each one matches.
export const E = {
  lin: (u) => u,
  io: (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2), // power2.inOut
  io3: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), // power3.inOut
  out: (u) => 1 - Math.pow(1 - u, 3), // power3.out
  out2: (u) => 1 - (1 - u) * (1 - u), // power2.out
  expo: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)), // expo.out
  in: (u) => u * u * u, // power3.in
  in2: (u) => u * u, // power2.in
  back: (u) => {
    const c = 1.7;
    return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  },
  // Damped spring, ratio about 0.45: one clear overshoot, then it settles.
  spring: (u) => 1 - Math.exp(-6.5 * u) * Math.cos(11 * u),
  bounce: (u) => {
    const n = 7.5625;
    const d = 2.75;
    if (u < 1 / d) return n * u * u;
    if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75;
    if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375;
    return n * (u -= 2.625 / d) * u + 0.984375;
  },
  // A gesture with anticipation and settle: a small move the other way first, a swing a little past the mark, then
  // rest (about 8 % each way). For a bow, a raised arm, a turn: bow(d, ramp(t, 2, 3, E.antic)).
  antic: (u) => {
    const c = 2.2;
    return u < 0.5 ? (4 * u * u * ((c + 1) * 2 * u - c)) / 2 : (Math.pow(2 * u - 2, 2) * ((c + 1) * (2 * u - 2) + c) + 2) / 2;
  },
  hold: (u) => (u < 1 ? 0 : 1),
  // Constant speed with short eased ends: for walking.
  glide: (u) => {
    const a = 0.18;
    const v = 1 / (1 - a);
    if (u < a) return (v * u * u) / (2 * a);
    if (u > 1 - a) return 1 - (v * (1 - u) * (1 - u)) / (2 * a);
    return v * (u - a / 2);
  },
};

// A smooth path through keys [[time, value, stop?], ...]: cubic Hermite with tangents from the
// neighbours, so a camera passes through a key without pausing. A truthy third entry makes the
// path come to rest at that key. The first and last keys always rest.
export function curve(keys) {
  const isArr = Array.isArray(keys[0][1]);
  const dim = isArr ? keys[0][1].length : 1;
  const val = (i, k) => (isArr ? keys[i][1][k] : keys[i][1]);
  const n = keys.length;
  const m = [];
  for (let i = 0; i < n; i++) {
    const row = new Array(dim).fill(0);
    if (i > 0 && i < n - 1 && !keys[i][2]) {
      const dt = keys[i + 1][0] - keys[i - 1][0];
      for (let k = 0; k < dim; k++) row[k] = (val(i + 1, k) - val(i - 1, k)) / dt;
    }
    m.push(row);
  }
  const out = new Array(dim);
  return (t) => {
    let i = 1;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    while (keys[i][0] < t) i++;
    const t0 = keys[i - 1][0];
    const h = keys[i][0] - t0;
    const u = (t - t0) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;
    for (let k = 0; k < dim; k++) out[k] = h00 * val(i - 1, k) + h10 * h * m[i - 1][k] + h01 * val(i, k) + h11 * h * m[i][k];
    return isArr ? out : out[0];
  };
}

// A keyframe track: [[time, value, ease], ...]. The ease belongs to the move that ARRIVES at
// that key. Values are numbers or arrays of numbers. Returns value(t).
export function track(keys) {
  const isArr = Array.isArray(keys[0][1]);
  const out = isArr ? new Array(keys[0][1].length) : 0;
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    const last = keys[keys.length - 1];
    if (t >= last[0]) return last[1];
    let i = 1;
    while (keys[i][0] < t) i++;
    const a = keys[i - 1];
    const b = keys[i];
    const u = (b[2] || E.io)((t - a[0]) / (b[0] - a[0]));
    if (!isArr) return a[1] + (b[1] - a[1]) * u;
    for (let k = 0; k < out.length; k++) out[k] = a[1][k] + (b[1][k] - a[1][k]) * u;
    return out;
  };
}

// 0 before `a`, 1 after `b`, eased between.
export const ramp = (t, a, b, ease = E.io) => ease(clamp((t - a) / (b - a)));
// 1 only inside [a, b), with eased edges of length `e`.
export const win = (t, a, b, e = 0.2) => smooth(a, a + e, t) * (1 - smooth(b - e, b, t));

export function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (i, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- colour -----------------------------------------------------------------------------
export const C = {
  vermilion: 0xd8322a,
  turmeric: 0xf2b01e,
  leaf: 0x2f9e58,
  indigo: 0x2b5fd0,
  ivory: 0xf4e7d3,
  gold: 0xe0a52e,
  maroon: 0x7a1524,
  ink: 0x1a1216,
  skin: 0xf1c08a,
  sindoor: 0xe8612b,
  wood: 0x8a5a36,
  stone: 0xa39a8c,
  clay: 0xb5552f,
};

const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
export function mixHex(a, b, u, target) {
  _c1.set(a);
  _c2.set(b);
  return target.copy(_c1).lerp(_c2, u);
}
// A colour track: [[time, hex], ...] blended in linear space.
export function colorTrack(keys) {
  const out = new THREE.Color();
  return (t) => {
    if (t <= keys[0][0]) return out.set(keys[0][1]);
    const last = keys[keys.length - 1];
    if (t >= last[0]) return out.set(last[1]);
    let i = 1;
    while (keys[i][0] < t) i++;
    const a = keys[i - 1];
    const b = keys[i];
    return mixHex(a[1], b[1], E.io((t - a[0]) / (b[0] - a[0])), out);
  };
}

// ---- materials --------------------------------------------------------------------------
const cache = new Map();
function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}
// Satin lacquer over turned wood (v3.1, 11 Dec 2026: lower clearcoat, softer highlight, a faint sheen; no oily gloss).
export const lacquer = (hex) =>
  cached("l" + hex, () => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.46, clearcoat: 0.42, clearcoatRoughness: 0.45, sheen: 0.25, sheenRoughness: 0.6, sheenColor: 0xffffff }));
// Flat poster paint: boards, ground, stone.
export const paint = (hex, rough = 0.85) =>
  cached("p" + hex + rough, () => new THREE.MeshStandardMaterial({ color: hex, roughness: rough }));
export const metal = (hex = C.gold, rough = 0.46) =>
  cached("m" + hex + rough, () => new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0.85 }));
export const glowMat = (hex) => cached("g" + hex, () => new THREE.MeshBasicMaterial({ color: hex, fog: false }));

// ---- geometry ---------------------------------------------------------------------------
// A shape turned on a lathe: profile is [[radius, y], ...] from the bottom up.
export function turned(profile, material, segments = 28) {
  const pts = profile.map((p) => new THREE.Vector2(p[0], p[1]));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, segments), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const sphereGeo = new THREE.SphereGeometry(1, 24, 18);
export function ball(r, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(sphereGeo, material);
  m.scale.setScalar(r);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}
export function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function group(...children) {
  const g = new THREE.Group();
  for (const c of children) if (c) g.add(c);
  return g;
}
