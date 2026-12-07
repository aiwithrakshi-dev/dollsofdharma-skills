// Day 6, Mahabharata: a blind prince, a pale prince and a wise one (Adi Parva, Sambhava Parva, sections 102 to 106).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The sage and each queen are only ever shown across a room from each other: she in the foreground, he in a lit doorway.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeLamp, makePalace, makeBanner, makeCradle, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day006-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 the hall at Hastinapura
  const zC = st.zone(); // 1 the queens' chamber at night
  const zN = st.zone(); // 2 a terrace at dawn
  const zG = st.zone(); // 3 tomorrow: Gandhara
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const MARI = 0xff8a3c;

  // ---- the hall: the throne stands empty, the king's crown and a garland on its seat ----
  zH.add(makePalace());
  const hBanners = [[-3.7, 3.2, C.indigo], [3.7, 3.2, C.turmeric], [-3.7, -5.2, C.turmeric], [3.7, -5.2, C.indigo]].map(([x, z, hex]) => { const b = makeBanner(hex, 4.8); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zH.add(b.root); return b; });
  const hlight = new THREE.PointLight(0xffc880, 0, 18, 1.6);
  hlight.position.set(0, 3.6, -4);
  const seatCrown = makeCrown(1.25);
  seatCrown.position.set(0, 0.92, -13.2);
  const seatMala = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 8, 24), lacquer(MARI));
  seatMala.rotation.x = Math.PI / 2; seatMala.position.set(0, 0.98, -13.2);
  zH.add(hlight, seatCrown, seatMala);

  // ---- the chamber: a plum wall, a doorway full of lamplight, two lamps ----
  const DOOR = -9.6;
  zC.add(box(30, 11, 0.5, paint(0x5a3048), 0, 5.5, DOOR - 0.4), box(8, 0.05, 14, lacquer(0x7a1524), 0, 0.03, -3));
  const doorLight = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.4), new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false }));
  doorLight.position.set(0.8, 3.2, DOOR - 0.1);
  zC.add(doorLight, box(0.4, 6.8, 0.5, metal(C.gold, 0.4), -1.2, 3.4, DOOR), box(0.4, 6.8, 0.5, metal(C.gold, 0.4), 2.8, 3.4, DOOR), box(4.6, 0.5, 0.5, metal(C.gold, 0.4), 0.8, 6.9, DOOR));
  const doorGlow = makeGlow(0xffd9a0, 9);
  doorGlow.position.set(0.8, 3.4, DOOR + 0.4);
  doorGlow.material.opacity = 0.28;
  zC.add(doorGlow);
  const clamps = [[-3.4, -6.5], [5.0, -6.5]].map(([x, z], k) => { const l = makeLamp(4.5); l.root.position.set(x, 1.8, z); zC.add(l.root, cyl(0.1, 0.26, 1.8, metal(C.gold, 0.4), x, 0.9, z, 10)); return l; });
  for (const x of [-5.6, 7.2]) zC.add(cyl(0.45, 0.5, 9, paint(0x6a3a52), x, 4.5, -4, 16));
  const clight = new THREE.PointLight(0xffb878, 0, 16, 1.5);
  clight.position.set(-0.5, 3.0, 3.4);
  zC.add(clight);

  // ---- the terrace ----
  zN.add(box(13, 0.3, 11, paint(0xe9dcc0), 0, 0.15, -1), box(13.4, 0.12, 11.4, lacquer(C.maroon), 0, 0.03, -1));
  for (const [x, z, h, hex] of [[-7.5, -13, 8, 0xf7a8c4], [7.8, -14, 9, 0xff9a6a], [-13, -9, 7, 0x2f9e58], [13, -8, 7.5, 0xf7a8c4], [0.5, -19, 10, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zN.add(tr); }
  const TY = 0.3;

  // ---- Gandhara: a terrace in the hills ----
  zG.add(box(14, 0.3, 10, paint(0xd9c9a8), 0, 0.15, -1));
  for (const [x, z, r, hex] of [[-9, -22, 9, 0x7a6a8a], [8, -26, 12, 0x6a5a7a], [-1, -34, 15, 0x5a4a6a], [18, -20, 8, 0x7a6a8a], [-19, -24, 10, 0x6a5a7a]]) { const m = ball(r, paint(hex), x, -r * 0.35, z); m.scale.set(r * 1.4, r, r); zG.add(m); }
  for (const sx of [-1, 1]) zG.add(cyl(0.3, 0.34, 5.4, paint(0xe6d3ac), sx * 3.6, 2.85, -3.4, 14), ball(0.36, metal(C.gold, 0.4), sx * 3.6, 5.7, -3.4));

  // ---- the cast ----
  const satyavati = makeDoll({ skin: 0xd9a070, female: true, lower: C.maroon, upper: 0xf4e7d3, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.1 });
  const bh = makeDoll({ skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.3 });
  bh.crownSlot.add(makeCrown(1.05));
  const PALEABLE = 0xf6d2a9; // Ambalika's skin has a colour of its own, so it can change
  const ambika = makeDoll({ skin: 0xf6d2a8, female: true, lower: 0xf4f1e4, upper: 0xe9e4d6, hem: 0x8a3fb0, band: 0x8a3fb0, scale: 1.0 });
  const ambalika = makeDoll({ skin: PALEABLE, female: true, lower: 0xf4f1e4, upper: 0xe9e4d6, hem: C.leaf, band: C.leaf, scale: 1.0 });
  const paleM = lacquer(PALEABLE), SKIN0 = new THREE.Color(PALEABLE), SKIN1 = new THREE.Color(0xfffaf4);
  const vyasa = makeDoll({ skin: 0x4a3830, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xb5552f, beard: 0x241812, bun: true, tilak: "line", stern: true, scale: 1.5 });
  for (let k = 0; k < 7; k++) { const a = -0.25 + (k / 6) * (Math.PI + 0.5); vyasa.head.add(cyl(0.07, 0.1, 0.62, lacquer(0xb5552f), 0.46 * Math.cos(a), -0.12 - 0.1 * Math.abs(Math.cos(a)), -0.16 - 0.3 * Math.sin(a) * 0.6, 8)); }
  vyasa.eyes = [-1, 1].map((sx) => { const g = makeGlow(0xffb040, 0.42); g.position.set(sx * 0.15, 0.03, 0.44); vyasa.head.add(g); return g; });
  vyasa.glow = makeGlow(0xfff0c0, 6);
  vyasa.glow.position.y = 1.6;
  vyasa.root.add(vyasa.glow);
  const maid = makeDoll({ skin: 0xd9a070, female: true, lower: 0x3f6fb0, upper: 0xf7c9d8, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.98 });
  const kids = [{ skin: C.skin, lower: C.indigo, upper: 0xf3e6c8 }, { skin: 0xfff4e6, lower: C.turmeric, upper: 0xfffaf0, hair: 0x6a5a52 }, { skin: 0xd9a070, lower: C.leaf, upper: 0xfff3c4 }].map((o) => { const d = makeDoll({ ...o, hem: C.gold, tilak: "line", scale: 0.66 }); d.crownSlot.add(makeCrown(0.7)); return d; });
  kids[2].squash.add(box(0.5, 0.05, 0.2, lacquer(0xe9d39a), 0, 1.0, 0.62));
  const gandhari = makeDoll({ skin: 0xf6d2a8, female: true, lower: 0x1fa3a3, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.06, 8, 26), lacquer(0xfff6e6));
  band.rotation.x = Math.PI / 2; band.scale.set(1, 1, 1.7); band.position.y = 0.035;
  gandhari.head.add(band);
  const cloth = box(0.9, 0.12, 0.05, lacquer(0xfff6e6), 0, 1.12, 0.66);
  gandhari.squash.add(cloth);
  const cradle = makeCradle();
  cradle.baby.visible = false;
  const thought = makeGlow(0xfff3c0, 2.4);
  const actors = [satyavati, bh, ambika, ambalika, vyasa, maid, ...kids, gandhari];
  add(...actors, cradle, thought);
  const everything = [...actors.map((a) => a.root), cradle.root, thought];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const KEY = [0.35, 0.6, 0.72];
  const HALL = LOOKS.gold, MOURN = mixLook(LOOKS.gold, LOOKS.night, 0.5);
  const CHAMBER = { top: 0x1a1030, mid: 0x4a2a4a, bot: 0x2a1626, fog: [0x3a1c34, 26, 150], key: [0xffc090, 1.7], hemi: [0xc890a0, 0x241420, 0.85], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x4a2a38 };
  const KEYIN = [0.25, 0.6, 0.76];
  const NURSERY = { ...LOOKS.dawn, ground: 0x9fbf6a };
  const HILLS = { ...LOOKS.dusk, ground: 0x8a7a6a };

  // The sage in the lit doorway. k: how brightly his eyes burn.
  function atDoor(t, k = 1, z = DOOR + 0.9) {
    show(vyasa); reset(vyasa); place(vyasa, 0.8, z, 0); arms(vyasa, 0.12, 0.05); vyasa.glow.material.opacity = 0;
    vyasa.eyes.forEach((e) => { e.visible = k > 0.02; e.material.opacity = k * (0.8 + 0.15 * Math.sin(t * 9)); });
  }
  function chamber(t) { clamps.forEach((l, k) => l.set(1, t, k)); clight.intensity = 3.6 + 0.5 * Math.sin(t * 11); }
  function hall(t, k = 2.4) { hlight.intensity = k; hBanners.forEach((b, i) => b.wave(t, i)); }
  // A queen who starts back from what she sees: hands up, leaning away. f 0..1.
  const startle = (d, f) => { arms(d, 1.9 * f, 0.25 * f); d.tilt.rotation.x = -0.12 * f; };
  // A small prince with his mother behind him.
  function child(t, kid, mum, sx = 1) {
    show(kid, mum);
    reset(kid); place(kid, 0.45 * sx, 0.7, -0.1 * sx, TY);
    reset(mum); place(mum, -0.75 * sx, -0.7, 0.3 * sx, TY); arms(mum, 0.15, 0.05, 0.15, 0.05); gaze(mum, 0.45 * sx, 1.0, 0.7, 0.9);
  }

  const shots = [
    // 0 the hook: a queen with her eyes squeezed shut and her hands raised; behind her, in a lit doorway, a tall dark sage
    { t: 0, z: 1, look: CHAMBER, keyDir: KEYIN, cam: [[0.5, 2.3, 10.8], [0.2, 2.3, 8.8]], at: [[0, 2.85, 0], [0, 2.75, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const f = 0.6 + 0.4 * ramp(t, 0.5, 1.0, E.back);
        chamber(t);
        atDoor(t, 1, lerp(DOOR + 0.6, DOOR + 1.9, ramp(t, 0, 4.4, E.lin)));
        show(ambika); reset(ambika); place(ambika, -0.9, 0, 0.15); startle(ambika, f); setEyes(ambika, 1 - ramp(t, 0.55, 0.85)); ambika.head.rotation.x = 0.12 * ramp(t, 0.6, 1.0);
      } },
    // 1 King Vichitravirya died young, with no children: the crown on the empty throne, the two queens in white
    { t: B[1][0] - 0.4, z: 0, look: MOURN, keyDir: KEY, cam: [[0.3, 2.7, 3.6], [0.2, 2.6, 2.2]], at: [[0, 3.3, -10], [0, 3.25, -10]], fov: 36, ease: E.out2,
      act: (t) => {
        hall(t, 1.6);
        show(ambika, ambalika, satyavati);
        reset(ambika); place(ambika, -1.45, -8.3, 0.5); pray(ambika, 0.8); bow(ambika, 0.2); ambika.head.rotation.x = 0.2;
        reset(ambalika); place(ambalika, 1.45, -8.7, -0.5); pray(ambalika, 0.8); bow(ambalika, 0.2); ambalika.head.rotation.x = 0.2;
        reset(satyavati); place(satyavati, -1.5, -12.2, 0.7); arms(satyavati, 0.2, 0.05, 0.9, 0.2); gaze(satyavati, 0, 1.4, -13.2, 1);
      } },
    // 2 Hastinapura had no heir: an empty cradle before the throne
    { t: at(1, 0.62), z: 0, look: MOURN, keyDir: KEY, cam: [[0.5, 2.0, -2.2], [0.3, 2.0, -3.4]], at: [[0, 2.5, -9.6], [0, 2.45, -9.6]], fov: 36, ease: E.out2,
      act: (t) => {
        hall(t, 1.6);
        show(cradle); cradle.root.position.set(0, 0, -9.4); cradle.root.scale.setScalar(1.35); cradle.rock.rotation.z = 0.05 * Math.sin(t * 1.4);
      } },
    // 3 Queen Satyavati asked Bhishma to continue the line
    { t: B[2][0] - 0.4, z: 0, look: HALL, keyDir: KEY, cam: [[0.3, 2.7, 6.2], [0.2, 2.6, 4.8]], at: [[0.1, 3.75, -8.2], [0.1, 3.7, -8.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const ask = ramp(t, B[2][0] + 0.3, B[2][0] + 1.0, E.back), plead = ramp(t, at(2, 0.35), at(2, 0.55));
        hall(t);
        show(satyavati, bh);
        reset(satyavati); place(satyavati, -1.25, -8, 0.85); arms(satyavati, 1.3 * ask * (1 - plead), 0.5 * ask * (1 - plead), 0.2, 0.05); if (plead > 0.02) pray(satyavati, plead); gaze(satyavati, 1.25, 3.0, -8.4, 1);
        reset(bh); place(bh, 1.25, -8.4, -0.85); arms(bh, 0.12, 0.05); gaze(bh, -1.25, 2.0, -8, 1); bow(bh, 0.08);
      } },
    // 4 he kept his vow
    { t: at(2, 0.72), z: 0, look: HALL, keyDir: KEY, cam: [[1.7, 3.1, -0.4], [1.5, 3.1, -1.4]], at: [[1.2, 3.95, -8.4], [1.2, 3.9, -8.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.72), v = ramp(t, t0 + 0.1, t0 + 0.6, E.back);
        hall(t);
        show(bh); reset(bh); place(bh, 1.25, -8.4, -0.15); arms(bh, 0.12, 0.05, 1.55 * v, 0.2); setEyes(bh, 1 - 0.9 * ramp(t, t0 + 0.5, t0 + 0.9)); bh.head.rotation.x = 0.14 * v;
        bh.head.rotation.y = 0.25 * Math.sin((t - t0) * 6) * (1 - ramp(t, t0 + 0.3, t0 + 0.8));
      } },
    // 5 so she called her first son: she thinks of him
    { t: B[3][0] - 0.4, z: 0, look: HALL, keyDir: KEY, cam: [[-0.8, 2.4, -0.6], [-0.6, 2.4, -1.6]], at: [[-0.3, 3.0, -8], [-0.3, 2.95, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const k = ramp(t, B[3][0], B[3][0] + 0.8);
        hall(t);
        show(satyavati); reset(satyavati); place(satyavati, -0.3, -8, 0.1); pray(satyavati, k); setEyes(satyavati, 1 - k); satyavati.head.rotation.x = 0.1 * k;
        thought.visible = k > 0.05; thought.position.set(-0.3, 3.5 + 0.6 * k, -8); thought.material.opacity = 0.5 * k;
      } },
    // 6 the sage Vyasa: he is there at once
    { t: at(3, 0.37), z: 0, look: HALL, keyDir: KEY, cam: [[-0.3, 2.7, 7.4], [-0.2, 2.6, 5.8]], at: [[0.1, 3.95, -8.6], [0.1, 3.9, -8.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(3, 0.37), k = ramp(t, t0, t0 + 0.7, E.out2);
        hall(t);
        show(satyavati); reset(satyavati); place(satyavati, -1.35, -8, 0.85); pray(satyavati, 0.7); gaze(satyavati, 1.2, 3.6, -9, 1);
        vyasa.root.visible = k > 0.02; reset(vyasa); place(vyasa, 1.2, -9, -0.75); vyasa.root.scale.setScalar(1.5 * Math.max(0.03, k)); vyasa.glow.material.opacity = 0.5 * (1 - k) + 0.08; vyasa.eyes.forEach((e) => (e.visible = false));
        pray(vyasa, ramp(t, t0 + 0.8, t0 + 1.5)); bow(vyasa, 0.16 * ramp(t, t0 + 0.8, t0 + 1.5));
      } },
    // 7 Vyasa asked for a year to prepare them
    { t: B[4][0] - 0.4, z: 0, look: HALL, keyDir: KEY, cam: [[0.6, 2.7, 7.0], [0.4, 2.6, 5.6]], at: [[0.1, 3.95, -8.6], [0.1, 3.9, -8.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const one = ramp(t, B[4][0] + 0.2, B[4][0] + 0.8, E.back);
        hall(t);
        show(satyavati, vyasa);
        reset(satyavati); place(satyavati, -1.35, -8, 0.85); arms(satyavati, 0.15, 0.05); gaze(satyavati, 1.2, 3.6, -9, 1); satyavati.head.rotation.y += 0.22 * Math.sin(t * 7) * ramp(t, at(4, 0.4), at(4, 0.56));
        reset(vyasa); place(vyasa, 1.2, -9, -0.75); vyasa.eyes.forEach((e) => (e.visible = false)); vyasa.glow.material.opacity = 0; arms(vyasa, 0.12, 0.05, 2.3 * one, 0.15); gaze(vyasa, -1.35, 2.0, -8, 1);
      } },
    // 8 she said: now
    { t: at(4, 0.63), z: 0, look: HALL, keyDir: KEY, cam: [[-1.9, 2.5, -1.6], [-1.7, 2.5, -2.6]], at: [[-1.3, 3.0, -8], [-1.3, 2.95, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const now = ramp(t, at(4, 0.68), at(4, 0.8), E.back);
        hall(t);
        show(satyavati); reset(satyavati); place(satyavati, -1.35, -8, 0.3); arms(satyavati, 0.2, 0.05, 1.7 - 0.9 * now, 0.15); satyavati.tilt.rotation.x = 0.08 * now; satyavati.head.rotation.x = 0.06 * now;
      } },
    // 9 he came as he was: dark, with matted hair and blazing eyes
    { t: B[5][0] - 0.4, z: 1, look: CHAMBER, keyDir: KEYIN, cam: [[-0.3, 1.7, 3.8], [0.1, 1.8, 2.4]], at: [[0.8, 3.75, -5.5], [0.8, 3.7, -5.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[5][0] - 0.4, u = ramp(t, t0, B[5][1] + 0.9, E.lin);
        chamber(t);
        atDoor(t, ramp(t, at(5, 0.6), at(5, 0.8)) + 0.25, lerp(DOOR + 0.9, -4.6, u)); stride(vyasa, t * 5, 0.8, 0.05);
      } },
    // 10 Queen Ambika shut her eyes in fear
    { t: B[6][0] - 0.4, z: 1, look: CHAMBER, keyDir: KEYIN, cam: [[-0.4, 2.2, 7.6], [-0.2, 2.2, 6.4]], at: [[-0.5, 2.75, 0], [-0.5, 2.7, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const f = ramp(t, B[6][0], B[6][0] + 0.5, E.back);
        chamber(t);
        atDoor(t, 1, DOOR + 1.6);
        show(ambika); reset(ambika); place(ambika, -0.9, 0, -0.1); startle(ambika, f); setEyes(ambika, 1 - ramp(t, at(6, 0.14), at(6, 0.24))); ambika.head.rotation.x = 0.14 * ramp(t, at(6, 0.14), at(6, 0.3));
      } },
    // 11 her son, Dhritarashtra, was born blind
    { t: at(6, 0.46), z: 2, look: NURSERY, cam: [[0.7, 2.0, 9.4], [0.4, 2.0, 8.0]], at: [[0, 2.75, 0], [0, 2.7, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        child(t, kids[0], ambika);
        setEyes(kids[0], 0); arms(kids[0], 0.75 + 0.15 * Math.sin(t * 2.2), 0.2, 0.75 + 0.15 * Math.sin(t * 2.2 + 1.5), 0.2); kids[0].head.rotation.y = 0.3 * Math.sin(t * 1.3);
      } },
    // 12 Queen Ambalika turned pale
    { t: B[7][0] - 0.4, z: 1, look: CHAMBER, keyDir: KEYIN, cam: [[0.6, 2.2, 7.6], [0.4, 2.2, 6.4]], at: [[0.9, 2.75, 0], [0.9, 2.7, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const f = ramp(t, B[7][0], B[7][0] + 0.5, E.back), pale = ramp(t, at(7, 0.1), at(7, 0.4));
        chamber(t);
        atDoor(t, 1, DOOR + 1.6);
        show(ambalika); reset(ambalika); place(ambalika, 1.25, 0, -0.1); startle(ambalika, 0.7 * f); ambalika.root.position.y = 0.04 * Math.sin(t * 30) * f * (1 - pale * 0.5);
        paleM.color.copy(SKIN0).lerp(SKIN1, pale);
      } },
    // 13 her son, Pandu, was born pale
    { t: at(7, 0.46), z: 2, look: NURSERY, cam: [[-0.7, 2.0, 9.4], [-0.4, 2.0, 8.0]], at: [[0, 2.75, 0], [0, 2.7, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        child(t, kids[1], ambalika, -1);
        arms(kids[1], 0.15, 0.05); kids[1].root.position.y = TY + 0.12 * Math.abs(Math.sin(t * 3));
      } },
    // 14 asked again, Ambika sent her maid
    { t: B[8][0] - 0.4, z: 1, look: CHAMBER, keyDir: KEYIN, cam: [[-0.6, 3.2, 10.4], [-0.4, 3.0, 9]], at: [[0.2, 2.6, -3], [0.2, 2.6, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[8][0] - 0.4, send = ramp(t, at(8, 0.12), at(8, 0.26), E.back), go = ramp(t, at(8, 0.14), at(8, 0.36), E.io);
        chamber(t);
        atDoor(t, 0.5, DOOR + 1.2);
        show(ambika, maid);
        reset(ambika); place(ambika, -1.2, 1.2, 0.7); arms(ambika, 0.15, 0.05, 1.4 * send, 0.3); gaze(ambika, 0.6, 1.8, -2.6, 0.9);
        reset(maid); place(maid, lerp(0.1, 0.7, go), lerp(1.0, -2.6, go), Math.PI - 0.1); stride(maid, t * 7, Math.sin(Math.PI * clamp(go)), 0.06);
      } },
    // 15 who met the sage with respect: she bows, her eyes open; his eyes are quiet
    { t: at(8, 0.34), z: 1, look: CHAMBER, keyDir: KEYIN, cam: [[0.1, 2.7, 6.0], [0.1, 2.6, 4.8]], at: [[0.05, 3.9, -7], [0.05, 3.85, -7]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.34), k = ramp(t, t0, t0 + 0.6, E.back);
        chamber(t);
        show(vyasa, maid);
        reset(vyasa); place(vyasa, 1.0, -7.6, -0.8); vyasa.glow.material.opacity = 0; vyasa.eyes.forEach((e) => (e.visible = false)); arms(vyasa, 1.5 * ramp(t, t0 + 0.5, t0 + 1.1, E.back), 0.2, 0.12, 0.05); gaze(vyasa, -0.95, 1.8, -6.8, 0.45);
        reset(maid); place(maid, -0.95, -6.8, 0.85); pray(maid, k); bow(maid, 0.22 * k); gaze(maid, 1.0, 3.4, -7.6, 1);
      } },
    // 16 her son was Vidura, the wisest man on earth
    { t: at(8, 0.58), z: 2, look: NURSERY, cam: [[0.5, 2.0, 8.6], [0.3, 2.0, 7.2]], at: [[0.1, 2.75, 0], [0.1, 2.7, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        child(t, kids[2], maid);
        arms(kids[2], 0.9, -0.15); gaze(kids[2], 0.45, 0.4, 2, 0.7 * (1 - ramp(t, at(8, 0.8), at(8, 0.9)))); pray(maid, 0.6);
      } },
    // 17 the three of them
    { t: B[8][1] + 0.15, z: 2, look: NURSERY, cam: [[0.5, 2.2, 9.8], [0.3, 2.1, 8.6]], at: [[0, 2.5, 0.4], [0, 2.45, 0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const KP = [[-1.15, 0.6], [0, -0.1], [1.15, 0.6]];
        kids.forEach((d, k) => { show(d); reset(d); place(d, KP[k][0], KP[k][1], (1 - k) * 0.2, TY); });
        setEyes(kids[0], 0); arms(kids[0], 0.7, 0.2); arms(kids[1], 0.15, 0.05); arms(kids[2], 0.9, -0.15);
      } },
    // 18 tomorrow: a princess lifts a strip of cloth to her eyes
    { t: B[9][0] - 0.45, z: 3, look: HILLS, cam: [[0.6, 2.1, 9.2], [0.4, 2.1, 7.8]], at: [[0, 3.0, 0], [0, 2.95, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const up = ramp(t, B[9][0] + 0.9, B[9][0] + 1.8, E.io), tied = ramp(t, B[9][0] + 1.7, B[9][0] + 2.0);
        show(gandhari); reset(gandhari); place(gandhari, 0, 0, 0.05, 0.3); arms(gandhari, 0.9 + 1.0 * up * (1 - tied), -0.2 + 0.1 * up, 0.9 + 1.0 * up * (1 - tied), -0.2 + 0.1 * up);
        cloth.visible = tied < 0.5; cloth.position.y = 1.12 + 0.75 * up; cloth.position.z = 0.66 - 0.2 * up;
        band.visible = tied >= 0.5; gandhari.head.rotation.x = -0.06 * tied;
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    hlight.intensity = 0; clight.intensity = 0; clamps.forEach((l) => l.set(0));
    for (const d of [ambika, bh, satyavati, kids[0]]) setEyes(d, 1);
    vyasa.root.scale.setScalar(1.5); vyasa.glow.material.opacity = 0; vyasa.eyes.forEach((e) => (e.visible = false));
    paleM.color.copy(SKIN0); band.visible = false; cloth.visible = false; cradle.root.scale.setScalar(1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
