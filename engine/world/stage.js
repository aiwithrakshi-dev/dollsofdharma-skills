// The shared stage for the daily reels: sky, light, ground, a few props, and small helpers for
// posing the dolls. A story builds its sets into zones and lists its shots; apply() draws one frame.
import { THREE, C, clamp, lerp, hash, lacquer, paint, metal, glowMat, turned, ball, box, cyl, group } from "./kit.js";

// top/mid/bot: sky. fog: [colour, near, far]. key: [colour, strength]. hemi: [sky, ground, strength].
// sun: [colour, opacity, direction, size]. stars: 0..1. ground: colour.
export const LOOKS = {
  night: { top: 0x060a22, mid: 0x1c2c62, bot: 0x0f1632, fog: [0x17244e, 28, 210], key: [0xa9bcff, 1.5], hemi: [0x7c92d6, 0x1c1e34, 0.75], sun: [0xf2f5ff, 0.95, [-0.42, 0.62, -0.66], 0.42], stars: 1, ground: 0x2c3a52 },
  dawn: { top: 0x7fb4ea, mid: 0xffe2b4, bot: 0xf4c08e, fog: [0xffd9a6, 50, 330], key: [0xffe2c0, 2.5], hemi: [0xfff0dc, 0x8a7355, 0.8], sun: [0xfff3cf, 1, [-0.5, 0.3, -0.81], 1], stars: 0, ground: 0xb9a05c },
  day: { top: 0x4a96de, mid: 0xcfe8f7, bot: 0xe8dcb8, fog: [0xcfe8f7, 70, 380], key: [0xfff4e0, 2.7], hemi: [0xf4fbff, 0x8f8a62, 0.85], sun: [0xfffbe8, 1, [0.42, 0.78, -0.46], 0.8], stars: 0, ground: 0x8fb05a },
  dusk: { top: 0x3a2a6a, mid: 0xff9d5c, bot: 0xd9663f, fog: [0xf08a52, 40, 260], key: [0xffb070, 2.3], hemi: [0xffc9a0, 0x5a3340, 0.65], sun: [0xff8a3c, 1, [-0.3, 0.17, -0.94], 1.15], stars: 0.2, ground: 0x9a6a44 },
  heaven: { top: 0x24389a, mid: 0x9fc3ff, bot: 0xfff0c8, fog: [0xc6daff, 36, 260], key: [0xfff6d8, 2.4], hemi: [0xe4eeff, 0xf0d9a0, 1.0], sun: [0xfffbe0, 1, [0.2, 0.62, -0.76], 0.9], stars: 0.7, ground: 0xdfe9ff },
  under: { top: 0x04030a, mid: 0x2c0f20, bot: 0x130611, fog: [0x1b0a16, 20, 150], key: [0xffa074, 1.7], hemi: [0x7a4466, 0x150a12, 0.6], sun: [0xff5a3a, 0, [0.35, 0.7, 0.55], 1], stars: 0.35, ground: 0x2a1c26 },
  gold: { top: 0xe9a53a, mid: 0xffe9b0, bot: 0xffd27a, fog: [0xffe2a0, 30, 240], key: [0xfff0c0, 2.7], hemi: [0xfff2cc, 0xc99a4a, 0.95], sun: [0xffffff, 1, [0, 0.42, -0.9], 1.3], stars: 0, ground: 0xd9b25a },
};
const _a = new THREE.Color();
const _b = new THREE.Color();
const mixC = (a, b, u) => _a.set(a).lerp(_b.set(b), u).getHex();
export function mixLook(a, b, u) {
  const m3 = (x, y) => [mixC(x[0], y[0], u), lerp(x[1], y[1], u), lerp(x[2], y[2], u)];
  return {
    top: mixC(a.top, b.top, u), mid: mixC(a.mid, b.mid, u), bot: mixC(a.bot, b.bot, u), fog: m3(a.fog, b.fog),
    key: [mixC(a.key[0], b.key[0], u), lerp(a.key[1], b.key[1], u)], hemi: [mixC(a.hemi[0], b.hemi[0], u), mixC(a.hemi[1], b.hemi[1], u), lerp(a.hemi[2], b.hemi[2], u)],
    sun: [mixC(a.sun[0], b.sun[0], u), lerp(a.sun[1], b.sun[1], u), a.sun[2].map((v, i) => lerp(v, b.sun[2][i], u)), lerp(a.sun[3], b.sun[3], u)],
    stars: lerp(a.stars, b.stars, u), ground: mixC(a.ground, b.ground, u),
  };
}

