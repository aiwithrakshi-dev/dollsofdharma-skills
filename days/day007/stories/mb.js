// Day 7, Mahabharata: Gandhari ties the blindfold (Adi Parva, Sambhava Parva, section 110 in Ganguli; CE 1.103.13-14).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The blindfold is a dark strip of cloth: in her hands, folded, then a band over her eyes for the rest of the reel.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeLamp, makePalace, makeBanner, makeLinga, makeLotus, makeKunda, makeFire, makeRiver, makeMotes, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day007-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zC = st.zone(); // 0 Gandhari's chamber at night
  const zG = st.zone(); // 1 a terrace in the hills of Gandhara
  const zS = st.zone(); // 2 a Shiva shrine at dawn
  const zH = st.zone(); // 3 the hall at Hastinapura
  const zW = st.zone(); // 4 the wedding fire
  const zT = st.zone(); // 5 a terrace where the days pass
  const zR = st.zone(); // 6 tomorrow: a river at dawn
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const TY = 0.3;
  const SILK = 0x3a2a5a;

  // ---- the chamber: a plum wall with a lit window, two lamps on stands, dust turning in the lamplight ----
  zC.add(box(30, 11, 0.5, paint(0x5a3048), 0, 5.5, -7.4), box(9, 0.05, 9, lacquer(0x7a1524), 0, 0.03, -1.5));
  const win1 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshBasicMaterial({ color: 0x2a3a7a, fog: false }));
  win1.position.set(-3.2, 4.0, -7.1);
  zC.add(win1, box(2.8, 0.25, 0.4, metal(C.gold, 0.4), -3.2, 5.7, -7.0), box(2.8, 0.25, 0.4, metal(C.gold, 0.4), -3.2, 2.3, -7.0));
  const lamps = [[-2.7, -2.6], [2.9, -3.4]].map(([x, z]) => { const l = makeLamp(4.5); l.root.position.set(x, 1.8, z); zC.add(l.root, cyl(0.1, 0.26, 1.8, metal(C.gold, 0.4), x, 0.9, z, 10)); return l; });
  for (const x of [-5.4, 5.8]) zC.add(cyl(0.45, 0.5, 9, paint(0x6a3a52), x, 4.5, -5, 16));
  const clight = new THREE.PointLight(0xffb878, 0, 16, 1.5);
  clight.position.set(-0.4, 3.0, 3.4);
  const dust = makeMotes({ n: 70, w: 7, h: 4.6, d: 5, hex: 0xffd9a0, size: 0.07, rise: 0.1, sway: 0.3 });
  dust.root.position.set(0, 0.6, -1.4);
  zC.add(clight, dust.root);
  const sideTable = group2(box(1.0, 0.08, 0.7, lacquer(C.maroon), 0, 1.0, 0), cyl(0.08, 0.12, 1.0, metal(C.gold, 0.4), 0, 0.5, 0, 10));
  sideTable.position.set(-1.25, 0, 0.35);
  zC.add(sideTable);
  function group2(...o) { const g = new THREE.Group(); o.forEach((x) => g.add(x)); return g; }

  // ---- Gandhara: a terrace in the hills ----
  zG.add(box(14, 0.3, 10, paint(0xd9c9a8), 0, 0.15, -1));
  for (const [x, z, r, hex] of [[-9, -22, 9, 0x7a6a8a], [8, -26, 12, 0x6a5a7a], [-1, -34, 15, 0x5a4a6a], [18, -20, 8, 0x7a6a8a], [-19, -24, 10, 0x6a5a7a]]) { const m = ball(r, paint(hex), x, -r * 0.35, z); m.scale.set(r * 1.4, r, r); zG.add(m); }
  for (const sx of [-1, 1]) zG.add(cyl(0.3, 0.34, 5.4, paint(0xe6d3ac), sx * 3.6, 2.85, -3.4, 14), ball(0.36, metal(C.gold, 0.4), sx * 3.6, 5.7, -3.4));
  const gBanners = [-3.6, 3.6].map((x) => { const b = makeBanner(C.indigo, 3.4); b.root.position.set(x, 0.3, -2.4); if (x > 0) b.root.rotation.y = Math.PI; zG.add(b.root); return b; });

  // ---- the shrine: a stone platform, a linga, a lotus and two lamps, trees behind ----
  zS.add(box(8, 0.4, 6, paint(0xb8ab98), 0, 0.2, -0.5), box(8.4, 0.1, 6.4, paint(0x8a7e6e), 0, 0.05, -0.5));
  const linga = makeLinga();
  linga.position.set(-1.45, 0.4, -0.8); linga.scale.setScalar(1.25);
  const lotus = makeLotus(0.32, 0xf7a8c4);
  lotus.position.set(-0.4, 0.4, 0.3);
  const sLamps = [[-2.7, -0.2], [0.3, -2.0]].map(([x, z]) => { const l = makeLamp(2.6); l.root.position.set(x, 0.4, z); zS.add(l.root); return l; });
  zS.add(linga, lotus);
  for (const [x, z, h, hex] of [[-6.5, -9, 8, 0x2f9e58], [5.5, -10, 9, 0x2c8a4c], [-9, -16, 10, 0x2f9e58], [9, -6, 7, 0xf7a8c4], [-10, -5, 7, 0x2c8a4c]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zS.add(tr); }
  const boonGlow = makeGlow(0xfff0c0, 3);
  const boonSparks = makeMotes({ n: 100, w: 3.4, h: 3.6, d: 2.6, hex: 0xffe08a, size: 0.11, rise: 0.35, sway: 0.18 });
  boonSparks.root.position.set(1.2, 0.4, 0.4);
  zS.add(boonGlow, boonSparks.root);
  const SY = 0.4;

  // ---- the hall at Hastinapura ----
  zH.add(makePalace());
  const hBanners = [[-3.7, 3.2, C.indigo], [3.7, 3.2, C.turmeric], [-3.7, -5.2, C.turmeric], [3.7, -5.2, C.indigo]].map(([x, z, hex]) => { const b = makeBanner(hex, 4.8); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zH.add(b.root); return b; });
  const hlight = new THREE.PointLight(0xffc880, 0, 18, 1.6);
  hlight.position.set(0, 3.6, -4);
  zH.add(hlight);

  // ---- the wedding: a fire altar, four posts with garlands, night ----
  const kunda = makeKunda(0.8);
  kunda.position.set(0, 0, -1.6);
  const fire = makeFire(0.9);
  fire.root.position.set(0, 0.6, -1.6);
  zW.add(kunda, fire.root, box(10, 0.06, 8, lacquer(0x9a1f2c), 0, 0.03, -1));
  for (const [x, z] of [[-3.4, -4.6], [3.4, -4.6], [-4.6, 0.4], [4.6, 0.4]]) {
    zW.add(cyl(0.16, 0.2, 5.2, lacquer(C.turmeric), x, 2.6, z, 12), ball(0.24, metal(C.gold, 0.4), x, 5.3, z));
    const g = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.08, 8, 20), lacquer(0xff8a3c)); g.position.set(x, 3.9, z); zW.add(g);
  }
  const flight = new THREE.PointLight(0xffa050, 0, 14, 1.6);
  flight.position.set(0, 1.8, -0.6);
  zW.add(flight);

  // ---- the terrace where the days pass ----
  zT.add(box(12, 0.3, 9, paint(0xe9dcc0), 0, 0.15, -1), box(12, 1.0, 0.3, paint(0xd9c3a0), 0, 0.8, -4.3));
  for (let k = -5; k <= 5; k++) zT.add(cyl(0.12, 0.14, 1.0, paint(0xf4e7d3), k * 1.1, 0.8, -4.05, 8));
  for (const [x, z, h, hex] of [[-8, -14, 8, 0x2f9e58], [7.5, -15, 9, 0xf7a8c4], [-12, -24, 10, 0x2c8a4c], [13, -10, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zT.add(tr); }

  // ---- tomorrow: a river at dawn and a basket on the water ----
  const river = makeRiver(9, 160, 0x2f6fa8, 0xbfe2f2);
  river.mesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2); river.mesh.position.set(0, 0.03, -4.6);
  zR.add(river.mesh);
  for (const [x, z, h, hex] of [[-7, -13, 7, 0x2f9e58], [-9.5, -2, 6, 0x2c8a4c], [-12, -20, 8, 0x2f9e58], [9, -14, 8, 0x2c8a4c], [9.5, -1, 6, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zR.add(tr); }
  for (let k = 0; k < 12; k++) { if (k > 3 && k < 9) continue; zR.add(cyl(0.03, 0.04, 0.8 + 0.4 * hash(k, 3), lacquer(0x6a8a3a), -4.6 + 0.55 * k + 0.3 * hash(k, 1), 0.4, -0.1 - 0.4 * hash(k, 2), 5)); }
  const basket = new THREE.Group();
  basket.add(turned([[0, 0], [0.42, 0], [0.55, 0.12], [0.58, 0.3], [0.5, 0.32], [0.46, 0.16], [0, 0.14]], lacquer(0xc9a060), 18));
  const bCloth = ball(1, lacquer(0xd8322a), 0, 0.3, 0); bCloth.scale.set(0.36, 0.12, 0.3);
  const bGlow = makeGlow(0xfff0b0, 1.6); bGlow.position.y = 0.4; bGlow.material.opacity = 0.4;
  basket.add(bCloth, bGlow);
  zR.add(basket);

  // ---- the cast ----
  const gandhari = makeDoll({ skin: 0xf6d2a8, female: true, lower: 0x1fa3a3, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.06, 8, 26), lacquer(SILK));
  band.rotation.x = Math.PI / 2; band.scale.set(1, 1, 1.7); band.position.y = 0.035;
  gandhari.head.add(band);
  const cloth = box(0.9, 0.12, 0.05, lacquer(SILK), 0, 1.12, 0.66);
  gandhari.squash.add(cloth);
  const subala = makeDoll({ skin: 0xe9c08a, lower: 0x6a3fa0, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xd9d4cc, beard: 0xd9d4cc, tilak: "line", scale: 1.15 });
  subala.crownSlot.add(makeCrown(1));
  const envoy = makeDoll({ skin: 0xd9a070, lower: C.turmeric, upper: 0xfff6e6, hem: C.vermilion, band: C.vermilion, tilak: "line", scale: 0.95 });
  const bh = makeDoll({ skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.3 });
  bh.crownSlot.add(makeCrown(1.05));
  const dhrita = makeDoll({ skin: C.skin, lower: C.turmeric, upper: 0xfffaf0, hem: C.gold, sashAcross: C.vermilion, tilak: "line", face: "calm", scale: 1.15 });
  dhrita.crownSlot.add(makeCrown(1));
  const shakuni = makeDoll({ skin: 0xe2b27e, lower: 0x2f6a4a, upper: 0xd9e6c8, hem: C.gold, sashAcross: 0x8a3fb0, hair: 0x1a1216, beard: 0x1a1216, tilak: "line", face: "calm", scale: 1.05 });
  shakuni.crownSlot.add(makeCrown(0.85));
  const dice = [0, 1].map((k) => { const d = box(0.17, 0.17, 0.17, lacquer(0xfff6e6), 0.07 * (k ? 1 : -1), -0.7, 0.08); shakuni.armR.add(d); return d; });
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const actors = [gandhari, subala, envoy, bh, dhrita, shakuni, kunti];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const CHAMBER = { top: 0x1a1030, mid: 0x4a2a4a, bot: 0x2a1626, fog: [0x3a1c34, 26, 150], key: [0xffc090, 1.8], hemi: [0xc890a0, 0x241420, 0.9], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x4a2a38 };
  const KEYIN = [0.25, 0.6, 0.76];
  const HILLS = { ...LOOKS.dusk, ground: 0x8a7a6a };
  const SHRINE = { ...mixLook(LOOKS.dawn, LOOKS.night, 0.42), ground: 0x7f9f5a };
  const HALL = LOOKS.gold, KEY = [0.35, 0.6, 0.72];
  const DUSKHALL = mixLook(LOOKS.gold, LOOKS.night, 0.45);
  const WEDDING = { ...LOOKS.night, top: 0x0b1440, mid: 0x3a2a6a, bot: 0x2a1a30, ground: 0x4a2a30, key: [0xffb070, 1.6], hemi: [0xc8a0b0, 0x2a1420, 0.8], stars: 0.8 };
  const DAYS = [{ ...LOOKS.dawn, ground: 0xb9a05c }, { ...LOOKS.day, ground: 0xb9a05c }, { ...LOOKS.dusk, ground: 0x9a6a44 }, { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x4a4a5a, key: [0xa9bcff, 1.9] }];
  const RIVER = { ...LOOKS.dawn, ground: 0x9aa86a };

  // Gandhari with the cloth: hold 0..1 lifts it from her chest to her eyes, tied 0..1 is the knot (the band shows).
  function holdCloth(t, hold, fold = 0) {
    const tied = hold >= 0.98;
    cloth.visible = !tied;
    band.visible = tied;
    const fx = fold < 0.5 ? lerp(1, 0.5, ramp(fold, 0.1, 0.4)) : lerp(0.5, 0.26, ramp(fold, 0.6, 0.9));
    cloth.scale.set(fx, 1, 1 / fx);
    cloth.position.set(0, 1.12 + 0.78 * hold, 0.66 - 0.22 * hold);
    const out = -0.2 - 0.18 * (1 - fx) + 0.1 * hold;
    if (!tied) arms(gandhari, 0.9 + 1.0 * hold, out, 0.9 + 1.0 * hold, out);
  }
  function chamber(t) { lamps.forEach((l, k) => l.set(1, t, k)); clight.intensity = 3.4 + 0.5 * Math.sin(t * 11); dust.tick(t, 0.9); }
  function hall(t, k = 2.4) { hlight.intensity = k; hBanners.forEach((b, i) => b.wave(t, i)); }

  const shots = [
    // 0 the hook: in a lamp-lit room a bride lifts a dark strip of cloth to her own eyes; the blind prince stands behind her in the shadows
    { t: 0, z: 0, look: CHAMBER, keyDir: KEYIN, cam: [[0.4, 2.35, 7.6], [0.2, 2.3, 6.2]], at: [[0.3, 2.7, -1], [0.25, 2.65, -1]], fov: 36, ease: E.out2,
      act: (t) => {
        chamber(t);
        show(gandhari, dhrita);
        reset(dhrita); place(dhrita, 1.9, -4.6, -0.25); setEyes(dhrita, 0); arms(dhrita, 0.45, 0.1, 0.45, 0.1); dhrita.head.rotation.x = -0.08;
        reset(gandhari); place(gandhari, -0.15, 0, 0.12);
        const hold = ramp(t, 0.7, 2.4, E.io);
        holdCloth(t, hold);
        if (hold >= 0.98) { arms(gandhari, 0.35 * (1 - ramp(t, 2.4, 3.2)), 0.05); express(gandhari, "calm", ramp(t, 2.4, 3.2)); }
      } },
    // 1 Gandhari, princess of Gandhara: the terrace in the hills at dusk
    { t: B[1][0] - 0.4, z: 1, look: HILLS, cam: [[1.2, 3.4, 15.5], [0.8, 3.0, 12.5]], at: [[0, 2.6, -0.6], [0, 2.6, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        gBanners.forEach((b, i) => b.wave(t, i));
        show(gandhari, subala);
        reset(gandhari); place(gandhari, 0.9, 0.3, -0.15, TY); arms(gandhari, 0.25, 0.05);
        reset(subala); place(subala, -1.0, -0.6, 0.3, TY); arms(subala, 0.15, 0.05); gaze(subala, 0.9, 2.3, 0.3, 0.7);
      } },
    // 2 the daughter of King Subala: he lays a hand towards her, she bows to him
    { t: at(1, 0.62), z: 1, look: HILLS, cam: [[0.4, 2.9, 9.2], [0.2, 2.85, 8.2]], at: [[-0.1, 3.0, -0.2], [-0.1, 2.95, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(1, 0.62), k = ramp(t, t0 + 0.2, t0 + 0.9, E.antic);
        gBanners.forEach((b, i) => b.wave(t, i));
        show(gandhari, subala);
        reset(subala); place(subala, -1.0, -0.4, 0.55, TY); arms(subala, 0.15, 0.05, 0.15 + 0.95 * k, 0.15); gaze(subala, 0.9, 2.2, 0.3, 1);
        reset(gandhari); place(gandhari, 0.9, 0.3, -0.5, TY); pray(gandhari, k); bow(gandhari, 0.18 * k); gaze(gandhari, -1.0, 2.6, -0.4, 0.8);
      } },
    // 3 she had worshipped Shiva: the shrine at dawn
    { t: B[2][0] - 0.4, z: 2, look: SHRINE, cam: [[0.6, 2.3, 8.8], [0.4, 2.2, 7.4]], at: [[-0.05, 2.4, -0.2], [-0.05, 2.35, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        sLamps.forEach((l, k) => l.set(1, t, k));
        show(gandhari);
        reset(gandhari); place(gandhari, 0.85, 0.35, -1.05, SY); pray(gandhari, ramp(t, B[2][0] - 0.2, B[2][0] + 0.6, E.antic)); bow(gandhari, 0.1); setEyes(gandhari, 1 - 0.85 * ramp(t, B[2][0] + 0.6, B[2][0] + 1.0));
      } },
    // 4 and won a boon: a hundred sons. A light comes down and a hundred sparks rise round her.
    { t: at(2, 0.66), z: 2, look: SHRINE, cam: [[1.7, 2.4, 5.8], [1.5, 2.35, 5.1]], at: [[1.2, 2.95, 0.1], [1.2, 2.9, 0.1]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.66), d = ramp(t, t0, t0 + 0.8, E.out2), sp = ramp(t, t0 + 0.5, t0 + 1.3);
        sLamps.forEach((l, k) => l.set(1, t, k));
        show(gandhari);
        reset(gandhari); place(gandhari, 1.25, 0.35, -0.75, SY); pray(gandhari, 1 - 0.4 * sp); express(gandhari, "wonder", sp); gaze(gandhari, 1.0, 4.5, 0.6, sp);
        boonGlow.visible = true; boonGlow.position.set(1.2, lerp(6.5, 3.4, d), 0.4); boonGlow.material.opacity = 0.45 * (1 - 0.6 * sp);
        boonSparks.tick(t, sp);
      } },
    // 5 Bhishma asked for her hand: in the hall he sends an envoy, who bows
    { t: B[3][0] - 0.4, z: 3, look: HALL, keyDir: KEY, cam: [[0.3, 2.7, 6.2], [0.2, 2.6, 4.8]], at: [[0.1, 3.75, -8.2], [0.1, 3.7, -8.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const send = ramp(t, B[3][0] + 0.2, B[3][0] + 0.9, E.antic);
        hall(t);
        show(bh, envoy);
        reset(bh); place(bh, -1.2, -8.4, 0.85); arms(bh, 0.12, 0.05, 0.12 + 1.3 * send, 0.35); gaze(bh, 1.2, 1.9, -7.6, 1);
        reset(envoy); place(envoy, 1.2, -7.6, -0.9); pray(envoy, 0.9); bow(envoy, 0.3 * send); gaze(envoy, -1.2, 3.0, -8.4, 0.6);
      } },
    // 6 for the blind prince Dhritarashtra: he stands before the throne, his eyes closed, his hands a little forward
    { t: at(3, 0.47), z: 3, look: HALL, keyDir: KEY, cam: [[0.6, 2.6, -3.4], [0.4, 2.55, -4.4]], at: [[0, 2.85, -11.2], [0, 2.8, -11.2]], fov: 36, ease: E.out2,
      act: (t) => {
        hall(t);
        show(dhrita);
        reset(dhrita); place(dhrita, 0, -11.2, 0); setEyes(dhrita, 0); arms(dhrita, 0.55 + 0.08 * Math.sin(t * 1.6), 0.12, 0.5 + 0.08 * Math.sin(t * 1.6 + 1.4), 0.12);
        dhrita.head.rotation.x = -0.1; dhrita.head.rotation.y = 0.22 * Math.sin(t * 0.8);
      } },
    // 7 her father hesitated, because the prince was blind
    { t: B[4][0] - 0.4, z: 1, look: HILLS, cam: [[-0.4, 2.8, 9.0], [-0.3, 2.75, 8.0]], at: [[0, 2.9, -0.2], [0, 2.85, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const doubt = ramp(t, B[4][0], B[4][0] + 0.7);
        gBanners.forEach((b, i) => b.wave(t, i));
        show(subala, envoy);
        reset(envoy); place(envoy, 1.1, 0.5, -0.7, TY); pray(envoy, 0.9); bow(envoy, 0.15); gaze(envoy, -0.9, 2.6, -0.4, 0.8);
        reset(subala); place(subala, -0.9, -0.4, 0.75, TY); express(subala, "stern", doubt); arms(subala, 0.12, 0.05, 0.12 + 1.2 * doubt, -0.25 * doubt);
        gaze(subala, -1.6, 1.8, 2.5, doubt); subala.head.rotation.y += 0.18 * Math.sin((t - B[4][0]) * 5) * win(t, B[4][0] + 0.8, at(4, 0.5), 0.3);
      } },
    // 8 then agreed, for the good name of the Kurus: he turns back, opens his hands, nods
    { t: at(4, 0.53), z: 1, look: HILLS, cam: [[0.5, 2.8, 8.6], [0.3, 2.75, 7.6]], at: [[0, 2.9, -0.2], [0, 2.85, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(4, 0.53), yes = ramp(t, t0 + 0.1, t0 + 0.8, E.antic);
        gBanners.forEach((b, i) => b.wave(t, i));
        show(subala, envoy);
        reset(subala); place(subala, -0.9, -0.4, 0.75, TY); express(subala, "joy", yes, "stern"); arms(subala, 0.12 + 0.9 * yes, 0.05 + 0.35 * yes);
        gaze(subala, 1.1, 2.0, 0.5, 1); subala.head.rotation.x += 0.12 * Math.max(0, Math.sin((t - t0) * 6)) * ramp(t, t0 + 0.8, t0 + 1.2) * (1 - ramp(t, t0 + 2.2, t0 + 2.6));
        reset(envoy); place(envoy, 1.1, 0.5, -0.7, TY); pray(envoy, 1); bow(envoy, 0.3 * yes); gaze(envoy, -0.9, 2.6, -0.4, 0.8);
      } },
    // 9 when Gandhari heard: in her room a maid tells her; her face falls, then she reaches for the cloth on the table
    { t: B[5][0] - 0.4, z: 0, look: CHAMBER, keyDir: KEYIN, cam: [[0.6, 2.3, 6.6], [0.4, 2.25, 5.6]], at: [[-0.3, 2.55, -0.4], [-0.3, 2.5, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const hear = ramp(t, B[5][0], B[5][0] + 0.6), take = ramp(t, at(5, 0.2), at(5, 0.4), E.io);
        chamber(t);
        show(gandhari, sideTable);
        reset(gandhari); place(gandhari, 0.2, -0.2, -0.25 * (1 - take)); express(gandhari, "grief", hear * (1 - 0.5 * take));
        gaze(gandhari, -1.5, 1.6, 0.4, 0.5 * hear * (1 - take));
        if (take < 0.5) { cloth.visible = true; cloth.position.set(-1.25 - 0.2, 1.08, 0.35 + 0.2); arms(gandhari, 0.12, 0.05, 0.2 + 0.9 * take, 0.05 + 0.4 * take); gandhari.squash.remove(cloth); zC.add(cloth); }
        else { if (cloth.parent !== gandhari.squash) gandhari.squash.add(cloth); holdCloth(t, 0); }
      } },
    // 10 folded it many times: close on her hands
    { t: at(5, 0.45), z: 0, look: CHAMBER, keyDir: KEYIN, cam: [[0.25, 1.9, 5.2], [0.15, 1.85, 4.6]], at: [[0, 1.7, 0], [0, 1.7, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        chamber(t);
        show(gandhari);
        reset(gandhari); place(gandhari, 0, 0, 0); express(gandhari, "calm", 1); gandhari.head.rotation.x = 0.25;
        holdCloth(t, 0, ramp(t, at(5, 0.47), at(5, 0.73), E.lin));
      } },
    // 11 and bound her own eyes
    { t: at(5, 0.74), z: 0, look: CHAMBER, keyDir: KEYIN, cam: [[0.25, 2.1, 4.8], [0.15, 2.05, 4.2]], at: [[0, 2.35, 0], [0, 2.3, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.74), hold = ramp(t, t0 + 0.05, t0 + 1.0, E.io);
        chamber(t);
        show(gandhari);
        reset(gandhari); place(gandhari, 0, 0, 0); express(gandhari, "calm", 1);
        holdCloth(t, hold, 1);
        if (hold >= 0.98) arms(gandhari, 0.5 * (1 - ramp(t, t0 + 1.0, t0 + 1.6)), 0.05);
        setEyes(gandhari, 1 - ramp(t, t0 + 0.6, t0 + 0.9));
      } },
    // 12 she had resolved never to surpass her husband: the two of them at the wedding fire, both unseeing
    { t: B[6][0] - 0.4, z: 4, look: WEDDING, cam: [[0.3, 2.8, 12.4], [0.2, 2.7, 11.0]], at: [[0, 2.7, -0.4], [0, 2.65, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.tick(t); flight.intensity = 3.2 + 0.6 * Math.sin(t * 13);
        show(gandhari, dhrita);
        reset(gandhari); place(gandhari, -1.0, 0.4, 0.3); band.visible = true; express(gandhari, "calm", 1); pray(gandhari, 0.85);
        reset(dhrita); place(dhrita, 1.05, 0.2, -0.3); setEyes(dhrita, 0); pray(dhrita, 0.85); gaze(dhrita, -1.0, 2.0, 0.4, 0.5);
      } },
    // 13 she kept it on for the rest of her life: on a terrace, the days go by around her
    { t: B[7][0] - 0.4, z: 5, look: DAYS[0], cam: [[0.3, 2.4, 8.6], [0.2, 2.35, 7.6]], at: [[0, 2.8, -1], [0, 2.75, -1]], fov: 36, ease: E.lin,
      lookAt: (t) => { const u = clamp((t - (B[7][0] - 0.4)) / (B[8][0] - B[7][0])) * 3; const i = Math.min(2, Math.floor(u)); return mixLook(DAYS[i], DAYS[i + 1], u - i); },
      act: (t) => {
        show(gandhari);
        reset(gandhari); place(gandhari, 0, -1.4, 0, TY); band.visible = true; express(gandhari, "calm", 1); arms(gandhari, 0.3, 0.05); gandhari.head.rotation.x = -0.08;
      } },
    // 14 her brother Shakuni brought her to the Kurus: they walk up the hall, he leads her by the hand
    { t: B[8][0] - 0.4, z: 3, look: HALL, keyDir: [0.3, 0.6, -0.72], cam: [[0.1, 3.0, -13.2], [0.0, 2.9, -12.6]], at: [[0, 2.6, -3.2], [0, 2.55, -4.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[8][0] - 0.4, go = ramp(t, t0, at(8, 0.6) + 0.1, E.glide), z = lerp(0.5, -5.6, go);
        hall(t);
        show(shakuni, gandhari);
        reset(shakuni); place(shakuni, -0.7, z - 0.35, Math.PI); stride(shakuni, t * 6.5, 1 - ramp(t, at(8, 0.5), at(8, 0.6)), 0.06); arms(shakuni, shakuni.armL.rotation.x * -1, 0.05, 0.9, 0.35); express(shakuni, "calm", 1);
        reset(gandhari); place(gandhari, 0.65, z + 0.25, Math.PI); band.visible = true; express(gandhari, "calm", 1); stride(gandhari, t * 6.5 + 1.2, 0.6 * (1 - ramp(t, at(8, 0.5), at(8, 0.6))), 0.03); arms(gandhari, 0.15, 0.05, 0.75, 0.3);
      } },
    // 15 and gave her away: he places her hand towards the blind prince; Bhishma looks on
    { t: at(8, 0.61), z: 3, look: HALL, keyDir: KEY, cam: [[0.1, 2.9, 4.6], [0.05, 2.85, 3.6]], at: [[0, 3.0, -8], [0, 2.95, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.61), give = ramp(t, t0 + 0.1, t0 + 0.9, E.antic);
        hall(t);
        show(shakuni, gandhari, dhrita);
        reset(dhrita); place(dhrita, 1.2, -8.3, -0.55); setEyes(dhrita, 0); arms(dhrita, 0.2 + 0.7 * give, 0.1, 0.12, 0.05);
        reset(gandhari); place(gandhari, -0.05, -7.7, 0.55); band.visible = true; express(gandhari, "calm", 1); arms(gandhari, 0.12, 0.05, 0.3 + 0.7 * give, -0.05);
        reset(shakuni); place(shakuni, -1.25, -7.2, 0.65); express(shakuni, "calm", 1); arms(shakuni, 0.12, 0.05, 0.4 + 0.9 * give, -0.2); gaze(shakuni, 1.2, 2.6, -8.3, 1);
      } },
    // 16 remember his name: Shakuni alone, the light going down, two dice in his hand, a look to us
    { t: at(8, 0.87), z: 3, look: DUSKHALL, keyDir: KEY, cam: [[-0.6, 2.45, -1.6], [-0.9, 2.45, -2.6]], at: [[-1.45, 2.6, -7.2], [-1.45, 2.55, -7.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.87), turn = ramp(t, t0 + 0.1, t0 + 0.7, E.antic), roll = Math.sin((t - t0) * 9);
        hall(t, 1.2);
        show(shakuni);
        reset(shakuni); place(shakuni, -1.45, -7.2, 0.55 - 0.45 * turn); express(shakuni, "anger", 0.55 * turn, "calm"); arms(shakuni, 0.12, 0.05, 1.25 + 0.06 * roll, -0.35);
        gaze(shakuni, -0.6, 2.45, -1.6, turn);
        dice.forEach((d, k) => { d.rotation.set(t * 3 + k, t * 2.2 + k * 1.3, 0); });
      } },
    // 17 tomorrow: Kunti's secret son. A young woman by a river at dawn, a basket on the water
    { t: B[9][0] - 0.45, z: 6, look: RIVER, cam: [[0.7, 2.4, 8.6], [0.6, 2.35, 7.4]], at: [[0.6, 2.2, -1.6], [0.6, 2.15, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const drift = ramp(t, B[9][0], 60, E.lin);
        basket.position.set(0.9 + 1.4 * drift, 0.06 + 0.04 * Math.sin(t * 2.1), -2.8 - 0.6 * drift); basket.rotation.y = 0.3 * t;
        show(kunti);
        reset(kunti); place(kunti, -0.2, 1.0, 0.3); pray(kunti, 0.7); express(kunti, "grief", 0.6); gaze(kunti, 0.9 + 1.4 * drift, 0.2, -2.8 - 0.6 * drift, 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    sideTable.visible = false;
    hlight.intensity = 0; clight.intensity = 0; flight.intensity = 0;
    lamps.forEach((l) => l.set(0)); sLamps.forEach((l) => l.set(0));
    dust.tick(t, 0); boonSparks.tick(t, 0); boonGlow.visible = false;
    for (const d of [gandhari, dhrita, subala]) setEyes(d, 1);
    if (cloth.parent !== gandhari.squash) gandhari.squash.add(cloth);
    band.visible = false; cloth.visible = false; cloth.scale.set(1, 1, 1); cloth.position.set(0, 1.12, 0.66);
    dice.forEach((d) => d.rotation.set(0, 0, 0));
    basket.position.set(0.9, 0.06, -2.8); basket.rotation.set(0, 0, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
