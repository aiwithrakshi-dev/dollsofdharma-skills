// Day 5, Mahabharata: Amba's revenge (Udyoga Parva, Ambopakhyana Parva, sections 173 to 195).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Amba's leaving of her first life is told in one line and shown as a light rising from a river bank: no pyre, no fire.
import { THREE, C, clamp, lerp, smooth, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow, makeAxe, makeTrident } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeRiver, makeFire, makePalace, makeBanner, makeRain, makeCradle, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day005-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zF = st.zone(); // 0 a forest at night
  const zH = st.zone(); // 1 Hastinapura
  const zS = st.zone(); // 2 Shalva's court
  const zR = st.zone(); // 3 a hermitage in the forest
  const zK = st.zone(); // 4 the field of the duel
  const zM = st.zone(); // 5 the bank of the Yamuna
  const zD = st.zone(); // 6 Drupada's palace
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const MARI = 0xff8a3c;
  const shaftM = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.13, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const shaft = (x, z, w = 3.4) => { const g = new THREE.Group(); for (const r of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 30), shaftM); m.rotation.y = r; g.add(m); } g.position.set(x, 15, z); return g; };

  // ---- the forest at night: a fire to one side, and far behind a shaft of light ----
  for (const [x, z, h] of [[-5.4, -6, 9], [5.6, -8, 10], [-8.5, -14, 11], [8.8, -15, 12], [-4.6, -24, 12], [5.2, -26, 12], [-11, -3, 10], [10.6, -4, 9], [-9, -30, 13], [9.5, -32, 13]]) { const tr = makeTree(h, 0x1d5a3a); tr.position.set(x, 0, z); zF.add(tr); }
  const nfire = makeFire(1.2);
  nfire.root.position.set(-3.3, 0, -2.6);
  const nlight = new THREE.PointLight(0xff8a40, 0, 14, 1.6);
  nlight.position.set(-2.4, 1.7, -1.2);
  const farLight = new THREE.PointLight(0xfff0d0, 0, 22, 1.4);
  farLight.position.set(0, 4.5, -16.5);
  zF.add(nfire.root, nlight, farLight, shaft(0, -19.5, 4));

  // ---- Hastinapura and Shalva's court: the same kind of hall, dressed differently ----
  const dress = (zone, hexA, hexB) => {
    zone.add(makePalace());
    return [[-3.7, 3.2, hexA], [3.7, 3.2, hexB], [-3.7, -5.2, hexB], [3.7, -5.2, hexA]].map(([x, z, hex]) => { const b = makeBanner(hex, 4.8); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zone.add(b.root); return b; });
  };
  const hBanners = dress(zH, C.indigo, C.turmeric);
  const sBanners = dress(zS, 0x1fa3a3, 0xf4e7d3);
  zS.add(box(4.5, 6.5, 0.2, lacquer(0x146a6a), 0, 3.25, -14.6));
  const hlight = new THREE.PointLight(0xffc880, 0, 18, 1.6);
  hlight.position.set(0, 3.6, -4);
  zH.add(hlight, shaft(0.6, -13.2, 3));

  // ---- the hermitage ----
  for (const [x, z, s] of [[-4.2, -5.5, 1.1], [4.6, -7.5, 1.2]]) { const h = makeHut(s); h.position.set(x, 0, z); zR.add(h); }
  for (const [x, z, h] of [[-8, -10, 10], [0.5, -13, 12], [8.6, -12, 11], [-11.5, -3, 9], [11.5, -2, 10], [-3, -19, 13], [5, -20, 13]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zR.add(tr); }
  const hfire = makeFire(0.9);
  hfire.root.position.set(2.4, 0, -3.6);
  zR.add(hfire.root);

  // ---- the field ----
  for (const [x, z, h] of [[-14, -22, 9], [13, -24, 10], [-7, -30, 11], [6, -32, 11], [-20, -12, 8], [20, -14, 9]]) { const tr = makeTree(h, 0x3a8a4c); tr.position.set(x, 0, z); zK.add(tr); }
  const kBanners = [[-6.5, -9, C.sindoor], [6.5, -9, C.indigo]].map(([x, z, hex]) => { const b = makeBanner(hex, 5.5); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zK.add(b.root); return b; });
  const pillars = [-1, 0, 1].map((k) => { const g = shaft(k * 1.5, -0.3, 1.5); zK.add(g); return g; });

  // ---- the river bank ----
  const river = makeRiver(16, 160, 0x2f6fa8, 0x9fd4f0);
  const rv = new THREE.Group();
  rv.add(river.mesh);
  rv.rotation.y = Math.PI / 2;
  rv.position.z = -11;
  zM.add(rv);
  for (const [x, z, h] of [[-10, -24, 10], [10.5, -26, 11], [-17, -30, 12], [18, -22, 10], [-7.5, 3.5, 8], [8.5, 2.5, 9]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zM.add(tr); }
  for (const [x, z, r] of [[-2.6, -1.6, 0.6], [3.0, -2.0, 0.8], [5.5, -0.4, 0.5], [-5, -2.4, 0.9]]) { const rk = ball(r, paint(0x7d7468), x, r * 0.25, z); rk.scale.set(r * 1.3, r * 0.7, r); zM.add(rk); }
  const rain = makeRain({ n: 240, w: 14, d: 10, h: 11 });
  rain.root.position.set(0, 0, 1);
  zM.add(rain.root);
  const mrock = ball(1, paint(0x8a8078), 0.9, 0.1, -3.6);
  mrock.scale.set(2.0, 0.55, 1.5);
  zM.add(mrock);

  // ---- Drupada's palace ----
  const dBanners = dress(zD, C.maroon, MARI);
  const dlight = new THREE.PointLight(0xffd6a0, 0, 18, 1.6);
  dlight.position.set(0, 3.6, -4);
  zD.add(dlight, shaft(0.4, -12.6, 3));
  const cradle = makeCradle(0xf6d2a8, C.vermilion);

  // ---- the cast ----
  const bLook = { skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.3 };
  const bh = makeDoll(bLook), bhS = makeDoll({ ...bLook, stern: true });
  const giveBow = (d, r = 1.2) => { d.bow = makeBow(r); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); };
  for (const d of [bh, bhS]) { d.crownSlot.add(makeCrown(1.05)); giveBow(d); }
  const aLook = { skin: 0xf6d2a8, female: true, lower: C.vermilion, upper: 0xf2b01e, hem: C.gold, tilak: "dot", scale: 1.0 };
  const amba = makeDoll(aLook), ambaS = makeDoll({ ...aLook, stern: true });
  for (const d of [amba, ambaS]) {
    d.garland = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 8, 20), lacquer(MARI));
    d.garland.rotation.x = Math.PI / 2 - 0.45;
    d.garland.position.set(0, 1.02, 0.66);
    d.squash.add(d.garland);
  }
  // Amba the ascetic: bark and ochre, no gold.
  const ambaT = makeDoll({ skin: 0xe9c090, female: true, lower: 0xb9814f, upper: 0xc98a4a, hem: 0x6e4426, band: 0x6e4426, tilak: "dot", stern: true, scale: 1.0 });
  const SPIRIT = 0xdfe8ff, SP2 = 0xbfcaf0;
  const spirit = (o) => { const d = makeDoll({ skin: SPIRIT, lower: SPIRIT, upper: SPIRIT, hem: SP2, band: SP2, hair: SP2, ...o }); d.glow = makeGlow(0xbfd4ff, 3.4); d.glow.position.y = 1.5; d.root.add(d.glow); return d; };
  const ghost = spirit({ stern: true, scale: 1.15 }); // the body to come: a warrior
  giveBow(ghost, 1.05);
  const ambaG = spirit({ female: true, scale: 1.0 }); // the life before, standing behind Shikhandi
  const shalva = makeDoll({ skin: 0xd9a070, lower: 0x1fa3a3, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, beard: 0x2a1a12, stern: true, tilak: "line", scale: 1.15 });
  shalva.crownSlot.add(makeCrown(0.95));
  const rama = makeDoll({ skin: 0xd9a070, lower: C.sindoor, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0x2a1a12, beard: 0x2a1a12, bun: true, tilak: "line", stern: true, scale: 1.3 });
  rama.axe = makeAxe(1.5);
  rama.axe.position.y = -0.62;
  rama.armR.add(rama.axe);
  giveBow(rama);
  const shiva = makeDoll({ skin: 0x9fb8e0, lower: 0xc98a3a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a3035, hair: 0x4a3a32, bun: true, tilak: "line", scale: 1.6 });
  const moon = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 16, Math.PI * 1.1), lacquer(0xfff6e6));
  moon.position.set(0.26, 0.52, 0.06); moon.rotation.z = -0.9;
  shiva.head.add(moon);
  const trident = makeTrident(2.5);
  trident.position.y = -0.62;
  shiva.armR.add(trident);
  shiva.glow = makeGlow(0xcfe0ff, 7);
  shiva.glow.position.y = 1.7;
  shiva.root.add(shiva.glow);
  const hermits = [[0xe8862b, 0xf1ede4], [0xfff6e6, 0x9a9aa0]].map(([lw, hr]) => makeDoll({ skin: C.skin, lower: lw, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: hr, beard: hr, bun: true, tilak: "line", scale: 1.1 }));
  const drupada = makeDoll({ skin: C.skin, lower: 0x8a3fb0, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, beard: 0x2a1a12, tilak: "line", scale: 1.2 });
  drupada.crownSlot.add(makeCrown(1));
  const dqueen = makeDoll({ skin: 0xf6d2a8, female: true, lower: MARI, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.08 });
  const shikh = makeDoll({ skin: 0xf6d2a8, lower: C.vermilion, upper: 0xf2b01e, hem: C.gold, sashAcross: C.gold, tilak: "line", stern: true, scale: 1.15 });
  shikh.crownSlot.add(makeCrown(0.85));
  giveBow(shikh, 1.1);
  const kids = [{ skin: C.skin, lower: C.indigo, upper: 0xf3e6c8 }, { skin: 0xfff4e6, lower: C.turmeric, upper: 0xfffaf0, hair: 0x6a5a52 }, { skin: 0xd9a070, lower: C.leaf, upper: 0xfff3c4 }].map((o) => { const d = makeDoll({ ...o, hem: C.gold, tilak: "line", scale: 0.66 }); d.crownSlot.add(makeCrown(0.7)); return d; });
  const leaf = box(0.5, 0.05, 0.2, lacquer(0xe9d39a), 0, 1.0, 0.62);
  kids[2].squash.add(leaf);
  const soul = makeGlow(0xfff3d0, 2.6);
  const arrows = Array.from({ length: 12 }, () => { const a = makeArrow(); a.scale.setScalar(1.7); return a; });
  const sparks = Array.from({ length: 4 }, () => makeGlow(0xfff3c0, 1.5));
  const actors = [bh, bhS, amba, ambaS, ambaT, ghost, ambaG, shalva, rama, shiva, ...hermits, drupada, dqueen, shikh, ...kids];
  add(...actors, soul, ...arrows, ...sparks, cradle);
  const everything = [...actors.map((a) => a.root), soul, ...arrows, ...sparks, cradle.root];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const v1 = new THREE.Vector3();
  const grow = (d, k) => { d.root.visible = k > 0.02; d.root.scale.setScalar(d.scale * Math.max(0.02, k)); d.glow.material.opacity = 0.3 * k; };

  // ---- looks ----
  const KEY = [0.35, 0.6, 0.72]; // light the halls from the open side
  const FOREST = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, key: [0xa9bcff, 1.9], ground: 0x2f4a3a };
  const HALL = LOOKS.gold, COURT = mixLook(LOOKS.gold, LOOKS.day, 0.35), COLD = mixLook(LOOKS.gold, LOOKS.dusk, 0.6);
  const GLADE = { ...LOOKS.day, ground: 0x7fa85a };
  const sunAt = (L, dir, size) => ({ ...L, sun: [L.sun[0], L.sun[1], dir, size] });
  const FIELD = [sunAt({ ...LOOKS.day, ground: 0xb9a469 }, [0.13, 0.26, -0.96], 0.7), sunAt({ ...LOOKS.dusk, ground: 0xa07a50 }, [0.02, 0.1, -1], 1.0), sunAt({ ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x4a5068 }, [-0.12, 0.25, -0.96], 0.5), sunAt({ ...LOOKS.dawn, ground: 0xb9a469 }, [-0.03, 0.09, -1], 0.9)];
  const BANK = [{ ...LOOKS.day, ground: 0x8fa860 }, { ...mixLook(LOOKS.day, LOOKS.night, 0.5), ground: 0x5f7a58 }, { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a4a52 }, { ...LOOKS.dawn, ground: 0x9aa860 }];
  const EVENING = { ...LOOKS.dusk, ground: 0x7a6a50 };
  const wheel = (L, p) => { const q = (((p % 1) + 1) % 1) * L.length, i = Math.floor(q); return mixLook(L[i], L[(i + 1) % L.length], smooth(0.15, 0.85, q - i)); };

  // Two archers facing each other: the bow comes up and the string is drawn in a cycle.
  function draw(d, t, k) { const c = (t * 1.8 + k * 0.5) % 1, dr = c < 0.7 ? E.out2(c / 0.7) : 0; d.bow.visible = true; d.bow.userData.setDraw(dr); arms(d, 1.75, 0.1, 1.2 + 0.5 * dr, 0.3); }
  const P1 = [-2.7, 0.6], P2 = [2.7, -0.6]; // where they stand in the duel

  const shots = [
    // 0 the hook: Amba, alone by a fire at night; far behind her, in a shaft of light, Bhishma; and beside her the life to come
    { t: 0, z: 0, look: FOREST, cam: [[0.6, 2.3, 12.4], [0.3, 2.3, 10.2]], at: [[0, 2.85, 0], [0, 2.75, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        nfire.tick(t); nlight.intensity = 4.5 + 0.8 * Math.sin(t * 13); farLight.intensity = 9;
        show(ambaS, bhS);
        reset(ambaS); place(ambaS, -1.05, 0, 0.12); arms(ambaS, 0.1, 0.05, 0.55 * ramp(t, 1.4, 2.0, E.back), 0.1);
        reset(bhS); place(bhS, 0, -19.5, 0); bhS.bow.userData.setDraw(0); arms(bhS, 1.75, 0.1, 0.2, 0.1);
        reset(ghost); place(ghost, 1.05, -0.3, -0.12, 0.12 + 0.05 * Math.sin(t * 1.6)); ghost.bow.userData.setDraw(0); arms(ghost, 1.75, 0.1, 0.2, 0.1);
        grow(ghost, ramp(t, 3.5, 4.4, E.out2));
      } },
    // 1 Bhishma let Amba go to Shalva, the king she had chosen
    { t: B[1][0] - 0.4, z: 1, look: HALL, keyDir: KEY, cam: [[0.3, 2.6, 5.4], [0.2, 2.5, 4.2]], at: [[0.15, 3.5, -8], [0.15, 3.45, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[1][0] - 0.4, go = ramp(t, at(1, 0.3), B[1][1] + 0.7, E.io);
        hlight.intensity = 2.5; hBanners.forEach((b, k) => b.wave(t, k));
        show(bh, amba);
        reset(bh); place(bh, 1.0, -11.2, -0.25); bh.bow.visible = false; arms(bh, 0.15, 0.05, 1.35 * ramp(t, t0 + 0.5, t0 + 1.2, E.back), 0.45); gaze(bh, -0.9, 1.6, -6, 1);
        reset(amba); place(amba, -0.9, lerp(-7.6, -4.4, go), go > 0.02 ? 0 : 0.45); amba.garland.visible = true; arms(amba, 0.9, -0.15);
        if (go > 0.02) stride(amba, t * 8, Math.sin(Math.PI * go), 0.06); else bow(amba, 0.25 * ramp(t, t0 + 0.6, t0 + 1.3));
      } },
    // 2 Shalva turned her away
    { t: B[2][0] - 0.4, z: 2, look: COURT, keyDir: KEY, cam: [[0.2, 2.6, 4.2], [0.1, 2.5, 3.0]], at: [[0, 3.3, -8], [0, 3.25, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const no = ramp(t, B[2][0] + 0.2, at(2, 0.3), E.back), away = ramp(t, at(2, 0.24), at(2, 0.5), E.io);
        sBanners.forEach((b, k) => b.wave(t, k));
        show(shalva, amba);
        reset(shalva); place(shalva, 1.05, -8.5, lerp(-0.95, 1.2, away)); arms(shalva, 0.15, 0.05, 1.5 * no * (1 - away), 0.2); shalva.head.rotation.y = -0.5 * away;
        reset(amba); place(amba, -1.05, -7.6, 0.9); amba.garland.visible = true; arms(amba, 0.9 + 0.5 * (1 - away), -0.15); amba.garland.position.y = 1.02 + 0.22 * (1 - away); gaze(amba, 1.05, 2.4, -8.5, 1);
      } },
    // 3 you were taken to be another man's bride: he walks away; the garland comes down
    { t: at(2, 0.41), z: 2, look: COLD, keyDir: KEY, cam: [[-1.0, 2.2, 0.4], [-0.9, 2.2, -0.6]], at: [[-0.55, 2.65, -7.6], [-0.55, 2.6, -7.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(2, 0.41), drop = ramp(t, at(2, 0.55), at(2, 0.85), E.io), off = ramp(t, t0, B[2][1] + 0.8, E.out2);
        sBanners.forEach((b, k) => b.wave(t, k));
        show(shalva, amba);
        reset(shalva); place(shalva, lerp(1.2, 1.5, off), lerp(-9.4, -12.4, off), Math.PI - 0.2); stride(shalva, t * 6, 1 - off, 0.05);
        reset(amba); place(amba, -0.65, -7.6, 0.25); amba.garland.visible = true; arms(amba, 0.9 - 0.7 * drop, -0.15); amba.garland.position.y = 1.02 - 0.25 * drop; amba.garland.rotation.x = Math.PI / 2 - 0.45 - 0.5 * drop;
        amba.head.rotation.x = 0.3 * drop; bow(amba, 0.08 * drop);
      } },
    // 4 she would not go back
    { t: B[3][0] - 0.4, z: 3, look: mixLook(GLADE, LOOKS.dusk, 0.6), cam: [[0.8, 2.0, 16.6], [0.5, 2.0, 15.2]], at: [[0, 2.6, 8], [0, 2.55, 8]], fov: 36, ease: E.out2,
      act: (t) => {
        const turn = win(t, B[3][0] + 0.1, at(3, 0.3), 0.3);
        show(ambaS); reset(ambaS); place(ambaS, 0, 8, 0.1); arms(ambaS, 0.1, 0.05);
        ambaS.head.rotation.y = 0.95 * turn + 0.22 * Math.sin(t * 9) * ramp(t, at(3, 0.2), at(3, 0.3)) * (1 - ramp(t, at(3, 0.42), at(3, 0.5)));
        hfire.tick(t);
      } },
    // 5 she blamed Bhishma, and went to the forest
    { t: at(3, 0.36), z: 3, look: GLADE, cam: [[1.6, 5.8, 14.5], [1.2, 5.1, 12.5]], at: [[-0.3, 1.3, -1], [-0.3, 1.3, -1]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(3, 0.36), u = ramp(t, t0, B[3][1] + 0.8, E.out2);
        hfire.tick(t);
        show(ambaS, ...hermits);
        reset(ambaS); place(ambaS, lerp(-1.4, -0.4, u), lerp(7.5, 0.2, u), Math.PI); stride(ambaS, t * 8, 1 - u * u, 0.1);
        hermits.forEach((h, k) => { reset(h); place(h, k ? 1.9 : -2.2, k ? -2.2 : -3.4, 0); face(h, -0.4, 1); gaze(h, ambaS.root.position.x, 1.8, ambaS.root.position.z, 1); pray(h, 0.6 * u); });
      } },
    // 6 the warrior sage Parashurama took her side
    { t: B[4][0] - 0.4, z: 3, look: GLADE, cam: [[-0.6, 2.6, 12.6], [-0.4, 2.6, 11]], at: [[0.1, 3.5, 0], [0.1, 3.45, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const bless = ramp(t, B[4][0] + 0.9, B[4][0] + 1.6, E.back);
        hfire.tick(t);
        show(rama, ambaS);
        reset(rama); place(rama, 1.15, -0.6, -0.3); rama.bow.visible = false; rama.axe.visible = true; arms(rama, 1.5 * bless, 0.15, 0.35, 0.3); gaze(rama, -1.1, 1.8, 0.3, 1);
        reset(ambaS); place(ambaS, -1.1, 0.3, 0.75); pray(ambaS, 1); bow(ambaS, 0.3 * (1 - 0.6 * bless)); gaze(ambaS, 1.15, 3.2, -0.6, bless);
      } },
    // 7 Bhishma, take her back
    { t: at(4, 0.6), z: 4, look: FIELD[0], cam: [[-0.2, 3.2, 14.4], [0, 3.1, 13]], at: [[0.3, 3.8, -5], [0.3, 3.75, -5]], fov: 36, ease: E.out2,
      act: (t) => {
        const pt = ramp(t, at(4, 0.62), at(4, 0.74), E.back);
        kBanners.forEach((b, k) => b.wave(t, k));
        show(rama, bh, ambaS);
        reset(rama); place(rama, -1.0, 3.2, Math.PI + 0.2); rama.bow.visible = false; rama.axe.visible = false; arms(rama, 1.55 * pt, 0.35, 0.15, 0.05);
        reset(bh); place(bh, 0.9, -5, -0.2); bh.bow.visible = false; pray(bh, 1); gaze(bh, -1.25, 3.4, 3.2, 1);
        reset(ambaS); place(ambaS, -1.9, -3.4, 0.7); arms(ambaS, 0.1, 0.05); gaze(ambaS, 0.9, 3, -5, 1);
      } },
    // 8 Bhishma refused
    { t: B[5][0] - 0.4, z: 4, look: FIELD[0], cam: [[1.4, 3.1, 3.6], [1.2, 3.1, 2.6]], at: [[0.8, 3.95, -5], [0.8, 3.9, -5]], fov: 36, ease: E.out2,
      act: (t) => {
        const no = ramp(t, B[5][0], B[5][0] + 0.45, E.back);
        kBanners.forEach((b, k) => b.wave(t, k));
        show(bhS); reset(bhS); place(bhS, 0.8, -5, 0); bhS.bow.visible = false; arms(bhS, 0.1, 0.05, 1.5 * no, 0.2);
        bhS.head.rotation.y = 0.32 * Math.sin((t - B[5][0]) * 7) * (1 - ramp(t, at(5, 0.18), at(5, 0.26)));
      } },
    // 9 they fought for twenty-three days: the sun and the moon wheel over the two archers
    { t: at(5, 0.25), z: 4, look: FIELD[0], cam: [[0.6, 2.4, 24], [0.4, 2.5, 22]], at: [[0, 5.3, 0], [0, 5.2, 0]], fov: 36, ease: E.out2,
      lookAt: (t) => wheel(FIELD, (t - at(5, 0.25)) * 1.1),
      act: (t) => {
        kBanners.forEach((b, k) => b.wave(t, k));
        show(rama, bhS);
        reset(rama); place(rama, P1[0], P1[1], 0); face(rama, P2[0], P2[1]); rama.axe.visible = false; draw(rama, t, 0);
        reset(bhS); place(bhS, P2[0], P2[1], 0); face(bhS, P1[0], P1[1]); draw(bhS, t, 1);
        arrows.forEach((a, i) => {
          const dir = i % 2, u = (t * 1.3 + hash(i, 5)) % 1, w = dir ? 1 - u : u, lift = 2.2 + 1.6 * hash(i, 1);
          a.visible = u < 0.48;
          const pos = (q, out) => out.set(lerp(P1[0] + 0.9, P2[0] - 0.9, q), 3.1 + lift * Math.sin(Math.PI * q), lerp(P1[1], P2[1], q) + (hash(i, 2) - 0.5) * 1.2);
          pos(w, a.position); a.lookAt(pos(w + (dir ? -0.03 : 0.03), v1));
        });
        sparks.forEach((s, i) => { const c = (t * 3 + i * 0.25) % 1; s.visible = true; s.position.set((hash(i, 2) - 0.5) * 1.6, 5.2 + hash(i, 3) * 1.4, (hash(i, 4) - 0.5) * 1.2); s.material.opacity = 0.75 * (1 - c) * (c < 0.5 ? 1 : 0.4); s.scale.setScalar(0.8 + 1.4 * c); });
      } },
    // 10 and Parashurama could not defeat him: light comes down between them, and the bows are lowered
    { t: at(5, 0.6), z: 4, look: { ...LOOKS.dawn, ground: 0xb9a469 }, cam: [[0.6, 2.7, 15.4], [0.4, 2.7, 13.8]], at: [[0, 3.75, -0.3], [0, 3.7, -0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.6), low = ramp(t, t0 + 0.3, t0 + 1.3, E.io);
        kBanners.forEach((b, k) => b.wave(t, k));
        show(rama, bh);
        reset(rama); place(rama, -1.6, 0, Math.PI / 2 - 0.35); rama.axe.visible = false; rama.bow.visible = true; rama.bow.userData.setDraw(0); arms(rama, 1.75 * (1 - low) + 0.3 * low, 0.1, 0.2, 0.1); rama.head.rotation.x = 0.26 * low; bow(rama, 0.1 * low);
        reset(bh); place(bh, 1.6, -0.6, -Math.PI / 2 + 0.35); bh.bow.visible = true; bh.bow.userData.setDraw(0); arms(bh, 1.75 * (1 - low) + 0.3 * low, 0.1, 0.2, 0.1); gaze(bh, 0, 9, -0.3, 0.6 * low);
        pillars.forEach((g, k) => { g.visible = true; g.scale.set(1, 1, 1); g.position.y = lerp(46, 15, ramp(t, t0 + k * 0.12, t0 + 0.8 + k * 0.12, E.out)); });
      } },
    // 11 Amba did twelve years of penance: sun, rain, night and dawn pass over her
    { t: B[6][0] - 0.4, z: 5, look: BANK[0], cam: [[2.8, 2.3, 9.6], [-1.6, 2.3, 9.9]], at: [[0, 2.7, 0], [0, 2.65, 0]], fov: 36, ease: E.lin,
      lookAt: (t) => wheel(BANK, (t - (B[6][0] - 0.4)) * 0.42),
      act: (t) => {
        const p = (((t - (B[6][0] - 0.4)) * 0.42) % 1) * 4;
        river.tick(t); rain.tick(t, win(p, 0.55, 1.75, 0.35));
        show(ambaT); reset(ambaT); place(ambaT, 0, 0.6, 0); pray(ambaT, 1); setEyes(ambaT, 0);
      } },
    // 12 then Shiva promised
    { t: at(6, 0.34), z: 5, look: BANK[3], cam: [[-1.4, 2.4, 12.6], [-1.0, 2.5, 11]], at: [[0.3, 4.0, -1.5], [0.3, 3.95, -1.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(6, 0.34), k = ramp(t, t0, t0 + 0.7, E.out2);
        river.tick(t);
        show(ambaT, shiva);
        reset(shiva); place(shiva, 0.9, -3.6, -0.2, 0.55 + 6 * (1 - k)); arms(shiva, 0.15, 0.05, 0.2, 0.12); shiva.glow.material.opacity = 0.22 + 0.25 * (1 - k); gaze(shiva, -1.2, 1.8, 1.2, 1);
        reset(ambaT); place(ambaT, -1.2, 1.2, 0.5); pray(ambaT, 1); setEyes(ambaT, ramp(t, t0 + 0.3, t0 + 0.7)); gaze(ambaT, 0.9, 4.5, -3.6, k);
      } },
    // 13 in another body, you will bring Bhishma down: the body to come rises beside her
    { t: at(6, 0.57), z: 5, look: BANK[3], cam: [[0.6, 2.3, 12.6], [0.3, 2.3, 10.6]], at: [[0, 3.3, 0], [0, 3.2, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(6, 0.57), up = ramp(t, t0, t0 + 0.6, E.back);
        river.tick(t);
        show(ambaT, shiva);
        reset(shiva); place(shiva, 0, -4.2, 0, 0.3); arms(shiva, 1.6 * up, 0.25, 0.2, 0.12); shiva.glow.material.opacity = 0.22;
        reset(ambaT); place(ambaT, -1.1, 0.6, 0.15); pray(ambaT, 1); gaze(ambaT, 1.1, 2.2, 0.3, ramp(t, at(6, 0.7), at(6, 0.8)));
        reset(ghost); place(ghost, 1.1, 0.3, -0.15, 0.1 + 0.05 * Math.sin(t * 1.6)); ghost.bow.userData.setDraw(0); arms(ghost, 1.75, 0.1, 0.2, 0.1);
        grow(ghost, ramp(t, at(6, 0.62), at(6, 0.8), E.out2));
      } },
    // 14 by the river Yamuna she gave up that life: a light rises from the bank into the evening sky
    { t: B[7][0] - 0.4, z: 5, look: EVENING, cam: [[2.4, 2.6, 12], [2.0, 2.8, 11]], at: [[0, 2.9, -2], [0, 12.5, -16]], fov: 36, ease: E.io,
      lookAt: (t) => mixLook(EVENING, { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x3a4a52 }, ramp(t, B[7][0] + 0.6, B[7][1] + 1.0)),
      act: (t) => {
        const t0 = B[7][0] - 0.4, up = ramp(t, B[7][0] + 0.5, B[7][1] + 1.2, E.io);
        river.tick(t);
        show(ambaT); reset(ambaT); place(ambaT, 0, -1.2, Math.PI - 0.3); pray(ambaT, 1); setEyes(ambaT, 0);
        soul.visible = up > 0.01; soul.position.set(0.1 * Math.sin(t * 2), lerp(1.6, 15, up), lerp(-1.2, -14, up)); soul.material.opacity = 0.9 * ramp(t, B[7][0] + 0.5, B[7][0] + 1.0);
      } },
    // 15 she was born again: the light comes down into a cradle in Drupada's palace
    { t: B[8][0] - 0.4, z: 6, look: HALL, keyDir: KEY, cam: [[0.3, 2.6, 4.6], [0.2, 2.5, 3.6]], at: [[0, 3.3, -8], [0, 3.2, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[8][0] - 0.4, down = ramp(t, t0, t0 + 0.9, E.out2);
        dlight.intensity = 2.6; dBanners.forEach((b, k) => b.wave(t, k));
        show(drupada, dqueen, cradle);
        cradle.root.position.set(0, 0, -7.4); cradle.root.scale.setScalar(1.3); cradle.rock.rotation.z = 0.06 * Math.sin(t * 2.4);
        reset(drupada); place(drupada, 1.25, -8.7, -0.6); arms(drupada, 0.4, 0.3); gaze(drupada, 0, 1.4, -7.4, 1);
        reset(dqueen); place(dqueen, -1.2, -8.3, 0.6); pray(dqueen, 0.7); gaze(dqueen, 0, 1.4, -7.4, 1);
        soul.visible = true; soul.position.set(0, lerp(9, 1.9, down), -7.3); soul.material.opacity = 0.85 * (1 - 0.6 * ramp(t, t0 + 0.9, t0 + 1.3)); soul.scale.setScalar(2.6);
      } },
    // 16 Shikhandi, King Drupada's child: the same colours, grown, a bow in hand, and the life before standing behind
    { t: at(8, 0.18), z: 6, look: HALL, keyDir: KEY, cam: [[0.9, 2.4, 2.4], [0.5, 2.4, 0.4]], at: [[0, 3.25, -8], [0, 3.15, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        dlight.intensity = 2.6; dBanners.forEach((b, k) => b.wave(t, k));
        show(shikh, drupada);
        reset(shikh); place(shikh, 0, -8, 0.08); shikh.bow.userData.setDraw(0); arms(shikh, 1.75, 0.1, 0.25, 0.1);
        reset(drupada); place(drupada, 1.5, -12.6, -0.3, 0.9); arms(drupada, 0.15, 0.05);
        reset(ambaG); place(ambaG, -0.75, -9.3, 0.2, 0.25 + 0.05 * Math.sin(t * 1.6)); pray(ambaG, 0.5); grow(ambaG, 0.9 * ramp(t, at(8, 0.3), at(8, 0.5), E.out2));
      } },
    // 17 and Bhishma knew it: he lowers his bow; far behind him, in the light, stands Shikhandi
    { t: at(8, 0.7), z: 1, look: COLD, keyDir: KEY, cam: [[0.5, 3.0, 4.4], [0.3, 3.0, 3.2]], at: [[-0.15, 3.75, -6], [-0.15, 3.7, -6]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.7), low = ramp(t, t0 + 0.2, t0 + 1.4, E.io);
        hlight.intensity = 1.6; hBanners.forEach((b, k) => b.wave(t, k));
        show(bh, shikh);
        reset(bh); place(bh, -0.75, -6, 0.15); bh.bow.visible = true; bh.bow.userData.setDraw(0); arms(bh, 1.75 * (1 - low) + 0.25 * low, 0.1, 0.15, 0.05); bh.head.rotation.x = 0.2 * low; setEyes(bh, 1 - 0.85 * ramp(t, t0 + 1.2, t0 + 1.8));
        reset(shikh); place(shikh, 0.6, -13.2, -0.05, 0.9); shikh.bow.userData.setDraw(0); arms(shikh, 1.75, 0.1, 0.25, 0.1);
      } },
    // 18 tomorrow: three small princes: one with his eyes shut, one pale, one with a leaf of writing
    { t: B[9][0] - 0.45, z: 1, look: HALL, keyDir: KEY, cam: [[0.4, 1.9, 2.4], [0.25, 1.9, 1.2]], at: [[0, 2.5, -7], [0, 2.45, -7]], fov: 36, ease: E.out2,
      act: (t) => {
        hlight.intensity = 2.5; hBanners.forEach((b, k) => b.wave(t, k));
        const KP = [[-1.15, -6.4], [0, -7.2], [1.15, -6.4]];
        kids.forEach((d, k) => {
          const hop = ramp(t, B[9][0] + 0.3 + k * 0.45, B[9][0] + 0.75 + k * 0.45, E.back);
          show(d); reset(d); place(d, KP[k][0], KP[k][1], (1 - k) * 0.2, 0.25 * Math.sin(Math.PI * clamp(hop)));
          if (k === 0) { setEyes(d, 0); arms(d, 0.7, 0.2); } else if (k === 1) { arms(d, 0.15, 0.05); } else { arms(d, 0.9, -0.15); gaze(d, d.root.position.x, 0.6, d.root.position.z + 1, 0.8); }
        });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    nlight.intensity = 0; farLight.intensity = 0; hlight.intensity = 0; dlight.intensity = 0; rain.tick(t, 0);
    pillars.forEach((g) => (g.visible = false));
    for (const d of [bh, bhS, rama, ghost, shikh]) { d.bow.visible = true; d.bow.userData.setDraw(0); }
    rama.axe.visible = true;
    for (const d of [amba, ambaS]) { d.garland.visible = false; d.garland.position.y = 1.02; d.garland.rotation.x = Math.PI / 2 - 0.45; }
    for (const d of [ambaT, bh, kids[0]]) setEyes(d, 1);
    for (const d of [ghost, ambaG]) d.root.scale.setScalar(d.scale);
    soul.scale.setScalar(2.6); cradle.root.scale.setScalar(1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
