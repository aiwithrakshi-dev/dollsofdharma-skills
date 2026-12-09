// Day 8, Hidden story: How Ganesha broke his tusk (Brahmanda Purana, the Parashurama story, chapters 41 and 42 in
// Tagare's translation; other versions in later tellings). Every frame is a pure function of time.
// The blow is never seen landing: the axe comes in slow, the frame fills with light from high and wide, and the next
// shot shows Ganesha calm with his tusk broken and the piece on the step.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeAxe, makeTrident, makeGanesha } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeGate, makeLamp, makeCloud, makeMoon, makeMotes, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express, poseTrunk, fanEars, breakTusk } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day008-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zD = st.zone(); // 0 the door on Kailasa
  const zP = st.zone(); // 1 the path up the mountain
  const zH = st.zone(); // 2 a heaven of light: Shiva gives the axe
  const zW = st.zone(); // 3 a lamp-lit hermitage: the writing
  const zM = st.zone(); // 4 a night with a full moon
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const IV = lacquer(0xfbf3e2);
  const GY = 0.225; // the top of the door step

  // ---- Kailasa: the door in the mountain, snow, white peaks ----
  const gate = makeGate(); gate.position.set(0, 0, -2.2); gate.scale.setScalar(0.75); zD.add(gate);
  zD.add(box(40, 0.05, 30, paint(0xe8eef6), 0, 0.02, -2));
  for (const [x, z, r, h] of [[-16, -30, 9, 22], [14, -36, 12, 28], [0, -52, 16, 36], [-30, -44, 12, 26], [30, -40, 11, 24]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), paint(0xf4f8fc)); pk.position.set(x, h / 2 - 1, z); pk.rotation.y = hash(x, 2) * 3; zD.add(pk);
  }
  for (const [x, z, s] of [[-6.5, 1.5, 1.2], [6.8, -0.5, 1.5], [-8, -6, 2], [9, -8, 1.8]]) { const rk = ball(s, paint(0x8a8ea0), x, s * 0.3, z); rk.scale.set(s * 1.3, s * 0.8, s); zD.add(rk); }
  const flyAxe = makeAxe(1.3);
  const flare = makeGlow(0xfff4d0, 6);
  const piece = new THREE.Group();
  const pc = cyl(0.01, 0.046, 0.25, IV, 0, 0, 0, 12); pc.rotation.z = Math.PI / 2; piece.add(pc);
  piece.scale.setScalar(1.7);
  const dust = makeMotes({ n: 50, w: 2.4, h: 2.0, d: 1.6, hex: 0xffffff, size: 0.06, rise: 0, fall: 0.25, sway: 0.2 });
  dust.root.position.set(0, GY, -0.6);
  const dlight = new THREE.PointLight(0xffe6b0, 0, 12, 1.4);
  dlight.position.set(0, 3.5, 2.5);
  zD.add(flyAxe, flare, piece, dust.root, dlight);

  // ---- the path: a snowy slope up towards the peak ----
  const slope = ball(1, paint(0xe8eef6), 0, -14.6, -4); slope.scale.set(30, 15, 30); zP.add(slope);
  const peak = new THREE.Mesh(new THREE.ConeGeometry(18, 40, 6), paint(0xf4f8fc)); peak.position.set(4, 14, -70); zP.add(peak);
  for (const [x, z, h] of [[-5, -6, 6], [6, -10, 7], [-9, -18, 8], [9, -22, 7], [-4, -28, 8]]) { const tr = makeTree(h, 0x1f5a3a); tr.position.set(x, 0, z); zP.add(tr); }
  for (const [x, z, s] of [[-3.2, 2, 0.7], [3.4, -1, 0.9], [-2.6, -5, 0.8]]) { const rk = ball(s, paint(0x8a8ea0), x, s * 0.3, z); rk.scale.set(s * 1.3, s * 0.8, s); zP.add(rk); }

  // ---- heaven: clouds at the sides, a pool of light ----
  zH.add(box(30, 0.05, 30, paint(0xdfe9ff), 0, 0.02, -4));
  for (const [x, y, z, s] of [[-7, 1.2, -4, 2.2], [7.5, 1.6, -6, 2.6], [-9, 3.5, -12, 3], [9, 4, -14, 3.2], [0, 1, -18, 3.6]]) { const c = makeCloud(s); c.position.set(x, y, z); zH.add(c); }
  const hGlow = makeGlow(0xfff2c0, 5); hGlow.position.set(0, 2.6, -1.6); hGlow.material.opacity = 0.35;
  zH.add(hGlow);

  // ---- the hermitage at night: a low desk, palm leaves, two lamps ----
  zW.add(box(30, 11, 0.5, paint(0x4a2e22), 0, 5.5, -6.0), box(10, 0.05, 8, lacquer(0x6a3a24), 0, 0.03, -1.5));
  const wLamps = [[-2.6, -2.4], [2.8, -3.0]].map(([x, z]) => { const l = makeLamp(4.5); l.root.position.set(x, 1.8, z); zW.add(l.root, cyl(0.1, 0.26, 1.8, metal(C.gold, 0.4), x, 0.9, z, 10)); return l; });
  const desk = new THREE.Group();
  desk.add(box(1.6, 0.12, 0.8, lacquer(C.maroon), 0, 1.05, 0), box(0.12, 1.0, 0.6, lacquer(C.maroon), -0.7, 0.5, 0), box(0.12, 1.0, 0.6, lacquer(C.maroon), 0.7, 0.5, 0));
  for (let k = 0; k < 7; k++) desk.add(box(1.0, 0.025, 0.2, lacquer(0xe9d28a), -0.15 + 0.01 * k, 1.13 + 0.026 * k, 0.05 - 0.01 * k));
  desk.position.set(0.6, 0, -0.2); desk.rotation.y = -0.2;
  const wlight = new THREE.PointLight(0xffb878, 0, 14, 1.5);
  wlight.position.set(0, 3.0, 2.6);
  zW.add(desk, wlight);

  // ---- the night of the moon ----
  zM.add(box(30, 0.05, 30, paint(0x3a4a6a), 0, 0.02, -4));
  const moon = makeMoon(3.2);
  moon.root.position.set(-1.0, 9.5, -26);
  moon.setPhase(1, 1);
  zM.add(moon.root);
  for (const [x, z, h] of [[-6, -8, 6], [6.5, -10, 7], [-9, -16, 8]]) { const tr = makeTree(h, 0x1f4a3a); tr.position.set(x, 0, z); zM.add(tr); }

  // ---- the cast ----
  const ganesha = makeGanesha({ skin: 0xf2a77a, lower: C.vermilion, hem: C.gold, band: C.gold, sashAcross: C.turmeric, scale: 1.15 });
  ganesha.crownSlot.add(makeCrown(0.95));
  const stylus = cyl(0.01, 0.046, 0.25, IV, 0, -0.68, 0.1, 10); stylus.rotation.x = Math.PI; ganesha.armR.add(stylus);
  const para = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0x2a1a12, beard: 0x2a1a12, bun: true, tilak: "line", face: "stern", scale: 1.15 });
  const heldAxe = makeAxe(1.3); heldAxe.position.set(0, -0.66, 0.06); heldAxe.rotation.x = Math.PI / 2; para.armR.add(heldAxe);
  const shiva = makeDoll({ skin: 0x9fb8e0, lower: 0xc98a3a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a3035, hair: 0x4a3a32, bun: true, tilak: "line", face: "calm", scale: 1.35 });
  const moonC = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16, Math.PI), lacquer(0xf4f1e4)); moonC.position.set(0.12, 0.55, 0.12); moonC.rotation.z = -0.6; shiva.head.add(moonC);
  const giftAxe = makeAxe(1.3); giftAxe.position.set(0, -0.66, 0.06); giftAxe.rotation.x = Math.PI / 2; shiva.armR.add(giftAxe);
  const tri = makeTrident(2.4); tri.position.set(0, -0.66, 0.06); shiva.armL.add(tri);
  const parvati = makeDoll({ skin: 0xf1c08a, female: true, lower: 0x2f8a5a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", face: "anger", scale: 1.1 });
  parvati.crownSlot.add(makeCrown(0.8));
  const vyasa = makeDoll({ skin: 0x4a3830, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xb5552f, beard: 0x241812, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const actors = [ganesha, para, shiva, parvati, vyasa];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const SNOW = { ...LOOKS.day, top: 0x4a7ad0, mid: 0xdfeaf7, bot: 0xf4f8fc, fog: [0xdfeaf7, 40, 300], ground: 0xe8eef6, sun: [0xfffbe8, 1, [0.35, 0.5, -0.8], 0.7] };
  const KEY = [0.35, 0.6, 0.72];
  const WHITE = { ...LOOKS.heaven, top: 0xfff6e0, mid: 0xffffff, bot: 0xfff0c8, fog: [0xfff6e0, 10, 60], key: [0xffffff, 3.2], hemi: [0xffffff, 0xfff0c8, 1.6], ground: 0xffffff };
  const HEAVEN = { ...LOOKS.heaven, ground: 0xdfe9ff };
  const LAMPLIT = { top: 0x1a1030, mid: 0x4a2a2a, bot: 0x2a1a16, fog: [0x2a1a1a, 26, 150], key: [0xffc090, 1.8], hemi: [0xc8a080, 0x241410, 0.9], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x4a2a1a };
  const KEYIN = [0.25, 0.6, 0.76];
  const MOONLIT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x1a2a5a, sun: [0xf2f5ff, 0, [-0.42, 0.62, -0.66], 0.42], key: [0xc0d0ff, 2.0], hemi: [0x9cb2e6, 0x1c1e34, 0.9], ground: 0x3a4a6a };

  // Ganesha on the door step, turned by yaw
  function gan(t, x = 0, z = -0.9, yaw = 0) { reset(ganesha); place(ganesha, x, z, yaw, GY); }
  // the axe in flight from a to b over u 0..1, spinning end over end in its own plane
  function fly(u, a, b, spin, t) {
    flyAxe.visible = true;
    flyAxe.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.8 * Math.sin(u * Math.PI) * (a[3] ?? 1), lerp(a[2], b[2], u));
    flyAxe.rotation.set(0, Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2, -spin * t);
  }

  const shots = [
    // 0 the hook: an axe spins through the air towards Ganesha at the door; he calmly turns his head to meet it
    { t: 0, z: 0, look: SNOW, keyDir: KEY, cam: [[0.4, 3.0, 9.4], [0.2, 2.9, 8.2]], at: [[-0.8, 2.9, -0.4], [-0.8, 2.85, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const u = ramp(t, 0, 5.2, E.out2);
        fly(u, [-6.5, 3.4, 3.5, 0.6], [-0.85, 3.0, 0.9], 5.5, t);
        gan(t, 0, -0.9, -0.35); express(ganesha, "calm", 1); fanEars(ganesha, 0.4 * ramp(t, 1.0, 2.0));
        gaze(ganesha, flyAxe.position.x, flyAxe.position.y, flyAxe.position.z, ramp(t, 0.6, 2.2));
        flare.visible = true; flare.position.set(-0.9, 2.9, 0.2); flare.material.opacity = 0.5 * ramp(t, 3.6, 5.6);
        show(ganesha);
      } },
    // 1 the warrior sage Parashurama came to Kailasa: he climbs the snowy path, his axe on his shoulder
    { t: B[1][0] - 0.4, z: 1, look: SNOW, cam: [[1.6, 2.2, 8.8], [1.3, 2.3, 7.6]], at: [[0, 2.5, -1.5], [0, 2.6, -1.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[1][0] - 0.4, go = ramp(t, t0, B[1][1] + 0.6, E.lin);
        show(para);
        reset(para); place(para, -0.2, lerp(-4.0, -0.6, go), 0.1); stride(para, t * 6.2, 1, 0.12); arms(para, para.armL.rotation.x * -1, 0.05, 1.35, -0.1); express(para, "stern", 1);
      } },
    // 2 Ganesha guarded the door: the great door in the mountain, the guard in front of it
    { t: B[2][0] - 0.4, z: 0, look: SNOW, keyDir: KEY, cam: [[0.3, 4.0, 24.0], [0.3, 3.6, 19.5]], at: [[0, 5.0, -2.0], [0, 4.4, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(ganesha);
        gan(t); arms(ganesha, 0.5, 0.1, 0.5, 0.1); express(ganesha, "calm", 1);
      } },
    // 3 Shiva and Uma were sleeping, he said. Please wait: he lifts a palm to the sage, who stands below the step
    { t: at(2, 0.36), z: 0, look: SNOW, keyDir: KEY, cam: [[-0.6, 2.6, 10.2], [-0.5, 2.55, 9.2]], at: [[-0.3, 2.7, 0.2], [-0.3, 2.65, 0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.36), palm = ramp(t, t0 + 0.2, t0 + 0.9, E.antic);
        show(ganesha, para);
        gan(t, 0.9, -0.9, -0.75); express(ganesha, "calm", 1); arms(ganesha, 0.4 + 1.0 * palm, 0.35 * palm, 0.4, 0.1); gaze(ganesha, -1.4, 2.4, 1.3, 1);
        reset(para); place(para, -1.4, 1.3, 0.95); express(para, "stern", 1); arms(para, 0.12, 0.05, 1.3, -0.1); gaze(para, 0.9, 3.0, -0.9, 1);
      } },
    // 4 Parashurama would not wait: he strides at the door, scowling; Ganesha's ears spread
    { t: B[3][0] - 0.4, z: 0, look: SNOW, keyDir: KEY, cam: [[-2.4, 2.5, 8.6], [-2.1, 2.45, 7.8]], at: [[-0.4, 2.6, 0], [-0.3, 2.55, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[3][0] - 0.4, go = ramp(t, t0, at(3, 0.34), E.glide);
        show(ganesha, para);
        gan(t, 0.9, -0.9, -0.75); fanEars(ganesha, ramp(t, at(3, 0.15), at(3, 0.3))); express(ganesha, "calm", 1); gaze(ganesha, -1.0, 2.4, 1.0, 1);
        reset(para); place(para, lerp(-2.2, -0.9, go), lerp(2.0, 0.8, go), 0.9); stride(para, t * 7, 1 - go, 0.14); arms(para, 0.12, 0.05, 1.3, -0.1); express(para, "anger", 1, "stern");
      } },
    // 5 Ganesha lifted him in his trunk and whirled him around: wide, the sage circles above the raised trunk
    { t: at(3, 0.36), z: 0, look: SNOW, keyDir: KEY, cam: [[0.3, 4.6, 16.0], [0.2, 4.6, 15.0]], at: [[0.2, 3.5, -0.6], [0.2, 3.5, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(3, 0.36), up = ramp(t, t0, t0 + 0.7, E.antic), spin = ramp(t, t0 + 0.5, B[3][1] + 0.6, E.io) * Math.PI * 4;
        show(ganesha, para);
        gan(t, 0.3, -0.9, 0); fanEars(ganesha, 1); express(ganesha, "calm", 1); poseTrunk(ganesha, up, 0.9 - 0.5 * up, 0.4);
        const cx = 0.3, cz = -0.2, r = 1.35 * up, a = spin + Math.PI;
        reset(para); place(para, cx + r * Math.sin(a), cz + r * Math.cos(a) * 0.6, a + Math.PI / 2, lerp(0, 2.7, up) + 0.25 * Math.sin(spin * 2));
        para.tilt.rotation.z = 0.5 * up; arms(para, 0.6, 1.1 * up, 0.6, 1.1 * up); express(para, "fear", up, "anger"); heldAxe.visible = true;
        gaze(ganesha, para.root.position.x, para.root.position.y + 2, para.root.position.z, 0.6);
      } },
    // 6 Furious, Parashurama threw his axe: back on the ground, he winds up and lets it fly
    { t: B[4][0] - 0.4, z: 0, look: SNOW, keyDir: KEY, cam: [[-0.4, 2.6, 7.2], [-0.6, 2.55, 6.6]], at: [[-2.0, 2.5, 1.2], [-1.9, 2.45, 1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[4][0] - 0.4, wind = ramp(t, t0 + 0.3, t0 + 1.1, E.io), go = ramp(t, t0 + 1.1, t0 + 1.4, E.in2);
        show(para);
        reset(para); place(para, -2.0, 1.4, 1.1); express(para, "anger", 1, "stern");
        const sw = wind * (1 - go);
        arms(para, 0.12, 0.05, lerp(1.3, 2.9, sw) - 1.6 * go, -0.1 - 0.3 * sw); para.tilt.rotation.x = -0.12 * sw + 0.18 * go;
        heldAxe.visible = go < 0.5;
        if (go >= 0.5) fly(ramp(t, t0 + 1.25, t0 + 2.4, E.lin), [-1.5, 3.4, 1.2, 0.3], [2.5, 3.2, -0.2], 9, t);
      } },
    // 7 the axe Shiva himself had given him: once, in a heaven of light, Shiva put it in the young sage's hands
    { t: at(4, 0.5), z: 2, look: HEAVEN, cam: [[0.4, 3.0, 11.0], [0.3, 2.9, 9.8]], at: [[0, 2.9, -1.2], [0, 2.85, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(4, 0.5), give = ramp(t, t0 + 0.1, t0 + 1.1, E.antic);
        show(shiva, para);
        reset(shiva); place(shiva, 1.0, -1.6, -0.6); express(shiva, "calm", 1); arms(shiva, 0.9, 0.05, 0.6 + 0.8 * give, 0.15); gaze(shiva, -1.0, 2.0, -0.3, 1); giftAxe.visible = true;
        reset(para); place(para, -1.1, -0.4, 0.85); express(para, "joy", 1); pray(para, 0.6 + 0.4 * give); bow(para, 0.35 * give); heldAxe.visible = false; gaze(para, 1.0, 3.2, -1.6, 1 - 0.5 * give);
      } },
    // 8 Ganesha could have stopped it: high and wide, the axe hangs spinning in the air between them
    { t: B[5][0] - 0.4, z: 0, look: SNOW, keyDir: KEY, cam: [[-1.0, 8.6, 14.2], [-1.0, 8.4, 13.4]], at: [[-1.3, 1.6, 0.6], [-1.3, 1.6, 0.6]], fov: 42, ease: E.out2,
      act: (t) => {
        const u = ramp(t, B[5][0] - 0.4, at(5, 0.37) + 0.3, E.lin);
        show(ganesha, para);
        gan(t, 0.6, -0.9, -0.6); express(ganesha, "calm", 1); arms(ganesha, 0.3, 0.1);
        reset(para); place(para, -3.0, 2.2, 1.0); express(para, "anger", 1, "stern"); arms(para, 0.12, 0.05, 1.5, -0.1); heldAxe.visible = false;
        fly(lerp(0.3, 0.55, u), [-2.6, 3.4, 2.0, 0.3], [0.1, 2.9, -0.6], 3, t);
        gaze(ganesha, flyAxe.position.x, flyAxe.position.y, flyAxe.position.z, 1);
      } },
    // 9 he knew his father's weapon and would not let it fail: close on Ganesha, calm, turning his tusk to meet it
    { t: at(5, 0.37), z: 0, look: SNOW, keyDir: KEY, cam: [[1.6, 3.1, 5.0], [1.4, 3.05, 4.4]], at: [[0.3, 2.95, -0.9], [0.3, 2.9, -0.9]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.37), turn = ramp(t, t0 + 0.6, B[5][1], E.io);
        show(ganesha);
        gan(t, 0.4, -0.9, -0.35 + 0.4 * turn); express(ganesha, "calm", 1); pray(ganesha, 0.6 * turn); setEyes(ganesha, 1 - 0.7 * ramp(t, at(5, 0.75), B[5][1]));
        gaze(ganesha, -3, 2.8, 1.6, 1 - 0.4 * turn);
      } },
    // 10 he took the blow on his left tusk: from high and wide the axe reaches him and the frame fills with light
    { t: B[6][0] - 0.4, z: 0, look: SNOW, keyDir: KEY, cam: [[-1.0, 8.4, 13.4], [-1.0, 8.6, 14.0]], at: [[-1.2, 1.7, 0.4], [-1.2, 1.7, 0.4]], fov: 42, ease: E.out2,
      lookAt: (t) => mixLook(SNOW, WHITE, win(t, at(6, 0.32), at(6, 0.62) + 0.3, 0.25)),
      act: (t) => {
        const u = ramp(t, B[6][0] - 0.4, at(6, 0.34), E.in2);
        show(ganesha, para);
        gan(t, 0.4, -0.9, 0.05); express(ganesha, "calm", 1); pray(ganesha, 0.6); setEyes(ganesha, 0.3);
        reset(para); place(para, -3.0, 2.2, 1.0); express(para, "anger", 1, "stern"); arms(para, 0.12, 0.05, 1.0, -0.1); heldAxe.visible = false;
        if (u < 1) fly(lerp(0.55, 1, u), [-2.6, 3.4, 2.0, 0.3], [0.55, 2.75, -0.45], 3, t);
        flare.visible = true; flare.position.set(0.5, 2.8, -0.3); flare.scale.setScalar(lerp(3, 14, ramp(t, at(6, 0.3), at(6, 0.5)))); flare.material.opacity = 0.7 * win(t, at(6, 0.3), at(6, 0.62) + 0.3, 0.2);
      } },
    // 11 and the tusk broke: Ganesha calm, the left tusk short, the piece on the step before him, snow dust settling
    { t: at(6, 0.6), z: 0, look: SNOW, keyDir: KEY, cam: [[1.1, 2.5, 7.4], [0.95, 2.45, 6.6]], at: [[0.4, 2.0, -0.4], [0.4, 1.95, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        show(ganesha, piece);
        gan(t, 0.3, -0.9, 0.1); breakTusk(ganesha, true); express(ganesha, "calm", 1); arms(ganesha, 0.35, 0.1); gaze(ganesha, 0.9, 0.4, 0.6, 0.6);
        piece.position.set(0.95, GY + 0.06, 0.6); piece.rotation.set(0, 0.6, 0);
        dust.tick(t, 1);
      } },
    // 12 Parvati was furious: she stands in the doorway, her son beside her with his broken tusk
    { t: B[7][0] - 0.4, z: 0, look: SNOW, keyDir: KEY, cam: [[-0.8, 2.8, 10.6], [-0.7, 2.75, 9.6]], at: [[-0.4, 2.7, -0.4], [-0.4, 2.65, -0.4]], fov: 40, ease: E.out2,
      act: (t) => {
        const t0 = B[7][0] - 0.4, point = ramp(t, t0 + 0.3, t0 + 1.0, E.antic);
        show(parvati, ganesha, para, piece);
        piece.position.set(0.95, GY + 0.06, 0.6); piece.rotation.set(0, 0.6, 0);
        reset(parvati); place(parvati, -0.6, -1.2, 0.35, GY); express(parvati, "anger", 1); arms(parvati, 0.12, 0.05, 0.3 + 1.2 * point, -0.2); gaze(parvati, -1.6, 2.2, 2.6, 1);
        gan(t, 0.9, -0.9, -0.3); breakTusk(ganesha, true); express(ganesha, "calm", 1); arms(ganesha, 0.3, 0.1);
        const fall = ramp(t, at(7, 0.42), at(7, 0.75), E.antic);
        reset(para); place(para, -1.9, 2.1, 2.5); express(para, "fear", ramp(t, t0 + 0.3, t0 + 0.9), "anger"); pray(para, fall); bow(para, 1.15 * fall); heldAxe.visible = false; gaze(para, -0.6, 3.4, -1.2, 1 - fall);
      } },
    // 13 other tellings say he broke it himself: in a lamp-lit hermitage he holds the tusk as a pen
    { t: B[8][0] - 0.4, z: 3, look: LAMPLIT, keyDir: KEYIN, cam: [[0.9, 2.6, 6.6], [0.8, 2.55, 5.8]], at: [[0.5, 2.6, -0.6], [0.5, 2.55, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        wLamps.forEach((l, k) => l.set(1, t, k)); wlight.intensity = 3.2;
        show(ganesha, desk);
        gan(t, 0.9, -1.0, -0.1); ganesha.root.position.y = 0; breakTusk(ganesha, true); express(ganesha, "calm", 1); stylus.visible = true;
        arms(ganesha, 0.3, 0.1, 1.5, 0.15); gaze(ganesha, 0.6, 2.4, 0.6, 1);
      } },
    // 14 to write the Mahabharata: he writes on the palm leaves while the sage Vyasa speaks
    { t: at(8, 0.4), z: 3, look: LAMPLIT, keyDir: KEYIN, cam: [[-0.1, 2.9, 11.0], [-0.1, 2.85, 10.0]], at: [[0, 2.5, -0.8], [0, 2.45, -0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        wLamps.forEach((l, k) => l.set(1, t, k)); wlight.intensity = 3.2;
        show(ganesha, vyasa, desk);
        gan(t, 1.15, -0.9, -0.35); ganesha.root.position.y = 0; breakTusk(ganesha, true); express(ganesha, "calm", 1); stylus.visible = true; bow(ganesha, 0.15);
        arms(ganesha, 0.6, 0.1, 0.95 + 0.07 * Math.sin(t * 9), 0.2 + 0.05 * Math.sin(t * 4.5)); gaze(ganesha, 0.6, 1.2, -0.2, 1);
        reset(vyasa); place(vyasa, -1.2, -0.8, 0.6); express(vyasa, "calm", 1); arms(vyasa, 0.15, 0.05, 0.6 + 0.4 * Math.max(0, Math.sin(t * 2.2)), 0.2); gaze(vyasa, 1.15, 2.6, -0.9, 1);
      } },
    // 15 or to throw at the laughing Moon: a night, a full moon, he lifts the tusk to throw
    { t: at(8, 0.69), z: 4, look: MOONLIT, cam: [[1.4, 1.8, 8.4], [1.2, 1.9, 7.6]], at: [[-0.3, 4.2, -6], [-0.3, 4.4, -6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.69), lift = ramp(t, t0 + 0.2, t0 + 1.0, E.antic);
        show(ganesha);
        reset(ganesha); place(ganesha, 0.2, -0.4, Math.PI - 0.25); breakTusk(ganesha, true); stylus.visible = true; fanEars(ganesha, 0.6);
        arms(ganesha, 0.3, 0.1, 0.4 + 2.4 * lift, 0.2); gaze(ganesha, -1.0, 9.5, -26, 1);
      } },
    // 16 tomorrow: did Ganesha really write the Mahabharata? Vyasa speaks, Ganesha writes, the lamps burn on
    { t: B[9][0] - 0.45, z: 3, look: LAMPLIT, keyDir: KEYIN, cam: [[-0.3, 2.7, 9.6], [-0.2, 2.6, 8.2]], at: [[0, 2.4, -0.8], [0, 2.35, -0.8]], fov: 36, ease: E.lin,
      act: (t) => {
        wLamps.forEach((l, k) => l.set(1, t, k)); wlight.intensity = 3.0;
        show(ganesha, vyasa, desk);
        gan(t, 1.15, -0.9, -0.35); ganesha.root.position.y = 0; breakTusk(ganesha, true); express(ganesha, "calm", 1); stylus.visible = true; bow(ganesha, 0.15);
        arms(ganesha, 0.6, 0.1, 0.95 + 0.07 * Math.sin(t * 9), 0.2 + 0.05 * Math.sin(t * 4.5)); gaze(ganesha, 0.6, 1.2, -0.2, 1);
        reset(vyasa); place(vyasa, -1.2, -0.8, 0.6); express(vyasa, "calm", 1); arms(vyasa, 0.15, 0.05, 0.6 + 0.4 * Math.max(0, Math.sin(t * 2.2)), 0.2); gaze(vyasa, 1.15, 2.6, -0.9, 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    flyAxe.visible = false; flare.visible = false; flare.scale.setScalar(6); piece.visible = false; desk.visible = false;
    flyAxe.position.set(0, 0, 0); flyAxe.rotation.set(0, 0, 0); piece.position.set(0, 0, 0); piece.rotation.set(0, 0, 0);
    heldAxe.visible = true; giftAxe.visible = false; stylus.visible = false;
    dust.tick(t, 0); dlight.intensity = 0; wlight.intensity = 0;
    wLamps.forEach((l) => l.set(0));
    para.tilt.rotation.set(0, 0, 0);
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
