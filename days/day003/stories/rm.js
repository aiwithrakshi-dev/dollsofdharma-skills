// Day 3, Ramayana: The king who had everything except a son (Bala Kanda, sargas 5 to 8).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeFire, makeLink, makePalace, makeHorse, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day003-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zC = st.zone(); // 0 Ayodhya across the Sarayu
  const zS = st.zone(); // 1 a street
  const zP = st.zone(); // 2 the palace
  const zF = st.zone(); // 3 the open ground and the forest edge
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the city: a wall on the far bank, three rows of houses and towers rising behind it ----
  const river = makeRiver(12, 220, 0x2f86c0, 0xffe6bd);
  const rh = new THREE.Group();
  rh.rotation.y = Math.PI / 2;
  rh.position.z = -3;
  rh.add(river.mesh);
  zC.add(rh);
  const city = [], lights = [];
  const WALLS = [0xf3e3bd, 0xe9d2a6, 0xf6ecd2, 0xe6c9a0];
  function tower(x, z, w, h, dome) {
    const g = new THREE.Group();
    g.add(box(w, h, w, paint(WALLS[city.length % 4]), 0, h / 2, 0));
    if (dome) g.add(ball(w * 0.5, metal(C.gold), 0, h, 0), cyl(0.04, 0.04, w * 0.7, metal(C.gold), 0, h + w * 0.7, 0, 6));
    else g.add(box(w * 1.12, 0.26, w * 1.12, lacquer(C.maroon), 0, h + 0.13, 0));
    g.position.set(x, 0, z);
    zC.add(g);
    city.push(g);
    const l = makeGlow(0xffd27a, 0.7);
    l.position.set(x + (hash(city.length) - 0.5) * w * 0.5, h * (0.45 + 0.4 * hash(city.length, 1)), z + w * 0.52);
    zC.add(l);
    lights.push(l);
  }
  for (let i = 0; i < 7; i++) tower(-6 + i * 2, -12, 1.7, 2.6 + (i % 3) * 0.7, i % 3 === 1);
  for (let i = 0; i < 5; i++) tower(-5 + i * 2.5, -16.5, 2.1, 5.2 + (i % 2) * 1.8, i % 2 === 0);
  tower(-3.6, -22, 2.8, 9, true);
  tower(3.6, -22, 2.8, 9, true);
  tower(0, -23, 3.4, 12.5, true);
  zC.add(box(18, 1.3, 0.6, paint(0xe6d3ac), 0, 0.65, -10.2), box(2.2, 2.2, 0.8, lacquer(C.maroon), 0, 1.1, -10.2), box(2.6, 0.3, 1.0, metal(C.gold), 0, 2.3, -10.2));
  for (let i = 0; i < 12; i++) zC.add(box(0.5, 0.4, 0.62, paint(0xe6d3ac), -8.25 + i * 1.5, 1.5, -10.2));

  // ---- a street ----
  zS.add(box(4.6, 0.04, 40, paint(0xb9a274), 0, 0.02, -10));
  for (let i = 0; i < 6; i++) {
    for (const sx of [-1, 1]) {
      const z = 3 - i * 4.4;
      zS.add(box(3.0, 3.4, 3.2, paint(WALLS[(i + (sx > 0 ? 1 : 0)) % 4]), sx * 3.9, 1.7, z), box(3.4, 0.3, 3.6, lacquer(C.maroon), sx * 3.9, 3.55, z), box(0.1, 1.9, 1.0, paint(0x2a1a12), sx * 2.37, 0.95, z), ball(0.5, metal(C.gold), sx * 3.9, 3.7, z));
    }
  }
  const shade = makeTree(8, 0x2c8a4c);
  shade.position.set(2.9, 0, -5.2);
  zS.add(shade);

  // ---- the palace ----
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

  // ---- the open ground ----
  for (const [x, z, h, lf] of [[-6.5, -8, 8, 0x2c8a4c], [6.5, -10, 9, 0x23743f], [-8, 0, 8.5, 0x358f52], [8, 1, 8, 0x2c8a4c], [-4.5, -18, 10, 0x23743f], [4, -20, 9, 0x358f52]]) { const tr = makeTree(h, lf); tr.position.set(x, 0, z); zF.add(tr); }
  const peekTree = makeTree(9, 0x23743f);
  peekTree.position.set(-1.1, 0, -3.6);
  zF.add(peekTree);
  const line = new THREE.Group();
  line.add(box(2.2, 0.04, 22, lacquer(0x9a1f2c), 12, 0.02, -12), cyl(1.0, 1.15, 0.3, lacquer(C.turmeric), 12, 0.15, -1.6, 24));
  zF.add(line);
  const yfire = makeFire(1.3);
  yfire.root.position.set(0.9, 0.3, -8.5);
  const yaltar = box(1.8, 0.3, 1.8, paint(0xb5552f), 0.9, 0.15, -8.5);
  const ylight = new THREE.PointLight(0xff9a4a, 0, 14, 1.6);
  ylight.position.set(0.9, 1.6, -7.6);
  zF.add(yfire.root, yaltar, ylight);

  // ---- the cast ----
  const dash = makeDoll({ skin: C.skin, lower: C.maroon, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", stern: true, scale: 1.25 });
  dash.crownSlot.add(makeCrown(1.05));
  const manu = makeDoll({ skin: C.skin, lower: C.turmeric, upper: 0xfff6e6, hem: C.vermilion, sashAcross: C.vermilion, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.6 });
  manu.crownSlot.add(makeCrown(1.1));
  const mins = [C.indigo, C.leaf, C.vermilion, 0x8a3fb0, 0x1fa3a3, C.turmeric, 0xd86a9a, C.maroon].map((hm, k) => makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: hm, band: hm, sashAcross: hm, bun: true, beard: k % 3 === 0 ? 0x9a9aa0 : undefined, hair: k % 3 === 0 ? 0x9a9aa0 : undefined, tilak: "line", scale: 1.05 }));
  const queens = [[0xfff6e6, 0xf2b01e], [C.leaf, 0xfff3c4], [C.vermilion, 0x2f4a9a]].map(([lw, up]) => {
    const d = makeDoll({ skin: 0xf6d2a8, female: true, lower: lw, upper: up, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.12 });
    d.glow = makeGlow(0xffe2a0, 3.4);
    d.glow.position.y = 1.5;
    d.root.add(d.glow);
    return d;
  });
  const folk = [[C.indigo, 0xf3e6c8, false], [0x9a5a3c, 0xd9a066, true], [C.leaf, 0xfff6e6, false], [0x8a3fb0, 0xf7c9d8, true]].map(([lw, up, f]) => makeDoll({ skin: f ? 0xf6d2a8 : C.skin, female: f, lower: lw, upper: up, hem: C.gold, tilak: f ? "dot" : undefined, scale: 1.05 }));
  const kids = [C.turmeric, 0x1fa3a3].map((lw) => makeDoll({ skin: C.skin, lower: lw, hem: C.gold, scale: 0.62 }));
  const pot = (hex = 0xb5552f) => { const g = new THREE.Group(); g.add(ball(0.26, paint(hex), 0, 0.24, 0), cyl(0.12, 0.16, 0.14, paint(hex), 0, 0.5, 0, 12)); return g; };
  const pots = [pot(), pot(), pot(0xd9a441), pot(0xd9a441)];
  const heaps = [0, 1].map(() => new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 16), paint(0xe9c46a)));
  const scales = new THREE.Group();
  const beam = new THREE.Group();
  beam.add(box(1.5, 0.05, 0.05, metal(C.gold), 0, 0, 0));
  const pans = [-1, 1].map((sx) => { const p = new THREE.Group(); p.add(cyl(0.012, 0.012, 0.5, metal(C.gold), 0, -0.25, 0, 5), cyl(0.26, 0.2, 0.06, metal(C.gold), 0, -0.52, 0, 16), ball(0.12, paint(sx < 0 ? 0xe9c46a : 0x8d8478), 0, -0.42, 0)); p.position.x = sx * 0.72; beam.add(p); return p; });
  beam.position.y = 1.5;
  scales.add(cyl(0.04, 0.06, 1.5, metal(C.gold), 0, 0.75, 0, 8), cyl(0.3, 0.34, 0.08, metal(C.gold), 0, 0.04, 0, 16), beam);
  const leaves = [0, 1, 2].map(() => box(0.62, 0.03, 0.24, paint(0xe9d9a8), 0, 0, 0));
  const splash = Array.from({ length: 10 }, () => makeGlow(0x9fdcff, 0.5));
  const priests = [[0xe8862b, 0xf1ede4], [0xfff6e6, 0x9a9aa0], [0xe8862b, 0x3a3035]].map(([lw, hr]) => makeDoll({ skin: C.skin, lower: lw, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: hr, beard: hr, bun: true, tilak: "line", scale: 1.15 }));
  const horse = makeHorse();
  const elders = [[C.maroon, 0xf1ede4], [C.indigo, 0x9a9aa0], [C.leaf, 0x3a3035]].map(([lw, hr]) => { const d = makeDoll({ skin: C.skin, lower: lw, upper: 0xf3e6c8, sashAcross: C.gold, hair: hr, beard: hr, tilak: "line", scale: 1.2 }); d.crownSlot.add(makeCrown(1)); return d; });
  const hope = makeGlow(0xfff0b0, 2.6);
  const rishya = makeDoll({ skin: C.skin, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, bun: true, tilak: "line", scale: 1.1 });
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 8), lacquer(0x6e4426));
  horn.position.set(0, 0.5, 0.12);
  horn.rotation.x = 0.35;
  rishya.head.add(horn);
  const petals = Array.from({ length: 14 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.42));
  const dust = Array.from({ length: 10 }, () => makeLink(glowMat(0xfff0d8), 0.02));
  const actors = [dash, manu, ...mins, ...queens, ...folk, ...kids, ...priests, horse, ...elders, rishya];
  const loose = [cradle, stand, ...pots, ...heaps, scales, ...leaves, ...splash, hope, ...petals, ...dust];
  add(...actors, ...loose);
  const everything = [...actors.map((a) => a.root), ...loose];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const sit = (d, u = 1) => { d.squash.scale.y = 1 - 0.2 * u; };
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const onHead = (d, o) => { const s = d.root.scale.x; o.visible = true; o.position.set(d.root.position.x, d.root.position.y + 2.38 * s, d.root.position.z); o.scale.setScalar(1); o.rotation.set(0, 0, 0); };
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const CITY = { cam: [[0.4, 2.8, 14.5], [0.2, 3.2, 12.6]], at: [[0, 5.6, -16], [0, 5.4, -16]], fov: 36 };
  function crib(t, x = -0.4, z = -4.9) { show(cradle, stand); stand.position.set(x, 0, z); cradle.position.set(x, 1.8, z); cradle.rotation.z = 0.09 * Math.sin(t * 2.1); }
  const SEATS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [(k % 2 ? 1 : -1) * 1.3, -2.6 - Math.floor(k / 2) * 2.5]);
  // The court: the king before his throne, eight ministers down the carpet.
  function court(t, t0) {
    show(dash, ...mins); reset(dash); place(dash, 0, -12.2, 0);
    mins.forEach((m, k) => { reset(m); place(m, SEATS[k][0], SEATS[k][1], (k % 2 ? -1 : 1) * 1.0); pray(m, 1); bow(m, 0.5 * win(t, t0 + k * 0.22, t0 + 1.4 + k * 0.22, 0.4)); });
  }
  const tCheat = at(3, 0.4), tRead = at(3, 0.655);

  const shots = [
    // 0 the hook: the richest city on earth, at dusk, every window lit
    { t: 0, z: 0, look: mixLook(LOOKS.dusk, LOOKS.night, 0.45), ...CITY,
      act: (t) => { river.tint(0x3a3f78, 0xffb98a); lights.forEach((l, i) => (l.material.opacity = 0.75 + 0.2 * Math.sin(t * 3 + i * 2))); } },
    // 1 and its king was heartbroken
    { t: at(0, 0.52), z: 2, look: mixLook(LOOKS.gold, LOOKS.dusk, 0.6), keyDir: [0.35, 0.6, 0.72], cam: [[1.5, 3.2, 2.4], [1.2, 3.0, 1.4]], at: [[0.1, 2.95, -5.8], [0.1, 2.9, -5.8]], fov: 36,
      act: (t) => { crib(t); show(dash); reset(dash); place(dash, 0.8, -6.6, -0.5); arms(dash, 0.15, 0, 1.0, 0.25); dash.head.rotation.x = 0.32; dash.head.rotation.y = -0.15; setEyes(dash, 1 - 0.6 * ramp(t, at(0, 0.7), at(0, 1))); } },
    // 2 Ayodhya on the Sarayu, built by Manu
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.dawn, ...CITY,
      act: (t) => {
        const t0 = B[1][0] - 0.2;
        city.forEach((g, k) => (g.scale.y = Math.max(0.02, ramp(t, t0 + k * 0.16, t0 + 0.55 + k * 0.16, E.back))));
        show(manu); reset(manu); place(manu, -1.25, 3.4, Math.PI - 0.15); arms(manu, 0.1, 0.3, 2.4 * ramp(t, t0, t0 + 0.6, E.back), 0.2);
      } },
    // 3 wide streets, washed with water every day
    { t: B[2][0] - 0.4, z: 1, look: LOOKS.day, cam: [[0, 5.6, 9.5], [0, 5.0, 7.0]], at: [[0, 1.6, -8], [0, 1.5, -8]], fov: 36,
      act: (t, u) => {
        [folk[0], folk[2]].forEach((d, k) => {
          show(d); reset(d); place(d, k ? 1.15 : -1.15, lerp(-9, -3.2, u) - k * 1.6, 0); walk(d, t * 8 + k * 2, 0.8);
          const p = pots[k]; p.visible = true; p.position.set(d.root.position.x + (k ? -0.5 : 0.5), 1.45, d.root.position.z + 0.75); p.rotation.set(1.1, 0, k ? 0.3 : -0.3); arms(d, 1.3, -0.2);
        });
        splash.forEach((s, i) => { const k = i % 2, d = [folk[0], folk[2]][k], ph = (t * 2.2 + hash(i) * 3) % 1; s.visible = true; s.position.set(d.root.position.x + (k ? -0.5 : 0.5) + (hash(i, 1) - 0.5) * 0.9 * ph, 1.2 * (1 - ph) * (1 - ph) + 0.05, d.root.position.z + 1.0 + ph * 0.7); s.material.opacity = 0.75 * (1 - ph); });
        [folk[1], folk[3]].forEach((d, k) => { show(d); reset(d); place(d, k ? -0.6 : 0.7, -16 - k * 3 + u * 2, 0); walk(d, t * 7 + k, 0.6); });
      } },
    // 4 no one was poor: grain at every door, and enough to give away
    { t: B[3][0] - 0.4, z: 1, look: LOOKS.day, cam: [[1.0, 2.5, 7.8], [0.7, 2.5, 7.0]], at: [[0, 2.3, -2.2], [0, 2.25, -2.2]], fov: 36,
      act: (t) => {
        show(folk[0], folk[1], kids[0], ...heaps, pots[2], pots[3]);
        heaps[0].position.set(-1.5, 0.3, -1.2); heaps[1].position.set(-1.0, 0.3, -0.5); pots[2].position.set(1.5, 0, -0.9); pots[3].position.set(1.2, 0, -0.2); pots[2].rotation.set(0, 0, 0); pots[3].rotation.set(0, 0, 0);
        reset(folk[1]); place(folk[1], -0.75, -2.6, Math.PI / 2 - 0.6); arms(folk[1], 1.2 * ramp(t, B[3][0], B[3][0] + 0.6), -0.1);
        reset(folk[0]); place(folk[0], 0.85, -2.6, -Math.PI / 2 + 0.6); pray(folk[0], ramp(t, B[3][0] + 0.5, B[3][0] + 1.1));
        reset(kids[0]); place(kids[0], 0.1, -1.4, 0.2); kids[0].root.position.y = 0.1 * Math.abs(Math.sin(t * 6)); arms(kids[0], 2.4, 0.4);
      } },
    // 5 no one was a cheat: the scales sit level
    { t: tCheat - 0.1, z: 1, look: LOOKS.day, cam: [[0.6, 2.2, 6.6], [0.4, 2.2, 6.0]], at: [[0, 2.5, -2.4], [0, 2.45, -2.4]], fov: 36,
      act: (t) => {
        show(folk[2], folk[3], scales); scales.position.set(0, 0, -2.0);
        const sw = 0.28 * Math.exp(-(t - tCheat) * 2.2) * Math.cos((t - tCheat) * 9);
        beam.rotation.z = sw; pans.forEach((p) => (p.rotation.z = -sw));
        reset(folk[2]); place(folk[2], -1.05, -2.7, Math.PI / 2 - 0.65); arms(folk[2], 0.9, 0);
        reset(folk[3]); place(folk[3], 1.05, -2.7, -Math.PI / 2 + 0.65); pray(folk[3], 0.6);
      } },
    // 6 no one was unlettered: even the children read
    { t: tRead - 0.1, z: 1, look: LOOKS.day, cam: [[-0.6, 2.4, 4.2], [-0.4, 2.3, 3.4]], at: [[0.35, 2.05, -4.2], [0.35, 2.0, -4.2]], fov: 36,
      act: (t) => {
        const R = [folk[1], kids[0], kids[1]], pos = [[-0.5, -4.6, 0.5], [0.55, -3.6, -0.1], [1.45, -4.3, -0.5]];
        R.forEach((d, k) => {
          show(d); reset(d); place(d, pos[k][0], pos[k][1], pos[k][2]); sit(d); arms(d, 1.12, -0.22); d.head.rotation.x = 0.3 + 0.05 * Math.sin(t * 2 + k);
          const s = d.root.scale.x, yaw = pos[k][2], lz = 0.72 * s, L = leaves[k];
          L.visible = true; L.scale.setScalar(Math.max(0.7, s)); L.position.set(pos[k][0] + Math.sin(yaw) * lz, 1.06 * s, pos[k][1] + Math.cos(yaw) * lz); L.rotation.set(0.9, yaw, 0);
        });
      } },
    // 7 King Dasharatha and his eight ministers
    { t: B[4][0] - 0.4, z: 2, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0, 5.2, 6.0], [0, 4.6, 4.4]], at: [[0, 2.5, -8], [0, 2.6, -8]], fov: 36,
      act: (t) => { court(t, B[4][0] + 0.4); arms(dash, 0.1, 0.2, 1.3 * ramp(t, B[4][0], B[4][0] + 0.6), 0.3); } },
    // 8 three queens: Kausalya, Sumitra, Kaikeyi
    { t: B[5][0] - 0.4, z: 2, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0.4, 2.4, 4.6], [0.2, 2.4, 3.6]], at: [[0.1, 3.05, -5.6], [0.1, 3.0, -5.6]], fov: 36,
      act: (t) => {
        const P = [[-0.95, -4.4, 0.25], [1.0, -5.6, -0.25], [-0.1, -7.2, 0]], T = [at(5, 0.42), at(5, 0.62), at(5, 0.82)];
        queens.forEach((q, k) => { const n = ramp(t, T[k] - 0.15, T[k] + 0.3, E.back); show(q); reset(q); place(q, P[k][0], P[k][1] + 0.35 * n, P[k][2]); pray(q, n); q.glow.material.opacity = 0.3 * win(t, T[k] - 0.15, T[k] + 1.2, 0.3); q.head.rotation.x = 0.1 * n; });
      } },
    // 9 but he had no son
    { t: B[6][0] - 0.4, z: 2, look: mixLook(LOOKS.gold, LOOKS.dusk, 0.6), keyDir: [0.35, 0.6, 0.72], cam: [[-0.9, 3.4, 3.4], [-0.8, 3.2, 2.2]], at: [[-0.1, 2.9, -5.8], [-0.1, 2.85, -5.8]], fov: 36,
      act: (t) => {
        crib(t); show(dash, queens[0]); reset(dash); place(dash, 0.75, -6.6, -0.45); arms(dash, 0.15, 0, 1.0, 0.25); dash.head.rotation.x = 0.3; dash.head.rotation.y = -0.15;
        reset(queens[0]); place(queens[0], -1.6, -7.6, 0.5); queens[0].glow.material.opacity = 0; queens[0].head.rotation.x = 0.3;
      } },
    // 10 to carry on the line of Ikshvaku: every king before him, and then no one
    { t: at(6, 0.42), z: 3, look: { ...LOOKS.gold, sun: [0xfff1c2, 1, [0, 0.07, -1], 2.1] }, keyDir: [0.3, 0.55, 0.78], cam: [[12, 5.4, 12.2], [12, 5.0, 10.8]], at: [[12, 2.5, -6.5], [12, 2.4, -6.5]], fov: 36,
      act: (t) => {
        elders.forEach((d, k) => { show(d); reset(d); place(d, 12 + [-0.35, 0.5, -1.0][k], -15.5 + k * 3.6, k % 2 ? -0.2 : 0.2); pray(d, 1); });
        show(dash, hope); reset(dash); place(dash, 13.1, -4.4, -0.2); dash.head.rotation.y = 0.5; dash.head.rotation.x = 0.25;
        const f = 1 - ramp(t, at(6, 0.6), B[6][1] + 0.9);
        hope.position.set(12, 1.5, -1.6); hope.scale.setScalar(2.6 * (0.5 + 0.5 * f)); hope.material.opacity = 0.75 * f;
      } },
    // 11 he called his priests
    { t: B[7][0] - 0.4, z: 2, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0, 5.2, 6.4], [0, 4.8, 5.2]], at: [[0, 2.5, -7.5], [0, 2.6, -7.5]], fov: 36,
      act: (t) => {
        const u = ramp(t, B[7][0] - 0.4, B[7][0] + 1.6, E.out2);
        court(t, 999); mins.forEach((m, k) => { bow(m, 0); if (k < 4) m.root.visible = false; });
        priests.forEach((p, k) => { show(p); reset(p); place(p, (k - 1) * 0.9, lerp(-0.5, -6.6, u) + Math.abs(k - 1) * 0.9, Math.PI); walk(p, t * 7 + k * 2, 1 - u); });
        arms(dash, 0.1, 0.2, 2.5 * ramp(t, at(7, 0.36), at(7, 0.48), E.back), 0.15);
      } },
    // 12 the great horse sacrifice: the horse is let go
    { t: at(7, 0.5), z: 3, look: LOOKS.day, cam: [[1.0, 1.7, 6.4], [0.8, 1.8, 5.6]], at: [[0, 2.6, -4], [0, 2.5, -2]], fov: 38,
      act: (t, u) => {
        yfire.root.visible = yaltar.visible = false;
        show(horse); place(horse, lerp(-1.6, 0.4, u), lerp(-11, -0.4, u), 0.16); horse.gallop(t * 12, 0.75);
        [mins[0], mins[2]].forEach((m, k) => { show(m); reset(m); place(m, lerp(-1.6, 0.4, u) + (k ? 1.7 : -1.6), lerp(-11, -0.4, u) - 4.5 - k, 0.16); walk(m, t * 11 + k, 1); });
        dust.forEach((s, i) => { s.visible = true; const z = lerp(-11, -0.4, u) - 1.2 - ((t * 5 + hash(i) * 3) % 3), x = lerp(-1.6, 0.4, u) + (hash(i, 1) - 0.5) * 1.2, y = 0.1 + hash(i, 2) * 0.5; s.userData.set(v1.set(x, y, z), v2.set(x, y + 0.02, z - 0.5)); });
      } },
    // 13 I must have an heir
    { t: B[8][0] - 0.4, z: 3, look: LOOKS.dusk, keyDir: [0.3, 0.6, 0.74], cam: [[0.7, 2.2, 2.6], [0.5, 2.3, 1.6]], at: [[0, 3.35, -5], [0, 3.3, -5]], fov: 36,
      act: (t) => {
        ylight.intensity = 5 + 1.5 * Math.sin(t * 17);
        show(dash); reset(dash); place(dash, 0, -5, 0.05); dash.head.rotation.x = -0.15 * ramp(t, B[8][0] - 0.2, B[8][0] + 0.5); arms(dash, 0, 0, 1.2 * ramp(t, B[8][0] - 0.2, B[8][0] + 0.4, E.back), -0.5);
      } },
    // 14 tomorrow: a young sage in the forest who has never seen a woman
    { t: B[9][0] - 0.45, z: 3, look: LOOKS.dawn, cam: [[1.3, 2.0, 4.8], [1.0, 2.0, 3.6]], at: [[0.1, 2.95, -3.2], [0.1, 2.9, -3.2]], fov: 36,
      act: (t) => {
        const t0 = B[9][0], k = ramp(t, t0 + 0.3, t0 + 1.4, E.out2);
        yfire.root.visible = yaltar.visible = false; peekTree.visible = true;
        show(rishya); reset(rishya); place(rishya, lerp(-0.75, 0.15, k), -3.3, 0.3); rishya.head.rotation.z = -0.22 * k; rishya.head.rotation.y = 0.3; setEyes(rishya, 1.25);
        arms(rishya, 0.1, 0.1, 1.5 * ramp(t, t0 + 2.2, t0 + 3.0), 0.3);
        petals.forEach((p, i) => { p.visible = true; const ph = ((t - t0) * 0.35 + hash(i)) % 1; p.position.set(lerp(5, 0.6, ph) + 0.3 * Math.sin(t * 2 + i), 2.2 + 1.4 * hash(i, 1) + 0.3 * Math.sin(t * 1.5 + i * 2), -3 + (hash(i, 2) - 0.5) * 3); p.material.opacity = 0.75 * Math.sin(ph * Math.PI); });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    city.forEach((g) => (g.scale.y = 1));
    lights.forEach((l) => (l.material.opacity = 0));
    yfire.root.visible = yaltar.visible = true; peekTree.visible = false; ylight.intensity = 0; beam.rotation.z = 0; pans.forEach((p) => (p.rotation.z = 0));
    for (const d of [dash, rishya]) setEyes(d, 1);
    river.tint(0x2f86c0, 0xffe6bd);
    s.act(t, u, lt);
    river.tick(t);
    yfire.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
