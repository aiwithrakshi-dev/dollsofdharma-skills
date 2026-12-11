// Day 11, Mahabharata: A hundred sons from a lump of flesh (Adi Parva, Sambhava Parva, section 115 in Ganguli).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Gandhari wears her blindfold (made in the engine since v3.2). The "hard mass of flesh like an iron ball" is shown
// as the text says it: a dark iron-grey ball on a bronze tray, never as anything bodily. The forced birth is not
// staged: Gandhari turns away and a lamp goes out. The hundred and one pieces are small lights that fly into the pots.
// The omens at Duryodhana's birth are a red moon, wind, dark birds and far fires; no animal is harmed or shown close.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, makeStage, makeGlow, makeTree, makeHut, makeLamp, makeMoon, makeMotes, makeVessel, makeCradle, makeCrane, makeFire, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day011-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zP = st.zone(); // 0 the hidden room of the hundred pots
  const zC = st.zone(); // 1 Gandhari's chamber in the palace
  const zF = st.zone(); // 2 the forest at dawn: Kunti's son
  const zO = st.zone(); // 3 the night of omens over the city
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- the hidden room: a hundred and one pots of ghee in rows, lamps on the walls ----
  zP.add(box(60, 0.05, 60, paint(0x5a3826), 0, 0.02, -6));
  zP.add(box(30, 12, 0.6, paint(0x7a3a2a), 0, 6, -17.5));
  for (const sx of [-1, 1]) zP.add(box(0.6, 12, 30, paint(0x6a3424), sx * 9.5, 6, -4));
  const tmpl = makeVessel(0.78, { body: 0xb8783a, lidHex: 0xc99a5a, fill: 0xfff0c8 });
  const pots = [];
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) pots.push([(c - 4.5) * 1.3 + (r % 2 ? 0.3 : -0.3), -2.4 - r * 1.35]);
  pots.push([0, -16.2]); // the hundred and first
  const potObjs = pots.map(([x, z], i) => {
    const p = tmpl.root.clone(); p.position.set(x, 0.03, z); p.rotation.y = hash(i, 3) * 6.28; zP.add(p);
    const lid = p.children[3];
    const glow = makeGlow(0xffd27a, 0.9); glow.position.set(x, 0.62, z); glow.material.opacity = 0; zP.add(glow);
    return { p, lid, glow, x, z, d: Math.hypot(x, z + 2.4) };
  });
  const POT_TOP = 0.55;
  const wallLamps = [];
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const l = makeLamp(2.2); l.root.position.set(sx * 9.0, 2.6, -1 - k * 4); zP.add(l.root); wallLamps.push(l); }
  const potLight = new THREE.PointLight(0xffc080, 3, 22, 1.4); potLight.position.set(0, 4.5, -4); zP.add(potLight);
  // the tray on its stand: the iron-grey ball
  const stand = new THREE.Group();
  stand.add(cyl(0.18, 0.32, 0.9, lacquer(C.maroon), 0, 0.45, 0, 20), cyl(0.36, 0.36, 0.05, metal(C.gold, 0.4), 0, 0.9, 0, 24));
  zP.add(stand);
  const tray = new THREE.Group();
  tray.add(cyl(0.5, 0.42, 0.05, metal(0xc08a3a, 0.35), 0, 0.025, 0, 32));
  const rimT = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 32), metal(0xc08a3a, 0.35)); rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.05; tray.add(rimT);
  const lump = ball(0.26, metal(0x4a4650, 0.55), 0, 0.3, 0); tray.add(lump);
  const lumpGlow = makeGlow(0xffb070, 1.3); lumpGlow.position.set(0, 0.3, -0.05); lumpGlow.material.opacity = 0.18; tray.add(lumpGlow);
  st.scene.add(tray);
  const drops = makeMotes({ n: 40, w: 0.9, h: 1.6, d: 0.9, hex: 0xd8f0ff, size: 0.07, rise: 0, fall: 1.6, sway: 0.05 });
  zP.add(drops.root);
  // the hundred and one pieces: small lights the size of a thumb
  const seedMat = new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false });
  const seedGeo = new THREE.SphereGeometry(0.06, 10, 8);
  const seeds = pots.map(() => { const m = new THREE.Mesh(seedGeo, seedMat); m.userData.floats = "the pieces of the ball"; zP.add(m); return m; });
  const rising = makeMotes({ n: 160, w: 14, h: 6, d: 14, hex: 0xffd890, size: 0.14, rise: 0.6, sway: 0.2 });
  rising.root.position.set(0, 0.5, -8.5); zP.add(rising.root);
  const cradleP = makeCradle(0xe9c9a0, C.turmeric); cradleP.root.position.set(1.4, 0, 0.4); zP.add(cradleP.root);
  const babyGlow = makeGlow(0xffd890, 1.6); zP.add(babyGlow);

  // ---- Gandhari's chamber: maroon walls, a window with the moon, lamps on stands ----
  zC.add(box(60, 0.05, 60, paint(0x6a4a34), 0, 0.02, -6));
  zC.add(box(9, 0.04, 6, paint(0x7a1f2c), 0, 0.05, -1));
  const back = new THREE.Group();
  back.add(box(7.5, 9, 0.5, paint(0x8a2e2a), -5.3, 4.5, -4.6), box(7.5, 9, 0.5, paint(0x8a2e2a), 5.3, 4.5, -4.6), box(3.1, 2.2, 0.5, paint(0x8a2e2a), 0, 7.9, -4.6), box(3.1, 1.7, 0.5, paint(0x8a2e2a), 0, 0.85, -4.6));
  back.add(box(3.3, 0.18, 0.6, metal(C.gold, 0.4), 0, 6.8, -4.5), box(3.3, 0.18, 0.6, metal(C.gold, 0.4), 0, 1.7, -4.5));
  zC.add(back);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ color: 0x1a2a5a, fog: false })); sky.position.set(0, 4.5, -9); zC.add(sky);
  const moonC = makeMoon(0.55); zC.add(moonC.root);
  const doorLight = makeGlow(0xffe8c0, 5); doorLight.position.set(-4.0, 2.4, -3.2); zC.add(doorLight);
  const cLamps = [-2.6, 2.6].map((x) => { const l = makeLamp(2.6); const pole = cyl(0.05, 0.14, 1.7, metal(C.gold, 0.4), x, 0.85, -2.6, 10); l.root.position.set(x, 1.72, -2.6); zC.add(l.root, pole); return l; });
  const cLight = new THREE.PointLight(0xffb070, 3, 14, 1.5); cLight.position.set(0, 3.2, 1.0); zC.add(cLight);
  const bless = makeGlow(0xfff0c0, 1.8); zC.add(bless);

  // ---- the forest at dawn: a hut, trees, Kunti's cradle in the first sun ----
  zF.add(box(60, 0.05, 60, paint(0x7a8a48), 0, 0.02, -6));
  for (const [x, z, h, hex] of [[-4.5, -6, 8, 0x2c8a4c], [4.6, -8, 9, 0x2f9e58], [-7, -14, 10, 0x3a7a3a], [7.5, -3, 7, 0x2c8a4c]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zF.add(tr); }
  const hut = makeHut(1.1); hut.position.set(-3.2, 0, -4.4); zF.add(hut);
  const cradleF = makeCradle(0xe9c9a0, C.leaf); cradleF.root.position.set(0.7, 0, -0.4); zF.add(cradleF.root);
  const sunGlow = makeGlow(0xfff0c0, 2.2); sunGlow.position.set(0.7, 1.55, -0.1); zF.add(sunGlow);

  // ---- the night of omens: the city's towers against a red moon, wind, dark birds, far fires ----
  zO.add(box(80, 0.05, 80, paint(0x2a2230), 0, 0.02, -10));
  for (let k = 0; k < 9; k++) { const x = (k - 4) * 4.2, h = 5 + 4 * hash(k, 5); zO.add(box(2.6, h, 2.6, paint(0x2a2030), x, h / 2, -22 - 4 * hash(k, 6)), cyl(0.2, 1.5, 1.6, paint(0x3a2a3a), x, h + 0.8, -22 - 4 * hash(k, 6), 6)); }
  const moonO = makeMoon(3.0, 0xf2b08a); moonO.root.position.set(4, 8.5, -60); zO.add(moonO.root);
  const fires = [[-14, -34], [12, -38], [-4, -44]].map(([x, z]) => { const f = makeFire(1.4); f.root.position.set(x, 0, z); zO.add(f.root); return f; });
  const wind = makeMotes({ n: 140, w: 26, h: 9, d: 14, hex: 0xc8a080, size: 0.12, rise: 0.1, sway: 2.2 });
  wind.root.position.set(0, 0, -10); zO.add(wind.root);
  const crows = [0, 1, 2].map(() => { const b = makeCrane(0x2a2228); b.setWings(0, 0); zO.add(b.root); return b; });
  for (const [x, z, h] of [[-7, -8, 7], [7, -10, 8]]) { const tr = makeTree(h, 0x1f2a2a, 0.15); tr.position.set(x, 0, z); zO.add(tr); }

  // ---- the cast ----
  const gandhari = makeDoll({ skin: 0xf6d2a8, female: true, lower: 0x1fa3a3, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", blindfold: 0x3a2a4a, face: "calm", scale: 1.0 });
  const vyasa = makeDoll({ skin: 0x9a6a44, lower: 0xc98a3a, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xd9d4cc, beard: 0xe9e4dc, bun: true, tilak: "line", face: "calm", scale: 1.2 }); // dark-skinned sage, grey beard, matted hair in a knot
  const vstaff = cyl(0.04, 0.045, 3.0, lacquer(C.wood), 0, -0.6, 0.08, 8); vyasa.armL.add(vstaff);
  const kunti = makeDoll({ skin: 0xf1c08a, female: true, lower: C.vermilion, upper: 0xfff3c4, hem: C.gold, band: C.gold, tilak: "dot", scale: 0.95 });
  const actors = [gandhari, vyasa, kunti];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const LAMPLIT = { ...LOOKS.under, top: 0x2a1410, mid: 0x7a4a2a, bot: 0x4a2a1a, fog: [0x3a2014, 20, 70], key: [0xffc890, 2.4], hemi: [0xffc8a0, 0x3a2418, 0.95], sun: [0xff8a3c, 0, [0.3, 0.6, 0.5], 1], stars: 0, ground: 0x5a3826 };
  const CHAMBER = { ...LAMPLIT, mid: 0x8a4a30, key: [0xffd0a0, 2.4] };
  const CNIGHT = { ...LAMPLIT, mid: 0x4a3040, key: [0xc0c8ff, 1.6], hemi: [0x9aa0d0, 0x2a1a20, 0.85] };
  const DAWN = { ...LOOKS.dawn, ground: 0x7a8a48 };
  const OMEN = { ...LOOKS.night, top: 0x1a0a1a, mid: 0x6a2a2a, bot: 0x3a1a1a, fog: [0x4a1e1e, 30, 160], key: [0xffa080, 1.7], hemi: [0xb08080, 0x1a1016, 0.8], sun: [0xff8a5a, 0, [0.3, 0.4, -0.8], 1], stars: 0.4, ground: 0x2a2230 };

  const trayOn = (x, y, z) => { tray.visible = true; tray.position.set(x, y, z); };
  function potsLit(t, k, wave = -1, lift = 0) {
    potObjs.forEach((o, i) => {
      const w = wave < 0 ? 1 : clamp((wave - o.d * 0.07) / 0.25);
      o.glow.material.opacity = k * (0.12 + 0.5 * w * lift) * (0.85 + 0.15 * Math.sin(t * 3 + i));
      o.lid.position.y = 0.67 + 0.42 * w * lift; o.lid.rotation.z = 0.35 * w * lift * (i % 2 ? 1 : -1);
      o.glow.position.y = 0.62 + 0.9 * w * lift;
    });
    wallLamps.forEach((l, i) => l.set(1, t, i));
  }

  const shots = [
    // 0 the hook: blindfolded Gandhari before the iron-grey ball on its tray; the hundred pots behind her in lamplight
    { t: 0, z: 0, look: LAMPLIT, cam: [[0.9, 2.7, 8.8], [0.6, 2.55, 7.8]], at: [[0.3, 1.75, -0.4], [0.3, 1.7, -0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        potsLit(t, 1);
        stand.visible = true; stand.position.set(1.15, 0, 0.9); trayOn(1.15, 0.93, 0.9);
        show(gandhari); reset(gandhari); place(gandhari, -0.55, 0.2, 0.35); express(gandhari, "calm", 1); pray(gandhari, 0.75);
      } },
    // 1 Vyasa blesses Gandhari: in her chamber, his hand raised, she bows with joined hands
    { t: B[1][0] - 0.4, z: 1, look: CHAMBER, cam: [[0.4, 3.0, 10.6], [0.3, 2.9, 9.6]], at: [[0, 2.1, -0.6], [0, 2.1, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        cLamps.forEach((l, i) => l.set(1, t, i)); moonC.root.position.set(0.8, 5.2, -8.8);
        show(vyasa, gandhari);
        reset(vyasa); place(vyasa, -1.2, -0.9, 0.55); express(vyasa, "calm", 1); arms(vyasa, 0.3, 0.05, 0.5 + 0.8 * ramp(t, B[1][0], B[1][0] + 0.9, E.antic), 0.25); gaze(vyasa, 1.0, 2.0, 0.0, 1);
        reset(gandhari); place(gandhari, 1.05, 0.0, -0.6); pray(gandhari, 1); bow(gandhari, 0.35 * ramp(t, B[1][0] + 0.3, B[1][0] + 1.2, E.antic)); express(gandhari, "joy", 1);
        bless.visible = true; bless.position.set(-0.25, 3.15, -0.2); bless.material.opacity = 0.35 * ramp(t, B[1][0] + 0.4, B[1][0] + 1.2);
      } },
    // 2 two long years: night in the chamber, Gandhari alone, the moon crossing the window, the lamps low
    { t: B[2][0] - 0.4, z: 1, look: CNIGHT, cam: [[0.3, 2.6, 6.8], [0.2, 2.55, 6.1]], at: [[0, 2.05, -0.6], [0, 2.05, -0.6]], fov: 36, ease: E.lin,
      act: (t) => {
        const w = ramp(t, B[2][0] - 0.4, B[2][1] + 0.6, E.lin);
        cLamps.forEach((l, i) => l.set(0.6, t, i)); moonC.root.position.set(lerp(-1.4, 1.4, w), 5.0 + 0.6 * Math.sin(w * Math.PI), -8.8);
        show(gandhari); reset(gandhari); place(gandhari, 0, -0.6, 0); express(gandhari, "grief", ramp(t, B[2][0], B[2][0] + 1.0)); pray(gandhari, 0.55); bow(gandhari, 0.12);
      } },
    // 3a Kunti has borne a son: dawn in the forest, the cradle in the first sun, Kunti bent over it, smiling
    { t: B[3][0] - 0.4, z: 2, look: DAWN, cam: [[3.4, 2.7, 6.4], [3.0, 2.6, 5.8]], at: [[0.0, 1.6, -0.6], [0.0, 1.6, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        cradleF.rock.rotation.z = 0.06 * Math.sin(t * 2.2); sunGlow.material.opacity = 0.35;
        show(kunti); reset(kunti); place(kunti, -0.55, -0.7, 0.9); express(kunti, "joy", 1); bow(kunti, 0.3); arms(kunti, 0.9, 0.1, 0.9, 0.1); gaze(kunti, 0.7, 1.3, -0.3, 1);
      } },
    // 3b in despair: back in the dark chamber Gandhari turns away, hands to her face; the lamp beside her goes out
    { t: at(3, 0.5), z: 1, look: CNIGHT, cam: [[-0.6, 2.6, 7.0], [-0.5, 2.55, 6.4]], at: [[0, 2.0, -0.6], [0, 2.0, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const out = ramp(t, at(3, 0.7), at(3, 0.95));
        cLamps[0].set(0.6, t, 0); cLamps[1].set(0.6 * (1 - out), t, 1); cLight.intensity = 3 * (1 - 0.6 * out);
        show(gandhari); reset(gandhari); place(gandhari, 0, -0.6, lerp(0.2, -0.5, ramp(t, at(3, 0.5), at(3, 0.8)))); express(gandhari, "grief", 1);
        pray(gandhari, ramp(t, at(3, 0.55), at(3, 0.8), E.antic)); bow(gandhari, 0.35 * ramp(t, at(3, 0.6), at(3, 0.9)));
      } },
    // 4 a hard ball, like iron: close on the tray; she lifts it, turning to carry it away
    { t: B[4][0] - 0.4, z: 1, look: CNIGHT, cam: [[0.9, 2.3, 5.6], [0.7, 2.25, 5.0]], at: [[0.1, 1.45, 0.0], [0.1, 1.5, 0.0]], fov: 36, ease: E.out2,
      act: (t) => {
        cLamps.forEach((l, i) => l.set(0.7, t, i));
        const lift = ramp(t, at(4, 0.5), at(4, 0.85), E.io), turn = ramp(t, at(4, 0.7), at(4, 1.0));
        show(gandhari); reset(gandhari);
        const yaw = lerp(0, 0.6, turn);
        place(gandhari, 0, -0.9, yaw); express(gandhari, "grief", 1); arms(gandhari, 0.7 + 0.75 * lift, 0.05, 0.7 + 0.75 * lift, 0.05);
        stand.visible = true; stand.position.set(0, 0, 0.35);
        const tx = lerp(0, Math.sin(yaw) * 1.0, lift), tz = lerp(0.35, -0.9 + Math.cos(yaw) * 1.0, lift);
        trayOn(tx, lerp(0.93, 1.22, lift), tz);
      } },
    // 5a Vyasa came: he strides in from the lit doorway, his hand raised; Gandhari turns to him, the tray back on its stand
    { t: B[5][0] - 0.4, z: 1, look: CHAMBER, cam: [[1.4, 3.0, 10.4], [1.2, 2.9, 9.6]], at: [[-0.6, 2.1, -0.8], [-0.6, 2.1, -0.8]], fov: 36, ease: E.out2,
      act: (t) => {
        cLamps.forEach((l, i) => l.set(1, t, i)); doorLight.visible = true; doorLight.material.opacity = 0.5;
        const w = ramp(t, B[5][0] - 0.4, B[5][0] + 1.0, E.out2);
        show(vyasa, gandhari);
        reset(vyasa); place(vyasa, lerp(-3.4, -1.6, w), -1.4, 0.9); if (w < 1) stride(vyasa, t * 5, 1 - w, 0.04); express(vyasa, "calm", 1); arms(vyasa, 0.3, 0.05, 0.4 + 0.9 * ramp(t, B[5][0] + 0.6, B[5][0] + 1.4, E.antic), 0.2);
        reset(gandhari); place(gandhari, 1.1, -0.3, -0.9); express(gandhari, "grief", 0.6); pray(gandhari, 0.6);
        stand.visible = true; stand.position.set(0.4, 0, 0.7); trayOn(0.4, 0.93, 0.7);
        gaze(vyasa, 0.4, 1.2, 0.7, 0.8);
      } },
    // 5b a hundred pots of ghee: down the rows in the hidden room, lamps catching the lids
    { t: at(5, 0.55), z: 0, look: LAMPLIT, cam: [[-4.8, 3.2, 1.6], [-3.6, 3.1, 0.2]], at: [[1.0, 0.8, -8.0], [1.4, 0.8, -9.0]], fov: 36, ease: E.lin,
      act: (t) => { potsLit(t, 1); } },
    // 6 cool water, a hundred and one pieces: Vyasa sprinkles the ball, it breaks into small lights that fly into the pots
    { t: B[6][0] - 0.4, z: 0, look: LAMPLIT, cam: [[1.6, 3.4, 6.8], [1.6, 3.9, 7.6]], at: [[0.3, 1.3, -1.2], [0.2, 1.1, -3.4]], fov: 36, ease: E.io,
      act: (t) => {
        potsLit(t, 1);
        stand.visible = true; stand.position.set(0.8, 0, 0.6); trayOn(0.8, 0.93, 0.6);
        show(vyasa); reset(vyasa); place(vyasa, -0.45, 1.3, 1.0); express(vyasa, "calm", 1); arms(vyasa, 0.3, 0.05, 0.9 + 0.15 * Math.sin(t * 4), 0.35); gaze(vyasa, 0.8, 1.2, 0.8, 1);
        drops.root.visible = true; drops.root.position.set(0.8, 1.25, 0.6); drops.tick(t, 1 - ramp(t, at(6, 0.35), at(6, 0.45)));
        const split = ramp(t, at(6, 0.3), at(6, 0.42));
        lump.scale.setScalar(0.26 * (1 - split)); lumpGlow.material.opacity = 0.18 + 0.5 * win(t, at(6, 0.28), at(6, 0.5), 0.06);
        seeds.forEach((m, i) => {
          if (split <= 0) return;
          const o = potObjs[i], go = ramp(t, at(6, 0.45) + 0.5 * hash(i, 7) * (B[6][1] - B[6][0]) * 0.6, at(6, 0.45) + (0.5 * hash(i, 7) + 0.25) * (B[6][1] - B[6][0]) * 0.6, E.io);
          const a = i * 2.399, rr = 0.06 + 0.2 * Math.sqrt(i / 101);
          const sx = 0.8 + Math.cos(a) * rr, sy = 1.25 + 0.15 * Math.sin(i), sz = 0.6 + Math.sin(a) * rr;
          if (go >= 1) return;
          m.visible = true;
          m.position.set(lerp(sx, o.x, go), lerp(sy, POT_TOP + 0.2, go) + 2.2 * Math.sin(Math.PI * go), lerp(sz, o.z, go));
          m.scale.setScalar(split);
        });
      } },
    // 7a two years later: one pot opens in gold light; a cradle beside it, Gandhari bending over her first son
    { t: B[7][0] - 0.4, z: 0, look: LAMPLIT, cam: [[1.6, 2.8, 8.0], [1.4, 2.7, 7.3]], at: [[0.6, 1.6, -0.6], [0.6, 1.6, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        potsLit(t, 1);
        const o = potObjs[4], open = ramp(t, B[7][0] - 0.2, B[7][0] + 0.8);
        o.lid.position.y = 0.67 + 0.42 * open; o.glow.material.opacity = 0.2 + 0.6 * open; o.glow.position.y = 0.62 + 0.9 * open;
        cradleP.root.visible = true; cradleP.root.position.set(1.4, 0, -0.5); cradleP.rock.rotation.z = 0.05 * Math.sin(t * 2);
        babyGlow.visible = true; babyGlow.position.set(1.4, 1.45, -0.3); babyGlow.material.opacity = 0.3 * open;
        show(gandhari); reset(gandhari); place(gandhari, -0.2, -0.2, 0.55); express(gandhari, "joy", 1); bow(gandhari, 0.2); arms(gandhari, 0.8, 0.1, 0.8, 0.1); gaze(gandhari, 1.4, 1.2, -0.4, 1);
      } },
    // 7b and at his cry, jackals howled: a red moon over the city, wind, dark birds crossing, fires far off
    { t: at(7, 0.55), z: 3, look: OMEN, noGround: false, cam: [[0, 2.6, 14], [0, 2.9, 12.6]], at: [[2.0, 7.4, -50], [2.4, 7.8, -50]], fov: 36, ease: E.lin,
      act: (t) => {
        wind.tick(t, 1); fires.forEach((f) => f.tick(t));
        crows.forEach((b, i) => { const u = ((t * 0.18 + i * 0.27) % 1); b.root.visible = true; b.root.position.set(lerp(-10, 12, u), 6 + i * 1.2 + Math.sin(t * 2 + i), -24 - i * 3); b.root.rotation.y = Math.PI / 2; b.root.scale.setScalar(1.6); b.setWings(0.1, 0.5 * Math.sin(t * 9 + i)); });
      } },
    // 8 a hundred sons and one daughter: high and wide, the lids rise in a wave and lights climb from every pot
    { t: B[8][0] - 0.4, z: 0, look: LAMPLIT, cam: [[0, 5.4, 11.0], [0, 5.0, 10.0]], at: [[0, 1.0, -5.0], [0, 1.0, -5.0]], fov: 36, ease: E.out2,
      act: (t) => {
        const wave = ramp(t, B[8][0], B[8][1], E.lin) * 1.3;
        potsLit(t, 1, wave, 1); rising.tick(t, ramp(t, B[8][0] + 0.4, B[8][1]));
        show(gandhari); reset(gandhari); place(gandhari, 0, 0.6, 0); express(gandhari, "joy", 1); pray(gandhari, ramp(t, B[8][0], B[8][0] + 1, E.antic)); gaze(gandhari, 0, 4, -8, 0.4);
      } },
    // 9 would you have opened them early: Gandhari among the open, glowing pots; the camera draws back
    { t: B[9][0] - 0.5, z: 0, look: LAMPLIT, cam: [[0.4, 3.0, 8.6], [0.4, 3.3, 10.6]], at: [[0, 1.6, -1.0], [0, 1.6, -1.5]], fov: 36, ease: E.io,
      act: (t) => {
        potsLit(t, 1, 2, 0.6); rising.tick(t, 0.6);
        show(gandhari); reset(gandhari); place(gandhari, 0, 0.0, 0); express(gandhari, "joy", 1); pray(gandhari, 0.8);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) setEyes(d, 1);
    stand.visible = false; tray.visible = false; tray.position.set(0, 0, 0); lump.scale.setScalar(0.26); lumpGlow.material.opacity = 0.18;
    seeds.forEach((m) => { m.visible = false; m.scale.setScalar(1); });
    drops.tick(t, 0); rising.tick(t, 0); wind.tick(t, 0);
    potObjs.forEach((o) => { o.glow.material.opacity = 0; o.lid.position.y = 0.67; o.lid.rotation.z = 0; o.glow.position.y = 0.62; });
    wallLamps.forEach((l, i) => l.set(0, t, i)); cLamps.forEach((l, i) => l.set(0, t, i)); cLight.intensity = 3;
    cradleP.root.visible = false; babyGlow.visible = false; bless.visible = false; doorLight.visible = false;
    crows.forEach((b) => { b.root.visible = false; });
    moonC.root.position.set(0.8, 5.2, -8.8);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Gandhari", gandhari], ["Vyasa", vyasa], ["Kunti", kunti]] };
}