function softDot(inner = "rgba(255,255,255,0.95)") {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.3, "rgba(255,255,255,0.38)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
let dotTex = null;
// A soft additive light: an aura, a flame's halo, a soul.
export function makeGlow(hex = 0xffe9a0, size = 3) {
  dotTex = dotTex || softDot();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: hex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  s.scale.setScalar(size);
  return s;
}

export function makeStage({ aspect }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, aspect, 0.3, 1500);
  scene.fog = new THREE.Fog(0xffffff, 50, 300);
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 260;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.7);
  scene.add(key, key.target, hemi);

  const uniforms = { cTop: { value: new THREE.Color() }, cMid: { value: new THREE.Color() }, cBot: { value: new THREE.Color() } };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(500, 24, 16),
    new THREE.ShaderMaterial({
      uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot; varying vec3 vDir; void main(){ float h = normalize(vDir).y; vec3 c = h > 0.0 ? mix(cMid, cTop, pow(clamp(h*1.6,0.0,1.0),0.75)) : mix(cMid, cBot, clamp(-h*6.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }",
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  const sun = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshBasicMaterial({ fog: false, depthWrite: false, transparent: true, toneMapped: false }));
  sun.renderOrder = -8;
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ map: softDot("rgba(255,255,255,0.9)"), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  glare.renderOrder = -9;
  const sp = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    const a = Math.random() * Math.PI * 2;
    const y = 0.04 + Math.random() * 0.96;
    const r = Math.sqrt(1 - y * y);
    sp.set([Math.cos(a) * r * 480, y * 480, Math.sin(a) * r * 480], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 3.2, sizeAttenuation: false, fog: false, depthWrite: false, transparent: true }));
  stars.renderOrder = -9;
  stars.frustumCulled = false;
  const skyG = group(dome, stars, glare, sun);
  scene.add(skyG);

  // The ground: one big disc with soft blotches; its colour comes from the look.
  const gc = document.createElement("canvas");
  gc.width = gc.height = 256;
  const gx = gc.getContext("2d");
  gx.fillStyle = "#e9e9e9";
  gx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = 4 + Math.random() * 22;
    gx.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,0.045)" : "rgba(255,255,255,0.06)";
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { gx.beginPath(); gx.arc(x + ox, y + oy, r, 0, 7); gx.fill(); }
  }
  const gt = new THREE.CanvasTexture(gc);
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping;
  gt.repeat.set(60, 60);
  gt.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(700, 64), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const zones = [];
  const zone = () => { const g = new THREE.Group(); scene.add(g); zones.push(g); return g; };
  const camP = new THREE.Vector3(), camL = new THREE.Vector3(), sunDir = new THREE.Vector3(), lf = new THREE.Vector3(), lr = new THREE.Vector3(), lu = new THREE.Vector3(), focus = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const pick = (v, e) => (Array.isArray(v[0]) ? [lerp(v[0][0], v[1][0], e), lerp(v[0][1], v[1][1], e), lerp(v[0][2], v[1][2], e)] : v);

  function shotAt(shots, t) {
    let i = 0;
    while (i + 1 < shots.length && shots[i + 1].t <= t) i++;
    const s = shots[i];
    const t1 = i + 1 < shots.length ? shots[i + 1].t : 60;
    return { i, s, u: clamp((t - s.t) / (t1 - s.t)), lt: t - s.t, len: t1 - s.t };
  }
  // Draw the frame for shot `s` at progress `u`. `look` overrides the shot's own look.
  function apply(s, u, look) {
    const L = look || s.look;
    zones.forEach((z, k) => (z.visible = Array.isArray(s.z) ? s.z.includes(k) : s.z === k));
    const e = s.ease ? s.ease(u) : u;
    camP.fromArray(pick(s.cam, e));
    camL.fromArray(pick(s.at, e));
    camera.fov = Array.isArray(s.fov) ? lerp(s.fov[0], s.fov[1], e) : s.fov || 36;
    camera.updateProjectionMatrix();
    camera.position.copy(camP);
    camera.up.set(0, 1, 0);
    if (s.roll) camera.up.set(Math.sin(s.roll), Math.cos(s.roll), 0);
    if (s.top) camera.up.set(0, 0, -1);
    camera.lookAt(camL);
    uniforms.cTop.value.set(L.top); uniforms.cMid.value.set(L.mid); uniforms.cBot.value.set(L.bot);
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2];
    key.color.set(L.key[0]); key.intensity = L.key[1];
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    ground.material.color.set(L.ground);
    ground.visible = !s.noGround;
    skyG.position.copy(camP);
    sunDir.fromArray(L.sun[2]).normalize();
    sun.position.copy(sunDir).multiplyScalar(470); sun.lookAt(camP); sun.scale.setScalar(L.sun[3]);
    sun.material.color.set(L.sun[0]); sun.material.opacity = L.sun[1];
    glare.position.copy(sunDir).multiplyScalar(465); glare.lookAt(camP); glare.scale.setScalar(L.sun[3]);
    glare.material.color.set(L.sun[0]); glare.material.opacity = 0.55 * L.sun[1];
    stars.material.opacity = L.stars;
    // Shadows follow what the camera looks at, snapped to the shadow map's grid.
    lf.fromArray(s.keyDir || L.sun[2]).normalize();
    if (lf.y < 0.28) { lf.y = 0.28; lf.normalize(); }
    const half = clamp(camP.distanceTo(camL) * (s.top ? 0.6 : 0.95), 9, 52);
    const sc = key.shadow.camera;
    sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half;
    sc.updateProjectionMatrix();
    lr.crossVectors(up, lf).normalize();
    lu.crossVectors(lf, lr);
    const texel = (half * 2) / 2048;
    focus.copy(camL); focus.y = 0;
    const a = Math.round(focus.dot(lr) / texel) * texel, b = Math.round(focus.dot(lu) / texel) * texel, c = focus.dot(lf);
    focus.set(0, 0, 0).addScaledVector(lr, a).addScaledVector(lu, b).addScaledVector(lf, c);
    key.target.position.copy(focus);
    key.position.copy(focus).addScaledVector(lf, 120);
    key.target.updateMatrixWorld();
  }
  return { scene, camera, key, hemi, zone, zones, shotAt, apply };
}

