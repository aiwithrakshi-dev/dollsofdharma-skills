// Day 12, Mahabharata: The death of Pandu (Adi Parva, Sambhava Parva, sections 118, 125 and 126 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Told soberly. The embrace is Pandu reaching towards Madri under a blossoming tree while she turns away, afraid;
// nothing more. His death is not staged: a red flash, then Madri kneeling by his fallen staff while petals settle and a
// pale light rises from the grass. Madri's following him is told by what is far away and left behind: a small fire on
// the dark slope and two lights rising together, while Kunti holds the twins. The deer of the flashback stand side by
// side; the arrow is never seen to strike.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeMotes, makeDeer, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day012-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zS = st.zone(); // 0 spring on the mountain of a hundred peaks: blossom trees
  const zF = st.zone(); // 1 the forest of the flashback: the deer, the curse
  const zH = st.zone(); // 2 the hermitage at dawn
  const zN = st.zone(); // 3 the night slope: a far fire, two lights rising
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- spring on the mountain: a meadow, blossom trees, a ring of a hundred peaks ----
  zS.add(box(90, 0.05, 90, paint(0x6f9a48), 0, 0.02, -10));
  for (let k = 0; k < 14; k++) {
    const a = -1.2 + k * 0.19, r = 34 + 10 * hash(k, 3), s = 7 + 6 * hash(k, 4);
    const pk = new THREE.Mesh(new THREE.ConeGeometry(s * 0.7, s * 1.5, 6), paint(k % 2 ? 0x6a86b0 : 0x7a94bc));
    pk.position.set(Math.sin(a) * r, s * 0.75 - 0.5, -Math.cos(a) * r - 6); zS.add(pk);
    const snow = new THREE.Mesh(new THREE.ConeGeometry(s * 0.22, s * 0.48, 6), paint(0xf4f6fa)); snow.position.set(pk.position.x, s * 1.5 - 0.5 - s * 0.24 + 0.02, pk.position.z); zS.add(snow);
  }
  const blossom = [[-2.6, -2.2, 6.5], [3.4, -4.5, 7.5], [-6.5, -8, 8], [6.8, -1.5, 6], [0.5, -12, 9], [-9, -2, 7]].map(([x, z, h], i) => { const tr = makeTree(h, i % 2 ? 0xf2a6c4 : 0xf6c0d4, 0.05 * (i % 3 - 1)); tr.position.set(x, 0, z); zS.add(tr); return tr; });
  for (let k = 0; k < 40; k++) { const fl = ball(0.07, lacquer(k % 3 ? 0xfff3f6 : 0xf6d24a), -6 + 12 * hash(k, 8), 0.08, -6 + 9 * hash(k, 9)); zS.add(fl); }
  const petals = makeMotes({ n: 110, w: 9, h: 6, d: 7, hex: 0xffc8dc, size: 0.11, rise: 0, fall: 0.5, sway: 0.5 }); petals.root.position.set(0, 0.1, -1.5); zS.add(petals.root);
  const staffDown = cyl(0.04, 0.045, 2.6, lacquer(C.wood), 0, 0.06, 0, 8); staffDown.rotation.set(0, 0.5, Math.PI / 2); zS.add(staffDown);
  const beads = new THREE.Group(); for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; beads.add(ball(0.045, lacquer(0x5a2a16), Math.cos(a) * 0.24, 0.04, Math.sin(a) * 0.2)); } zS.add(beads); // his rudraksha beads
  const soul = makeGlow(0xfff0c8, 1.8); zS.add(soul);
  const soulMotes = makeMotes({ n: 40, w: 1.2, h: 5, d: 1.0, hex: 0xfff0c0, size: 0.08, rise: 0.45, sway: 0.12 }); zS.add(soulMotes.root);
  const flash = makeGlow(0xff6a4a, 7); zS.add(flash);

  // ---- the flashback forest: golden light through the trees, the deer pair ----
  zF.add(box(80, 0.05, 80, paint(0x5f7a34), 0, 0.02, -8));
  for (const [x, z, h] of [[-4.5, -7, 8], [4.8, -9, 9], [-7.5, -14, 10], [7, -3, 7], [1.5, -16, 10], [-9, -1, 7]]) { const tr = makeTree(h, 0x2f7a3a); tr.position.set(x, 0, z); zF.add(tr); }
  const stag = makeDeer({ antlers: true, seed: 3 });
  const doe = makeDeer({ antlers: false, coat: 0xc48a52, seed: 7 }); doe.root.scale.setScalar(0.88);
  zF.add(stag.root, doe.root);
  const curseGlow = makeGlow(0xff8a5a, 3.2); zF.add(curseGlow);
  const strike = makeGlow(0xffe0b0, 4); zF.add(strike);

  // ---- the hermitage at dawn ----
  zH.add(box(80, 0.05, 80, paint(0x7a8a48), 0, 0.02, -8));
  const hut = makeHut(1.25); hut.position.set(-2.4, 0, -4.6); zH.add(hut);
  for (const [x, z, h] of [[-6.5, -7, 8], [5.2, -6.5, 9], [-8.5, -1, 7], [8, -2, 7.5], [1.6, -12, 9]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zH.add(tr); }
  const hfire = makeFire(0.55); hfire.root.position.set(2.6, 0, -3.4); zH.add(hfire.root);
  for (const [x, z] of [[-5, 0.5], [4.6, 1.0]]) { const p = cyl(0.5, 0.6, 0.35, paint(0x8a7a5a), x, 0.17, z, 16); zH.add(p); }

  // ---- the night slope: the far fire, two lights rising into the stars ----
  zN.add(box(90, 0.05, 90, paint(0x2a3448), 0, 0.02, -10));
  const ridge = new THREE.Mesh(new THREE.ConeGeometry(22, 9, 7), paint(0x222a3c)); ridge.position.set(-4, 4.0, -40); zN.add(ridge);
  const farFire = makeFire(2.2); farFire.root.position.set(-1.6, 0, -22); zN.add(farFire.root);
  const farGlow = makeGlow(0xff9a50, 7); farGlow.position.set(-1.6, 1.6, -22); farGlow.material.opacity = 0.3; zN.add(farGlow);
  const lights = [0, 1].map(() => { const g = makeGlow(0xfff0c8, 2.2); zN.add(g); return g; });
  for (const [x, z, h] of [[-7, -6, 7], [6.5, -8, 8]]) { const tr = makeTree(h, 0x1a2a2a); tr.position.set(x, 0, z); zN.add(tr); }

  // ---- the cast ----
  const PSKIN = 0xf6e8d4; // Pandu, "the pale one"
  const panduK = makeDoll({ skin: PSKIN, lower: C.indigo, upper: 0xfff6e6, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.15 });
  panduK.crownSlot.add(makeCrown(1));
  const pbow = makeBow(1.15); pbow.position.set(0, -0.62, 0.06); panduK.armL.add(pbow);
  const pandu = makeDoll({ skin: PSKIN, lower: 0xe9a050, upper: PSKIN, hem: 0xb9814f, band: 0xb9814f, sashAcross: 0xfff6e6, hair: 0x2a1a12, bun: true, tilak: "line", scale: 1.15 });
  const kindama = makeDoll({ skin: 0xc98f5a, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xb8743e, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.1 });
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const madri = makeDoll({ skin: 0xf3c896, female: true, lower: 0x6a3fb0, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const boy = (skin, lower, h = 0.55) => makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, hair: 0x2a1a12, bun: true, tilak: "line", scale: h });
  const yudhi = boy(0xf1c08a, 0xfff6e6, 0.62), bhima = boy(0xe9b07a, C.maroon, 0.62), arjuna = boy(0x8aa0c8, C.turmeric, 0.58);
  const nakula = boy(0xf3c896, 0x2a8a6a, 0.5), sahadeva = boy(0xf3c896, 0x2a6a9a, 0.5);
  const boys = [yudhi, bhima, arjuna, nakula, sahadeva];
  const actors = [panduK, pandu, kindama, kunti, madri, ...boys];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const SPRING = { ...LOOKS.dawn, top: 0x6a9ad8, mid: 0xffe0c0, bot: 0xf6c8a8, ground: 0x6f9a48, key: [0xfff0d8, 2.4], sun: [0xfff0c8, 1, [0.4, 0.3, -0.86], 1] };
  const LATE = { ...LOOKS.dusk, top: 0x4a5a98, mid: 0xffb87a, bot: 0xe8a060, ground: 0x6f8a48, fog: [0xf0b080, 30, 200], key: [0xffc888, 2.3], sun: [0xffb050, 1, [0.3, 0.2, -0.93], 1.0] };
  const STRICKEN = { ...LATE, top: 0x2a1a4a, mid: 0xb84a3a, bot: 0x6a2a2a, fog: [0x7a3a3a, 22, 140], key: [0xff9a80, 1.9], hemi: [0xd08070, 0x2a1820, 0.65], ground: 0x4f6a38 };
  const GOLDEN = { ...LOOKS.dusk, top: 0x5a6aa8, mid: 0xffc27a, bot: 0xe9a05a, fog: [0xf0b070, 30, 200], key: [0xffc888, 2.5], hemi: [0xffe0b8, 0x4a4030, 0.8], sun: [0xffb050, 1, [0.3, 0.22, -0.93], 1.0], stars: 0, ground: 0x5f7a34 };
  const CURSE = { ...LOOKS.dusk, top: 0x2a1a4a, mid: 0xc8503a, bot: 0x7a2a2a, fog: [0x8a3a3a, 24, 160], key: [0xff9a70, 2.0], hemi: [0xd08070, 0x2a1820, 0.6], sun: [0xff6a3a, 0.9, [0.3, 0.12, -0.95], 1.1], stars: 0.15, ground: 0x4a5a2a };
  const DAWN = { ...LOOKS.dawn, ground: 0x7a8a48 };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x2a3448, key: [0xc0d0ff, 1.9], hemi: [0x8a9ad0, 0x1a1c2c, 0.85], stars: 1 };

  const boysAt = (t, list, spots) => list.forEach((b, i) => { show(b); reset(b); place(b, spots[i][0], spots[i][1], spots[i][2] || 0); express(b, "joy", 1); });
  const pair = (t, k) => {
    // Pandu and Madri under the blossom tree; k 0 apart, 1 he has stepped close and reaches towards her
    show(pandu, madri);
    reset(pandu); place(pandu, lerp(-1.25, -0.95, k), 0.1, 0.45); express(pandu, "joy", 1); arms(pandu, 0.2 + 0.75 * k, 0.05, 0.2 + 0.75 * k, 0.05); gaze(pandu, 0.75, 1.75, -0.05, 0.25);
    reset(madri); place(madri, 0.75, -0.05, lerp(-0.8, -0.3, k));
  };

  const shots = [
    // 0 the hook: spring; Pandu reaches towards Madri under the blossom, she turns away; the light reddens
    { t: 0, z: 0, look: SPRING, lookAt: (t) => mixLook(SPRING, STRICKEN, 0.65 * ramp(t, at(0, 0.55), B[0][1] + 0.3)), cam: [[0.4, 2.55, 9.0], [0.3, 2.45, 8.2]], at: [[-0.1, 1.85, 0], [-0.1, 1.85, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        petals.tick(t, 1);
        pair(t, ramp(t, 0.3, at(0, 0.6), E.io));
        express(madri, "fear", ramp(t, at(0, 0.3), at(0, 0.6))); arms(madri, 0.5, 0.0, 0.5, 0.0); gaze(madri, -1.0, 1.9, 0.1, 0.5);
        flash.visible = true; flash.position.set(-0.1, 2.0, 0.6); flash.material.opacity = 0.35 * win(t, at(0, 0.75), B[0][1] + 0.2, 0.25);
      } },
    // 1 years before: over King Pandu's shoulder, his bow drawn at a stag and a doe standing together
    { t: B[1][0] - 0.4, z: 1, look: GOLDEN, cam: [[4.0, 3.0, 9.8], [3.6, 2.9, 9.1]], at: [[-0.2, 1.6, -2.4], [-0.2, 1.6, -2.4]], fov: 36, ease: E.out2,
      act: (t) => {
        stag.root.visible = doe.root.visible = true;
        stag.root.position.set(0.1, 0, -5.6); stag.root.rotation.y = 1.2; doe.root.position.set(1.4, 0, -5.9); doe.root.rotation.y = 1.5;
        stag.neck.rotation.x = 0.15 * Math.sin(t * 0.8); doe.neck.rotation.x = 0.2 + 0.1 * Math.sin(t * 0.7 + 1);
        const draw = ramp(t, B[1][0], at(1, 0.6), E.io);
        show(panduK); reset(panduK); place(panduK, 0.6, 1.5, Math.PI - 0.05); arms(panduK, 1.5, 0.05, 1.5 - 0.15 * draw, -0.35 * draw); if (pbow.userData.setDraw) pbow.userData.setDraw(draw);
        strike.visible = true; strike.position.set(0.7, 1.2, -5.6); strike.material.opacity = 0.5 * win(t, at(1, 0.8), B[1][1] + 0.3, 0.15);
      } },
    // 2 the curse: in red dusk the sage Kindama, in his own form, raises his hand over the kneeling king
    { t: B[2][0] - 0.4, z: 1, look: CURSE, cam: [[2.2, 2.0, 6.4], [1.9, 1.95, 5.8]], at: [[-0.3, 2.0, -1.2], [-0.3, 2.0, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const turn = ramp(t, B[2][0], at(2, 0.4));
        show(kindama, panduK);
        reset(kindama); place(kindama, -0.9, -1.6, 0.6); express(kindama, "anger", turn, "grief"); arms(kindama, 0.4, 0.1, 0.6 + 0.65 * turn, 0.1); gaze(kindama, 1.0, 1.4, 0.2, 1);
        reset(panduK); place(panduK, 1.0, 0.2, -2.3, -0.55); express(panduK, "fear", ramp(t, at(2, 0.3), at(2, 0.6))); pray(panduK, 0.8); bow(panduK, 0.2); gaze(panduK, -0.9, 2.6, -1.6, 0.9);
        curseGlow.visible = true; curseGlow.position.set(-0.9, 2.4, -2.0); curseGlow.material.opacity = 0.3 * turn;
      } },
    // 3 the ascetic's life: the hermitage at dawn, Pandu with Kunti, Madri and the five boys
    { t: B[3][0] - 0.4, z: 2, look: DAWN, cam: [[0.6, 3.6, 12.4], [0.4, 3.4, 11.4]], at: [[0.1, 1.5, -1.0], [0.1, 1.5, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        hfire.tick(t);
        show(pandu, kunti, madri);
        reset(pandu); place(pandu, 0.1, -2.0, 0); express(pandu, "joy", 1); arms(pandu, 0.25, 0.1, 0.25, 0.1);
        reset(kunti); place(kunti, -1.7, -1.2, 0.35); express(kunti, "joy", 1); pray(kunti, 0.4);
        reset(madri); place(madri, 1.8, -1.3, -0.35); express(madri, "joy", 1); pray(madri, 0.4);
        boysAt(t, boys, [[-1.4, 0.6, 0.2], [-0.55, 0.9, 0.1], [0.3, 1.0, 0], [1.1, 0.8, -0.1], [1.8, 0.5, -0.2]]);
      } },
    // 4 one spring, the hundred peaks: high and wide, the two walk among the blossom trees
    { t: B[4][0] - 0.4, z: 0, look: SPRING, cam: [[3.0, 5.0, 17.0], [2.4, 4.6, 15.6]], at: [[0, 2.2, -3.0], [0, 2.1, -3.0]], fov: 38, ease: E.io,
      act: (t) => {
        petals.tick(t, 1);
        const w = ramp(t, B[4][0] - 0.4, B[4][1] + 0.4, E.lin);
        show(pandu, madri);
        reset(pandu); place(pandu, lerp(-1.9, -0.4, w), lerp(1.0, -0.2, w), 2.2); stride(pandu, t * 4.5, 1, 0.04); express(pandu, "joy", 1);
        reset(madri); place(madri, lerp(-0.8, 0.7, w), lerp(0.7, -0.5, w), 2.2); stride(madri, t * 4.5 + 2, 1, 0.04); express(madri, "joy", 1);
      } },
    // 5 overcome by desire: he steps close and reaches for her; she raises her hands and turns away, afraid
    { t: B[5][0] - 0.4, z: 0, look: SPRING, cam: [[1.2, 2.5, 8.6], [1.0, 2.45, 7.9]], at: [[-0.1, 1.85, 0], [-0.1, 1.85, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        petals.tick(t, 1);
        const k = ramp(t, B[5][0], at(5, 0.45), E.io);
        pair(t, k);
        express(pandu, "calm", k);
        const push = ramp(t, at(5, 0.45), at(5, 0.75), E.antic);
        express(madri, "fear", push); arms(madri, 0.4 + 0.75 * push, 0.0, 0.4 + 0.75 * push, 0.0); madri.root.rotation.y = lerp(-0.8, -0.1, push); gaze(madri, -1.0, 1.9, 0.1, 0.6 * (1 - push));
      } },
    // 6 the curse came true: a red flash, then Madri kneels by his fallen staff; petals settle, a pale light rises
    { t: B[6][0] - 0.4, z: 0, look: STRICKEN, lookAt: (t) => mixLook(SPRING, STRICKEN, ramp(t, B[6][0] - 0.4, B[6][0] + 0.3)), cam: [[1.8, 2.3, 6.6], [1.5, 2.2, 6.0]], at: [[0.2, 1.2, 0.1], [0.2, 1.25, 0.1]], fov: 36, ease: E.out2,
      act: (t) => {
        petals.tick(t, 0.6);
        flash.visible = true; flash.position.set(0, 1.6, 0.8); flash.material.opacity = 0.55 * win(t, B[6][0] - 0.3, at(6, 0.25), 0.15);
        staffDown.visible = true; staffDown.position.set(-0.4, 0.06, 0.45); beads.visible = true; beads.position.set(0.2, 0.06, 0.95);
        show(madri); reset(madri); place(madri, 0.9, -0.3, -0.7, -0.45); express(madri, "grief", ramp(t, at(6, 0.2), at(6, 0.6)), "fear"); bow(madri, 0.35); arms(madri, 0.9, -0.05, 0.9, -0.05); gaze(madri, -0.2, 0.2, 0.6, 0.7);
        const rise = ramp(t, at(6, 0.4), B[6][1] + 0.4, E.io);
        soul.visible = true; soul.position.set(-0.2, 0.5 + 3.0 * rise, 0.6); soul.material.opacity = 0.4 * clamp(rise * 4) * (1 - 0.6 * rise);
        soulMotes.root.visible = true; soulMotes.root.position.set(-0.2, 0.3, 0.6); soulMotes.tick(t, rise);
      } },
    // 7 Madri cries out for Kunti: Kunti hurries in; the two queens face each other in grief
    { t: B[7][0] - 0.4, z: 0, look: STRICKEN, cam: [[0.4, 2.4, 9.0], [0.3, 2.35, 8.4]], at: [[0, 1.65, -0.4], [0, 1.65, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        petals.tick(t, 0.5);
        staffDown.visible = true; staffDown.position.set(0.0, 0.06, 0.6); beads.visible = true; beads.position.set(0.5, 0.06, 1.0);
        const run = ramp(t, B[7][0] - 0.4, at(7, 0.45), E.out2);
        show(madri, kunti);
        reset(madri); place(madri, 0.95, -0.4, -1.1); express(madri, "grief", 1); arms(madri, 0.6 + 0.5 * win(t, B[7][0], at(7, 0.5), 0.3), 0.2, 0.6, 0.2); gaze(madri, -1.0, 1.7, -0.6, 0.8);
        reset(kunti); place(kunti, lerp(-3.4, -1.0, run), lerp(-1.2, -0.6, run), 1.2); if (run < 1) stride(kunti, t * 6, 1 - run, 0.08); express(kunti, "grief", ramp(t, at(7, 0.2), at(7, 0.6)), "fear"); arms(kunti, 0.5, 0.1, 0.5, 0.1); gaze(kunti, 0.95, 1.7, -0.4, 0.8);
      } },
    // 8 Madri followed him: night; far up the slope a small fire and two lights rising together; Kunti holds the twins
    { t: B[8][0] - 0.4, z: 3, look: NIGHT, cam: [[1.2, 2.2, 7.8], [1.0, 2.3, 7.2]], at: [[-0.6, 2.4, -10], [-0.6, 2.6, -10]], fov: 38, ease: E.io,
      act: (t) => {
        farFire.tick(t); farGlow.material.opacity = 0.28 + 0.05 * Math.sin(t * 5);
        const up = ramp(t, at(8, 0.25), B[8][1] + 0.6, E.io);
        lights.forEach((g, i) => { g.visible = true; g.position.set(-1.6 + (i ? 0.5 : -0.5) + 0.3 * Math.sin(t + i * 2), 3 + 12 * up + 0.4 * Math.sin(t * 1.3 + i), -22); g.material.opacity = 0.55 * clamp(up * 5); });
        show(kunti, nakula, sahadeva);
        reset(kunti); place(kunti, 0.3, 0.6, Math.PI + 0.3); express(kunti, "grief", 1); arms(kunti, 0.35, 0.35, 0.35, 0.35); gaze(kunti, -1.6, 6, -22, 0.6);
        for (const [b, x] of [[nakula, -0.8], [sahadeva, 1.4]]) { reset(b); place(b, x, 1.2, Math.PI + 0.3); express(b, "grief", 0.8); gaze(b, -1.6, 6, -22, 0.5); }
      } },
    // 9 who should raise the sons: dawn at the hermitage, Kunti with all five boys; the camera draws back
    { t: B[9][0] - 0.5, z: 2, look: DAWN, cam: [[0.3, 3.0, 8.8], [0.3, 3.4, 11.2]], at: [[0, 1.95, -0.6], [0, 2.05, -0.8]], fov: 36, ease: E.io,
      act: (t) => {
        hfire.tick(t);
        show(kunti); reset(kunti); place(kunti, 0, -0.9, 0); express(kunti, "calm", 1); arms(kunti, 0.3, 0.35, 0.3, 0.35);
        boysAt(t, boys, [[-1.4, 0.1, 0.25], [-0.75, 0.55, 0.1], [0.75, 0.55, -0.1], [-0.15, 1.1, 0], [1.4, 0.1, -0.25]]);
        express(nakula, "calm", 1); express(sahadeva, "calm", 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    if (pbow.userData.setDraw) pbow.userData.setDraw(0);
    stag.root.visible = doe.root.visible = false; stag.neck.rotation.set(0, 0, 0); doe.neck.rotation.set(0, 0, 0);
    flash.visible = false; strike.visible = false; curseGlow.visible = false; soul.visible = false; soulMotes.root.visible = false;
    staffDown.visible = false; beads.visible = false;
    lights.forEach((g) => (g.visible = false));
    petals.tick(t, 0); soulMotes.tick(t, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Pandu, the king (years before)", panduK], ["Pandu, the ascetic", pandu], ["Madri", madri], ["Kunti", kunti], ["The sage Kindama", kindama], ["Yudhishthira", yudhi], ["Bhima", bhima], ["Arjuna", arjuna], ["Nakula", nakula], ["Sahadeva", sahadeva], ["Kindama as a stag", stag], ["His mate", doe]] };
}
