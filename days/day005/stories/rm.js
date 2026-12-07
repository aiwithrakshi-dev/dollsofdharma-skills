// Day 5, Ramayana: a bowl of payasam and four princes (Valmiki Ramayana, Bala Kanda, sargas 15, 16 and 18).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, turned, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, addHeads } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeFire, makeLamp, makePalace, makeBanner, makeVessel, makeKunda, place, face, arms, pray, bow, reset, idle, gaze, stride } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day005-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zY = st.zone(); // 0 the sacrificial ground
  const zP = st.zone(); // 1 the inner palace
  const zN = st.zone(); // 2 a terrace at dawn: the cradles
  const zL = st.zone(); // 3 tomorrow: Lanka
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const MARI = 0xff8a3c, PEARL = 0xfff6e0;

  // ---- the sacrificial ground: a brick altar, banners at the corners, lamps, trees behind ----
  const KY = 0.98; // the top of the altar
  zY.add(makeKunda(1.3));
  const fire = makeFire(1.7);
  fire.root.position.y = KY;
  const flight = new THREE.PointLight(0xffa050, 0, 40, 1.5);
  flight.position.set(0, 3.2, 3.2);
  const flames = [[-1.3, 0.9, 1.25], [1.3, 0.9, 1.25], [0, 1.55, 1.1]].map(([x, z, sc]) => { const f = makeFire(sc); f.root.position.set(x, KY - 0.25, z); zY.add(f.root); return f; });
  zY.add(fire.root, flight);
  const banners = [[-4.8, 3.4, C.vermilion], [4.8, 3.4, C.turmeric], [-5.4, -4.6, C.turmeric], [5.4, -4.6, C.vermilion]].map(([x, z, hex]) => {
    const b = makeBanner(hex, 5.6);
    b.root.position.set(x, 0, z);
    if (x > 0) b.root.rotation.y = Math.PI;
    zY.add(b.root);
    return b;
  });
  const ylamps = [[-3.9, 4.6], [3.9, 4.6]].map(([x, z]) => { const l = makeLamp(4.5); l.root.position.set(x, 0.9, z); zY.add(l.root, cyl(0.16, 0.26, 0.9, metal(C.gold, 0.4), x, 0.45, z, 10)); return l; });
  for (const [x, z, h] of [[-13, -34, 10], [12, -36, 11], [-5, -44, 12], [6, -46, 12.5], [-22, -30, 9], [22, -31, 10]]) { const tr = makeTree(h, 0x1f5a3c); tr.position.set(x, 0, z); zY.add(tr); }
  for (const [x, z] of [[-2.6, 3.9], [-1.7, 4.3], [1.9, 4.2], [2.8, 3.8]]) zY.add(turned([[0, 0], [0.16, 0], [0.26, 0.16], [0.2, 0.34], [0.13, 0.4], [0.17, 0.46], [0, 0.46]], metal(C.gold, 0.4), 14).translateX(x).translateZ(z));

  // ---- the inner palace ----
  zP.add(makePalace());
  const plight = new THREE.PointLight(0xffc880, 0, 18, 1.6);
  plight.position.set(0, 3.6, -4);
  zP.add(plight);

  // ---- cradles ----
  function makeCradle(skin, cloth) {
    const g = new THREE.Group(), rock = new THREE.Group();
    rock.add(turned([[0, 0.5], [0.4, 0.5], [0.66, 0.74], [0.72, 1.0], [0.66, 1.0], [0.6, 0.78], [0.38, 0.58], [0, 0.58]], lacquer(C.wood), 22));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.05, 8, 26), metal(C.gold, 0.35));
    rim.rotation.x = Math.PI / 2; rim.position.y = 1.0;
    const baby = new THREE.Group();
    const sw = ball(1, lacquer(cloth), 0, 0.9, -0.08); sw.scale.set(0.36, 0.26, 0.44);
    const head = new THREE.Group(); head.position.set(0, 1.24, 0.34);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.4), lacquer(C.ink)); cap.scale.setScalar(0.275); cap.rotation.x = -0.5;
    head.add(ball(0.26, lacquer(skin)), cap, ball(0.05, metal(C.gold, 0.3), 0, 0.27, 0.02), ball(0.03, lacquer(C.vermilion), 0, 0.1, 0.245));
    for (const sx of [-1, 1]) { const e = ball(1, lacquer(C.ink), sx * 0.095, 0.01, 0.236); e.scale.set(0.045, 0.014, 0.02); head.add(e); }
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 6, 10, Math.PI * 0.7), lacquer(C.maroon)); sm.rotation.z = Math.PI + 0.47; sm.position.set(0, -0.085, 0.245); head.add(sm);
    head.rotation.x = -0.25;
    baby.add(sw, head);
    rock.add(rim, baby);
    g.add(rock, cyl(0.2, 0.42, 0.5, lacquer(C.maroon), 0, 0.25, 0, 14), cyl(0.5, 0.52, 0.06, metal(C.gold, 0.4), 0, 0.03, 0, 18));
    return { root: g, rock, baby, head };
  }
  const RAMA = 0x4f86cf;
  const cradles = [[RAMA, C.turmeric], [0x6aa0c0, C.vermilion], [0xf1c08a, C.leaf], [0xf1c08a, 0x8a3fb0]].map(([sk, cl]) => makeCradle(sk, cl));
  const empty = makeCradle(0xf1c08a, C.ivory);
  empty.baby.visible = false;
  zN.add(box(13, 0.3, 11, paint(0xe9dcc0), 0, 0.15, -1), box(13.4, 0.12, 11.4, lacquer(C.maroon), 0, 0.03, -1));
  for (const [x, z, h, hex] of [[-7.5, -13, 8, 0xf7a8c4], [7.8, -14, 9, 0xff9a6a], [-13, -9, 7, 0x2f9e58], [13, -8, 7.5, 0xf7a8c4], [0.5, -19, 10, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zN.add(tr); }
  const TY = 0.3; // the terrace floor

  // ---- Lanka: a dark hall, a throne, a red light behind it ----
  const dark = paint(0x2a1c26), gold = metal(C.gold, 0.4);
  zL.add(box(30, 16, 0.6, paint(0x1a1018), 0, 8, -6), box(5.6, 0.4, 4, dark, 0, 0.2, -1), box(4.4, 0.4, 3, dark, 0, 0.6, -1.3), box(3.0, 5.2, 0.4, gold, 0, 3.4, -2.9), box(2.5, 4.6, 0.1, lacquer(C.maroon), 0, 3.4, -2.66));
  for (const sx of [-1, 1]) for (const z of [-3.5, 2.5]) zL.add(turned([[0.7, 0], [0.74, 0.2], [0.5, 0.5], [0.44, 9], [0.62, 9.3], [0, 9.3]], dark, 16).translateX(sx * 4.6).translateZ(z));
  const lglow = makeGlow(0xff3a1a, 16);
  lglow.position.set(0, 4.6, -5.2);
  lglow.material.opacity = 0.5;
  const llight = new THREE.PointLight(0xff6a3a, 0, 30, 1.5);
  llight.position.set(0, 4.5, 5);
  zL.add(lglow, llight);

  // ---- the cast ----
  const dash = makeDoll({ skin: C.skin, lower: C.maroon, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.25 });
  dash.crownSlot.add(makeCrown(1));
  const rishya = makeDoll({ skin: C.skin, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, bun: true, tilak: "line", scale: 1.05 });
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.4, 10), lacquer(C.ivory));
  horn.position.set(0, 0.5, 0.22); horn.rotation.x = 0.6;
  rishya.head.add(horn);
  const ladle = new THREE.Group();
  ladle.add(cyl(0.022, 0.022, 0.85, lacquer(C.wood), 0, -0.42, 0, 6), ball(0.1, metal(C.gold, 0.35), 0, -0.86, 0));
  ladle.position.y = -0.62; ladle.rotation.x = Math.PI / 2;
  rishya.armR.add(ladle);
  const priests = [[0xe8862b, 0xf1ede4], [0xfff6e6, 0x9a9aa0], [0xe8862b, 0x3a3035]].map(([lw, hr]) => makeDoll({ skin: C.skin, lower: lw, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: hr, beard: hr, bun: true, tilak: "line", scale: 1.1 }));
  // The being from the fire: tall as a peak, bright as the sun, in black and red, with a mane like a lion's.
  const BS = 2.4;
  const being = makeDoll({ skin: 0xf07a3a, lower: 0x1a1216, upper: C.vermilion, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0xffb030, bun: true, tilak: "line", scale: BS });
  for (let k = 0; k < 9; k++) { const a = -0.5 + (k / 8) * (Math.PI + 1.0); being.head.add(ball(0.17, lacquer(0xffb030), 0.47 * Math.cos(a), 0.47 * Math.sin(a) - 0.02, -0.12)); }
  being.aura = makeGlow(0xffd27a, 5.2);
  being.aura.position.y = 1.5;
  being.root.add(being.aura);
  const pot = makeVessel(1);
  const glint = makeGlow(0xffffff, 0.9);
  glint.position.set(0.2, 0.86, 0.22);
  pot.root.add(glint);
  const queens = [[0xfff6e6, 0xf2b01e], [C.leaf, 0xfff3c4], [C.vermilion, 0x2f4a9a]].map(([lw, up]) => {
    const d = makeDoll({ skin: 0xf6d2a8, female: true, lower: lw, upper: up, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.12 });
    const bw = new THREE.Group();
    bw.add(turned([[0, 0], [0.12, 0], [0.3, 0.12], [0.34, 0.24], [0.3, 0.24], [0.26, 0.14], [0, 0.06]], metal(C.gold, 0.32), 20));
    d.pearls = [[-0.12, 0.26, 0.06], [0.12, 0.26, 0.06], [0, 0.26, -0.12], [0, 0.44, 0]].map(([x, y, z]) => { const p = ball(0.125, lacquer(PEARL), x, y, z); bw.add(p); return p; });
    bw.position.set(0, 1.0, 0.68);
    d.squash.add(bw);
    d.bowl = bw;
    return d;
  });
  const [kausalya, sumitra, kaikeyi] = queens;
  const flying = Array.from({ length: 4 }, () => { const g = new THREE.Group(); g.add(ball(0.14, lacquer(PEARL)), makeGlow(0xfff0c0, 0.9)); return g; });
  const petals = Array.from({ length: 26 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.42));
  const ravana = makeDoll({ skin: 0x8a6f58, lower: 0x241a2e, upper: C.maroon, hem: C.gold, sashAcross: C.gold, hair: 0x14101a, beard: 0x14101a, stern: true, tilak: "line", scale: 1.25 });
  ravana.crownSlot.add(makeCrown(0.9));
  addHeads(ravana, { skin: 0x8a6f58, hair: 0x14101a });
  const man = makeDoll({ skin: 0x100c12, lower: 0x100c12, upper: 0x100c12, hem: 0x100c12, band: 0x100c12, hair: 0x100c12, scale: 0.95 });
  man.bow = makeBow(1.1);
  man.bow.position.set(0, -0.62, 0.06);
  man.armL.add(man.bow);
  const actors = [dash, rishya, ...priests, being, ...queens, ravana, man];
  add(...actors, pot, ...flying, ...petals, ...cradles, empty);
  const everything = [...actors.map((a) => a.root), pot.root, ...flying, ...petals, ...cradles.map((c) => c.root), empty.root];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

  // ---- looks ----
  const RITE = { top: 0x2a2466, mid: 0x9a5470, bot: 0xd9703f, fog: [0x8a5058, 40, 260], key: [0xffb880, 2.0], hemi: [0xffc9a0, 0x4a2a36, 0.8], sun: [0xff8a3c, 0.9, [-0.3, 0.12, -0.94], 1.0], stars: 0.6, ground: 0xb07a4c };
  const BLAZE = { ...RITE, top: 0x5a4a8a, mid: 0xffb070, bot: 0xffc880, key: [0xffe0a0, 2.6], hemi: [0xffe2b0, 0x6a4030, 1.0], ground: 0xd09a5c };
  const INNER = mixLook(LOOKS.gold, LOOKS.dusk, 0.2);
  const SAD = mixLook(LOOKS.gold, LOOKS.night, 0.45);
  const NURSERY = { ...LOOKS.dawn, ground: 0x9fbf6a };
  const LANKA = { top: 0x100818, mid: 0x3a1020, bot: 0x1a0810, fog: [0x2a0c14, 24, 140], key: [0xff8a60, 1.7], hemi: [0xa0506a, 0x1a0a10, 0.7], sun: [0xff5a3a, 0, [0.3, 0.6, 0.6], 1], stars: 0, ground: 0x2a1820 };
  const KEYHALL = [0.35, 0.6, 0.72];

  // Where a thing held in front of a doll's chest is, in the world.
  const front = (d, out, h = 1.04, f = 0.72) => out.set(d.root.position.x + Math.sin(d.root.rotation.y) * f * d.scale, d.root.position.y + h * d.scale, d.root.position.z + Math.cos(d.root.rotation.y) * f * d.scale);
  // The king carries the vessel in front of him. lid: how far the lid is lifted.
  function carry(d, s = 0.78, lid = 0) { show(pot); front(d, pot.root.position, 0.86, 0.74); pot.root.scale.setScalar(s); pot.root.rotation.y = d.root.rotation.y; pot.lid.position.y = 0.67 + lid; arms(d, 0.95, -0.12); }
  // How many portions a queen's bowl holds.
  const fill = (q, n) => q.pearls.forEach((p, k) => (p.visible = k < n));
  // The king gives n portions to queen q, starting at time t0; her bowl held `base` before. Returns what it holds now.
  function give(t, t0, q, n, base) {
    let got = 0;
    front(dash, v1, 1.5, 0.74); front(q, v2, 1.42, 0.68);
    for (let j = 0; j < n; j++) {
      const u = ramp(t, t0 + j * 0.3, t0 + j * 0.3 + 0.5, E.io), f = flying[j];
      if (u >= 1) got++;
      f.visible = u > 0 && u < 1;
      f.position.lerpVectors(v1, v2, u); f.position.y += 0.9 * Math.sin(Math.PI * u);
    }
    fill(q, base + got);
    return base + got;
  }
  // A queen standing with her bowl.
  const hold = (q, x, z, yaw, y = 0) => { show(q); reset(q); place(q, x, z, yaw, y); arms(q, 0.9, -0.15); q.bowl.visible = true; };
  // The rite: the sage pours, the king prays, the priests chant.
  function rite(t, pour = 1) {
    show(rishya, dash, ...priests);
    reset(rishya); place(rishya, -2.6, 1.7, 0); face(rishya, 0, 0); arms(rishya, 0.2, 0.05, 1.0 + 0.35 * pour * Math.sin(t * 2.6), 0.1); bow(rishya, 0.1 * pour * (0.5 + 0.5 * Math.sin(t * 2.6)));
    reset(dash); place(dash, 2.6, 1.6, 0); face(dash, 0, 0); pray(dash, 1);
    [[-2.9, -2.6], [2.9, -2.8], [0, -4.6]].forEach(([x, z], k) => { const p = priests[k]; reset(p); place(p, x, z, 0); face(p, 0, 0); pray(p, 1); bow(p, 0.08 + 0.06 * Math.sin(t * 2 + k * 2)); });
    fire.tick(t); flight.intensity = 22 + 4 * Math.sin(t * 13); flames.forEach((f, k) => { f.root.visible = false; f.tick(t, k + 1); });
    banners.forEach((b, k) => b.wave(t, k));
    ylamps.forEach((l, k) => l.set(1, t, k));
  }
  // The being standing in the fire at height y, holding the vessel in both arms.
  function stand(t, y, vessel = true) {
    show(being); reset(being); place(being, 0, 0, 0, y); arms(being, 1.05, -0.28);
    being.aura.material.opacity = 0.16 + 0.04 * Math.sin(t * 3); flames.forEach((f) => (f.root.visible = y > KY - 1.2));
    if (vessel) { show(pot); pot.root.position.set(0, y + 0.92 * BS, 0.74 * BS); pot.root.scale.setScalar(1.75); pot.root.rotation.y = 0; glint.material.opacity = 0.35 + 0.3 * Math.sin(t * 4); }
  }
  const awe = (d, k, tx = 0, ty = 6.5) => { d.tilt.rotation.x = -0.1 * k; gaze(d, tx, ty, 0, k); };
  const rainPetals = (t, t0, cz = 0) => petals.forEach((p, k) => { p.visible = t > t0; const y = 9 - (((t - t0) * 1.7 + hash(k, 2) * 9) % 9); p.position.set((hash(k) - 0.5) * 9 + 0.25 * Math.sin(t * 1.3 + k), y, cz + (hash(k, 1) - 0.5) * 5); p.material.opacity = 0.75 * clamp(y / 2) * ramp(t, t0, t0 + 0.6); });
  const Q3 = [[-1.75, -8.4], [0, -8.9], [1.75, -8.4]];

  const shots = [
    // 0 the hook: a towering, shining figure stands in the sacrificial fire with a golden vessel; a small king looks up
    { t: 0, z: 0, look: BLAZE, cam: [[1.2, 1.8, 20], [0.8, 2.0, 17.2]], at: [[0, 5.75, 0], [0, 5.55, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        rite(t, 0);
        stand(t, lerp(-1.6, KY, ramp(t, 0, 1.5, E.out)));
        fire.root.scale.setScalar(2.6);
        awe(dash, 1); awe(rishya, 1); arms(rishya, 2.2, 0.5, 2.2, 0.5); pray(dash, 1);
        priests.forEach((p) => awe(p, 1));
      } },
    // 1 King Dasharatha had no son: an empty cradle
    { t: B[1][0] - 0.4, z: 1, look: SAD, keyDir: KEYHALL, cam: [[0.3, 2.6, 6.4], [0.2, 2.5, 5.2]], at: [[0, 3.25, -7], [0, 3.2, -7]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 2.2;
        show(dash, empty); reset(dash); place(dash, 0.85, -7.4, -0.5); arms(dash, 0.1, 0.05, 0.75, 0.1); gaze(dash, -0.95, 1.0, -6.2, ramp(t, B[1][0], B[1][0] + 0.8)); bow(dash, 0.1);
        empty.root.position.set(-0.95, 0, -6.2); empty.root.scale.setScalar(1.3); empty.rock.rotation.z = 0.05 * Math.sin(t * 1.4);
      } },
    // 2 the sage Rishyashringa began a fire rite to give him sons
    { t: at(1, 0.36), z: 0, look: RITE, cam: [[3.2, 6.4, 16.5], [2.4, 5.6, 14.2]], at: [[0, 1.0, 0.3], [0, 1.0, 0.3]], fov: 36, ease: E.out2,
      act: (t) => { rite(t); } },
    // 3 out of the flames: the fire leaps, and everyone leans back
    { t: B[2][0] - 0.4, z: 0, look: RITE, cam: [[-1.4, 2.4, 14.5], [-0.9, 2.6, 13]], at: [[0, 3.6, 0], [0, 3.9, 0]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(RITE, BLAZE, ramp(t, B[2][0], at(2, 0.3))),
      act: (t) => {
        const up = ramp(t, B[2][0] - 0.2, at(2, 0.3), E.in2);
        rite(t, 1 - up);
        fire.root.scale.setScalar(1.7 + 1.5 * up); flight.intensity = 22 + 30 * up;
        awe(dash, up, 0, 5); awe(rishya, up, 0, 5); arms(rishya, 0.2 + 2.0 * up, 0.5 * up, 1.0 + 1.2 * up, 0.5 * up);
        stand(t, lerp(-7.5, -3.6, up), false);
      } },
    // 4 a being as tall as a mountain peak, shining like the sun
    { t: at(2, 0.31), z: 0, look: BLAZE, cam: [[-2.0, 1.7, 20], [-1.3, 1.9, 18]], at: [[0, 4.2, 0], [0, 5.6, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const up = ramp(t, at(2, 0.31), at(2, 0.31) + 1.7, E.out);
        rite(t, 0);
        fire.root.scale.setScalar(2.9 - 0.3 * up);
        stand(t, lerp(-3.6, KY, up));
        awe(dash, 1); awe(rishya, 1); arms(rishya, 2.2, 0.5, 2.2, 0.5);
        priests.forEach((p) => awe(p, 1));
      } },
    // 5 in his arms: a golden vessel with a silver lid
    { t: B[3][0] - 0.4, z: 0, look: BLAZE, cam: [[5.2, 2.6, 15.5], [3.8, 2.9, 13.2]], at: [[0.2, 5.5, 0.8], [0.2, 5.2, 0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        rite(t, 0);
        fire.root.scale.setScalar(2.6);
        stand(t, KY);
        awe(dash, 1); awe(rishya, 1); priests.forEach((p) => awe(p, 1));
        glint.material.opacity = 0.5 + 0.45 * Math.sin(t * 5);
      } },
    // 6 this is payasam made by the gods: he bends, and the vessel comes down into the king's hands
    { t: B[4][0] - 0.4, z: 0, look: BLAZE, cam: [[5.4, 2.2, 19], [4.4, 2.4, 17]], at: [[0.9, 5.6, 0], [1.1, 4.8, 0]], fov: 36, ease: E.io,
      act: (t) => {
        const lean = ramp(t, B[4][0], at(4, 0.4)), g = ramp(t, at(4, 0.66), B[4][1] + 0.3, E.io), step = ramp(t, B[4][0], at(4, 0.6), E.out2);
        rite(t, 0);
        fire.root.scale.setScalar(2.6);
        stand(t, KY); bow(being, 0.3 * lean); arms(being, 1.05 - 0.25 * g, -0.28 + 0.3 * g); gaze(being, 2.6, 2.5, 2.4, lean);
        reset(dash); place(dash, lerp(2.6, 2.4, step), lerp(1.6, 2.5, step), 0); face(dash, 0, 0); arms(dash, 1.5, -0.1); gaze(dash, 0, 6.5 - 3 * g, 1, 1);
        front(dash, v2, 1.12, 0.74); v1.set(0.2, KY + 0.86 * BS, 0.84 * BS + 0.35);
        pot.root.position.lerpVectors(v1, v2, g); pot.root.scale.setScalar(lerp(1.75, 0.78, g));
        awe(rishya, 1, 0, 5.5); arms(rishya, 0.2, 0.05); pray(rishya, 1);
      } },
    // 7 half to Kausalya
    { t: B[5][0] - 0.4, z: 1, look: INNER, keyDir: KEYHALL, cam: [[0.3, 2.6, 2.6], [0.2, 2.6, 1.6]], at: [[0, 3.4, -8], [0, 3.35, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 3;
        show(dash); reset(dash); place(dash, -1.15, -8, 0.95); carry(dash, 0.78, 0.4); gaze(dash, 1.2, 2.2, -8, 1);
        hold(kausalya, 1.2, -8, -0.95); gaze(kausalya, 0, 1.3, -7.4, 0.9);
        const n = give(t, B[5][0] + 0.55, kausalya, 4, 0); bow(kausalya, 0.14 * ramp(n, 3, 4));
      } },
    // 8 half of what was left to Sumitra
    { t: B[6][0] - 0.4, z: 1, look: INNER, keyDir: KEYHALL, cam: [[-0.3, 2.6, 2.6], [-0.2, 2.6, 1.6]], at: [[0, 3.4, -8], [0, 3.35, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 3;
        show(dash); reset(dash); place(dash, 1.15, -8, -0.95); carry(dash, 0.78, 0.4); gaze(dash, -1.2, 2.2, -8, 1);
        hold(sumitra, -1.2, -8, 0.95); gaze(sumitra, 0, 1.3, -7.4, 0.9);
        const n = give(t, B[6][0] + 0.5, sumitra, 2, 0); bow(sumitra, 0.14 * ramp(n, 1, 2));
      } },
    // 9 half of the rest to Kaikeyi
    { t: at(6, 0.53), z: 1, look: INNER, keyDir: KEYHALL, cam: [[1.2, 2.4, 0.6], [1.0, 2.4, -0.4]], at: [[0.35, 3.05, -8], [0.35, 3.0, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 3;
        show(dash); reset(dash); place(dash, -0.75, -8.3, 0.85); carry(dash, 0.78, 0.4); gaze(dash, 1.3, 2.2, -7.8, 1);
        hold(kaikeyi, 1.35, -7.8, -0.8); gaze(kaikeyi, 0.6, 1.4, -7.4, 0.9);
        const n = give(t, at(6, 0.6), kaikeyi, 1, 0); bow(kaikeyi, 0.14 * n);
      } },
    // 10 then he thought for a moment: one portion left
    { t: B[7][0] - 0.4, z: 1, look: INNER, keyDir: KEYHALL, cam: [[0.6, 3.1, -0.6], [0.4, 3.1, -1.6]], at: [[0, 3.4, -8.6], [0, 3.35, -8.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const turn = ramp(t, at(7, 0.2), at(7, 0.36));
        plight.intensity = 3;
        show(dash); reset(dash); place(dash, 0, -8.6, 0.1); carry(dash, 0.8, 0.18); pot.root.position.y -= 0.2; dash.armR.rotation.set(-2.1, 0, 0.35); bow(dash, 0.1 * (1 - turn));
        gaze(dash, lerp(0, -4, turn), lerp(0.6, 2.4, turn), -6, 1); dash.head.rotation.z = 0.12 * (1 - turn);
        const f = flying[0]; f.visible = true; front(dash, f.position, 1.36, 0.8); f.position.y += 0.05 * Math.sin(t * 3);
      } },
    // 11 and gave the last portion to Sumitra again
    { t: at(7, 0.37), z: 1, look: INNER, keyDir: KEYHALL, cam: [[-0.3, 2.6, 2.6], [-0.2, 2.6, 1.6]], at: [[0, 3.4, -8], [0, 3.35, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 3;
        show(dash); reset(dash); place(dash, 1.15, -8, -0.95); carry(dash, 0.78, 0.4); gaze(dash, -1.2, 2.2, -8, 1);
        hold(sumitra, -1.2, -8, 0.95); gaze(sumitra, 0, 1.3, -7.4, 0.9);
        const n = give(t, at(7, 0.52), sumitra, 1, 2); bow(sumitra, 0.2 * ramp(t, at(7, 0.7), at(7, 0.9)));
      } },
    // 12 the three queens and what each was given: four portions, three, one
    { t: B[7][1] + 0.25, z: 1, look: INNER, keyDir: KEYHALL, cam: [[0.3, 3.2, 7.6], [0.2, 3.0, 6.2]], at: [[0, 3.6, -8.6], [0, 3.55, -8.6]], fov: 36, ease: E.out2,
      act: (t) => {
        plight.intensity = 3;
        queens.forEach((q, k) => { hold(q, Q3[k][0], Q3[k][1], (1 - k) * 0.25); fill(q, [4, 3, 1][k]); q.root.position.y = 0.08 * Math.abs(Math.sin(t * 2 + k)); });
        show(dash); reset(dash); place(dash, 0, -12.2, 0, 0.9); pray(dash, 1);
      } },
    // 13 Kausalya bore Rama
    { t: B[8][0] - 0.4, z: 2, look: NURSERY, cam: [[0.9, 2.4, 9.6], [0.6, 2.4, 8.4]], at: [[0, 3.05, 0], [0, 3.0, 0]], fov: 36, ease: E.out2,
      act: (t) => { mother(t, kausalya, [cradles[0]]); } },
    // 14 Kaikeyi bore Bharata
    { t: at(8, 0.22), z: 2, look: NURSERY, cam: [[-0.5, 2.4, 9.6], [-0.3, 2.4, 8.4]], at: [[0, 3.05, 0], [0, 3.0, 0]], fov: 36, ease: E.out2,
      act: (t) => { mother(t, kaikeyi, [cradles[1]]); } },
    // 15 and Sumitra bore two sons: Lakshmana and Shatrughna
    { t: at(8, 0.45), z: 2, look: NURSERY, cam: [[0.6, 2.5, 11.6], [0.4, 2.5, 10.2]], at: [[0, 3.1, 0], [0, 3.05, 0]], fov: 36, ease: E.out2,
      act: (t) => { mother(t, sumitra, [cradles[2], cradles[3]]); } },
    // 16 four princes
    { t: B[8][1] + 0.2, z: 2, look: NURSERY, cam: [[0.5, 4.6, 15.5], [0.3, 4.2, 14]], at: [[0, 2.6, -1], [0, 2.6, -1]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[8][1] + 0.2;
        cradles.forEach((c, k) => { show(c); c.root.position.set([-2.25, -0.75, 0.75, 2.25][k], TY, 1.2 - 0.25 * Math.abs(k - 1.5)); c.root.scale.setScalar(1.15); c.root.rotation.y = (1.5 - k) * 0.12; c.rock.rotation.z = 0.07 * Math.sin(t * 2.4 + k); });
        [kausalya, kaikeyi, sumitra].forEach((q, k) => { show(q); reset(q); place(q, [-2.3, -0.75, 1.5][k], -1.2, 0, TY); q.bowl.visible = false; pray(q, 1); gaze(q, q.root.position.x, 1, 2, 0.8); });
        show(dash); reset(dash); place(dash, 0, -3.6, 0, TY + 0.4); arms(dash, 2.5 * ramp(t, t0, t0 + 0.6, E.back), 0.55);
        rainPetals(t, t0, 0.5);
      } },
    // 17 tomorrow: a ten-headed king on his throne, and the small shape of a man
    { t: B[9][0] - 0.45, z: 3, look: LANKA, cam: [[0.7, 2.2, 17.5], [0.4, 2.3, 15.5]], at: [[0, 4.6, 0], [0, 4.5, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const lap = Math.sin(t * 9);
        llight.intensity = 30;
        show(ravana, man); reset(ravana); place(ravana, 0, -1.3, 0, 0.8); arms(ravana, 0.5, 0.75); ravana.tilt.rotation.x = -0.08 + 0.03 * lap; ravana.head.rotation.x = -0.12 + 0.05 * lap;
        reset(man); place(man, -1.5, lerp(6.4, 5.0, ramp(t, B[9][0], B[9][0] + 3, E.out2)), Math.PI - 0.2); arms(man, 0.9, 0.1, 0.1, 0.05);
        lglow.material.opacity = 0.42 + 0.08 * Math.sin(t * 2);
      } },
  ];

  // A queen beside the cradle of her child, rocking it; with two cradles she stands behind and between them.
  function mother(t, q, cs) {
    const two = cs.length > 1;
    show(q); reset(q); place(q, two ? 0 : -1.0, two ? -1.5 : -0.3, two ? 0 : 0.5, TY); q.bowl.visible = false;
    arms(q, 0.75 + 0.1 * Math.sin(t * 2.4), two ? 0.4 : 0.05, two ? 0.75 + 0.1 * Math.sin(t * 2.4 + 1.3) : 0.15, two ? 0.4 : 0.05); gaze(q, two ? 0 : 0.75, 1.3, two ? 2 : 0.6, 0.9); bow(q, 0.1);
    cs.forEach((c, k) => { show(c); c.root.position.set(two ? (k ? 1.0 : -1.0) : 0.75, TY, two ? 0.5 : 0.4); c.root.scale.setScalar(1.05); c.root.rotation.y = two ? 0 : -0.25; c.rock.rotation.z = 0.08 * Math.sin(t * 2.4 + k * 1.3); });
  }

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    plight.intensity = 0; flight.intensity = 0; llight.intensity = 0; fire.root.scale.setScalar(1.7);
    pot.lid.position.y = 0.67; glint.material.opacity = 0; being.aura.material.opacity = 0;
    queens.forEach((q) => { q.bowl.visible = false; fill(q, 0); });
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