// ---- props ------------------------------------------------------------------------------
export function makeTree(h = 5, leaf = 0x2c8a4c, lean = 0) {
  const g = new THREE.Group();
  g.add(turned([[0.26, 0], [0.2, 0.3], [0.15, h * 0.45], [0.1, h * 0.62]], lacquer(C.wood), 12));
  const lm = lacquer(leaf);
  const r = h * 0.2;
  g.add(ball(r * 1.25, lm, 0, h * 0.62, 0), ball(r, lm, r * 0.75, h * 0.72, r * 0.2), ball(r * 0.95, lm, -r * 0.7, h * 0.74, -r * 0.25), ball(r * 0.9, lm, 0.1, h * 0.9, 0.1));
  g.rotation.z = lean;
  return g;
}
export function makeHut(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(1.55, 1.65, 1.7, paint(0xe9d2a6), 0, 0.85, 0, 24));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.25, 1.75, 24), paint(0xb9853a));
  roof.position.y = 2.55; roof.castShadow = true;
  g.add(roof, ball(0.16, metal(), 0, 3.5, 0), box(0.8, 1.25, 0.1, paint(0x3a2416), 0, 0.63, 1.6));
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 6, 28), lacquer(C.vermilion));
  band.rotation.x = Math.PI / 2; band.position.y = 1.66;
  g.add(band);
  g.scale.setScalar(s);
  return g;
}
// A cow: faces +Z, stands on y = 0, about 1.7 tall at the horns.
export function makeCow({ hex = 0xfff8ee, horn = C.gold, thin = 1, bell = true } = {}) {
  const coat = lacquer(hex);
  const INK = lacquer(C.ink);
  const root = new THREE.Group(), tilt = new THREE.Group();
  root.add(tilt);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4 * thin, 0.85, 6, 14), coat);
  body.rotation.x = Math.PI / 2; body.position.y = 1.0; body.castShadow = true;
  const hump = ball(0.24, coat, 0, 1.42, 0.38);
  const neck = cyl(0.2, 0.27, 0.5, coat, 0, 1.22, 0.74, 12);
  neck.rotation.x = 1.0;
  const head = new THREE.Group();
  head.position.set(0, 1.36, 1.02);
  const skull = ball(1, coat); skull.scale.set(0.2, 0.22, 0.3);
  const muzzle = ball(1, lacquer(0xf3b7a4), 0, -0.06, 0.24); muzzle.scale.set(0.15, 0.13, 0.14);
  head.add(skull, muzzle, ball(0.04, INK, -0.15, 0.06, 0.12), ball(0.04, INK, 0.15, 0.06, 0.12));
  for (const sx of [-1, 1]) {
    const hn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), metal(horn));
    hn.position.set(sx * 0.15, 0.27, -0.04); hn.rotation.z = -sx * 0.45;
    const ear = ball(1, coat, sx * 0.24, 0.1, -0.06); ear.scale.set(0.1, 0.05, 0.07);
    head.add(hn, ear);
  }
  const tail = cyl(0.02, 0.03, 0.8, coat, 0, 0.82, -0.84, 6); tail.rotation.x = -0.25;
  const tuft = ball(0.07, INK, 0, 0.42, -0.94);
  const udder = ball(0.13, lacquer(0xf3b7a4), 0, 0.62, -0.3);
  tilt.add(body, hump, neck, head, tail, tuft, udder);
  if (bell) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 16), lacquer(C.vermilion)); b.position.set(0, 1.2, 0.78); b.rotation.x = 1.0; tilt.add(b, ball(0.07, metal(), 0, 0.98, 0.9)); }
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const p = new THREE.Group();
    p.position.set(sx * 0.22, 0.8, sz * 0.42);
    p.add(cyl(0.06, 0.07, 0.78, coat, 0, -0.39, 0, 8), ball(0.08, INK, 0, -0.77, 0));
    tilt.add(p); legs.push(p);
  }
  return { root, tilt, legs, head };
}
export function stepLegs(a, phase, amt = 0.4) { a.legs.forEach((l, i) => (l.rotation.x = Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI)) * amt)); }
// A krauncha: a tall crane. Faces +Z, stands on y = 0, about 1.5 tall.
export function makeCrane(hex = 0xe8e4dc) {
  const coat = lacquer(hex), INK = lacquer(C.ink);
  const root = new THREE.Group(), tilt = new THREE.Group();
  root.add(tilt);
  const body = ball(1, coat, 0, 0.78, 0); body.scale.set(0.2, 0.2, 0.36);
  const tailF = ball(1, INK, 0, 0.74, -0.34); tailF.scale.set(0.1, 0.08, 0.2);
  const neck = new THREE.Group(); neck.position.set(0, 0.86, 0.26);
  const nk = cyl(0.04, 0.06, 0.62, coat, 0, 0.3, 0, 8);
  const head = new THREE.Group(); head.position.y = 0.64;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.26, 6), lacquer(0x6b6a3a)); beak.rotation.x = Math.PI / 2; beak.position.z = 0.2;
  head.add(ball(0.075, coat), ball(0.062, lacquer(C.vermilion), 0, 0.035, -0.01), beak, ball(0.018, INK, -0.06, 0.02, 0.04), ball(0.018, INK, 0.06, 0.02, 0.04));
  neck.add(nk, head);
  neck.rotation.x = 0.18;
  const wings = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * 0.16, 0.86, 0);
    const w = ball(1, coat, sx * 0.24, 0, -0.04); w.scale.set(0.25, 0.028, 0.16);
    const tip = ball(1, INK, sx * 0.46, 0, -0.06); tip.scale.set(0.11, 0.026, 0.12);
    p.add(w, tip); p.userData.side = sx;
    const rest = new THREE.Group();
    const r1 = ball(1, coat, sx * 0.19, 0.8, -0.03); r1.scale.set(0.035, 0.13, 0.26);
    const r2 = ball(1, INK, sx * 0.195, 0.77, -0.27); r2.scale.set(0.03, 0.07, 0.1);
    rest.add(r1, r2); p.userData.rest = rest;
    tilt.add(p, rest); wings.push(p);
  }
  const legs = group(cyl(0.015, 0.015, 0.62, INK, -0.07, 0.31, 0, 5), cyl(0.015, 0.015, 0.62, INK, 0.07, 0.31, 0, 5));
  tilt.add(body, tailF, neck);
  root.add(legs);
  // fold 1 = wings at rest, 0 = spread flat
  const setWings = (fold, flap = 0) => wings.forEach((p) => { const open = fold < 0.75; p.visible = open; p.userData.rest.visible = !open; p.rotation.z = -p.userData.side * (1.1 * fold + flap); });
  setWings(1);
  return { root, tilt, neck, head, legs, wings, setWings };
}
export function makeRiver(wid = 14, len = 140, cA = 0x2f7fb8, cB = 0x9fd4f0) {
  const u = { uT: { value: 0 }, cA: { value: new THREE.Color(cA) }, cB: { value: new THREE.Color(cB) } };
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(wid, len),
    new THREE.ShaderMaterial({
      uniforms: u, fog: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float uT; uniform vec3 cA; uniform vec3 cB; varying vec2 vUv; void main(){ float w = sin(vUv.y*120.0 + sin(vUv.x*11.0 + uT*0.8)*1.7 - uT*1.3)*0.5+0.5; float s = pow(sin(vUv.x*37.0 + vUv.y*310.0 + uT*1.7)*0.5+0.5, 18.0); float e = smoothstep(0.0,0.07,vUv.x)*smoothstep(1.0,0.93,vUv.x); vec3 c = mix(cA, cB, w*0.5) + s*0.3; gl_FragColor = vec4(mix(cA*0.75, c, e),1.0); }",
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.03;
  return { mesh: m, tick: (t) => (u.uT.value = t), tint: (a, b) => { u.cA.value.set(a); u.cB.value.set(b); } };
}
// A fire about 1.1 high: five tongues of flame drawn core-last so the bright heart shows through the red outside,
// three logs, a halo and a few embers that rise and fade. tick(t, k) makes it flicker (k = seed).
export function makeFire(s = 1) {
  const g = new THREE.Group();
  const flame = (hex, op) => new THREE.MeshBasicMaterial({ color: hex, fog: false, transparent: true, opacity: op, depthWrite: false });
  const cones = [[0, 0, 0.36, 1.1, 0xf04a14, 0.9, 1], [0.17, 0.05, 0.2, 0.72, 0xff6a1a, 0.9, 2], [-0.18, -0.03, 0.2, 0.64, 0xff6a1a, 0.9, 2], [0.02, 0.08, 0.24, 0.84, 0xffa22e, 0.95, 3], [0, 0.04, 0.13, 0.52, 0xffec9a, 1, 4]].map(([x, z, r, h, hex, op, order]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), flame(hex, op));
    m.position.set(x, h / 2 + 0.12, z);
    m.renderOrder = order;
    g.add(m);
    return m;
  });
  for (const a of [0.35, 1.45, 2.5]) { const l = cyl(0.075, 0.085, 1.05, paint(0x4a3020), 0, 0.1, 0, 8); l.rotation.set(Math.PI / 2, 0, a); g.add(l); }
  const halo = makeGlow(0xff9a3a, 3.4); halo.position.y = 0.6;
  const embers = Array.from({ length: 7 }, () => { const e = makeGlow(0xffc46a, 0.16); g.add(e); return e; });
  g.add(halo, cyl(0.5, 0.42, 0.14, paint(0x5a4030), 0, 0.02, 0, 12));
  g.scale.setScalar(s);
  const tick = (t, k = 0) => {
    cones.forEach((c, i) => { c.scale.set(1 + 0.1 * Math.sin(t * 13 + i * 2 + k), 1 + 0.2 * Math.sin(t * 17 + i * 1.3 + k), 1 + 0.1 * Math.cos(t * 11 + i + k)); c.rotation.z = 0.08 * Math.sin(t * 9 + i + k); });
    halo.material.opacity = 0.75 + 0.2 * Math.sin(t * 15 + k);
    embers.forEach((e, i) => { const u = (t * (0.45 + 0.2 * hash(i, 1)) + hash(i, 2) + k) % 1; e.position.set(0.3 * Math.sin(u * 5 + i * 2.1), 0.7 + 1.9 * u, 0.25 * Math.cos(u * 4 + i)); e.material.opacity = 0.9 * Math.sin(Math.PI * u); });
  };
  tick(0);
  return { root: g, tick };
}
// The door of Death: two pillars, a lintel, a black opening about 7 high.
export function makeGate() {
  const g = new THREE.Group();
  const stone = paint(0x3a2f42), dark = paint(0x221a2a), gold = metal(C.gold);
  for (const sx of [-1, 1]) {
    g.add(box(1.7, 9, 1.9, stone, sx * 3.2, 4.5, 0), box(2.1, 0.5, 2.3, dark, sx * 3.2, 0.25, 0), box(1.9, 0.28, 2.1, gold, sx * 3.2, 7.6, 0), box(1.9, 0.2, 2.1, gold, sx * 3.2, 1.3, 0));
  }
  g.add(box(9.6, 1.5, 2.1, stone, 0, 9.75, 0), box(10.6, 0.5, 2.5, dark, 0, 10.75, 0), box(7.6, 0.45, 2.3, dark, 0, 11.2, 0), box(9.8, 0.24, 2.3, gold, 0, 9.0, 0));
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 9), new THREE.MeshBasicMaterial({ color: 0x020104, fog: false }));
  hole.position.set(0, 4.5, -0.4);
  g.add(hole, box(6.6, 0.3, 3.4, dark, 0, 0.15, 0.9), box(8.2, 0.16, 4.6, stone, 0, 0.08, 1.4));
  return g;
}
export function makeLotus(r = 1.1, hex = 0xf08fb0) {
  const g = new THREE.Group(), m = lacquer(hex);
  g.add(cyl(r * 0.62, r * 0.5, 0.26, lacquer(C.turmeric), 0, 0.13, 0, 20));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const p = ball(1, m, Math.cos(a) * r * 0.78, 0.16, Math.sin(a) * r * 0.78);
    p.scale.set(r * 0.36, 0.09, r * 0.2); p.rotation.y = -a; p.rotation.z = 0.35;
    g.add(p);
  }
  return g;
}
export function makeCloud(s = 1) {
  const g = new THREE.Group(), m = paint(0xffffff, 1);
  for (const [x, y, z, r] of [[0, 0, 0, 1.3], [1.4, -0.1, 0.2, 1.0], [-1.5, -0.15, -0.1, 0.95], [0.6, 0.5, -0.3, 0.85], [-0.6, 0.35, 0.3, 0.8]]) { const b = ball(r, m, x, y, z); b.castShadow = false; b.scale.y *= 0.62; g.add(b); }
  g.scale.setScalar(s);
  return g;
}
// A horse. Faces +Z, stands on y = 0, about 2.3 tall at the ears. gallop(phase, amt) swings the legs and the body.
export function makeHorse({ hex = 0xfdfaf2, mane = 0xd9c9a0, tack = C.vermilion, garland = true } = {}) {
  const coat = lacquer(hex), INK = lacquer(C.ink), hair = lacquer(mane);
  const root = new THREE.Group(), tilt = new THREE.Group();
  root.add(tilt);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.0, 6, 14), coat);
  body.rotation.x = Math.PI / 2; body.position.y = 1.25; body.castShadow = true;
  const neck = cyl(0.17, 0.27, 0.9, coat, 0, 1.72, 0.78, 12); neck.rotation.x = 0.62;
  const head = new THREE.Group(); head.position.set(0, 2.08, 1.05);
  const skull = ball(1, coat); skull.scale.set(0.17, 0.2, 0.36); skull.position.set(0, -0.05, 0.16); skull.rotation.x = 0.55;
  head.add(skull, ball(0.035, INK, -0.14, 0.03, 0.1), ball(0.035, INK, 0.14, 0.03, 0.1));
  for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), coat); ear.position.set(sx * 0.1, 0.2, -0.04); head.add(ear); }
  const maneM = ball(1, hair, 0, 1.88, 0.6); maneM.scale.set(0.06, 0.44, 0.3); maneM.rotation.x = 0.62;
  const tail = cyl(0.03, 0.09, 0.95, hair, 0, 0.98, -1.0, 8); tail.rotation.x = -0.35;
  tilt.add(body, neck, head, maneM, tail, box(0.86, 0.06, 0.62, lacquer(tack), 0, 1.66, 0), box(0.05, 0.42, 0.62, lacquer(tack), -0.41, 1.44, 0), box(0.05, 0.42, 0.62, lacquer(tack), 0.41, 1.44, 0));
  if (garland) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 20), lacquer(0xff8a3c)); g.position.set(0, 1.5, 0.62); g.rotation.x = -0.95; tilt.add(g); }
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const p = new THREE.Group();
    p.position.set(sx * 0.24, 1.0, sz * 0.5);
    p.add(cyl(0.06, 0.075, 0.98, coat, 0, -0.49, 0, 8), ball(0.085, INK, 0, -0.96, 0));
    tilt.add(p); legs.push(p);
  }
  const gallop = (ph, amt = 0.7) => {
    legs.forEach((l, i) => (l.rotation.x = Math.sin(ph + (i < 2 ? 0 : 2.0) + (i % 2 ? 0.45 : 0)) * amt));
    tilt.rotation.x = 0.07 * Math.sin(ph) * amt; tilt.position.y = 0.1 * Math.abs(Math.sin(ph)) * amt; head.rotation.x = 0.12 * Math.sin(ph + 1) * amt;
  };
  return { root, tilt, legs, head, gallop };
}
// A clay lamp, about 0.2 high. set(on, t, k): on 0..1 lights it, t and k make it flicker.
export function makeLamp(s = 1) {
  const g = new THREE.Group();
  const bowl = turned([[0, 0], [0.1, 0], [0.17, 0.06], [0.15, 0.1], [0, 0.1]], paint(0xb5552f), 14);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 8), glowMat(0xffd76a));
  flame.position.set(0.1, 0.19, 0);
  const halo = makeGlow(0xffb347, 0.75);
  halo.position.set(0.1, 0.2, 0);
  g.add(bowl, flame, halo);
  g.scale.setScalar(s);
  const set = (on, t = 0, k = 0) => { flame.visible = on > 0.02; flame.scale.set(on, on * (1 + 0.15 * Math.sin(t * 15 + k)), on); halo.material.opacity = 0.5 * Math.min(1.4, on) * (0.85 + 0.15 * Math.sin(t * 13 + k)); };
  set(0);
  return { root: g, flame, halo, set };
}
// A pillared hall, open towards +Z: a carpet down the middle, four pairs of pillars at x = +-2.75,
// a back wall at z = -15 with a red niche and a gold sun disc, and a throne at z = -13.4. About 6 high.
export function makePalace() {
  const g = new THREE.Group();
  const wallM = paint(0xe6d3ac), redM = lacquer(C.maroon), goldM = metal(C.gold);
  g.add(box(3.0, 0.05, 24, lacquer(0x9a1f2c), 0, 0.03, -4));
  for (const sx of [-1, 1]) {
    for (const z of [1.5, -3, -7.5, -12]) {
      const p = turned([[0.6, 0], [0.64, 0.18], [0.44, 0.42], [0.38, 5.4], [0.52, 5.62], [0.66, 5.86], [0, 5.86]], wallM, 18);
      p.position.set(sx * 2.75, 0, z);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.06, 6, 20), goldM);
      band.rotation.x = Math.PI / 2;
      band.position.set(sx * 2.75, 1.0, z);
      g.add(p, band);
    }
    g.add(box(0.9, 0.5, 15.6, redM, sx * 2.75, 6.1, -5.25));
  }
  g.add(box(18, 11, 0.6, paint(0xc99f66), 0, 5.5, -15.2), box(4.4, 6.4, 0.3, redM, 0, 3.2, -14.8), box(2.3, 0.9, 1.5, goldM, 0, 0.45, -13.4), box(2.3, 3.0, 0.3, lacquer(C.vermilion), 0, 2.0, -14.1));
  const disc = cyl(1.2, 1.2, 0.1, goldM, 0, 5.3, -14.55, 28);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  return g;
}
// A two-wheeled war chariot facing +Z, about 2.3 wide: a maroon floor at y 1.0 with gold rails on three sides,
// open at the back (-Z), and a pole towards the horses. Riders stand at y 1.15; yoke horses at z 3.6, x +-0.62.
// roll(t, speed) turns the wheels and gives the car a small rattle; speed 0 leaves it standing.
export function makeChariot({ body = C.maroon, rail = C.gold } = {}) {
  const root = new THREE.Group();
  const railM = metal(rail);
  root.add(box(2.3, 0.3, 2.5, lacquer(body), 0, 1.0, 0), box(2.3, 0.95, 0.12, railM, 0, 1.6, 1.25), box(0.12, 0.7, 2.5, railM, -1.15, 1.48, 0), box(0.12, 0.7, 2.5, railM, 1.15, 1.48, 0));
  const wheels = [-1, 1].map((sx) => {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.09, 8, 28), railM));
    for (let k = 0; k < 4; k++) { const sp = cyl(0.04, 0.04, 1.8, lacquer(C.wood), 0, 0, 0, 6); sp.rotation.z = (k * Math.PI) / 4; w.add(sp); }
    w.rotation.y = Math.PI / 2;
    w.position.set(sx * 1.36, 0.95, -0.2);
    root.add(w);
    return w;
  });
  const pole = cyl(0.05, 0.05, 2.6, lacquer(C.wood), 0, 1.15, 2.5, 6);
  pole.rotation.x = Math.PI / 2;
  root.add(pole);
  const baseY = root.position.y;
  const roll = (t, speed = 1) => { wheels.forEach((w) => (w.rotation.z = t * 9 * speed)); root.position.y = baseY + 0.04 * Math.sin(t * 22) * Math.min(1, speed); };
  return { root, wheels, roll };
}
// A chariot with its pair of horses, facing +Z; riders stand at y 1.15. `banner` is a colour for a banner at the back
// corner (see makeBanner), or nothing. run(tau, amt): tau is the time driven so far (it turns the wheels and paces the
// gallop), amt how hard the car rattles and the team gallops (0 = standing still).
export function makeRig({ coat = 0xfdfaf2, coat2 = coat === 0xfdfaf2 ? 0xf3ead8 : coat, banner = null } = {}) {
  const root = new THREE.Group();
  const car = makeChariot();
  const hs = [makeHorse({ hex: coat, garland: false }), makeHorse({ hex: coat2, garland: false })];
  hs.forEach((h, k) => { h.root.position.set(k ? 0.62 : -0.62, 0, 3.6); root.add(h.root); });
  root.add(car.root);
  let flag = null;
  if (banner !== null) { flag = makeBanner(banner, 3.0); flag.root.position.set(-0.95, 1.15, -1.0); root.add(flag.root); }
  const run = (tau, amt = 1) => { car.wheels.forEach((w) => (w.rotation.z = tau * 9)); car.root.position.y = 0.04 * Math.sin(tau * 22) * amt; hs.forEach((h, k) => h.gallop(tau * 13 + k * 1.3, 0.75 * amt)); };
  return { root, car, hs, banner: flag, run };
}
// A Shiva linga on its round base, about 1.7 high, with three pale ash bands. Stone grey by default.
export function makeLinga({ hex = 0x3a3f4a, bands = 0xfff6e6 } = {}) {
  const g = new THREE.Group();
  g.add(turned([[0.95, 0], [1.0, 0.14], [0.7, 0.3], [0.36, 0.42], [0.38, 1.35], [0.27, 1.62], [0, 1.7]], paint(hex, 0.6), 24));
  for (const y of [0.95, 1.07, 1.19]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.022, 6, 24), lacquer(bands)); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b); }
  return g;
}
// Rain over a box w wide and d deep, falling from height h in thin slanted streaks. tick(t, amount): amount 0..1
// is how hard it rains (0 hides it). A pure function of t, like everything else.
export function makeRain({ n = 260, w = 16, d = 16, h = 12, hex = 0xdcecff, slant = 0.14 } = {}) {
  const mat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.55, fog: false, depthWrite: false });
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4), mat, n);
  mesh.frustumCulled = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, slant)), p = new THREE.Vector3(), s = new THREE.Vector3();
  const tick = (t, amount = 1) => {
    mesh.visible = amount > 0.01;
    mat.opacity = 0.55 * Math.min(1, amount * 1.6);
    for (let i = 0; i < n; i++) {
      const y = h - ((t * (13 + 5 * hash(i, 2)) + hash(i) * h) % h);
      p.set((hash(i, 1) - 0.5) * w - (h - y) * slant, y, (hash(i, 4) - 0.5) * d);
      s.setScalar(hash(i, 3) < amount ? 1 : 0.0001);
      mesh.setMatrixAt(i, m.compose(p, q, s));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  tick(0, 0);
  return { root: mesh, tick };
}
// The moon as a disc facing +Z, 2 r across, with a soft halo. setPhase(p, side): p is the lit fraction (0 new,
// 1 full); side 1 lights it from the right, -1 from the left. The dark part stays faintly visible.
export function makeMoon(r = 3, hex = 0xf4f1e4) {
  const u = { uP: { value: 1 }, uS: { value: 1 }, uC: { value: new THREE.Color(hex) }, uD: { value: new THREE.Color(0x1d2444) } };
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * r, 2 * r),
    new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, fog: false,
      vertexShader: "varying vec2 vP; void main(){ vP = uv*2.0-1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float uP; uniform float uS; uniform vec3 uC; uniform vec3 uD; varying vec2 vP; void main(){ float d = length(vP); if (d > 1.0) discard; float xt = (1.0 - 2.0*uP) * sqrt(max(0.0, 1.0 - vP.y*vP.y)); float lit = smoothstep(-0.04, 0.04, vP.x*uS - xt); float sea = 1.0 - 0.16*smoothstep(0.42, 0.05, length(vP - vec2(-0.3, 0.28))) - 0.13*smoothstep(0.34, 0.04, length(vP - vec2(0.3, -0.05))) - 0.11*smoothstep(0.26, 0.03, length(vP - vec2(-0.12, -0.45))) - 0.08*smoothstep(0.2, 0.02, length(vP - vec2(0.42, 0.45))); vec3 c = mix(uD, uC * sea, lit); gl_FragColor = vec4(c, smoothstep(1.0, 0.96, d) * mix(0.6, 1.0, lit)); }",
    }),
  );
  const halo = makeGlow(hex, r * 5);
  halo.position.z = -0.1;
  const root = group(halo, disc);
  const setPhase = (p, side = 1) => { u.uP.value = clamp(p); u.uS.value = side; halo.material.opacity = 0.06 + 0.3 * clamp(p); };
  setPhase(1);
  return { root, disc, halo, setPhase };
}
// A banner on a pole, about h high: the pole stands at the origin and the cloth flies towards +X.
// wave(t) ripples the cloth. Topple it by rotating root about Z.
export function makeBanner(hex = C.vermilion, h = 3.2) {
  const root = new THREE.Group();
  const cloth = new THREE.Group();
  cloth.position.y = h - 0.42;
  const parts = [0, 1, 2].map((k) => { const b = box(0.36, 0.62 - k * 0.12, 0.03, lacquer(hex), 0.2 + k * 0.36, 0, 0); cloth.add(b); return b; });
  root.add(cyl(0.035, 0.045, h, lacquer(C.wood), 0, h / 2, 0, 6), ball(0.08, metal(C.gold), 0, h + 0.04, 0), cloth);
  const wave = (t, k = 0) => parts.forEach((b, i) => { b.position.z = 0.07 * (i + 1) * Math.sin(t * 7 - i * 1.1 + k); b.rotation.y = 0.25 * Math.sin(t * 7 - i * 1.1 + k + 0.8); });
  return { root, cloth, wave };
}
// A thin rod between two points: a rope, a ray, a line of light.
export function makeLink(material, radius = 0.02) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 6), material);
  const d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  m.userData.set = (a, b) => { d.copy(b).sub(a); const len = d.length(); m.scale.set(1, Math.max(0.001, len), 1); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); };
  return m;
}

