// Day 11, Ramayana: Tataka, Rama's first battle (Valmiki, Bala Kanda, sargas 24 to 26).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Tataka is a towering dark yakshi with wild hair, two small fangs and ember eyes: frightening, never obscene. No blow
// lands on screen and the wounds of sarga 26 are not shown: the arrow flies into the dust, light fills the frame, and
// the next shot is the forest freed, flowers falling. Agastya is not shown; his curse is told over the ravaged village.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeMotes, makeCrane, makeFire, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day011-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zE = st.zone(); // 0 the edge of the forest by day
  const zD = st.zone(); // 1 deep in the forest at dusk: Tataka's ground
  const zV = st.zone(); // 2 a ravaged village
  const zG = st.zone(); // 3 the same clearing freed, soft light
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // a gnarled dead tree: a bent trunk and a few bare branches
  function deadTree(h, hex, seed) {
    const g = new THREE.Group(), m = paint(hex);
    const tr = cyl(0.18 * h / 6, 0.42 * h / 6, h, m, 0, h / 2, 0, 9); tr.rotation.z = 0.12 * (hash(seed, 1) - 0.5); g.add(tr);
    for (let k = 0; k < 5; k++) { const L = h * (0.25 + 0.2 * hash(seed, k + 2)), br = cyl(0.04, 0.12 * h / 6, L, m, 0, 0, 0, 6); const a = hash(seed, k + 9) * 6.28, y = h * (0.5 + 0.45 * hash(seed, k + 4)); br.position.set(Math.cos(a) * L * 0.4, y + L * 0.3, Math.sin(a) * L * 0.4); br.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); g.add(br); }
    return g;
  }

  // ---- the edge of the forest by day: a dry path running into dark trees ----
  zE.add(box(80, 0.05, 80, paint(0xa89060), 0, 0.02, -10));
  zE.add(box(3.2, 0.03, 40, paint(0xc8b080), 0, 0.05, -12));
  for (const [x, z, h] of [[-4.2, -8, 9], [4.4, -10, 10], [-6.5, -16, 11], [6.8, -18, 10], [-3.0, -22, 12], [3.2, -26, 12], [-8.5, -4, 8], [8.0, -3, 8]]) { const tr = makeTree(h, 0x1f4a2a, 0.08 * (hash(x, 1) - 0.5)); tr.position.set(x, 0, z); zE.add(tr); }
  for (const [x, z, h, s] of [[-2.2, -14, 6, 1], [2.6, -16, 7, 2], [-1.6, -20, 7, 3]]) { const d = deadTree(h, 0x3a2e28, s); d.position.set(x, 0, z); zE.add(d); }

  // ---- deep forest at dusk ----
  zD.add(box(80, 0.05, 80, paint(0x5a4a3a), 0, 0.02, -10));
  for (let k = 0; k < 30; k++) { const x = (hash(k, 1) - 0.5) * 26, z = -5 - 24 * hash(k, 2); if (Math.abs(x) < 3.4 && z > -12) continue; const d = deadTree(6 + 5 * hash(k, 3), 0x2a2224, k + 20); d.position.set(x, 0, z); zD.add(d); }
  for (const [x, z, s] of [[-4.5, -3, 1.0], [5.0, -5, 1.4], [-6.5, -9, 1.6], [3.8, 2.5, 0.7]]) { const rk = ball(1, paint(0x5a5050), x, s * 0.3, z); rk.scale.set(s * 1.3, s * 0.8, s); zD.add(rk); }
  const dust = makeMotes({ n: 260, w: 12, h: 7, d: 8, hex: 0xb89a70, size: 0.55, rise: 0.25, sway: 1.4 });
  dust.root.position.set(0, 0, -7); zD.add(dust.root);
  const dustNear = makeMotes({ n: 120, w: 9, h: 4, d: 4, hex: 0xa88a60, size: 0.4, rise: 0.15, sway: 1.0 });
  dustNear.root.position.set(0, 0, -2.5); zD.add(dustNear.root);
  const stoneMat = paint(0x6a6058);
  const stones = []; for (let k = 0; k < 26; k++) { const s = ball(0.14 + 0.12 * hash(k, 4), stoneMat); s.userData.floats = "a falling stone"; zD.add(s); stones.push(s); }
  const flash = makeGlow(0xfff0c0, 10); zD.add(flash);
  const shock = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 48), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
  st.scene.add(shock);
  const birds = [0, 1, 2].map(() => { const b = makeCrane(0x3a3438); b.setWings(0, 0); zD.add(b.root); return b; });
  const arrow = makeArrow(); arrow.scale.setScalar(1.2); arrow.traverse((o) => { if (o.isMesh) o.userData.floats = "Rama's arrow"; }); st.scene.add(arrow);
  const trailG = makeGlow(0xfff0b0, 1.4); st.scene.add(trailG);

  // ---- a ravaged village at dusk: broken huts, smoke, an overturned cart wheel ----
  zV.add(box(80, 0.05, 80, paint(0x6a5040), 0, 0.02, -10));
  for (const [x, z, r] of [[-3.6, -5, 0.35], [3.8, -8, -0.5], [-1.0, -12, 0.2]]) { const h = makeHut(1.0); h.position.set(x, 0, z); h.rotation.set(0, r, r * 0.4); zV.add(h); }
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 24), lacquer(C.wood)); wheel.position.set(1.6, 0.1, -2.6); wheel.rotation.x = Math.PI / 2; zV.add(wheel);
  const smoke = makeMotes({ n: 160, w: 10, h: 9, d: 8, hex: 0xffa060, size: 0.35, rise: 0.8, sway: 0.6 });
  smoke.root.position.set(0, 0, -8); zV.add(smoke.root);
  const char = paint(0x1a1414);
  for (const [x, z, h, r] of [[-1.6, -3.4, 2.2, 0.3], [-0.9, -3.8, 1.6, -0.5], [2.4, -4.6, 2.6, 0.2], [0.4, -6.4, 1.8, -0.35]]) { const post = cyl(0.09, 0.12, h, char, x, h / 2, z, 6); post.rotation.z = r; zV.add(post); }
  const fallen = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.0, 18), paint(0x4a3020)); fallen.position.set(-1.2, 0.35, -6.0); fallen.rotation.set(0.3, 0, 1.2); zV.add(fallen);
  const embers = [[-3.6, -5], [3.8, -8], [-1.2, -9]].map(([x, z]) => { const f = makeFire(1.0); f.root.position.set(x + 1.2, 0, z + 1.2); zV.add(f.root); return f; });

  // ---- the clearing freed: the dead trees in soft light, flowers falling ----
  zG.add(box(80, 0.05, 80, paint(0x7a8a48), 0, 0.02, -10));
  for (const [x, z, h] of [[-4.6, -7, 9], [4.8, -9, 10], [-7, -15, 11], [7.2, -16, 10]]) { const tr = makeTree(h, 0x2f9e58); tr.position.set(x, 0, z); zG.add(tr); }
  const petals = makeMotes({ n: 160, w: 9, h: 9, d: 7, hex: 0xffb0c8, size: 0.13, rise: 0, fall: 0.9, sway: 0.5 });
  petals.root.position.set(0, 0.2, -2); zG.add(petals.root);
  const petals2 = makeMotes({ n: 90, w: 9, h: 9, d: 7, hex: 0xffd060, size: 0.11, rise: 0, fall: 0.7, sway: 0.4 });
  petals2.root.position.set(0, 0.2, -2); zG.add(petals2.root);

  // ---- the cast ----
  const DARK = 0x5f86c8, FAIR = 0xf1c08a;
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const staff = cyl(0.04, 0.045, 3.0, lacquer(C.wood), 0, -0.6, 0.08, 8); visva.armL.add(staff);
  const prince = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.85)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const rama = prince(DARK, C.turmeric), laks = prince(FAIR, C.vermilion);
  // Tataka: a towering dark yakshi, wild hair, two small fangs, ember eyes, dark red cloth
  const tataka = makeDoll({ skin: 0x4a3a48, lower: 0x3a1a22, upper: 0x5a2a2a, hem: 0x8a6a2a, band: 0x2a1a1a, hair: 0x1a1216, face: "anger", scale: 1.75 });
  const wild = lacquer(0x1a1216);
  for (let k = 0; k < 9; k++) { const a = -1.3 + (k / 8) * 2.6; const lock = cyl(0.035, 0.09, 0.75 + 0.2 * hash(k, 3), wild, Math.sin(a) * 0.36, 0.12, -0.12 + Math.cos(a) * -0.22, 6); lock.rotation.set(-0.35 + 0.2 * Math.cos(a), 0, -Math.sin(a) * 0.9); lock.position.y = 0.35 - 0.1 * Math.abs(Math.sin(a)); tataka.head.add(lock); }
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), lacquer(0xfff6e6)); f.position.set(sx * 0.07, -0.17, 0.39); f.rotation.x = Math.PI; tataka.head.add(f); }
  const ember = [-1, 1].map((sx) => { const g = makeGlow(0xff5a2a, 0.32); g.position.set(sx * 0.15, 0.03, 0.42); tataka.head.add(g); return g; });
  const actors = [visva, rama, laks, tataka];
  add(...actors);
  const everything = [...actors.map((a) => a.root), arrow, trailG, shock];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAY = { ...LOOKS.day, top: 0x4a86c6, mid: 0xd6e2e6, ground: 0xa89060, fog: [0xc6d2d0, 30, 160] };
  const DUSK = { ...LOOKS.dusk, top: 0x2a1a3a, mid: 0xb0503a, bot: 0x6a2a2a, fog: [0x6a3a30, 18, 110], ground: 0x5a4a3a, key: [0xff9a70, 2.2], hemi: [0xd0a090, 0x2a1a20, 0.85] };
  const DUSK2 = { ...DUSK, mid: 0x8a3a3a, top: 0x1a1030, key: [0xffb080, 1.9], fog: [0x5a3028, 14, 80] };
  const RAVAGED = { ...LOOKS.dusk, top: 0x1a1020, mid: 0x8a3a2a, bot: 0x4a2a22, ground: 0x4a3a30, fog: [0x5a3028, 16, 90], key: [0xff9a60, 1.9], hemi: [0xc08070, 0x1a1016, 0.8], sun: [0xff6a3a, 0.6, [-0.3, 0.12, -0.95], 1.0] };
  const FREED = { ...LOOKS.dawn, top: 0x5a8ad0, mid: 0xffe0b0, ground: 0x7a8a48, key: [0xfff0d0, 2.6] };

  const princes = (t, x0, z0, yaw, walkK = 0) => {
    show(rama, laks);
    reset(rama); place(rama, x0 + 0.7, z0, yaw); express(rama, "calm", 1); if (walkK) stride(rama, t * 5, walkK, 0.05);
    reset(laks); place(laks, x0 - 0.8, z0 - 0.5, yaw); express(laks, "calm", 1); if (walkK) stride(laks, t * 5 + 2, walkK, 0.05);
  };
  const drawBow = (d, dr) => { d.bow.userData.setDraw(dr); arms(d, 1.75, 0.1, 1.2 + 0.5 * dr, 0.3); };
  const tatakaAt = (t, x, z, yaw, k = 1) => {
    show(tataka); reset(tataka); place(tataka, x, z, yaw); express(tataka, "anger", 1);
    arms(tataka, 0.6 + 0.3 * Math.sin(t * 2), 0.5, 0.6 + 0.3 * Math.sin(t * 2 + 1), 0.5);
    ember.forEach((g) => (g.material.opacity = 0.75 * k));
  };
  function rainStones(t, k) {
    stones.forEach((s, i) => {
      const side = i % 2 ? 1 : -1, period = 1.3 + 0.6 * hash(i, 5), u = ((t / period + hash(i, 6)) % 1);
      s.visible = k > 0.05;
      s.position.set(side * (1.9 + 2.6 * hash(i, 7)), lerp(9, 0.2, u * u), -2.5 - 5 * hash(i, 8) + (i % 3 === 0 ? 5.5 : 0));
    });
  }

  const shots = [
    // 0 the hook: dusk among dead trees; Rama with his bow lowered, a towering dark shape with ember eyes in the dust beyond
    { t: 0, z: 1, look: DUSK, cam: [[2.6, 2.1, 7.8], [2.3, 2.05, 7.0]], at: [[0.4, 3.0, -3.0], [0.4, 3.0, -3.0]], fov: 38, ease: E.out2,
      act: (t) => {
        dust.tick(t, 0.6);
        show(rama); reset(rama); place(rama, 0.3, 1.4, Math.PI - 0.55); express(rama, "stern", 1); arms(rama, 0.5, 0.1, 0.2, 0.1); gaze(rama, 0.8, 4.0, -8, 1);
        tatakaAt(t, 0.6, -10.5, 0.15, 1);
      } },
    // 1 into a dreadful forest: by day the sage leads the two princes down a dry path towards dark trees
    { t: B[1][0] - 0.4, z: 0, look: DAY, cam: [[0.6, 2.7, 6.2], [0.5, 2.65, 5.4]], at: [[0, 2.1, -3.0], [0, 2.1, -3.0]], fov: 36, ease: E.lin,
      act: (t) => {
        const w = ramp(t, B[1][0] - 0.4, B[1][1] + 0.8, E.lin);
        show(visva); reset(visva); place(visva, 0.0, lerp(-5.0, -2.4, w), 0); stride(visva, t * 5, 0.8, 0.04); express(visva, "calm", 1);
        princes(t, -0.15, lerp(-6.4, -3.8, w), 0, 1); rama.root.position.x = 1.1; laks.root.position.x = -1.2;
        gaze(rama, 3, 3, 0, 0.5); gaze(laks, -3, 3, 0, 0.5);
      } },
    // 2 here lives Tataka: the sage points into the trees; she rises from the dust, ember eyes, a thousand elephants strong
    { t: B[2][0] - 0.4, z: 1, look: DUSK2, cam: [[0.4, 2.2, 9.6], [0.3, 2.4, 8.6]], at: [[0, 3.0, -3.0], [0, 3.1, -3.0]], fov: 38, ease: E.out2,
      act: (t) => {
        dust.tick(t, 1); dustNear.tick(t, 0.5);
        tatakaAt(t, 0, -3.4, 0, ramp(t, B[2][0], B[2][0] + 1.0));
        tataka.root.position.y = lerp(-1.4, 0, ramp(t, B[2][0] - 0.4, B[2][0] + 1.6, E.out2));
      } },
    // 3 cursed, a man-eater, ravaging the land: a burnt village at dusk, broken huts, smoke rising
    { t: B[3][0] - 0.4, z: 2, look: RAVAGED, cam: [[2.4, 3.2, 9.6], [1.6, 3.0, 8.4]], at: [[0, 1.6, -5.0], [0, 1.6, -5.0]], fov: 36, ease: E.lin,
      act: (t) => { smoke.tick(t, 1); embers.forEach((f) => f.tick(t)); } },
    // 4 Rama hesitated: close, his bow lowered, troubled, eyes down; Lakshmana beside him
    { t: B[4][0] - 0.4, z: 1, look: DUSK, cam: [[0.2, 2.5, 5.2], [0.1, 2.45, 4.6]], at: [[0, 2.0, 0.0], [0, 2.0, 0.0]], fov: 36, ease: E.out2,
      act: (t) => {
        dust.tick(t, 0.3);
        show(rama); reset(rama); place(rama, 0, 0, 0.15); express(rama, "grief", ramp(t, B[4][0], B[4][0] + 0.8)); arms(rama, 0.3, 0.12, 0.15, 0.1); bow(rama, 0.12);
        gaze(rama, 0.4, 0.2, 3, ramp(t, at(4, 0.4), at(4, 0.7)));
      } },
    // 5 to protect the people: the sage close, firm, his hand raised to Rama
    { t: B[5][0] - 0.4, z: 1, look: DUSK, cam: [[1.4, 2.9, 8.4], [1.2, 2.85, 7.7]], at: [[-0.3, 2.3, -0.5], [-0.3, 2.3, -0.5]], fov: 36, ease: E.out2,
      act: (t) => {
        dust.tick(t, 0.3);
        show(visva, rama);
        reset(visva); place(visva, -1.0, -0.8, 0.6); express(visva, "calm", 1); arms(visva, 0.3, 0.05, 0.5 + 0.8 * ramp(t, B[5][0], B[5][0] + 0.8, E.antic), 0.2); gaze(visva, 1.0, 2.2, 0.2, 1);
        reset(rama); place(rama, 0.75, 0.3, -0.75); express(rama, "calm", 1); arms(rama, 0.3, 0.1, 0.2, 0.1); gaze(rama, -1.0, 2.6, -0.8, 1);
      } },
    // 6 his father's word: Rama raises the bow and the string thunders; a ring of sound, birds burst from the trees
    { t: B[6][0] - 0.4, z: 1, look: DUSK, cam: [[-1.6, 2.6, 7.6], [-1.4, 2.5, 6.8]], at: [[0.2, 2.2, -0.4], [0.2, 2.2, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        dust.tick(t, 0.3);
        const up = ramp(t, at(6, 0.35), at(6, 0.6), E.antic), tw = at(6, 0.72);
        show(rama, laks);
        reset(rama); place(rama, 0.4, 0, 0.05); express(rama, "calm", 1);
        if (up < 1) arms(rama, 0.3 + 1.45 * up, 0.1, 0.2 + 1.0 * up, 0.3); else drawBow(rama, t < tw ? ramp(t, at(6, 0.6), tw) : 0);
        reset(laks); place(laks, -0.75, -1.0, 0.35); express(laks, "calm", 1); arms(laks, 0.5, 0.1, 0.2, 0.1); gaze(laks, 0.4, 2.2, 0, 0.7);
        const r = ramp(t, tw, tw + 0.9, E.out2);
        if (t > tw) { shock.visible = true; shock.position.set(0.45, 2.15, 1.2); shock.scale.setScalar(1 + 9 * r); shock.material.opacity = 0.6 * (1 - r); shock.rotation.set(0, -0.25, 0); }
        birds.forEach((b, i) => { if (t < tw) return; const u = ramp(t, tw + 0.1 * i, tw + 2.4 + 0.1 * i, E.lin); b.root.visible = true; b.root.position.set(-4 + 3.5 * i, 5 + 6 * u, -8 - 2 * i); b.root.rotation.y = 0.6; b.setWings(0, 0.6 * Math.sin(t * 12 + i)); });
      } },
    // 7a Tataka came roaring: she strides out of the dust towards the princes, arms swinging
    { t: B[7][0] - 0.4, z: 1, look: DUSK2, cam: [[0.6, 2.2, 8.4], [0.6, 2.1, 9.4]], at: [[0, 3.2, -4.0], [0, 3.2, -4.0]], fov: 40, ease: E.lin,
      act: (t) => {
        dust.tick(t, 1); dustNear.tick(t, 1);
        const w = ramp(t, B[7][0] - 0.4, at(7, 0.5), E.lin);
        tatakaAt(t, 0, lerp(-8, -3.6, w), 0, 1); stride(tataka, t * 4, 1, 0.12);
        arms(tataka, 1.0 + 0.5 * Math.sin(t * 4), 0.6, 1.0 + 0.5 * Math.sin(t * 4 + Math.PI), 0.6);
      } },
    // 7b vanishing by magic, raining stones: high and wide, a cloud of dust where she was, stones falling round the princes
    { t: at(7, 0.5), z: 1, look: DUSK2, cam: [[0.0, 8.6, 11.0], [0.0, 8.2, 10.2]], at: [[0, 1.2, -2.0], [0, 1.2, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        dust.tick(t, 1); dustNear.tick(t, 1); rainStones(t, 1);
        princes(t, -0.1, 1.2, 0.0); drawBow(rama, 0.4); drawBow(laks, 0.4); gaze(rama, 0, 3, -6, 0.6); gaze(laks, 0, 3, -6, 0.6);
      } },
    // 8a by sound alone: Rama, close, eyes shut, the bow drawn to the full
    { t: B[8][0] - 0.4, z: 1, look: DUSK2, cam: [[1.1, 2.6, 5.4], [0.9, 2.55, 4.8]], at: [[0, 2.1, 0.0], [0, 2.1, 0.0]], fov: 36, ease: E.out2,
      act: (t) => {
        dust.tick(t, 0.6);
        show(rama); reset(rama); place(rama, 0, 0, -1.05); express(rama, "calm", 1); drawBow(rama, ramp(t, B[8][0], at(8, 0.4)));
        setEyes(rama, lerp(1, 0.08, ramp(t, B[8][0] + 0.3, B[8][0] + 0.9)));
      } },
    // 8b one arrow: it flies into the dust, a burst of light fills the dark trees
    { t: at(8, 0.55), z: 1, look: DUSK2, cam: [[1.4, 2.6, 6.0], [1.4, 2.7, 6.6]], at: [[0, 2.6, -6.0], [0, 2.7, -6.0]], fov: 36, ease: E.lin,
      act: (t) => {
        dust.tick(t, 1 - 0.7 * ramp(t, at(8, 0.8), B[9][0]));
        const fly = ramp(t, at(8, 0.55), at(8, 0.72), E.in2);
        if (fly < 1) { arrow.visible = true; arrow.position.set(0, 2.4, lerp(1.0, -9, fly)); arrow.rotation.set(0, Math.PI, 0); trailG.visible = true; trailG.position.copy(arrow.position); trailG.position.z += 0.6; trailG.material.opacity = 0.5; }
        flash.visible = true; flash.position.set(0, 3, -9); flash.material.opacity = 0.9 * win(t, at(8, 0.7), at(8, 1.0) + 0.6, 0.15);
      } },
    // 9 was Rama right: the forest freed, soft light, flowers falling; the sage's hand on Rama's head, Lakshmana beside
    { t: B[9][0] - 0.5, z: 3, look: FREED, cam: [[0.4, 3.0, 10.6], [0.4, 3.1, 11.4]], at: [[0, 2.2, -0.6], [0, 2.25, -0.6]], fov: 36, ease: E.io,
      act: (t) => {
        petals.tick(t, 1); petals2.tick(t, 1);
        show(visva, rama, laks);
        reset(visva); place(visva, -1.1, -1.1, 0.5); express(visva, "joy", 1); arms(visva, 0.3, 0.05, 1.15, 0.45); gaze(visva, 0.5, 2.0, -0.2, 1);
        reset(rama); place(rama, 0.45, -0.25, -0.35); express(rama, "calm", 1); pray(rama, 1); bow(rama, 0.15);
        reset(laks); place(laks, 1.75, -0.9, -0.4); express(laks, "joy", 1); arms(laks, 0.3, 0.1, 0.2, 0.1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    for (const d of [rama, laks]) d.bow.userData.setDraw(0);
    ember.forEach((g) => (g.material.opacity = 0));
    dust.tick(t, 0); dustNear.tick(t, 0); smoke.tick(t, 0); petals.tick(t, 0); petals2.tick(t, 0);
    stones.forEach((s) => (s.visible = false));
    flash.visible = false; shock.visible = false; shock.scale.setScalar(1); shock.rotation.set(0, 0, 0);
    birds.forEach((b) => (b.root.visible = false));
    arrow.position.set(0, 0, 0); arrow.rotation.set(0, 0, 0); trailG.material.opacity = 0;
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Rama", rama], ["Lakshmana", laks], ["Vishvamitra", visva], ["Tataka", tataka]] };
}
