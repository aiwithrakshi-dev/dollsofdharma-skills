// Day 15, Mahabharata: Drona and Drupada, a broken friendship (Adi Parva, Sambhava Parva, sections 131, 133 and 140
// in Ganguli). Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: boyhood at Bharadwaja's hermitage; Drupada's promise of his kingdom; Aswatthama taking rice-flour water for
// milk; Drupada's laughing refusal (friendship only between equals; one night's food and shelter); Drona's wrath; his fee
// from his Kuru pupils; Arjuna brings Drupada before him; Drona keeps the land north of the Ganga (Bhagirathi).
// No humiliation is staged: the captured king stands before Drona with his crown on and his head bowed, no ropes.
// Drona: dark, lean, grey-bearded, a Brahmana's white cloth and sacred thread (as on Day 14).
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeRiver, makeFire, makeKunda, makeMotes, makeLamp, makePalace, makeBanner, makePlatter, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day015-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 King Drupada's hall
  const zA = st.zone(); // 1 Bharadwaja's hermitage
  const zK = st.zone(); // 2 Drona's poor hut at dusk
  const zT = st.zone(); // 3 the training ground at Hastinapura
  const zG = st.zone(); // 4 the Ganga between two kingdoms
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- 0 the hall ----
  zH.add(box(40, 0.05, 40, paint(0x7a4a30), 0, 0.02, -8));
  zH.add(makePalace()); // the throne seat (gold) at z -13.4, its top at y 0.9
  for (const [x, hex] of [[-1.7, C.vermilion], [1.7, 0xf2c84a]]) { const b = makeBanner(hex, 2.2); b.root.position.set(x, 5.6, -13.9); zH.add(b.root); }
  const hallLamps = [[-1.9, -10.8], [1.9, -10.8], [-1.9, -5.8], [1.9, -5.8]].map(([x, z]) => { const l = makeLamp(1.5); l.root.position.set(x, 0.02, z); zH.add(l.root); return l; });
  const shaft = makeGlow(0xfff0c8, 6); shaft.position.set(-3.6, 5.0, -9.0); shaft.scale.set(2.2, 9, 1); shaft.material.opacity = 0.25; zH.add(shaft); // hard window light
  const table = new THREE.Group(); table.add(box(0.9, 0.62, 0.7, lacquer(C.wood), 0, 0.31, 0)); const meal = makePlatter(0.7); meal.root.position.y = 0.62; table.add(meal.root);
  table.position.set(2.05, 0, -8.9); zH.add(table);

  // ---- 1 the hermitage ----
  zA.add(box(100, 0.05, 80, paint(0x6f8a44), 0, 0.02, -8));
  for (const [x, z, s] of [[-5.6, -6.5, 1.2], [5.2, -8, 1.1], [0.8, -12, 1.0]]) { const h = makeHut(s); h.position.set(x, 0, z); zA.add(h); }
  for (const [x, z, h, leaf] of [[-8.5, -2, 8, 0x2f7a3a], [8.5, -3, 8.5, 0x2c6a3a], [-3.5, -15, 10, 0x2f7a3a], [5, -16, 10, 0x2c6a3a], [-11, -9, 9, 0x2f7a3a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zA.add(tr); }
  const aKunda = makeKunda(0.45); aKunda.position.set(-2.8, 0, -3.4); zA.add(aKunda);
  const aFire = makeFire(0.4); aFire.root.position.set(-2.8, 0.34, -3.4); zA.add(aFire.root);
  zA.add(box(3.2, 0.03, 2.0, lacquer(0xc8a060), 0.6, 0.03, 0.3)); // a woven mat for the boys
  const vow = makeMotes({ n: 40, w: 1.8, h: 2.4, d: 1.0, hex: 0xffe08a, size: 0.08, rise: 0.4, sway: 0.25 }); vow.root.position.set(0.55, 0.4, 0.2); zA.add(vow.root);

  // ---- 2 the hut at dusk ----
  zK.add(box(100, 0.05, 80, paint(0x8a7a52), 0, 0.02, -8));
  const hut = makeHut(1.15); hut.position.set(-2.9, 0, -3.4); zK.add(hut);
  for (const [x, z, h] of [[5, -6, 7.5], [-8, -1, 7], [8, 0, 7], [1, -14, 9]]) { const tr = makeTree(h, 0x3a6a3a); tr.position.set(x, 0, z); zK.add(tr); }
  const kLamp = makeLamp(1.6); kLamp.root.position.set(0.3, 0.02, -1.9); zK.add(kLamp.root);
  const pot = new THREE.Group(); pot.add(ball(0.2, lacquer(0xa8683a), 0, 0.18, 0), cyl(0.08, 0.11, 0.12, lacquer(0xa8683a), 0, 0.38, 0, 12)); pot.position.set(-0.9, 0, -2.2); zK.add(pot);

  // ---- 3 the training ground ----
  zT.add(box(120, 0.05, 90, paint(0x8fa24c), 0, 0.02, -10));
  const city = new THREE.Group(); city.position.set(0, 0, -48); zT.add(city);
  city.add(box(130, 5.5, 1.6, paint(0xe6d3ac), 0, 2.75, 0));
  for (let k = -6; k <= 6; k++) city.add(cyl(1.7, 1.9, 9, paint(0xead9b4), k * 10, 4.5, 0.6, 16), ball(1.8, metal(C.gold), k * 10, 9.3, 0.6));
  for (const [x, z, h, leaf] of [[-9, -6, 8, 0x2f8a4a], [10, -8, 8.5, 0x2c7a40], [-14, 2, 7, 0x3a9a50], [13, 1, 7.5, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zT.add(tr); }
  const target = new THREE.Group(); // a round straw target on two legs, facing the archer
  target.add(cyl(0.62, 0.62, 0.14, paint(0xd8c08a), 0, 0, 0, 28), cyl(0.44, 0.44, 0.15, lacquer(0xfff6e6), 0, 0, 0, 28), cyl(0.27, 0.27, 0.16, lacquer(C.vermilion), 0, 0, 0, 28), cyl(0.1, 0.1, 0.17, lacquer(0xf2c84a), 0, 0, 0, 20));
  target.children.forEach((c) => (c.rotation.x = Math.PI / 2));
  const tStand = new THREE.Group(); tStand.add(target); target.position.y = 1.5; tStand.add(cyl(0.04, 0.05, 1.6, lacquer(C.wood), -0.4, 0.75, -0.1, 6), cyl(0.04, 0.05, 1.6, lacquer(C.wood), 0.4, 0.75, -0.1, 6));
  tStand.position.set(4.6, 0, -4.2); tStand.rotation.y = -0.9; zT.add(tStand);

  // ---- 4 the Ganga between two kingdoms ----
  zG.add(box(120, 0.05, 140, paint(0x7a9a4a), 0, 0.02, -20));
  const ganga = makeRiver(3.0, 220, 0x3a7aa8, 0xbfe2f2); ganga.mesh.position.set(0, 0.06, -40); zG.add(ganga.mesh);
  zG.add(box(0.9, 0.03, 220, paint(0xd9c39a), -1.95, 0.05, -40), box(0.9, 0.03, 220, paint(0xd9c39a), 1.95, 0.05, -40));
  const banN = makeBanner(0xfff6e6, 3.4); banN.root.position.set(-3.5, 0, -2.6); zG.add(banN.root);
  const banS = makeBanner(C.vermilion, 3.4); banS.root.position.set(3.4, 0, -2.6); banS.root.rotation.y = Math.PI; zG.add(banS.root);
  for (const [x, z, h] of [[-9, -10, 8], [9.5, -12, 8], [-12, -30, 9], [12, -34, 9], [-7, 3, 7], [8, 4, 7]]) { const tr = makeTree(h, 0x2f7a3a); tr.position.set(x, 0, z); zG.add(tr); }

  // ---- the cast ----
  const drona = makeDoll({ skin: 0x7e5234, lower: 0xf3ead8, upper: 0x7e5234, hem: 0xc98a3a, band: 0xc98a3a, sashAcross: 0xf6f0e2, hair: 0xb9b2a6, beard: 0xd2ccc2, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  const dBow = makeBow(1.0); dBow.position.set(0, -0.62, 0.06); drona.armL.add(dBow);
  const bowl = new THREE.Group(); bowl.add(cyl(0.2, 0.12, 0.14, lacquer(0x8a5a2a), 0, 0, 0, 18), cyl(0.17, 0.17, 0.02, lacquer(0x3a2416), 0, 0.065, 0, 18)); bowl.position.set(0, -0.7, 0.14); drona.armR.add(bowl);
  const drupada = makeDoll({ skin: 0xf1c08a, lower: C.maroon, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, beard: 0x2a1a12, hair: 0x2a1a12, tilak: "line", scale: 1.15 });
  drupada.crownSlot.add(makeCrown(1.0));
  const boyD = makeDoll({ skin: 0x7e5234, lower: 0xf3ead8, upper: 0x7e5234, hem: 0xc98a3a, band: 0xc98a3a, sashAcross: 0xf6f0e2, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.72 });
  const boyP = makeDoll({ skin: 0xf1c08a, lower: C.maroon, upper: 0xfff3c4, hem: C.gold, band: C.gold, hair: 0x2a1a12, tilak: "line", scale: 0.72 });
  boyP.crownSlot.add(makeCrown(0.6));
  const bharad = makeDoll({ skin: 0xb98050, lower: 0xe9a050, upper: 0xb98050, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xe2ddd4, beard: 0xe6e1d8, bun: true, tilak: "line", face: "calm", scale: 1.1 });
  const ashwa = makeDoll({ skin: 0x8a5a3a, lower: 0xf3ead8, upper: 0x8a5a3a, hem: 0xc98a3a, band: 0xc98a3a, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.55 });
  const cup = new THREE.Group(); cup.add(cyl(0.13, 0.09, 0.14, lacquer(0x8a5a2a), 0, 0, 0, 14), cyl(0.115, 0.115, 0.02, lacquer(0xf4f0e6), 0, 0.06, 0, 14)); cup.position.set(0, -0.7, 0.12); ashwa.armR.add(cup);
  const rich = (skin, lower) => makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", scale: 0.6 });
  const play1 = rich(0xf3c896, C.turmeric), play2 = rich(0xe9b07a, 0x2a6a9a);
  const arjuna = makeDoll({ skin: 0xc99062, lower: 0x2a6a9a, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", scale: 1.0 });
  arjuna.crownSlot.add(makeCrown(0.8)); const aBow = makeBow(1.05); aBow.position.set(0, -0.62, 0.06); arjuna.armL.add(aBow);
  const bhima = makeDoll({ skin: 0xe9b07a, lower: C.maroon, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", scale: 1.08 });
  bhima.crownSlot.add(makeCrown(0.8)); const bMace = makeMace(1.2); bMace.position.set(0, -0.66, 0.06); bhima.armR.add(bMace);
  const yudhi = makeDoll({ skin: 0xf1c08a, lower: 0xfff6e6, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", face: "calm", scale: 1.0 });
  yudhi.crownSlot.add(makeCrown(0.8));
  const actors = [drona, drupada, boyD, boyP, bharad, ashwa, play1, play2, arjuna, bhima, yudhi];
  actors.forEach((a) => st.scene.add(a.root));
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const HALL = { ...LOOKS.gold, top: 0x8a4a2a, mid: 0xf0c080, bot: 0xd9a060, fog: [0xb07a4a, 30, 200], key: [0xfff0d0, 2.6], hemi: [0xffe0b8, 0x5a3a24, 0.85], sun: [0xffffff, 0, [0, 0.4, -0.9], 1], ground: 0x7a4a30 };
  const HERM = { ...mixLook(LOOKS.dawn, LOOKS.day, 0.5), ground: 0x6f8a44 };
  const DUSK = { ...LOOKS.dusk, ground: 0x8a7a52 };
  const FIELD = { ...LOOKS.day, ground: 0x8fa24c };
  const RIVER = { ...mixLook(LOOKS.day, LOOKS.gold, 0.35), ground: 0x7a9a4a };
  const RDUSK = { ...LOOKS.dusk, ground: 0x6a7a44 };

  const KZ = -13.15, SEAT = 0.9;
  const lit = (t) => hallLamps.forEach((l, i) => l.set(1, t, i));
  const onThrone = () => { show(drupada); reset(drupada); place(drupada, 0, KZ, 0, SEAT); arms(drupada, 0.95, 0.45, 0.95, 0.45); };

  const shots = [
    // 0 the hook: over a poor man's shoulder, the crowned king on his throne laughs down at him and waves him away;
    //   the man holds an empty bowl
    { t: 0, z: 0, look: HALL, cam: [[1.9, 2.8, -2.0], [1.75, 2.8, -2.6]], at: [[0.0, 3.0, -13.0], [0.0, 3.05, -13.0]], fov: 38, ease: E.out2,
      act: (t) => {
        lit(t);
        onThrone(); const wave = ramp(t, 0.6, 2.0, E.antic);
        express(drupada, "laugh", ramp(t, 0.2, 1.0)); drupada.head.rotation.x = -0.12 * ramp(t, 0.2, 1.0);
        arms(drupada, 0.95, 0.45, lerp(0.95, 0.7, wave), lerp(0.45, 1.25, wave)); gaze(drupada, 1.55, 2.6, -8.85, 0.6);
        show(drona); reset(drona); place(drona, 1.55, -8.85, 0); face(drona, 0, KZ); drona.root.rotation.y += 0.45;
        bowl.visible = true; arms(drona, 0.2, 0.1, 0.75, 0.05); express(drona, "grief", ramp(t, 1.0, 2.2)); gaze(drona, 0, 3.2, KZ, 0.7);
      } },
    // 1 at Bharadwaja's hermitage two boys sit side by side on a mat at their lessons and laugh together
    { t: B[1][0] - 0.4, z: 1, look: HERM, cam: [[1.4, 1.9, 8.6], [1.2, 1.85, 8.0]], at: [[0.0, 1.3, -0.6], [0.0, 1.3, -0.6]], fov: 38, ease: E.out2,
      act: (t) => {
        aFire.tick(t);
        show(bharad); reset(bharad); place(bharad, -1.3, -1.8, 0.75, -0.35); express(bharad, "joy", 1); arms(bharad, 0.55, 0.05, 0.6 + 0.2 * Math.sin(t * 2), 0.3);
        gaze(bharad, 0.6, 1.0, 0.3, 1);
        show(boyD, boyP); reset(boyD); reset(boyP);
        place(boyD, 0.15, 0.45, -0.25, -0.22); place(boyP, 1.15, 0.2, -0.55, -0.22);
        arms(boyD, 0.6, 0.1, 0.6, 0.1); arms(boyP, 0.6, 0.1, 0.6, 0.1);
        const glance = win(t, at(1, 0.35), at(1, 0.95), 0.15);
        express(boyD, glance > 0.5 ? "laugh" : "joy", glance > 0.5 ? 0.8 : 1); express(boyP, glance > 0.5 ? "laugh" : "joy", glance > 0.5 ? 0.8 : 1);
        gaze(boyD, lerp(-1.3, 1.15, glance), 1.3, lerp(-1.8, 0.2, glance), 1); gaze(boyP, lerp(-1.3, 0.15, glance), 1.3, lerp(-1.8, 0.45, glance), 1);
      } },
    // 2 the promise: the young prince lays his hand on his heart and lifts the other; golden motes rise round the boys
    { t: B[2][0] - 0.4, z: 1, look: HERM, cam: [[1.0, 1.55, 5.4], [0.85, 1.5, 4.9]], at: [[0.55, 1.4, 0.1], [0.55, 1.4, 0.1]], fov: 38, ease: E.out2,
      act: (t) => {
        aFire.tick(t);
        show(boyD, boyP); reset(boyD); reset(boyP);
        place(boyD, 0.0, 0.25, 0.75); place(boyP, 1.15, 0.0, -0.8);
        const oath = ramp(t, at(2, 0.25), at(2, 0.5), E.antic);
        arms(boyP, lerp(0.2, 1.05, oath), lerp(0.1, -0.45, oath), lerp(0.2, 1.7, oath), lerp(0.1, 0.25, oath)); express(boyP, "joy", 1);
        gaze(boyP, 0.0, 1.5, 0.25, 1);
        express(boyD, "wonder", oath * (1 - ramp(t, at(2, 0.7), at(2, 0.9)))); if (t > at(2, 0.7)) express(boyD, "joy", 1);
        arms(boyD, 0.3, 0.1, 0.3, 0.1); gaze(boyD, 1.15, 1.6, 0.0, 1);
        vow.root.visible = true; vow.tick(t, ramp(t, at(2, 0.45), at(2, 0.75)));
      } },
    // 3 dusk at a poor hut: little Ashwatthama dances with a cup of rice-flour water, the rich boys laugh; his father
    //   watches from the doorway, head bowed
    { t: B[3][0] - 0.4, z: 2, look: DUSK, cam: [[0.8, 2.2, 9.8], [0.65, 2.1, 9.2]], at: [[0.15, 1.5, -0.6], [0.15, 1.5, -0.6]], fov: 38, ease: E.out2,
      act: (t) => {
        kLamp.set(1, t, 0);
        show(ashwa); reset(ashwa); cup.visible = true; const hop = Math.abs(Math.sin(t * 5.2));
        place(ashwa, 0.2, 0.5, 0.2 * Math.sin(t * 2.6), 0.12 * hop); arms(ashwa, 0.4 + 1.2 * hop, 0.4, 1.4 + 0.6 * hop, 0.3); express(ashwa, "laugh", 0.9);
        [[play1, 1.25, 1.05, -0.7], [play2, 1.65, -0.3, -0.9]].forEach(([d, x, z, y]) => { show(d); reset(d); place(d, x, z, y); express(d, "laugh", 0.9); bow(d, -0.06); gaze(d, 0.2, 1.0, 0.5, 1); });
        show(drona); reset(drona); place(drona, -1.3, -0.9, 0.55); express(drona, "grief", ramp(t, at(3, 0.2), at(3, 0.6)));
        drona.head.rotation.x = 0.18 * ramp(t, at(3, 0.4), at(3, 0.8)); gaze(drona, 0.2, 1.0, 0.5, 0.6); arms(drona, 0.15, 0.1, 0.15, 0.1);
      } },
    // 4 in the king's hall Drona comes up to the throne, hands joined in greeting, hopeful: I am your friend
    { t: B[4][0] - 0.4, z: 0, look: HALL, cam: [[-1.4, 2.7, -4.2], [-1.2, 2.75, -4.8]], at: [[0.15, 3.0, -12.4], [0.15, 3.0, -12.4]], fov: 38, ease: E.out2,
      act: (t) => {
        lit(t);
        onThrone(); express(drupada, "calm", 1); gaze(drupada, 1.0, 2.6, -9.6, 0.8);
        const w = ramp(t, B[4][0] - 0.4, at(4, 0.45), E.out2);
        show(drona); reset(drona); place(drona, lerp(1.7, 1.0, w), lerp(-7.6, -9.6, w), 0); face(drona, 0, KZ); drona.root.rotation.y -= 0.35;
        if (w < 1) stride(drona, t * 6.5, 1 - w, 0.06);
        pray(drona, ramp(t, at(4, 0.4), at(4, 0.65), E.antic)); express(drona, "joy", 1); gaze(drona, 0, 3.4, KZ, 1);
      } },
    // 5 Drupada laughs, then turns cold: friendship only between equals; only a king can befriend a king
    { t: B[5][0] - 0.4, z: 0, look: HALL, cam: [[0.75, 2.95, -8.1], [0.65, 2.95, -8.5]], at: [[0.0, 3.3, -13.0], [0.0, 3.3, -13.0]], fov: 38, ease: E.out2,
      act: (t) => {
        lit(t);
        onThrone();
        const lau = win(t, B[5][0] - 0.3, at(5, 0.32), 0.1), cold = ramp(t, at(5, 0.3), at(5, 0.45));
        express(drupada, "laugh", lau); if (cold > 0) express(drupada, "anger", cold * 0.8);
        drupada.head.rotation.x = -0.12 * lau;
        const sweep = ramp(t, at(5, 0.6), at(5, 0.78), E.antic);
        arms(drupada, 0.95, 0.45, lerp(0.95, 0.75, sweep), lerp(0.45, 1.35, sweep)); gaze(drupada, 1.0, 2.6, -9.6, 1);
      } },
    // 6 Drona, close: no promise remembered, a meal set beside him for one night; grief turns to anger
    { t: B[6][0] - 0.4, z: 0, look: HALL, cam: [[-0.2, 2.6, -13.7], [-0.1, 2.6, -13.3]], at: [[1.25, 2.4, -8.6], [1.25, 2.4, -8.6]], fov: 38, ease: E.out2,
      act: (t) => {
        lit(t); table.visible = true;
        show(drona); reset(drona); place(drona, 0.8, -8.6, 0); face(drona, 0, KZ); drona.root.rotation.y += 0.12;
        const turn = ramp(t, at(6, 0.6), at(6, 0.85));
        express(drona, "grief", 1 - turn); if (turn > 0) express(drona, "anger", turn, "grief");
        drona.head.rotation.x = 0.15 * (1 - turn); arms(drona, 0.15, 0.1, 0.15, 0.1);
        gaze(drona, lerp(2.15, 0, turn), lerp(1.0, 3.4, turn), lerp(-8.3, KZ, turn), 0.8);
      } },
    // 7a he turns his back on the hall and strides out in fury
    { t: B[7][0] - 0.4, z: 0, look: HALL, cam: [[0.3, 2.6, -13.0], [0.3, 2.6, -12.4]], at: [[0.5, 2.0, -4.0], [0.5, 2.0, -4.0]], fov: 38, ease: E.io,
      act: (t) => {
        lit(t);
        const w = ramp(t, B[7][0] - 0.4, at(7, 0.45), E.in2);
        show(drona); reset(drona); place(drona, 0.6, lerp(-8.8, -5.2, w), Math.PI); if (t > B[7][0] - 0.2) stride(drona, t * 7, 1, 0.1);
        express(drona, "anger", 1);
      } },
    // 7b at Hastinapura he teaches the Kuru princes: Arjuna draws on the target, Bhima and Yudhishthira watch
    { t: at(7, 0.45), z: 3, look: FIELD, cam: [[0.4, 2.3, 9.8], [0.2, 2.2, 9.0]], at: [[0.1, 1.85, -0.4], [0.1, 1.85, -0.4]], fov: 38, ease: E.out2,
      act: (t) => {
        show(drona); reset(drona); place(drona, -1.3, 0.3, 0.9); dBow.visible = true; arms(drona, 0.25, 0.1, 0.9, 0.35); express(drona, "stern", 1); gaze(drona, 0.7, 2.2, 0.4, 1);
        show(arjuna); reset(arjuna); place(arjuna, 0.7, 0.4, 0); face(arjuna, 4.6, -4.2); arjuna.root.rotation.y += 0.45;
        const draw = ramp(t, at(7, 0.5), at(7, 0.8), E.antic); arms(arjuna, lerp(0.3, 1.45, draw), 0.05, lerp(0.3, 1.3, draw), lerp(0.1, -0.3, draw)); express(arjuna, "calm", 1); gaze(arjuna, 4.6, 1.5, -4.2, 1);
        show(bhima); reset(bhima); place(bhima, 1.6, -1.3, -0.4); express(bhima, "joy", 1); gaze(bhima, 0.7, 2.0, 0.4, 0.8);
        show(yudhi); reset(yudhi); place(yudhi, -0.4, -1.6, 0.2); express(yudhi, "calm", 1); gaze(yudhi, 0.7, 2.0, 0.4, 0.8);
      } },
    // 8a his fee: bring me Drupada; he points, and the princes join their hands
    { t: B[8][0] - 0.4, z: 3, look: FIELD, cam: [[0.3, 2.2, 9.0], [0.2, 2.15, 8.4]], at: [[0.1, 1.9, -0.4], [0.1, 1.9, -0.4]], fov: 38, ease: E.out2,
      act: (t) => {
        show(drona); reset(drona); place(drona, -1.2, 0.2, 0.9); dBow.visible = true;
        const point = ramp(t, B[8][0], at(8, 0.15), E.antic); arms(drona, 0.25, 0.1, lerp(0.3, 1.45, point), lerp(0.1, 0.6, point)); express(drona, "anger", 0.7); gaze(drona, 2, 2.4, -1, 1);
        [[arjuna, 0.9, 0.5], [bhima, 1.7, -1.1], [yudhi, -0.2, -1.5]].forEach(([d, x, z], i) => { show(d); reset(d); place(d, x, z, 0); face(d, -1.2, 0.2); d.root.rotation.y += 0.45; pray(d, ramp(t, at(8, 0.12), at(8, 0.3), E.antic)); bow(d, 0.15); express(d, "stern", 1); });
      } },
    // 8b Arjuna brings King Drupada before his teacher: the king, crown still on, bows his head; Drona lifts his hand
    { t: at(8, 0.42), z: 3, look: FIELD, cam: [[0.6, 2.4, 10.4], [0.5, 2.35, 9.8]], at: [[0.2, 2.0, -0.3], [0.2, 2.0, -0.3]], fov: 38, ease: E.out2,
      act: (t) => {
        show(drona); reset(drona); place(drona, -1.35, 0.0, 0.95); dBow.visible = true; express(drona, "stern", 1);
        const give = ramp(t, at(8, 0.5), at(8, 0.65), E.antic); arms(drona, 0.25, 0.1, lerp(0.3, 1.3, give), lerp(0.1, 0.3, give)); gaze(drona, 0.9, 2.6, 0.2, 1);
        show(drupada); reset(drupada); place(drupada, 0.9, 0.2, -0.95); drupada.head.rotation.x = 0.25; express(drupada, "grief", 0.6); arms(drupada, 0.2, 0.1, 0.2, 0.1);
        show(arjuna); reset(arjuna); place(arjuna, 1.75, -1.2, -0.6); express(arjuna, "calm", 1); arms(arjuna, 0.3, 0.1, 0.3, 0.1); gaze(arjuna, -1.35, 2.4, 0.0, 0.8);
      } },
    // 8c half the kingdom: the Ganga between two banners, Drona on the north bank, Drupada on the south
    { t: at(8, 0.72), z: 4, look: RIVER, cam: [[0.0, 3.9, 15.6], [0.0, 3.7, 15.0]], at: [[0.0, 1.8, -1.0], [0.0, 1.8, -1.0]], fov: 40, ease: E.out2,
      act: (t) => {
        ganga.tick(t); banN.wave(t); banS.wave(t, 1.3);
        show(drona); reset(drona); place(drona, -2.0, -0.4, 0.6); dBow.visible = true; express(drona, "stern", 1); gaze(drona, 2.0, 2.6, -0.4, 0.6);
        show(drupada); reset(drupada); place(drupada, 2.0, -0.4, -0.6); express(drupada, "grief", 0.5); gaze(drupada, -2.0, 2.6, -0.4, 0.6);
      } },
    // 9 the end card: dusk on the Ganga, the two old friends on opposite banks, the water between them
    { t: B[9][0] - 0.5, z: 4, look: RDUSK, cam: [[0.0, 2.1, 15.4], [0.0, 2.1, 14.8]], at: [[0.0, 2.2, -1.0], [0.0, 2.25, -1.0]], fov: 40, ease: E.io,
      act: (t) => {
        ganga.tick(t); banN.wave(t); banS.wave(t, 1.3);
        show(drona); reset(drona); place(drona, -2.0, -0.2, 0.7); express(drona, "calm", 1); gaze(drona, 2.0, 2.6, -0.4, 0.6);
        show(drupada); reset(drupada); place(drupada, 2.0, -0.4, -0.7); express(drupada, "calm", 1); gaze(drupada, -2.0, 2.6, -0.2, 0.6);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const a of actors) { a.root.visible = false; a.root.rotation.set(0, 0, 0); setEyes(a, 1); }
    dBow.visible = false; bowl.visible = false; cup.visible = false; table.visible = false;
    vow.root.visible = false; vow.tick(t, 0); hallLamps.forEach((l) => l.set(0)); kLamp.set(0);
    s.act(t, u, lt);
    actors.forEach((a, k) => a.root.visible && idle(a, t, k));
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt,
    cast: [["Drona", drona], ["King Drupada of Panchala", drupada], ["Drona as a boy", boyD], ["Drupada as a boy", boyP], ["The sage Bharadwaja", bharad],
      ["Ashwatthama, Drona's son", ashwa], ["A rich boy (1)", play1], ["A rich boy (2)", play2], ["Arjuna", arjuna], ["Bhima", bhima], ["Yudhishthira", yudhi]] };
}