// ---- posing the dolls -------------------------------------------------------------------
export function place(d, x, z, yaw = 0, y = 0) { d.root.position.set(x, y, z); d.root.rotation.y = yaw; }
export function face(d, x, z) { d.root.rotation.y = Math.atan2(x - d.root.position.x, z - d.root.position.z); }
// Arm angles: fwd swings the arm forward and up (1.5 = level, 2.9 = straight up), out lifts it sideways.
export function arms(d, lFwd = 0, lOut = 0, rFwd = lFwd, rOut = lOut) { d.armL.rotation.set(-lFwd, 0, 0.22 + lOut); d.armR.rotation.set(-rFwd, 0, -0.22 - rOut); }
export function pray(d, u = 1) { d.armL.rotation.set(-1.25 * u, 0, 0.22 - 0.62 * u); d.armR.rotation.set(-1.25 * u, 0, -0.22 + 0.62 * u); }
export function bow(d, u) { d.tilt.rotation.x = 0.55 * u; }
export function walk(d, phase, amt = 1) { d.tilt.rotation.z = Math.sin(phase) * 0.06 * amt; d.root.position.y += Math.abs(Math.sin(phase)) * 0.05 * amt; d.armL.rotation.x = Math.sin(phase) * 0.42 * amt; d.armR.rotation.x = -Math.sin(phase) * 0.42 * amt; }
function drawEyes(d, open) {
  d._eyes = d._eyes || d.head.children.filter((c) => c.isMesh && Math.abs(c.scale.x - 0.05) < 1e-3 && Math.abs(c.scale.z - 0.03) < 1e-3);
  for (const e of d._eyes) e.scale.y = Math.max(0.006, 0.066 * open);
}
// How far the eyes are open, 0 to 1. This is state: a story's poseAt opens the eyes of every doll a shot may close.
export function setEyes(d, open) { d._open = open; drawEyes(d, open); }
// Life in a held pose: a slow breath, a blink on a seeded timer and a small drift of the head. Call it for every
// visible doll after the shot has posed it. It writes the neck, the height of the tilt group and the eyelids as
// plain functions of t (seed k), so nothing accumulates and a doll may be idled whether or not the shot reset it.
export function idle(d, t, k = 0, amt = 1) {
  d.tilt.position.y = 0.014 * amt * Math.sin(t * 1.9 + k * 2.3);
  if (d.neck) d.neck.rotation.set(0.022 * amt * Math.sin(t * 0.9 + k * 3.1), 0.05 * amt * Math.sin(t * 0.62 + k * 1.7), 0);
  const per = 2.6 + 2.2 * hash(k, 7), ph = (t + hash(k, 9) * per) % per;
  drawEyes(d, (d._open ?? 1) * (ph < 0.15 ? 1 - Math.sin((ph / 0.15) * Math.PI) : 1));
}
export function reset(d) { d.tilt.rotation.set(0, 0, 0); d.squash.scale.set(1, 1, 1); d.head.rotation.set(0, 0, 0); arms(d); }
