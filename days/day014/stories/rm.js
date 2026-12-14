// Day 14, Ramayana: The place where Shiva burned the god of love (Valmiki, Bala Kanda, sarga 23).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Shiva: pale ash-blue skin, matted locks in a knot, the crescent, the serpent at the neck, the trident planted beside
// him, a third eye (a small vertical eye of vermilion and cream on the brow) and an ochre lower cloth on a tiger-striped
// rug. He sits in penance, eyes shut, hands resting; he is never struck and never comic. His wrath is line 5 only: eyes
// open, the "anger" face, and the third eye blazes as LIGHT. Kama is never shown burning: the next shot is the empty
// place, his green sugarcane bow and flower arrows lying on the grass, sparks of light rising (the bodiless Ananga).
// The gods' plan and the flower arrow are later tellings (line 7): Parvati in prayer, a flower arrow of light drifting
// in the air between her and the distant Shiva, touching no one.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow, makeTrident } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeMotes, makeKunda, makeRiver, makeLamp, makeLotus, makeCloud, place, face, arms, pray, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day014-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zC = st.zone(); // 0 the confluence of the Sarayu and the Ganga (dawn); the land of Anga from high
  const zH = st.zone(); // 1 the hermitage of Shiva's disciples (morning, night)
  const zG = st.zone(); // 2 the glade of Shiva's penance, remembered (gold, fire, rose)
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const GOLDM = metal(C.gold, 0.35);

  // ---- the confluence: the Ganga across the frame, the Sarayu coming in from the right, sandy banks, far hills ----
  const ganga = makeRiver(11, 220, 0x5f9cc4, 0xdcecf6); ganga.mesh.rotation.z = Math.PI / 2; ganga.mesh.position.set(0, 0.03, -15.5); zC.add(ganga.mesh);
  const sarayu = makeRiver(5, 24, 0x2f8a96, 0x9fe0dc); sarayu.mesh.rotation.z = -0.44; sarayu.mesh.position.set(6.5, 0.036, -31); zC.add(sarayu.mesh);
  zC.add(box(40, 0.04, 2.0, paint(0xe6d2a0), 0, 0.01, -9.2));
  for (const [x, z, h] of [[-9, -4, 7], [-13, -1, 8], [4.2, 1.5, 6.5], [15, -8, 8], [-6, -30, 9], [4, -32, 10], [-16, -30, 9]]) { const tr = makeTree(h, 0x3a7a3a); tr.position.set(x, 0, z); zC.add(tr); }
  for (const [x, z, r, h] of [[-30, -90, 26, 18], [10, -110, 34, 24], [44, -95, 26, 16], [-60, -110, 30, 20]]) { const hl = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paint(0x8a9ab0)); hl.position.set(x, h / 2 - 1, z); zC.add(hl); }
  const sunC = makeGlow(0xfff0c0, 7); sunC.position.set(-14, 9, -80); zC.add(sunC);
  const fields = [];
  for (let k = 0; k < 10; k++) { const f = box(5 + 3 * hash(k, 1), 0.04, 4 + 2 * hash(k, 2), paint(k % 2 ? 0x8ab050 : 0xa8b858), -20 + (k % 5) * 9, 0.01, 6 + Math.floor(k / 5) * 7); f.rotation.y = 0.2 * (hash(k, 3) - 0.5); zC.add(f); fields.push(f); }

  // ---- the hermitage: huts, trees, the altar fire, lamps, Shiva's trident planted before the main hut ----
  zH.add(box(80, 0.04, 80, paint(0x7a7448), 0, 0.01, -10));
  for (const [x, z, s] of [[-5.8, -7, 1.3], [5.6, -8.5, 1.2], [0.5, -12, 1.1]]) { const h = makeHut(s); h.position.set(x, 0, z); zH.add(h); }
  for (const [x, z, h] of [[-9, -3, 8], [9, -4, 8.5], [-3.5, -16, 10], [4.5, -17, 10], [-12, -11, 9], [12, -12, 9]]) { const tr = makeTree(h, 0x2f6a3a); tr.position.set(x, 0, z); zH.add(tr); }
  const kunda = makeKunda(0.6); kunda.position.set(0, 0, -1.6); zH.add(kunda);
  const hfire = makeFire(0.55); hfire.root.position.set(0, 0.45, -1.6); zH.add(hfire.root);
  const hTri = makeTrident(2.6); hTri.position.set(2.6, 0.5, -6.2); zH.add(hTri);
  const hLamps = [[-2.6, 0.6], [2.6, 0.6], [-3.4, -3.6], [3.4, -3.6], [-1.2, -5.2], [1.2, -5.2]].map(([x, z]) => { const l = makeLamp(2.2); l.root.position.set(x, 0.04, z); zH.add(l.root); return l; });
  const hLight = new THREE.PointLight(0xffb070, 0, 14, 1.6); hLight.position.set(0, 2.2, -0.6); zH.add(hLight);

  // ---- the glade of penance: snow peaks, flowering trees, a tiger-striped rug, the planted trident ----
  for (const [x, z, r, h] of [[-40, -120, 22, 44], [30, -130, 26, 52], [0, -160, 34, 66], [-80, -140, 26, 46], [76, -136, 24, 42]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), paint(0xa8b4c8)); pk.position.set(x, h / 2 - 1, z); pk.rotation.y = hash(x, 2) * 3; zG.add(pk);
  }
  const bloom = [];
  for (const [x, z, h, hex] of [[-7.5, -5, 7, 0xe890b0], [7.8, -6, 7.5, 0xf2b0c8], [-11, -12, 9, 0x3a7a42], [11, -13, 9, 0x3a7a42], [-4, -15, 8, 0xf2a0b8], [5, -16, 8, 0x3a7a42], [-14, -3, 7, 0x3a7a42]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zG.add(tr); bloom.push(tr); }
  const rug = new THREE.Group();
  rug.add(box(2.6, 0.04, 1.9, paint(0xb8742a, 0.9), 0, 0.02, 0));
  for (let k = 0; k < 6; k++) rug.add(box(0.12, 0.045, 1.5, paint(0x2a1a10, 0.9), -1.0 + k * 0.4, 0.025, 0));
  rug.position.set(1.2, 0, -2.2); zG.add(rug);
  const gTri = makeTrident(2.8); gTri.position.set(2.9, 0.5, -2.9); zG.add(gTri);
  // what Kama left behind: his green sugarcane bow and two flower arrows on the grass
  const SUGAR = lacquer(0x6aa84a), PETAL = lacquer(0xf07aa8);
  const tintBow = (b) => { b.traverse((o) => { if (o.isMesh && o.geometry.type === "TorusGeometry") o.material = SUGAR; }); return b; };
  const flowerArrow = () => {
    const a = makeArrow();
    a.traverse((o) => { if (o.isMesh && o.geometry.type === "ConeGeometry") o.visible = false; });
    const fl = makeLotus(0.16, 0xf07aa8); fl.rotation.x = Math.PI / 2; fl.position.z = 1.32; a.add(fl);
    const bud = ball(0.07, PETAL, 0, 0, 1.4); a.add(bud);
    return a;
  };
  const leftBow = tintBow(makeBow(1.0)); leftBow.rotation.set(0, 0.5, Math.PI / 2); leftBow.position.set(-3.3, 0.06, -1.0); zG.add(leftBow);
  const leftArrows = [0.25, -0.2].map((r, i) => { const a = flowerArrow(); a.rotation.set(0, -Math.PI / 2 + r, 0); a.position.set(-2.8 - 0.1 * i, 0.06, -0.4 - 0.35 * i); zG.add(a); return a; });
  const endArrow = flowerArrow(); endArrow.rotation.set(0, -Math.PI / 2 + 0.3, 0); endArrow.position.set(0.9, 0.06, 0.2); zG.add(endArrow);
  const ash = makeMotes({ n: 110, w: 2.6, h: 8, d: 1.8, hex: 0xffd0a0, size: 0.14, rise: 0.7, sway: 0.4 }); ash.root.position.set(-3.5, 0.1, -1.0); zG.add(ash.root);
  const roseMotes = makeMotes({ n: 70, w: 10, h: 6, d: 6, hex: 0xffc0d8, size: 0.1, rise: 0.25, sway: 0.5 }); roseMotes.root.position.set(0, 0.5, -3); zG.add(roseMotes.root);
  const flash = makeGlow(0xffb050, 14); zG.add(flash);
  // the flower arrow of the later tellings: drifting in the air, glowing, it touches no one
  const airArrow = flowerArrow(); zG.add(airArrow);
  airArrow.traverse((o) => { if (o.isMesh) o.userData.floats = "the flower arrow"; });
  const airGlow = makeGlow(0xffc0d8, 1.2); airGlow.material.opacity = 0.3; airArrow.add(airGlow); airGlow.position.z = 1.3;

  // ---- the cast ----
  const DARK = 0x5f86c8, FAIR = 0xf1c08a;
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const prince = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.85)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const rama = prince(DARK, C.turmeric), laks = prince(FAIR, C.vermilion);
  // Shiva
  const shiva = makeDoll({ skin: 0x9fb8e0, lower: 0xc98a3a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a3035, hair: 0x4a3a32, bun: true, face: "calm", scale: 1.3 });
  const moonS = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.04, 6, 16, Math.PI), lacquer(0xf4f1e4)); moonS.position.set(0.14, 0.56, 0.1); moonS.rotation.z = -0.6; shiva.head.add(moonS);
  for (let k = 0; k < 3; k++) { const ln = box(0.3, 0.018, 0.02, lacquer(0xf4f1e4), 0, 0.235 + k * 0.045, 0.372 - k * 0.012); ln.rotation.x = -0.35 - 0.06 * k; shiva.head.add(ln); }
  const eye3 = new THREE.Group();
  const e3w = ball(1, lacquer(0xfff2dc), 0, 0, 0); e3w.scale.set(0.034, 0.068, 0.02); eye3.add(e3w);
  const e3p = ball(1, lacquer(0xb3202a), 0, 0, 0.012); e3p.scale.set(0.017, 0.036, 0.014); eye3.add(e3p);
  eye3.position.set(0, 0.2, 0.383); eye3.rotation.x = -0.3; shiva.head.add(eye3);
  const eyeGlow = makeGlow(0xffb050, 0.9); eyeGlow.position.set(0, 0.2, 0.46); shiva.head.add(eyeGlow);
  const snake = new THREE.Group();
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 8, 26), lacquer(0x3a8a4a)); coil.rotation.x = Math.PI / 2 + 0.2; snake.add(coil);
  const hood = ball(1, lacquer(0x3a8a4a), 0.3, 0.14, 0.22); hood.scale.set(0.1, 0.13, 0.06); snake.add(hood);
  snake.position.set(0, 1.6, 0.03); shiva.squash.add(snake);
  const sTri = makeTrident(2.4); sTri.position.set(0, -0.66, 0.06); shiva.armL.add(sTri); // held in the character sheet; planted beside him in the reel
  // Kama: youthful, golden-fair, crowned, a garland of flowers, the green sugarcane bow and a flower arrow
  const kama = makeDoll({ skin: 0xf3c890, lower: 0xd8487a, upper: 0xfff0d0, hem: C.gold, band: C.gold, sashAcross: 0x6aa84a, tilak: "dot", face: "joy", scale: 1.05 });
  kama.crownSlot.add(makeCrown(0.85));
  const garland = new THREE.Group();
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; garland.add(ball(0.05, lacquer(k % 3 ? 0xf07aa8 : 0xfff6e6), Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4)); }
  garland.rotation.x = 0.35; garland.scale.set(1.18, 1, 1.18); garland.position.set(0, 1.4, 0.1); kama.squash.add(garland);
  kama.bow = tintBow(makeBow(0.95)); kama.bow.position.set(0, -0.62, 0.06); kama.armL.add(kama.bow);
  const kArrow = flowerArrow(); kArrow.scale.setScalar(0.95); kArrow.position.set(0, -0.62, 0.2); kArrow.rotation.x = Math.PI / 2; kama.armR.add(kArrow);
  // Parvati (later tellings): fair, red sari, crowned, calm, in prayer
  const parvati = makeDoll({ skin: 0xf1c08a, female: true, lower: 0xc0202a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", face: "calm", scale: 1.05 });
  parvati.crownSlot.add(makeCrown(0.8));
  // the sages of the hermitage, heirs of Shiva's disciples
  const sage = (skin, cloth) => makeDoll({ skin, lower: cloth, upper: skin, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 0.9 });
  const sageA = sage(0xc98f5a, 0xe9a050), sageB = sage(0xb98050, 0xfff6e6);
  const actors = [visva, rama, laks, shiva, kama, parvati, sageA, sageB];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAWN = { ...LOOKS.dawn, ground: 0xb9a86c };
  const MORN = { ...LOOKS.day, ground: 0x7a7448, sun: [0xfffbe8, 1, [0.42, 0.5, -0.76], 0.8] };
  const MEMORY = { ...LOOKS.gold, top: 0x8a4a2a, mid: 0xf2b060, bot: 0xf2c47a, ground: 0x7a9a44, fog: [0xf0c080, 60, 420], key: [0xfff0c0, 2.4] };
  const FIRE = { ...LOOKS.dusk, top: 0x5a1a10, mid: 0xff8a3a, bot: 0xffc060, fog: [0xff9a4a, 26, 200], key: [0xffc080, 3.0], hemi: [0xffb080, 0x5a2a1a, 1.0], sun: [0xffb050, 1, [0, 0.3, -0.95], 1.5], ground: 0x8a6a3a };
  const ASH = { ...LOOKS.dusk, top: 0x2a2048, mid: 0xc87a6a, bot: 0xe8a080, ground: 0x6a7a44, stars: 0.3 };
  const ANGA = { ...LOOKS.day, ground: 0x9ab060, fog: [0xd8e8f4, 60, 420] };
  const ROSE = { ...LOOKS.dawn, top: 0x6a7ad8, mid: 0xffd0dc, bot: 0xffe0c8, ground: 0x9ab06a, fog: [0xffd8e0, 40, 300], hemi: [0xffeef4, 0x8a7a6a, 0.95] };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a3a2a, key: [0xffb080, 1.9], hemi: [0x8a90c0, 0x1a1418, 0.85], stars: 0.9 };

  // ---- poses ----
  const SY = -0.42; // Shiva seated (scale 1.3): the skirt sinks into the rug
  const penance = (t, open = 0) => {
    show(shiva); reset(shiva); place(shiva, 1.2, -2.2, 0, SY);
    arms(shiva, 0.55, 0.05, 0.55, 0.05); setEyes(shiva, open); express(shiva, "calm", 1);
  };
  const seat = (d, x, z, yaw, y) => { show(d); reset(d); place(d, x, z, yaw, y); };
  const hermits = (t, yS = -0.3) => {
    seat(sageA, 1.4, -4.6, -0.2, yS); pray(sageA, 0.85); setEyes(sageA, 0.1);
    seat(sageB, -1.5, -4.8, 0.25, yS); pray(sageB, 0.85); setEyes(sageB, 0.1);
  };

  const shots = [
    // 0 the hook: the remembered glade in gold; Shiva in penance, eyes shut; the eye on his brow begins to glow
    { t: 0, z: 2, look: MEMORY, cam: [[1.5, 1.5, 6.4], [1.4, 1.5, 5.7]], at: [[1.2, 2.25, -2.2], [1.2, 2.3, -2.2]], fov: 38, ease: E.out2,
      act: (t) => {
        penance(t, 0);
        eyeGlow.visible = true; eyeGlow.material.opacity = 0.15 + 0.3 * ramp(t, at(0, 0.3), B[0][1]);
        roseMotes.root.visible = true; roseMotes.tick(t, 0.6);
      } },
    // 1 the confluence at dawn: wide; Vishvamitra leads the princes along the bank where the Sarayu meets the Ganga
    { t: B[1][0] - 0.4, z: 0, look: DAWN, cam: [[-1.8, 6.4, 11.8], [-0.6, 6.0, 10.8]], at: [[-0.8, 1.0, -7.0], [0.2, 1.0, -7.2]], fov: 44, ease: E.io,
      act: (t) => {
        ganga.tick(t); sarayu.tick(t);
        const w = ramp(t, B[1][0] - 0.4, B[1][1] + 0.4, E.lin), ph = (t - B[1][0]) * 6;
        seat(visva, lerp(-2.0, 1.6, w), -4.2, Math.PI / 2 - 0.5, 0); stride(visva, ph, 0.8, 0.05); express(visva, "calm", 1);
        seat(rama, lerp(-3.4, 0.2, w), -2.9, Math.PI / 2 - 0.4, 0); stride(rama, ph + 1, 0.9, 0.05); express(rama, "calm", 1);
        seat(laks, lerp(-4.6, -1.0, w), -4.6, Math.PI / 2 - 0.45, 0); stride(laks, ph + 2, 0.9, 0.05); express(laks, "calm", 1);
      } },
    // 2 the hermitage: two sages deep in penance at the altar fire, eyes shut; a slow push in
    { t: B[2][0] - 0.4, z: 1, look: MORN, cam: [[0.4, 2.8, 10.5], [0.3, 2.5, 8.8]], at: [[0, 1.4, -3.4], [0, 1.4, -3.6]], fov: 38, ease: E.io,
      act: (t) => { hfire.tick(t, 1); hermits(t); } },
    // 3 Vishvamitra tells them: this was Shiva's; he points to the trident planted by the hut, the princes look
    { t: B[3][0] - 0.4, z: 1, look: MORN, cam: [[0.4, 3.2, 13.6], [0.3, 3.1, 12.8]], at: [[-0.2, 1.8, -2.0], [-0.2, 1.8, -2.2]], fov: 38, ease: E.out2,
      act: (t) => {
        hfire.tick(t, 1);
        seat(visva, -1.1, -3.7, 0.25, 0); express(visva, "calm", 1);
        arms(visva, 0.3, 0.1, 1.25 * ramp(t, B[3][0], B[3][0] + 0.7, E.antic), 0.45); gaze(visva, 2.6, 2.6, -6.2, 0.8);
        seat(rama, 2.1, -0.6, -0.45, 0); arms(rama, 0.3, 0.1, 0.2, 0.1); express(rama, "wonder", 0.6);
        seat(laks, -2.7, -0.3, 0.5, 0); arms(laks, 0.3, 0.1, 0.2, 0.1); express(laks, "wonder", 0.6);
        gaze(rama, 2.6, 2.4, -6.2, ramp(t, at(3, 0.3), at(3, 0.6))); gaze(laks, -1.1, 2.8, -3.7, 1);
      } },
    // 4 Kama, embodied then: among the flowering trees, his sugarcane bow drawn, aiming across the frame towards the
    //   seated Shiva far to the right (never at the lens, never overhead)
    { t: B[4][0] - 0.4, z: 2, look: MEMORY, cam: [[-6.6, 1.9, 6.2], [-6.2, 1.85, 5.6]], at: [[-3.6, 1.9, -1.0], [-3.5, 1.9, -1.1]], fov: 38, ease: E.out2,
      act: (t) => {
        penance(t, 0);
        seat(kama, -3.6, -1.0, 0, 0); kama.root.rotation.y = Math.PI / 2 - 0.55; express(kama, "joy", 1);
        const draw = ramp(t, at(4, 0.3), at(4, 0.85), E.io);
        arms(kama, 1.5, 0.1, 1.5 - 0.2 * draw, -0.35 * draw); if (kama.bow.userData.setDraw) kama.bow.userData.setDraw(draw);
        gaze(kama, 1.2, 2.4, -2.2, 0.8);
        roseMotes.root.visible = true; roseMotes.tick(t, 0.8);
      } },
    // 5a Shiva's wrath: close; his eyes open, the brows come down, the eye on his brow blazes into a flood of fire-light
    { t: B[5][0] - 0.4, z: 2, look: MEMORY, lookAt: (t) => mixLook(MEMORY, FIRE, ramp(t, at(5, 0.15), at(5, 0.4))), cam: [[1.3, 2.2, 4.4], [1.25, 2.25, 4.0]], at: [[1.2, 2.45, -2.2], [1.2, 2.45, -2.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const o = ramp(t, B[5][0], at(5, 0.15));
        penance(t, o); express(shiva, "anger", o, "calm");
        eyeGlow.visible = true; eyeGlow.material.opacity = 0.3 + 0.6 * ramp(t, at(5, 0.12), at(5, 0.3)); eyeGlow.scale.setScalar(0.9 + 2.2 * ramp(t, at(5, 0.15), at(5, 0.4)));
        flash.visible = true; flash.position.set(1.2, 3.0, -1.2); flash.material.opacity = 0.55 * win(t, at(5, 0.2), at(5, 0.55), 0.08);
      } },
    // 5b what is left: the empty place among the flowers; the sugarcane bow and flower arrows on the grass, sparks rising
    { t: at(5, 0.55), z: 2, look: FIRE, lookAt: (t) => mixLook(FIRE, ASH, ramp(t, at(5, 0.55), B[5][1] + 0.3)), cam: [[-2.6, 1.6, 3.6], [-2.8, 1.7, 3.2]], at: [[-3.6, 0.6, -0.8], [-3.6, 0.8, -0.8]], fov: 40, ease: E.out2,
      act: (t) => {
        leftBow.visible = true; leftArrows.forEach((a) => (a.visible = true));
        ash.root.visible = true; ash.tick(t, 1 - 0.5 * ramp(t, B[5][1], B[6][0]));
      } },
    // 6a Ananga, the bodiless: low over the empty place, the sparks rise from the bow into a darkening sky
    { t: B[6][0] - 0.4, z: 2, look: ASH, cam: [[-2.4, 1.5, 3.6], [-2.5, 1.6, 3.2]], at: [[-3.3, 0.9, -1.2], [-3.3, 1.5, -1.2]], fov: 46, ease: E.io,
      act: (t) => {
        leftBow.visible = true; leftArrows.forEach((a) => (a.visible = true));
        ash.root.visible = true; ash.tick(t, 0.6);
      } },
    // 6b the land of Anga: high and wide over green fields and the great river in daylight
    { t: at(6, 0.5), z: 0, look: ANGA, cam: [[-5, 22, 24], [-3, 21, 21]], at: [[0, 0, -12], [0, 0, -14]], fov: 42, ease: E.io,
      act: (t) => { ganga.tick(t); sarayu.mesh.visible = false; } },
    // 7 later tellings: a rose dawn in the glade; Parvati in prayer at the left; a flower arrow of light drifts in the
    //   air between her and the distant Shiva in penance, touching no one
    { t: B[7][0] - 0.4, z: 2, look: ROSE, cam: [[-0.8, 2.9, 14.4], [-0.7, 2.8, 13.6]], at: [[-0.7, 1.9, -1.4], [-0.7, 1.9, -1.4]], fov: 38, ease: E.out2,
      act: (t) => {
        penance(t, 0);
        seat(parvati, -2.7, -0.6, 0.8, 0); pray(parvati, 0.95); setEyes(parvati, 0.15); express(parvati, "calm", 1); gaze(parvati, 1.2, 2.6, -2.2, 0.4);
        const f = ramp(t, B[7][0] - 0.4, B[7][1] + 0.4, E.io);
        airArrow.visible = true; airArrow.position.set(lerp(-1.9, -0.6, f), 2.6 + 0.12 * Math.sin(t * 1.6), lerp(-1.2, -1.7, f)); airArrow.rotation.set(-0.08, Math.PI / 2 - 0.15, 0); airArrow.scale.setScalar(0.9);
        roseMotes.root.visible = true; roseMotes.tick(t, 1);
      } },
    // 8 night in the hermitage: lamps and the altar fire; Vishvamitra and the sages seated; the princes asleep sitting up
    { t: B[8][0] - 0.4, z: 1, look: NIGHT, cam: [[0.5, 3.4, 14.6], [0.3, 3.2, 13.6]], at: [[0, 1.3, -2.2], [0, 1.3, -2.4]], fov: 40, ease: E.io,
      act: (t) => {
        hfire.tick(t, 1); hLamps.forEach((l, i) => l.set(1, t, i)); hLight.intensity = 3;
        hermits(t);
        seat(visva, 0, -6.0, 0, -0.38); pray(visva, 0.8); setEyes(visva, 0.1);
        seat(rama, 2.7, -1.2, -0.6, -0.33); arms(rama, 0.4, 0.05, 0.4, 0.05); setEyes(rama, 0); express(rama, "calm", 1);
        seat(laks, -2.7, -1.0, 0.6, -0.33); arms(laks, 0.4, 0.05, 0.4, 0.05); setEyes(laks, 0); express(laks, "calm", 1);
      } },
    // 9 the question: the glade at dusk-gold, Shiva at peace in penance low in the frame, the flower arrow on the grass
    { t: B[9][0] - 0.5, z: 2, look: MEMORY, cam: [[0.2, 1.5, 9.4], [0.4, 1.7, 10.4]], at: [[0.4, 3.0, -2.2], [0.5, 3.2, -2.2]], fov: 38, ease: E.io,
      act: (t) => {
        penance(t, 0); eyeGlow.visible = true; eyeGlow.material.opacity = 0.3 + 0.1 * Math.sin(t * 2);
        endArrow.visible = true; roseMotes.root.visible = true; roseMotes.tick(t, 0.6);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    if (kama.bow.userData.setDraw) kama.bow.userData.setDraw(0);
    eyeGlow.visible = false; eyeGlow.material.opacity = 0.2; eyeGlow.scale.setScalar(0.9);
    flash.visible = false; ash.root.visible = false; ash.tick(t, 0); roseMotes.root.visible = false; roseMotes.tick(t, 0);
    leftBow.visible = false; leftArrows.forEach((a) => (a.visible = false)); endArrow.visible = false; sTri.visible = false;
    airArrow.visible = false; airArrow.position.set(0, -5, 0); airArrow.rotation.set(0, 0, 0); airArrow.scale.setScalar(1);
    hLamps.forEach((l, i) => l.set(0, t, i)); hLight.intensity = 0; sarayu.mesh.visible = true;
    hfire.tick(t, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Shiva", shiva], ["Kama", kama], ["Rama", rama], ["Lakshmana", laks], ["Vishvamitra", visva], ["Parvati (later tellings)", parvati], ["A sage of the hermitage", sageA], ["Another sage", sageB]] };
}
