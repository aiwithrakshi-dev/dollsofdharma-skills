// Day 14, Mahabharata: the stranger and the ball in the well (Adi Parva, Sambhava Parva, section 133 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: the ball is drawn up on a chain of long grass blades charged with mantras, each piercing the one before;
// the ring comes up on one arrow. The well and the chain are the engine's new makeWell and makeGrassChain (v3.4).
// Drona: dark ("of darkish hue"), lean, grey-bearded, a Brahmana's white dhoti and sacred thread, matted grey knot.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeMotes, makeLamp, makeFire, makeKunda, makePalace, makeWell, makeGrassChain, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day014-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zF = st.zone(); // 0 the field outside Hastinapura, the well
  const zR = st.zone(); // 1 the path under the trees where the stranger finished his fire rite
  const zH = st.zone(); // 2 Bhishma's hall
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the field and the well ----
  zF.add(box(120, 0.05, 90, paint(0x8fa24c), 0, 0.02, -10));
  zF.add(box(7, 0.04, 7, paint(0xc9b080), 0, 0.03, 0.4)); // trodden earth round the well
  const well = makeWell({ r: 1.15, frame: false }); zF.add(well.root);
  const wall = new THREE.Group(); wall.position.set(0, 0, -46); zF.add(wall); // Hastinapura on the skyline
  wall.add(box(130, 5.5, 1.6, paint(0xe6d3ac), 0, 2.75, 0));
  for (let k = -6; k <= 6; k++) { wall.add(cyl(1.7, 1.9, 9, paint(0xead9b4), k * 10, 4.5, 0.6, 16), ball(1.8, metal(C.gold), k * 10, 9.3, 0.6)); }
  wall.add(box(6, 6.5, 1.8, lacquer(C.maroon), 4, 3.25, 0.4));
  for (const [x, z, h, leaf] of [[-9, -6, 8, 0x2f8a4a], [10, -8, 8.5, 0x2c7a40], [-14, 2, 7, 0x3a9a50], [13, 1, 7.5, 0x2f8a4a], [-6, -16, 9, 0x2c7a40], [7, -18, 9, 0x3a9a50], [-18, -12, 9, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zF.add(tr); }
  for (let k = 0; k < 16; k++) { const r = ball(1, paint(0x8a8274), -6 + 12 * hash(k, 3), 0.06, -4 + 10 * hash(k, 4)); r.scale.set(0.16 + 0.1 * hash(k, 5), 0.08, 0.14); if (Math.hypot(r.position.x, r.position.z) > 2.2) zF.add(r); }

  // the ball, the chain of grass, the ring, the arrow (all float: PHYSICS checks them against every doll)
  const playBall = new THREE.Group();
  playBall.add(ball(0.17, lacquer(0xd8342a)));
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), metal(C.gold)); playBall.add(stripe);
  playBall.traverse((m) => { if (m.isMesh) m.userData.floats = "the ball"; });
  st.scene.add(playBall);
  const chain = makeGrassChain({ n: 9, len: 0.42 }); st.scene.add(chain.root);
  const chainBall = playBall.clone(); chainBall.traverse((m) => { if (m.isMesh) m.userData.floats = "the ball on the chain"; });
  chainBall.position.set(0, -0.12, 0); chain.end.add(chainBall);
  const chainGlow = makeGlow(0xfff0a0, 0.9); chainGlow.material.opacity = 0.35; chain.end.add(chainGlow);
  const ring = new THREE.Group();
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 28), metal(C.gold)));
  ring.add(ball(0.05, lacquer(0xd0203a), 0, 0.15, 0));
  ring.traverse((m) => { if (m.isMesh) m.userData.floats = "the ring"; });
  st.scene.add(ring);
  const ringGlint = makeGlow(0xffe9a0, 0.6); ringGlint.material.opacity = 0.4; ring.add(ringGlint);
  const arrow = makeArrow(); arrow.scale.setScalar(1.05); arrow.traverse((m) => { if (m.isMesh) m.userData.floats = "the arrow"; }); st.scene.add(arrow);
  const mantra = makeMotes({ n: 40, w: 1.4, h: 1.8, d: 1.0, hex: 0xfff0a0, size: 0.08, rise: 0.45, sway: 0.2 }); st.scene.add(mantra.root);

  // ---- the path and the fire altar ----
  zR.add(box(90, 0.05, 90, paint(0x7f9a44), 0, 0.02, -10));
  zR.add(box(2.6, 0.04, 40, paint(0xc9b080), -2.6, 0.03, -8));
  const kunda = makeKunda(0.5); kunda.position.set(0.9, 0, -0.5); zR.add(kunda);
  const fire = makeFire(0.5); fire.root.position.set(0.9, 0.38, -0.5); zR.add(fire.root);
  const smoke = makeMotes({ n: 30, w: 0.6, h: 3.2, d: 0.6, hex: 0xfff2d0, size: 0.1, rise: 0.35, sway: 0.25 }); smoke.root.position.set(0.9, 0.6, -0.5); zR.add(smoke.root);
  for (const [x, z, h, leaf] of [[-5, -3, 8.5, 0x2c7a40], [4.5, -4.5, 8, 0x2f8a4a], [-8, 3, 7, 0x3a9a50], [7, 2.5, 7.5, 0x2c7a40], [0, -12, 10, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zR.add(tr); }
  const pot = new THREE.Group(); pot.add(ball(0.22, lacquer(0xb8743a), 0, 0.2, 0), cyl(0.09, 0.12, 0.14, lacquer(0xb8743a), 0, 0.42, 0, 14)); pot.position.set(1.9, 0, 0.2); zR.add(pot);

  // ---- Bhishma's hall ----
  zH.add(box(60, 0.05, 60, paint(0xd9c39a), 0, 0.02, -10));
  zH.add(makePalace());
  const lamps = [[-1.9, -2], [1.9, -2], [-1.9, -8], [1.9, -8]].map(([x, z]) => { const l = makeLamp(1.2); l.root.position.set(x, 0.02, z); zH.add(l.root); return l; });

  // ---- the cast ----
  const drona = makeDoll({ skin: 0x7e5234, lower: 0xf3ead8, upper: 0x7e5234, hem: 0xc98a3a, band: 0xc98a3a, sashAcross: 0xf6f0e2, hair: 0xb9b2a6, beard: 0xd2ccc2, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  const dBow = makeBow(1.0); dBow.position.set(0, -0.62, 0.06); drona.armL.add(dBow);
  const grass = new THREE.Group(); // the handful of long grass in his left hand
  for (let k = 0; k < 7; k++) { const b = cyl(0.012, 0.02, 0.9, lacquer(0x8fbf4a), 0, 0.42, 0, 6); b.rotation.z = (k - 3) * 0.07; b.rotation.x = (k % 2 ? 0.05 : -0.05); grass.add(b); }
  grass.position.set(0, -0.66, 0.06); grass.rotation.x = Math.PI / 2; drona.armL.add(grass);
  const grassGlow = makeGlow(0xfff0a0, 1.1); grassGlow.position.set(0, 0.55, 0); grass.add(grassGlow);
  const boy = (skin, lower, hem, crown) => { const d = makeDoll({ skin, lower, upper: 0xfff3c4, hem, band: hem, hair: 0x2a1a12, bun: !crown, tilak: "line", scale: 0.72 }); if (crown) d.crownSlot.add(makeCrown(0.7)); return d; };
  const yudhi = boy(0xf1c08a, 0xfff6e6, C.gold);
  const bhima = boy(0xe9b07a, C.maroon, C.gold);
  const arjuna = boy(0xc99062, 0x2a6a9a, C.gold);
  const duryo = boy(0xf3c896, C.turmeric, C.maroon, true);
  const bhishma = makeDoll({ skin: 0xf1c08a, lower: 0xfff6e6, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0xf2efe8, beard: 0xf4f1ea, tilak: "line", face: "calm", scale: 1.22 });
  bhishma.crownSlot.add(makeCrown(0.9));
  const boys = [yudhi, bhima, arjuna, duryo];
  const actors = [drona, ...boys, bhishma];
  actors.forEach((a) => st.scene.add(a.root));
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAY = { ...LOOKS.day, ground: 0x8fa24c };
  const AFTN = { ...mixLook(LOOKS.day, LOOKS.gold, 0.35), ground: 0x8fa24c };
  const LATE = { ...mixLook(LOOKS.gold, LOOKS.dusk, 0.3), ground: 0x8f8a44 };
  const RITE = { ...mixLook(LOOKS.dawn, LOOKS.day, 0.5), ground: 0x7f9a44 };
  const HALL = { ...LOOKS.gold, top: 0xc98a3a, mid: 0xf0d090, bot: 0xd9b27a, ground: 0xd9c39a, key: [0xfff0d0, 2.4] };

  // where the boys stand round the rim when Drona is at the left (behind the well, facing it)
  const RIM = [[-0.9, -1.66], [0.3, -1.86], [1.4, -1.3], [1.88, -0.4]];
  const atRim = (t, peer = 0, mood = "wonder", k = 1) => boys.forEach((d, i) => {
    show(d); reset(d); const [x, z] = RIM[i]; place(d, x, z, 0); face(d, 0, 0.6); d.root.rotation.y += 0.25; bow(d, peer); express(d, mood, k);
  });
  const dronaAtRim = (lean = 0.3) => { show(drona); reset(drona); place(drona, -1.85, 0.3, Math.PI / 2 - 0.5); bow(drona, lean); };
  // the chain hangs from just beyond Drona's right hand down into the well
  const hangChain = (count, glow, t) => { chain.root.visible = true; chain.root.position.set(-0.78, 1.72, 0.2); chain.root.rotation.set(0, 0, 0.42); chain.set(count, 0.03 * Math.sin(t * 2), glow); };

  // the game: the ball flies between the boys in arcs (pure function of time)
  const PLAY = [[-2.6, 3.4], [0.2, 4.8], [-0.8, 2.0], [1.3, 3.0]]; // Yudhishthira, Bhima, Arjuna, Duryodhana
  const ORDER = [0, 1, 3, 2, 1, 0, 2, 3];
  const MID = [-0.475, 3.3];
  const CATCH = PLAY.map(([x, z]) => { const dx = MID[0] - x, dz = MID[1] - z, l = Math.hypot(dx, dz); return [x + 0.8 * dx / l, z + 0.8 * dz / l]; });
  const tossAt = (t, t0, per = 0.95) => {
    const k = Math.floor((t - t0) / per), f = ((t - t0) / per) - k;
    const a = CATCH[ORDER[((k % 8) + 8) % 8]], b = CATCH[ORDER[(((k + 1) % 8) + 8) % 8]];
    return { f, x: lerp(a[0], b[0], f), z: lerp(a[1], b[1], f), y: 1.35 + 1.6 * 4 * f * (1 - f) };
  };
  const playBoys = (t) => boys.forEach((d, i) => {
    show(d); reset(d); const [x, z] = PLAY[i]; place(d, x, z, 0); face(d, -0.4, 3.3); d.root.rotation.y += 0.35;
    express(d, i === 3 ? "joy" : "laugh", 0.8); const up = 0.5 + 0.4 * Math.sin(t * 3 + i * 1.7);
    arms(d, up, 0.5, up, 0.5);
  });

  const shots = [
    // 0 the hook: at the well's rim the stranger draws up a glowing chain of grass; the ball rises out of the dark
    { t: 0, z: 0, look: AFTN, cam: [[0.4, 2.75, 9.4], [0.2, 2.65, 8.8]], at: [[-0.8, 2.3, 0], [-0.8, 2.25, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        dronaAtRim(0.3); drona.root.rotation.y -= 0.32; drona.root.position.x -= 0.15; arms(drona, 0.25, 0.15, 1.1, 0.05); express(drona, "joy", 0.6); gaze(drona, -0.1, 0.9, 0.1, 0.3);
        atRim(t, 0.18, "wonder", 1);
        hangChain(lerp(6.5, 1.4, ramp(t, 0.2, B[0][1], E.io)), 1, t);
        mantra.root.visible = true; mantra.root.position.set(-0.6, 0.9, 0.2); mantra.tick(t, 0.8);
      } },
    // 1 outside Hastinapura the young princes play ball on the field; the city wall far behind, the well beyond them
    { t: B[1][0] - 0.4, z: 0, look: DAY, cam: [[3.6, 3.1, 15.6], [3.0, 3.0, 14.6]], at: [[-0.6, 1.5, 2.6], [-0.6, 1.5, 2.6]], fov: 38, ease: E.io,
      act: (t) => {
        playBoys(t);
        const b = tossAt(t, B[1][0] - 0.4); playBall.visible = true; playBall.position.set(b.x, b.y, b.z); playBall.rotation.set(t * 4, t * 3, 0);
      } },
    // 2 Bhima throws too hard: the ball arcs into the dry well; the boys run to the rim and peer into the dark
    { t: B[2][0] - 0.3, z: 0, look: DAY, cam: [[4.6, 3.6, 9.6], [4.0, 3.9, 8.6]], at: [[0.2, 1.3, 1.6], [0, 1.1, 0.4]], fov: 40, ease: E.io,
      act: (t) => {
        const f = ramp(t, B[2][0] - 0.3, at(2, 0.3), E.lin);
        if (f < 1) { playBall.visible = true; const sx = CATCH[1][0], sz = CATCH[1][1]; playBall.position.set(lerp(sx, 0, f), 1.4 + 2.2 * 4 * f * (1 - f) - (f > 0.85 ? (f - 0.85) * 6 : 0), lerp(sz, 0, f)); playBall.rotation.set(t * 5, t * 2, 0); }
        const run = ramp(t, at(2, 0.25), at(2, 0.6), E.io);
        const SPOT = [[-1.6, 1.05], [0.05, 1.9], [1.62, 0.95], [1.32, -1.38]];
        boys.forEach((d, i) => {
          show(d); reset(d); const [x0, z0] = PLAY[i], [x1, z1] = SPOT[i];
          place(d, lerp(x0, x1, run), lerp(z0, z1, run), 0); face(d, 0, 0);
          if (run > 0 && run < 1) stride(d, t * 9 + i, 1, 0.1);
          bow(d, 0.3 * ramp(t, at(2, 0.6), at(2, 0.75))); express(d, "fear", ramp(t, at(2, 0.3), at(2, 0.45)));
          if (i === 1) arms(d, lerp(1.2, 0.6, run), 0.3, lerp(1.2, 0.6, run), 0.3);
        });
        well.depth(0.4);
      } },
    // 3 a lean, dark Brahmana under the trees finishes his fire rite, turns, and smiles
    { t: B[3][0] - 0.3, z: 1, look: RITE, cam: [[2.2, 2.3, 8.4], [1.8, 2.2, 7.6]], at: [[-0.2, 1.75, 0.2], [-0.2, 1.7, 0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        fire.tick(t); smoke.root.visible = true; smoke.tick(t, 0.6);
        show(drona); reset(drona); const turn = ramp(t, at(3, 0.45), at(3, 0.75), E.io);
        place(drona, -0.6, 0.5, lerp(Math.PI / 2 + 0.2, 0.35, turn)); pray(drona, 1 - turn);
        setEyes(drona, turn > 0.1 ? 1 : 0); express(drona, "joy", ramp(t, at(3, 0.6), at(3, 0.9)));
      } },
    // 4 at the well he laughs at their Kshatriya skill and asks for a dinner; the boys gape at the stranger
    { t: B[4][0] - 0.3, z: 0, look: AFTN, cam: [[-0.3, 3.0, 12.8], [-0.4, 2.9, 12.0]], at: [[-0.6, 1.6, -0.2], [-0.6, 1.6, -0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        show(drona); reset(drona); place(drona, -2.0, 0.65, Math.PI / 2 - 0.55); express(drona, "joy", 1);
        const point = win(t, at(4, 0.05), at(4, 0.55), 0.15);
        arms(drona, 0.2, 0.1, lerp(0.2, 1.1, point), lerp(0.1, 0.35, point)); gaze(drona, 1, 1.3, -1, 0.7);
        if (t > at(4, 0.6)) { arms(drona, 0.2, 0.1, 0.55, 0.1); bow(drona, 0.08); }
        atRim(t, 0, "wonder", 1); boys.forEach((d) => gaze(d, -2.0, 2.4, 0.65, 0.8));
      } },
    // 5 he drops his own ring into the well, then raises a handful of long grass and charges it with mantras
    { t: B[5][0] - 0.3, z: 0, look: AFTN, cam: [[1.6, 2.25, 6.9], [1.3, 2.15, 6.3]], at: [[-1.0, 1.75, 0.2], [-1.0, 1.75, 0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        dronaAtRim(0.2); express(drona, "calm", 1);
        const drop = ramp(t, at(5, 0.05), at(5, 0.4), E.in2);
        const rArm = lerp(1.25, 0.4, ramp(t, at(5, 0.35), at(5, 0.5)));
        if (drop < 1) { ring.visible = true; ring.position.set(-0.75, lerp(1.95, 0.3, drop), 0.25); ring.rotation.set(t * 3, t * 2, 0); }
        const raise = ramp(t, at(5, 0.45), at(5, 0.7), E.antic);
        grass.visible = raise > 0; arms(drona, lerp(0.2, 1.5, raise), lerp(0.1, 0.25, raise), rArm, 0.05);
        grassGlow.visible = raise > 0.5; grassGlow.material.opacity = 0.35 * ramp(t, at(5, 0.6), at(5, 0.85));
        mantra.root.visible = raise > 0.4; mantra.root.position.set(-1.4, 1.6, 0.8); mantra.tick(t, ramp(t, at(5, 0.55), at(5, 0.85)));
        gaze(drona, -1.0, 3.0, 1.2, 0.6);
        atRim(t, 0.1, "wonder", 1);
      } },
    // 6 blade by blade the chain goes down, then up it comes with the ball on its end
    { t: B[6][0] - 0.3, z: 0, look: AFTN, cam: [[1.2, 1.95, 8.2], [1.0, 2.0, 7.6]], at: [[-0.8, 1.4, 0], [-0.8, 1.5, 0]], fov: 38, ease: E.io,
      act: (t) => {
        dronaAtRim(0.35); arms(drona, 0.3, 0.1, 1.25, 0.05); express(drona, "calm", 1); gaze(drona, 0, 0.8, 0, 0.35);
        const down = ramp(t, B[6][0] - 0.2, at(6, 0.55), E.lin), up = ramp(t, at(6, 0.62), B[6][1] + 0.2, E.io);
        hangChain(up > 0 ? lerp(9, 1.4, up) : 9 * down, 1, t);
        chainBall.visible = up > 0 || down >= 1; chainGlow.visible = chainBall.visible;
        atRim(t, 0.22, "wonder", 1);
        if (up > 0.85) boys.forEach((d) => express(d, "laugh", 0.7));
      } },
    // 7 one arrow from his bow goes down into the well and comes back up through the ring
    { t: B[7][0] - 0.3, z: 0, look: LATE, cam: [[2.6, 2.5, 9.0], [2.3, 2.5, 8.4]], at: [[-0.75, 1.6, 0], [-0.75, 1.7, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        show(drona); reset(drona); place(drona, -1.95, 0.3, Math.PI / 2 - 0.45); bow(drona, 0.18); express(drona, "calm", 1);
        dBow.visible = true; arms(drona, 0.95, 0.1, 0.8, 0.0);
        const fly = ramp(t, at(7, 0.12), at(7, 0.35), E.in2), back = ramp(t, at(7, 0.5), at(7, 0.9), E.out2);
        arrow.visible = (fly > 0 && fly < 1) || back > 0;
        if (back > 0) {
          arrow.rotation.set(-Math.PI / 2, 0, 0); arrow.position.set(-0.2, lerp(-0.6, 1.35, back), 0.15);
          ring.visible = true; ring.position.set(-0.2, arrow.position.y + 1.22, 0.15); ring.rotation.set(Math.PI / 2, 0, t);
        } else if (fly > 0) {
          arrow.rotation.set(Math.PI / 2 - 0.25, 0, 0.0); arrow.position.set(lerp(-0.9, -0.2, fly), lerp(2.4, 0.2, fly), lerp(0.6, 0.15, fly));
        }
        well.depth(0.5);
        atRim(t, 0.1, "wonder", 1);
      } },
    // 8a in the hall the boys tell Bhishma what they saw; the old regent's face changes: he knows
    { t: B[8][0] - 0.3, z: 2, look: HALL, cam: [[1.4, 2.6, -2.6], [1.2, 2.55, -3.2]], at: [[0, 1.9, -10.6], [0, 1.9, -10.6]], fov: 38, ease: E.out2,
      act: (t) => {
        lamps.forEach((l, i) => l.set(1, t, i));
        show(bhishma); reset(bhishma); place(bhishma, 0, -11.6, 0.15); express(bhishma, "wonder", win(t, at(8, 0.2), at(8, 0.6), 0.1)); if (t > at(8, 0.5)) express(bhishma, "joy", 1);
        [[yudhi, -0.95, -8.6], [bhima, 0.35, -8.3], [arjuna, -0.3, -7.6], [duryo, 0.95, -7.9]].forEach(([d, x, z], i) => {
          show(d); reset(d); place(d, x, z, 0); face(d, 0, -11.6); d.root.rotation.y += (x < 0 ? -0.5 : 0.5); express(d, "joy", 1);
          if (i === 0) arms(d, 0.2, 0.1, 0.6 + 0.25 * Math.sin(t * 4), 0.4);
        });
        gaze(bhishma, 0, 1.6, -8.2, 0.8);
      } },
    // 8b "It was Drona": the stranger stands in the hall with his bow; Bhishma bows to him with folded hands
    { t: at(8, 0.72), z: 2, look: HALL, cam: [[0.9, 2.45, -1.8], [0.7, 2.4, -2.4]], at: [[0, 1.9, -9.4], [0, 1.9, -9.4]], fov: 38, ease: E.out2,
      act: (t) => {
        lamps.forEach((l, i) => l.set(1, t, i));
        show(drona); reset(drona); place(drona, 0.35, -9.6, -0.15); dBow.visible = true; arms(drona, 0.25, 0.12, 0.2, 0.1); express(drona, "joy", 1);
        show(bhishma); reset(bhishma); place(bhishma, -1.55, -10.4, Math.PI / 2 - 0.2); pray(bhishma, ramp(t, at(8, 0.74), at(8, 0.92), E.antic)); bow(bhishma, 0.18); express(bhishma, "joy", 1);
        gaze(drona, -1.55, 2.6, -10.4, 0.5);
      } },
    // 9 would you have guessed? Drona stands by the well with his bow at sunset, the princes round him
    { t: B[9][0] - 0.4, z: 0, look: LATE, cam: [[0.2, 3.5, 14.2], [0.2, 3.4, 13.4]], at: [[0, 2.65, 3.0], [0, 2.6, 3.0]], fov: 38, ease: E.io,
      act: (t) => {
        show(drona); reset(drona); place(drona, 0, 3.4, 0.0); dBow.visible = true; arms(drona, 0.25, 0.12, 0.2, 0.1); express(drona, "joy", 1);
        [[yudhi, -1.3, 4.2, 0.5], [bhima, 1.3, 4.2, -0.5], [arjuna, -1.0, 2.75, 0.4], [duryo, 1.05, 2.75, -0.4]].forEach(([d, x, z, y]) => {
          show(d); reset(d); place(d, x, z, y); express(d, "wonder", 0.8); gaze(d, 0, 2.9, 3.4, 0.6);
        });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const a of actors) { a.root.visible = false; a.root.rotation.set(0, 0, 0); setEyes(a, 1); }
    playBall.visible = false; playBall.position.set(0, 0, 0); playBall.rotation.set(0, 0, 0);
    chain.root.visible = false; chain.root.position.set(0, 0, 0); chain.root.rotation.set(0, 0, 0); chain.set(0); chainBall.visible = true; chainGlow.visible = true;
    ring.visible = false; ring.position.set(0, 0, 0); ring.rotation.set(0, 0, 0);
    arrow.visible = false; arrow.position.set(0, 0, 0); arrow.rotation.set(0, 0, 0);
    mantra.root.visible = false; mantra.tick(t, 0); smoke.root.visible = false; smoke.tick(t, 0);
    dBow.visible = false; grass.visible = false; grassGlow.visible = false; grassGlow.material.opacity = 0.35;
    well.depth(0); lamps.forEach((l) => l.set(0)); fire.tick(t);
    s.act(t, u, lt);
    actors.forEach((a, k) => a.root.visible && idle(a, t, k));
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt,
    cast: [["Drona, the stranger", drona], ["Yudhishthira", yudhi], ["Bhima", bhima], ["Arjuna", arjuna], ["Duryodhana", duryo], ["Bhishma", bhishma]] };
}
