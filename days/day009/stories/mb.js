// Day 9, Mahabharata: The curse on King Pandu (Adi Parva, Sambhava Parva, sections 118 and 119 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The two deer are shown side by side, never the act; the arrows leave the frame and do not land on screen. The sage's
// death is told by a light rising from the grass where he knelt, and Pandu's crown and bow laid on a stone.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeMotes, makeDeer, stepLegs, place, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day009-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zC = st.zone(); // 0 the forest clearing in late-afternoon light
  const zM = st.zone(); // 1 the Himalaya's southern slopes
  const zH = st.zone(); // 2 the hermitage in the forest
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the clearing: a ring of trees, grass, light falling through ----
  zC.add(box(60, 0.05, 60, paint(0x5f7a34), 0, 0.02, -6));
  for (const [x, z, h, hex] of [[-5.5, -7, 8, 0x2c8a4c], [5.2, -8.5, 9, 0x2f9e58], [-8.5, -14, 10, 0x2c8a4c], [8.5, -15, 9, 0x3a7a3a], [-2.5, -19, 11, 0x2f9e58], [3, -22, 10, 0x2c8a4c], [-11, -3, 8, 0x3a7a3a], [11, -4, 8, 0x2c8a4c], [-7, 4, 7, 0x2f9e58], [7.5, 3, 7, 0x3a7a3a]]) {
    const tr = makeTree(h, hex); tr.position.set(x, 0, z); zC.add(tr);
  }
  const blade = lacquer(0x7a9a3a);
  for (let k = 0; k < 90; k++) { const x = -6 + 12 * hash(k, 1), z = -9 + 13 * hash(k, 2); if (Math.abs(x) < 2.2 && z > -5 && z < 7) continue; const b = cyl(0.015, 0.04, 0.35 + 0.35 * hash(k, 3), blade, x, 0.25, z, 4); b.rotation.z = 0.3 * (hash(k, 4) - 0.5); zC.add(b); }
  const shafts = makeMotes({ n: 90, w: 9, h: 6, d: 8, hex: 0xffe2a0, size: 0.1, rise: 0.08, sway: 0.2 });
  shafts.root.position.set(0, 0.2, -3);
  const beams = [];
  for (const [x, z, r] of [[-2.2, -4, 0.22], [1.8, -2.5, 0.18], [3.6, -6, 0.26]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 3, r, 9, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.set(x, 4.2, z); m.rotation.z = -0.35; zC.add(m); beams.push(m); }
  const stag = makeDeer({ antlers: true, seed: 3 });
  const doe = makeDeer({ antlers: false, coat: 0xc48a52, seed: 7 });
  doe.root.scale.setScalar(0.88);
  zC.add(stag.root, doe.root);
  // where the sage and his wife kneel: a mound of tall grass hides where the dolls meet the ground
  const mound = new THREE.Group();
  const mm = ball(1, paint(0x58702e)); mm.scale.set(2.3, 0.55, 1.4); mound.add(mm);
  for (let k = 0; k < 46; k++) { const a = k * 2.4, r = 1.2 + 0.9 * hash(k, 5); const b = cyl(0.015, 0.045, 0.6 + 0.4 * hash(k, 6), blade, Math.cos(a) * r * 1.4, 0.55, Math.sin(a) * r * 0.85 + 0.35, 4); b.rotation.z = 0.35 * (hash(k, 7) - 0.5); mound.add(b); }
  mound.position.set(-0.2, 0, -3.2);
  zC.add(mound);
  const soul = makeGlow(0xfff0c0, 2.4);
  const soulMotes = makeMotes({ n: 50, w: 1.6, h: 5, d: 1.2, hex: 0xfff0c0, size: 0.09, rise: 0.45, sway: 0.15 });
  soulMotes.root.position.set(-0.2, 0.6, -3.2);
  const flash = makeGlow(0xffd9a0, 5);
  zC.add(soul, soulMotes.root, flash);
  // the stone where the crown and the bow are laid down
  const stone = ball(1, paint(0x8a8478), 1.6, 0.2, 0.8); stone.scale.set(0.9, 0.42, 0.65);
  const crownDown = makeCrown(1.0); crownDown.position.set(1.45, 0.5, 0.85); crownDown.rotation.set(0.1, 0.4, 0.05);
  const bowDown = makeBow(1.15); bowDown.position.set(1.9, 0.62, 0.7); bowDown.rotation.set(Math.PI / 2, 0, 0.5);
  zC.add(stone, crownDown, bowDown);
  const arrow = makeArrow();
  arrow.traverse((o) => { if (o.isMesh) o.userData.floats = "the arrow"; });
  st.scene.add(arrow); // used in the clearing and at the hermitage

  // ---- the slopes: snow peaks far off, pines on the near slope ----
  zM.add(box(80, 0.05, 80, paint(0x6f8a48), 0, 0.02, -20));
  const rock = paint(0x7d8aa0), snow = paint(0xf4f6fa);
  for (const [x, z, r, h] of [[-30, -90, 26, 48], [8, -110, 34, 62], [42, -95, 24, 44], [-60, -120, 30, 52], [70, -130, 32, 56]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), rock); m.position.set(x, h / 2 - 2, z); m.rotation.y = hash(x, 1) * 3;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, h * 0.38, 6), snow); c.position.set(x, h - 2 - h * 0.19 + 0.2, z); c.rotation.y = m.rotation.y;
    zM.add(m, c);
  }
  const pine = lacquer(0x2a6a3a);
  for (let k = 0; k < 22; k++) {
    const sx = k % 2 ? 1 : -1, x = sx * (3.5 + 9 * hash(k, 8)), z = 6 - 34 * hash(k, 9), h = 4 + 3 * hash(k, 10);
    const g = new THREE.Group(); g.position.set(x, 0, z);
    g.add(cyl(0.12, 0.18, h * 0.4, lacquer(C.wood), 0, h * 0.2, 0, 8));
    for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.3 - 0.07 * j), h * 0.42, 9), pine); c.position.y = h * (0.42 + 0.2 * j); c.castShadow = true; g.add(c); }
    zM.add(g);
  }

  // ---- the hermitage: a hut, a small fire, trees ----
  zH.add(box(60, 0.05, 60, paint(0x6a7a3a), 0, 0.02, -6));
  const hut = makeHut(1.3); hut.position.set(-3.4, 0, -5.6); zH.add(hut);
  const fire = makeFire(0.8); fire.root.position.set(1.9, 0, -2.6); zH.add(fire.root);
  const flight = new THREE.PointLight(0xffa860, 0, 12, 1.6); flight.position.set(1.9, 1.6, -2.2); zH.add(flight);
  for (const [x, z, h, hex] of [[-8, -11, 9, 0x2c8a4c], [6.5, -10, 8, 0x2f9e58], [1, -16, 10, 0x2c8a4c], [-11, -4, 8, 0x3a7a3a], [10, -5, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zH.add(tr); }
  const sky = makeMotes({ n: 70, w: 7, h: 7, d: 4, hex: 0xfff0c0, size: 0.11, rise: 0, fall: 0.35, sway: 0.2 });
  sky.root.position.set(0, 1.2, -2.5);
  zH.add(sky.root);

  // ---- the cast ----
  const PSKIN = 0xf6e8d4;
  const pandu = makeDoll({ skin: PSKIN, lower: C.indigo, upper: 0xfff6e6, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.15 });
  pandu.crownSlot.add(makeCrown(1));
  const pbow = makeBow(1.15); pbow.position.set(0, -0.62, 0.06); pandu.armL.add(pbow);
  const ascetic = makeDoll({ skin: PSKIN, lower: 0xe9a050, upper: PSKIN, hem: 0xb9814f, band: 0xb9814f, sashAcross: 0xfff6e6, hair: 0x2a1a12, bun: true, tilak: "line", scale: 1.15 });
  const kindama = makeDoll({ skin: 0xc98f5a, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xb8743e, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.1 });
  const wife = makeDoll({ skin: 0xd9a070, female: true, lower: 0xd98a2b, upper: 0xf4e7d3, hem: 0x6e4426, band: 0x6e4426, tilak: "dot", scale: 0.98 });
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const madri = makeDoll({ skin: 0xf3c896, female: true, lower: 0x6a3fb0, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const actors = [pandu, ascetic, kindama, wife, kunti, madri];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const GOLDEN = { ...LOOKS.dusk, top: 0x5a6aa8, mid: 0xffc27a, bot: 0xe9a05a, fog: [0xf0b070, 30, 200], key: [0xffc888, 2.5], hemi: [0xffe0b8, 0x4a4030, 0.8], sun: [0xffb050, 1, [0.3, 0.22, -0.93], 1.0], stars: 0, ground: 0x5f7a34 };
  const CURSE = { ...LOOKS.dusk, top: 0x2a1a4a, mid: 0xc8503a, bot: 0x7a2a2a, fog: [0x8a3a3a, 24, 160], key: [0xff9a70, 2.0], hemi: [0xd08070, 0x2a1820, 0.6], sun: [0xff6a3a, 0.9, [0.3, 0.12, -0.95], 1.1], stars: 0.15, ground: 0x4a5a2a };
  const GRIEF = { ...LOOKS.night, top: 0x101a4a, mid: 0x3a4a8a, ground: 0x3a4a3a };
  const SLOPE = { ...LOOKS.day, top: 0x3a86d6, mid: 0xd6ecfa, ground: 0x6f8a48 };
  const DAWN = { ...LOOKS.dawn, ground: 0x6a7a3a };
  const EVE = { ...LOOKS.dusk, top: 0x2a2a6a, mid: 0xe08a5a, ground: 0x5a6a3a, sun: [0xff8a3c, 0.8, [-0.2, 0.15, -0.96], 1.0] };

  // the two deer standing together in the clearing, heads close; k lifts both heads in alarm
  function pair(t, k = 0) {
    stag.root.visible = doe.root.visible = true;
    stag.root.position.set(-1.3, 0, -2.9); stag.root.rotation.y = Math.PI / 2 - 0.2; // heads close but never through each other
    doe.root.position.set(1.15, 0, -3.5); doe.root.rotation.y = -Math.PI / 2 + 0.2;
    stag.neck.rotation.x = lerp(0.35 + 0.05 * Math.sin(t * 0.9), -0.1, k);
    doe.neck.rotation.x = lerp(0.45 + 0.05 * Math.sin(t * 1.1 + 1), -0.05, k);
    stag.head.rotation.y = 0.25 * k; doe.head.rotation.y = -0.3 * k;
    stag.tail.rotation.x = 0.2 * Math.sin(t * 5) * (1 - k) - 0.6 * k; doe.tail.rotation.x = 0.2 * Math.sin(t * 4 + 2) * (1 - k) - 0.6 * k;
  }
  // Pandu with the bow raised; draw 0..1 pulls the string hand back
  function aim(t, draw) {
    show(pandu); reset(pandu);
    arms(pandu, 1.5, 0.05, 1.5 - 0.15 * draw, -0.35 * draw);
  }
  function kneel(d, x, z, yaw) { place(d, x, z, yaw, -0.95); }

  const shots = [
    // 0 the hook: over Pandu's shoulder, his bow drawn at two deer standing together in late-afternoon light
    { t: 0, z: 0, look: GOLDEN, cam: [[0.7, 2.9, 13.0], [0.6, 2.8, 12.0]], at: [[-0.2, 1.5, -3.2], [-0.2, 1.45, -3.2]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(GOLDEN, CURSE, 0.5 * ramp(t, at(0, 0.5), B[0][1])),
      act: (t) => {
        shafts.tick(t, 1); beams.forEach((b) => (b.visible = true));
        pair(t, ramp(t, at(0, 0.32), at(0, 0.42)));
        aim(t, ramp(t, 0.2, 1.6, E.antic));
        place(pandu, 1.9, 5.6, Math.PI + 0.3); express(pandu, "calm", 1);
      } },
    // 1 the curse: a red light floods the clearing and the stag's head turns towards us
    { t: at(0, 0.46), z: 0, look: CURSE, cam: [[-0.2, 2.2, 2.8], [-0.35, 2.15, 2.2]], at: [[-0.5, 1.8, -3.1], [-0.5, 1.8, -3.1]], fov: 36, ease: E.out2,
      act: (t) => {
        shafts.tick(t, 0.6);
        pair(t, 1); stag.head.rotation.y = 0.25 + 0.5 * ramp(t, at(0, 0.5), at(0, 0.8), E.io);
        flash.visible = true; flash.position.set(-0.5, 2.0, -2.6); flash.material.opacity = 0.25 * win(t, at(0, 0.48), B[0][1] + 0.4, 0.4);
      } },
    // 2 Pandu, king of Hastinapura, hunting on the slopes: he strides through the pines, snow peaks behind
    { t: B[1][0] - 0.4, z: 1, look: SLOPE, cam: [[2.6, 2.6, 13.5], [1.8, 2.7, 11.5]], at: [[0, 2.6, -1.5], [0, 2.7, -1.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[1][0] - 0.4, w = ramp(t, t0, B[1][1] + 1, E.lin);
        show(pandu); reset(pandu);
        place(pandu, lerp(-1.4, 0.6, w), lerp(-3.4, 0.2, w), 0.5); stride(pandu, t * 6, 1, 0.05); arms(pandu, 0.6, 0.1, 0.25, 0.05);
        express(pandu, "joy", 1); gaze(pandu, 6, 2.6, 6, 0.7);
      } },
    // 3 two deer together: from the side, two deer grazing head to head in golden light
    { t: B[2][0] - 0.4, z: 0, look: GOLDEN, cam: [[0.6, 1.7, 5.4], [0.4, 1.65, 4.6]], at: [[-0.1, 1.35, -3.2], [-0.1, 1.3, -3.2]], fov: 36, ease: E.out2,
      act: (t) => {
        shafts.tick(t, 1); beams.forEach((b) => (b.visible = true));
        pair(t, 0);
      } },
    // 4 struck both with five arrows: Pandu looses, an arrow leaves the frame; the shot cuts before it lands
    { t: at(2, 0.47), z: 0, look: GOLDEN, cam: [[-2.1, 2.7, 1.1], [-1.9, 2.68, 0.7]], at: [[1.0, 2.45, 5.6], [1.0, 2.45, 5.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.47), rel = ramp(t, t0 + 0.35, t0 + 0.55, E.out2);
        shafts.tick(t, 0.8);
        aim(t, 1 - rel);
        place(pandu, 1.0, 5.6, Math.PI + 0.12); express(pandu, "anger", 0.7);
        const fly = ramp(t, t0 + 0.4, t0 + 0.9, E.lin);
        arrow.visible = fly > 0 && fly < 1; arrow.position.set(lerp(0.75, -0.2, fly), 2.45, lerp(4.9, -1.5, fly)); arrow.rotation.set(0, Math.atan2(-0.95, -6.4), 0); // flies head first along its path, level, away from his face
      } },
    // 5 the stag fell: it lies in the grass, the doe beside it, and a light gathers over them
    { t: B[3][0] - 0.4, z: 0, look: CURSE, cam: [[1.6, 3.4, 5.6], [1.3, 3.2, 4.8]], at: [[-0.4, 0.6, -3.0], [-0.4, 0.6, -3.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const glow = ramp(t, at(3, 0.25), at(3, 0.6));
        stag.root.visible = doe.root.visible = true;
        stag.root.position.set(-0.6, 0, -3.0); stag.root.rotation.y = Math.PI / 2 + 0.3; stag.tilt.rotation.z = 1.42; stag.tilt.position.y = 0.32; stag.legs.forEach((l) => (l.visible = false)); stag.neck.rotation.x = 0.9;
        doe.root.position.set(0.9, 0, -3.6); doe.root.rotation.y = -Math.PI / 2 - 0.5; doe.neck.rotation.x = 0.7 + 0.1 * Math.sin(t * 1.2); doe.tail.rotation.x = -0.5;
        soul.visible = true; soul.position.set(-0.6, 1.0, -3.0); soul.material.opacity = 0.35 * glow;
      } },
    // 6 the sage Kindama, with his wife: where the deer were, a sage and his wife kneel in the grass, in grief
    { t: at(3, 0.58), z: 0, look: CURSE, cam: [[0.4, 2.6, 6.8], [0.3, 2.5, 6.0]], at: [[-0.25, 1.45, -3.2], [-0.25, 1.4, -3.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const f = ramp(t, at(3, 0.58), at(3, 0.58) + 0.7);
        flash.visible = true; flash.position.set(-0.3, 1.6, -2.4); flash.material.opacity = 0.35 * (1 - f);
        mound.visible = true;
        show(kindama, wife);
        reset(kindama); kneel(kindama, -0.85, -3.3, 0.35); express(kindama, "grief", 1); arms(kindama, 0.7, 0.1, 0.3, 0.05); bow(kindama, 0.12);
        reset(wife); kneel(wife, 0.55, -3.5, -0.45); express(wife, "grief", 1); bow(wife, 0.3); arms(wife, 0.9, -0.1, 0.9, -0.1); gaze(wife, -0.85, 1.3, -3.3, 0.8);
      } },
    // 7 hunting is no sin, he said: Kindama looks up at the king; on "but" his grief turns to anger
    { t: B[4][0] - 0.4, z: 0, look: CURSE, cam: [[-0.4, 1.9, 2.6], [-0.45, 1.85, 2.0]], at: [[-0.85, 1.5, -3.3], [-0.85, 1.48, -3.3]], fov: 36, ease: E.out2,
      act: (t) => {
        const turn = ramp(t, at(4, 0.42), at(4, 0.58));
        mound.visible = true;
        show(kindama, wife);
        reset(kindama); kneel(kindama, -0.85, -3.3, 0.35); express(kindama, "anger", turn, "grief"); arms(kindama, 0.7 + 0.5 * turn, 0.1, 0.3, 0.05); gaze(kindama, 1.0, 3.2, 5.6, 1);
        reset(wife); kneel(wife, 0.55, -3.5, -0.45); express(wife, "grief", 1); bow(wife, 0.3); arms(wife, 0.9, -0.1, 0.9, -0.1);
      } },
    // 8 the curse: Kindama's hand raised at Pandu, the light reddens; over the king's shoulder
    { t: B[5][0] - 0.4, z: 0, look: CURSE, cam: [[4.4, 4.0, 11.0], [4.1, 3.9, 10.2]], at: [[-0.5, 1.6, -3.3], [-0.5, 1.6, -3.3]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(CURSE, { ...CURSE, mid: 0xa02a2a, key: [0xff6a50, 2.1] }, ramp(t, B[5][0], at(5, 0.5))),
      act: (t) => {
        const raise = ramp(t, B[5][0], B[5][0] + 0.8, E.antic);
        mound.visible = true;
        show(kindama, wife, pandu);
        reset(kindama); kneel(kindama, -0.85, -3.3, 0.3); express(kindama, "anger", 1); arms(kindama, 0.3, 0.05, 0.4 + 1.1 * raise, 0.15); gaze(kindama, 1.0, 3.2, 5.6, 1);
        reset(wife); kneel(wife, 0.55, -3.5, -0.45); express(wife, "grief", 1); bow(wife, 0.35); arms(wife, 0.9, -0.1, 0.9, -0.1);
        reset(pandu); place(pandu, 1.0, 5.6, Math.PI + 0.15); arms(pandu, 0.5, 0.05, 0.25, 0.05);
      } },
    // 9 and you will die: Pandu's face, fear; his bow drops
    { t: at(5, 0.44), z: 0, look: CURSE, keyDir: [-0.3, 0.5, -0.81], cam: [[0.6, 3.0, 1.6], [0.65, 2.98, 2.0]], at: [[1.0, 2.75, 5.6], [1.0, 2.75, 5.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.44), drop = ramp(t, t0 + 0.3, t0 + 1.2, E.io);
        show(pandu); reset(pandu); place(pandu, 1.0, 5.6, Math.PI + 0.15); express(pandu, "fear", ramp(t, t0, t0 + 0.4)); arms(pandu, 0.9 - 0.7 * drop, 0.05, 0.4 - 0.2 * drop, 0.05); gaze(pandu, -0.85, 1.5, -3.3, 1);
      } },
    // 10 the sage died: the grass where he knelt, a light rising from it, his wife bowed; night falls
    { t: B[6][0] - 0.4, z: 0, look: GRIEF, cam: [[0.6, 2.4, 6.4], [0.5, 2.6, 5.8]], at: [[-0.3, 1.6, -3.2], [-0.3, 2.2, -3.2]], fov: 36, ease: E.io,
      act: (t) => {
        const t0 = B[6][0] - 0.4, up = ramp(t, t0, B[6][1] + 1.2, E.lin);
        mound.visible = true;
        show(wife);
        reset(wife); kneel(wife, 0.55, -3.5, -0.45); express(wife, "grief", 1); bow(wife, 0.45); pray(wife, 0.8); setEyes(wife, 0);
        soul.visible = true; soul.position.set(-0.85, lerp(1.0, 3.0, up), -3.3); soul.material.opacity = 0.5 * (1 - 0.4 * up);
        soulMotes.tick(t, 1);
      } },
    // 11 and Pandu was left in grief: the king alone in the dark clearing, head bowed
    { t: at(6, 0.4), z: 0, look: GRIEF, cam: [[-1.4, 2.4, 11.6], [-1.2, 2.35, 10.8]], at: [[1.0, 2.0, 5.2], [1.0, 1.95, 5.2]], fov: 36, ease: E.out2,
      act: (t) => {
        show(pandu); reset(pandu); place(pandu, 1.0, 5.4, 0.35); express(pandu, "grief", 1); bow(pandu, 0.3); arms(pandu, 0.25, 0.05, 0.1, 0.05);
      } },
    // 12 he gave up royal life: his crown and his bow laid on a stone
    { t: B[7][0] - 0.4, z: 0, look: GRIEF, cam: [[3.4, 2.2, 5.6], [3.1, 2.05, 4.8]], at: [[1.6, 0.75, 0.8], [1.6, 0.7, 0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        stone.visible = crownDown.visible = bowDown.visible = true;
        shafts.tick(t, 0.4);
      } },
    // 13 an ascetic in the forest with Kunti and Madri: at the hermitage at dawn, the three of them by the fire
    { t: at(7, 0.43), z: 2, look: DAWN, cam: [[0.8, 2.6, 11.4], [0.6, 2.6, 10.2]], at: [[0, 2.2, -1.8], [0, 2.15, -1.8]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 2;
        show(ascetic, kunti, madri);
        reset(ascetic); place(ascetic, -0.2, -1.6, 0.2); express(ascetic, "calm", 1); pray(ascetic, ramp(t, at(7, 0.5), at(7, 0.75), E.antic));
        reset(kunti); place(kunti, -1.45, -0.6, 0.5); express(kunti, "calm", 1); gaze(kunti, -0.2, 2.4, -1.6, 0.8);
        reset(madri); place(madri, 1.35, -0.4, -0.55); express(madri, "calm", 1); gaze(madri, -0.2, 2.4, -1.6, 0.8);
      } },
    // 14 one arrow changed his life: a single arrow in the dawn grass, the hermitage behind
    { t: B[8][0] - 0.4, z: 2, look: DAWN, cam: [[2.4, 1.7, 5.0], [2.1, 1.6, 4.3]], at: [[0.4, 0.8, 0.2], [0.4, 0.8, 0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 1.2;
        arrow.visible = true; arrow.position.set(0.6, 0.55, 0.6); arrow.rotation.set(0.35, 0.4, 0.15);
      } },
    // 15 and how his sons would be born: dusk, Kunti and Madri look up as lights drift down from the sky
    { t: at(8, 0.56), z: 2, look: EVE, cam: [[0.4, 1.6, 9.4], [0.3, 1.7, 8.6]], at: [[0, 2.6, -1.5], [0, 2.75, -1.5]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 2.4;
        sky.tick(t, 1);
        show(kunti, madri);
        reset(kunti); place(kunti, -0.8, -1.2, 0.2); express(kunti, "wonder", ramp(t, at(8, 0.6), at(8, 0.85))); gaze(kunti, 0, 9, -6, 1);
        reset(madri); place(madri, 0.85, -1.4, -0.2); express(madri, "wonder", ramp(t, at(8, 0.65), at(8, 0.9))); gaze(madri, 0, 9, -6, 1);
      } },
    // 16 was the punishment just: Pandu the ascetic alone by the fire at dusk, looking out at us
    { t: B[9][0] - 0.45, z: 2, look: EVE, cam: [[0.5, 2.0, 10.4], [0.4, 2.0, 9.4]], at: [[0.2, 2.6, -1.6], [0.2, 2.55, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 2.6;
        show(ascetic); reset(ascetic); place(ascetic, 0.2, -1.6, -0.1, 0); express(ascetic, "grief", 0.5); gaze(ascetic, 0.5, 2.6, 10, ramp(t, B[9][0], B[9][0] + 0.8));
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of [stag, doe]) {
      d.root.visible = false; d.root.position.set(0, 0, 0); d.root.rotation.set(0, 0, 0);
      d.tilt.rotation.set(0, 0, 0); d.tilt.position.set(0, 0, 0); d.legs.forEach((l) => { l.visible = true; l.rotation.set(0, 0, 0); });
      d.neck.rotation.set(0, 0, 0); d.head.rotation.set(0, 0, 0); d.tail.rotation.set(0, 0, 0);
    }
    shafts.tick(t, 0); soulMotes.tick(t, 0); sky.tick(t, 0);
    beams.forEach((b) => (b.visible = false));
    soul.visible = false; flash.visible = false; mound.visible = false; arrow.visible = false;
    arrow.position.set(0, 0, 0); arrow.rotation.set(0, 0, 0);
    stone.visible = crownDown.visible = bowDown.visible = false;
    fire.root.visible = false; flight.intensity = 0;
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Pandu", pandu], ["Pandu as ascetic", ascetic], ["Sage Kindama", kindama], ["Kindama's wife", wife], ["Kunti", kunti], ["Madri", madri]] };
}
