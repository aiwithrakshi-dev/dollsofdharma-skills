// Day 12, Ramayana: The weapons that bowed to Rama (Valmiki, Bala Kanda, sargas 27 and 28).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The weapons come before Rama "in astral bodies": the engine does not build them as dolls. Each is a column of soft
// light with a head of light and its emblem held before it (a discus, the thunderbolt, the trident, a mace, a noose, the
// Brahma weapon as a shining arrow), and each bows by leaning its whole column. Every floating emblem and column is
// marked for the PHYSICS check (userData.floats) and kept well clear of the dolls.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow, makeVajra, makeTrident, makeMace } from "./dolls.js";
import { LOOKS, makeStage, makeGlow, makeTree, makeHut, makeFire, makeRiver, makeMotes, makeChakra, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day012-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zN = st.zone(); // 0 the Tataka forest at night, after the battle: a fire
  const zS = st.zone(); // 1 the stream at dawn: the sage purifies himself, Rama faces the east
  const zW = st.zone(); // 2 the clearing of the weapons
  const zP = st.zone(); // 3 the path on, towards a hermitage under the hills
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the night forest: twisted dark trees round a small fire ----
  zN.add(box(70, 0.05, 70, paint(0x3a3226), 0, 0.02, -8));
  for (const [x, z, h, l] of [[-4.2, -4, 7, 0.2], [4.4, -6, 8, -0.15], [-7, -12, 9, 0.1], [7, -2.5, 6.5, -0.25], [0.5, -14, 10, 0]]) { const tr = makeTree(h, 0x1e3a2a, l); tr.position.set(x, 0, z); zN.add(tr); }
  const fire = makeFire(0.8); fire.root.position.set(2.7, 0, 1.3); zN.add(fire.root);
  const fireLight = new THREE.PointLight(0xffa050, 3.5, 16, 1.5); fireLight.position.set(2.2, 1.4, 1.2); zN.add(fireLight);
  const embers = makeMotes({ n: 50, w: 1.4, h: 3.5, d: 1.4, hex: 0xffb060, size: 0.08, rise: 0.8, sway: 0.2 }); embers.root.position.set(2.7, 0.6, 1.3); zN.add(embers.root);

  // ---- the stream at dawn ----
  zS.add(box(70, 0.05, 70, paint(0x7a8a48), 0, 0.02, -8));
  const stream = makeRiver(3.2, 60, 0x3f8fc0, 0xaee0f4); stream.mesh.rotation.z = Math.PI / 2; stream.mesh.position.set(0, 0.05, -1.6); zS.add(stream.mesh);
  for (const [x, z, r] of [[-2.4, -0.2, 0.35], [1.9, -0.1, 0.28], [3.2, -3.2, 0.4], [-3.6, -3.0, 0.3]]) { const rk = ball(r, paint(0x8a8478), x, r * 0.5, z); rk.scale.set(r * 1.4, r * 0.7, r); zS.add(rk); }
  for (const [x, z, h] of [[-5.5, -7, 8], [5.8, -8, 9], [-8, 0.5, 7], [8.5, -1, 7.5]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zS.add(tr); }
  const drops = makeMotes({ n: 30, w: 0.5, h: 1.1, d: 0.5, hex: 0xd8f0ff, size: 0.06, rise: 0, fall: 1.4, sway: 0.03 }); zS.add(drops.root);

  // ---- the clearing of the weapons: a ring of tall trees far off, the first sun ----
  zW.add(box(80, 0.05, 80, paint(0x8a9a52), 0, 0.02, -8));
  for (let k = 0; k < 9; k++) { const a = -0.9 + k * 0.23, r = 16 + 4 * hash(k, 2); const tr = makeTree(8 + 3 * hash(k, 4), k % 2 ? 0x2c8a4c : 0x2f9e58); tr.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r - 2); zW.add(tr); }
  for (const [x, z] of [[-9, 4], [9.5, 3]]) { const tr = makeTree(7, 0x2c8a4c); tr.position.set(x, 0, z); zW.add(tr); }
  const holyMotes = makeMotes({ n: 90, w: 9, h: 5, d: 7, hex: 0xffe2a0, size: 0.1, rise: 0.3, sway: 0.3 }); holyMotes.root.position.set(0.6, 0.2, -1.5); zW.add(holyMotes.root);

  // ---- the path on: hills, a hermitage among trees ----
  zP.add(box(90, 0.05, 90, paint(0x8a9a52), 0, 0.02, -10));
  const path = box(2.2, 0.03, 60, paint(0xc8a878), 0, 0.05, -14); zP.add(path);
  for (const [x, z, s, hex] of [[-14, -46, 14, 0x5a7a9a], [8, -52, 18, 0x6a86a6], [26, -44, 12, 0x5a7a9a]]) { const hill = new THREE.Mesh(new THREE.ConeGeometry(s, s * 0.7, 6), paint(hex)); hill.position.set(x, s * 0.35, z); zP.add(hill); }
  const hut = makeHut(1.2); hut.position.set(-3.2, 0, -20); zP.add(hut);
  const hut2 = makeHut(1.0); hut2.position.set(2.6, 0, -23); hut2.rotation.y = -0.5; zP.add(hut2);
  for (const [x, z, h] of [[-6, -16, 8], [5.5, -18, 9], [-4.5, -6, 7], [4.6, -4, 7.5], [0.5, -27, 9]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zP.add(tr); }

  // ---- the weapons in bodies of light ----
  const beings = [];
  function addBeing(emblem, hex, x, z, ey = 1.75) {
    const root = new THREE.Group(); root.position.set(x, 0, z); zW.add(root);
    const bodyMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const col = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.7, 6, 16), bodyMat); col.position.y = 1.35; col.userData.floats = "a weapon's body of light";
    const headMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), headMat); hd.position.y = 2.75; hd.userData.floats = "a weapon's head of light";
    const g1 = makeGlow(hex, 2.6); g1.position.y = 1.5; g1.material.opacity = 0.25;
    const g2 = makeGlow(0xfff4d8, 1.4); g2.position.y = 2.75; g2.material.opacity = 0.35;
    const em = new THREE.Group(); em.position.set(0, ey, 0.5); em.add(emblem);
    emblem.traverse((m) => { if (m.isMesh) m.userData.floats = "a weapon's emblem"; });
    root.add(col, hd, g1, g2, em);
    const b = { root, col, hd, g1, g2, em, bodyMat, headMat, hex };
    beings.push(b);
    return b;
  }
  const discD = makeChakra(0.36, { flame: 0xffe9a0 });
  const discK = makeChakra(0.36, { hex: 0xb8603a, flame: 0xff8a5a });
  const discV = makeChakra(0.36, { flame: 0xa8c8ff });
  const vajra = makeVajra(0.75).root;
  const tri = makeTrident(1.5); tri.position.y = -0.6;
  const mace = makeMace(1.0); mace.position.y = -0.4;
  const noose = new THREE.Group();
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32), metal(0xd8b060, 0.35)); noose.add(loop, cyl(0.035, 0.035, 0.5, metal(0xd8b060, 0.35), 0, -0.52, 0, 8));
  const brahma = makeArrow(); brahma.scale.setScalar(1.3); brahma.rotation.x = -Math.PI / 2; brahma.position.y = -0.3;
  const BW = [
    [discD.root, 0xffd27a, 0.2, 1.2], [vajra, 0x8ab8ff, 1.0, 0.5], [discK.root, 0xff7a4a, 1.6, -0.6], [tri, 0xa8b8ff, 1.9, -2.0, 1.85],
    [discV.root, 0x7aa8ff, 0.0, -3.6], [mace, 0xffc060, 1.2, -3.2], [noose, 0x6ac8ff, -0.9, -4.6], [brahma, 0xffe08a, 2.4, -3.8],
  ];
  BW.forEach(([e, hex, x, z, ey]) => addBeing(e, hex, x, z, ey));
  const discs = [discD, discK, discV];
  // the withdrawal weapons of sarga 28: lights like fire, smoke, sun and moon
  const returns = [0xff8a3a, 0xb8b0a8, 0xffe070, 0xe8f0ff, 0xff8a3a, 0xffe070, 0xe8f0ff, 0xb8b0a8].map((hex) => { const g = makeGlow(hex, 1.1); zW.add(g); return g; });
  const gift = makeGlow(0xffe9b0, 0.8); st.scene.add(gift);

  // ---- the cast ----
  const DARK = 0x5f86c8, FAIR = 0xf1c08a;
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const staff = cyl(0.04, 0.045, 3.0, lacquer(C.wood), 0, -0.6, 0.08, 8); visva.armL.add(staff);
  const prince = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.85)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const rama = prince(DARK, C.turmeric), laks = prince(FAIR, C.vermilion);
  const actors = [visva, rama, laks];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a3226, key: [0xffb080, 1.8], hemi: [0x8a90c0, 0x1a1418, 0.8], stars: 0.8 };
  const DAWN = { ...LOOKS.dawn, top: 0x6aa0e0, mid: 0xffd8a0, ground: 0x7a8a48, sun: [0xfff0c0, 1, [0.92, 0.18, -0.35], 1.2] };
  const HOLY = { ...LOOKS.dawn, top: 0x4a6ab8, mid: 0xffe2b0, bot: 0xf4c890, ground: 0x8a9a52, key: [0xfff0d8, 2.4], hemi: [0xfff0dc, 0x6a6040, 0.85], sun: [0xfff3cf, 1, [0.9, 0.2, -0.4], 1.1] };
  const RADIANT = { ...LOOKS.dawn, top: 0x0e1640, mid: 0x3a3a7a, bot: 0xb8704a, fog: [0x3a3060, 26, 160], ground: 0x4a5a34, key: [0xffd8b0, 1.9], hemi: [0xa0a8e0, 0x2a2420, 0.75], sun: [0xffd090, 0.9, [0.9, 0.08, -0.4], 1.0], stars: 0.35 };
  const HOLY2 = { ...RADIANT, top: 0x1a2a6a, mid: 0x6a5a9a, bot: 0xe8a060, key: [0xffe0c0, 2.1], stars: 0.15 };
  const MORNING = { ...LOOKS.day, top: 0x4a8ad0, mid: 0xdcecf4, ground: 0x8a9a52 };

  // the beings: k 0..1 how much they have formed, bowU how far they bow, toward (x, z), em how bright the emblems
  function beingsAt(t, k, bowU, tx, tz, emOnly = false, lift = 0) {
    beings.forEach((b, i) => {
      const ki = clamp(k * 1.6 - (i / beings.length) * 0.6);
      b.root.visible = ki > 0.001;
      b.root.rotation.set(0, Math.atan2(tx - b.root.position.x, tz - b.root.position.z), 0);
      b.root.rotation.order = "YXZ";
      b.root.rotation.x = 0.36 * bowU * clamp(bowU * 1.4 - i * 0.04);
      b.root.position.y = lift * (1.5 + 0.6 * hash(i, 9)) + 0.06 * Math.sin(t * 1.3 + i);
      const body = emOnly ? 0 : ki;
      b.bodyMat.opacity = 0.09 * body; b.headMat.opacity = 0.22 * body;
      b.col.visible = b.hd.visible = body > 0.01;
      b.g1.material.opacity = 0.25 * body * (0.85 + 0.15 * Math.sin(t * 2 + i)); b.g2.material.opacity = 0.35 * body;
      b.em.scale.setScalar(Math.max(0.001, ki));
      b.em.rotation.y = emOnly ? t * 0.6 + i : 0;
    });
    discs.forEach((d, i) => d.spin(t, 1.2 + 0.3 * i));
  }
  const ramaAt = (x, z, yaw) => { show(rama); reset(rama); place(rama, x, z, yaw); express(rama, "calm", 1); };

  const shots = [
    // 0 the hook: low and wide, the bodies of light bow towards blue-skinned Rama in the first sun
    { t: 0, z: 2, look: RADIANT, dof: 0.35, cam: [[-1.5, 0.95, 10.4], [-1.3, 1.05, 9.6]], at: [[-0.1, 2.3, -1.4], [-0.1, 2.3, -1.4]], fov: 40, ease: E.out2,
      act: (t) => {
        holyMotes.tick(t, 1);
        beingsAt(t, 1, ramp(t, 0.6, B[0][1], E.io), -1.3, -0.6);
        ramaAt(-1.3, -0.6, 1.05); pray(rama, 0.15); gaze(rama, 1.2, 1.9, -1.0, 0.7);
      } },
    // 1 Vishvamitra pleased: night after the battle, by the fire; he raises his hand over the princes
    { t: B[1][0] - 0.4, z: 0, look: NIGHT, cam: [[0.6, 2.9, 10.2], [0.4, 2.8, 9.4]], at: [[0, 1.95, -0.6], [0, 1.95, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.tick(t); embers.tick(t, 1); fireLight.intensity = 3.2 + 0.4 * Math.sin(t * 7);
        show(visva, rama, laks);
        reset(visva); place(visva, -1.3, -1.0, 0.55); express(visva, "joy", 1); arms(visva, 0.3, 0.05, 0.5 + 0.7 * ramp(t, B[1][0], B[1][0] + 1.0, E.antic), 0.3); gaze(visva, 0.6, 1.9, -0.4, 1);
        reset(rama); place(rama, 0.55, -0.4, -0.5); express(rama, "calm", 1); pray(rama, ramp(t, B[1][0] + 0.2, B[1][0] + 1.0, E.antic)); bow(rama, 0.2 * ramp(t, B[1][0] + 0.5, B[1][0] + 1.3));
        reset(laks); place(laks, 1.95, -1.3, -0.6); express(laks, "joy", 1); arms(laks, 0.25, 0.1, 0.2, 0.1); gaze(laks, -1.3, 2.4, -1.0, 0.8);
      } },
    // 2a dawn at the stream: the sage cups water and pours it; drops fall from his hands
    { t: B[2][0] - 0.4, z: 1, look: DAWN, cam: [[-2.6, 2.4, 6.8], [-2.2, 2.35, 6.2]], at: [[-0.6, 1.7, -0.6], [-0.6, 1.7, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        stream.tick(t);
        show(visva); reset(visva); place(visva, -0.6, -0.5, 0.25); express(visva, "calm", 1); setEyes(visva, 0.25);
        const c = 0.85 + 0.25 * Math.sin(t * 1.6); arms(visva, c, -0.12, c, -0.12); bow(visva, 0.12);
        drops.root.visible = true; drops.root.position.set(-0.45, 0.35, 0.15); drops.tick(t, 1);
      } },
    // 2b and Rama faced the east: in profile against the low sun, palms joined
    { t: at(2, 0.55), z: 1, look: DAWN, keyDir: [0.9, 0.3, -0.3], cam: [[-1.2, 2.2, 7.2], [-1.0, 2.15, 6.6]], at: [[0.4, 1.75, -0.4], [0.4, 1.75, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        stream.tick(t);
        ramaAt(0.3, 0.2, 1.45); pray(rama, ramp(t, at(2, 0.55), at(2, 0.8), E.antic)); gaze(rama, 8, 2.6, -2, 0.5);
      } },
    // 3 the celestial weapons: the sage raises his hand and the emblems appear one by one in the air before him
    { t: B[3][0] - 0.4, z: 2, look: HOLY2, dof: 0.35, cam: [[-3.8, 2.6, 9.8], [-3.2, 2.7, 9.0]], at: [[0.6, 2.2, -1.6], [0.8, 2.3, -1.8]], fov: 38, ease: E.io,
      act: (t) => {
        holyMotes.tick(t, 0.6);
        beingsAt(t, ramp(t, B[3][0], B[3][1], E.lin), 0, -2.1, 1.6, true);
        show(visva, rama);
        reset(visva); place(visva, -2.6, 1.9, 0.9); express(visva, "calm", 1); arms(visva, 0.3, 0.05, 1.0 + 0.2 * ramp(t, B[3][0], B[3][0] + 0.8, E.antic), 0.55); gaze(visva, 1.2, 2.2, -1.4, 0.8);
        ramaAt(-1.3, -0.6, 1.05); pray(rama, 0.6); gaze(rama, 1.2, 2.0, -1.4, 0.7);
      } },
    // 4 radiant, in bodies of light: the columns form round the emblems and stand before him
    { t: B[4][0] - 0.4, z: 2, look: RADIANT, dof: 0.35, cam: [[1.4, 2.2, 10.6], [0.8, 2.1, 9.8]], at: [[0.4, 2.0, -1.4], [0.3, 2.0, -1.3]], fov: 38, ease: E.out2,
      act: (t) => {
        holyMotes.tick(t, 1);
        beingsAt(t, ramp(t, B[4][0] - 0.3, at(4, 0.8)), 0, -1.3, -0.6);
        ramaAt(-1.3, -0.6, 1.05); express(rama, "wonder", 0.7 * win(t, B[4][0], B[4][1] + 0.4, 0.4)); gaze(rama, 1.4, 2.2, -1.2, 0.8);
      } },
    // 5 with joined palms: close on Rama as the lights bow before him, his own palms joined in answer
    { t: B[5][0] - 0.4, z: 2, look: RADIANT, dof: 0.35, cam: [[0.5, 2.2, 8.2], [0.3, 2.15, 7.5]], at: [[-0.3, 2.0, -1.0], [-0.3, 2.0, -1.0]], fov: 38, ease: E.out2,
      act: (t) => {
        holyMotes.tick(t, 1);
        beingsAt(t, 1, ramp(t, B[5][0], at(5, 0.7), E.antic), -1.3, -0.6);
        ramaAt(-1.3, -0.6, 1.05); pray(rama, ramp(t, at(5, 0.4), at(5, 0.8), E.antic)); gaze(rama, 1.0, 1.8, -0.9, 0.8);
      } },
    // 6 Rama touches them: he steps forward and reaches out to the nearest discus; it glows brighter
    { t: B[6][0] - 0.4, z: 2, look: RADIANT, dof: 0.35, cam: [[-1.1, 2.4, 7.6], [-1.0, 2.35, 7.0]], at: [[-0.6, 1.9, -0.2], [-0.6, 1.9, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        holyMotes.tick(t, 1);
        beingsAt(t, 1, 0.5, -1.3, -0.6);
        const reach = ramp(t, B[6][0], at(6, 0.45), E.antic);
        ramaAt(-1.3, -0.6, 1.05); express(rama, "joy", 1); arms(rama, 0.25, 0.05, 0.3 + 0.95 * reach, 0.25); gaze(rama, 0.4, 1.8, 1.2, 1);
        beings[0].g1.material.opacity = 0.25 + 0.3 * reach;
      } },
    // 7 how to call them back: the lights of the withdrawal (fire, smoke, sun, moon) wheel round and rise away
    { t: B[7][0] - 0.4, z: 2, look: HOLY2, dof: 0.35, cam: [[-1.2, 2.0, 11.6], [-1.4, 2.3, 12.4]], at: [[0.4, 3.0, -1.6], [0.4, 3.6, -1.6]], fov: 40, ease: E.io,
      act: (t) => {
        holyMotes.tick(t, 0.6);
        const up = ramp(t, at(7, 0.35), B[7][1] + 0.3, E.in2);
        beingsAt(t, 1 - up * 0.6, 0.3, -1.3, -0.6, false, up * 6);
        returns.forEach((g, i) => {
          const a = t * 0.9 + (i / returns.length) * Math.PI * 2, r = 2.4 + 0.3 * Math.sin(i);
          g.visible = true; g.position.set(0.6 + Math.cos(a) * r, 2.8 + 0.4 * Math.sin(a * 2) + up * 5, -1.6 + Math.sin(a) * r * 0.6);
          g.material.opacity = 0.4 * ramp(t, B[7][0] - 0.2, B[7][0] + 0.6) * (1 - up);
        });
        show(visva, rama);
        reset(visva); place(visva, -2.6, 1.6, 0.8); express(visva, "joy", 1); arms(visva, 0.3, 0.05, 0.6, 0.3); gaze(visva, -1.3, 2.4, -0.6, 0.7);
        ramaAt(-1.3, -0.6, 0.5); gaze(rama, 0.6, 4.5, -1.6, 0.8);
      } },
    // 8 power, and the wisdom to withdraw it: Rama alone in the sun, the bow at his side, a small light at his brow
    { t: B[8][0] - 0.4, z: 2, look: HOLY2, cam: [[0.3, 2.3, 6.4], [0.2, 2.25, 5.6]], at: [[-1.2, 1.95, -0.6], [-1.2, 1.95, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        holyMotes.tick(t, 0.8);
        ramaAt(-1.3, -0.6, 0.35); express(rama, "calm", 1); arms(rama, 0.15, 0.05, 0.2, 0.05);
        gift.visible = true; gift.position.set(-1.15, 3.55, 0.2); gift.material.opacity = 0.32 * ramp(t, B[8][0], at(8, 0.6));
      } },
    // 9 which would you choose: the three walk on towards the hermitage under the hills, morning light
    { t: B[9][0] - 0.5, z: 3, look: MORNING, cam: [[0.4, 3.0, 9.0], [0.4, 3.4, 11.0]], at: [[0, 1.8, -2.0], [0, 1.9, -4.0]], fov: 38, ease: E.io,
      act: (t) => {
        const w = ramp(t, B[9][0] - 0.5, DURATION, E.lin);
        show(visva, rama, laks);
        reset(visva); place(visva, 0.0, lerp(-0.2, -3.2, w), Math.PI); stride(visva, t * 4.5, 1, 0.04);
        reset(rama); place(rama, -0.9, lerp(1.0, -2.0, w), Math.PI); stride(rama, t * 4.5 + 1.5, 1, 0.05);
        reset(laks); place(laks, 1.0, lerp(1.4, -1.6, w), Math.PI); stride(laks, t * 4.5 + 3, 1, 0.05);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    for (const d of [rama, laks]) d.bow.userData.setDraw && d.bow.userData.setDraw(0);
    beings.forEach((b) => { b.root.visible = false; b.root.position.y = 0; b.root.rotation.set(0, 0, 0); b.em.scale.setScalar(1); b.em.rotation.set(0, 0, 0); b.g1.material.opacity = 0.25; });
    returns.forEach((g) => (g.visible = false));
    gift.visible = false; drops.root.visible = false;
    embers.tick(t, 0); holyMotes.tick(t, 0); drops.tick(t, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Rama", rama], ["Lakshmana", laks], ["Vishvamitra", visva]] };
}
