// The shared stage for the daily reels: sky, light, ground, a few props, and small helpers for
// posing the dolls. A story builds its sets into zones and lists its shots; apply() draws one frame.
import { THREE, C, clamp, lerp, hash, lacquer, paint, metal, glowMat, turned, ball, box, cyl, group } from "./kit.js";
import { MOODS, setFace, poseTrunk, fanEars, breakTusk, raiseArms } from "./dolls.js";

export { MOODS };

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

// drift: a slow handheld sway of the camera, as a fraction of its distance to the subject (0.004 is gentle; 0 = locked
// off, the default). It is a function of the time passed to apply(), so it never accumulates.
export function makeStage({ aspect, drift = 0 }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, aspect, 0.3, 1500);
  scene.fog = new THREE.Fog(0xffffff, 50, 300);
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.castShadow = true;
  const rim = new THREE.DirectionalLight(0xffffff, 1.2);
  const rimV = new THREE.Vector3(), rimUp = new THREE.Vector3(0, 14, 0);
  scene.add(rim, rim.target);
  // a soft fill from just above the camera, so every face reads clearly
  const fill = new THREE.DirectionalLight(0xfff4e6, 0.6);
  scene.add(fill, fill.target);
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
  // Draw the frame for shot `s` at progress `u`. `look` overrides the shot's own look. `t` (seconds) drives the drift.
  function apply(s, u, look, t) {
    const L = look || s.look;
    zones.forEach((z, k) => (z.visible = Array.isArray(s.z) ? s.z.includes(k) : s.z === k));
    const e = s.ease ? s.ease(u) : u;
    camP.fromArray(pick(s.cam, e));
    camL.fromArray(pick(s.at, e));
    camera.fov = Array.isArray(s.fov) ? lerp(s.fov[0], s.fov[1], e) : s.fov || 36;
    camera.updateProjectionMatrix();
    if (drift && t !== undefined && !s.still && !s.top) {
      const k = drift * camP.distanceTo(camL);
      camP.x += k * (Math.sin(t * 0.83 + 1.3) + 0.4 * Math.sin(t * 1.9));
      camP.y += k * 0.6 * (Math.sin(t * 1.07 + 0.4) + 0.3 * Math.sin(t * 2.3 + 2));
    }
    camera.position.copy(camP);
    camera.up.set(0, 1, 0);
    if (s.roll) camera.up.set(Math.sin(s.roll), Math.cos(s.roll), 0);
    if (s.top) camera.up.set(0, 0, -1);
    camera.lookAt(camL);
    // for the lens: focus on what the shot looks at (or s.focus units), depth of field from s.dof (1 = normal)
    camera.userData.focus = s.focus || camP.distanceTo(camL);
    camera.userData.dof = s.dof === undefined ? 1 : s.dof;
    // a rim light from behind the subject, so lacquer edges catch a line of light against the set
    rimV.copy(camL).sub(camP).normalize();
    rim.position.copy(camL).addScaledVector(rimV, 30).add(rimUp);
    rim.target.position.copy(camL);
    rim.target.updateMatrixWorld();
    rim.color.set(L.key[0]);
    rim.intensity = 0.4 * L.key[1];
    fill.position.copy(camP).add(rimUp.clone().multiplyScalar(0.25));
    fill.target.position.copy(camL);
    fill.target.updateMatrixWorld();
    fill.intensity = 0.28 * L.key[1];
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
  return { scene, camera, key, hemi, rim, zone, zones, shotAt, apply };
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
  m.position.y = 0.07; // above the 0.045 top of a zone's ground box (at 0.03 to 0.04 the river vanished under it on Days 16 and 17)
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
// Motes of light in a box w wide, h high and d deep, centred on the root (its floor at y 0): dust turning in lamplight,
// pollen in a sunbeam, sparks drifting down from the sky, the light of a soul rising. Each mote drifts up (`rise`, units a
// second) or down (`fall`), sways sideways (`sway`), twinkles, and fades in at one end of its path and out at the other,
// so the box has no hard edge. tick(t, amount): amount 0..1 thins them out (0 hides them). A pure function of t.
// Additive, so they read on a dark or warm ground and vanish against a bright sky (keep them for dusk, night, interiors).
export function makeMotes({ n = 70, w = 8, h = 6, d = 6, hex = 0xffe2a0, size = 0.12, rise = 0.18, fall = 0, sway = 0.25 } = {}) {
  dotTex = dotTex || softDot();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ color: hex, size, map: dotTex, vertexColors: true, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 5;
  const v = rise - fall;
  const tick = (t, amount = 1) => {
    pts.visible = amount > 0.01;
    for (let i = 0; i < n; i++) {
      const sp = Math.abs(v) * (0.6 + 0.8 * hash(i, 11)) || 0.0001;
      const u = (((t * sp) / h + hash(i, 12)) % 1 + 1) % 1; // 0..1 along its path
      const y = v >= 0 ? u * h : (1 - u) * h;
      const ph = hash(i, 13) * 6.283;
      pos[i * 3] = (hash(i, 14) - 0.5) * w + sway * Math.sin(t * (0.5 + 0.6 * hash(i, 15)) + ph);
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = (hash(i, 16) - 0.5) * d + sway * 0.6 * Math.cos(t * (0.4 + 0.5 * hash(i, 17)) + ph);
      const k = (hash(i, 18) < amount ? 1 : 0) * Math.sin(Math.PI * u) * (0.65 + 0.35 * Math.sin(t * (2 + 3 * hash(i, 19)) + ph));
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = Math.max(0, k);
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
  tick(0, 0);
  return { root: pts, tick };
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

// The sea, from a shore line at the root's z = 0 out to the horizon towards -Z (turn the root to face it another way).
// Swells roll in to a line of foam at the water's edge. tick(t) moves it; dry(u) pulls the water's edge back from
// the shore to the horizon (0 = full sea, 1 = no water at all), so the sea can drain away; tint(deep, light, far)
// recolours it for the look of the shot (far = the colour it fades to at the horizon).
export function makeSea({ w = 900, d = 600, deep = 0x1f6fa8, light = 0x7fd0e8, far = 0xbfe2f2 } = {}) {
  const u = { uT: { value: 0 }, uDry: { value: 0 }, cA: { value: new THREE.Color(deep) }, cB: { value: new THREE.Color(light) }, cH: { value: new THREE.Color(far) }, uD: { value: d }, uW: { value: w } };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.ShaderMaterial({
      uniforms: u, fog: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float uT; uniform float uDry; uniform float uD; uniform float uW; uniform vec3 cA; uniform vec3 cB; uniform vec3 cH; varying vec2 vUv; void main(){ float m = vUv.y * uD; float x = (vUv.x - 0.5) * uW; float edge = uDry * uDry * (uD + 4.0) + 0.5 * sin(x * 0.55 + uT * 1.1) + 0.25 * sin(x * 1.7 - uT * 1.7); if (m < edge) discard; float foam = smoothstep(1.3, 0.0, m - edge) + 0.5 * smoothstep(0.5, 0.0, abs(m - edge - 2.6 - 0.8 * sin(uT * 0.9 + x * 0.2))); float sw = sin(m * 0.85 + uT * 1.5 + sin(x * 0.16 + uT * 0.4) * 1.6) * 0.5 + 0.5; float sp = pow(max(0.0, sin(x * 1.3 + uT * 1.1 + sin(m * 0.7) * 1.5) * sin(m * 2.9 - uT * 1.7 + sin(x * 0.4) * 2.0)), 5.0); float nearK = 1.0 - smoothstep(20.0, 160.0, m); vec3 c = mix(cA, cB, sw * 0.5 * nearK + 0.12) + sp * 0.22 * nearK; c = mix(c, cH, smoothstep(60.0, 420.0, m) * 0.85); c = mix(c, vec3(1.0), clamp(foam, 0.0, 1.0) * 0.85); gl_FragColor = vec4(c, 1.0); }",
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0.05, -d / 2);
  const root = group(mesh);
  return { root, mesh, tick: (t) => (u.uT.value = t), dry: (k) => (u.uDry.value = clamp(k)), tint: (a, b, h) => { u.cA.value.set(a); u.cB.value.set(b); if (h !== undefined) u.cH.value.set(h); } };
}
// A round vessel of gold with a silver lid, about 0.9 high and 1.0 across at scale 1: the pot of payasam, a pot of
// nectar, a covered dish. The lid is its own part (lift it by `lid.position.y`), and under it the vessel is full.
export function makeVessel(s = 1, { body = C.gold, lidHex = 0xdfe6ee, fill = 0xfff3d6 } = {}) {
  const root = new THREE.Group();
  root.add(turned([[0, 0], [0.22, 0], [0.26, 0.05], [0.2, 0.1], [0.42, 0.26], [0.5, 0.42], [0.46, 0.58], [0.4, 0.64], [0.43, 0.68]], metal(body, 0.32), 28));
  root.add(cyl(0.4, 0.4, 0.03, lacquer(fill), 0, 0.63, 0, 24));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 28), lacquer(C.vermilion));
  band.rotation.x = Math.PI / 2; band.position.y = 0.42;
  root.add(band);
  const lid = new THREE.Group();
  lid.add(turned([[0.45, 0], [0.4, 0.06], [0.22, 0.15], [0.07, 0.19], [0.06, 0.24], [0.1, 0.29], [0, 0.34]], metal(lidHex, 0.25), 28));
  lid.position.y = 0.67;
  root.add(lid);
  root.scale.setScalar(s);
  return { root, lid };
}
// A gold platter heaped with food (v3.2, 12 Dec 2026): a feast, an offering, a plate that empties. About 0.9 across at
// s 1; the heap's top is about y 0.32. `food` is a list of colours for the sweets (laddus, rice, fruit). `.set(u)` eats
// it: u 1 full, 0 an empty shining plate (the heap shrinks from the top, every sweet by its own small delay, so the
// plate empties like a meal and not like a light going out). `.sparkle` is a small glow to show at the moment it goes.
export function makePlatter(s = 1, { food = [0xf2a020, 0xfff6e6, 0xe8612b, 0x9a2a3a, 0xf2d060], rim = C.gold } = {}) {
  const root = new THREE.Group();
  root.add(cyl(0.46, 0.34, 0.06, metal(rim, 0.3), 0, 0.03, 0, 32));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 6, 32), metal(rim, 0.3));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; root.add(ring);
  const heap = new THREE.Group(); heap.position.y = 0.06; root.add(heap);
  const items = [];
  let k = 0;
  for (const [n, r, y] of [[9, 0.28, 0.07], [6, 0.17, 0.16], [3, 0.08, 0.24], [1, 0, 0.31]]) {
    for (let i = 0; i < n; i++, k++) {
      const a = (i / n) * Math.PI * 2 + y * 7;
      const b = ball(0.075, lacquer(food[k % food.length]), Math.cos(a) * r, y, Math.sin(a) * r);
      b.userData.y = y; heap.add(b); items.push(b);
    }
  }
  const sparkle = makeGlow(0xfff0b0, 0.9); sparkle.position.y = 0.3; sparkle.material.opacity = 0; root.add(sparkle);
  const set = (u = 1) => {
    items.forEach((b) => { const v = clamp((u - (b.userData.y / 0.32) * 0.45) / 0.55); b.visible = v > 0.02; b.scale.setScalar(0.075 * v); });
    sparkle.material.opacity = 0.45 * Math.sin(Math.PI * clamp(1 - u)) * (u < 0.98 ? 1 : 0);
  };
  set(1);
  root.scale.setScalar(s);
  return { root, heap, items, sparkle, set };
}
// A fire altar (kunda) for a sacrifice: three square steps of brick with a pale line on each, about 0.75 high and
// 3 across at scale 1. The hollow on top is at y 0.75: stand a makeFire() there.
export function makeKunda(s = 1) {
  const g = new THREE.Group();
  const brick = paint(0xa8482c), line = paint(0xf4e7d3), dark = paint(0x2a1c18);
  [[3.0, 0.25, 0], [2.3, 0.25, 0.25], [1.6, 0.25, 0.5]].forEach(([wd, h, y]) => { g.add(box(wd, h, wd, brick, 0, y + h / 2, 0), box(wd + 0.02, 0.05, wd + 0.02, line, 0, y + h - 0.03, 0)); });
  g.add(box(1.1, 0.04, 1.1, dark, 0, 0.76, 0));
  g.scale.setScalar(s);
  return g;
}

// A round stone well (v3.4, Day 14): a turned wall of dressed stone, about 0.95 high and `r` across, a ring of coping
// stones, an open cylinder of a wall (no lathe seams), a dark shaft that reads as deep from any angle (a dark lining and a black floor just under the rim hide the
// ground plane), and a wooden frame with a pulley that can be hidden (`.frame`). `.mouth` is the centre of the opening
// at the rim's height: lower things into the well from there. `.depth(u)` 0 to 1 lifts a faint glint off the water
// far below (for a thing glinting down there). The wall is an open shell, so PHYSICS treats it as scenery: keep hands
// above the rim (stand a doll 0.25 back from it and lean with bow()).
export function makeWell({ r = 1.1, h = 0.95, stone = 0x9a8f80, coping = 0xbdb3a2, frame = true } = {}) {
  const root = new THREE.Group();
  const t = 0.22, ri = r - t;
  const wallM = paint(stone, 0.9), copeM = paint(coping, 0.85), dark = new THREE.MeshBasicMaterial({ color: 0x07090c });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, h, 36, 1, true), wallM); outer.position.y = h / 2; outer.castShadow = outer.receiveShadow = true; root.add(outer);
  const top = new THREE.Mesh(new THREE.RingGeometry(ri, r, 36), wallM); top.rotation.x = -Math.PI / 2; top.position.y = h; root.add(top);
  const lining = new THREE.Mesh(new THREE.CylinderGeometry(ri - 0.005, ri - 0.005, h - 0.1, 36, 1, true), new THREE.MeshBasicMaterial({ color: 0x15130f, side: THREE.BackSide }));
  lining.position.y = (h + 0.1) / 2; root.add(lining);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(ri, 36), dark); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.12; root.add(floor);
  const glint = new THREE.Mesh(new THREE.CircleGeometry(ri * 0.55, 28), new THREE.MeshBasicMaterial({ color: 0x9fc4e8, transparent: true, opacity: 0, depthWrite: false }));
  glint.rotation.x = -Math.PI / 2; glint.position.y = 0.13; root.add(glint);
  const n = 14;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, rm = r - t / 2;
    const st = box(t + 0.08, 0.13, (2 * Math.PI * rm) / n - 0.03, copeM, Math.cos(a) * rm, h + 0.06, -Math.sin(a) * rm);
    st.rotation.y = a; root.add(st);
  }
  for (let k = 0; k < 3; k++) { // three courses of stone joints round the outside
    const y = 0.25 + 0.25 * k, j = new THREE.Mesh(new THREE.TorusGeometry(r + 0.08 * (1 - y / h) + 0.004, 0.01, 5, 48), paint(0x6a6258)); j.rotation.x = Math.PI / 2; j.position.y = y; root.add(j);
  }
  const fr = new THREE.Group(); root.add(fr);
  const wood = lacquer(C.wood);
  for (const sx of [-1, 1]) fr.add(cyl(0.07, 0.09, 1.9, wood, sx * (r + 0.12), h + 0.85, 0, 10));
  const beam = cyl(0.06, 0.06, 2 * r + 0.5, wood, 0, h + 1.75, 0, 10); beam.rotation.z = Math.PI / 2; fr.add(beam);
  const pulley = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 18), wood); pulley.position.set(0, h + 1.58, 0); fr.add(pulley);
  fr.visible = frame;
  const mouth = new THREE.Vector3(0, h + 0.12, 0);
  return { root, frame: fr, mouth, r: ri, h, depth: (u) => { glint.material.opacity = 0.5 * clamp(u, 0, 1); } };
}

