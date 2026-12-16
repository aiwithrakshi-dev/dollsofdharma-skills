// Day 16, Hidden story: Three steps of land (Bhagavata Purana, book 8, chapters 18 to 22).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: the dwarf brahmachari (belt of straw, sacred thread, deerskin, matted locks; rod, umbrella, waterpot) comes
// to Bali's horse sacrifice on the northern bank of the Narmada; Bali washes his feet and offers anything; he asks for
// three paces of land; Shukra warns that he is Vishnu, come to take everything; Bali will not take back his word, and
// queen Vindhyavali brings the golden waterpot for the gift; the Lord covers the earth with one step and the heavens
// with the second; no place is left; Bali asks him to place the third step on his head; the Lord sends him to Sutala,
// desired even by the gods, and promises always to protect him (his discus guards it).
// Vamana is a small dark-blue doll, a Brahmin boy with a topknot, a pale deerskin upper cloth, the sacred thread, an
// umbrella (makeChhatra, v3.6) and a brass waterpot. Trivikrama, the vast form, is never a doll: a crowned form of
// pale gold light with a ring of rays (makeLightForm), rising over the sacrifice ground; the two steps are waves of gold
// light over the earth and through the starry heavens. The third step is a lotus of light coming to rest above Bali's
// bowed head, touching nothing. Garuda's binding (8.21.26) is not staged.
// Bali: a crowned king, dark gold skin, black beard, generous and calm (an asura king who keeps his word: not angry).
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeFire, makeKunda, makeRiver, makeLotus, makeCloud, makeLamp, makePalace, makeBanner, makeVessel, makeMotes, makeChakra, makeLightForm, makeTorrent, makeChhatra, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day016-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zS = st.zone(); // 0 the sacrifice ground on the Narmada's northern bank
  const zE = st.zone(); // 1 the earth from high: the first step
  const zH = st.zone(); // 2 the heavens: the second step
  const zU = st.zone(); // 3 Sutala: the golden hall below the earth
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const GOLDM = metal(C.gold, 0.3);

  // ---- 0 the sacrifice ground: a canopy on four posts over the fire altar, banners, the wide river behind ----
  zS.add(box(120, 0.05, 120, paint(0xb89a64), 0, 0.02, -10));
  const narmada = makeRiver(16, 260, 0x3f7fa8, 0xbfe0f0); narmada.mesh.rotation.z = Math.PI / 2; narmada.mesh.position.set(0, 0.065, -16); zS.add(narmada.mesh);
  const pav = new THREE.Group(); pav.position.set(0, 0, -2.2); zS.add(pav);
  for (const [x, z] of [[-2.6, -2.0], [2.6, -2.0], [-2.6, 2.0], [2.6, 2.0]]) pav.add(cyl(0.09, 0.11, 4.2, lacquer(C.maroon), x, 2.1, z, 10));
  const roof = new THREE.Group(); pav.add(roof); // the canopy top: hidden in the shots where the vast form rises
  roof.add(box(5.8, 0.12, 4.6, lacquer(0xd8a040), 0, 4.25, 0));
  for (let k = 0; k < 14; k++) roof.add(ball(0.08, lacquer(k % 2 ? C.vermilion : 0xfff6e6), -2.6 + k * 0.4, 4.1, 2.3));
  const kunda = makeKunda(0.62); kunda.position.set(0, 0, -2.4); zS.add(kunda);
  const fire = makeFire(0.6); fire.root.position.set(0, 0.47, -2.4); zS.add(fire.root);
  for (const [x, hex] of [[-4.2, C.vermilion], [4.2, 0xf2c84a]]) { const b = makeBanner(hex, 2.4); b.root.position.set(x, 4.6, -3.5); zS.add(b.root); zS.add(cyl(0.05, 0.05, 4.8, lacquer(C.wood), x + 0.0, 2.4, -3.5, 6)); }
  for (const [x, z, h] of [[-9, -6, 7], [9, -7, 7.5], [-12, 2, 7], [12, 3, 7], [-6, 8, 6.5], [7, 9, 6.5]]) { const tr = makeTree(h, 0x3a7a3a); tr.position.set(x, 0, z); zS.add(tr); }
  const smoke = makeMotes({ n: 50, w: 1.2, h: 6, d: 1.2, hex: 0xffd8a0, size: 0.1, rise: 0.6, sway: 0.3 }); smoke.root.position.set(0, 0.8, -2.4); zS.add(smoke.root);
  // the three steps, as three gold lotuses that light up one after another on the ground before Vamana
  const steps = [0, 1, 2].map((k) => { const l = makeLotus(0.32, 0xf2c84a); l.position.set(-0.9 + k * 0.9, 0.03, 2.2); zS.add(l); const g = makeGlow(0xffe0a0, 1.0); g.position.set(-0.9 + k * 0.9, 0.3, 2.2); g.material.opacity = 0.3; zS.add(g); return { l, g }; });
  // the water of the gift: a thin stream from the king's hand into a gold dish on the ground
  const dish = cyl(0.34, 0.26, 0.06, GOLDM, 0, 0.04, 0, 20); zS.add(dish);
  const pour = makeTorrent({ len: 1.25, r: 0.035, n: 6, name: "the water of the gift" }); zS.add(pour.root);
  pour.foam.forEach((b) => b.scale.setScalar(0.6));
  // the vast form: rising out of the boy's place, a crowned form of pale gold light with a ring of rays
  const vast = makeLightForm({ s: 1, hex: 0xfff2cc, glow: 0xffd890, crown: true, halo: true, name: "the vast form of light" }); zS.add(vast.root);
  const flare = makeGlow(0xfff0c0, 10); zS.add(flare);
  // the lotus of light for the third step
  const third = makeLotus(0.5, 0xfff0c0); third.traverse((m) => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ color: 0xffe8b0, transparent: true, opacity: 0.9, fog: false }); m.userData.floats = "the lotus of light"; } }); zS.add(third);
  const thirdGlow = makeGlow(0xffe0a0, 2.2); thirdGlow.material.opacity = 0.45; zS.add(thirdGlow);

  // ---- 1 the earth from high: fields, the river, hills; a ring of gold light runs out to the horizon ----
  zE.add(box(400, 0.05, 400, paint(0x7f9a54), 0, 0.02, -40));
  const eRiver = makeRiver(9, 400, 0x3f7fa8, 0xbfe0f0); eRiver.mesh.rotation.z = Math.PI / 2 + 0.2; eRiver.mesh.position.set(0, 0.065, -30); zE.add(eRiver.mesh);
  for (let k = 0; k < 16; k++) { const f = box(10 + 6 * hash(k, 1), 0.04, 8 + 5 * hash(k, 2), paint(k % 2 ? 0x9ab050 : 0x6f8a44), -60 + (k % 4) * 34 + 8 * hash(k, 3), 0.03, -10 - Math.floor(k / 4) * 26); zE.add(f); }
  for (const [x, z, r, h] of [[-70, -160, 40, 30], [40, -180, 50, 36], [120, -150, 40, 26], [-140, -150, 40, 30]]) { const hl = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), paint(0x8a9ab0)); hl.position.set(x, h / 2 - 1, z); zE.add(hl); }
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, fog: false })); wave.rotation.x = Math.PI / 2; wave.position.set(0, 0.6, -30); zE.add(wave);
  const waveGlow = makeGlow(0xffe0a0, 30); waveGlow.position.set(0, 6, -30); zE.add(waveGlow);

  // ---- 2 the heavens: deep blue with stars, clouds lit gold, the vast form's ring of rays crossing the sky ----
  const clouds = [];
  for (const [x, y, z, s] of [[-14, 6, -30, 3.5], [16, 9, -36, 4], [-6, 14, -50, 5], [10, 2, -24, 3], [-20, -2, -40, 4]]) { const c = makeCloud(s); c.position.set(x, y, z); zH.add(c); clouds.push(c); }
  const heavenRing = makeLightForm({ s: 9, hex: 0xfff2cc, glow: 0xffd890, crown: true, halo: true, name: "the vast form of light" }); heavenRing.root.position.set(0, -14, -60); zH.add(heavenRing.root);
  const hWave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.85, fog: false })); hWave.position.set(0, 4, -40); zH.add(hWave);

  // ---- 3 Sutala: the golden hall; Bali enthroned; the discus turning at the door ----
  zU.add(box(40, 0.05, 40, paint(0x5a3a2a), 0, 0.02, -8));
  zU.add(makePalace());
  const uLamps = [[-1.9, -10.8], [1.9, -10.8], [-1.9, -5.8], [1.9, -5.8], [-1.9, -1.0], [1.9, -1.0]].map(([x, z]) => { const l = makeLamp(1.5); l.root.position.set(x, 0.02, z); zU.add(l.root); return l; });
  const disc = makeChakra(0.75, { hex: C.gold, flame: 0xffd27a }); disc.root.position.set(-0.55, 2.4, -1.0); disc.root.traverse((m) => { if (m.isMesh) m.userData.floats = "Vishnu's discus"; }); zU.add(disc.root);
  const uGlow = makeGlow(0xffe0a0, 4); uGlow.position.set(-0.55, 2.4, -1.0); uGlow.material.opacity = 0.35; zU.add(uGlow);
  const uMotes = makeMotes({ n: 60, w: 6, h: 6, d: 14, hex: 0xffe0a0, size: 0.08, rise: 0.2, sway: 0.4 }); uMotes.root.position.set(0, 0.3, -6); zU.add(uMotes.root);

  // ---- the cast ----
  const bali = makeDoll({ skin: 0x9a6a3e, lower: 0x5a2a7a, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x1a1210, beard: 0x1a1210, tilak: "line", face: "calm", scale: 1.2 });
  bali.crownSlot.add(makeCrown(0.95));
  const vamana = makeDoll({ skin: 0x4a6ac0, lower: 0xf2c84a, upper: 0xd8b88a, hem: 0xc9a050, band: 0x9a8a4a, sashAcross: 0xfff6e6, hair: 0x1a1210, bun: true, tilak: "line", face: "joy", scale: 0.62 });
  const umbrella = makeChhatra(0.9); umbrella.root.position.set(0, -0.66, 0.06); umbrella.root.rotation.x = Math.PI / 2; vamana.armR.add(umbrella.root);
  const kam = makeVessel(0.32, { body: 0xc9903a, lidHex: 0xc9903a }); kam.root.position.set(0, -0.82, 0.04); vamana.armL.add(kam.root);
  const shukra = makeDoll({ skin: 0xd9a070, lower: 0xfff6e6, upper: 0xd9a070, hem: 0xc98a3a, band: 0xc98a3a, sashAcross: 0xfff6e6, hair: 0xf2efe8, beard: 0xf4f1ea, bun: true, tilak: "line", face: "stern", scale: 1.12 });
  const queen = makeDoll({ skin: 0xc8905a, female: true, lower: 0xc0202a, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", face: "calm", scale: 1.0 });
  queen.crownSlot.add(makeCrown(0.75));
  const qPot = makeVessel(0.55, { body: C.gold }); qPot.root.position.set(0, -0.95, 0.12); queen.armL.add(qPot.root);
  const priest = (skin) => makeDoll({ skin, lower: 0xe9a050, upper: skin, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0x2a1a12, bun: true, tilak: "line", face: "calm", scale: 0.95 });
  const priestA = priest(0xc98f5a), priestB = priest(0xb98050);
  const actors = [bali, vamana, shukra, queen, priestA, priestB];
  actors.forEach((a) => st.scene.add(a.root));
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const seat = (d, x, z, yaw = 0, y = 0) => { show(d); reset(d); place(d, x, z, yaw, y); };

  // ---- looks ----
  const GOLDEN = { ...mixLook(LOOKS.gold, LOOKS.day, 0.3), ground: 0xb89a64 };
  const DUSK = { ...LOOKS.dusk, ground: 0xa08058 };
  const NIGHTG = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x6a5a48, key: [0xffd8a0, 2.0], hemi: [0x9aa0d0, 0x2a2020, 0.9], stars: 0.9 };
  const HIGH = { ...LOOKS.day, ground: 0x7f9a54, fog: [0xd8e8f4, 80, 600] };
  const COSMOS = { ...LOOKS.night, top: 0x050a2a, mid: 0x1c2c6a, bot: 0x2a3a80, fog: [0x1c2c62, 60, 400], stars: 1, ground: 0x1c2c62, sun: [0xffffff, 0, [0, 1, 0], 0.1] };
  const SUTALA = { ...LOOKS.gold, top: 0x6a3a1a, mid: 0xd09040, bot: 0x8a5a2a, ground: 0x5a3a2a, key: [0xfff0d0, 2.3] };

  const priests = (t) => {
    seat(priestA, -2.0, -3.6, 0.5, -0.32); pray(priestA, 0.8); setEyes(priestA, 0.2);
    seat(priestB, 2.0, -3.6, -0.5, -0.32); pray(priestB, 0.8); setEyes(priestB, 0.2);
  };
  const baliAt = (x, z, yaw) => { seat(bali, x, z, yaw); express(bali, "calm", 1); };

  const shots = [
    // 0 the hook: dusk on the sacrifice ground; the vast form of light rises behind the fire, rays turning; Bali,
    //   small below it at the altar, looks up; the boy with his umbrella stands at the edge of the light
    { t: 0, z: 0, look: DUSK, cam: [[1.0, 1.5, 11.6], [0.8, 1.6, 10.8]], at: [[0, 3.0, -1.0], [0, 3.1, -1.0]], fov: 40, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1);
        roof.visible = false;
        vast.root.visible = true; vast.root.position.set(0, -0.6, -8.5); vast.rig.scale.setScalar(lerp(2.6, 3.0, ramp(t, 0, B[0][1]))); vast.set(0.85, t);
        baliAt(-1.1, 0.6, 0); gaze(bali, 0, 6, -8.5, 0.9); express(bali, "wonder", 0.8); arms(bali, 0.35, 0.2, 0.35, 0.2);
        seat(vamana, 1.25, 1.2, -0.35); arms(vamana, 0.3, 0.1, 1.45, 0.05); express(vamana, "joy", 1);
      } },
    // 1 the sacrifice: Bali at the fire altar under the canopy, the Bhrigu priests seated on either side
    { t: B[1][0] - 0.4, z: 0, look: GOLDEN, cam: [[0.6, 2.0, 9.6], [0.5, 2.0, 8.8]], at: [[0, 1.95, -0.8], [0, 1.95, -0.8]], fov: 38, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1); smoke.root.visible = true; smoke.tick(t, 0.8);
        baliAt(0, -0.6, 0); arms(bali, 0.9, 0.3, 0.9, 0.3); gaze(bali, 0, 1.0, -2.4, 0.5);
        priests(t);
      } },
    // 2 the boy arrives from the river with his umbrella and waterpot; the king and the priests turn to look
    { t: B[2][0] - 0.4, z: 0, look: GOLDEN, cam: [[-0.8, 1.6, 10.2], [-0.6, 1.6, 9.6]], at: [[-0.5, 1.4, 1.2], [-0.4, 1.4, 1.2]], fov: 38, ease: E.io,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1);
        const w = ramp(t, B[2][0] - 0.4, at(2, 0.75), E.io);
        seat(vamana, lerp(-4.0, -1.3, w), lerp(2.4, 1.7, w), 0); face(vamana, 1.2, -0.4); vamana.root.rotation.y -= 0.6; stride(vamana, (t - B[2][0]) * 7, 1 - ramp(t, at(2, 0.7), at(2, 0.85)), 0.06);
        arms(vamana, 0.3, 0.1, 1.45, 0.05); express(vamana, "joy", 1);
        baliAt(0.7, -0.3, -0.6); gaze(bali, vamana.root.position.x, 1.2, vamana.root.position.z, ramp(t, B[2][0], at(2, 0.3))); express(bali, "wonder", 0.6);
        priests(t);
      } },
    // 3 Bali bows to the boy and offers anything; three gold lotuses light up on the ground: three steps of land
    { t: B[3][0] - 0.4, z: 0, look: GOLDEN, cam: [[0.4, 1.9, 9.8], [0.3, 1.9, 9.2]], at: [[0.2, 1.4, 1.2], [0.2, 1.4, 1.2]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(vamana, 1.3, 1.5, 0); face(vamana, -0.9, 0.9); vamana.root.rotation.y += 1.0; arms(vamana, 0.3, 0.1, 1.45, 0.05); express(vamana, "joy", 1);
        baliAt(-0.9, 0.9, 0); face(bali, 1.3, 1.5); bali.root.rotation.y -= 0.45; bow(bali, 0.45 * ramp(t, B[3][0], at(3, 0.25), E.antic)); arms(bali, 1.0, 0.35, 1.0, 0.35); express(bali, "joy", 0.8);
        gaze(vamana, -0.9, 2.2, 0.9, 0.8);
        steps.forEach((s, k) => { const on = ramp(t, at(3, 0.55 + 0.12 * k), at(3, 0.62 + 0.12 * k)); s.l.visible = on > 0; s.l.scale.setScalar(Math.max(0.01, on)); s.g.visible = on > 0; s.g.material.opacity = 0.35 * on; });
      } },
    // 4 Shukra, the guru, steps in: a warning hand raised to Bali; the boy stands quietly beyond them
    { t: B[4][0] - 0.4, z: 0, look: mixLook(GOLDEN, DUSK, 0.4), cam: [[-0.6, 2.0, 10.2], [-0.5, 2.0, 9.6]], at: [[-0.35, 1.9, 0.2], [-0.35, 1.9, 0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1);
        seat(shukra, -1.5, 0.5, 0); face(shukra, 0.7, 0.2); shukra.root.rotation.y -= 0.55; arms(shukra, 0.3, 0.1, 1.8 * ramp(t, B[4][0], at(4, 0.2), E.antic), 0.2); express(shukra, "fear", 0.6);
        baliAt(0.7, 0.0, 0); face(bali, -1.5, 0.5); bali.root.rotation.y += 0.65; express(bali, "calm", 1); gaze(bali, -1.5, 2.3, 0.5, 0.8);
        seat(vamana, 2.2, -1.0, -0.4); arms(vamana, 0.3, 0.1, 1.45, 0.05); express(vamana, "calm", 1);
      } },
    // 5 Bali keeps his word: queen Vindhyavali holds the golden pot; water runs from the king's hand into the gold dish
    { t: B[5][0] - 0.4, z: 0, look: DUSK, cam: [[-0.3, 1.9, 11.0], [-0.3, 1.9, 10.4]], at: [[-0.3, 1.6, 0.4], [-0.3, 1.6, 0.4]], fov: 38, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1);
        baliAt(-0.7, 0.7, 0); face(bali, 1.2, 1.2); bali.root.rotation.y -= 0.45; arms(bali, 0.3, 0.1, 1.2, 0.05); express(bali, "calm", 1);
        seat(queen, -1.9, -1.3, 0.55); arms(queen, 0.9, 0.05, 0.9, 0.05); express(queen, "calm", 1);
        seat(vamana, 1.2, 1.2, 0); face(vamana, -0.8, 0.6); vamana.root.rotation.y += 0.45; arms(vamana, 0.3, 0.1, 1.45, 0.05); express(vamana, "joy", 1);
        dish.visible = true; dish.position.set(0.25, 0.04, 1.35);
        const flow = ramp(t, at(5, 0.4), at(5, 0.6));
        pour.root.visible = flow > 0; pour.root.position.set(0.25, 1.38, 1.35); pour.set(flow, t);
      } },
    // 6a the boy grows: light pours up out of his place into the vast form; Bali and Shukra look up in wonder
    { t: B[6][0] - 0.4, z: 0, look: DUSK, lookAt: (t) => mixLook(DUSK, LOOKS.gold, ramp(t, B[6][0], at(6, 0.3))), cam: [[0.6, 1.3, 13.2], [0.5, 1.4, 14.0]], at: [[0, 3.6, -0.8], [0, 4.6, -0.8]], fov: 44, ease: E.io,
      act: (t) => {
        const g = ramp(t, B[6][0] - 0.2, at(6, 0.3), E.in2);
        seat(vamana, 1.2, 0.6, 0); arms(vamana, 0.3, 0.1, 1.45, 0.05); vamana.root.visible = g < 0.0005;
        roof.visible = false;
        vast.root.visible = true; vast.root.position.set(1.2, 0, -0.2); vast.rig.scale.setScalar(lerp(0.6, 3.2, g)); vast.set(clamp(g * 2, 0, 1), t);
        flare.visible = true; flare.position.set(1.2, 1.2, 0.6); flare.material.opacity = 0.5 * win(t, B[6][0] - 0.2, at(6, 0.3), 0.15);
        baliAt(-1.4, 1.6, 0.3); gaze(bali, 1.2, 8, -0.2, 0.9); express(bali, "wonder", 1); arms(bali, 0.4, 0.3, 0.4, 0.3);
        seat(shukra, -2.6, 0.4, 0.4); gaze(shukra, 1.2, 8, -0.2, 0.9); express(shukra, "fear", 0.7);
      } },
    // 6b the first step: high over the earth, a ring of gold light runs out across the land to the horizon
    { t: at(6, 0.33), z: 1, look: HIGH, cam: [[0, 46, 40], [0, 44, 34]], at: [[0, 0, -30], [0, 0, -32]], fov: 46, ease: E.io,
      act: (t) => {
        const r = ramp(t, at(6, 0.35), at(6, 0.66), E.out2);
        wave.visible = true; wave.scale.setScalar(2 + 150 * r); wave.material.opacity = 0.9 * (1 - 0.6 * r);
        waveGlow.visible = true; waveGlow.material.opacity = 0.4 * (1 - r); eRiver.tick(t);
      } },
    // 6c the second step: up through the starry heavens; the vast form's ring of rays rises across the sky
    { t: at(6, 0.66), z: 2, look: COSMOS, noGround: true, cam: [[0, 0, 12], [0, 3, 10]], at: [[0, 4, -40], [0, 10, -40]], fov: 50, ease: E.io,
      act: (t) => {
        const r = ramp(t, at(6, 0.66), B[6][1] + 0.3, E.out2);
        heavenRing.root.visible = true; heavenRing.root.position.y = lerp(-26, -12, r); heavenRing.set(1, t);
        hWave.visible = true; hWave.scale.setScalar(4 + 40 * r); hWave.material.opacity = 0.85 * (1 - 0.7 * r);
      } },
    // 7 night: Bali kneels with his head bowed and hands joined; a lotus of light comes down to rest above his crown
    { t: B[7][0] - 0.4, z: 0, look: NIGHTG, cam: [[0.8, 2.9, 9.8], [0.7, 2.9, 9.2]], at: [[0, 2.35, 0.8], [0, 2.45, 0.8]], fov: 38, ease: E.out2,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1);
        baliAt(0, 0.6, 0.15); bali.root.position.y = -0.42; bow(bali, 0.45); pray(bali, 0.95); setEyes(bali, 0.1 + 0.9 * (1 - ramp(t, at(7, 0.3), at(7, 0.5)))); express(bali, "calm", 1);
        const d = ramp(t, at(7, 0.35), at(7, 0.95), E.out2);
        bali.root.updateMatrixWorld(true); const hp = bali.head.getWorldPosition(new THREE.Vector3());
        third.visible = true; third.position.set(hp.x, lerp(hp.y + 4.0, hp.y + 1.3, d), hp.z); third.rotation.y = t * 0.3;
        thirdGlow.visible = true; thirdGlow.position.copy(third.position); thirdGlow.material.opacity = 0.4 * d + 0.1;
      } },
    // 8 Sutala: the golden hall below the earth; Bali enthroned, the queen beside him; Vishnu's discus turns at the door
    { t: B[8][0] - 0.4, z: 3, look: SUTALA, cam: [[1.0, 3.0, 5.4], [0.8, 2.9, 4.4]], at: [[0.2, 2.6, -11], [0.1, 2.7, -11.5]], fov: 38, ease: E.io,
      act: (t) => {
        uLamps.forEach((l, i) => l.set(1, t, i));
        seat(bali, 0, -13.15, 0, 0.9); arms(bali, 0.95, 0.45, 0.95, 0.45); express(bali, "joy", 0.7);
        seat(queen, 1.9, -11.8, -0.35); arms(queen, 0.2, 0.05, 0.2, 0.05); queen.armL.rotation.set(0, 0, 0.22); express(queen, "joy", 0.6);
        disc.root.visible = true; disc.spin(t, 1); uGlow.visible = true;
        uMotes.root.visible = true; uMotes.tick(t, 0.8);
      } },
    // 9 the question: dusk on the empty sacrifice ground; the fire burns, the three gold lotuses glow on the ground
    { t: B[9][0] - 0.5, z: 0, look: DUSK, cam: [[0.4, 1.6, 8.6], [0.5, 1.9, 9.8]], at: [[0, 2.4, 0], [0, 2.6, 0]], fov: 38, ease: E.io,
      act: (t) => {
        fire.root.visible = true; fire.tick(t, 1); smoke.root.visible = true; smoke.tick(t, 0.6);
        steps.forEach((s) => { s.l.visible = true; s.l.scale.setScalar(1); s.g.visible = true; s.g.material.opacity = 0.35; });
        baliAt(-1.2, 0.2, 0.4); gaze(bali, 0, 1.0, 2.2, 0.6); express(bali, "calm", 1); pray(bali, 0.5);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    queen.armL.rotation.set(0, 0, 0.22); roof.visible = true;
    fire.root.visible = false; fire.tick(t, 1); smoke.root.visible = false; smoke.tick(t, 0);
    steps.forEach((s) => { s.l.visible = false; s.l.scale.setScalar(1); s.g.visible = false; s.g.material.opacity = 0.3; });
    dish.visible = false; pour.root.visible = false; pour.set(1, t);
    vast.root.visible = false; vast.rig.scale.setScalar(1); vast.set(1, t); vast.root.position.set(0, 0, 0); flare.visible = false; flare.material.opacity = 0;
    third.visible = false; third.position.set(0, -5, 0); third.rotation.set(0, 0, 0); thirdGlow.visible = false;
    wave.visible = false; wave.scale.setScalar(1); waveGlow.visible = false;
    heavenRing.root.visible = false; heavenRing.root.position.y = -14; heavenRing.set(1, t); hWave.visible = false; hWave.scale.setScalar(1);
    uLamps.forEach((l, i) => l.set(0, t, i)); disc.root.visible = false; disc.spin(t, 1); uGlow.visible = false; uMotes.root.visible = false; uMotes.tick(t, 0);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["King Bali", bali], ["Vamana", vamana], ["Shukra, guru of the asuras", shukra], ["Queen Vindhyavali", queen], ["A Bhrigu priest", priestA], ["Another Bhrigu priest", priestB]] };
}
