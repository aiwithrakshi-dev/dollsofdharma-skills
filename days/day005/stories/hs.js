// Day 5, Hidden stories: the sage who drank the ocean (Mahabharata, Vana Parva, sections 101 to 105).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeWarrior } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeLotus, makeCloud, makeLamp, makeSea, makeVessel, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day005-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zB = st.zone(); // 0 the beach: a shelf of sand 0.3 above the sea bed
  const zW = st.zone(); // 1 the sea
  const zH = st.zone(); // 2 a hermitage on the beach
  const zU = st.zone(); // 3 the depths
  const zV = st.zone(); // 4 Vishnu's heaven
  const zA = st.zone(); // 5 Agastya's hermitage
  const zD = st.zone(); // 6 the dry sea bed
  const zT = st.zone(); // 7 tomorrow: a host and a covered dish
  const zR = st.zone(); // 8 the rock at the water's edge where Agastya stands
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const SHORE = 2.2, SH = 0.3; // the water's edge (z) and the height of the beach
  const AZ = 2.5, AY = 0.56; // Agastya's rock: where it is (z) and how high its top

  // ---- the beach and the sea ----
  zB.add(box(900, 0.6, 500, paint(0xe9d39a, 0.95), 0, 0, SHORE - 250));
  for (const [x, z, h, lean] of [[-6.5, -13, 9, 0.14], [7.2, -16, 10.5, -0.12], [-10.5, -22, 11, 0.08], [3.2, -24, 9.5, -0.1], [11.5, -27, 12, 0.1], [-3.4, -30, 10, -0.06]]) {
    const tr = makeTree(h, 0x2f9a58, lean);
    tr.position.set(x, SH, z);
    zB.add(tr);
  }
  for (const [x, z, r] of [[-4.6, -3.2, 0.7], [5.2, -5.6, 0.9], [-7.4, -8.5, 1.1], [8.4, -1.6, 0.6]]) { const rk = ball(r, paint(0x8a8078), x, SH + r * 0.3, z); rk.scale.set(r * 1.3, r * 0.7, r); zB.add(rk); }
  const rock = ball(1, paint(0x7d7468), 0, 0.12, AZ);
  rock.scale.set(1.9, 0.46, 1.5);
  zR.add(rock, ball(0.5, paint(0x6d665c), -1.9, 0.1, AZ + 0.8), ball(0.36, paint(0x857c70), 1.7, 0.1, AZ + 1.1));
  const sea = makeSea();
  sea.root.rotation.y = Math.PI;
  sea.root.position.set(0, 0.2, SHORE);
  zW.add(sea.root);

  // ---- a hermitage: three huts, each with a lamp ----
  const HUTS = [[-3.6, -7.5], [3.8, -10], [0.2, -14.5]];
  const lamps = HUTS.map(([x, z], k) => {
    const h = makeHut(1.15);
    h.position.set(x, SH, z);
    const l = makeLamp(5.5);
    l.root.position.set(x + (k === 1 ? -1.9 : 1.9), SH + 1.0, z + 2.6);
    zH.add(h, cyl(0.2, 0.3, 1.0, paint(0x7a5a3a), x + (k === 1 ? -1.9 : 1.9), SH + 0.5, z + 2.6, 10), l.root);
    return l;
  });

  // ---- the depths: rocks, weed, shafts of light, bubbles ----
  for (const [x, z, r] of [[-2.6, 2.4, 0.9], [2.5, 1.6, 1.0], [0.9, -1.0, 1.2], [-3.6, -3.4, 1.5], [3.9, -4.4, 1.6], [-0.4, 3.6, 0.5], [-6, -7, 2.4], [6.4, -8, 2.6]]) { const rk = ball(r, paint(0x3a4a58), x, r * 0.25, z); rk.scale.set(r * 1.2, r * 0.75, r); zU.add(rk); }
  const weeds = [[-4.2, 0.8, 4.5], [-3.6, 1.4, 3.6], [4.4, 0.4, 5], [5.0, 1.2, 3.8], [-0.9, -5.5, 6], [1.6, -6.2, 5.2], [-7, -3, 6.5], [7.4, -3.4, 6]].map(([x, z, h]) => {
    const w = new THREE.Group();
    const stalk = cyl(0.05, 0.16, h, lacquer(0x2f8a5a), 0, h / 2, 0, 6);
    w.add(stalk, ball(0.22, lacquer(0x3fa868), 0, h, 0));
    w.position.set(x, 0, z);
    zU.add(w);
    return w;
  });
  const shaftM = new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.1, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const [x, z, w] of [[-3.5, -4, 1.6], [0.8, -6, 2.2], [4.2, -3, 1.4], [-6.5, -8, 2.4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 26), shaftM); m.position.set(x, 11, z); m.rotation.z = 0.22; zU.add(m); }
  const bubbles = Array.from({ length: 18 }, () => { const g = makeGlow(0xd8f6ff, 0.22); zU.add(g); return g; });

  // ---- heaven: a lotus seat on a floor of cloud ----
  const lotus = makeLotus(1.9, 0xf7a8c4);
  lotus.position.set(0, 0.25, -6.5);
  zV.add(lotus);
  for (const [x, y, z, s] of [[-6.2, 0.2, -7, 2.8], [6.4, 0.3, -9, 3], [-4.8, 0.1, -14, 3.4], [5.4, 0.2, -15, 3.6], [-7.4, 0.4, -1, 2.4], [7.4, 0.3, -2, 2.6], [0, 0.2, -18, 4.2], [-2.6, 0.1, 2.5, 1.8], [3, 0.1, 3, 1.9]]) { const c = makeCloud(s); c.position.set(x, y, z); zV.add(c); }
  const halo = makeGlow(0xfff0b8, 9);
  halo.position.set(0, 3.6, -7.7);
  halo.material.opacity = 0.34;
  zV.add(halo);

  // ---- Agastya's hermitage ----
  const banyan = makeTree(11, 0x2c8a4c);
  banyan.position.set(-2.4, 0, -2.6);
  const ahut = makeHut(1.1);
  ahut.position.set(3.6, 0, -6.5);
  zA.add(banyan, ahut);
  for (const [x, z, h] of [[6.5, -12, 9], [-7.5, -11, 10], [1, -16, 12], [-11, -5, 9], [10.5, -4, 8]]) { const tr = makeTree(h, 0x23743f); tr.position.set(x, 0, z); zA.add(tr); }
  const visit = makeGlow(0xfff3c0, 5);
  zA.add(visit);

  // ---- the dry bed: rocks, coral and shells that the water was hiding ----
  const coral = (x, z, hex, s) => {
    const g = new THREE.Group();
    for (const [dx, dz, h, lean] of [[0, 0, 1.0, 0], [0.22, 0.05, 0.7, 0.5], [-0.2, -0.06, 0.8, -0.45], [0.05, 0.2, 0.55, 0.25]]) { const b = cyl(0.05, 0.1, h, lacquer(hex), dx, h / 2, dz, 6); b.rotation.z = -lean; g.add(b, ball(0.09, lacquer(hex), dx + Math.sin(lean) * h * 0.5, h, dz)); }
    g.position.set(x, 0, z); g.scale.setScalar(s);
    return g;
  };
  [[-3.4, 5.5, 0xf06a5a, 1.1], [4.2, 7.5, 0xf7a8c4, 1.3], [-6.2, 11, 0xffb347, 1.2], [1.2, 13.5, 0xf06a5a, 1.5], [7.5, 15, 0xf7a8c4, 1.4], [-2, 18, 0xffb347, 1.6], [-9, 20, 0xf06a5a, 1.7], [5, 24, 0xf7a8c4, 1.9]].forEach(([x, z, hex, s]) => zD.add(coral(x, z, hex, s)));
  for (const [x, z, r] of [[-1.6, 4.6, 0.5], [2.6, 5.2, 0.7], [-5, 8, 0.9], [6.6, 10.5, 1.1], [0, 10, 0.6], [-8, 15, 1.4], [3.4, 19, 1.3], [10, 21, 1.6], [-4.5, 26, 1.8], [12, 32, 2.4], [-13, 34, 2.6], [1, 38, 2.2]]) { const rk = ball(r, paint(0x5a5560), x, r * 0.2, z); rk.scale.set(r * 1.25, r * 0.6, r); zD.add(rk); }
  for (const [x, z] of [[-2.6, 6.8], [1.4, 7.6], [3.8, 12.2], [-0.8, 15.2], [-6, 5.2]]) { const sh = ball(0.26, lacquer(0xfff1e0), x, 0.08, z); sh.scale.set(0.3, 0.14, 0.24); zD.add(sh); }

  // ---- tomorrow: a low table, a lamp, a covered dish ----
  zT.add(box(22, 9, 0.5, paint(0x5a3324), 0, 4.5, -5.2), box(2.6, 0.2, 1.7, lacquer(C.maroon), 0, 0.82, 0.5));
  for (const sx of [-1, 1]) zT.add(cyl(0.11, 0.13, 0.8, lacquer(C.wood), sx * 1.05, 0.4, 0.5, 8));
  const tlamp = makeLamp(3);
  tlamp.root.position.set(-0.85, 0.92, 0.75);
  const tlight = new THREE.PointLight(0xffb060, 0, 14, 1.6);
  tlight.position.set(1.4, 2.4, 2.4);
  const dish = makeVessel(1.15, { body: 0xb5552f, lidHex: C.gold });
  dish.root.position.set(0.35, 0.92, 0.5);
  const peep = [-1, 1].map((sx) => { const g = new THREE.Group(); g.add(ball(0.085, new THREE.MeshBasicMaterial({ color: 0xfff6c8 })), ball(0.04, new THREE.MeshBasicMaterial({ color: 0x14080a }), 0, 0, 0.06)); g.position.set(sx * 0.15, 0.79, 0.4); dish.root.add(g); return g; });
  zT.add(tlamp.root, tlight, dish.root);

  // ---- the cast ----
  const agastya = makeDoll({ skin: 0xd9a070, lower: C.sindoor, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x3a3035, beard: 0x3a3035, bun: true, tilak: "line", scale: 0.85 });
  const indra = makeWarrior({ skin: C.skin, lower: 0xfff6e6, upper: C.turmeric, hem: C.gold, sashAcross: C.vermilion, tilak: "line", scale: 1.15, crown: 1, mace: 1.0 });
  const agni = makeDoll({ skin: 0xf0a070, lower: C.vermilion, upper: 0xff8a3c, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.15 });
  const vayu = makeDoll({ skin: C.skin, lower: 0x2f6fb8, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.15 });
  agni.crownSlot.add(makeCrown(1));
  vayu.crownSlot.add(makeCrown(1));
  const gods = [indra, agni, vayu];
  const vishnu = makeDoll({ skin: 0x3f7fd0, lower: C.turmeric, hem: C.gold, sashAcross: C.turmeric, tilak: "line", scale: 1.4 });
  vishnu.crownSlot.add(makeCrown(1.1));
  const chakra = new THREE.Group();
  chakra.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 24), metal(C.gold, 0.3)), makeGlow(0xfff0a0, 1.3));
  chakra.position.set(0, -0.98, 0);
  vishnu.armR.add(chakra);
  const orb = new THREE.Group();
  orb.add(ball(0.44, lacquer(0x1f6fa8)));
  const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 6, 24), lacquer(0xfff6e6));
  orbRing.rotation.x = Math.PI / 2; orbRing.position.y = 0.12;
  orb.add(orbRing);
  const horn = (d, hex = 0xf4e7d3) => { for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 10), lacquer(hex)); h.position.set(sx * 0.3, 0.42, 0.02); h.rotation.z = -sx * 0.5; d.head.add(h); } };
  const demons = [[0x3f6f73, 0x2a1c26], [0x4a5a7a, 0x3a1420], [0x3a6a52, 0x2a1c26], [0x5a4a70, 0x1f2a3a], [0x356a78, 0x3a1420]].map(([skin, lw], k) => {
    const d = makeDoll({ skin, lower: lw, hem: 0x8a3fb0, band: C.maroon, hair: 0x14101a, stern: true, scale: 1.2 + (k % 2) * 0.1 });
    horn(d);
    d.eyes = [-1, 1].map((sx) => { const g = makeGlow(0xff5030, 0.3); g.position.set(sx * 0.15, 0.03, 0.43); d.head.add(g); return g; });
    return d;
  });
  const folk = [{ skin: 0xc98a58, lower: 0x9a5a3c, hem: 0xd9c9a0, band: 0xd9c9a0, scale: 1.0 }, { skin: 0xd9a070, lower: 0xfff6e6, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x9a9aa0, beard: 0x9a9aa0, bun: true, scale: 1.05 }].map((o) => makeDoll(o));
  const host = makeDoll({ skin: 0xb9785a, lower: C.maroon, upper: 0x3a2a4a, hem: C.gold, sashAcross: C.gold, beard: 0x1a1216, stern: true, scale: 1.2 });
  horn(host);
  const drops = Array.from({ length: 44 }, () => ball(1, lacquer(0xbfeeff)));
  const blaze = makeGlow(0xfff0c0, 16);
  const actors = [agastya, ...gods, vishnu, ...demons, ...folk, host];
  add(...actors, ...drops, orb, blaze);
  const everything = [...actors.map((a) => a.root), ...drops, orb, blaze];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const BED = 0x8a7a62; // wet sand: the sea bed
  const DAYSEA = { ...LOOKS.day, ground: BED, fog: [0xcfe8f7, 90, 520] };
  const STORM = { ...mixLook(LOOKS.dusk, LOOKS.night, 0.35), ground: 0x5a4a44 };
  const NIGHTSEA = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a3a4a, key: [0xa9bcff, 1.9] };
  const OPENSEA = { ...LOOKS.day, ground: 0x6f9fb8, fog: [0xcfe8f7, 90, 520] };
  const DAWNSEA = { ...LOOKS.dawn, ground: BED };
  const DEEP = { top: 0x0a3a5c, mid: 0x12607e, bot: 0x06202e, fog: [0x0e5672, 5, 48], key: [0xa8ecff, 1.8], hemi: [0x8fd8e8, 0x0a2a3a, 0.9], sun: [0xcff6ff, 0, [0.1, 0.9, -0.3], 1], stars: 0, ground: 0x1f5058 };
  const DRYLOOK = { ...mixLook(LOOKS.day, LOOKS.gold, 0.35), ground: BED, fog: [0xe2e2cf, 90, 520] };
  const DARKROOM = { ...LOOKS.under, top: 0x1a0c10, mid: 0x3a1a16, bot: 0x1a0c0c, fog: [0x2a1410, 20, 120], key: [0xffb070, 1.5], hemi: [0xa86a50, 0x1a0c0c, 0.75], stars: 0, ground: 0x3a2018 };
  const seaTint = { day: [0x1f6fa8, 0x7fd0e8, 0xbfe2f2], storm: [0x2a3a66, 0x8a7a9a, 0xe0906a], night: [0x0c1c44, 0x30508c, 0x1c2c62], dawn: [0x3a78a8, 0xffd9b0, 0xffe2b4] };
  // open = true: the sea is all around (the beach zone is left out of such shots)
  const water = (t, kind, dry = 0, open = false) => { sea.tick(t); sea.tint(...seaTint[kind]); sea.dry(dry); sea.root.position.set(0, 0.2, open ? -38 : SHORE); };

  // The cupped hands of a doll, raised to the mouth.
  const cup = (d, u) => { d.armL.rotation.set(-2.0 * u, 0, 0.22 - 0.6 * u); d.armR.rotation.set(-2.0 * u, 0, -0.22 + 0.6 * u); d.head.rotation.x = 0.16 * u; };
  // The sea flowing in an arc into Agastya's hands at (hx, hy, hz); k 0..1 is how much of it.
  // The sea rising in two arcs, one from each side, into Agastya's hands; k 0..1 is how much of it.
  function stream(t, k) {
    const hy = AY + 1.36, hz = AZ + 0.5, n = drops.length / 2;
    drops.forEach((p, i) => {
      const u = (t * 0.55 + Math.floor(i / 2) / n) % 1, side = i % 2 ? 1 : -1, w = 1 - u;
      p.visible = k > 0.02 && hash(i, 4) < k;
      p.position.set(side * lerp(5.2, 0.12, u) + 0.1 * (hash(i, 1) - 0.5), lerp(0.3, hy, u) + 2.1 * Math.sin(Math.PI * u) + 0.1 * (hash(i, 3) - 0.5), lerp(AZ - 3.2, hz, u * u));
      p.scale.setScalar(0.07 + 0.2 * w * w + 0.03 * hash(i, 5));
    });
  }
  // Agastya on his rock, the sea all around him.
  function drinker(t, c) {
    show(agastya); reset(agastya); place(agastya, 0, AZ, 0, AY); cup(agastya, c);
    stream(t, c * 1.2);
  }
  const GP = [[-2.0, -1.8], [2.0, -2.6], [0.3, -5.6]];
  function shoreParty(t, lookZ = 30) {
    show(agastya, ...gods);
    reset(agastya); place(agastya, 0, AZ, 0, AY);
    gods.forEach((g, k) => { reset(g); place(g, GP[k][0], GP[k][1], 0, SH); gaze(g, 0, 2, lookZ, 0.8); arms(g, 0.1, 0.05); });
    arms(indra, 0.1, 0.05, 0.5, 0.2);
  }

  const shots = [
    // 0 the hook: a small sage on a rock in the sea, his hands cupped, and the sea rising in two arcs into them
    { t: 0, z: [1, 8], look: OPENSEA, cam: [[1.5, 2.8, 13.6], [0.9, 2.5, 10.4]], at: [[0, 2.95, AZ], [0, 2.8, AZ]], fov: 36, ease: E.out2,
      act: (t) => {
        water(t, "day", 0, true);
        sea.root.position.y = 0.2 - 0.12 * ramp(t, 1.5, 5.6);
        drinker(t, 1);
        agastya.head.rotation.x = 0.16 + 0.05 * Math.sin(t * 2.6);
      } },
    // 1 the Kalakeyas have lost their leader: they run into the sea
    { t: B[1][0] - 0.4, z: [0, 1], look: STORM, cam: [[-2.6, 4.8, -17], [-1.8, 4.2, -14.5]], at: [[0, 1.2, 4], [0, 1.2, 5]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[1][0] - 0.4;
        water(t, "storm");
        demons.forEach((d, k) => {
          const z = -6.5 + k * 2.1 + 4.3 * (t - t0), x = [-2.6, 1.9, -0.5, 3.1, -3.5][k];
          show(d); reset(d); place(d, x, z, 0, z < SHORE ? SH : 0.25 - (z - SHORE) * 0.24); stride(d, t * 10 + k * 1.9, 1, 0.16);
          d.eyes.forEach((e) => (e.visible = false));
          if (k === 1) gaze(d, -2, 4, -16, win(t, t0 + 1.2, t0 + 2.8, 0.3));
        });
      } },
    // 2 by day they hid in its depths
    { t: B[2][0] - 0.4, z: 3, look: DEEP, cam: [[2.4, 2.6, 15.5], [1.5, 2.4, 13]], at: [[0, 3.1, -1], [0, 3.0, -1]], fov: 36, ease: E.out2,
      act: (t) => {
        const spots = [[-1.5, 1.4, 0.3], [1.5, 0.4, -0.3], [-0.2, -2.2, 0], [-2.4, -4.6, 0.4], [2.6, -5.6, -0.4]];
        demons.forEach((d, k) => {
          show(d); reset(d); place(d, spots[k][0], spots[k][1], spots[k][2]); bow(d, 0.45); arms(d, 0.6, -0.1);
          gaze(d, 3 * Math.sin(t * 0.7 + k * 2), 9, 6, 0.8);
          d.eyes.forEach((e) => { e.visible = true; e.material.opacity = 0.75 + 0.2 * Math.sin(t * 5 + k); });
        });
        weeds.forEach((w, k) => (w.rotation.z = 0.12 * Math.sin(t * 1.1 + k * 1.7)));
        bubbles.forEach((b, i) => { const u = (t * (0.16 + 0.1 * hash(i, 1)) + hash(i, 2)) % 1; b.position.set((hash(i) - 0.5) * 12 + 0.2 * Math.sin(t * 2 + i), 0.4 + 9 * u, -4 + hash(i, 3) * 7); b.material.opacity = 0.7 * Math.sin(Math.PI * u); });
      } },
    // 3 by night they came out: dark shapes rise from the water, and the lamps of a hermitage go out one by one
    { t: at(2, 0.4), z: [0, 1, 2], look: NIGHTSEA, cam: [[0.8, 3.1, 18], [0.5, 2.9, 15.5]], at: [[0, 3.0, -3], [0, 2.9, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.4);
        water(t, "night");
        demons.slice(0, 3).forEach((d, k) => {
          const p = ramp(t, t0 + 0.15 * k, t0 + 1.5 + 0.15 * k, E.out2);
          show(d); reset(d); place(d, [-2.1, 2.0, -0.3][k], [7.6, 6.6, 4.8][k] - 0.8 * (t - t0), Math.PI, lerp(-3.8, -0.5, p)); stride(d, t * 5 + k * 2, 0.6, 0.08);
          d.eyes.forEach((e) => (e.visible = false));
        });
        lamps.forEach((l, k) => l.set(1 - ramp(t, at(2, 0.66) + k * 0.55, at(2, 0.66) + k * 0.55 + 0.3), t, k));
      } },
    // 4 no one could find them: the same shore the morning after, the lamps out, two men searching
    { t: B[3][0] - 0.4, z: [0, 1, 2], look: DAWNSEA, cam: [[1.4, 3.3, 17], [1.0, 3.1, 15]], at: [[0, 3.0, -3], [0, 2.95, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        water(t, "dawn");
        lamps.forEach((l) => l.set(0));
        const [a, b] = folk;
        show(a, b);
        reset(a); place(a, -1.9 + 0.55 * (t - B[3][0]), -1.6, Math.PI / 2 - 0.9, SH); stride(a, t * 5, 0.6, 0.06); gaze(a, a.root.position.x + 5 * Math.sin(t * 2.4), 1.6, 6, 0.9);
        reset(b); place(b, 1.5, -3.6, -0.5, SH); arms(b, 0.5 * ramp(t, B[3][0], B[3][0] + 0.6, E.back), 0.75 * ramp(t, B[3][0], B[3][0] + 0.6, E.back)); b.head.rotation.y = 0.4 * Math.sin(t * 5.5);
      } },
    // 5 the gods went to Vishnu
    { t: at(3, 0.5), z: 4, look: LOOKS.heaven, cam: [[0.5, 3.4, 10.5], [0.3, 3.2, 8.8]], at: [[0, 4.3, -6.5], [0, 4.25, -6.5]], fov: 36, ease: E.out2,
      act: (t) => {
        court(t);
        gods.forEach((g, k) => { pray(g, 1); bow(g, 0.3 * ramp(t, at(3, 0.6) + k * 0.15, at(3, 0.95) + k * 0.15)); });
      } },
    // 6 Vishnu: they are hiding in the sea
    { t: B[4][0] - 0.4, z: 4, look: LOOKS.heaven, cam: [[-1.9, 3.8, 4.6], [-1.3, 3.8, 3.2]], at: [[0.2, 4.5, -6.5], [0.2, 4.45, -6.5]], fov: 36, ease: E.out2,
      act: (t) => {
        court(t, false);
        const up = ramp(t, B[4][0], B[4][0] + 0.7, E.back);
        arms(vishnu, 1.5 * up, 0.25 * up, 0.15, 0.05); vishnu.head.rotation.x = 0.08;
        orb.visible = up > 0.05; orb.position.set(1.02, 3.05 + 0.06 * Math.sin(t * 2.4), -5.3); orb.scale.setScalar(up); orb.rotation.y = t * 0.8;
      } },
    // 7 only Agastya can dry it up
    { t: at(4, 0.56), z: 5, look: mixLook(LOOKS.day, LOOKS.gold, 0.4), cam: [[1.5, 1.9, 8.4], [1.0, 1.9, 6.8]], at: [[0, 2.45, 0], [0, 2.4, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const wake = ramp(t, at(4, 0.86), B[4][1] + 0.5);
        show(agastya); reset(agastya); place(agastya, 0, 0, 0.1); pray(agastya, 1 - 0.35 * wake); setEyes(agastya, wake);
        gaze(agastya, 2.5, 8, 4, wake);
        visit.position.set(2.2, lerp(12, 5.2, wake), -1.5); visit.material.opacity = 0.45 * wake;
      } },
    // 8 the gods asked him, and Agastya came to the shore
    { t: B[5][0] - 0.4, z: [0, 1, 8], look: DAYSEA, cam: [[-4.6, 10, -24], [-3.6, 9, -20.5]], at: [[0, 0.2, 2], [0, 0.2, 3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[5][0] - 0.4, u = ramp(t, t0, B[5][1] + 0.9, E.out2), zz = lerp(-7.5, -0.4, u), w = 1 - ramp(t, B[5][1] + 0.1, B[5][1] + 0.9);
        water(t, "day");
        show(agastya, ...gods);
        reset(agastya); place(agastya, 0, zz, 0, SH); stride(agastya, t * 9, w, 0.08);
        gods.forEach((g, k) => { reset(g); place(g, GP[k][0] * 1.1, zz + GP[k][1], 0, SH); stride(g, t * 7.5 + k * 2, w, 0.07); });
      } },
    // 9 I am going to drink this ocean. Be ready.
    { t: B[6][0] - 0.4, z: [0, 1, 8], look: DAYSEA, cam: [[1.6, 2.5, 11.8], [1.0, 2.4, 10.2]], at: [[0.05, 2.9, AZ], [0.05, 2.85, AZ]], fov: 36, ease: E.out2,
      act: (t) => {
        water(t, "day");
        shoreParty(t, 30);
        const pt = ramp(t, B[6][0], B[6][0] + 0.5, E.back) * (1 - ramp(t, at(6, 0.62), at(6, 0.74))), ready = ramp(t, at(6, 0.74), at(6, 0.9), E.back);
        arms(agastya, 0.1 + 0.5 * ready, 0.1 + 0.55 * ready, 0.1 + 1.45 * pt + 0.5 * ready, 0.1 + 0.55 * ready);
        gaze(agastya, GP[0][0], 3, GP[0][1] * (ready > 0.5 ? 1 : -4), 0.9 * Math.max(ready, 0));
        gods.forEach((g, k) => { gaze(g, 0, 1.8, AZ, 0.9); arms(g, 0.1 + 0.9 * ready, 0.05 + 0.4 * ready); });
        arms(indra, 0.1, 0.05, 0.5 + 1.6 * ready, 0.25);
      } },
    // 10 he drank
    { t: B[7][0] - 0.4, z: [1, 8], look: OPENSEA, cam: [[3.4, 2.5, 10.4], [2.6, 2.4, 9.0]], at: [[0, 2.85, AZ], [0, 2.8, AZ]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[7][0] - 0.4;
        water(t, "day", 0, true);
        sea.root.position.y = 0.2 - 0.12 * ramp(t, B[7][0], at(7, 0.2), E.in2);
        drinker(t, ramp(t, t0, t0 + 0.45, E.back));
      } },
    // 11 and the sea was gone: the water's edge runs away to the horizon
    { t: at(7, 0.2), z: [0, 1, 6, 8], look: DRYLOOK, cam: [[0.5, 6.6, -10], [0.4, 6.2, -8.5]], at: [[0, 0.2, 18], [0, 0.2, 18]], fov: 36, ease: E.out2,
      act: (t) => {
        water(t, "day", lerp(0.06, 1, ramp(t, at(7, 0.2), at(7, 0.47), E.in)));
        show(agastya, indra, agni);
        reset(agastya); place(agastya, 0, AZ, 0, AY); arms(agastya, 0.4 * ramp(t, at(7, 0.25), at(7, 0.4)), 0.5 * ramp(t, at(7, 0.25), at(7, 0.4)));
        [indra, agni].forEach((g, k) => { reset(g); place(g, k ? 3.3 : -3.3, -1.8 - k * 0.8, 0, SH); arms(g, 0.9, 0.5); });
      } },
    // 12 with nowhere to hide, the demons were defeated: they stand in the open, and lay themselves down before the gods
    { t: at(7, 0.47), z: [0, 6, 8], look: DRYLOOK, cam: [[1.0, 8.2, -13.5], [0.7, 7.6, -12]], at: [[0, 0.2, 8], [0, 0.2, 8]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(DRYLOOK, LOOKS.gold, 0.3 * ramp(t, at(7, 0.7), B[7][1] + 0.5)),
      act: (t) => {
        const fall = (k) => ramp(t, at(7, 0.78) + k * 0.16, at(7, 0.98) + k * 0.16 + 0.3, E.io);
        show(indra, agni);
        [indra, agni].forEach((g, k) => { reset(g); place(g, k ? 2.9 : -2.9, k ? 0.2 : 0.8, 0, SH); arms(g, 1.9, 0.5); });
        arms(indra, 0.3, 0.1, 2.5, 0.3);
        demons.forEach((d, k) => {
          const f = fall(k), [x, z] = [[-1.5, 6.4], [1.6, 7.6], [0, 10.4], [-3.2, 12.4], [3.3, 13.4]][k];
          show(d); reset(d); place(d, x, z, Math.PI); d.eyes.forEach((e) => (e.visible = false));
          arms(d, 2.3 * (1 - f) + 1.2 * f, 0.55 * (1 - f) - 0.35 * f); bow(d, 1.35 * f); d.root.position.y = -0.5 * f;
          gaze(d, 0, 4, 0, 1 - f); d.head.rotation.y += 0.25 * Math.sin(t * 8 + k) * (1 - f);
        });
        blaze.visible = true; blaze.position.set(0, 5.2, 0.4); blaze.material.opacity = 0.16 * ramp(t, at(7, 0.62), B[7][1] + 0.3);
      } },
    // 13 then the gods asked: now put the water back
    { t: B[8][0] - 0.4, z: [0, 6, 8], look: DRYLOOK, cam: [[0.9, 2.5, 15], [0.5, 2.4, 13.4]], at: [[0.1, 3.1, 1.6], [0.1, 3.05, 1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const ask = ramp(t, B[8][0], B[8][0] + 0.6, E.back), point = win(t, at(8, 0.2), at(8, 0.5), 0.25);
        show(agastya, indra, agni);
        reset(agastya); place(agastya, -0.9, AZ, 0.55, AY); arms(agastya, 0.15, 0.05); gaze(agastya, 1.4, 3, 0.4, 1);
        reset(indra); place(indra, 1.4, 0.4, -0.55, SH); arms(indra, 1.5 * point, 0.1 + 0.7 * point, 0.6, 0.2); bow(indra, 0.2 * ask); gaze(indra, -0.9, 1.6, AZ, 1);
        reset(agni); place(agni, 0.4, -2.6, -0.2, SH); pray(agni, ask); bow(agni, 0.25 * ask);
      } },
    // 14 Agastya: I have already digested it
    { t: at(8, 0.49), z: [0, 6, 8], look: DRYLOOK, cam: [[0.9, 2.0, 9.2], [0.6, 2.0, 8.0]], at: [[0, 2.65, AZ], [0, 2.6, AZ]], fov: 36, ease: E.out2,
      act: (t) => {
        const say = ramp(t, at(8, 0.67), at(8, 0.8), E.back), sad = ramp(t, at(8, 0.9), B[8][1] + 0.7);
        shoreParty(t, 30);
        arms(agastya, 0.55 * say, 0.7 * say); agastya.head.rotation.z = 0.1 * say; agastya.tilt.rotation.x = -0.05 * say;
        gods.forEach((g, k) => { gaze(g, 0, 1.6, AZ, 1 - sad); g.head.rotation.x = 0.3 * sad; arms(g, 0.1, 0.05); bow(g, 0.12 * sad); });
      } },
    // 15 tomorrow: a host sets down a covered dish, and something looks out from under the lid
    { t: B[9][0] - 0.45, z: 7, look: DARKROOM, cam: [[0.9, 2.3, 11.2], [0.6, 2.2, 9.8]], at: [[0, 3.1, 0], [0, 3.05, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const lift = ramp(t, B[9][0] + 1.5, B[9][0] + 2.3, E.back) * (0.75 + 0.25 * Math.sin(t * 2.2)), blink = (t * 0.9) % 1 < 0.12 ? 0.1 : 1;
        tlamp.set(1, t, 3); tlight.intensity = 4.2 + 0.6 * Math.sin(t * 12);
        show(host); reset(host); place(host, -0.95, -1.2, 0.3); arms(host, 0.95, 0.2, 0.95, 0.2); bow(host, 0.14); gaze(host, 0.35, 1.4, 0.5, 0.7);
        dish.lid.position.y = 0.67 + 0.3 * lift; dish.lid.rotation.x = -0.34 * lift;
        peep.forEach((g, k) => { g.visible = lift > 0.25; g.scale.set(1, blink, 1); g.position.x = (k ? 0.15 : -0.15) + 0.03 * Math.sin(t * 1.7); });
      } },
  ];

  // Vishnu on the lotus with the gods before him. `back`: seen from behind the gods.
  function court(t, back = true) {
    show(vishnu); reset(vishnu); place(vishnu, 0, -6.5, 0, 0.5); arms(vishnu, 0.15, 0.05);
    if (back) { const GV = [[-1.45, -0.4], [1.45, -1.2], [-1.3, -3.0]]; gods.forEach((g, k) => { show(g); reset(g); place(g, GV[k][0], GV[k][1]); face(g, 0, -6.5); }); }
  }

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    setEyes(agastya, 1); tlight.intensity = 0; visit.material.opacity = 0; sea.dry(0); sea.root.position.set(0, 0.2, SHORE);
    demons.forEach((d) => d.eyes.forEach((e) => (e.visible = false)));
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