// A chain of blades of grass (v3.4, Day 14: Drona's mantra-charged grass). `n` blades, each `len` long, hang one from
// the tip of the one before down the -Y axis from the root. `.set(count, sway, glow)`: how many blades are shown
// (fractions grow the last one), a small sway in radians, and how bright the charge is (0 to 1). `.end` is a group at
// the tip of the last shown blade: hang a ball or a ring on it. Every mesh is marked as floating for PHYSICS.
export function makeGrassChain({ n = 9, len = 0.42, hex = 0xb4d84e, glowHex = 0xfff0a0 } = {}) {
  const root = new THREE.Group(), blades = [], joints = [];
  const m = lacquer(hex), gm = new THREE.MeshBasicMaterial({ color: glowHex, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  let parent = root;
  for (let k = 0; k < n; k++) {
    const j = new THREE.Group(); parent.add(j); if (k) j.position.y = -len; joints.push(j);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, len, 6), m); b.position.y = -len / 2; j.add(b);
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, len, 6), gm); g.position.y = -len / 2; j.add(g);
    b.userData.floats = "a blade of grass"; blades.push([b, g]); parent = j;
  }
  const end = new THREE.Group(); root.add(end);
  const set = (count, sway = 0, glow = 0) => {
    const c = clamp(count, 0, n), full = Math.floor(c), part = c - full;
    joints.forEach((j, k) => {
      const on = k < full || (k === full && part > 0.02);
      j.visible = on; j.rotation.z = sway * Math.sin(k * 0.9 + sway * 7);
      j.scale.y = k === full ? Math.max(part, 0.02) : 1;
    });
    gm.opacity = 0.5 * clamp(glow, 0, 1);
    const last = Math.max(0, Math.ceil(c) - 1); joints[last].updateWorldMatrix(true, false);
    root.updateWorldMatrix(true, true);
    const tip = new THREE.Vector3(0, -len, 0); joints[last].localToWorld(tip); root.worldToLocal(tip);
    end.position.copy(c > 0 ? tip : new THREE.Vector3());
  };
  set(0);
  return { root, set, end, len, n };
}

// A cradle on a stand, about 1.25 high, with a swaddled baby looking out over the rim towards +Z. `rock` is the
// part that rocks (rotate it about Z), `baby` can be hidden for an empty cradle. skin and cloth are the baby's colours.
export function makeCradle(skin = C.skin, cloth = C.turmeric) {
  const root = new THREE.Group(), rock = new THREE.Group();
  rock.add(turned([[0, 0.5], [0.4, 0.5], [0.66, 0.74], [0.72, 1.0], [0.66, 1.0], [0.6, 0.78], [0.38, 0.58], [0, 0.58]], lacquer(C.wood), 22));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.05, 8, 26), metal(C.gold, 0.35));
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.0;
  const baby = new THREE.Group();
  const sw = ball(1, lacquer(cloth), 0, 0.9, -0.08); sw.scale.set(0.36, 0.26, 0.44);
  const head = new THREE.Group(); head.position.set(0, 1.24, 0.34);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.4), lacquer(C.ink)); cap.scale.setScalar(0.275); cap.rotation.x = -0.5;
  head.add(ball(0.26, lacquer(skin)), cap, ball(0.05, metal(C.gold, 0.3), 0, 0.27, 0.02), ball(0.03, lacquer(C.vermilion), 0, 0.1, 0.245));
  for (const sx of [-1, 1]) { const e = ball(1, lacquer(C.ink), sx * 0.095, 0.01, 0.236); e.scale.set(0.045, 0.014, 0.02); head.add(e); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 6, 10, Math.PI * 0.7), lacquer(C.maroon)); sm.rotation.z = Math.PI + 0.47; sm.position.set(0, -0.085, 0.245); head.add(sm);
  head.rotation.x = -0.25;
  baby.add(sw, head);
  rock.add(rim, baby);
  root.add(rock, cyl(0.2, 0.42, 0.5, lacquer(C.maroon), 0, 0.25, 0, 14), cyl(0.5, 0.52, 0.06, metal(C.gold, 0.4), 0, 0.03, 0, 18));
  return { root, rock, baby, head };
}

// A woven basket that floats, with a baby in it lying face up towards +Y and turned a little to +Z: Kunti's son in his
// armour, or any child set on the water. About 1.3 across. `baby` can be hidden, `glow` (a soft light over the child)
// is set with glow.material.opacity, `armour` is the gold breastplate (it can glow). Rock it about X and Z on water.
export function makeBasket({ skin = C.skin, cloth = C.vermilion, armour = true } = {}) {
  const root = new THREE.Group();
  const weave = lacquer(0xc99a5a), rib = lacquer(0x9a6a36);
  root.add(turned([[0, 0.02], [0.5, 0.02], [0.64, 0.14], [0.68, 0.34], [0.62, 0.36], [0.57, 0.18], [0.45, 0.1], [0, 0.1]], weave, 26));
  for (const y of [0.12, 0.22, 0.31]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.6 + 0.12 * (y - 0.12), 0.022, 6, 28), rib); r.rotation.x = Math.PI / 2; r.position.y = y; root.add(r); }
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.04, 8, 30), rib); lip.rotation.x = Math.PI / 2; lip.position.y = 0.35; root.add(lip);
  const bed = ball(1, lacquer(cloth), 0, 0.2, 0); bed.scale.set(0.5, 0.1, 0.5);
  const baby = new THREE.Group();
  const body = ball(1, lacquer(0xfff3d6), 0, 0.3, -0.08); body.scale.set(0.24, 0.13, 0.3);
  const plate = ball(1, metal(C.gold, 0.22), 0, 0.37, -0.06); plate.scale.set(0.2, 0.08, 0.2);
  plate.visible = armour;
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.26); head.rotation.x = -1.0;
  head.add(ball(0.17, lacquer(skin)));
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI * 0.42), lacquer(C.ink)); cap.scale.setScalar(0.18); cap.rotation.x = -0.6; head.add(cap);
  for (const sx of [-1, 1]) { const e = ball(1, lacquer(C.ink), sx * 0.06, 0.02, 0.155); e.scale.set(0.028, 0.012, 0.012); head.add(e, ball(0.04, metal(C.gold, 0.2), sx * 0.17, -0.03, 0.02)); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 10, Math.PI * 0.7), lacquer(C.maroon)); sm.rotation.z = Math.PI + 0.47; sm.position.set(0, -0.06, 0.158); head.add(sm);
  baby.add(body, plate, head);
  const glow = makeGlow(0xfff0b0, 1.4); glow.position.y = 0.5; glow.material.opacity = 0.35;
  root.add(bed, baby, glow);
  return { root, baby, head, armour: plate, glow };
}

// A sun disc for the back of a god's head (Surya, or any deity): a gold ring with rays round a pale disc, facing +Z.
// Hang it on a doll's head at (0, 0.05, -0.5); `rays` can be turned slowly about Z. r is the ring's radius.
export function makeHalo({ r = 0.75, n = 16, hex = C.gold, disc = 0xfff0c8 } = {}) {
  const root = new THREE.Group(), rays = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045 * r / 0.75, 8, 40), metal(hex, 0.3));
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 40), glowMat(disc));
  face.position.z = -0.02;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, long = i % 2 === 0;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.07 * r / 0.75, (long ? 0.42 : 0.26) * r / 0.75, 4), metal(hex, 0.3));
    ray.position.set(Math.cos(a) * r * (long ? 1.27 : 1.17), Math.sin(a) * r * (long ? 1.27 : 1.17), -0.01);
    ray.rotation.z = a - Math.PI / 2;
    rays.add(ray);
  }
  root.add(face, ring, rays);
  return { root, rays, ring, face };
}

