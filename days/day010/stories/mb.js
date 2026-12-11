// Day 10, Mahabharata: Five sons from five gods (Adi Parva, Sambhava Parva, sections 123 and 124 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The gods are never dolls: each comes as a light of his own colour (Dharma white, Vayu pale blue, Indra gold with his
// thunderbolt as a symbol, the twin Ashvins two rose lights). The tiger is only two eyes in the dark trees, and baby
// Bhima lies unhurt on the broken rock.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeVajra } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeMotes, makeCradle, makeRiver, place, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day010-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zH = st.zone(); // 0 the hermitage clearing on the hundred-peaked mountain, five cradles
  const zR = st.zone(); // 1 a rock ledge on the mountain, dark trees behind
  const zS = st.zone(); // 2 a stream below the hermitage
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the hermitage: hut, fire, trees, peaks far off, five cradles ----
  zH.add(box(60, 0.05, 60, paint(0x6a7a3a), 0, 0.02, -6));
  const hut = makeHut(1.3); hut.position.set(-4.6, 0, -6.2); zH.add(hut);
  const fire = makeFire(0.7); fire.root.position.set(3.4, 0, -3.6); zH.add(fire.root);
  const flight = new THREE.PointLight(0xffa860, 0, 12, 1.6); flight.position.set(3.2, 1.6, -3.0); zH.add(flight);
  for (const [x, z, h, hex] of [[-8, -11, 9, 0x2c8a4c], [6.5, -10, 8, 0x2f9e58], [1, -16, 10, 0x2c8a4c], [-11, -4, 8, 0x3a7a3a], [10, -5, 7, 0x2f9e58], [-6, -18, 11, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zH.add(tr); }
  const rock = paint(0x7d8aa0), snow = paint(0xf4f6fa);
  for (const [x, z, r, h] of [[-30, -90, 26, 48], [8, -110, 34, 62], [42, -95, 24, 44], [-60, -120, 30, 52]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), rock); m.position.set(x, h / 2 - 2, z); m.rotation.y = hash(x, 1) * 3;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, h * 0.38, 6), snow); c.position.set(x, h - 2 - h * 0.19 + 0.2, z); c.rotation.y = m.rotation.y;
    zH.add(m, c);
  }
  // cradles: Kunti's three at the back, Madri's twins in front; cloth colours echo the god's light
  const CR = [
    { x: -1.7, z: -1.6, cloth: 0xfff6e6 }, // Yudhishthira, Dharma's white
    { x: 0, z: -1.9, cloth: 0x9fd0f0 },    // Bhima, Vayu's pale blue
    { x: 1.7, z: -1.6, cloth: C.turmeric }, // Arjuna, Indra's gold
    { x: -0.85, z: 0.2, cloth: 0xf2b8c8 }, // Nakula, the Ashvins' rose
    { x: 0.85, z: 0.2, cloth: 0xf2b8c8 },  // Sahadeva
  ];
  const cradles = CR.map((c, i) => { const k = makeCradle(0xf1c896, c.cloth); k.root.position.set(c.x, 0, c.z); k.root.rotation.y = -0.08 * c.x; zH.add(k.root); return k; });
  const GOD = [0xfff4e0, 0xbfe6ff, 0xffd060, 0xffc6dc, 0xffc6dc];
  const lights = GOD.map((hex) => { const g = makeGlow(hex, 1.5); zH.add(g); return g; });
  const glowL = new THREE.PointLight(0xffffff, 0, 9, 1.4); zH.add(glowL);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.45, 12, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  zH.add(beam);
  const beam2 = beam.clone(); beam2.material = beam.material.clone(); zH.add(beam2);
  const fall = makeMotes({ n: 80, w: 3, h: 8, d: 3, hex: 0xfff0c0, size: 0.12, rise: 0, fall: 0.9, sway: 0.25 });
  zH.add(fall.root);
  const wind = makeMotes({ n: 90, w: 10, h: 4, d: 6, hex: 0xd6f0ff, size: 0.09, rise: 0.05, sway: 1.4 });
  wind.root.position.set(0, 0.4, -2); zH.add(wind.root);
  const vajra = makeVajra(1.6).root; zH.add(vajra); vajra.traverse((o) => { if (o.isMesh) o.userData.floats = "the thunderbolt"; });
  const flash = makeGlow(0xfff2c8, 7); zH.add(flash);

  // ---- the rock ledge: a flat boulder, dark trees, two eyes in the dark ----
  zR.add(box(50, 0.05, 50, paint(0x5a6a4a), 0, 0.02, -6));
  for (const [x, z, h, hex] of [[-4.5, -6, 8, 0x1f5a3a], [-7.5, -3, 7, 0x245a3a], [4.8, -7, 9, 0x1f5a3a], [8, -3.5, 7, 0x2a6a3a], [0, -12, 10, 0x1f4a3a], [-2.8, -9, 8, 0x245a3a]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zR.add(tr); }
  for (const [x, z, s] of [[-6, 2, 1.4], [6.5, 0.5, 1.6], [-9, -8, 2.2]]) { const rk = ball(s, paint(0x8a8ea0), x, s * 0.3, z); rk.scale.set(s * 1.3, s * 0.8, s); zR.add(rk); }
  const ROCK = paint(0x9a9488);
  const frags = [];
  const boulder = new THREE.Group(); boulder.position.set(0.6, 0, -1.2); zR.add(boulder);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + hash(i, 1), r = 0.25 + 0.75 * hash(i, 2), y = 0.15 + 0.55 * hash(i, 3);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 + 0.2 * hash(i, 4), 0), ROCK);
    m.castShadow = true;
    const base = new THREE.Vector3(Math.cos(a) * r * 1.1, y, Math.sin(a) * r * 0.8);
    m.userData = { base, dir: new THREE.Vector3(Math.cos(a), 0.35 + 0.6 * hash(i, 5), Math.sin(a)).normalize(), spin: 2 + 4 * hash(i, 6) };
    boulder.add(m); frags.push(m);
  }
  const babyCr = makeCradle(0xf1c896, 0x9fd0f0);
  const baby = babyCr.baby; baby.rotation.x = -0.35; zR.add(baby);
  const babyGlow = makeGlow(0xd8f0ff, 1.8); zR.add(babyGlow);
  const dust = makeMotes({ n: 60, w: 3, h: 1.6, d: 2.4, hex: 0xe8e0d0, size: 0.1, rise: 0.25, sway: 0.5 });
  dust.root.position.set(0.6, 0.1, -1.2); zR.add(dust.root);
  const eyes = [-1, 1].map((sx) => { const e = makeGlow(0xffb020, 0.45); e.position.set(0.3 + sx * 0.2, 1.5, -5.6); zR.add(e); return e; });

  // ---- the stream below the hermitage ----
  zS.add(box(50, 0.05, 50, paint(0x6a7a3a), 0, 0.02, -6));
  const river = makeRiver(7, 80, 0x2f7fb8, 0x9fd4f0); river.mesh.position.set(0, 0.07, -5); river.mesh.rotation.z = 1.35; zS.add(river.mesh);
  for (const [x, z, h, hex] of [[-6, -10, 9, 0x2c8a4c], [6, -12, 8, 0x2f9e58], [-8.5, -2, 7, 0x3a7a3a], [8, -3, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zS.add(tr); }
  const pass = makeGlow(0xfff0c0, 0.9); zS.add(pass);

  // ---- the cast (the same dolls as Day 9) ----
  const PSKIN = 0xf6e8d4;
  const pandu = makeDoll({ skin: PSKIN, lower: 0xe9a050, upper: PSKIN, hem: 0xb9814f, band: 0xb9814f, sashAcross: 0xfff6e6, hair: 0x2a1a12, bun: true, tilak: "line", scale: 1.15 });
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const madri = makeDoll({ skin: 0xf3c896, female: true, lower: 0x6a3fb0, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const actors = [pandu, kunti, madri];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAWN = { ...LOOKS.dawn, ground: 0x6a7a3a };
  const EVE = { ...LOOKS.dusk, top: 0x2a2a6a, mid: 0xe08a5a, ground: 0x5a6a3a, sun: [0xff8a3c, 0.8, [-0.2, 0.15, -0.96], 1.0] };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a4a3a, key: [0xc0d0ff, 2.0] };
  const HOLY = { ...LOOKS.dawn, top: 0x3a4a9a, mid: 0xffe0b0, ground: 0x6a7a3a, key: [0xfff0d8, 2.4] };
  const TWI = mixLook(NIGHT, DAWN, 0.45);
  const DARKWOOD = { ...LOOKS.dusk, top: 0x141a3a, mid: 0x5a3a3a, bot: 0x2a2224, fog: [0x2a2224, 18, 110], key: [0xffb080, 1.3], hemi: [0x8a7a90, 0x1a1418, 0.55], ground: 0x3a4a34, stars: 0.1 };
  const DAY = { ...LOOKS.day, top: 0x3a86d6, mid: 0xd6ecfa, ground: 0x6f8a48 };

  // which babies are born by time t (cradle i shows its child after the line that names him)
  const BORN = () => [at(3, 0.6), at(4, 0.7), at(6, 0.65), at(8, 0.7), at(8, 0.7)];
  function nursery(t, all = false) {
    const born = BORN();
    cradles.forEach((k, i) => { k.root.visible = true; k.baby.visible = all || t >= born[i]; k.rock.rotation.z = 0.05 * Math.sin(t * 1.3 + i); });
  }
  // the god's light over cradle i: a glow coming down from the sky to hang over it, with a soft beam
  function godLight(i, t, t0, t1, b = beam) {
    const c = CR[i], u = ramp(t, t0, t1, E.out2), g = lights[i];
    g.visible = true; g.position.set(c.x, lerp(9, 3.1, u), c.z); g.material.opacity = 0.75 * Math.min(1, u * 3);
    b.visible = true; b.position.set(c.x, 6.5, c.z); b.material.color.set(GOD[i]); b.material.opacity = 0.16 * win(t, t0, t1 + 2.5, 0.6);
    glowL.color.set(GOD[i]); glowL.position.set(c.x, g.position.y - 0.6, c.z + 0.6); glowL.intensity = 4 * Math.min(1, u * 2);
  }
  function women(t, kx = -1.6, mx = 1.6, z = -3.4) {
    show(kunti, madri);
    reset(kunti); place(kunti, kx, z, 0.25);
    reset(madri); place(madri, mx, z, -0.25);
  }

  const shots = [
    // 0 the hook: dawn at the hermitage, five cradles, five lights of five colours hanging over them, the queens behind
    { t: 0, z: 0, look: TWI, cam: [[0.2, 4.8, 15.4], [0.1, 4.5, 14.0]], at: [[0, 1.8, -1.6], [0, 1.85, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        nursery(t, true);
        lights.forEach((g, i) => { g.visible = true; g.position.set(CR[i].x, 2.35 + 0.08 * Math.sin(t * 1.4 + i), CR[i].z); g.material.opacity = 0.8; });
        glowL.color.set(0xffe8c0); glowL.position.set(0, 2.6, 0.4); glowL.intensity = 4;
        women(t, -2.3, 2.3, -3.6); express(kunti, "joy", 1); express(madri, "joy", 1);
        gaze(kunti, 0, 1.4, -1.2, 0.8); gaze(madri, 0, 1.4, -1.2, 0.8);
        fall.tick(t, 0.6); fall.root.position.set(0, 0.5, -1);
      } },
    // 1 one of them, as a baby, shattered a rock: the boulder bursts, the child lies unhurt in a pale light
    { t: at(0, 0.6), z: 1, look: DARKWOOD, cam: [[2.4, 2.6, 5.4], [2.0, 2.4, 4.6]], at: [[0.6, 0.8, -1.2], [0.6, 0.8, -1.2]], fov: 36, ease: E.out2,
      act: (t) => { shatter(t, at(0, 0.62)); } },
    // 2 the curse: Pandu the ascetic alone by the fire at dusk, head bowed
    { t: B[1][0] - 0.4, z: 0, look: EVE, cam: [[-1.2, 2.3, 7.6], [-1.0, 2.25, 6.8]], at: [[1.6, 2.2, -3.2], [1.6, 2.15, -3.2]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 2.6;
        show(pandu); reset(pandu); place(pandu, 1.6, -3.2, -0.5); express(pandu, "grief", 1); bow(pandu, 0.22); arms(pandu, 0.25, 0.05, 0.12, 0.05);
        gaze(pandu, 3.4, 0.6, -3.6, 0.6);
      } },
    // 3 Kunti's secret mantra: night, Kunti with joined hands, Pandu turned to her; a small light gathers at her hands
    { t: B[2][0] - 0.4, z: 0, look: NIGHT, cam: [[0.2, 2.45, 6.2], [0.0, 2.4, 5.4]], at: [[1.7, 2.1, -3.0], [1.7, 2.1, -3.0]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 3.2;
        show(kunti, pandu);
        reset(kunti); place(kunti, 1.1, -2.6, 0.2); pray(kunti, ramp(t, B[2][0], B[2][0] + 0.9, E.antic)); express(kunti, "calm", 1); setEyes(kunti, t < at(2, 0.55) ? 0.25 : 1);
        express(kunti, "wonder", ramp(t, at(2, 0.55), at(2, 0.75)), "calm");
        reset(pandu); place(pandu, 3.0, -3.6, -0.9); express(pandu, "calm", 1); gaze(pandu, 1.1, 2.3, -2.6, 1);
        flash.visible = true; flash.scale.setScalar(1.2); flash.position.set(1.2, 1.9, -2.0); flash.material.opacity = 0.45 * ramp(t, B[2][0] + 0.6, at(2, 0.6));
      } },
    // 4 Dharma: a white light comes down over the first cradle; Kunti looks up
    { t: B[3][0] - 0.4, z: 0, look: NIGHT, cam: [[-1.2, 3.2, 9.0], [-1.4, 3.1, 8.0]], at: [[-2.2, 2.3, -2.2], [-2.2, 2.4, -2.2]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(NIGHT, TWI, 0.8 * ramp(t, B[3][0], B[3][1])),
      act: (t) => {
        nursery(t); cradles.forEach((k, i) => (k.root.visible = i === 0));
        godLight(0, t, B[3][0], at(3, 0.55));
        fall.tick(t, 1); fall.root.position.set(CR[0].x, 0.8, CR[0].z);
        show(kunti); reset(kunti); place(kunti, -2.9, -3.0, 0.45); express(kunti, "wonder", ramp(t, B[3][0], B[3][0] + 0.6)); gaze(kunti, CR[0].x, 3.6, CR[0].z, 1);
        express(kunti, "joy", ramp(t, at(3, 0.6), at(3, 0.8)), "wonder"); pray(kunti, ramp(t, at(3, 0.62), at(3, 0.85), E.antic));
      } },
    // 5 Pandu asked for strength: Pandu raises a fist, by the fire at night
    { t: B[4][0] - 0.4, z: 0, look: NIGHT, cam: [[0.6, 2.6, 6.8], [0.4, 2.55, 6.0]], at: [[1.8, 2.45, -3.3], [1.8, 2.45, -3.3]], fov: 36, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t); flight.intensity = 3.0;
        show(pandu); reset(pandu); place(pandu, 1.8, -3.3, -0.35); express(pandu, "stern", 1); arms(pandu, 0.3, 0.05, 0.4 + 0.9 * ramp(t, B[4][0], B[4][0] + 0.8, E.antic), 0.1);
        gaze(pandu, 0, 2.6, 6, 0.7);
      } },
    // 6 Vayu, the wind: the trees bend, motes stream across, a pale blue light sweeps down to the second cradle
    { t: at(4, 0.36), z: 0, look: TWI, cam: [[-0.4, 3.6, 10.4], [-0.6, 3.4, 9.2]], at: [[-0.8, 2.0, -2.2], [-0.8, 2.1, -2.2]], fov: 36, ease: E.out2,
      act: (t) => {
        nursery(t); cradles.forEach((k, i) => (k.root.visible = i <= 1));
        godLight(1, t, at(4, 0.36), at(4, 0.66));
        lights[0].visible = true; lights[0].position.set(CR[0].x, 3.1, CR[0].z); lights[0].material.opacity = 0.4;
        wind.tick(t, 1);
        women(t, -1.9, 2.6, -3.6); madri.root.visible = false; express(kunti, "joy", 1); gaze(kunti, CR[1].x, 2.6, CR[1].z, 1);
      } },
    // 7 a tiger startled her: on the rock ledge, two eyes in the dark trees; Kunti starts up in fear
    { t: B[5][0] - 0.4, z: 1, look: DARKWOOD, cam: [[1.4, 2.7, 7.6], [1.2, 2.65, 6.8]], at: [[-0.6, 2.0, -1.6], [-0.6, 2.0, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.1), jump = win(t, t0, t0 + 0.7, 0.25);
        eyes.forEach((e) => { e.visible = true; e.material.opacity = 0.8 * ramp(t, B[5][0] - 0.2, B[5][0] + 0.4) * (Math.sin(t * 3) > 0.96 ? 0.1 : 1); });
        boulderRest();
        show(kunti); reset(kunti); place(kunti, -0.9, 0.3, 0.35, 0.3 * jump);
        express(kunti, "fear", ramp(t, t0 - 0.1, t0 + 0.25)); arms(kunti, 0.5 + 0.6 * jump, 0.4 * jump, 0.5 + 0.6 * jump, 0.4 * jump); gaze(kunti, 0.3, 1.5, -5.6, 1);
      } },
    // 8 the rock broke into a hundred pieces: the boulder bursts; the baby lies on the rubble unhurt, in a pale light
    { t: at(5, 0.5), z: 1, look: DARKWOOD, cam: [[2.6, 2.8, 5.6], [2.2, 2.6, 4.8]], at: [[0.6, 0.7, -1.2], [0.6, 0.75, -1.2]], fov: 36, ease: E.out2,
      act: (t) => { shatter(t, at(5, 0.62)); } },
    // 9 Indra, king of the gods: thunder light, his thunderbolt turning in the sky, a gold light over the third cradle
    { t: B[6][0] - 0.4, z: 0, look: NIGHT, cam: [[1.6, 2.6, 8.6], [1.5, 2.7, 7.8]], at: [[1.7, 2.0, -1.6], [1.7, 1.95, -1.6]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(NIGHT, { ...TWI, key: [0xffffff, 3.0] }, win(t, B[6][0] - 0.2, B[6][0] + 0.6, 0.25)),
      act: (t) => {
        nursery(t); cradles.forEach((k, i) => (k.root.visible = i === 2 || i === 1));
        godLight(2, t, B[6][0], at(6, 0.55));
        vajra.visible = true; vajra.scale.setScalar(0.6); vajra.position.set(1.7, lerp(2.9, 2.4, ramp(t, B[6][0], at(6, 0.6), E.out2)), -1.6); vajra.rotation.set(0.2, t * 0.8, 0.35);
        flash.visible = true; flash.scale.setScalar(7); flash.position.set(1.7, 5.5, -1.6); flash.material.opacity = 0.35 * win(t, B[6][0] - 0.3, B[6][0] + 0.6, 0.25);
      } },
    // 10 Kunti gives the mantra once to Madri: by the stream, Kunti's hands to Madri's, a small light passing between
    { t: B[7][0] - 0.4, z: 2, look: DAY, cam: [[0.3, 3.6, 8.6], [0.2, 3.5, 7.8]], at: [[0, 1.9, -1.4], [0, 1.9, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const u = ramp(t, at(7, 0.3), at(7, 0.85), E.io);
        show(kunti, madri);
        reset(kunti); place(kunti, -0.85, -1.4, 0.45); express(kunti, "calm", 1); arms(kunti, 1.0, 0.0, 1.0, 0.0); gaze(kunti, 0.85, 2.3, -1.4, 1);
        reset(madri); place(madri, 0.85, -1.4, -0.45); express(madri, "wonder", ramp(t, at(7, 0.5), at(7, 0.8))); arms(madri, 1.0 * u, 0, 1.0 * u, 0); gaze(madri, -0.85, 2.3, -1.4, 1);
        pass.visible = true; pass.position.set(lerp(-0.45, 0.45, u), 1.85, -0.9); pass.material.opacity = 0.5 * win(t, at(7, 0.25), B[7][1] + 0.3, 0.3);
      } },
    // 11 the twin Ashvins: two rose lights side by side come down over the twins' cradles; Madri laughs
    { t: B[8][0] - 0.4, z: 0, look: TWI, cam: [[0.0, 3.0, 8.4], [0.0, 2.9, 7.6]], at: [[0, 1.9, -0.6], [0, 2.0, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        nursery(t); cradles.forEach((k, i) => (k.root.visible = i >= 3));
        godLight(3, t, B[8][0], at(8, 0.55)); godLight(4, t, B[8][0] + 0.15, at(8, 0.6), beam2);
        show(madri); reset(madri); place(madri, 0, -1.9, 0); express(madri, "laugh", ramp(t, at(8, 0.68), at(8, 0.82))); gaze(madri, 0, 1.4, 0.2, 1);
        pray(madri, ramp(t, at(8, 0.7), at(8, 0.9), E.antic));
        fall.tick(t, 0.8); fall.root.position.set(0, 0.6, 0.2);
      } },
    // 12 which birth surprises you most: the five cradles at dawn, five lights over them, the family behind
    { t: B[9][0] - 0.5, z: 0, look: HOLY, cam: [[0.0, 4.6, 14.6], [0.0, 4.7, 15.4]], at: [[0, 1.8, -1.8], [0, 1.85, -1.8]], fov: 36, ease: E.io,
      act: (t) => {
        nursery(t, true);
        lights.forEach((g, i) => { g.visible = true; g.position.set(CR[i].x, 2.35 + 0.08 * Math.sin(t * 1.4 + i), CR[i].z); g.material.opacity = 0.7; });
        women(t, -2.2, 2.2, -3.6); express(kunti, "joy", 1); express(madri, "joy", 1);
        show(pandu); reset(pandu); place(pandu, 0, -4.4, 0); express(pandu, "joy", 1); pray(pandu, ramp(t, B[9][0], B[9][0] + 0.9, E.antic));
        gaze(kunti, 0, 1.4, -1.2, 0.7); gaze(madri, 0, 1.4, -1.2, 0.7);
        fire.root.visible = true; fire.tick(t); flight.intensity = 1.2;
      } },
  ];

  // the boulder whole, the child not there yet
  function boulderRest() {
    boulder.visible = true;
    frags.forEach((m) => { m.position.copy(m.userData.base); m.rotation.set(0, 0, 0); });
  }
  // the boulder bursting from t0: fragments fly out and settle, the child lies on the rubble in a pale light
  function shatter(t, t0) {
    boulder.visible = true;
    const u = clamp((t - t0) / 1.1);
    frags.forEach((m) => {
      const { base, dir, spin } = m.userData, k = E.out2(u);
      m.position.set(base.x + dir.x * 2.2 * k, Math.max(0.18, base.y + dir.y * 1.6 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - 0.6 * u) - 0.3 * k), base.z + dir.z * 1.6 * k);
      m.rotation.set(spin * k, spin * 0.6 * k, 0);
    });
    baby.visible = true; baby.position.set(0.6, lerp(-0.25, -0.45, E.out2(u)), -1.0);
    babyGlow.visible = true; babyGlow.position.set(0.6, 0.9, -0.9); babyGlow.material.opacity = 0.35 + 0.25 * ramp(t, t0, t0 + 0.4);
    flash.visible = true; flash.scale.setScalar(4); flash.position.set(0.6, 1.0, -0.8); flash.material.opacity = 0.4 * win(t, t0 - 0.05, t0 + 0.5, 0.15);
    dust.tick(t, ramp(t, t0, t0 + 0.3) * (1 - 0.6 * ramp(t, t0 + 1.5, t0 + 3)));
  }

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    cradles.forEach((k) => { k.root.visible = false; k.baby.visible = true; k.rock.rotation.set(0, 0, 0); });
    lights.forEach((g) => (g.visible = false));
    beam.visible = beam2.visible = false;
    fall.tick(t, 0); wind.tick(t, 0); dust.tick(t, 0);
    fall.root.position.set(0, 0, 0);
    vajra.visible = false; vajra.scale.setScalar(1); flash.visible = false; flash.scale.setScalar(7);
    fire.root.visible = false; flight.intensity = 0;
    boulder.visible = false; baby.visible = false; babyGlow.visible = false;
    eyes.forEach((e) => (e.visible = false));
    pass.visible = false; glowL.intensity = 0;
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Pandu", pandu], ["Kunti", kunti], ["Madri", madri]] };
}
