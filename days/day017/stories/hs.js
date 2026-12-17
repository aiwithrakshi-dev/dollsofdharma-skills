// Day 17, Hidden story: The little fish and the great flood (Shatapatha Brahmana 1.8.1.1-6).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: a fish comes into Manu's hands as he washes in the morning; "Rear me, I will save thee": a flood will carry
// away all creatures; "fish devours fish": first a jar, then a pit, then the sea; grown into the largest of fish it names
// the year of the flood and tells him to prepare a ship; when the flood rises Manu enters the ship, ties its rope to the
// fish's horn and is drawn swiftly to the northern mountain; the flood sweeps away all creatures, Manu alone remains.
// The Brahmana does not name the fish; the Puranas make it Vishnu as Matsya, and only that line gives the fish a halo.
// The fish is the engine's makeFish (v3.7): gold lacquer, rows of scales, one ivory horn with a gold band; the ship is
// makeBoat, the northern mountain makeMountain with snow. The drowned world is never shown: open water and rain.
// Manu: a sage-king (the Brahmana gives no look): saffron cloth, dark beard touched with grey, matted knot, no crown.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeMotes, makeRiver, makeSea, makeRain, makeVessel, makeLink, makeHalo, makeFish, makeBoat, makeMountain, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day017-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zR = st.zone(); // 0 the riverbank: the morning wash, the jar, the pit
  const zS = st.zone(); // 1 the sea shore
  const zF = st.zone(); // 2 the flood: open water, rain, the northern mountain
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const FLOATS = (o, name) => { o.traverse((m) => { if (m.isMesh) m.userData.floats = name; }); return o; };

  // ---- 0 the riverbank ----
  zR.add(box(140, 0.05, 140, paint(0x7a9a4a), 0, 0.02, -10));
  const river = makeRiver(16, 160, 0x2f7fb8, 0x9fd4f0); river.mesh.position.set(0, 0.075, -9.5); river.mesh.rotation.z = Math.PI / 2; zR.add(river.mesh);
  zR.add(box(140, 0.06, 1.4, paint(0xb89a64), 0, 0.035, -1.2)); // the sandy edge of the bank
  for (const [x, z, h] of [[-8, 4, 7], [9, 3, 8], [-12, -1, 8], [13, -1, 7]]) { const tr = makeTree(h, 0x2f7a3a); tr.position.set(x, 0, z); zR.add(tr); }
  for (const [x, z, h] of [[-14, -22, 9], [-4, -24, 10], [6, -23, 9], [15, -21, 10]]) { const tr = makeTree(h, 0x3a7a4a); tr.position.set(x, 0, z); zR.add(tr); }
  const hut = makeHut(1.1); hut.position.set(-6.5, 0, 6); zR.add(hut);
  // the jar: a round clay pot, open, water at its mouth
  const jar = makeVessel(1.1, { body: 0xb8683a, lidHex: 0xb8683a, fill: 0x5fa8d8 }); jar.lid.visible = false; jar.root.position.set(1.6, 0, 1.4); zR.add(jar.root);
  const JAR_TOP = 0.66 * 1.1;
  // the pit: a ring of dug earth round a round pool
  const PIT = new THREE.Vector3(-1.6, 0, 3.2);
  const pitRing = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.28, 8, 36), paint(0x7a5a3a)); pitRing.rotation.x = Math.PI / 2; pitRing.position.set(PIT.x, 0.12, PIT.z); pitRing.scale.set(1, 1, 0.6); zR.add(pitRing);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.95, 36), new THREE.MeshStandardMaterial({ color: 0x3a88c0, roughness: 0.15, metalness: 0.1 })); pool.rotation.x = -Math.PI / 2; pool.position.set(PIT.x, 0.1, PIT.z); zR.add(pool);
  const morning = makeMotes({ n: 50, w: 14, h: 5, d: 8, hex: 0xfff2c0, size: 0.09, rise: 0.12, sway: 0.4 }); morning.root.position.set(0, 0.4, 0); zR.add(morning.root);

  // ---- 1 the sea shore ----
  zS.add(box(140, 0.05, 140, paint(0xd8c08a), 0, 0.02, 10));
  const sea = makeSea({ deep: 0x1f6fa8, light: 0x7fd0e8, far: 0xbfe2f2 }); sea.root.position.z = -1.0; zS.add(sea.root);
  for (const [x, z, h] of [[-9, 6, 8], [10, 7, 8]]) { const tr = makeTree(h, 0x2f7a3a, x < 0 ? 0.12 : -0.12); tr.position.set(x, 0, z); zS.add(tr); }
  const beachBoat = makeBoat({ s: 1.15 }); beachBoat.root.position.set(4.2, 0, 2.2); beachBoat.root.rotation.y = -1.1; zS.add(beachBoat.root);

  // ---- 2 the flood ----
  const flood = makeSea({ deep: 0x2a4a6a, light: 0x6a90a8, far: 0x9ab0c0 }); flood.root.position.z = 80; zF.add(flood.root);
  const north = makeMountain({ h: 18, r: 9, rock: 0x6a6a72, dark: 0x4a4a54, snow: 0xf4f6fa, seed: 5 }); north.root.position.set(6, -1.5, -64); zF.add(north.root);
  const ridge = makeMountain({ h: 11, r: 7, rock: 0x5a5a64, dark: 0x40404a, snow: 0xeef2f6, seed: 9 }); ridge.root.position.set(-12, -1.5, -70); zF.add(ridge.root);
  const rain = makeRain({ n: 320, w: 18, d: 18, h: 12 }); zF.add(rain.root);
  const boat = makeBoat({ s: 1.2 }); zF.add(boat.root);
  const rope = makeLink(lacquer(0xd8c08a), 0.035); zF.add(rope);

  // ---- the fish: one for each size, so nothing has to be rescaled between shots ----
  const fishS = makeFish({ s: 0.28 }); FLOATS(fishS.root, "the little fish"); st.scene.add(fishS.root);
  const fishM = makeFish({ s: 1.1 }); FLOATS(fishM.root, "the fish"); zR.add(fishM.root);
  const fishL = makeFish({ s: 3.4, glow: 0xffe6a0 }); FLOATS(fishL.root, "the great fish"); st.scene.add(fishL.root);
  const halo = makeHalo({ r: 1.0, n: 20 }); halo.root.position.set(0, 0.5, -0.9); halo.root.scale.setScalar(0.7); if (halo.face) halo.face.visible = false; fishL.rig.add(halo.root);
  FLOATS(halo.root, "the great fish");

  // ---- the cast ----
  const manu = makeDoll({ skin: 0xc8946a, lower: 0xe8862a, upper: 0xc8946a, hem: C.gold, band: C.gold, sashAcross: 0xf6f0e2, hair: 0x3a3430, beard: 0x8a8682, bun: true, tilak: "line", face: "calm", scale: 1.1 });
  const actors = [manu];
  actors.forEach((a) => st.scene.add(a.root));
  const everything = [manu.root, fishS.root, fishL.root];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const seat = (d, x, z, yaw = 0, y = 0) => { show(d); reset(d); place(d, x, z, yaw, y); };
  const handsAt = (d) => { d.root.updateMatrixWorld(true); const fw = new THREE.Vector3(Math.sin(d.root.rotation.y), 0, Math.cos(d.root.rotation.y)).multiplyScalar(0.24); const p = new THREE.Vector3(), q = new THREE.Vector3(); const hl = d.armL.children.find((o) => o.userData.part === "hand"), hr = d.armR.children.find((o) => o.userData.part === "hand"); hl.getWorldPosition(p); hr.getWorldPosition(q); return p.add(q).multiplyScalar(0.5).add(fw); };
  const cup = (d, u = 1) => arms(d, 1.4 * u, -0.24 * u, 1.4 * u, -0.24 * u); // both hands forward and together, palms up

  // ---- looks ----
  const DAWN = { ...mixLook(LOOKS.dawn, LOOKS.gold, 0.35), ground: 0x7a9a4a };
  const DAY = { ...LOOKS.day, ground: 0x7a9a4a };
  const SHORE = { ...mixLook(LOOKS.day, LOOKS.dawn, 0.3), ground: 0xd8c08a };
  const OMEN = { ...LOOKS.dusk, top: 0x2a2a5a, mid: 0xc8786a, bot: 0x8a5a5a, ground: 0xb8a07a, key: [0xffc090, 2.2] };
  const STORM = { ...LOOKS.night, top: 0x1a2238, mid: 0x4a5a74, bot: 0x6a7890, fog: [0x4a5870, 30, 220], key: [0xd8e4ff, 2.2], hemi: [0xa8b8d8, 0x2a2a38, 0.95], sun: [0xffffff, 0, [0, 1, 0], 0.1], stars: 0, ground: 0x2a4a6a };
  const CLEAR = { ...mixLook(LOOKS.dawn, LOOKS.day, 0.4), ground: 0x2a4a6a, fog: [0xe8dcc8, 60, 360] };
  const DIVINE = { ...LOOKS.heaven, top: 0x1a2a7a, mid: 0x7aa8ff, bot: 0xffe8b0, ground: 0x2a4a8a };
  const DUSKF = { ...mixLook(LOOKS.dusk, LOOKS.gold, 0.3), ground: 0x3a4a6a };

  // the tow: the boat and the great fish move together towards the mountain; the rope runs from the prow to the horn
  const towTo = (t, u, rough = 1) => {
    const z = lerp(0, -40, u), x = lerp(0, 3.0, u);
    boat.root.visible = true; boat.root.position.set(x, -0.25, z); boat.root.rotation.y = Math.PI + 0.04 * Math.sin(t * 0.7); boat.rock(t, rough); boat.billow(0.6);
    show(fishL); fishL.rest(); fishL.root.position.set(x + 0.4, -0.55, z - 9.5); fishL.root.rotation.y = Math.PI + 0.05; fishL.swim(t, 1);
    show(manu); reset(manu); place(manu, x, z + 1.1, Math.PI, boat.deck - 0.25); manu.root.position.y += boat.rig.position.y;
  };
  const tie = () => {
    boat.root.updateMatrixWorld(true); fishL.root.updateMatrixWorld(true);
    const a = new THREE.Vector3(), b = new THREE.Vector3(); boat.prow.getWorldPosition(a); fishL.hornBase.getWorldPosition(b);
    rope.visible = true; rope.userData.set(a, b);
  };

  const shots = [
    // 0 the hook: golden dawn at the river; Manu bends over his cupped hands, a tiny gold fish in them
    { t: 0, z: 0, look: DAWN, cam: [[3.2, 2.5, 6.0], [2.8, 2.45, 5.4]], at: [[0.0, 2.3, -0.4], [0.0, 2.25, -0.4]], fov: 38, ease: E.out2, focus: 6.4,
      act: (t) => {
        seat(manu, -0.2, -0.9, 0); face(manu, -1.5, 3.5); cup(manu, 1); bow(manu, 0.22); express(manu, "wonder", 0.5 + 0.3 * ramp(t, 1.0, 2.0));
        const h = handsAt(manu); show(fishS); fishS.root.position.set(h.x, h.y + 0.12, h.z + 0.05); fishS.root.rotation.set(0, 0.9, 0); fishS.swim(t, 0.5);
        gaze(manu, h.x, h.y, h.z, 0.9);
        river.tick(t); morning.root.visible = true; morning.tick(t, 0.7);
      } },
    // 1 the morning wash: Manu at the water's edge lowers his hands to the river; the fish is in them as they rise
    { t: B[1][0] - 0.4, z: 0, look: DAWN, cam: [[-3.8, 2.5, -8.2], [-3.4, 2.5, -7.6]], at: [[-0.2, 2.25, -0.9], [-0.2, 2.25, -0.9]], fov: 38, ease: E.io,
      act: (t) => {
        const dip = win(t, B[1][0], at(1, 0.6), 0.35), up = ramp(t, at(1, 0.55), at(1, 0.8), E.io);
        seat(manu, -0.2, -0.9, 0); face(manu, -2.6, -5.6); manu.root.rotation.y += 0.5; cup(manu, 1); bow(manu, 0.15 + 0.4 * dip);
        express(manu, "wonder", ramp(t, at(1, 0.65), at(1, 0.85)));
        const h = handsAt(manu); if (t > at(1, 0.6)) { show(fishS); fishS.root.position.set(h.x, h.y + 0.12, h.z); fishS.root.rotation.set(0, 1.6, 0); fishS.swim(t, 0.6); }
        gaze(manu, h.x, h.y, h.z, 0.8 * up);
        river.tick(t); morning.root.visible = true; morning.tick(t, 0.6);
      } },
    // 2 "Rear me": close on the fish in his hands and his listening face; the light turns grave at "a flood"
    { t: B[2][0] - 0.4, z: 0, look: DAWN, lookAt: (t) => mixLook(DAWN, OMEN, win(t, at(2, 0.3), at(2, 0.75), 0.2)), cam: [[-1.0, 2.3, 5.2], [-0.8, 2.25, 4.7]], at: [[-0.1, 2.0, -0.2], [-0.1, 2.0, -0.2]], fov: 36, ease: E.io, focus: 4.9,
      act: (t) => {
        seat(manu, -0.2, -0.9, 0); face(manu, -2, 4); cup(manu, 1); bow(manu, 0.1);
        express(manu, "wonder", 0.6); express(manu, "fear", 0.6 * win(t, at(2, 0.3), at(2, 0.8), 0.2), "wonder");
        const h = handsAt(manu); show(fishS); fishS.root.position.set(h.x, h.y + 0.12, h.z); fishS.root.rotation.set(0, -0.9, 0); fishS.swim(t, 0.8);
        gaze(manu, h.x, h.y, h.z, 0.9);
        river.tick(t);
      } },
    // 3 the jar: Manu lowers the fish into a clay jar of water beside the hut path
    { t: B[3][0] - 0.4, z: 0, look: DAY, cam: [[3.4, 2.5, 7.6], [3.1, 2.4, 7.0]], at: [[1.0, 1.4, 1.1], [1.0, 1.35, 1.1]], fov: 38, ease: E.io,
      act: (t) => {
        const low = ramp(t, B[3][0], at(3, 0.5), E.io);
        seat(manu, 0.0, 0.5, 0); face(manu, 1.6, 1.4); cup(manu, 1); bow(manu, 0.12 + 0.12 * low);
        express(manu, "joy", 0.8);
        const h = handsAt(manu), inJar = new THREE.Vector3(1.6, JAR_TOP + 0.06, 1.4);
        const k = ramp(t, at(3, 0.45), at(3, 0.7), E.io), p = h.clone().add(new THREE.Vector3(0, 0.12, 0)).lerp(inJar, k);
        show(fishS); fishS.root.position.copy(p); fishS.root.rotation.set(0, 1.2 + 2 * t * k, 0); fishS.swim(t, 0.8);
        gaze(manu, p.x, p.y, p.z, 0.8);
      } },
    // 4a the jar is too small: the fish has grown and fills its mouth; 4b the pit: a big fish circles the pool; 4c the sea
    { t: B[4][0] - 0.4, z: 0, look: DAY, cam: [[2.8, 2.2, 4.4], [2.7, 2.2, 4.1]], at: [[1.6, 1.0, 1.4], [1.6, 1.0, 1.4]], fov: 38, ease: E.io, dof: 0.5,
      act: (t) => {
        const g = ramp(t, B[4][0] - 0.3, at(4, 0.22), E.io);
        show(fishS); fishS.root.position.set(1.6, JAR_TOP + 0.08 + 0.12 * g, 1.4); fishS.root.scale.setScalar(1 + 1.3 * g); fishS.root.rotation.set(0, 0.4, 0); fishS.swim(t, 0.6);
      } },
    { t: at(4, 0.3), z: 0, look: DAY, cam: [[1.2, 4.2, 9.8], [1.0, 4.0, 9.2]], at: [[-1.4, 0.6, 3.0], [-1.4, 0.6, 3.0]], fov: 38, ease: E.io,
      act: (t) => {
        const a = t * 1.4; fishM.root.visible = true; fishM.root.position.set(PIT.x + Math.cos(a) * 1.0, 0.08, PIT.z + Math.sin(a) * 0.6); fishM.root.rotation.set(0, -a, 0); fishM.swim(t, 1);
        seat(manu, -1.4, 5.9, 0); face(manu, PIT.x, PIT.z); express(manu, "wonder", 0.7); gaze(manu, PIT.x, 0.2, PIT.z, 0.8);
      } },
    { t: at(4, 0.62), z: 1, look: SHORE, cam: [[4.8, 2.8, -8.8], [4.4, 2.8, -8.2]], at: [[-0.2, 1.1, 0.4], [-0.2, 1.2, 0.4]], fov: 40, ease: E.io,
      act: (t) => {
        sea.tick(t); beachBoat.root.visible = false;
        const go = ramp(t, at(4, 0.62), B[4][1] + 0.4, E.io);
        show(fishL); fishL.root.position.set(lerp(-1.0, 0.4, go), -0.22, lerp(-1.6, -2.8, go)); fishL.root.rotation.set(0, Math.PI + 0.3, 0); fishL.swim(t, 0.9); fishL.root.scale.setScalar(0.55);
        seat(manu, -0.2, 2.6, 0); face(manu, 0.6, -3); arms(manu, 0.5, 0.2, 0.5, 0.2); express(manu, "joy", 0.9); gaze(manu, fishL.root.position.x, 0.2, fishL.root.position.z, 0.8);
      } },
    // 5a the great fish rises at the shore, its horn high, and speaks; 5b the ship on the sand
    { t: B[5][0] - 0.4, z: 1, look: SHORE, lookAt: (t) => mixLook(SHORE, OMEN, ramp(t, at(5, 0.2), at(5, 0.55))), cam: [[3.4, 1.9, 8.2], [3.0, 2.0, 7.6]], at: [[0.0, 2.0, -3.2], [0.0, 2.2, -3.2]], fov: 42, ease: E.io, focus: 9.0,
      act: (t) => {
        sea.tick(t); beachBoat.root.visible = false;
        const r = ramp(t, B[5][0] - 0.3, at(5, 0.25), E.out2);
        show(fishL); fishL.root.position.set(0.2, lerp(-1.6, -0.3, r), -4.4); fishL.root.rotation.set(-0.35 * r, 0.55, 0); fishL.swim(t, 0.4);
        seat(manu, -1.6, 1.0, 0); face(manu, 0.2, -4.4); manu.root.rotation.y += 0.55; pray(manu, ramp(t, at(5, 0.2), at(5, 0.4), E.antic)); express(manu, "wonder", 0.8);
        gaze(manu, 0.2, 2.2, -4.4, 0.8);
      } },
    { t: at(5, 0.62), z: 1, look: OMEN, cam: [[-0.4, 2.3, 11.8], [-0.5, 2.3, 11.2]], at: [[2.2, 1.7, 1.6], [2.2, 1.7, 1.6]], fov: 40, ease: E.out2,
      act: (t) => {
        sea.tick(t); beachBoat.root.visible = true; beachBoat.rest(); beachBoat.billow(0.15);
        seat(manu, 0.6, 3.0, 0); face(manu, 4.2, 2.2); manu.root.rotation.y -= 1.1; arms(manu, 0.9, 0.1, 0.4, 0.1); express(manu, "calm", 1); gaze(manu, 4.2, 1.6, 2.2, 0.7);
      } },
    // 6 the flood: rain on a grey sea; Manu in the ship; the great fish comes alongside and he ties the rope to its horn
    { t: B[6][0] - 0.4, z: 2, look: STORM, noGround: true, cam: [[5.2, 3.4, -18], [4.6, 3.2, -17]], at: [[0.2, 1.8, -4.5], [0.2, 1.8, -4.5]], fov: 40, ease: E.io,
      act: (t) => {
        flood.tick(t); rain.root.visible = true; rain.root.position.set(0, 0, -3); rain.tick(t, 1);
        boat.root.visible = true; boat.root.position.set(0, -0.25, 0); boat.root.rotation.y = Math.PI; boat.rock(t, 1.4); boat.billow(0.3);
        const come = ramp(t, B[6][0] - 0.3, at(6, 0.45), E.out2);
        show(fishL); fishL.root.position.set(lerp(5, 0.4, come), -0.55, lerp(-14, -9.6, come)); fishL.root.rotation.set(0, Math.PI + 0.4 * (1 - come), 0); fishL.swim(t, 1);
        show(manu); reset(manu); place(manu, 0.42, -1.1, Math.PI, boat.deck - 0.25); manu.root.position.y += boat.rig.position.y; express(manu, "fear", 0.4 * (1 - ramp(t, at(6, 0.5), at(6, 0.7))));
        arms(manu, 1.1, 0.0, 1.1 * ramp(t, at(6, 0.45), at(6, 0.6)), 0.0);
        if (t > at(6, 0.6)) tie();
      } },
    // 7a the tow: the fish draws the ship through the rain towards the snow peaks
    { t: B[7][0] - 0.4, z: 2, look: STORM, lookAt: (t) => mixLook(STORM, CLEAR, ramp(t, at(7, 0.2), at(7, 0.55))), noGround: true, cam: [[-5.8, 3.0, 4.0], [-6.6, 3.6, -26]], at: [[0.6, 1.8, -6], [3.0, 3.0, -40]], fov: 44, ease: E.io,
      act: (t) => {
        const u = ramp(t, B[7][0] - 0.4, at(7, 0.5), E.io);
        flood.tick(t); rain.root.visible = true; rain.root.position.set(lerp(0, 3, u), 0, lerp(-3, -43, u)); rain.tick(t, 1 - ramp(t, at(7, 0.2), at(7, 0.5)));
        towTo(t, u, 1); tie(); express(manu, "calm", 1);
      } },
    // 7b the flood stilled under the northern mountain: Manu alone on the deck, looking out over the empty water
    { t: at(7, 0.52), z: 2, look: CLEAR, noGround: true, cam: [[6.4, 2.6, -30], [6.0, 2.7, -31]], at: [[3.0, 2.3, -40], [3.0, 2.4, -40]], fov: 40, ease: E.io,
      act: (t) => {
        flood.tick(t); towTo(t, 1, 0.3); fishL.root.visible = false; rope.visible = false;
        manu.root.rotation.y = 0.35; express(manu, "grief", 0.35); gaze(manu, 12, 2.3, -40, 0.5);
      } },
    // 8 "Later ones call it Vishnu: Matsya": the great fish in a sea of light, a ring of rays behind it
    { t: B[8][0] - 0.4, z: 2, look: DIVINE, noGround: true, cam: [[3.2, 1.6, 2.8], [2.8, 1.7, 2.0]], at: [[-0.2, 1.2, -7.0], [-0.2, 1.3, -7.0]], fov: 40, ease: E.io, focus: 9.5,
      act: (t) => {
        flood.tick(t); flood.tint(0x2a4a9a, 0x9ac0ff, 0xffe8c0);
        show(fishL); fishL.root.position.set(0, 0.1 + 0.15 * Math.sin(t * 1.2), -7); fishL.root.rotation.set(-0.12, 0.7, 0); fishL.swim(t, 0.5);
        const g = ramp(t, at(8, 0.4), at(8, 0.65)); halo.root.visible = g > 0.02; halo.rays.rotation.z = t * 0.3; if (fishL.glow) fishL.glow.material.opacity = 0.45 * g;
      } },
    // 9 the question: dusk; the ship rests under the mountain, the fish swims away into the gold water
    { t: B[9][0] - 0.5, z: 2, look: DUSKF, noGround: true, cam: [[9.0, 2.0, -18], [9.4, 2.2, -16.5]], at: [[3.0, 3.6, -40], [3.0, 3.8, -40]], fov: 42, ease: E.io,
      act: (t) => {
        flood.tick(t); towTo(t, 1, 0.3); rope.visible = false;
        fishL.root.position.set(lerp(1.0, -6, ramp(t, B[9][0], 60)), -0.6, -47); fishL.root.rotation.set(0, -Math.PI / 2, 0);
        manu.root.rotation.y = 0.4; express(manu, "calm", 1); pray(manu, 0.8);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); d.armL.rotation.y = 0; d.armR.rotation.y = 0; }
    fishS.rest(); fishS.root.scale.setScalar(1); fishS.root.rotation.set(0, 0, 0); fishS.root.position.set(0, -20, 0);
    fishM.rest(); fishM.root.visible = false; fishL.rest(); fishL.root.scale.setScalar(1); fishL.root.rotation.set(0, 0, 0); halo.root.visible = false;
    boat.rest(); boat.root.visible = false; beachBoat.rest(); beachBoat.root.visible = true; rope.visible = false;
    rain.root.visible = false; rain.tick(t, 0); morning.root.visible = false; morning.tick(t, 0);
    flood.tint(0x2a4a6a, 0x6a90a8, 0x9ab0c0); river.tick(t); sea.tick(t); flood.tick(t);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Manu", manu], ["The little fish", fishS], ["The great fish (later, Matsya)", fishL]] };
}