// A ram: faces +Z, stands on y = 0, about 1.45 tall at the horns. A woolly white body, a dark face, two curled horns.
// `legs` swing with stepLegs(); `head` nods.
export function makeRam({ wool = 0xf4efe2, face = 0x4a3a32, horn = 0xd9c9a0 } = {}) {
  const W = lacquer(wool), F = lacquer(face), H = lacquer(horn);
  const root = new THREE.Group(), tilt = new THREE.Group();
  root.add(tilt);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.62, 6, 14), W);
  body.rotation.x = Math.PI / 2; body.position.y = 0.88; body.castShadow = true;
  tilt.add(body);
  for (let i = 0; i < 12; i++) { const a = i * 2.4, z = -0.52 + (i % 6) * 0.2; tilt.add(ball(0.2, W, 0.36 * Math.cos(a), 0.92 + 0.3 * Math.sin(a), z)); }
  const head = new THREE.Group();
  head.position.set(0, 1.12, 0.78);
  const skull = ball(1, F); skull.scale.set(0.2, 0.22, 0.3);
  head.add(skull, ball(0.2, W, 0, 0.14, -0.1), ball(0.04, lacquer(0xfff6e6), -0.13, 0.06, 0.18), ball(0.04, lacquer(0xfff6e6), 0.13, 0.06, 0.18), ball(0.022, lacquer(C.ink), -0.14, 0.06, 0.21), ball(0.022, lacquer(C.ink), 0.14, 0.06, 0.21));
  for (const sx of [-1, 1]) {
    const hn = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 18, Math.PI * 1.5), H);
    hn.position.set(sx * 0.24, 0.1, -0.08); hn.rotation.set(0, sx * 1.35, 0.6);
    hn.castShadow = true;
    head.add(hn);
  }
  tilt.add(head, ball(0.12, W, 0, 0.95, -0.82));
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const pv = new THREE.Group();
    pv.position.set(sx * 0.22, 0.62, sz * 0.4);
    pv.add(cyl(0.05, 0.06, 0.6, F, 0, -0.3, 0, 8), ball(0.07, lacquer(C.ink), 0, -0.6, 0));
    tilt.add(pv); legs.push(pv);
  }
  return { root, tilt, legs, head };
}

// A spotted deer (chital): faces +Z, stands on y = 0; about 1.9 tall at the ears, 2.6 with antlers.
// `neck` pivots at the shoulders: neck.rotation.x 0 = head up and alert, about 1.1 = grazing. `head` turns and nods.
// `legs` swing with stepLegs(); `tail` flicks (rotation.x). A doe is { antlers: false }. Spots are seeded, so every frame
// and every piece of a render draws the same coat. To lay it down, roll `root` about Z and lift it by about 0.35.
export function makeDeer({ coat = 0xb8743e, belly = 0xf6ead2, spot = 0xfff3dc, antlers = true, seed = 3 } = {}) {
  const K = lacquer(coat), Bl = lacquer(belly), S = lacquer(spot), INK = lacquer(C.ink), A = lacquer(0xf0dfb8);
  const root = new THREE.Group(), tilt = new THREE.Group();
  root.add(tilt);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.78, 6, 14), K);
  body.rotation.x = Math.PI / 2; body.position.y = 1.08; body.castShadow = true;
  const under = ball(1, Bl, 0, 0.92, 0); under.scale.set(0.24, 0.16, 0.52);
  tilt.add(body, under, ball(0.27, K, 0, 1.14, 0.42), ball(0.28, K, 0, 1.12, -0.42));
  for (let i = 0; i < 26; i++) {               // white spots in loose rows along both flanks
    const sx = i % 2 ? 1 : -1, a = 0.35 + 0.75 * hash(i, seed), z = -0.62 + 1.2 * hash(i + 40, seed);
    const sp = ball(0.042, S, sx * 0.3 * Math.cos(a), 1.08 + 0.3 * Math.sin(a), z);
    sp.scale.set(0.042 * 0.55, 0.042, 0.042);   // flattened against the flank (ball() sets the radius as the scale)
    tilt.add(sp);
  }
  const neck = new THREE.Group();
  neck.position.set(0, 1.22, 0.56);
  const nk = cyl(0.1, 0.15, 0.62, K, 0, 0.27, 0.1, 10); nk.rotation.x = 0.38;
  const throat = cyl(0.06, 0.1, 0.5, Bl, 0, 0.22, 0.18, 8); throat.rotation.x = 0.38;
  const head = new THREE.Group();
  head.position.set(0, 0.58, 0.24);
  const skull = ball(1, K); skull.scale.set(0.14, 0.15, 0.2);
  const snout = ball(1, K, 0, -0.06, 0.2); snout.scale.set(0.09, 0.09, 0.16);
  const nose = ball(0.05, INK, 0, -0.06, 0.35);
  const chin = ball(1, Bl, 0, -0.12, 0.14); chin.scale.set(0.08, 0.05, 0.12);
  head.add(skull, snout, nose, chin);
  for (const sx of [-1, 1]) {
    head.add(ball(0.04, INK, sx * 0.12, 0.04, 0.09), ball(0.014, lacquer(0xffffff), sx * 0.135, 0.055, 0.115));
    const ear = ball(1, K, sx * 0.17, 0.15, -0.06); ear.scale.set(0.12, 0.05, 0.07); ear.rotation.z = sx * 0.5;
    const inner = ball(1, Bl, sx * 0.175, 0.15, -0.05); inner.scale.set(0.08, 0.03, 0.045); inner.rotation.z = sx * 0.5;
    head.add(ear, inner);
    if (antlers) {                               // a beam that sweeps up and back, a brow tine forward, one tine up
      const beam = new THREE.Group(); beam.position.set(sx * 0.07, 0.15, -0.02); beam.rotation.set(-0.35, 0, -sx * 0.32);
      const b1 = cyl(0.022, 0.034, 0.62, A, 0, 0.31, 0, 7);
      const brow = cyl(0.016, 0.024, 0.26, A, 0, 0.1, 0.1, 6); brow.rotation.x = 1.05;
      const top = cyl(0.012, 0.02, 0.24, A, 0, 0.62, 0.06, 6); top.rotation.x = 0.55;
      const fork = cyl(0.012, 0.02, 0.22, A, 0, 0.58, -0.06, 6); fork.rotation.x = -0.5;
      beam.add(b1, brow, top, fork, ball(0.03, A, 0, 0.0, 0));
      head.add(beam);
    }
  }
  neck.add(nk, throat, head);
  const tail = new THREE.Group(); tail.position.set(0, 1.2, -0.72);
  const tl = cyl(0.03, 0.055, 0.24, K, 0, -0.1, -0.03, 8); tl.rotation.x = -0.35;
  const tw = cyl(0.025, 0.045, 0.2, Bl, 0, -0.1, -0.06, 8); tw.rotation.x = -0.35;
  tail.add(tl, tw);
  tilt.add(neck, tail);
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const pv = new THREE.Group();
    pv.position.set(sx * 0.17, 0.98, sz * 0.5);
    const up = cyl(0.045, 0.07, 0.5, K, 0, -0.25, 0, 8);
    const low = cyl(0.025, 0.035, 0.45, Bl, 0, -0.72, sz > 0 ? 0.02 : -0.03, 7);
    pv.add(up, low, ball(0.04, INK, 0, -0.96, 0));
    tilt.add(pv); legs.push(pv);
  }
  return { root, tilt, legs, neck, head, tail };
}

// Garuda, the great bird that carries Vishnu: faces +Z, wings 5.6 across at scale 1, a rider stands at y 0.62.
// flap(a) lifts both wings by a radians (0 = level); a slow sine of 0.3 reads as gliding.
export function makeGaruda({ body = C.gold, wing = C.vermilion } = {}) {
  const root = new THREE.Group(), G = lacquer(body), W = lacquer(wing);
  const trunk = ball(1, G, 0, 0, 0); trunk.scale.set(0.8, 0.62, 1.45);
  const head = new THREE.Group();
  head.position.set(0, 0.5, 1.45);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 10), lacquer(0xfff1cf));
  beak.rotation.x = Math.PI / 2 + 0.35; beak.position.set(0, -0.06, 0.52);
  head.add(ball(0.42, G), beak, ball(0.07, lacquer(C.ink), -0.2, 0.1, 0.34), ball(0.07, lacquer(C.ink), 0.2, 0.1, 0.34), ball(0.16, W, 0, 0.42, -0.05));
  const tail = ball(1, W, 0, 0.05, -1.6); tail.scale.set(0.7, 0.1, 0.8);
  const wings = [-1, 1].map((sx) => {
    const pv = new THREE.Group();
    pv.position.set(sx * 0.6, 0.15, 0.1);
    const a = ball(1, W, sx * 1.25, 0, 0); a.scale.set(1.3, 0.1, 0.85);
    const b = ball(1, G, sx * 2.2, 0, -0.15); b.scale.set(0.75, 0.08, 0.6);
    pv.add(a, b); pv.userData.side = sx;
    root.add(pv);
    return pv;
  });
  root.add(trunk, head, tail);
  const flap = (a) => wings.forEach((w) => (w.rotation.z = w.userData.side * a));
  return { root, head, wings, flap };
}

// A peacock, Kartikeya's mount: faces +Z, stands on y = 0, back at y 1.25 and crest at about 2.2 at s = 1. Blue body
// and neck, folded tan wings, a crest of five tipped plumes, and a train of `n` feathers with gold-ringed eyes.
// fan(u): 0 = the train trails behind, low; 1 = raised into a half-wheel behind the body, eyes towards +Z.
// step(phase, amt) walks the legs and bobs the neck; `seat` is the rider's y (a doll placed at y = seat - 0.75 * its
// scale sits astride, skirt sunk into the back). `neck` and `head` can be turned.
export function makePeacock({ s = 1, body = 0x1d5fb4, neckHex = 0x1f73d0, train = 0x2a8a4a, n = 17 } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group();
  rig.scale.setScalar(s); root.add(rig);
  const B = lacquer(body), N = lacquer(neckHex), T = lacquer(train), W = lacquer(0xb07a3a), leg = lacquer(0xb8a080);
  const trunk = ball(1, B, 0, 0.88, 0); trunk.scale.set(0.42, 0.37, 0.66);
  const breast = ball(1, N, 0, 0.98, 0.42); breast.scale.set(0.3, 0.32, 0.3);
  for (const sx of [-1, 1]) { const w = ball(1, W, sx * 0.33, 0.95, -0.12); w.scale.set(0.12, 0.26, 0.5); w.rotation.x = 0.2; rig.add(w); }
  const legs = [-1, 1].map((sx) => {
    const g = new THREE.Group(); g.position.set(sx * 0.14, 0.62, 0.02);
    g.add(cyl(0.035, 0.03, 0.6, leg, 0, -0.3, 0, 8), box(0.16, 0.03, 0.2, leg, 0, -0.6, 0.05));
    rig.add(g); return g;
  });
  const neck = new THREE.Group(); neck.position.set(0, 1.08, 0.5);
  const col = cyl(0.075, 0.12, 0.72, N, 0, 0.36, 0, 12); col.rotation.x = 0.28; neck.add(col);
  const head = new THREE.Group(); head.position.set(0, 0.74, 0.2);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.17, 8), lacquer(0xd9c9a0)); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.02, 0.17);
  head.add(ball(0.12, N), beak);
  for (const sx of [-1, 1]) { const p = ball(1, lacquer(0xfdfaf2), sx * 0.075, 0.02, 0.06); p.scale.set(0.02, 0.035, 0.05); head.add(p, ball(0.022, lacquer(C.ink), sx * 0.085, 0.03, 0.07)); }
  for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.22; const st = cyl(0.008, 0.008, 0.22, N, Math.sin(a) * 0.11, 0.2, -0.02, 5); st.rotation.z = -a; head.add(st, ball(0.03, lacquer(0x2ec0d0), Math.sin(a) * 0.22, 0.31, -0.02)); }
  neck.add(head);
  const fanG = new THREE.Group(); fanG.position.set(0, 0.92, -0.5);
  const ring = metal(C.gold, 0.35), mid = lacquer(0x1a8a9a), core = lacquer(0x1a2a7a);
  const feathers = [];
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(), L = 1.55 + 0.25 * Math.cos(((i / (n - 1)) - 0.5) * Math.PI);
    const vane = ball(1, T, 0, L * 0.5, 0); vane.scale.set(0.1, L * 0.5, 0.03);
    const eye = new THREE.Group(); eye.position.set(0, L * 0.93, 0.03);
    const e1 = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), ring), e2 = new THREE.Mesh(new THREE.CircleGeometry(0.09, 18), mid), e3 = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), core);
    e2.position.z = 0.004; e3.position.z = 0.008; eye.add(e1, e2, e3);
    f.add(vane, eye); f.userData.a = ((i / (n - 1)) - 0.5) * 2.6;
    fanG.add(f); feathers.push(f);
  }
  rig.add(trunk, breast, neck, fanG);
  const fan = (u) => feathers.forEach((f) => { f.rotation.set(lerp(-Math.PI / 2 - 0.22, -0.3, u), 0, -f.userData.a * lerp(0.1, 1, u)); });
  const step = (phase, amt = 1) => {
    legs[0].rotation.x = Math.sin(phase) * 0.5 * amt; legs[1].rotation.x = -Math.sin(phase) * 0.5 * amt;
    neck.rotation.x = 0.12 * Math.sin(phase * 2) * amt; rig.position.y = 0.03 * Math.abs(Math.sin(phase)) * amt;
  };
  const rest = () => { legs.forEach((l) => l.rotation.set(0, 0, 0)); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); rig.position.set(0, 0, 0); fan(0); };
  fan(0);
  return { root, rig, neck, head, legs, feathers, fan, step, rest, seat: 1.25 * s };
}

