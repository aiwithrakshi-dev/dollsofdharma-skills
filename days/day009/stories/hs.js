// Day 9, Hidden story: Did Ganesha really write the Mahabharata? (Adi Parva, section 1 in Ganguli; a passage in some
// manuscripts that the Pune critical edition moves to an appendix). Every frame is a pure function of time.
// Told as a tradition: line 7 says plainly that many manuscripts do not have it, over a shelf of palm-leaf bundles.
// The broken-tusk pen is a later telling and is not shown: Ganesha writes with a stylus.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeGanesha } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeLamp, makeMotes, makeCloud, makeLotus, makeHalo, makeRiver, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express, poseTrunk, fanEars } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day009-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zW = st.zone(); // 0 the lamp-lit hermitage: the writing desk
  const zR = st.zone(); // 1 a Himalayan river bank at dawn: Vyasa holds the epic in his mind
  const zB = st.zone(); // 2 a heaven of light: Brahma
  const zL = st.zone(); // 3 a manuscript library: shelves of palm-leaf bundles
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const IV = lacquer(0xfbf3e2), LEAF = lacquer(0xe9d28a), LEAF2 = lacquer(0xd9bc6a);

  // ---- the hermitage at night: a low desk, a stack of palm leaves, lamps ----
  zW.add(box(30, 11, 0.5, paint(0x4a2e22), 0, 5.5, -6.0), box(12, 0.05, 10, lacquer(0x6a3a24), 0, 0.03, -1.0));
  const wLamps = [[-2.8, -2.6], [3.0, -3.2], [-3.4, 1.6]].map(([x, z]) => { const l = makeLamp(4.2); l.root.position.set(x, 1.8, z); zW.add(l.root, cyl(0.1, 0.26, 1.8, metal(C.gold, 0.4), x, 0.9, z, 12)); return l; });
  const desk = new THREE.Group();
  desk.add(box(1.7, 0.12, 0.85, lacquer(C.maroon), 0, 1.05, 0), box(0.12, 1.0, 0.65, lacquer(C.maroon), -0.75, 0.5, 0), box(0.12, 1.0, 0.65, lacquer(C.maroon), 0.75, 0.5, 0));
  const pile = new THREE.Group();
  for (let k = 0; k < 12; k++) pile.add(box(1.05, 0.022, 0.22, k % 2 ? LEAF : LEAF2, -0.45 + 0.012 * Math.sin(k * 3), 1.13 + 0.024 * k, 0.12 - 0.01 * k));
  const sheet = box(1.05, 0.02, 0.22, LEAF, 0.25, 1.13, -0.08); // the leaf being written
  desk.add(pile, sheet);
  desk.position.set(0.3, 0, 0.6); desk.rotation.y = -0.15;
  const wlight = new THREE.PointLight(0xffb878, 3.2, 14, 1.5); wlight.position.set(0.4, 3.0, 2.6);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.34, 0.07, 160, 16, 3, 5), metal(C.gold, 0.25)); // a knotted verse
  const knotGlow = makeGlow(0xffd890, 2.2);
  knot.userData.floats = "the knotted verse";
  const words = makeMotes({ n: 70, w: 3.4, h: 2.6, d: 2.0, hex: 0xffe2a0, size: 0.08, rise: 0.25, sway: 0.4 });
  zW.add(desk, wlight, knot, knotGlow, words.root);

  // ---- the river bank at dawn: snow peaks, a river, a flat stone ----
  zR.add(box(60, 0.05, 60, paint(0x7a9a5a), 0, 0.02, -8));
  const river = makeRiver(60, 5, 0x4a8ac8, 0x9ac8e8); river.mesh.position.set(0, 0.05, -7.5); zR.add(river.mesh);
  for (const [x, z, r, h] of [[-28, -80, 22, 40], [10, -95, 30, 56], [40, -85, 22, 40]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paint(0x8a96aa)); pk.position.set(x, h / 2 - 2, z);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.4, h * 0.4, 6), paint(0xf4f6fa)); cap.position.set(x, h * 0.8 - 2, z);
    zR.add(pk, cap);
  }
  for (const [x, z, h, hex] of [[-5.5, -3, 7, 0x2c8a4c], [6, -2, 7, 0x2f9e58], [-8, 3, 6, 0x3a7a3a], [8.5, 4, 6, 0x2c8a4c]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zR.add(tr); }
  const mind = makeMotes({ n: 110, w: 2.6, h: 2.2, d: 2.6, hex: 0xfff0c0, size: 0.09, rise: 0.12, sway: 0.6 });
  const mindGlow = makeGlow(0xfff0c0, 2.6);
  zR.add(mind.root, mindGlow);

  // ---- heaven: Brahma on a lotus, clouds at the sides ----
  zB.add(box(30, 0.05, 30, paint(0xf4ead2), 0, 0.02, -4));
  for (const [x, y, z, s] of [[-6.5, 1.2, -3, 2.2], [6.8, 1.5, -5, 2.6], [-8.5, 3.5, -11, 3], [8.5, 4, -13, 3.2]]) { const c = makeCloud(s); c.position.set(x, y, z); zB.add(c); }
  const lotus = makeLotus(1.3, 0xf08fb0); lotus.position.set(0, 0, -3.2); zB.add(lotus);

  // ---- the library: two tall shelves of palm-leaf bundles tied with cord, one bundle open on a lectern ----
  zL.add(box(30, 11, 0.5, paint(0x3a2418), 0, 5.5, -5.6), box(14, 0.05, 12, lacquer(0x5a3020), 0, 0.03, -1.0));
  const cord = lacquer(C.vermilion);
  for (const sx of [-1, 1]) {
    const shelf = new THREE.Group();
    shelf.add(box(2.6, 5.2, 0.12, lacquer(0x6a3a24), 0, 2.6, -0.4));
    for (let r = 0; r < 5; r++) {
      shelf.add(box(2.6, 0.08, 0.9, lacquer(0x6a3a24), 0, 0.5 + r * 1.0, 0));
      for (let k = 0; k < 4; k++) {
        const b = new THREE.Group();
        const n = 3 + Math.floor(hash(r * 7 + k, sx + 3) * 3);
        for (let j = 0; j < n; j++) b.add(box(0.5, 0.05, 0.16, j % 2 ? LEAF : LEAF2, 0, 0.03 + j * 0.055, 0));
        b.add(cyl(0.09, 0.09, 0.03, cord, 0, n * 0.03, 0.0, 10));
        b.position.set(-0.95 + k * 0.63, 0.55 + r * 1.0, 0.05); b.rotation.y = 0.15 * (hash(r, k + sx) - 0.5);
        shelf.add(b);
      }
    }
    shelf.position.set(sx * 2.4, 0, -3.2); shelf.rotation.y = -sx * 0.35;
    zL.add(shelf);
  }
  const lectern = new THREE.Group();
  lectern.add(box(1.2, 0.08, 0.6, lacquer(C.maroon), 0, 1.2, 0), box(0.1, 1.2, 0.1, lacquer(C.maroon), 0, 0.6, 0));
  for (let j = 0; j < 4; j++) lectern.add(box(1.0, 0.02, 0.2, j === 2 ? lacquer(0xb9a070) : LEAF, 0, 1.26 + j * 0.026, (j - 1.5) * 0.06));
  lectern.position.set(0, 0, -1.4);
  const llamp = makeLamp(3.4); llamp.root.position.set(1.3, 1.4, -2.6);
  const llight = new THREE.PointLight(0xffb070, 2.6, 12, 1.5); llight.position.set(0.6, 2.4, 0.6);
  const lDust = makeMotes({ n: 80, w: 6, h: 5, d: 4, hex: 0xffe6b8, size: 0.05, rise: 0.05, sway: 0.15 });
  lDust.root.position.set(0, 0.2, -1.6);
  zL.add(lectern, llamp.root, llight, lDust.root);

  // ---- the cast ----
  const ganesha = makeGanesha({ skin: 0xf2a77a, lower: C.vermilion, hem: C.gold, band: C.gold, sashAcross: C.turmeric, scale: 1.15 });
  ganesha.crownSlot.add(makeCrown(0.95));
  const stylus = cyl(0.012, 0.04, 0.34, IV, 0, -0.7, 0.12, 10); stylus.rotation.x = Math.PI; ganesha.armR.add(stylus);
  const vyasa = makeDoll({ skin: 0x9a6a44, lower: 0xc98a3a, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xd9d4cc, beard: 0xe9e4dc, bun: true, tilak: "line", face: "calm", scale: 1.2 }); // dark-skinned sage, long grey beard, matted hair in a knot
  // Brahma is not built as a doll: his image has four faces, which a one-headed doll would misrepresent. He is shown as
  // light rising from his lotus, with his halo above it (references/iconography.md).
  const halo = makeHalo({ r: 0.95, n: 18 }); halo.root.position.set(0, 3.0, -3.2); zB.add(halo.root);
  const bLight = makeGlow(0xfff2c8, 4.2); bLight.position.set(0, 2.2, -3.1); zB.add(bLight);
  const bOrb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 20), glowMat(0xfff0c0)); bOrb.position.set(0, 3.0, -3.25); zB.add(bOrb); // the light inside the halo
  const bMotes = makeMotes({ n: 80, w: 1.6, h: 4, d: 1.6, hex: 0xfff0c0, size: 0.09, rise: 0.5, sway: 0.2 });
  bMotes.root.position.set(0, 0.3, -3.2); zB.add(bMotes.root);
  const actors = [ganesha, vyasa];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const LAMPLIT = { top: 0x1a1030, mid: 0x4a2a2a, bot: 0x2a1a16, fog: [0x2a1a1a, 26, 150], key: [0xffc090, 1.9], hemi: [0xc8a080, 0x241410, 0.95], sun: [0xffd9a0, 0, [0.2, 0.6, 0.7], 1], stars: 0, ground: 0x4a2a1a };
  const KEYIN = [0.25, 0.6, 0.76];
  const DAWN = { ...LOOKS.dawn, ground: 0x7a9a5a };
  const GLORY = { ...LOOKS.gold, top: 0x8a4a1a, mid: 0xe0a050, bot: 0xb07030, fog: [0xc08040, 20, 140], ground: 0xc9a46a };
  const LIB = { ...LAMPLIT, mid: 0x5a3426, key: [0xffc898, 1.7] };

  // Ganesha at his desk: x, z, the writing hand (k 0 still, 1 writing), the other hand on the leaves
  function writer(t, k = 1) {
    reset(ganesha); place(ganesha, 0.3, -0.25, 0); bow(ganesha, 0.14);
    arms(ganesha, 0.75, 0.05, 1.0 + 0.08 * k * Math.sin(t * 11), 0.18 + 0.06 * k * Math.sin(t * 5.5));
    gaze(ganesha, 0.55, 1.15, 0.55, 1);
  }
  function hermitage(t) { wLamps.forEach((l, k) => l.set(1, t, k)); wlight.intensity = 3.2 + 0.3 * Math.sin(t * 9); }

  const shots = [
    // 0 the hook: Ganesha writing by lamplight, the title laid behind him
    { t: 0, z: 0, look: LAMPLIT, keyDir: KEYIN, cam: [[0.6, 2.6, 8.6], [0.5, 2.55, 7.8]], at: [[0.3, 2.45, -0.2], [0.3, 2.45, -0.2]], fov: 36, ease: E.out2,
      act: (t) => { hermitage(t); show(ganesha); writer(t, 1); express(ganesha, "calm", 1); poseTrunk(ganesha, 0.15, 0.6, 1); } },
    // 1 the sage Vyasa held the whole epic in his mind: at the river at dawn, eyes shut, light turning round his head
    { t: B[1][0] - 0.35, z: 1, look: DAWN, cam: [[0.2, 2.4, 7.4], [0.15, 2.4, 6.8]], at: [[0, 2.2, -0.4], [0, 2.2, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick && river.tick(t);
        show(vyasa);
        reset(vyasa); place(vyasa, 0, -0.4, 0); pray(vyasa, 1); express(vyasa, "calm", 1); setEyes(vyasa, 0.08);
        mind.root.position.set(0, 1.6, -0.4); mind.tick(t, 1); mindGlow.visible = true; mindGlow.position.set(0, 2.5, -0.6); mindGlow.material.opacity = 0.25 + 0.08 * Math.sin(t * 2);
      } },
    // 2 but he needed a scribe: Vyasa opens his eyes and looks at a bare desk
    { t: at(1, 0.55), z: 0, look: LAMPLIT, keyDir: KEYIN, cam: [[1.8, 2.4, 7.6], [1.5, 2.35, 7.0]], at: [[-0.2, 1.6, -0.4], [-0.2, 1.6, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        hermitage(t); pile.visible = false; sheet.visible = false;
        show(vyasa);
        reset(vyasa); place(vyasa, -1.3, -0.9, 0.55); express(vyasa, "calm", 1); arms(vyasa, 0.15, 0.05, 0.5, 0.35); gaze(vyasa, 0.3, 1.1, 0.6, 1);
      } },
    // 3 Brahma tells him: call on Ganesha. Brahma on his lotus, haloed; Vyasa bows before him
    { t: B[2][0] - 0.35, z: 2, look: GLORY, cam: [[1.2, 2.5, 9.2], [1.0, 2.45, 8.4]], at: [[0.7, 2.0, -1.8], [0.7, 2.0, -1.8]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[2][0] - 0.35, call = ramp(t, at(2, 0.5), at(2, 0.7), E.antic);
        halo.rays.rotation.z = t * 0.2; bMotes.tick(t, 1); bLight.material.opacity = 0.45 + 0.08 * Math.sin(t * 2.2 + call * 3);
        show(vyasa);
        reset(vyasa); place(vyasa, 1.7, -0.9, -2.3); pray(vyasa, ramp(t, t0, t0 + 0.8)); bow(vyasa, 0.3 * ramp(t, t0, t0 + 0.8, E.antic)); express(vyasa, "calm", 1);
      } },
    // 4 Ganesha agrees, one condition: close, one hand raised, the trunk lifting with pride
    { t: B[3][0] - 0.35, z: 0, look: LAMPLIT, keyDir: KEYIN, cam: [[0.3, 2.5, 7.4], [0.25, 2.45, 6.8]], at: [[0.3, 1.95, -0.25], [0.3, 1.95, -0.25]], fov: 36, ease: E.out2,
      act: (t) => {
        hermitage(t);
        const t0 = B[3][0] - 0.35, one = ramp(t, t0 + 0.3, t0 + 1.1, E.antic), write = ramp(t, at(3, 0.66), at(3, 0.72));
        show(ganesha);
        if (write < 1) { reset(ganesha); place(ganesha, 0.3, -0.25, 0); arms(ganesha, 0.3, 0.05, 0.35 + 1.25 * one, 0.1); gaze(ganesha, 0.4, 2.2, 6.8, 1); poseTrunk(ganesha, 0.35 * one, 0.7, 1); fanEars(ganesha, 0.4 * one); express(ganesha, "joy", one); }
        else { writer(t, 1.6); poseTrunk(ganesha, 0.1, 0.6, 1); express(ganesha, "calm", 1); }
      } },
    // 5 Vyasa smiles and sets his own condition; Ganesha's eyes go wide
    { t: B[4][0] - 0.35, z: 0, look: LAMPLIT, keyDir: KEYIN, cam: [[-0.4, 2.6, 9.4], [-0.35, 2.55, 8.6]], at: [[-0.3, 1.9, -0.6], [-0.3, 1.9, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        hermitage(t);
        const t0 = B[4][0] - 0.35, raise = ramp(t, at(4, 0.5), at(4, 0.62), E.antic);
        show(ganesha, vyasa);
        writer(t, 1 - raise); express(ganesha, "wonder", ramp(t, at(4, 0.65), at(4, 0.85))); gaze(ganesha, -1.3, 2.5, -0.9, raise);
        reset(vyasa); place(vyasa, -1.3, -0.9, 0.55); express(vyasa, "laugh", 0.6 * ramp(t, t0 + 0.2, t0 + 0.8)); arms(vyasa, 0.15, 0.05, 0.4 + 1.1 * raise, 0.15); gaze(vyasa, 0.3, 2.3, -0.25, 1);
      } },
    // 6 a knotted verse: a golden knot rises from Vyasa's hand and turns in the lamplight
    { t: B[5][0] - 0.35, z: 0, look: mixLook(LAMPLIT, LOOKS.night, 0.3), keyDir: KEYIN, cam: [[-1.4, 2.3, 7.2], [-1.2, 2.3, 6.6]], at: [[-1.0, 2.2, -0.9], [-1.0, 2.25, -0.9]], fov: 36, ease: E.out2,
      act: (t) => {
        hermitage(t);
        const t0 = B[5][0] - 0.35, up = ramp(t, at(5, 0.45), B[6][0], E.out);
        show(vyasa);
        reset(vyasa); place(vyasa, -1.3, -0.9, 0.1); express(vyasa, "joy", 0.7); arms(vyasa, 0.15, 0.05, 0.5 + 0.9 * ramp(t, t0 + 0.2, t0 + 1.0, E.antic), 0.2); gaze(vyasa, -0.7, 3.0, 1.5, 0.6);
        knot.visible = true; knot.position.set(-0.45 + 0.45 * up, 1.85 + 1.15 * up, -0.35 - 0.25 * up); knot.rotation.set(t * 0.7, t * 1.1, 0); knot.scale.setScalar(0.3 + 0.55 * up); // rises from his raised hand to beside his head, never across his face
        knotGlow.visible = true; knotGlow.position.copy(knot.position); knotGlow.material.opacity = 0.32 * up;
      } },
    // 7 Ganesha's pen pauses to think: the knot hangs over the desk, trunk to his chin; Vyasa composes behind him
    { t: B[6][0] - 0.35, z: 0, look: LAMPLIT, keyDir: KEYIN, cam: [[1.4, 2.4, 7.0], [1.2, 2.35, 6.4]], at: [[0.1, 2.05, -0.4], [0.1, 2.05, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        hermitage(t);
        const think = ramp(t, B[6][0] - 0.1, at(6, 0.25), E.antic), back = ramp(t, at(6, 0.62), at(6, 0.75));
        show(ganesha, vyasa);
        writer(t, back); express(ganesha, "wonder", 0.6 * think * (1 - back)); poseTrunk(ganesha, 0.15 * think * (1 - back), 0.5 + 0.5 * think * (1 - back), 1); arms(ganesha, 0.75 + 0.5 * think * (1 - back), 0.05, 1.0 + 0.08 * back * Math.sin(t * 11), 0.18); gaze(ganesha, 0.0, 3.2, -0.3, think * (1 - back));
        reset(vyasa); place(vyasa, -1.4, -1.8, 0.4); express(vyasa, "joy", 1); arms(vyasa, 0.15, 0.05, 0.6 + 0.35 * Math.max(0, Math.sin(t * 2.4)), 0.2); gaze(vyasa, 0.3, 1.6, -0.25, 1);
        knot.visible = true; knot.position.set(1.0, 1.6, 1.2); knot.rotation.set(t * 0.7, t * 1.1, 0); knot.scale.setScalar(0.5 * (1 - back)); // hangs over the front of the desk, clear of his head and ears
        knotGlow.visible = true; knotGlow.position.copy(knot.position); knotGlow.material.opacity = 0.3 * (1 - back);
        words.root.position.set(-1.0, 1.2, -1.2); words.tick(t, back);
      } },
    // 8 many manuscripts do not have this story: shelves of palm-leaf bundles, one open on a lectern
    { t: B[7][0] - 0.35, z: 3, look: LIB, keyDir: KEYIN, cam: [[0.2, 2.6, 6.6], [0.15, 2.2, 4.4]], at: [[0, 1.9, -2.6], [0, 1.6, -1.6]], fov: 36, ease: E.io,
      act: (t) => { llamp.set(1, t, 0); llight.intensity = 2.6; lDust.tick(t, 1); } },
    // 9 memory, skill and understanding: the sage and the scribe side by side at dawn light, the pile of leaves tall
    { t: B[8][0] - 0.35, z: 0, look: mixLook(LAMPLIT, LOOKS.dawn, 0.45), keyDir: KEYIN, cam: [[0.2, 2.5, 10.6], [0.15, 2.45, 9.6]], at: [[-0.4, 1.85, -0.6], [-0.4, 1.85, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        hermitage(t);
        show(ganesha, vyasa);
        writer(t, 1); express(ganesha, "joy", 1); poseTrunk(ganesha, 0.2, 0.6, 1);
        reset(vyasa); place(vyasa, -1.4, -0.9, 0.45); express(vyasa, "joy", 1); arms(vyasa, 0.15, 0.05, 0.6 + 0.35 * Math.max(0, Math.sin(t * 2.4)), 0.2); gaze(vyasa, 0.3, 1.6, -0.25, 1);
        words.root.position.set(-0.4, 1.0, -0.6); words.tick(t, 0.8);
      } },
    // 10 the question: Ganesha alone, writing on, the end card above
    { t: B[9][0] - 0.35, z: 0, look: LAMPLIT, keyDir: KEYIN, cam: [[0.4, 2.5, 8.6], [0.35, 2.45, 8.0]], at: [[0.3, 2.0, -0.2], [0.3, 2.0, -0.2]], fov: 36, ease: E.out2,
      act: (t) => { hermitage(t); show(ganesha); writer(t, 1); express(ganesha, "calm", 1); poseTrunk(ganesha, 0.15, 0.6, 1); } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    wLamps.forEach((l) => l.set(0)); wlight.intensity = 0; llamp.set(0); llight.intensity = 0;
    pile.visible = true; sheet.visible = true;
    knot.visible = false; knotGlow.visible = false; mindGlow.visible = false;
    words.tick(t, 0); mind.tick(t, 0); lDust.tick(t, 0);
    halo.rays.rotation.z = 0; bMotes.tick(t, 0);
    for (const d of actors) setEyes(d, 1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Ganesha", ganesha], ["Vyasa", vyasa]] };
}
