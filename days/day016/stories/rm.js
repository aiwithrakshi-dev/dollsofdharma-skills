// Day 16, Ramayana: Shiva catches the Ganga in his hair (Valmiki, Bala Kanda, sargas 42 to 44).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: Bhagiratha's austerity on Gokarna amid five fires, arms raised; Brahma grants Ganga's descent but warns
// that only Shiva can bear her fall; Bhagiratha stands on the tip of his toe for a year; proud Ganga means to sweep
// Shiva into the nether world; Shiva pens her in his matted locks, where she whirls for years; he lets her out into
// Lake Bindu in seven streams; the seventh follows Bhagiratha's chariot; the sage Jahnu drinks her and lets her go;
// she washes the ashes of Sagara's sons and they rise to heaven.
// Shiva is the engine's makeShiva (v3.6): ash-blue, the crescent on his high knot of matted locks, the third eye, the
// serpent, the tiger band, the trident; his long locks spread in a half wheel and white water whirls through them.
// He is never struck, never comic, calm throughout. Brahma is light in a halo over his lotus, never a one-headed doll.
// Ganga is the river itself and, at the top of the fall, a pale crowned form of light (no doll).
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeShiva, makeTrident } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeMotes, makeKunda, makeRiver, makeLotus, makeCloud, makeHalo, makeRig, makeLightForm, makeTorrent, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day016-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zP = st.zone(); // 0 the Himalayan peak in the storm: Shiva and the falling river
  const zG = st.zone(); // 1 Gokarna: the place of Bhagiratha's penance
  const zH = st.zone(); // 2 Brahma's heaven
  const zL = st.zone(); // 3 Lake Bindu and the seven streams, from high
  const zV = st.zone(); // 4 the plain: the chariot, the river behind it, Jahnu's hermitage
  const zN = st.zone(); // 5 the nether world: the ashes of Sagara's sons
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const SNOW = paint(0xe8eef6), ROCK = paint(0x8a8f9a);

  // ---- 0 the peak: a rocky summit, snow peaks all round, storm clouds to the sides ----
  zP.add(box(60, 0.05, 60, paint(0x9aa0aa), 0, 0.02, -6));
  const summit = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.6, 0.6, 9), ROCK); summit.position.set(0, -0.28, 0); zP.add(summit);
  for (const [x, z, r, h] of [[-26, -60, 14, 34], [22, -70, 16, 40], [-4, -95, 22, 52], [-50, -80, 18, 36], [46, -86, 18, 34], [-14, -30, 8, 16], [16, -34, 9, 18]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), ROCK); pk.position.set(x, h / 2 - 1, z); pk.rotation.y = hash(x, 3) * 3; zP.add(pk);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 6), SNOW); cap.position.set(x, h - 1 - h * 0.21 + 0.05, z); cap.rotation.y = pk.rotation.y; zP.add(cap);
  }
  const storm = [];
  for (const [x, y, z, s] of [[-7, 13, -6, 2.6], [7.5, 14, -7, 2.8], [-11, 10, -14, 3.2], [11, 11, -15, 3.0], [0, 17, -10, 3.4], [-4, 15.5, -4, 1.8], [4.5, 15.8, -3.5, 1.8]]) { const c = makeCloud(s); c.position.set(x, y, z); c.traverse((m) => { if (m.isMesh) m.material = paint(0x5a6478, 1); }); zP.add(c); storm.push(c); }
  const flashP = makeGlow(0xdfe8ff, 26); flashP.position.set(0, 14, -12); zP.add(flashP);
  const planted = makeTrident(2.8); planted.position.set(1.35, 0.5, -0.5); zP.add(planted);
  const torrent = makeTorrent({ len: 10.6, r: 0.42, n: 18, name: "the falling Ganga" }); torrent.root.position.set(0, 14.6, -0.42); zP.add(torrent.root);
  const ganga = makeLightForm({ s: 0.9, hex: 0xe6f6ff, glow: 0x9fd8f0, crown: true, halo: false, name: "Ganga, a form of light" }); ganga.root.position.set(0, 14.4, -0.6); zP.add(ganga.root);
  const mist = makeMotes({ n: 70, w: 3.2, h: 3.0, d: 2.4, hex: 0xeaf6ff, size: 0.09, rise: 0.2, sway: 0.6 }); mist.root.position.set(0, 3.0, -0.4); zP.add(mist.root);
  // the calm river running down from the peak (line 9)
  const peakRiver = makeRiver(2.2, 40, 0x6aaed0, 0xe6f4fa); peakRiver.mesh.position.set(1.6, 0.05, 12); peakRiver.mesh.rotation.z = 0.25; zP.add(peakRiver.mesh);

  // ---- 1 Gokarna: a high meadow under snow peaks; four fires round the king, the sun the fifth ----
  zG.add(box(80, 0.05, 80, paint(0x8a8a5a), 0, 0.02, -8));
  for (const [x, z, r, h] of [[-30, -70, 18, 38], [26, -80, 20, 44], [0, -110, 26, 58], [-60, -90, 20, 36]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), ROCK); pk.position.set(x, h / 2 - 1, z); zG.add(pk);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.45, h * 0.45, 6), SNOW); cap.position.set(x, h - 1 - h * 0.225 + 0.05, z); zG.add(cap);
  }
  const FIRES = [[-1.7, 1.0], [1.7, 1.0], [-1.6, -1.4], [1.6, -1.4]];
  const fires = FIRES.map(([x, z], k) => { const f = makeFire(0.55); f.root.position.set(x, 0.04, z); zG.add(f.root); return f; });
  const fireLight = new THREE.PointLight(0xffa050, 0, 9, 1.5); fireLight.position.set(0, 1.6, 0.4); zG.add(fireLight);
  const toeRock = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.5, 7), ROCK); toeRock.position.set(0, 0.25, -0.2); zG.add(toeRock);
  const snowfall = makeMotes({ n: 110, w: 8, h: 8, d: 6, hex: 0xffffff, size: 0.08, fall: 0.6, sway: 0.5 }); snowfall.root.position.set(0, 0, -0.5); zG.add(snowfall.root);
  for (const [x, z, h] of [[-7, -6, 6], [7, -7, 6.5], [-10, -12, 7]]) { const tr = makeTree(h, 0x2a5a3a); tr.position.set(x, 0, z); zG.add(tr); }

  // ---- 2 heaven: Brahma's light over a lotus, clouds to the sides ----
  zH.add(box(80, 0.05, 80, paint(0xdfe9ff), 0, 0.02, -8));
  for (const [x, y, z, s] of [[-6, 1.2, -6, 1.6], [6.5, 1.0, -7, 1.8], [-9, 2.5, -14, 2.2], [9, 2.2, -15, 2.2], [0, 0.8, -18, 2.6]]) { const c = makeCloud(s); c.position.set(x, y, z); zH.add(c); }
  const brahma = new THREE.Group(); brahma.position.set(-1.4, 0, -0.8); zH.add(brahma);
  const bLotus = makeLotus(0.9, 0xf6c0d0); bLotus.position.y = 1.05; brahma.add(bLotus);
  brahma.add(cyl(0.12, 0.16, 1.05, lacquer(0x4a8a4a), 0, 0.52, 0, 10));
  const bHalo = makeHalo({ r: 0.95, n: 24 }); bHalo.root.position.set(0, 2.2, -0.1); bHalo.face.visible = false; brahma.add(bHalo.root);
  const bGlow = makeGlow(0xfff0c8, 3.6); bGlow.position.set(0, 2.05, 0.05); bGlow.material.opacity = 0.6; brahma.add(bGlow);
  const bCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.95, fog: false })); bCore.position.set(0, 2.0, 0); brahma.add(bCore);
  brahma.traverse((m) => { if (m.isMesh) m.userData.floats = "Brahma's light"; });

  // ---- 3 Lake Bindu from high: a round lake, seven streams running out (three east, three west, one south) ----
  zL.add(box(160, 0.05, 160, paint(0x7a9a5a), 0, 0.02, -10));
  const lake = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), new THREE.MeshStandardMaterial({ color: 0x5a9ec8, roughness: 0.15, metalness: 0.1 })); lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.06, -6); zL.add(lake);
  const STREAMS = [-2.4, -1.95, -1.5, 1.5, 1.95, 2.4, 0].map((a) => a + Math.PI / 2); // angles round the lake; the last runs to the camera
  const streams = STREAMS.map((a, k) => {
    const r = makeRiver(1.2, 30, 0x4f94c0, 0xd8eef8); const g = new THREE.Group(); g.position.set(0, 0.055 + k * 0.001, -6); g.rotation.y = a + Math.PI / 2 * 0; zL.add(g);
    r.mesh.rotation.z = Math.PI / 2; r.mesh.position.set(0, 0, 0); g.add(r.mesh); return { g, r, a };
  });
  for (const [x, z, h] of [[-9, -14, 7], [9, -15, 7], [-12, -2, 6], [12, -3, 6], [-6, 4, 6], [7, 5, 6]]) { const tr = makeTree(h, 0x2f6a3a); tr.position.set(x, 0, z); zL.add(tr); }

  // ---- 4 the plain: a long river course; the chariot; the sage Jahnu's ritual ground by the water ----
  zV.add(box(200, 0.05, 120, paint(0x8fae5a), 0, 0.02, -10));
  const course = makeRiver(3.0, 80, 0x4f94c0, 0xd8eef8); course.mesh.rotation.z = Math.PI / 2; course.mesh.position.set(0, 0.05, -3.2); zV.add(course.mesh);
  const bed = box(80, 0.02, 3.0, paint(0xc9b48a), 0, 0.035, -3.2); zV.add(bed);
  const rig = makeRig({ coat: 0xfdfaf2, banner: C.vermilion }); zV.add(rig.root);
  const jKunda = makeKunda(0.5); jKunda.position.set(1.6, 0, 0.6); zV.add(jKunda);
  const jFire = makeFire(0.45); jFire.root.position.set(1.6, 0.38, 0.6); zV.add(jFire.root);
  const jHut = makeHut(1.1); jHut.position.set(-4.2, 0, 3.4); zV.add(jHut);
  for (const [x, z, h] of [[-8, 4, 7], [7, 5, 7], [-14, -9, 8], [14, -10, 8], [0, -14, 9]]) { const tr = makeTree(h, 0x2f7a3a); tr.position.set(x, 0, z); zV.add(tr); }
  const earGlow = [makeGlow(0xdff4ff, 0.9), makeGlow(0xdff4ff, 0.9)]; earGlow.forEach((g) => zV.add(g));

  // ---- 5 the nether world: grey heaps of ash in a dark cavern; the water comes; souls rise as light ----
  zN.add(box(60, 0.05, 60, paint(0x2a2430), 0, 0.02, -6));
  const ashM = paint(0x9a9590), ashD = paint(0x7a7570);
  const ASHAT = [[-1.6, 0.4], [-0.4, 1.4], [0.9, 0.5], [2.0, 1.5], [-2.6, 1.6], [0.2, -0.8], [1.8, -0.6], [-1.4, -1.2]];
  const heaps = ASHAT.map(([x, z], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5 + 0.12 * hash(k, 21), 0.42 + 0.15 * hash(k, 22), 14), k % 2 ? ashM : ashD); c.position.set(x, 0.2, z); zN.add(c); return c; });
  for (const [x, z, r, h] of [[-6.5, -6, 3, 9], [6.5, -7, 3.4, 10], [-9, 0, 2.6, 8], [9, 1, 2.8, 8], [-3, -16, 4, 11], [4, -18, 4, 12]]) { const s = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paint(0x3a3040)); s.position.set(x, h / 2, z); zN.add(s); }
  const netherWater = makeRiver(7, 18, 0x3f84b0, 0xcfe8f6); netherWater.mesh.position.set(0, 0.06, 0); zN.add(netherWater.mesh);
  const souls = makeMotes({ n: 90, w: 6, h: 9, d: 4, hex: 0xffe0a0, size: 0.13, rise: 0.8, sway: 0.4 }); souls.root.position.set(0, 0.2, 0.3); zN.add(souls.root);
  const nGlow = makeGlow(0xffe8b0, 10); nGlow.position.set(0, 6, -2); zN.add(nGlow);

  // ---- the cast ----
  const shiva = makeShiva({ scale: 1.3 });
  const bhag = makeDoll({ skin: 0xe9b07a, lower: 0xe0802a, upper: 0xe9b07a, hem: C.gold, band: C.gold, sashAcross: 0xfff6e6, hair: 0x2a1a12, beard: 0x2a1a12, tilak: "line", face: "calm", scale: 1.15 });
  bhag.crownSlot.add(makeCrown(0.85));
  const jahnu = makeDoll({ skin: 0xb98050, lower: 0xfff6e6, upper: 0xb98050, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xe9a050, hair: 0xe2ddd4, beard: 0xe6e1d8, bun: true, tilak: "line", face: "calm", scale: 1.1 });
  const actors = [shiva, bhag, jahnu];
  actors.forEach((a) => st.scene.add(a.root));
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const seat = (d, x, z, yaw = 0, y = 0) => { show(d); reset(d); place(d, x, z, yaw, y); };

  // ---- looks ----
  const STORM = { ...LOOKS.night, top: 0x1a2240, mid: 0x5a6a90, bot: 0x8a94b0, fog: [0x5a6488, 40, 260], key: [0xdfe8ff, 2.2], hemi: [0xaab8e0, 0x2a2a38, 0.95], sun: [0xffffff, 0, [0, 1, 0], 0.1], stars: 0, ground: 0x9aa0aa };
  const FLASH = { ...STORM, top: 0x6a7ab0, mid: 0xc8d4f4, bot: 0xe0e6f8, key: [0xffffff, 3.0], hemi: [0xe8eeff, 0x4a4a5a, 1.3] };
  const PENANCE = { ...LOOKS.dusk, ground: 0x8a8a5a, sun: [0xff9a4c, 1, [0, 0.26, -0.96], 1.4] };
  const WINTER = { ...LOOKS.dawn, top: 0x8aa4d0, mid: 0xdfe6f2, bot: 0xeef0f6, fog: [0xe6ecf6, 30, 240], ground: 0xdfe4ec, sun: [0xfff6e0, 0.8, [-0.4, 0.3, -0.86], 0.8] };
  const HEAVEN = { ...LOOKS.heaven };
  const VALLEY = { ...LOOKS.day, ground: 0x8fae5a };
  const ASHEN = { ...LOOKS.under, top: 0x0a0812, mid: 0x2a2040, bot: 0x1a1426, key: [0xffd8a0, 1.9], hemi: [0x8a80a8, 0x1a141c, 0.8] };
  const RISE = { ...LOOKS.gold, top: 0x3a2a5a, mid: 0xf0c070, bot: 0xa07040, ground: 0x3a3040 };
  const DAWNP = { ...LOOKS.dawn, ground: 0x9aa0aa };

  // Shiva on the summit, braced to receive her: the locks spread, arms out and a little forward
  const shivaPeak = (t, spreadU, waterU, open = 1) => {
    seat(shiva, 0, 0, 0, 0.02); shiva.trident.visible = false;
    shiva.jata.spread(spreadU); shiva.jata.water(waterU, t);
    arms(shiva, 0.55, 0.75 * spreadU + 0.1, 0.5, 0.7 * spreadU + 0.1); setEyes(shiva, open); express(shiva, "calm", 1);
  };
  const flashAt = (t, k) => win(t, k, k + 0.35, 0.06);

  const shots = [
    // 0 the hook: low on the summit in the storm; the river pours out of the clouds into Shiva's spread locks
    { t: 0, z: 0, look: STORM, lookAt: (t) => mixLook(STORM, FLASH, 0.6 * flashAt(t, at(0, 0.55))), cam: [[1.1, 1.35, 8.25], [1.05, 1.38, 8.05]], at: [[0, 2.78, 0], [0, 2.8, 0]], fov: 40, ease: E.out2, focus: 7.9, dof: 0.5, // words show beyond 1.04 to 1.16 x focus: the title reads over the falling river (depth 9.2 and more), Shiva stays in front
      act: (t) => {
        const f = ramp(t, 0, at(0, 0.45), E.in2);
        shivaPeak(t, ramp(t, 0, at(0, 0.3), E.io), ramp(t, at(0, 0.4), at(0, 0.8)));
        torrent.root.visible = true; torrent.set(0.8 + 0.2 * f, t);
        mist.root.visible = true; mist.tick(t, ramp(t, at(0, 0.4), at(0, 0.8)));
        flashP.visible = true; flashP.material.opacity = 0.5 * flashAt(t, at(0, 0.55));
      } },
    // 1 Gokarna at dusk: the king stands amid four fires, arms raised, the setting sun the fifth
    { t: B[1][0] - 0.4, z: 1, look: PENANCE, cam: [[0.4, 1.9, 9.4], [0.3, 1.9, 8.6]], at: [[0, 1.85, 0], [0, 1.85, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(bhag, 0, -0.2, 0); arms(bhag, 2.75, 0.12, 2.75, 0.12); setEyes(bhag, 0.08); express(bhag, "calm", 1);
        fires.forEach((f, k) => { f.root.visible = true; f.tick(t, k); }); fireLight.intensity = 3.5;
      } },
    // 2 heaven: Brahma comes as light over his lotus; the king, hands joined, hears the boon, then the warning
    { t: B[2][0] - 0.4, z: 2, look: HEAVEN, cam: [[0.3, 2.4, 13.4], [0.2, 2.4, 12.6]], at: [[0.0, 2.0, -0.2], [0.0, 2.0, -0.2]], fov: 38, ease: E.out2,
      act: (t) => {
        brahma.visible = true; bHalo.rays.rotation.z = t * 0.25; bGlow.material.opacity = 0.5 + 0.2 * win(t, at(2, 0.45), at(2, 0.95), 0.2);
        seat(bhag, 1.5, 0.6, 0); face(bhag, -1.4, -0.8); bhag.root.rotation.y += 0.8; pray(bhag, 0.95); express(bhag, "fear", 0.6 * ramp(t, at(2, 0.45), at(2, 0.7)));
        gaze(bhag, -1.4, 2.0, -0.8, 0.8);
      } },
    // 3 winter on Gokarna: the king on the point of a rock, on one toe, hands joined, eyes shut, snow falling round him
    { t: B[3][0] - 0.4, z: 1, look: WINTER, cam: [[-0.6, 1.4, 8.6], [-0.4, 1.5, 7.8]], at: [[0, 2.15, -0.2], [0, 2.15, -0.2]], fov: 38, ease: E.io,
      act: (t) => {
        seat(bhag, 0, -0.2, 0.15, 0.5); pray(bhag, 1); setEyes(bhag, 0.05); express(bhag, "calm", 1);
        toeRock.visible = true; snowfall.root.visible = true; snowfall.tick(t, 1);
      } },
    // 4 Ganga's pride: up in the storm the pale form of the river goddess, the torrent roaring down; Shiva small below
    { t: B[4][0] - 0.4, z: 0, look: STORM, lookAt: (t) => mixLook(STORM, FLASH, 0.5 * flashAt(t, at(4, 0.5))), cam: [[2.6, 10.6, 9.8], [2.9, 9.4, 10.8]], at: [[0, 10.8, -0.6], [0, 9.0, -0.6]], fov: 40, ease: E.io,
      act: (t) => {
        shivaPeak(t, 0.2, 0);
        ganga.root.visible = true; ganga.root.position.set(0, 8.8, -0.7); ganga.rig.scale.setScalar(1.4); ganga.set(1, t);
        torrent.root.visible = true; torrent.root.position.set(0, 10.0, -0.2); torrent.set(lerp(0.12, 0.36, ramp(t, B[4][0] - 0.4, B[4][1], E.in2)), t);
        flashP.visible = true; flashP.material.opacity = 0.45 * flashAt(t, at(4, 0.5));
      } },
    // 5 caught: close on Shiva; the river ends in his spread locks and whirls round the knot; his eyes close, calm
    { t: B[5][0] - 0.4, z: 0, look: STORM, cam: [[0.9, 2.9, 6.2], [0.7, 3.0, 5.5]], at: [[0, 3.0, 0], [0, 3.05, 0]], fov: 38, ease: E.out2,
      act: (t) => {
        shivaPeak(t, 1, 1, 1 - 0.85 * ramp(t, at(5, 0.5), at(5, 0.8)));
        torrent.root.visible = true; torrent.set(1, t);
        mist.root.visible = true; mist.tick(t, 1);
      } },
    // 6 Lake Bindu from high: the seven streams run out of the lake, three east, three west, one towards us
    { t: B[6][0] - 0.4, z: 3, look: VALLEY, cam: [[0.6, 21, 16], [0.4, 19.5, 14]], at: [[0, 0, -6.4], [0, 0, -6.4]], fov: 44, ease: E.io,
      act: (t) => {
        const g = ramp(t, at(6, 0.1), B[6][1] + 0.3, E.out2);
        streams.forEach((s, k) => { s.r.tick(t); const L = lerp(0.05, 1, clamp(g * 1.2 - k * 0.04, 0, 1)); s.r.mesh.scale.y = L; s.r.mesh.position.x = 4.0 + 15 * L; });
      } },
    // 7a the seventh stream follows the king's chariot across the plain (side on, level with the riders)
    { t: B[7][0] - 0.4, z: 4, look: VALLEY, cam: [[-3.4, 5.6, 18.4], [4.6, 5.6, 18.4]], at: [[-3.4, 1.3, -1.2], [4.6, 1.3, -1.2]], fov: 40, ease: E.lin,
      act: (t) => {
        jKunda.visible = false;
        const run = ramp(t, B[7][0] - 0.4, at(7, 0.42), E.lin);
        rig.root.visible = true; rig.root.position.set(lerp(-4.0, 4.0, run), 0, -0.6); rig.root.rotation.y = Math.PI / 2; rig.run(t - B[7][0], 1);
        seat(bhag, 0, 0, 0); bhag.root.position.set(rig.root.position.x - 0.0, 1.15, -0.6); bhag.root.rotation.y = Math.PI / 2 - 0.4; arms(bhag, 0.9, 0.1, 0.9, 0.1); express(bhag, "joy", 0.7);
        course.mesh.visible = true; course.tick(t); course.mesh.scale.y = clamp((rig.root.position.x + 42) / 80, 0.05, 1); course.mesh.position.x = -40 + 40 * course.mesh.scale.y;
      } },
    // 7b Jahnu's ritual ground: the sage, hands cupped, has drunk the river (the bed dry); then she flows again
    { t: at(7, 0.42), z: 4, look: VALLEY, cam: [[1.2, 2.1, 9.8], [1.0, 2.1, 9.2]], at: [[0.2, 1.75, -0.4], [0.2, 1.75, -0.4]], fov: 38, ease: E.out2,
      act: (t) => {
        seat(jahnu, 0, 0.2, -0.25, -0.38); setEyes(jahnu, 0.2); express(jahnu, "calm", 1);
        const back = ramp(t, at(7, 0.72), at(7, 0.92), E.io);
        arms(jahnu, lerp(1.15, 0.5, back), lerp(-0.45, 0.1, back), lerp(1.15, 0.5, back), lerp(-0.45, 0.1, back)); express(jahnu, "joy", back);
        course.mesh.visible = back > 0.01; course.tick(t); course.mesh.scale.y = back; course.mesh.position.x = -40 + 40 * back;
        jFire.root.visible = true; jFire.tick(t, 2);
        earGlow.forEach((g, i) => { g.visible = true; g.position.set((i ? 0.55 : -0.55) * 1.1, 1.98 * 1.1 - 0.38, 0.2); g.material.opacity = 0.5 * win(t, at(7, 0.68), at(7, 0.95), 0.08); });
      } },
    // 8 the nether world: the water runs over the grey heaps of ash; gold lights rise out of them into the dark
    { t: B[8][0] - 0.4, z: 5, look: ASHEN, lookAt: (t) => mixLook(ASHEN, RISE, ramp(t, at(8, 0.4), B[8][1])), cam: [[0.4, 2.6, 9.6], [0.3, 3.2, 9.0]], at: [[0, 1.2, 0], [0, 2.4, 0]], fov: 40, ease: E.io,
      act: (t) => {
        const w = ramp(t, B[8][0] - 0.4, at(8, 0.4), E.io);
        netherWater.mesh.visible = true; netherWater.tick(t); netherWater.mesh.scale.y = Math.max(0.02, w); netherWater.mesh.position.z = -9 + 9 * w;
        heaps.forEach((h, k) => { const g = 1 - 0.7 * ramp(t, at(8, 0.3) + 0.05 * k, at(8, 0.75) + 0.05 * k); h.scale.set(1, g, 1); h.position.y = 0.2 * g; });
        souls.root.visible = true; souls.tick(t, ramp(t, at(8, 0.35), at(8, 0.7)));
        nGlow.visible = true; nGlow.material.opacity = 0.35 * ramp(t, at(8, 0.45), B[8][1]);
      } },
    // 9 the question: dawn on the peak; Shiva at rest, the river held in his locks, a calm stream running down below
    { t: B[9][0] - 0.5, z: 0, look: DAWNP, cam: [[-0.8, 2.0, 10.4], [-0.9, 2.3, 11.6]], at: [[0, 3.5, 0], [0, 3.8, 0]], fov: 38, ease: E.io,
      act: (t) => {
        shivaPeak(t, 0.85, 0.7, 1); arms(shiva, 0.35, 0.15, 0.35, 0.15);
        peakRiver.mesh.visible = true; peakRiver.tick(t);
        storm.forEach((c) => (c.visible = false));
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); }
    torrent.root.visible = false; torrent.root.position.set(0, 14.6, -0.42); torrent.set(1, t); ganga.root.position.set(0, 14.4, -0.6); ganga.rig.scale.setScalar(0.9); ganga.root.visible = false; ganga.set(1, t); mist.root.visible = false; mist.tick(t, 0);
    flashP.visible = false; flashP.material.opacity = 0; storm.forEach((c) => (c.visible = true)); peakRiver.mesh.visible = false;
    fires.forEach((f) => (f.root.visible = false)); fireLight.intensity = 0; toeRock.visible = false; snowfall.root.visible = false; snowfall.tick(t, 0);
    brahma.visible = false; bHalo.rays.rotation.z = 0; bGlow.material.opacity = 0.6;
    streams.forEach((s) => { s.r.mesh.scale.y = 1; s.r.mesh.position.x = 19; });
    rig.root.visible = false; rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, 0); rig.run(0, 0);
    course.mesh.visible = true; course.mesh.scale.y = 1; course.mesh.position.x = 0; jFire.root.visible = false; jKunda.visible = true;
    earGlow.forEach((g) => { g.visible = false; g.material.opacity = 0; });
    netherWater.mesh.visible = false; netherWater.mesh.scale.y = 1; netherWater.mesh.position.z = 0; heaps.forEach((h) => { h.scale.set(1, 1, 1); h.position.y = 0.2; });
    souls.root.visible = false; souls.tick(t, 0); nGlow.visible = false;
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Shiva", shiva], ["King Bhagiratha", bhag], ["The sage Jahnu", jahnu]] };
}
