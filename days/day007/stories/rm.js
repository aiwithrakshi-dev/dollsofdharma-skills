// Day 7, Ramayana: why the gods became monkeys (Valmiki, Bala Kanda, sarga 17; Nala's bridge from Yuddha Kanda 22).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Sparks fall from the sky and become monkeys; each named son is shown with his father's light.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeMonkey, makeMace, makeVajra, addHeads } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeCloud, makePalace, makeBanner, makeSea, makeGaruda, makeCradle, makeMotes, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day007-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zF = st.zone(); // 0 a forest clearing at dusk
  const zV = st.zone(); // 1 heaven
  const zA = st.zone(); // 2 the palace at Ayodhya
  const zP = st.zone(); // 3 a rocky peak
  const zS = st.zone(); // 4 the sea shore
  const zK = st.zone(); // 5 open sky
  const zM = st.zone(); // 6 hills and forests full of monkeys
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the forest clearing ----
  for (const [x, z, h, hex] of [[-6.5, -8, 8, 0x2c8a4c], [6.8, -9, 9, 0x2f9e58], [-9.5, -1, 7, 0x2f9e58], [9.5, -2, 7.5, 0x2c8a4c], [-3, -15, 10, 0x2f9e58], [4, -17, 11, 0x2c8a4c], [-12, -12, 9, 0x2c8a4c], [12, -13, 9, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zF.add(tr); }
  const sparks = makeMotes({ n: 130, w: 7, h: 9, d: 6, hex: 0xffd27a, size: 0.24, rise: 0, fall: 1.6, sway: 0.15 });
  sparks.root.position.set(0, 0, -1);
  zF.add(sparks.root);
  const landGlows = Array.from({ length: 8 }, () => { const g = makeGlow(0xffe08a, 2.2); zF.add(g); return g; });
  const falls = [0xffd27a, 0xff8a3c, 0x9fd4f0].map((hex) => { const g = makeGlow(hex, 1.8); zF.add(g); return g; });
  const wind = makeMotes({ n: 60, w: 9, h: 4, d: 4, hex: 0xdfefff, size: 0.12, rise: 0.05, sway: 1.4 });
  wind.root.position.set(0, 0.4, -1);
  zF.add(wind.root);

  // ---- heaven: a floor of cloud with banks at the sides ----
  zV.add(box(16, 0.2, 12, paint(0xeef2ff, 1), 0, 0.1, -2));
  for (const [x, y, z, s] of [[-6.5, 1.2, -2, 2.4], [6.8, 1.0, -3, 2.6], [-8, 3.5, -9, 3], [8, 3.2, -10, 3.2], [0, 1.0, -12, 3.4]]) { const c = makeCloud(s); c.position.set(x, y, z); zV.add(c); }
  const halo = makeGlow(0xfff4c0, 7);
  zV.add(halo);
  const VY = 0.2;

  // ---- Ayodhya: the hall, four cradles ----
  zA.add(makePalace());
  const aBanners = [[-3.7, 3.2, C.vermilion], [3.7, 3.2, C.turmeric]].map(([x, z, hex]) => { const b = makeBanner(hex, 4.8); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zA.add(b.root); return b; });
  const alight = new THREE.PointLight(0xffd090, 0, 18, 1.6);
  alight.position.set(0, 3.8, -3);
  const descend = makeGlow(0xfff0b0, 3.2);
  zA.add(alight, descend);
  const cradles = [[-0.8, -6.2], [0.8, -6.2], [-1.45, -8.1], [1.45, -8.1]].map(([x, z], k) => { const c = makeCradle([0x3f7fd0, 0xf1c08a, 0xf1c08a, 0xf1c08a][k], [C.turmeric, C.vermilion, 0x2f9e58, 0x6fb8e8][k]); c.root.position.set(x, 0, z); zA.add(c.root); const g = makeGlow(0xfff0b0, 1.6); g.position.set(x, 1.6, z); g.material.opacity = 0.3; zA.add(g); return c; });

  // ---- the peak ----
  const rock = ball(1, paint(0x8a7a6a), 0, -0.2, 0); rock.scale.set(2.6, 1.0, 2.2);
  zP.add(rock);
  for (const [x, z, r, hex] of [[-14, -40, 14, 0x7a6a8a], [12, -46, 18, 0x6a5a7a], [0, -60, 22, 0x8a7a9a], [26, -36, 12, 0x7a6a8a], [-28, -40, 14, 0x6a5a7a]]) { const m = ball(r, paint(hex), x, -r * 0.4, z); m.scale.set(r * 1.5, r, r); zP.add(m); }
  const PY = 0.72;
  const gust = makeMotes({ n: 70, w: 8, h: 5, d: 4, hex: 0xeaf4ff, size: 0.13, rise: 0.1, sway: 1.8 });
  gust.root.position.set(0, 0.6, -0.5);
  zP.add(gust.root);

  // ---- the shore: the sea, a heap of carved stones, and a line of stones that will reach across it ----
  const sea = makeSea({ deep: 0x1f4f88, light: 0x6fb0d8, far: 0xd9a080 });
  zS.add(sea.root, box(30, 0.04, 12, paint(0xd9c39a), 0, 0.02, 5));
  const pile = [[-2.2, 1.6, 0.6], [-1.6, 1.9, 0.5], [-2.0, 2.4, 0.45], [-1.9, 1.7, 0.4]].map(([x, z, s], k) => { const b = box(s * 1.4, s, s, paint(0xc9b48a), x, s / 2 + (k === 3 ? 0.5 : 0), z); b.rotation.y = 0.4 * k; zS.add(b); return b; });
  const bridge = Array.from({ length: 16 }, (_, k) => { const b = box(1.5, 0.35, 1.1, paint(0xc9b48a), 0.4 * Math.sin(k * 0.7), 0.12, -1.2 - k * 1.6); b.rotation.y = 0.25 * Math.sin(k * 1.7); zS.add(b); return b; });
  const block = box(0.7, 0.5, 0.5, paint(0xd9c49a), 0, -0.75, 0.25);

  // ---- open sky: clouds that stream past ----
  const sky = Array.from({ length: 9 }, (_, k) => { const c = makeCloud(1.4 + 1.2 * hash(k, 2)); zK.add(c); return c; });

  // ---- the hills full of monkeys ----
  for (const [x, z, r, hex] of [[-9, -18, 7, 0x5a8a4a], [7, -20, 8, 0x4f7f42], [0, -30, 12, 0x5a7a4a], [-18, -26, 9, 0x4f7f42], [18, -28, 10, 0x5a8a4a]]) { const m = ball(r, paint(hex), x, -r * 0.55, z); m.scale.set(r * 1.4, r, r); zM.add(m); }
  for (const [x, z, h] of [[-5.5, -7, 7], [5.8, -8, 7.5], [-9, -12, 8], [9.5, -13, 8], [-2, -16, 9], [3, -24, 10], [-12, -4, 6], [12, -5, 6]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zM.add(tr); }

  // ---- the cast ----
  const BSK = 0xf0b89a;
  const brahma = makeDoll({ skin: BSK, lower: 0xfff6e6, upper: C.vermilion, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.35 });
  brahma.crownSlot.add(makeCrown(1));
  addHeads(brahma, { skin: BSK, hair: 0xf1ede4, stern: false }).forEach((h, k) => (h.visible = k === 0 || k === 4));
  const god = (o) => { const d = makeDoll({ hem: C.gold, tilak: "line", scale: 1.15, ...o }); d.crownSlot.add(makeCrown(1)); return d; };
  const indra = god({ skin: C.skin, lower: 0xfff6e6, upper: C.turmeric, sashAcross: C.vermilion });
  const vajra = makeVajra(0.75);
  vajra.root.position.set(0, -0.66, 0.06); vajra.root.rotation.x = Math.PI / 2;
  indra.armR.add(vajra.root);
  const surya = god({ skin: 0xf6c070, lower: C.vermilion, upper: 0xffd27a, sashAcross: C.gold });
  const disc = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 32), metal(C.gold, 0.3));
  disc.position.set(0, 0.05, -0.3);
  const discGlow = makeGlow(0xffc060, 2.6); discGlow.position.set(0, 0.05, -0.4); discGlow.material.opacity = 0.5;
  surya.head.add(disc, discGlow);
  const vishnu = makeDoll({ skin: 0x3f7fd0, lower: C.turmeric, hem: C.gold, sashAcross: C.turmeric, tilak: "line", scale: 1.4 });
  vishnu.crownSlot.add(makeCrown(1.1));
  const chakra = new THREE.Group();
  chakra.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 24), metal(C.gold, 0.3)), makeGlow(0xfff0a0, 1.3));
  chakra.position.set(0, -0.98, 0);
  vishnu.armR.add(chakra);
  const dash = makeDoll({ skin: C.skin, lower: C.maroon, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.25 });
  dash.crownSlot.add(makeCrown(1));
  const vali = makeMonkey({ fur: 0xc89a4a, face: 0xf6dca8, lower: C.turmeric, hem: C.vermilion, band: C.vermilion, sashAcross: C.gold, scale: 1.12 });
  vali.crownSlot.add(makeCrown(0.8));
  const sugriva = makeMonkey({ fur: 0xb07a44, face: 0xf0cfa0, lower: C.vermilion, hem: C.gold, band: C.gold, scale: 1.05 });
  sugriva.crownSlot.add(makeCrown(0.72));
  const nala = makeMonkey({ fur: 0x8a5a34, face: 0xe8c8a0, lower: 0x2f6fb8, hem: C.gold, band: C.gold, scale: 1.0 });
  nala.armR.add(block);
  const hanuman = makeMonkey({ fur: 0xd9883a, face: 0xf6d8a8, lower: C.vermilion, hem: C.gold, band: C.gold, sashAcross: C.turmeric, scale: 1.1 });
  hanuman.crownSlot.add(makeCrown(0.75));
  const mace = makeMace(1.3);
  mace.position.set(0, -0.62, 0.05);
  hanuman.armL.add(mace);
  const FURS = [0x9a6a3c, 0xb07a44, 0x8a5a34, 0xa8743e, 0x7a4c2c, 0xc08a50];
  const LOWS = [C.turmeric, C.vermilion, 0x2f6fb8, C.leaf, 0x8a3fb0, C.sindoor];
  const pool = Array.from({ length: 12 }, (_, k) => makeMonkey({ fur: FURS[k % 6], lower: LOWS[(k * 5) % 6], hem: C.gold, band: C.gold, scale: 0.75 }));
  const garuda = makeGaruda();
  const heroes = [vali, sugriva, nala, hanuman];
  const actors = [brahma, indra, surya, vishnu, dash, ...heroes, ...pool];
  add(...actors, garuda);
  const everything = [...actors.map((a) => a.root), garuda.root];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const GLADE = { ...LOOKS.dusk, top: 0x2a2466, mid: 0xc07050, ground: 0x6a6a3a, key: [0xffb070, 2.2], stars: 0.4 };
  const HEAVEN = LOOKS.heaven, HALL = LOOKS.gold, KEY = [0.35, 0.6, 0.72];
  const SUNRISE = { ...LOOKS.dawn, sun: [0xfff0c0, 1, [0, 0.2, -1], 2.4], ground: 0x8a7a6a, key: [0xffd8a8, 2.2] };
  const PEAK = { ...LOOKS.day, ground: 0x8a8a7a };
  const SHORE = { ...LOOKS.dusk, ground: 0xd9c39a };
  const OPEN = { ...LOOKS.heaven, ground: 0xdfe9ff };
  const HILLS = { ...LOOKS.dusk, ground: 0x5a7a4a, stars: 0.3 };

  // A monkey springing up where a spark lands: born at time b (the spark's glow fades as it grows).
  function spring(d, g, t, b, x, z, s = 0.75, yaw = 0) {
    const k = ramp(t, b, b + 0.45, E.back);
    g.visible = t > b - 0.6 && t < b + 1.2;
    g.position.set(x, 0.9, z); g.material.opacity = 0.55 * win(t, b - 0.6, b + 1.2, 0.5);
    d.root.visible = k > 0.02;
    reset(d); place(d, x, z, yaw); d.root.scale.setScalar(s * Math.max(0.03, k));
    express(d, "wonder", ramp(t, b + 0.3, b + 0.8) * (1 - ramp(t, b + 1.6, b + 2.2)));
    if (t > b + 1.6) express(d, "joy", 1);
    gaze(d, 0, 6, -1, ramp(t, b + 0.3, b + 0.8) * (1 - ramp(t, b + 2.0, b + 2.6)));
  }
  const SPOTS = [[-1.3, 1.2, 0.3], [1.2, 1.0, -0.3], [0.0, 0.0, 0], [-0.8, -1.5, 0.2], [0.8, -1.7, -0.2], [-1.8, -2.6, 0.3], [1.8, -2.8, -0.3], [0.5, -3.6, 0]];
  const BORN = [-1.0, -0.8, -0.5, -0.2, 0.6, 1.2, 1.8, 2.4];

  const shots = [
    // 0 the hook: sparks fall from a dusk sky into a clearing, and where each lands a monkey springs up
    { t: 0, z: 0, look: GLADE, cam: [[0.2, 4.4, 12.6], [0.1, 4.0, 10.6]], at: [[0, 1.5, -1.2], [0, 1.45, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        sparks.tick(t, 1);
        SPOTS.forEach(([x, z, yaw], k) => spring(pool[k], landGlows[k], t, BORN[k], x, z, 0.75, yaw));
      } },
    // 1 Vishnu was to be born on earth as a man: in heaven he looks down
    { t: B[1][0] - 0.4, z: 1, look: HEAVEN, cam: [[0.3, 3.4, 10.6], [0.2, 3.3, 9.2]], at: [[0, 3.4, -1], [0, 3.35, -1]], fov: 36, ease: E.out2,
      act: (t) => {
        show(vishnu);
        reset(vishnu); place(vishnu, 0, -1, 0, VY); arms(vishnu, 0.2, 0.15, 0.6, 0.25); gaze(vishnu, 0.4, -3, 4, ramp(t, B[1][0], B[1][0] + 1.0));
        halo.visible = true; halo.position.set(0, 3.2, -1.6); halo.material.opacity = 0.35;
      } },
    // 2 the son of King Dasharatha: in Ayodhya a light comes down to the king
    { t: at(1, 0.6), z: 2, look: HALL, keyDir: KEY, cam: [[0.3, 2.8, -1.0], [0.2, 2.75, -2.2]], at: [[0, 3.1, -10], [0, 3.05, -10]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(1, 0.6), d = ramp(t, t0, t0 + 1.4, E.out2);
        alight.intensity = 2.4; aBanners.forEach((b, i) => b.wave(t, i));
        cradles.forEach((c) => (c.root.visible = false));
        show(dash); reset(dash); place(dash, 0, -10, 0); pray(dash, ramp(t, t0 + 0.2, t0 + 0.9, E.antic)); gaze(dash, 0, 6, -9.5, d); express(dash, "wonder", d);
        descend.visible = true; descend.position.set(0, lerp(7, 4.2, d), -9.6); descend.material.opacity = 0.5;
      } },
    // 3 so Brahma gave the gods an order: Brahma on his cloud, Indra and Surya bowing before him
    { t: B[2][0] - 0.4, z: 1, look: HEAVEN, cam: [[0.3, 4.1, 16.4], [0.2, 4.0, 15.0]], at: [[0, 3.0, -1.4], [0, 2.95, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        show(brahma, indra, surya);
        reset(brahma); place(brahma, 0.1, -2.6, 0, VY); arms(brahma, 0.15, 0.1, 0.15 + 1.3 * ramp(t, B[2][0] + 0.2, B[2][0] + 0.9, E.antic), 0.3);
        reset(indra); place(indra, -1.7, 0.7, 2.6, VY); pray(indra, 0.9); bow(indra, 0.2); gaze(indra, 0.1, 3.3, -2.6, 0.8);
        reset(surya); place(surya, 1.8, 0.6, -2.6, VY); pray(surya, 0.9); bow(surya, 0.2); gaze(surya, 0.1, 3.3, -2.6, 0.8);
        halo.visible = true; halo.position.set(0.1, 3.6, -3.4); halo.material.opacity = 0.3;
      } },
    // 4 give him mighty helpers: close on Brahma, his hand up
    { t: at(2, 0.61), z: 1, look: HEAVEN, cam: [[0.4, 3.3, 4.4], [0.3, 3.3, 3.6]], at: [[0.1, 3.55, -2.6], [0.1, 3.5, -2.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.61), up = ramp(t, t0, t0 + 0.6, E.antic);
        show(brahma);
        reset(brahma); place(brahma, 0.1, -2.6, 0, VY); arms(brahma, 0.15, 0.1, 1.45 + 0.6 * up, 0.25); express(brahma, "stern", 0.5 * up);
        halo.visible = true; halo.position.set(0.1, 3.8, -3.4); halo.material.opacity = 0.3;
      } },
    // 5 father sons in the form of monkeys: three lights come down into the clearing and become three monkeys
    { t: B[3][0] - 0.4, z: 0, look: GLADE, cam: [[0.3, 2.9, 10.4], [0.2, 2.75, 9.0]], at: [[0, 2.0, -0.4], [0, 1.95, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[3][0] - 0.4;
        sparks.tick(t, 0.35);
        [[-1.2, 0.2, 0.2], [0, -0.9, 0], [1.2, 0.2, -0.2]].forEach(([x, z, yaw], k) => {
          const b = t0 + 0.6 + 0.45 * k, f = ramp(t, t0 + 0.1 * k, b, E.in2);
          falls[k].visible = t < b + 0.8; falls[k].position.set(x, lerp(8, 0.9, f), z); falls[k].material.opacity = 0.6 * (1 - ramp(t, b, b + 0.8));
          const d = pool[8 + k], g = ramp(t, b, b + 0.45, E.back);
          d.root.visible = g > 0.02; reset(d); place(d, x, z, yaw); d.root.scale.setScalar(0.95 * Math.max(0.03, g)); express(d, "wonder", ramp(t, b + 0.2, b + 0.6));
        });
      } },
    // 6 able to change shape, as swift as the wind: one grows huge and small again, one leaps across the clearing
    { t: at(3, 0.45), z: 0, look: GLADE, cam: [[0.4, 3.4, 12.8], [0.3, 3.3, 11.8]], at: [[0, 2.4, -0.6], [0, 2.4, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(3, 0.45), grow = Math.sin(Math.PI * ramp(t, t0 + 0.1, t0 + 1.4, E.io)), jump = ramp(t, t0 + 0.9, t0 + 2.2, E.io);
        wind.tick(t, 0.9);
        const a = pool[8], b = pool[10];
        show(a, b);
        reset(a); place(a, -1.4, -0.6, 0.3); a.root.scale.setScalar(0.95 * (1 + 0.9 * grow)); express(a, "laugh", grow);
        reset(b); place(b, lerp(2.6, -2.8, jump), 0.8, -1.3, 2.8 * Math.sin(Math.PI * jump)); b.root.scale.setScalar(0.95); b.tilt.rotation.x = 0.5 * Math.sin(Math.PI * jump); arms(b, 2.4 * Math.sin(Math.PI * jump) + 0.2, 0.3); express(b, "laugh", 1);
      } },
    // 7 Indra fathered Vali: the king of the gods with his thunderbolt, and his son beside him
    { t: B[4][0] - 0.4, z: 1, look: HEAVEN, cam: [[0.2, 3.0, 10.6], [0.1, 2.95, 9.4]], at: [[-0.1, 3.05, -0.8], [-0.1, 3.0, -0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        const up = ramp(t, B[4][0] - 0.2, B[4][0] + 0.5, E.antic);
        show(indra, vali);
        reset(indra); place(indra, -0.7, -1.1, 0.25, VY); arms(indra, 0.15, 0.05, 1.0 + 1.0 * up, -0.15); gaze(indra, 1.0, 2.2, -0.4, 0.7);
        reset(vali); place(vali, 1.05, -0.4, -0.25, VY); express(vali, "joy", 1); arms(vali, 0.25, 0.25, 0.25, 0.25); vali.tail.rotation.z = -0.4 + 0.15 * Math.sin(t * 3);
        halo.visible = true; halo.position.set(-1.0, 3.4, -2.0); halo.material.opacity = 0.3;
      } },
    // 8 the Sun fathered Sugriva: on a peak at sunrise, the sun behind him
    { t: at(4, 0.52), z: 3, look: SUNRISE, cam: [[0.4, 1.9, 9.0], [0.3, 1.9, 8.0]], at: [[0, 2.7, -1], [0, 2.7, -1]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(4, 0.52), up = ramp(t, t0 + 0.2, t0 + 0.9, E.antic);
        show(sugriva);
        reset(sugriva); place(sugriva, 0, 0, 0, PY); arms(sugriva, 0.2 + 2.0 * up, 0.3, 0.2 + 2.0 * up, 0.3); express(sugriva, "joy", 1); sugriva.tail.rotation.z = -0.4 + 0.15 * Math.sin(t * 3);
      } },
    // 9 the divine architect fathered Nala: on the shore he sets a carved stone on his heap
    { t: B[5][0] - 0.4, z: 4, look: SHORE, cam: [[1.0, 2.4, 9.8], [0.8, 2.35, 8.6]], at: [[-0.9, 2.1, 1.4], [-0.9, 2.05, 1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[5][0] - 0.4, lift = ramp(t, t0 + 0.3, t0 + 1.2, E.antic);
        sea.tick(t); sea.dry(0);
        bridge.forEach((b) => (b.visible = false));
        show(nala);
        reset(nala); place(nala, -0.4, 2.2, -0.45); arms(nala, 0.2, 0.05, 0.9 + 0.5 * lift, -0.25); express(nala, "calm", 1); gaze(nala, -1.9, 1.6, 1.8, 0.3);
      } },
    // 10 who would one day bridge the sea: stone after stone goes out across the water, and Nala watches
    { t: at(5, 0.58), z: 4, look: SHORE, cam: [[5.2, 6.0, 8.2], [4.8, 5.8, 7.2]], at: [[0, 0.6, -9], [0, 0.6, -10]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.58);
        sea.tick(t); sea.dry(0);
        bridge.forEach((b, k) => { const g = ramp(t, t0 + 0.12 * k, t0 + 0.12 * k + 0.35, E.back); b.visible = g > 0.02; b.scale.setScalar(Math.max(0.03, g)); });
        show(nala);
        reset(nala); place(nala, -1.2, 1.4, Math.PI - 0.3); arms(nala, 0.15, 0.05, 0.12, 0.05); nala.armR.visible = true; block.visible = false; gaze(nala, 0, 0.5, -12, 1);
      } },
    // 11 the Wind god fathered Hanuman: on a peak in a gale, with his mace
    { t: B[6][0] - 0.4, z: 3, look: PEAK, cam: [[-0.5, 1.8, 9.4], [-0.3, 1.9, 8.2]], at: [[0, 2.85, -0.5], [0, 2.85, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        gust.tick(t, 1);
        show(hanuman);
        reset(hanuman); place(hanuman, 0, 0, 0.1, PY); arms(hanuman, 0.9 + 0.05 * Math.sin(t * 2), 0.15, 0.2, 0.2); express(hanuman, "joy", 1); hanuman.tail.rotation.z = -0.4 + 0.2 * Math.sin(t * 4);
        gaze(hanuman, -3, 3.5, 4, 0.6);
      } },
    // 12 as swift as Garuda, wise and tireless: Hanuman flies beside Garuda, clouds streaming past
    { t: at(6, 0.43), z: 5, look: OPEN, noGround: true, cam: [[1.4, 4.6, 10.2], [1.2, 4.5, 9.4]], at: [[0.9, 4.4, -1.4], [0.9, 4.4, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        sky.forEach((c, k) => { const x = ((((-t * 9 + 40 * hash(k, 1)) % 40) + 40) % 40) - 20; c.position.set(x, 1.5 + 6.5 * hash(k, 3), -3 - 14 * hash(k, 4)); });
        show(hanuman, garuda);
        reset(hanuman); place(hanuman, -0.4, 0.2, Math.PI / 2, 3.4 + 0.15 * Math.sin(t * 2)); hanuman.tilt.rotation.x = 1.25; arms(hanuman, 2.8, 0.15, 2.8, 0.15); hanuman.head.rotation.x = -0.9; express(hanuman, "joy", 1);
        garuda.root.position.set(1.4, 5.4 + 0.2 * Math.sin(t * 2 + 1), -2.6); garuda.root.rotation.set(0, Math.PI / 2, 0); garuda.root.scale.setScalar(0.85); garuda.flap(0.35 * Math.sin(t * 5));
      } },
    // 13 each son had the shape and the courage of his father: the four in two rows, each with his father's light
    { t: B[7][0] - 0.4, z: 0, look: GLADE, cam: [[0.3, 3.0, 12.6], [0.2, 2.9, 11.2]], at: [[0, 2.85, -0.6], [0, 2.8, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        show(...heroes);
        [[vali, -0.8, 0.7, 0.15], [sugriva, 0.85, 0.7, -0.15], [nala, -1.6, -1.2, 0.25], [hanuman, 1.6, -1.2, -0.25]].forEach(([d, x, z, yaw], k) => {
          reset(d); place(d, x, z, yaw); express(d, k === 2 ? "calm" : "joy", 1); d.tail.rotation.z = -0.4 + 0.15 * Math.sin(t * 3 + k);
          const g = landGlows[k]; g.visible = true; g.position.set(x, 2.2, z - 0.6); g.material.color.set([0xffe08a, 0xff9a4a, 0xfff6e6, 0x9fd4f0][k]); g.material.opacity = 0.35;
        });
        arms(vali, 0.25, 0.3, 0.25, 0.3); arms(hanuman, 0.9, 0.15, 0.2, 0.2); arms(nala, 0.2, 0.05, 0.9, -0.25); arms(sugriva, 0.3, 0.3, 0.3, 0.3);
      } },
    // 14 thousands upon thousands filled the mountains and forests
    { t: B[8][0] - 0.4, z: 6, look: HILLS, cam: [[0.5, 6.5, 19], [0.3, 6.0, 16.5]], at: [[0, 1.6, -4], [0, 1.6, -4]], fov: 36, ease: E.out2,
      act: (t) => {
        pool.forEach((d, k) => {
          const x = -3.4 + (k % 6) * 1.36 + 0.68 * Math.floor(k / 6) + 0.3 * hash(k, 1), z = -1.5 - Math.floor(k / 6) * 3.2 - 1.2 * hash(k, 2);
          show(d); reset(d); place(d, x, z, 0.3 * (hash(k, 3) - 0.5)); d.root.scale.setScalar(0.65 + 0.15 * hash(k, 4)); express(d, "joy", 1);
          d.root.position.y = 0.25 * Math.abs(Math.sin(t * 3 + k));
        });
        show(vali, hanuman);
        reset(vali); place(vali, -1.0, 1.6, 0.1); express(vali, "joy", 1); arms(vali, 0.3, 0.3);
        reset(hanuman); place(hanuman, 1.1, 1.4, -0.1); express(hanuman, "joy", 1); arms(hanuman, 0.9, 0.15, 0.2, 0.2);
      } },
    // 15 an army, years before the war: they all raise their arms
    { t: at(8, 0.63), z: 6, look: HILLS, cam: [[0.4, 3.6, 12.4], [0.3, 3.4, 11.0]], at: [[0, 2.5, -1.6], [0, 2.45, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.63), up = ramp(t, t0 + 0.1, t0 + 0.7, E.antic);
        pool.slice(0, 8).forEach((d, k) => {
          const x = -2.1 + (k % 4) * 1.4 + 0.7 * Math.floor(k / 4) + 0.2 * hash(k, 5), z = -2.6 - Math.floor(k / 4) * 2.4;
          show(d); reset(d); place(d, x, z, 0.2 * (hash(k, 6) - 0.5)); d.root.scale.setScalar(0.75); express(d, "laugh", up); arms(d, 0.2 + 2.3 * up, 0.35, 0.2 + 2.3 * up, 0.35);
          d.root.position.y = 0.2 * Math.abs(Math.sin(t * 5 + k)) * up;
        });
        show(vali, sugriva);
        reset(vali); place(vali, -1.0, 0.9, 0.15); express(vali, "laugh", up); arms(vali, 0.25 + 2.2 * up, 0.3, 0.25 + 2.2 * up, 0.3);
        reset(sugriva); place(sugriva, 1.0, 0.9, -0.15); express(sugriva, "laugh", up); arms(sugriva, 0.25 + 2.2 * up, 0.3, 0.25 + 2.2 * up, 0.3);
      } },
    // 16 tomorrow: four brothers are born. Four cradles in the golden hall.
    { t: B[9][0] - 0.45, z: 2, look: HALL, keyDir: KEY, cam: [[0.3, 5.6, 1.8], [0.2, 5.4, 0.8]], at: [[0, 0.7, -7.2], [0, 0.7, -7.2]], fov: 36, ease: E.out2,
      act: (t) => {
        alight.intensity = 2.4; aBanners.forEach((b, i) => b.wave(t, i));
        cradles.forEach((c, k) => { c.root.visible = true; c.rock.rotation.z = 0.06 * Math.sin(t * 1.4 + k); });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    alight.intensity = 0; halo.visible = false; descend.visible = false;
    sparks.tick(t, 0); wind.tick(t, 0); gust.tick(t, 0);
    landGlows.forEach((g) => { g.visible = false; g.material.color.set(0xffe08a); });
    falls.forEach((g) => (g.visible = false));
    cradles.forEach((c) => { c.root.visible = true; c.rock.rotation.set(0, 0, 0); });
    bridge.forEach((b) => { b.visible = true; b.scale.setScalar(1); });
    block.visible = true;
    sky.forEach((c) => c.position.set(0, -50, 0));
    garuda.root.position.set(0, 0, 0); garuda.root.rotation.set(0, 0, 0); garuda.root.scale.setScalar(1); garuda.flap(0);
    for (const d of [...heroes, ...pool]) { d.root.scale.setScalar(d.scale); d.tail.rotation.set(0, Math.PI / 2, -0.4); }
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
