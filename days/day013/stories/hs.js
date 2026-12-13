// Day 13, Hidden stories: The gatekeepers who became Vishnu's enemies (Bhagavata Purana 3.15-3.16 and 7.1).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Jaya and Vijaya are four-armed, as the text describes them (3.15, "four bluish arms", maces, diadems): the engine's new
// addArms gives each a raised pair holding the conch and the discus, and the lower right hand rests on a mace. The four
// Kumaras are small boy-sages in plain white cloth. Vishnu is not built as a doll (iconography.md): he comes as a solid
// form of pale gold light with a tall crown and a ring of rays, his discus beside him. The three births are three pairs
// of kings in dark rooms; their ends are never shown: a discus of light falls, the frame fills with light, the pair is
// gone, and two small lights rise and return to the gate.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeMace, addArms, makeConch, addHeads } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeMotes, makeLamp, makeCloud, makeLotus, makeHalo, makeChakra, makeFire, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day013-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zV = st.zone(); // 0 Vaikuntha: seven gates on a floor of light, the golden door of the seventh
  const zB = st.zone(); // 1 the three births: three dark rooms side by side
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- Vaikuntha ----
  zV.add(box(60, 0.06, 80, lacquer(0xf4ecd8), 0, 0.03, 10));
  zV.add(box(4.2, 0.07, 40, lacquer(0x2a4aa0), 0, 0.04, 14)); // a blue path through the gates
  const GOLD = metal(C.gold, 0.3);
  const gateCols = [0xf4ecd8, 0x9ad0ff, 0xf2c84a, 0xffffff, 0xe8b8d0, 0xa8e0c0];
  for (let k = 1; k <= 6; k++) {
    const z = 3.2 + k * 3.4, M = lacquer(gateCols[k - 1]);
    for (const sx of [-1, 1]) zV.add(cyl(0.32, 0.38, 5.6, M, sx * 2.9, 2.8, z, 16), cyl(0.46, 0.46, 0.24, GOLD, sx * 2.9, 5.7, z, 16), cyl(0.46, 0.46, 0.24, GOLD, sx * 2.9, 0.12, z, 16));
    zV.add(box(6.6, 0.5, 0.7, M, 0, 6.05, z), box(6.8, 0.14, 0.8, GOLD, 0, 6.36, z), ball(0.38, GOLD, 0, 6.7, z));
  }
  // the seventh gate: a golden door between two tall pillars, the light of the Lord behind it
  for (const sx of [-1, 1]) zV.add(cyl(0.42, 0.5, 7.2, GOLD, sx * 3.4, 3.6, -1.6, 18));
  zV.add(box(7.6, 0.8, 0.9, GOLD, 0, 7.5, -1.6), ball(0.6, GOLD, 0, 8.3, -1.6));
  const doorL = box(2.3, 6.4, 0.24, metal(0xe8b84a, 0.25), -1.15, 3.2, -1.7), doorR = box(2.3, 6.4, 0.24, metal(0xe8b84a, 0.25), 1.15, 3.2, -1.7);
  // carved leaves: three deep-blue panels framed in gold on each, a gold lotus boss in each panel
  for (const d of [doorL, doorR]) for (const y of [-2.0, 0, 2.0]) { d.add(box(1.7, 1.6, 0.06, lacquer(0x1f3a8a), 0, y, 0.14), box(1.84, 0.1, 0.1, GOLD, 0, y + 0.85, 0.15), box(1.84, 0.1, 0.1, GOLD, 0, y - 0.85, 0.15), ball(0.2, GOLD, 0, y, 0.2)); }
  zV.add(box(4.9, 0.5, 0.5, lacquer(0x1f3a8a), 0, 6.65, -1.55), box(5.1, 0.12, 0.6, GOLD, 0, 6.95, -1.5));
  zV.add(doorL, doorR);
  const behind = makeGlow(0xfff0c0, 9); behind.position.set(0, 3.4, -3.2); behind.material.opacity = 0.35; zV.add(behind);
  for (const [x, y, z, s] of [[-11, 3, -8, 3.4], [11, 4, -10, 3.6], [-14, 8, 4, 3.0], [14, 7, 6, 3.2], [-12, 2, 14, 2.8], [12, 2.5, 18, 2.8]]) { const c = makeCloud(s); c.position.set(x, y, z); zV.add(c); }
    const motesV = makeMotes({ n: 80, w: 14, h: 8, d: 14, hex: 0xfff0c0, size: 0.1, rise: 0.15, sway: 0.4 }); motesV.root.position.set(0, 0, 6); zV.add(motesV.root);
  const curseFlash = makeGlow(0xff5a3a, 9); zV.add(curseFlash);
  // the choice: seven lamps of light on the left, three red flames on the right
  const seven = []; for (let k = 0; k < 7; k++) { const l = makeLamp(1.25); l.root.position.set(-2.05 + k * 0.27, 0.07, 2.7 + 0.25 * Math.sin((k / 6) * Math.PI)); zV.add(l.root); seven.push(l); }
  const three = [0, 1, 2].map((k) => { const f = makeFire(0.36); f.root.position.set(0.75 + k * 0.6, 0.07, 2.9 - 0.2 * Math.abs(k - 1)); zV.add(f.root); return f; });
  const returning = [0, 1].map(() => { const g = makeGlow(0xfff0c8, 1.6); zV.add(g); return g; });

  // ---- the three births: three rooms side by side (x -14, 0, 14) ----
  zB.add(box(80, 0.06, 40, paint(0x2a2228), 0, 0.03, -4));
  const ROOMS = [
    { x: -14, wall: 0x4a1a22, trim: 0x8a6a2a }, // the Daitya kings, sons of Diti
    { x: 0, wall: 0x6a4a1a, trim: C.gold },     // Lanka of gold
    { x: 14, wall: 0x2a2a4a, trim: 0xb8b8c8 },  // the court of Chedi
  ];
  for (const r of ROOMS) {
    zB.add(box(9, 7, 0.6, paint(r.wall), r.x, 3.5, -4.4), box(9.2, 0.3, 0.8, metal(r.trim, 0.35), r.x, 6.9, -4.3));
    for (const sx of [-1, 1]) zB.add(cyl(0.34, 0.4, 6.6, paint(r.wall), r.x + sx * 3.8, 3.3, -3.6, 14), cyl(0.5, 0.5, 0.26, metal(r.trim, 0.35), r.x + sx * 3.8, 6.6, -3.6, 14));
  }
  for (const r of ROOMS) zB.add(box(2.2, 1.0, 1.2, metal(r.trim, 0.4), r.x, 0.5, -3.4), box(2.2, 2.4, 0.3, metal(r.trim, 0.4), r.x, 1.2, -3.95), ball(0.3, metal(r.trim, 0.4), r.x, 2.55, -3.95)); // an empty throne behind each pair
  const throneLight = ROOMS.map((r) => { const g = makeGlow(0xff7a4a, 6); g.position.set(r.x, 3.6, -3.8); g.material.opacity = 0.18; zB.add(g); return g; });
  const discFall = makeChakra(0.6, { flame: 0xffe08a }); discFall.root.traverse((m) => { if (m.isMesh) m.userData.floats = "the discus"; }); zB.add(discFall.root);
  const flashB = makeGlow(0xfff4d8, 16); zB.add(flashB);
  const souls = [0, 1].map(() => { const g = makeGlow(0xfff0c8, 1.4); zB.add(g); return g; });
  const soulMotes = makeMotes({ n: 40, w: 2.6, h: 6, d: 1.0, hex: 0xfff0c0, size: 0.09, rise: 0.6, sway: 0.15 }); zB.add(soulMotes.root);

  // ---- the cast ----
  const BLUE = 0x4a6ab8;
  const keeper = (conchLeft) => {
    const d = makeDoll({ skin: BLUE, lower: C.turmeric, upper: BLUE, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.15 });
    d.crownSlot.add(makeCrown(0.95));
    const disc = makeChakra(0.2, { flame: 0xffe08a, glow: false });
    addArms(d, { skin: BLUE, left: conchLeft ? makeConch(1.1) : disc.root, right: conchLeft ? disc.root : makeConch(1.1) });
    d.mace = makeMace(1.3); d.mace.position.set(0, -0.66, 0.06); d.armR.add(d.mace);
    return d;
  };
  const jaya = keeper(true), vijaya = keeper(false);
  const kumara = (k) => makeDoll({ skin: [0xf6d8b0, 0xf3d0a4, 0xf6dcb8, 0xf0cc9c][k], lower: 0xfff6e6, upper: [0xf6d8b0, 0xf3d0a4, 0xf6dcb8, 0xf0cc9c][k], hem: 0xf2e2c0, band: 0xf2e2c0, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.55 });
  const kumaras = [0, 1, 2, 3].map(kumara);
  const asuraKing = (skin, lower, beard) => { const d = makeDoll({ skin, lower, upper: skin, hem: C.gold, band: C.gold, sashAcross: 0x8a1a22, beard, hair: 0x1a1216, tilak: "line", face: "anger", scale: 1.2 }); d.crownSlot.add(makeCrown(1.0)); return d; };
  const hiranyaksha = asuraKing(0x7a4a3a, 0x3a1a3a, 0x1a1216), hiranyakashipu = asuraKing(0x6a3a42, 0x8a1a22, 0x1a1216);
  hiranyakashipu.mace = makeMace(1.3, 0x8a6a2a); hiranyakashipu.mace.position.set(0, -0.66, 0.06); hiranyakashipu.armR.add(hiranyakashipu.mace);
  const ravana = makeDoll({ skin: 0x8a6f58, lower: 0x4a1a3a, upper: 0x8a6f58, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x1a1216, tilak: "line", face: "anger", scale: 1.2 });
  ravana.crownSlot.add(makeCrown(1.0)); addHeads(ravana, { skin: 0x8a6f58, hair: 0x1a1216 });
  const kumbha = makeDoll({ skin: 0x4a3a40, lower: 0x2a2a3a, upper: 0x4a3a40, hem: 0x8a6a2a, band: 0x8a6a2a, hair: 0x1a1216, beard: 0x1a1216, face: "anger", scale: 1.65 });
  const king = (skin, lower) => { const d = makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", face: "anger", scale: 1.1 }); d.crownSlot.add(makeCrown(0.9)); return d; };
  const shishupala = king(0xf1c08a, 0x6a1a2a), dantavakra = king(0xe9b07a, 0x2a4a3a);
  const pairs = [[hiranyaksha, hiranyakashipu], [ravana, kumbha], [shishupala, dantavakra]];
  const actors = [jaya, vijaya, ...kumaras, hiranyaksha, hiranyakashipu, ravana, kumbha, shishupala, dantavakra];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // Vishnu as light: a solid form of pale gold light (no face) with a tall gold crown, a ring of rays, his discus beside him
  const vishnu = new THREE.Group(); zV.add(vishnu);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.93, fog: false });
  const lBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.5, 6, 16), lightMat); lBody.position.y = 1.35;
  const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), lightMat); lHead.position.y = 2.65;
  const kirita = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.68, 16), metal(C.gold, 0.3)); kirita.position.y = 3.25;
  const vGlow = makeGlow(0xffd890, 4.6); vGlow.position.y = 1.8; vGlow.scale.set(2.4, 4.8, 1); vGlow.material.opacity = 0.55;
  const vHalo = makeHalo({ r: 0.8, n: 20 }); vHalo.face.visible = false; vHalo.root.position.set(0, 2.7, -0.35);
  const vDisc = makeChakra(0.36, { flame: 0xffe08a }); vDisc.root.position.set(1.05, 2.9, 0.1);
  for (const m of [lBody, lHead, kirita]) m.userData.floats = "the form of light";
  vDisc.root.traverse((m) => { if (m.isMesh) m.userData.floats = "the discus"; });
  vishnu.add(vGlow, vHalo.root, lBody, lHead, kirita, vDisc.root);

  // ---- looks ----
  const VAIK = { ...LOOKS.heaven, top: 0x1a3090, mid: 0x8ab4ff, bot: 0xfff0c8, key: [0xfff6d8, 2.4], ground: 0xf4ecd8 };
  const CURSE = { ...VAIK, top: 0x2a1040, mid: 0xb84a5a, bot: 0xf0a080, fog: [0x8a4a5a, 30, 200], key: [0xffb0a0, 2.1], hemi: [0xe0a0b0, 0x3a2028, 0.8] };
  const GLORY = { ...LOOKS.gold, top: 0x3a4ab0, mid: 0xffe2a0, key: [0xfff0d0, 2.6], ground: 0xf4ecd8 };
  const DUSKV = { ...VAIK, top: 0x10184a, mid: 0x4a5aa0, bot: 0xb8a0c0, key: [0xe0d8ff, 2.0], hemi: [0xb0b8e0, 0x2a2a3a, 0.85], stars: 0.6 };
  const DARK = { ...LOOKS.night, top: 0x140810, mid: 0x4a1a2a, bot: 0x2a1018, fog: [0x2a1018, 20, 120], key: [0xffb090, 2.0], hemi: [0xa07080, 0x1a1014, 0.75], stars: 0, ground: 0x2a2228 };

  // the two gatekeepers at their posts before the door
  const posts = (t, mood = "calm", k = 1) => {
    show(jaya, vijaya);
    reset(jaya); place(jaya, -1.65, 0, 0.12); express(jaya, mood, k); arms(jaya, 0.75, 0.05, 0.75, 0.0);
    reset(vijaya); place(vijaya, 1.65, 0, -0.12); express(vijaya, mood, k); arms(vijaya, 0.75, 0.0, 0.75, 0.05);
  };
  const kumarasAt = (t, zFront, walk = 0, gap = 0.7) => kumaras.forEach((d, i) => {
    show(d); reset(d);
    place(d, (i - 1.5) * gap, zFront + (i % 2) * 0.5, Math.PI); stride(d, t * 7 + i, walk, 0.06); express(d, "joy", 1);
  });
  const pairAt = (t, k, mood = 1) => {
    const [a, b] = pairs[k], x = ROOMS[k].x;
    show(a, b);
    reset(a); place(a, x - 1.25, -1.0, 0.25); express(a, "anger", 1); arms(a, 0.3, 0.25, 0.5, 0.2);
    reset(b); place(b, x + 1.35, -1.6, -0.25); express(b, "anger", 1); arms(b, 0.3, 0.2, 0.3, 0.25);
    throneLight[k].visible = true;
  };

  const shots = [
    // 0 the hook: symmetric at the seventh gate; the two four-armed gatekeepers before the golden door; the light reddens
    { t: 0, z: 0, look: VAIK, lookAt: (t) => mixLook(VAIK, CURSE, 0.8 * ramp(t, at(0, 0.55), B[0][1] + 0.3)), cam: [[0, 2.5, 11.6], [0, 2.4, 10.6]], at: [[0, 2.3, 0], [0, 2.3, 0]], fov: 38, ease: E.out2,
      act: (t) => { motesV.tick(t, 1); posts(t, "calm"); const k = ramp(t, at(0, 0.6), B[0][1]); express(jaya, "anger", k); express(vijaya, "anger", k); } },
    // 1 Jaya and Vijaya at the seventh gate: low three-quarter, both in frame, slow arc
    { t: B[1][0] - 0.4, z: 0, look: VAIK, cam: [[1.8, 1.6, 12.4], [0.8, 1.7, 12.6]], at: [[-0.1, 2.3, -0.2], [-0.1, 2.3, -0.2]], fov: 38, ease: E.io,
      act: (t) => { motesV.tick(t, 1); posts(t, "joy"); } },
    // 2 the four Kumaras walk in through the six gates, small boy-sages in white
    { t: B[2][0] - 0.4, z: 0, look: VAIK, cam: [[0.4, 1.3, 1.6], [0.3, 1.3, 2.0]], at: [[0, 1.3, 12], [0, 1.3, 12]], fov: 36, ease: E.lin,
      act: (t) => { motesV.tick(t, 1); kumarasAt(t, lerp(16.5, 10.5, ramp(t, B[2][0] - 0.4, B[2][1] + 0.4, E.lin)), 1); } },
    // 3 they take them for children and bar the way: the maces cross before the door; the boys stop
    { t: B[3][0] - 0.4, z: 0, look: VAIK, cam: [[2.6, 2.2, 12.8], [2.3, 2.2, 12.2]], at: [[0, 1.9, 0.8], [0, 1.9, 0.8]], fov: 38, ease: E.out2,
      act: (t) => {
        motesV.tick(t, 1);
        const bar = ramp(t, B[3][0], at(3, 0.45), E.antic);
        posts(t, "stern", 1);
        arms(jaya, 0.75, 0.05, 0.75 + 0.5 * bar, -0.35 * bar); arms(vijaya, 0.75 + 0.5 * bar, -0.35 * bar, 0.75, 0.05);
        jaya.mace.userData.cross = 0.55 * bar; vijaya.mace.userData.cross = -0.55 * bar;
        kumarasAt(t, lerp(4.4, 3.4, ramp(t, B[3][0] - 0.4, at(3, 0.4), E.out2)), 1 - ramp(t, B[3][0], at(3, 0.4)), 0.6);
        kumaras.forEach((d) => { gaze(d, 0, 3.0, 0, 1); express(d, "wonder", ramp(t, at(3, 0.4), at(3, 0.7))); });
      } },
    // 4 the curse: the boy-sages turn fierce, one lifts his hand; a red flash; the gatekeepers' faces fall
    { t: B[4][0] - 0.4, z: 0, look: CURSE, cam: [[-2.6, 1.7, 12.4], [-2.3, 1.7, 11.8]], at: [[0, 1.9, 0.8], [0, 1.9, 0.8]], fov: 38, ease: E.out2,
      act: (t) => {
        const k = ramp(t, B[4][0], at(4, 0.4));
        posts(t, "stern", 1); express(jaya, "grief", ramp(t, at(4, 0.4), at(4, 0.8)), "stern"); express(vijaya, "grief", ramp(t, at(4, 0.4), at(4, 0.8)), "stern");
        bow(jaya, 0.12 * k); bow(vijaya, 0.12 * k);
        kumarasAt(t, 3.4, 0, 0.6); kumaras.forEach((d, i) => { express(d, "anger", k); gaze(d, 0, 3.0, 0, 1); });
        arms(kumaras[1], 0.3, 0.1, 1.4 * k, 0.1);
        curseFlash.visible = true; curseFlash.position.set(0, 2.4, 2.0); curseFlash.material.opacity = 0.4 * win(t, at(4, 0.35), at(4, 0.8), 0.12);
      } },
    // 5 Vishnu comes to the gate: the door opens on his light; the gatekeepers kneel, the sages join their palms
    { t: B[5][0] - 0.4, z: 0, look: GLORY, cam: [[0, 2.8, 13.0], [0, 2.7, 12.0]], at: [[0, 2.2, 0], [0, 2.2, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        const open = ramp(t, B[5][0] - 0.4, at(5, 0.25), E.io);
        doorL.position.x = -1.15 - 1.9 * open; doorR.position.x = 1.15 + 1.9 * open;
        vishnu.visible = true; vishnu.position.set(0, 0, lerp(-2.6, -0.9, open)); vHalo.rays.rotation.z = t * 0.3; vDisc.spin(t, 2);
        posts(t, "grief", 1);
        const kneel = ramp(t, at(5, 0.15), at(5, 0.45), E.antic);
        for (const d of [jaya, vijaya]) { d.root.position.y = -0.35 * kneel; pray(d, kneel); bow(d, 0.15 * kneel); d.mace.visible = kneel < 0.3; } // the maces are laid down to join the palms
        express(jaya, "calm", ramp(t, at(5, 0.6), B[5][1]), "grief"); express(vijaya, "calm", ramp(t, at(5, 0.6), B[5][1]), "grief");
        kumarasAt(t, 3.6, 0); kumaras.forEach((d) => { pray(d, 1); gaze(d, 0, 2.6, -0.9, 1); });
        motesV.tick(t, 1);
      } },
    // 6 the choice, as a later telling has it: seven lamps of light, three red flames; the gatekeepers turn to the three
    { t: B[6][0] - 0.4, z: 0, look: DUSKV, cam: [[0, 3.2, 13.2], [0, 3.1, 12.4]], at: [[0, 1.1, 1.4], [0, 1.1, 1.4]], fov: 38, ease: E.out2,
      act: (t) => {
        const choose = ramp(t, at(6, 0.72), at(6, 0.9));
        seven.forEach((l, i) => { l.root.visible = true; l.set(1 - 0.85 * choose, t, i); });
        three.forEach((f, i) => { f.root.visible = true; f.tick(t, i); f.root.scale.setScalar(0.6 + 0.6 * choose); });
        show(jaya, vijaya);
        for (const [d, x] of [[jaya, -1.0], [vijaya, 1.0]]) { reset(d); place(d, x, -0.6, 0, -0.35); pray(d, 0.9); express(d, "calm", 1); d.mace.visible = false; }
        const look = lerp(-1.3, 1.4, ramp(t, at(6, 0.1), at(6, 0.45))), last = lerp(look, 1.4, choose);
        gaze(jaya, t < at(6, 0.45) ? look : last, 0.4, 3.4, 0.9); gaze(vijaya, t < at(6, 0.45) ? look : last, 0.4, 3.4, 0.9);
        if (choose > 0) { express(jaya, "stern", choose, "calm"); express(vijaya, "stern", choose, "calm"); }
      } },
    // 7a born as Hiranyaksha and Hiranyakashipu, sons of Diti: a dark red hall
    { t: B[7][0] - 0.4, z: 1, look: DARK, cam: [[-13.2, 2.5, 12.6], [-13.4, 2.4, 11.8]], at: [[-14, 2.1, -1.2], [-14, 2.1, -1.2]], fov: 38, ease: E.out2,
      act: (t) => { pairAt(t, 0); } },
    // 7b then Ravana and Kumbhakarna: the golden hall of Lanka
    { t: at(7, 0.37), z: 1, look: DARK, cam: [[0.6, 3.6, 16.0], [0.4, 3.5, 15.2]], at: [[0, 3.0, -1.2], [0, 3.0, -1.2]], fov: 38, ease: E.out2,
      act: (t) => { pairAt(t, 1); } },
    // 7c then Shishupala and Dantavakra: the court of Chedi
    { t: at(7, 0.67), z: 1, look: DARK, cam: [[14.8, 2.5, 12.2], [14.6, 2.4, 11.4]], at: [[14, 2.1, -1.2], [14, 2.1, -1.2]], fov: 38, ease: E.out2,
      act: (t) => { pairAt(t, 2); } },
    // 8a each time the Lord came himself: a discus of light falls, the frame fills with light; the pair is gone; two lights rise
    { t: B[8][0] - 0.4, z: 1, look: DARK, lookAt: (t) => mixLook(DARK, GLORY, 0.5 * win(t, at(8, 0.25), at(8, 0.6), 0.1)), cam: [[14.6, 2.8, 13.0], [14.4, 3.0, 12.2]], at: [[14, 2.6, -1.2], [14, 2.8, -1.2]], fov: 40, ease: E.out2,
      act: (t) => {
        const hit = at(8, 0.3), fall = ramp(t, B[8][0] - 0.2, hit, E.in2);
        if (t < hit + 0.1) pairAt(t, 2);
        discFall.root.visible = t < hit; discFall.root.position.set(14, lerp(9, 3.4, fall), lerp(-2.6, -0.4, fall)); discFall.spin(t, 8);
        flashB.visible = true; flashB.position.set(14, 3.0, 0); flashB.material.opacity = 0.8 * win(t, hit - 0.15, hit + 0.8, 0.12);
        const up = ramp(t, hit + 0.3, B[8][1]);
        souls.forEach((g, i) => { g.visible = up > 0; g.position.set(14 + (i ? 1.3 : -1.2), 1.6 + 5 * up, -1.2); g.material.opacity = 0.45 * clamp(up * 5); });
        soulMotes.root.visible = true; soulMotes.root.position.set(14, 0.5, -1.2); soulMotes.tick(t, up);
      } },
    // 8b they come home: two lights come down to the seventh gate and the gatekeepers stand at their posts again
    { t: at(8, 0.62), z: 0, look: GLORY, cam: [[0, 2.6, 11.4], [0, 2.5, 10.6]], at: [[0, 2.4, 0], [0, 2.4, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        const d = ramp(t, at(8, 0.62), at(8, 0.85), E.out2), appear = ramp(t, at(8, 0.8), at(8, 0.95));
        returning.forEach((g, i) => { g.visible = appear < 0.99; g.position.set(i ? 1.65 : -1.65, lerp(7.5, 2.2, d), 0.4); g.material.opacity = 0.7 * (1 - appear) + 0.25 * win(appear, 0.3, 0.7, 0.15); g.scale.setScalar(1.6 + 1.6 * win(appear, 0.3, 0.7, 0.15)); });
        if (appear > 0.45) posts(t, "joy"); // they stand at their posts again as the two lights reach the gate
        behind.material.opacity = 0.35 + 0.25 * appear; motesV.tick(t, 1);
      } },
    // 9 the question: the seventh gate in gold; the gatekeepers at their posts; the camera draws back through the gates
    { t: B[9][0] - 0.5, z: 0, look: GLORY, cam: [[0, 2.6, 11.0], [0, 3.0, 15.0]], at: [[0, 2.2, 0], [0, 2.4, 0]], fov: 40, ease: E.io,
      act: (t) => { posts(t, "joy"); behind.material.opacity = 0.6; motesV.tick(t, 1); } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); d.root.scale.setScalar(d.scale); setEyes(d, 1); }
    jaya.mace.userData.cross = 0; vijaya.mace.userData.cross = 0; jaya.mace.visible = vijaya.mace.visible = true;
    doorL.position.x = -1.15; doorR.position.x = 1.15; behind.material.opacity = 0.35;
    vishnu.visible = false; curseFlash.visible = false; motesV.tick(t, 0);
    seven.forEach((l) => { l.set(0); l.root.visible = false; }); three.forEach((f) => { f.root.visible = false; f.root.scale.setScalar(1); f.tick(t, 0); });
    returning.forEach((g) => { g.visible = false; g.scale.setScalar(1.6); });
    throneLight.forEach((g) => (g.visible = false)); discFall.root.visible = false; flashB.visible = false;
    souls.forEach((g) => (g.visible = false)); soulMotes.root.visible = false; soulMotes.tick(t, 0);
    s.act(t, u, lt);
    // the maces stand upright in the hand whatever the arm does, or lean in to cross before the door
    for (const k of [jaya, vijaya, hiranyakashipu]) { k.mace.rotation.set(-k.armR.rotation.x, 0, -k.armR.rotation.z + (k.mace.userData.cross || 0)); }
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Jaya, gatekeeper of Vaikuntha", jaya], ["Vijaya, gatekeeper of Vaikuntha", vijaya], ["Sanaka, a Kumara", kumaras[0]], ["Sanandana, a Kumara", kumaras[1]], ["Sanatana, a Kumara", kumaras[2]], ["Sanat-kumara, a Kumara", kumaras[3]], ["Hiranyaksha", hiranyaksha], ["Hiranyakashipu", hiranyakashipu], ["Ravana", ravana], ["Kumbhakarna", kumbha], ["Shishupala", shishupala], ["Dantavakra", dantavakra]] };
}
