// Day 8, Mahabharata: Kunti's secret son (Adi Parva, Sambhava Parva, section 111 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The birth is told by a light in a cradle; the river is a basket drifting away, never a child in danger.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeLamp, makePalace, makeRiver, makeMotes, makeVessel, makeCradle, makeHut, makeChariot, makeBasket, makeHalo, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day008-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zR = st.zone(); // 0 the river
  const zP = st.zone(); // 1 the courtyard of Kuntibhoja's palace
  const zT = st.zone(); // 2 Kunti's terrace, facing the sunrise
  const zB = st.zone(); // 3 a chamber at night
  const zY = st.zone(); // 4 the charioteer's yard
  const zK = st.zone(); // 5 a hill at sunset
  const zF = st.zone(); // 6 tomorrow: a forest
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const KSKIN = 0xe9b27a;

  // ---- the river: water running towards the camera, reeds and trees on both banks ----
  const river = makeRiver(8, 220, 0x2f6fa8, 0xbfe2f2);
  river.mesh.position.set(0, 0.03, -60);
  zR.add(river.mesh);
  for (const [x, z, h, hex] of [[-6.5, -6, 6, 0x2f9e58], [-8, -16, 8, 0x2c8a4c], [-9, 2, 6, 0x2f9e58], [6.8, -9, 7, 0x2c8a4c], [8.5, -20, 9, 0x2f9e58], [7.5, 1, 6, 0xf7a8c4], [-7, -30, 9, 0x2c8a4c], [7, -34, 8, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zR.add(tr); }
  for (let k = 0; k < 26; k++) { const sx = k % 2 ? 1 : -1; zR.add(cyl(0.03, 0.045, 0.7 + 0.5 * hash(k, 3), lacquer(0x6a8a3a), sx * (4.15 + 0.4 * hash(k, 1)), 0.4, 4 - k * 1.1, 5)); }
  const basket = makeBasket({ skin: KSKIN });
  zR.add(basket.root);
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.025, 6, 30), new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.5, fog: false }));
  ripple.rotation.x = Math.PI / 2;
  zR.add(ripple);

  // ---- the courtyard: the palace hall, a guest seat for the sage ----
  zP.add(makePalace());
  const plight = new THREE.PointLight(0xffc880, 0, 18, 1.6);
  plight.position.set(0, 3.4, -5);
  const vessel = makeVessel(0.55, { body: C.gold, lidHex: 0xfff6e6 }).root;
  const mantra = makeGlow(0xffe9a0, 0.9);
  const mantraMotes = makeMotes({ n: 40, w: 1.6, h: 1.8, d: 1.2, hex: 0xffe08a, size: 0.08, rise: 0.3, sway: 0.15 });
  zP.add(plight, vessel, mantra, mantraMotes.root);

  // ---- the terrace: a balustrade, the dawn sky and the sun rising over far hills ----
  zT.add(box(12, 0.3, 9, paint(0xe9dcc0), 0, 0.15, -1), box(12, 1.0, 0.3, paint(0xd9c3a0), 0, 0.8, -5.3));
  for (let k = -5; k <= 5; k++) zT.add(cyl(0.12, 0.14, 1.0, paint(0xf4e7d3), k * 1.1, 0.8, -5.05, 8));
  for (const [x, z, r, hex] of [[-14, -40, 11, 0x9a7a8a], [10, -46, 14, 0x8a6a7a], [26, -38, 9, 0x9a7a8a], [-30, -44, 12, 0x8a6a7a]]) { const m = ball(r, paint(hex), x, -r * 0.4, z); m.scale.set(r * 1.5, r, r); zT.add(m); }
  for (const x of [-5.6, 5.6]) zT.add(cyl(0.3, 0.34, 5.4, paint(0xe6d3ac), x, 2.85, -4.6, 14), ball(0.36, metal(C.gold, 0.4), x, 5.7, -4.6));
  const sunRays = makeMotes({ n: 80, w: 5, h: 4.5, d: 3, hex: 0xfff0b0, size: 0.1, rise: 0.25, sway: 0.2 });
  sunRays.root.position.set(0.6, 0.3, -1.6);
  const sunFlash = makeGlow(0xfff2c0, 9);
  sunFlash.position.set(0.6, 2.4, -1.4);
  const tlight = new THREE.PointLight(0xffd890, 0, 14, 1.4);
  tlight.position.set(0.4, 2.8, 0.6);
  const palms = makeGlow(0xfff0b0, 0.7);
  zT.add(sunRays.root, sunFlash, tlight, palms);

  // ---- the chamber at night: a bed, two lamps, a cradle that glows ----
  zB.add(box(30, 11, 0.5, paint(0x3a2a52), 0, 5.5, -6.4), box(9, 0.05, 8, lacquer(0x7a1524), 0, 0.03, -1.5));
  const bLamps = [[-2.6, -2.8], [3.0, -3.6]].map(([x, z]) => { const l = makeLamp(4.5); l.root.position.set(x, 1.8, z); zB.add(l.root, cyl(0.1, 0.26, 1.8, metal(C.gold, 0.4), x, 0.9, z, 10)); return l; });
  for (const x of [-5.4, 5.8]) zB.add(cyl(0.45, 0.5, 9, paint(0x5a3a62), x, 4.5, -4.2, 16));
  const cradle = makeCradle(KSKIN, C.gold);
  cradle.root.position.set(0.9, 0, -0.6);
  cradle.root.rotation.y = -0.35;
  for (const sx of [-1, 1]) cradle.head.add(ball(0.06, metal(C.gold, 0.2), sx * 0.255, -0.06, 0.03));
  const cGlow = makeGlow(0xffe6a0, 2.2);
  cGlow.position.set(0.9, 1.5, -0.55);
  const clight = new THREE.PointLight(0xffd080, 0, 10, 1.4);
  clight.position.set(0.9, 1.9, 0.2);
  zB.add(cradle.root, cGlow, clight);

  // ---- the charioteer's yard: a hut, a chariot, a tree ----
  zY.add(box(14, 0.06, 10, paint(0xc9a96a), 0, 0.03, -1));
  const hut = makeHut(1.3); hut.position.set(-3.6, 0, -5.4); zY.add(hut);
  const car = makeChariot({ body: C.maroon, rail: C.gold });
  car.root.position.set(3.4, 0, -4.6); car.root.rotation.y = -0.5;
  zY.add(car.root);
  for (const [x, z, h, hex] of [[-8, -12, 8, 0x2f9e58], [8, -14, 9, 0x2c8a4c], [0.5, -16, 7, 0xf7a8c4]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zY.add(tr); }

  // ---- the hill at sunset ----
  const hill = ball(1, paint(0x8a5a3a), 0, -9.6, -1); hill.scale.set(14, 10, 12);
  zK.add(hill);
  for (const [x, z, r, hex] of [[-20, -50, 12, 0x6a3a4a], [16, -56, 15, 0x5a2a3a], [0, -70, 20, 0x4a2a3a]]) { const m = ball(r, paint(hex), x, -r * 0.4, z); m.scale.set(r * 1.6, r, r); zK.add(m); }

  // ---- tomorrow: a forest at dusk ----
  zF.add(box(30, 0.05, 30, paint(0x4a5a2a), 0, 0.02, -4));
  for (const [x, z, h, hex] of [[-4.5, -5, 7, 0x2c8a4c], [5, -7, 8, 0x2f9e58], [-7, -13, 9, 0x2c8a4c], [3, -15, 10, 0x2f9e58], [-1, -22, 9, 0x2c8a4c], [8, -20, 8, 0x2c8a4c], [-10, -4, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zF.add(tr); }
  const fGlow = makeGlow(0xffd08a, 6); fGlow.position.set(1.5, 2.4, -14); fGlow.material.opacity = 0.35;
  zF.add(fGlow);

  // ---- the cast ----
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const durvasa = makeDoll({ skin: 0xc98f5a, lower: 0xd98a2b, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xe9e4dc, beard: 0xe9e4dc, bun: true, tilak: "line", face: "stern", scale: 1.15 });
  const surya = makeDoll({ skin: 0xf6c25a, lower: C.vermilion, upper: 0xffe08a, hem: C.gold, band: C.gold, sashAcross: C.vermilion, tilak: "line", face: "calm", scale: 1.3 });
  surya.crownSlot.add(makeCrown(1.05));
  const halo = makeHalo({ r: 0.78 });
  halo.root.position.set(0, 0.1, -0.55);
  surya.head.add(halo.root);
  const radha = makeDoll({ skin: 0xd9a070, female: true, lower: 0x2f8a5a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const adhi = makeDoll({ skin: 0xc98f5a, lower: 0xf2b01e, upper: 0xfff6e6, hem: C.maroon, band: C.maroon, hair: 0x2a1a12, beard: 0x2a1a12, tilak: "line", scale: 1.05 });
  const turban = turned([[0, 0], [0.4, 0], [0.44, 0.12], [0.4, 0.26], [0.22, 0.34], [0, 0.35]], lacquer(0xfff6e6), 20);
  turban.position.y = -0.1;
  adhi.crownSlot.add(turban);
  const boy = makeDoll({ skin: KSKIN, lower: C.vermilion, upper: 0xf0b030, hem: C.gold, band: C.gold, tilak: "line", scale: 0.62 });
  const armourMat = metal(C.gold, 0.22);
  const boyPlate = ball(1, armourMat, 0, 1.25, 0.1); boyPlate.scale.set(0.5, 0.36, 0.44); boy.squash.add(boyPlate);
  const karna = makeDoll({ skin: KSKIN, lower: C.maroon, upper: 0xf0b030, hem: C.gold, band: C.gold, tilak: "line", scale: 1.25 });
  karna.crownSlot.add(makeCrown(0.95));
  const plate = ball(1, armourMat, 0, 1.25, 0.1); plate.scale.set(0.52, 0.38, 0.46); karna.squash.add(plate);
  for (const d of [boy, karna]) for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16), metal(C.gold, 0.2)); ring.position.set(sx * 0.43, -0.2, 0.04); ring.rotation.y = Math.PI / 2; d.head.add(ring); }
  const kbow = makeBow(1.15); kbow.position.set(0, -0.62, 0.06); karna.armL.add(kbow);
  const pandu = makeDoll({ skin: 0xf6e8d4, lower: C.indigo, upper: 0xfff6e6, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.15 });
  pandu.crownSlot.add(makeCrown(1));
  const pbow = makeBow(1.15); pbow.position.set(0, -0.62, 0.06); pandu.armL.add(pbow);
  const carried = makeVessel(0.42, { body: C.gold, lidHex: 0xfff6e6 }).root;
  carried.position.set(0, 1.02, 0.62);
  kunti.squash.add(carried);
  const actors = [kunti, durvasa, surya, radha, adhi, boy, karna, pandu];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAWN = { ...LOOKS.dawn, ground: 0x9aa86a };
  const COURT = LOOKS.gold, KEY = [0.35, 0.6, 0.72];
  const SUNRISE = { ...LOOKS.dawn, sun: [0xfff3cf, 1, [0.12, 0.2, -0.97], 1.8], ground: 0xd9c3a0 };
  const BLAZE = { ...LOOKS.gold, sun: [0xffffff, 1, [0, 0.2, -0.98], 1.9], ground: 0xe9d3a0 };
  const CHAMBER = { top: 0x141030, mid: 0x3a2a5a, bot: 0x201630, fog: [0x2a1c3e, 26, 150], key: [0xffc090, 1.7], hemi: [0xb090c0, 0x201420, 0.85], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x3a2a40 };
  const KEYIN = [0.25, 0.6, 0.76];
  const PREDAWN = { ...mixLook(LOOKS.night, LOOKS.dawn, 0.35), top: 0x1a2a6a, ground: 0x4a5a5a };
  const DAY = { ...LOOKS.day, ground: 0x8fb05a };
  const YARD = { ...LOOKS.day, ground: 0xc9a96a };
  const SUNSET = { ...LOOKS.dusk, sun: [0xff8a3c, 1, [0.15, 0.24, -0.96], 2.0], ground: 0x8a5a3a };
  const FOREST = { ...LOOKS.dusk, top: 0x2a2a5a, mid: 0xd98a5a, ground: 0x4a5a2a, sun: [0xff8a3c, 0.8, [0.2, 0.14, -0.97], 1.0] };

  // the basket on the river: s is how far it has come down the water (0 far upstream, 1 near the camera)
  function float(t, x, z) { basket.root.position.set(x + 0.08 * Math.sin(t * 0.9), 0.02 + 0.03 * Math.sin(t * 2.1), z); basket.root.rotation.set(0.05 * Math.sin(t * 1.7), 0.25 * Math.sin(t * 0.4), 0.06 * Math.sin(t * 1.3 + 1)); }

  const shots = [
    // 0 the hook: a basket with a shining baby drifts down a river at dawn, towards us
    { t: 0, z: 0, look: DAWN, cam: [[0.5, 1.45, 5.6], [0.35, 1.3, 4.6]], at: [[0, 0.75, -0.6], [0, 0.6, 0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const s = ramp(t, 0, 4.2, E.lin);
        float(t, 0.2, lerp(-3.4, 1.0, s));
        basket.glow.material.opacity = 0.35 + 0.1 * Math.sin(t * 3);
        ripple.visible = true; ripple.position.set(basket.root.position.x, 0.05, basket.root.position.z); const r = (t * 0.6) % 1; ripple.scale.setScalar(0.8 + 0.9 * r); ripple.material.opacity = 0.45 * (1 - r);
      } },
    // 1 and the Sun god came to her: light floods a terrace and Surya stands in it, Kunti before him
    { t: at(0, 0.67), z: 2, look: BLAZE, keyDir: [0.1, 0.5, 0.86], cam: [[1.2, 2.8, 11.5], [0.9, 2.7, 10.2]], at: [[0.3, 3.0, -1.6], [0.3, 2.95, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(0, 0.67), f = ramp(t, t0, t0 + 0.5);
        sunFlash.visible = true; sunFlash.material.opacity = 0.75 * (1 - f) + 0.12;
        tlight.intensity = 3;
        sunRays.tick(t, 1);
        show(surya, kunti);
        reset(surya); place(surya, 0.6, -2.0, -0.15); arms(surya, 0.4, 0.2, 0.9, 0.3); halo.rays.rotation.z = t * 0.25;
        reset(kunti); place(kunti, -1.3, 0.6, 2.6); express(kunti, "wonder", 1); pray(kunti, 0.3); gaze(kunti, 0.6, 3.6, -2.0, 1);
      } },
    // 2 Kunti served the sage Durvasa: in the palace courtyard she brings him a pot of food and bows
    { t: B[1][0] - 0.4, z: 1, look: COURT, keyDir: KEY, cam: [[0.5, 2.6, -0.2], [0.3, 2.55, -1.4]], at: [[0, 2.55, -9.6], [0, 2.5, -9.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[1][0] - 0.4, step = ramp(t, t0, t0 + 1.6, E.glide), give = ramp(t, t0 + 1.4, t0 + 2.4, E.antic);
        plight.intensity = 2.4;
        show(durvasa, kunti);
        reset(durvasa); place(durvasa, -1.1, -10.2, 0.55); express(durvasa, "stern", 1 - give * 0.8); arms(durvasa, 0.15, 0.05); gaze(durvasa, 0.9, 2.0, -9.2, 1);
        reset(kunti); place(kunti, lerp(1.6, 0.9, step), lerp(-8.2, -9.3, step), -0.85); stride(kunti, t * 6.5, 1 - step, 0.05); arms(kunti, 1.1, -0.15, 1.1, -0.15); bow(kunti, 0.25 * give);
        carried.visible = true;
      } },
    // 3 so well that he gave her a gift: the sage raises his hand in blessing, she joins her palms
    { t: at(1, 0.69), z: 1, look: COURT, keyDir: KEY, cam: [[0.7, 2.6, -1.4], [0.5, 2.55, -2.2]], at: [[-0.1, 2.75, -9.6], [-0.1, 2.7, -9.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(1, 0.69), bless = ramp(t, t0 + 0.1, t0 + 0.8, E.antic);
        plight.intensity = 2.4;
        show(durvasa, kunti, vessel);
        vessel.position.set(-0.3, 0.05, -9.2); vessel.rotation.y = 0;
        reset(durvasa); place(durvasa, -1.1, -10.2, 0.55); express(durvasa, "joy", bless, "stern"); arms(durvasa, 0.15, 0.05, 0.2 + 1.5 * bless, 0.1); gaze(durvasa, 0.9, 2.0, -9.2, 1);
        reset(kunti); place(kunti, 0.9, -9.3, -0.85); pray(kunti, bless); bow(kunti, 0.2 * bless); gaze(kunti, -1.1, 2.6, -10.2, 0.8);
      } },
    // 4 a mantra: he leans close and a light passes from his hand to hers
    { t: B[2][0] - 0.4, z: 1, look: COURT, keyDir: KEY, cam: [[0.5, 2.5, -2.2], [0.4, 2.45, -3.0]], at: [[-0.1, 2.55, -9.7], [-0.1, 2.5, -9.7]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[2][0] - 0.4, pass = ramp(t, t0 + 0.4, at(2, 0.6), E.io);
        plight.intensity = 2.0;
        show(durvasa, kunti);
        reset(durvasa); place(durvasa, -0.9, -10.0, 0.7); express(durvasa, "calm", 1); bow(durvasa, 0.12); arms(durvasa, 0.15, 0.05, 1.3, 0.05); gaze(durvasa, 0.7, 2.0, -9.3, 1);
        reset(kunti); place(kunti, 0.7, -9.3, -0.8); pray(kunti, 0.85); express(kunti, "wonder", ramp(t, t0 + 0.6, t0 + 1.2)); gaze(kunti, -0.1, 1.8, -9.6, 1);
        mantra.visible = true; mantra.position.set(lerp(-0.45, 0.45, pass), lerp(1.95, 1.65, pass) + 0.12 * Math.sin(pass * Math.PI), lerp(-9.45, -9.0, pass)); mantra.material.opacity = 0.42;
        mantraMotes.root.position.set(0, 1.0, -9.5); mantraMotes.tick(t, 0.8);
      } },
    // 5 and give her a son: Kunti alone, a small warm light between her palms
    { t: at(2, 0.74), z: 1, look: COURT, keyDir: KEY, cam: [[0.4, 2.1, -4.9], [0.3, 2.05, -5.4]], at: [[0.7, 1.95, -9.3], [0.7, 1.9, -9.3]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 2.0;
        show(kunti);
        reset(kunti); place(kunti, 0.7, -9.3, -0.1); pray(kunti, 1); express(kunti, "wonder", 1); gaze(kunti, 0.7, 1.9, -8.6, 1);
        mantra.visible = true; mantra.position.set(0.7, 1.9, -8.75); mantra.material.opacity = 0.32 + 0.08 * Math.sin(t * 4);
      } },
    // 6 curious, she spoke the words and called the Sun: from behind her, the sun on the horizon, her palms rise
    { t: B[3][0] - 0.4, z: 2, look: SUNRISE, cam: [[-1.6, 2.3, 5.4], [-1.3, 2.4, 4.6]], at: [[0.4, 2.4, -6], [0.4, 2.5, -6]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(SUNRISE, BLAZE, ramp(t, at(3, 0.5), B[3][1] + 0.6)),
      act: (t) => {
        const call = ramp(t, B[3][0], at(3, 0.6), E.antic);
        show(kunti);
        reset(kunti); place(kunti, -0.2, 0.6, Math.PI - 0.35); pray(kunti, 1 - 0.3 * call); arms(kunti, 1.25 + 0.9 * call, -0.4 + 0.15 * call, 1.25 + 0.9 * call, -0.4 + 0.15 * call); gaze(kunti, 0, 2.6, -30, call);
        sunRays.tick(t, ramp(t, at(3, 0.6), B[3][1]));
      } },
    // 7 Surya stood before her: in a blaze of light, a god with a sun disc behind his head
    { t: B[4][0] - 0.4, z: 2, look: BLAZE, keyDir: [0.2, 0.55, 0.81], cam: [[0.3, 2.9, 10.6], [0.2, 2.85, 9.4]], at: [[0.4, 3.4, -1.8], [0.4, 3.35, -1.8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[4][0] - 0.4, f = ramp(t, t0, t0 + 0.8);
        sunFlash.visible = true; sunFlash.material.opacity = 0.6 * (1 - f) + 0.1;
        tlight.intensity = 3; sunRays.tick(t, 1);
        show(surya, kunti);
        reset(surya); place(surya, 0.6, -2.0, 0.15); arms(surya, 0.3, 0.15); halo.rays.rotation.z = t * 0.25; gaze(surya, -0.8, 2.0, 0.8, 0.8);
        reset(kunti); place(kunti, -0.8, 0.8, Math.PI * 0.82); arms(kunti, 0.5, 0.1);
      } },
    // 8 afraid, she begged his pardon: her face, fear, then she joins her palms and bows
    { t: at(4, 0.48), z: 2, look: BLAZE, keyDir: [-0.4, 0.5, 0.77], cam: [[1.1, 2.2, 4.0], [0.95, 2.15, 3.4]], at: [[-0.8, 2.2, 0], [-0.8, 2.15, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(4, 0.48), beg = ramp(t, t0 + 0.4, t0 + 1.2, E.antic);
        tlight.intensity = 2.4;
        show(kunti);
        reset(kunti); place(kunti, -0.8, 0.0, 0.5); express(kunti, "fear", 1); pray(kunti, beg); bow(kunti, 0.3 * beg); gaze(kunti, 0.6, 3.8, -2.4, 1 - 0.6 * beg);
      } },
    // 9 a god's coming can never be in vain: Surya, calm, his hand raised, the rays of his disc turning
    { t: B[5][0] - 0.4, z: 2, look: BLAZE, keyDir: [0.2, 0.55, 0.81], cam: [[0.6, 3.3, 4.9], [0.5, 3.25, 4.2]], at: [[0.6, 3.25, -2.0], [0.6, 3.2, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[5][0] - 0.4, raise = ramp(t, t0 + 0.3, t0 + 1.1, E.antic);
        tlight.intensity = 2.2;
        show(surya);
        reset(surya); place(surya, 0.6, -2.0, 0.05); express(surya, "calm", 1); arms(surya, 0.3, 0.15, 0.3 + 1.25 * raise, 0.25); halo.rays.rotation.z = t * 0.25; gaze(surya, 0.3, 2.6, 2, 1);
      } },
    // 10 her son was born shining: a lamp-lit chamber, a cradle full of light, Kunti bends over it
    { t: B[6][0] - 0.4, z: 3, look: CHAMBER, keyDir: KEYIN, cam: [[0.4, 2.6, 7.4], [0.3, 2.5, 6.4]], at: [[0.3, 2.0, -0.8], [0.3, 1.95, -0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        bLamps.forEach((l, k) => l.set(1, t, k));
        cGlow.visible = true; cGlow.material.opacity = 0.42 + 0.06 * Math.sin(t * 3); clight.intensity = 3.2;
        show(kunti, cradle.root);
        cradle.rock.rotation.z = 0.05 * Math.sin(t * 1.6);
        reset(kunti); place(kunti, -0.7, -0.9, 0.9); express(kunti, "wonder", 1 - ramp(t, at(6, 0.3), at(6, 0.6)) * 0.6); bow(kunti, 0.15); arms(kunti, 0.8, 0.1, 0.8, 0.1); gaze(kunti, 0.9, 1.2, -0.5, 1);
      } },
    // 11 with natural armour and earrings: close into the cradle, the baby in gold
    { t: at(6, 0.48), z: 3, look: CHAMBER, keyDir: KEYIN, cam: [[1.3, 2.4, 2.4], [1.15, 2.3, 1.9]], at: [[0.9, 1.15, -0.5], [0.9, 1.15, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        bLamps.forEach((l, k) => l.set(1, t, k));
        cGlow.visible = true; cGlow.material.opacity = 0.3 + 0.05 * Math.sin(t * 3); clight.intensity = 2.6;
        show(cradle.root);
        cradle.rock.rotation.z = 0.04 * Math.sin(t * 1.6);
      } },
    // 12 afraid of her family, Kunti gave the baby to the water: before dawn she stands at the bank, the basket drifts away
    { t: B[7][0] - 0.4, z: 0, look: PREDAWN, cam: [[-0.6, 2.3, 7.6], [-0.8, 2.25, 6.8]], at: [[-3.2, 1.7, -2.0], [-3.0, 1.55, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const t0 = B[7][0] - 0.4, s = ramp(t, at(7, 0.35), B[7][1] + 1.6, E.in2);
        float(t, lerp(-3.0, 0.8, s), lerp(-1.5, 6.5, s));
        basket.glow.material.opacity = 0.3;
        show(kunti);
        reset(kunti); place(kunti, -4.0, -2.3, 0.75); express(kunti, "grief", ramp(t, t0, t0 + 0.8)); arms(kunti, 1.1 - 0.7 * s, 0.05); bow(kunti, 0.2 * (1 - s)); gaze(kunti, basket.root.position.x, 0.3, basket.root.position.z, 1);
      } },
    // 13 Radha and her husband, a charioteer: downstream in daylight, they lift the basket from the water
    { t: B[8][0] - 0.4, z: 0, look: DAY, cam: [[1.6, 2.6, 10.6], [1.3, 2.5, 9.6]], at: [[-0.1, 2.0, 0.2], [-0.1, 1.95, 0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const t0 = B[8][0] - 0.4, lift = ramp(t, t0 + 0.6, t0 + 1.9, E.io);
        show(radha, adhi);
        reset(radha); place(radha, -0.75, 0.6, 0.35); bow(radha, 0.25 * (1 - lift)); arms(radha, 0.9 + 0.3 * lift, -0.2, 0.9 + 0.3 * lift, -0.2); express(radha, "wonder", 1 - ramp(t, at(8, 0.2), at(8, 0.35)) * 0.7); gaze(radha, -0.5, 1.4, 1.6, 1);
        reset(adhi); place(adhi, 1.15, 0.2, -0.5); arms(adhi, 0.5, 0.1, 0.9, 0.2); gaze(adhi, -0.5, 1.6, 1.4, 1);
        const hx = lerp(-1.6, -0.5, lift), hz = lerp(1.0, 1.5, lift);
        basket.root.position.set(hx, lerp(0.03, 1.0, lift), hz); basket.root.rotation.set(0, 0, 0.04 * Math.sin(t * 2) * (1 - lift)); basket.glow.material.opacity = 0.3;
      } },
    // 14 raised him as Vasusena: the boy in his armour between them in the charioteer's yard
    { t: at(8, 0.4), z: 4, look: YARD, cam: [[0.4, 2.3, 9.8], [0.3, 2.25, 8.8]], at: [[0, 2.05, -1.2], [0, 2.0, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.4), k = ramp(t, t0 + 0.2, t0 + 0.9, E.antic);
        show(radha, adhi, boy);
        reset(boy); place(boy, 0, -0.6, 0); express(boy, "joy", 1); gaze(boy, 0, 2.5, 8, 1);
        reset(radha); place(radha, -1.25, -1.2, 0.35); arms(radha, 0.15, 0.05, 0.4 + 0.5 * k, -0.35); gaze(radha, 0, 1.2, -0.6, 1);
        reset(adhi); place(adhi, 1.35, -1.4, -0.35); arms(adhi, 0.4 + 0.5 * k, -0.3, 0.15, 0.05); gaze(adhi, 0, 1.2, -0.6, 1);
      } },
    // 15 the world would call him Karna: the grown warrior on a hill against the setting sun, his armour glinting
    { t: at(8, 0.72), z: 5, look: SUNSET, keyDir: [0.4, 0.45, 0.8], cam: [[1.4, 1.9, 9.4], [1.0, 2.0, 8.2]], at: [[0, 3.3, -1.0], [0, 3.35, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(karna);
        reset(karna); place(karna, 0, -1.0, 0.25, 0.35); express(karna, "calm", 1); arms(karna, 0.9, 0.1, 0.25, 0.05); gaze(karna, 1.4, 2.6, 9.4, ramp(t, at(8, 0.74), at(8, 0.9)));
      } },
    // 16 tomorrow: the curse on King Pandu. A king with his bow drawn in a forest at dusk
    { t: B[9][0] - 0.45, z: 6, look: FOREST, cam: [[2.4, 2.4, 9.6], [2.0, 2.35, 8.6]], at: [[0.0, 2.3, -1.0], [0.0, 2.25, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[9][0] - 0.45, draw = ramp(t, t0 + 0.4, t0 + 1.4, E.antic);
        show(pandu);
        reset(pandu); place(pandu, 0.2, -1.0, -1.2); arms(pandu, 1.5, 0.05, 1.5 - 0.15 * draw, -0.35 * draw); express(pandu, "stern", draw); gaze(pandu, -8, 2.2, -4, 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    vessel.visible = false; carried.visible = false; cradle.root.visible = false;
    mantra.visible = false; mantraMotes.tick(t, 0); sunRays.tick(t, 0); sunFlash.visible = false; palms.visible = false;
    ripple.visible = false;
    plight.intensity = 0; tlight.intensity = 0; clight.intensity = 0; cGlow.visible = false;
    bLamps.forEach((l) => l.set(0));
    halo.rays.rotation.z = 0;
    cradle.rock.rotation.z = 0;
    basket.root.position.set(0, 0.02, -4); basket.root.rotation.set(0, 0, 0); basket.glow.material.opacity = 0.35;
    vessel.position.set(0, 0, 0); vessel.rotation.set(0, 0, 0);
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
