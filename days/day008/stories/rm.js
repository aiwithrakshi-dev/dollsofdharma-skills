// Day 8, Ramayana: Four brothers are born (Valmiki Ramayana, Bala Kanda, sarga 18).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Rama and Bharata are dark (blue), Lakshmana and Shatrughna fair, so each pair reads as one dark and one fair child.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeLamp, makePalace, makeBanner, makeKunda, makeFire, makeMotes, makeCradle, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day008-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zN = st.zone(); // 0 the nursery at night: four cradles
  const zA = st.zone(); // 1 Ayodhya at dawn
  const zQ = st.zone(); // 2 the queens' chamber
  const zS = st.zone(); // 3 a street of Ayodhya
  const zH = st.zone(); // 4 the hall: the naming, and tomorrow's audience
  const zG = st.zone(); // 5 the palace garden
  const zF = st.zone(); // 6 the edge of the forest
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const DARK = 0x5f86c8, DARK2 = 0x6f92c4, FAIR = 0xf1c08a, FAIR2 = 0xf4cfa0;

  // ---- the nursery: two pairs of cradles, lamps, a dark wall ----
  zN.add(box(30, 11, 0.5, paint(0x2a2a52), 0, 5.5, -6.6), box(9, 0.05, 10, lacquer(0x7a1524), 0, 0.03, -1.2));
  const nLamps = [[-2.6, -4.2], [2.8, -4.6], [-2.8, 2.2]].map(([x, z]) => { const l = makeLamp(4.0); l.root.position.set(x, 1.7, z); zN.add(l.root, cyl(0.1, 0.26, 1.7, metal(C.gold, 0.4), x, 0.85, z, 10)); return l; });
  const nlight = new THREE.PointLight(0xffc080, 0, 16, 1.5);
  nlight.position.set(0, 3.6, 2.4);
  zN.add(nlight);
  const babies = [[DARK, C.turmeric], [FAIR, C.vermilion], [DARK2, 0x2f8a5a], [FAIR2, 0x6a3fa0]].map(([sk, cl]) => makeCradle(sk, cl));
  const [cRama, cLaks, cBhar, cShat] = babies;
  const pairGlows = [0, 1].map(() => { const g = makeGlow(0xffe6a0, 1.3); zN.add(g); return g; });
  zN.add(...babies.map((c) => c.root));

  // ---- Ayodhya at dawn: the palace among trees in flower, banners ----
  const pal = makePalace(); pal.position.set(0, 0, -6); zA.add(pal);
  zA.add(box(40, 0.05, 30, paint(0xd9c3a0), 0, 0.02, 2));
  for (const [x, z, h, hex] of [[-7.5, 1, 7, 0xf7a8c4], [7.5, 0, 7, 0xf7a8c4], [-10, -8, 9, 0x2f9e58], [10, -10, 9, 0x2c8a4c], [-2.9, 7.5, 5, 0xffd0e0], [3.1, 6.0, 5.5, 0xf7a8c4]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zA.add(tr); }
  const aBanners = [[-4.6, 4.5, C.vermilion], [4.6, 4.5, C.turmeric]].map(([x, z, hex]) => { const b = makeBanner(hex, 5); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zA.add(b.root); return b; });
  const petals = makeMotes({ n: 90, w: 14, h: 8, d: 8, hex: 0xffc0d8, size: 0.13, rise: 0, fall: 0.5, sway: 0.5 });
  petals.root.position.set(0, 0, 6);
  zA.add(petals.root);

  // ---- the queens' chamber: warm walls, a window of light, one cradle that moves between queens ----
  zQ.add(box(30, 11, 0.5, paint(0xe9c9a0), 0, 5.5, -5.4), box(9, 0.05, 8, lacquer(0xb5552f), 0, 0.03, -1.2));
  const qwin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshBasicMaterial({ color: 0xfff2c8, fog: false }));
  qwin.position.set(2.6, 4.0, -5.1);
  zQ.add(qwin, box(2.8, 0.25, 0.4, metal(C.gold, 0.4), 2.6, 5.7, -5.0), box(2.8, 0.25, 0.4, metal(C.gold, 0.4), 2.6, 2.3, -5.0));
  for (const x of [-5.4, 5.8]) zQ.add(cyl(0.45, 0.5, 9, paint(0xd9a46a), x, 4.5, -3.6, 16));
  const qCradles = [makeCradle(DARK, C.turmeric), makeCradle(FAIR, C.vermilion), makeCradle(FAIR2, 0x6a3fa0)];
  zQ.add(...qCradles.map((c) => c.root));

  // ---- a street of Ayodhya: houses with tiled roofs, banners, flower petals falling ----
  zS.add(box(30, 0.05, 30, paint(0xd9c3a0), 0, 0.02, -2));
  for (const [x, z, w, h, hex] of [[-5.6, -3, 3.4, 3.4, 0xf4e7d3], [-6.2, -9, 4, 4, 0xe9d2a6], [5.8, -4, 3.6, 3.6, 0xf2d6b0], [6.4, -10, 4, 4.4, 0xf4e7d3], [0, -16, 6, 5, 0xe9d2a6]]) {
    zS.add(box(w, h, w, paint(hex), x, h / 2, z));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.6, 4), paint(0xb5552f)); roof.position.set(x, h + 0.8, z); roof.rotation.y = Math.PI / 4; zS.add(roof);
  }
  const sBanners = [[-3.6, -1, C.vermilion], [3.6, -2, C.turmeric], [-3.8, -7, C.indigo], [3.8, -8, C.vermilion]].map(([x, z, hex]) => { const b = makeBanner(hex, 4.2); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zS.add(b.root); return b; });
  const sPetals = makeMotes({ n: 110, w: 9, h: 7, d: 8, hex: 0xffb0c8, size: 0.13, rise: 0, fall: 0.55, sway: 0.5 });
  sPetals.root.position.set(0, 0, -2);
  const drum = cyl(0.32, 0.32, 0.7, lacquer(C.vermilion), 0, 0, 0, 18); drum.rotation.z = Math.PI / 2;
  const drumRims = [-1, 1].map((sx) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 18), metal(C.gold, 0.4)); r.rotation.y = Math.PI / 2; r.position.x = sx * 0.35; return r; });
  const drumG = new THREE.Group(); drumG.add(drum, ...drumRims);
  zS.add(sPetals.root, drumG);

  // ---- the hall: the naming fire before the throne ----
  zH.add(makePalace());
  const kunda = makeKunda(0.75); kunda.position.set(0, 0, -6.4);
  const fire = makeFire(0.85); fire.root.position.set(0, 0.56, -6.4);
  const hlight = new THREE.PointLight(0xffb060, 0, 16, 1.5); hlight.position.set(0, 2.4, -5.2);
  const hCradles = [makeCradle(DARK, C.turmeric), makeCradle(FAIR, C.vermilion), makeCradle(DARK2, 0x2f8a5a), makeCradle(FAIR2, 0x6a3fa0)];
  hCradles.forEach((c, k) => { c.root.position.set(-2.4 + k * 1.6, 0, -3.6); c.root.scale.setScalar(0.85); });
  zH.add(kunda, fire.root, hlight, ...hCradles.map((c) => c.root));

  // ---- the garden: grass, trees, a low table with a plate of sweets ----
  zG.add(box(30, 0.05, 30, paint(0x8fb05a), 0, 0.02, -2));
  for (const [x, z, h, hex] of [[-5.5, -6, 6, 0x2f9e58], [5.5, -8, 7, 0xf7a8c4], [-8, -14, 8, 0x2c8a4c], [7, -16, 8, 0x2f9e58], [0, -20, 9, 0x2c8a4c]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zG.add(tr); }
  const table = new THREE.Group();
  table.add(box(1.4, 0.1, 0.9, lacquer(C.maroon), 0, 0.72, 0), box(0.1, 0.7, 0.7, lacquer(C.maroon), -0.6, 0.36, 0), box(0.1, 0.7, 0.7, lacquer(C.maroon), 0.6, 0.36, 0));
  const plate = cyl(0.42, 0.36, 0.05, metal(C.gold, 0.35), 0, 0.8, 0, 22);
  table.add(plate);
  for (let k = 0; k < 7; k++) table.add(ball(0.09, lacquer(k % 2 ? 0xf2b01e : 0xffe9b0), 0.22 * Math.cos(k * 0.9), 0.9, 0.22 * Math.sin(k * 0.9)));
  const sweet = ball(0.09, lacquer(0xf2b01e));
  const breath = makeGlow(0xfff0c0, 0.8);
  const breathMotes = makeMotes({ n: 40, w: 2.6, h: 1.6, d: 1.0, hex: 0xffe9b0, size: 0.07, rise: 0.15, sway: 0.2 });
  zG.add(table, sweet, breath, breathMotes.root);

  // ---- the edge of the forest at dusk ----
  zF.add(box(30, 0.05, 40, paint(0x5a6a3a), 0, 0.02, -8));
  for (const [x, z, h, hex] of [[-3.6, -6, 7, 0x2c8a4c], [3.4, -7, 8, 0x2f9e58], [-6, -12, 9, 0x2c8a4c], [5.6, -13, 9, 0x2c8a4c], [-2.5, -16, 10, 0x2f9e58], [2.2, -19, 10, 0x2c8a4c], [-8, -3, 7, 0x2f9e58], [8, -2, 7, 0x2c8a4c]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zF.add(tr); }

  // ---- the cast ----
  const kaus = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 });
  const kaik = makeDoll({ skin: 0xf6d2a8, female: true, lower: 0x6a3fa0, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 });
  const sumi = makeDoll({ skin: 0xe9b27a, female: true, lower: 0x2f8a5a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 });
  for (const q of [kaus, kaik, sumi]) q.crownSlot.add(makeCrown(0.7));
  const dasha = makeDoll({ skin: C.skin, lower: C.maroon, upper: C.turmeric, hem: C.gold, sashAcross: C.ivory, hair: 0xe9e4dc, beard: 0xe9e4dc, tilak: "line", scale: 1.2 });
  dasha.crownSlot.add(makeCrown(1));
  const vasi = makeDoll({ skin: 0xc98f5a, lower: 0xd98a2b, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xe9e4dc, beard: 0xe9e4dc, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0x8a8a8a, beard: 0x8a8a8a, bun: true, tilak: "line", face: "stern", scale: 1.2 });
  const dancers = [0xd8322a, 0x2b5fd0].map((lower) => makeDoll({ skin: 0xe9b27a, female: true, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 }));
  const drummer = makeDoll({ skin: 0xc98f5a, lower: C.turmeric, upper: 0xfff6e6, hem: C.maroon, band: C.maroon, hair: 0x2a1a12, tilak: "line", scale: 1.0 });
  const boy = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 0.62 }); d.crownSlot.add(makeCrown(0.75)); return d; };
  const rama = boy(DARK, C.turmeric), laks = boy(FAIR, C.vermilion), bhar = boy(DARK2, 0x2f8a5a), shat = boy(FAIR2, 0x6a3fa0);
  const ramaA = makeDoll({ skin: DARK, lower: 0xc98a3a, upper: 0xd9b48a, hem: 0x6e4426, band: 0x6e4426, hair: C.ink, bun: true, tilak: "line", scale: 1.15 });
  const laksA = makeDoll({ skin: FAIR, lower: 0xb5552f, upper: 0xd9b48a, hem: 0x6e4426, band: 0x6e4426, hair: C.ink, bun: true, tilak: "line", scale: 1.1 });
  for (const d of [ramaA, laksA]) { const b = makeBow(1.15); b.position.set(0, -0.62, 0.06); d.armL.add(b); }
  const actors = [kaus, kaik, sumi, dasha, vasi, visva, ...dancers, drummer, rama, laks, bhar, shat, ramaA, laksA];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const NURSERY = { top: 0x141436, mid: 0x3a2a5a, bot: 0x201630, fog: [0x2a1c3e, 26, 150], key: [0xffc090, 1.7], hemi: [0xb090c0, 0x201420, 0.9], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x3a2a40 };
  const KEYIN = [0.25, 0.6, 0.76];
  const SPRING = { ...LOOKS.dawn, sun: [0xfff3cf, 1, [0.25, 0.22, -0.94], 1.3], ground: 0xd9c3a0 };
  const ROOM = { ...LOOKS.gold, top: 0xf2c98a, mid: 0xffe9c0, ground: 0xb5552f };
  const STREET = { ...LOOKS.day, ground: 0xd9c3a0 };
  const HALL = LOOKS.gold, KEY = [0.35, 0.6, 0.72];
  const NAMING = mixLook(LOOKS.gold, LOOKS.night, 0.35);
  const GARDEN = { ...LOOKS.day, ground: 0x8fb05a };
  const EVENING = { ...LOOKS.dusk, ground: 0x7a8a4a };
  const FOREST = { ...LOOKS.dusk, top: 0x2a2a5a, mid: 0xd98a5a, ground: 0x5a6a3a };

  // babies in the nursery: a pair turns their heads to each other
  function nursery(t, k = 1) {
    nLamps.forEach((l, i) => l.set(1, t, i)); nlight.intensity = 3.0;
    const pos = [[-0.74, 1.3], [0.74, 1.3], [-0.74, -2.9], [0.74, -2.9]];
    babies.forEach((c, i) => { c.root.position.set(pos[i][0], 0, pos[i][1]); c.root.rotation.y = 0; c.rock.rotation.z = 0.05 * Math.sin(t * 1.5 + i); c.head.rotation.set(-0.25 + 0.2 * k, (i % 2 ? -1 : 1) * 1.15 * k, (i % 2 ? 1 : -1) * 0.25 * k); });
    pairGlows.forEach((g, j) => { g.visible = true; g.position.set(0, 1.35, j ? -2.9 : 1.3); g.material.opacity = 0.4 * k; });
  }

  const shots = [
    // 0 the hook: four cradles at night in two pairs; in each pair the babies turn to each other
    { t: 0, z: 0, look: NURSERY, keyDir: KEYIN, cam: [[0.2, 6.6, 9.4], [0.15, 6.1, 8.5]], at: [[0, 1.9, -1.4], [0, 1.8, -1.4]], fov: 36, ease: E.out2,
      act: (t) => { nursery(t, ramp(t, 0.6, 2.4, E.antic)); } },
    // 1 in the month of Chaitra, on the ninth day: Ayodhya at sunrise, trees in flower, petals in the air
    { t: B[1][0] - 0.4, z: 1, look: SPRING, cam: [[0.6, 2.2, 17], [0.4, 2.4, 15]], at: [[0, 4.4, -6], [0, 4.6, -6]], fov: 36, ease: E.out2,
      act: (t) => { aBanners.forEach((b, i) => b.wave(t, i)); petals.tick(t, 1); } },
    // 2 Queen Kausalya gave birth to Rama: she bends over the cradle, the king beside her, both smiling
    { t: at(1, 0.5), z: 2, look: ROOM, keyDir: KEY, cam: [[0.6, 2.7, 10.2], [0.5, 2.6, 9.2]], at: [[0.1, 2.3, -1.0], [0.1, 2.25, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(kaus, dasha, qCradles[0].root);
        qCradles[0].root.position.set(0.15, 0, -0.4); qCradles[0].rock.rotation.z = 0.04 * Math.sin(t * 1.5);
        reset(kaus); place(kaus, -1.0, -0.9, 0.6); bow(kaus, 0.15); arms(kaus, 0.7, 0.05, 0.7, 0.05); gaze(kaus, 0.15, 1.2, -0.3, 1);
        reset(dasha); place(dasha, 1.25, -1.6, -0.5); express(dasha, "laugh", ramp(t, at(1, 0.6), at(1, 0.8)) * 0.6); arms(dasha, 0.3, 0.3, 0.3, 0.3); gaze(dasha, 0.15, 1.2, -0.3, 1);
      } },
    // 3 Queen Kaikeyi bore Bharata
    { t: B[2][0] - 0.4, z: 2, look: ROOM, keyDir: KEY, cam: [[-0.9, 2.5, 7.4], [-0.8, 2.45, 6.6]], at: [[0.2, 2.1, -1.0], [0.2, 2.05, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(kaik, qCradles[0].root);
        qCradles[0].root.position.set(-0.45, 0, -0.5); qCradles[0].rock.rotation.z = 0.04 * Math.sin(t * 1.5);
        reset(kaik); place(kaik, 0.8, -1.0, -0.6); bow(kaik, 0.12); arms(kaik, 0.8, 0.05, 0.8, 0.05); express(kaik, "joy", 1); gaze(kaik, -0.45, 1.2, -0.4, 1);
      } },
    // 4 Queen Sumitra bore two sons: she stands between two cradles
    { t: at(2, 0.36), z: 2, look: ROOM, keyDir: KEY, cam: [[0.3, 2.9, 8.8], [0.25, 2.8, 7.8]], at: [[0, 1.9, -1.0], [0, 1.85, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(sumi, qCradles[1].root, qCradles[2].root);
        qCradles[1].root.position.set(-1.0, 0, 0.0); qCradles[2].root.position.set(1.0, 0, 0.0);
        qCradles[1].rock.rotation.z = 0.04 * Math.sin(t * 1.5); qCradles[2].rock.rotation.z = 0.04 * Math.sin(t * 1.5 + 1.2);
        const look = Math.sin((t - at(2, 0.36)) * 1.3);
        reset(sumi); place(sumi, 0, -1.2, 0); arms(sumi, 0.7, 0.5, 0.7, 0.5); express(sumi, "joy", 1); gaze(sumi, 1.0 * look, 1.2, 0.0, 1);
      } },
    // 5 the streets of Ayodhya filled with dancers and singers
    { t: B[3][0] - 0.4, z: 3, look: STREET, cam: [[0.6, 2.8, 9.8], [0.4, 2.7, 8.6]], at: [[0, 2.3, -1.6], [0, 2.25, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        sBanners.forEach((b, i) => b.wave(t, i)); sPetals.tick(t, 1);
        show(...dancers, drummer, drumG);
        dancers.forEach((d, i) => { reset(d); place(d, i ? 1.1 : -1.1, -1.2 + 0.6 * i, t * (i ? -3.2 : 3.2), Math.abs(Math.sin(t * 3.2 + i)) * 0.12); arms(d, 1.4, 1.1, 1.4, 1.1); d.tilt.rotation.z = 0.12 * Math.sin(t * 3.2 + i); express(d, "laugh", 0.8); });
        reset(drummer); place(drummer, 0.1, -3.4, 0); express(drummer, "joy", 1); const beat = Math.abs(Math.sin(t * 7)); arms(drummer, 1.1 + 0.3 * beat, 0.25, 1.1 + 0.3 * (1 - beat), 0.25);
        drumG.position.set(0.1, 1.2, -2.85);
      } },
    // 6 the sage Vasishtha gave the four boys their names: in the hall, by the fire, his hand raised over four cradles
    { t: B[4][0] - 0.4, z: 4, look: NAMING, keyDir: KEY, cam: [[0.3, 3.4, 4.6], [0.25, 3.3, 3.8]], at: [[0, 2.0, -5.0], [0, 1.95, -5.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[4][0] - 0.4, bless = ramp(t, t0 + 0.4, t0 + 1.2, E.antic);
        fire.tick(t); hlight.intensity = 3.2 + 0.6 * Math.sin(t * 13);
        hCradles.forEach((c) => (c.root.visible = true));
        hCradles.forEach((c, k) => { c.rock.rotation.z = 0.04 * Math.sin(t * 1.5 + k); });
        show(vasi, dasha);
        reset(vasi); place(vasi, -1.4, -7.4, 0.35); express(vasi, "joy", 1); arms(vasi, 0.2, 0.05, 0.3 + 1.3 * bless, 0.2); gaze(vasi, 0, 1.0, -3.6, 1);
        reset(dasha); place(dasha, 1.5, -7.6, -0.3); express(dasha, "joy", 1); pray(dasha, 0.9); gaze(dasha, 0, 1.0, -3.6, 1);
      } },
    // 7 from childhood Lakshmana clung to Rama: two small boys walk the garden, one holding the other's arm
    { t: B[5][0] - 0.4, z: 5, look: GARDEN, cam: [[1.8, 2.0, 7.4], [1.5, 1.95, 6.6]], at: [[0, 1.4, -1.2], [0, 1.35, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[5][0] - 0.4, go = ramp(t, t0, at(5, 0.5), E.lin);
        show(rama, laks);
        const z = lerp(-3.4, -0.6, go);
        reset(rama); place(rama, -0.35, z, 0.25); stride(rama, t * 7, 1, 0.06); express(rama, "joy", 1);
        reset(laks); place(laks, 0.45, z - 0.15, 0.1); stride(laks, t * 7 + 0.4, 1, 0.06); arms(laks, 0.9, -0.5, 0.1, 0.05); express(laks, "laugh", 0.7); gaze(laks, -0.35, 1.1, z, 1);
      } },
    // 8 and Rama would not sleep or eat without him: Rama waits at the table of sweets; Lakshmana comes and Rama hands him one
    { t: at(5, 0.49), z: 5, look: EVENING, cam: [[0.4, 2.1, 6.4], [0.3, 2.05, 5.6]], at: [[0, 1.3, -1.0], [0, 1.25, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.49), come = ramp(t, t0, t0 + 1.4, E.glide), give = ramp(t, t0 + 1.5, t0 + 2.2, E.antic);
        show(rama, laks, table, sweet);
        table.position.set(0, 0, -1.4);
        reset(rama); place(rama, -0.9, -1.0, 0.7); express(rama, "joy", come); gaze(rama, lerp(2.4, 0.8, come), 1.2, lerp(0.6, -0.6, come), 1); arms(rama, 0.2, 0.05, 0.2 + 1.0 * give, 0.1);
        reset(laks); place(laks, lerp(2.4, 0.8, come), lerp(0.6, -0.6, come), -1.2); stride(laks, t * 7, 1 - come, 0.06); express(laks, "joy", 1); arms(laks, 0.2 + 0.8 * give, 0.1, 0.1, 0.05); gaze(laks, -0.9, 1.1, -1.0, 1);
        sweet.position.set(lerp(0.2, -0.3, give), 0.9 + 0.2 * give, lerp(-1.4, -0.8, give));
      } },
    // 9 Rama's other life-breath, living outside his body: at dusk a light leaves Rama and settles round Lakshmana
    { t: B[6][0] - 0.4, z: 5, look: EVENING, cam: [[0.2, 1.9, 6.0], [0.15, 1.85, 5.2]], at: [[0, 1.35, -1.0], [0, 1.3, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[6][0] - 0.4, go = ramp(t, t0 + 0.6, at(6, 0.7), E.io);
        show(rama, laks);
        reset(rama); place(rama, -0.55, -1.0, 0.3); express(rama, "calm", 1); gaze(rama, 0.55, 1.1, -1.0, 0.8);
        reset(laks); place(laks, 0.55, -1.0, -0.3); express(laks, "joy", 1); gaze(laks, -0.55, 1.1, -1.0, 0.8);
        breath.visible = true; breath.position.set(lerp(-0.55, 0.55, go), 1.0 + 0.35 * Math.sin(go * Math.PI), -0.7); breath.material.opacity = 0.42;
        breathMotes.root.position.set(0, 0.2, -1.0); breathMotes.tick(t, 0.7);
      } },
    // 10 in the same way, Bharata held Shatrughna dearer than his own life: the other pair, arm round each other
    { t: B[7][0] - 0.4, z: 5, look: GARDEN, cam: [[-1.0, 2.0, 6.4], [-0.9, 1.95, 5.6]], at: [[-0.3, 1.35, -1.4], [-0.3, 1.3, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[7][0] - 0.4, hug = ramp(t, t0 + 0.4, t0 + 1.2, E.antic);
        show(bhar, shat);
        reset(bhar); place(bhar, -0.85, -1.4, 0.35); express(bhar, "joy", 1); arms(bhar, 0.1, 0.05, 0.1 + 1.1 * hug, -0.45 * hug); gaze(bhar, 0.2, 1.1, -1.3, 1);
        reset(shat); place(shat, 0.15, -1.3, -0.2); express(shat, "laugh", 0.7 * hug); gaze(shat, -0.85, 1.2, -1.4, 0.8);
      } },
    // 11 two pairs, bound from birth: the four boys, two and two, at dusk
    { t: B[8][0] - 0.4, z: 5, look: EVENING, cam: [[0.3, 2.4, 12.8], [0.25, 2.35, 11.8]], at: [[0, 1.5, -1.4], [0, 1.45, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        show(rama, laks, bhar, shat);
        reset(rama); place(rama, -1.75, -1.0, 0.25); express(rama, "joy", 1); gaze(rama, -0.95, 1.1, -1.2, 0.8);
        reset(laks); place(laks, -0.95, -1.2, 0.05); express(laks, "joy", 1); arms(laks, 0.9, -0.4, 0.1, 0.05); gaze(laks, -1.75, 1.1, -1.0, 0.8);
        reset(bhar); place(bhar, 0.95, -1.2, -0.05); express(bhar, "joy", 1); arms(bhar, 0.1, 0.05, 0.9, -0.4); gaze(bhar, 1.75, 1.1, -1.0, 0.8);
        reset(shat); place(shat, 1.75, -1.0, -0.25); express(shat, "joy", 1); gaze(shat, 0.95, 1.1, -1.2, 0.8);
      } },
    // 12 one order would send the first pair into the forest: grown, with bows, they walk away under the trees
    { t: at(8, 0.37), z: 6, look: FOREST, cam: [[0.6, 2.6, 8.4], [0.5, 2.55, 7.6]], at: [[0, 2.4, -3.0], [0, 2.3, -4.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.37), go = ramp(t, t0, B[9][0] + 0.2, E.lin), z = lerp(0.6, -4.6, go);
        show(ramaA, laksA);
        reset(ramaA); place(ramaA, -0.75, z, Math.PI + 0.05); stride(ramaA, t * 6, 1, 0.08); arms(ramaA, 0.9, 0.1, ramaA.armR.rotation.x * -1, 0.05);
        reset(laksA); place(laksA, 0.75, z + 0.4, Math.PI - 0.05); stride(laksA, t * 6 + 1.3, 1, 0.08); arms(laksA, 0.9, 0.1, laksA.armR.rotation.x * -1, 0.05);
      } },
    // 13 tomorrow: give me Rama for ten nights. A stern sage stands before the old king on his throne
    { t: B[9][0] - 0.45, z: 4, look: HALL, keyDir: KEY, cam: [[0.6, 2.9, -2.2], [0.4, 2.85, -3.4]], at: [[-0.1, 2.7, -11.2], [-0.1, 2.65, -11.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[9][0] - 0.45, ask = ramp(t, t0 + 0.4, t0 + 1.2, E.antic);
        show(visva, dasha);
        kunda.visible = false; fire.root.visible = false;
        reset(dasha); place(dasha, 0.7, -12.6, -0.2); express(dasha, "grief", ramp(t, t0 + 1.0, t0 + 2.0)); arms(dasha, 0.3, 0.1); gaze(dasha, -0.9, 2.6, -9.4, 1);
        reset(visva); place(visva, -0.9, -9.4, 2.7); express(visva, "stern", 1); arms(visva, 0.15, 0.05, 0.3 + 1.2 * ask, 0.1); gaze(visva, 0.7, 3.0, -12.6, 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    qCradles.forEach((c) => { c.root.visible = false; c.root.position.set(0, 0, 0); c.rock.rotation.z = 0; });
    hCradles.forEach((c) => { c.root.visible = false; c.rock.rotation.z = 0; });
    babies.forEach((c) => { c.rock.rotation.z = 0; c.head.rotation.set(-0.25, 0, 0); });
    nLamps.forEach((l) => l.set(0)); nlight.intensity = 0; hlight.intensity = 0; pairGlows.forEach((g) => (g.visible = false));
    petals.tick(t, 0); sPetals.tick(t, 0); breathMotes.tick(t, 0); breath.visible = false;
    table.visible = false; sweet.visible = false; drumG.visible = false; kunda.visible = true; fire.root.visible = true;
    table.position.set(0, 0, 0); sweet.position.set(0, 0, 0); drumG.position.set(0, 0, 0);
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
