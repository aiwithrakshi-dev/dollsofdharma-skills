// Day 6, Hidden stories: the demon who became dinner (Mahabharata, Vana Parva, sections 96 to 99).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// What the brothers do to their guests is never shown: the reel cuts to the two of them laughing beside an empty seat.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeWarrior, makeTrident } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeGate, makeLamp, makeVessel, makeRam, stepLegs, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day006-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zD = st.zone(); // 0 the dining hall
  const zB = st.zone(); // 1 a brahmin's hermitage
  const zK = st.zone(); // 2 the courtyard and the gate of the brothers' house
  const zC = st.zone(); // 3 the cooking fire
  const zT = st.zone(); // 4 tomorrow: a sage in a shaft of light
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the dining hall: a dark wall, a low table, lamps ----
  zD.add(box(26, 10, 0.5, paint(0x5a3324), 0, 5, -5.2), box(26, 0.5, 0.6, paint(0x3a2018), 0, 0.25, -5), box(2.9, 0.2, 1.7, lacquer(C.maroon), 0, 0.82, 0.5), box(7, 0.04, 5, lacquer(0x7a1524), 0, 0.03, 0));
  for (const sx of [-1, 1]) zD.add(cyl(0.11, 0.13, 0.8, lacquer(C.wood), sx * 1.2, 0.4, 0.5, 8), box(0.7, 7.5, 0.3, paint(0x3a2018), sx * 5.2, 3.75, -4.9), box(1.4, 2.2, 0.12, lacquer(0xb5552f), sx * 3.0, 5.2, -4.9));
  const dlamps = [-3.0, 3.0].map((x, k) => { const l = makeLamp(4); l.root.position.set(x, 1.5, -3.4); zD.add(l.root, cyl(0.1, 0.24, 1.5, metal(C.gold, 0.4), x, 0.75, -3.4, 10)); return l; });
  const dlight = new THREE.PointLight(0xffb060, 0, 16, 1.5);
  dlight.position.set(0.6, 2.8, 3.2);
  zD.add(dlight);
  const dish = makeVessel(1.15, { body: 0xb5552f, lidHex: C.gold });
  const DX = 0.1, DY = 0.92, DZ = 0.5;
  dish.root.position.set(DX, DY, DZ);
  const peep = [-1, 1].map(() => { const g = new THREE.Group(); g.add(ball(0.085, new THREE.MeshBasicMaterial({ color: 0xfff6c8 })), ball(0.04, new THREE.MeshBasicMaterial({ color: 0x14080a }), 0, 0, 0.06)); dish.root.add(g); return g; });
  const morsels = [[-0.18, 0.1], [0.16, 0.14], [0, -0.12], [-0.06, 0.02], [0.2, -0.08]].map(([x, z]) => { const m = ball(0.11, lacquer(0xc98a4a), x, 0.7, z); dish.root.add(m); return m; });
  // what a guest leaves behind
  const left = new THREE.Group();
  const staffL = cyl(0.04, 0.04, 2.2, lacquer(C.wood), 0, 0, 0, 6);
  staffL.rotation.z = Math.PI / 2 - 0.12;
  left.add(staffL, ball(0.26, lacquer(0xe8862b), 0.6, 0.1, 0.5), cyl(0.14, 0.1, 0.2, metal(C.gold, 0.4), -0.5, 0.06, 0.6, 12).rotateZ(1.3));
  left.position.set(1.7, 0.1, 1.9);
  zD.add(left);

  // ---- a hermitage ----
  const bhut = makeHut(1.15);
  bhut.position.set(3.6, 0, -6);
  zB.add(bhut);
  for (const [x, z, h] of [[-9.5, -12, 10], [-14, -16, 12], [10.5, -14, 11], [-13.5, -4, 9], [13.5, -3, 9], [15, -20, 13]]) { const tr = makeTree(h, 0x2c8a4c); tr.position.set(x, 0, z); zB.add(tr); }

  // ---- the brothers' house: a dark gate with lamps, a wall ----
  const gate = makeGate();
  gate.position.set(0, 0, -9);
  gate.scale.setScalar(0.8);
  zK.add(gate, box(40, 5.5, 1, paint(0x3a2f42), -24.3, 2.75, -9.2), box(40, 5.5, 1, paint(0x3a2f42), 24.3, 2.75, -9.2));
  const glamps = [-3.9, 3.9].map((x, k) => { const l = makeLamp(4.5); l.root.position.set(x, 1.7, -6.6); zK.add(l.root, cyl(0.12, 0.26, 1.7, metal(C.gold, 0.4), x, 0.85, -6.6, 10)); return l; });
  for (const [x, z, h] of [[-12, -16, 11], [12.5, -17, 12], [-17, -4, 9], [17, -5, 10]]) { const tr = makeTree(h, 0x1f5a3c); tr.position.set(x, 0, z); zK.add(tr); }

  // ---- the cooking fire: a great pot, steam ----
  const cfire = makeFire(1.5);
  const cpot = makeVessel(2.3, { body: 0x8a4a2a });
  cpot.lid.visible = false;
  cpot.root.position.y = 0.75;
  for (const a of [0, 2.1, 4.2]) zC.add(cyl(0.07, 0.07, 1.4, paint(0x2a1c18), 1.25 * Math.cos(a), 0.6, 1.25 * Math.sin(a), 6));
  const steam = Array.from({ length: 12 }, () => { const g = makeGlow(0xffffff, 1.1); zC.add(g); return g; });
  const clight = new THREE.PointLight(0xff9a50, 0, 14, 1.5);
  clight.position.set(0, 1.4, 2.6);
  zC.add(cfire.root, cpot.root, clight, box(30, 6, 0.6, paint(0x4a3028), 0, 3, -6));

  // ---- tomorrow ----
  const tshaft = new THREE.Group();
  const tsm = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.14, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const r of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 30), tsm); m.rotation.y = r; tshaft.add(m); }
  tshaft.position.set(0, 15, 0);
  const vajra = new THREE.Group();
  const v1 = makeTrident(1.4), v2 = makeTrident(1.4);
  v1.position.y = 0.5; v2.position.y = -0.5; v2.rotation.z = Math.PI;
  vajra.add(v1, v2, ball(0.16, metal(C.gold, 0.3)), makeGlow(0xfff0b0, 4.5));
  vajra.rotation.z = Math.PI / 2;
  zT.add(tshaft, vajra);
  for (const [x, z, h] of [[-9, -12, 11], [9.5, -13, 12], [-13, -4, 9], [13, -3, 10]]) { const tr = makeTree(h, 0x1d5a3a); tr.position.set(x, 0, z); zT.add(tr); }

  // ---- the cast ----
  const horn = (d, hex = 0xf4e7d3) => { for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 10), lacquer(hex)); h.position.set(sx * 0.3, 0.42, 0.02); h.rotation.z = -sx * 0.5; d.head.add(h); } };
  const redEyes = (d) => { d.eyes = [-1, 1].map((sx) => { const g = makeGlow(0xff5030, 0.34); g.position.set(sx * 0.15, 0.03, 0.43); d.head.add(g); return g; }); };
  const ilvala = makeDoll({ skin: 0xb9785a, lower: C.maroon, upper: 0x3a2a4a, hem: C.gold, sashAcross: C.gold, beard: 0x1a1216, stern: true, scale: 1.2 });
  horn(ilvala); redEyes(ilvala);
  const vatapi = makeDoll({ skin: 0x8a9a5a, lower: 0x4a2a5a, upper: 0x2a4a3a, hem: C.gold, sashAcross: C.turmeric, hair: 0x14101a, scale: 1.12 });
  horn(vatapi);
  const agastya = makeDoll({ skin: 0xd9a070, lower: C.sindoor, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x3a3035, beard: 0x3a3035, bun: true, tilak: "line", scale: 0.85 });
  const brahmin = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", scale: 1.1 });
  const guest = makeDoll({ skin: 0xd9a070, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x9a9aa0, beard: 0x9a9aa0, bun: true, tilak: "line", scale: 1.0 });
  const staff = cyl(0.04, 0.04, 2.2, lacquer(C.wood), 0, 0.2, 0.05, 6);
  staff.position.y = -0.1;
  guest.armR.add(staff);
  const dream = makeWarrior({ skin: C.skin, lower: 0xfff6e6, upper: C.turmeric, hem: C.gold, sashAcross: C.vermilion, tilak: "line", scale: 0.55, crown: 1, mace: 1.0 });
  dream.glow = makeGlow(0xfff0b0, 5);
  dream.glow.position.y = 1.6;
  dream.root.add(dream.glow);
  const indra = makeWarrior({ skin: C.skin, lower: 0xfff6e6, upper: C.turmeric, hem: C.gold, sashAcross: C.vermilion, tilak: "line", scale: 1.15, crown: 1 });
  const dadhichi = makeDoll({ skin: 0xe2b48a, lower: 0xc98a4a, hem: 0x6e4426, band: 0x6e4426, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", scale: 1.1 });
  const ram = makeRam();
  const flash = makeGlow(0xfff3c0, 6);
  const puffs = Array.from({ length: 7 }, () => makeGlow(0xffffff, 0.8));
  const gold = new THREE.Group();
  gold.add(box(1.5, 0.7, 1.0, lacquer(C.wood), 0, 0.35, 0), box(1.56, 0.1, 1.06, metal(C.gold, 0.35), 0, 0.72, 0));
  for (let i = 0; i < 16; i++) gold.add(ball(0.13, metal(C.gold, 0.3), (hash(i) - 0.5) * 1.2, 0.84 + 0.2 * hash(i, 1), (hash(i, 2) - 0.5) * 0.7));
  gold.add(makeGlow(0xffe9a0, 2.6).translateY(1.1));
  const actors = [ilvala, vatapi, agastya, brahmin, guest, dream, indra, dadhichi];
  add(...actors, ram, flash, ...puffs, gold, dish);
  const everything = [...actors.map((a) => a.root), ram.root, flash, ...puffs, gold, dish.root];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- looks ----
  const HALL = { ...LOOKS.under, top: 0x1a0c10, mid: 0x3a1a16, bot: 0x1a0c0c, fog: [0x2a1410, 22, 130], key: [0xffb070, 1.6], hemi: [0xa86a50, 0x1a0c0c, 0.8], stars: 0, ground: 0x3a2018 };
  const GLADE = { ...LOOKS.day, ground: 0x7fa85a };
  const DUSKYARD = { ...mixLook(LOOKS.dusk, LOOKS.night, 0.3), ground: 0x6a5048 };
  const HOLY = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, key: [0xa9bcff, 2.0], ground: 0x2f4a3a };
  const KEYIN = [0.3, 0.6, 0.75];

  // The table laid: the host on the left, the guest on the right, the covered dish between them.
  // lift 0..1 raises the lid; eyes: something looks out from under it; n: how many pieces are left when it is open.
  function table(t, g, { lift = 0, eyes = false, n = -1, off = false } = {}) {
    dlamps.forEach((l, k) => l.set(1, t, k)); dlight.intensity = 4.4 + 0.6 * Math.sin(t * 12);
    show(ilvala); reset(ilvala); place(ilvala, -1.1, -0.95, 0.28); arms(ilvala, 0.3, 0.1); ilvala.eyes.forEach((e) => (e.visible = false));
    if (g) { show(g); reset(g); place(g, 1.2, -0.75, -0.3); arms(g, 0.25, 0.05); }
    show(dish); dish.root.position.set(DX, DY, DZ);
    dish.lid.visible = !off; dish.lid.position.y = 0.67 + 0.3 * lift; dish.lid.rotation.x = -0.34 * lift; dish.lid.position.x = 0;
    if (off) { dish.lid.visible = true; dish.lid.position.set(-0.95, 0.02, 0.1); dish.lid.rotation.x = 0; }
    const blink = (t * 0.9) % 1 < 0.12 ? 0.1 : 1;
    peep.forEach((p, k) => { p.visible = eyes && lift > 0.25; p.scale.set(1, blink, 1); p.position.set((k ? 0.15 : -0.15) + 0.03 * Math.sin(t * 1.7), 0.79, 0.4); });
    morsels.forEach((m, k) => (m.visible = off && k < n));
    left.visible = false;
  }
  const call = (d, k) => { arms(d, 2.4 * k, 0.55 * k); d.tilt.rotation.x = -0.1 * k; d.head.rotation.x = -0.2 * k; };
  const laugh = (d, t, k = 1) => { d.tilt.rotation.x = -0.1 * k + 0.05 * k * Math.sin(t * 13); d.head.rotation.x = -0.16 * k + 0.07 * k * Math.sin(t * 13 + 1); d.root.position.y += 0.05 * k * Math.abs(Math.sin(t * 13)); };

  const shots = [
    // 0 the hook: a horned host sets a covered dish before a small sage; the lid lifts, and two eyes look out
    { t: 0, z: 0, look: HALL, keyDir: KEYIN, cam: [[0.9, 2.3, 11.6], [0.5, 2.2, 9.8]], at: [[0.05, 3.1, 0], [0.05, 3.0, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const lift = ramp(t, 1.1, 1.8, E.back) * (0.75 + 0.25 * Math.sin(t * 2.2));
        table(t, agastya, { lift, eyes: true });
        arms(ilvala, 0.95, 0.2, 0.95, 0.2); bow(ilvala, 0.14); gaze(ilvala, 1.2, 1.9, -0.75, 0.8);
        gaze(agastya, DX, 1.3, DZ, 0.9);
      } },
    // 1 Ilvala asked a brahmin for a son as mighty as Indra
    { t: B[1][0] - 0.4, z: 1, look: GLADE, cam: [[-0.5, 2.6, 13.4], [-0.3, 2.6, 11.8]], at: [[0, 3.5, 0], [0, 3.45, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const ask = ramp(t, B[1][0], B[1][0] + 0.8, E.back), see = ramp(t, at(1, 0.38), at(1, 0.55), E.out2);
        show(ilvala, brahmin);
        reset(ilvala); place(ilvala, -1.25, 0.2, 0.9); pray(ilvala, ask); bow(ilvala, 0.3 * ask); ilvala.eyes.forEach((e) => (e.visible = false));
        reset(brahmin); place(brahmin, 1.3, -0.4, -0.85); arms(brahmin, 0.15, 0.05); gaze(brahmin, -1.25, 2.6, 0.2, 1);
        dream.root.visible = see > 0.03; reset(dream); place(dream, -1.0, 0.6, 0.2, 3.5 + 0.1 * Math.sin(t * 2)); dream.root.scale.setScalar(0.55 * Math.max(0.03, see)); arms(dream, 0.2, 0.1, 2.3, 0.2); dream.glow.material.opacity = 0.35 * see;
      } },
    // 2 and was refused
    { t: at(1, 0.8), z: 1, look: GLADE, cam: [[-2.6, 2.5, 6.6], [-2.2, 2.5, 5.6]], at: [[-1.2, 3.2, 0.2], [-1.2, 3.15, 0.2]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(1, 0.8), no = ramp(t, t0, t0 + 0.4, E.back), rise = ramp(t, t0 + 0.2, t0 + 0.9, E.io);
        show(ilvala, brahmin);
        reset(brahmin); place(brahmin, 1.3, -0.4, -0.85); arms(brahmin, 0.15, 0.05, 1.5 * no, 0.2); brahmin.head.rotation.y = 0.3 * Math.sin((t - t0) * 8) * (1 - ramp(t, t0 + 0.9, t0 + 1.3));
        reset(ilvala); place(ilvala, -1.25, 0.2, 0.9 - 0.75 * rise); pray(ilvala, 1 - rise); bow(ilvala, 0.3 * (1 - rise)); arms(ilvala, 0.3 * rise, 0.25 * rise);
        ilvala.eyes.forEach((e) => { e.visible = rise > 0.5; e.material.opacity = 0.9 * ramp(rise, 0.5, 1); });
      } },
    // 3 from then on he hunted brahmins with his brother, Vatapi: the two at their gate, watching a traveller go by
    { t: B[2][0] - 0.4, z: 2, look: DUSKYARD, cam: [[0.6, 5.6, 12.4], [0.4, 5.2, 11]], at: [[0, 2.6, -3.4], [0, 2.6, -3.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[2][0] - 0.4, gx = lerp(4.6, -4.6, ramp(t, t0, B[2][1] + 1.2, E.lin));
        glamps.forEach((l, k) => l.set(1, t, k));
        show(ilvala, vatapi, guest);
        reset(ilvala); place(ilvala, -1.15, -4.2, 0.2); arms(ilvala, 0.3, 0.15, 0.9 * win(t, at(2, 0.3), at(2, 0.9), 0.3), 0.3); gaze(ilvala, gx, 1.6, 1.6, 0.9); ilvala.eyes.forEach((e) => (e.visible = false));
        reset(vatapi); place(vatapi, 1.15, -4.6, -0.2); arms(vatapi, 0.5, 0.3); gaze(vatapi, gx, 1.6, 1.6, 0.9); vatapi.head.rotation.z = 0.1 * Math.sin(t * 3);
        reset(guest); place(guest, gx, 1.6, -Math.PI / 2); stride(guest, t * 7, 1, 0.07); guest.armR.rotation.x = -0.5;
      } },
    // 4 he would turn Vatapi into a ram
    { t: B[3][0] - 0.4, z: 2, look: DUSKYARD, cam: [[-0.6, 2.6, 9], [-0.4, 2.6, 7.6]], at: [[0.1, 3.3, -4], [0.1, 3.25, -4]], fov: 36, ease: E.out2,
      act: (t) => {
        const cast = ramp(t, B[3][0], B[3][0] + 0.6, E.back), ch = ramp(t, at(3, 0.2), at(3, 0.36), E.io);
        glamps.forEach((l, k) => l.set(1, t, k));
        show(ilvala);
        reset(ilvala); place(ilvala, -1.25, -4.2, 0.75); arms(ilvala, 1.6 * cast, 0.2, 1.3 * cast, 0.3); ilvala.eyes.forEach((e) => { e.visible = true; e.material.opacity = 0.8 * cast; });
        vatapi.root.visible = ch < 0.5; reset(vatapi); place(vatapi, 1.2, -4.2, -0.6); vatapi.root.scale.setScalar(1.12 * (1 - 0.6 * clamp(ch * 2))); arms(vatapi, 0.4, 0.3);
        ram.root.visible = ch >= 0.5; ram.root.position.set(1.2, 0, -4.2); ram.root.rotation.y = -0.9; ram.root.scale.setScalar(1.5 * clamp((ch - 0.5) * 2 + 0.4, 0, 1)); ram.head.rotation.x = 0.15 * Math.sin(t * 3); stepLegs(ram, t * 5, 0.12);
        flash.visible = ch > 0.02 && ch < 0.98; flash.position.set(1.2, 1.4, -4); flash.material.opacity = 0.8 * Math.sin(Math.PI * ch);
      } },
    // 5 cook him, and serve him to a guest: only the steaming pot is shown, and the dish going to the table
    { t: at(3, 0.48), z: 3, look: mixLook(HALL, DUSKYARD, 0.3), cam: [[1.6, 2.6, 10.6], [1.2, 2.5, 9.2]], at: [[0.2, 2.9, 0], [0.2, 2.85, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(3, 0.48), take = ramp(t, at(3, 0.7), at(3, 0.9), E.io), go = ramp(t, at(3, 0.9), B[3][1] + 0.9, E.io);
        cfire.tick(t); clight.intensity = 4.5 + 0.8 * Math.sin(t * 13);
        steam.forEach((s, i) => { const u = (t * (0.35 + 0.15 * hash(i, 1)) + hash(i, 2)) % 1; s.position.set((hash(i) - 0.5) * 1.4 + 0.3 * Math.sin(u * 5 + i), 2.5 + 3.4 * u, (hash(i, 3) - 0.5) * 0.8); s.material.opacity = 0.2 * Math.sin(Math.PI * u); s.scale.setScalar(1.0 + 1.3 * u); });
        show(ilvala); reset(ilvala); place(ilvala, lerp(1.9, 2.3, go), lerp(1.2, 1.9, go), lerp(-0.7, 0.3, go)); ilvala.eyes.forEach((e) => (e.visible = false));
        arms(ilvala, 0.95, -0.12); bow(ilvala, 0.12 * (1 - take));
        const f = 0.74 * ilvala.scale;
        show(dish); dish.root.position.set(ilvala.root.position.x + Math.sin(ilvala.root.rotation.y) * f, 0.86 * ilvala.scale, ilvala.root.position.z + Math.cos(ilvala.root.rotation.y) * f);
      } },
    // 6 then he would call: Vatapi, come out!
    { t: B[4][0] - 0.4, z: 0, look: HALL, keyDir: KEYIN, cam: [[-0.9, 2.4, 10.8], [-0.6, 2.4, 9.4]], at: [[-0.2, 3.3, 0], [-0.2, 3.25, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const c = ramp(t, at(4, 0.24), at(4, 0.34), E.back);
        table(t, guest, { off: true, n: 0 });
        guest.armR.rotation.x = -0.3; arms(guest, 0.5, 0.1, 0.3, 0.05); gaze(guest, -1.1, 3.2, -0.95, c);
        call(ilvala, c); ilvala.eyes.forEach((e) => { e.visible = c > 0.3; e.material.opacity = 0.9 * c; });
      } },
    // 7 and his brother would burst out, laughing: the two brothers laugh; the guest's seat is empty, his staff on the floor
    { t: at(4, 0.55), z: 0, look: HALL, keyDir: KEYIN, cam: [[0.8, 2.5, 12.4], [0.5, 2.4, 10.8]], at: [[0, 3.3, 0], [0, 3.25, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(4, 0.55), pop = ramp(t, t0, t0 + 0.35, E.back);
        table(t, null, { off: true, n: 0 });
        left.visible = true;
        show(vatapi); reset(vatapi); place(vatapi, 1.15, -0.8, -0.3); vatapi.root.scale.setScalar(1.12 * Math.max(0.05, pop)); arms(vatapi, 2.3, 0.6); laugh(vatapi, t);
        arms(ilvala, 0.9, 0.6); laugh(ilvala, t + 0.2, 0.8);
        flash.visible = t < t0 + 0.4; flash.position.set(1.15, 1.6, -0.4); flash.material.opacity = 0.85 * (1 - (t - t0) / 0.4);
      } },
    // 8 one day the guest was the sage Agastya
    { t: B[5][0] - 0.4, z: 2, look: DUSKYARD, cam: [[1.4, 3.4, 10], [1.0, 3.2, 8.4]], at: [[0.2, 2.6, -4], [0.2, 2.55, -4]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = B[5][0] - 0.4, u = ramp(t, t0, at(5, 0.55), E.out2);
        glamps.forEach((l, k) => l.set(1, t, k));
        show(ilvala, agastya);
        reset(ilvala); place(ilvala, 1.7, -4.9, -0.5); arms(ilvala, 0.2, 0.1, 1.2, 0.5); bow(ilvala, 0.22); gaze(ilvala, agastya.root.position.x, 1.5, agastya.root.position.z, 0.9); ilvala.eyes.forEach((e) => (e.visible = false));
        reset(agastya); place(agastya, lerp(-2.6, -0.5, u), lerp(1.6, -3.2, u), Math.PI - 0.5); stride(agastya, t * 9, 1 - u * u, 0.07); gaze(agastya, 1.7, 2.6, -4.9, 0.8);
      } },
    // 9 he ate every piece
    { t: at(5, 0.6), z: 0, look: HALL, keyDir: KEYIN, cam: [[1.6, 2.3, 8.6], [1.3, 2.3, 7.4]], at: [[0.65, 2.8, 0], [0.65, 2.75, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(5, 0.6), n = 5 - Math.floor(clamp((t - t0) / 0.42, 0, 5)), bite = (((t - t0) / 0.42) % 1);
        table(t, agastya, { off: true, n });
        arms(agastya, 0.4, 0.05, n > 0 ? 0.9 + 1.2 * Math.sin(Math.PI * bite) : 0.3, 0.05); agastya.head.rotation.x = n > 0 ? 0.12 * Math.sin(Math.PI * bite) : 0;
        arms(ilvala, 0.9, -0.3); ilvala.tilt.rotation.x = 0.1; gaze(ilvala, 1.2, 1.6, -0.75, 1);
      } },
    // 10 Ilvala called: Vatapi, come out!
    { t: B[6][0] - 0.4, z: 0, look: HALL, keyDir: KEYIN, cam: [[-0.9, 2.4, 10.8], [-0.6, 2.4, 9.4]], at: [[-0.2, 3.3, 0], [-0.2, 3.25, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const c = ramp(t, at(6, 0.2), at(6, 0.3), E.back);
        table(t, agastya, { off: true, n: 0 });
        arms(agastya, 0.6, -0.2); gaze(agastya, -1.1, 3.2, -0.95, 0.6);
        call(ilvala, c); ilvala.eyes.forEach((e) => { e.visible = c > 0.3; e.material.opacity = 0.9 * c; });
      } },
    // 11 nothing came but a rumble of wind
    { t: at(6, 0.52), z: 0, look: HALL, keyDir: KEYIN, cam: [[2.0, 2.2, 7.4], [1.7, 2.2, 6.2]], at: [[0.9, 2.65, -0.3], [0.9, 2.6, -0.3]], fov: 36, ease: E.out2,
      act: (t) => {
        const t0 = at(6, 0.6);
        table(t, agastya, { off: true, n: 0 });
        arms(agastya, 0.5, -0.25); agastya.tilt.rotation.x = -0.06 * win(t, t0, t0 + 0.8, 0.2); agastya.squash.scale.set(1 + 0.05 * win(t, t0 - 0.3, t0 + 0.1, 0.15), 1, 1 + 0.05 * win(t, t0 - 0.3, t0 + 0.1, 0.15));
        puffs.forEach((p, i) => { const u = clamp((t - t0 - i * 0.07) / 1.5); p.visible = u > 0 && u < 1; p.position.set(1.2 + 0.25 * Math.sin(i * 2.1 + u * 4), 1.75 + 1.9 * u, -0.2 + 0.5 * u); p.material.opacity = 0.3 * Math.sin(Math.PI * u); p.scale.setScalar(0.4 + 0.9 * u); });
        arms(ilvala, 1.2, 0.5); ilvala.tilt.rotation.x = 0.16; ilvala.head.rotation.y = 0.5 * Math.sin((t - t0) * 4) * ramp(t, t0 + 0.6, t0 + 1.2);
      } },
    // 12 Agastya laughed: how can he come out?
    { t: B[7][0] - 0.4, z: 0, look: HALL, keyDir: KEYIN, cam: [[1.9, 2.1, 6.6], [1.6, 2.1, 5.6]], at: [[1.15, 2.4, -0.6], [1.15, 2.35, -0.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const ask = ramp(t, at(7, 0.3), at(7, 0.4), E.back);
        table(t, agastya, { off: true, n: 0 });
        laugh(agastya, t, 1 - 0.6 * ask); arms(agastya, 0.5 + 0.4 * ask, 0.1 + 0.6 * ask);
        ilvala.root.visible = false;
      } },
    // 13 I have already digested him
    { t: at(7, 0.6), z: 0, look: HALL, keyDir: KEYIN, cam: [[0.6, 2.4, 11.6], [0.4, 2.3, 10]], at: [[0, 3.2, 0], [0, 3.15, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const say = ramp(t, at(7, 0.62), at(7, 0.74), E.back), sink = ramp(t, at(7, 0.8), B[7][1] + 0.6, E.io);
        table(t, agastya, { off: true, n: 0 });
        arms(agastya, 0.55 * say, 0.7 * say); agastya.head.rotation.z = 0.1 * say;
        arms(ilvala, 2.0 * (1 - sink) * say, 0.5); ilvala.tilt.rotation.x = -0.14 * say * (1 - sink) + 0.2 * sink; ilvala.head.rotation.x = 0.35 * sink; ilvala.root.position.z -= 0.5 * say;
      } },
    // 14 Ilvala folded his hands, and gave the sage the gold he came for
    { t: B[8][0] - 0.4, z: 0, look: HALL, keyDir: KEYIN, cam: [[0.7, 2.6, 12.2], [0.4, 2.5, 10.6]], at: [[0, 3.2, 0.4], [0, 3.15, 0.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const fold = ramp(t, B[8][0], B[8][0] + 0.6, E.back), give = ramp(t, at(8, 0.44), at(8, 0.8), E.out2);
        table(t, agastya, { off: true, n: 0 });
        dish.root.visible = false;
        pray(ilvala, fold); bow(ilvala, 0.4 * fold); ilvala.root.position.x = -1.25;
        arms(agastya, 0.15, 0.05, 1.5 * ramp(t, at(8, 0.8), B[8][1] + 0.3, E.back), 0.25);
        gold.visible = give > 0.02; gold.position.set(lerp(-3.6, 0.1, give), 0.94, 0.5); gold.scale.setScalar(0.8);
      } },
    // 15 tomorrow: an old sage in a shaft of light, a god bowing before him, and a thunderbolt taking shape above
    { t: B[9][0] - 0.45, z: 4, look: HOLY, cam: [[0.6, 2.3, 14], [0.4, 2.3, 12.4]], at: [[-0.2, 3.9, 0], [-0.2, 3.85, 0]], fov: 36, ease: E.out2,
      act: (t) => {
        const form = ramp(t, B[9][0] + 0.8, B[9][0] + 2.4, E.out2);
        show(dadhichi, indra);
        reset(dadhichi); place(dadhichi, 0.5, 0, -0.1); pray(dadhichi, 1); setEyes(dadhichi, 0);
        reset(indra); place(indra, -1.45, 0.4, 1.0); pray(indra, 1); bow(indra, 0.45);
        vajra.position.set(0.5, 4.3 + 0.08 * Math.sin(t * 2), 0.2); vajra.scale.setScalar(0.25 + 0.5 * form); vajra.rotation.y = t * 0.9;
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    dlight.intensity = 0; clight.intensity = 0; left.visible = false;
    dlamps.forEach((l) => l.set(0)); glamps.forEach((l) => l.set(0));
    for (const d of [ilvala]) d.eyes.forEach((e) => (e.visible = false));
    vatapi.root.scale.setScalar(1.12); dream.root.scale.setScalar(0.55); setEyes(dadhichi, 1); agastya.squash.scale.set(1, 1, 1);
    dish.lid.visible = true; dish.lid.position.set(0, 0.67, 0); dish.lid.rotation.x = 0;
    peep.forEach((p) => (p.visible = false)); morsels.forEach((m) => (m.visible = false));
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