// Kartikeya's vel: a tall spear with a broad leaf-shaped gold blade, grip at the origin along +Y (about 2.3 long at
// s = 1). In a hand at position (0, -0.66, 0.06) with rotation.x = PI / 2 it stands upright when the arm is forward.
export function makeVel(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.03, 0.03, 2.0 * s, lacquer(C.maroon), 0, 0.4 * s, 0, 8), cyl(0.05, 0.05, 0.08 * s, metal(C.gold, 0.3), 0, 1.38 * s, 0, 10));
  const blade = ball(1, metal(C.gold, 0.28), 0, 1.66 * s, 0); blade.scale.set(0.15 * s, 0.32 * s, 0.035 * s);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.22 * s, 4), metal(C.gold, 0.28)); tip.position.y = 2.02 * s; tip.scale.z = 0.4;
  g.add(blade, tip);
  return g;
}

// ---- posing the dolls -------------------------------------------------------------------
export function place(d, x, z, yaw = 0, y = 0) { d.root.position.set(x, y, z); d.root.rotation.y = yaw; }
export function face(d, x, z) { d.root.rotation.y = Math.atan2(x - d.root.position.x, z - d.root.position.z); }
// v3.7 (Day 17): turn a doll part of the way towards a point, so its face stays towards the lens (+Z). k 1 is face();
// k 0.45 leaves a doll talking to someone beside it in three-quarter view instead of profile. Two dolls face to face
// were nearly always filmed in profile or from behind (Day 17's first Mahabharata storyboard showed Ekalavya's back
// in seven of twenty frames); call it after place() and keep any gaze() at the other doll at 0.3 or less.
export function turnTo(d, x, z, k = 0.45) { d.root.rotation.y = Math.atan2(x - d.root.position.x, z - d.root.position.z) * k; }
// Arm angles: fwd swings the arm forward and up (1.5 = level, 2.9 = straight up), out lifts it sideways.
export function arms(d, lFwd = 0, lOut = 0, rFwd = lFwd, rOut = lOut) { d.armL.rotation.set(-lFwd, 0, 0.22 + lOut); d.armR.rotation.set(-rFwd, 0, -0.22 - rOut); }
export function pray(d, u = 1) { d.armL.rotation.set(-1.25 * u, 0, 0.22 - 0.62 * u); d.armR.rotation.set(-1.25 * u, 0, -0.22 + 0.62 * u); }
export function bow(d, u) { d.tilt.rotation.x = 0.55 * u; }
export function walk(d, phase, amt = 1) { d.tilt.rotation.z = Math.sin(phase) * 0.06 * amt; d.root.position.y += Math.abs(Math.sin(phase)) * 0.05 * amt; d.armL.rotation.x = Math.sin(phase) * 0.42 * amt; d.armR.rotation.x = -Math.sin(phase) * 0.42 * amt; }
// Turn the head, not the body, towards a point in the world, so a doll looks at whoever is speaking, at what it is
// handed, at the sky. Yaw stops at about 60 degrees and pitch at 26, so a doll asked to look behind itself looks
// over its shoulder. k 0..1 blends in from the rest pose. Call it after place() and after bow().
export function gaze(d, x, y, z, k = 1) {
  const p = d.root.position, s = d.scale || 1;
  const dx = x - p.x, dz = z - p.z, dy = y - (p.y + 1.98 * s);
  let yaw = Math.atan2(dx, dz) - d.root.rotation.y;
  yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  d.head.rotation.y = clamp(yaw, -1.05, 1.05) * k;
  d.head.rotation.x = clamp(-Math.atan2(dy, Math.hypot(dx, dz)) - d.tilt.rotation.x, -0.45, 0.45) * k;
}
// A walk with weight: the body leans into the step and sways, the arms swing against each other, and the head stays
// level over the leaning body. amt 0..1 fades it out as the doll comes to rest. Use it where walk() looks stiff.
export function stride(d, phase, amt = 1, lean = 0.1) {
  d.tilt.rotation.x = lean * amt;
  d.tilt.rotation.z = Math.sin(phase) * 0.055 * amt;
  d.root.position.y += Math.abs(Math.sin(phase)) * 0.06 * amt;
  d.armL.rotation.x = Math.sin(phase) * 0.55 * amt;
  d.armR.rotation.x = -Math.sin(phase) * 0.55 * amt;
  d.head.rotation.x = -lean * 0.7 * amt;
  d.head.rotation.z = -Math.sin(phase) * 0.03 * amt;
}
function drawEyes(d, open) {
  d._eyes = d._eyes || d.head.children.filter((c) => c.isMesh && Math.abs(c.scale.x - 0.05) < 1e-3 && Math.abs(c.scale.z - 0.03) < 1e-3);
  for (const e of d._eyes) e.scale.y = Math.max(0.006, 0.066 * open * (d._wide ?? 1));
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
  // an elephant's head is never still: the trunk sways from the pose the shot gave it, the ears fan now and then
  if (d.trunk) {
    const p = d.trunkPose || {};
    poseTrunk(d, p.lift || 0, p.curl ?? 0.5, p.side ?? 1, amt * (Math.sin(t * 1.25 + k) + 0.35 * Math.sin(t * 2.9 + 2 * k)));
    // gravity: a trunk at rest hangs. When the head looks down, the root turns forward by the same angle, so the trunk
    // keeps hanging in front of the belly instead of swinging back into it (owner, 10 Dec 2026). A lifted trunk is
    // held by muscle and keeps the pose the shot gave it.
    const pitch = (d.head ? d.head.rotation.x : 0) + (d.neck ? d.neck.rotation.x : 0);
    const hold = Math.max(0, 1 - (p.lift || 0) / 0.3);
    if (pitch > 0) d.trunk[0].rotation.x -= pitch * hold;
  }
  if (d.ears) { const e = d.earPose || 0, f = amt * 0.16 * Math.max(0, Math.sin(t * 2.2 + k * 1.3)) ** 3; for (const h of d.ears) h.rotation.set(0, -h.userData.side * (0.28 - 0.5 * e - f), 0); }
}
// The face a doll wears: a mood from MOODS by name ("joy", "calm", "stern", "anger", "grief", "fear", "wonder",
// "laugh") or an object of the same numbers. k 0..1 blends towards it from the doll's own face, or from the mood
// named in `from`, so a face can change inside a shot: express(d, "anger", ramp(t, 3, 3.6)). reset() puts the doll's
// own face back, so a mood lasts for the shots that ask for it and nothing carries over. Call it after reset().
export function express(d, mood, k = 1, from) {
  if (!d.face) return;
  const a = (typeof from === "string" ? MOODS[from] : from) || d.face.base, b = typeof mood === "string" ? MOODS[mood] : mood;
  if (!b) throw new Error("express: there is no mood called " + mood);
  if (k <= 0) return setFace(d, a);
  if (k >= 1) return setFace(d, b);
  const m = (key) => lerp(a[key], b[key], k);
  // brows that are appearing or leaving keep the slope and height of the face that has them
  const tilt = a.brow < 0.02 ? b.tilt : b.brow < 0.02 ? a.tilt : m("tilt"), lift = a.brow < 0.02 ? b.lift : b.brow < 0.02 ? a.lift : m("lift");
  const round = a.open < 0.02 ? b.round : b.open < 0.02 ? a.round : m("round");
  setFace(d, { curve: m("curve"), width: m("width"), open: m("open"), round, brow: m("brow"), tilt, lift, eyes: m("eyes"), set: lerp(a.set || 0, b.set || 0, k) });
}
export function reset(d) { d.tilt.rotation.set(0, 0, 0); d.tilt.position.set(0, 0, 0); if (d.neck) d.neck.rotation.set(0, 0, 0); d.squash.scale.set(1, 1, 1); d.head.rotation.set(0, 0, 0); arms(d); if (d.face && d.face.now !== d.face.base) setFace(d, d.face.base); if (d.trunk) { poseTrunk(d); fanEars(d, 0); breakTusk(d, false); } if (d.armL2) raiseArms(d, 1); if (d.extraReset) d.extraReset(); }
// Ganesha's trunk, ears and tusk (made in dolls.js), here too so a story imports its posing from one place.
export { poseTrunk, fanEars, breakTusk };

