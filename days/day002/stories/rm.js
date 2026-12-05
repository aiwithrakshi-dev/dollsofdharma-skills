// Day 2, Ramayana: Is there a perfect man? (Bala Kanda, sarga 1)
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The sixteen qualities are sixteen lamps; each quality Valmiki names is acted by a golden figure nobody can name yet.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeCow, stepLegs, makeCrane, makeRiver, makeFire, makeCloud, makeLotus, makeLink, makeLamp, makePalace, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day002-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zH = st.zone(); // 0 Valmiki's hermitage on the Tamasa
  const zQ = st.zone(); // 1 the question: a stage in the dark
  const zA = st.zone(); // 2 the line of the sun
  const zP = st.zone(); // 3 Ayodhya
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the hermitage ----
  const river = makeRiver(15, 220, 0x2f86c0, 0xffe6bd);
  const rh = new THREE.Group();
  rh.rotation.y = Math.PI / 2;
  rh.position.z = -22;
  rh.add(river.mesh);
  zH.add(rh);
  for (let i = 0; i < 13; i++) {
    const tr = makeTree(7 + (i % 3) * 1.6, i % 2 ? 0x2c8a4c : 0x23743f);
    tr.position.set(-42 + i * 7 + (i % 2) * 2, 0, -33 - (i % 3) * 3);
    zH.add(tr);
  }
  const hut = makeHut(1.25);
  hut.position.set(-5.4, 0, -9.5);
  hut.rotation.y = 0.5;
  zH.add(hut);
  for (const [x, z, h, lf] of [[-9.5, -12, 8, 0x2c8a4c], [-10, -5, 8.5, 0x23743f], [6.2, -11, 9, 0x358f52], [9.5, -6, 8, 0x2c8a4c], [-7, 1.5, 7, 0x358f52], [7.5, 0.5, 9.5, 0x23743f], [3.4, -13, 8, 0x2c8a4c], [5.5, -3.5, 7.5, 0x23743f], [8.5, -9.5, 10, 0x358f52], [-4.5, 9, 8, 0x2c8a4c], [5, 11, 9, 0x23743f]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zH.add(tr);
  }
  const lampsG = new THREE.Group();
  const lamps = Array.from({ length: 16 }, (_, i) => {
    const l = makeLamp(1.15);
    l.root.position.set(((i % 4) - 1.5) * 0.5, 0, -2.4 - Math.floor(i / 4) * 0.5);
    l.root.rotation.y = hash(i) * 6;
    lampsG.add(l.root);
    return l;
  });
  zH.add(lampsG);

  // ---- the question ----
  zQ.add(cyl(3.5, 3.7, 0.2, metal(0x2a2440, 0.25), 0, -0.1, 0, 40));
  const ring = Array.from({ length: 16 }, (_, i) => {
    const l = makeLamp(1.2), a = Math.PI / 2 - (i / 16) * Math.PI * 2;
    l.root.position.set(Math.cos(a) * 2.75, 0, Math.sin(a) * 2.75);
    l.root.rotation.y = -a;
    zQ.add(l.root);
    return l;
  });
  const fires = [[-1.35, 0.7], [1.35, 0.7], [-0.95, -1.1], [0.95, -1.1]].map(([x, z]) => { const f = makeFire(1.15); f.root.position.set(x, 0, z); zQ.add(f.root); return f; });
  const redLight = new THREE.PointLight(0xff4a2a, 0, 14, 1.6);
  redLight.position.set(0, 2.2, 1.6);
  const heaven = new THREE.Group();
  const GODS = [[0, 4.5, -4.2], [-1.3, 3.8, -3.2], [1.3, 3.8, -3.2]];
  for (const [x, y, z] of GODS) { const c = makeCloud(1.15); c.position.set(x, y - 0.75, z); heaven.add(c); }
  const lotus = makeLotus(1.7);
  lotus.position.y = 0.02;
  zQ.add(redLight, heaven, lotus);

  // ---- the line of the sun ----
  zA.add(cyl(2.2, 2.5, 0.3, lacquer(C.turmeric), 0, 0.15, 0, 28), cyl(1.6, 1.9, 0.26, lacquer(C.vermilion), 0, 0.42, 0, 28));
  zA.add(box(2.2, 0.04, 22, lacquer(0x9a1f2c), 0, 0.02, -12));

  // ---- Ayodhya ----
  zP.add(makePalace());
  const cradle = new THREE.Group();
  cradle.add(box(1.0, 0.36, 0.56, lacquer(C.vermilion), 0, -0.68, 0), box(1.06, 0.06, 0.62, metal(C.gold), 0, -0.48, 0), box(0.86, 0.08, 0.44, lacquer(0xfff6e6), 0, -0.5, 0));
  for (const sx of [-1, 1]) cradle.add(cyl(0.012, 0.012, 0.5, paint(0xd9c9a0), sx * 0.46, -0.24, 0, 5));
  const stand = new THREE.Group();
  stand.add(box(1.9, 0.5, 1.3, lacquer(C.maroon), 0, 0.25, 0), box(2.0, 0.06, 1.4, metal(C.gold), 0, 0.52, 0));
  for (const sx of [-1, 1]) stand.add(cyl(0.035, 0.045, 1.35, metal(C.gold), sx * 0.66, 1.18, 0, 8), ball(0.07, metal(C.gold), sx * 0.66, 1.88, 0));
  const bar = cyl(0.03, 0.03, 1.32, metal(C.gold), 0, 1.8, 0, 8);
  bar.rotation.z = Math.PI / 2;
  stand.add(bar);

  // ---- the cast ----
  const sageLook = { skin: C.skin, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x3a3035, beard: 0x3a3035, bun: true, tilak: "line", scale: 1.15 };
  const val = makeDoll(sageLook);
  const narada = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: C.turmeric, band: C.turmeric, sashAcross: C.turmeric, bun: true, tilak: "line", scale: 1.05 });
  const veena = new THREE.Group();
  veena.add(cyl(0.035, 0.035, 1.5, lacquer(C.wood), 0, 0.3, 0, 8), ball(0.2, lacquer(C.turmeric), 0, -0.4, 0), ball(0.14, lacquer(C.turmeric), 0, 0.95, 0));
  veena.position.set(0, -0.55, 0.1);
  veena.rotation.x = 0.5;
  narada.armL.add(veena);
  const GOD = 0xf7d98c;
  const figMat = lacquer(GOD);
  figMat.emissive = new THREE.Color(0x8a5a10);
  const fig = makeDoll({ skin: GOD, lower: 0xe2a93a, upper: 0xf0c860, hem: C.gold, band: C.gold, scale: 1.3 });
  fig.glow = makeGlow(0xffd98a, 4.2);
  fig.glow.position.y = 1.6;
  fig.root.add(fig.glow);
  const fbow = makeBow(1.15);
  fbow.position.set(0, -0.62, 0.06);
  fig.armL.add(fbow);
  const ravana = makeDoll({ skin: 0x5a2434, lower: 0x1a1216, upper: 0x3a1622, hem: C.gold, sashAcross: C.gold, beard: C.ink, stern: true, tilak: "line", scale: 2.5 });
  ravana.crownSlot.add(makeCrown(1.15));
  ravana.glow = makeGlow(0xff3a1a, 5);
  ravana.glow.position.y = 1.6;
  ravana.root.add(ravana.glow);
  const guru = makeDoll({ ...sageLook, hair: 0xf1ede4, beard: 0xf1ede4, lower: 0xfff6e6, scale: 1.2 });
  const calf = makeCow({ hex: 0xfff3e0, bell: true });
  calf.root.scale.setScalar(0.6);
  const crane = makeCrane();
  crane.root.scale.setScalar(1.1);
  const leaf = box(0.9, 0.03, 0.34, paint(0xe9d9a8), 0, 0, 0);
  const leaves = new THREE.Group();
  for (let i = 0; i < 5; i++) leaves.add(box(0.9, 0.035, 0.34, paint(i % 2 ? 0xe9d9a8 : 0xdcc890), 0, 0.02 + i * 0.04, 0));
  const gods = GODS.map((_, k) => {
    const d = makeDoll({ skin: GOD, lower: [C.vermilion, C.indigo, C.leaf][k], tilak: "dot", scale: 1 });
    d.crownSlot.add(makeCrown(0.95));
    return d;
  });
  const halo = makeGlow(0xfff0b0, 3.4);
  const beam = makeLink(glowMat(0xfff3c4), 0.05);
  const streaks = Array.from({ length: 12 }, () => makeLink(glowMat(0xdfe8ff), 0.018));
  const flames = Array.from({ length: 16 }, () => makeGlow(0xffd76a, 0.55));
  const one = makeGlow(0xfff0b0, 3.2);
  const elders = [[C.maroon, 0xf1ede4], [C.indigo, 0x9a9aa0], [C.leaf, 0x3a3035], [C.vermilion, 0x3a3035]].map(([lw, hr]) => {
    const d = makeDoll({ skin: C.skin, lower: lw, upper: 0xf3e6c8, sashAcross: C.gold, hair: hr, beard: hr, tilak: "line", scale: 1.2 });
    d.crownSlot.add(makeCrown(1));
    return d;
  });
  const rama = makeDoll({ skin: 0x3f78c8, lower: C.turmeric, hem: C.vermilion, band: C.vermilion, sashAcross: C.gold, tilak: "line", scale: 1.38 });
  rama.crown = makeCrown(1.05);
  rama.crownSlot.add(rama.crown);
  const rbow = makeBow(1.2);
  rbow.position.set(0, -0.62, 0.06);
  rama.armL.add(rbow);
  const sita = makeDoll({ skin: 0xf6d2a8, female: true, lower: C.vermilion, upper: 0xf2b01e, hem: C.gold, tilak: "dot", scale: 1.2 });
  const garland = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 20), lacquer(0xff8a3c));
  const laksh = makeDoll({ skin: C.skin, lower: C.leaf, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.25 });
  const lbow = makeBow(1.1);
  lbow.position.set(0, -0.62, 0.06);
  laksh.armL.add(lbow);
  const great = makeBow(2.1);
  const arrow = makeLink(glowMat(0xfff0b0), 0.045);
  const flash = makeGlow(0xfff0c0, 7);
  const dash = makeDoll({ skin: C.skin, lower: C.maroon, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", stern: true, scale: 1.25 });
  dash.crownSlot.add(makeCrown(1.05));
  const petals = Array.from({ length: 14 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.4));
  const actors = [val, narada, fig, ravana, guru, calf, crane, ...gods, ...elders, rama, sita, laksh, dash];
  add(...actors, leaf, leaves, halo, beam, ...streaks, ...flames, one, garland, great, arrow, flash, cradle, stand, ...petals);
  const everything = [...actors.map((a) => a.root), leaf, leaves, halo, beam, ...streaks, ...flames, one, garland, great, arrow, flash, cradle, stand, ...petals];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

  // The two sages at the hermitage, turned a little to the camera.
  const VX = -0.9, NX = 0.9, SZ = -5.8;
  function sages() {
    show(val, narada);
    reset(val); place(val, VX, SZ, Math.PI / 2 - 0.62);
    reset(narada); place(narada, NX, SZ, -Math.PI / 2 + 0.62); arms(narada, 0.6, 0.2, 0, 0);
  }
  const lit = (set, n, t) => set.forEach((l, i) => l.set(typeof n === "function" ? n(i) : i < n ? 1 : 0, t, i * 1.7));
  // The golden figure alone on the stage, `n` lamps burning round him.
  function stage(t, n, x = 0, z = 0, yaw = 0) {
    show(fig); reset(fig); place(fig, x, z, yaw); fig.glow.material.opacity = 0.22; fbow.visible = false;
    lit(ring, n, t);
  }
  const QC = { cam: [[0, 2.4, 10.2], [0, 2.4, 9.6]], at: [[0, 3.4, 0], [0, 3.35, 0]], fov: 36 };
  // syllable timing inside a spoken line
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const tBrave = at(2, 0.47), tTrue = at(2, 0.56), tGrate = at(2, 0.68), tFirm = at(2, 0.8);
  const tLearn = at(3, 0.46), tFair = at(3, 0.62), tGods = at(4, 0.43);
  const M = B[8][0] - 0.4, MS = (B[9][0] - 0.45 - M) / 4; // the four pictures of the whole story

  const shots = [
    // 0 the hook: two sages, and sixteen lamps lighting one by one
    { t: 0, z: 0, look: mixLook(LOOKS.night, LOOKS.dawn, 0.5), cam: [[0, 4.7, 6.5], [0, 4.4, 5.5]], at: [0, 2.27, -4.5], fov: 36,
      act: (t) => {
        sages(); lit(lamps, (i) => ramp(t, 0.1 + i * 0.2, 0.3 + i * 0.2, E.back), t);
        arms(val, 0.15, 0, 1.0 * ramp(t, 0.2, 0.9), 0.3); val.head.rotation.x = 0.25;
        narada.head.rotation.x = 0.25; narada.head.rotation.z = 0.08 * Math.sin(t * 1.2);
      } },
    // 1 is there a perfect man? a golden figure with his back to us
    { t: 3.75, z: 1, look: LOOKS.night, noGround: true, cam: [[0.8, 2.3, 9.4], [0.3, 2.4, 7.6]], at: [[0, 3.5, 0], [0, 3.45, 0]], fov: 36, ease: E.out2,
      act: (t) => { stage(t, 0, 0, 0, Math.PI - 0.5 * ramp(t, 3.9, 5.5)); fig.glow.material.opacity = 0.3; figMat.emissiveIntensity = 0.5; fig.head.rotation.y = -0.5 * ramp(t, 4.3, 5.4); } },
    // 2 before he wrote a word: Narada comes to the hermitage
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[2.4, 2.9, 6.6], [1.9, 2.8, 5.2]], at: [[0.5, 3.0, -6.6], [0.3, 2.95, -6.2]], fov: 36,
      act: (t) => {
        sages(); const u = ramp(t, B[1][0] - 0.4, B[1][0] + 2.1, E.out2);
        place(narada, lerp(3.6, NX, u), lerp(-10.5, SZ, u)); face(narada, VX, SZ); walk(narada, t * 7, 1 - u); arms(narada, 0.6, 0.2, 0.35 * (1 - u), 0);
        face(val, narada.root.position.x, narada.root.position.z); pray(val, ramp(t, B[1][0] - 0.2, B[1][0] + 0.6)); bow(val, 0.5 * win(t, B[1][0] + 1.5, B[1][0] + 2.9, 0.4));
      } },
    // 3 Valmiki asks
    { t: B[1][0] + 2.5, z: 0, look: LOOKS.dawn, cam: [[0, 2.4, 3.1], [0, 2.4, 2.5]], at: [[0, 2.8, SZ], [0, 2.78, SZ]], fov: 36,
      act: (t) => {
        sages(); pray(val, 1 - ramp(t, B[1][0] + 2.6, B[1][0] + 3.2)); arms(narada, 0.6, 0.2, 2.0 * win(t, B[1][0] + 2.7, B[1][0] + 4.2, 0.4), 0.1);
        val.head.rotation.x = -0.1;
      } },
    // 4 is there anyone in the world today
    { t: B[2][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[2.5, 2.2, -0.2], [2.2, 2.2, -0.8]], at: [[VX + 0.15, 2.85, SZ], [VX + 0.15, 2.8, SZ]], fov: 36,
      act: (t) => {
        sages(); const g = ramp(t, B[2][0] - 0.1, B[2][0] + 0.6, E.back);
        arms(val, 0.2, 0, 1.15 * g + 0.08 * Math.sin(t * 5), 0.3 * g); val.head.rotation.x = -0.12 * g; val.head.rotation.y = 0.25 * Math.sin((t - B[2][0]) * 1.6);
      } },
    // 5 brave
    { t: tBrave - 0.1, z: 1, look: mixLook(LOOKS.night, LOOKS.under, 0.55), noGround: true, cam: [0, 2.4, 10.2], at: [0, 3.9, -1], fov: 38,
      act: (t) => {
        stage(t, 1, 0.5, 1.0, Math.PI - 0.3); fbow.visible = true; arms(fig, 1.7, 0.1, 0.5, 0.1);
        show(ravana); reset(ravana); place(ravana, -0.35, -3.0, 0.1); arms(ravana, 2.2, 0.5); ravana.glow.material.opacity = 0.35; ravana.tilt.rotation.x = 0.12;
      } },
    // 6 truthful
    { t: tTrue - 0.1, z: 1, look: LOOKS.night, noGround: true, ...QC,
      act: (t) => {
        stage(t, 2); arms(fig, 0.95, -0.32, 2.6, 0.12);
        show(halo); halo.position.set(-0.86, 2.62, 0.5); halo.scale.setScalar(1.5 + 0.15 * Math.sin(t * 9)); halo.material.opacity = 0.7;
      } },
    // 7 grateful
    { t: tGrate - 0.1, z: 1, look: LOOKS.night, noGround: true, ...QC,
      act: (t) => {
        stage(t, 3, -1.05, 0.4, Math.PI / 2 - 0.55); pray(fig, 1); bow(fig, 0.6 * ramp(t, tGrate - 0.1, tGrate + 0.3, E.out));
        show(guru); reset(guru); place(guru, 1.05, -0.3, -Math.PI / 2 + 0.55); arms(guru, 0.1, 0, 1.9, 0.15);
      } },
    // 8 firm in his vows: the wind takes everything but him
    { t: tFirm - 0.1, z: 1, look: LOOKS.night, noGround: true, cam: [[0, 2.4, 10.2], [0, 2.4, 8.8]], at: [[0, 3.4, 0], [0, 3.35, 0]], fov: 36,
      act: (t) => {
        stage(t, 4); pray(fig, 1); setEyes(fig, 0.2); fig.tilt.rotation.z = 0.012 * Math.sin(t * 9);
        lit(ring, (i) => (i < 4 ? 0.75 + 0.35 * Math.sin(t * 23 + i * 2) : 0), t);
        streaks.forEach((s, i) => {
          s.visible = true;
          const x = ((t * 15 + hash(i) * 13) % 13) - 6.5, y = 0.7 + hash(i, 1) * 4.2, z = -1.6 + hash(i, 2) * 3.4;
          s.userData.set(v1.set(x, y, z), v2.set(x + 1.3 + hash(i, 3), y + 0.04, z));
        });
      } },
    // 9 kind to every creature
    { t: B[3][0] - 0.4, z: 1, look: mixLook(LOOKS.night, LOOKS.dawn, 0.35), noGround: true, cam: [[0.3, 2.5, 10.2], [0, 2.5, 9.4]], at: [[0, 2.75, 0.2], [0, 2.7, 0.2]], fov: 36,
      act: (t) => {
        stage(t, 5, 0.2, 0, 0.3); fig.squash.scale.y = 0.86; arms(fig, 1.0, 0.25, 0.25, 0.05); fig.head.rotation.x = 0.28; fig.head.rotation.y = 0.3;
        show(calf, crane);
        place(calf, -0.9, 1.15, 2.3); stepLegs(calf, 0, 0); calf.head.rotation.x = -0.25 + 0.12 * Math.sin(t * 2.6); calf.head.rotation.y = 0.2 * Math.sin(t * 1.1);
        const k = ramp(t, B[3][0] - 0.4, B[3][0] + 0.9, E.out);
        place(crane, lerp(2.6, 1.05, k), 0.6, -1.9, 1.6 * (1 - k)); crane.setWings(k > 0.95 ? 1 : 0.1, 0.5 * Math.sin(t * 14)); crane.neck.rotation.x = 0.18 + 0.25 * win(t, B[3][0] + 1.1, B[3][0] + 2.0, 0.3);
      } },
    // 10 learned
    { t: tLearn - 0.1, z: 1, look: LOOKS.night, noGround: true, ...QC,
      act: (t) => {
        stage(t, 6); fig.squash.scale.y = 0.84; arms(fig, 1.12, -0.22); fig.head.rotation.x = 0.32;
        show(leaf, leaves); leaf.position.set(0, 1.36, 0.9); leaf.rotation.set(0.95, 0, 0); leaves.position.set(0.95, 0, 1.5); leaves.rotation.y = 0.3;
      } },
    // 11 beautiful to look at
    { t: tFair - 0.1, z: 1, look: mixLook(LOOKS.night, LOOKS.gold, 0.25), noGround: true, cam: [[1.5, 2.5, 8.6], [0.7, 2.6, 7.0]], at: [[0, 3.5, 0], [0, 3.45, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        stage(t, 7, 0, 0, lerp(-0.55, 0.12, ramp(t, tFair - 0.1, tFair + 1.8, E.out2))); figMat.emissiveIntensity = 1.25; fig.glow.material.opacity = 0.3;
        arms(fig, 0.15, 0.3); lotus.visible = true; show(halo); halo.position.set(0, 2.6, -0.9); halo.scale.setScalar(3.4); halo.material.opacity = 0.42 + 0.06 * Math.sin(t * 2);
      } },
    // 12 who has conquered his anger: the fires go down
    { t: B[4][0] - 0.4, z: 1, look: LOOKS.under, noGround: true, cam: [[0, 2.4, 10.4], [0, 2.4, 9.6]], at: [[0, 3.4, 0], [0, 3.35, 0]], fov: 36,
      act: (t) => {
        const c = ramp(t, B[4][0] + 0.2, tGods - 0.5);
        stage(t, 8); arms(fig, 0.5 * (1 - c), 0.55 * (1 - c) + 0.1); setEyes(fig, 0.15 + 0.9 * ramp(t, tGods - 0.6, tGods - 0.2));
        fires.forEach((f, i) => { f.root.visible = true; f.root.scale.setScalar(1.15 * (1 - 0.86 * c)); f.tick(t, i * 2); });
        redLight.intensity = 11 * (1 - c);
      },
      lookAt: (t) => mixLook(LOOKS.under, LOOKS.night, ramp(t, B[4][0] + 0.2, tGods - 0.5)) },
    // 13 yet whom even the gods fear in battle
    { t: tGods - 0.1, z: 1, look: LOOKS.heaven, noGround: true, cam: [[0.9, 1.3, 8.6], [0.6, 1.4, 7.6]], at: [[0, 4.2, -2], [0, 4.4, -2]], fov: 40,
      act: (t) => {
        const d = ramp(t, tGods, tGods + 0.7, E.out), r = ramp(t, tGods + 0.6, tGods + 1.1, E.back);
        stage(t, 9, 0, 1.5, Math.PI); fbow.visible = true; fbow.userData.setDraw(d); arms(fig, 2.15, 0.05, 1.0 + 0.7 * d, 0.3); fig.tilt.rotation.x = -0.12;
        heaven.visible = true;
        gods.forEach((g, k) => { show(g); reset(g); place(g, GODS[k][0], GODS[k][2], 0, GODS[k][1] + 0.06 * Math.sin(t * 1.5 + k)); g.tilt.rotation.x = -0.32 * r; arms(g, 2.3 * r, 0.35 * r); setEyes(g, 1 + 0.4 * r); });
        show(flash); flash.position.set(0, 6.5, -6); flash.material.opacity = 0.5 * win(t, tGods + 0.55, tGods + 1.2, 0.12);
      } },
    // 14 he named sixteen qualities
    { t: B[5][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[0, 3.9, 3.0], [0, 3.5, 2.2]], at: [0, 0.9, -3.4], fov: 36, ease: E.out2,
      act: (t) => { sages(); lit(lamps, (i) => 1 + 0.45 * win(t, B[5][0] + i * 0.1, B[5][0] + 0.35 + i * 0.1, 0.12), t); arms(val, 1.0, 0.2, 1.0, 0.2); } },
    // 15 Narada was glad
    { t: B[6][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[-2.5, 2.1, -0.2], [-2.2, 2.1, -0.8]], at: [[NX - 0.15, 2.85, SZ], [NX - 0.15, 2.8, SZ]], fov: 36,
      act: (t) => {
        sages(); lit(lamps, 16, t);
        setEyes(narada, 1 - 0.85 * win(t, B[6][0] + 0.1, B[6][0] + 1.3, 0.25)); narada.head.rotation.x = 0.16 * win(t, B[6][0] + 0.2, B[6][0] + 1.2, 0.3);
        narada.head.rotation.y = 0.22 * Math.sin((t - B[6][0]) * 4) * win(t, B[6][0] + 1.5, B[6][0] + 3.0, 0.3);
        arms(narada, 0.6 + 0.1 * Math.sin(t * 6), 0.2, 0.5 + 0.2 * Math.sin(t * 6), 0.05);
      } },
    // 16 but there is one: the sixteen flames rise and become a single light
    { t: B[6][0] + 2.75, z: 0, look: LOOKS.dawn, cam: [[0, 4.4, 5.5], [0, 3.4, 6.2]], at: [[0, 2.27, -4.5], [0, 4.6, -5.5]], fov: 36, ease: E.io,
      act: (t) => {
        const t0 = B[6][0] + 3.1;
        sages(); arms(narada, 0.6, 0.2, 2.5 * ramp(t, t0 - 0.1, t0 + 0.45, E.back), 0.1);
        val.head.rotation.x = narada.head.rotation.x = -0.3 * ramp(t, t0 + 0.4, t0 + 1.2);
        lit(lamps, (i) => 1 - ramp(t, t0 + i * 0.05, t0 + 0.25 + i * 0.05), t);
        const gather = ramp(t, t0 + 1.7, t0 + 2.3);
        flames.forEach((f, i) => {
          const u = ramp(t, t0 + i * 0.05, t0 + 1.6 + i * 0.05, E.io), lp = lamps[i].root.position;
          f.visible = u > 0 && gather < 1;
          f.position.set(lerp(lp.x, 0.5 * Math.cos(i * 2.4), u), lerp(0.3, 6.6 + 0.5 * Math.sin(i * 1.7), u), lerp(lp.z, -7.5, u));
          f.material.opacity = 0.9 * (1 - gather);
        });
        show(one); one.position.set(0, 6.6, -7.5); one.scale.setScalar(3.2 * (0.6 + 0.4 * gather) * (1 + 0.06 * Math.sin(t * 5))); one.material.opacity = 0.9 * gather;
      } },
    // 17 the line of Ikshvaku: kings back to the sun
    { t: B[7][0] - 0.4, z: 2, look: { ...LOOKS.gold, sun: [0xfff1c2, 1, [0, 0.07, -1], 2.1] }, keyDir: [0.3, 0.55, 0.78], cam: [[0, 5.4, 10.4], [0, 5.0, 9.0]], at: [[0, 2.5, -8], [0, 2.4, -8]], fov: 36,
      act: (t) => {
        elders.forEach((d, k) => {
          show(d); reset(d); place(d, [-0.35, 0.5, -1.0, 1.15][k], -15.5 + k * 3.6, k % 2 ? -0.2 : 0.2);
          pray(d, ramp(t, B[7][0] - 0.2 + k * 0.3, B[7][0] + 0.3 + k * 0.3)); bow(d, 0.3 * ramp(t, B[7][0] + 0.2 + k * 0.3, B[7][0] + 0.8 + k * 0.3));
        });
        const u = ramp(t, B[7][0] - 0.3, B[7][0] + 1.9, E.io);
        show(one); one.position.set(0, lerp(7.5, 3.3, u), lerp(-19, 0, u)); one.scale.setScalar(2.8); one.material.opacity = 0.9;
      } },
    // 18 Rama
    { t: at(7, 0.52), z: 2, look: { ...LOOKS.gold, sun: [0xfff1c2, 1, [-0.1, 0.37, -0.93], 1.5] }, cam: [[1.4, 1.0, 12.6], [0.8, 1.2, 10.6]], at: [[0, 3.75, 0], [0, 3.65, 0]], fov: 36, ease: E.out2,
      act: (t, u, lt) => {
        show(rama); reset(rama); place(rama, 0, 0, -0.1, 0.55); arms(rama, 0.1, 0.55, 0.2, 0.05); rama.head.rotation.y = 0.12;
        show(one); one.position.set(0, 3.3, 0.4); one.scale.setScalar(2.8 + 6 * ramp(lt, 0, 0.5)); one.material.opacity = 0.9 * (1 - ramp(lt, 0.05, 0.6));
        flames.forEach((f, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.9; f.visible = true; f.position.set(Math.cos(a) * 1.75, 2.9 + 1.5 * Math.sin(a + 0.6), Math.sin(a) * 1.75); f.material.opacity = 0.75 * ramp(lt, 0.3, 0.9); });
      } },
    // 19 the whole story, start to finish: the bow
    { t: M, z: 3, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0.2, 2.4, 6.8], [0.2, 2.4, 6.0]], at: [[0.15, 3.5, -4.2], [0.15, 3.45, -4.2]], fov: 36,
      act: (t, u, lt) => {
        const pull = ramp(lt, 0.1, 0.7, E.in2), snap = ramp(lt, 0.72, 0.8);
        show(rama, sita, great, garland, flash); reset(rama); place(rama, -0.7, -4.2, 0.35); rbow.visible = false; arms(rama, 1.35, -0.1);
        great.position.set(-0.38, 1.8, -3.35); great.rotation.set(0, -0.5, 0.1 * pull + 0.45 * snap); great.userData.setDraw(0.9 * pull * (1 - snap));
        flash.position.set(0.1, 3.9, -3.3); flash.scale.setScalar(3.2); flash.material.opacity = 0.6 * win(lt, 0.7, 1.15, 0.12);
        reset(sita); place(sita, 1.0, -5.0, -0.35); arms(sita, 1.15, -0.2); garland.position.set(0.74, 1.78, -4.25); garland.rotation.set(0.4, -0.35, 0);
      } },
    // 20 the forest
    { t: M + MS, z: 0, look: LOOKS.dusk, cam: [[-3.2, 2.4, 5.6], [-3.8, 2.4, 5.1]], at: [[0.4, 3.0, -6], [0.1, 3.0, -6]], fov: 38,
      act: (t, u, lt) => {
        lampsG.visible = false; rama.crown.visible = false;
        [rama, sita, laksh].forEach((d, k) => { show(d); reset(d); place(d, -0.5 + k * 1.4 - lt * 0.9, -4.6 - k * 0.9, -1.1); walk(d, t * 8 + k * 2, 0.9); });
      } },
    // 21 the war
    { t: M + 2 * MS, z: 1, look: mixLook(LOOKS.night, LOOKS.under, 0.7), noGround: true, cam: [0, 2.4, 10.2], at: [0, 3.9, -1], fov: 38,
      act: (t, u, lt) => {
        lit(ring, 0, t); fires.forEach((f, i) => { f.root.visible = true; f.root.scale.setScalar(1.3); f.tick(t, i * 2); }); redLight.intensity = 10;
        show(rama, ravana, arrow, flash); reset(rama); place(rama, 0.55, 1.1, Math.PI - 0.3); rbow.userData.setDraw(1 - ramp(lt, 0.55, 0.62)); arms(rama, 1.7, 0.1, 1.5, 0.3);
        reset(ravana); place(ravana, -0.35, -3.0, 0.1); arms(ravana, 2.2, 0.5); ravana.glow.material.opacity = 0.35; ravana.tilt.rotation.x = -0.35 * ramp(lt, 0.75, 1.2, E.out);
        const f = ramp(lt, 0.58, 0.78);
        arrow.visible = f > 0 && f < 1; arrow.userData.set(v1.set(lerp(0.45, -0.3, f), lerp(2.4, 4.6, f), lerp(0.6, -2.4, f)), v2.set(lerp(0.4, -0.35, f), lerp(2.55, 4.75, f), lerp(0.1, -2.9, f)));
        flash.position.set(-0.35, 4.6, -2.4); flash.scale.setScalar(6); flash.material.opacity = 0.8 * win(lt, 0.74, 1.2, 0.1);
      } },
    // 22 the crown
    { t: M + 3 * MS, z: 3, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0, 2.6, 0.8], [0, 2.6, -0.4]], at: [[0, 3.5, -11.4], [0, 3.45, -11.4]], fov: 36,
      act: (t, u, lt) => {
        show(rama, sita); reset(rama); place(rama, -0.72, -11.4, 0.1); arms(rama, 0.1, 0.5, 0.2, 0.05);
        reset(sita); place(sita, 0.78, -11.4, -0.1); pray(sita, 0.8);
        petals.forEach((p, k) => { p.visible = true; const y = 7 - ((lt * 2.2 + hash(k, 2) * 7) % 7); p.position.set((hash(k) - 0.5) * 3.6, y, -11 + (hash(k, 1) - 0.5) * 3); p.material.opacity = 0.7 * clamp(y / 2); });
      } },
    // 23 tomorrow: a king, a throne room, an empty cradle
    { t: B[9][0] - 0.45, z: 3, look: mixLook(LOOKS.gold, LOOKS.dusk, 0.55), keyDir: [0.35, 0.6, 0.72], cam: [[-0.8, 3.4, 3.2], [-0.7, 3.2, 2.0]], at: [[-0.1, 3.0, -5.8], [-0.1, 2.95, -5.8]], fov: 36,
      act: (t) => {
        const t0 = B[9][0];
        show(dash, cradle, stand); stand.position.set(-0.4, 0, -4.9); cradle.position.set(-0.4, 1.8, -4.9);
        cradle.rotation.z = 0.1 * Math.sin((t - t0) * 2.1) * ramp(t, t0 + 1.2, t0 + 2.0);
        reset(dash); place(dash, 0.75, -6.6, -0.45); arms(dash, 0.15, 0, 1.0 * ramp(t, t0 + 0.6, t0 + 1.4), 0.25);
        dash.head.rotation.x = 0.3; dash.head.rotation.y = -0.15;
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    lampsG.visible = true; heaven.visible = false; lotus.visible = false; redLight.intensity = 0;
    for (const f of fires) f.root.visible = false;
    lit(lamps, 0, t); lit(ring, 0, t);
    for (const d of [fig, narada, val, ...gods]) setEyes(d, 1);
    figMat.emissiveIntensity = 0.95; fbow.userData.setDraw(0); rbow.visible = true; rbow.userData.setDraw(0); rama.crown.visible = true;
    s.act(t, u, lt);
    river.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
