// Day 7, Hidden story: the sage who gave his own bones (Mahabharata, Vana Parva 100-101; Bhagavata Purana 6.9-6.10).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Nobody is harmed on screen: the sage's going is a light that rises and an empty seat; Vritra's fall is a flash of
// light and a dawn. No bone is ever shown: the craftsman's work is the golden thunderbolt itself.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeVajra, makeArrow, makeMace, addHeads } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeCloud, makeRiver, makeFire, makeKunda, makeLamp, makeMotes, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day007-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zN = st.zone(); // 0 the hermitage across the Sarasvati
  const zW = st.zone(); // 1 a dark plain where Vritra hunts the gods
  const zV = st.zone(); // 2 heaven
  const zF = st.zone(); // 3 the craftsman's forge
  const zI = st.zone(); // 4 a high rock under a breaking sky
  const zG = st.zone(); // 5 tomorrow: Ganesha at his writing
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the hermitage: the river across the front, a hut, a stone seat, trees ----
  const river = makeRiver(7, 160, 0x2f5f98, 0x9fc4e8);
  river.mesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2); river.mesh.position.set(0, 0.03, 5.2);
  zN.add(river.mesh);
  const hut = makeHut(1.3);
  hut.position.set(-4.2, 0, -4.8);
  zN.add(hut);
  for (const [x, z, h, hex] of [[4.6, -5.5, 8, 0x2f9e58], [-8.5, -9, 9, 0x2c8a4c], [8.5, -11, 9.5, 0x2c8a4c], [7, -18, 10, 0x2f9e58], [-12, -3, 7, 0x2f9e58], [12, -2, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zN.add(tr); }
  const seat = cyl(0.85, 0.95, 0.3, paint(0x9a9288), 0, 0.15, -0.5, 20);
  const skinMat = box(1.3, 0.04, 1.0, lacquer(0xc9a070), 0, 0.32, -0.5);
  zN.add(seat, skinMat);
  const SEAT = 0.32;
  const mala = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20), lacquer(0xff8a3c));
  mala.rotation.x = Math.PI / 2; mala.position.set(0.1, 0.38, -0.4);
  const rising = makeGlow(0xfff0c0, 3);
  const soul = makeMotes({ n: 110, w: 2.4, h: 7, d: 2.0, hex: 0xffe9b0, size: 0.19, rise: 0.9, sway: 0.2 });
  soul.root.position.set(0, 0.4, -0.5);
  const hook = makeVajra(1.0);
  const hookGlow = makeGlow(0xffe08a, 3.2);
  hookGlow.material.opacity = 0.4;
  zN.add(mala, rising, soul.root, hook.root, hookGlow);

  // ---- the dark plain ----
  for (const [x, z, r, hex] of [[-14, -40, 14, 0x2a2436], [12, -46, 18, 0x221c2e], [0, -60, 22, 0x2e2840], [26, -36, 12, 0x2a2436], [-28, -40, 14, 0x221c2e]]) { const m = ball(r, paint(hex), x, -r * 0.45, z); m.scale.set(r * 1.5, r, r); zW.add(m); }
  for (const [x, z] of [[-6, -4], [7, -6], [-9, -14], [10, -16]]) { const r = box(1.4, 1.0, 1.2, paint(0x3a3440), x, 0.5, z); r.rotation.y = x; zW.add(r); }
  const flung = [makeArrow(), makeMace(1.0), makeArrow()];
  flung.forEach((o) => { o.scale.setScalar(1.6); zW.add(o); });
  const eyeGlows = [-1, 1].map(() => { const g = makeGlow(0xff5a3a, 0.9); g.material.opacity = 0.8; return g; });

  // ---- heaven ----
  zV.add(box(16, 0.2, 12, paint(0xeef2ff, 1), 0, 0.1, -2));
  for (const [x, y, z, s] of [[-6.5, 1.2, -2, 2.4], [6.8, 1.0, -3, 2.6], [-8, 3.5, -9, 3], [8, 3.2, -10, 3.2], [0, 1.0, -12, 3.4]]) { const c = makeCloud(s); c.position.set(x, y, z); zV.add(c); }
  const VY = 0.2;

  // ---- the forge: a brick hearth with a fire, an anvil, the thunderbolt taking shape, sparks ----
  zF.add(box(30, 11, 0.5, paint(0x3a2420), 0, 5.5, -6.5), box(10, 0.05, 8, paint(0x4a3028), 0, 0.03, -1.5));
  const hearth = makeKunda(0.9);
  hearth.position.set(-2.3, 0, -2.8);
  const forgeFire = makeFire(1.0);
  forgeFire.root.position.set(-2.3, 0.68, -2.8);
  const anvil = new THREE.Group();
  anvil.add(box(0.9, 0.35, 0.55, metal(0x5a5a64, 0.5), 0, 1.0, 0), box(0.45, 0.8, 0.4, metal(0x4a4a54, 0.6), 0, 0.42, 0), box(0.8, 0.12, 0.6, metal(0x4a4a54, 0.6), 0, 0.06, 0));
  anvil.position.set(0.6, 0, -0.6);
  const forged = makeVajra(0.7);
  const forgedGlow = makeGlow(0xffd27a, 2.4);
  const forgeSparks = makeMotes({ n: 50, w: 1.6, h: 2.6, d: 1.2, hex: 0xffb04a, size: 0.09, rise: 1.1, sway: 0.3 });
  forgeSparks.root.position.set(0.6, 1.2, -0.6);
  const flight = new THREE.PointLight(0xff9a4a, 0, 14, 1.6);
  flight.position.set(-1.0, 2.2, 0.5);
  zF.add(hearth, forgeFire.root, anvil, forged.root, forgedGlow, forgeSparks.root, flight);

  // ---- the high rock ----
  const crag = ball(1, paint(0x6a6070), 0, -0.3, 0); crag.scale.set(2.4, 1.2, 2.0);
  zI.add(crag);
  for (const [x, z, r, hex] of [[-16, -50, 16, 0x4a4458], [14, -56, 20, 0x3e384c], [0, -70, 24, 0x524c60]]) { const m = ball(r, paint(hex), x, -r * 0.45, z); m.scale.set(r * 1.5, r, r); zI.add(m); }
  const IY = 0.85;
  const flashGlow = makeGlow(0xffffff, 14);
  zI.add(flashGlow);

  // ---- tomorrow: a lamp-lit room, a low desk, palm leaves ----
  zG.add(box(30, 11, 0.5, paint(0x5a2a30), 0, 5.5, -5.5), box(9, 0.05, 8, lacquer(0x7a1524), 0, 0.03, -1));
  const desk = new THREE.Group();
  desk.add(box(1.6, 0.08, 0.7, lacquer(C.wood), 0, 0.85, 0), box(0.1, 0.85, 0.1, lacquer(C.wood), -0.7, 0.42, 0.28), box(0.1, 0.85, 0.1, lacquer(C.wood), 0.7, 0.42, 0.28), box(0.1, 0.85, 0.1, lacquer(C.wood), -0.7, 0.42, -0.28), box(0.1, 0.85, 0.1, lacquer(C.wood), 0.7, 0.42, -0.28));
  for (let k = 0; k < 4; k++) desk.add(box(1.1, 0.02, 0.2, lacquer(0xe9d39a), 0, 0.9 + 0.02 * k, -0.1 + 0.03 * k));
  desk.position.set(0, 0, 1.0);
  const gLamps = [[-1.6, 0.6], [1.7, 0.2]].map(([x, z]) => { const l = makeLamp(3.2); l.root.position.set(x, 1.2, z); zG.add(l.root, cyl(0.08, 0.2, 1.2, metal(C.gold, 0.4), x, 0.6, z, 10)); return l; });
  const glight = new THREE.PointLight(0xffb878, 0, 14, 1.5);
  glight.position.set(0, 2.8, 3.2);
  zG.add(desk, glight);

  // ---- the cast ----
  const dadhichi = makeDoll({ skin: 0xd9a070, lower: C.sindoor, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", face: "calm", scale: 1.0 });
  const god = (o) => { const d = makeDoll({ hem: C.gold, tilak: "line", scale: 1.15, ...o }); d.crownSlot.add(makeCrown(1)); return d; };
  const indra = god({ skin: C.skin, lower: 0xfff6e6, upper: C.turmeric, sashAcross: C.vermilion });
  const held = makeVajra(0.8);
  held.root.position.set(0, -0.66, 0.06); held.root.rotation.x = Math.PI / 2;
  indra.armR.add(held.root);
  const agni = god({ skin: 0xf0a070, lower: C.vermilion, upper: 0xff8a3c, sashAcross: C.gold });
  const vayu = god({ skin: C.skin, lower: 0x2f6fb8, upper: 0xdfe6ee, sashAcross: C.gold });
  const gods = [indra, agni, vayu];
  const vritra = makeDoll({ skin: 0x3a3f5a, lower: 0x1a1426, upper: 0x2a2036, hem: 0x8a3fb0, band: C.maroon, hair: 0x0e0a14, face: "anger", scale: 2.5 });
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 10), lacquer(0xd9c9a0)); h.position.set(sx * 0.3, 0.45, 0.02); h.rotation.z = -sx * 0.45; vritra.head.add(h); }
  eyeGlows.forEach((g, k) => { g.position.set((k ? 1 : -1) * 0.15, 0.03, 0.42); vritra.head.add(g); });
  const BSK = 0xf0b89a;
  const brahma = makeDoll({ skin: BSK, lower: 0xfff6e6, upper: C.vermilion, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.35 });
  brahma.crownSlot.add(makeCrown(1));
  addHeads(brahma, { skin: BSK, hair: 0xf1ede4, stern: false }).forEach((h, k) => (h.visible = k === 0 || k === 4));
  const smith = makeDoll({ skin: 0xc98a58, lower: 0x6a4a2a, upper: 0xd9c9a0, hem: C.gold, band: C.gold, hair: 0x9a9aa0, beard: 0x9a9aa0, tilak: "line", face: "calm", scale: 1.05 });
  const hammer = new THREE.Group();
  hammer.add(cyl(0.04, 0.04, 0.8, lacquer(C.wood), 0, -0.25, 0, 8), box(0.34, 0.18, 0.18, metal(0x6a6a74, 0.4), 0, 0.15, 0));
  hammer.position.set(0, -0.66, 0.05); hammer.rotation.x = Math.PI / 2;
  smith.armR.add(hammer);
  const ganesha = makeDoll({ skin: 0xd8a4a0, lower: C.turmeric, upper: 0xfff3c4, hem: C.vermilion, band: C.vermilion, sashAcross: C.vermilion, tilak: "line", scale: 1.15 });
  ganesha.crownSlot.add(makeCrown(0.95));
  { const sk = lacquer(0xd8a4a0);
    [[0, -0.12, 0.44, 0.17], [0, -0.3, 0.5, 0.15], [0, -0.47, 0.52, 0.13], [0.01, -0.62, 0.5, 0.11], [0.05, -0.75, 0.47, 0.095], [0.12, -0.83, 0.5, 0.085]].forEach(([x, y, z, r]) => ganesha.head.add(ball(r, sk, x, y, z)));
    for (const sx of [-1, 1]) { const e = ball(1, sk, sx * 0.52, 0.0, -0.05); e.scale.set(0.07, 0.42, 0.36); e.rotation.y = sx * 0.35; ganesha.head.add(e); }
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.36, 10), lacquer(0xfff6e6)); tusk.position.set(0.17, -0.24, 0.42); tusk.rotation.set(1.9, 0, 0.3); ganesha.head.add(tusk);
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 10), lacquer(0xfff6e6)); stub.position.set(-0.17, -0.2, 0.43); stub.rotation.x = 1.9; ganesha.head.add(stub); }
  const quill = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32, 10), lacquer(0xfff6e6));
  quill.position.set(0, -0.68, 0.06); quill.rotation.x = Math.PI;
  ganesha.armR.add(quill);
  const actors = [dadhichi, ...gods, vritra, brahma, smith, ganesha];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a4a3a, key: [0xa9bcff, 1.9] };
  const DAWN = { ...mixLook(LOOKS.dawn, LOOKS.night, 0.4), ground: 0x6a8a5a };
  const STORM = { top: 0x120a18, mid: 0x4a1a2a, bot: 0x2a1018, fog: [0x3a1622, 30, 160], key: [0xff9070, 1.7], hemi: [0xb06a80, 0x1a0c14, 0.8], sun: [0xff5a3a, 0, [0.3, 0.6, 0.6], 1], stars: 0.2, ground: 0x3a2a30 };
  const HEAVEN = LOOKS.heaven;
  const FORGE = { ...LOOKS.under, top: 0x1a0c10, mid: 0x3a1a16, bot: 0x1a0c0c, fog: [0x2a1410, 20, 120], key: [0xffb070, 1.6], hemi: [0xa86a50, 0x1a0c0c, 0.8], stars: 0, ground: 0x3a2018 };
  const SUNUP = { ...LOOKS.dawn, sun: [0xfff0c0, 1, [0.1, 0.22, -1], 1.6], ground: 0x8a7a6a };
  const ROOM = { top: 0x1a1030, mid: 0x4a2a3a, bot: 0x2a1626, fog: [0x3a1c2c, 26, 150], key: [0xffc090, 1.8], hemi: [0xc890a0, 0x241420, 0.9], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x4a2a30 };
  const KEYIN = [0.25, 0.6, 0.76];

  function sage(t, x = 0, z = -0.5, yaw = 0) { show(dadhichi); reset(dadhichi); place(dadhichi, x, z, yaw, SEAT); pray(dadhichi, 1); }
  function flee(d, t, x, z, yaw, k) { show(d); reset(d); place(d, x, z, yaw); stride(d, t * 7 + k * 1.3, 1, 0.14); express(d, "fear", 1); }

  const shots = [
    // 0 the hook: a sage in meditation by the river at night, and above him a golden thunderbolt, glowing
    { t: 0, z: 0, look: NIGHT, cam: [[0.3, 2.5, 8.6], [0.2, 2.5, 7.2]], at: [[0, 3.55, -0.5], [0, 3.5, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        sage(t); setEyes(dadhichi, 0);
        hook.root.visible = true; hook.root.position.set(0, 3.25 + 0.06 * Math.sin(t * 1.6), -0.5); hook.root.rotation.set(0, t * 0.6, Math.PI / 2 - 0.15);
        hookGlow.visible = true; hookGlow.position.set(0, 3.25, -0.6);
        soul.tick(t, 0.35);
      } },
    // 1 the demon Vritra: he looms over a dark plain
    { t: B[1][0] - 0.4, z: 1, look: STORM, cam: [[0.4, 1.8, 9.0], [0.3, 1.9, 7.6]], at: [[0, 4.4, -6], [0, 4.4, -6]], fov: 36, ease: E.out2,
      act: (t) => {
        show(vritra); reset(vritra); place(vritra, 0, -8, 0); arms(vritra, 0.6, 0.7, 0.6, 0.7); vritra.head.rotation.y = 0.15 * Math.sin(t * 0.9);
      } },
    // 2 and his armies chased the gods in every direction: the gods run, looking back
    { t: at(1, 0.48), z: 1, look: STORM, cam: [[0.3, 2.6, 13.5], [0.2, 2.5, 12.0]], at: [[0, 3.4, -2], [0, 3.35, -2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(1, 0.48), r = (t - t0) * 2.2;
        show(vritra); reset(vritra); place(vritra, 0, -9, 0); arms(vritra, 1.2, 0.5, 1.2, 0.5);
        flee(indra, t, -0.6 - 0.25 * r, 1.0 + 0.6 * r, -0.4, 0); gaze(indra, 0, 5, -9, 0.6);
        flee(agni, t, -1.9 - 0.6 * r, -0.8 + 0.2 * r, -1.2, 1);
        flee(vayu, t, 1.4 + 0.6 * r, -0.2 + 0.3 * r, 1.1, 2);
      } },
    // 3 their weapons were useless: the gods hurl what they have at him
    { t: B[2][0] - 0.4, z: 1, look: STORM, cam: [[0.3, 1.7, 7.8], [0.2, 1.7, 7.0]], at: [[0, 4.3, -8], [0, 4.3, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[2][0] - 0.4, open = ramp(t, t0 + 0.3, t0 + 0.8);
        show(vritra); reset(vritra); place(vritra, 0, -8, 0); express(vritra, "laugh", open, "anger"); arms(vritra, 0.6, 0.7, 0.6, 0.7);
        show(agni, vayu);
        reset(agni); place(agni, -1.9, 0.2, Math.PI + 0.15); arms(agni, 0.2, 0.05, 0.4 + 2.2 * ramp(t, t0, t0 + 0.4, E.antic), 0.2);
        reset(vayu); place(vayu, 1.9, 0.6, Math.PI - 0.15); arms(vayu, 0.4 + 2.2 * ramp(t, t0 + 0.3, t0 + 0.7, E.antic), 0.2, 0.2, 0.05);
        flung.forEach((o, k) => {
          const b = t0 + 0.4 + 0.35 * k, f = ramp(t, b, b + 1.1, E.in2);
          o.visible = t > b && f < 0.99;
          o.position.set(lerp([-1.9, 1.9, -1.9][k], 0, f), lerp(2.6, 4.75, f), lerp(0.4, -7.3, f));
          o.rotation.set(k === 1 ? -Math.PI / 2 + 0.3 : 0.27, 0, 0); o.scale.setScalar(1.6 * (1 - 0.6 * f));
        });
      } },
    // 4 he swallowed them whole: close on him as the last one goes in and his mouth shuts
    { t: at(2, 0.6), z: 1, look: STORM, cam: [[0.2, 4.3, -1.6], [0.15, 4.3, -2.2]], at: [[0, 4.85, -8], [0, 4.85, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.6), shut = ramp(t, t0 + 0.6, t0 + 1.0);
        show(vritra); reset(vritra); place(vritra, 0, -8, 0); express(vritra, "anger", shut, "laugh"); arms(vritra, 0.6, 0.7, 0.6, 0.7);
        const o = flung[2], f = ramp(t, t0, t0 + 0.6, E.in2);
        o.visible = f < 0.97; o.position.set(0.25 * (1 - f), lerp(4.45, 4.75, f), lerp(-5.4, -7.25, f)); o.rotation.set(0.15, 0, 0); o.scale.setScalar(0.8 * (1 - 0.75 * f));
      } },
    // 5 Brahma told them: go to the sage Dadhichi
    { t: B[3][0] - 0.4, z: 2, look: HEAVEN, cam: [[0.3, 4.1, 16.0], [0.2, 4.0, 14.6]], at: [[0, 3.0, -1.4], [0, 2.95, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const point = ramp(t, at(3, 0.25), at(3, 0.45), E.antic);
        show(brahma, indra, agni);
        reset(brahma); place(brahma, 0.1, -2.6, 0, VY); arms(brahma, 0.15, 0.1, 0.15 + 1.25 * point, 0.15);
        reset(indra); place(indra, -1.7, 0.7, 2.6, VY); pray(indra, 0.9); bow(indra, 0.2); gaze(indra, 0.1, 3.3, -2.6, 0.8);
        reset(agni); place(agni, 1.8, 0.6, -2.6, VY); pray(agni, 0.9); bow(agni, 0.2); gaze(agni, 0.1, 3.3, -2.6, 0.8);
      } },
    // 6 and ask for his bones: close on Brahma, grave
    { t: at(3, 0.71), z: 2, look: HEAVEN, cam: [[0.4, 3.3, 4.4], [0.3, 3.3, 3.6]], at: [[0.1, 3.55, -2.6], [0.1, 3.5, -2.6]], fov: 36, ease: E.out2,
      act: (t) => {
        show(brahma);
        reset(brahma); place(brahma, 0.1, -2.6, 0, VY); arms(brahma, 0.15, 0.1, 1.4, 0.15); express(brahma, "grief", 0.45);
      } },
    // 7 they found him across the Sarasvati river: dawn, the gods on the near bank, the sage on the far side
    { t: B[4][0] - 0.4, z: 0, look: DAWN, cam: [[1.0, 3.6, 15.5], [0.8, 3.4, 13.8]], at: [[0, 1.8, 0], [0, 1.8, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[4][0] - 0.4, w = ramp(t, t0, at(4, 0.6), E.glide);
        river.tick(t);
        sage(t); setEyes(dadhichi, 0);
        [[indra, -1.05], [agni, 1.1]].forEach(([d, x], k) => { show(d); reset(d); place(d, x, lerp(7.2, 6.0, w) - 0.3 * k, Math.PI); stride(d, t * 6 + k, 1 - ramp(t, at(4, 0.5), at(4, 0.6)), 0.06); });
      } },
    // 8 and bowed at his feet
    { t: at(4, 0.66), z: 0, look: DAWN, cam: [[0.3, 2.5, 9.2], [0.2, 2.45, 8.2]], at: [[0, 2.45, -0.2], [0, 2.4, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(4, 0.66), b = ramp(t, t0, t0 + 0.6, E.antic);
        river.tick(t);
        sage(t); gaze(dadhichi, 0, 2.0, 2, 0.3);
        show(indra, agni);
        reset(indra); place(indra, -1.35, 1.3, 2.45); pray(indra, 1); bow(indra, 0.45 * b); gaze(indra, 0, 2.0, -0.5, 0.5);
        reset(agni); place(agni, 1.4, 1.2, -2.45); pray(agni, 1); bow(agni, 0.45 * b); gaze(agni, 0, 2.0, -0.5, 0.5);
      } },
    // 9 for the good of the three worlds, they said: Indra speaks with folded hands
    { t: B[5][0] - 0.4, z: 0, look: DAWN, cam: [[-1.6, 2.5, 7.4], [-1.4, 2.45, 6.6]], at: [[0.5, 2.45, 0.3], [0.5, 2.4, 0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        sage(t, 0, -0.5, 0.5); gaze(dadhichi, 1.3, 2.4, 1.2, 0.6);
        show(indra); reset(indra); place(indra, 1.3, 1.2, -2.3); pray(indra, 1); bow(indra, 0.15); express(indra, "grief", 0.5); gaze(indra, 0, 2.2, -0.5, 0.8);
      } },
    // 10 give us your bones: close on Indra, who can hardly look at him
    { t: at(5, 0.71), z: 0, look: DAWN, cam: [[-0.6, 2.4, 4.9], [-0.5, 2.4, 4.3]], at: [[1.15, 2.6, 1.0], [1.15, 2.6, 1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(indra); reset(indra); place(indra, 1.3, 1.2, -1.2); pray(indra, 1); bow(indra, 0.2); express(indra, "grief", 0.9); indra.head.rotation.x = 0.25;
      } },
    // 11 Dadhichi smiled. I will do what is good for you: close on the sage, his hand raised in blessing
    { t: B[6][0] - 0.4, z: 0, look: DAWN, cam: [[0.25, 2.2, 4.8], [0.2, 2.2, 4.2]], at: [[0, 2.55, -0.5], [0, 2.5, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const smile = ramp(t, B[6][0], B[6][0] + 0.8), bless = ramp(t, at(6, 0.33), at(6, 0.5), E.antic);
        river.tick(t);
        show(dadhichi); reset(dadhichi); place(dadhichi, 0, -0.5, 0, SEAT); express(dadhichi, "joy", smile, "calm");
        if (bless < 0.05) pray(dadhichi, 1); else arms(dadhichi, 1.25, -0.62, 1.25 + 0.75 * bless, -0.62 + 0.75 * bless);
      } },
    // 12 I will give up this body myself: he settles into meditation, the gods bowed before him
    { t: at(6, 0.67), z: 0, look: DAWN, cam: [[0.3, 2.6, 9.4], [0.2, 2.55, 8.4]], at: [[0, 2.4, -0.2], [0, 2.35, -0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(6, 0.67), shut = ramp(t, t0 + 0.4, t0 + 1.0);
        river.tick(t);
        sage(t); express(dadhichi, "joy", 1 - 0.6 * shut, "calm"); setEyes(dadhichi, 1 - shut);
        show(indra, agni);
        reset(indra); place(indra, -1.35, 1.3, 2.45); pray(indra, 1); bow(indra, 0.35); gaze(indra, 0, 2.0, -0.5, 0.5);
        reset(agni); place(agni, 1.4, 1.2, -2.45); pray(agni, 1); bow(agni, 0.35); gaze(agni, 0, 2.0, -0.5, 0.5);
      } },
    // 13 he sat in meditation and left his body: a light gathers round him and rises
    { t: B[7][0] - 0.4, z: 0, look: DAWN, cam: [[0.25, 2.4, 6.4], [0.2, 2.4, 5.8]], at: [[0, 2.8, -0.5], [0, 2.8, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const g = ramp(t, B[7][0] - 0.2, B[7][1]);
        river.tick(t);
        sage(t); setEyes(dadhichi, 0); express(dadhichi, "calm", 1);
        rising.visible = true; rising.position.set(0, 2.0 + 1.2 * g, -0.2); rising.scale.setScalar(2.4 + 2.4 * g); rising.material.opacity = 0.95 * g;
        soul.tick(t, 0.3 + 0.7 * g);
      } },
    // 14 what is left: an empty seat with a garland on it, and the light going up into the sky; the gods bowed low
    { t: at(7, 0.8), z: 0, look: DAWN, cam: [[0.3, 3.2, 9.6], [0.2, 3.0, 8.6]], at: [[0, 2.6, -0.5], [0, 2.7, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(7, 0.8), up = ramp(t, t0, t0 + 2.6, E.io);
        river.tick(t);
        mala.visible = true;
        rising.visible = true; rising.position.set(0, lerp(3.0, 7.0, up), -0.5); rising.scale.setScalar(3.0); rising.material.opacity = 0.5 * (1 - 0.6 * up);
        soul.tick(t, 1 - 0.5 * up);
        show(indra, agni);
        reset(indra); place(indra, -1.35, 1.3, 2.45); pray(indra, 1); bow(indra, 0.5); gaze(indra, 0, 3 + 4 * up, -0.5, 0.4);
        reset(agni); place(agni, 1.4, 1.2, -2.45); pray(agni, 1); bow(agni, 0.5); gaze(agni, 0, 3 + 4 * up, -0.5, 0.4);
      } },
    // 15 from his bones the divine craftsman made the Vajra: at the forge, the hammer falls and the thunderbolt glows
    { t: B[8][0] - 0.4, z: 3, look: FORGE, keyDir: KEYIN, cam: [[2.6, 2.5, 5.6], [2.3, 2.45, 4.9]], at: [[-0.1, 2.0, -0.7], [-0.1, 1.95, -0.7]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[8][0] - 0.4, grow = ramp(t, t0, at(8, 0.5)), beat = Math.abs(Math.sin((t - t0) * 4.2));
        forgeFire.tick(t); flight.intensity = 3.4 + 0.6 * Math.sin(t * 13);
        show(smith); reset(smith); place(smith, -0.6, -0.9, 0.9); arms(smith, 0.5, 0.05, 1.2 + 1.0 * beat, 0.1); gaze(smith, 0.6, 1.1, -0.6, 1);
        forged.root.visible = true; forged.root.position.set(0.6, 1.25, -0.6); forged.root.rotation.set(0, 0.3, Math.PI / 2); forged.root.scale.setScalar(0.7 * (0.4 + 0.6 * grow));
        forgedGlow.visible = true; forgedGlow.position.set(0.6, 1.3, -0.5); forgedGlow.material.opacity = 0.25 + 0.3 * grow;
        forgeSparks.tick(t, 0.4 + 0.6 * (beat > 0.85 ? 1 : 0.3));
      } },
    // 16 and with it Indra struck Vritra down: on a high rock he raises it, light fills the sky, and the dawn breaks
    { t: at(8, 0.58), z: 4, look: STORM, cam: [[-0.8, 2.0, 10.4], [-0.6, 2.2, 9.0]], at: [[0, 3.3, -0.5], [0, 3.35, -0.5]], fov: 36, ease: E.out2,
      lookAt: (t) => { const f = at(8, 0.78); return t < f ? STORM : mixLook(mixLook(STORM, SUNUP, 0.55), SUNUP, ramp(t, f + 0.4, f + 2.6)); },
      act: (t) => {
        const t0 = at(8, 0.58), up = ramp(t, t0 + 0.1, at(8, 0.76), E.antic), f = at(8, 0.78);
        show(indra); reset(indra); place(indra, 0, 0, 0.2, IY); arms(indra, 0.2, 0.15, 1.0 + 1.1 * up, 0.2); gaze(indra, 0, 8, -6, up); express(indra, "anger", up * (1 - ramp(t, f + 0.6, f + 1.4)));
        held.root.visible = true;
        flashGlow.visible = t > f - 0.05; flashGlow.position.set(0, 6, -6); flashGlow.material.opacity = 0.95 * win(t, f - 0.05, f + 1.0, 0.3);
      } },
    // 17 tomorrow: how Ganesha broke his tusk. He writes by lamplight with a broken tusk.
    { t: B[9][0] - 0.45, z: 5, look: ROOM, keyDir: KEYIN, cam: [[0.4, 2.6, 9.2], [0.3, 2.55, 8.0]], at: [[0, 3.0, -0.4], [0, 2.95, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        gLamps.forEach((l, k) => l.set(1, t, k)); glight.intensity = 3.4 + 0.4 * Math.sin(t * 11);
        show(ganesha); reset(ganesha); place(ganesha, 0, -0.4, 0); arms(ganesha, 0.6, 0.05, 1.05 + 0.06 * Math.sin(t * 6), -0.25); gaze(ganesha, 0, 0.9, 1.0, 0.8);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    hook.root.visible = false; hookGlow.visible = false; rising.visible = false; mala.visible = false; rising.scale.setScalar(3);
    soul.tick(t, 0); forgeSparks.tick(t, 0);
    flung.forEach((o) => { o.visible = false; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1.6); });
    forged.root.visible = false; forgedGlow.visible = false; flashGlow.visible = false; held.root.visible = false;
    flight.intensity = 0; glight.intensity = 0; gLamps.forEach((l) => l.set(0));
    for (const d of [dadhichi]) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
