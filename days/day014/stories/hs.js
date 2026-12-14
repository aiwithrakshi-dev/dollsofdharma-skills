// Day 14, Hidden stories: The five-year-old who became a star (Bhagavata Purana 4.8 and 4.9; Vishnu Purana 1.11-12).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Vishnu is not built as a doll (the engine has no faithful four-armed Vishnu): he comes as a solid form of pale gold
// light with a tall gold crown, a ring of rays, his conch and his discus beside him (as on Day 12, without Garuda: the
// verse naming Garuda was not checked tonight). Narada is a celestial sage with his veena, built here: a dark stem, two
// gourds and gold pegs, held across his chest with the top over his left shoulder. "Stood on one foot" is told by a boy
// held perfectly still and upright, eyes shut, a gold light gathering behind him (a doll has no legs to lift).
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeConch } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeMotes, makeLamp, makeBanner, makePalace, makeHalo, makeChakra, makeLotus, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day014-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zF = st.zone(); // 0 the night forest path
  const zP = st.zone(); // 1 King Uttanapada's hall
  const zR = st.zone(); // 2 Suniti's room, lamp-lit
  const zN = st.zone(); // 3 the road into the forest at dawn: Narada
  const zM = st.zone(); // 4 Madhuvana on the Yamuna
  const zS = st.zone(); // 5 the night sky: the Pole Star
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // a point in the sky seen from cam towards aim, turned up and to the left by degrees, dist units away
  const _d = new THREE.Vector3(), _l = new THREE.Vector3(), _u = new THREE.Vector3(0, 1, 0);
  function skyPoint(cam, aim, upDeg, leftDeg, dist) {
    _d.set(aim[0] - cam[0], aim[1] - cam[1], aim[2] - cam[2]).normalize();
    _l.crossVectors(_u, _d).normalize();
    const a = (upDeg * Math.PI) / 180, b = (leftDeg * Math.PI) / 180;
    const p = _d.clone().multiplyScalar(Math.cos(a) * Math.cos(b)).addScaledVector(_l, Math.sin(b)).addScaledVector(_u, Math.sin(a));
    return p.normalize().multiplyScalar(dist).add(new THREE.Vector3(cam[0], cam[1], cam[2]));
  }
  // the Pole Star: a solid white-gold core (a glow alone fades on a lit sky), a soft halo and a four-point sparkle
  function makeStar(r = 0.5) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false }));
    core.userData.floats = "the Pole Star";
    const halo = makeGlow(0xfff0c0, r * 12); halo.material.opacity = 0.55;
    const h = makeGlow(0xfff4d8, r * 16); h.scale.set(r * 22, r * 0.9, 1); h.material.opacity = 0.5;
    const v = makeGlow(0xfff4d8, r * 16); v.scale.set(r * 0.9, r * 22, 1); v.material.opacity = 0.5;
    g.add(halo, h, v, core);
    return g;
  }

  // ---- 0 the night forest path ----
  zF.add(box(120, 0.05, 90, paint(0x22402e), 0, 0.02, -10));
  zF.add(box(60, 0.04, 2.2, paint(0x8a8672), -6, 0.03, 0)); // a pale path running into the forest at -X
  for (const [x, z, h] of [[-7, -3, 8], [-9, 2.6, 7.5], [-12, -6, 9], [-14, 0.5, 8.5], [-17, -3, 9.5], [5, -9, 8], [9, -6, 7], [12, -12, 9], [-2, -14, 10],
    [-5.5, -8, 8.5], [-1.5, -9.5, 9], [2.2, -8.5, 8], [6.0, -12, 9.5], [-8.5, -12, 9], [-3.8, -17, 10.5], [3.6, -18, 10], [9.5, -16, 9], [-11, -15, 9.5], [8.5, -1.5, 7.5]]) { const tr = makeTree(h, hash(x * 7 + z, 3) > 0.5 ? 0x1f4a3a : 0x24563e); tr.position.set(x, 0, z); zF.add(tr); }
  const poleF = makeStar(0.55); zF.add(poleF);
  const fireflies = makeMotes({ n: 40, w: 14, h: 3, d: 10, hex: 0xd8f0a0, size: 0.07, rise: 0.05, sway: 0.4 }); fireflies.root.position.set(-6, 0.3, 0); zF.add(fireflies.root);

  // ---- 1 King Uttanapada's hall ----
  zP.add(box(40, 0.05, 40, paint(0x6a3428), 0, 0.02, -8));
  const hall = makePalace(); zP.add(hall); // the throne (a gold seat) stands at z -13.4, its seat top at y 0.9
  for (const [x, hex] of [[-1.7, C.vermilion], [1.7, 0xf2c84a]]) { const b = makeBanner(hex, 2.2); b.root.position.set(x, 5.6, -13.9); zP.add(b.root); }
  const hallLamps = [[-1.9, -10.6], [1.9, -10.6], [-1.9, -6.2], [1.9, -6.2]].map(([x, z], i) => { const l = makeLamp(1.5); l.root.position.set(x, 0.02, z); zP.add(l.root); return l; });

  // ---- 2 Suniti's room ----
  zR.add(box(30, 0.05, 30, paint(0x5a3e2c), 0, 0.02, -4));
  zR.add(box(16, 6, 0.4, paint(0xd2b086), 0, 3, -6.6), box(0.4, 6, 12, paint(0xc6a478), -6.2, 3, -1));
  zR.add(box(3.2, 0.04, 2.2, paint(0xc8a060), -0.3, 0.03, -3.0)); // a woven mat
  zR.add(box(1.6, 1.6, 0.1, paint(0x1a2448), 2.0, 2.9, -6.35), box(1.8, 0.12, 0.2, lacquer(C.wood), 2.0, 2.05, -6.3), box(1.8, 0.12, 0.2, lacquer(C.wood), 2.0, 3.75, -6.3)); // a window on the night
  const winMoon = makeGlow(0xdfe8ff, 0.9); winMoon.position.set(2.3, 3.2, -6.2); zR.add(winMoon);
  zR.add(box(2.4, 0.9, 0.7, lacquer(C.wood), -2.6, 0.45, -5.9)); // a low chest against the wall, a lamp on it
  const roomLamps = [[-2.6, 0.92, -5.9], [1.3, 0.02, -4.8], [2.5, 0.02, -3.4]].map(([x, y, z]) => { const l = makeLamp(1.7); l.root.position.set(x, y, z); zR.add(l.root); return l; });

  // ---- 3 the road at dawn ----
  zN.add(box(100, 0.05, 100, paint(0x7a8a4a), 0, 0.02, -10));
  zN.add(box(2.6, 0.04, 40, paint(0xd9c39a), 0.2, 0.03, -10));
  for (const [x, z, h, leaf] of [[-5.5, -5, 8, 0x2f8a4a], [6, -6, 8.5, 0x2c7a40], [-9, 0, 7, 0x3a9a50], [9, -1, 7, 0x2f8a4a], [-3.5, -15, 10, 0x2c7a40], [4.5, -17, 10, 0x2f8a4a], [-12, -10, 9, 0x2c7a40], [12, -12, 9, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zN.add(tr); }
  for (const [x, z, s] of [[-30, -70, 16], [0, -80, 22], [28, -72, 17]]) { const pk = new THREE.Mesh(new THREE.ConeGeometry(s * 0.8, s * 1.1, 7), paint(0x8a8aa8)); pk.position.set(x, s * 0.55, z); zN.add(pk); }
  const mantra = makeMotes({ n: 40, w: 1.6, h: 2.6, d: 0.8, hex: 0xffe08a, size: 0.08, rise: 0.45, sway: 0.2 }); zN.add(mantra.root);

  // ---- 4 Madhuvana on the Yamuna ----
  zM.add(box(100, 0.05, 100, paint(0x5f8a48), 0, 0.02, -10));
  const yamuna = makeRiver(160, 24, 0x16244e, 0x3a5a8a); yamuna.mesh.position.set(0, 0.05, -18); zM.add(yamuna.mesh);
  zM.add(box(160, 0.04, 1.6, paint(0x9a8a62), 0, 0.03, -5.6));
  for (const [x, z, h, leaf] of [[-6, -2, 8, 0x2f8a4a], [6.5, -3, 8.5, 0x2c7a40], [-9.5, 3, 7, 0x3a9a50], [9.5, 3, 7, 0x2f8a4a], [-14, -34, 10, 0x2c7a40], [-4, -36, 11, 0x2f8a4a], [7, -35, 10, 0x2c7a40], [16, -33, 9, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zM.add(tr); }
  for (let k = 0; k < 10; k++) { const l = makeLotus(0.22, k % 2 ? 0xf08fb0 : 0xfff0e0); l.position.set(-10 + 20 * hash(k, 31), 0.07, -9 - 6 * hash(k, 32)); zM.add(l); }
  const seasons = makeMotes({ n: 60, w: 10, h: 5, d: 6, hex: 0xffe9b0, size: 0.08, rise: 0.12, sway: 0.4 }); seasons.root.position.set(0, 0.2, -1); zM.add(seasons.root);
  const aura = makeGlow(0xffd890, 2.6); zM.add(aura);
  const hurry = makeMotes({ n: 70, w: 18, h: 10, d: 10, hex: 0xfff0c0, size: 0.12, rise: 1.6, sway: 0.2 }); hurry.root.position.set(0, 4, -14); zM.add(hurry.root);
  const sunM = makeGlow(0xfff0c0, 5), moonM = makeGlow(0xdfe8ff, 3); zM.add(sunM, moonM);

  // ---- 5 the sky ----
  const poleS = makeStar(0.7); poleS.position.set(0, 9, -12); zS.add(poleS);
  const wheel = new THREE.Group(); wheel.position.copy(poleS.position); zS.add(wheel);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xeef2ff, fog: false });
  for (let k = 0; k < 42; k++) {
    const ring = 1.8 + (k % 6) * 0.9, a = k * 2.39996, s = new THREE.Mesh(new THREE.SphereGeometry(0.06 + 0.06 * hash(k, 41), 8, 6), starMat);
    s.position.set(Math.cos(a) * ring, Math.sin(a) * ring, 0); s.userData.floats = "a star"; wheel.add(s);
    if (k % 5 === 0) { const gl = makeGlow(0xdfe6ff, 0.9); gl.material.opacity = 0.5; gl.position.copy(s.position); wheel.add(gl); }
  }
  const rising = makeGlow(0xfff0c8, 1.1); zS.add(rising);
  const risingMotes = makeMotes({ n: 40, w: 0.9, h: 7, d: 0.6, hex: 0xfff0c0, size: 0.09, rise: 0.6, sway: 0.12 }); risingMotes.root.position.set(0, 1.5, -12); zS.add(risingMotes.root);

  // ---- Vishnu as light (not a doll) ----
  const vishnu = new THREE.Group(); st.scene.add(vishnu);
  const vGlow = makeGlow(0xffd890, 3.4); vGlow.position.y = 1.3; vGlow.scale.set(1.8, 3.0, 1); vGlow.material.opacity = 0.8;
  const vBlue = makeGlow(0x7aa8ff, 4.2); vBlue.position.y = 1.6; vBlue.material.opacity = 0.4;
  const vHalo = makeHalo({ r: 0.62, n: 20 }); vHalo.face.visible = false; vHalo.root.position.set(0, 2.15, -0.3);
  const lightMat = new THREE.MeshStandardMaterial({ color: 0xfff2cc, emissive: 0xffd890, emissiveIntensity: 0.6, roughness: 0.35, transparent: true, opacity: 0.93, fog: false });
  // a figure of light, not a doll: a long robe, shoulders, a head on its own, a yellow sash, a necklace and a tall crown
  const lRobe = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.56, 0], [0.5, 0.3], [0.36, 0.95], [0.3, 1.08], [0, 1.08]].map(([x, y]) => new THREE.Vector2(x, y)), 28), lightMat);
  const lBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.42, 6, 16), lightMat); lBody.position.y = 1.36; lBody.scale.set(1.15, 1, 0.85);
  const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), lightMat); lHead.position.y = 2.1;
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 26), metal(0xf2c84a, 0.35)); sash.rotation.x = Math.PI / 2; sash.position.y = 1.06;
    const kirita = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 16), metal(C.gold, 0.3)); kirita.position.y = 2.56;
  const vDisc = makeChakra(0.28, { flame: 0xffe08a }); vDisc.root.position.set(0.62, 1.95, 0.1);
  const vConch = makeConch(1.0); vConch.position.set(-0.62, 1.9, 0.1);
  vishnu.add(vBlue, vGlow, vHalo.root, lRobe, lBody, lHead, sash, kirita, vDisc.root, vConch);
  vishnu.traverse((m) => { if (m.isMesh) m.userData.floats = "Vishnu's light"; });

  // ---- the cast ----
  const dhruva = makeDoll({ skin: 0xf3c896, lower: 0xfbf6ea, upper: 0xf3c896, hem: C.gold, band: C.gold, hair: 0x2a1a12, bun: true, tilak: "line", scale: 0.7 });
  const mala = new THREE.Group(); // prayer beads in his right hand
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; mala.add(ball(0.03, lacquer(0x6a3a22), Math.cos(a) * 0.1, Math.sin(a) * 0.14 - 0.1, 0)); }
  mala.position.set(0, -0.66, 0.1); dhruva.armR.add(mala);
  const uttama = makeDoll({ skin: 0xf3c896, lower: C.turmeric, upper: 0xf3c896, hem: C.gold, band: C.gold, hair: 0x2a1a12, tilak: "line", scale: 0.62 });
  uttama.crownSlot.add(makeCrown(0.55));
  const king = makeDoll({ skin: 0xf1c08a, lower: C.maroon, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, beard: 0x2a1a12, tilak: "line", scale: 1.15 });
  king.crownSlot.add(makeCrown(1));
  const suruchi = makeDoll({ skin: 0xf3c896, female: true, lower: 0xc2185b, upper: 0xf6c84a, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.1 });
  suruchi.crownSlot.add(makeCrown(0.8));
  const suniti = makeDoll({ skin: 0xf1c08a, female: true, lower: 0xb9a3cc, upper: 0xefe4d4, hem: 0x7a5a8a, band: 0x7a5a8a, tilak: "dot", face: "calm", scale: 1.05 });
  const narada = makeDoll({ skin: 0xf3d2a8, lower: 0xe88a2a, upper: 0xf3d2a8, hem: 0xb8582a, band: 0xb8582a, sashAcross: 0xfbf6ea, hair: 0x2a1a12, bun: true, tilak: "line", scale: 1.1 });
  const veena = new THREE.Group(); // the veena: a dark stem, two gourds, gold pegs and strings, top over his left shoulder
  const vStem = cyl(0.035, 0.035, 2.0, lacquer(0x3a2214), 0, 0, 0, 10);
  const gourdLo = ball(0.24, lacquer(0xb8682a), 0, -0.82, -0.04), gourdHi = ball(0.17, lacquer(0xb8682a), 0, 0.55, -0.04);
  const strings = box(0.012, 1.7, 0.012, metal(0xf4e2b0, 0.3), 0, 0.05, 0.045);
  veena.add(vStem, gourdLo, gourdHi, strings);
  for (let k = 0; k < 4; k++) veena.add(ball(0.035, metal(C.gold), 0.05 * (k % 2 ? 1 : -1), 0.82 + 0.05 * k, 0));
  veena.position.set(0.12, 1.12, 0.8); veena.rotation.z = -0.75; narada.squash.add(veena);
  const actors = [dhruva, uttama, king, suruchi, suniti, narada];
  for (const a of actors) st.scene.add(a.root);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x1a2450, ground: 0x23344a, key: [0xc8d6ff, 2.0], hemi: [0x8a9ad0, 0x1a1c2c, 0.95], sun: [0xf2f5ff, 0, [-0.42, 0.62, -0.66], 0.42], stars: 1 };
  const HALL = { ...LOOKS.gold, top: 0x6a2a2a, mid: 0xe9a860, bot: 0xb86a3a, fog: [0x9a5a3a, 30, 200], key: [0xffe0b0, 2.4], hemi: [0xffd8a8, 0x4a2a1a, 0.9], sun: [0xfff0c0, 0, [0, 0.4, -0.9], 1], stars: 0, ground: 0x6a3428 };
  const ROOM = { ...LOOKS.night, top: 0x1a1430, mid: 0x5a3a4a, bot: 0x2a1a20, fog: [0x2a1a20, 18, 120], key: [0xffb878, 2.1], hemi: [0xffc8a0, 0x1a1018, 0.8], sun: [0xffd0a0, 0, [0, 0.4, -0.9], 1], stars: 0.3, ground: 0x5a3e2c };
  const DAWN = { ...LOOKS.dawn, ground: 0x7a8a4a };
  const DAY = { ...LOOKS.day, ground: 0x5f8a48 };
  const MNIGHT = { ...NIGHT, ground: 0x2a3a3a };
  const DIVINE = { ...LOOKS.dawn, top: 0x2a3a8a, mid: 0xffd890, bot: 0xf0b070, fog: [0xd0a070, 30, 180], key: [0xfff0d0, 2.5], hemi: [0xffe8c0, 0x3a3a2a, 0.9], sun: [0xfff3cf, 0.6, [0.2, 0.5, -0.8], 1.2], stars: 0, ground: 0x4a5a3a };
  const SKY = { ...NIGHT, top: 0x070c2c, mid: 0x1c2c6c, bot: 0x2a3a7a, stars: 1 };

  // the hall: the king on his throne seat, Suruchi beside him, Uttama on his lap; Suniti apart by a pillar
  const KZ = -13.15, SEAT = 0.9;
  const kingOnThrone = () => { show(king); reset(king); place(king, 0, KZ, 0, SEAT); arms(king, 0.95, 0.45, 0.95, 0.45); };
  const uttamaOnLap = (t) => { show(uttama); reset(uttama); place(uttama, 0.18, KZ + 0.86, 0.15, SEAT + 0.42); uttama.tilt.rotation.x = -0.08; arms(uttama, 0.5, 0.25, 0.5, 0.25); express(uttama, "joy", 1); };
  const suruchiBeside = () => { show(suruchi); reset(suruchi); place(suruchi, -1.85, KZ + 0.95, 0.35); };

  const C0 = [2.6, 1.35, 6.6], A0 = [-0.1, 1.1, 0];
  const C9 = [3.4, 0.95, 6.0], A9 = [-0.6, 2.0, -0.4];

  const shots = [
    // 0 the hook: night, a small prince in white walks the forest path alone, beads in hand; the Pole Star above
    { t: 0, z: 0, look: NIGHT, cam: [C0, [2.2, 1.3, 6.2]], at: [A0, [-0.8, 1.1, 0]], fov: 40, ease: E.out2,
      act: (t) => {
        fireflies.tick(t, 1);
        poleF.position.copy(skyPoint(C0, A0, 3.5, 8.5, 42));
        show(dhruva); reset(dhruva); mala.visible = true;
        const w = ramp(t, 0, B[0][1] + 0.3, E.lin);
        place(dhruva, lerp(0.45, -1.1, w), 0, -Math.PI / 2 + 0.95); stride(dhruva, t * 6.5, 0.8, 0.06);
        dhruva.armR.rotation.x = -0.7; // the hand with the beads held a little forward
        gaze(dhruva, -8, 3.5, 4, 0.6);
      } },
    // 1 King Uttanapada on his throne; Suruchi close beside him; Suniti, Dhruva's mother, apart by a pillar
    { t: B[1][0] - 0.4, z: 1, look: HALL, cam: [[0.6, 3.6, 0.2], [0.4, 3.5, -0.8]], at: [[0.1, 2.8, -11.6], [0.1, 2.8, -11.6]], fov: 42, ease: E.out2,
      act: (t) => {
        hallLamps.forEach((l, i) => l.set(1, t, i));
        kingOnThrone(); arms(king, 0.3, 0.3, 0.3, 0.3); gaze(king, -1.85, 2.6, KZ + 0.95, ramp(t, at(1, 0.2), at(1, 0.5)));
        suruchiBeside(); express(suruchi, "joy", 1); gaze(suruchi, 0, 3.2, KZ, 1);
        const sn = ramp(t, at(1, 0.55), at(1, 0.85));
        show(suniti); reset(suniti); place(suniti, 1.75, -9.6, -0.45); bow(suniti, 0.12 * sn); express(suniti, "grief", 0.5 * sn); gaze(suniti, 0, 3.0, KZ, 1);
      } },
    // 2 Uttama sits on the king's lap; little Dhruva comes to the foot of the throne and reaches up to climb too
    { t: B[2][0] - 0.4, z: 1, look: HALL, cam: [[-1.9, 2.9, -2.2], [-1.7, 2.85, -2.9]], at: [[0.3, 2.9, -12.2], [0.3, 2.9, -12.2]], fov: 38, ease: E.out2,
      act: (t) => {
        hallLamps.forEach((l, i) => l.set(1, t, i));
        kingOnThrone(); gaze(king, 0.18, 2.0, KZ + 1.0, 1); express(king, "joy", 1);
        uttamaOnLap(t);
        suruchiBeside(); express(suruchi, "joy", 1); gaze(suruchi, 0.18, 2.2, KZ + 0.86, 1);
        const w = ramp(t, B[2][0] - 0.4, at(2, 0.5), E.out2), reach = ramp(t, at(2, 0.5), at(2, 0.8), E.antic);
        show(dhruva); reset(dhruva); place(dhruva, 0.95, lerp(-9.0, -11.75, w), Math.PI + 0.45);
        if (w < 1) stride(dhruva, t * 7, 0.7 * (1 - w), 0.05);
        arms(dhruva, lerp(0.2, 2.3, reach), 0.15, lerp(0.2, 2.3, reach), 0.15); express(dhruva, "joy", 1);
        gaze(dhruva, 0, 3.2, KZ, 1);
      } },
    // 3a Suruchi turns on him: he may not sit there, not being her son; her arm sends him away
    { t: B[3][0] - 0.4, z: 1, look: HALL, cam: [[1.2, 3.3, -3.8], [1.0, 3.25, -4.4]], at: [[-1.15, 3.2, -12.0], [-1.15, 3.2, -12.0]], fov: 38, ease: E.out2,
      act: (t) => {
        hallLamps.forEach((l, i) => l.set(1, t, i));
        kingOnThrone(); uttamaOnLap(t);
        const turn = ramp(t, B[3][0], at(3, 0.25), E.antic);
        suruchiBeside(); suruchi.root.rotation.y = lerp(0.35, 1.0, turn); express(suruchi, "anger", turn); arms(suruchi, 0.25, 0.2, lerp(0.25, 1.45, turn), lerp(0.2, 0.55, turn));
        show(dhruva); reset(dhruva); place(dhruva, 0.95, -11.75, Math.PI + 0.45); express(dhruva, "fear", turn); arms(dhruva, lerp(2.3, 0.2, turn), 0.15, lerp(2.3, 0.2, turn), 0.15);
        gaze(dhruva, -1.85, 3.0, KZ + 0.95, 1); gaze(suruchi, 0.95, 1.4, -11.75, 1);
      } },
    // 3b the king stays silent: eyes lowered, the boy on his lap
    { t: at(3, 0.62), z: 1, look: HALL, cam: [[0.9, 3.3, -5.6], [0.8, 3.3, -6.0]], at: [[0.1, 3.22, -12.9], [0.1, 3.22, -12.9]], fov: 38, ease: E.out2,
      act: (t) => {
        hallLamps.forEach((l, i) => l.set(1, t, i));
        kingOnThrone(); uttamaOnLap(t);
        king.head.rotation.x = 0.32; setEyes(king, 0.45); express(king, "grief", 0.45);
        suruchiBeside(); suruchi.root.rotation.y = 1.0; express(suruchi, "anger", 0.6);
      } },
    // 4 weeping, Dhruva runs to Suniti; she holds him, then lifts her hand: only the Lord can heal this
    { t: B[4][0] - 0.4, z: 2, look: ROOM, cam: [[2.3, 2.5, 5.0], [2.0, 2.45, 4.4]], at: [[0.2, 2.1, -2.8], [0.2, 2.1, -2.8]], fov: 38, ease: E.out2,
      act: (t) => {
        roomLamps.forEach((l, i) => l.set(1, t, i));
        const run = ramp(t, B[4][0] - 0.4, at(4, 0.3), E.out2), up = ramp(t, at(4, 0.5), at(4, 0.72), E.antic);
        show(dhruva); reset(dhruva); place(dhruva, lerp(3.6, 0.95, run), lerp(-1.6, -2.45, run), -Math.PI / 2 + 0.5);
        if (run < 1) stride(dhruva, t * 8, 0.8 * (1 - run), 0.1);
        express(dhruva, "grief", 1); bow(dhruva, 0.12 * (1 - up)); gaze(dhruva, lerp(-0.4, -0.4, up), lerp(1.4, 5, up), -3.2, 1);
        show(suniti); reset(suniti); place(suniti, -0.45, -3.2, 0.75); express(suniti, "calm", 1);
        bow(suniti, 0.3 * (1 - up)); arms(suniti, 1.0, 0.55, lerp(1.0, 2.6, up), lerp(0.55, 0.1, up));
        gaze(suniti, lerp(0.95, -0.2, up), lerp(1.2, 6, up), lerp(-2.45, -2.0, up), 1);
      } },
    // 5 Narada on the road at dawn, his veena across his chest; he blesses the boy and gives him the mantra
    { t: B[5][0] - 0.4, z: 3, look: DAWN, cam: [[0.9, 2.4, 9.2], [0.7, 2.3, 8.4]], at: [[0.1, 1.9, -0.6], [0.1, 1.9, -0.6]], fov: 38, ease: E.out2,
      act: (t) => {
        const bless = ramp(t, at(5, 0.35), at(5, 0.6), E.antic);
        show(narada); reset(narada); place(narada, -1.0, -1.0, 0.75); express(narada, "joy", 1);
        arms(narada, 1.05, -0.05, lerp(0.75, 1.7, bless), lerp(0.0, 0.1, bless)); gaze(narada, 1.1, 1.3, -0.4, 1);
        show(dhruva); reset(dhruva); place(dhruva, 1.15, -0.35, -0.85); pray(dhruva, ramp(t, at(5, 0.45), at(5, 0.7), E.antic)); gaze(dhruva, -1.0, 2.4, -1.0, 1);
        express(dhruva, "wonder", 0.6 * bless);
        mantra.root.visible = true; mantra.root.position.set(0.1, 0.6, -0.6); mantra.tick(t, ramp(t, at(5, 0.6), B[5][1]));
      } },
    // 6a Madhuvana on the Yamuna: he prays; days and nights pass over the river, harder each month
    { t: B[6][0] - 0.4, z: 4, look: DAY, lookAt: (t) => mixLook(DAY, MNIGHT, 0.5 - 0.5 * Math.cos((t - B[6][0] + 0.4) * 3.2)), cam: [[2.4, 2.6, 9.6], [2.0, 2.5, 8.8]], at: [[0, 1.6, -1.0], [0, 1.6, -1.0]], fov: 40, ease: E.lin,
      act: (t) => {
        yamuna.tick(t * 3);
        show(dhruva); reset(dhruva); place(dhruva, 0, 0, 0.1); pray(dhruva, 1); setEyes(dhruva, 0); mala.visible = true; express(dhruva, "calm", 1);
        seasons.root.visible = true; seasons.tick(t, 1);
        const a = (t - B[6][0] + 0.4) * 3.2;
        sunM.visible = moonM.visible = true;
        sunM.position.set(Math.sin(a) * 18, 6 + Math.cos(a) * 9, -45); moonM.position.set(-Math.sin(a) * 18, 6 - Math.cos(a) * 9, -45);
        sunM.material.opacity = 0.5 * clamp(Math.cos(a) * 3); moonM.material.opacity = 0.5 * clamp(-Math.cos(a) * 3);
      } },
    // 6b then he stood on one foot: close and low, perfectly still and upright, a gold light gathering behind him
    { t: at(6, 0.6), z: 4, look: DIVINE, lookAt: (t) => mixLook(MNIGHT, DIVINE, 0.35), cam: [[1.2, 0.9, 5.2], [1.0, 0.95, 4.8]], at: [[0, 1.35, 0], [0, 1.4, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        yamuna.tick(t);
        show(dhruva); reset(dhruva); place(dhruva, 0, 0, 0.1, 0.06); pray(dhruva, 1); setEyes(dhruva, 0); mala.visible = true; express(dhruva, "calm", 1);
        aura.visible = true; aura.position.set(0, 1.2, -0.6); aura.material.opacity = 0.2 + 0.35 * ramp(t, at(6, 0.6), B[6][1] + 0.3);
      } },
    // 7a the three worlds tremble round the still boy; streaks of light hurry up into the sky
    { t: B[7][0] - 0.4, z: 4, look: DIVINE, lookAt: (t) => mixLook(MNIGHT, DIVINE, 0.35 + 0.25 * win(t, B[7][0], at(7, 0.55), 0.1)), cam: [[3.4, 4.2, 12.4], [3.0, 4.0, 11.6]], at: [[0, 2.2, -2.0], [0, 2.2, -2.0]], fov: 42, ease: E.out2,
      act: (t) => {
        yamuna.tick(t * 2);
        const sh = win(t, B[7][0], at(7, 0.5), 0.1);
        zM.position.set(0.07 * sh * Math.sin(t * 47), 0, 0.06 * sh * Math.sin(t * 39));
        show(dhruva); reset(dhruva); place(dhruva, 0, 0, 0.1, 0.06); pray(dhruva, 1); setEyes(dhruva, 0); mala.visible = true;
        aura.visible = true; aura.position.set(0, 1.2, -0.6); aura.material.opacity = 0.55;
        hurry.root.visible = true; hurry.tick(t, ramp(t, B[7][0], at(7, 0.25)));
      } },
    // 7b and Vishnu came to him: a form of pale gold light before the boy; Dhruva opens his eyes in wonder
    { t: at(7, 0.55), z: 4, look: DIVINE, cam: [[1.4, 2.3, 10.2], [1.2, 2.35, 9.6]], at: [[-0.35, 2.55, 0.0], [-0.35, 2.6, 0.0]], fov: 40, ease: E.out2,
      act: (t) => {
        yamuna.tick(t);
        const come = ramp(t, at(7, 0.55), at(7, 0.85), E.out2);
        vishnu.visible = true; vishnu.position.set(-1.3, lerp(1.0, 0.15, come), 0.2); vishnu.rotation.y = 0.4; vishnu.scale.setScalar(1.35);
        lightMat.opacity = 0.93 * come; vGlow.material.opacity = 0.8 * come; vBlue.material.opacity = 0.4 * come;
        vDisc.spin(t, 2); vHalo.rays.rotation.z = t * 0.3;
        show(dhruva); reset(dhruva); place(dhruva, 0.95, 0, -0.6); mala.visible = true;
        const open = ramp(t, at(7, 0.7), at(7, 0.9));
        setEyes(dhruva, open); pray(dhruva, 1); express(dhruva, "wonder", open); gaze(dhruva, -1.3, 2.8, 0.2, open);
      } },
    // 8 the Pole Star: every light in the sky turns round it; a small light rises up to take its place
    { t: B[8][0] - 0.4, z: 5, look: SKY, noGround: true, cam: [[0.6, 7.2, 5.0], [0.3, 7.6, 3.6]], at: [[0, 8.4, -12], [0, 8.7, -12]], fov: 44, ease: E.io,
      act: (t) => {
        wheel.rotation.z = (t - B[8][0]) * 0.32;
        const up = ramp(t, B[8][0], B[8][1] + 0.3, E.io);
        rising.visible = true; rising.position.set(0, lerp(2.2, 8.4, up), -12); rising.material.opacity = 0.55 * (1 - 0.8 * ramp(t, at(8, 0.85), B[8][1] + 0.3));
        risingMotes.root.visible = true; risingMotes.tick(t, 1 - up * 0.5);
      } },
    // 9 the end card: the small boy low on the forest path, looking up at his star
    { t: B[9][0] - 0.5, z: 0, look: NIGHT, cam: [C9, [3.2, 0.9, 6.4]], at: [A9, [-0.6, 2.1, -0.4]], fov: 42, ease: E.io,
      act: (t) => {
        fireflies.tick(t, 1);
        poleF.position.copy(skyPoint(C9, A9, 3.0, 8.0, 42));
        show(dhruva); reset(dhruva); place(dhruva, -0.6, 0, -Math.PI / 2 + 1.15); mala.visible = true; pray(dhruva, 0.6);
        gaze(dhruva, poleF.position.x, poleF.position.y, poleF.position.z, 1); express(dhruva, "joy", 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const a of actors) setEyes(a, 1);
    mala.visible = false; vishnu.visible = false; vishnu.position.set(0, 0, 0); vishnu.rotation.set(0, 0, 0); vishnu.scale.setScalar(1);
    lightMat.opacity = 0.93; vGlow.material.opacity = 0.8; vBlue.material.opacity = 0.4; vHalo.rays.rotation.z = 0;
    zM.position.set(0, 0, 0); poleF.position.set(-20, 9, -28); wheel.rotation.z = 0;
    mantra.root.visible = false; mantra.tick(t, 0); seasons.root.visible = false; seasons.tick(t, 0); hurry.root.visible = false; hurry.tick(t, 0);
    fireflies.tick(t, 0); risingMotes.root.visible = false; risingMotes.tick(t, 0); rising.visible = false;
    aura.visible = false; sunM.visible = moonM.visible = false;
    s.act(t, u, lt);
    for (let k = 0; k < actors.length; k++) if (actors[k].root.visible) idle(actors[k], t, k);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  const cast = [["Dhruva, five years old", dhruva], ["Uttama, his half-brother", uttama], ["King Uttanapada", king], ["Queen Suruchi", suruchi], ["Queen Suniti, Dhruva's mother", suniti], ["The sage Narada, with his veena", narada]];
  return { scene: st.scene, camera: st.camera, poseAt, cast };
}
