// Day 6, Ramayana: the loophole in Ravana's boon (Valmiki Ramayana, Bala Kanda, sargas 15 and 16).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, smooth, E, ramp, win, hash, lacquer, paint, metal, turned, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeWarrior, makeMonkey, addHeads } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeFire, makeLamp, makeLotus, makeCloud, makeGaruda, makeMoon, makeBanner, makeKunda, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day006-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zL = st.zone(); // 0 Lanka: the throne hall
  const zP = st.zone(); // 1 the mountain of his penance
  const zW = st.zone(); // 2 the world of the gods: a floor of cloud
  const zY = st.zone(); // 3 Dasharatha's sacrificial ground
  const zF = st.zone(); // 4 tomorrow: a forest
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const shaftM = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.14, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const shaft = (x, z, w = 3.4) => { const g = new THREE.Group(); for (const r of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 30), shaftM); m.rotation.y = r; g.add(m); } g.position.set(x, 15, z); return g; };

  // ---- Lanka ----
  const dark = paint(0x2a1c26), gold = metal(C.gold, 0.4);
  zL.add(box(30, 16, 0.6, paint(0x1a1018), 0, 8, -6), box(5.6, 0.4, 4, dark, 0, 0.2, -1), box(4.4, 0.4, 3, dark, 0, 0.6, -1.3), box(3.0, 5.2, 0.4, gold, 0, 3.4, -2.9), box(2.5, 4.6, 0.1, lacquer(C.maroon), 0, 3.4, -2.66));
  for (const sx of [-1, 1]) for (const z of [-3.5, 2.5]) zL.add(turned([[0.7, 0], [0.74, 0.2], [0.5, 0.5], [0.44, 9], [0.62, 9.3], [0, 9.3]], dark, 16).translateX(sx * 4.6).translateZ(z));
  const lglow = makeGlow(0xff3a1a, 16);
  lglow.position.set(0, 4.6, -5.2);
  const llight = new THREE.PointLight(0xff6a3a, 0, 30, 1.5);
  llight.position.set(0, 4.5, 5);
  const manGlow = makeGlow(0xfff0c0, 4.5);
  zL.add(lglow, llight, manGlow);

  // ---- the mountain: a ledge of rock, four fires, peaks behind ----
  const ledge = ball(1, paint(0x6a6a78), 0, -0.2, 0);
  ledge.scale.set(4.2, 0.6, 3.2);
  zP.add(ledge);
  for (const [x, z, r, hex] of [[-10, -24, 11, 0x7a8098], [9, -28, 14, 0x6a7088], [-1, -38, 18, 0x5a6078], [20, -22, 9, 0x7a8098], [-21, -26, 12, 0x6a7088]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r * 0.9, r * 1.5, 7), paint(hex)); m.position.set(x, r * 0.55, z); const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, r * 0.5, 7), paint(0xf4f6ff)); cap.position.set(x, r * 1.06, z); zP.add(m, cap); }
  const pfires = [[-2.9, 1.6], [2.9, 1.6], [-2.7, -1.9], [2.7, -1.9]].map(([x, z]) => { const f = makeFire(1.0); f.root.position.set(x, 0.1, z); zP.add(f.root); return f; });
  const plight = new THREE.PointLight(0xff9a50, 0, 16, 1.5);
  plight.position.set(0, 2.2, 3.4);
  zP.add(plight);

  // ---- the world of the gods ----
  for (const [x, y, z, s] of [[-6.2, 0.2, -7, 2.8], [6.4, 0.3, -9, 3], [-4.8, 0.1, -14, 3.4], [5.4, 0.2, -15, 3.6], [-7.4, 0.4, -1, 2.4], [7.4, 0.3, -2, 2.6], [0, 0.2, -18, 4.2], [-8.5, 0.1, 5, 2.2], [8.6, 0.1, 5.5, 2.3]]) { const c = makeCloud(s); c.position.set(x, y, z); zW.add(c); }
  const lotus = makeLotus(1.9, 0xf7a8c4);
  const halo = makeGlow(0xfff0b8, 9);
  const sun = makeMoon(1.5, 0xffd060);
  const hide = makeCloud(2.6);
  const globe = new THREE.Group();
  globe.add(ball(0.5, lacquer(0x2f7fb8)), ball(0.3, lacquer(0x3fa858), 0.18, 0.14, 0.3), ball(0.24, lacquer(0x3fa858), -0.24, -0.1, 0.32), ball(0.2, lacquer(0x3fa858), 0.05, -0.3, 0.3));
  zW.add(lotus, halo, sun.root, hide, globe);

  // ---- Dasharatha's rite ----
  const KY = 0.98;
  zY.add(makeKunda(1.3));
  const fire = makeFire(1.9);
  fire.root.position.y = KY;
  const flight = new THREE.PointLight(0xffa050, 0, 40, 1.5);
  flight.position.set(0, 3.2, 3.2);
  const beam = shaft(0.6, 0.8, 2.6);
  zY.add(fire.root, flight, beam);
  const banners = [[-4.8, 3.4, C.vermilion], [4.8, 3.4, C.turmeric], [-5.4, -4.6, C.turmeric], [5.4, -4.6, C.vermilion]].map(([x, z, hex]) => { const b = makeBanner(hex, 5.6); b.root.position.set(x, 0, z); if (x > 0) b.root.rotation.y = Math.PI; zY.add(b.root); return b; });
  for (const [x, z, h] of [[-13, -34, 10], [12, -36, 11], [-5, -44, 12], [6, -46, 12.5]]) { const tr = makeTree(h, 0x1f5a3c); tr.position.set(x, 0, z); zY.add(tr); }

  // ---- a forest ----
  for (const [x, z, h] of [[-9.5, -12, 10], [9.8, -13, 11], [-13.5, -4, 9], [13.5, -3, 9], [-16, -22, 13], [16, -24, 13]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zF.add(tr); }

  // ---- the cast ----
  const RSK = 0x8a6f58;
  const ravana = makeDoll({ skin: RSK, lower: 0x241a2e, upper: C.maroon, hem: C.gold, sashAcross: C.gold, hair: 0x14101a, beard: 0x14101a, stern: true, tilak: "line", scale: 1.25 });
  ravana.crownSlot.add(makeCrown(0.9));
  addHeads(ravana, { skin: RSK, hair: 0x14101a });
  const BSK = 0xf0b89a;
  const brahma = makeDoll({ skin: BSK, lower: 0xfff6e6, upper: C.vermilion, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.35 });
  brahma.crownSlot.add(makeCrown(1));
  addHeads(brahma, { skin: BSK, hair: 0xf1ede4, stern: false }).forEach((h, k) => (h.visible = k === 0 || k === 4));
  const god = (o) => { const d = makeDoll({ hem: C.gold, tilak: "line", scale: 1.15, ...o }); d.crownSlot.add(makeCrown(1)); return d; };
  const indra = god({ skin: C.skin, lower: 0xfff6e6, upper: C.turmeric, sashAcross: C.vermilion });
  const agni = god({ skin: 0xf0a070, lower: C.vermilion, upper: 0xff8a3c, sashAcross: C.gold });
  const vayu = god({ skin: C.skin, lower: 0x2f6fb8, upper: 0xdfe6ee, sashAcross: C.gold });
  const gods = [indra, agni, vayu];
  // the four kinds the boon names, as small figures in a row
  const kinds = [god({ skin: C.skin, lower: C.turmeric, upper: 0xfff6e6, sashAcross: C.vermilion, scale: 0.85 }),
    makeDoll({ skin: 0xf6d2a8, lower: 0x6fb8e8, upper: 0xfff6e6, hem: C.gold, sashAcross: 0xf7a8c4, hair: 0x6a4424, tilak: "line", scale: 0.85 }),
    makeDoll({ skin: 0xd9b06a, lower: C.leaf, upper: 0xe0a52e, hem: C.gold, band: C.gold, hair: 0x2a1a12, beard: 0x2a1a12, scale: 0.85 }),
    makeDoll({ skin: 0x3f6f73, lower: 0x2a1c26, hem: 0x8a3fb0, band: C.maroon, hair: 0x14101a, stern: true, scale: 0.85 })];
  for (const sx of [-1, 1]) { const w = ball(1, lacquer(0xfff6e6), sx * 0.5, 1.5, -0.4); w.scale.set(0.34, 0.5, 0.08); w.rotation.z = -sx * 0.5; kinds[1].squash.add(w); const h = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 10), lacquer(0xf4e7d3)); h.position.set(sx * 0.3, 0.42, 0.02); h.rotation.z = -sx * 0.5; kinds[3].head.add(h); }
  kinds[2].squash.scale.set(1.18, 0.94, 1.18);
  const vishnu = makeDoll({ skin: 0x3f7fd0, lower: C.turmeric, hem: C.gold, sashAcross: C.turmeric, tilak: "line", scale: 1.4 });
  vishnu.crownSlot.add(makeCrown(1.1));
  const chakra = new THREE.Group();
  chakra.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 24), metal(C.gold, 0.3)), makeGlow(0xfff0a0, 1.3));
  chakra.position.set(0, -0.98, 0);
  vishnu.armR.add(chakra);
  const garuda = makeGaruda();
  const folk = [{ skin: 0xc98a58, lower: 0x9a5a3c, hem: 0xd9c9a0, band: 0xd9c9a0, scale: 0.7 }, { skin: 0xd9a070, female: true, lower: 0x6b7a3a, upper: 0xd9a066, hem: 0xd9c9a0, band: 0xd9c9a0, tilak: "dot", scale: 0.68 }].map((o) => makeDoll(o));
  const giveBow = (d, r) => { d.bow = makeBow(r); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); };
  const shade = makeDoll({ skin: 0x100c12, lower: 0x100c12, upper: 0x100c12, hem: 0x100c12, band: 0x100c12, hair: 0x100c12, scale: 0.95 });
  giveBow(shade, 1.1);
  const man = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: C.turmeric, band: C.turmeric, sashAcross: C.turmeric, tilak: "line", scale: 0.4 });
  giveBow(man, 1.0);
  man.glow = makeGlow(0xfff0b0, 5);
  man.glow.position.y = 1.5;
  man.root.add(man.glow);
  const dash = makeDoll({ skin: C.skin, lower: C.maroon, upper: 0xf3e6c8, hem: C.gold, sashAcross: C.gold, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.25 });
  dash.crownSlot.add(makeCrown(1));
  const rishya = makeDoll({ skin: C.skin, lower: 0xb9814f, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, bun: true, tilak: "line", scale: 1.05 });
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.4, 10), lacquer(C.ivory));
  horn.position.set(0, 0.5, 0.22); horn.rotation.x = 0.6;
  rishya.head.add(horn);
  const monkeys = [[C.turmeric, C.vermilion], [C.vermilion, C.gold], [0x2f6fb8, C.gold]].map(([lw, hm], k) => { const d = makeMonkey({ lower: lw, hem: hm, band: hm, fur: [0x9a6a3c, 0xb07a44, 0x8a5a34][k], scale: 1.0 }); d.crownSlot.add(makeCrown(0.7)); return d; });
  const flash = makeGlow(0xfff3c0, 9);
  const actors = [ravana, brahma, ...gods, ...kinds, vishnu, ...folk, shade, man, dash, rishya, ...monkeys];
  add(...actors, garuda, flash);
  const everything = [...actors.map((a) => a.root), garuda.root, flash];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const LANKA = { top: 0x100818, mid: 0x3a1020, bot: 0x1a0810, fog: [0x2a0c14, 24, 140], key: [0xff8a60, 1.7], hemi: [0xa0506a, 0x1a0a10, 0.7], sun: [0xff5a3a, 0, [0.3, 0.6, 0.6], 1], stars: 0, ground: 0x2a1820 };
  const sunAt = (L, dir, size) => ({ ...L, sun: [L.sun[0], L.sun[1], dir, size] });
  const PEAK = [sunAt({ ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x5a6078 }, [-0.1, 0.3, -0.95], 0.5), sunAt({ ...LOOKS.dawn, ground: 0x9aa0b0 }, [0.0, 0.1, -1], 0.9), sunAt({ ...LOOKS.day, ground: 0xb0b8c8 }, [0.1, 0.3, -0.95], 0.7), sunAt({ ...LOOKS.dusk, ground: 0x8a7a88 }, [0.02, 0.09, -1], 1.0)];
  const wheel = (L, p) => { const q = (((p % 1) + 1) % 1) * L.length, i = Math.floor(q); return mixLook(L[i], L[(i + 1) % L.length], smooth(0.15, 0.85, q - i)); };
  const HEAVEN = LOOKS.heaven, DREAD = mixLook(LOOKS.heaven, LOOKS.dusk, 0.55), DIM = mixLook(LOOKS.heaven, LOOKS.night, 0.6);
  const RITE = { top: 0x2a2466, mid: 0x9a5470, bot: 0xd9703f, fog: [0x8a5058, 40, 260], key: [0xffb880, 2.0], hemi: [0xffc9a0, 0x4a2a36, 0.8], sun: [0xff8a3c, 0.9, [-0.3, 0.12, -0.94], 1.0], stars: 0.6, ground: 0xb07a4c };
  const GLADE = { ...LOOKS.day, ground: 0x7fa85a };

  // Ravana on his throne. k: how hard he laughs.
  function enthroned(t, k = 1) {
    const lap = Math.sin(t * 9);
    llight.intensity = 30; lglow.material.opacity = 0.42 + 0.08 * Math.sin(t * 2);
    show(ravana); reset(ravana); place(ravana, 0, -1.3, 0, 0.8); arms(ravana, 0.5, 0.75); ravana.tilt.rotation.x = (-0.08 + 0.03 * lap) * k; ravana.head.rotation.x = (-0.12 + 0.05 * lap) * k;
  }
  // Brahma on his lotus at (x, z), floating at height y.
  function seated(t, x, z, y = 0.3) {
    lotus.visible = true; lotus.position.set(x, y, z); halo.visible = true; halo.position.set(x, y + 3.2, z - 1.2); halo.material.opacity = 0.34;
    show(brahma); reset(brahma); place(brahma, x, z, 0, y + 0.25); arms(brahma, 0.15, 0.05);
  }
  const GV = [[-1.45, -0.4], [1.45, -1.2], [-1.3, -3.0]];
  const before = (tx, tz) => gods.forEach((g, k) => { show(g); reset(g); place(g, GV[k][0], GV[k][1]); face(g, tx, tz); pray(g, 1); });

  const shots = [
    // 0 the hook: a ten-headed king laughs on his throne; before him the small dark shape of a man with a bow
    { t: 0, z: 0, look: LANKA, cam: [[0.7, 2.2, 17.8], [0.4, 2.3, 15.4]], at: [[0, 4.6, 0], [0, 4.5, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const lit = ramp(t, at(0, 0.78), at(0, 0.9));
        enthroned(t, 1 - 0.7 * lit); gaze(ravana, -1.5, 1.5, 5, 0.6 * lit);
        show(shade); reset(shade); place(shade, -1.5, lerp(6.6, 5.2, ramp(t, 0, 5.5, E.out2)), Math.PI - 0.2); arms(shade, 0.9 + 0.5 * lit, 0.1, 0.1, 0.05);
        manGlow.visible = lit > 0.02; manGlow.position.set(-1.5, 1.6, shade.root.position.z - 0.8); manGlow.material.opacity = 0.55 * lit;
      } },
    // 1 Ravana, lord of the rakshasas, did fierce penance: sun and moon pass over him among four fires
    { t: B[1][0] - 0.4, z: 1, look: PEAK[0], cam: [[0.8, 2.6, 18.4], [0.5, 2.7, 16.4]], at: [[0, 4.4, 0], [0, 4.3, 0]], fov: 36, ease: E.out2,
      lookAt: (t) => wheel(PEAK, (t - (B[1][0] - 0.4)) * 0.4),
      act: (t) => {
        pfires.forEach((f, k) => f.tick(t, k)); plight.intensity = 5 + 0.8 * Math.sin(t * 13);
        show(ravana); reset(ravana); place(ravana, 0, 0, 0, 0.35); pray(ravana, 1); setEyes(ravana, 0);
      } },
    // 2 and Brahma granted him a boon
    { t: at(1, 0.66), z: [1, 2], look: PEAK[1], cam: [[0.8, 3.2, 11.6], [0.6, 3.2, 10.2]], at: [[0, 5.7, -8], [0, 5.6, -8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(1, 0.66), down = ramp(t, t0, t0 + 1.0, E.out2);
        pfires.forEach((f, k) => f.tick(t, k)); plight.intensity = 5;
        hide.visible = false; sun.root.visible = false; globe.visible = false;
        seated(t, 0, -8, lerp(9, 2.2, down)); arms(brahma, 0.15, 0.05, 1.5 * ramp(t, t0 + 1.0, t0 + 1.6, E.back), 0.2);
        show(ravana); reset(ravana); place(ravana, 0, 0, Math.PI, 0.35); pray(ravana, 1); bow(ravana, 0.25 * down);
      } },
    // 3 no god may kill me, he said
    { t: B[2][0] - 0.4, z: 1, look: PEAK[1], cam: [[0.6, 2.8, 12.6], [0.4, 2.8, 11.2]], at: [[0, 4.2, 0], [0, 4.15, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const up = ramp(t, B[2][0], B[2][0] + 0.5, E.back);
        pfires.forEach((f, k) => f.tick(t, k)); plight.intensity = 5;
        show(ravana); reset(ravana); place(ravana, 0, 0, 0, 0.35); arms(ravana, 0.2, 0.1, 2.3 * up, 0.25); ravana.head.rotation.x = -0.1 * up;
      } },
    // 4 no gandharva, no yaksha, no rakshasa: the four kinds stand in a row, and each one lowers his head
    { t: at(2, 0.4), z: 2, look: HEAVEN, cam: [[0.5, 2.6, 15.6], [0.3, 2.5, 14.2]], at: [[0, 3.1, 0], [0, 3.05, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        lotus.visible = false; halo.visible = false; sun.root.visible = false; hide.visible = false; globe.visible = false;
        kinds.forEach((d, k) => {
          const b = k === 0 ? 1 : ramp(t, at(2, [0, 0.46, 0.67, 0.86][k]), at(2, [0, 0.56, 0.77, 0.96][k]), E.io);
          show(d); reset(d); place(d, [-1.8, -0.6, 0.6, 1.8][k], k % 2 ? -0.5 : 0.3, 0); bow(d, 0.45 * b); pray(d, b); d.root.position.y = 0.3 * Math.sin(Math.PI * clamp(b)) * (k ? 1 : 0);
        });
      } },
    // 5 humans he did not even mention: three small people look up at him, and he looks the other way
    { t: B[3][0] - 0.4, z: 0, look: LANKA, cam: [[-0.6, 2.4, 17.8], [-0.4, 2.4, 16]], at: [[0, 4.6, 0], [0, 4.5, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const away = ramp(t, B[3][0], B[3][0] + 0.7, E.io), flick = win(t, at(3, 0.66), B[3][1] + 0.5, 0.25);
        enthroned(t, 0.2); ravana.head.rotation.y = 0.75 * away; ravana.head.rotation.x = -0.18 * away; arms(ravana, 0.3, 0.3, 0.5 + 1.1 * flick, 0.5);
        manGlow.visible = false;
        [folk[0], folk[1], shade].forEach((d, k) => { show(d); reset(d); place(d, [-2.1, -0.5, 1.6][k], [3.2, 4.2, 3.4][k], Math.PI); if (k < 2) pray(d, 1); else arms(d, 0.9, 0.1, 0.1, 0.05); gaze(d, 0, 6, -1.3, 1); });
      } },
    // 6 with that boon he terrorised the three worlds: the gods run before him
    { t: B[4][0] - 0.4, z: 2, look: DREAD, cam: [[0.8, 3.0, 19], [0.5, 3.0, 17]], at: [[0, 4.4, 0], [0, 4.3, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[4][0] - 0.4;
        lotus.visible = false; halo.visible = false; sun.root.visible = false; hide.visible = false; globe.visible = false;
        show(ravana); reset(ravana); place(ravana, lerp(1.5, 0.5, ramp(t, t0, at(4, 0.6), E.lin)), -2.5, -0.3); stride(ravana, t * 5, 1, 0.08); arms(ravana, 2.3, 0.6);
        gods.forEach((g, k) => { const x = [0.9, -0.5, 0.2][k] - 0.8 * (t - t0), z = [3.6, 2.0, 5.4][k]; show(g); reset(g); place(g, x, z, -Math.PI / 2 - 0.2); stride(g, t * 11 + k * 2, 1, 0.2); gaze(g, 1.5, 3.5, -2.5, 0.9); });
      } },
    // 7 even the sun dared not burn him: he points, and the sun goes pale and sinks behind a cloud
    { t: at(4, 0.58), z: 2, look: DREAD, cam: [[0.3, 2.8, 17.4], [0.2, 2.8, 15.8]], at: [[0, 4.4, 0], [0, 4.3, 0]], fov: 36, ease: E.out2,
      lookAt: (t) => mixLook(DREAD, DIM, ramp(t, at(4, 0.7), B[4][1] + 0.6)),
      act: (t) => {
        const t0 = at(4, 0.58), set = ramp(t, at(4, 0.68), B[4][1] + 0.5, E.io);
        lotus.visible = false; halo.visible = false; globe.visible = false;
        show(ravana); reset(ravana); place(ravana, -0.6, 0, 0.5); arms(ravana, 0.3, 0.2, 1.9, 0.1); ravana.head.rotation.x = -0.14;
        sun.root.visible = true; sun.root.position.set(2.9, lerp(6.4, 1.2, set), -9); sun.root.scale.setScalar(lerp(1, 0.6, set)); sun.setPhase(1, 1); sun.halo.material.opacity = 0.4 * (1 - 0.8 * set);
        hide.visible = true; hide.position.set(3.0, 0.9, -8);
      } },
    // 8 the gods told Brahma: we cannot stop him
    { t: B[5][0] - 0.4, z: 2, look: HEAVEN, cam: [[0.5, 3.4, 10.5], [0.3, 3.2, 8.8]], at: [[0, 4.3, -6.5], [0, 4.25, -6.5]], fov: 36, ease: E.out2,
      act: (t) => {
        sun.root.visible = false; hide.visible = false; globe.visible = false;
        seated(t, 0, -6.5);
        before(0, -6.5);
        gods.forEach((g, k) => { bow(g, 0.3 * ramp(t, at(5, 0.5) + k * 0.12, at(5, 0.85) + k * 0.12)); });
        indra.head.rotation.y = 0.3 * Math.sin(t * 7) * win(t, at(5, 0.62), B[5][1] + 0.3, 0.2);
      } },
    // 9 Brahma answered: he never asked about men. A man can kill him.
    { t: B[6][0] - 0.4, z: 2, look: HEAVEN, cam: [[-1.9, 3.6, 4.4], [-1.3, 3.6, 3.0]], at: [[0.25, 4.3, -6.5], [0.25, 4.25, -6.5]], fov: 36, ease: E.out2,
      act: (t) => {
        const up = ramp(t, at(6, 0.33), at(6, 0.48), E.back), see = ramp(t, at(6, 0.5), at(6, 0.64), E.out2), big = ramp(t, at(6, 0.73), at(6, 0.85), E.back);
        sun.root.visible = false; hide.visible = false; globe.visible = false;
        seated(t, 0, -6.5); arms(brahma, 1.5 * up, 0.25 * up, 0.15, 0.05); brahma.head.rotation.z = 0.06 * up;
        man.root.visible = see > 0.03; reset(man); place(man, 1.05, -5.3, -0.3, 2.75 + 0.06 * Math.sin(t * 2.4)); man.root.scale.setScalar((0.4 + 0.22 * big) * Math.max(0.05, see)); man.bow.userData.setDraw(0); arms(man, 1.75, 0.1, 0.2, 0.1); man.glow.material.opacity = 0.3 + 0.25 * big;
      } },
    // 10 just then Vishnu arrived, on the great bird
    { t: B[7][0] - 0.4, z: 2, look: HEAVEN, cam: [[0.6, 4.6, 17], [0.4, 4.4, 15.4]], at: [[0, 4.7, 0], [0, 4.6, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[7][0] - 0.4, u = ramp(t, t0, at(7, 0.38), E.out2), y = lerp(1.7, 0.6, u), x = lerp(6.2, 0.2, u);
        lotus.visible = false; halo.visible = false; sun.root.visible = false; hide.visible = false; globe.visible = false;
        garuda.root.visible = true; garuda.root.position.set(x, y + 1.0, 0); garuda.root.scale.setScalar(1.25); garuda.root.rotation.set(0.12, -0.7 * (1 - u), 0.3 * (1 - u)); garuda.flap(0.15 + 0.4 * Math.sin(t * 6) * (1.25 - u));
        show(vishnu); reset(vishnu); place(vishnu, x, -0.1, -0.3 * (1 - u), y + 1.7); arms(vishnu, 0.2, 0.1, 2.5, 0.1);
      } },
    // 11 the gods asked him: be born on earth as a man
    { t: at(7, 0.4), z: 2, look: HEAVEN, cam: [[0.3, 2.8, 16.4], [0.2, 2.8, 15]], at: [[0, 4.3, 0], [0, 4.25, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const ask = ramp(t, at(7, 0.44), at(7, 0.6), E.back), rise = ramp(t, at(7, 0.62), at(7, 0.9), E.out2);
        lotus.visible = false; halo.visible = false; sun.root.visible = false; hide.visible = false;
        show(vishnu, indra);
        reset(vishnu); place(vishnu, 1.35, -0.3, -Math.PI / 2 + 0.45); arms(vishnu, 0.2, 0.1, 0.2, 0.1); gaze(vishnu, 0, 1.6, 0.4, rise);
        reset(indra); place(indra, -1.4, 0.3, Math.PI / 2 - 0.45); pray(indra, 1 - 0.6 * ask); arms(indra, 0.3 * ask, 0.1, 1.0 * ask, 0.3 * ask); bow(indra, 0.18); gaze(indra, 1.35, 3.4, -0.3, 1 - rise);
        globe.visible = rise > 0.02; globe.position.set(0, lerp(-0.6, 1.5, rise), 0.6); globe.scale.setScalar(1.3); globe.rotation.y = t * 0.6;
      } },
    // 12 Vishnu agreed, and chose his father
    { t: B[8][0] - 0.4, z: 2, look: HEAVEN, cam: [[1.0, 3.6, 9.6], [0.7, 3.6, 8.2]], at: [[0.2, 4.5, 0], [0.2, 4.45, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const yes = ramp(t, B[8][0], B[8][0] + 0.5, E.back), down = ramp(t, at(8, 0.2), at(8, 0.4));
        lotus.visible = false; halo.visible = false; sun.root.visible = false; hide.visible = false; globe.visible = false;
        show(vishnu); reset(vishnu); place(vishnu, 0.2, 0, 0.05); arms(vishnu, 0.2, 0.1, 1.5 * yes, 0.2); vishnu.head.rotation.x = 0.12 * win(t, B[8][0], B[8][0] + 0.7, 0.2) + 0.2 * down; vishnu.head.rotation.y = -0.3 * down;
      } },
    // 13 King Dasharatha, who was holding a rite for sons: light falls on him at the fire
    { t: at(8, 0.45), z: 3, look: RITE, cam: [[2.2, 6.4, 16.5], [1.6, 5.6, 14.2]], at: [[0.3, 1.4, 0.3], [0.3, 1.4, 0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(8, 0.45);
        fire.tick(t); flight.intensity = 11 + 2 * Math.sin(t * 13); banners.forEach((b, k) => b.wave(t, k));
        beam.position.set(2.3, lerp(40, 15, ramp(t, t0, t0 + 0.9, E.out)), 1.6);
        show(dash, rishya);
        reset(rishya); place(rishya, -2.3, 1.7, 0); face(rishya, 0, 0); arms(rishya, 0.2, 0.05, 1.0 + 0.35 * Math.sin(t * 2.6), 0.1);
        reset(dash); place(dash, 2.3, 1.6, 0); face(dash, 0, 0); pray(dash, 1); gaze(dash, 2.3, 12, 1.6, 0.7 * ramp(t, t0 + 0.8, t0 + 1.6));
      } },
    // 14 tomorrow: three gods in a forest, and then three monkeys in their place
    { t: B[9][0] - 0.45, z: 4, look: GLADE, cam: [[0.6, 2.4, 13], [0.4, 2.3, 11.4]], at: [[0, 3.6, 0], [0, 3.5, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const tc = B[9][0] + 1.5, c = ramp(t, tc, tc + 0.3);
        const KP = [[-1.5, 0.5], [0, -0.4], [1.5, 0.5]];
        gods.forEach((g, k) => { g.root.visible = c < 0.5; reset(g); place(g, KP[k][0], KP[k][1], (1 - k) * 0.15); arms(g, 0.15, 0.05); gaze(g, KP[(k + 1) % 3][0], 2.5, KP[(k + 1) % 3][1], 0.7); g.root.scale.setScalar(1.15 * (1 - 0.3 * clamp(c * 2))); });
        monkeys.forEach((m, k) => {
          const hop = Math.abs(Math.sin((t - tc) * 4.5 + k * 1.1)) * ramp(t, tc + 0.3, tc + 0.6);
          m.root.visible = c >= 0.5; reset(m); place(m, KP[k][0], KP[k][1], (1 - k) * 0.15, 0.28 * hop); arms(m, k === 1 ? 2.3 : 0.5, 0.4, k === 0 ? 2.2 : 0.4, 0.3); m.tail.rotation.z = -0.4 + 0.3 * Math.sin(t * 6 + k);
        });
        flash.visible = c > 0.01 && c < 0.99; flash.position.set(0, 2.4, 1); flash.material.opacity = 0.9 * Math.sin(Math.PI * c);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    llight.intensity = 0; plight.intensity = 0; flight.intensity = 0; manGlow.visible = false; lglow.material.opacity = 0.45;
    lotus.visible = false; halo.visible = false; sun.root.visible = false; hide.visible = false; globe.visible = false;
    setEyes(ravana, 1); man.root.scale.setScalar(0.4); gods.forEach((g) => g.root.scale.setScalar(1.15));
    for (const d of [shade, man]) d.bow.userData.setDraw(0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
