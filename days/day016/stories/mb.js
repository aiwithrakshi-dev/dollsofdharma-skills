// Day 16, Mahabharata: I see only the bird (Adi Parva, Sambhava Parva, sections 134 and 135 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: Drona sets an artificial bird on the top of a tree; Yudhishthira sees "the tree, myself, my brothers, and the
// bird" and is told to stand apart; Duryodhana, Bhima and the rest give the same answer; Arjuna sees the bird only, then
// only its head; "Shoot"; the arrow strikes off the head and brings it down; Drona clasps him and thinks Drupada beaten.
// The target is a carved and painted toy parrot of Channapatna lacquer on a bare branch at the top of the tree: what the
// arrow strikes off is a wooden head. Nothing living is harmed. Line 6 is "what Arjuna sees": a dark void in which only
// the bird is lit, then only its head.
// Drona: dark, lean, grey-bearded, a Brahmana's white cloth (as on Days 14 and 15). The princes as on Day 15.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeMotes, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day016-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zF = st.zone(); // 0 the forest training ground
  const zV = st.zone(); // 1 what Arjuna sees: a dark void, only the bird lit
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the carved toy parrot (green lacquer, red beak, yellow breast) on a perch; its head can be struck off ----
  const makeBird = () => {
    const root = new THREE.Group();
    const G = lacquer(0x2e9a4a), Y = lacquer(0xf2c84a), R = lacquer(0xd8302a), K = lacquer(C.ink), W = lacquer(0xfff6e6);
    const body = ball(1, G, 0, 0.32, 0); body.scale.set(0.24, 0.3, 0.34); root.add(body);
    const breast = ball(1, Y, 0, 0.3, 0.12); breast.scale.set(0.18, 0.22, 0.2); root.add(breast);
    for (const sx of [-1, 1]) { const w = ball(1, lacquer(0x1f7a3a), sx * 0.2, 0.36, -0.05); w.scale.set(0.06, 0.2, 0.28); w.rotation.x = 0.3; root.add(w); }
    const tail = box(0.16, 0.04, 0.5, lacquer(0x1f7a3a), 0, 0.18, -0.42); tail.rotation.x = 0.5; root.add(tail);
    for (const sx of [-1, 1]) root.add(cyl(0.02, 0.02, 0.14, Y, sx * 0.08, 0.06, 0.02, 6));
    const head = new THREE.Group(); head.position.set(0, 0.62, 0.12); root.add(head);
    head.add(ball(0.17, G, 0, 0, 0));
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), R); beak.rotation.x = Math.PI / 2 + 0.5; beak.position.set(0, -0.03, 0.18); head.add(beak);
    for (const sx of [-1, 1]) { head.add(ball(0.045, W, sx * 0.1, 0.04, 0.11)); head.add(ball(0.025, K, sx * 0.115, 0.045, 0.135)); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 18), R); ring.rotation.x = Math.PI / 2; ring.position.y = -0.12; head.add(ring);
    const perch = cyl(0.04, 0.04, 0.7, lacquer(C.wood), 0, 0, 0, 8); perch.rotation.z = Math.PI / 2; root.add(perch);
    return { root, head };
  };
  const ARROWM = (a, name) => { a.traverse((o) => { if (o.isMesh) o.userData.floats = name; }); return a; };

  // ---- 0 the training ground: a grassy clearing ringed with trees; the target tree with a bare top branch ----
  zF.add(box(120, 0.05, 120, paint(0x6f9a44), 0, 0.02, -10));
  const TX = 9.0, TZ = -3.0, TH = 5.6; // the target tree
  const tTree = makeTree(TH, 0x2f7a3a); tTree.position.set(TX, 0, TZ); zF.add(tTree);
  const branch = cyl(0.06, 0.09, 1.3, lacquer(C.wood), TX + 0.15, TH * 1.08 + 0.35, TZ, 8); branch.rotation.z = -0.12; zF.add(branch);
  const BIRD_Y = TH * 1.08 + 1.0;
  const bird = makeBird(); bird.root.position.set(TX + 0.22, BIRD_Y, TZ); bird.root.rotation.y = -0.9; zF.add(bird.root);
  const HEAD0 = bird.head.position.clone();
  for (const [x, z, h, leaf] of [[-8, -6, 8, 0x2c6a3a], [-12, -14, 9, 0x2f7a3a], [10, -12, 9, 0x2c6a3a], [-4, -18, 10, 0x2f7a3a], [6, -20, 10, 0x2c6a3a], [13, -2, 8, 0x2f7a3a], [-14, 2, 8, 0x2c6a3a], [0, -26, 11, 0x2f7a3a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zF.add(tr); }
  const hut = makeHut(1.1); hut.position.set(-7.5, 0, -13); zF.add(hut);
  // the archers' mark: a line of white stones on the grass
  for (let k = 0; k < 9; k++) zF.add(ball(0.09, lacquer(0xf4f1e4), -4 + k * 0.6, 0.06, 2.0));
  const dapple = makeMotes({ n: 60, w: 14, h: 6, d: 10, hex: 0xfff2c0, size: 0.1, rise: 0.15, sway: 0.4 }); dapple.root.position.set(0, 0.5, -3); zF.add(dapple.root);
  const headOnGrass = makeBird().head; headOnGrass.position.set(TX - 0.6, 0.18, TZ + 1.4); headOnGrass.rotation.set(0.4, 0.8, 1.3); zF.add(headOnGrass);

  // ---- 1 the void: dark, a single shaft of light on the bird ----
  const vBird = makeBird(); vBird.root.position.set(0, 0, 0); vBird.root.rotation.y = -0.7; zV.add(vBird.root);
  const spot = new THREE.SpotLight(0xfff0d0, 60, 14, 0.42, 0.5, 1.4); spot.position.set(-1.5, 6, 3); spot.target.position.set(0, 0.4, 0); zV.add(spot, spot.target);
  const vGlow = makeGlow(0xfff0c0, 2.4); vGlow.position.set(0, 0.5, -1.2); vGlow.material.opacity = 0.25; zV.add(vGlow);

  // ---- arrows ----
  const shot = ARROWM(makeArrow(), "Arjuna's arrow"); zF.add(shot);

  // ---- the cast ----
  const drona = makeDoll({ skin: 0x7e5234, lower: 0xf3ead8, upper: 0x7e5234, hem: 0xc98a3a, band: 0xc98a3a, sashAcross: 0xf6f0e2, hair: 0xb9b2a6, beard: 0xd2ccc2, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  const prince = (skin, lower, o = {}) => { const d = makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", scale: 1.0, ...o }); d.crownSlot.add(makeCrown(0.8)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const arjuna = prince(0xc99062, 0x2a6a9a);
  const yudhi = prince(0xf1c08a, 0xfff6e6, { face: "calm" });
  const bhima = prince(0xe9b07a, C.maroon);
  const duryo = prince(0xf3c896, C.turmeric, { hem: C.maroon, band: C.maroon });
  const guest = prince(0xa8724a, 0x3a7a6a); // a prince from another land
  const actors = [drona, arjuna, yudhi, bhima, duryo, guest];
  actors.forEach((a) => st.scene.add(a.root));
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const seat = (d, x, z, yaw = 0, y = 0) => { show(d); reset(d); place(d, x, z, yaw, y); };

  // ---- looks ----
  const MORN = { ...mixLook(LOOKS.dawn, LOOKS.day, 0.6), ground: 0x6f9a44, sun: [0xfffbe8, 1, [0.5, 0.45, -0.74], 0.9] };
  const SKY = { ...LOOKS.day, top: 0x3a86d8, mid: 0xbfe2f6, ground: 0x6f9a44 };
  const VOID = { ...LOOKS.night, top: 0x020208, mid: 0x0a0a16, bot: 0x050508, fog: [0x05050a, 30, 200], key: [0xfff0d0, 0.9], hemi: [0x40405a, 0x0a0a10, 0.35], sun: [0xffffff, 0, [0, 1, 0], 0.1], stars: 0, ground: 0x0a0a10 };
  const GOLDEN = { ...mixLook(LOOKS.gold, LOOKS.day, 0.35), ground: 0x7f9a44 };
  const DUSK = { ...mixLook(LOOKS.dusk, LOOKS.gold, 0.35), ground: 0x7a7a40 };

  // aiming: a doll in profile drawing towards the tree; draw 0..1
  const aim = (d, draw, cheat = 0.5) => {
    face(d, TX, TZ); d.root.rotation.y -= cheat; // faces the tree, cheated towards the lens
    arms(d, 1.5, 0.0, 1.45 - 0.15 * draw, -0.55 * draw);
    if (d.bow.userData.setDraw) d.bow.userData.setDraw(draw);
    gaze(d, TX, BIRD_Y, TZ, 1);
  };
  const standAside = (d, x, z, k) => { seat(d, x, z, 0); face(d, TX, TZ); d.root.rotation.y -= 0.9; bow(d, 0.12); express(d, "grief", 0.35); arms(d, 0.15, 0.05, 0.15, 0.05); gaze(d, TX, BIRD_Y, TZ, 0.4); };
  const dronaPoint = (x, z, up = 1) => { seat(drona, x, z, 0); face(drona, TX, TZ); drona.root.rotation.y -= 0.6; arms(drona, 0.25, 0.1, 2.3 * up, 0.15); gaze(drona, TX, BIRD_Y, TZ, 0.8); };

  const shots = [
    // 0 the hook: over Arjuna's shoulder as he draws, far across the clearing the carved parrot on the treetop
    { t: 0, z: 0, look: MORN, cam: [[-6.6, 1.7, 4.6], [-6.2, 1.75, 4.35]], at: [[TX + 0.2, BIRD_Y - 0.4, TZ], [TX + 0.2, BIRD_Y - 0.2, TZ]], fov: 40, ease: E.out2,
      act: (t) => {
        seat(arjuna, -1.4, 1.5, 0); aim(arjuna, ramp(t, 0.1, at(0, 0.6), E.io), 0); express(arjuna, "calm", 1);
        dapple.root.visible = true; dapple.tick(t, 0.7);
      } },
    // 1 the target: low under the tree, looking up the trunk to the carved parrot on its bare branch against the sky
    { t: B[1][0] - 0.4, z: 0, look: SKY, cam: [[TX - 4.2, 1.2, TZ + 7.6], [TX - 3.4, 1.4, TZ + 6.8]], at: [[TX + 0.1, BIRD_Y - 1.4, TZ], [TX + 0.2, BIRD_Y - 0.6, TZ]], fov: 40, ease: E.io, dof: 0.6,
      act: (t) => { dapple.root.visible = true; dapple.tick(t, 0.5); } },
    // 2 Yudhishthira at the mark, bow raised; Drona at his shoulder asks what he sees
    { t: B[2][0] - 0.4, z: 0, look: MORN, cam: [[2.6, 1.95, 9.4], [2.3, 1.95, 8.8]], at: [[-1.5, 1.85, 1.2], [-1.5, 1.85, 1.2]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(yudhi, -1.2, 1.5, 0); aim(yudhi, 0.5, 0.75); express(yudhi, "calm", 1);
        seat(drona, -2.9, 0.4, 0); face(drona, -1.2, 1.5); drona.root.rotation.y += 0.5; arms(drona, 0.25, 0.1, 0.5, 0.15); gaze(drona, -1.2, 2.0, 1.5, 0.9);
      } },
    // 3 "Stand aside": Drona's arm sweeps out; Yudhishthira lowers his bow and turns away, head bowed
    { t: B[3][0] - 0.4, z: 0, look: MORN, cam: [[2.4, 2.1, 10.8], [2.2, 2.1, 10.2]], at: [[-1.4, 1.9, 1.0], [-1.4, 1.9, 1.0]], fov: 38, ease: E.io,
      act: (t) => {
        const go = ramp(t, at(3, 0.35), B[3][1] + 0.3, E.io);
        seat(yudhi, lerp(-1.2, 0.4, go), lerp(1.5, 2.6, go), 0); face(yudhi, 3.0, 4.0); yudhi.root.rotation.y = lerp(yudhi.root.rotation.y - 0.9, yudhi.root.rotation.y, go);
        stride(yudhi, (t - B[3][0]) * 6, go * (1 - ramp(t, B[3][1], B[3][1] + 0.3)), 0.06); bow(yudhi, 0.15); express(yudhi, "grief", 0.5);
        seat(drona, -2.9, 0.4, 0); face(drona, -1.2, 1.5); drona.root.rotation.y += 0.5; arms(drona, 0.25, 0.1, 1.2 * ramp(t, B[3][0], at(3, 0.3), E.antic), 0.9); express(drona, "stern", 0.8);
        gaze(drona, yudhi.root.position.x, 2.0, yudhi.root.position.z, 0.8);
      } },
    // 4 the others stand apart in a row, bows lowered: Bhima, Duryodhana, a prince of another land, Yudhishthira
    { t: B[4][0] - 0.4, z: 0, look: MORN, cam: [[0.6, 2.5, 14.8], [0.8, 2.4, 13.8]], at: [[1.0, 1.7, 1.2], [1.0, 1.7, 1.2]], fov: 38, ease: E.io,
      act: (t) => {
        standAside(bhima, -1.2, 1.6, 0); standAside(duryo, 0.4, 0.8, 1); standAside(guest, 2.0, 1.4, 2); standAside(yudhi, 3.4, 0.5, 3);
        duryo.root.rotation.y -= 0.2; express(duryo, "anger", 0.4);
        const nod = win(t, at(4, 0.1), at(4, 0.9), 0.2);
        [bhima, duryo, guest].forEach((d, i) => { d.head.rotation.x += 0.15 * nod * Math.sin(t * 6 + i); });
      } },
    // 5 Arjuna steps to the mark and draws, side-on, aiming across the frame towards the tree on the right
    { t: B[5][0] - 0.4, z: 0, look: MORN, cam: [[2.6, 1.9, 9.0], [2.3, 1.9, 8.4]], at: [[-1.6, 1.85, 1.3], [-1.6, 1.85, 1.3]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(arjuna, -1.4, 1.5, 0); aim(arjuna, ramp(t, B[5][0], at(5, 0.5), E.io), 0.75); express(arjuna, "calm", 1);
        dapple.root.visible = true; dapple.tick(t, 0.5);
      } },
    // 6 what Arjuna sees: the dark, and in it only the bird; the lens closes in until only its head fills the light
    { t: B[6][0] - 0.4, z: 1, look: VOID, noGround: true, cam: [[-0.9, 0.55, 3.6], [-0.35, 0.72, 1.35]], at: [[0, 0.42, 0], [0.02, 0.66, 0.1]], fov: 36, ease: E.io, dof: 0.4,
      act: (t) => { vGlow.material.opacity = 0.18 + 0.1 * ramp(t, B[6][0], B[6][1]); } },
    // 7a "Shoot": Arjuna at full draw, Drona behind him with a hand raised
    { t: B[7][0] - 0.4, z: 0, look: MORN, cam: [[2.4, 2.0, 10.6], [2.2, 2.0, 10.0]], at: [[-2.0, 1.95, 1.0], [-2.0, 1.95, 1.0]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(arjuna, -1.4, 1.5, 0); aim(arjuna, 1, 0.75); express(arjuna, "calm", 1);
        seat(drona, -3.2, 0.1, 0); face(drona, TX, TZ); drona.root.rotation.y -= 0.5; arms(drona, 0.3, 0.1, 2.2 * ramp(t, B[7][0], at(7, 0.15), E.antic), 0.2); express(drona, "joy", 0.8); gaze(drona, TX, BIRD_Y, TZ, 0.7);
      } },
    // 7b the treetop: the arrow flies in from the left and strikes the carved head off; it tumbles down out of frame
    { t: at(7, 0.33), z: 0, look: SKY, cam: [[TX - 2.6, BIRD_Y - 0.5, TZ + 3.2], [TX - 2.5, BIRD_Y - 0.6, TZ + 3.0]], at: [[TX + 0.2, BIRD_Y + 0.3, TZ], [TX + 0.2, BIRD_Y + 0.1, TZ]], fov: 38, ease: E.io, dof: 0.5,
      act: (t) => {
        const hit = at(7, 0.5), f = ramp(t, at(7, 0.36), hit, E.lin);
        const from = new THREE.Vector3(TX - 5.5, BIRD_Y - 0.6, TZ + 2.2), to = new THREE.Vector3(TX + 0.22, BIRD_Y + 0.62, TZ + 0.1);
        if (t < hit + 0.25) {
          shot.visible = t > at(7, 0.36);
          const p = from.clone().lerp(to, f); const past = Math.max(0, t - hit) * 6;
          p.add(to.clone().sub(from).normalize().multiplyScalar(past));
          shot.position.copy(p).add(to.clone().sub(from).normalize().multiplyScalar(-1.4)); shot.lookAt(to.clone().add(to.clone().sub(from)));
        }
        const dt = Math.max(0, t - hit);
        bird.head.position.set(HEAD0.x + 0.9 * dt, HEAD0.y + 1.2 * dt - 4.9 * dt * dt, HEAD0.z + 0.3 * dt);
        bird.head.rotation.set(5 * dt, 0, -7 * dt);
        bird.head.visible = bird.head.position.y > -8;
      } },
    // 8 golden light: Drona clasps Arjuna to his chest; the wooden head lies in the grass by the tree behind them
    { t: B[8][0] - 0.4, z: 0, look: GOLDEN, cam: [[-1.2, 2.0, 9.6], [-1.0, 2.0, 9.0]], at: [[0.6, 1.9, -0.6], [0.6, 1.9, -0.6]], fov: 38, ease: E.out2,
      act: (t) => {
        bird.head.visible = false; headOnGrass.visible = true;
        const c = ramp(t, B[8][0], at(8, 0.35), E.io);
        seat(drona, -0.2, -0.6, 0); face(drona, 1.3, -0.3); drona.root.rotation.y -= 0.45;
        arms(drona, lerp(0.3, 1.25, c), lerp(0.1, 0.55, c), lerp(0.3, 1.25, c), lerp(0.1, 0.55, c)); express(drona, "joy", 1);
        seat(arjuna, 1.3, -0.3, 0); face(arjuna, -0.2, -0.6); arjuna.root.rotation.y += 0.45; bow(arjuna, 0.12 * c); arms(arjuna, 0.25, 0.05, 0.25, 0.05); express(arjuna, "joy", 0.8);
        gaze(drona, 1.3, 2.0, -0.3, 0.8); gaze(arjuna, -0.2, 2.3, -0.6, 0.7);
        dapple.root.visible = true; dapple.tick(t, 0.6);
      } },
    // 9 the question: dusk; Arjuna alone at the mark, bow lowered, the headless parrot on its branch far behind
    { t: B[9][0] - 0.5, z: 0, look: DUSK, cam: [[2.6, 1.6, 9.4], [2.8, 1.8, 10.6]], at: [[-0.4, 2.9, 0.2], [-0.4, 3.1, 0.2]], fov: 38, ease: E.io,
      act: (t) => {
        bird.head.visible = false; headOnGrass.visible = true;
        seat(arjuna, -0.6, 0.8, 0); face(arjuna, TX, TZ); arjuna.root.rotation.y -= 0.9; arms(arjuna, 0.2, 0.05, 0.2, 0.05); express(arjuna, "calm", 1); gaze(arjuna, TX, BIRD_Y, TZ, 0.6);
        dapple.root.visible = true; dapple.tick(t, 0.8);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); d.armL.rotation.y = 0; d.armR.rotation.y = 0; if (d.bow && d.bow.userData.setDraw) d.bow.userData.setDraw(0); }
    bird.head.position.copy(HEAD0); bird.head.rotation.set(0, 0, 0); bird.head.visible = true; headOnGrass.visible = false;
    shot.visible = false; shot.position.set(0, -20, 0); shot.rotation.set(0, 0, 0);
    dapple.root.visible = false; dapple.tick(t, 0); vGlow.material.opacity = 0.25;
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Drona", drona], ["Arjuna", arjuna], ["Yudhishthira", yudhi], ["Bhima", bhima], ["Duryodhana", duryo], ["A prince from another land", guest]] };
}
