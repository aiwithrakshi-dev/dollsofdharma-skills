// Day 4, Ramayana: the sage who had never seen a woman (Bala Kanda, sargas 9 to 11).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, turned, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeCow, makeFire, makeLink, makePalace, makeRig, makeRain, makeBanner, place, face, arms, pray, bow, walk, setEyes, reset, idle } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day004-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zF = st.zone(); // 0 the hermitage in the forest
  const zC = st.zone(); // 1 a forest path (and, later, the green road to Ayodhya)
  const zA = st.zone(); // 2 Anga: parched land outside the city gate
  const zP = st.zone(); // 3 King Romapada's hall
  const zY = st.zone(); // 4 the fire of the sacrifice (tomorrow)
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const MARI = 0xff8a3c;

  // ---- the hermitage ----
  const hut = makeHut(1.15);
  hut.position.set(-3.3, 0, -9.2);
  hut.rotation.y = 0.5;
  zF.add(hut);
  for (const [x, z, h, lf] of [[-7.5, -3, 9, 0x2c8a4c], [6.2, -6, 10, 0x23743f], [-6.5, -12, 11, 0x358f52], [2.2, -12, 9, 0x2c8a4c], [8.5, -13, 12, 0x23743f], [-1.5, -17, 12, 0x358f52], [-10, -8, 10, 0x23743f], [10.4, -3, 9, 0x2c8a4c], [5.4, -18, 11, 0x358f52], [-9, -18, 12, 0x2c8a4c]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zF.add(tr);
  }
  const hfire = makeFire(0.85);
  zF.add(box(1.3, 0.16, 1.3, paint(0x9a5a3c), 0.2, 0.08, -4.2), hfire.root);
  hfire.root.position.set(0.2, 0.14, -4.2);
  const pot = turned([[0, 0], [0.16, 0], [0.26, 0.14], [0.27, 0.3], [0.14, 0.44], [0.1, 0.56], [0.14, 0.6], [0, 0.6]], metal(0xb8743a, 0.5), 18);
  zF.add(pot);

  // ---- the forest path: two rows of trees that repeat every 10 units, so they can slide past for ever ----
  const trees = new THREE.Group();
  for (let i = 0; i < 22; i++) {
    const tr = makeTree(7.5 + (i % 3) * 1.5, [0x2c8a4c, 0x23743f, 0x358f52][i % 3]);
    tr.position.set((i % 2 ? 1 : -1) * (6.4 + (i % 3) * 1.7), 0, 25 - Math.floor(i / 2) * 10 - (i % 2) * 5);
    trees.add(tr);
  }
  for (let i = 0; i < 16; i++) trees.add(ball(0.45 + hash(i) * 0.4, lacquer(i % 2 ? 0x358f52 : 0x2c8a4c), (i % 2 ? 1 : -1) * (4.2 + hash(i, 1) * 1.6), 0.2, 22 - i * 5));
  zC.add(trees);

  // ---- Anga: cracked ground, dry trees, the city gate ----
  for (let i = 0; i < 26; i++) {
    const c = box(0.05 + hash(i, 3) * 0.05, 0.02, 1.2 + hash(i) * 2.2, paint(0x7a5a36), (hash(i, 1) - 0.5) * 16, 0.02, 4 - hash(i, 2) * 16);
    c.rotation.y = hash(i, 4) * 3.1;
    c.castShadow = false;
    zA.add(c);
  }
  for (const [x, z, h] of [[-4.6, -4.5, 5.5], [5.2, -6.5, 6.5], [-7.5, -10, 7], [7.6, -1.5, 5]]) {
    const tr = makeTree(h, 0xa8905a);
    tr.position.set(x, 0, z);
    tr.scale.set(1, 1, 1);
    zA.add(tr);
  }
  const SAND = paint(0xd9b37a), SANDD = paint(0xb98a52);
  const gate = new THREE.Group();
  gate.add(box(1.3, 6.2, 1.3, SAND, -2.9, 3.1, 0), box(1.3, 6.2, 1.3, SAND, 2.9, 3.1, 0), box(8.6, 1.1, 1.5, SANDD, 0, 6.75, 0), box(7.2, 0.5, 1.3, SAND, 0, 7.55, 0), ball(0.5, metal(C.gold), 0, 8.2, 0), box(16, 3.6, 0.8, SAND, -11.2, 1.8, 0), box(16, 3.6, 0.8, SAND, 11.2, 1.8, 0));
  gate.position.set(0, 0, -11);
  zA.add(gate);
  const flags = [[-2.9, C.vermilion], [2.9, C.turmeric]].map(([x, hex]) => { const b = makeBanner(hex, 2.6); b.root.position.set(x, 6.2, -11); zA.add(b.root); return b; });
  for (const [x, z, s] of [[-6.5, -15.5, 1.2], [6.2, -16.5, 1.3], [0.5, -18, 1.1]]) { const h = makeHut(s); h.position.set(x, 0, z); zA.add(h); }
  const rain = makeRain({ n: 320, w: 15, d: 14, h: 11 });
  rain.root.position.set(0.8, 0, -1.5);
  zA.add(rain.root);

  // ---- the hall ----
  zP.add(makePalace());

  // ---- the sacrifice ----
  const altar = new THREE.Group();
  altar.add(box(2.4, 0.3, 2.4, paint(0x9a5a3c), 0, 0.15, 0), box(1.8, 0.3, 1.8, paint(0xb5552f), 0, 0.45, 0));
  const yfire = makeFire(1.45);
  yfire.root.position.y = 0.58;
  const bowl = new THREE.Group();
  bowl.add(turned([[0, 0], [0.2, 0.02], [0.4, 0.2], [0.5, 0.42], [0.46, 0.44], [0.36, 0.24], [0.18, 0.08], [0, 0.07]], metal(C.gold, 0.3), 24), cyl(0.43, 0.43, 0.04, lacquer(0xfff6e6), 0, 0.38, 0, 24));
  const bowlGlow = makeGlow(0xffe6a0, 3.2);
  bowlGlow.position.y = 0.25;
  bowl.add(bowlGlow);
  const sparks = [0, 1, 2, 3].map(() => { const g = makeGlow(0xfff3c0, 0.5); zY.add(g); return g; });
  const ylight = new THREE.PointLight(0xff9a50, 0, 14, 1.6);
  ylight.position.set(0, 2.2, 1.6);
  altar.add(yfire.root, bowl, ylight);
  zY.add(altar);
  const yflags = [[-4.2, -3.5], [4.2, -3.5], [-5.5, -8], [5.5, -8]].map(([x, z], k) => { const b = makeBanner(k % 2 ? C.turmeric : C.vermilion, 5.2); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zY.add(b.root); return b; });

  // ---- the cast ----
  const rishi = makeDoll({ skin: C.skin, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, bun: true, tilak: "line", scale: 1.05 });
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.4, 10), lacquer(C.ivory));
  horn.position.set(0, 0.5, 0.22);
  horn.rotation.x = 0.6;
  rishi.head.add(horn);
  rishi.laddu = ball(0.14, lacquer(0xf7c948), 0, -0.78, 0.04);
  rishi.armR.add(rishi.laddu);
  rishi.fruit = ball(0.14, lacquer(C.vermilion), 0, -0.78, 0.04);
  rishi.armL.add(rishi.fruit);
  const father = makeDoll({ skin: 0xd9a070, lower: 0xb5552f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", scale: 1.22 });
  const dancers = [[0xe8327a, 0xffd0e0], [0x1fa3a3, 0xfff3c4], [0xf2b01e, 0xd8322a]].map(([lw, up]) => makeDoll({ skin: 0xf6d2a8, female: true, lower: lw, upper: up, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 }));
  const roma = makeDoll({ skin: C.skin, lower: C.indigo, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, beard: 0x2a1a12, tilak: "line", scale: 1.15 });
  roma.crownSlot.add(makeCrown(1));
  const priests = [[0xe8862b, 0xf1ede4], [0xfff6e6, 0x9a9aa0]].map(([lw, hr]) => makeDoll({ skin: C.skin, lower: lw, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: hr, beard: hr, bun: true, tilak: "line", scale: 1.1 }));
  const shanta = makeDoll({ skin: 0xf6d2a8, female: true, lower: C.leaf, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.0 });
  const dash = makeDoll({ skin: C.skin, lower: C.maroon, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.25 });
  dash.crownSlot.add(makeCrown(1));
  const folkLook = [{ skin: 0xc98a58, lower: 0x9a5a3c, hem: 0xd9c9a0, band: 0xd9c9a0, scale: 1.0 }, { skin: 0xd9a070, female: true, lower: 0x6b7a3a, upper: 0xd9a066, hem: 0xd9c9a0, band: 0xd9c9a0, tilak: "dot", scale: 0.98 }];
  const folk = folkLook.map((o) => makeDoll(o)), folkSad = folkLook.map((o) => makeDoll({ ...o, stern: true }));
  const cow = makeCow({ hex: 0xe8dcc8, thin: 0.62, bell: false });
  function makePlate(fruit) {
    const g = new THREE.Group();
    g.add(cyl(0.36, 0.3, 0.05, fruit ? lacquer(0x3f9a4c) : metal(C.gold, 0.35), 0, 0, 0, 20));
    (fruit ? [C.vermilion, MARI, C.turmeric, 0x8a3fb0, C.vermilion, MARI] : [0xf7c948, 0xf7c948, 0xf2b01e, 0xf7c948, 0xf2b01e, 0xf7c948]).forEach((hex, i) => {
      const a = i * 1.257;
      g.add(ball(0.105, lacquer(hex), i ? 0.19 * Math.cos(a) : 0, i ? 0.12 : 0.26, i ? 0.19 * Math.sin(a) : 0));
    });
    g.position.set(0, 1.08, 0.74);
    return g;
  }
  const mala = (d) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 22), lacquer(MARI)); m.rotation.x = Math.PI / 2 + 0.38; m.position.set(0, 1.36, 0.1); d.squash.add(m); d.mala = m; };
  for (const d of dancers) { d.plate = makePlate(false); d.squash.add(d.plate); }
  rishi.plate = makePlate(true);
  rishi.squash.add(rishi.plate);
  mala(rishi); mala(shanta);
  const rig = makeRig();
  const petals = Array.from({ length: 20 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.42));
  const flies = [0xfff0a0, 0xffb0d0, 0xb0e0ff].map((hex) => makeGlow(hex, 0.34));
  const streaks = Array.from({ length: 10 }, () => makeLink(glowMat(0xfff0d8), 0.02));
  const actors = [rishi, father, ...dancers, roma, ...priests, shanta, dash, ...folk, ...folkSad];
  add(...actors, cow, rig, ...petals, ...flies, ...streaks);
  const everything = [...actors.map((a) => a.root), cow.root, rig.root, ...petals, ...flies, ...streaks];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const KEY = [0.35, 0.6, 0.72];
  const L = Math.PI / 2 - 0.55, R = -Math.PI / 2 + 0.5; // facing right and facing left, three-quarters to the camera
  const FOREST = { ...LOOKS.day, ground: 0x7fa052 };
  const DRY = { ...LOOKS.day, top: 0xd6a85a, mid: 0xf6dfa8, bot: 0xe9c586, fog: [0xf2d9a0, 40, 240], key: [0xfff0d0, 3.0], hemi: [0xfff0d0, 0xb08a52, 0.85], sun: [0xfff6d8, 1, [0.25, 0.5, -0.83], 1.6], ground: 0xcaa462 };
  const MONSOON = { top: 0x34425e, mid: 0x7888a4, bot: 0x8494ac, fog: [0x8a9ab2, 26, 190], key: [0xd8e6f8, 1.9], hemi: [0xc8d8ec, 0x5a6e52, 0.95], sun: [0xffffff, 0, [0.25, 0.5, -0.83], 1], stars: 0, ground: 0x7d8f58 };

  function rainPetals(t, t0, cx, cz, top = 7, spread = 4.4, speed = 1.5) {
    petals.forEach((p, k) => {
      p.visible = t > t0;
      const y = top - (((t - t0) * speed + hash(k, 2) * top) % top);
      p.position.set(cx + (hash(k) - 0.5) * spread + 0.25 * Math.sin(t * 1.3 + k), y, cz + (hash(k, 1) - 0.5) * 4);
      p.material.opacity = 0.75 * clamp(y / 2) * ramp(t, t0, t0 + 0.6);
    });
  }
  // A dancer's step: a sway, a bounce and arms that rise and fall in turn.
  function dance(d, t, k, amt = 1) {
    d.root.rotation.y += 0.22 * amt * Math.sin(t * 3 + k);
    d.tilt.rotation.z = 0.12 * amt * Math.sin(t * 6 + k * 2);
    d.root.position.y += 0.09 * amt * Math.abs(Math.sin(t * 6 + k * 2));
    arms(d, 1.3 + 1.1 * amt * Math.max(0, Math.sin(t * 6 + k * 2)), 0.45 * amt, 1.3 + 1.1 * amt * Math.max(0, -Math.sin(t * 6 + k * 2)), 0.45 * amt);
  }
  const slide = (t, v = 3) => (trees.position.z = -((t * v) % 10));
  const carry = (d) => { d.plate.visible = true; arms(d, 0.92, -0.15); };

  const shots = [
    // 0 the hook: a young sage with a small horn on his head stares, puzzled, at three dancers in his forest
    { t: 0, z: 1, look: FOREST, cam: [[0.3, 2.3, 13.0], [0.0, 2.3, 11.6]], at: [[0.0, 2.85, -0.6], [0.0, 2.8, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const q = ramp(t, 0.6, 1.8);
        show(rishi, ...dancers); reset(rishi); place(rishi, -1.1, 0.3, L - 0.25); bow(rishi, -0.22 * q); rishi.head.rotation.z = 0.24 * q + 0.05 * Math.sin(t * 2.4); arms(rishi, 0.5 * q, 0.35 * q);
        [[1.05, 0.5], [1.75, -1.7], [0.35, -3.4]].forEach(([x, z], k) => { const d = dancers[k]; reset(d); place(d, x, z, R + 0.2); dance(d, t, k); });
      } },
    // 1 the hermitage: a father, a son and a fire
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[0.8, 5.8, 11.8], [0.3, 4.6, 9.6]], at: [[0.1, 1.9, -3.4], [0.1, 1.9, -3.4]], fov: 36, ease: E.out2,
      act: (t) => {
        hfire.tick(t); pot.position.set(1.7, 0, -5.4);
        show(rishi, father); reset(father); place(father, -1.35, -3.4, L); pray(father, 1); bow(father, 0.12);
        reset(rishi); place(rishi, 1.6, -3.2, R); pray(rishi, 1); bow(rishi, 0.15 + 0.1 * Math.sin(t * 1.2));
      } },
    // 2 he had never seen a woman, or a town
    { t: at(1, 0.52), z: 0, look: FOREST, cam: [[-0.5, 2.2, 6.6], [-0.3, 2.2, 5.8]], at: [[0.35, 2.7, -3.0], [0.35, 2.65, -3.0]], fov: 36,
      act: (t) => {
        hfire.root.visible = false; pot.position.set(40, 0, 0);
        show(rishi, father, ...flies); reset(father); place(father, -1.05, -6.8, 0.3); pray(father, 1); setEyes(father, 0.12); father.head.rotation.x = 0.1;
        reset(rishi); place(rishi, 0.55, -3.0, 0); rishi.head.rotation.y = 0.5 * Math.sin(t * 1.5); rishi.head.rotation.x = -0.12; arms(rishi, 0.3 + 0.9 * Math.max(0, Math.sin(t * 1.5)), 0.3, 0.3 + 0.9 * Math.max(0, -Math.sin(t * 1.5)), 0.3);
        flies.forEach((f, k) => { f.position.set(0.55 + 1.3 * Math.sin(t * 1.5 + k * 2.1), 2.9 + 0.35 * Math.sin(t * 3.3 + k), -2.6 + 0.6 * Math.cos(t * 1.9 + k * 1.3)); f.material.opacity = 0.7; });
      } },
    // 3 Anga: no rain fell
    { t: B[2][0] - 0.4, z: 2, look: DRY, cam: [[0.5, 3.4, 11.6], [0.2, 3.0, 10.2]], at: [[0.2, 2.7, -1.6], [0.2, 2.65, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        show(cow, ...folkSad); cow.root.position.set(-1.7, 0, -3.2); cow.root.rotation.y = 0.9; cow.head.rotation.x = 0.5;
        reset(folkSad[0]); place(folkSad[0], 0.2, -0.6, 0.1); arms(folkSad[0], 2.5, 0.4); folkSad[0].head.rotation.x = -0.35;
        reset(folkSad[1]); place(folkSad[1], 1.75, -2.4, -0.25); arms(folkSad[1], 0.2, 0, 2.3, -0.3); folkSad[1].head.rotation.x = -0.3;
        flags.forEach((b, k) => b.wave(t * 0.25, k));
      } },
    // 4 the priests tell King Romapada: bring that young sage here
    { t: at(2, 0.33), z: 3, look: mixLook(LOOKS.gold, DRY, 0.35), keyDir: KEY, cam: [[0.3, 2.5, 5.6], [0.1, 2.5, 4.6]], at: [[0, 3.3, -7.8], [0, 3.25, -7.8]], fov: 36,
      act: (t) => {
        const pt = ramp(t, at(2, 0.62), at(2, 0.74), E.back), nod = win(t, at(2, 0.85), B[2][1] + 0.9, 0.3);
        show(roma, ...priests); reset(roma); place(roma, 0, -8.8, 0); roma.head.rotation.x = 0.12 * Math.sin(t * 7) * nod; arms(roma, 0.1, 0, 1.5 * ramp(t, B[2][1] - 0.2, B[2][1] + 0.5, E.back), 0.2);
        priests.forEach((d, k) => { reset(d); place(d, k ? 1.75 : -1.75, -7.4, k ? -2.1 : 2.1); if (k) pray(d, 1); else arms(d, 0.2, 0.1, 1.6 * pt, 0.9 * pt); d.head.rotation.x = 0.06 * Math.sin(t * 5 + k); });
      } },
    // 5 so the king sent his court dancers into the forest
    { t: B[3][0] - 0.4, z: 1, look: FOREST, cam: [[0.6, 3.5, 12.6], [0.3, 3.3, 11.2]], at: [[0, 2.55, -1.3], [0, 2.5, -1.3]], fov: 36, ease: E.out2,
      act: (t) => {
        slide(t);
        [[0, 0.4], [-1.3, -1.9], [1.3, -3.6]].forEach(([x, z], k) => { const d = dancers[k]; show(d); reset(d); place(d, x, z, 0.08 * Math.sin(t * 2 + k)); walk(d, t * 8 + k * 2.1, 1); carry(d); });
      } },
    // 6 Rishyashringa welcomed them as guests, with fruit and water
    { t: B[4][0] - 0.4, z: 0, look: FOREST, cam: [[0.5, 2.3, 9.8], [0.3, 2.3, 8.6]], at: [[0.3, 2.85, -3.0], [0.3, 2.8, -3.0]], fov: 36, ease: E.out2,
      act: (t) => {
        hfire.root.visible = false; pot.position.set(0.15, 0, -2.2);
        const off = ramp(t, B[4][0], B[4][0] + 1.0, E.out2);
        show(rishi, dancers[0], dancers[1]); reset(rishi); place(rishi, lerp(-1.5, -0.95, off), -3.0, L); rishi.plate.visible = true; arms(rishi, 0.92, -0.15); bow(rishi, 0.22 * off);
        [[1.25, -2.9], [2.0, -4.8]].forEach(([x, z], k) => { const d = dancers[k]; reset(d); place(d, x, z, R); pray(d, 1); bow(d, 0.12 + 0.06 * Math.sin(t * 2 + k)); });
      } },
    // 7 they gave him sweets
    { t: B[5][0] - 0.4, z: 0, look: FOREST, cam: [[0.4, 2.3, 7.6], [0.2, 2.3, 6.8]], at: [[0, 2.7, -3.0], [0, 2.65, -3.0]], fov: 36,
      act: (t) => {
        hfire.root.visible = false; pot.position.set(40, 0, 0);
        const give = ramp(t, B[5][0] - 0.2, B[5][0] + 0.6, E.out2);
        show(rishi, dancers[0]); reset(rishi); place(rishi, -1.05, -3.0, L); arms(rishi, 0.2, 0, 1.25 * give, 0.1);
        const d = dancers[0]; reset(d); place(d, lerp(1.35, 0.95, give), -3.0, R); carry(d); bow(d, 0.12 * give);
      } },
    // 8 he had never tasted one, and thought they were fruits
    { t: at(5, 0.33), z: 0, look: FOREST, cam: [[0.5, 2.2, 5.2], [0.3, 2.2, 4.4]], at: [[0, 2.6, -3.0], [0, 2.55, -3.0]], fov: 36,
      act: (t) => {
        hfire.root.visible = false; pot.position.set(40, 0, 0);
        const w = Math.sin((t - at(5, 0.33)) * 2.6), joy = ramp(t, at(5, 0.82), B[5][1] + 0.3, E.back);
        show(rishi); reset(rishi); place(rishi, 0, -3.0, 0, 0.14 * joy * Math.abs(Math.sin(t * 7))); rishi.laddu.visible = true; rishi.fruit.visible = true; setEyes(rishi, 1.3);
        arms(rishi, 1.45 + 0.3 * Math.max(0, -w), 0.12, 1.45 + 0.45 * Math.max(0, w) + 0.3 * joy, 0.12); rishi.head.rotation.y = -0.38 * w * (1 - joy); rishi.head.rotation.z = 0.1 * w;
      } },
    // 9 next day he came looking for them, and they led him to Anga
    { t: B[6][0] - 0.4, z: 1, look: FOREST, cam: [[-0.6, 4.6, 13.4], [-0.3, 4.2, 12.0]], at: [[0, 2.3, -1.4], [0, 2.3, -1.4]], fov: 36, ease: E.out2,
      act: (t) => {
        slide(t);
        const come = ramp(t, B[6][0] - 0.4, at(6, 0.45), E.out2);
        [[-1.05, 0.7], [1.05, -0.2]].forEach(([x, z], k) => { const d = dancers[k]; show(d); reset(d); place(d, x, z, k ? -0.2 : 0.2); walk(d, t * 8 + k * 2.1, 1); arms(d, 0.4, 0.2, 1.3 + 0.3 * Math.sin(t * 5 + k), 0.5); d.head.rotation.y = (k ? 1 : -1) * 0.5 * Math.max(0, Math.sin(t * 1.6 + k)); });
        show(rishi); reset(rishi); place(rishi, 0.05, lerp(-7.5, -3.2, come), 0); walk(rishi, t * 8.5, 1); rishi.head.rotation.y = 0.4 * Math.sin(t * 2.2);
      },
      lookAt: (t) => mixLook(FOREST, DRY, ramp(t, at(6, 0.5), B[6][1] + 1.2)) },
    // 10 as he entered the kingdom, the rain came down
    { t: B[7][0] - 0.4, z: 2, look: DRY, cam: [[0.7, 1.9, 10.4], [0.3, 2.0, 9.0]], at: [[0.1, 3.05, -1.0], [0.1, 3.0, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const wet = ramp(t, B[7][0] + 0.3, B[7][0] + 1.5), inn = ramp(t, B[7][0] - 0.4, B[7][0] + 1.2, E.out2);
        rain.tick(t, wet);
        show(rishi, roma, ...folk); reset(rishi); place(rishi, -0.45, lerp(-3.6, -0.8, inn), 0.1); walk(rishi, t * 8, 1 - inn); arms(rishi, 1.3 * wet, 0.75 * wet); rishi.head.rotation.x = -0.3 * wet;
        reset(roma); place(roma, 1.75, -3.4, -1.15); pray(roma, 1); bow(roma, 1.0 * ramp(t, B[7][0] + 0.9, B[7][0] + 1.9));
        folk.forEach((d, k) => { reset(d); place(d, k ? 0.9 : -2.1, k ? -6.4 : -4.4, k ? -0.1 : 0.3, 0.2 * wet * Math.abs(Math.sin(t * 6 + k * 1.5))); arms(d, 2.4 + 0.3 * Math.sin(t * 6 + k), 0.5); d.head.rotation.x = -0.3; });
        flags.forEach((b, k) => b.wave(t, k));
      },
      lookAt: (t) => mixLook(DRY, MONSOON, ramp(t, B[7][0] + 0.1, B[7][0] + 1.3)) },
    // 11 the king gave him his daughter Shanta in marriage
    { t: B[8][0] - 0.4, z: 3, look: LOOKS.gold, keyDir: KEY, cam: [[0.3, 2.5, 4.8], [0.1, 2.5, 3.8]], at: [[0, 3.05, -7.6], [0, 3.0, -7.6]], fov: 36,
      act: (t) => {
        const g = ramp(t, B[8][0] + 0.2, B[8][0] + 1.1, E.out2);
        show(rishi, shanta, roma); reset(rishi); place(rishi, -1.1, -7.2, L); rishi.mala.visible = g > 0.6; pray(rishi, 1); bow(rishi, 0.2 * win(t, B[8][0] + 0.3, B[8][0] + 1.5, 0.4));
        reset(shanta); place(shanta, 1.1, -7.2, R); shanta.mala.visible = true; arms(shanta, 1.5 * win(t, B[8][0], B[8][0] + 1.0, 0.35), -0.1); if (g > 0.95) pray(shanta, 1);
        reset(roma); place(roma, 0, -9.7, 0); arms(roma, 1.5 * g, 0.55);
        rainPetals(t, B[8][0] - 0.3, 0, -7.4);
      } },
    // 12 later, Dasharatha brought this sage to Ayodhya
    { t: at(8, 0.52), z: 1, look: LOOKS.day, cam: [[2.2, 4.5, 13.4], [1.4, 4.5, 11.6]], at: [[0, 4.7, 0.3], [0, 4.65, 0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        slide(t, 9); show(rig, dash, rishi, shanta); rig.root.position.set(0, 0, 0); rig.run(t);
        reset(dash); place(dash, 0, -0.55, -0.08, 1.15); arms(dash, 1.4, 0.1, 1.4, 0.1);
        reset(rishi); place(rishi, -0.5, 0.62, 0.1, 1.15); rishi.mala.visible = true; pray(rishi, 0.5); rishi.head.rotation.y = 0.35 * Math.sin(t * 1.7);
        reset(shanta); place(shanta, 0.6, 0.62, -0.1, 1.15); shanta.mala.visible = true; pray(shanta, 0.5);
        streaks.forEach((s, i) => { s.visible = true; const z = 10 - ((t * 26 + hash(i) * 30) % 30), x = (i % 2 ? 1 : -1) * (2.2 + hash(i, 1) * 2.6), y = 0.15 + hash(i, 2) * 1.2; s.userData.set(v1.set(x, y, z), v2.set(x, y, z + 2.2)); });
      } },
    // 13 tomorrow: a bowl of payasam rises from the fire of the sacrifice
    { t: B[9][0] - 0.45, z: 4, look: LOOKS.dusk, cam: [[0.4, 2.5, 15.6], [0.1, 2.6, 14.0]], at: [[0, 3.5, 0], [0, 3.45, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const up = ramp(t, B[9][0] + 0.3, B[9][0] + 2.6, E.out2);
        yfire.tick(t); ylight.intensity = 4 + 0.8 * Math.sin(t * 13);
        bowl.position.set(0, lerp(1.2, 2.75, up) + 0.06 * Math.sin(t * 2), 0); bowl.rotation.y = t * 0.6; bowlGlow.material.opacity = 0.32 * up;
        sparks.forEach((s, k) => { const a = t * 1.4 + k * 1.571; s.position.set(0.95 * Math.cos(a), bowl.position.y + 0.3 + 0.2 * Math.sin(t * 2 + k), 0.95 * Math.sin(a)); s.material.opacity = 0.8 * up; });
        show(dash, rishi); reset(dash); place(dash, -1.6, 0.6, L); pray(dash, 1); bow(dash, 0.25 * (1 - up)); dash.head.rotation.x = -0.2 * up;
        reset(rishi); place(rishi, 1.6, 0.6, R); arms(rishi, 1.4, 0.1, 0.2, 0);
        yflags.forEach((b, k) => b.wave(t, k));
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    trees.position.z = 0; ylight.intensity = 0; hfire.root.visible = true; pot.position.set(40, 0, 0); rain.tick(t, 0); cow.head.rotation.x = 0;
    for (const d of [rishi, father]) setEyes(d, 1);
    for (const d of [...dancers, rishi]) d.plate.visible = false;
    rishi.laddu.visible = false; rishi.fruit.visible = false; rishi.mala.visible = false; shanta.mala.visible = false;
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
