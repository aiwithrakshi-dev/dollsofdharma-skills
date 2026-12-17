// Day 17, Ramayana: The churning of the ocean (Valmiki, Bala Kanda, sarga 45, told by Vishvamitra at Vishala).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The text: the sons of Diti and Aditi churn the Milky Ocean with Mount Mandara as the rod and Vasuki as the rope; after a
// thousand years Vasuki's venom becomes the flaming Halahala and burns the worlds; the gods seek Rudra; Vishnu, with
// discus and conch, tells him what came first is his; Shiva drinks it "as if it is ambrosia"; Mandara sinks and Vishnu
// as a tortoise bears it on his back; Dhanvantari with staff and water vessel, the Apsaras, the horse, the Kaustubha gem
// and the amrita rise; war breaks out, and Vishnu as Mohini takes the amrita.
// Staging: the mountain (makeMountain) turns back and forth inside the coils of the serpent rope while the gods (crowned,
// fair) and the asuras (crowned, dark, bearded, angry, no horns) haul on its two ends from two rocky islets. Shiva is
// makeShiva, calm; the poison is a whirl of fiery light drawn down into his cupped hands and gone (no blue throat: not in
// this sarga). Vishnu is a crowned form of pale gold light with his discus (as on Day 12); the tortoise (makeTortoise) has
// a gold rim and a soft halo. Mohini is only a form of rose-gold light carrying the gold pot. No blow lands in the war.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll, makeCrown, makeShiva, makeTrident, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeMotes, makeSea, makeHorse, makeVessel, makeLightForm, makeChakra, makeHood, makeSerpent, makeMountain, makeTortoise, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day017-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zO = st.zone(); // 0 the ocean: Mandara in the waves, the serpent rope, the two islets
  const zS = st.zone(); // 1 Shiva's rock above the burning sea
  const zU = st.zone(); // 2 under the sea: the tortoise bearing the mountain
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- 0 the ocean ----
  const sea = makeSea({ deep: 0x1f5f9a, light: 0x8fd8ee, far: 0xc8e6f2 }); sea.root.position.z = 60; zO.add(sea.root);
  const MZ = -10;
  const churn = new THREE.Group(); churn.position.set(0, -0.8, MZ); zO.add(churn);
  const mandara = makeMountain({ h: 9, r: 3.0, rock: 0x857462, dark: 0x5e5040, trees: 26, seed: 3, leaf: 0x2f6a3a }); churn.add(mandara.root);
  const foamM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcfe8f6, emissiveIntensity: 0.35, roughness: 0.6, transparent: true, opacity: 0.85 });
  const foam = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.35, 8, 40), foamM); foam.rotation.x = Math.PI / 2; foam.position.set(0, 0.1, MZ); zO.add(foam);
  const foam2 = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.18, 6, 40), foamM); foam2.rotation.x = Math.PI / 2; foam2.position.set(0, 0.08, MZ); zO.add(foam2);
  const islet = (x) => { const m = turned([[0, 0], [2.7, 0], [2.55, 0.18], [2.1, 0.26], [0, 0.27]], paint(0x6a5a4a), 30); m.position.set(x, 0, -5.9); zO.add(m); };
  islet(-7.3); islet(7.3);
  // the serpent rope: a green lacquer body that comes from the asuras' islet, coils round the mountain and runs to the gods
  const rAt = (y) => 3.0 * Math.pow(1 - (y + 0.8) / 9, 1.15) * 1.12 + 0.25;
  const pts = [new THREE.Vector3(-11.4, 2.3, -4.6), new THREE.Vector3(-9.6, 2.0, -5.2), new THREE.Vector3(-5.2, 2.0, -6.8)];
  const TURNS = 2.5, NH = 60;
  for (let k = 0; k <= NH; k++) { const u = k / NH, a = Math.PI + u * TURNS * Math.PI * 2, y = lerp(1.6, 4.6, u), r = rAt(y); pts.push(new THREE.Vector3(Math.cos(a) * r, y, MZ + Math.sin(a) * r * 0.98)); }
  pts.push(new THREE.Vector3(5.2, 2.0, -6.8), new THREE.Vector3(9.6, 2.0, -5.2), new THREE.Vector3(11.6, 1.7, -4.6));
  const ropeCurve = new THREE.CatmullRomCurve3(pts);
  const VAS = lacquer(0x2f6a4a);
  const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 360, 0.2, 10, false), VAS); zO.add(rope);
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 10), VAS); tailTip.position.set(12.0, 1.62, -4.45); tailTip.rotation.z = -Math.PI / 2 - 0.15; zO.add(tailTip);
  // Vasuki's head at the asuras' end, reared, five hoods spread (the thousand-headed serpent)
  // (a fan of five hoods on a straight neck read as a tree in the visual sheet: one great reared cobra reads as Vasuki)
  const vHead = new THREE.Group(); vHead.position.set(-12.2, 1.75, -4.4); zO.add(vHead);
  const vasuki = makeSerpent({ s: 1.8, hex: 0x2f6a4a, belly: 0xe6d8a0 }); vasuki.root.rotation.y = -Math.PI / 2 + 0.35; vHead.add(vasuki.root);
  vasuki.set(0, 0, 1, 0); vasuki.segs.slice(17).forEach((b) => (b.visible = false)); vasuki.root.traverse((o) => { if (o.isMesh) o.userData.floats = "Vasuki"; });
  // the venom: a whirl of fire that grows from the heads and spreads over the sky
  const venomGlow = makeGlow(0xff6a2a, 6); venomGlow.position.set(-11.2, 5.2, -5.2); venomGlow.material.opacity = 0; zO.add(venomGlow);
  const venom = makeMotes({ n: 150, w: 8, h: 7, d: 4, hex: 0xff7a30, size: 0.32, rise: 0.6, sway: 0.6 }); venom.root.position.set(-11, 3.4, -5.2); zO.add(venom.root);
  // the venom's solid core: embers of fire that burst from the hoods and climb into the sky (a glow alone vanishes on red)
  const burst = new THREE.Group(); burst.position.set(-11.2, 4.4, -4.7); zO.add(burst);
  const burstM = [0xff4a1a, 0xffa030, 0x8a2aff].map((e, i) => new THREE.MeshStandardMaterial({ color: i === 2 ? 0x2a0a3a : 0x5a1a0a, emissive: e, emissiveIntensity: 0.9, roughness: 0.4 }));
  const embers = []; for (let i = 0; i < 46; i++) { const m = ball(1, burstM[i % 5 === 0 ? 2 : i % 2]); m.userData.r = 0.1 + 0.1 * hash(i, 2); burst.add(m); embers.push(m); } // ball() is a unit sphere: its radius is set by scale below
  const setBurst = (v, t) => { burst.visible = v > 0.01; embers.forEach((m, i) => { const ph = (hash(i, 5) + t * (0.25 + 0.2 * hash(i, 7))) % 1, a = hash(i, 9) * Math.PI * 2, r = (0.3 + 2.4 * ph) * v; m.position.set(Math.cos(a) * r, 0.2 + 4.5 * ph * v, Math.sin(a) * r * 0.6); m.scale.setScalar(Math.max(0.001, m.userData.r * v * (1 - 0.6 * ph))); }); };
  // the treasures that rise from the sea (line 7)
  const horse = makeHorse({ hex: 0xfdfaf2, mane: 0xd9c9a0, tack: C.gold, garland: true }); zO.add(horse.root || horse);
  const horseRoot = horse.root || horse;
  const gem = new THREE.Group(); zO.add(gem);
  const gemCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0x3a7aff, emissive: 0x2a5aff, emissiveIntensity: 0.8, metalness: 0.3, roughness: 0.15 })); gemCore.scale.set(1, 1.3, 1); gem.add(gemCore);
  const gemGlow = makeGlow(0x8ab0ff, 1.8); gemGlow.material.opacity = 0.45; gem.add(gemGlow);
  gemCore.userData.floats = "the Kaustubha gem";
  const nectar = makeVessel(0.85, { body: C.gold, lidHex: C.gold, fill: 0xfff3d6 }); zO.add(nectar.root);
  const nectarGlow = makeGlow(0xffe0a0, 3.2); nectarGlow.position.y = 0.6; nectarGlow.material.opacity = 0.5; nectar.root.add(nectarGlow);
  nectar.root.traverse((o) => { if (o.isMesh) o.userData.floats = "the pot of nectar"; });
  const sparkle = makeMotes({ n: 40, w: 6, h: 3, d: 3, hex: 0xffe8b0, size: 0.1, rise: 0.4, sway: 0.3 }); sparkle.root.position.set(0, 0.1, 0); zO.add(sparkle.root);
  // Mohini: a form of rose-gold light that carries the pot away (line 8)
  const mohini = makeLightForm({ s: 0.95, hex: 0xffeef2, glow: 0xffb8c8, crown: true, halo: false, name: "Mohini, a form of light" }); zO.add(mohini.root);
  const mPot = makeVessel(0.55, { body: C.gold, lidHex: C.gold }); mPot.root.position.set(0, 1.25, 0.52); mohini.rig.add(mPot.root);
  mPot.root.traverse((o) => { if (o.isMesh) o.userData.floats = "Mohini, a form of light"; });

  // ---- 1 Shiva's rock above the burning sea ----
  const sea2 = makeSea({ deep: 0x5a1a1a, light: 0xd8602a, far: 0xf09050 }); sea2.root.position.z = 40; zS.add(sea2.root);
  const rock = turned([[0, 0], [4.2, 0], [4.0, 0.3], [3.4, 0.6], [0, 0.62]], paint(0x5a4a44), 32); rock.position.set(0, 0, 0); zS.add(rock);
  const ROCK = 0.62;
  const peakFar = makeMountain({ h: 14, r: 7, rock: 0x4a3a3a, dark: 0x2a2020, snow: 0xf4f1e8, seed: 7 }); peakFar.root.position.set(-14, -1, -40); zS.add(peakFar.root);
  const fireSky = makeMotes({ n: 110, w: 18, h: 9, d: 6, hex: 0xff8a3a, size: 0.18, rise: 0.4, sway: 0.7 }); fireSky.root.position.set(0, 4.5, -8); zS.add(fireSky.root);
  const fireGlow = makeGlow(0xff5a20, 14); fireGlow.position.set(0, 9, -12); fireGlow.material.opacity = 0.4; zS.add(fireGlow);
  // the poison drawn into Shiva's hands: a whirl of fire above him that narrows and sinks into his cupped hands
  const swirl = new THREE.Group(); zS.add(swirl);
  const swirlGlow = makeGlow(0xff6a20, 3.4); swirlGlow.material.opacity = 0.6; swirl.add(swirlGlow);
  const swirlMotes = makeMotes({ n: 60, w: 1.6, h: 1.6, d: 1.6, hex: 0xffa040, size: 0.12, rise: 0.0, sway: 1.2 }); swirlMotes.root.position.set(0, -0.8, 0); swirl.add(swirlMotes.root);
  // a solid core for the poison (a glow alone vanishes on the bright sky): a funnel of dark-red embers that turns
  const vortex = new THREE.Group(); swirl.add(vortex);
  const emberM = new THREE.MeshStandardMaterial({ color: 0x4a0a2a, emissive: 0xff4a1a, emissiveIntensity: 0.9, roughness: 0.4 });
  const emberM2 = new THREE.MeshStandardMaterial({ color: 0x2a0a3a, emissive: 0x8a2aff, emissiveIntensity: 0.6, roughness: 0.4 });
  for (let i = 0; i < 36; i++) { const u = i / 35, a = u * Math.PI * 6, r = 0.15 + 0.85 * u; const m = ball(0.09 + 0.08 * u, i % 3 ? emberM : emberM2, Math.cos(a) * r, -0.9 + 1.8 * u, Math.sin(a) * r); m.userData.floats = "the poison"; vortex.add(m); }
  const vishnu = makeLightForm({ s: 1.05, hex: 0xfff2cc, glow: 0xffd890, crown: true, halo: true, name: "Vishnu, a form of light" }); vishnu.root.position.set(1.8, ROCK, -1.9); zS.add(vishnu.root);
  const disc = makeChakra(0.36, { flame: 0xffe9a0 }); disc.root.position.set(2.7, ROCK + 1.9, -1.5); zS.add(disc.root);
  disc.root.traverse((o) => { if (o.isMesh) o.userData.floats = "Vishnu's discus"; });
  const planted = makeTrident(2.6); planted.position.set(-2.5, ROCK + 0.5, -1.3); zS.add(planted);

  // ---- 2 under the sea ----
  zU.add(box(160, 0.05, 160, paint(0xb8a676), 0, 0.02, -20));
  const kurma = makeTortoise({ s: 2.5, shell: 0x4e6a3a, plate: 0x7a9a4a, skin: 0x9aa86e, glow: 0xffe0a0 }); kurma.root.position.set(0, 0.1, -6); kurma.root.rotation.y = 0.5; zU.add(kurma.root);
  const deep = makeMountain({ h: 16, r: 3.4, rock: 0x4a5a62, dark: 0x34444c, seed: 3 }); zU.add(deep.root);
  const bubbles = makeMotes({ n: 80, w: 14, h: 14, d: 8, hex: 0xcfeeff, size: 0.12, rise: 0.8, sway: 0.3 }); bubbles.root.position.set(0, 0, -6); zU.add(bubbles.root);
  const shafts = [-4, 0, 4].map((x, i) => { const g = makeGlow(0x9fdcff, 9); g.position.set(x, 12, -12 - i); g.scale.set(2.5, 16, 1); g.material.opacity = 0.18; zU.add(g); return g; });
  for (const [x, z, s] of [[-7, -9, 1.2], [6, -11, 1.6], [-3, -14, 1], [9, -4, 0.9]]) { const r = ball(s, paint(0x6a7a6a), x, s * 0.4, z); r.scale.set(s * 1.3, s * 0.7, s); zU.add(r); }

  // ---- the cast ----
  const god = (skin, lower, o = {}) => { const d = makeDoll({ skin, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", face: "calm", scale: 1.0, ...o }); d.crownSlot.add(makeCrown(0.8)); return d; };
  const asura = (skin, lower, o = {}) => { const d = makeDoll({ skin, lower, upper: skin, hem: C.gold, band: C.gold, sashAcross: 0x2a1a22, hair: 0x120a0a, beard: 0x120a0a, face: "anger", scale: 1.05, ...o }); d.crownSlot.add(makeCrown(0.8)); return d; };
  const g1 = god(0xf1c890, C.turmeric), g2 = god(0xe9b884, 0xfff6e6), g3 = god(0xf3cc98, 0x2a8a6a);
  const a1 = asura(0x4a3640, 0x6a1a2a), a2 = asura(0x3e3a4a, 0x2a2a3a), a3 = asura(0x52382e, 0x5a2a1a);
  const shiva = makeShiva({ scale: 1.3 });
  const dhan = makeDoll({ skin: 0xf0c48a, lower: C.turmeric, upper: 0xfff6e6, hem: C.gold, band: C.gold, sashAcross: C.gold, hair: 0x2a1a12, tilak: "line", face: "calm", scale: 1.05 });
  dhan.crownSlot.add(makeCrown(0.7));
  const kam = makeVessel(0.32, { body: C.gold, lidHex: C.gold }); kam.root.position.set(0, -0.74, 0.16); dhan.armR.add(kam.root);
  const staff = cyl(0.03, 0.03, 2.2, lacquer(C.wood), 0, -0.2, 0.06, 8); dhan.armL.add(staff);
  const aps = [0xffc0cc, 0xb8e0ff].map((cloth) => { const d = makeDoll({ skin: 0xf4d0a4, lower: cloth, upper: cloth, hem: C.gold, band: C.gold, female: true, hair: 0x1a120c, bun: true, tilak: "dot", face: "joy", scale: 0.92 }); d.crownSlot.add(makeCrown(0.6)); return d; });
  const maceG = makeMace(1.2), maceA = makeMace(1.2, 0x6a6a7a);
  maceG.position.set(0, -0.66, 0.06); maceG.rotation.x = Math.PI / 2; g1.armR.add(maceG);
  maceA.position.set(0, -0.66, 0.06); maceA.rotation.x = Math.PI / 2; a1.armR.add(maceA);
  const actors = [g1, g2, g3, a1, a2, a3, shiva, dhan, ...aps];
  actors.forEach((a) => st.scene.add(a.root));
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const seat = (d, x, z, yaw = 0, y = 0) => { show(d); reset(d); place(d, x, z, yaw, y); };

  // ---- looks ----
  const STORM = { ...LOOKS.dusk, top: 0x1e2448, mid: 0x8a6a7a, bot: 0xc88a6a, fog: [0x8a7488, 50, 320], key: [0xffd0a0, 2.3], hemi: [0xb8b0d0, 0x2a2a38, 0.9], sun: [0xffa060, 0.9, [-0.3, 0.16, -0.94], 1.2], stars: 0.1, ground: 0x3a4a5a };
  const BURN = { ...LOOKS.dusk, top: 0x2a0a10, mid: 0xb8401a, bot: 0xe0702a, fog: [0xa04020, 30, 220], key: [0xffb070, 2.4], hemi: [0xffa070, 0x3a1a18, 0.85], sun: [0xff5a20, 0.9, [0.2, 0.2, -0.95], 1.6], stars: 0, ground: 0x4a2a24 };
  const DEEP = { ...LOOKS.under, top: 0x0a2a4a, mid: 0x1a5a7a, bot: 0x0a2236, fog: [0x14466a, 14, 90], key: [0xbfe8ff, 2.0], hemi: [0x8ac8e8, 0x1a3040, 0.95], sun: [0xffffff, 0, [0, 1, 0], 0.1], stars: 0, ground: 0xb8a676 };
  const GOLDSEA = { ...mixLook(LOOKS.gold, LOOKS.dawn, 0.4), ground: 0x3a6a8a };
  const NIGHTS = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x3a4a8a, ground: 0x1a2a4a, key: [0xffd8a0, 2.0], hemi: [0x9aa0d0, 0x20202a, 0.95], stars: 0.8 };
  const DUSKS = { ...mixLook(LOOKS.dusk, LOOKS.gold, 0.4), ground: 0x3a4a6a };

  // the churn: the mountain turns back and forth; the gods and the asuras lean back in turn
  const churnAt = (t, k = 1) => { churn.rotation.y = 0.7 * k * Math.sin(t * 1.5); foam.scale.setScalar(1 + 0.04 * Math.sin(t * 3)); };
  const GODS = [[g1, 5.8], [g2, 7.2], [g3, 8.6]], ASURAS = [[a1, -5.6], [a2, -7.0], [a3, -8.4]];
  const ropeZ = (x) => -6.8 + (Math.abs(x) - 5.2) * (1.6 / 4.4);
  const haul = (t, k = 1, cheat = 0) => {
    GODS.forEach(([d, x], i) => { seat(d, x, ropeZ(x) + 0.5, 0, 0.27); face(d, 0, MZ + 2); d.root.rotation.y += cheat; arms(d, 1.25, -0.1, 1.25, 0.05); bow(d, -(0.1 + 0.08 * k * Math.sin(t * 1.5 + 1.6))); express(d, "calm", 1); });
    ASURAS.forEach(([d, x], i) => { seat(d, x, ropeZ(x) + 0.5, 0, 0.27); face(d, 0, MZ + 2); d.root.rotation.y -= cheat; arms(d, 1.25, 0.05, 1.25, -0.1); bow(d, -(0.1 - 0.08 * k * Math.sin(t * 1.5 + 1.6))); });
    maceG.visible = false; maceA.visible = false;
  };
  const oceanOn = (t, k = 1) => { churnAt(t, k); sea.tick(t); };

  const shots = [
    // 0 the hook: the whole churning in storm light: asuras on the left, gods on the right, the mountain turning between
    { t: 0, z: 0, look: STORM, cam: [[0, 6.0, 29], [0, 5.4, 26.5]], at: [[0, 2.8, -7], [0, 2.9, -7]], fov: 52, ease: E.out2, focus: 30,
      act: (t) => { oceanOn(t); haul(t); } },
    // 1a the sons of Diti, the asuras, hauling, their faces to the lens; 1b the sons of Aditi, the gods
    { t: B[1][0] - 0.4, z: 0, look: STORM, cam: [[-3.0, 2.5, 1.4], [-3.3, 2.5, 0.9]], at: [[-6.8, 2.4, -5.4], [-6.8, 2.4, -5.4]], fov: 40, ease: E.io,
      act: (t) => { oceanOn(t); haul(t, 1, 0.5); } },
    { t: at(1, 0.5), z: 0, look: STORM, cam: [[3.0, 2.5, 1.4], [3.3, 2.5, 0.9]], at: [[6.8, 2.4, -5.4], [6.8, 2.4, -5.4]], fov: 40, ease: E.io,
      act: (t) => { oceanOn(t); haul(t, 1, 0.5); } },
    // 2a Mount Mandara, its coils, the camera rising up the mountain
    { t: B[2][0] - 0.4, z: 0, look: STORM, cam: [[3.2, 2.0, 4.0], [2.6, 5.6, 3.0]], at: [[0, 3.2, MZ], [0, 6.2, MZ]], fov: 40, ease: E.io,
      act: (t) => { oceanOn(t); } },
    // 2b Vasuki's reared head and hoods at the asuras' end, the asuras hauling below it
    { t: at(2, 0.5), z: 0, look: STORM, cam: [[-7.6, 2.8, 4.2], [-8.2, 2.8, 3.6]], at: [[-10.4, 3.2, -4.8], [-10.6, 3.3, -4.8]], fov: 40, ease: E.io,
      act: (t) => { oceanOn(t); haul(t); vasuki.set(t, 0, 1, 0); vHead.rotation.z = 0.04 * Math.sin(t * 1.3); } },
    // 3 after a thousand years: fire bursts from the hoods and fills the sky
    { t: B[3][0] - 0.4, z: 0, look: STORM, lookAt: (t) => mixLook(STORM, BURN, ramp(t, at(3, 0.3), B[3][1])), cam: [[-6.4, 3.4, 7.4], [-6.8, 3.8, 8.6]], at: [[-9.8, 3.8, -4.8], [-9.6, 4.6, -4.8]], fov: 42, ease: E.io,
      act: (t) => {
        oceanOn(t, 0.6); haul(t, 0.4); ASURAS.forEach(([d]) => express(d, "fear", ramp(t, at(3, 0.35), at(3, 0.6))));
        const v = ramp(t, at(3, 0.3), B[3][1]); venomGlow.material.opacity = 0.7 * v; venomGlow.scale.setScalar(4 + 6 * v); venom.root.visible = true; venom.tick(t, v); setBurst(v, t);
      } },
    // 4 the worlds burn; on a rock above the red sea the gods kneel to Shiva with joined palms
    { t: B[4][0] - 0.4, z: 1, look: BURN, cam: [[0.6, 2.6, 11.4], [0.5, 2.6, 10.6]], at: [[0.2, 2.6, -0.3], [0.2, 2.6, -0.3]], fov: 42, ease: E.out2,
      act: (t) => {
        seat(shiva, -1.4, -0.6, 0, ROCK); shiva.trident.visible = false; face(shiva, 1.5, 2.6); express(shiva, "calm", 1);
        seat(g1, 0.8, 0.2, 0, ROCK); face(g1, -1.4, -0.6); g1.root.rotation.y += 0.8; pray(g1, ramp(t, B[4][0], at(4, 0.3), E.antic)); bow(g1, 0.3); express(g1, "fear", 0.5); maceG.visible = false;
        seat(g2, 2.0, -0.6, 0, ROCK); face(g2, -1.4, -0.6); g2.root.rotation.y += 0.7; pray(g2, ramp(t, at(4, 0.1), at(4, 0.4), E.antic)); bow(g2, 0.25); express(g2, "fear", 0.5);
        gaze(shiva, 0.8, 2.0, 0.2, 0.3); gaze(g1, -1.4, 3.4, -0.6, 0.3);
        fireSky.root.visible = true; fireSky.tick(t, 1); sea2.tick(t);
      } },
    // 5 Vishnu's light appears beside Shiva; Shiva lifts his cupped hands and the fire whirls down into them and is gone
    { t: B[5][0] - 0.4, z: 1, look: BURN, lookAt: (t) => mixLook(BURN, DUSKS, ramp(t, at(5, 0.6), B[5][1] + 0.3)), cam: [[0.6, 3.0, 10.6], [0.5, 3.0, 9.8]], at: [[0.6, 3.05, -1.0], [0.4, 3.1, -1.0]], fov: 40, ease: E.io,
      act: (t) => {
        const vin = ramp(t, B[5][0] - 0.3, at(5, 0.25)); vishnu.root.visible = true; vishnu.set(vin, t); disc.root.visible = vin > 0.05; disc.spin(t, 1.5); disc.root.scale.setScalar(Math.max(0.01, vin));
        seat(shiva, -0.4, -1.0, 0, ROCK); shiva.trident.visible = false; face(shiva, 0.6, 3.0); express(shiva, "calm", 1);
        const lift = ramp(t, at(5, 0.45), at(5, 0.62), E.io); arms(shiva, 1.4 * lift, -0.22 * lift, 1.4 * lift, -0.22 * lift);
        setEyes(shiva, 1 - 0.85 * ramp(t, at(5, 0.7), at(5, 0.85)));
        gaze(shiva, 1.8, 2.6, -1.9, 0.3 * (1 - lift));
        const sink = ramp(t, at(5, 0.5), at(5, 0.9), E.in2), hand = new THREE.Vector3(-0.4 + 0.35, ROCK + 2.0, -1.0 + 0.75);
        // the poison comes down in front of him, never over his head: from high on his left to above his hands, then straight down into them
        const P0 = [1.2, ROCK + 5.8, 0.8], P1 = [0.3, ROCK + 4.0, 1.1], P2 = [hand.x, hand.y + 0.3, 0.15];
        const seg = sink < 0.55 ? [P0, P1, sink / 0.55] : [P1, P2, (sink - 0.55) / 0.45];
        swirl.visible = sink < 0.98; swirl.position.set(lerp(seg[0][0], seg[1][0], seg[2]), lerp(seg[0][1], seg[1][1], seg[2]), lerp(seg[0][2], seg[1][2], seg[2]));
        swirl.scale.setScalar(sink < 0.55 ? lerp(1.0, 0.45, sink / 0.55) : lerp(0.45, 0.1, (sink - 0.55) / 0.45));
        swirlMotes.tick(t * 2, 1); vortex.rotation.y = t * 3.2;
        fireSky.root.visible = true; fireSky.tick(t, 1 - ramp(t, at(5, 0.55), B[5][1])); fireGlow.material.opacity = 0.4 * (1 - ramp(t, at(5, 0.55), B[5][1])); sea2.tick(t);
      } },
    // 6a the mountain sinks into the sea, the serpent's coils going down with it
    { t: B[6][0] - 0.4, z: 0, look: DUSKS, cam: [[6.0, 3.2, 10.0], [6.4, 3.0, 10.8]], at: [[0, 3.0, MZ], [0, 2.4, MZ]], fov: 42, ease: E.io,
      act: (t) => {
        const s = ramp(t, B[6][0] - 0.2, at(6, 0.4), E.in2); churn.position.y = -0.8 - 3.2 * s; churn.rotation.z = 0.12 * s; rope.position.y = -2.6 * s; tailTip.position.y = 1.62 - 2.6 * s; vHead.position.y = 2.3 - 2.6 * s;
        sea.tick(t); foam.scale.setScalar(1 + 0.4 * s);
      } },
    // 6b under the sea: the tortoise, a halo of gold about him, bears the mountain on his back
    { t: at(6, 0.42), z: 2, look: DEEP, noGround: true, cam: [[5.4, 2.0, 5.6], [4.6, 2.2, 4.8]], at: [[0, 2.6, -6], [0, 2.9, -6]], fov: 42, ease: E.io, focus: 9.0,
      act: (t) => { kurma.root.visible = true; kurma.paddle(t, 0.6); bubbles.root.visible = true; bubbles.tick(t, 1); } },
    // 7 gold light on a calm sea: Dhanvantari rises with his staff and pot, then two Apsaras, the horse, the gem, the nectar
    { t: B[7][0] - 0.4, z: 0, look: GOLDSEA, cam: [[0.2, 2.3, 11.6], [0.1, 2.3, 10.8]], at: [[0.0, 2.0, -0.6], [0.0, 2.0, -0.6]], fov: 40, ease: E.io,
      act: (t) => {
        churnAt(t, 0.2); sea.tick(t);
        const rise = (a, b) => -3.4 * (1 - ramp(t, at(7, a), at(7, b), E.out2));
        seat(dhan, -1.4, 0.4, 0, rise(0.0, 0.22)); face(dhan, 0, 9); dhan.root.rotation.y += 0.25; arms(dhan, 0.55, 0.1, 0.6, 0.15); express(dhan, "calm", 1);
        seat(aps[0], -2.5, -3.0, 0, rise(0.18, 0.4)); face(aps[0], 0, 9); pray(aps[0], 0.8);
        seat(aps[1], -0.6, -3.8, 0, rise(0.22, 0.44)); face(aps[1], 0, 9); pray(aps[1], 0.8);
        horseRoot.visible = true; horseRoot.position.set(2.4, rise(0.38, 0.6), -2.2); horseRoot.rotation.set(0, -0.6, 0);
        gem.visible = t > at(7, 0.55); gem.position.set(1.3, 1.6 + rise(0.55, 0.72) * 0.5 + 0.08 * Math.sin(t * 2), 1.4); gemCore.rotation.y = t * 1.2;
        nectar.root.visible = true; nectar.root.position.set(0.1, 0.9 + rise(0.74, 0.94) * 0.45, 1.6); nectarGlow.material.opacity = 0.5 * ramp(t, at(7, 0.8), at(7, 0.95));
        sparkle.root.visible = true; sparkle.root.position.set(0.1, 0.1, 1.6); sparkle.tick(t, ramp(t, at(7, 0.8), at(7, 0.95)));
      } },
    // 8a war: on the islet the gods and the asuras face each other, maces raised; a flash of light, no blow lands
    { t: B[8][0] - 0.4, z: 0, look: DUSKS, lookAt: (t) => mixLook(DUSKS, LOOKS.gold, win(t, at(8, 0.3), at(8, 0.5), 0.3)), cam: [[7.4, 2.6, 5.6], [7.3, 2.6, 5.0]], at: [[7.3, 2.0, -5.8], [7.3, 2.0, -5.8]], fov: 46, ease: E.io,
      act: (t) => {
        churnAt(t, 0.15); sea.tick(t);
        const up = ramp(t, B[8][0], at(8, 0.25), E.antic);
        seat(g1, 8.4, -5.2, 0, 0.27); face(g1, 6.2, -6.4); g1.root.rotation.y += 0.5; arms(g1, 0.3, 0.1, 0.3 + 1.6 * up, 0.25); express(g1, "anger", 0.6); maceG.visible = true;
        seat(a1, 6.2, -6.4, 0, 0.27); face(a1, 8.4, -5.2); a1.root.rotation.y -= 0.5; arms(a1, 0.3, 0.1, 0.3 + 1.6 * up, 0.25); maceA.visible = true;
        seat(g2, 9.2, -6.6, 0, 0.27); face(g2, 6.2, -6.4); express(g2, "anger", 0.4);
        seat(a2, 5.4, -5.0, 0, 0.27); face(a2, 8.4, -5.2);
        maceG.rotation.set(-g1.armR.rotation.x + Math.PI / 2 - 1.3, 0, 0); maceA.rotation.set(-a1.armR.rotation.x + Math.PI / 2 - 1.3, 0, 0);
      } },
    // 8b Mohini, a form of rose-gold light, carries the pot of nectar up and away over the sea
    { t: at(8, 0.48), z: 0, look: DUSKS, cam: [[1.6, 2.6, 8.4], [1.4, 3.2, 8.0]], at: [[0.6, 2.6, -0.8], [0.8, 3.6, -1.4]], fov: 40, ease: E.io,
      act: (t) => {
        churnAt(t, 0.1); sea.tick(t);
        const go = ramp(t, at(8, 0.55), B[8][1] + 0.3, E.io);
        mohini.root.visible = true; mohini.set(ramp(t, at(8, 0.48), at(8, 0.6)), t); mohini.root.position.set(lerp(0.4, 1.6, go), lerp(0.3, 2.4, go), lerp(-0.6, -4.4, go)); mohini.root.rotation.y = -0.3;
      } },
    // 9 the question: night falls on the sea, the mountain still in its coils, a glow of gold where the nectar rose
    { t: B[9][0] - 0.5, z: 0, look: NIGHTS, cam: [[0, 2.2, 20], [0, 2.6, 22]], at: [[0, 4.6, -8], [0, 4.8, -8]], fov: 42, ease: E.io,
      act: (t) => { churnAt(0, 0); sea.tick(t); nectar.root.visible = true; nectar.root.position.set(0.0, 0.3, 0.5); nectarGlow.material.opacity = 0.5; sparkle.root.visible = true; sparkle.root.position.set(0, 0.1, 0.5); sparkle.tick(t, 0.8); } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); setEyes(d, 1); d.armL.rotation.y = 0; d.armR.rotation.y = 0; }
    churn.position.set(0, -0.8, MZ); churn.rotation.set(0, 0, 0); rope.position.y = 0; tailTip.position.y = 1.62; vHead.position.y = 2.3; vHead.rotation.set(0, 0, 0); foam.scale.setScalar(1);
    venomGlow.material.opacity = 0; venomGlow.scale.setScalar(4); venom.root.visible = false; venom.tick(t, 0); setBurst(0, t);
    horseRoot.visible = false; gem.visible = false; nectar.root.visible = false; nectarGlow.material.opacity = 0.5; sparkle.root.visible = false; sparkle.tick(t, 0);
    mohini.root.visible = false; mohini.set(0, t); vishnu.root.visible = false; vishnu.set(0, t); disc.root.visible = false; disc.root.scale.setScalar(1);
    swirl.visible = false; swirl.position.set(0, -20, 0); swirl.scale.setScalar(1); swirlMotes.tick(t, 1);
    fireSky.root.visible = false; fireSky.tick(t, 0); fireGlow.material.opacity = 0.4;
    kurma.rest(); bubbles.root.visible = false; bubbles.tick(t, 0);
    maceG.visible = true; maceA.visible = true; maceG.rotation.set(Math.PI / 2, 0, 0); maceA.rotation.set(Math.PI / 2, 0, 0);
    deep.root.position.set(0, kurma.root.position.y + kurma.top - 0.35, -6);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["A god (deva)", g1], ["A god", g2], ["A god", g3], ["An asura", a1], ["An asura", a2], ["An asura", a3], ["Shiva", shiva], ["Dhanvantari", dhan], ["An Apsara", aps[0]], ["An Apsara", aps[1]], ["Vishnu as the tortoise", kurma]] };
}
