// Day 15, Ramayana: Sixty thousand princes turned to ash (Valmiki, Bala Kanda 40, with 41).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// No harm on screen: Kapila's "hum" is a blaze of gold light from his halo that fills the frame; the next shot shows
// only grey heaps of ash, the princes' spades and branches lying where they fell, sparks rising. The sixty thousand are
// five princes in front and, behind them in the dark, rows of small torch-bearing figures (a prop, not dolls).
// Kapila: "Vishnu in the semblance of a sage" (sarga 40): a sage doll, tawny-skinned, white beard and knot, saffron
// cloth, seated in meditation, a gold halo behind his head. The elephant that holds up the earth is Bhadra, snow-white
// (sarga 40), a great slab of rock and earth resting on his head. Ganga's descent is a falling river of light.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeFire, makeKunda, makeMotes, makeHalo, makeHorse, makeElephant, makeSerpent, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day015-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zC = st.zone(); // 0 the cavern in the north-east: Kapila and the horse
  const zR = st.zone(); // 1 the river bank at dusk: Vishvamitra tells the princes
  const zS = st.zone(); // 2 Sagara's sacrifice ground: the empty post
  const zD = st.zone(); // 3 the earth torn open: the digging
  const zE = st.zone(); // 4 under the earth: the white elephant who holds it up
  const zG = st.zone(); // 5 the ashes under Ganga's falling light
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  const rockM = paint(0x4a3a30), rockD = paint(0x2e241e), ashM = paint(0x9a9590), ashD = paint(0x6e6a66);
  const cave = (z, n, seed) => { // rock walls and hanging stones round a dark chamber
    for (let k = 0; k < n; k++) { const a = -1.45 + 2.9 * hash(k, seed), r = 10 + 4 * hash(k, seed + 1), h = 6 + 8 * hash(k, seed + 2); const m = new THREE.Mesh(new THREE.ConeGeometry(2 + 2 * hash(k, seed + 3), h, 6), k % 2 ? rockM : rockD); m.position.set(Math.sin(a) * r, h / 2 - 0.5, -Math.cos(a) * r - 2); m.rotation.y = hash(k, seed + 4) * 3; z.add(m); }
    for (let k = 0; k < 9; k++) { const h = 1.5 + 2.5 * hash(k, seed + 5); const m = new THREE.Mesh(new THREE.ConeGeometry(0.35 + 0.4 * hash(k, seed + 6), h, 6), rockD); m.rotation.x = Math.PI; m.position.set(-9 + 18 * hash(k, seed + 7), 10.5 - h / 2, -4 - 8 * hash(k, seed + 8)); z.add(m); }
  };
  const torch = (z, x, zz, h = 1.8) => { const g = new THREE.Group(); g.add(cyl(0.06, 0.08, h, lacquer(C.wood), 0, h / 2, 0, 8)); const f = makeFire(0.28); f.root.position.y = h; g.add(f.root); g.position.set(x, 0, zz); z.add(g); return f; };

  // ---- 0 the cavern ----
  zC.add(box(80, 0.05, 60, paint(0x3a2c22), 0, 0.02, -6));
  cave(zC, 16, 11);
  const mat = box(2.0, 0.03, 1.6, lacquer(0x7a5a3e), 0.7, 0.04, -1.0); zC.add(mat); // a deer-skin mat
  const caveFires = [torch(zC, -3.6, -3.4), torch(zC, 3.4, -4.2), torch(zC, -0.6, -5.4, 2.2)];
  const kHalo = makeHalo({ r: 0.62, n: 18 });
  const kGlow = makeGlow(0xffd890, 3.0); kGlow.material.opacity = 0.35;
  const blaze = makeGlow(0xfff0c0, 9); blaze.material.opacity = 0; blaze.position.set(0.7, 2.0, -0.6); zC.add(blaze);
  const ash = []; // heaps of ash where the princes stood, with their tools lying beside them
  const ASHAT = [[-1.9, 0.2], [-1.2, 1.5], [-2.9, 1.6], [-2.1, -1.1], [-3.2, 0.3], [-3.9, 1.3], [-0.9, 2.6], [-4.0, -1.0]];
  ASHAT.forEach(([x, z], k) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.5 + 0.12 * hash(k, 21), 0.42 + 0.15 * hash(k, 22), 14), k % 2 ? ashM : ashD); c.position.y = 0.2; g.add(c, ball(1, ashM, 0.3, 0.06, 0.2)); g.children[1].scale.set(0.3, 0.06, 0.24); g.position.set(x, 0, z); zC.add(g); ash.push(g); });
  const dropped = []; // spades and branches on the ground
  for (let k = 0; k < 5; k++) { const sp = new THREE.Group(); sp.add(cyl(0.03, 0.03, 1.3, lacquer(C.wood), 0, 0, 0, 6), box(0.22, 0.04, 0.3, metal(0x8a8f96, 0.5), 0, 0.7, 0)); sp.rotation.set(Math.PI / 2, 0, 0.6 * k); sp.position.set(ASHAT[k][0] + 0.55, 0.05, ASHAT[k][1] - 0.4); zC.add(sp); dropped.push(sp); }
  const sparks = makeMotes({ n: 60, w: 4.5, h: 4, d: 4, hex: 0xffc070, size: 0.08, rise: 0.5, sway: 0.3 }); sparks.root.position.set(-3, 0.2, 0.6); zC.add(sparks.root);
  // the crowd behind: small torch-lit figures in rows (the sixty thousand), a prop
  const crowd = new THREE.Group(); zC.add(crowd);
  const crowdM = [lacquer(0x8a2a2a), lacquer(0x3a5a8a), lacquer(0x8a6a2a), lacquer(0x4a6a3a)];
  for (let k = 0; k < 30; k++) {
    const f = new THREE.Group(), row = Math.floor(k / 10), x = -7.6 - row * 1.3 + 0.2 * hash(k, 31), z = -4.5 + (k % 10) * 1.0 + 0.3 * hash(k, 32);
    f.add(cyl(0.12, 0.26, 0.9, crowdM[k % 4], 0, 0.45, 0, 10), ball(0.15, lacquer(0xd9a070), 0, 1.05, 0), new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), metal(C.gold)));
    f.children[2].position.y = 1.27;
    if (k % 3 === 0) { const gl = makeGlow(0xffb060, 0.7); gl.material.opacity = 0.6; gl.position.set(0.2, 1.5, 0); f.add(gl); }
    f.position.set(x, 0, z); crowd.add(f);
  }

  // ---- 1 the river bank ----
  zR.add(box(100, 0.05, 80, paint(0xc9b080), 0, 0.02, -6));
  const riverR = makeRiver(160, 11, 0x2f6a8a, 0x9ad0e0); riverR.mesh.position.set(0, 0.06, -10); zR.add(riverR.mesh);
  for (const [x, z, h] of [[-7, -3, 7], [7.5, -4, 7.5], [-11, 2, 6.5], [10, 1, 7]]) { const tr = makeTree(h, 0x2f6a3a); tr.position.set(x, 0, z); zR.add(tr); }
  const campfire = makeFire(0.45); campfire.root.position.set(0.1, 0, 0.9); zR.add(campfire.root);

  // ---- 2 the sacrifice ground ----
  zS.add(box(100, 0.05, 80, paint(0xc9a86a), 0, 0.02, -6));
  const kunda = makeKunda(0.6); kunda.position.set(-0.3, 0, -2.4); zS.add(kunda);
  const sFire = makeFire(0.55); sFire.root.position.set(-0.3, 0.45, -2.4); zS.add(sFire.root);
  const yupa = new THREE.Group(); yupa.add(cyl(0.12, 0.15, 3.2, lacquer(0x8a5a2a), 0, 1.6, 0, 10), cyl(0.2, 0.2, 0.2, metal(C.gold), 0, 3.25, 0, 12));
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 18), lacquer(0xd9c08a)); rope.position.set(0.16, 1.1, 0.16); rope.rotation.set(1.2, 0, 0.4); yupa.add(rope);
  yupa.position.set(2.5, 0, -2.6); zS.add(yupa);
  for (const [x, z] of [[-4.2, -4], [4.6, -5], [-6, 0.5], [6.4, -0.5]]) { const b = new THREE.Group(); b.add(cyl(0.05, 0.05, 3, lacquer(C.wood), 0, 1.5, 0, 6), box(0.6, 0.8, 0.03, lacquer(C.vermilion), 0.32, 2.5, 0)); b.position.set(x, 0, z); zS.add(b); }
  for (const [x, z, h] of [[-9, -8, 8], [9, -9, 8.5], [-6.5, -18, 10]]) { const tr = makeTree(h, 0x3a7a3a); tr.position.set(x, 0, z); zS.add(tr); }

  // ---- 3 the digging ----
  zD.add(box(100, 0.05, 80, paint(0x8a6a44), 0, 0.02, -6));
  const pit = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), new THREE.MeshBasicMaterial({ color: 0x1a120c })); pit.rotation.x = -Math.PI / 2; pit.position.set(0, 0.05, -0.6); zD.add(pit);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; const m = ball(1, paint(k % 2 ? 0x7a5a38 : 0x6a4a2e), Math.cos(a) * 2.75, 0.1, -0.6 + Math.sin(a) * 2.75); m.scale.set(0.7, 0.35, 0.5); m.rotation.y = -a; if (Math.sin(a) > 0.25) zD.add(m); }
  for (const [x, z, r] of [[-8, -9, 2.2], [7, -11, 2.6], [-2, -16, 2.0], [11, -4, 1.8]]) { const p2 = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0x24180e })); p2.rotation.x = -Math.PI / 2; p2.position.set(x, 0.05, z); zD.add(p2); }
  const dust = makeMotes({ n: 50, w: 7, h: 3, d: 5, hex: 0xd8b888, size: 0.12, rise: 0.4, sway: 0.5 }); dust.root.position.set(0, 0.2, -0.6); zD.add(dust.root);
  const snake = makeSerpent({ s: 0.6, hex: 0x3a5a3a }); zD.add(snake.root);

  // ---- 4 the elephant under the earth ----
  zE.add(box(80, 0.05, 60, paint(0x3a2e26), 0, 0.02, -6));
  cave(zE, 14, 41);
  const bhadra = makeElephant({ s: 1.45, hex: 0xf2efe6, inner: 0xe8b0a8, cloth: C.maroon }); bhadra.root.position.set(0, 0, -3.2); zE.add(bhadra.root);
  const earth = new THREE.Group(); earth.position.set(0, 5.05, -3.4); zE.add(earth); // the earth he holds up on his head
  earth.add(box(9, 0.8, 6.5, paint(0x6a4a30), 0, 0, 0), box(9.2, 0.12, 6.7, paint(0x4a7a3a), 0, 0.45, 0));
  for (let k = 0; k < 6; k++) { const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 6), rockD); s2.rotation.x = Math.PI; s2.position.set(-4 + 8 * hash(k, 51), -0.8, -2.5 + 5 * hash(k, 52)); earth.add(s2); }
  const eFires = [torch(zE, -3.8, 0.4), torch(zE, 3.9, 0.2)];

  // ---- 5 the ashes under Ganga ----
  zG.add(box(80, 0.05, 60, paint(0x5a5048), 0, 0.02, -6));
  cave(zG, 12, 61);
  const gAsh = [[-1.4, -2.2], [-0.2, -2.8], [1.0, -2.3], [-0.8, -3.6], [0.6, -3.7], [1.9, -3.2]].map(([x, z], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.45, 14), k % 2 ? ashM : ashD); c.position.set(x, 0.22, z); zG.add(c); return c; });
  const ganga = makeRiver(2.6, 34, 0x8ac8f0, 0xf4fbff); ganga.mesh.rotation.set(0, 0, 0); ganga.mesh.position.set(0.2, 17, -4.4); zG.add(ganga.mesh);
  const splash = makeGlow(0xdff2ff, 5); splash.position.set(0.2, 0.8, -3.2); splash.material.opacity = 0.55; zG.add(splash);
  const souls = makeMotes({ n: 70, w: 4.5, h: 9, d: 2.5, hex: 0xeaf6ff, size: 0.1, rise: 0.9, sway: 0.3 }); souls.root.position.set(0.2, 0.3, -3.0); zG.add(souls.root);

  // ---- the cast ----
  const kapila = makeDoll({ skin: 0xc9925a, lower: 0xe0802a, upper: 0xc9925a, hem: 0x8a4a1a, band: 0x8a4a1a, sashAcross: 0xfff6e6, hair: 0xece6dc, beard: 0xf0ebe2, bun: true, tilak: "line", face: "calm", scale: 1.15 });
  kHalo.root.position.set(0, 0.12, -0.6); kapila.head.add(kHalo.root); kGlow.position.set(0, 0.2, -0.7); kapila.head.add(kGlow);
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const youth = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.85)); d.bow = makeBow(1.05); d.bow.position.set(0, -0.62, 0.06); d.armL.add(d.bow); return d; };
  const rama = youth(0x5f86c8, C.turmeric), laks = youth(0xf1c08a, C.vermilion);
  const sagara = makeDoll({ skin: 0xf1c08a, lower: 0xfff6e6, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0xf2efe8, beard: 0xf2efe8, tilak: "line", scale: 1.2 });
  sagara.crownSlot.add(makeCrown(1.0));
  const SONS = [[0xf1c08a, C.vermilion], [0xe9b07a, C.maroon], [0xf3c896, 0x2a6a9a], [0xd9a070, C.turmeric], [0xe0b080, 0x3a7a4a]];
  const sons = SONS.map(([sk, lo]) => { const d = makeDoll({ skin: sk, lower: lo, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.8)); return d; });
  // what each son carries: spades, a branch torn from a tree, a boulder
  const spade = () => { const g = new THREE.Group(); g.add(cyl(0.03, 0.03, 1.4, lacquer(C.wood), 0, 0.3, 0, 6), box(0.24, 0.32, 0.04, metal(0x8a8f96, 0.5), 0, -0.48, 0)); return g; };
  const tools = sons.map((d, i) => {
    let g;
    if (i === 3) { g = new THREE.Group(); g.add(cyl(0.05, 0.07, 1.5, lacquer(C.wood), 0, 0.4, 0, 8), ball(0.3, lacquer(0x3a7a3a), 0, 1.2, 0), ball(0.22, lacquer(0x2f6a3a), 0.2, 0.95, 0.1)); }
    else if (i === 4) { g = new THREE.Group(); const r = ball(1, paint(0x7a7068), 0, 0.12, 0); r.scale.set(0.3, 0.26, 0.28); g.add(r); }
    else g = spade();
    g.position.set(0, -0.66, 0.08); g.rotation.x = Math.PI / 2; d.armR.add(g); return g;
  });
  const bhag = makeDoll({ skin: 0xe9b07a, lower: 0xe0802a, upper: 0xe9b07a, hem: C.gold, band: C.gold, sashAcross: 0xfff6e6, hair: 0x2a1a12, beard: 0x2a1a12, tilak: "line", face: "calm", scale: 1.15 });
  bhag.crownSlot.add(makeCrown(0.9));
  const horse = makeHorse({ hex: 0xfdfaf2, mane: 0xe0d0a8, tack: C.vermilion, garland: true });
  const actors = [kapila, visva, rama, laks, sagara, ...sons, bhag];
  actors.forEach((a) => st.scene.add(a.root));
  st.scene.add(horse.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const CAVE = { ...LOOKS.under, top: 0x0a0608, mid: 0x3a2018, bot: 0x1a0e0a, fog: [0x1a0e0a, 16, 70], key: [0xffb070, 2.0], hemi: [0xb07a5a, 0x1a0e0a, 0.75], sun: [0xff8a3c, 0, [0, 0.4, -0.9], 1], stars: 0, ground: 0x3a2c22 };
  const FLASH = { ...LOOKS.gold, top: 0xfff0c8, mid: 0xfff8e4, bot: 0xffe0a0, fog: [0xfff0d0, 20, 120], key: [0xffffff, 3.1], hemi: [0xfff6dc, 0xd0a060, 1.25] };
  const DUSK = { ...LOOKS.dusk, ground: 0xc9b080 };
  const SACR = { ...mixLook(LOOKS.day, LOOKS.gold, 0.3), ground: 0xc9a86a };
  const DIG = { ...mixLook(LOOKS.dusk, LOOKS.day, 0.45), ground: 0x8a6a44, fog: [0xc8a070, 30, 200] };
  const DEEP = { ...CAVE, mid: 0x3a2a24, key: [0xffc890, 2.2], hemi: [0xc09a7a, 0x1a1410, 0.85] };
  const GANGA = { ...LOOKS.night, top: 0x101a40, mid: 0x3a5a9a, bot: 0x1a2440, fog: [0x1a2440, 20, 120], key: [0xcfe4ff, 2.2], hemi: [0xb0c8f0, 0x1a1c2c, 0.9], sun: [0xf2f5ff, 0, [0, 0.4, -0.9], 1], stars: 0.6, ground: 0x4a4a50 };

  const KX = 0.7, KZ = -1.0, KY = -0.4; // Kapila seated on his mat (scale 1.15): the skirt sinks to the floor
  const meditate = (open = 0) => { show(kapila); reset(kapila); place(kapila, KX, KZ, -0.25, KY); arms(kapila, 0.55, 0.05, 0.55, 0.05); setEyes(kapila, open); express(kapila, "calm", 1); };
  const grazing = (t) => { horse.root.visible = true; horse.root.position.set(2.1, 0, -3.6); horse.root.rotation.y = -Math.PI / 2 + 0.5; horse.head.rotation.x = 0.55 + 0.05 * Math.sin(t * 1.3); };
  const fires = (list, t) => list.forEach((f, i) => f.tick(t, i));
  // the sons charging in from the left (x, z at the end of the rush), weapons up
  const RUSH = [[-1.9, 0.2], [-1.2, 1.5], [-2.9, 1.6], [-2.1, -1.1], [-3.2, 0.3]];
  const charge = (t, a, b, raise = 1) => sons.forEach((d, i) => {
    const w = ramp(t, a, b, E.out2), [x, z] = RUSH[i];
    show(d); reset(d); place(d, lerp(x - 2.2, x, w), z, 0); face(d, KX, KZ); d.root.rotation.y -= 0.6;
    if (w < 1) stride(d, t * 8 + i, 1 - w, 0.12);
    express(d, "anger", 1); const up = raise * (2.25 + 0.2 * Math.sin(t * 5 + i));
    arms(d, 0.3, 0.2, i === 4 ? 2.4 : up, i === 4 ? 0.05 : 0.15);
  });

  const shots = [
    // 0 the hook: deep in the cavern a sage sits in meditation, a gold halo behind him, the white horse beside him;
    //   princes with spades and branches rush in out of the dark; at "a single sound" the halo blazes
    { t: 0, z: 0, look: CAVE, lookAt: (t) => mixLook(CAVE, FLASH, 0.6 * ramp(t, at(0, 0.7), B[0][1] + 0.2)), cam: [[0.6, 2.6, 11.8], [0.3, 2.5, 11.0]], at: [[-0.6, 1.8, -0.4], [-0.6, 1.8, -0.4]], fov: 40, ease: E.out2,
      act: (t) => {
        fires(caveFires, t); meditate(0); grazing(t);
        charge(t, -0.4, at(0, 0.75));
        crowd.visible = true;
        const bl = ramp(t, at(0, 0.7), B[0][1] + 0.2); blaze.visible = true; blaze.material.opacity = 0.8 * bl; kGlow.material.opacity = 0.35 + 0.5 * bl;
      } },
    // 1 by the river at dusk Vishvamitra tells Rama and Lakshmana the story of King Sagara
    { t: B[1][0] - 0.4, z: 1, look: DUSK, cam: [[1.0, 2.3, 10.4], [0.8, 2.25, 9.7]], at: [[0.2, 1.8, -0.2], [0.2, 1.8, -0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        riverR.tick(t); campfire.tick(t);
        show(visva); reset(visva); place(visva, -1.2, -0.6, 0.5); express(visva, "calm", 1);
        const tell = 0.6 + 0.25 * Math.sin(t * 2.2); arms(visva, 0.3, 0.1, tell, 0.35); gaze(visva, 1.0, 1.6, 0.4, 0.6);
        show(rama, laks); reset(rama); reset(laks);
        place(rama, 0.7, 0.6, -0.25); place(laks, 1.6, -0.3, -0.4); express(rama, "wonder", 0.4); express(laks, "wonder", 0.4);
        gaze(rama, -1.2, 2.6, -0.6, 0.35); gaze(laks, -1.2, 2.6, -0.6, 0.35);
      } },
    // 2 at the sacrifice the horse's post stands empty, its rope hanging loose; King Sagara points: go, find it; his
    //   sons bow and turn to go
    { t: B[2][0] - 0.4, z: 2, look: SACR, cam: [[0.9, 2.6, 12.6], [0.7, 2.5, 11.8]], at: [[0.45, 1.9, -0.8], [0.45, 1.9, -0.8]], fov: 40, ease: E.out2,
      act: (t) => {
        sFire.tick(t);
        const point = ramp(t, at(2, 0.4), at(2, 0.6), E.antic);
        show(sagara); reset(sagara); place(sagara, -1.3, -0.5, 0.55); express(sagara, point > 0.1 ? "stern" : "fear", 1);
        arms(sagara, 0.3, 0.15, lerp(0.3, 1.35, point), lerp(0.1, 0.5, point)); gaze(sagara, lerp(2.5, 3, point), 1.8, lerp(-2.6, 2, point), 1);
        [[0.5, 1.5], [1.4, 0.4], [2.2, 1.6]].forEach(([x, z], i) => {
          const d = sons[i]; show(d); reset(d); place(d, x, z, 0); face(d, -1.3, -0.5); d.root.rotation.y += 0.45;
          bow(d, 0.3 * win(t, at(2, 0.6), at(2, 0.9), 0.1)); express(d, "stern", 1); tools[i].visible = false;
        });
      } },
    // 3 they tear open the earth: a dark pit, spades flying, dust; a serpent flees from the broken ground
    { t: B[3][0] - 0.4, z: 3, look: DIG, cam: [[2.2, 7.0, 11.4], [1.9, 6.6, 10.6]], at: [[0, 0.9, -0.4], [0, 0.9, -0.4]], fov: 40, ease: E.out2,
      act: (t) => {
        dust.root.visible = true; dust.tick(t, 1);
        [[-2.4, -1.2], [2.4, -1.0], [-1.5, -2.7], [1.5, -2.7], [0.0, -3.3]].forEach(([x, z], i) => {
          const d = sons[i]; show(d); reset(d); place(d, x, z, 0); face(d, 0, -0.6);
          const dig = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.3);
          bow(d, 0.15 + 0.3 * dig); arms(d, 0.6 + 0.5 * dig, 0.15, 0.6 + 0.6 * dig, 0.12); express(d, "anger", 0.7);
        });
        const sw = ramp(t, B[3][0], B[3][1], E.lin);
        snake.root.visible = true; snake.root.position.set(lerp(2.6, 5.6, sw), 0.03, lerp(1.8, 2.8, sw)); snake.root.rotation.y = Math.PI / 2 - 0.3; snake.set(t, 1, 0, 0);
      } },
    // 4 deep below, a vast white elephant stands holding up the earth on his head; the princes join their hands and bow
    { t: B[4][0] - 0.4, z: 4, look: DEEP, cam: [[3.4, 2.4, 11.6], [3.0, 2.5, 10.8]], at: [[0, 3.1, -1.4], [0, 3.2, -1.4]], fov: 42, ease: E.out2,
      act: (t) => {
        fires(eFires, t); bhadra.rest(); bhadra.ears(0.3 + 0.2 * Math.sin(t * 1.2)); bhadra.sway(t); bhadra.lift(0.08 + 0.05 * Math.sin(t * 0.8), 0.5);
        [[-1.7, 2.2], [-0.5, 2.6], [0.7, 2.6], [1.9, 2.3], [-2.8, 1.6]].forEach(([x, z], i) => {
          const d = sons[i]; show(d); reset(d); place(d, x, z, 0); face(d, 0, -3.2); d.root.rotation.y += x < 0 ? 0.4 : -0.4;
          pray(d, ramp(t, at(4, 0.2 + 0.05 * i), at(4, 0.45 + 0.05 * i), E.antic)); bow(d, 0.2); express(d, "wonder", 0.8); tools[i].visible = false;
          gaze(d, 0, 4.6, -3.0, 0.7);
        });
      } },
    // 5 in the north-east: the horse grazing, and beside it, the sage Kapila in meditation; the princes stop and stare
    { t: B[5][0] - 0.4, z: 0, look: CAVE, cam: [[2.6, 2.5, 7.6], [2.3, 2.45, 7.0]], at: [[1.4, 2.1, -1.4], [1.4, 2.1, -1.4]], fov: 38, ease: E.out2,
      act: (t) => {
        fires(caveFires, t); meditate(0); grazing(t); crowd.visible = true;
        sons.forEach((d, i) => { if (i > 2) return; const [x, z] = RUSH[i]; show(d); reset(d); place(d, x - 1.0, z, 0); face(d, KX, KZ); express(d, "wonder", 0.6); arms(d, 0.3, 0.15, 0.6, 0.15); });
      } },
    // 6 "Thief!" they rush at him with spades, a branch and a boulder raised; he sits on, eyes closed
    { t: B[6][0] - 0.4, z: 0, look: CAVE, cam: [[0.2, 2.5, 11.2], [0.0, 2.4, 10.4]], at: [[-0.8, 1.8, -0.2], [-0.8, 1.8, -0.2]], fov: 40, ease: E.out2,
      act: (t) => {
        fires(caveFires, t); meditate(0); grazing(t); crowd.visible = true;
        charge(t, B[6][0] - 0.4, at(6, 0.85));
      } },
    // 7a Kapila opens his eyes; one sound: his halo blazes and gold light fills the cavern
    { t: B[7][0] - 0.4, z: 0, look: CAVE, lookAt: (t) => mixLook(CAVE, FLASH, 0.95 * win(t, at(7, 0.3), at(7, 0.62), 0.12)), cam: [[1.5, 1.9, 4.4], [1.4, 1.9, 4.0]], at: [[0.7, 2.05, -1.0], [0.7, 2.1, -1.0]], fov: 38, ease: E.out2,
      act: (t) => {
        fires(caveFires, t);
        const open = ramp(t, at(7, 0.12), at(7, 0.28));
        meditate(open); express(kapila, "anger", 0.45 * win(t, at(7, 0.2), at(7, 0.6), 0.1));
        const bl = win(t, at(7, 0.3), at(7, 0.62), 0.12);
        kGlow.material.opacity = 0.35 + 0.6 * bl; kHalo.root.scale.setScalar(1 + 0.25 * bl);
        blaze.visible = true; blaze.material.opacity = 0.9 * bl;
      } },
    // 7b grey heaps of ash where the princes stood, their spades on the ground, sparks rising; the horse grazes on;
    //   the sage sits in meditation again
    { t: at(7, 0.58), z: 0, look: CAVE, cam: [[0.6, 3.0, 9.8], [0.4, 2.9, 9.2]], at: [[-1.0, 0.9, 0.0], [-1.0, 0.9, 0.0]], fov: 40, ease: E.out2,
      act: (t) => {
        fires(caveFires, t); meditate(0); grazing(t);
        ash.forEach((g) => (g.visible = true)); dropped.forEach((g) => (g.visible = true));
        sparks.root.visible = true; sparks.tick(t, 1 - 0.5 * ramp(t, at(7, 0.58), B[7][1] + 0.4));
      } },
    // 8 Ganga's water, a river of light falling from above onto the ashes; souls rise; King Bhagiratha, generations
    //   later, stands with joined hands
    { t: B[8][0] - 0.4, z: 5, look: GANGA, cam: [[1.4, 2.0, 8.0], [1.2, 2.1, 7.4]], at: [[0.7, 2.3, -1.6], [0.7, 2.4, -1.6]], fov: 40, ease: E.out2,
      act: (t) => {
        ganga.tick(t * 3); souls.root.visible = true; souls.tick(t, ramp(t, B[8][0], at(8, 0.5)));
        show(bhag); reset(bhag); place(bhag, 1.9, -1.0, -0.45);
        pray(bhag, 1); express(bhag, "joy", ramp(t, at(8, 0.4), at(8, 0.8))); gaze(bhag, 0.2, 5, -4.4, 0.4);
      } },
    // 9 the end card: the river of light on the ashes, the souls rising into the dark, low and wide
    { t: B[9][0] - 0.5, z: 5, look: GANGA, cam: [[0.6, 1.2, 9.6], [0.5, 1.2, 9.0]], at: [[0.3, 2.1, -2.5], [0.3, 2.15, -2.5]], fov: 40, ease: E.io,
      act: (t) => {
        ganga.tick(t * 3); souls.root.visible = true; souls.tick(t, 1);
        show(bhag); reset(bhag); place(bhag, 1.5, -0.7, -0.35); pray(bhag, 1); express(bhag, "joy", 1); gaze(bhag, 0.2, 4, -4.4, 0.35);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const a of actors) { a.root.visible = false; a.root.rotation.set(0, 0, 0); setEyes(a, 1); }
    horse.root.visible = false; horse.root.position.set(0, 0, 0); horse.root.rotation.set(0, 0, 0); horse.head.rotation.set(0, 0, 0);
    tools.forEach((g) => (g.visible = true));
    crowd.visible = false; blaze.visible = false; blaze.material.opacity = 0; kGlow.material.opacity = 0.35; kHalo.root.scale.setScalar(1);
    ash.forEach((g) => (g.visible = false)); dropped.forEach((g) => (g.visible = false));
    sparks.root.visible = false; sparks.tick(t, 0); dust.root.visible = false; dust.tick(t, 0); souls.root.visible = false; souls.tick(t, 0);
    snake.root.visible = false; snake.root.position.set(0, 0, 0); snake.root.rotation.set(0, 0, 0); snake.set(0, 0, 0, 0);
    bhadra.rest();
    s.act(t, u, lt);
    actors.forEach((a, k) => a.root.visible && idle(a, t, k));
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt,
    cast: [["Kapila, Vishnu in a sage's form", kapila], ["Vishvamitra", visva], ["Rama", rama], ["Lakshmana", laks], ["King Sagara", sagara],
      ...sons.map((d, i) => [`A son of Sagara (${i + 1})`, d]), ["King Bhagiratha", bhag], ["The sacrificial horse", horse], ["Bhadra, the white elephant of the north", bhadra]] };
}
