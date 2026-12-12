// Day 12, Hidden stories: The elephant who called for help (Bhagavata Purana 8.2 to 8.4, Gajendra Moksha).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Gajendra, his herd and the crocodile are built with the engine's new makeElephant and makeCrocodile. Vishnu is not
// built as a doll (the engine has no faithful four-armed Vishnu): he comes as a form of light in a golden halo on
// Garuda's back, his discus (makeChakra) beside him. The discus is never seen to strike: it flashes down into the
// water, the light fills the frame, the crocodile is gone and a small light rises from the lake (Huhu, freed of his curse).
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeMotes, makeLotus, makeCloud, makeHalo, makeGaruda, makeElephant, makeCrocodile, makeChakra } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day012-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zL = st.zone(); // 0 the lake of golden lotuses in Varuna's garden
  const zK = st.zone(); // 1 the sky: Vishnu on Garuda through the clouds
  const zT = st.zone(); // 2 Mount Trikuta: three peaks of gold, silver and iron, the herd's meadow
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const WL = 0.9; // the water's surface

  // ---- the lake ----
  zL.add(box(90, 0.05, 90, paint(0x3a4a3a), 0, 0.02, -10));
  const lake = makeRiver(60, 60, 0x2f7fb0, 0x6ab0d8); lake.mesh.position.set(0, WL, -6); zL.add(lake.mesh);
  const bank = box(90, 1.2, 40, paint(0x6f8a48), 0, 0.6, -36); zL.add(bank);
  for (const [x, z, h] of [[-9, -18, 9], [-3, -21, 10], [4, -19, 8.5], [10, -22, 10], [-14, -24, 11], [16, -20, 9]]) { const tr = makeTree(h, 0x2f8a4a); tr.position.set(x, 1.2, z); zL.add(tr); }
  for (const [x, z, s] of [[-26, -60, 16], [0, -70, 22], [24, -62, 17]]) { const pk = new THREE.Mesh(new THREE.ConeGeometry(s * 0.7, s * 1.4, 6), paint(0x6a7a9a)); pk.position.set(x, s * 0.7, z); zL.add(pk); }
  const pads = [], lotuses = [];
  for (let k = 0; k < 26; k++) {
    const x = -9 + 18 * hash(k, 3), z = -12 + 16 * hash(k, 4);
    if (Math.abs(x) < 2.6 && z > -3 && z < 3) continue; // keep the middle clear for Gajendra
    const pad = cyl(0.42, 0.42, 0.03, lacquer(0x3a8a3a), x, WL + 0.02, z, 18); zL.add(pad); pads.push(pad);
    if (k % 2 === 0) { const l = makeLotus(0.24, 0xf6c84a); l.position.set(x + 0.15, WL + 0.03, z + 0.1); zL.add(l); lotuses.push(l); }
  }
  const spray = makeMotes({ n: 60, w: 1.6, h: 2.4, d: 1.6, hex: 0xd8f0ff, size: 0.08, rise: 0, fall: 1.6, sway: 0.2 }); zL.add(spray.root);
  const splash = makeMotes({ n: 50, w: 2.4, h: 1.4, d: 1.6, hex: 0xe8f6ff, size: 0.09, rise: 0.6, sway: 0.4 }); zL.add(splash.root);
  const sunDisc = makeGlow(0xfff0c0, 6), moonDisc = makeGlow(0xdfe8ff, 3.6); zL.add(sunDisc, moonDisc);
  const skyLight = makeGlow(0xffe9b0, 9); zL.add(skyLight);
  const flash = makeGlow(0xfff4d8, 14); zL.add(flash);
  const freed = makeGlow(0xfff0c8, 1.4); zL.add(freed);
  const freedMotes = makeMotes({ n: 40, w: 1.2, h: 6, d: 1.0, hex: 0xfff0c0, size: 0.09, rise: 0.6, sway: 0.15 }); zL.add(freedMotes.root);

  // ---- the sky ----
  for (const [x, y, z, s] of [[-9, 1, -16, 2.6], [10, -1.5, -18, 3.0], [-8, -5, -10, 2.2], [9, 5, -22, 2.4], [-12, 6, -24, 2.8], [6, -7, -12, 2.4]]) { const c = makeCloud(s); c.position.set(x, y * 0.5 + 4.5, z); zK.add(c); }
  const rays = makeMotes({ n: 80, w: 14, h: 10, d: 8, hex: 0xffe2a0, size: 0.12, rise: 0.2, sway: 0.5 }); rays.root.position.set(0, 5, -6); zK.add(rays.root);

  // ---- Mount Trikuta and the meadow ----
  zT.add(box(100, 0.05, 100, paint(0x6f9a48), 0, 0.02, -10));
  const PEAKS = [[-16, -58, 20, 0xd8a83a], [2, -66, 26, 0xc8ccd4], [20, -58, 20, 0x5a5e66]];
  for (const [x, z, s, hex] of PEAKS) { const pk = new THREE.Mesh(new THREE.ConeGeometry(s * 0.62, s * 1.55, 7), metal(hex, 0.55)); pk.position.set(x, s * 0.77, z); zT.add(pk); }
  for (const [x, z, h, leaf] of [[-7, -10, 8, 0x2f8a4a], [7.5, -12, 9, 0x2c7a40], [-12, -4, 7, 0x2f8a4a], [12, -3, 7.5, 0x3a9a50], [-3, -20, 10, 0x2c7a40], [4, -24, 10, 0x2f8a4a]]) { const tr = makeTree(h, leaf); tr.position.set(x, 0, z); zT.add(tr); }
  for (let k = 0; k < 30; k++) { const fr = ball(0.12, lacquer(k % 2 ? 0xf2a020 : 0xe8612b), -10 + 20 * hash(k, 11), 0.12, -14 + 10 * hash(k, 12)); zT.add(fr); }

  // ---- the cast ----
  const gaj = makeElephant({ s: 1.15, hex: 0x8a909c, cloth: 0x9a2a3a, trim: C.gold });
  const crest = new THREE.Group(); // a king's gold forehead ornament
  crest.add(cyl(0.22, 0.28, 0.06, metal(C.gold, 0.35), 0, 0, 0, 20), ball(0.08, lacquer(C.vermilion), 0, 0, 0.05));
  crest.position.set(0, 0.42, 0.42); crest.rotation.x = 1.2; gaj.head.add(crest);
  const wifeA = makeElephant({ s: 0.85, hex: 0x9aa0aa });
  const wifeB = makeElephant({ s: 0.8, hex: 0x969ca8 });
  const calf = makeElephant({ s: 0.5, hex: 0xa0a6b0 });
  const croc = makeCrocodile({ s: 1.5 });
  const garuda = makeGaruda({ body: C.gold, wing: C.vermilion });
  const herd = [gaj, wifeA, wifeB, calf];
  for (const a of [...herd, croc]) st.scene.add(a.root);
  st.scene.add(garuda.root); // on the scene, not a zone: he flies in the sky shots and over the lake
  // Vishnu as light: a tall form of light in a gold halo on Garuda's back, his discus beside him
  const vishnu = new THREE.Group();
  const vBody = makeGlow(0xffd890, 3.4); vBody.position.y = 1.3; vBody.scale.set(1.6, 3.4, 1); vBody.material.opacity = 0.9;
  const vHead = makeGlow(0xfff0c0, 1.6); vHead.position.y = 1.95; const halo2 = makeGlow(0x7aa8ff, 4.2); halo2.position.y = 1.6; halo2.material.opacity = 0.45;
  const halo = makeHalo({ r: 0.62, n: 20 }); halo.root.position.set(0, 2.6, -0.3);
  halo.face.visible = false; // a ring of rays round the head of light, not a solid disc (it read as a sun)
  // a solid form of pale gold light (additive glows alone vanish against a bright sky), no face, a tall gold crown
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.93, fog: false });
  const lBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.95, 6, 16), lightMat); lBody.position.y = 1.0;
  const lHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), lightMat); lHead.position.y = 1.95;
  const kirita = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.5, 16), metal(C.gold, 0.3)); kirita.position.y = 2.38;
  for (const m of [lBody, lHead, kirita]) m.userData.floats = "the form of light";
  halo.root.position.set(0, 2.0, -0.3);
  vishnu.add(halo2, vBody, vHead, halo.root, lBody, lHead, kirita);
  garuda.root.add(vishnu); vishnu.position.set(0, 0.62, -0.1);
  const disc = makeChakra(0.42, { flame: 0xffe08a }); garuda.root.add(disc.root); disc.root.position.set(1.15, 2.4, 0.3);
  disc.root.traverse((m) => { if (m.isMesh) m.userData.floats = "the discus"; });
  // the descending discus in the lake shots, and the lotus Gajendra lifts
  const discL = makeChakra(0.5, { flame: 0xffe08a }); zL.add(discL.root);
  discL.root.traverse((m) => { if (m.isMesh) m.userData.floats = "the discus"; });
  const offering = makeLotus(0.2, 0xf6c84a); offering.rotation.x = Math.PI; offering.position.y = -0.05; gaj.tip.add(offering);
  const everything = [...herd.map((a) => a.root), croc.root];

  // ---- looks ----
  const DAY = { ...LOOKS.day, top: 0x3a86d6, mid: 0xd6ecfa, ground: 0x3a4a3a };
  const STORM = { ...LOOKS.dusk, top: 0x1a2240, mid: 0x6a6a8a, bot: 0xb8805a, fog: [0x4a4a60, 22, 150], key: [0xffc8a0, 1.9], hemi: [0x9aa0c0, 0x22261e, 0.8], sun: [0xffb070, 0.6, [0.4, 0.12, -0.9], 1.0], stars: 0.1, ground: 0x2a3a2a };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, ground: 0x2a3a3a, key: [0xc0d0ff, 1.7], stars: 1 };
  const DIVINE = { ...LOOKS.dawn, top: 0x2a3a8a, mid: 0xffd890, bot: 0xf0b070, fog: [0xd0a070, 30, 180], key: [0xfff0d0, 2.5], hemi: [0xffe8c0, 0x3a3a2a, 0.9], sun: [0xfff3cf, 0.8, [0.2, 0.5, -0.8], 1.2], stars: 0, ground: 0x3a4a3a };
  const HEAVEN = { ...LOOKS.night, top: 0x0e1240, mid: 0x3a3a8a, bot: 0x8a6a9a, fog: [0x2a2a5a, 30, 160], key: [0xffe0c0, 2.0], hemi: [0xb0b0e0, 0x2a2a3a, 0.9], stars: 0.6 };
  const MEADOW = { ...LOOKS.dawn, top: 0x6aa0e0, mid: 0xffe2b4, ground: 0x6f9a48 };

  // Gajendra in the water at (x, z), facing yaw; sink lowers him; holds is the crocodile's grip on his left hind leg
  function gajAt(t, x, z, yaw, sink = 0) {
    gaj.root.visible = true; gaj.root.position.set(x, -sink, z); gaj.root.rotation.y = yaw; gaj.sway(t, 0);
  }
  function crocAt(t, grip, rise = 1, sink = 0) {
    // the crocodile comes from behind Gajendra's left hind leg, its head at the leg, its body under the water
    const s = gaj.s, yaw = gaj.root.rotation.y, gx = gaj.root.position.x, gz = gaj.root.position.z;
    const lx = -0.52 * s, lz = -0.78 * s; // his right hind leg (the side towards the camera when he faces +X)
    const wx = gx + Math.cos(yaw) * lx + Math.sin(yaw) * lz, wz = gz - Math.sin(yaw) * lx + Math.cos(yaw) * lz;
    const back = 1.85 * croc.s; // from the croc's root to the middle of its jaws
    const cyaw = yaw + 0.46; // it lies behind the leg, angled back towards the camera side
    croc.root.visible = true;
    croc.root.position.set(wx - Math.sin(cyaw) * back, lerp(-1.0, WL - 0.3 * croc.s, rise) - sink, wz - Math.cos(cyaw) * back);
    croc.root.rotation.y = cyaw;
    croc.open(lerp(0.9, 0.18, grip)); croc.swish(t, 0.6 + 0.6 * grip);
  }

  const shots = [
    // 0 the hook: at water level in a stormy dawn, Gajendra raises his trunk and cries out; the crocodile holds his leg
    { t: 0, z: 0, look: STORM, cam: [[2.0, 1.3, 12.8], [1.8, 1.35, 12.0]], at: [[0.8, 2.9, 0], [0.8, 3.0, 0]], fov: 42, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x1f4a6a, 0x3f6a88);
        gajAt(t, 0, 0, Math.PI / 2 - 0.2, 0.15); gaj.lift(ramp(t, 0.1, 1.6, E.io), 0.8); gaj.ears(0.8);
        crocAt(t, 1);
        splash.root.visible = true; splash.root.position.set(-1.0, WL, 0.8); splash.tick(t, 0.6);
      } },
    // 1 king of the elephants on Mount Trikuta: the three peaks of gold, silver and iron; he leads the herd across the meadow
    { t: B[1][0] - 0.4, z: 2, look: MEADOW, cam: [[2.0, 4.4, 20.0], [1.6, 4.2, 18.4]], at: [[0, 3.6, -6], [0, 3.6, -6]], fov: 38, ease: E.out2,
      act: (t) => {
        const w = ramp(t, B[1][0] - 0.4, B[1][1] + 0.4, E.lin);
        const walkOne = (a, x, z, ph) => { a.root.visible = true; a.root.position.set(x + lerp(-2.4, 1.6, w), 0, z); a.root.rotation.y = Math.PI / 2 - 0.25; a.step(t * 3.2 + ph, 0.5); a.sway(t, ph); };
        walkOne(gaj, 0.6, 1.2, 0); walkOne(wifeA, -3.6, -1.0, 1.4); walkOne(wifeB, -6.6, -2.4, 2.6); walkOne(calf, -3.2, 1.6, 0.7);
        gaj.lift(0.15 + 0.15 * Math.sin(t * 1.5), 0.6);
      } },
    // 2 thirsty, into the lake of golden lotuses: the herd in the water; Gajendra drinks, then sprays water over them
    { t: B[2][0] - 0.4, z: 0, look: DAY, cam: [[2.4, 3.0, 13.6], [2.0, 2.9, 12.6]], at: [[0.4, 2.3, -1.0], [0.4, 2.3, -1.0]], fov: 40, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x2f7fb0, 0x6ab0d8);
        gajAt(t, 0, 0, Math.PI / 2 - 0.5, 0.2);
        const sprayU = ramp(t, at(2, 0.55), at(2, 0.8));
        gaj.lift(lerp(0.0, 0.85, sprayU), 0.4); gaj.head.rotation.x = 0.18 * (1 - sprayU);
        for (const [a, x, z, yaw, ph] of [[wifeA, -3.4, -3.0, 0.9, 1], [wifeB, 2.6, -4.4, -0.3, 2], [calf, -1.9, 1.6, 1.4, 3]]) { a.root.visible = true; a.root.position.set(x, -0.15, z); a.root.rotation.y = yaw; a.sway(t, ph); a.lift(0.1, 0.5); }
        spray.root.visible = sprayU > 0.3; spray.root.position.set(-1.4, 4.6, -1.0); spray.tick(t, sprayU);
      } },
    // 3 a crocodile seizes his leg: water level, the crocodile surges up and its jaws close; he throws up his trunk
    { t: B[3][0] - 0.4, z: 0, look: STORM, lookAt: (t) => mixLook(DAY, STORM, ramp(t, B[3][0] - 0.4, B[3][0] + 0.4)), cam: [[0.2, 1.25, 11.0], [0.1, 1.3, 10.2]], at: [[-0.2, 2.2, 0.4], [-0.2, 2.3, 0.4]], fov: 42, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x1f4a6a, 0x3f6a88);
        gajAt(t, 0, 0, Math.PI / 2 - 0.5, 0.2);
        const bite = ramp(t, B[3][0], at(3, 0.45), E.in2);
        crocAt(t, bite, ramp(t, B[3][0] - 0.3, at(3, 0.4), E.out2));
        gaj.lift(ramp(t, at(3, 0.45), at(3, 0.8), E.antic), 0.9); gaj.ears(ramp(t, at(3, 0.45), at(3, 0.7)));
        gaj.tilt.rotation.x = -0.06 * ramp(t, at(3, 0.45), at(3, 0.7));
        splash.root.visible = true; splash.root.position.set(-0.9, WL, 0.9); splash.tick(t, win(t, at(3, 0.3), at(3, 0.9), 0.15));
      } },
    // 4 the herd pulls: wide; his wives on the bank side reach their trunks towards him, he strains forward
    { t: B[4][0] - 0.4, z: 0, look: STORM, cam: [[2.6, 3.0, 15.0], [2.2, 2.9, 14.0]], at: [[0.8, 2.0, -0.4], [0.8, 2.0, -0.4]], fov: 42, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x1f4a6a, 0x3f6a88);
        gajAt(t, 0, 0, Math.PI / 2 - 0.5, 0.25);
        const strain = 0.5 + 0.5 * Math.sin(t * 2.2);
        gaj.tilt.rotation.x = 0.05 * strain; gaj.lift(0.55 + 0.2 * strain, 0.7); gaj.ears(0.7);
        crocAt(t, 1);
        for (const [a, x, z, ph] of [[wifeA, 4.2, -1.8, 0], [wifeB, 4.4, 1.6, 1.3]]) { a.root.visible = true; a.root.position.set(x, -0.15, z); a.root.rotation.y = Math.atan2(0 - x, 0 - z) + (z > 0 ? 0.3 : -0.3); a.sway(t, ph); a.lift(0.55 + 0.15 * Math.sin(t * 2.2 + ph), 0.6); a.ears(0.6); }
        calf.root.visible = true; calf.root.position.set(5.4, 0, 0.2); calf.root.rotation.y = -Math.PI / 2; calf.lift(0.7, 0.6); calf.sway(t, 2);
        splash.root.visible = true; splash.root.position.set(-0.9, WL, 0.9); splash.tick(t, 0.5);
      } },
    // 5 a thousand years: the sun and the moon wheel over the lake; he sinks lower, his trunk drooping
    { t: B[5][0] - 0.4, z: 0, look: STORM, lookAt: (t) => { const c = 0.5 + 0.5 * Math.sin((t - B[5][0]) * 2.6); return mixLook(STORM, NIGHT, c); }, cam: [[1.0, 2.4, 14.0], [0.9, 2.3, 13.2]], at: [[0.3, 3.2, -2.0], [0.3, 3.0, -2.0]], fov: 42, ease: E.lin,
      act: (t) => {
        lake.tick(t * 3); lake.tint(0x1a3a5a, 0x34557a);
        const w = ramp(t, B[5][0] - 0.4, B[5][1] + 0.3, E.lin);
        gajAt(t, 0, 0, Math.PI / 2 - 0.3, 0.2 + 0.45 * w); gaj.lift(lerp(0.5, 0.0, w), 0.4); gaj.head.rotation.x = 0.22 * w; gaj.ears(lerp(0.5, 0.0, w));
        crocAt(t, 1, 1, 0.45 * w);
        const a = (t - B[5][0]) * 2.6;
        sunDisc.visible = moonDisc.visible = true;
        sunDisc.position.set(Math.cos(a) * 14, 4 + Math.sin(a) * 10, -40); moonDisc.position.set(-Math.cos(a) * 14, 4 - Math.sin(a) * 10, -40);
        sunDisc.material.opacity = 0.5 * clamp(Math.sin(a) * 3); moonDisc.material.opacity = 0.5 * clamp(-Math.sin(a) * 3);
      } },
    // 6 he stops trusting his own strength and prays: close and quiet at dusk; he lifts a golden lotus from the water
    { t: B[6][0] - 0.4, z: 0, look: NIGHT, lookAt: (t) => mixLook(NIGHT, STORM, 0.4), cam: [[5.4, 2.4, 6.8], [5.0, 2.35, 6.2]], at: [[1.5, 2.5, 0.4], [1.5, 2.5, 0.4]], fov: 38, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x1a3a5a, 0x34557a);
        gajAt(t, 0, 0, Math.PI / 2 - 0.15, 0.55);
        const pick = ramp(t, at(6, 0.2), at(6, 0.6), E.io), up = ramp(t, at(6, 0.6), B[6][1], E.io);
        gaj.lift(lerp(0.05, 0.0, pick) + 0.45 * up, 0.6); gaj.head.rotation.x = 0.25 * (1 - up);
        offering.visible = pick > 0.5;
        crocAt(t, 1, 1, 0.45);
        skyLight.visible = true; skyLight.position.set(-6, 14, -30); skyLight.material.opacity = 0.25 * ramp(t, at(6, 0.5), B[6][1]);
      } },
    // 7a Vishnu came on Garuda: through the clouds, a form of light in a gold halo, the discus turning beside him
    { t: B[7][0] - 0.4, z: 1, look: HEAVEN, noGround: true, cam: [[5.0, 11.4, 14.5], [4.4, 11.2, 13.4]], at: [[0, 11.6, 0], [0, 11.4, 0]], fov: 40, ease: E.out2,
      act: (t) => {
        rays.tick(t, 1);
        const w = ramp(t, B[7][0] - 0.4, at(7, 0.55), E.lin);
        garuda.root.visible = true; garuda.root.position.set(lerp(-3.0, 1.0, w), 10.0 + 0.3 * Math.sin(t * 2), lerp(-3, 1, w)); garuda.root.rotation.set(0.12, 0.75, 0); garuda.flap(0.3 * Math.sin(t * 3));
        disc.spin(t, 3); halo.rays.rotation.z = t * 0.3;
      } },
    // 7b Gajendra raises the lotus: golden light pours down; his trunk lifts the flower high
    { t: at(7, 0.55), z: 0, look: DIVINE, cam: [[5.6, 1.8, 8.6], [5.2, 1.9, 8.0]], at: [[1.4, 3.4, 0.3], [1.4, 3.6, 0.3]], fov: 40, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x3a7ab0, 0xb8b8a8);
        gajAt(t, 0, 0, Math.PI / 2 - 0.25, 0.45);
        gaj.lift(lerp(0.45, 1.0, ramp(t, at(7, 0.55), at(7, 0.85), E.antic)), 0.7); gaj.ears(0.4);
        offering.visible = true;
        crocAt(t, 1, 1, 0.35);
        skyLight.visible = true; skyLight.position.set(-3, 16, -18); skyLight.material.opacity = 0.45;
      } },
    // 8 the Lord pulls him from the lake; the discus flashes down, the light fills the frame, the crocodile is gone
    { t: B[8][0] - 0.4, z: 0, look: DIVINE, cam: [[2.4, 2.8, 14.6], [2.0, 3.0, 13.6]], at: [[0.2, 3.6, -0.6], [0.2, 3.8, -0.6]], fov: 42, ease: E.out2,
      act: (t) => {
        lake.tick(t); lake.tint(0x3a7ab0, 0xb8b8a8);
        const lift = ramp(t, B[8][0], at(8, 0.55), E.io), hit = at(8, 0.45);
        gajAt(t, 0, 0, Math.PI / 2 - 0.3, lerp(0.45, -0.1, lift)); gaj.lift(lerp(1.0, 0.5, lift), 0.7); offering.visible = true; gaj.ears(0.5);
        if (t < hit + 0.15) crocAt(t, 1, 1, 0.45 * (1 - lift));
        garuda.root.visible = true; garuda.root.position.set(-3.2, 5.9 + 0.2 * Math.sin(t * 2), -6.5); garuda.root.rotation.set(0.1, 0.5, 0); garuda.flap(0.25 * Math.sin(t * 3)); disc.root.visible = false; halo.rays.rotation.z = t * 0.3;
        const fall = ramp(t, B[8][0] + 0.3, hit, E.in2);
        discL.root.visible = t < hit; discL.root.position.set(lerp(-2.0, -1.6, fall), lerp(7.5, WL + 0.4, fall), lerp(-5.0, 1.2, fall)); discL.spin(t, 8);
        flash.visible = true; flash.position.set(-1.6, WL + 1.2, 1.2); flash.material.opacity = 0.75 * win(t, hit - 0.15, hit + 0.9, 0.12);
        const up = ramp(t, hit + 0.3, B[8][1] + 0.5);
        freed.visible = up > 0; freed.position.set(-2.0, WL + 0.6 + 6 * up, 1.4); freed.material.opacity = 0.4 * clamp(up * 5) * (1 - 0.5 * up);
        freedMotes.root.visible = true; freedMotes.root.position.set(-2.0, WL, 1.4); freedMotes.tick(t, up);
      } },
    // 9 his endurance, or his prayer: Gajendra free in the golden lake, lotus raised; Garuda and the light above
    { t: B[9][0] - 0.5, z: 0, look: DIVINE, cam: [[2.2, 2.4, 11.6], [2.4, 3.0, 14.2]], at: [[0.4, 3.0, -1.0], [0.4, 3.6, -1.5]], fov: 42, ease: E.io,
      act: (t) => {
        lake.tick(t); lake.tint(0x3a7ab0, 0xb8b8a8);
        gajAt(t, 0, 0, Math.PI / 2 - 0.4, -0.1); gaj.lift(0.85, 0.6); offering.visible = true; gaj.ears(0.3);
        skyLight.visible = true; skyLight.position.set(-4, 13, -24); skyLight.material.opacity = 0.35 * (1 - ramp(t, B[9][0], B[9][0] + 2.5)); // the Lord has gone; his light fades from the sky
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const a of herd) { a.rest(); a.root.rotation.set(0, 0, 0); a.root.position.set(0, 0, 0); }
    croc.rest(); croc.root.rotation.set(0, 0, 0);
    garuda.root.visible = false; garuda.root.rotation.set(0, 0, 0); disc.root.visible = true; discL.root.visible = false;
    offering.visible = false;
    spray.root.visible = false; splash.root.visible = false; spray.tick(t, 0); splash.tick(t, 0); freedMotes.tick(t, 0); rays.tick(t, 0);
    sunDisc.visible = moonDisc.visible = false; skyLight.visible = false; flash.visible = false; freed.visible = false; freedMotes.root.visible = false;
    lake.tint(0x2f7fb0, 0x6ab0d8);
    s.act(t, u, lt);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  const cast = [["Gajendra, king of the elephants", gaj], ["One of his wives", wifeA], ["Another of his wives", wifeB], ["A calf of the herd", calf], ["The crocodile (Huhu, under a curse)", croc], ["Garuda", garuda]];
  return { scene: st.scene, camera: st.camera, poseAt, cast };
}