// An elephant (Gajendra, Airavata, a royal mount): faces +Z, stands on y = 0, about 3.1 tall at the crown of the head
// at s = 1, 4 long. Grey lacquer, a domed head with two brow bosses, wide ears hinged at the head, two short ivory tusks
// at the sides of the trunk's root pointing down and forward, and a trunk of ten turned segments that hangs straight
// down in front of the face and curls a little at the tip. As in temple images, the trunk never touches the body.
//   lift(u, curl): u 0 hangs, 1 raises the trunk high in front of the forehead, tip curled back (a cry, an offering).
//   ears(u): 0 at rest against the head, 1 spread wide.   step(phase, amt): walks the legs (stepLegs works too).
//   tip: a group at the end of the trunk to hold a lotus (it carries the tip's turn).  rest() puts all of it back.
export function makeElephant({ s = 1, hex = 0x8a8f9a, inner = 0xe8a0a0, tusk = 0xfbf3e2, cloth = null, trim = C.gold } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group();
  rig.scale.setScalar(s); root.add(rig);
  const G = lacquer(hex), P = lacquer(inner), IV = lacquer(tusk), INK = lacquer(C.ink), NAIL = lacquer(0xe9e2d0);
  const tilt = new THREE.Group(); rig.add(tilt);
  const body = ball(1, G, 0, 1.95, -0.1); body.scale.set(0.95, 0.88, 1.38);
  const rump = ball(0.78, G, 0, 1.9, -0.95);
  const chest = ball(0.8, G, 0, 1.95, 0.75);
  tilt.add(body, rump, chest);
  if (cloth != null) {                 // a caparison over the back, gold-edged
    const c = ball(1, lacquer(cloth), 0, 2.25, -0.1); c.scale.set(0.98, 0.62, 0.9);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 6, 36), metal(trim, 0.35)); edge.rotation.x = Math.PI / 2; edge.position.set(0, 2.0, -0.1); edge.scale.set(1.04, 1.5, 1);
    tilt.add(c, edge);
  }
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const pv = new THREE.Group(); pv.position.set(sx * 0.52, 1.5, sz * 0.78);
    pv.add(cyl(0.3, 0.27, 1.5, G, 0, -0.75, 0, 18), cyl(0.3, 0.3, 0.06, NAIL, 0, -1.47, 0.02, 18));
    for (const nx of [-0.13, 0, 0.13]) pv.add(ball(0.06, NAIL, nx, -1.42, 0.25));
    tilt.add(pv); legs.push(pv);
  }
  const tail = new THREE.Group(); tail.position.set(0, 2.1, -1.55);
  const tl = cyl(0.03, 0.05, 0.9, G, 0, -0.45, -0.05, 8); tl.rotation.x = -0.12;
  tail.add(tl, ball(0.07, INK, 0, -0.92, -0.1)); tilt.add(tail);
  // the head
  const head = new THREE.Group(); head.position.set(0, 2.45, 1.45); tilt.add(head);
  const skull = ball(1, G, 0, 0.1, 0); skull.scale.set(0.62, 0.66, 0.56);
  const bossL = ball(0.3, G, -0.22, 0.52, 0.18), bossR = ball(0.3, G, 0.22, 0.52, 0.18);
  const face = ball(1, G, 0, -0.08, 0.32); face.scale.set(0.42, 0.5, 0.36);
  head.add(skull, bossL, bossR, face);
  for (const sx of [-1, 1]) head.add(ball(0.055, INK, sx * 0.3, 0.12, 0.5), ball(0.018, lacquer(0xffffff), sx * 0.31, 0.14, 0.545));
  const ears = [-1, 1].map((sx) => {
    const h = new THREE.Group(); h.position.set(sx * 0.5, 0.15, -0.05);
    const e = ball(1, G, sx * 0.42, -0.1, 0); e.scale.set(0.5, 0.62, 0.06);
    const ei = ball(1, P, sx * 0.42, -0.1, 0.035); ei.scale.set(0.38, 0.5, 0.03);
    h.add(e, ei); h.userData.side = sx; head.add(h); return h;
  });
  for (const sx of [-1, 1]) {           // short tusks beside the trunk's root, down and a little forward
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.55, 12), IV);
    t.position.set(sx * 0.2, -0.48, 0.5); t.rotation.set(Math.PI - 0.55, 0, sx * 0.18); head.add(t);
  }
  // the trunk
  const N = 10, L = 0.2, trunk = [];
  const rad = (k) => 0.2 - 0.13 * Math.pow(k / N, 0.9);
  let parent = head;
  for (let i = 0; i < N; i++) {
    const j = new THREE.Group();
    j.position.set(0, i === 0 ? -0.32 : -L, i === 0 ? 0.52 : 0);
    j.add(ball(rad(i), G), cyl(rad(i), rad(i + 1), L, G, 0, -L / 2, 0, 16));
    parent.add(j); trunk.push(j); parent = j;
  }
  const tip = new THREE.Group(); tip.position.y = -L; parent.add(tip);
  tip.add(ball(rad(N) * 1.1, G));
  const api = { root, rig, tilt, head, ears, trunk, tip, legs, tail, s };
  api.lift = (u = 0, curl = 0.5) => trunk.forEach((j, i) => {
    // rest: hangs down, the root a little forward, the last segments curling forward. Raised: the bend is spread over
    // the chain so the trunk climbs in front of the forehead and the tip turns back over it, clear of the face.
    // (the bend sits at the root: spread evenly over the chain it rolled the trunk into a tight loop at the mouth)
    const restX = i === 0 ? -0.18 : i >= N - 3 ? -0.14 * (0.5 + curl) : 0;
    const upX = i === 0 ? -2.2 : i < N - 3 ? -0.1 : -0.12 - 0.22 * curl;
    j.rotation.set(lerp(restX, upX, u), 0, 0);
  });
  api.ears = (u = 0) => ears.forEach((h) => h.rotation.set(0, -h.userData.side * (0.35 - 0.75 * u), 0));
  api.earHinges = ears;
  api.step = (phase, amt = 0.4) => { legs.forEach((l, i) => (l.rotation.x = Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI)) * amt * 0.5)); tilt.rotation.z = Math.sin(phase) * 0.03 * amt; };
  api.rest = () => { api.lift(0); api.ears(0); legs.forEach((l) => l.rotation.set(0, 0, 0)); tilt.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); tail.rotation.set(0, 0, 0); };
  api.sway = (t, k = 0) => { tail.rotation.z = 0.25 * Math.sin(t * 1.7 + k); head.rotation.z = 0.03 * Math.sin(t * 0.9 + k); };
  api.rest();
  return api;
}

// A crocodile: faces +Z, lies on y = 0, about 4.4 long and 0.75 high at s = 1. Dark olive back with rows of raised
// scutes, a pale belly, a long snout whose lower jaw hinges open, bumps for the eyes, a tail of five segments.
//   open(u): 0 shut, 1 wide.  swish(t, amt): the tail sways.  The jaw's hinge is `jaw` (rotate about X).
export function makeCrocodile({ s = 1, hex = 0x3d4a2c, belly = 0x9a9a6a, eye = 0xf2c84a } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group();
  rig.scale.setScalar(s); root.add(rig);
  const K = lacquer(hex), Bl = lacquer(belly), Sc = lacquer(0x2c3820), IV = lacquer(0xf4ecd8), INK = lacquer(C.ink);
  const body = ball(1, K, 0, 0.36, 0); body.scale.set(0.58, 0.3, 1.15);
  const under = ball(1, Bl, 0, 0.26, 0); under.scale.set(0.5, 0.2, 1.05);
  rig.add(body, under);
  for (let i = 0; i < 7; i++) for (const sx of [-1, 1]) {
    const sc = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), Sc);
    sc.position.set(sx * 0.16, 0.64 - 0.02 * Math.abs(i - 3), -0.8 + i * 0.26); rig.add(sc);
  }
  const legs = [];
  for (const [sx, sz] of [[-1, 0.62], [1, 0.62], [-1, -0.6], [1, -0.6]]) {
    const pv = new THREE.Group(); pv.position.set(sx * 0.5, 0.3, sz);
    const up = cyl(0.08, 0.1, 0.42, K, sx * 0.18, -0.08, 0, 8); up.rotation.z = sx * 1.1;
    const ft = ball(1, K, sx * 0.4, -0.22, 0.06); ft.scale.set(0.12, 0.05, 0.14);
    pv.add(up, ft); rig.add(pv); legs.push(pv);
  }
  const head = new THREE.Group(); head.position.set(0, 0.4, 1.05); rig.add(head);
  // a long, low, narrow snout (the first one was short and round and read as a frog's head)
  const skull = ball(1, K, 0, 0.0, 0.05); skull.scale.set(0.27, 0.14, 0.3);
  const snout = turned([[0.0, 0.0], [0.15, 0.02], [0.14, 0.4], [0.11, 0.8], [0.09, 0.98], [0.0, 1.02]], K, 20);
  snout.rotation.x = Math.PI / 2; snout.scale.set(1, 1, 0.55); snout.position.set(0, -0.01, 0.12);
  const nose = ball(1, K, 0, 0.04, 1.1); nose.scale.set(0.1, 0.06, 0.08);
  head.add(skull, snout, nose);
  for (const sx of [-1, 1]) {
    head.add(ball(0.06, K, sx * 0.12, 0.12, 0.08), ball(0.035, lacquer(eye), sx * 0.12, 0.15, 0.11), ball(0.017, INK, sx * 0.12, 0.162, 0.138));
    for (let k = 0; k < 6; k++) { const th = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.05, 6), IV); th.position.set(sx * (0.13 - k * 0.012), -0.065, 0.3 + k * 0.14); th.rotation.x = Math.PI; head.add(th); }
  }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.07, 0.08); head.add(jaw);
  const lower = ball(1, Bl, 0, -0.03, 0.55); lower.scale.set(0.12, 0.045, 0.58);
  jaw.add(lower);
  const tail = [];
  let parent = rig;
  for (let i = 0; i < 5; i++) {
    const j = new THREE.Group(); j.position.set(0, i === 0 ? 0.36 : 0, i === 0 ? -1.0 : -0.42);
    const r = 0.26 - i * 0.045;
    const seg = ball(1, K, 0, 0, -0.21); seg.scale.set(r, r * 0.75, 0.3);
    j.add(seg);
    const sc = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), Sc); sc.position.set(0, r * 0.75, -0.21); j.add(sc);
    parent.add(j); tail.push(j); parent = j;
  }
  const api = { root, rig, head, jaw, tail, legs, s };
  api.open = (u = 0) => (jaw.rotation.x = 0.55 * u);
  api.swish = (t, amt = 1) => tail.forEach((j, i) => (j.rotation.y = 0.18 * amt * Math.sin(t * 2.2 - i * 0.7)));
  api.rest = () => { api.open(0); tail.forEach((j) => j.rotation.set(0, 0, 0)); head.rotation.set(0, 0, 0); };
  api.rest();
  return api;
}

// A discus (the Sudarshana chakra of Vishnu, the discs among the celestial weapons): a gold ring with a toothed rim,
// twelve spokes and a hub, facing +Z, radius r. spin(t, speed) turns it about its own axis; `glow` is the light behind.
// It floats: mark it (userData.floats) in a story so the PHYSICS check keeps it out of every doll.
export function makeChakra(r = 0.5, { hex = C.gold, flame = 0xffd27a, teeth = 16, glow = true } = {}) {
  const root = new THREE.Group(), wheel = new THREE.Group(); root.add(wheel);
  const M = metal(hex, 0.3);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.09, 8, 48), M);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(r * 0.45, r * 0.05, 6, 32), M);
  wheel.add(ring, inner, cyl(r * 0.16, r * 0.16, r * 0.12, M, 0, 0, 0, 20));
  wheel.children[2].rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, sp = cyl(r * 0.03, r * 0.03, r * 0.9, M, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0, 6);
    sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
  }
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, th = new THREE.Mesh(new THREE.ConeGeometry(r * 0.08, r * 0.22, 4), M);
    th.position.set(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, 0); th.rotation.z = a - Math.PI / 2; wheel.add(th);
  }
  let g = null;
  if (glow) { g = makeGlow(flame, r * 4.2); g.material.opacity = 0.35; g.position.z = -0.05; root.add(g); }
  return { root, wheel, glow: g, spin: (t, speed = 2) => (wheel.rotation.z = -t * speed) };
}

