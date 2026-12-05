// Day 4, Mahabharata: Bhishma carries off three princesses (Adi Parva, Sambhava Parva, section 102).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeFire, makeLink, makePalace, makeRig, makeBanner, place, face, arms, pray, bow, walk, reset, idle } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day004-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zH = st.zone(); // 0 the svayamvara hall at Kashi
  const zP = st.zone(); // 1 the palace at Hastinapura
  const zR = st.zone(); // 2 the open road
  const zN = st.zone(); // 3 a forest at night (tomorrow)
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const MARI = 0xff8a3c;

  // ---- Kashi: a pillared hall dressed for a wedding. The whole hall slides back in the first shot. ----
  const hall = new THREE.Group();
  hall.add(makePalace());
  const hallBanners = [[-3.7, 3.2, C.vermilion], [3.7, 3.2, C.turmeric], [-3.7, -5.2, C.turmeric], [3.7, -5.2, C.vermilion]].map(([x, z, hex]) => {
    const b = makeBanner(hex, 4.8);
    b.root.position.set(x, 0, z);
    if (x > 0) b.root.rotation.y = Math.PI;
    hall.add(b.root);
    return b;
  });
  for (const z of [1.5, -3, -7.5]) {
    const g = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.1, 6, 28, Math.PI), lacquer(MARI));
    g.rotation.z = Math.PI;
    g.scale.y = 0.34;
    g.position.set(0, 5.75, z);
    hall.add(g);
  }
  zH.add(hall);

  // ---- Hastinapura ----
  zP.add(makePalace());
  const plight = new THREE.PointLight(0xffb060, 0, 16, 1.6);
  plight.position.set(0, 3.2, -5);
  zP.add(plight);
  const seat = new THREE.Group(); // the empty seat beside the young king
  seat.add(box(1.25, 0.7, 1.1, metal(C.gold), 0, 0.35, 0), box(1.1, 0.16, 0.95, lacquer(C.vermilion), 0, 0.78, 0), box(1.25, 2.0, 0.16, metal(C.gold), 0, 1.7, -0.55), box(0.95, 1.5, 0.06, lacquer(C.vermilion), 0, 1.75, -0.45), ball(0.14, metal(C.gold), -0.55, 2.78, -0.55), ball(0.14, metal(C.gold), 0.55, 2.78, -0.55));
  const seatMala = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 20), lacquer(MARI));
  seatMala.rotation.x = Math.PI / 2;
  seatMala.position.set(0, 0.92, 0.05);
  seat.add(seatMala);
  zP.add(seat);
  const fire = makeFire(0.9);
  zP.add(fire.root);

  // ---- the road: two rows of trees that repeat every 10 units, so they can slide past for ever ----
  const trees = new THREE.Group();
  for (let i = 0; i < 20; i++) {
    const tr = makeTree(7 + (i % 3) * 1.4, i % 2 ? 0x2c8a4c : 0x23743f);
    tr.position.set((i % 2 ? 1 : -1) * (7.2 + (i % 3) * 1.6), 0, 25 - Math.floor(i / 2) * 10 - (i % 2) * 5);
    trees.add(tr);
  }
  zR.add(trees);

  // ---- the forest at night ----
  for (const [x, z, h] of [[-5.2, -9, 9], [5.6, -11, 10], [-8.5, -16, 11], [1.6, -20, 9], [9.5, -19, 12], [-3.5, -25, 12], [-11, -6, 10], [10.4, -7, 9]]) {
    const tr = makeTree(h, 0x1d5a3a);
    tr.position.set(x, 0, z);
    zN.add(tr);
  }
  const nfire = makeFire(1.2);
  nfire.root.position.set(1.35, 0, -3.4);
  const nlight = new THREE.PointLight(0xff8a40, 0, 12, 1.6);
  nlight.position.set(1.0, 1.6, -2.4);
  zN.add(nfire.root, nlight);

  // ---- chariots ----
  const rig = makeRig();
  const chase = [[0x6b4a34, C.vermilion], [0x3a3338, C.leaf], [0x9a7a52, 0x8a3fb0]].map(([coat, banner]) => makeRig({ coat, banner }));

  // ---- the cast ----
  const bLook = { skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.3 };
  const bh = makeDoll(bLook), bhS = makeDoll({ ...bLook, stern: true });
  for (const d of [bh, bhS]) {
    d.crownSlot.add(makeCrown(1.05));
    d.bow = makeBow(1.2);
    d.bow.position.set(0, -0.62, 0.06);
    d.armL.add(d.bow);
  }
  const mala = (d) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 22), lacquer(MARI)); m.rotation.x = Math.PI / 2 + 0.38; m.position.set(0, 1.36, 0.1); d.squash.add(m); d.mala = m; };
  const brideLook = [[C.vermilion, 0xf2b01e], [0x8a3fb0, 0xf7c9d8], [C.leaf, 0xfff3c4]].map(([lw, up]) => ({ skin: 0xf6d2a8, female: true, lower: lw, upper: up, hem: C.gold, tilak: "dot", scale: 1.0 }));
  const [amba, ambika, ambalika] = brideLook.map((o) => makeDoll(o));
  const ambaS = makeDoll({ ...brideLook[0], stern: true });
  const brides = [amba, ambika, ambalika];
  for (const d of [...brides, ambaS]) {
    // the svayamvara garland, held in front
    d.garland = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 8, 20), lacquer(MARI));
    d.garland.rotation.x = Math.PI / 2 - 0.45;
    d.garland.position.set(0, 1.02, 0.66);
    d.squash.add(d.garland);
    mala(d);
  }
  const vich = makeDoll({ skin: C.skin, lower: C.turmeric, upper: 0xfff3c4, hem: C.maroon, sashAcross: C.vermilion, tilak: "line", scale: 1.05 });
  vich.crownSlot.add(makeCrown(0.95));
  mala(vich);
  const kashi = makeDoll({ skin: C.skin, lower: C.maroon, upper: C.turmeric, sashAcross: C.ivory, hair: 0xd9d9de, beard: 0xd9d9de, scale: 1.15 });
  kashi.crownSlot.add(makeCrown(1));
  const kings = [[C.vermilion, 0x2a1a12], [C.leaf, 0x2a1a12], [0x8a3fb0, 0x4a3a32], [0x1fa3a3, 0x2a1a12], [0xb5552f, 0x6a5a52], [C.maroon, 0x2a1a12]].map(([lw, beard], k) => {
    const d = makeDoll({ skin: k % 2 ? 0xd9a070 : C.skin, lower: lw, upper: k % 3 ? 0xf3e6c8 : undefined, sashAcross: C.gold, beard, stern: true, scale: 1.15 });
    d.crownSlot.add(makeCrown(0.95));
    d.bow = makeBow(1.0);
    d.bow.position.set(0, -0.62, 0.06);
    d.armL.add(d.bow);
    return d;
  });
  const SPIRIT = 0xdfe8ff;
  const ghost = makeDoll({ skin: SPIRIT, lower: SPIRIT, upper: SPIRIT, hem: 0xbfcaf0, band: 0xbfcaf0, hair: 0xbfcaf0, scale: 1.15 });
  ghost.crownSlot.add(makeCrown(0.95));
  ghost.glow = makeGlow(0xbfd4ff, 3.4);
  ghost.glow.position.y = 1.5;
  ghost.root.add(ghost.glow);

  const petals = Array.from({ length: 22 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.42));
  const streaks = Array.from({ length: 12 }, () => makeLink(glowMat(0xfff0d8), 0.02));
  const shafts = Array.from({ length: 14 }, () => { const a = makeArrow(); a.scale.setScalar(1.7); return a; });
  const snaps = [0, 1, 2].map(() => makeGlow(0xfff3c0, 1.6));
  const actors = [bh, bhS, amba, ambika, ambalika, ambaS, vich, kashi, ...kings, ghost];
  add(...actors, rig, ...chase, ...petals, ...streaks, ...shafts, ...snaps);
  const everything = [...actors.map((a) => a.root), rig.root, ...chase.map((c) => c.root), ...petals, ...streaks, ...shafts, ...snaps];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const KEY = [0.35, 0.6, 0.72]; // light the halls from the open side
  const GOLD = { ...LOOKS.gold, sun: [0xfff1c2, 1, [-0.1, 0.37, -0.93], 1.5] };
  const ROADDUSK = mixLook(LOOKS.day, LOOKS.dusk, 0.7);

  function rain(t, t0, cx, cz, top = 9, spread = 4.4, speed = 1.6) {
    petals.forEach((p, k) => {
      p.visible = t > t0;
      const y = top - (((t - t0) * speed + hash(k, 2) * top) % top);
      p.position.set(cx + (hash(k) - 0.5) * spread + 0.25 * Math.sin(t * 1.3 + k), y, cz + (hash(k, 1) - 0.5) * 4);
      p.material.opacity = 0.75 * clamp(y / 2) * ramp(t, t0, t0 + 0.6);
    });
  }
  // Dust and wind lines streaming past a chariot at (x0, z0).
  function dust(t, x0 = 0, z0 = 0) {
    streaks.forEach((s, i) => {
      s.visible = true;
      const z = z0 + 10 - ((t * 26 + hash(i) * 30) % 30), x = x0 + (i % 2 ? 1 : -1) * (2.2 + hash(i, 1) * 2.6), y = 0.15 + hash(i, 2) * 1.2;
      s.userData.set(v1.set(x, y, z), v2.set(x, y, z + 2.2));
    });
  }
  // Bhishma on the chariot at (x0, z0), with `n` princesses in a row in front of him (he is taller, and stands
  // behind them, so all four faces show from the front): Amba in the middle.
  const RIDE = [ambika, amba, ambalika];
  function ride(d, x0, z0, n = 3, yaw = -0.1) {
    show(rig, d); rig.root.position.set(x0, 0, z0);
    reset(d); place(d, x0, z0 + (n ? -0.55 : 0.2), yaw, 1.15); d.bow.userData.setDraw(0); arms(d, 1.75, 0.1, 1.2, 0.3);
    RIDE.slice(0, n).forEach((b, k) => { show(b); reset(b); place(b, x0 + (k - 1) * 0.8, z0 + 0.62, (1 - k) * 0.2, 1.15); pray(b, 0.4); });
  }
  const slide = (t) => (trees.position.z = -((t * 9) % 10));
  // seconds driven when a chariot slows to a stop between a and b
  const slowed = (t, a, b) => (t < a ? t : t > b ? a + (b - a) / 2 : a + (t - a) - ((t - a) * (t - a)) / (2 * (b - a)));
  const KH = [[-2.3, 0.6], [2.3, -0.4], [-1.9, -3.2], [2.0, -4.6], [-2.4, -6.4]];
  const ROW = [[-1.75, -0.5], [1.75, -0.5], [-1.75, -3.2], [1.75, -3.2], [-1.75, -5.9], [1.75, -5.9]];
  const SIS = [[0, -8.6], [-1.3, -10.0], [1.3, -10.0]];
  const PUR = [[-3.6, -17], [3.4, -22], [-0.8, -29]];
  const FRONT = [[0, 0], [-3.1, -6.5], [3.1, -9.5]];

  const shots = [
    // 0 the hook: one chariot bursts out of the wedding hall with three princesses aboard, and the kings run after it
    { t: 0, z: 0, look: GOLD, keyDir: KEY, cam: [[2.2, 4.5, 13.4], [1.4, 4.5, 11.6]], at: [[0, 4.7, 0.3], [0, 4.65, 0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        hall.position.z = -6 - 6.5 * t;
        ride(bhS, 0, 0); rig.run(t);
        arms(bhS, 1.75 + 0.7 * ramp(t, 1.4, 2.1, E.back), 0.3, 1.2, 0.3);
        kings.slice(0, 5).forEach((d, k) => {
          show(d); reset(d); place(d, KH[k][0], hall.position.z + KH[k][1] + 3.2 * t, 0); walk(d, t * 11 + k * 1.7, 1);
          arms(d, 2.3 + 0.4 * Math.sin(t * 9 + k), 0.3, 0.4, 0.2); d.bow.visible = false;
        });
        dust(t);
      } },
    // 1 Hastinapura: the young king, and the empty seat beside him
    { t: B[1][0] - 0.4, z: 1, look: LOOKS.gold, keyDir: KEY, cam: [[0.3, 2.4, 3.6], [0.1, 2.4, 2.6]], at: [[0.1, 3.3, -8.6], [0.1, 3.25, -8.6]], fov: 36,
      act: (t) => {
        const u = ramp(t, B[1][0] + 1.6, B[1][0] + 2.6);
        seat.visible = true; seat.position.set(-1.2, 0, -8.7); fire.root.visible = false;
        show(vich, bh); reset(vich); place(vich, 0.35, -8.5, -0.1); vich.mala.visible = false; vich.head.rotation.y = 0.75 * u; vich.head.rotation.x = 0.16 * u; arms(vich, 0.1, 0, 0.9 * u, 0.5 * u);
        reset(bh); place(bh, 1.9, -9.6, -0.5); bh.bow.visible = false; pray(bh, 0.5 + 0.5 * ramp(t, at(1, 0.6), at(1, 0.85)));
      } },
    // 2 Kashi: the hall, three princesses with garlands, the kings in two rows
    { t: B[2][0] - 0.4, z: 0, look: GOLD, keyDir: KEY, cam: [[0.8, 7.2, 13.8], [0.3, 6.2, 11.2]], at: [[0, 2.2, -6.5], [0, 2.2, -6.5]], fov: 36, ease: E.out2,
      act: (t) => {
        court(t, true);
      } },
    // 3 Amba, Ambika and Ambalika
    { t: at(2, 0.62), z: 0, look: GOLD, keyDir: KEY, cam: [[0.45, 2.4, 1.7], [0.25, 2.4, 0.7]], at: [[0, 2.8, -9], [0, 2.75, -9]], fov: 36,
      act: (t) => {
        court(t, false);
        brides.forEach((d, k) => { const p = win(t, at(2, 0.66 + k * 0.105) - 0.1, at(2, 0.66 + k * 0.105) + 0.75, 0.22); d.root.position.y += 0.2 * p; arms(d, 0.9 + 0.5 * p, -0.15); d.garland.position.y = 1.02 + 0.22 * p; });
      } },
    // 4 Bhishma, alone, in a single chariot
    { t: B[3][0] - 0.4, z: 2, look: LOOKS.day, cam: [[3.8, 3.8, 12.6], [2.8, 3.9, 11.0]], at: [[0, 4.5, 0.8], [0, 4.45, 0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        slide(t); ride(bh, 0, 0, 0, -0.1); rig.run(t); dust(t);
        arms(bh, 1.5, 0.1, 1.25 + 0.05 * Math.sin(t * 11), 0.12);
      } },
    // 5 he lifts all three onto it
    { t: B[4][0] - 0.4, z: 0, look: GOLD, keyDir: KEY, cam: [[1.9, 4.5, 9.4], [1.3, 4.5, 7.8]], at: [[0, 4.7, -3.7], [0, 4.65, -3.7]], fov: 36, ease: E.out2,
      act: (t) => {
        ride(bhS, 0, -4, 0, -0.1); place(bhS, 0, -4.55, -0.1, 1.15); rig.run(0, 0); rig.hs.forEach((h, k) => (h.head.rotation.x = 0.1 * Math.sin(t * 2.2 + k)));
        let lift = 0;
        RIDE.forEach((b, k) => {
          const j = [1, 0, 2][k], a = B[4][0] - 0.15 + j * 0.62, p = ramp(t, a, a + 0.6, E.back);
          lift += win(t, a - 0.1, a + 0.6, 0.2);
          b.root.visible = p > 0.03; reset(b); place(b, (k - 1) * 0.8, -3.38, (1 - k) * 0.2, lerp(-1.4, 1.15, p)); pray(b, 0.4 * clamp(p));
        });
        arms(bhS, 1.75, 0.1, 0.5 + 1.1 * clamp(lift), 0.35);
        kings.slice(0, 2).forEach((d, k) => { show(d); reset(d); place(d, k ? 2.1 : -2.1, -9.6 - k, k ? -0.3 : 0.3); d.bow.visible = false; arms(d, 2.5, 0.5); d.head.rotation.y = 0.2 * Math.sin(t * 9 + k); });
      } },
    // 6 I take them by force. Stop me if you can.
    { t: at(4, 0.47), z: 0, look: GOLD, keyDir: KEY, cam: [[-2.3, 4.4, 6.6], [-1.6, 4.4, 5.6]], at: [[0, 4.95, -4.3], [0, 4.9, -4.3]], fov: 36, ease: E.out2,
      act: (t) => {
        ride(bhS, 0, -4, 3, -0.2); rig.run(0, 0);
        const up = ramp(t, at(4, 0.5), at(4, 0.6), E.back), jab = win(t, at(4, 0.76), B[4][1] + 0.6, 0.18);
        arms(bhS, 1.75 + 0.75 * up, 0.15, 0.4 + 1.1 * jab, 0.25); bhS.head.rotation.x = -0.1 * up;
        RIDE.forEach((b) => (b.garland.visible = false));
      } },
    // 7 the kings chase him, raining arrows
    { t: B[5][0] - 0.4, z: 2, look: ROADDUSK, cam: [[0.9, 8.6, 15.8], [0.5, 8.0, 14.2]], at: [[0, 2.3, -7], [0, 2.3, -7]], fov: 36, ease: E.out2,
      act: (t) => {
        slide(t); ride(bhS, 0, 0, 3, -0.1); rig.run(t); dust(t);
        RIDE.forEach((b) => bow(b, 0.3));
        chase.forEach((c, k) => {
          const d = kings[k], [x, z] = PUR[k], zz = z + 1.2 * ramp(t, B[5][0] - 0.4, B[5][1] + 1.2, E.lin);
          show(c, d); c.root.position.set(x, 0, zz); c.run(t + k); c.banner.root.rotation.z = 0; c.banner.wave(t, k);
          reset(d); place(d, x, zz + 0.4, 0, 1.15); d.bow.visible = true; d.bow.userData.setDraw(0.5 + 0.5 * Math.sin(t * 6 + k * 2)); arms(d, 1.75, 0.1, 1.5, 0.3);
        });
        shafts.forEach((a, i) => {
          const k = i % 3, u = (t * 0.85 + hash(i, 5)) % 1, sx = i % 2 ? 1 : -1;
          const pos = (w, out) => out.set(lerp(PUR[k][0], sx * (2.6 + hash(i, 1) * 2.6), w), 4.2 * (1 - w) + 5.5 * Math.sin(Math.PI * w), lerp(PUR[k][1] + 2, -6 + hash(i, 2) * 10, w));
          a.visible = u < 0.97; pos(u, a.position); a.lookAt(pos(Math.min(1, u + 0.03), v1));
        });
      } },
    // 8 he turns in the chariot and shoots back
    { t: B[6][0] - 0.4, z: 2, look: ROADDUSK, cam: [[-2.8, 4.6, -11.8], [-2.1, 4.6, -10.4]], at: [[0, 4.85, 0.2], [0, 4.8, 0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        slide(t); show(rig, bhS); rig.root.position.set(0, 0, 0); rig.run(t); dust(t);
        const cyc = ((t - (B[6][0] - 0.3)) * 2.2) % 1, dr = cyc < 0.7 ? E.out2(cyc / 0.7) : 0;
        reset(bhS); place(bhS, 0, -0.55, Math.PI - 0.12, 1.15); bhS.bow.userData.setDraw(dr); arms(bhS, 1.75, 0.1, 1.2 + 0.5 * dr, 0.3);
        RIDE.forEach((b, k) => { show(b); reset(b); place(b, (k - 1) * 0.8, 0.62, Math.PI + (k - 1) * 0.3, 1.15); bow(b, 0.3); pray(b, 0.5); });
        shafts.slice(0, 4).forEach((a, i) => { const u = ((t - (B[6][0] - 0.3)) * 2.2 + i * 0.25) % 1; a.visible = u < 0.9; a.position.set(-0.4 + i * 0.25, 3.3 + 0.1 * i, -1.6 - u * 16); a.rotation.set(0, Math.PI, 0); });
      } },
    // 9 their bows break, their banners fall, and he drives on
    { t: at(6, 0.36), z: 2, look: ROADDUSK, cam: [[0.9, 4.4, 14.2], [0.5, 4.3, 12.6]], at: [[0, 3.4, -3], [0, 3.35, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(6, 0.36);
        chase.forEach((c, k) => {
          const d = kings[k], [x, z] = FRONT[k], a = t0 + 0.5 + k * 0.3, tau = slowed(t, a, a + 1.6), amt = 1 - ramp(t, a, a + 1.6);
          const snap = t0 + 0.12 + k * 0.22, fall = ramp(t, at(6, 0.45) + k * 0.28, at(6, 0.45) + 0.55 + k * 0.28, E.in2);
          show(c, d); c.root.position.set(x, 0, z); c.run(tau, amt); c.banner.root.rotation.z = 1.5 * fall; c.banner.wave(t, k);
          reset(d); place(d, x, z + 0.4, 0, 1.15); d.bow.visible = t < snap; arms(d, t < snap ? 1.75 : 2.4 * ramp(t, snap, snap + 0.25, E.back), t < snap ? 0.1 : 0.6); d.head.rotation.x = 0.12 * ramp(t, snap + 0.6, snap + 1.4);
          const f = snaps[k]; f.visible = t >= snap && t < snap + 0.22; f.position.set(x + 0.7, 2.9, z + 1.1); f.material.opacity = 0.6 * (1 - (t - snap) / 0.22);
        });
        trees.position.z = -((slowed(t, t0 + 0.5, t0 + 2.4) * 9) % 10);
      } },
    // 10 Ambika and Ambalika marry the king
    { t: B[7][0] - 0.4, z: 1, look: LOOKS.gold, keyDir: KEY, cam: [[0.2, 2.6, 3.8], [0, 2.6, 2.8]], at: [[0, 2.9, -8.2], [0, 2.85, -8.2]], fov: 36,
      act: (t) => {
        seat.visible = false; fire.root.visible = true; fire.root.position.set(0, 0, -6.4); fire.tick(t); plight.intensity = 3; plight.position.set(0, 1.4, -5.6);
        show(vich, ambika, ambalika, bh); reset(vich); place(vich, 0, -9.3, 0); vich.mala.visible = true; pray(vich, 1);
        [ambika, ambalika].forEach((b, k) => { reset(b); place(b, k ? 1.3 : -1.3, -8.3, k ? -0.55 : 0.55); b.garland.visible = false; b.mala.visible = true; pray(b, 1); bow(b, 0.15); });
        reset(bh); place(bh, 2.0, -11.6, -0.35); bh.bow.visible = false; arms(bh, 1.6 * ramp(t, B[7][0], B[7][0] + 0.8, E.out), 0.3);
        rain(t, B[7][0] - 0.4, 0, -8.4, 7, 4.4, 1.5);
      } },
    // 11 but before the wedding the eldest, Amba, spoke
    { t: B[8][0] - 0.4, z: 1, look: mixLook(LOOKS.gold, LOOKS.dusk, 0.55), keyDir: KEY, cam: [[0.4, 2.4, 7.2], [0.1, 2.4, 6.0]], at: [[0.05, 3.5, -6.4], [0.05, 3.45, -6.4]], fov: 36,
      act: (t) => {
        seat.visible = false; fire.root.visible = false;
        const step = ramp(t, B[8][0] - 0.2, B[8][0] + 1.3, E.out2), hand = ramp(t, at(8, 0.2), at(8, 0.32), E.back);
        show(amba, bh); reset(amba); place(amba, lerp(-2.2, -1.05, step), -6.4, Math.PI / 2 - 0.45); walk(amba, t * 8, 1 - step); amba.garland.visible = false; arms(amba, 0.1, 0, 1.45 * hand, 0.1);
        reset(bh); place(bh, 1.15, -6.4, -Math.PI / 2 + 0.45); bh.bow.visible = false; bh.head.rotation.x = 0.14 * ramp(t, at(8, 0.3), at(8, 0.5)); arms(bh, 0.1, 0);
      } },
    // 12 in my heart I had already chosen another man
    { t: at(8, 0.6), z: 1, look: mixLook(LOOKS.gold, LOOKS.dusk, 0.7), keyDir: KEY, cam: [[-0.3, 2.2, 2.6], [-0.1, 2.2, 1.8]], at: [[0.3, 2.6, -6.6], [0.3, 2.55, -6.6]], fov: 36,
      act: (t) => {
        seat.visible = false; fire.root.visible = false;
        const h = ramp(t, at(8, 0.62), at(8, 0.72)), g = ramp(t, at(8, 0.74), at(8, 0.9), E.out2);
        show(amba); reset(amba); place(amba, -0.35, -6.4, 0.12); amba.garland.visible = false; pray(amba, 0.75 * h); amba.head.rotation.x = 0.12 * h; amba.head.rotation.z = 0.08 * h;
        ghost.root.visible = g > 0.02; reset(ghost); place(ghost, 1.15, -7.4, -0.3, 0.2 + 0.06 * Math.sin(t * 1.6)); ghost.root.scale.setScalar(ghost.scale * Math.max(0.02, g)); ghost.glow.material.opacity = 0.28 * g; pray(ghost, 0.6);
      } },
    // 13 tomorrow: Amba, alone, and a fire
    { t: B[9][0] - 0.45, z: 3, look: LOOKS.night, cam: [[0.9, 2.1, 10.6], [0.5, 2.2, 9.0]], at: [[0.3, 3.05, 0], [0.3, 3.0, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const u = ramp(t, B[9][0] - 0.45, B[9][0] + 2.4, E.out2);
        nfire.tick(t); nlight.intensity = 4 + 0.8 * Math.sin(t * 13);
        show(ambaS); reset(ambaS); place(ambaS, -0.6, lerp(-3.2, -0.2, u), 0.2); walk(ambaS, t * 7, 1 - u); ambaS.garland.visible = false; ambaS.mala.visible = false;
        arms(ambaS, 0.1, 0.05, 0.1 + 0.5 * ramp(t, B[9][0] + 2.4, B[9][0] + 3.0), 0.1);
      } },
  ];

  // The svayamvara: three princesses near the throne, their father behind, the kings down both sides of the aisle.
  function court(t, withKings) {
    brides.forEach((d, k) => { show(d); reset(d); place(d, SIS[k][0], SIS[k][1], 0); d.garland.visible = true; d.mala.visible = false; arms(d, 0.9, -0.15); });
    show(kashi); reset(kashi); place(kashi, 0, -13.3, 0, 0.9); arms(kashi, 1.3 * ramp(t, B[2][0], B[2][0] + 1), 0.5);
    if (withKings) kings.forEach((d, k) => { show(d); reset(d); place(d, ROW[k][0], ROW[k][1]); face(d, 0, -8.6); d.bow.visible = false; pray(d, 0.5 + 0.3 * Math.sin(t * 1.3 + k)); });
    hallBanners.forEach((b, k) => b.wave(t, k));
  }

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    hall.position.z = 0; plight.intensity = 0; nlight.intensity = 0; trees.position.z = 0; seat.visible = false; fire.root.visible = false;
    ghost.root.scale.setScalar(ghost.scale);
    for (const d of [bh, bhS, ...kings]) { d.bow.visible = true; d.bow.userData.setDraw(0); }
    for (const d of [...brides, ambaS]) { d.garland.visible = false; d.mala.visible = false; }
    hallBanners.forEach((b, k) => b.wave(t, k));
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
