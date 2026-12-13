// Day 13, Ramayana: Maricha is thrown into the sea (Valmiki, Bala Kanda, sarga 30; the golden deer of Aranya Kanda).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The rakshasas are dark, horned and angry, never obscene. The blood they rain is a thin dark-red rain seen from afar.
// No harm on screen: the Manava weapon is a streak of light and Maricha is a small figure whirling away over the clouds;
// he lands in the sea senseless and alive (he breathes, rolling on the swell). Subahu's fall is an orange burst high in
// the clouds, never a body; the wind weapon is the dark clouds blown away and the sky turning gold.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeMotes, makeKunda, makeCloud, makeRain, makeSea, makeDeer, place, face, arms, pray, bow, setEyes, reset, idle, gaze, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day013-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 Vishvamitra's hermitage: the fire altar, huts, trees
  const zS = st.zone(); // 1 the storm sky where the rakshasas come
  const zO = st.zone(); // 2 the ocean, a hundred yojanas away
  const zF = st.zone(); // 3 a forest at dusk: the golden deer to come
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the hermitage ----
  zH.add(box(90, 0.05, 90, paint(0x7a7a48), 0, 0.02, -10));
  const kunda = makeKunda(0.8); kunda.position.set(0, 0, -2); zH.add(kunda);
  const fire = makeFire(0.8); fire.root.position.set(0, 0.6, -2); zH.add(fire.root);
  const fireGlow = makeGlow(0xffa050, 4); fireGlow.position.set(0, 1.6, -2); zH.add(fireGlow);
  for (const [x, z, s] of [[-6.2, -8, 1.3], [5.8, -9, 1.2]]) { const h = makeHut(s); h.position.set(x, 0, z); zH.add(h); }
  const trees = [[-8.5, -3, 8], [8.5, -4, 8.5], [-3.5, -13, 10], [3.5, -15, 10], [-11, -10, 9], [11, -11, 9]].map(([x, z, h]) => { const tr = makeTree(h, 0x2f7a3a); tr.position.set(x, 0, z); zH.add(tr); return tr; });
  const clouds = [[-9, 13, -22, 3.2], [8, 15, -26, 3.6], [-2, 17, -30, 4.0], [-6, 10, -16, 2.8], [-14, 14, -20, 3.0]].map(([x, y, z, s]) => { const c = makeCloud(s); c.userData.home = [x, y, z]; c.position.set(x, y, z); zH.add(c); return c; });
  const streak = makeGlow(0xfff6d8, 1.4); zH.add(streak);
  const trail = makeMotes({ n: 40, w: 0.6, h: 0.6, d: 0.6, hex: 0xfff0c0, size: 0.08, rise: 0, sway: 0.1 }); zH.add(trail.root);
  const burst = makeGlow(0xff8a3a, 10); zH.add(burst);
  const wind = makeMotes({ n: 120, w: 30, h: 14, d: 16, hex: 0xe8f0ff, size: 0.1, rise: 0, sway: 1.5 }); wind.root.position.set(0, 4, -16); zH.add(wind.root);
  const sunH = makeGlow(0xfff0c0, 5), moonH = makeGlow(0xdfe8ff, 3); zH.add(sunH, moonH);
  const bloodH = makeRain({ n: 140, w: 6, d: 6, h: 12, hex: 0x7a1a22, slant: 0.05 }); bloodH.root.position.set(0, 0, -2); zH.add(bloodH.root);

  // ---- the storm sky ----
  for (const [x, y, z, s] of [[-7, 6, -10, 3.4], [8, 5, -12, 3.8], [-9, 11, -16, 3.6], [9, 12, -18, 3.2], [-4, 3, -6, 2.4], [5, 2.5, -6, 2.6]]) { const c = makeCloud(s); c.position.set(x, y, z); zS.add(c); }
  const lightning = makeGlow(0xd8c8ff, 12); lightning.position.set(-3, 12, -20); zS.add(lightning);
  const bloodS = makeRain({ n: 200, w: 10, d: 8, h: 9, hex: 0x8a1a24, slant: 0.06 }); bloodS.root.position.set(0, 0, -2); zS.add(bloodS.root);

  // ---- the ocean ----
  const sea = makeSea({ deep: 0x1a5a90, light: 0x6ab8d8, far: 0xd8e8f0 }); sea.root.position.set(0, 0, 40); zO.add(sea.root);
  const splash = makeMotes({ n: 60, w: 2.0, h: 2.2, d: 2.0, hex: 0xeef8ff, size: 0.1, rise: 1.0, sway: 0.4 }); zO.add(splash.root);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, fog: false })); ring.rotation.x = -Math.PI / 2; zO.add(ring);

  // ---- the forest at dusk ----
  zF.add(box(80, 0.05, 80, paint(0x4a5a2a), 0, 0.02, -8));
  for (const [x, z, h] of [[-3.2, -3, 8], [3.6, -5, 9], [-6.5, -9, 10], [6, -1, 7], [0.5, -12, 10], [-8, 0, 7], [8.5, -8, 9]]) { const tr = makeTree(h, 0x2a5a2a); tr.position.set(x, 0, z); zF.add(tr); }
  const deer = makeDeer({ coat: 0xe2a838, belly: 0xfff0c0, spot: 0xfff6d8, antlers: true, seed: 5 }); zF.add(deer.root);
  const deerGlow = makeGlow(0xffd870, 3.4); zF.add(deerGlow);
  const sparkle = makeMotes({ n: 40, w: 2.6, h: 2.4, d: 1.4, hex: 0xfff0a0, size: 0.07, rise: 0.3, sway: 0.2 }); zF.add(sparkle.root);

  // ---- the cast ----
  const DARK = 0x5f86c8, FAIR = 0xf1c08a;
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const prince = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.85)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const rama = prince(DARK, C.turmeric), laks = prince(FAIR, C.vermilion);
  const arrow = makeArrow(); arrow.scale.setScalar(1.1); arrow.position.set(0, -0.62, 0.2); arrow.rotation.x = Math.PI / 2; rama.armR.add(arrow);
  const arrowGlow = makeGlow(0xfff2c0, 0.9); arrowGlow.position.set(0, -0.62, 0.6); rama.armR.add(arrowGlow);
  // rakshasas: dark, horned, angry; frightening, never obscene
  const horned = (o) => { const d = makeDoll(o); for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.46, 12), lacquer(0xece2c8)); h.position.set(sx * 0.25, 0.44, 0.0); h.rotation.z = -sx * 0.5; d.head.add(h); } return d; };
  const maricha = horned({ skin: 0x4a3a48, lower: 0x3a1a22, upper: 0x5a2a2a, hem: 0x8a6a2a, band: 0x2a1a1a, hair: 0x1a1216, face: "anger", scale: 1.2 });
  const subahu = horned({ skin: 0x5a3038, lower: 0x2a1a3a, upper: 0x4a2030, hem: 0x8a6a2a, band: 0x1a1a2a, hair: 0x1a1216, face: "anger", scale: 1.2 });
  const sage = (skin, cloth) => makeDoll({ skin, lower: cloth, upper: skin, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 0.85 });
  const sageA = sage(0xc98f5a, 0xe9a050), sageB = sage(0xb98050, 0xfff6e6);
  const actors = [visva, rama, laks, maricha, subahu, sageA, sageB];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAY = { ...LOOKS.day, ground: 0x7a7a48 };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a3a2a, key: [0xffb080, 1.9], hemi: [0x8a90c0, 0x1a1418, 0.85], stars: 0.9 };
  const STORM = { ...LOOKS.dusk, top: 0x1a1430, mid: 0x5a3a5a, bot: 0x8a4a3a, fog: [0x4a3040, 24, 160], key: [0xffb090, 2.0], hemi: [0xa08aa0, 0x221a1e, 0.85], sun: [0xff8a50, 0.5, [0.4, 0.15, -0.9], 1.0], stars: 0, ground: 0x4a4a32 };
  const BREAK = { ...STORM, mid: 0xc8784a, bot: 0xf0b060, key: [0xffd0a0, 2.4], sun: [0xffd080, 0.9, [0.5, 0.2, -0.85], 1.1] };
  const SKY = { ...STORM, top: 0x120e24, mid: 0x4a2a44, bot: 0x6a3a3a };
  const OCEAN = { ...LOOKS.dusk, top: 0x2a3a7a, mid: 0xf0a070, bot: 0xf8c890, fog: [0xf0b090, 60, 400], key: [0xffd0a0, 2.4], sun: [0xffb060, 1, [0.1, 0.12, -0.99], 1.3], stars: 0 };
  const GOLDEN = { ...LOOKS.gold, ground: 0x8a7a48 };
  const EVE = { ...LOOKS.dusk, top: 0x2a2050, mid: 0xb8604a, bot: 0x7a3a3a, fog: [0x5a3040, 18, 120], key: [0xffb080, 1.9], hemi: [0xb08a90, 0x1a1418, 0.7], ground: 0x3a4a2a };

  const camp = (t) => {
    // the hermitage at rest: the fire burning, the sage seated at the altar, the two sages beyond it
    fire.tick(t, 1); fireGlow.visible = true;
    show(visva, sageA, sageB);
    reset(visva); place(visva, -2.3, -2.4, 0, -0.38); face(visva, 0, -2); pray(visva, 0.9); setEyes(visva, 0.15);
    reset(sageA); place(sageA, 1.5, -4.3, 0, -0.3); face(sageA, 0, -2); pray(sageA, 0.8);
    reset(sageB); place(sageB, -1.0, -4.9, 0, -0.3); face(sageB, 0, -2); pray(sageB, 0.8);
  };
  const guard = (t, rx = 2.9, rz = 1.0, lx = -2.7, lz = 1.0) => {
    show(rama, laks);
    reset(rama); place(rama, rx, rz, -0.3); arms(rama, 0.35, 0.1, 0.2, 0.1); express(rama, "calm", 1);
    reset(laks); place(laks, lx, lz, 0.3); arms(laks, 0.35, 0.1, 0.2, 0.1); express(laks, "calm", 1);
  };
  const tumble = (d, x, y, z, t) => { show(d); reset(d); d.root.position.set(x, y, z); d.root.rotation.set(t * 5.0, 0.4, t * 3.3); setEyes(d, 0); express(d, "fear", 1); arms(d, 0.4, 1.2, 0.4, 1.2); };

  const shots = [
    // 0 the hook: low under a storm breaking gold; Rama's arrow streaks up and Maricha whirls away over the clouds
    { t: 0, z: 0, look: BREAK, cam: [[2.2, 1.4, 9.6], [2.0, 1.35, 8.9]], at: [[-1.0, 4.0, -3.0], [-1.1, 4.2, -3.0]], fov: 42, ease: E.out2,
      act: (t) => {
        clouds.forEach((c) => c.position.set(...c.userData.home)); trees.forEach((tr, i) => (tr.visible = i === 0 || i === 4)); // the sky open to the right
        show(rama); reset(rama); place(rama, 1.0, 0, 0.6, 0); rama.root.rotation.y = -Math.PI / 2 + 0.35; express(rama, "calm", 1);
        const loose = at(0, 0.18);
        arms(rama, 1.9, 0.1, 1.9, -0.25 * (t < loose ? 1 : 0)); gaze(rama, -8, 7, -6, 0.7); arrow.visible = t < loose;
        const fly = ramp(t, loose, B[0][1] + 0.6, E.out2);
        if (t < loose) { show(maricha); reset(maricha); place(maricha, -3.2, -6.5, 0.6, 4.4); arms(maricha, 0.8, 1.0, 0.8, 1.0); express(maricha, "anger", 1); }
        else tumble(maricha, lerp(-3.2, -9.0, fly), lerp(5.4, 10.5, fly), lerp(-6.5, -20, fly), t);
        streak.visible = fly < 0.55; streak.position.set(lerp(0.2, -3.2 - 5.8 * fly, clamp(fly * 4)), lerp(2.6, 5.6 + 5.1 * fly, clamp(fly * 4)), lerp(0.6, -6.5 - 13.5 * fly, clamp(fly * 4)));
        trail.root.visible = true; trail.root.position.copy(streak.position); trail.tick(t, win(t, loose, loose + 1.4, 0.2));
      } },
    // 1 Vishvamitra begins the sacrifice, silent: close beside the altar fire, his eyes closed, palms joined
    { t: B[1][0] - 0.4, z: 0, look: DAY, cam: [[0.6, 2.1, 4.6], [0.4, 2.05, 4.0]], at: [[-2.0, 2.2, -2.2], [-2.0, 2.2, -2.2]], fov: 38, ease: E.out2,
      act: (t) => { camp(t); } },
    // 2 six days and nights: wide; the princes on guard either side of the altar while the sun and moon wheel overhead
    { t: B[2][0] - 0.4, z: 0, look: DAY, lookAt: (t) => mixLook(DAY, NIGHT, 0.5 + 0.5 * Math.sin((t - B[2][0]) * 2.4 - 1.2)), cam: [[0.5, 4.8, 17.8], [0.4, 4.5, 16.8]], at: [[0, 1.8, -1.6], [0, 1.8, -1.6]], fov: 38, ease: E.lin,
      act: (t) => {
        camp(t); guard(t);
        const a = (t - B[2][0]) * 2.4;
        sunH.visible = moonH.visible = true;
        sunH.position.set(Math.cos(a) * 16, 6 + Math.sin(a) * 12, -50); moonH.position.set(-Math.cos(a) * 16, 6 - Math.sin(a) * 12, -50);
        sunH.material.opacity = 0.5 * clamp(Math.sin(a) * 3); moonH.material.opacity = 0.5 * clamp(-Math.sin(a) * 3);
      } },
    // 3 the sixth day: the fire leaps up high; the sages start back; Rama turns to it
    { t: B[3][0] - 0.4, z: 0, look: DAY, lookAt: (t) => mixLook(DAY, STORM, ramp(t, at(3, 0.5), B[3][1] + 0.3)), cam: [[1.8, 3.0, 12.8], [1.6, 2.9, 12.0]], at: [[0.3, 2.0, -2.0], [0.3, 2.2, -2.0]], fov: 38, ease: E.out2,
      act: (t) => {
        camp(t);
        const up = ramp(t, B[3][0] + 0.2, at(3, 0.5), E.antic);
        fire.root.scale.setScalar(1 + 1.6 * up); fireGlow.material.opacity = 0.3 + 0.3 * up;
        for (const s of [sageA, sageB]) { express(s, "fear", up); pray(s, 0.8 * (1 - up)); arms(s, 0.6 * up, 0.5 * up, 0.6 * up, 0.5 * up); }
        setEyes(visva, 0.15);
        guard(t); face(rama, 0, -2); express(rama, "wonder", up); gaze(rama, 0, 3, -2, 1);
      } },
    // 4 Maricha and Subahu come: in the storm sky, horned and angry, arms raised; a thin dark-red rain falls below them
    { t: B[4][0] - 0.4, z: 1, look: SKY, noGround: true, lookAt: (t) => (win(t, at(4, 0.3), at(4, 0.4), 0.04) > 0.5 ? mixLook(SKY, LOOKS.heaven, 0.25) : SKY), cam: [[0.8, 6.8, 12.6], [0.6, 7.0, 11.6]], at: [[0, 9.4, -1.5], [0, 9.6, -1.5]], fov: 40, ease: E.out2,
      act: (t) => {
        const d = ramp(t, B[4][0] - 0.4, at(4, 0.6), E.out2);
        show(maricha, subahu);
        reset(maricha); place(maricha, -1.6, -1.4, 0.35, lerp(10.5, 6.4, d)); arms(maricha, 0.8, 1.0, 0.8, 1.0); express(maricha, "anger", 1);
        reset(subahu); place(subahu, 1.7, -2.4, -0.35, lerp(11.2, 6.9, d)); arms(subahu, 0.8, 1.1, 0.8, 1.1); express(subahu, "anger", 1);
        lightning.visible = true; lightning.material.opacity = 0.4 * win(t, at(4, 0.3), at(4, 0.4), 0.04);
        bloodS.root.visible = true; bloodS.tick(t, ramp(t, at(4, 0.55), at(4, 0.75)));
      } },
    // 5 Rama spares him: close and calm; he draws the Manava arrow, glowing on the string, up towards the storm
    { t: B[5][0] - 0.4, z: 0, look: STORM, cam: [[1.8, 1.7, 6.4], [1.6, 1.65, 5.8]], at: [[0.2, 2.1, 0], [0.2, 2.15, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        clouds.forEach((c) => c.position.set(...c.userData.home));
        show(rama);
        reset(rama); place(rama, 0, 0, 0.75); express(rama, "calm", 1);
        const draw = ramp(t, B[5][0], at(5, 0.6), E.io), loose = at(5, 0.85);
        arms(rama, 1.55, 0.1, 1.55 - 0.2 * draw, -0.35 * draw); gaze(rama, 6, 7, 2, 0.8);
        arrow.visible = t < loose; arrowGlow.visible = t < loose; arrowGlow.material.opacity = 0.45 * draw;
        if (rama.bow.userData.setDraw) rama.bow.userData.setDraw(draw * (t < loose ? 1 : 0));
        bloodH.root.visible = true; bloodH.root.position.set(1.0, 0, -9); bloodH.tick(t, 0.4);
      } },
    // 6 a hundred yojanas: over the open sea at dusk, Maricha whirls down from the sky, splashes, and floats senseless, alive
    { t: B[6][0] - 0.4, z: 2, look: OCEAN, noGround: true, cam: [[3.0, 3.0, 13.0], [2.6, 2.6, 11.8]], at: [[0, 2.4, 0], [0, 1.0, 0]], fov: 40, ease: E.io,
      act: (t) => {
        sea.tick(t);
        const land = at(6, 0.55), fall = ramp(t, B[6][0] - 0.4, land, E.in2);
        if (t < land) tumble(maricha, lerp(-3.2, 0, fall), lerp(7.5, 0.6, fall), lerp(-6, 0, fall), t);
        else { show(maricha); reset(maricha); setEyes(maricha, 0); express(maricha, "calm", 1); maricha.root.position.set(0.9, 0.18 + 0.08 * Math.sin(t * 1.6), 0); maricha.root.rotation.set(0.08 * Math.sin(t * 1.1), 0.5, Math.PI / 2 + 0.06 * Math.sin(t * 1.3)); }
        splash.root.visible = true; splash.root.position.set(0, 0.05, 0); splash.tick(t, win(t, land, land + 1.2, 0.1));
        const r = ramp(t, land, B[6][1] + 0.6, E.lin); ring.visible = r > 0; ring.position.set(0, 0.06, 0); ring.scale.setScalar(0.5 + 4 * r); ring.material.opacity = 0.5 * (1 - r);
      } },
    // 7 fire for Subahu, wind for the rest: an orange burst high in the clouds, then the clouds blown away and the sky turning gold
    { t: B[7][0] - 0.4, z: 0, look: STORM, lookAt: (t) => mixLook(STORM, GOLDEN, ramp(t, at(7, 0.5), B[7][1] + 0.4)), cam: [[0.2, 1.8, 10.0], [0.1, 1.8, 9.4]], at: [[0.0, 4.2, -4.0], [0.0, 4.4, -4.0]], fov: 42, ease: E.out2,
      act: (t) => {
        fire.tick(t, 1); fireGlow.visible = true;
        show(rama, laks);
        reset(rama); place(rama, 0.7, 0.4, 0.15); express(rama, "calm", 1); arms(rama, 2.5, 0.05, 2.5 - 0.3 * win(t, at(7, 0.1), at(7, 0.5), 0.1), -0.2); gaze(rama, 0.6, 7, 2, 0.6);
        const up = ramp(t, at(7, 0.05), at(7, 0.2), E.in2); streak.visible = up > 0 && up < 1; streak.position.set(0.7, lerp(3.0, 13, up), lerp(0.6, -12, up));
        reset(laks); place(laks, -1.2, -0.7, 0.35); express(laks, "wonder", 1); arms(laks, 0.4, 0.1, 0.3, 0.1); gaze(laks, 0.6, 7, 0, 0.6);
        burst.visible = true; burst.position.set(0.8, 14, -14); burst.material.opacity = 0.6 * win(t, at(7, 0.18), at(7, 0.45), 0.08);
        const blow = ramp(t, at(7, 0.5), B[7][1] + 0.4, E.in2);
        clouds.forEach((c, i) => { const [x, y, z] = c.userData.home; c.position.set(x + (i % 2 ? 1 : -1) * 40 * blow, y + 3 * blow, z); });
        wind.root.visible = true; wind.tick(t * 3, win(t, at(7, 0.45), B[7][1] + 0.4, 0.3));
      } },
    // 8a the sages rejoice: gold light at the altar; Vishvamitra blesses Rama; the princes bow
    { t: B[8][0] - 0.4, z: 0, look: GOLDEN, cam: [[0.3, 3.2, 14.6], [0.0, 3.1, 13.8]], at: [[0, 1.6, -1.6], [0, 1.6, -1.6]], fov: 40, ease: E.out2,
      act: (t) => {
        fire.tick(t, 1); fireGlow.visible = true;
        show(visva, sageA, sageB, rama, laks);
        reset(visva); place(visva, 0, -3.9, 0); express(visva, "joy", 1); arms(visva, 0.3, 0.1, 1.1, 0.25);
        reset(sageA); place(sageA, 1.5, -3.9, -0.3); pray(sageA, 1); express(sageA, "joy", 1);
        reset(sageB); place(sageB, -1.5, -3.9, 0.3); pray(sageB, 1); express(sageB, "joy", 1);
        reset(rama); place(rama, 2.1, 0.6, -0.5); pray(rama, ramp(t, B[8][0], B[8][0] + 0.8, E.antic)); bow(rama, 0.2 * ramp(t, B[8][0], B[8][0] + 0.8)); express(rama, "joy", 1);
        reset(laks); place(laks, -2.1, 0.6, -0.3); pray(laks, ramp(t, B[8][0], B[8][0] + 0.8, E.antic)); express(laks, "joy", 1);
        face(rama, 0, -3.9); face(laks, 0, -3.9); gaze(visva, 2.1, 1.8, 0.6, 1);
      } },
    // 8b spared that day, he would return: dusk in a dark forest; a golden deer steps out between the trees
    { t: at(8, 0.42), z: 3, look: EVE, cam: [[1.2, 1.4, 8.0], [1.0, 1.35, 7.2]], at: [[0, 1.4, -1.0], [0, 1.4, -1.0]], fov: 38, ease: E.out2,
      act: (t) => {
        const w = ramp(t, at(8, 0.42), B[8][1], E.out2);
        deer.root.visible = true; deer.root.position.set(lerp(-2.8, -0.4, w), 0, -1.6); deer.root.rotation.y = 1.25 - 0.5 * w;
        deer.neck.rotation.x = 0.1 * Math.sin(t * 0.8); deer.head && (deer.head.rotation.y = 0.4 * w);
        deer.legs.forEach((l, i) => (l.rotation.x = (1 - w) * 0.35 * Math.sin(t * 6 + (i === 0 || i === 3 ? 0 : Math.PI))));
        deerGlow.visible = true; deerGlow.position.set(deer.root.position.x, 1.3, -1.6); deerGlow.material.opacity = 0.22;
        sparkle.root.visible = true; sparkle.root.position.set(deer.root.position.x, 0.2, -1.6); sparkle.tick(t, 1);
      } },
    // 9 the question: the hermitage at peace in gold; the princes with their bows beside the altar, the sage at the fire
    { t: B[9][0] - 0.5, z: 0, look: GOLDEN, cam: [[0.6, 3.0, 13.0], [0.8, 3.6, 15.6]], at: [[0, 1.5, -1.0], [0, 1.8, -1.4]], fov: 40, ease: E.io,
      act: (t) => { camp(t); sageB.root.visible = false; place(visva, -0.9, -4.3, 0, -0.38); setEyes(visva, 1); express(visva, "joy", 1); guard(t, 2.0, 1.2, -2.0, 1.3); express(rama, "joy", 1); express(laks, "joy", 1); } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    arrow.visible = true; arrowGlow.visible = false; if (rama.bow.userData.setDraw) rama.bow.userData.setDraw(0);
    fire.root.scale.setScalar(1); fireGlow.visible = false; fireGlow.material.opacity = 0.3;
    clouds.forEach((c) => c.position.set(...c.userData.home)); trees.forEach((tr) => (tr.visible = true));
    streak.visible = false; trail.root.visible = false; trail.tick(t, 0); burst.visible = false; wind.root.visible = false; wind.tick(t, 0);
    sunH.visible = moonH.visible = false; lightning.visible = false;
    bloodH.root.visible = false; bloodH.root.position.set(0, 0, -2); bloodH.tick(t, 0); bloodS.root.visible = false; bloodS.tick(t, 0);
    splash.root.visible = false; splash.tick(t, 0); ring.visible = false;
    deer.root.visible = false; deerGlow.visible = false; sparkle.root.visible = false; sparkle.tick(t, 0);
    deer.neck.rotation.set(0, 0, 0); if (deer.head) deer.head.rotation.set(0, 0, 0); deer.legs.forEach((l) => l.rotation.set(0, 0, 0));
    fire.tick(t, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible && a.root.rotation.z === 0 && a.root.rotation.x === 0) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Rama", rama], ["Lakshmana", laks], ["Vishvamitra", visva], ["Maricha", maricha], ["Subahu", subahu], ["A sage of the hermitage", sageA], ["Another sage", sageB], ["The golden deer to come", deer]] };
}
