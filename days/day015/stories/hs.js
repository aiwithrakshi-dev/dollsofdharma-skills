// Day 15, Hidden stories: The boon with no way in (Bhagavata Purana 7.3.35-38 and 7.8).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Respect: Narasimha is never built as a doll (the engine has no faithful man-lion form). He comes as the engine's new
// form of light (makeLightForm, v3.5) with a mane of gold-orange flame and a crown, bursting from a pillar that splits
// (makePillar, v3.5). Brahma is light in a halo over his lotus, never a one-headed doll. The killing is not shown:
// line 7 looks at the doorway at twilight filling with light, then at the empty throne and the fallen crown.
// Hiranyakashipu: an asura king, dark, crowned, bearded, angry, no horns (iconography.md). Prahlada: a calm boy in
// yellow with a topknot and tilak, always in prayer.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeMace, makeTrident, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeLotus, makeHalo, makeMotes, makeLamp, makePalace, makeMoon, makeLightForm, makePillar, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day015-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 Hiranyakashipu's hall at dusk, the pillar
  const zP = st.zone(); // 1 the place of his penance: Brahma's light over a lotus
  const zB = st.zone(); // 2 the plain of the boon: sun and moon, a lone doorway
  const zD = st.zone(); // 3 the doorway of the assembly hall at twilight, seen from inside
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- 0 the hall ----
  zH.add(box(40, 0.05, 40, paint(0x4a2a2a), 0, 0.02, -8));
  zH.add(makePalace());
  const PX = 0.4, PZ = -6.0;
  const pillar = makePillar({ h: 6, r: 0.48, stone: 0xcdb894 }); pillar.root.position.set(PX, 0, PZ); zH.add(pillar.root);
  const hallLamps = [[-1.8, -2.2], [1.8, -2.2], [-1.8, -9.2], [1.8, -9.2], [-1.2, -12.2], [1.2, -12.2]].map(([x, z]) => { const l = makeLamp(1.5); l.root.position.set(x, 0.02, z); zH.add(l.root); return l; });
  const hallLight = new THREE.PointLight(0xffb070, 3, 16, 1.6); hallLight.position.set(0.4, 3.2, -3.0); zH.add(hallLight);
  const fallenCrown = makeCrown(0.95); fallenCrown.position.set(0.95, 0.27, -11.7); fallenCrown.rotation.set(0.25, 0.6, 1.45); zH.add(fallenCrown);
  const sparks = makeMotes({ n: 40, w: 1.4, h: 5.5, d: 1.2, hex: 0xffd27a, size: 0.09, rise: 0.8, sway: 0.25 }); sparks.root.position.set(PX, 0.4, PZ); zH.add(sparks.root);

  // ---- 1 the penance ground and Brahma's light ----
  zP.add(box(120, 0.05, 90, paint(0x8a7656), 0, 0.02, -10));
  for (const [x, z, r, h] of [[-14, -30, 9, 12], [6, -40, 13, 17], [22, -32, 9, 11], [-30, -50, 14, 15], [34, -55, 15, 19]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paint(0x9a8468)); m.position.set(x, h / 2 - 0.5, z); m.rotation.y = hash(x, 2) * 3; zP.add(m); }
  for (let k = 0; k < 14; k++) { const r = ball(1, paint(0x7a6a52), -7 + 14 * hash(k, 5), 0.12, -6 + 9 * hash(k, 6)); r.scale.set(0.3 + 0.3 * hash(k, 7), 0.18, 0.3); if (Math.hypot(r.position.x - 0.9, r.position.z - 0.3) > 1.6 && Math.hypot(r.position.x + 1.5, r.position.z + 0.6) > 1.8) zP.add(r); }
  const brahma = new THREE.Group(); brahma.position.set(-1.6, 0, -0.6); zP.add(brahma);
  const bLotus = makeLotus(0.9, 0xf6c0d0); bLotus.position.y = 1.05; brahma.add(bLotus);
  const bHalo = makeHalo({ r: 0.95, n: 24 }); bHalo.root.position.set(0, 2.2, -0.1); bHalo.face.visible = false; brahma.add(bHalo.root);
  const bGlow = makeGlow(0xfff0c8, 3.6); bGlow.position.set(0, 2.05, 0.05); bGlow.material.opacity = 0.6; brahma.add(bGlow);
  const bCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.95, fog: false })); bCore.position.set(0, 2.0, 0); brahma.add(bCore);
  brahma.traverse((m) => { if (m.isMesh) m.userData.floats = "Brahma's light"; });
  const bMotes = makeMotes({ n: 40, w: 2.4, h: 3.2, d: 1.2, hex: 0xfff0c0, size: 0.08, rise: 0.4, sway: 0.25 }); bMotes.root.position.set(-1.5, 1.2, -0.6); zP.add(bMotes.root);

  // ---- 2 the plain of the boon ----
  zB.add(box(140, 0.05, 100, paint(0x7a5a3a), 0, 0.02, -10));
  for (const [x, z, r, h] of [[-26, -60, 14, 10], [10, -70, 18, 13], [34, -58, 12, 9]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paint(0x6a4a44)); m.position.set(x, h / 2 - 0.5, z); zB.add(m); }
  const lone = new THREE.Group(); lone.position.set(1.45, 0, -1.6); zB.add(lone); // a lone doorway: neither inside nor outside
  const stoneB = paint(0xb8a080), goldB = metal(C.gold);
  lone.add(box(0.42, 4.2, 0.5, stoneB, -1.05, 2.1, 0), box(0.42, 4.2, 0.5, stoneB, 1.05, 2.1, 0), box(2.9, 0.5, 0.62, stoneB, 0, 4.45, 0), box(2.5, 0.12, 0.66, goldB, 0, 4.12, 0), box(2.6, 0.18, 0.9, paint(0x8a7458), 0, 0.09, 0));
  const plinth = cyl(1.0, 1.15, 0.36, paint(0x8a7458), -0.9, 0.18, 0.2, 24); zB.add(plinth); // he stands on a low stone: earth below, sky above
  const moon = makeMoon(2.4); moon.root.position.set(9, 6.2, -60); zB.add(moon.root);
  const shimmer = makeGlow(0xffd890, 3.2); shimmer.material.opacity = 0; zB.add(shimmer);
  const weapons = [makeMace(1.3, 0x9aa0aa), makeTrident(2.0), makeArrow()];
  weapons.forEach((w, i) => { w.traverse((m) => { if (m.isMesh) m.userData.floats = ["a mace", "a trident", "an arrow"][i]; }); zB.add(w); });
  // where each weapon falls from and where it lies (all at least 1.3 from him)
  const WFALL = [[0.9, 1.6, 0.0], [-2.1, 1.1, 0.0], [-0.4, 2.0, 0.3]];

  // ---- 3 the doorway of the assembly hall at twilight, from inside ----
  zD.add(box(60, 0.05, 60, paint(0x5a3a3a), 0, 0.02, 10));
  zD.add(box(30, 0.05, 20, paint(0x6a3a30), 0, 0.03, -10)); // the hall floor inside
  const wallD = paint(0xb89a74), goldD = metal(C.gold), darkD = paint(0x4a3028);
  zD.add(box(10, 9, 0.8, wallD, -6.8, 4.5, 0), box(10, 9, 0.8, wallD, 6.8, 4.5, 0), box(3.6, 3.6, 0.8, wallD, 0, 7.2, 0));
  zD.add(box(0.5, 5.6, 1.0, darkD, -1.85, 2.8, 0), box(0.5, 5.6, 1.0, darkD, 1.85, 2.8, 0), box(4.2, 0.4, 1.0, darkD, 0, 5.6, 0), box(3.9, 0.12, 1.05, goldD, 0, 5.32, 0));
  zD.add(box(3.6, 0.3, 1.4, paint(0x9a8060), 0, 0.15, 0)); // the threshold
  for (const [x, z, h] of [[-5, 14, 6], [6, 18, 7], [-9, 26, 8], [3, 30, 9]]) { const tr = new THREE.Group(); tr.add(cyl(0.12, 0.2, h, paint(0x2a1a22), 0, h / 2, 0, 8), ball(h * 0.22, paint(0x2a1a2a), 0, h, 0)); tr.position.set(x, 0, z); zD.add(tr); }
  const doorLamps = [[-2.6, -1.4], [2.6, -1.4]].map(([x, z]) => { const l = makeLamp(1.4); l.root.position.set(x, 0.02, z); zD.add(l.root); return l; });
  const doorBlaze = makeGlow(0xffe0a0, 7); doorBlaze.position.set(0, 2.8, 0.6); doorBlaze.material.opacity = 0; zD.add(doorBlaze);

  // ---- Narasimha as light (not a doll): a crowned form of light with a mane of flame ----
  const nara = makeLightForm({ s: 1.45, hex: 0xffecc0, glow: 0xffb050, halo: false, mane: true, maneHex: 0xff7a1a, name: "Narasimha's light" });
  st.scene.add(nara.root);

  // ---- the cast ----
  const hk = makeDoll({ skin: 0x6a3a42, lower: 0x8a1a22, upper: 0x6a3a42, hem: C.gold, band: C.gold, sashAcross: 0x8a1a22, beard: 0x1a1216, hair: 0x1a1216, tilak: "line", face: "anger", scale: 1.2 });
  hk.crownSlot.add(makeCrown(1.0));
  const prah = makeDoll({ skin: 0xf3c896, lower: C.turmeric, upper: 0xf3c896, hem: C.gold, band: C.gold, sashAcross: 0xfbf6ea, hair: 0x2a1a12, bun: true, tilak: "line", face: "calm", scale: 0.7 });
  const actors = [hk, prah];
  actors.forEach((a) => st.scene.add(a.root));
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const HALL = { ...LOOKS.dusk, top: 0x3a2050, mid: 0xc8603a, bot: 0x6a2a2a, fog: [0x5a2a2a, 30, 200], key: [0xffb070, 2.4], hemi: [0xffb890, 0x3a1a2a, 0.9], sun: [0xff8a3c, 0, [0, 0.4, -0.9], 1], stars: 0, ground: 0x4a2a2a };
  const PEN = { ...mixLook(LOOKS.dawn, LOOKS.gold, 0.55), ground: 0x8a7656 };
  const PLAIN = { ...LOOKS.dusk, sun: [0xff9a4c, 1, [-0.13, 0.08, -0.99], 1.0], ground: 0x7a5a3a, stars: 0.3 };
  const TWI = { top: 0x24184a, mid: 0xe8704a, bot: 0xffb070, fog: [0xd07050, 30, 220], key: [0xffa070, 2.2], hemi: [0xffb090, 0x2a1a2a, 0.85], sun: [0xffa050, 0.85, [0.1, 0.07, 0.99], 0.8], stars: 0.3, ground: 0x5a3a3a };
  const FLASH = { ...LOOKS.gold, top: 0xfff0c8, mid: 0xfff8e4, bot: 0xffe0a0, fog: [0xfff0d0, 30, 200], key: [0xffffff, 3.1], hemi: [0xfff6dc, 0xd0a060, 1.25] };

  const hallLit = (t, k = 1) => hallLamps.forEach((l, i) => l.set(k, t, i));
  const HX = -1.3, HZ = -5.3;
  const prahPray = (x, z, yaw, wonder = 0) => { show(prah); reset(prah); place(prah, x, z, yaw); pray(prah, 1); express(prah, "wonder", wonder); };

  const shots = [
    // 0 the hook: dusk in the hall; the demon king raises his fist at the stone pillar; little Prahlada prays beside
    //   it; thin gold cracks begin to glow in the stone
    { t: 0, z: 0, look: HALL, cam: [[0.5, 2.3, 5.6], [0.35, 2.3, 5.0]], at: [[0.25, 2.7, -4.6], [0.25, 2.7, -4.6]], fov: 40, ease: E.out2,
      act: (t) => {
        hallLit(t);
        const raise = ramp(t, 0.2, 1.6, E.antic);
        show(hk); reset(hk); place(hk, -0.95, -4.6, 0.35);
        arms(hk, lerp(0.3, 1.05, raise), lerp(0.15, 0.95, raise), 0.3, 0.15); express(hk, "anger", 1); gaze(hk, PX, 3.6, PZ, 0.6);
        prahPray(1.65, -4.2, -0.45, 0.3); gaze(prah, PX, 3.4, PZ, 0.7);
        pillar.crack(0.22 * ramp(t, 1.0, B[0][1]));
      } },
    // 1 at the place of his penance Brahma comes as light over a lotus; Hiranyakashipu, hands joined, asks his boon
    { t: B[1][0] - 0.4, z: 1, look: PEN, cam: [[0.9, 2.2, 10.2], [0.6, 2.25, 9.4]], at: [[-0.25, 2.25, -0.2], [-0.25, 2.3, -0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        const come = ramp(t, B[1][0] - 0.4, at(1, 0.35), E.out2);
        brahma.visible = true; brahma.position.y = lerp(0.8, 0, come); bHalo.rays.rotation.z = t * 0.25;
        bGlow.material.opacity = 0.6 * come; bCore.material.opacity = 0.95 * come;
        bMotes.root.visible = true; bMotes.tick(t, come);
        show(hk); reset(hk); place(hk, 0.9, 0.3, -0.5); pray(hk, 1); express(hk, "calm", 1);
        setEyes(hk, ramp(t, at(1, 0.2), at(1, 0.35))); gaze(hk, -1.6, 2.1, -0.6, 0.8);
        if (t > at(1, 0.55)) express(hk, "anger", ramp(t, at(1, 0.55), at(1, 0.8)) * 0.5, "calm");
      } },
    // 2 the boon: on a plain at sunset, sun on one side and the moon on the other, a lone doorway behind him; he
    //   stands on a low stone and spreads his arms
    { t: B[2][0] - 0.4, z: 2, look: PLAIN, cam: [[0.6, 2.3, 11.6], [0.5, 2.2, 10.6]], at: [[0.25, 2.45, -0.8], [0.25, 2.45, -0.8]], fov: 40, ease: E.out2,
      act: (t) => {
        moon.setPhase(1);
        show(hk); reset(hk); place(hk, -0.9, 0.2, 0.25, 0.36);
        const spread = ramp(t, at(2, 0.1), at(2, 0.4), E.antic);
        arms(hk, lerp(0.2, 0.5, spread), lerp(0.1, 1.0, spread), lerp(0.2, 0.5, spread), lerp(0.1, 1.0, spread));
        express(hk, "laugh", 0.7 * spread); gaze(hk, 2, 3.4, 8, 0.6);
      } },
    // 3 no ground, no sky, no weapon: low under him, a mace, a trident and an arrow fall out of the sky and drop harmless
    //   round his stone; a gold shimmer flickers round him
    { t: B[3][0] - 0.4, z: 2, look: PLAIN, cam: [[2.2, 0.75, 7.6], [1.8, 0.8, 7.0]], at: [[-0.6, 2.6, 0.1], [-0.6, 2.7, 0.1]], fov: 40, ease: E.out2,
      act: (t) => {
        moon.setPhase(1);
        show(hk); reset(hk); place(hk, -0.9, 0.2, 0.45, 0.36); arms(hk, 0.4, 0.9, 0.4, 0.9); express(hk, "laugh", 0.6); gaze(hk, 1, 4.5, 5, 0.6);
        weapons.forEach((w, i) => {
          const f = ramp(t, at(3, 0.08 + 0.2 * i), at(3, 0.32 + 0.2 * i), E.in2);
          const [x, z, rz] = WFALL[i];
          w.visible = f > 0;
          w.position.set(x, lerp(7.5, 0.12, f), z);
          w.rotation.set(Math.PI / 2 * f, 0.4 * i, lerp(0.3, Math.PI / 2, f) + rz);
        });
        shimmer.visible = true; shimmer.position.set(-0.9, 2.2, 0.2); shimmer.material.opacity = 0.18 + 0.2 * win(t, at(3, 0.15), at(3, 0.85), 0.1) * (0.6 + 0.4 * Math.sin(t * 9));
      } },
    // 4 drunk on the boon he rages at his own son; Prahlada stands calm, hands joined, his face to Vishnu
    { t: B[4][0] - 0.4, z: 0, look: HALL, cam: [[2.0, 1.9, 3.4], [1.8, 1.85, 2.9]], at: [[0.75, 1.75, -4.4], [0.75, 1.75, -4.4]], fov: 38, ease: E.out2,
      act: (t) => {
        hallLit(t);
        show(hk); reset(hk); place(hk, -1.0, -5.9, 0); face(hk, 1.2, -4.4); hk.root.rotation.y += 0.25;
        const jab = win(t, at(4, 0.05), at(4, 0.6), 0.12);
        arms(hk, 0.3, 0.15, lerp(0.3, 1.25, jab), lerp(0.1, 0.25, jab)); express(hk, "anger", 1); gaze(hk, 1.2, 1.4, -4.4, 1);
        prahPray(1.2, -4.4, -0.35); express(prah, "calm", 1); gaze(prah, 1.8, 4.5, 2, ramp(t, at(4, 0.55), at(4, 0.8)));
      } },
    // 5 "Is your Vishnu in this pillar?" he points at it, mocking, then strikes it with his fist; the cracks flare
    { t: B[5][0] - 0.4, z: 0, look: HALL, cam: [[1.95, 2.4, 1.8], [1.8, 2.35, 1.2]], at: [[-0.4, 2.75, -5.6], [-0.4, 2.75, -5.6]], fov: 40, ease: E.out2,
      act: (t) => {
        hallLit(t);
        const strike = ramp(t, at(5, 0.55), at(5, 0.7), E.in2), recoil = ramp(t, at(5, 0.7), at(5, 0.95));
        show(hk); reset(hk); place(hk, HX, HZ, 0); face(hk, PX, PZ); hk.root.rotation.y -= 0.75;
        const point = ramp(t, B[5][0] - 0.2, at(5, 0.2), E.antic);
        arms(hk, lerp(0.4, 1.1, point) + 0.4 * strike - 0.25 * recoil, lerp(0.15, 0.6, point), 0.25, 0.12);
        bow(hk, 0.12 * strike * (1 - recoil)); express(hk, "anger", 1); gaze(hk, PX, 2.4, PZ, 0.25);
        prahPray(1.85, -4.7, -0.6, 0.4); gaze(prah, PX, 3.0, PZ, 0.8);
        pillar.crack(0.22 + 0.6 * ramp(t, at(5, 0.68), at(5, 0.8)));
        if (t > at(5, 0.68)) { sparks.root.visible = true; sparks.tick(t, ramp(t, at(5, 0.68), B[5][1])); }
      } },
    // 6 with a sound that cracks the sky the pillar splits; Narasimha bursts out as a crowned form of light with a mane
    //   of flame; the king falls back; Prahlada looks up in wonder
    { t: B[6][0] - 0.3, z: 0, look: HALL, lookAt: (t) => mixLook(HALL, FLASH, 0.85 * win(t, B[6][0] - 0.2, at(6, 0.4), 0.2)), cam: [[1.0, 2.2, 6.6], [0.9, 2.6, 5.4]], at: [[0.1, 2.85, -5.6], [0.1, 3.0, -5.6]], fov: 42, ease: E.out2,
      act: (t) => {
        hallLit(t);
        const open = ramp(t, B[6][0] - 0.2, at(6, 0.3), E.out2), rise = ramp(t, B[6][0], at(6, 0.55), E.out2);
        pillar.crack(1); pillar.split(open); pillar.halves.forEach((g, i) => (g.position.x = (i ? 1 : -1) * open * 1.5));
        nara.root.visible = true; nara.root.position.set(PX, lerp(-1.8, 0, rise), PZ + 0.1); nara.set(rise, t);
        sparks.root.visible = true; sparks.tick(t, 1 - 0.6 * rise);
        const back = ramp(t, B[6][0], at(6, 0.4), E.out2);
        show(hk); reset(hk); place(hk, lerp(HX, -1.75, back), lerp(HZ, -4.55, back), 0); face(hk, PX, PZ); hk.root.rotation.y += 0.3;
        arms(hk, lerp(0.3, 1.5, back), lerp(0.1, 0.6, back), lerp(0.3, 1.5, back), lerp(0.1, 0.6, back)); bow(hk, -0.12 * back);
        express(hk, "fear", back); gaze(hk, PX, 3.8, PZ, 1);
        prahPray(1.85, -4.7, -0.6, ramp(t, B[6][0], at(6, 0.4))); gaze(prah, PX, 3.6, PZ, 1);
      } },
    // 7a at twilight, in the doorway of the hall: the form of light on the threshold against the evening sky; the
    //   doorway fills with light (what happens there is not shown)
    { t: B[7][0] - 0.3, z: 3, look: TWI, lookAt: (t) => mixLook(TWI, FLASH, 0.7 * ramp(t, at(7, 0.4), at(7, 0.6))), cam: [[1.1, 1.25, -9.6], [0.8, 1.35, -8.6]], at: [[0, 2.6, 0.4], [0, 2.7, 0.4]], fov: 40, ease: E.io,
      act: (t) => {
        doorLamps.forEach((l, i) => l.set(1, t, i));
        nara.root.visible = true; nara.root.position.set(0, 0.3, 0.3); nara.root.rotation.y = Math.PI; nara.set(1, t);
        doorBlaze.visible = true; doorBlaze.material.opacity = 0.75 * ramp(t, at(7, 0.35), at(7, 0.6));
      } },
    // 7b the empty throne in the dark hall, his crown fallen on the floor before it
    { t: at(7, 0.62), z: 0, look: HALL, cam: [[0.7, 2.0, -5.4], [0.6, 1.9, -6.1]], at: [[0.15, 1.15, -13.0], [0.15, 1.15, -13.0]], fov: 38, ease: E.out2,
      act: (t) => {
        hallLit(t, 0.55);
        fallenCrown.visible = true;
      } },
    // 8 Prahlada, hands joined, before the form of light; its fire softens; not one word of the boon was broken
    { t: B[8][0] - 0.4, z: 0, look: HALL, cam: [[2.4, 2.1, 4.6], [2.2, 2.15, 4.0]], at: [[-0.1, 2.35, -4.5], [-0.1, 2.4, -4.5]], fov: 40, ease: E.out2,
      act: (t) => {
        hallLit(t);
        pillar.crack(0.6); pillar.split(1);
        nara.root.visible = true; nara.root.position.set(-0.9, 0, -5.0); nara.root.rotation.y = 0.55; nara.set(lerp(1, 0.8, ramp(t, B[8][0], B[8][1])), t * 0.5);
        prahPray(0.6, -3.4, 0); face(prah, -0.9, -5.0); prah.root.rotation.y += 0.55; express(prah, "joy", ramp(t, at(8, 0.4), at(8, 0.8)));
        gaze(prah, -0.9, 3.4, -5.0, 1); bow(prah, 0.12);
      } },
    // 9 the end card: Prahlada in the doorway at twilight, hands joined, the soft form of light beside him
    { t: B[9][0] - 0.5, z: 3, look: TWI, cam: [[0.9, 1.0, -8.6], [0.8, 1.0, -8.0]], at: [[0.05, 1.9, 0.3], [0.05, 1.95, 0.3]], fov: 40, ease: E.io,
      act: (t) => {
        doorLamps.forEach((l, i) => l.set(1, t, i));
        nara.root.visible = true; nara.root.position.set(-0.95, 0.3, 0.45); nara.root.rotation.y = Math.PI - 0.25; nara.set(0.75, t * 0.5);
        prahPray(0.75, -0.25, Math.PI + 0.15); prah.root.position.y = 0.3; express(prah, "joy", 1); gaze(prah, -0.95, 3.0, 0.45, 0.6);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const a of actors) { a.root.visible = false; a.root.rotation.set(0, 0, 0); setEyes(a, 1); }
    nara.root.visible = false; nara.root.position.set(0, 0, 0); nara.root.rotation.set(0, 0, 0); nara.set(1, 0);
    pillar.crack(0); pillar.split(0); sparks.root.visible = false; sparks.tick(t, 0);
    brahma.visible = false; brahma.position.y = 0; bHalo.rays.rotation.z = 0; bGlow.material.opacity = 0.6; bCore.material.opacity = 0.95; bMotes.root.visible = false; bMotes.tick(t, 0);
    weapons.forEach((w) => { w.visible = false; w.position.set(0, 0, 0); w.rotation.set(0, 0, 0); });
    shimmer.visible = false; shimmer.material.opacity = 0;
    doorBlaze.visible = false; doorBlaze.material.opacity = 0; fallenCrown.visible = false;
    hallLamps.forEach((l) => l.set(0)); doorLamps.forEach((l) => l.set(0));
    s.act(t, u, lt);
    actors.forEach((a, k) => a.root.visible && idle(a, t, k));
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt,
    cast: [["Hiranyakashipu, the asura king", hk], ["Prahlada, his son", prah]] };
}
