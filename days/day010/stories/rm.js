// Day 10, Ramayana: Two mantras against hunger and tiredness (Valmiki, Bala Kanda, sarga 22).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The two spells, called daughters of Brahma, are shown as two lights (gold and white) rising from a lotus on the river,
// never as figures. Demons are not shown: the night is guarded by a ring of light round the sleeping prince.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeGate, makeRiver, makeLotus, makeFire, makeMoon, makeMotes, place, face, arms, pray, bow, setEyes, reset, idle, gaze, stride, express } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day010-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const zA = st.zone(); // 0 the gate of Ayodhya, flowers falling
  const zR = st.zone(); // 1 the bank of the Sarayu
  const zN = st.zone(); // 2 the same bank at night: grass beds, a small fire, the moon
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  // ---- Ayodhya: the city gate, a road, banners of flowers falling ----
  zA.add(box(60, 0.05, 60, paint(0xc9a878), 0, 0.02, -6));
  const gate = makeGate(); gate.position.set(0, 0, -7.5); gate.scale.setScalar(0.8); zA.add(gate);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) zA.add(box(5, 6 + 2 * k, 4, paint(k % 2 ? 0xf2e2c4 : 0xe9d2a8), sx * (8 + 5 * k), 3 + k, -10 - 4 * k));
  const petals = makeMotes({ n: 140, w: 9, h: 9, d: 8, hex: 0xffb0c8, size: 0.13, rise: 0, fall: 0.9, sway: 0.5 });
  petals.root.position.set(0, 0.2, -3); zA.add(petals.root);
  const petals2 = makeMotes({ n: 80, w: 9, h: 9, d: 8, hex: 0xffd060, size: 0.11, rise: 0, fall: 0.7, sway: 0.4 });
  petals2.root.position.set(0, 0.2, -3); zA.add(petals2.root);

  // ---- the bank of the Sarayu: water to the left, reeds, trees ----
  const bankG = paint(0x7a8a48);
  zR.add(box(60, 0.05, 60, bankG, 6, 0.02, -6));
  const river = makeRiver(16, 160, 0x2f6fa8, 0x9fd4f0); river.mesh.position.set(-10.5, 0.07, -10); zR.add(river.mesh);
  for (const [x, z, h, hex] of [[4.5, -8, 9, 0x2c8a4c], [8, -4, 8, 0x2f9e58], [2, -16, 10, 0x2c8a4c], [10, -12, 9, 0x3a7a3a], [6.5, 3, 7, 0x2f9e58]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zR.add(tr); }
  const reed = lacquer(0x8a9a4a);
  for (let k = 0; k < 70; k++) { const x = -2.6 + 0.9 * hash(k, 1), z = 6 - 26 * hash(k, 2); const r = cyl(0.015, 0.03, 0.7 + 0.6 * hash(k, 3), reed, x, 0.4, z, 4); r.rotation.z = 0.25 * (hash(k, 4) - 0.5); zR.add(r); }
  const lotus = makeLotus(0.55, 0xf6c0d0); lotus.position.set(-4.0, 0.08, -3.4); zR.add(lotus);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }));
  ripple.rotation.x = -Math.PI / 2; zR.add(ripple);
  // the two spells: a small solid orb of light in a soft glow each, so they read against a bright evening sky too
  const orb = (hex, core) => { const g = new THREE.Group(); g.add(ball(0.17, new THREE.MeshBasicMaterial({ color: core, fog: false })), makeGlow(hex, 1.2)); return g; };
  const bala = orb(0xffc040, 0xfff0a0), atib = orb(0xfff6e6, 0xffffff);
  const balaL = new THREE.PointLight(0xffd890, 0, 8, 1.5);
  zR.add(bala, atib, balaL);
  const aura = makeGlow(0xffe0a0, 4.2); zR.add(aura);
  const rise = makeMotes({ n: 50, w: 1.4, h: 4, d: 1.4, hex: 0xfff0c0, size: 0.09, rise: 0.5, sway: 0.15 });
  zR.add(rise.root);

  // ---- night on the bank: grass beds, a small fire, the moon ----
  zN.add(box(60, 0.05, 60, paint(0x3a4a3a), 6, 0.02, -6));
  const nriver = makeRiver(16, 160, 0x1a2a5a, 0x5a7ab0); nriver.mesh.position.set(-10.5, 0.07, -10); zN.add(nriver.mesh);
  for (const [x, z, h, hex] of [[4.5, -8, 9, 0x1f4a3a], [8, -4, 8, 0x245a3a], [2, -16, 10, 0x1f4a3a]]) { const tr = makeTree(h, hex); tr.position.set(x, 0, z); zN.add(tr); }
  const mats = [[-0.2, -1.6], [1.9, -1.9]].map(([x, z]) => { const m = box(1.5, 0.12, 3.2, lacquer(0xb8a860), x, 0.06, z); zN.add(m); return m; });
  const nfire = makeFire(0.6); nfire.root.position.set(1.0, 0, 0.6); zN.add(nfire.root);
  const nlight = new THREE.PointLight(0xffa860, 0, 10, 1.6); nlight.position.set(1.0, 1.4, 0.9); zN.add(nlight);
  const moon = makeMoon(2.6); moon.root.position.set(-6, 9, -30); moon.setPhase(1, 1); zN.add(moon.root);
  const guard = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.05, 48), new THREE.MeshBasicMaterial({ color: 0xffe8a0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  guard.rotation.x = -Math.PI / 2; zN.add(guard);
  const sunrise = makeGlow(0xffc070, 9); zN.add(sunrise);

  // ---- the cast ----
  const DARK = 0x5f86c8, FAIR = 0xf1c08a;
  const visva = makeDoll({ skin: 0xb97a4a, lower: 0xa8452a, upper: 0xd9b48a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0xc9a060, hair: 0xd9d4cc, beard: 0xd9d4cc, bun: true, tilak: "line", face: "calm", scale: 1.2 });
  const staff = cyl(0.04, 0.045, 3.0, lacquer(C.wood), 0, -0.6, 0.08, 8); visva.armL.add(staff);
  const prince = (sk, lower) => { const d = makeDoll({ skin: sk, lower, upper: 0xfff3c4, hem: C.gold, band: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.0 }); d.crownSlot.add(makeCrown(0.85)); const b = makeBow(1.05); b.position.set(0, -0.62, 0.06); d.armL.add(b); d.bowM = b; return d; };
  const rama = prince(DARK, C.turmeric), laks = prince(FAIR, C.vermilion);
  const actors = [visva, rama, laks];
  add(...actors);
  const everything = actors.map((a) => a.root);
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  // ---- looks ----
  const DAY = { ...LOOKS.day, top: 0x3a86d6, mid: 0xd6ecfa, ground: 0xc9a878 };
  const EVE = { ...LOOKS.dusk, top: 0x2a3a7a, mid: 0xf0a060, bot: 0xe08a50, ground: 0x7a8a48, key: [0xffc080, 2.4], sun: [0xff9a40, 1, [-0.6, 0.18, -0.78], 1.1] };
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x1a2a5a, sun: [0xf2f5ff, 0, [-0.42, 0.62, -0.66], 0.42], key: [0xc0d0ff, 1.8], hemi: [0x9cb2e6, 0x1c1e34, 0.85], ground: 0x3a4a3a };
  const AUTUMN = { ...LOOKS.dawn, top: 0x4a7ad0, mid: 0xffd8a0, ground: 0x6a7a3a, key: [0xffe0b0, 2.6], sun: [0xffc060, 1, [-0.3, 0.12, -0.95], 1.3] };

  function two(t, tt) { // the two lights circling a point
    const c = tt || [0.8, 3.3, -1.0];
    bala.visible = atib.visible = true;
    bala.position.set(c[0] + 0.85 * Math.cos(t * 1.6), c[1] + 0.15 * Math.sin(t * 2.2), c[2] + 0.85 * Math.sin(t * 1.6));
    atib.position.set(c[0] + 0.85 * Math.cos(t * 1.6 + Math.PI), c[1] + 0.15 * Math.sin(t * 2.2 + 1), c[2] + 0.85 * Math.sin(t * 1.6 + Math.PI));
    balaL.intensity = 2.5; balaL.position.set(c[0], c[1] - 0.6, c[2] + 0.8);
  }
  function lie(d, x, z, yaw) { place(d, x, z, yaw, 0.62); d.root.rotation.z = Math.PI / 2; setEyes(d, 0); }

  const shots = [
    // 0 the hook: evening on the Sarayu; the sage's hand over Rama's head, two lights circling the prince
    { t: 0, z: 1, look: EVE, cam: [[0.9, 2.8, 9.4], [0.7, 2.7, 8.4]], at: [[0.1, 2.35, -1.2], [0.1, 2.3, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(visva, rama);
        reset(visva); place(visva, -1.1, -1.6, 0.6); express(visva, "calm", 1); arms(visva, 0.3, 0.05, 1.25 + 0.1 * Math.sin(t * 1.5), 0.25); gaze(visva, 0.8, 2.4, -1.0, 1);
        reset(rama); place(rama, 0.9, -0.9, -0.55); pray(rama, 1); setEyes(rama, 0.15); express(rama, "calm", 1);
        two(t, [0.9, 2.75, -0.9]);
      } },
    // 1 out of Ayodhya: the sage leads the two princes out through the city gate under falling flowers
    { t: B[1][0] - 0.4, z: 0, look: DAY, cam: [[0.3, 3.0, 11.6], [0.2, 2.9, 10.2]], at: [[0, 2.3, -2.6], [0, 2.3, -2.0]], fov: 36, ease: E.lin,
      act: (t) => {
        const t0 = B[1][0] - 0.4, w = ramp(t, t0, B[1][1] + 1.2, E.lin);
        petals.tick(t, 1); petals2.tick(t, 1);
        show(visva, rama, laks);
        reset(visva); place(visva, 0, lerp(-6.2, -2.6, w), 0); stride(visva, t * 5, 0.8, 0.04); express(visva, "calm", 1);
        reset(rama); place(rama, 1.0, lerp(-7.4, -3.8, w), 0); stride(rama, t * 5 + 1, 1, 0.05); express(rama, "joy", 1);
        reset(laks); place(laks, -1.0, lerp(-7.6, -4.0, w), 0); stride(laks, t * 5 + 2, 1, 0.05); express(laks, "joy", 1); gaze(laks, 0, 8, -3, 0.6);
      } },
    // 2 a yojana and a half on, the Sarayu: wide on the bank at evening; the sage turns and calls Rama
    { t: B[2][0] - 0.4, z: 1, look: EVE, cam: [[3.4, 3.6, 12.6], [2.6, 3.3, 11.2]], at: [[-0.2, 2.0, -2.0], [-0.2, 2.0, -2.0]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const call = ramp(t, at(2, 0.55), at(2, 0.75), E.antic), w = ramp(t, B[2][0] - 0.4, at(2, 0.6), E.out2);
        show(visva, rama, laks);
        reset(visva); place(visva, -0.9, -2.6, lerp(0, 1.2, call)); express(visva, "calm", 1); arms(visva, 0.3, 0.05, 0.3 + 0.8 * call, 0.2);
        reset(rama); place(rama, 1.1, lerp(1.0, -1.2, w), lerp(0, -0.9, call)); if (w < 1) stride(rama, t * 5, 1 - w, 0.04); express(rama, "joy", 1);
        reset(laks); place(laks, 2.2, lerp(0.6, -1.8, w), -0.3); if (w < 1) stride(laks, t * 5 + 2, 1 - w, 0.04);
        gaze(visva, 1.1, 2.4, -1.2, call); gaze(laks, -0.9, 2.6, -2.6, 0.5);
      } },
    // 3 Rama touches the water: at the river's edge, bent to the water, a ring of ripples
    { t: B[3][0] - 0.4, z: 1, look: EVE, cam: [[-5.4, 2.9, 6.2], [-5.0, 2.8, 5.6]], at: [[-1.6, 1.5, -1.0], [-1.6, 1.45, -1.0]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const dip = ramp(t, B[3][0], B[3][0] + 0.9, E.antic);
        show(rama); reset(rama); place(rama, -1.6, -1.0, -Math.PI / 2 + 0.75); bow(rama, 0.45 * dip); arms(rama, 1.1 * dip, 0, 1.1 * dip, 0); express(rama, "calm", 1); setEyes(rama, 0.5);
        ripple.visible = true; const r = (t * 0.7) % 1; ripple.position.set(-2.7, 0.09, -0.2); ripple.scale.setScalar(1 + 5 * r); ripple.material.opacity = 0.6 * (1 - r) * dip;
      } },
    // 4 Bala and Atibala: the sage's hand raised, Rama with joined hands and closed eyes, the two lights come to him
    { t: at(3, 0.52), z: 1, look: EVE, cam: [[0.2, 2.7, 8.2], [0.1, 2.65, 7.4]], at: [[0, 2.35, -1.2], [0, 2.35, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(visva, rama);
        reset(visva); place(visva, -1.1, -1.6, 0.6); express(visva, "calm", 1); arms(visva, 0.3, 0.05, 1.25, 0.25); gaze(visva, 0.8, 2.4, -1.0, 1);
        reset(rama); place(rama, 0.9, -0.9, -0.4); pray(rama, ramp(t, at(3, 0.52), at(3, 0.7), E.antic)); setEyes(rama, 0.15); express(rama, "calm", 1);
        const k = ramp(t, at(3, 0.6), at(3, 0.85), E.out2);
        two(t, [lerp(-3.8, 0.9, k), lerp(1.0, 2.75, k), lerp(-3.2, -0.9, k)]);
      } },
    // 5 no tiredness, no fever: the sage, close, speaking with his hand raised
    { t: B[4][0] - 0.4, z: 1, look: EVE, cam: [[-0.2, 3.0, 4.6], [-0.3, 2.95, 4.0]], at: [[-1.1, 2.85, -1.6], [-1.1, 2.85, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(visva); reset(visva); place(visva, -1.1, -1.6, 0.35); express(visva, "calm", 1); arms(visva, 0.3, 0.05, 1.0 + 0.2 * Math.sin(t * 2), 0.2); gaze(visva, 1.2, 2.6, 3, 0.8);
      } },
    // 6 your form will never fade: Rama stands tall in a warm light, the two lights round his head
    { t: at(4, 0.55), z: 1, look: EVE, cam: [[0.9, 2.5, 6.2], [0.8, 2.5, 5.6]], at: [[0.9, 2.3, -0.9], [0.9, 2.35, -0.9]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(rama); reset(rama); place(rama, 0.9, -0.9, -0.15); express(rama, "joy", 1); arms(rama, 0.2, 0.1, 0.2, 0.1);
        aura.visible = true; aura.position.set(0.9, 2.2, -1.6); aura.material.opacity = 0.3 * ramp(t, at(4, 0.55), at(4, 0.8));
        two(t, [0.9, 3.1, -0.9]);
      } },
    // 7 no demon even asleep: night; Rama asleep on a grass bed inside a ring of light, the fire low
    { t: B[5][0] - 0.4, z: 2, look: NIGHT, cam: [[2.6, 4.6, 6.2], [2.3, 4.4, 5.4]], at: [[-0.2, 0.6, -1.6], [-0.2, 0.6, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        nriver.tick(t); nfire.root.visible = true; nfire.tick(t); nlight.intensity = 2.2;
        show(rama); reset(rama); lie(rama, -0.2, -1.6, Math.PI / 2 - 0.05);
        guard.visible = true; guard.position.set(-0.2, 0.1, -1.6); guard.material.opacity = 0.5 * ramp(t, B[5][0], B[5][0] + 1) * (0.85 + 0.15 * Math.sin(t * 3));
      } },
    // 8 hunger and thirst will never trouble you: day; the three walk on along the river, strong, under a high sun
    { t: at(5, 0.5), z: 1, look: { ...DAY, ground: 0x7a8a48 }, cam: [[-0.6, 2.8, 10.6], [-0.5, 2.8, 9.4]], at: [[0.6, 2.3, -1.8], [0.6, 2.3, -1.4]], fov: 36, ease: E.lin,
      act: (t) => {
        river.tick(t);
        const w = ramp(t, at(5, 0.5), B[5][1] + 1.2, E.lin);
        show(visva, rama, laks);
        reset(visva); place(visva, 0.2, lerp(-5, -1.8, w), 0.15); stride(visva, t * 5, 0.8, 0.04); express(visva, "calm", 1);
        reset(rama); place(rama, 1.5, lerp(-6.2, -3.0, w), 0.15); stride(rama, t * 5 + 1, 1, 0.06); express(rama, "joy", 1);
        reset(laks); place(laks, 2.7, lerp(-7.2, -4.0, w), 0.15); stride(laks, t * 5 + 2, 1, 0.06); express(laks, "joy", 1);
      } },
    // 9 daughters of Brahma: dusk; a lotus on the river, and two lights rise from it
    { t: B[6][0] - 0.4, z: 1, look: EVE, cam: [[-1.6, 1.6, 2.4], [-1.7, 1.75, 1.8]], at: [[-4.0, 1.4, -3.4], [-4.0, 1.7, -3.4]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        const up = ramp(t, B[6][0], at(6, 0.6), E.out2);
        bala.visible = atib.visible = true;
        bala.position.set(-4.0 - 0.35 * Math.cos(t * 1.4), lerp(0.4, 2.4, up), -3.4 + 0.35 * Math.sin(t * 1.4));
        atib.position.set(-4.0 + 0.35 * Math.cos(t * 1.4), lerp(0.4, 2.6, up), -3.4 - 0.35 * Math.sin(t * 1.4));
        balaL.intensity = 3; balaL.position.set(-4.0, 1.0, -2.6);
        rise.root.position.set(-4.0, 0.2, -3.4); rise.tick(t, 1);
      } },
    // 10 the mothers of all knowledge: Rama and the sage look up at the lights over the river
    { t: at(6, 0.55), z: 1, look: EVE, cam: [[-1.6, 2.3, 7.4], [-1.5, 2.3, 6.8]], at: [[0.2, 2.6, -1.6], [0.2, 2.7, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tick(t);
        show(visva, rama);
        reset(visva); place(visva, -0.9, -2.0, -0.3); express(visva, "calm", 1); pray(visva, 0.8); gaze(visva, -3.4, 3.4, -1.0, 1);
        reset(rama); place(rama, 0.8, -1.0, -0.5); express(rama, "wonder", ramp(t, at(6, 0.55), at(6, 0.75))); gaze(rama, -3.4, 3.4, -1.0, 1);
        two(t, [-2.6, 3.5, -1.0]);
      } },
    // 11 that night they slept on grass: both princes on grass beds by a low fire, the sage keeps watch, a full moon
    { t: B[7][0] - 0.4, z: 2, look: NIGHT, cam: [[3.4, 5.0, 9.2], [3.0, 4.8, 8.2]], at: [[0.6, 1.0, -1.6], [0.6, 1.0, -1.6]], fov: 36, ease: E.out2,
      act: (t) => {
        nriver.tick(t); nfire.root.visible = true; nfire.tick(t); nlight.intensity = 2.6;
        show(rama, laks, visva);
        reset(rama); lie(rama, -0.2, -1.6, Math.PI / 2 - 0.05);
        reset(laks); lie(laks, 1.9, -1.9, Math.PI / 2 + 0.05);
        reset(visva); place(visva, 3.4, 0.4, -0.9); express(visva, "calm", 1); setEyes(visva, 0.4); arms(visva, 0.3, 0.05, 0.2, 0.05);
      } },
    // 12 Rama shone like the autumn sun: dawn, Rama standing with the rising sun behind him
    { t: at(7, 0.55), z: 2, look: AUTUMN, cam: [[0.6, 2.2, 6.4], [0.5, 2.25, 5.6]], at: [[0, 2.45, -1.2], [0, 2.5, -1.2]], fov: 36, ease: E.out2,
      act: (t) => {
        nriver.tick(t);
        show(rama); reset(rama); place(rama, 0, -1.2, 0.05); express(rama, "joy", 1); arms(rama, 0.2, 0.1, 0.2, 0.1); gaze(rama, 0.6, 2.4, 6, 0.6);
        moon.root.visible = false;
        sunrise.visible = true; sunrise.position.set(-0.6, 3.2, -14); sunrise.material.opacity = 0.55 * ramp(t, at(7, 0.55), at(7, 0.9));
        aura.visible = true; aura.position.set(0, 2.3, -2.0); aura.material.opacity = 0.25;
      } },
    // 13 which would you want: the three walk on along the river at sunrise
    { t: B[8][0] - 0.5, z: 1, look: AUTUMN, cam: [[0.6, 3.2, 12.6], [0.5, 3.1, 11.6]], at: [[0.6, 2.0, -2.0], [0.6, 2.0, -2.0]], fov: 36, ease: E.lin,
      act: (t) => {
        river.tick(t);
        const w = ramp(t, B[8][0] - 0.5, 60, E.lin);
        show(visva, rama, laks);
        reset(visva); place(visva, -0.4, lerp(-3.6, -1.2, w), 0.1); stride(visva, t * 4.5, 0.8, 0.04); express(visva, "calm", 1);
        reset(rama); place(rama, 1.0, lerp(-4.6, -2.2, w), 0.1); stride(rama, t * 4.5 + 1, 1, 0.05); express(rama, "joy", 1);
        reset(laks); place(laks, 2.3, lerp(-5.4, -3.0, w), 0.1); stride(laks, t * 4.5 + 2, 1, 0.05); express(laks, "joy", 1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    for (const d of actors) { d.root.rotation.set(0, 0, 0); d.tilt.position.set(0, 0, 0); setEyes(d, 1); }
    petals.tick(t, 0); petals2.tick(t, 0); rise.tick(t, 0);
    bala.visible = atib.visible = false; balaL.intensity = 0;
    aura.visible = false; ripple.visible = false; guard.visible = false; sunrise.visible = false;
    nfire.root.visible = false; nlight.intensity = 0; moon.root.visible = true;
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k, Math.abs(a.root.rotation.z) < 0.1 ? 1 : 0); });
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt, cast: [["Vishvamitra", visva], ["Rama", rama], ["Lakshmana", laks]] };
}
