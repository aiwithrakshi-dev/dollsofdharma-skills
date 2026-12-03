// Day 1, Mahabharata: Eight gods stole one cow.
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, lacquer, paint, metal, ball, cyl } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeCow, stepLegs, makeRiver, makeFire, makeCloud, makeLink, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day001-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zH = st.zone(); // 0 the hermitage
  const zS = st.zone(); // 1 the sky
  const zR = st.zone(); // 2 the river
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the hermitage ----
  const hut = makeHut(1.25);
  hut.position.set(-5.2, 0, -7.5);
  hut.rotation.y = 0.5;
  zH.add(hut);
  for (const [x, z, h, lf] of [[-10, -11, 8, 0x2c8a4c], [-1.5, -13, 9, 0x23743f], [5.5, -11, 7.5, 0x2c8a4c], [9.5, -5, 8.5, 0x358f52], [-11, -3, 7, 0x23743f], [11, -14, 10, 0x2c8a4c], [-7, -17, 10, 0x358f52], [3, -19, 11, 0x23743f], [8.5, 3.5, 7.5, 0x2c8a4c], [-9.5, 4, 8, 0x358f52]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zH.add(tr);
  }
  const fire = makeFire(0.9);
  fire.root.position.set(-4.4, 0, -2.2);
  const fireLight = new THREE.PointLight(0xff9a4a, 0, 11, 1.6);
  fireLight.position.set(-4.3, 1.0, -2.0);
  const rock = cyl(1.25, 1.5, 0.5, paint(0x8d8478), 0, 0.25, -2.6, 14);
  zH.add(fire.root, fireLight, rock);

  // ---- the sky ----
  const cloudAt = [[0, -0.75, 2.5, 1.5], [-1.25, -0.25, 1.0, 1.2], [1.25, -0.25, 1.0, 1.2], [-2.1, 0.4, -0.6, 1.25], [2.1, 0.4, -0.6, 1.25], [0, 0.8, -0.9, 1.2], [-1.15, 1.6, -2.4, 1.3], [1.15, 1.6, -2.4, 1.3], [-6, -1.2, -6, 2.6], [6.5, -0.6, -8, 3], [0, -2.2, -3, 3.4], [-4, -2.4, 3, 2.6], [4.5, -2.6, 2, 2.8], [0, 3.2, -14, 4]];
  for (const [x, y, z, s] of cloudAt) {
    const c = makeCloud(s);
    c.position.set(x, y, z);
    zS.add(c);
  }

  // ---- the river ----
  const river = makeRiver(15, 220);
  const rh = new THREE.Group();
  rh.rotation.y = Math.PI / 2;
  rh.position.z = -15.5;
  rh.add(river.mesh);
  zR.add(rh);
  for (let i = 0; i < 13; i++) {
    const tr = makeTree(7 + (i % 3) * 1.6, i % 2 ? 0x2c8a4c : 0x23743f);
    tr.position.set(-42 + i * 7 + (i % 2) * 2, 0, -27 - (i % 3) * 3);
    zR.add(tr);
  }
  for (const [x, z, h] of [[-7.5, 1.5, 8], [7, -1, 7], [-9, -5, 6.5], [9.5, 4, 8.5]]) {
    const tr = makeTree(h);
    tr.position.set(x, 0, z);
    zR.add(tr);
  }
  for (let i = 0; i < 16; i++) zR.add(ball(0.22 + (i % 3) * 0.12, paint(0x8d8478), -9 + i * 1.25 + (i % 2) * 0.4, 0.05, -7.6 + (i % 4) * 0.22));
  const rings = [0, 1].map(() => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false }));
    r.rotation.x = Math.PI / 2;
    zR.add(r);
    return r;
  });

  // ---- the cast ----
  const GOD = 0xf7d98c;
  const godMat = lacquer(GOD);
  godMat.emissive = new THREE.Color(0x8a5a10);
  const lowers = [C.vermilion, C.indigo, C.leaf, 0x8a3fb0, 0x1fa3a3, 0xd86a9a, C.turmeric, 0x3f6fd8];
  const vas = lowers.map((lw, k) => {
    const d = makeDoll({ skin: GOD, lower: lw, tilak: "dot", scale: k === 0 ? 1.12 : 1 });
    d.crown = makeCrown(k === 0 ? 1.1 : 0.95);
    d.crownSlot.add(d.crown);
    d.glow = makeGlow(0xffd98a, 3.3);
    d.glow.position.y = 1.5;
    d.root.add(d.glow);
    return d;
  });
  const wife = makeDoll({ skin: GOD, female: true, lower: 0xd8327a, upper: 0x8a1f5a, tilak: "dot" });
  const sage = makeDoll({ skin: C.skin, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", scale: 1.15 });
  const cow = makeCow({});
  cow.glow = makeGlow(0xfff0b0, 3.4);
  cow.glow.position.y = 1.1;
  cow.root.add(cow.glow);
  const rope = makeLink(paint(0xd9c9a0), 0.028);
  const ganga = makeDoll({ skin: 0xfbe6cf, female: true, lower: 0x4fb8e8, upper: 0xeaf7ff, hem: 0xffffff, band: 0xffffff, tilak: "dot", scale: 1.6 });
  ganga.glow = makeGlow(0xbfe6ff, 5.2);
  ganga.glow.position.y = 1.5;
  ganga.root.add(ganga.glow);
  const baby = makeDoll({ skin: C.skin, lower: 0xfff6e6, scale: 0.36 });
  baby.glow = makeGlow(0xffd36a, 5);
  baby.glow.position.y = 1.2;
  baby.root.add(baby.glow);
  const bhishma = makeDoll({ skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, hair: 0xf4f1ea, beard: 0xf4f1ea, tilak: "line", scale: 1.38 });
  bhishma.crownSlot.add(makeCrown(1.05));
  const bw = makeBow(1.2);
  bw.position.set(0, -0.62, 0.06);
  bhishma.armL.add(bw);
  const king = makeDoll({ skin: C.skin, lower: C.maroon, upper: C.turmeric, sashAcross: C.ivory, scale: 1.15 });
  king.crownSlot.add(makeCrown(1));
  const souls = Array.from({ length: 8 }, (_, k) => makeGlow(k === 7 ? 0xffb347 : 0xfff3c4, k === 7 ? 2.6 : 1.9));
  const flash = makeGlow(0xff7a3a, 14);
  const actors = [...vas, wife, sage, cow, ganga, baby, bhishma, king];
  add(...actors, rope, ...souls, flash);
  const everything = [...actors.map((a) => a.root), rope, ...souls, flash, ...rings];
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // The eight walking the cow away, in a file that reads tall in a vertical frame.
  const FILE = [[1.0, 2.5], [1.75, 0.5], [2.0, -1.1], [1.55, -2.6], [0.1, -2.9], [-1.35, -2.7], [-1.7, -4.2], [0.6, -4.5]];
  function theft(t, z0) {
    show(cow, rope, ...vas);
    place(cow, 0, z0, 0);
    stepLegs(cow, t * 8.5, 0.35);
    cow.head.rotation.y = Math.sin(t * 2.1) * 0.25;
    cow.glow.material.opacity = 0.32;
    vas.forEach((d, k) => {
      reset(d);
      place(d, FILE[k][0], z0 + FILE[k][1], k === 0 ? -0.25 : 0);
      walk(d, t * 9 + k * 1.7, 0.8);
      if (k === 0) arms(d, 0.2, 0, -0.9, 0.15);
      if (k === 4) arms(d, 1.4, -0.2, 1.4, -0.2);
      d.head.rotation.y = Math.sin(t * 1.9 + k * 2.3) * 0.5;
      d.glow.material.opacity = 0.3;
      d.crown.rotation.z = 0;
    });
    godMat.emissiveIntensity = 1;
    rope.userData.set(v1.set(0.52, 1.05, z0 + 2.05), v2.set(0, 1.22, z0 + 0.95));
  }
  const STAND = [[0, 0, 2.5], [-1.25, 0.5, 1.0], [1.25, 0.5, 1.0], [-2.1, 1.15, -0.6], [2.1, 1.15, -0.6], [0, 1.55, -0.9], [-1.15, 2.35, -2.4], [1.15, 2.35, -2.4]];
  const COURT = [[-1.3, 0.6], [1.3, 0.6], [-1.3, 1.8], [1.3, 1.8], [-1.3, 3.0], [1.3, 3.0], [-1.3, 4.2], [1.3, 4.2]];
  const BANK = [[0, -4.6], [-1.5, -3.4], [1.5, -3.4], [-2.4, -1.6], [2.4, -1.6], [-1.2, 0.2], [1.2, 0.2], [0, 1.9]];

  const shots = [
    // 0 the hook: eight glowing gods lead a white cow out of the dark
    { t: 0, z: 0, look: LOOKS.night, cam: [[-3.8, 1.7, 6.0], [-3.4, 1.8, 5.5]], at: [[0.75, 2.95, -3.2], [0.85, 2.85, -2.4]], fov: 38,
      act: (t) => { theft(t, lerp(-5.6, -2.4, t / 2.6)); fireLight.intensity = 16; } },
    // 1 the sage's eyes snap open
    { t: 2.6, z: 0, look: LOOKS.night, cam: [[-2.5, 2.25, 2.6], [-2.8, 2.3, 1.35]], at: [[-3.2, 2.72, -2.6], [-3.2, 2.66, -2.6]], fov: 34, ease: E.out2,
      act: (t) => {
        show(sage); reset(sage); place(sage, -3.2, -2.6, 0.12);
        const open = t < 3.5 ? 0 : t < 3.62 ? 1.5 : 1.12;
        setEyes(sage, open);
        sage.head.rotation.y = 0.55 * ramp(t, 4.3, 4.75, E.out);
        sage.root.position.y = 0.5 * 0 + 0.1 * ramp(t, 5.3, 5.9, E.out);
        arms(sage, 0.2 + 1.2 * ramp(t, 5.4, 6.1, E.out), 0, 0.2, 0);
        fireLight.intensity = 22 + 5 * Math.sin(t * 17) + 3 * Math.sin(t * 31);
      } },
    // 2 who they were
    { t: B[1][0] - 0.4, z: 1, look: LOOKS.heaven, noGround: true, cam: [[-2.0, 2.6, 15.6], [1.4, 3.0, 14.2]], at: [[0, 3.55, -0.6], [0, 3.45, -0.6]], fov: 36,
      act: (t) => {
        show(...vas); godMat.emissiveIntensity = 0.9;
        vas.forEach((d, k) => { reset(d); place(d, STAND[k][0], STAND[k][2], 0, STAND[k][1] + 0.07 * Math.sin(t * 1.5 + k * 1.3)); d.glow.material.opacity = 0.3; d.crown.rotation.z = 0; if (k % 2) pray(d, 0.9); else arms(d, 0, 0.35, 0, 0.35); d.head.rotation.y = 0.12 * Math.sin(t * 0.9 + k); });
      } },
    // 3 the wife points at the cow
    { t: B[2][0] - 0.4, z: 0, look: LOOKS.day, cam: [[-2.3, 1.7, 5.6], [-1.7, 1.75, 4.9]], at: [[0.35, 2.3, -1.0], [0.35, 2.2, -1.0]], fov: 38,
      act: (t) => {
        show(cow, wife, vas[0]);
        place(cow, -0.25, 1.0, -0.75); stepLegs(cow, 0, 0); cow.head.rotation.x = 0.3 + 0.14 * Math.sin(t * 2.4); cow.head.rotation.y = 0.2 * Math.sin(t * 0.9); cow.glow.material.opacity = 0.3 + 0.1 * Math.sin(t * 3);
        reset(wife); place(wife, 0.75, -1.5); face(wife, -0.25, 1.0);
        const p = ramp(t, B[2][0] + 0.9, B[2][0] + 1.5, E.back);
        arms(wife, 0, 0, 1.15 * p, 0.1 * p);
        wife.head.rotation.y = 0.65 * win(t, B[2][0] + 2.3, B[2][0] + 3.5, 0.3);
        reset(vas[0]); place(vas[0], 2.05, -2.0); face(vas[0], -0.25, 1.0); vas[0].glow.material.opacity = 0.14; godMat.emissiveIntensity = 0.45; vas[0].crown.rotation.z = 0;
        vas[0].head.rotation.y = -0.55 * win(t, B[2][0] + 2.1, B[2][0] + 3.5, 0.3);
        fireLight.intensity = 0;
      } },
    // 4 so the eight stole it
    { t: B[2][0] + 3.75, z: 0, look: LOOKS.night, cam: [[-4.4, 4.9, 9.6], [-3.6, 4.4, 10.2]], at: [[0.4, 1.9, 0.2], [0.4, 1.8, 2.4]], fov: 38,
      act: (t, u, lt) => { theft(t, lerp(-1.6, 2.4, u)); show(sage); reset(sage); place(sage, -3.2, -2.6, 0.12); setEyes(sage, 0); sage.squash.scale.y = 0.86; fireLight.intensity = 18 + 4 * Math.sin(t * 17); } },
    // 5 the curse
    { t: B[3][0] - 0.4, z: 0, look: LOOKS.dusk, cam: [[0, 3.7, 12.4], [0, 3.3, 11.2]], at: [[0, 3.1, -2.6], [0, 3.15, -2.6]], fov: 36,
      act: (t) => {
        const hit = B[3][0] + 1.55;
        show(sage, ...vas, flash); rock.visible = true; reset(sage); sage.root.scale.setScalar(1.35); place(sage, 0, -2.6, 0, 0.5); setEyes(sage, 1.1);
        arms(sage, 0.15, 0, 2.55 * ramp(t, B[3][0] - 0.1, B[3][0] + 0.5, E.back), 0.1);
        const fall = ramp(t, hit, hit + 1.3);
        vas.forEach((d, k) => { reset(d); place(d, COURT[k][0], COURT[k][1], Math.PI); bow(d, 0.25 + 0.75 * ramp(t, B[3][0] + 0.2 + k * 0.05, hit + 0.5)); d.glow.material.opacity = lerp(0.3, 0.03, fall); d.crown.rotation.z = 0.4 * fall * (k % 2 ? 1 : -1); d.squash.scale.y = 1 - 0.1 * fall; });
        godMat.emissiveIntensity = lerp(1, 0.08, fall);
        flash.position.set(-0.8, 3.7, -2.2); flash.scale.setScalar(9); flash.material.opacity = win(t, hit - 0.15, hit + 0.9, 0.15) * 0.7;
        fireLight.intensity = 0;
      },
      lookAt: (t) => mixLook(LOOKS.dusk, LOOKS.under, 0.4 * ramp(t, B[3][0] + 1.4, B[3][0] + 2.6)) },
    // 6 the fallen gods
    { t: B[3][1] + 0.3, z: 0, look: mixLook(LOOKS.dusk, LOOKS.under, 0.4), cam: [[0, 2.8, -5.8], [0, 2.4, -4.6]], at: [[0, 1.5, 2.4], [0, 1.45, 2.4]], fov: 40,
      act: (t) => { show(...vas); godMat.emissiveIntensity = 0.08; vas.forEach((d, k) => { reset(d); place(d, COURT[k][0] * 0.58, COURT[k][1], Math.PI); bow(d, 0.42); d.glow.material.opacity = 0.03; d.crown.rotation.z = 0.4 * (k % 2 ? 1 : -1); d.squash.scale.y = 0.9; d.head.rotation.x = 0.2; }); } },
    // 7 they beg the river
    { t: B[4][0] - 0.4, z: 2, look: LOOKS.dawn, cam: [[0, 4.6, 10.2], [0, 3.6, 8.4]], at: [[0, 2.9, -12.5], [0, 3.0, -12.5]], fov: 36,
      act: (t) => { bank(t, 1); rise(t); } },
    // 8 Ganga
    { t: B[4][0] + 2.5, z: 2, look: LOOKS.dawn, cam: [[2.2, 3.3, -4.6], [1.2, 3.25, -7.0]], at: [[0, 3.55, -12.5], [0, 3.5, -12.5]], fov: 34,
      act: (t) => { rise(t); ganga.head.rotation.x = 0.3 * win(t, B[4][1] + 1.0, B[4][1] + 1.9, 0.3); } },
    // 9 seven are freed
    { t: B[5][0] - 0.4, z: 2, look: LOOKS.dawn, cam: [0, 1.25, 3.4], at: [[0, 4.2, -12.5], [0, 10.5, -12.5]], fov: 40, ease: E.io,
      act: (t) => {
        rise(t); ganga.head.rotation.x = 0.3 * win(t, B[5][0] + 0.1, B[5][0] + 0.9, 0.25);
        arms(ganga, 0.5, 1.5 * ramp(t, B[5][0] + 0.8, B[5][0] + 1.6));
        souls.forEach((s, k) => {
          s.visible = true;
          if (k === 7) { s.position.set(0.9, 4.6 + 0.2 * Math.sin(t * 3), -11.4); s.material.opacity = 0.9 * ramp(t, B[5][0] + 0.6, B[5][0] + 1.2); return; }
          const tk = B[5][0] + 0.9 + k * 0.36, uu = clamp((t - tk) / 3.4);
          s.position.set((k - 3) * 1.15, 0.4 + E.in2(uu) * 30 + 1.2 * uu, -11.6 - Math.abs(k - 3) * 0.35);
          s.material.opacity = t < tk ? 0 : 0.95;
        });
      } },
    // 10 the eighth must stay
    { t: B[6][0] - 0.4, z: 2, look: LOOKS.dawn, cam: [[2.3, 3.1, -5.2], [1.8, 2.95, -5.8]], at: [[0, 2.75, -11.8], [0, 2.7, -11.6]], fov: 34,
      act: (t) => {
        rise(t);
        const zz = lerp(-12.5, -11.7, ramp(t, B[6][1] + 0.2, B[6][1] + 2.9));
        ganga.root.position.z = zz; arms(ganga, 1.15, -0.25);
        show(baby, souls[7]); reset(baby); place(baby, 0, zz + 1.0, 0, 1.92); pray(baby, 0.6);
        const d = ramp(t, B[6][0] + 0.5, B[6][0] + 3.1, E.io);
        souls[7].position.set(lerp(0.9, 0, d), lerp(5.4, 2.4, d) + 0.12 * Math.sin(t * 3), zz + 1.05); souls[7].material.opacity = 0.95 * (1 - ramp(t, B[6][0] + 3.0, B[6][0] + 3.5));
        baby.glow.material.opacity = 0.9 * win(t, B[6][0] + 2.95, B[6][0] + 4.4, 0.35) + 0.3 * ramp(t, B[6][0] + 3.6, B[6][0] + 4.6);
      },
      lookAt: (t) => mixLook(LOOKS.dawn, LOOKS.day, 0.6 * ramp(t, B[6][1], B[6][1] + 3)) },
    // 11 Bhishma
    { t: B[7][0] - 0.45, z: 2, look: { ...LOOKS.gold, sun: [0xfff1c2, 1, [-0.1, 0.37, -0.93], 1.5] }, cam: [[1.4, 1.0, 12.2], [0.8, 1.2, 10.2]], at: [[0, 2.75, 2], [0, 2.7, 2]], fov: 36, ease: E.out2,
      act: (t) => { show(bhishma); reset(bhishma); place(bhishma, 0, 2, -0.12); arms(bhishma, 0.1, 0.55, 0.2, 0.05); bhishma.head.rotation.y = 0.15; river.tint(0xb07a2a, 0xfff0b8); } },
    // 12 tomorrow
    { t: B[8][0] - 0.45, z: 2, look: LOOKS.night, cam: [[-0.5, 2.6, 10.4], [-0.3, 2.4, 9.2]], at: [[0, 2.9, -9], [0, 2.8, -9]], fov: 36,
      act: (t) => {
        show(ganga, baby, king); reset(ganga); place(ganga, -0.4, -8.6, 2.3, 0.2); arms(ganga, 1.4, -0.15); ganga.glow.material.opacity = 0.8;
        reset(baby); place(baby, 0.46, -9.37, 2.3, 1.95 - 0.3 * ramp(t, B[8][0] + 1.0, B[8][0] + 4.5)); baby.glow.material.opacity = 0.35;
        reset(king); place(king, 1.55, 1.5, Math.PI + 0.12); king.head.rotation.y = 0.1; arms(king, 0.5 * ramp(t, B[8][0] + 1.5, B[8][0] + 2.3), 0, 0, 0);
        river.tint(0x101c44, 0x3a5aa8);
      } },
  ];
  function bank(t, on) {
    show(...vas); godMat.emissiveIntensity = 0.25;
    vas.forEach((d, k) => { reset(d); place(d, BANK[k][0], BANK[k][1], Math.PI); pray(d, 1); bow(d, 0.3 + 0.12 * Math.sin(t * 1.3 + k)); d.glow.material.opacity = 0.08; d.crown.rotation.z = 0; d.squash.scale.y = 0.9; });
  }
  // Ganga comes up out of the water.
  function rise(t) {
    const t0 = B[4][0] + 0.7, u = ramp(t, t0, t0 + 2.0, E.out);
    show(ganga); reset(ganga); place(ganga, 0, -12.5, 0, lerp(-5.6, 0.2, u) + 0.06 * Math.sin(t * 1.4));
    arms(ganga, 0.35, 0.75 * u);
    ganga.glow.material.opacity = 0.85 * u;
    river.tint(0x2f7fb8, 0xffe2b8);
    rings.forEach((r, k) => { const p = ((t - t0) * 0.55 + k * 0.5) % 1; r.visible = t > t0 && t < B[6][1] + 3; r.position.set(0, 0.06, ganga.root.position.z); r.scale.set(1.2 + p * 4.5, 1.2 + p * 4.5, 1); r.material.opacity = 0.55 * (1 - p); });
  }

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    fireLight.intensity = 0;
    rock.visible = false;
    sage.root.scale.setScalar(1.15);
    s.act(t, u, lt);
    river.tick(t);
    fire.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