// A serpent (v3.3, 14 Dec 2026): the Nagas of the river's depths. A chain of tapering lacquer beads with a cobra's head,
// faces +Z, about 3.2 long at s 1. Every frame is set from time: set(t, swim, rise, coil). swim 0 to 1 sends a wave down
// the body; rise 0 to 1 lifts the front third into an upright column with the hood spread above it (a cobra standing);
// coil 0 to 1 winds the body into a flat spiral round the root. rest() rears it, hood spread. `.head`, `.segs` the beads.
// Mark its meshes userData.floats in a story so the PHYSICS check keeps it out of every doll.
export function makeSerpent({ s = 1, hex = 0x2f6a4a, belly = 0xe6d8a0, hood = true, eye = 0xf2c84a } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(s); root.add(rig);
  const K = lacquer(hex), Bl = lacquer(belly), INKm = lacquer(C.ink);
  // thirty close-set beads, so the body reads as one smooth length and not as a string of beads
  const N = 30, GAP = 0.11, COL = 11, segs = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1), r = 0.135 * (1 - 0.8 * u) + 0.025 + 0.02 * Math.sin(Math.min(1, u * 4) * Math.PI); const b = ball(r, K); rig.add(b); segs.push(b); }
  const head = new THREE.Group(); rig.add(head);
  const skull = ball(1, K, 0, 0, 0.04); skull.scale.set(0.12, 0.075, 0.19);
  const snout = ball(1, K, 0, -0.01, 0.2); snout.scale.set(0.075, 0.05, 0.1);
  head.add(skull, snout);
  for (const sx of [-1, 1]) head.add(ball(0.03, lacquer(eye), sx * 0.085, 0.035, 0.1), ball(0.014, INKm, sx * 0.1, 0.04, 0.11));
  // the hood spreads only when the cobra rears (rise); a serpent gliding flat has a narrow neck
  const hoodG = new THREE.Group(); hoodG.position.set(0, -0.06, -0.08); head.add(hoodG);
  if (hood) {
    const h = ball(1, K, 0, 0, 0); h.scale.set(0.3, 0.34, 0.055);
    const hb = ball(1, Bl, 0, -0.02, 0.035); hb.scale.set(0.2, 0.25, 0.035);
    hoodG.add(h, hb);
  }
  const api = { root, rig, head, segs, s };
  const flat = (i) => [0, 0.15, -i * GAP];
  const column = (i) => (i < COL ? [0, 0.15 + (COL - i) * GAP, -COL * GAP + 0.02 * (COL - i)] : flat(i));
  const spiral = (i) => { const a = i * 0.36, r = 0.22 + i * 0.034; return [Math.cos(a) * r, 0.15 + (N - i) * 0.004, Math.sin(a) * r]; };
  api.set = (t = 0, swim = 0, rise = 0, coil = 0) => {
    for (let i = 0; i < N; i++) {
      const f = flat(i), c = column(i), sp = spiral(i);
      const lift = i < COL ? rise : 0;
      let x = lerp(lerp(f[0], c[0], lift), sp[0], coil), y = lerp(lerp(f[1], c[1], lift), sp[1], coil), z = lerp(lerp(f[2], c[2], lift), sp[2], coil);
      x += swim * (1 - lift) * (1 - coil) * 0.26 * Math.sin(i * 0.4 - t * 4.2) * Math.min(1, 0.3 + i / 14);
      segs[i].position.set(x, y, z);
    }
    const p0 = segs[0].position, up = rise * (1 - coil);
    head.position.set(p0.x, p0.y + 0.05 + 0.06 * up, p0.z + lerp(0.12, 0.06, up));
    head.rotation.set(-0.1 * up, swim * (1 - coil) * 0.3 * Math.sin(-t * 4.2), 0);
    hoodG.visible = up > 0.35; hoodG.scale.set(lerp(0.4, 1, up), lerp(0.7, 1, up), 1);
  };
  api.rest = () => api.set(0, 0, 0.85, 0); // at rest a cobra rears, hood spread, as in temple images (and the character sheet)
  api.rest();
  return api;
}

// A Naga's hood (v3.3, 14 Dec 2026): five cobra heads fanned in an arc above and behind a doll's head, hoods spread, the
// pale underside of each hood facing forward: the canopy of a Naga king (Aryaka, Vasuki). Hang `.root` on `d.head` at
// (0, 0.2, -0.32). n heads (odd), hex the scales, belly the hood's face.
export function makeHood({ n = 5, hex = 0x2f6a4a, belly = 0xe6d8a0, eye = 0xf2c84a } = {}) {
  const root = new THREE.Group();
  const K = lacquer(hex), Bl = lacquer(belly), INKm = lacquer(C.ink);
  const neckGeo = new THREE.CylinderGeometry(0.06, 0.09, 0.7, 12);
  for (let k = 0; k < n; k++) {
    const a = (k - (n - 1) / 2) * 0.42;
    const g = new THREE.Group();
    const neck = new THREE.Mesh(neckGeo, K); neck.position.y = 0.3;
    const hood = ball(1, K, 0, 0.72, 0); hood.scale.set(0.2, 0.26, 0.05);
    const face = ball(1, Bl, 0, 0.7, 0.03); face.scale.set(0.13, 0.19, 0.03);
    const skull = ball(1, K, 0, 0.94, 0.08); skull.scale.set(0.085, 0.06, 0.13);
    g.add(neck, hood, face, skull);
    for (const sx of [-1, 1]) g.add(ball(0.022, lacquer(eye), sx * 0.05, 0.97, 0.16), ball(0.011, INKm, sx * 0.052, 0.975, 0.18));
    g.rotation.z = -a; g.position.set(Math.sin(a) * 0.1, 0, Math.abs(a) * -0.08);
    root.add(g);
  }
  return { root };
}

// v3.5 (Day 15): a deity shown as light, not as a doll (iconography.md: a god the engine cannot build faithfully is
// light or symbol). A solid core (a glow alone vanishes on a bright sky): a long robe, shoulders, a head, a gold sash
// and a tall crown, in a translucent emissive material of its own; a soft aura behind; optionally a ring of rays
// (`halo`) and a mane of flame (`mane`: tongues of gold-orange fire round the head, for Narasimha). About 2.8 tall at
// s 1, standing on y = 0, facing +Z. Every mesh is marked floating, so PHYSICS keeps it out of every doll.
// set(u, t): u 0..1 brings it in (opacity), t turns the rays and lets the flames flicker.
export function makeLightForm({ s = 1, hex = 0xfff2cc, glow = 0xffd890, crown = true, halo = true, mane = false, maneHex = 0xffa040, name = "a form of light" } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(s); root.add(rig);
  const mat = new THREE.MeshStandardMaterial({ color: hex, emissive: glow, emissiveIntensity: 0.65, roughness: 0.35, transparent: true, opacity: 0.93, fog: false });
  const robe = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.56, 0], [0.5, 0.3], [0.36, 0.95], [0.3, 1.08], [0, 1.08]].map(([x, y]) => new THREE.Vector2(x, y)), 28), mat);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.42, 6, 16), mat); body.position.y = 1.36; body.scale.set(1.15, 1, 0.85);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), mat); head.position.y = 2.1;
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 26), metal(0xf2c84a, 0.35)); sash.rotation.x = Math.PI / 2; sash.position.y = 1.06;
  rig.add(robe, body, head, sash);
  const aura = makeGlow(glow, 3.4); aura.position.y = 1.4; aura.scale.set(1.9, 3.1, 1); aura.material.opacity = 0.75;
  rig.add(aura);
  let kirita = null;
  if (crown) { kirita = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 16), metal(C.gold, 0.3)); kirita.position.y = 2.56; rig.add(kirita); }
  let ring = null;
  if (halo) { ring = makeHalo({ r: 0.62, n: 20 }); ring.face.visible = false; ring.root.position.set(0, 2.15, -0.32); rig.add(ring.root); }
  const flames = [];
  let maneGlow = null;
  if (mane) {
    const fm = new THREE.MeshStandardMaterial({ color: maneHex, emissive: maneHex, emissiveIntensity: 0.9, roughness: 0.4, transparent: true, opacity: 0.95, fog: false });
    const fan = new THREE.Group(); fan.position.set(0, 2.12, -0.12); rig.add(fan);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, long = i % 2 === 0;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, long ? 0.75 : 0.5, 6), fm);
      const r = long ? 0.58 : 0.48;
      f.position.set(Math.cos(a) * r, Math.sin(a) * r * 1.1, 0); f.rotation.z = a - Math.PI / 2; f.userData.a = a; f.userData.r = r;
      fan.add(f); flames.push(f);
    }
    maneGlow = makeGlow(maneHex, 2.2); maneGlow.position.set(0, 2.15, -0.2); maneGlow.material.opacity = 0.6; rig.add(maneGlow);
  }
  root.traverse((m) => { if (m.isMesh) m.userData.floats = name; });
  const set = (u = 1, t = 0) => {
    mat.opacity = 0.93 * u; aura.material.opacity = 0.75 * u; if (maneGlow) maneGlow.material.opacity = 0.6 * u;
    flames.forEach((f, i) => { const k = 1 + 0.18 * Math.sin(t * 9 + i * 1.7); f.scale.set(1, k, 1); f.material.opacity = 0.95 * u; });
    if (ring) { ring.rays.rotation.z = t * 0.3; ring.root.visible = u > 0.05; }
    rig.visible = u > 0.001;
  };
  set(1, 0);
  return { root, rig, mat, aura, head, halo: ring, flames, set };
}

// v3.5 (Day 15): a palace pillar that can split open. A turned stone column (base, shaft, capital) made of two halves
// that part along X; `crack(u)` lights glowing seams down the shaft (0 none, 1 blazing), `split(u)` opens the halves
// (each leans out a little) and shows the light inside. About h tall (6 by default), radius r. Standing prop: PHYSICS
// sees it as a cylinder, so dolls stand at least r + 0.5 from its centre.
export function makePillar({ h = 6, r = 0.48, stone = 0xd8c8a8, band = C.gold, light = 0xffd070 } = {}) {
  const root = new THREE.Group(), stoneM = paint(stone), goldM = metal(band);
  const halves = [-1, 1].map((sx) => {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h - 0.8, 24, 1, false, sx < 0 ? Math.PI : 0, Math.PI), stoneM);
    shaft.position.y = h / 2; g.add(shaft);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.4, r * 1.1, 0.4, 24, 1, false, sx < 0 ? Math.PI : 0, Math.PI), stoneM); cap.position.y = h - 0.2; g.add(cap);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.2, r * 1.45, 0.4, 24, 1, false, sx < 0 ? Math.PI : 0, Math.PI), stoneM); base.position.y = 0.2; g.add(base);
    for (const y of [1.1, h - 0.9]) { const b = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, 0.05, 6, 20, Math.PI), goldM); b.rotation.x = Math.PI / 2; b.rotation.z = sx < 0 ? Math.PI : 0; b.position.y = y; g.add(b); }
    root.add(g); return g;
  });
  const seamM = new THREE.MeshBasicMaterial({ color: light, transparent: true, opacity: 0, fog: false });
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.05, h - 0.6, r * 2.05), seamM); seam.position.y = h / 2; root.add(seam);
  const zig = [];
  for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.7, 0.02), seamM); c.position.set(Math.sin(k * 2.3) * r * 0.5, 0.9 + k * (h - 1.6) / 6, r * 1.02 + 0.01); c.rotation.z = Math.sin(k * 1.7) * 0.6; root.add(c); zig.push(c); }
  const inner = makeGlow(light, h * 0.9); inner.position.y = h / 2; inner.scale.set(h * 0.45, h * 1.05, 1); inner.material.opacity = 0; root.add(inner);
  const crack = (u = 0) => { seamM.opacity = Math.min(1, u * 1.2); inner.material.opacity = 0.55 * u; };
  const split = (u = 0) => { halves.forEach((g, i) => { const sx = i ? 1 : -1; g.position.x = sx * u * r * 1.4; g.rotation.z = -sx * 0.12 * u; }); zig.forEach((c) => (c.visible = u < 0.2)); seam.visible = u < 0.25; };
  crack(0); split(0);
  return { root, halves, crack, split, inner };
}

