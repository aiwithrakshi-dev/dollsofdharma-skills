// Day 10, Hidden story: The race around the world (Shiva Purana, Rudra Samhita, Kumara Khanda, chapters 19 and 20).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Shiva with matted locks, the crescent, the serpent, the trident and ash-blue skin; Parvati crowned in green; Ganesha
// crowned, in red; Kartikeya in his one-faced youthful form with the vel, on his peacock. Siddhi and Buddhi are shown
// as two lamps beside Ganesha, never as dolls. The earth is a toy globe the peacock flies over.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeTrident, makeGanesha } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeLamp, makeKunda, makeFire, makeMotes, makePeacock, makeVel, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express, poseTrunk, fanEars } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day010-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zK = st.zone(); // 0 Kailasa: a snow court, a low dais with two seats, lamps
  const zE = st.zone(); // 1 the earth: a globe in a sky of stars
  const zB = st.zone(); // 2 a river at dawn where Ganesha bathes
  const zM = st.zone(); // 3 the Krauncha mountain at dusk
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- Kailasa ----
  zK.add(box(60, 0.05, 60, paint(0xe8eef6), 0, 0.02, -6));
  for (const [x, z, r, h] of [[-16, -30, 9, 22], [14, -36, 12, 28], [0, -52, 16, 36], [-30, -44, 12, 26], [30, -40, 11, 24]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), paint(0xf4f8fc)); pk.position.set(x, h / 2 - 1, z); pk.rotation.y = hash(x, 2) * 3; zK.add(pk);
  }
  const dais = new THREE.Group();
  dais.add(cyl(2.0, 2.1, 0.3, lacquer(0xd9cbb0), 0, 0.15, 0, 40), cyl(2.05, 2.05, 0.05, metal(C.gold, 0.4), 0, 0.31, 0, 40));
  dais.position.set(0, 0, -1.6); zK.add(dais);
  const seats = [-0.75, 0.75].map((x) => { const s = new THREE.Group(); s.add(cyl(0.55, 0.6, 0.22, lacquer(C.maroon), 0, 0.11, 0, 24), cyl(0.5, 0.5, 0.08, lacquer(C.gold), 0, 0.25, 0, 24)); s.position.set(x, 0.32, -1.6); zK.add(s); return s; });
  const SY = 0.62; // the top of a seat
  const lamps = [];
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, l = makeLamp(3.2); l.root.position.set(Math.cos(a) * 4.6, 0.05, -1.6 + Math.sin(a) * 4.6); zK.add(l.root); lamps.push(l); }
  const klight = new THREE.PointLight(0xffc080, 0, 14, 1.5); klight.position.set(0, 3.2, 1.2); zK.add(klight);
  const kunda = makeKunda(0.32); kunda.position.set(0, 0, 1.5); zK.add(kunda);
  const kfire = makeFire(0.32); kfire.root.position.set(0, 0.24, 1.5); zK.add(kfire.root);
  const petals = makeMotes({ n: 120, w: 7, h: 7, d: 6, hex: 0xffb0c8, size: 0.13, rise: 0, fall: 0.8, sway: 0.5 });
  petals.root.position.set(0, 0.2, -0.5); zK.add(petals.root);
  const wives = [-1, 1].map((sx) => { const l = makeLamp(3.0); l.root.position.set(sx * 1.35, 1.9, -0.2); const st2 = cyl(0.05, 0.16, 1.9, metal(C.gold, 0.4), sx * 1.35, 0.95, -0.2, 10); zK.add(l.root, st2); return { l, st: st2 }; });
  const minig = new THREE.Group();
  minig.add(ball(0.32, lacquer(0x2a6fb8)), makeGlow(0xbfe0ff, 1.3));
  for (let k = 0; k < 6; k++) { const p = ball(0.12, lacquer(0x4a9a4a)); const a = k * 1.1, b = 0.9 * Math.sin(k * 2.3); p.position.set(0.27 * Math.cos(a) * Math.cos(b), 0.27 * Math.sin(b), 0.27 * Math.sin(a) * Math.cos(b)); p.scale.set(0.12, 0.06, 0.12); p.lookAt(p.position.clone().multiplyScalar(4)); p.rotateX(Math.PI / 2); minig.add(p); }
  minig.children.forEach((o) => { if (o.isMesh && o.geometry && o.geometry.type !== "PlaneGeometry") o.userData.floats = "the small globe"; });
  zK.add(minig);

  // ---- the earth: a toy globe in the stars ----
  const R = 4.6, GC = new THREE.Vector3(0, -2.4, -3);
  const globe = new THREE.Group(); globe.position.copy(GC); zE.add(globe);
  globe.add(ball(R, lacquer(0x2a6fb8)));
  for (let k = 0; k < 26; k++) {
    const a = hash(k, 1) * Math.PI * 2, b = (hash(k, 2) - 0.5) * 2.4, s = 0.9 + 1.4 * hash(k, 3);
    const p = ball(1, lacquer(k % 3 ? 0x4a9a4a : 0xc9a060)); p.scale.set(s, 0.35, s * 0.8);
    const v = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
    p.position.copy(v.clone().multiplyScalar(R - 0.05)); p.lookAt(v.clone().multiplyScalar(2 * R)); p.rotateX(Math.PI / 2);
    globe.add(p);
  }
  const trail = makeMotes({ n: 90, w: 12, h: 2.0, d: 1.5, hex: 0xbfe6ff, size: 0.1, rise: 0, sway: 0.3 });
  zE.add(trail.root);

  // ---- the river at dawn ----
  zB.add(box(60, 0.05, 60, paint(0x7a8a48), 0, 0.02, -6));
  const river = makeRiver(20, 160, 0x2f7fb8, 0x9fd4f0); river.mesh.position.set(0, 0.07, -6); river.mesh.rotation.z = Math.PI / 2; zB.add(river.mesh);
  for (const [x, z, h, hex] of [[-7, -16, 9, 0x2c8a4c], [6, -18, 8, 0x2f9e58], [-9, 4, 7, 0x3a7a3a], [9, 3, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zB.add(tr); }
  const splash = makeMotes({ n: 60, w: 2.6, h: 1.6, d: 1.6, hex: 0xffffff, size: 0.08, rise: 0.4, sway: 0.4 });
  zB.add(splash.root);

  // ---- the Krauncha mountain at dusk ----
  zM.add(box(60, 0.05, 60, paint(0x5a5a4a), 0, 0.02, -6));
  const kr = new THREE.Mesh(new THREE.ConeGeometry(16, 30, 7), paint(0x4a4058)); kr.position.set(2, 14, -45); zM.add(kr);
  for (const [x, z, r, h] of [[-22, -50, 10, 18], [24, -55, 12, 20]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paint(0x3a3448)); m.position.set(x, h / 2 - 1, z); zM.add(m); }
  for (const [x, z, s] of [[-3.5, -4, 1.0], [3.8, -6, 1.3], [-6, -10, 1.6]]) { const rk = ball(s, paint(0x6a6470), x, s * 0.3, z); rk.scale.set(s * 1.3, s * 0.8, s); zM.add(rk); }

  // ---- the cast ----
  const shiva = makeDoll({ skin: 0x9fb8e0, lower: 0xc98a3a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a3035, hair: 0x4a3a32, bun: true, tilak: "line", face: "calm", scale: 1.3 });
  const moonC = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16, Math.PI), lacquer(0xf4f1e4)); moonC.position.set(0.12, 0.55, 0.12); moonC.rotation.z = -0.6; shiva.head.add(moonC);
  const snake = new THREE.Group();
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 8, 26), lacquer(0x3a8a4a)); coil.rotation.x = Math.PI / 2 + 0.2; snake.add(coil);
  const hood = ball(1, lacquer(0x3a8a4a), 0.3, 0.14, 0.22); hood.scale.set(0.1, 0.13, 0.06); snake.add(hood);
  snake.position.set(0, 1.6, 0.03); shiva.squash.add(snake);
  const tri = makeTrident(2.4); tri.position.set(0, -0.66, 0.06); shiva.armL.add(tri);
  const parvati = makeDoll({ skin: 0xf1c08a, female: true, lower: 0x2f8a5a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", face: "joy", scale: 1.1 });
  parvati.crownSlot.add(makeCrown(0.8));
  const ganesha = makeGanesha({ skin: 0xf2a77a, lower: C.vermilion, hem: C.gold, band: C.gold, sashAcross: C.turmeric, scale: 1.1 });
  ganesha.crownSlot.add(makeCrown(0.95));
  const garland = new THREE.Group();
  for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2; garland.add(ball(0.07, lacquer(k % 2 ? 0xff9a2a : 0xfff2e0), Math.cos(a) * 0.5, -0.25 * (1 + Math.sin(a)) * 0.5, Math.sin(a) * 0.45)); }
  garland.position.set(0, 1.55, 0.08); ganesha.squash.add(garland);
  const kart = makeDoll({ skin: 0xf6c890, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 });
  kart.crownSlot.add(makeCrown(0.9));
  const vel = makeVel(1); vel.position.set(0, -0.66, 0.06); vel.rotation.x = Math.PI / 2; kart.armR.add(vel);
  const pk = makePeacock({ s: 1.35 });
  const actors = [shiva, parvati, ganesha, kart];
  add(...actors, pk);
  const everything = [...actors.map((a) => a.root), pk.root];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const SNOW = { ...LOOKS.day, top: 0x4a7ad0, mid: 0xdfeaf7, bot: 0xf4f8fc, fog: [0xdfeaf7, 40, 300], ground: 0xe8eef6, sun: [0xfffbe8, 1, [0.35, 0.5, -0.8], 0.7] };
  const LAMPS = { ...LOOKS.dusk, top: 0x1a1a4a, mid: 0x6a4a7a, bot: 0x3a3050, fog: [0x3a3050, 30, 200], key: [0xffc8a0, 1.8], hemi: [0xb0a0c8, 0x2a2030, 0.8], ground: 0xc8c0d8, stars: 0.5 };
  const SPACE = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x1a2a5a, key: [0xfff0d8, 2.6], hemi: [0x9cb2e6, 0x1c1e34, 1.0], sun: [0xfff2c0, 1, [0.5, 0.3, -0.8], 1.0], stars: 1 };
  const DAWN = { ...LOOKS.dawn, ground: 0x7a8a48 };
  const DUSK = { ...LOOKS.dusk, top: 0x2a2a5a, mid: 0xc86a4a, bot: 0x7a3a3a, ground: 0x5a5a4a, key: [0xff9a70, 1.8] };

  // Kartikeya astride his peacock at (x, y, z), facing yaw, rolled by roll about the world Z axis (over the globe)
  function ride(x, y, z, yaw, roll, t, fanU = 1, run = 0) {
    pk.root.visible = true; pk.root.rotation.order = "ZYX"; pk.root.position.set(x, y, z); pk.root.rotation.set(0, yaw, roll);
    pk.fan(fanU); pk.step(t * 9, run);
    show(kart); reset(kart);
    const h = pk.seat - 0.78;
    kart.root.rotation.order = "ZYX"; kart.root.position.set(x - Math.sin(roll) * h, y + Math.cos(roll) * h, z); kart.root.rotation.set(0, yaw, roll);
    arms(kart, 1.0, 0.05, 0.6, 0.1); express(kart, "joy", 1);
  }
  function parents(t, y = SY) {
    show(shiva, parvati);
    reset(shiva); place(shiva, -0.75, -1.6, 0.15, y); express(shiva, "calm", 1); arms(shiva, 0.25, 0.05, 0.35, 0.1);
    reset(parvati); place(parvati, 0.75, -1.6, -0.15, y); express(parvati, "joy", 1); arms(parvati, 0.2, 0.05, 0.25, 0.05);
  }
  function lampsOn(t, k = 1) { lamps.forEach((l, i) => l.set(k, t, i)); klight.intensity = 2.4 * k; }
  // Ganesha walking round his parents: angle a (radians) on a circle of radius r about the dais
  function circle(t, a, r = 2.5) {
    show(ganesha); reset(ganesha);
    const x = Math.sin(a) * r, z = -1.6 + Math.cos(a) * r;
    place(ganesha, x, z, a + Math.PI / 2); stride(ganesha, t * 6, 0.8, 0.03); pray(ganesha, 0.85);
  }

  const shots = [
    // 0 the hook: Kartikeya on his peacock races over the curve of the earth among the stars
    { t: 0, z: 1, look: SPACE, noGround: true, cam: [[0.0, 5.4, 13.4], [0.0, 5.3, 12.6]], at: [[0, 4.4, -3], [0, 4.4, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        const a = lerp(-0.2, 0.22, ramp(t, 0, at(0, 0.6), E.lin)); globe.rotation.x = t * 0.15;
        ride(GC.x + Math.sin(a) * (R + 0.05), GC.y + Math.cos(a) * (R + 0.05), GC.z, Math.PI / 2, -a, t, 0.12, 1);
        trail.root.position.set(GC.x + Math.sin(a) * (R + 0.2) - 6.5, GC.y + Math.cos(a) * R + 0.3, GC.z - 0.4); trail.tick(t, 1);
      } },
    // 1 the one who never left home: Ganesha walking round his parents on Kailasa, lamps in a ring
    { t: at(0, 0.6), z: 0, look: LAMPS, cam: [[0.0, 8.8, 15.6], [0.0, 8.4, 14.8]], at: [[0, 2.9, -1.6], [0, 2.9, -1.6]], fov: 36, ease: E.out2,
      act: (t) => { lampsOn(t); parents(t); circle(t, -1.2 + 1.3 * (t - at(0, 0.6))); } },
    // 2 the two sons: on Kailasa by day, Shiva and Parvati on the dais, Kartikeya and Ganesha before them, each eager
    { t: B[1][0] - 0.4, z: 0, look: SNOW, cam: [[0.6, 3.9, 14.6], [0.4, 3.8, 13.6]], at: [[0, 2.5, -0.6], [0, 2.5, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t);
        gaze(shiva, -1.2, 2.0, 1.4, 0.7); gaze(parvati, 1.2, 2.0, 1.4, 0.7);
        show(kart); reset(kart); place(kart, -1.5, 1.4, 0.35); express(kart, "joy", 1); arms(kart, 0.9, 0.05, 0.3, 0.1);
        show(ganesha); reset(ganesha); place(ganesha, 1.5, 1.4, -0.35); express(ganesha, "joy", 1); fanEars(ganesha, 0.5); arms(ganesha, 0.3, 0.1, 0.9, 0.05);
        gaze(kart, 0, 3.4, -1.6, ramp(t, B[1][0], B[1][0] + 0.6)); gaze(ganesha, 0, 3.4, -1.6, ramp(t, B[1][0], B[1][0] + 0.6));
        const turn = ramp(t, at(1, 0.6), at(1, 0.75));
        if (turn > 0) { gaze(kart, 1.3, 2.6, 1.4, turn); gaze(ganesha, -1.3, 2.6, 1.4, turn); }
      } },
    // 3 the test: the parents, close; Shiva raises his hand, Parvati smiles; whoever circles the earth first
    { t: B[2][0] - 0.4, z: 0, look: SNOW, cam: [[0.0, 3.6, 7.6], [0.0, 3.55, 6.8]], at: [[0, 3.0, -1.6], [0, 3.0, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t); arms(shiva, 0.25, 0.05, 0.4 + 0.9 * ramp(t, B[2][0], B[2][0] + 0.8, E.antic), 0.2); gaze(shiva, 0, 2.6, 6, 0.6);
        express(parvati, "laugh", win(t, at(2, 0.1), at(2, 0.4), 0.15)); gaze(parvati, 0, 2.6, 6, 0.6);
        minig.visible = true; minig.position.set(0, lerp(1.6, 2.3, ramp(t, at(2, 0.45), at(2, 0.75), E.out2)), 0.9); minig.rotation.y = t;
        minig.scale.setScalar(ramp(t, at(2, 0.45), at(2, 0.6)) * 1.2);
      } },
    // 4 Kartikeya sets off at once: his peacock's train opens and he races away down the snow
    { t: B[3][0] - 0.4, z: 0, look: SNOW, cam: [[1.6, 3.2, 10.6], [1.4, 3.1, 10.0]], at: [[0.4, 2.6, -1.4], [-1.0, 2.4, 0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[3][0] - 0.4, go = ramp(t, t0 + 0.9, B[3][1] + 1.0, E.in2), yaw = -0.75;
        ride(0.8 + Math.sin(yaw) * 12 * go, 0, -1.6 + Math.cos(yaw) * 12 * go, yaw, 0, t, ramp(t, t0, t0 + 0.7) * (1 - 0.7 * go), go > 0 ? 1 : 0);
      } },
    // 5 Ganesha bathed: waist-deep in the river at dawn, water drops rising round him
    { t: B[4][0] - 0.4, z: 2, look: DAWN, cam: [[0.6, 2.6, 7.4], [0.4, 2.55, 6.6]], at: [[0, 1.9, -4.0], [0, 1.9, -4.0]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(ganesha); reset(ganesha); place(ganesha, 0, -4.0, 0, -0.9); express(ganesha, "joy", 1); poseTrunk(ganesha, 0.7 + 0.2 * Math.sin(t * 3), 0.3, 1); setEyes(ganesha, 0.4);
        ganesha.trunkPose = { lift: 0.7, curl: 0.3, side: 1 };
        splash.root.position.set(0, 0.1, -4.0); splash.tick(t, 1);
      } },
    // 6 two seats, and asked his parents to sit: on Kailasa, Ganesha bows before the two seats, the parents upon them
    { t: at(4, 0.42), z: 0, look: SNOW, cam: [[-3.6, 3.8, 12.4], [-3.4, 3.7, 11.6]], at: [[0.7, 2.4, -0.6], [0.7, 2.4, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t); gaze(shiva, 2.0, 2.0, 0.6, 1); gaze(parvati, 2.0, 2.0, 0.6, 1);
        show(ganesha); reset(ganesha); place(ganesha, 2.0, 0.6, 0); face(ganesha, 0, -1.6); express(ganesha, "calm", 1); pray(ganesha, ramp(t, at(4, 0.45), at(4, 0.7), E.antic)); bow(ganesha, 0.3 * ramp(t, at(4, 0.6), at(4, 0.85)));
      } },
    // 7 seven times round them: high and wide, Ganesha walks the circle in the ring of lamps; he bows at the end
    { t: B[5][0] - 0.4, z: 0, look: LAMPS, cam: [[0.0, 8.8, 15.0], [0.0, 8.5, 14.2]], at: [[0, 2.3, -1.6], [0, 2.3, -1.6]], fov: 36, ease: E.lin,
      act: (t) => {
        lampsOn(t); parents(t);
        const t0 = B[5][0] - 0.4, w = clamp((t - t0) / (at(5, 0.6) - t0));
        if (w < 1) circle(t, -0.6 + w * Math.PI * 2 * 1.5);
        else { show(ganesha); reset(ganesha); place(ganesha, 0, 1.5, Math.PI); pray(ganesha, 1); bow(ganesha, 0.45 * ramp(t, at(5, 0.62), at(5, 0.8), E.antic)); }
      } },
    // 8 the merit of circling the earth: Ganesha, close, a small globe of light turning over his raised hand
    { t: B[6][0] - 0.4, z: 0, look: LAMPS, cam: [[0.4, 3.2, 8.8], [0.3, 3.15, 8.0]], at: [[0, 2.5, 1.0], [0, 2.5, 1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        lampsOn(t);
        show(ganesha); reset(ganesha); place(ganesha, 0, 1.0, 0.1); express(ganesha, "calm", 1); fanEars(ganesha, 0.4); arms(ganesha, 0.3, 0.05, 1.1 * ramp(t, B[6][0], B[6][0] + 0.8, E.antic), 0.25);
        minig.visible = true; minig.position.set(-0.85, 3.1 + 0.06 * Math.sin(t * 2), 1.3); minig.rotation.y = t * 1.2; minig.scale.setScalar(0.8 * ramp(t, B[6][0] + 0.3, B[6][0] + 0.9));
      } },
    // 9 Shiva and Parvati agreed: the parents bless him, both hands raised, lamps bright
    { t: B[7][0] - 0.4, z: 0, look: LAMPS, cam: [[0.0, 3.4, 8.6], [0.0, 3.35, 7.8]], at: [[0, 2.8, -1.6], [0, 2.8, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        lampsOn(t); parents(t);
        const up = ramp(t, B[7][0], B[7][0] + 0.9, E.antic);
        arms(shiva, 0.25, 0.05, 0.4 + 0.9 * up, 0.2); express(parvati, "laugh", up); arms(parvati, 0.2 + 0.8 * up, 0.1, 0.2, 0.05);
        gaze(shiva, 0, 2.0, 1.4, 1); gaze(parvati, 0, 2.0, 1.4, 1);
      } },
    // 10 married to Siddhi and Buddhi: Ganesha garlanded by the fire, two tall lamps beside him, petals falling
    { t: at(7, 0.42), z: 0, look: LAMPS, cam: [[0.0, 3.6, 9.8], [0.0, 3.5, 9.0]], at: [[0, 2.5, -0.4], [0, 2.5, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        lampsOn(t); petals.tick(t, 1);
        kunda.visible = kfire.root.visible = true; kfire.tick(t);
        wives.forEach((w, i) => { w.l.root.visible = w.st.visible = true; w.l.set(1.4, t, i); });
        show(ganesha); reset(ganesha); place(ganesha, 0, -0.5, 0); garland.visible = true; express(ganesha, "joy", 1); pray(ganesha, ramp(t, at(7, 0.45), at(7, 0.7), E.antic)); fanEars(ganesha, 0.6);
      } },
    // 11 Kartikeya returned and left for the Krauncha mountain: dusk, he walks away beside his peacock, head bowed
    { t: B[8][0] - 0.4, z: 3, look: DUSK, cam: [[-1.4, 2.8, 9.6], [-1.2, 2.9, 8.8]], at: [[0.6, 2.4, -2.0], [0.6, 2.6, -2.0]], fov: 36, ease: E.lin,
      act: (t) => {
        const w = ramp(t, B[8][0] - 0.4, B[8][1] + 1.4, E.lin), turn = ramp(t, at(8, 0.2), at(8, 0.4));
        pk.root.visible = true; pk.root.position.set(1.9, 0, lerp(-1.0, -4.0, w)); pk.root.rotation.set(0, Math.PI, 0); pk.fan(0); pk.step(t * 5, 1);
        show(kart); reset(kart); place(kart, 0.4, lerp(-0.6, -3.6, w), lerp(0.4, Math.PI, turn)); stride(kart, t * 5, 0.8, 0.04);
        express(kart, "grief", 1); bow(kart, 0.15); arms(kart, 0.3, 0.05, 0.6, 0.1);
      } },
    // 12 which would you choose: Kartikeya with his peacock's train open on one side, Ganesha on the other, Kailasa at dusk
    { t: B[9][0] - 0.5, z: 0, look: LAMPS, cam: [[0.0, 3.0, 12.4], [0.0, 3.05, 13.0]], at: [[0, 2.2, 0.4], [0, 2.25, 0.4]], fov: 36, ease: E.io,
      act: (t) => {
        lampsOn(t);
        pk.root.visible = true; pk.root.position.set(-2.0, 0, -0.6); pk.root.rotation.set(0, 0.35, 0); pk.fan(1); pk.step(0, 0);
        show(kart); reset(kart); place(kart, -1.2, 1.2, 0.25); express(kart, "joy", 1); arms(kart, 1.0, 0.05, 0.3, 0.1);
        show(ganesha); reset(ganesha); place(ganesha, 1.4, 1.0, -0.25); express(ganesha, "joy", 1); fanEars(ganesha, 0.5); pray(ganesha, 0.6);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.order = "XYZ"; d.root.rotation.set(0, 0, 0); d.tilt.position.set(0, 0, 0); setEyes(d, 1); }
    pk.root.rotation.order = "XYZ"; pk.root.rotation.set(0, 0, 0); pk.rest();
    ganesha.trunkPose = null;
    lamps.forEach((l, i) => l.set(0, t, i)); klight.intensity = 0;
    petals.tick(t, 0); trail.tick(t, 0); splash.tick(t, 0);
    kunda.visible = kfire.root.visible = false;
    wives.forEach((w) => { w.l.root.visible = w.st.visible = false; });
    minig.visible = false; minig.scale.setScalar(1); garland.visible = false;
    globe.rotation.set(0, 0, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Shiva", shiva], ["Parvati", parvati], ["Ganesha", ganesha], ["Kartikeya", kart]] };
}
