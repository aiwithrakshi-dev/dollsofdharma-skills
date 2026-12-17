// Day 17, Mahabharata: Ekalavya's thumb (Adi Parva, Sambhava Parva, section 134 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: Ekalavya, son of the Nishada king Hiranyadhanus, is refused by Drona; he makes a clay image of Drona in the
// forest and practises before it; the princes, out hunting, find him and are ashamed of their own skill; Arjuna reminds
// Drona of his promise; Drona goes to the forest and asks for the thumb of his right hand as his fee; Ekalavya, "with a
// cheerful face", cuts it off and gives it; he loses his lightness of hand and Arjuna's jealousy leaves him.
// The cutting is never shown, and the hand never: line 7 is Ekalavya's calm face as he bows, then a cut to the clay
// Drona alone in the dusk. The hunting dog of the text (seven arrows in its mouth) is left out.
// Ekalavya, from the text: dark, matted locks, dressed in black, a bow. Drona and the princes as on Day 16.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeMotes, makePalace, makeLamp, makeBanner, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day017-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zF = st.zone(); // 0 the forest clearing: the clay Drona under a tree, a straw target
  const zH = st.zone(); // 1 Drona's hall at Hastinapura
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- 0 the forest clearing ----
  zF.add(box(140, 0.05, 140, paint(0x5f8a3e), 0, 0.02, -12));
  for (const [x, z, h, leaf] of [[-7, -7, 8, 0x2c6a3a], [-11, -14, 9, 0x2f7a3a], [6, -9, 9, 0x2c6a3a], [-3, -16, 10, 0x2f7a3a], [10, -15, 10, 0x2c6a3a], [-12, 1, 8, 0x2f7a3a], [13, -4, 8, 0x2c6a3a], [2, -22, 11, 0x2f7a3a], [-6, 6, 7, 0x2c6a3a], [9, 5, 7, 0x2f7a3a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zF.add(tr); }
  // the clay Drona stands on a low earth mound under a spreading tree
  const SX = 1.4, SZ = -2.6, MOUND = 0.3;
  const mound = turned([[0, 0], [1.2, 0], [1.1, 0.16], [0.75, 0.28], [0, MOUND]], paint(0x8a5a36), 28); mound.position.set(SX, 0, SZ); zF.add(mound);
  const shade = makeTree(9, 0x2f7a3a, -0.05); shade.position.set(SX + 1.8, 0, SZ - 2.2); zF.add(shade);
  for (let k = 0; k < 6; k++) { const f = ball(0.08, lacquer([0xf2b01e, 0xf6f0e2, 0xd8322a][k % 3]), SX - 0.6 + k * 0.24, MOUND + 0.02, SZ + 0.75 - 0.05 * Math.abs(k - 2.5)); zF.add(f); } // flowers laid before it
  // the straw target on a post, facing -X towards the archer, far to the right
  const TX = 8.6, TZ = -1.2, TY = 1.7;
  zF.add(cyl(0.07, 0.07, TY, lacquer(C.wood), TX + 0.1, TY / 2, TZ, 8));
  const disc = cyl(0.62, 0.62, 0.22, paint(0xd8b86a), TX, TY, TZ, 28); disc.rotation.z = Math.PI / 2; zF.add(disc);
  for (const [r, hex] of [[0.45, 0xd8322a], [0.28, 0xf6f0e2], [0.12, 0xd8322a]]) { const ring = new THREE.Mesh(new THREE.CircleGeometry(r, 28), lacquer(hex)); ring.rotation.y = -Math.PI / 2; ring.position.set(TX - 0.115 - (0.45 - r) * 0.01, TY, TZ); zF.add(ring); }
  const stuck = [0, 1, 2, 3].map((k) => { const a = makeArrow(); a.scale.setScalar(0.8); a.position.set(TX - 0.95, TY + 0.06 * Math.sin(k * 2.1), TZ + 0.06 * Math.cos(k * 1.7)); a.rotation.y = Math.PI / 2; zF.add(a); return a; });
  const dapple = makeMotes({ n: 60, w: 16, h: 6, d: 10, hex: 0xfff2c0, size: 0.1, rise: 0.15, sway: 0.4 }); dapple.root.position.set(0, 0.5, -2); zF.add(dapple.root);
  const devotion = makeMotes({ n: 26, w: 2.2, h: 3.2, d: 1.6, hex: 0xffd890, size: 0.09, rise: 0.35, sway: 0.2 }); devotion.root.position.set(SX, MOUND, SZ + 0.3); zF.add(devotion.root);

  // ---- 1 Drona's hall at Hastinapura ----
  zH.add(box(140, 0.05, 140, paint(0xb89a6a), 0, 0.02, -12));
  const hall = makePalace(); hall.position.set(0, 0, -4); zH.add(hall);
  for (const sx of [-1, 1]) { const lamp = makeLamp(0.9); lamp.root.position.set(sx * 4.4, 0, 2.6); zH.add(lamp.root); lamp.set(1, 0, 0.6); const bn = makeBanner(sx < 0 ? C.vermilion : C.turmeric, 3.6); bn.root.position.set(sx * 6.2, 0, -1.5); zH.add(bn.root); }
  const tH = makeTree(8, 0x2c6a3a); tH.position.set(-9, 0, -8); zH.add(tH);
  const tH2 = makeTree(8, 0x2f7a3a); tH2.position.set(9.5, 0, -9); zH.add(tH2);

  // ---- arrows in flight ----
  const ARROWM = (a, name) => { a.traverse((o) => { if (o.isMesh) o.userData.floats = name; }); return a; };
  const flying = [0, 1, 2].map((k) => ARROWM(makeArrow(), "an arrow in flight"));
  flying.forEach((a) => zF.add(a));
  const fly = (a, from, to, t0, t1, t, drop = 0) => {
    if (t < t0 || t > t1 + 0.08) return;
    const f = clamp((t - t0) / (t1 - t0));
    const p = new THREE.Vector3().lerpVectors(from, to, f); p.y -= drop * f * f;
    const q = new THREE.Vector3().lerpVectors(from, to, Math.min(1, f + 0.02)); q.y -= drop * Math.min(1, f + 0.02) ** 2;
    a.visible = true; a.position.copy(p); a.lookAt(q.x + (q.x - p.x) * 10, q.y + (q.y - p.y) * 10, q.z + (q.z - p.z) * 10);
  };

  // ---- the cast ----
  const drona = makeDoll({ skin: 0x7e5234, lower: 0xf3ead8, upper: 0x7e5234, hem: 0xc98a3a, band: 0xc98a3a, sashAcross: 0xf6f0e2, hair: 0xb9b2a6, beard: 0xd2ccc2, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  const prince = (skin, lower, o = {}) => { const d = makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", scale: 1.0, ...o }); d.crownSlot.add(makeCrown(0.8)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const arjuna = prince(0xc99062, 0x2a6a9a);
  const bhima = prince(0xe9b07a, C.maroon);
  // Ekalavya: dark, matted locks in a knot, a black cloth, a plain band of red seeds across the chest, a bow
  const ekalavya = makeDoll({ skin: 0x5e3c26, lower: 0x222228, upper: 0x5e3c26, hem: 0x8a3a2a, band: 0x8a6a3a, sashAcross: 0x8a3a2a, hair: 0x1a120c, bun: true, tilak: "dot", face: "calm", scale: 1.0 });
  ekalavya.bow = makeBow(1.05); ekalavya.bow.position.set(0, -0.62, 0.06); ekalavya.armL.add(ekalavya.bow);
  // the clay image of Drona: the same figure, all in terracotta, still (no idle)
  const clay = makeDoll({ skin: 0xb8683e, lower: 0xa85c36, upper: 0xb8683e, hem: 0x9a5030, band: 0x9a5030, sashAcross: 0xc27a4c, hair: 0x8a4a2c, beard: 0xe2b484, bun: true, tilak: "line", face: "calm", scale: 1.1 });
  const actors = [drona, arjuna, bhima, ekalavya];
  const all = [...actors, clay];
  all.forEach((a) => st.scene.add(a.root));
  const everything = all.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const seat = (d, x, z, yaw = 0, y = 0) => { show(d); reset(d); place(d, x, z, yaw, y); };
  const turnTo = (d, x, z, k = 0.45) => { d.root.rotation.y = Math.atan2(x - d.root.position.x, z - d.root.position.z) * k; };
  const showClay = () => { seat(clay, SX, SZ, 0, MOUND); face(clay, -1.2, 2.0); arms(clay, 0.35, 0.1, 0.55, 0.15); };

  // ---- looks ----
  const MORN = { ...mixLook(LOOKS.dawn, LOOKS.day, 0.55), ground: 0x5f8a3e, sun: [0xfffbe8, 1, [0.5, 0.45, -0.74], 0.9] };
  const GOLDEN = { ...mixLook(LOOKS.gold, LOOKS.day, 0.35), ground: 0x7f9a44 };
  const HALL = { ...mixLook(LOOKS.day, LOOKS.gold, 0.3), ground: 0xb89a6a };
  const DUSK = { ...mixLook(LOOKS.dusk, LOOKS.gold, 0.3), ground: 0x6a6a3a };
  const EMBER = { ...LOOKS.dusk, top: 0x2a1e4a, mid: 0xc8683c, bot: 0x8a3a2a, ground: 0x4a4030, key: [0xffa060, 2.0] };
  const NIGHTF = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x2a3a2a, key: [0xffd8a0, 1.9], hemi: [0x9aa0d0, 0x202a20, 0.9], stars: 0.8 };

  // an archer in profile drawing towards the target on the right, cheated towards the lens
  const aim = (d, draw, cheat = 0.5) => {
    face(d, TX, TZ); d.root.rotation.y -= cheat;
    arms(d, 1.5, 0.0, 1.45 - 0.15 * draw, -0.55 * draw);
    if (d.bow.userData.setDraw) d.bow.userData.setDraw(draw);
    gaze(d, TX, TY, TZ, 1);
  };
  const ask = (u) => arms(drona, 0.25, 0.1, lerp(0.3, 1.05, u), lerp(0.15, 0.35, u)); // Drona's right hand held out, palm up
  const EK = new THREE.Vector3(-1.6, 1.85, 0.4); // Ekalavya's bow hand when he shoots in the clearing
  const HIT = new THREE.Vector3(TX - 0.2, TY, TZ);

  const shots = [
    // 0 the hook: gold light in the forest; Drona holds out his hand; Ekalavya bows before him, palms joined
    { t: 0, z: 0, look: GOLDEN, cam: [[0.1, 2.0, 10.6], [-0.1, 2.0, 9.8]], at: [[-0.5, 1.95, 0.2], [-0.5, 1.95, 0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        showClay();
        seat(drona, 0.4, 0.6, 0); turnTo(drona, -1.7, 1.1); ask(ramp(t, 0.6, at(0, 0.5), E.io)); express(drona, "stern", 0.7);
        seat(ekalavya, -1.7, 1.1, 0); turnTo(ekalavya, 0.4, 0.6); pray(ekalavya, 1); ekalavya.bow.visible = false; bow(ekalavya, lerp(0.15, 0.35, ramp(t, at(0, 0.55), B[0][1], E.io))); express(ekalavya, "joy", 0.6);
        gaze(drona, -1.7, 2.0, 1.1, 0.3); gaze(ekalavya, 0.4, 2.6, 0.6, 0.3);
        dapple.root.visible = true; dapple.tick(t, 0.7);
      } },
    // 1 Ekalavya walks up to Drona's hall, bow in hand, and bows to touch his feet
    { t: B[1][0] - 0.4, z: 1, look: HALL, cam: [[-0.7, 2.0, 11.0], [-0.5, 2.0, 10.4]], at: [[-0.7, 1.85, 1.2], [-0.4, 1.85, 1.2]], fov: 38, ease: E.io,
      act: (t) => {
        const w = ramp(t, B[1][0] - 0.3, at(1, 0.7), E.glide);
        seat(ekalavya, lerp(-3.4, -1.2, w), lerp(2.6, 1.6, w), 0); face(ekalavya, 0.9, 0.4); stride(ekalavya, (t - B[1][0]) * 6.5, 1 - ramp(t, at(1, 0.65), at(1, 0.8)), 0.06);
        bow(ekalavya, 0.6 * ramp(t, at(1, 0.75), B[1][1], E.antic)); turnTo(ekalavya, 0.9, 0.4, lerp(0.9, 0.45, w));
        seat(drona, 0.9, 0.4, 0); turnTo(drona, -1.2, 1.6); express(drona, "calm", 1);
        gaze(drona, ekalavya.root.position.x, 1.6, ekalavya.root.position.z, 0.3);
      } },
    // 2 Drona turns away, his hand raised against him; Ekalavya stays bowed; Arjuna and Bhima watch from the hall
    { t: B[2][0] - 0.4, z: 1, look: HALL, cam: [[1.0, 2.2, 11.6], [0.9, 2.2, 11.0]], at: [[0.2, 1.95, 0.4], [0.2, 1.95, 0.4]], fov: 42, ease: E.io,
      act: (t) => {
        const r = ramp(t, B[2][0], at(2, 0.35), E.antic);
        seat(drona, 1.0, 0.4, 0); turnTo(drona, -1.2, 1.6); drona.root.rotation.y += 0.9 * r; arms(drona, 0.2, 0.1, 1.3 * r, 0.6 * r); express(drona, "stern", 1);
        seat(ekalavya, -1.2, 1.6, 0); turnTo(ekalavya, 1.0, 0.4); bow(ekalavya, lerp(0.6, 0.3, ramp(t, at(2, 0.4), B[2][1]))); express(ekalavya, "grief", ramp(t, at(2, 0.3), at(2, 0.6)));
        gaze(ekalavya, 1.0, 2.8, 0.4, 0.5);
        seat(arjuna, 1.9, -3.2, 0); face(arjuna, -1.2, 1.6); express(arjuna, "calm", 1);
        seat(bhima, -0.2, -3.8, 0); face(bhima, -1.2, 1.6);
      } },
    // 3 the forest: Ekalavya prays before the clay Drona, then turns and shoots at the target off to the right
    { t: B[3][0] - 0.4, z: 0, look: MORN, cam: [[-1.1, 2.0, 10.0], [-0.7, 2.0, 9.2]], at: [[-0.5, 1.8, -1.0], [-0.5, 1.8, -1.0]], fov: 38, ease: E.io,
      act: (t) => {
        showClay();
        const turn = ramp(t, at(3, 0.5), at(3, 0.62), E.io);
        seat(ekalavya, -1.6, 0.4, 0);
        if (turn < 0.5) { face(ekalavya, SX, SZ); ekalavya.root.rotation.y += 0.5; pray(ekalavya, 1 - turn * 2); bow(ekalavya, 0.25 * (1 - turn * 2)); gaze(ekalavya, SX, 2.4, SZ, 0.3); }
        else aim(ekalavya, ramp(t, at(3, 0.62), at(3, 0.85), E.io), 0.75);
        fly(flying[0], EK, HIT, at(3, 0.86), at(3, 0.97), t);
        express(ekalavya, "calm", 1);
        devotion.root.visible = true; devotion.tick(t, 1 - turn);
        dapple.root.visible = true; dapple.tick(t, 0.6);
      } },
    // 4a his arrows strike the centre of the target, one after another
    { t: B[4][0] - 0.4, z: 0, look: MORN, cam: [[4.4, 1.9, 4.6], [4.8, 1.85, 4.2]], at: [[TX - 0.2, TY - 0.1, TZ], [TX - 0.2, TY, TZ]], fov: 38, ease: E.io, dof: 0.5,
      act: (t) => {
        const hits = [at(4, 0.12), at(4, 0.24), at(4, 0.36)];
        hits.forEach((h, k) => { fly(flying[k], EK, new THREE.Vector3(HIT.x, HIT.y + 0.05 * Math.sin(k * 2.1), HIT.z + 0.05 * Math.cos(k * 1.7)), h - 0.22, h, t); stuck[k].visible = t > h; if (t > h + 0.05) flying[k].visible = false; });
        dapple.root.visible = true; dapple.tick(t, 0.5);
      } },
    // 4b Arjuna and Bhima step out of the trees and stare, bows lowered
    { t: at(4, 0.42), z: 0, look: MORN, cam: [[3.0, 2.0, 7.8], [2.8, 2.0, 7.2]], at: [[4.3, 1.85, -3.4], [4.3, 1.85, -3.4]], fov: 38, ease: E.out2,
      act: (t) => {
        stuck.forEach((s) => (s.visible = true));
        const w = ramp(t, at(4, 0.42), at(4, 0.75), E.glide);
        seat(arjuna, lerp(5.6, 3.6, w), -3.6, 0); turnTo(arjuna, -1.6, 0.4); stride(arjuna, (t - B[4][0]) * 6, 1 - ramp(t, at(4, 0.7), at(4, 0.8)), 0.05); express(arjuna, "wonder", ramp(t, at(4, 0.6), at(4, 0.8)));
        seat(bhima, lerp(6.8, 5.2, w), -4.4, 0); turnTo(bhima, -1.6, 0.4); stride(bhima, (t - B[4][0]) * 6 + 1, 1 - ramp(t, at(4, 0.7), at(4, 0.8)), 0.05); express(bhima, "wonder", ramp(t, at(4, 0.62), at(4, 0.85)));
        dapple.root.visible = true; dapple.tick(t, 0.5);
      } },
    // 5 in the hall Arjuna faces Drona: you promised me
    { t: B[5][0] - 0.4, z: 1, look: HALL, cam: [[-1.5, 2.2, 9.8], [-1.3, 2.2, 9.2]], at: [[-0.3, 2.25, 0.8], [-0.3, 2.25, 0.8]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(arjuna, -0.9, 1.3, 0); turnTo(arjuna, 1.2, 0.3);
        const g = win(t, at(5, 0.15), at(5, 0.85), 0.25); arms(arjuna, 0.2, 0.05, 0.3 + 0.75 * g, 0.25 * g); express(arjuna, "grief", 0.4); express(arjuna, "anger", 0.45 * g, "grief");
        seat(drona, 1.2, 0.3, 0); turnTo(drona, -0.9, 1.3); express(drona, "stern", ramp(t, at(5, 0.4), at(5, 0.8)));
        gaze(arjuna, 1.2, 2.6, 0.3, 0.3); gaze(drona, -0.9, 2.2, 1.3, 0.3);
      } },
    // 6 the forest at dusk: Drona and Arjuna come to Ekalavya, who bows low; Drona holds out his hand for the fee
    { t: B[6][0] - 0.4, z: 0, look: DUSK, cam: [[-0.1, 2.1, 11.0], [-0.2, 2.1, 10.2]], at: [[-0.5, 1.95, 0.4], [-0.5, 1.95, 0.4]], fov: 38, ease: E.io,
      act: (t) => {
        showClay();
        seat(drona, 0.3, 0.8, 0); turnTo(drona, -1.9, 1.3); ask(ramp(t, at(6, 0.45), at(6, 0.7), E.io)); express(drona, "stern", 0.9);
        seat(arjuna, -0.6, -1.4, 0); turnTo(arjuna, -1.9, 1.3); express(arjuna, "calm", 1);
        seat(ekalavya, -1.9, 1.3, 0); turnTo(ekalavya, 0.3, 0.8); ekalavya.bow.visible = false;
        bow(ekalavya, lerp(0.8, 0.2, ramp(t, at(6, 0.25), at(6, 0.45), E.io))); pray(ekalavya, 1); express(ekalavya, "joy", 0.7); express(ekalavya, "wonder", 0.35 * ramp(t, at(6, 0.75), B[6][1]), "joy");
        gaze(drona, -1.9, 2.0, 1.3, 0.3); gaze(ekalavya, 0.3, 2.6, 0.8, 0.3); gaze(arjuna, -1.9, 2.0, 1.3, 0.3);
      } },
    // 7a "with a cheerful face": Ekalavya, palms joined, bows to his teacher and closes his eyes
    { t: B[7][0] - 0.4, z: 0, look: DUSK, cam: [[-1.1, 2.15, 6.7], [-1.2, 2.15, 6.0]], at: [[-1.7, 2.15, 1.1], [-1.7, 2.1, 1.1]], fov: 36, ease: E.io,
      act: (t) => {
        seat(ekalavya, -1.9, 1.3, 0); turnTo(ekalavya, 0.3, 0.8, 0.25); pray(ekalavya, 1); ekalavya.bow.visible = false; bow(ekalavya, 0.4 * ramp(t, at(7, 0.25), at(7, 0.45), E.antic));
        express(ekalavya, "joy", 1); setEyes(ekalavya, 1 - ramp(t, at(7, 0.25), at(7, 0.4)));
      } },
    // 7b the clay Drona alone in the failing light, motes of light rising before it
    { t: at(7, 0.47), z: 0, look: EMBER, cam: [[0.7, 1.4, 4.4], [0.9, 1.5, 3.9]], at: [[SX, 2.0, SZ], [SX, 2.1, SZ]], fov: 38, ease: E.io, dof: 0.5,
      act: (t) => { showClay(); devotion.root.visible = true; devotion.tick(t, 1); } },
    // 8a another morning: he draws and looses; the arrow dips and falls short into the grass
    { t: B[8][0] - 0.4, z: 0, look: MORN, cam: [[-1.1, 2.0, 10.0], [-0.9, 2.0, 9.4]], at: [[-0.5, 1.8, -1.0], [-0.5, 1.8, -1.0]], fov: 38, ease: E.io,
      act: (t) => {
        showClay();
        seat(ekalavya, -1.6, 0.4, 0); aim(ekalavya, ramp(t, B[8][0], at(8, 0.25), E.io) * (1 - ramp(t, at(8, 0.27), at(8, 0.3))), 0.75);
        express(ekalavya, "grief", 0.45 * ramp(t, at(8, 0.35), at(8, 0.5)));
        fly(flying[0], EK, new THREE.Vector3(3.4, 0.05, -0.4), at(8, 0.27), at(8, 0.42), t, 0.6);
        if (t > at(8, 0.42)) { flying[0].visible = true; flying[0].position.set(2.4, 0.18, -0.25); flying[0].rotation.set(0.25, Math.PI / 2 + 0.2, 0); }
        dapple.root.visible = true; dapple.tick(t, 0.5);
      } },
    // 8b the hall in gold light: Arjuna, at ease, smiles; Drona beside him
    { t: at(8, 0.52), z: 1, look: { ...HALL, ...{ key: [0xfff0c0, 2.8] } }, cam: [[-0.6, 2.0, 9.2], [-0.5, 2.0, 8.6]], at: [[0.2, 1.9, 0.8], [0.2, 1.9, 0.8]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(arjuna, -0.6, 1.2, 0); turnTo(arjuna, 1.4, 0.2); express(arjuna, "joy", 1);
        seat(drona, 1.4, 0.2, 0); turnTo(drona, -0.6, 1.2); express(drona, "calm", 1);
        gaze(arjuna, 1.4, 2.6, 0.2, 0.3); gaze(drona, -0.6, 2.2, 1.2, 0.3);
      } },
    // 9 the question: night in the forest; Ekalavya before the clay Drona, palms joined, the motes rising
    { t: B[9][0] - 0.5, z: 0, look: NIGHTF, cam: [[-0.4, 1.6, 10.4], [-0.2, 1.8, 11.4]], at: [[0.2, 2.9, -1.0], [0.2, 3.1, -1.0]], fov: 38, ease: E.io,
      act: (t) => {
        showClay();
        seat(ekalavya, -1.2, 0.2, 0); face(ekalavya, SX, SZ); ekalavya.root.rotation.y += 0.55; pray(ekalavya, 1); ekalavya.bow.visible = false; bow(ekalavya, 0.15); express(ekalavya, "calm", 1); gaze(ekalavya, SX, 2.4, SZ, 0.3);
        devotion.root.visible = true; devotion.tick(t, 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of all) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); d.armL.rotation.y = 0; d.armR.rotation.y = 0; if (d.bow && d.bow.userData.setDraw) d.bow.userData.setDraw(0); }
    flying.forEach((a) => { a.visible = false; a.position.set(0, -20, 0); a.rotation.set(0, 0, 0); });
    stuck.forEach((a) => (a.visible = false)); stuck[3].visible = true; ekalavya.bow.visible = true;
    dapple.root.visible = false; dapple.tick(t, 0); devotion.root.visible = false; devotion.tick(t, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Ekalavya", ekalavya], ["Drona", drona], ["Drona's clay image", clay], ["Arjuna", arjuna], ["Bhima", bhima]] };
}