// v3.6 (Day 16): a torrent: a river falling out of the sky (Ganga's descent, a waterfall, a cloudburst). It hangs down
// -Y from `.root` (put the root in the clouds), `len` long, built of short open tubes of streaked water that sway and
// widen as they fall, so PHYSICS can test each one as a floating thing (`name`); end it a little above whatever it
// falls on. `.set(u, t)`: u 0 to 1 the water has come down that fraction of `len` (a fall beginning), t streams the
// streaks; `.end` is a group at the head of the water (hang spray on it), `.spray` a glow there.
export function makeTorrent({ len = 12, r = 0.5, n = 16, cA = 0x6fb0d8, cB = 0xffffff, name = "the falling river" } = {}) {
  const root = new THREE.Group(), u = { uT: { value: 0 }, cA: { value: new THREE.Color(cA) }, cB: { value: new THREE.Color(cB) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, fog: false, side: THREE.FrontSide,
    vertexShader: "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform float uT; uniform vec3 cA; uniform vec3 cB; varying vec2 vUv; varying vec3 vW; void main(){ float s = sin(vUv.x*44.0 + sin(vW.y*0.7)*2.0)*0.5+0.5; float f = fract(vW.y*0.35 + uT*1.6 + s*0.3); float streak = smoothstep(0.45,1.0,s) * (0.5+0.5*f); float edge = pow(abs(sin(vUv.x*3.14159)), 0.6); vec3 c = mix(cA, cB, 0.2 + 0.8*streak); gl_FragColor = vec4(c, 0.9 * (0.75 + 0.25*edge)); }",
  });
  const segLen = len / n, segs = [];
  for (let k = 0; k < n; k++) {
    const rt = r * (1 + 0.5 * (k / n)), rb = r * (1 + 0.5 * ((k + 1) / n));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, segLen * 1.04, 18, 1, true), mat);
    m.position.y = -(k + 0.5) * segLen; m.userData.floats = name; m.renderOrder = 2;
    root.add(m); segs.push(m);
  }
  const end = new THREE.Group(); root.add(end);
  const spray = makeGlow(0xeaf6ff, r * 5); spray.material.opacity = 0.45; end.add(spray);
  // foam where the water lands: a few soft white puffs that hide the open end of the last tube
  const foamM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcfe8f6, emissiveIntensity: 0.4, roughness: 0.6, transparent: true, opacity: 0.92 });
  const foam = [[0, 0, 0, 1.25], [0.6, 0.15, 0.2, 0.8], [-0.6, 0.1, -0.1, 0.85], [0.1, 0.3, -0.5, 0.8], [-0.2, 0.25, 0.55, 0.75]].map(([x, y, z, k]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75 * k, 14, 10), foamM); b.position.set(x * r * 1.2, y * r, z * r * 1.2); b.userData.floats = name; end.add(b); return b; });
  const set = (f = 1, t = 0) => {
    u.uT.value = t;
    const reach = clamp(f, 0, 1) * len;
    segs.forEach((m, k) => {
      const top = k * segLen; m.visible = top < reach - 1e-3;
      m.position.x = 0.06 * r * Math.sin(t * 2.1 + k * 0.7) * (k / n); m.position.z = 0.05 * r * Math.cos(t * 1.7 + k * 0.9) * (k / n);
      const vis = clamp((reach - top) / segLen, 0, 1); m.scale.set(1, Math.max(vis, 0.001), 1); m.position.y = -top - (segLen * vis) / 2;
    });
    end.position.set(0, -reach + 0.1 * r, 0); spray.visible = f > 0.02; spray.material.opacity = 0.4 + 0.1 * Math.sin(t * 7);
    foam.forEach((b, i) => { b.visible = f > 0.02; b.scale.setScalar(0.85 + 0.2 * Math.sin(t * 6 + i * 1.9)); });
  };
  set(1, 0);
  return { root, segs, end, spray, foam, set, mat };
}

// v3.6 (Day 16): a parasol (chhatra) for a Brahmin boy, a king's attendant, a procession: a domed canopy of cloth on a
// thin rod with a gold finial and a fringe of beads. Grip at the origin, rod up +Y, about 1.9 tall at s 1. Held in a hand at
// (0, -0.66, 0.06) with rotation.x = PI / 2 it stands upright when the forearm points forward (arms(d, 1.5, ...)).
export function makeChhatra(s = 1, { cloth = 0xf2e6c8, trim = C.gold, rod = 0x6e4426 } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(s); root.add(rig);
  rig.add(cyl(0.022, 0.022, 1.9, lacquer(rod), 0, 0.85, 0, 8));
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 10, 0, Math.PI * 2, 0, Math.PI * 0.32), lacquer(cloth)); canopy.position.y = 1.32; canopy.scale.set(1, 0.9, 1);
  canopy.material = canopy.material.clone(); canopy.material.side = THREE.DoubleSide; rig.add(canopy);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.535, 0.022, 6, 32), metal(trim, 0.3)); rim.rotation.x = Math.PI / 2; rim.position.y = 1.62; rig.add(rim);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; rig.add(ball(0.03, metal(trim, 0.3), Math.cos(a) * 0.535, 1.56, Math.sin(a) * 0.535)); }
  rig.add(ball(0.06, metal(trim, 0.3), 0, 1.92, 0));
  return { root, canopy };
}

// v3.7 (Day 17): a fish (Matsya, the fish that saves Manu): a side-flattened lacquer body with rows of gold scales, a
// forked tail fin that swings, a dorsal fin, two side fins, round eyes and, when `horn` is set, a single ivory horn on
// the crown of the head with a gold band at its foot (in the Shatapatha Brahmana Manu ties the ship's rope to it).
// Faces +Z, about 1.6 long at s 1 (nose at z 0.8), centred on y 0. `.swim(t, amt)` swings the tail and the body,
// `.rest()` holds it still, `.hornTip` is a group at the tip of the horn and `.hornBase` at its band (tie a rope
// there), `.glow` an optional halo of light behind (`glow: hex`; set its opacity). Mark its meshes userData.floats in a
// story so the PHYSICS check keeps it out of every doll (a fish held in cupped hands floats just above them).
export function makeFish({ s = 1, hex = 0xf2a83a, belly = 0xfff0c8, fin = 0xe0602a, scale = 0xd88a20, horn = 0xfff4dc, eye = 0xffffff, glow = null } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(s); root.add(rig);
  const K = lacquer(hex), Bl = lacquer(belly), F = lacquer(fin), Sc = metal(scale, 0.35), INKm = lacquer(C.ink), W = lacquer(eye);
  const body = new THREE.Group(); rig.add(body);
  const trunk = ball(1, K, 0, 0, 0); trunk.scale.set(0.2, 0.3, 0.62); body.add(trunk);
  const under = ball(1, Bl, 0, -0.08, 0.06); under.scale.set(0.17, 0.22, 0.5); body.add(under);
  // rows of scales on both flanks: small flat gold discs that follow the curve of the body
  for (const sx of [-1, 1]) for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
    const z = -0.34 + k * 0.13 + row * 0.04, y = 0.1 - row * 0.1;
    const e = 1 - (z / 0.62) ** 2 - (y / 0.3) ** 2; if (e <= 0.05) continue;
    const x = sx * 0.2 * Math.sqrt(e) * 0.98;
    const d = ball(1, Sc, x, y, z); d.scale.set(0.012, 0.045, 0.05); d.rotation.y = sx * 0.15; body.add(d);
  }
  // the head: eyes high on each side, a small mouth at the nose
  for (const sx of [-1, 1]) { body.add(ball(0.07, W, sx * 0.13, 0.08, 0.4)); body.add(ball(0.038, INKm, sx * 0.165, 0.085, 0.43)); }
  const mouth = ball(1, F, 0, -0.04, 0.6); mouth.scale.set(0.06, 0.035, 0.04); body.add(mouth);
  // fins: dorsal along the back, two at the sides behind the gills, a small one underneath
  const dorsal = ball(1, F, 0, 0.3, -0.05); dorsal.scale.set(0.02, 0.14, 0.26); dorsal.rotation.x = 0.25; body.add(dorsal);
  const sideFins = [-1, 1].map((sx) => { const g = new THREE.Group(); g.position.set(sx * 0.16, -0.08, 0.18); const f = ball(1, F, 0, -0.02, -0.1); f.scale.set(0.015, 0.06, 0.13); g.add(f); g.rotation.z = sx * 0.7; body.add(g); return g; });
  const ventral = ball(1, F, 0, -0.27, -0.1); ventral.scale.set(0.015, 0.07, 0.12); body.add(ventral);
  // the tail: a forked fan on a hinge at the back of the body
  const tail = new THREE.Group(); tail.position.set(0, 0, -0.56); body.add(tail);
  const stem = ball(1, K, 0, 0, -0.06); stem.scale.set(0.08, 0.11, 0.14); tail.add(stem);
  for (const sy of [-1, 1]) { const lobe = ball(1, F, 0, sy * 0.13, -0.24); lobe.scale.set(0.018, 0.2, 0.12); lobe.rotation.x = -sy * 0.75; tail.add(lobe); }
  // the horn: one ivory spike on the crown of the head, leaning forward, with a gold band at its foot
  const hornBase = new THREE.Group(), hornTip = new THREE.Group();
  if (horn) {
    const hg = new THREE.Group(); hg.position.set(0, 0.25, 0.3); hg.rotation.x = 0.38; body.add(hg);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.44, 14), lacquer(horn)); spike.position.y = 0.22; hg.add(spike);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 16), metal(C.gold, 0.3)); band.rotation.x = Math.PI / 2; band.position.y = 0.06; hg.add(band);
    hornBase.position.y = 0.06; hg.add(hornBase); hornTip.position.y = 0.44; hg.add(hornTip);
  }
  let g = null;
  if (glow) { g = makeGlow(glow, 2.4); g.position.z = -0.1; g.material.opacity = 0; rig.add(g); }
  const api = { root, rig, body, tail, hornBase, hornTip, glow: g, s };
  api.swim = (t = 0, amt = 1) => {
    tail.rotation.y = 0.5 * amt * Math.sin(t * 6.5);
    body.rotation.y = -0.07 * amt * Math.sin(t * 6.5 - 1.1);
    sideFins.forEach((f, i) => (f.rotation.y = (i ? 1 : -1) * 0.4 * amt * Math.sin(t * 5 + i)));
  };
  api.rest = () => { tail.rotation.set(0, 0, 0); body.rotation.set(0, 0, 0); sideFins.forEach((f) => (f.rotation.y = 0)); if (g) g.material.opacity = 0; };
  api.rest();
  return api;
}

