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
// The look of the series (v3, 10 Dec 2026, from the @dollsofdharma profile doll): Channapatna toys, turned on a lathe and
// lacquered. The lacquer is a deep clear coat with fine turning grooves running round every turned part, so light
// breaks into thin rings on a head, a crown or a skirt. Sets are matte, with a hand-made grain that comes from the world
// position, so a 60-unit ground and a small stone get the same fine texture. No image files, no generated pictures.
const cache = new Map();
function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}
// Turning grooves as a normal map: rings along V (a lathe's, a sphere's and a capsule's V run from end to end), with
// uneven spacing and depth like hand turning. Built from numbers, so it works in the browser and in the stage check.
let _grooves = null;
export function grooveMap() {
  if (_grooves) return _grooves;
  const H = 1024, Wd = 4, data = new Uint8Array(Wd * H * 4);
  const h = new Float32Array(H);
  let ph = 0;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    ph += (2 * Math.PI * 150) / H * (0.75 + 0.5 * (0.5 + 0.5 * Math.sin(v * 37.0 + 1.3 * Math.sin(v * 11.0))));
    h[y] = Math.sin(ph) * (0.55 + 0.45 * Math.sin(v * 23.0 + 0.7)) + 0.25 * Math.sin(ph * 2.7 + v * 5.0);
  }
  for (let y = 0; y < H; y++) {
    const d = (h[(y + 1) % H] - h[(y - 1 + H) % H]) * 0.5; // slope of the groove profile
    const ny = -d * 1.6, len = Math.sqrt(ny * ny + 1);
    for (let x = 0; x < Wd; x++) {
      const i = (y * Wd + x) * 4;
      data[i] = 128;
      data[i + 1] = Math.round(128 + 127 * (ny / len));
      data[i + 2] = Math.round(128 + 127 * (1 / len));
      data[i + 3] = 255;
    }
  }
  _grooves = new THREE.DataTexture(data, Wd, H, THREE.RGBAFormat);
  _grooves.wrapS = _grooves.wrapT = THREE.RepeatWrapping;
  _grooves.magFilter = THREE.LinearFilter;
  _grooves.minFilter = THREE.LinearMipmapLinearFilter;
  _grooves.generateMipmaps = true;
  _grooves.anisotropy = 4;
  _grooves.needsUpdate = true;
  return _grooves;
}
// World-position grain for matte set pieces: a little value noise in the colour and the roughness, and a bump from the
// same noise, so painted wood, cloth, earth and stone stop reading as flat computer plastic.
const GRAIN_GLSL = `
float dodH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dodN(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dodH(i), dodH(i + vec3(1,0,0)), f.x), mix(dodH(i + vec3(0,1,0)), dodH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(dodH(i + vec3(0,0,1)), dodH(i + vec3(1,0,1)), f.x), mix(dodH(i + vec3(0,1,1)), dodH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float dodF(vec3 p){ return 0.55 * dodN(p) + 0.28 * dodN(p * 2.7) + 0.17 * dodN(p * 7.9); }
`;
function grain(mat, scale, amount) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.gScale = { value: scale };
    sh.uniforms.gAmt = { value: amount };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vDodW;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvDodW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vDodW;\nuniform float gScale;\nuniform float gAmt;\n" + GRAIN_GLSL)
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat dodG = dodF(vDodW * gScale);\ndiffuseColor.rgb *= 1.0 + gAmt * (dodG - 0.5) * 2.0;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.12 * (dodG - 0.5), 0.05, 1.0);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{ float e = 0.02 / gScale; vec3 g = vec3(dodF((vDodW + vec3(e,0,0)) * gScale), dodF((vDodW + vec3(0,e,0)) * gScale), dodF((vDodW + vec3(0,0,e)) * gScale)) - dodG; normal = normalize(normal - gAmt * 0.9 * (mat3(viewMatrix) * g) / max(e * gScale, 1e-4) * 0.02); }");
  };
  mat.customProgramCacheKey = () => "grain" + scale + "_" + amount;
  return mat;
}
// Satin lacquer over turned wood (owner, 10 Dec night: the first v3 coat looked oily and streaked). A soft clear coat,
// no turning grooves: sets, trees, walls and props use this.
export const lacquer = (hex) =>
  cached("l" + hex, () =>
    new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.5, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.35, specularIntensity: 0.45 }));
// The dolls' own coat: the same satin lacquer with faint turning grooves, as on the profile doll. dolls.js uses it.
export const dollCoat = (hex) =>
  cached("d" + hex, () => {
    const g = grooveMap();
    return new THREE.MeshPhysicalMaterial({
      color: hex, roughness: 0.42, metalness: 0.0, clearcoat: 0.45, clearcoatRoughness: 0.28,
      clearcoatNormalMap: g, clearcoatNormalScale: new THREE.Vector2(0.16, 0.16), specularIntensity: 0.5,
    });
  });
// Flat poster paint: boards, ground, stone. Matte, with the hand-made grain.
export const paint = (hex, rough = 0.85) =>
  cached("p" + hex + rough, () => grain(new THREE.MeshStandardMaterial({ color: hex, roughness: rough }), 2.2, 0.09));
// Gold leaf paint: metallic but soft, no rings (they streaked in the lens blur).
export const metal = (hex = C.gold, rough = 0.46) =>
  cached("m" + hex + rough, () => new THREE.MeshPhysicalMaterial({ color: hex, roughness: Math.max(rough, 0.42), metalness: 0.8, clearcoat: 0.2, clearcoatRoughness: 0.4 }));
export const glowMat = (hex) => cached("g" + hex, () => new THREE.MeshBasicMaterial({ color: hex, fog: false }));

// ---- geometry ---------------------------------------------------------------------------
// A shape turned on a lathe: profile is [[radius, y], ...] from the bottom up.
export function turned(profile, material, segments = 40) {
  const pts = profile.map((p) => new THREE.Vector2(p[0], p[1]));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, segments), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const sphereGeo = new THREE.SphereGeometry(1, 40, 28);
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
export function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 28) {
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
