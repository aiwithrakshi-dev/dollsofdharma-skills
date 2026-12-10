// Day 9, Ramayana: Give me Rama for ten nights (Valmiki Ramayana, Bala Kanda, sargas 18 to 22).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// v3 look: the hook and the names are laid behind the dolls by main.js, so every name shot frames the head high, inside
// the band from about 530 to 850 px (at.y = head centre - 0.105 x the camera distance).
// The rakshasas are shapes against the fire, never a fight; the earth's trembling is the hall shaking and dust falling.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeLamp, makePalace, makeKunda, makeFire, makeMotes, makeCloud, makeHut, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day009-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 Dasharatha's hall in Ayodhya
  const zY = st.zone(); // 1 the sage's sacrifice in the forest at night
  const zG = st.zone(); // 2 the heaven of the gods
  const zF = st.zone(); // 3 the forest road at dusk
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const RAMA = 0x5f86c8, FAIR = 0xf1c08a;

  // ---- the hall: pillars, the throne, lamps, a carpet ----
  const hall = makePalace();
  zH.add(hall);
  const hLamps = [[-1.9, -10.6], [1.9, -10.6], [-1.9, -5.6], [1.9, -5.6]].map(([x, z]) => { const l = makeLamp(3.6); l.root.position.set(x, 1.6, z); zH.add(l.root, cyl(0.09, 0.24, 1.6, metal(C.gold, 0.4), x, 0.8, z, 12)); return l; });
  const hlight = new THREE.PointLight(0xffb070, 3.0, 18, 1.5); hlight.position.set(0, 3.4, -9.0); zH.add(hlight);
  const dust = makeMotes({ n: 120, w: 6, h: 6, d: 9, hex: 0xffe6b8, size: 0.06, rise: 0, fall: 0.9, sway: 0.25 });
  dust.root.position.set(0, 0.2, -9);
  const glowV = makeGlow(0xff6a3a, 5.5); // the sage's anger
  zH.add(dust.root, glowV);

  // ---- the sacrifice at night: a fire altar, a hut, two rakshasa shapes against the flames ----
  zY.add(box(40, 0.05, 40, paint(0x3a3226), 0, 0.02, -6));
  const kunda = makeKunda(0.8); kunda.position.set(0, 0, -2.6);
  const fire = makeFire(0.95); fire.root.position.set(0, 0.6, -2.6);
  const ylight = new THREE.PointLight(0xff9a4a, 4, 14, 1.5); ylight.position.set(0, 2.2, -1.6);
  const hut = makeHut(1.3); hut.position.set(-4.2, 0, -7.6);
  zY.add(kunda, fire.root, ylight, hut);
  for (const [x, z, h] of [[-7, -10, 8], [6.5, -9, 9], [2, -15, 10], [-11, -4, 8], [10, -5, 8]]) { const tr = makeTree(h, 0x1f4a3a); tr.position.set(x, 0, z); zY.add(tr); }
  const ash = makeMotes({ n: 80, w: 5, h: 6, d: 3, hex: 0xffb060, size: 0.07, rise: 0.6, sway: 0.3 });
  ash.root.position.set(0, 0.8, -2.6);
  zY.add(ash.root);

  // ---- heaven: clouds at the sides, a pool of light ----
  zG.add(box(30, 0.05, 30, paint(0xdfe4f6), 0, 0.02, -4));
  for (const [x, y, z, s] of [[-6.5, 1.2, -3, 2.2], [6.8, 1.5, -5, 2.6], [-8.5, 3.5, -11, 3], [8.5, 4, -13, 3.2], [0, 1, -17, 3.6]]) { const c = makeCloud(s); c.position.set(x, y, z); zG.add(c); }

  // ---- the forest road at dusk ----
  zF.add(box(40, 0.05, 60, paint(0x5a6a3a), 0, 0.02, -10), box(3.2, 0.06, 60, paint(0xb9935c), 0, 0.04, -10));
  for (const [x, z, h, hex] of [[-3.8, -4, 7, 0x2c8a4c], [3.9, -6, 8, 0x2f9e58], [-4.6, -12, 9, 0x2c8a4c], [4.4, -14, 9, 0x2c8a4c], [-4.0, -20, 10, 0x2f9e58], [4.2, -22, 10, 0x2c8a4c], [-7, 2, 7, 0x2f9e58], [7.5, 1, 7, 0x2c8a4c]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zF.add(tr); }
  const sparks = makeMotes({ n: 90, w: 2.4, h: 4, d: 2.4, hex: 0xffe9a0, size: 0.09, rise: 0.7, sway: 0.4 });
  const gift = makeGlow(0xffe2a0, 2.2);
  zF.add(sparks.root, gift);

  // ---- the cast ----
  const dasha = makeDoll({ skin: C.skin, lower: C.maroon, upper: C.turmeric, hem: C.gold, sashAcross: C.ivory, hair: 0xe9e4dc, beard: 0xe9e4dc, tilak: "line", scale: 1.2 });
  dasha.crownSlot.add(makeCrown(1));
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0x9a9a9a, beard: 0x9a9a9a, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const vasi = makeDoll({ skin: 0xc98f5a, lower: 0xd98a2b, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xe9e4dc, beard: 0xe9e4dc, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  const rama = makeDoll({ skin: RAMA, lower: C.turmeric, upper: 0xfff3c4, hem: C.vermilion, band: C.vermilion, sashAcross: C.vermilion, tilak: "line", scale: 0.92 });
  rama.crownSlot.add(makeCrown(0.85));
  const laks = makeDoll({ skin: FAIR, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 0.88 });
  laks.crownSlot.add(makeCrown(0.8));
  const rbow = makeBow(1.0); rbow.position.set(0, -0.62, 0.06); rama.armL.add(rbow);
  const lbow = makeBow(0.95); lbow.position.set(0, -0.62, 0.06); laks.armL.add(lbow);
  const demon = (x) => { const d = makeDoll({ skin: 0x2a2236, lower: 0x1a1420, upper: 0x2a2236, hem: 0x5a1020, band: 0x5a1020, hair: 0x0a0a10, face: "anger", scale: 1.45 }); for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 12), lacquer(0xe9e0cc)); h.position.set(sx * 0.2, 0.42, 0.05); h.rotation.z = -sx * 0.35; d.head.add(h); } return d; };
  const maricha = demon(), subahu = demon();
  const god = (lower, upper) => { const d = makeDoll({ skin: 0xf6d2a9, lower, upper, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.9)); return d; };
  const gods = [god(C.indigo, 0xfff3c4), god(C.vermilion, 0xfff3c4), god(0x2f8a5a, 0xfff3c4)];
  const actors = [dasha, visva, vasi, rama, laks, maricha, subahu, ...gods];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const HALL = { ...LOOKS.gold, top: 0x7a3a1a, mid: 0xe9a860, bot: 0xb9703a, fog: [0xc9884a, 24, 160], key: [0xffd6a0, 2.4], hemi: [0xffe0b8, 0x6a3a20, 0.85], ground: 0x9a1f2c };
  const PALE = mixLook(HALL, LOOKS.night, 0.45);
  const RAGE = { ...HALL, top: 0x3a0a0a, mid: 0xc8402a, bot: 0x6a1a10, fog: [0x8a2a1a, 18, 120], key: [0xff8a5a, 2.6], hemi: [0xff9a7a, 0x2a0a0a, 0.7] };
  const QUAKE = mixLook(RAGE, LOOKS.night, 0.35);
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, fog: [0x1a2448, 20, 140], ground: 0x3a3226 };
  const HEAVEN = { ...LOOKS.heaven, ground: 0xdfe4f6 };
  const DUSK = { ...LOOKS.dusk, top: 0x2a2a6a, mid: 0xf09a5a, ground: 0x5a6a3a };
  const KEY = [0.35, 0.6, 0.72];

  // the hall's lamps, and a shake for the trembling earth (k 0..1), put back every frame in poseAt
  function hallOn(t, k = 1) { hLamps.forEach((l, i) => l.set(1, t, i)); hlight.intensity = 3.0 * k + 0.4 * Math.sin(t * 11); }
  function shake(t, k) { zH.position.set(0.05 * k * Math.sin(t * 37), 0.03 * k * Math.abs(Math.sin(t * 29)), 0.04 * k * Math.sin(t * 23 + 1)); }

  const shots = [
    // 0 the hook: the sage, close and low, his hand raised, asking; the throne glows far behind him
    { t: 0, z: 0, look: HALL, keyDir: KEY, cam: [[0.9, 2.1, 1.2], [0.7, 2.15, 0.2]], at: [[0, 1.85, -7.6], [0, 1.85, -7.6]], fov: 36, ease: E.out2,
      act: (t) => {
        hallOn(t);
        const ask = ramp(t, 2.6, 3.6, E.antic);
        show(visva, dasha);
        reset(visva); place(visva, 0, -7.6, 0); express(visva, "stern", ramp(t, 2.5, 3.3)); arms(visva, 0.25, 0.05, 0.35 + 1.15 * ask, 0.12); gaze(visva, 0.8, 2.2, 0.5, 1);
        reset(dasha); place(dasha, -0.4, -11.9, 0.1); express(dasha, "calm", 1);
      } },
    // 1 Dasharatha welcomes him, hands joined, and promises anything: the king close, the sage a blur beyond
    { t: B[1][0] - 0.35, z: 0, look: HALL, keyDir: KEY, cam: [[-0.6, 2.2, -2.6], [-0.5, 2.25, -3.4]], at: [[0.3, 1.8, -11.4], [0.3, 1.8, -11.4]], fov: 36, ease: E.out2,
      act: (t) => {
        hallOn(t);
        const t0 = B[1][0] - 0.35, j = ramp(t, t0 + 0.3, t0 + 1.2, E.antic), open = ramp(t, at(1, 0.55), at(1, 0.75), E.antic);
        show(dasha, rama);
        reset(dasha); place(dasha, 0.3, -11.4, 0.15); express(dasha, "laugh", 0.55 * j); if (open > 0) arms(dasha, 0.6 + 0.4 * open, 0.2 + 0.7 * open, 0.6 + 0.4 * open, 0.2 + 0.7 * open); else pray(dasha, j); bow(dasha, 0.12 * j);
        reset(rama); place(rama, 2.1, -11.8, -0.35); express(rama, "joy", 1); gaze(rama, 0.3, 2.4, -11.4, 1);
      } },
    // 2 the sage's words: his sacrifice at night, two rakshasa shapes rising behind the flames
    { t: B[2][0] - 0.35, z: 1, look: NIGHT, keyDir: [0.2, 0.5, 0.84], cam: [[0.3, 2.4, 11.2], [0.25, 2.3, 10.0]], at: [[0, 2.3, -3.4], [0, 2.4, -3.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[2][0] - 0.35, rise = ramp(t, t0 + 0.2, t0 + 1.6, E.out);
        fire.tick(t); ylight.intensity = 4 + 1.2 * Math.sin(t * 13); ash.tick(t, 1);
        show(maricha, subahu);
        reset(maricha); place(maricha, -1.55, -5.0, 0.3, lerp(-2.6, 0, rise)); arms(maricha, 1.2, 0.6, 1.4, 0.4); express(maricha, "anger", 1);
        reset(subahu); place(subahu, 1.6, -5.4, -0.3, lerp(-2.8, 0, ramp(t, t0 + 0.4, t0 + 1.8, E.out))); arms(subahu, 1.4, 0.4, 1.1, 0.7); express(subahu, "anger", 1);
      } },
    // 3 "Give me Rama": the sage's hand points across the hall to the prince by the throne
    { t: at(2, 0.6), z: 0, look: HALL, keyDir: KEY, cam: [[0.9, 2.2, -2.4], [0.8, 2.15, -3.2]], at: [[0.3, 1.75, -12.3], [0.3, 1.75, -12.3]], fov: 36, ease: E.out2,
      act: (t) => {
        hallOn(t);
        show(rama, dasha);
        reset(rama); place(rama, 1.2, -11.7, -0.2); express(rama, "wonder", ramp(t, at(2, 0.7), at(2, 0.9)) * 0.6); gaze(rama, 0.5, 2.3, -7.4, 1);
        reset(dasha); place(dasha, -0.7, -11.9, 0.3); express(dasha, "fear", ramp(t, at(2, 0.75), at(2, 1))); gaze(dasha, 0.5, 2.3, -7.4, 1);
      } },
    // 4 the king goes pale and pleads: close on his face, the light drains
    { t: B[3][0] - 0.3, z: 0, look: PALE, lookAt: (t) => mixLook(HALL, PALE, ramp(t, B[3][0], at(3, 0.3))), keyDir: KEY, cam: [[0.2, 2.4, -4.6], [0.15, 2.35, -5.6]], at: [[0, 2.1, -11.6], [0, 2.1, -11.6]], fov: 34, ease: E.out2,
      act: (t) => {
        hallOn(t, 0.7);
        const plead = ramp(t, at(3, 0.3), at(3, 0.45), E.antic), offer = ramp(t, at(3, 0.66), at(3, 0.8), E.antic);
        show(dasha);
        reset(dasha); place(dasha, 0, -11.6, 0); express(dasha, "fear", ramp(t, B[3][0], at(3, 0.2)));
        if (offer > 0) { express(dasha, "grief", offer, "fear"); arms(dasha, 0.9 + 0.5 * offer, 0.15, 0.9 + 0.5 * offer, 0.15); bow(dasha, 0.18 * offer); }
        else arms(dasha, 0.3 + 0.9 * plead, 0.4 * plead, 0.3 + 0.9 * plead, 0.4 * plead);
      } },
    // 5 Vishvamitra's anger blazes: low on the sage, red light, a glow behind him
    { t: B[4][0] - 0.3, z: 0, look: RAGE, lookAt: (t) => mixLook(HALL, RAGE, ramp(t, B[4][0] - 0.3, B[4][0] + 0.5)), keyDir: KEY, cam: [[-0.8, 1.8, 0.4], [-0.7, 1.75, -0.4]], at: [[0, 1.85, -7.6], [0, 1.85, -7.6]], fov: 36, ease: E.out2,
      act: (t) => {
        hallOn(t, 0.6);
        const t0 = B[4][0] - 0.3, rage = ramp(t, t0 + 0.2, t0 + 0.9, E.antic), point = ramp(t, at(4, 0.5), at(4, 0.62), E.antic);
        show(visva);
        reset(visva); place(visva, 0, -7.6, 0); express(visva, "anger", rage); arms(visva, 0.3 + 0.3 * rage, 0.3 * rage, 0.35 + 1.2 * point, 0.08); gaze(visva, -0.7, 2.0, 0.0, 1);
        glowV.visible = true; glowV.position.set(0, 2.6, -8.8); glowV.material.opacity = 0.3 * rage;
      } },
    // 6 the earth trembles: the whole hall shakes, dust falls, lamps gutter
    { t: B[5][0] - 0.3, z: 0, look: QUAKE, keyDir: KEY, cam: [[1.9, 4.2, -0.4], [1.7, 4.0, -1.4]], at: [[-0.2, 1.8, -10.0], [-0.2, 1.75, -10.0]], fov: 38, ease: E.out2,
      act: (t) => {
        hallOn(t, 0.5 + 0.3 * Math.abs(Math.sin(t * 17)));
        shake(t, 1); dust.tick(t, 1);
        show(visva, dasha, rama);
        reset(visva); place(visva, 0.9, -7.8, Math.PI - 0.2); express(visva, "anger", 1); arms(visva, 0.5, 0.25, 1.4, 0.1);
        reset(dasha); place(dasha, -0.6, -11.8, 0.2); express(dasha, "fear", 1); arms(dasha, 0.6, 0.5, 0.6, 0.5);
        reset(rama); place(rama, 1.3, -11.7, -0.2); express(rama, "fear", 0.7);
      } },
    // 7 and even the gods grow afraid: three gods in the clouds look down
    { t: at(5, 0.5), z: 2, look: HEAVEN, cam: [[0.3, 3.1, 10.8], [0.25, 3.0, 10.0]], at: [[0, 2.1, -1.6], [0, 2.05, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        show(...gods);
        gods.forEach((g, k) => { reset(g); place(g, (k - 1) * 1.6, -1.6 - (k === 1 ? 0.5 : 0), (1 - k) * 0.25); express(g, "fear", ramp(t, at(5, 0.55), at(5, 0.75))); bow(g, -0.12); gaze(g, (k - 1) * 1.6, -3, 3, 0.8); arms(g, 0.9, 0.3, 0.9, 0.3); });
      } },
    // 8 Vasistha speaks gently: the royal priest, close, his hand raised in blessing; the light comes back warm
    { t: B[6][0] - 0.3, z: 0, look: HALL, keyDir: KEY, cam: [[-0.2, 2.2, -1.0], [-0.3, 2.2, -1.8]], at: [[-0.6, 1.8, -9.6], [-0.6, 1.8, -9.6]], fov: 36, ease: E.out2,
      act: (t) => {
        hallOn(t);
        const t0 = B[6][0] - 0.3, bless = ramp(t, at(6, 0.45), at(6, 0.6), E.antic);
        show(vasi);
        reset(vasi); place(vasi, -0.6, -9.6, 0.05); express(vasi, "joy", ramp(t, t0, t0 + 0.8) * 0.8); arms(vasi, 0.25, 0.05, 0.35 + 1.15 * bless, 0.2); gaze(vasi, -0.2, 2.2, -1.0, 0.7);
      } },
    // 9 the father lets go: Rama bows, Dasharatha's hand rests on his crown
    { t: B[7][0] - 0.3, z: 0, look: mixLook(HALL, LOOKS.dusk, 0.3), keyDir: KEY, cam: [[2.4, 2.7, -2.4], [2.1, 2.65, -3.2]], at: [[0.3, 1.7, -11.4], [0.3, 1.65, -11.4]], fov: 36, ease: E.out2,
      act: (t) => {
        hallOn(t, 0.9);
        const t0 = B[7][0] - 0.3, b = ramp(t, t0 + 0.3, t0 + 1.2, E.antic), hand = ramp(t, t0 + 0.8, t0 + 1.6, E.antic);
        show(dasha, rama);
        reset(rama); place(rama, 1.2, -10.7, -0.85); bow(rama, 0.45 * b); pray(rama, b); express(rama, "calm", 1);
        reset(dasha); place(dasha, -0.45, -11.7, 0.75); express(dasha, "grief", 1); arms(dasha, 0.25, 0.05, 0.4 + 1.05 * hand, -0.1); bow(dasha, 0.15 * hand); gaze(dasha, 1.2, 1.6, -10.7, 1);
      } },
    // 10 into the forest: the sage ahead, the two brothers with their bows behind him
    { t: at(7, 0.3), z: 3, look: DUSK, cam: [[1.0, 3.1, 9.0], [0.8, 2.95, 6.2]], at: [[0, 1.7, -1.0], [0, 1.6, -4.0]], fov: 36, ease: E.io,
      act: (t) => {
        const go = ramp(t, at(7, 0.3), B[8][0] - 0.3, E.lin), z = lerp(1.0, -5.0, go);
        show(visva, rama, laks);
        reset(visva); place(visva, 0, z - 2.2, Math.PI); stride(visva, t * 5.5, 1, 0.06); express(visva, "calm", 1);
        reset(rama); place(rama, -0.95, z, Math.PI + 0.03); stride(rama, t * 6.2, 1, 0.07); arms(rama, 0.9, 0.1, -rama.armR.rotation.x, 0.05);
        reset(laks); place(laks, 0.95, z + 0.3, Math.PI - 0.03); stride(laks, t * 6.2 + 1.3, 1, 0.07); arms(laks, 0.9, 0.1, -laks.armR.rotation.x, 0.05);
      } },
    // 11 the sage would teach him the weapons of a warrior: light spirals from the sage's hand round Rama
    { t: B[8][0] - 0.3, z: 3, look: mixLook(DUSK, LOOKS.night, 0.45), cam: [[0.2, 2.1, 6.6], [0.15, 2.05, 5.8]], at: [[-0.3, 1.55, -2.0], [-0.3, 1.55, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[8][0] - 0.3, give = ramp(t, t0 + 0.3, t0 + 1.2, E.antic), fill = ramp(t, t0 + 0.8, B[9][0], E.io);
        show(visva, rama);
        reset(visva); place(visva, -1.4, -2.6, 0.7); express(visva, "joy", 0.7); arms(visva, 0.2, 0.05, 0.4 + 1.0 * give, 0.25); gaze(visva, 0.6, 1.8, -1.6, 1);
        reset(rama); place(rama, 0.6, -1.6, -0.2); express(rama, "wonder", fill * 0.7); arms(rama, 0.9 + 0.5 * fill, 0.1, 0.2, 0.1); gaze(rama, -1.4, 2.2, -2.6, 0.45);
        sparks.root.position.set(0.6, 0.0, -1.6); sparks.tick(t, fill);
        gift.visible = true; gift.position.set(lerp(-0.9, 0.6, fill), 1.9 + 0.4 * Math.sin(fill * Math.PI), lerp(-2.2, -1.4, fill)); gift.material.opacity = 0.35 * give;
      } },
    // 12 the question: Rama alone on the road with his bow, the sun going down behind him
    { t: B[9][0] - 0.35, z: 3, look: DUSK, cam: [[0.2, 2.1, 6.4], [0.15, 2.05, 5.8]], at: [[0, 1.75, -1.0], [0, 1.7, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(rama);
        reset(rama); place(rama, 0, -1.0, 0); express(rama, "calm", 1); arms(rama, 1.0, 0.1, 0.2, 0.1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    zH.position.set(0, 0, 0);
    hLamps.forEach((l) => l.set(0)); hlight.intensity = 0; ylight.intensity = 0;
    dust.tick(t, 0); ash.tick(t, 0); sparks.tick(t, 0);
    glowV.visible = false; gift.visible = false;
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Dasharatha", dasha], ["Vishvamitra", visva], ["Vasistha", vasi], ["Rama", rama], ["Lakshmana", laks], ["Maricha (rakshasa)", maricha], ["A god of heaven", gods[0]]] };
}
