// Day 3, Mahabharata: Bhishma's terrible vow (Adi Parva, section 100).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeRiver, makeCloud, makeLink, makeLamp, makePalace, makeHorse, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day003-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zR = st.zone(); // 0 the river: the Ganga's bank, and with the hut and boat the fisherman's shore
  const zP = st.zone(); // 1 the palace
  const zS = st.zone(); // 2 the sky
  const zC = st.zone(); // 3 the open road (tomorrow)
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the river: runs left to right, near edge at z = -8 ----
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
  for (const [x, z, h, lf] of [[-7.5, 1.5, 8, 0x2c8a4c], [7, -1, 7, 0x23743f], [-9, -5, 6.5, 0x358f52], [9.5, 4, 8.5, 0x2c8a4c], [-4.8, 5, 8, 0x23743f], [5.2, 8, 9, 0x358f52], [-6.5, 12, 9.5, 0x2c8a4c], [6.8, 14, 8, 0x23743f], [-2.2, 19, 11, 0x358f52], [2.8, 22, 10, 0x2c8a4c]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zR.add(tr);
  }
  for (let i = 0; i < 16; i++) zR.add(ball(0.22 + (i % 3) * 0.12, paint(0x8d8478), -9 + i * 1.25 + (i % 2) * 0.4, 0.05, -7.6 + (i % 4) * 0.22));
  const shore = new THREE.Group();
  const hut = makeHut(1.1);
  hut.position.set(-4.4, 0, -4.6);
  hut.rotation.y = 0.6;
  const boat = new THREE.Group();
  const hull = ball(1, lacquer(C.wood));
  hull.scale.set(1.9, 0.42, 0.66);
  boat.add(hull, box(2.7, 0.06, 0.95, paint(0xb98a52), 0, 0.22, 0), ball(0.16, lacquer(C.wood), 1.82, 0.3, 0), ball(0.16, lacquer(C.wood), -1.82, 0.3, 0));
  boat.position.set(0.6, 0.12, -9.4);
  boat.rotation.y = 0.2;
  const rack = new THREE.Group();
  rack.add(cyl(0.04, 0.05, 1.7, lacquer(C.wood), -0.8, 0.85, 0, 6), cyl(0.04, 0.05, 1.7, lacquer(C.wood), 0.8, 0.85, 0, 6));
  const rb = cyl(0.03, 0.03, 1.7, lacquer(C.wood), 0, 1.6, 0, 6);
  rb.rotation.z = Math.PI / 2;
  rack.add(rb);
  for (let i = 0; i < 5; i++) { const f = ball(1, metal(0xb8c4cc, 0.3), -0.6 + i * 0.3, 1.36, 0); f.scale.set(0.05, 0.2, 0.09); rack.add(f); }
  rack.position.set(-2.6, 0, -6.6);
  rack.rotation.y = 0.5;
  shore.add(hut, boat, rack);
  zR.add(shore);

  // ---- the palace ----
  zP.add(makePalace());
  const plight = new THREE.PointLight(0xffb060, 0, 14, 1.6);
  plight.position.set(0, 3.2, -3);
  zP.add(plight);

  // ---- the sky ----
  const SKY = [[0, 0.2, 2.2], [-1.4, 0.8, 0.8], [1.4, 0.8, 0.8], [-0.8, 1.9, -1.2], [0.9, 2.0, -1.4]];
  for (const [x, y, z, s] of [...SKY.map(([x, y, z]) => [x, y - 0.75, z, 1.3]), [-6, -1.2, -6, 2.6], [6.5, -0.6, -8, 3], [0, -2.2, -3, 3.4], [-4, -2.4, 3, 2.6], [4.5, -2.6, 2, 2.8], [0, 3.2, -14, 4]]) {
    const c = makeCloud(s);
    c.position.set(x, y, z);
    zS.add(c);
  }

  // ---- the road ----
  for (let i = 0; i < 8; i++) { const tr = makeTree(7 + (i % 3), i % 2 ? 0x2c8a4c : 0x23743f); tr.position.set((i % 2 ? 1 : -1) * (6 + (i % 3) * 2), 0, -8 - i * 5); zC.add(tr); }
  const chariot = new THREE.Group();
  chariot.add(box(2.3, 0.3, 2.5, lacquer(C.maroon), 0, 1.0, 0), box(2.3, 0.95, 0.12, metal(C.gold), 0, 1.6, 1.25), box(0.12, 0.7, 2.5, metal(C.gold), -1.15, 1.48, 0), box(0.12, 0.7, 2.5, metal(C.gold), 1.15, 1.48, 0));
  const wheels = [-1, 1].map((sx) => {
    const w = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.09, 8, 28), metal(C.gold));
    w.add(rim);
    for (let k = 0; k < 4; k++) { const sp = cyl(0.04, 0.04, 1.8, lacquer(C.wood), 0, 0, 0, 6); sp.rotation.z = (k * Math.PI) / 4; w.add(sp); }
    w.rotation.y = Math.PI / 2;
    w.position.set(sx * 1.36, 0.95, -0.2);
    chariot.add(w);
    return w;
  });
  const pole = cyl(0.05, 0.05, 2.6, lacquer(C.wood), 0, 1.15, 2.5, 6);
  pole.rotation.x = Math.PI / 2;
  chariot.add(pole);
  zC.add(chariot);
  const horses = [makeHorse({ garland: false }), makeHorse({ hex: 0xf3ead8, garland: false })];
  horses.forEach((h, k) => { h.root.position.set(k ? 0.62 : -0.62, 0, 3.6); zC.add(h.root); });

  // ---- the cast ----
  const kingLook = { skin: C.skin, lower: C.maroon, upper: C.turmeric, sashAcross: C.ivory, scale: 1.15 };
  const king = makeDoll(kingLook), kingS = makeDoll({ ...kingLook, stern: true });
  king.crownSlot.add(makeCrown(1));
  kingS.crownSlot.add(makeCrown(1));
  const ganga = makeDoll({ skin: 0xfbe6cf, female: true, lower: 0x4fb8e8, upper: 0xeaf7ff, hem: 0xffffff, band: 0xffffff, tilak: "dot", scale: 1.6 });
  ganga.glow = makeGlow(0xbfe6ff, 4.2);
  ganga.glow.position.y = 1.5;
  ganga.root.add(ganga.glow);
  const princeLook = { skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.3 };
  const prince = makeDoll(princeLook), princeS = makeDoll({ ...princeLook, stern: true });
  for (const d of [prince, princeS]) {
    d.crown = makeCrown(1.05);
    d.crownSlot.add(d.crown);
    d.bow = makeBow(1.2);
    d.bow.position.set(0, -0.62, 0.06);
    d.armL.add(d.bow);
  }
  const freeCrown = makeCrown(1.05);
  freeCrown.scale.setScalar(1.3);
  const saty = makeDoll({ skin: 0xd9a070, female: true, lower: 0x1fa3a3, upper: 0xf2b01e, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.1 });
  const chief = makeDoll({ skin: 0xb9814f, lower: 0x6e4426, hem: 0xd9c9a0, band: 0xd9c9a0, hair: 0x9a9aa0, beard: 0x9a9aa0, stern: true, scale: 1.2 });
  const oar = new THREE.Group();
  oar.add(cyl(0.035, 0.035, 2.2, lacquer(C.wood), 0, 0.5, 0, 6), box(0.26, 0.5, 0.04, lacquer(C.wood), 0, -0.55, 0));
  oar.position.set(0, -0.62, 0.06);
  saty.armL.add(oar);
  const elders = [0xf1ede4, 0x9a9aa0].map((hr) => makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: C.maroon, sashAcross: C.maroon, hair: hr, beard: hr, tilak: "line", scale: 1.15 }));
  const SPIRIT = 0xdfe8ff;
  const spiritMat = lacquer(SPIRIT);
  spiritMat.emissive = new THREE.Color(0x4a5a8a);
  const sons = [0.6, 0.7].map((s) => {
    const d = makeDoll({ skin: SPIRIT, lower: SPIRIT, upper: SPIRIT, hem: 0xbfcaf0, band: 0xbfcaf0, hair: 0xbfcaf0, scale: s });
    d.glow = makeGlow(0xbfd4ff, 3.0);
    d.glow.position.y = 1.4;
    d.root.add(d.glow);
    return d;
  });
  const GOD = 0xf7d98c;
  const godMat = lacquer(GOD);
  godMat.emissive = new THREE.Color(0x8a5a10);
  const gods = [C.vermilion, C.indigo, C.leaf, 0x8a3fb0, 0x1fa3a3].map((lw) => {
    const d = makeDoll({ skin: GOD, lower: lw, tilak: "dot" });
    d.crownSlot.add(makeCrown(0.95));
    return d;
  });
  const brides = [[C.vermilion, 0xf2b01e], [0x8a3fb0, 0xf7c9d8], [C.leaf, 0xfff3c4]].map(([lw, up]) => makeDoll({ skin: 0xf6d2a8, female: true, lower: lw, upper: up, hem: C.gold, tilak: "dot", scale: 1.0 }));
  const lamp = makeLamp(2.4);
  const petals = Array.from({ length: 22 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.42));
  const streaks = Array.from({ length: 12 }, () => makeLink(glowMat(0xfff0d8), 0.02));
  const flash = makeGlow(0xfff0c0, 7);
  const actors = [king, kingS, ganga, prince, princeS, saty, chief, ...elders, ...sons, ...gods, ...brides];
  add(...actors, freeCrown, lamp, ...petals, ...streaks, flash);
  const everything = [...actors.map((a) => a.root), freeCrown, lamp.root, ...petals, ...streaks, flash];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

  const W = { day: [0x2f7fb8, 0x9fd4f0], dusk: [0x5b3f78, 0xffb98a], dawn: [0x2f7fb8, 0xffe2b8], gold: [0xb07a2a, 0xfff0b8] };
  const GOLD = { ...LOOKS.gold, sun: [0xfff1c2, 1, [-0.1, 0.37, -0.93], 1.5] };
  const P = [1.2, -4.8], CH = [-0.3, -7.4]; // where the prince and the fisherman stand
  // Petals come down round (cx, cz) from height `top`.
  function rain(t, t0, cx, cz, top = 9, spread = 4.4, speed = 1.6) {
    petals.forEach((p, k) => {
      p.visible = t > t0;
      const y = top - (((t - t0) * speed + hash(k, 2) * top) % top);
      p.position.set(cx + (hash(k) - 0.5) * spread + 0.25 * Math.sin(t * 1.3 + k), y, cz + (hash(k, 1) - 0.5) * 4);
      p.material.opacity = 0.75 * clamp(y / 2) * ramp(t, t0, t0 + 0.6);
    });
  }
  // The prince on the shore, facing the fisherman, with the two elders behind him and to the sides.
  function party(d, t, z = P[1], crownOn = true) {
    show(d, ...elders); reset(d); place(d, P[0], z, Math.PI); d.crown.visible = crownOn; d.bow.visible = false;
    elders.forEach((e, k) => { reset(e); place(e, P[0] + (k ? 1.5 : -1.4), z + 2.6 + k * 0.5, Math.PI); pray(e, 0.6); });
  }
  function fisher(t) { show(chief, saty); reset(chief); place(chief, CH[0], CH[1], 0.1); reset(saty); place(saty, -1.7, -8.3, 0.35); pray(saty, 0.5); saty.head.rotation.x = 0.2; }
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  const shots = [
    // 0 the hook: a prince raises his hand to the sky, and flowers fall
    { t: 0, z: 0, look: GOLD, cam: [[1.3, 1.0, 7.8], [0.8, 1.2, 6.0]], at: [[0, 3.45, -3.0], [0, 3.4, -3.0]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tint(...W.gold); shore.visible = false;
        show(princeS); reset(princeS); place(princeS, 0, -3.0, -0.1); princeS.crown.visible = false; princeS.bow.visible = false;
        arms(princeS, 0.1, 0.5, 2.85 * ramp(t, 0.02, 0.55, E.back), 0.04); princeS.head.rotation.x = -0.12;
        rain(t, 0.15, 0, -3.0);
      } },
    // 1 Ganga gives back the eighth child, grown
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[0.5, 2.4, 2.0], [0.3, 2.4, 1.2]], at: [[0.1, 3.4, -8.4], [0.1, 3.35, -8.4]], fov: 36,
      act: (t) => {
        river.tint(...W.dawn); shore.visible = false;
        const u = ramp(t, B[1][0] - 0.4, B[1][0] + 2.2, E.out2);
        show(ganga, prince); reset(ganga); place(ganga, -0.55, -9.3, 0.12, 0.2 + 0.05 * Math.sin(t * 1.4)); ganga.glow.material.opacity = 0.45;
        arms(ganga, 1.2 * u, 0.1, 0, 0);
        reset(prince); place(prince, 0.85, lerp(-8.6, -7.2, u), -0.1); walk(prince, t * 7, 1 - u); prince.bow.visible = true; arms(prince, 0.1, 0.5, prince.armR.rotation.x * -1, 0.05);
      } },
    // 2 Devavrata, heir to Hastinapura
    { t: at(1, 0.52), z: 1, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0, 2.3, 5.4], [0, 2.3, 4.4]], at: [[0.2, 3.35, -5.5], [0.2, 3.3, -5.5]], fov: 36,
      act: (t) => {
        const u = ramp(t, at(1, 0.52), at(1, 0.52) + 2.0, E.out2);
        show(prince, king, ...elders); reset(prince); place(prince, -0.25, lerp(-8.5, -5.2, u), 0); walk(prince, t * 7, 1 - u); prince.bow.visible = true; arms(prince, 0.1, 0.5, prince.armR.rotation.x * -1, 0.05);
        reset(king); place(king, 1.15, -8.2, -0.3); arms(king, 0.1, 0, 1.6 * u, 0.3);
        elders.forEach((e, k) => { reset(e); place(e, k ? 1.9 : -1.8, -10.5 - k, k ? -0.4 : 0.4); pray(e, 1); bow(e, 0.4 * u); });
      } },
    // 3 years later, on the fisherman's shore
    { t: B[2][0] - 0.4, z: 0, look: LOOKS.day, cam: [[-2.2, 3.2, 7.2], [-1.8, 3.0, 6.0]], at: [[0.5, 2.95, -7.2], [0.5, 2.9, -7.2]], fov: 36,
      act: (t) => {
        const u = ramp(t, B[2][0] - 0.4, B[2][0] + 1.9, E.out2);
        show(saty, king); reset(saty); place(saty, 0.6, -9.4, Math.PI * 0.8, 0.34); saty.root.rotation.z = 0.02 * Math.sin(t * 2); arms(saty, 0.5, 0.1, 0.2, 0.05);
        reset(king); place(king, lerp(3.8, 1.35, u), lerp(-3.4, -5.4, u)); face(king, 0.6, -9.4); walk(king, t * 8, 1 - u);
        boat.rotation.z = 0.03 * Math.sin(t * 2);
      } },
    // 4 Satyavati
    { t: at(2, 0.5), z: 0, look: LOOKS.day, cam: [[3.6, 2.2, -3.2], [3.2, 2.2, -3.9]], at: [[0.5, 3.0, -9.4], [0.5, 2.95, -9.4]], fov: 36,
      act: (t) => {
        const u = ramp(t, at(2, 0.5) + 0.1, at(2, 0.5) + 1.1, E.io);
        show(saty); reset(saty); place(saty, 0.6, -9.4, lerp(Math.PI * 0.8, 0.55, u), 0.34); arms(saty, 0.5, 0.1, 0.25 * u, 0.1 * u); saty.head.rotation.z = 0.1 * u;
        boat.rotation.z = 0.03 * Math.sin(t * 2);
      } },
    // 5 her father's price
    { t: B[3][0] - 0.4, z: 0, look: LOOKS.day, cam: [[0.5, 2.3, 3.7], [0.2, 2.3, 3.1]], at: [[0, 3.0, -6.4], [0, 2.95, -6.4]], fov: 36,
      act: (t) => {
        const p = ramp(t, B[3][0] + 0.9, B[3][0] + 1.4, E.back), no = win(t, at(3, 0.5), at(3, 0.66), 0.25);
        show(chief, king, saty); reset(chief); place(chief, -0.9, -6.4, Math.PI / 2 - 0.55); arms(chief, 0.1, 0, 2.2 * p, 0.05);
        reset(king); place(king, 0.9 + 0.25 * no, -6.4, -Math.PI / 2 + 0.55); king.head.rotation.y = 0.3 * Math.sin((t - at(3, 0.5)) * 9) * no; arms(king, 0.9 * (1 - no), -0.3, 0, 0);
        reset(saty); place(saty, -1.75, -8.4, 0.5); saty.head.rotation.x = 0.25;
      } },
    // 6 Shantanu refused, and fell silent
    { t: at(3, 0.6), z: 1, look: mixLook(LOOKS.night, LOOKS.dusk, 0.35), keyDir: [0.35, 0.6, 0.72], cam: [[0.5, 2.3, 4.8], [0.3, 2.3, 3.8]], at: [[0.2, 3.25, -5.2], [0.2, 3.2, -5.2]], fov: 36,
      act: (t) => {
        const u = ramp(t, at(3, 0.62), B[3][1] + 0.5);
        plight.intensity = 5;
        show(kingS, prince); reset(kingS); place(kingS, -0.3, -5.2, 0.1); kingS.head.rotation.x = 0.36 * u; setEyes(kingS, 1 - 0.85 * u); arms(kingS, 0, 0, 1.2 * u, -0.5);
        reset(prince); place(prince, 1.45, -8.8, -0.25); prince.bow.visible = false; prince.head.rotation.x = 0.1;
      } },
    // 7 Devavrata goes to the fisherman himself
    { t: B[4][0] - 0.4, z: 0, look: LOOKS.dusk, cam: [[0.0, 2.0, -13.8], [0.1, 2.0, -13.2]], at: [[1.2, 3.1, -4.2], [1.2, 3.05, -4.8]], fov: 36,
      act: (t) => {
        river.tint(...W.dusk);
        const u = ramp(t, B[4][0] - 0.4, at(4, 0.5), E.out2), z = lerp(-0.8, P[1], u);
        party(princeS, t, z); walk(princeS, t * 8, 1 - u); elders.forEach((e, k) => walk(e, t * 8 + k * 2, 1 - u));
      } },
    // 8 I give up the throne
    { t: at(4, 0.52), z: 0, look: LOOKS.dusk, cam: [[0.3, 2.0, -12.4], [0.5, 2.0, -11.6]], at: [[1.2, 3.1, -4.8], [1.2, 3.05, -4.8]], fov: 36,
      act: (t) => {
        river.tint(...W.dusk);
        const up = ramp(t, at(4, 0.55), at(4, 0.68)), off = ramp(t, at(4, 0.68), at(4, 0.92), E.io);
        party(princeS, t, P[1], off <= 0); arms(princeS, lerp(2.7 * up, 0.95, off), -0.2);
        freeCrown.visible = off > 0; freeCrown.position.set(P[0], lerp(3.05, 1.22, off), lerp(P[1], P[1] - 0.8, off));
      } },
    // 9 not enough
    { t: B[5][0] - 0.4, z: 0, look: LOOKS.dusk, cam: [[0.6, 2.2, -0.2], [0.4, 2.2, -0.9]], at: [[-0.3, 3.0, -7.4], [-0.3, 2.95, -7.4]], fov: 36,
      act: (t) => {
        river.tint(...W.dusk); fisher(t);
        chief.head.rotation.y = 0.32 * Math.sin((t - B[5][0]) * 8) * win(t, B[5][0], B[5][0] + 1.2, 0.25);
        arms(chief, 0.1, 0, 1.4 * ramp(t, B[5][0] + 0.1, B[5][0] + 0.5, E.back), 0.25);
      } },
    // 10 your sons may claim it: two sons not yet born stand behind him
    { t: at(5, 0.5), z: 0, look: LOOKS.dusk, cam: [[0.2, 2.2, -13.4], [0.4, 2.2, -12.8]], at: [[1.2, 3.0, -4.6], [1.2, 2.95, -4.6]], fov: 36,
      act: (t) => {
        river.tint(...W.dusk); party(princeS, t, P[1], false); elders.forEach((e) => (e.root.visible = false));
        arms(princeS, 0.95, -0.2); freeCrown.visible = true; freeCrown.position.set(P[0], 1.22, P[1] - 0.8);
        sons.forEach((d, k) => { const p = ramp(t, at(5, 0.55) + k * 0.4, at(5, 0.55) + 0.45 + k * 0.4, E.back); d.root.visible = p > 0.02; reset(d); d.root.scale.setScalar(d.scale * Math.max(0.02, p)); place(d, k ? 2.5 : -0.1, -3.2, Math.PI); d.glow.material.opacity = 0.25; });
      } },
    // 11 then I will never marry, and never have a child
    { t: B[6][0] - 0.4, z: 0, look: LOOKS.dusk, cam: [[0.6, 1.5, -14.4], [0.8, 1.7, -13.0]], at: [[1.2, 3.35, -4.8], [1.2, 3.3, -4.8]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tint(...W.dusk); party(princeS, t, P[1], false); elders.forEach((e) => (e.root.visible = false));
        const v = ramp(t, B[6][0] - 0.1, B[6][0] + 0.5, E.back);
        arms(princeS, 0.2, 0.3, 2.85 * v, 0.04); princeS.head.rotation.x = -0.12 * v;
        freeCrown.visible = true; freeCrown.position.set(P[0] - 0.9, 0.02, P[1] - 1.5); freeCrown.rotation.z = 0.5;
        sons.forEach((d, k) => { const p = 1 - ramp(t, at(6, 0.35) + k * 0.6, at(6, 0.35) + 0.6 + k * 0.6, E.in2); d.root.visible = p > 0.02; reset(d); d.root.scale.setScalar(d.scale * Math.max(0.02, p)); place(d, k ? 2.5 : -0.1, -3.2, Math.PI); d.glow.material.opacity = 0.25 * p; });
      },
      lookAt: (t) => mixLook(LOOKS.dusk, GOLD, 0.6 * ramp(t, at(6, 0.7), B[6][1] + 0.8)) },
    // 12 the gods rained flowers
    { t: B[7][0] - 0.4, z: 2, look: LOOKS.heaven, noGround: true, cam: [[-1.6, 2.6, 13.6], [0.8, 2.8, 12.6]], at: [[0, 3.3, -0.4], [0, 3.2, -0.4]], fov: 36,
      act: (t) => {
        godMat.emissiveIntensity = 0.95;
        gods.forEach((g, k) => { show(g); reset(g); place(g, SKY[k][0], SKY[k][2], 0, SKY[k][1] + 0.07 * Math.sin(t * 1.5 + k)); arms(g, 1.2 + 0.5 * Math.sin(t * 5 + k * 1.9), 0.5); g.head.rotation.x = 0.22; });
        rain(t, B[7][0] - 0.4, 0, 1.5, 4.5, 5.5, 3.2);
      } },
    // 13 Bhishma
    { t: at(7, 0.42), z: 0, look: GOLD, cam: [[2.7, 1.1, -13.6], [2.3, 1.3, -12.4]], at: [[1.2, 3.45, -4.8], [1.2, 3.4, -4.8]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tint(...W.gold); party(princeS, t, P[1], false); fisher(t); pray(chief, 1); bow(chief, 0.6); bow(saty, 0.4); elders.forEach((e) => { pray(e, 1); bow(e, 0.5); });
        arms(princeS, 0.2, 0.3, 2.85, 0.04); princeS.head.rotation.x = -0.12;
        rain(t, at(7, 0.42) - 1.5, P[0], P[1]);
        show(flash); flash.position.set(P[0], 3.2, P[1] + 2.5); flash.scale.setScalar(8); flash.material.opacity = 0.22;
      } },
    // 14 his father's gift
    { t: B[8][0] - 0.4, z: 1, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0.3, 2.3, 5.8], [0.1, 2.3, 5.0]], at: [[0.05, 3.2, -5.2], [0.05, 3.15, -5.2]], fov: 36,
      act: (t) => {
        const b = ramp(t, B[8][0] - 0.2, B[8][0] + 0.7, E.out);
        show(king, prince, saty); reset(king); place(king, 1.15, -5.2, -Math.PI / 2 + 0.55); arms(king, 1.75 * b, 0.1, 0, 0);
        reset(prince); place(prince, -1.05, -5.2, Math.PI / 2 - 0.55); prince.crown.visible = false; prince.bow.visible = false; pray(prince, 1); bow(prince, 0.3 * b);
        reset(saty); place(saty, 2.0, -7.6, -0.5); pray(saty, 0.6);
      } },
    // 15 to die only when he chose: the flame is in his own hands
    { t: at(8, 0.5), z: 1, look: mixLook(LOOKS.gold, LOOKS.dusk, 0.35), keyDir: [0.35, 0.6, 0.72], cam: [[0.6, 2.2, 2.8], [0.4, 2.2, 2.0]], at: [[0, 2.9, -5], [0, 2.85, -5]], fov: 36,
      act: (t) => {
        show(prince, lamp); reset(prince); place(prince, 0, -5, 0.05); prince.crown.visible = false; prince.bow.visible = false; arms(prince, 1.15, -0.25); prince.head.rotation.x = 0.22;
        lamp.root.position.set(-0.12, 1.5, -4.05); lamp.set(1, t * 0.4, 0);
        streaks.forEach((s, i) => { s.visible = true; const x = ((t * 14 + hash(i) * 12) % 12) - 6, y = 0.8 + hash(i, 1) * 4, z = -6.5 + hash(i, 2) * 3.5; s.userData.set(v1.set(x, y, z), v2.set(x + 1.2 + hash(i, 3), y + 0.03, z)); });
      } },
    // 16 tomorrow: a chariot, three princesses, and a bow against every king
    { t: B[9][0] - 0.45, z: 3, look: LOOKS.dusk, cam: [[1.8, 3.4, 11.8], [1.3, 3.4, 10.4]], at: [[0, 3.45, 0.6], [0, 3.4, 0.6]], fov: 36,
      act: (t) => {
        const t0 = B[9][0];
        wheels.forEach((w) => (w.rotation.z = t * 9));
        horses.forEach((h, k) => h.gallop(t * 13 + k * 1.3, 0.75));
        chariot.position.y = 0.04 * Math.sin(t * 22);
        show(princeS, ...brides); reset(princeS); place(princeS, 0, 0.55, -0.15, 1.15); princeS.crown.visible = true; princeS.bow.visible = true;
        princeS.bow.userData.setDraw(ramp(t, t0 + 0.8, t0 + 1.6, E.out)); arms(princeS, 1.75, 0.1, 1.2 + 0.5 * ramp(t, t0 + 0.8, t0 + 1.6), 0.3);
        brides.forEach((d, k) => { reset(d); place(d, (k - 1) * 0.82, -0.75, (1 - k) * 0.2, 1.15); pray(d, 0.4); d.head.rotation.x = 0.1; });
        streaks.forEach((s, i) => { s.visible = true; const z = ((t * 26 + hash(i) * 30) % 30) - 20, x = (i % 2 ? 1 : -1) * (2.2 + hash(i, 1) * 2.6), y = 0.15 + hash(i, 2) * 1.2; s.userData.set(v1.set(x, y, z), v2.set(x, y, z + 2.2)); });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    shore.visible = true; plight.intensity = 0; godMat.emissiveIntensity = 0.9; boat.rotation.z = 0; freeCrown.rotation.z = 0;
    for (const d of [kingS]) setEyes(d, 1);
    for (const d of sons) d.root.scale.setScalar(d.scale);
    for (const d of [prince, princeS]) { d.crown.visible = true; d.bow.visible = true; d.bow.userData.setDraw(0); }
    river.tint(...W.day);
    s.act(t, u, lt);
    river.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
