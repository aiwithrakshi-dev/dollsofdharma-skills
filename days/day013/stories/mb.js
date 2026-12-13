// Day 13, Mahabharata: Bhima is poisoned (Adi Parva, Sambhava Parva, sections 128 and 129 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// No harm on screen: the poison is a faint green glow over the sweets; Bhima lies down on the bank and his eyes close;
// the binding is the coil of creeper cords left on the bank and the throw is rings spreading on the dark water, with
// Duryodhana's silhouette above them. Under the water Bhima sinks gently, eyes shut, in moonlight; the serpents of the
// Naga kingdom (the engine's new makeSerpent) circle him and the poison leaves him as green motes. Aryaka is a Naga
// elder with a five-headed hood (makeHood). The eight bowls are the engine's gold vessels, glowing.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeMotes, makeLamp, makeBanner, makePlatter, makeVessel, makeSerpent, makeHood, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day013-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zP = st.zone(); // 0 Pramanakoti: the bank of the Ganga, the water-sport house, lamps
  const zN = st.zone(); // 1 the Naga kingdom under the river
  const zG = st.zone(); // 2 the palace garden at Hastinapura
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- Pramanakoti: the bank, the river, the water-sport house ----
  zP.add(box(90, 0.05, 60, paint(0x5f7a3a), 0, 0.02, 22));
  const ganga = makeRiver(160, 50, 0x1f4a7a, 0x5a8ab8); ganga.mesh.position.set(0, 0.05, -29); zP.add(ganga.mesh);
  zP.add(box(160, 0.04, 2.0, paint(0x9a8a62), 0, 0.03, -3.6)); // a strip of sand at the water's edge
  const house = new THREE.Group(); house.position.set(4.6, 0, -0.6); zP.add(house);
  house.add(box(6.4, 0.06, 4.6, lacquer(0x9a1f2c), 0, 0.04, 0));
  for (const [x, z] of [[-2.9, -2.0], [2.9, -2.0], [-2.9, 2.0], [2.9, 2.0]]) house.add(cyl(0.16, 0.2, 3.4, lacquer(0xf2e2c0), x, 1.7, z, 14), cyl(0.24, 0.24, 0.14, metal(C.gold), x, 3.42, z, 14));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.8, 4), lacquer(C.maroon)); roof.rotation.y = Math.PI / 4; roof.position.y = 4.4; house.add(roof);
  house.add(box(6.6, 0.24, 4.8, metal(C.gold), 0, 3.56, 0));
  const hangs = [-1.5, 0, 1.5].map((x, i) => { const b = makeBanner(i === 1 ? 0xf2c84a : C.vermilion, 1.4); b.root.position.set(x, 3.4, 2.15); house.add(b.root); return b; });
  const lamps = [[1.2, 2.1], [3.4, 2.4], [5.8, 2.4], [8.0, 2.1], [-4.2, 2.6], [11.8, 1.2]].map(([x, z]) => { const l = makeLamp(1.4); l.root.position.set(x, 0.02, z); zP.add(l.root); return l; });
  for (const [x, z, h] of [[-9, 4, 8], [-13, -1, 9], [12, 6, 8], [15, 1, 9], [-6, 10, 7], [9, 12, 7.5]]) { const tr = makeTree(h, 0x2c6a3a); tr.position.set(x, 0, z); zP.add(tr); }
  const sweetsGlow = makeGlow(0x8aff9a, 0.9); zP.add(sweetsGlow);
  const platter = makePlatter(0.8); zP.add(platter.root);
  const coil = new THREE.Group(); zP.add(coil); // the creeper cords left on the bank
  for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.28 + 0.05 * k, 0.03, 6, 20), lacquer(0x3f7a2a)); r.rotation.x = Math.PI / 2 + 0.2 * (k % 2); r.position.y = 0.04 + 0.03 * k; coil.add(r); }
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.5, fog: false })); r.rotation.x = -Math.PI / 2; zP.add(r); return r; });
  const splash = makeMotes({ n: 50, w: 1.6, h: 1.6, d: 1.6, hex: 0xe8f6ff, size: 0.09, rise: 0.8, sway: 0.3 }); zP.add(splash.root);
  const poisonP = makeMotes({ n: 30, w: 1.4, h: 1.6, d: 0.8, hex: 0x8aff9a, size: 0.07, rise: 0.25, sway: 0.15 }); zP.add(poisonP.root);
  const moonP = makeGlow(0xeef2ff, 4.0); moonP.position.set(-14, 22, -70); zP.add(moonP);

  // ---- the Naga kingdom under the river ----
  zN.add(box(90, 0.05, 90, paint(0x2a4a42), 0, 0.02, -10));
  for (let k = 0; k < 18; k++) { const r = ball(0.5 + 0.7 * hash(k, 2), paint(0x3a5a50), -14 + 28 * hash(k, 3), 0.1, -24 + 18 * hash(k, 4)); r.scale.y *= 0.5; zN.add(r); }
  const weeds = [];
  for (let k = 0; k < 22; k++) { const x = -12 + 24 * hash(k, 7), z = -20 + 16 * hash(k, 8); if (Math.abs(x) < 3 && z > -6) continue; const w = cyl(0.04, 0.08, 2 + 3 * hash(k, 9), lacquer(k % 2 ? 0x2f8a5a : 0x3a9a6a), x, 1.2, z, 6); weeds.push(w); zN.add(w); }
  const nagaHall = new THREE.Group(); nagaHall.position.set(0, 0, -11); zN.add(nagaHall);
  for (const sx of [-1, 1]) for (const z of [0, -4]) nagaHall.add(cyl(0.4, 0.5, 6.5, lacquer(0x2a7a6a), sx * 4.2, 3.25, z, 14), cyl(0.6, 0.6, 0.3, metal(C.gold), sx * 4.2, 6.6, z, 14));
  nagaHall.add(box(10, 0.5, 5.2, metal(C.gold), 0, 6.9, -2));
  const jewel = makeGlow(0x7affe0, 3.2); jewel.position.set(0, 4.6, -12.5); jewel.material.opacity = 0.35; zN.add(jewel);
  const bubbles = makeMotes({ n: 90, w: 16, h: 10, d: 10, hex: 0xcff6ff, size: 0.09, rise: 0.5, sway: 0.3 }); bubbles.root.position.set(0, 0, -4); zN.add(bubbles.root);
  const shaft = makeGlow(0xd8f4ff, 9); shaft.position.set(-2, 9, -6); shaft.scale.set(3, 14, 1); shaft.material.opacity = 0.18; zN.add(shaft);
  const poisonN = makeMotes({ n: 40, w: 2.6, h: 2.4, d: 1.0, hex: 0x8aff9a, size: 0.08, rise: 0.4, sway: 0.2 }); zN.add(poisonN.root);
  const strength = makeMotes({ n: 50, w: 1.6, h: 3.2, d: 1.2, hex: 0xffe08a, size: 0.09, rise: 0.5, sway: 0.25 }); zN.add(strength.root);
  const serpents = [0x2f6a4a, 0x3a7a3a, 0x2a5a6a, 0x4a7a2a, 0x2f6a5a, 0x3a6a3a].map((hex, i) => { const s = makeSerpent({ s: 0.95 + 0.15 * (i % 3), hex }); s.root.traverse((m) => { if (m.isMesh) m.userData.floats = "a serpent"; }); st.scene.add(s.root); return s; });
  const table = box(5.6, 0.7, 1.2, lacquer(0x2a5a52), 0, 0.35, -3.2); zN.add(table); // shown only in the drinking shot (the serpents circle where it stands)
  const bowls = [];
  for (let k = 0; k < 8; k++) { const v = makeVessel(0.42, { body: C.gold, lidHex: C.gold, fill: 0xffe9a0 }); v.lid.visible = false; v.root.position.set(-2.45 + k * 0.7, 0.7, -3.2); zN.add(v.root); bowls.push(v); }
  const heldBowl = makeVessel(0.42, { body: C.gold, lidHex: C.gold, fill: 0xffe9a0 }); heldBowl.lid.visible = false;
  heldBowl.root.position.set(0, -0.74, 0.12); heldBowl.root.rotation.x = -0.5;

  // ---- the palace garden ----
  zG.add(box(90, 0.05, 90, paint(0x6f9a48), 0, 0.02, -10));
  zG.add(box(3.2, 0.04, 30, paint(0xd9c39a), 0, 0.03, -6));
  for (const [x, z, h, leaf] of [[-6, -6, 8, 0x2f8a4a], [6.5, -7, 8.5, 0x2c7a40], [-9, -1, 7, 0x3a9a50], [9, -1, 7, 0x2f8a4a], [-3, -16, 10, 0x2c7a40], [4, -18, 10, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zG.add(tr); }
  const wall = box(40, 4, 0.8, paint(0xe6d3ac), 0, 2, -22); zG.add(wall);
  for (let k = 0; k < 24; k++) { const fl = ball(0.09, lacquer(k % 2 ? 0xf2a020 : 0xe8612b), -7 + 14 * hash(k, 21), 0.09, -6 + 9 * hash(k, 22)); zG.add(fl); }

  // ---- the cast ----
  const bhima = makeDoll({ skin: 0xe9b07a, lower: C.maroon, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.95 });
  const cords = new THREE.Group(); // the creeper cords round him
  for (const y of [0.95, 1.2, 1.42]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 6, 28), lacquer(0x3f7a2a)); r.rotation.x = Math.PI / 2; r.position.y = y; cords.add(r); }
  bhima.squash.add(cords); cords.visible = false;
  const mace = makeMace(1.15); mace.position.set(0, -0.66, 0.06); mace.rotation.x = Math.PI / 2; bhima.armR.add(mace);
  bhima.armR.add(heldBowl.root);
  const duryo = makeDoll({ skin: 0xf1c08a, lower: C.turmeric, upper: 0xfff3c4, hem: C.maroon, band: C.maroon, sashAcross: C.maroon, tilak: "line", scale: 1.0 });
  duryo.crownSlot.add(makeCrown(0.85));
  const kaurava = (skin, lower) => { const d = makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.72 }); return d; };
  const kA = kaurava(0xf3c896, 0x2a6a9a), kB = kaurava(0xe9b07a, 0x6a3fb0), kC = kaurava(0xf1c08a, 0x2a8a6a);
  const aryaka = makeDoll({ skin: 0xd9c8a0, lower: 0x2a7a6a, upper: 0xd9c8a0, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0xe8e4dc, beard: 0xe8e4dc, bun: true, face: "calm", scale: 1.15 });
  const hood = makeHood({ n: 5, hex: 0x2f6a4a, belly: 0xe6d8a0 }); hood.root.position.set(0, 0.18, -0.34); hood.root.scale.setScalar(1.05); aryaka.head.add(hood.root);
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const yudhi = makeDoll({ skin: 0xf1c08a, lower: 0xfff6e6, upper: 0xfff3c4, hem: C.gold, band: C.gold, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.92 });
  const actors = [bhima, duryo, kA, kB, kC, aryaka, kunti, yudhi];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DUSK = { ...LOOKS.dusk, top: 0x3a3a7a, mid: 0xff9d6c, bot: 0xd9764f, ground: 0x5f7a3a, key: [0xffc090, 2.3] };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x1a2450, ground: 0x3a4a3a, key: [0xc0d0ff, 1.9], hemi: [0x8a9ad0, 0x1a1c2c, 0.9], stars: 1 };
  const POISON = { ...NIGHT, top: 0x0a1a30, mid: 0x2a5a5a, key: [0xb0ffc0, 1.7], hemi: [0x7ab09a, 0x10181a, 0.8] };
  const DEEP = { ...LOOKS.under, top: 0x0c3a52, mid: 0x1f6a7a, bot: 0x0a2a36, fog: [0x10404e, 14, 95], key: [0xb0e8f0, 1.9], hemi: [0x7ac0d0, 0x0a1a20, 0.9], sun: [0xbfe8ff, 0, [0.3, 0.8, 0.4], 1], stars: 0, ground: 0x2a4a42 };
  const NAGA = { ...DEEP, top: 0x0a3a4a, mid: 0x2a8a7a, key: [0xd0f0d8, 2.2], hemi: [0x9ad8c0, 0x0a2020, 1.0] };
  const GOLDN = { ...NAGA, mid: 0x6a9a6a, bot: 0x3a4a2a, key: [0xffe8b0, 2.4], hemi: [0xffe0a0, 0x1a2a20, 1.0] };
  const DAY = { ...LOOKS.day, ground: 0x6f9a48 };
  const DAWN = { ...LOOKS.dawn, ground: 0x6f9a48 };

  // Bhima lying on his back along X, head towards -X (roll about Z); y lifts him to the ground's height
  const lie = (d, x, y, z, roll = Math.PI / 2) => { d.root.position.set(x, y, z); d.root.rotation.set(0, 0, roll); };
  const kauravasTumbled = (t) => {
    // the Kaurava boys sit on the grass where Bhima's games left them, laughing it off, never hurt
    for (const [d, x, z, yaw, ph] of [[kA, -1.25, 1.1, 0.7, 0], [kB, 1.6, 0.9, -0.8, 1], [kC, -0.3, 2.0, 0.2, 2]]) {
      show(d); reset(d); place(d, x, z, yaw, -0.32); bow(d, -0.12); arms(d, 0.4, 0.5, 0.4, 0.5); express(d, "laugh", 0.6 + 0.3 * Math.sin(t * 2 + ph));
    }
  };

  const shots = [
    // 0 the hook: under the moonlit river, bound Bhima sinks slowly, eyes shut; far below, the serpents' eyes glint
    { t: 0, z: 1, look: DEEP, noGround: false, cam: [[2.6, 1.6, 9.6], [2.2, 1.4, 8.8]], at: [[0, 2.9, 0], [0, 2.7, 0]], fov: 40, ease: E.out2,
      act: (t) => {
        bubbles.tick(t, 1);
        show(bhima); reset(bhima); setEyes(bhima, 0); express(bhima, "calm", 1); cords.visible = true; mace.visible = false;
        lie(bhima, 1.1, lerp(3.0, 1.9, ramp(t, 0, B[0][1] + 0.4, E.out2)), 0.2, Math.PI / 2 - 0.25 + 0.05 * Math.sin(t * 0.7));
        shaft.visible = true; shaft.position.set(0.8, 9, -1.5);
        serpents.forEach((s, i) => { if (i > 2) return; s.root.visible = true; s.root.position.set(-3.2 + i * 3.1, 0, -4.5 - i * 0.8); s.root.rotation.y = 0.6 - i * 0.5; s.set(t + i, 0.6, 0, 0.6); });
      } },
    // 1 in play: the palace garden; Bhima stands tall among the Kaurava boys sitting where he tipped them; Duryodhana glares
    { t: B[1][0] - 0.4, z: 2, look: DAY, cam: [[1.6, 3.0, 13.6], [1.3, 2.9, 12.8]], at: [[0.6, 1.4, 0], [0.6, 1.4, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        show(bhima); reset(bhima); place(bhima, 0, 0, 0.1); express(bhima, "laugh", 0.7); arms(bhima, 0.3, 1.1 + 0.15 * Math.sin(t * 3), 0.3, 1.1 + 0.15 * Math.sin(t * 3 + 1));
        kauravasTumbled(t);
        const turn = ramp(t, at(1, 0.45), at(1, 0.75));
        show(duryo); reset(duryo); place(duryo, 2.6, -1.4, -0.6); express(duryo, "anger", turn); arms(duryo, 0.2, 0.0, 0.2, 0.0); gaze(duryo, 0, 1.8, 0, 1);
      } },
    // 2 Pramanakoti: dusk on the Ganga; the water-sport house with its hangings and lamps on the bank
    { t: B[2][0] - 0.4, z: 0, look: DUSK, cam: [[-4.0, 3.6, 15.0], [-3.2, 3.4, 13.6]], at: [[3.0, 2.2, -1.0], [3.4, 2.2, -1.0]], fov: 40, ease: E.io,
      act: (t) => {
        ganga.tick(t); ganga.tint(0x2a4a7a, 0xb88a6a);
        hangs.forEach((h, i) => h.wave(t, i)); lamps.forEach((l, i) => l.set(1, t, i));
        show(duryo); reset(duryo); place(duryo, 3.4, 0.6, -0.4); express(duryo, "joy", 1); arms(duryo, 0.35, 0.35, 0.35, 0.35);
      } },
    // 3 like a friend: Duryodhana, smiling, holds out the plate of sweets; a faint green glow over them; Bhima eats
    { t: B[3][0] - 0.4, z: 0, look: NIGHT, cam: [[3.8, 2.0, 9.0], [3.7, 1.95, 8.3]], at: [[4.7, 1.5, -0.2], [4.7, 1.5, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        ganga.tick(t); ganga.tint(0x1f3a6a, 0x3a5a8a);
        hangs.forEach((h, i) => h.wave(t, i)); lamps.forEach((l, i) => l.set(1, t, i));
        show(duryo, bhima);
        reset(duryo); place(duryo, 5.6, -0.6, -1.0); express(duryo, "joy", 1); arms(duryo, 1.05, 0.05, 1.05, -0.05);
        reset(bhima); place(bhima, 3.9, 0.4, 0.85); express(bhima, "joy", 1); mace.visible = false;
        const eat = Math.max(0, Math.sin((t - B[3][0]) * 3.4)) * ramp(t, at(3, 0.35), at(3, 0.45));
        arms(bhima, 0.6 + 0.9 * eat, 0.05, 0.4, 0.05); gaze(bhima, 4.95, 1.4, -0.2, 0.35 * (1 - eat));
        platter.root.visible = true; platter.root.position.set(4.95, 1.05, -0.2); platter.set(1 - 0.6 * ramp(t, at(3, 0.4), B[3][1]));
        sweetsGlow.visible = true; sweetsGlow.position.set(4.95, 1.3, -0.2); sweetsGlow.material.opacity = 0.32 + 0.08 * Math.sin(t * 4);
      } },
    // 4 tired from the river games, he lies down on the bank; his eyes close; a little green rises and fades
    { t: B[4][0] - 0.4, z: 0, look: NIGHT, lookAt: (t) => mixLook(NIGHT, POISON, ramp(t, at(4, 0.5), B[4][1])), cam: [[-1.6, 2.4, 6.6], [-1.4, 2.2, 6.0]], at: [[-1.4, 0.8, 0.4], [-1.4, 0.7, 0.4]], fov: 38, ease: E.out2,
      act: (t) => {
        ganga.tick(t); ganga.tint(0x1f3a6a, 0x3a5a8a); lamps.forEach((l, i) => l.set(1, t, i));
        show(bhima); reset(bhima); mace.visible = false;
        lie(bhima, -0.2, 0.52, 0.4); express(bhima, "calm", ramp(t, at(4, 0.2), at(4, 0.6)));
        setEyes(bhima, 1 - ramp(t, at(4, 0.55), at(4, 0.8)));
        poisonP.root.visible = true; poisonP.root.position.set(-1.0, 0.6, 0.4); poisonP.tick(t, win(t, at(4, 0.55), B[4][1] + 0.3, 0.3));
      } },
    // 5 bound and thrown in: the coil of creeper cords on the bank, Duryodhana's dark figure at the edge, rings on the water
    { t: B[5][0] - 0.4, z: 0, look: POISON, cam: [[-1.0, 1.0, 5.4], [-1.1, 1.1, 4.8]], at: [[-0.5, 1.4, -4.6], [-0.5, 1.5, -4.6]], fov: 40, ease: E.out2,
      act: (t) => {
        ganga.tick(t); ganga.tint(0x10243a, 0x2a4a6a);
        coil.visible = ramp(t, B[5][0], at(5, 0.4)) < 0.5; coil.position.set(-0.2, 0, -0.6);
        show(duryo); reset(duryo); place(duryo, -1.1, -2.9, 2.6); express(duryo, "anger", 1); arms(duryo, 0.5, 0.1, 0.9 * win(t, at(5, 0.4), at(5, 0.75), 0.1), 0.1); gaze(duryo, -0.6, 0.2, -6.5, 1);
        const hit = at(5, 0.62), sp = ramp(t, hit, B[5][1] + 0.5, E.lin);
        rings.forEach((r, i) => { const u = clamp(sp * 1.3 - i * 0.25); r.visible = u > 0; r.position.set(-0.6, 0.08, -6.5); r.scale.setScalar(0.4 + 3.2 * u); r.material.opacity = 0.5 * (1 - u); });
        splash.root.visible = true; splash.root.position.set(-0.6, 0.06, -6.5); splash.tick(t, win(t, hit, hit + 1.0, 0.1));
        moonP.visible = true;
      } },
    // 6 the Naga kingdom: Bhima on the riverbed; the serpents circle him and their venom draws the poison out as green motes
    { t: B[6][0] - 0.4, z: 1, look: NAGA, cam: [[0.6, 3.4, 9.6], [0.4, 3.0, 8.6]], at: [[0, 0.8, -1.0], [0, 0.8, -1.0]], fov: 40, ease: E.out2,
      act: (t) => {
        bubbles.tick(t, 1);
        show(bhima); reset(bhima); setEyes(bhima, 0); express(bhima, "calm", 1); cords.visible = true; mace.visible = false;
        lie(bhima, 0.95, 0.52, -1.0);
        serpents.forEach((s, i) => {
          s.root.visible = true;
          const a = (t - B[6][0]) * 0.55 + (i / serpents.length) * Math.PI * 2, r = 2.7 + 0.25 * (i % 2);
          s.root.position.set(Math.cos(a) * r * 1.15, 0, -1.0 + Math.sin(a) * r * 0.75); s.root.rotation.y = -a; // glide round him, heads leading
          s.set(t + i * 0.7, 1, 0.25 * win(t, at(6, 0.35 + 0.05 * i), at(6, 0.6 + 0.05 * i), 0.15), 0);
        });
        poisonN.root.visible = true; poisonN.root.position.set(0, 0.7, -1.0); poisonN.tick(t, win(t, at(6, 0.4), B[6][1] + 0.4, 0.4));
        shaft.visible = true; shaft.position.set(-1, 9, -4);
      } },
    // 7 he wakes and bursts his bonds; Aryaka, the Naga elder with his five-headed hood, opens his arms to him
    { t: B[7][0] - 0.4, z: 1, look: NAGA, cam: [[0.6, 2.4, 9.4], [0.4, 2.3, 8.6]], at: [[0, 1.7, -2.0], [0, 1.7, -2.0]], fov: 38, ease: E.out2,
      act: (t) => {
        bubbles.tick(t, 1); jewel.visible = true;
        const burst = ramp(t, B[7][0], at(7, 0.3), E.out2);
        show(bhima); reset(bhima); place(bhima, 1.35, -1.9, -Math.PI / 2 + 0.5); mace.visible = false;
        express(bhima, "wonder", 1 - ramp(t, at(7, 0.5), at(7, 0.8))); arms(bhima, 0.3, 1.2 * burst, 0.3, 1.2 * burst);
        if (t > at(7, 0.55)) pray(bhima, ramp(t, at(7, 0.55), at(7, 0.8), E.antic));
        cords.visible = burst < 0.98; cords.scale.setScalar(1 + 0.8 * burst);
        show(aryaka); reset(aryaka); place(aryaka, -1.35, -2.0, Math.PI / 2 - 0.5); express(aryaka, "joy", ramp(t, at(7, 0.4), at(7, 0.7)));
        arms(aryaka, 0.6, 0.6 * ramp(t, at(7, 0.45), at(7, 0.75)), 0.6, 0.6 * ramp(t, at(7, 0.45), at(7, 0.75)));
        gaze(bhima, -1.35, 2.2, -2.0, 0.6); gaze(aryaka, 1.35, 1.6, -1.9, 0.8);
        serpents.forEach((s, i) => { if (i < 4) return; s.root.visible = true; s.root.position.set(i === 4 ? -4.4 : 4.2, 0, -4.6); s.root.rotation.y = i === 4 ? 0.5 : -0.5; s.set(t, 0, 0.8, 0); });
      } },
    // 8a eight bowls: the gold vessels on the Naga table; Bhima drinks, and the strength rises round him in gold
    { t: B[8][0] - 0.4, z: 1, look: GOLDN, cam: [[0.8, 2.6, 7.4], [0.6, 2.5, 6.8]], at: [[0, 1.5, -1.8], [0, 1.5, -1.8]], fov: 38, ease: E.out2,
      act: (t) => {
        bubbles.tick(t, 1); jewel.visible = true;
        const u = ramp(t, B[8][0], at(8, 0.5), E.lin), drunk = Math.floor(u * 8);
        table.visible = true; bowls.forEach((v, k) => { v.root.visible = k >= drunk; });
        show(bhima); reset(bhima); place(bhima, 0.2, -1.8, 0); mace.visible = false;
        heldBowl.root.visible = true; arms(bhima, 0.2, 0.1, 1.35 + 0.25 * Math.sin(u * Math.PI * 16), 0.05);
        express(bhima, "joy", 1); gaze(bhima, 0.3, 2.5, 2, 0.5);
        strength.root.visible = true; strength.root.position.set(0.2, 0.2, -1.8); strength.tick(t, ramp(t, B[8][0], at(8, 0.4)));
      } },
    // 8b eight days later he comes home: dawn in the garden, Kunti and Yudhishthira run to him
    { t: at(8, 0.55), z: 2, look: DAWN, cam: [[0.2, 2.5, 11.2], [0.1, 2.4, 10.4]], at: [[0, 1.4, -1.0], [0, 1.4, -1.0]], fov: 38, ease: E.out2,
      act: (t) => {
        const w = ramp(t, at(8, 0.55), B[8][1], E.out2);
        show(bhima, kunti, yudhi);
        reset(bhima); place(bhima, lerp(4.2, 1.0, w), -0.9, -Math.PI / 2 + 0.45); stride(bhima, t * 6, 1 - w, 0.08); express(bhima, "joy", 1); mace.visible = true;
        mace.rotation.set(-bhima.armR.rotation.x, 0, -bhima.armR.rotation.z); // carried upright, not pointed at his mother
        reset(kunti); place(kunti, -1.2, -0.5, Math.PI / 2 - 0.45); express(kunti, "wonder", 1 - w); arms(kunti, 0.7 * w, 0.4 * w, 0.7 * w, 0.4 * w); gaze(kunti, bhima.root.position.x, 1.8, -0.9, 0.8);
        reset(yudhi); place(yudhi, -0.6, -2.4, Math.PI / 2 - 0.3); express(yudhi, "joy", w); gaze(yudhi, bhima.root.position.x, 1.8, -0.9, 0.8);
      } },
    // 9 poisoning, or Naga rescue: Bhima at dawn by the Ganga with his mace; a serpent rises from the water behind him
    { t: B[9][0] - 0.5, z: 0, look: DAWN, cam: [[1.4, 2.0, 9.8], [1.8, 2.6, 12.2]], at: [[0.2, 1.6, -0.6], [0.2, 1.9, -1.2]], fov: 40, ease: E.io,
      act: (t) => {
        ganga.tick(t); ganga.tint(0x3a6a9a, 0xd8b890);
        show(bhima); reset(bhima); place(bhima, 0.4, 0.2, 0.2); express(bhima, "joy", 1); mace.visible = true; arms(bhima, 0.2, 0.15, 0.85, 0.1); gaze(bhima, 1.5, 1.8, 4, 0.4);
        const s = serpents[0]; s.root.visible = true; s.root.position.set(-2.1, -0.2, -4.3); s.root.rotation.y = 0.6; s.root.scale.setScalar(1.7); s.set(t, 0, ramp(t, B[9][0], B[9][0] + 1.5), 0);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    cords.visible = false; cords.scale.setScalar(1); mace.visible = true; mace.rotation.set(Math.PI / 2, 0, 0); heldBowl.root.visible = false;
    platter.root.visible = false; platter.set(1); sweetsGlow.visible = false; coil.visible = false;
    rings.forEach((r) => (r.visible = false)); splash.root.visible = false; splash.tick(t, 0);
    poisonP.root.visible = false; poisonP.tick(t, 0); poisonN.root.visible = false; poisonN.tick(t, 0); strength.root.visible = false; strength.tick(t, 0);
    bubbles.tick(t, 0); shaft.visible = false; jewel.visible = false; moonP.visible = false;
    lamps.forEach((l) => l.set(0)); hangs.forEach((h) => h.wave(0, 0));
    bowls.forEach((v) => (v.root.visible = false)); table.visible = false;
    for (const sp of serpents) { sp.root.visible = false; sp.root.position.set(0, 0, 0); sp.root.rotation.set(0, 0, 0); sp.root.scale.setScalar(1); sp.rest(); }
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible && a.root.rotation.z === 0) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  const serpentCast = serpents[0];
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Bhima", bhima], ["Duryodhana", duryo], ["A Kaurava brother", kA], ["Another Kaurava brother", kB], ["A third Kaurava brother", kC], ["Aryaka, the Naga elder", aryaka], ["Kunti", kunti], ["Yudhishthira", yudhi], ["A serpent of the Naga kingdom", serpentCast]] };
}