// v3.7 (Day 17): a tortoise (Kurma, the tortoise who bears Mount Mandara on his back): a high domed shell with raised
// plates (a ring of eight round a row of three), a gold rim, a head on a short neck, four paddle feet and a short tail.
// Faces +Z, about 2.9 long and 1.1 high at s 1; `.top` is the height of the top of the shell (set a mountain on it).
// `.paddle(t, amt)` rows the feet and turns the head a little, `.rest()` holds it still; `glow: hex` adds a halo of
// light under and behind it (`.glow`) for the god in the form of a tortoise. An animal: list it in the story's cast.
export function makeTortoise({ s = 1, shell = 0x5e6e34, plate = 0x86984a, skin = 0x9aa26e, rim = C.gold, glow = null } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(s); root.add(rig);
  const Sh = lacquer(shell), Pl = lacquer(plate), Sk = lacquer(skin), INKm = lacquer(C.ink), Gd = metal(rim, 0.3);
  const BASE = 0.28, RX = 1.0, RY = 0.78, RZ = 1.22;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), Sh); dome.scale.set(RX, RY, RZ); dome.position.y = BASE; rig.add(dome);
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.94, 0.12, 32), lacquer(0xd8c890)); belly.scale.set(RX, 1, RZ); belly.position.y = BASE - 0.04; rig.add(belly);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 40), Gd); band.rotation.x = Math.PI / 2; band.scale.set(RX, RZ, 1); band.position.y = BASE + 0.02; rig.add(band);
  const onShell = (th, ph) => new THREE.Vector3(RX * Math.sin(th) * Math.cos(ph), BASE + RY * Math.cos(th), RZ * Math.sin(th) * Math.sin(ph));
  const plates = [[0.0, 0], [0.42, Math.PI / 2], [0.42, -Math.PI / 2]];
  for (let k = 0; k < 8; k++) plates.push([0.95, (k / 8) * Math.PI * 2 + Math.PI / 8]);
  for (const [th, ph] of plates) {
    const p = onShell(th, ph), n = new THREE.Vector3((p.x / RX) / RX, (p.y - BASE) / RY / RY, (p.z / RZ) / RZ).normalize();
    const m = ball(1, Pl, p.x, p.y, p.z); m.scale.set(th === 0 ? 0.34 : 0.3, th === 0 ? 0.34 : 0.27, 0.06);
    m.lookAt(p.clone().add(n)); rig.add(m);
  }
  // head and neck at the front, a little raised
  const head = new THREE.Group(); head.position.set(0, BASE + 0.12, RZ - 0.05); rig.add(head);
  const neck = cyl(0.17, 0.21, 0.5, Sk, 0, 0.06, 0.2, 16); neck.rotation.x = Math.PI / 2 - 0.35; head.add(neck);
  const skull = ball(1, Sk, 0, 0.16, 0.5); skull.scale.set(0.22, 0.19, 0.27); head.add(skull);
  for (const sx of [-1, 1]) { head.add(ball(0.05, lacquer(0xfff6e6), sx * 0.15, 0.22, 0.6)); head.add(ball(0.028, INKm, sx * 0.17, 0.225, 0.63)); }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 16, Math.PI * 0.6), INKm); smile.rotation.set(0, 0, Math.PI * 1.2); smile.position.set(0, 0.11, 0.74); head.add(smile);
  // four paddle feet on hinges under the rim, and a short tail
  const legs = [];
  for (const [sx, sz] of [[-1, 0.62], [1, 0.62], [-1, -0.62], [1, -0.62]]) {
    const pv = new THREE.Group(); pv.position.set(sx * 0.78, BASE - 0.02, sz); rig.add(pv);
    const f = ball(1, Sk, sx * 0.28, -0.08, sz > 0 ? 0.12 : -0.05); f.scale.set(0.32, 0.1, 0.2); f.rotation.y = sx * (sz > 0 ? -0.5 : 0.4); pv.add(f);
    legs.push(pv);
  }
  const tl = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 10), Sk); tl.rotation.x = -Math.PI / 2 - 0.3; tl.position.set(0, BASE - 0.02, -RZ - 0.1); rig.add(tl);
  let g = null;
  if (glow) { g = makeGlow(glow, 4.5); g.position.set(0, 0.6, -0.4); g.material.opacity = 0.35; rig.add(g); }
  const api = { root, rig, head, legs, glow: g, s, top: (BASE + RY) * s };
  api.paddle = (t = 0, amt = 1) => {
    legs.forEach((l, i) => { const ph = t * 2.2 + (i === 0 || i === 3 ? 0 : Math.PI); l.rotation.y = 0.35 * amt * Math.sin(ph); l.rotation.z = (i % 2 ? -1 : 1) * 0.15 * amt * Math.cos(ph); });
    head.rotation.y = 0.12 * amt * Math.sin(t * 0.9); head.rotation.x = 0.06 * amt * Math.sin(t * 0.7 + 1);
  };
  api.rest = () => { legs.forEach((l) => l.rotation.set(0, 0, 0)); head.rotation.set(0, 0, 0); };
  api.rest();
  return api;
}

// v3.7 (Day 17): a wooden ship (Manu's ship in the flood, a ferry, a merchant's boat): a deep round-bottomed hull with
// a gold rail, a prow and a stern that curve up like a swan's neck, a plank deck, a mast with a square sail on a yard.
// Faces +Z, about 4.8 long, 1.6 wide and 1.0 to the rail at s 1, the keel at y 0; `.deck` is the deck's height (a doll
// stands at y = deck), `.prow` a group at the tip of the prow (tie a rope there), `.sail` the cloth (`.billow(u)` fills
// it 0 to 1), `.rock(t, amt)` pitches and rolls the hull about its keel, `.rest()` sets it level.
export function makeBoat({ s = 1, hull = 0x8a5630, rail = C.gold, sail = 0xf3e4c2, stripe = C.vermilion, mast = true } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(s); root.add(rig);
  const H = lacquer(hull), Hd = lacquer(0x6a3e20), G = metal(rail, 0.3);
  const shellM = H.clone(); shellM.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), shellM); shell.scale.set(0.8, 1.0, 2.4); shell.position.y = 1.0; rig.add(shell);
  const railR = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48), G); railR.rotation.x = Math.PI / 2; railR.scale.set(0.8, 2.4, 1); railR.position.y = 1.0; rig.add(railR);
  const stripeR = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 48), lacquer(stripe)); stripeR.rotation.x = Math.PI / 2; stripeR.scale.set(0.74, 2.25, 1); stripeR.position.y = 0.72; rig.add(stripeR);
  const DECK = 0.42;
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.06, 32), lacquer(0xc89a62)); deck.scale.set(0.62, 1, 1.9); deck.position.y = DECK; rig.add(deck);
  for (let k = -3; k <= 3; k++) { const p = box(1.2 * Math.sqrt(1 - (k / 4) ** 2), 0.012, 0.03, Hd, 0, DECK + 0.035, k * 0.48); rig.add(p); }
  // prow and stern: a tapering neck that curves up and out, ending in a gold knob (front) or a scroll (back)
  const neckUp = (front) => {
    const g = new THREE.Group(); g.position.set(0, 0.92, front ? 2.3 : -2.3); rig.add(g);
    let parent = g, tip = null;
    for (let i = 0; i < 6; i++) {
      const j = new THREE.Group(); j.position.y = i === 0 ? 0 : 0.2; j.rotation.x = (front ? 1 : -1) * (i < 3 ? 0.3 : -0.14); // lean out over the water first, then curl up
      j.add(cyl(0.11 - i * 0.012, 0.12 - i * 0.012, 0.22, H, 0, 0.1, 0, 12)); parent.add(j); parent = j;
    }
    tip = new THREE.Group(); tip.position.y = 0.24; parent.add(tip);
    tip.add(ball(front ? 0.1 : 0.08, G, 0, 0, 0));
    return tip;
  };
  const prow = neckUp(true); neckUp(false);
  let sailM = null, yard = null, cloth = null;
  if (mast) {
    rig.add(cyl(0.05, 0.065, 3.2, Hd, 0, DECK + 1.6, 0.2, 10));
    yard = cyl(0.035, 0.035, 2.0, Hd, 0, DECK + 2.85, 0.24, 8); yard.rotation.z = Math.PI / 2; rig.add(yard);
    sailM = lacquer(sail).clone(); sailM.side = THREE.DoubleSide;
    const geo = new THREE.PlaneGeometry(1.85, 1.7, 8, 8);
    cloth = new THREE.Mesh(geo, sailM); cloth.position.set(0, DECK + 1.95, 0.3); rig.add(cloth);
    cloth.userData.base = Float32Array.from(geo.attributes.position.array);
    const band = box(1.86, 0.12, 0.01, lacquer(stripe), 0, DECK + 2.2, 0.31); rig.add(band); cloth.userData.band = band;
  }
  const api = { root, rig, prow, sail: cloth, s, deck: DECK * s };
  api.billow = (u = 0) => {
    if (!cloth) return;
    const pos = cloth.geometry.attributes.position, b = cloth.userData.base;
    for (let i = 0; i < pos.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; pos.array[i * 3 + 2] = u * 0.35 * (1 - (x / 0.93) ** 2) * (0.6 + 0.4 * (1 - Math.abs(y) / 0.85)); }
    pos.needsUpdate = true; cloth.userData.band.position.z = 0.31 + u * 0.3;
  };
  api.rock = (t = 0, amt = 1) => { rig.rotation.z = 0.06 * amt * Math.sin(t * 1.3); rig.rotation.x = 0.04 * amt * Math.sin(t * 1.05 + 1.2); rig.position.y = 0.06 * amt * Math.sin(t * 1.6) * s; };
  api.rest = () => { rig.rotation.set(0, 0, 0); rig.position.y = 0; api.billow(0); };
  api.rest();
  return api;
}

// v3.7 (Day 17): a mountain peak (Mount Mandara, the northern mountain of the flood, Kailasa, a Himalayan ridge): a
// rough rock cone turned on a lathe and then broken up by a repeatable noise (seed), with ledges, an optional cap of
// snow (`snow: hex`) and an optional ring of small dark trees round its foot (`trees`). Base radius r, height h, foot at
// y 0. It is a lathe, so PHYSICS does not treat it as a standing box or pillar: keep dolls off its slopes by eye.
export function makeMountain({ h = 8, r = 4, rock = 0x7a6a5a, dark = 0x5a4c40, snow = null, trees = 0, seed = 1, leaf = 0x2f5a34, shoulders = 2 } = {}) {
  const root = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; prof.push(new THREE.Vector2(r * Math.pow(1 - u, 1.15) * (1 + 0.06 * Math.sin(u * 19 + seed)) + 0.02, u * h)); }
  prof[prof.length - 1].x = 0.001;
  const geo = new THREE.LatheGeometry(prof, 36);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); const a = Math.atan2(v.z, v.x), y = v.y / h, rr = Math.hypot(v.x, v.z);
    if (rr < 0.01) continue;
    const n = 0.26 * Math.sin(a * 5 + seed * 1.7 + y * 6) + 0.16 * Math.sin(a * 11 - seed + y * 13) + 0.07 * Math.sin(a * 23 + y * 31 + seed) + 0.12 * (hash(Math.round(a * 20), Math.round(y * 40) + seed) - 0.5);
    const k = 1 + n * (0.4 + 0.6 * y);
    pos.setXYZ(i, v.x * k, v.y + 0.25 * h * 0.05 * Math.sin(a * 3 + seed), v.z * k);
  }
  geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, paint(rock, 0.95)); root.add(body);
  // shoulders: lower, broken peaks leaning against the main one, so the outline reads as a mountain and not a cone
  for (let k = 0; k < shoulders; k++) {
    const a = seed * 2.1 + k * 2.4, sh = h * (0.5 - 0.12 * k), sr = r * (0.62 - 0.08 * k);
    const sg = geo.clone(); sg.scale(sr / r, sh / h, sr / r);
    const m = new THREE.Mesh(sg, paint(k % 2 ? dark : rock, 0.95)); m.position.set(Math.cos(a) * r * 0.55, 0, Math.sin(a) * r * 0.55); m.rotation.y = a + 1.3; root.add(m);
  }
  // ledges of darker rock that break the cone into terraces
  for (let k = 0; k < 4; k++) {
    const y = h * (0.18 + 0.17 * k), rr = r * Math.pow(1 - y / h, 1.15) * 1.02;
    const l = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.12 + 0.04 * (3 - k), 5, 26), paint(dark, 0.95)); l.rotation.x = Math.PI / 2; l.position.y = y; l.scale.set(1, 1, 0.6); l.rotation.z = seed + k; root.add(l);
  }
  let cap = null;
  if (snow) {
    const cp = []; for (let i = 0; i <= 8; i++) { const u = i / 8, yy = h * (0.72 + 0.28 * u); cp.push(new THREE.Vector2((r * Math.pow(1 - yy / h, 1.15) + 0.02) * 1.06 + (i === 0 ? 0.05 : 0), yy)); }
    cp[cp.length - 1].x = 0.001;
    cap = new THREE.Mesh(new THREE.LatheGeometry(cp, 30), lacquer(snow)); root.add(cap);
  }
  // trees: dark cones round the foot and scattered up the lower slopes
  for (let k = 0; k < trees; k++) {
    const a = (k / trees) * Math.PI * 2 * 2.618 + seed, y = h * 0.42 * Math.pow(hash(k, seed + 7), 1.6), rr = r * Math.pow(1 - y / h, 1.15) * 1.02, th = 0.8 + 0.6 * hash(k, seed + 3);
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.32 * th, 1.1 * th, 8), lacquer(leaf)); t.position.set(Math.cos(a) * rr, y + 0.45 * th, Math.sin(a) * rr); root.add(t);
  }
  return { root, body, cap, h, r };
}
