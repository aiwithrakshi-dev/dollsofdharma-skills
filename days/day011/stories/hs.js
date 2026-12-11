// Day 11, Hidden story: The feast that could not fill Ganesha (a folk tale, told in many versions; not traced to a Purana).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Ganesha crowned, in red, four-armed with the noose and the goad, his trunk hanging clear in front of his belly; he
// never gorges on screen: the dishes vanish before him in small sparkles while his hand is raised in blessing. Kubera,
// god of wealth: golden skin, a crown, heavy gold, a pot belly, a purse of coins; proud, then worried (never afraid),
// then humble. Shiva with ash-blue skin, matted locks, the crescent, the serpent and the trident; Parvati crowned in green.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeTrident, makeGanesha } from "./dolls.js";
import { LOOKS, makeStage, makeGlow, makeLamp, makeMotes, makeFire, makePlatter, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express, fanEars } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day011-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 Kubera's feast hall
  const zG = st.zone(); // 1 the golden city at sunset
  const zK = st.zone(); // 2 Kailasa
  const zT = st.zone(); // 3 the kitchens
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const GOLDM = metal(C.gold, 0.35);

  // ---- the feast hall: gold pillars, a red back wall, a long low table of gold platters ----
  zH.add(box(60, 0.05, 60, paint(0x8a5a3a), 0, 0.02, -6));
  zH.add(box(5.6, 0.04, 9, paint(0x8a1f2c), 0, 0.05, -1));
  zH.add(box(20, 10, 0.5, paint(0xa83a2a), 0, 5, -6.5), box(6, 5, 0.3, lacquer(C.maroon), 0, 3.2, -6.2));
  const disc = cyl(1.3, 1.3, 0.1, GOLDM, 0, 6.2, -6.1, 32); disc.rotation.x = Math.PI / 2; zH.add(disc);
  for (const sx of [-1, 1]) for (const z of [-4.8, -1.2]) { const p = cyl(0.32, 0.38, 7, GOLDM, sx * 4.4, 3.5, z, 18); zH.add(p); }
  const table = new THREE.Group();
  table.add(box(5.4, 0.12, 1.2, lacquer(C.maroon), 0, 0.98, 0), box(5.5, 0.04, 1.3, GOLDM, 0, 1.05, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.add(cyl(0.07, 0.09, 0.92, GOLDM, sx * 2.5, 0.46, sz * 0.45, 10));
  table.position.set(0, 0, 1.0); zH.add(table);
  const TY = 1.07, TZ = 1.0;
  const platters = [-2.0, -1.0, 0, 1.0, 2.0].map((x, i) => { const p = makePlatter(0.9, { food: i % 2 ? [0xf2a020, 0xe8612b, 0xfff6e6] : [0xfff6e6, 0x9a2a3a, 0xf2d060] }); p.root.position.set(x, TY, TZ + (i % 2 ? 0.12 : -0.1)); zH.add(p.root); return p; });
  const hallLamps = [-2.8, 2.8].map((x) => { const l = makeLamp(2.4); l.root.position.set(x, 1.1, TZ - 0.2); zH.add(l.root); return l; });
  const hallLight = new THREE.PointLight(0xffc080, 3, 14, 1.5); hallLight.position.set(0, 3.4, 2.2); zH.add(hallLight);
  const motesH = makeMotes({ n: 90, w: 6, h: 3, d: 2, hex: 0xffe2a0, size: 0.12, rise: 0.5, sway: 0.3 });
  motesH.root.position.set(0, 1.0, TZ); zH.add(motesH.root);
  const petals = makeMotes({ n: 130, w: 7, h: 7, d: 5, hex: 0xffb0c8, size: 0.13, rise: 0, fall: 0.8, sway: 0.5 });
  petals.root.position.set(0, 0.3, 0); zH.add(petals.root);

  // a small clay bowl of roasted rice: the humble offering
  const makeRiceBowl = () => {
    const g = new THREE.Group();
    g.add(cyl(0.2, 0.12, 0.13, lacquer(0xb5552f), 0, 0.065, 0, 20));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 20), lacquer(0x8a3a20)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.13; g.add(rim);
    for (let k = 0; k < 16; k++) { const a = k * 2.4, r = 0.13 * Math.sqrt((k + 0.5) / 16); g.add(ball(0.04, lacquer(0xfff4e0), Math.cos(a) * r, 0.14 + 0.05 * (1 - r / 0.13), Math.sin(a) * r)); }
    const gl = makeGlow(0xfff0c0, 0.9); gl.position.y = 0.2; gl.material.opacity = 0.3; g.add(gl);
    g.userData.glow = gl;
    return g;
  };
  const tableBowl = makeRiceBowl(); zH.add(tableBowl);

  // ---- the golden city at sunset: gold towers and domes, a terrace, a heap of coins ----
  zG.add(box(80, 0.05, 80, paint(0xc9a060), 0, 0.02, -10));
  zG.add(box(6, 0.3, 4, lacquer(0xf2e2c4), 0, 0.15, 0));
  for (let k = 0; k < 11; k++) {
    const x = (k - 5) * 3.6 + 1.2 * hash(k, 1), z = -14 - 10 * hash(k, 2), h = 6 + 8 * hash(k, 3);
    zG.add(cyl(1.0 + 0.4 * hash(k, 4), 1.2 + 0.4 * hash(k, 4), h, GOLDM, x, h / 2, z, 16));
    const dome = ball(1.3 + 0.4 * hash(k, 4), GOLDM, x, h, z); dome.scale.y = 1.1; zG.add(dome);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 10), GOLDM); fin.position.set(x, h + 1.9, z); zG.add(fin);
  }
  const coins = new THREE.Group();
  for (let k = 0; k < 40; k++) { const a = k * 2.4, r = 0.55 * Math.sqrt(k / 40), y = 0.32 + 0.38 * (1 - r / 0.55) + 0.02 * hash(k, 2); const c = cyl(0.11, 0.11, 0.03, GOLDM, Math.cos(a) * r, y, Math.sin(a) * r, 14); c.rotation.set(hash(k, 3) - 0.5, 0, hash(k, 4) - 0.5); coins.add(c); }
  coins.position.set(1.7, 0, 0.6); zG.add(coins);
  const sunG = makeGlow(0xffc070, 8); sunG.position.set(-6, 5, -40); zG.add(sunG);

  // ---- Kailasa: snow, peaks, a dais with two seats, lamps ----
  zK.add(box(60, 0.05, 60, paint(0xe8eef6), 0, 0.02, -6));
  for (const [x, z, r, h] of [[-16, -30, 9, 22], [14, -36, 12, 28], [0, -52, 16, 36], [-30, -44, 12, 26], [30, -40, 11, 24]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), paint(0xf4f8fc)); pk.position.set(x, h / 2 - 1, z); pk.rotation.y = hash(x, 2) * 3; zK.add(pk);
  }
  const dais = new THREE.Group();
  dais.add(cyl(2.0, 2.1, 0.3, lacquer(0xd9cbb0), 0, 0.15, 0, 40), cyl(2.05, 2.05, 0.05, metal(C.gold, 0.4), 0, 0.31, 0, 40));
  dais.position.set(0, 0, -1.6); zK.add(dais);
  [-0.75, 0.75].forEach((x) => { const s = new THREE.Group(); s.add(cyl(0.55, 0.6, 0.22, lacquer(C.maroon), 0, 0.11, 0, 24), cyl(0.5, 0.5, 0.08, lacquer(C.gold), 0, 0.25, 0, 24)); s.position.set(x, 0.32, -1.6); zK.add(s); });
  const SY = 0.62;
  const kLamps = []; for (let k = 0; k < 8; k++) { const a = Math.PI * (0.15 + 0.7 * (k / 7)) + Math.PI, l = makeLamp(3.0); l.root.position.set(Math.cos(a) * 3.6, 0.05, -1.6 + Math.sin(a) * 3.0); zK.add(l.root); kLamps.push(l); }

  // ---- the kitchens: shelves of platters, a great pot on a fire ----
  zT.add(box(60, 0.05, 60, paint(0x7a5a3e), 0, 0.02, -6));
  zT.add(box(14, 8, 0.5, paint(0xc8a878), 0, 4, -4.2));
  const shelves = [];
  for (let r = 0; r < 3; r++) {
    zT.add(box(7.4, 0.1, 0.9, lacquer(C.wood), 0, 1.0 + r * 1.15, -3.5));
    for (let c = 0; c < 6; c++) { const p = makePlatter(0.7, { food: (r + c) % 2 ? [0xf2a020, 0xe8612b] : [0xfff6e6, 0xf2d060, 0x9a2a3a] }); p.root.position.set(-3.0 + c * 1.2, 1.05 + r * 1.15, -3.5); zT.add(p.root); shelves.push(p); }
  }
  const pot = new THREE.Group();
  pot.add(cyl(1.0, 0.75, 1.0, metal(0x6a5040, 0.5), 0, 0.85, 0, 28), new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 28), metal(0x6a5040, 0.5)));
  pot.children[1].rotation.x = Math.PI / 2; pot.children[1].position.y = 1.35;
  pot.position.set(3.2, 0, -1.4); zT.add(pot);
  const kfire = makeFire(0.8); kfire.root.position.set(3.2, 0, -1.4); zT.add(kfire.root);
  const steam = makeMotes({ n: 50, w: 1.4, h: 3, d: 1.4, hex: 0xffffff, size: 0.35, rise: 0.6, sway: 0.3 });
  steam.root.position.set(3.2, 1.4, -1.4); zT.add(steam.root);

  // ---- the cast ----
  const ganesha = makeGanesha({ skin: 0xf2a77a, lower: C.vermilion, hem: C.gold, band: C.gold, sashAcross: C.turmeric, scale: 1.1 });
  ganesha.crownSlot.add(makeCrown(0.95));
  const kubera = makeDoll({ skin: 0xf2c48a, lower: 0x2f7a5a, upper: 0xf6e2b0, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", face: "joy", scale: 1.15 });
  kubera.crownSlot.add(makeCrown(1.05));
  const kb = ball(1, lacquer(0xf6e2b0), 0, 1.13, 0.22); kb.scale.set(0.52, 0.44, 0.46); kb.userData.part = "belly"; kubera.squash.add(kb);
  for (const [r, y] of [[0.4, 1.42], [0.45, 1.33]]) { const nk = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 24), GOLDM); nk.rotation.x = Math.PI / 2 + 0.3; nk.position.set(0, y, 0.08); kubera.squash.add(nk); }
  const purse = new THREE.Group(); const pb = ball(1, lacquer(0x8a1a2a), 0, -0.12, 0); pb.scale.set(0.17, 0.2, 0.15); purse.add(pb, cyl(0.06, 0.09, 0.08, GOLDM, 0, 0.06, 0, 12));
  purse.position.set(0, -0.72, 0.08); kubera.armL.add(purse);
  const kBowl = makeRiceBowl(); kBowl.position.set(0, -0.72, 0.14); kubera.armR.add(kBowl);
  const shiva = makeDoll({ skin: 0x9fb8e0, lower: 0xc98a3a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a3035, hair: 0x4a3a32, bun: true, tilak: "line", face: "calm", scale: 1.3 });
  const moonS = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16, Math.PI), lacquer(0xf4f1e4)); moonS.position.set(0.12, 0.55, 0.12); moonS.rotation.z = -0.6; shiva.head.add(moonS);
  const snake = new THREE.Group();
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 8, 26), lacquer(0x3a8a4a)); coil.rotation.x = Math.PI / 2 + 0.2; snake.add(coil);
  const hood = ball(1, lacquer(0x3a8a4a), 0.3, 0.14, 0.22); hood.scale.set(0.1, 0.13, 0.06); snake.add(hood);
  snake.position.set(0, 1.6, 0.03); shiva.squash.add(snake);
  const tri = makeTrident(2.4); tri.position.set(0, -0.66, 0.06); shiva.armL.add(tri);
  const sBowl = makeRiceBowl(); sBowl.position.set(0, -0.72, 0.14); shiva.armR.add(sBowl);
  const parvati = makeDoll({ skin: 0xf1c08a, female: true, lower: 0x2f8a5a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", face: "joy", scale: 1.1 });
  parvati.crownSlot.add(makeCrown(0.8));
  const actors = [ganesha, kubera, shiva, parvati];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const HALL = { ...LOOKS.gold, top: 0x6a3a1a, mid: 0xc88a4a, bot: 0x8a5a3a, fog: [0x8a5a3a, 24, 90], key: [0xffe0b0, 2.5], hemi: [0xffe0c0, 0x6a4030, 0.95], sun: [0xffffff, 0, [0, 0.4, -0.9], 1], ground: 0x8a5a3a };
  const SUNSET = { ...LOOKS.dusk, top: 0x3a3a7a, mid: 0xffb060, bot: 0xf09050, ground: 0xc9a060, key: [0xffd0a0, 2.5], sun: [0xffa040, 1, [-0.35, 0.15, -0.92], 1.3] };
  const SNOW = { ...LOOKS.day, top: 0x4a7ad0, mid: 0xdfeaf7, bot: 0xf4f8fc, fog: [0xdfeaf7, 40, 300], ground: 0xe8eef6, sun: [0xfffbe8, 1, [0.35, 0.5, -0.8], 0.7] };
  const KITCHEN = { ...HALL, mid: 0xb07a4a, key: [0xffd0a0, 2.4] };

  const eatAll = (t, t0, t1) => platters.forEach((p, i) => p.set(1 - ramp(t, t0 + (i / 5) * (t1 - t0), t0 + ((i + 0.9) / 5) * (t1 - t0))));
  function atTable(t, mood = "joy") {
    show(ganesha); reset(ganesha); place(ganesha, 0, -0.6, 0); express(ganesha, mood, 1); fanEars(ganesha, 0.35);
    arms(ganesha, 0.35, 0.1, 0.9 + 0.1 * Math.sin(t * 2), 0.15); // his right hand raised in blessing
    hallLamps.forEach((l, i) => l.set(1, t, i));
  }
  function parents(t) {
    show(shiva, parvati);
    reset(shiva); place(shiva, -0.75, -1.6, 0.15, SY); express(shiva, "calm", 1); arms(shiva, 0.25, 0.05, 0.35, 0.1);
    reset(parvati); place(parvati, 0.75, -1.6, -0.15, SY); express(parvati, "joy", 1); arms(parvati, 0.2, 0.05, 0.25, 0.05);
    kLamps.forEach((l, i) => l.set(1, t, i));
  }

  const shots = [
    // 0 the hook: Ganesha at Kubera's long table, the platters emptying one after another in small sparkles; Kubera watches
    { t: 0, z: 0, look: HALL, cam: [[0.1, 3.3, 9.8], [0.0, 3.1, 8.9]], at: [[-0.35, 2.3, -0.2], [-0.35, 2.3, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        atTable(t); eatAll(t, at(0, 0.15), at(0, 0.7)); motesH.tick(t, 0.6);
        show(kubera); reset(kubera); place(kubera, -1.85, -0.55, 1.0); express(kubera, "grief", 0.6 * ramp(t, at(0, 0.3), at(0, 0.6))); arms(kubera, 0.3, 0.1, 0.2, 0.1); gaze(kubera, 0, 1.2, 1.0, 1);
        tableBowl.visible = true; tableBowl.position.set(0.9, TY, TZ + 0.3); tableBowl.scale.setScalar(ramp(t, at(0, 0.72), at(0, 0.9), E.out2));
      } },
    // 1 Kubera, god of wealth: on his terrace at sunset before the gold towers of his city, a heap of coins at his feet
    { t: B[1][0] - 0.4, z: 1, look: SUNSET, cam: [[1.6, 2.6, 8.6], [1.2, 2.5, 7.8]], at: [[0.2, 2.6, -2.0], [0.2, 2.6, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        show(kubera); reset(kubera); place(kubera, -0.3, 0.2, 0.35, 0.3); express(kubera, "joy", 1);
        arms(kubera, 0.3, 0.1, 0.3 + 0.9 * ramp(t, at(1, 0.4), at(1, 0.65), E.antic), 0.5 * ramp(t, at(1, 0.4), at(1, 0.65)));
        kubera.tilt.rotation.x = -0.06; gaze(kubera, -6, 6, -16, ramp(t, at(1, 0.4), at(1, 0.7)));
      } },
    // 2 he invites Shiva to a grand feast: on Kailasa, Kubera before the dais, his hand held out
    { t: B[2][0] - 0.4, z: 2, look: SNOW, cam: [[1.0, 3.5, 12.4], [0.9, 3.4, 11.4]], at: [[0.6, 2.3, -0.8], [0.6, 2.3, -0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t); gaze(shiva, 2.3, 2.4, -0.1, 1); gaze(parvati, 2.3, 2.4, -0.1, 1);
        show(kubera); reset(kubera); place(kubera, 2.3, -0.1, -1.15); express(kubera, "joy", 1);
        arms(kubera, 0.3, 0.1, 0.3 + 0.9 * ramp(t, B[2][0], B[2][0] + 0.9, E.antic), 0.15); gaze(kubera, -0.75, 2.6, -1.6, 0.6);
      } },
    // 3 Shiva smiled and sent Ganesha: Shiva's hand raised, Ganesha steps forward beside Kubera
    { t: B[3][0] - 0.4, z: 2, look: SNOW, cam: [[0.3, 3.6, 13.4], [0.2, 3.5, 12.6]], at: [[0.3, 2.3, -0.3], [0.3, 2.3, -0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t); express(shiva, "joy", ramp(t, B[3][0], B[3][0] + 0.8)); arms(shiva, 0.25, 0.05, 0.35 + 0.8 * ramp(t, B[3][0] + 0.3, B[3][0] + 1.1, E.antic), 0.25);
        gaze(shiva, -1.3, 2.0, 1.2, 1); gaze(parvati, 2.0, 2.4, -0.2, 0.8);
        show(kubera); reset(kubera); place(kubera, 2.0, -0.2, -1.2); express(kubera, "joy", 1); arms(kubera, 0.3, 0.1, 0.2, 0.1); gaze(kubera, -1.3, 2.4, 1.2, 0.7);
        const w = ramp(t, at(3, 0.4), at(3, 0.9), E.out2);
        show(ganesha); reset(ganesha); place(ganesha, lerp(-3.2, -1.3, w), lerp(1.8, 1.2, w), lerp(Math.PI / 2, 0.35, w)); if (w < 1) stride(ganesha, t * 5, 1 - w, 0.03); express(ganesha, "joy", 1); fanEars(ganesha, 0.5);
      } },
    // 4 dish after dish vanished: at the table, close; the platters empty fast, sparkles rising
    { t: B[4][0] - 0.4, z: 0, look: HALL, cam: [[-0.6, 3.0, 7.4], [-0.4, 2.9, 6.6]], at: [[0, 2.0, 0.0], [0, 2.0, 0.0]], fov: 36, ease: E.out2,
      act: (t) => { atTable(t); eatAll(t, at(4, 0.3), at(4, 0.95)); motesH.tick(t, 1); } },
    // 5a the kitchens emptied: Kubera among shelves whose platters go bare; the great pot stops steaming
    { t: B[5][0] - 0.4, z: 3, look: KITCHEN, cam: [[0.8, 3.0, 9.4], [0.6, 2.9, 8.6]], at: [[0, 2.0, -2.0], [0, 2.0, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        kfire.tick(t); steam.tick(t, 1 - ramp(t, at(5, 0.2), at(5, 0.6)));
        shelves.forEach((p, i) => p.set(1 - ramp(t, B[5][0] + 0.05 * i, B[5][0] + 0.05 * i + 0.4)));
        show(kubera); reset(kubera); place(kubera, -0.6, 0.6, 0.2); express(kubera, "grief", 0.6); arms(kubera, 0.4, 0.2, 0.4, 0.2);
        gaze(kubera, lerp(-3, 3, ramp(t, B[5][0], at(5, 0.6))), 2.0, -3.5, 1);
      } },
    // 5b still hungry: Ganesha, close, his hand held out, smiling
    { t: at(5, 0.62), z: 0, look: HALL, cam: [[0.3, 3.0, 6.6], [0.2, 2.95, 6.0]], at: [[0, 2.4, -0.6], [0, 2.4, -0.6]], fov: 36, ease: E.out2,
      act: (t) => { atTable(t); platters.forEach((p) => p.set(0)); arms(ganesha, 0.35, 0.1, 0.6 + 0.6 * ramp(t, at(5, 0.65), at(5, 0.85), E.antic), 0.1); fanEars(ganesha, 0.7); } },
    // 6 Kubera hurried to Kailasa and bowed before Shiva
    { t: B[6][0] - 0.4, z: 2, look: SNOW, cam: [[1.0, 3.4, 12.0], [0.9, 3.3, 11.2]], at: [[0.7, 2.2, -0.8], [0.7, 2.2, -0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t); gaze(shiva, 2.2, 1.8, -0.2, 1); gaze(parvati, 2.2, 1.8, -0.2, 0.8);
        const w = ramp(t, B[6][0] - 0.4, at(6, 0.45), E.out2), b = ramp(t, at(6, 0.45), at(6, 0.8), E.antic);
        show(kubera); reset(kubera); place(kubera, lerp(4.6, 2.2, w), lerp(1.4, -0.2, w), lerp(-0.9, -1.2, w)); if (w < 1) stride(kubera, t * 7, 1 - w, 0.08);
        express(kubera, "grief", 0.6); pray(kubera, b); bow(kubera, 0.4 * b);
      } },
    // 7 a handful of roasted rice: Shiva, close, holds out a small clay bowl; offer it with love
    { t: B[7][0] - 0.4, z: 2, look: SNOW, cam: [[-0.6, 3.1, 6.4], [-0.7, 3.05, 5.8]], at: [[-1.0, 2.55, -1.2], [-1.0, 2.55, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        parents(t); express(shiva, "joy", 1);
        const k = ramp(t, B[7][0], B[7][0] + 0.9, E.antic), fwd = 0.35 + 0.75 * k;
        arms(shiva, 0.25, 0.05, fwd, 0.1); sBowl.visible = true; sBowl.rotation.x = fwd; sBowl.userData.glow.material.opacity = 0.35 * k;
        gaze(shiva, 0.6, 1.8, 2.0, 1);
      } },
    // 8 Kubera offered it humbly: the bare table; he holds out the bowl, Ganesha takes it, petals fall
    { t: B[8][0] - 0.4, z: 0, look: HALL, cam: [[0.4, 3.2, 9.4], [0.3, 3.1, 8.6]], at: [[-0.8, 2.2, -0.4], [-0.8, 2.2, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        atTable(t); platters.forEach((p) => p.set(0)); petals.tick(t, ramp(t, at(8, 0.5), at(8, 0.8)));
        const give = ramp(t, B[8][0], at(8, 0.4), E.antic);
        show(kubera); reset(kubera); place(kubera, -2.0, -0.45, 1.25); express(kubera, "calm", 1); bow(kubera, 0.25 * give);
        const fwd = 0.3 + 0.95 * give; arms(kubera, fwd, 0.05, fwd, 0.05);
        const onTable = t > at(8, 0.45);
        kBowl.visible = !onTable; kBowl.rotation.x = fwd; kBowl.userData.glow.material.opacity = 0.35;
        if (onTable) { tableBowl.visible = true; tableBowl.position.set(-0.3, TY, TZ - 0.1); tableBowl.scale.setScalar(1); }
        purse.visible = false; gaze(kubera, 0, 2.6, -0.6, 0.5);
        express(ganesha, "joy", 1); setEyes(ganesha, lerp(1, 0.35, ramp(t, at(8, 0.6), at(8, 0.8)))); fanEars(ganesha, 0.6);
      } },
    // 9 a grand feast or a simple meal: Ganesha between a heaped gold platter and the small bowl; Kubera with joined hands
    { t: B[9][0] - 0.5, z: 0, look: HALL, cam: [[0.0, 3.2, 9.4], [0.0, 3.35, 10.6]], at: [[-0.3, 2.2, 0.0], [-0.3, 2.25, 0.0]], fov: 36, ease: E.io,
      act: (t) => {
        atTable(t); platters.forEach((p, i) => p.set(i === 1 ? 1 : 0)); petals.tick(t, 0.5);
        tableBowl.visible = true; tableBowl.position.set(1.0, TY, TZ + 0.1); tableBowl.scale.setScalar(1.3);
        show(kubera); reset(kubera); place(kubera, -1.85, -0.55, 0.9); express(kubera, "joy", 1); pray(kubera, 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) setEyes(d, 1);
    kubera.tilt.rotation.set(0, 0, 0); purse.visible = true;
    platters.forEach((p) => p.set(1)); shelves.forEach((p) => p.set(1));
    tableBowl.visible = false; tableBowl.scale.setScalar(1); tableBowl.position.set(0, 0, 0);
    kBowl.visible = false; sBowl.visible = false; kBowl.rotation.x = 0; sBowl.rotation.x = 0;
    hallLamps.forEach((l, i) => l.set(0, t, i)); kLamps.forEach((l, i) => l.set(0, t, i));
    motesH.tick(t, 0); petals.tick(t, 0); steam.tick(t, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Ganesha", ganesha], ["Kubera", kubera], ["Shiva", shiva], ["Parvati", parvati]] };
}
