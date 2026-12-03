// Day 1, Hidden stories: The boy who waited at Death's door (Nachiketa, Katha Upanishad).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, lacquer, paint, metal, ball, cyl, box, turned } from "./kit.js";
import { makeDoll, makeCrown, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeCow, stepLegs, makeFire, makeGate, makeLink, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day001-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zY = st.zone(); // 0 the father's yard
  const zD = st.zone(); // 1 the door of Death
  const zN = st.zone(); // 2 nowhere: the teaching

  // ---- the yard ----
  const hut = makeHut(1.3);
  hut.position.set(-5.6, 0, -8.5);
  hut.rotation.y = 0.5;
  zY.add(hut);
  for (const [x, z, h, lf] of [[-10, -12, 8, 0x2c8a4c], [-1.5, -15, 9, 0x23743f], [5.5, -13, 7.5, 0x2c8a4c], [9.5, -6, 8.5, 0x358f52], [-11, -3, 7, 0x23743f], [11, -15, 10, 0x2c8a4c], [3, -21, 11, 0x23743f], [8.5, 9.5, 7.5, 0x2c8a4c], [-7.5, 10, 8, 0x358f52], [1, 13, 9, 0x23743f]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zY.add(tr);
  }
  const altar = makeFire(0.8);
  altar.root.position.set(-3.4, 0.5, -3.6);
  zY.add(altar.root, box(1.5, 0.5, 1.5, paint(0xb5552f), -3.4, 0.25, -3.6));

  // ---- the door of Death ----
  const gate = makeGate();
  zD.add(gate);
  const bowls = [-1, 1].map((sx) => {
    const f = makeFire(1.0);
    f.root.position.set(sx * 5.6, 1.9, 2.6);
    const l = new THREE.PointLight(0xff8a4a, 60, 22, 1.5);
    l.position.set(sx * 5.2, 3.0, 3.2);
    zD.add(f.root, l, cyl(0.5, 0.75, 1.9, paint(0x3a2f42), sx * 5.6, 0.95, 2.6, 10));
    return f;
  });
  for (const [x, z, s] of [[16, -18, 1.8], [-22, 6, 1.5], [20, 10, 1.3], [-30, -14, 2]]) {
    const r = ball(2.2 * s, paint(0x241a26), x, -0.4 * s, z);
    r.scale.y *= 1.6;
    zD.add(r);
  }
  const inner = makeGlow(0xff3a1a, 10);
  inner.position.set(0, 3.4, -0.15);
  inner.material.opacity = 0.2;
  zD.add(inner);
  // ---- nowhere ----
  zN.add(cyl(3.4, 3.6, 0.2, metal(0x2a2440, 0.25), 0, -0.1, 0, 40));

  // ---- the cast ----
  const boy = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: C.turmeric, band: C.turmeric, sashAcross: 0xfff6e6, bun: true, scale: 0.66 });
  const dadLook = { skin: C.skin, lower: 0xb5552f, hem: C.gold, band: C.gold, sashAcross: 0xfff6e6, hair: 0x3a3035, beard: 0x3a3035, bun: true, tilak: "line", scale: 1.12 };
  const dad = makeDoll(dadLook), dadA = makeDoll({ ...dadLook, stern: true });
  const priests = [0, 1, 2, 3].map((k) => makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: [0xe8862b, C.leaf, C.indigo, C.vermilion][k], band: 0xe8862b, sashAcross: 0xe8862b, bun: true, scale: k < 2 ? 1 : 0.8 }));
  const cows = [0xd9c8ae, 0xcdb89c, 0xe2d6c2, 0xbfae96].map((hex) => makeCow({ hex, horn: 0x8a7a66, thin: 0.72, bell: false }));
  const yama = makeDoll({ skin: 0x2f4a78, lower: C.maroon, hem: C.gold, band: C.gold, sashAcross: C.gold, beard: C.ink, stern: true, tilak: "line", scale: 1.75 });
  yama.crownSlot.add(makeCrown(1.1));
  const mace = makeMace(1.5, C.gold);
  mace.position.set(0, -0.62, 0.05);
  mace.rotation.x = Math.PI;
  yama.armL.add(mace);
  const buffalo = makeCow({ hex: 0x1d1a22, horn: 0xcfc6b4, thin: 1.1, bell: false });
  buffalo.root.scale.setScalar(1.6);
  const heap = new THREE.Group();
  for (let i = 0; i < 26; i++) { const r = Math.sqrt(i / 26) * 0.75, a = i * 2.4; heap.add(ball(0.15, metal(C.gold, 0.3), Math.cos(a) * r, 0.14 + (0.75 - r) * 0.85 * ((i * 7) % 5) / 5 + (0.75 - r) * 0.35, Math.sin(a) * r)); }
  const throne = new THREE.Group();
  const cr = makeCrown(1.5);
  cr.position.y = 0.42;
  throne.add(cyl(0.7, 0.8, 0.4, lacquer(C.vermilion), 0, 0.2, 0, 20), cr);
  const pot = new THREE.Group();
  pot.add(turned([[0, 0], [0.3, 0.02], [0.46, 0.3], [0.4, 0.62], [0.2, 0.78], [0.26, 0.9], [0, 0.9]], metal(C.gold, 0.3)), ball(0.14, lacquer(C.leaf), 0, 1.0, 0));
  const offers = [heap, throne, pot];
  offers.forEach((o, k) => { o.userData.h = makeGlow(0xffd36a, 2.6); o.userData.h.position.y = 0.6; o.add(o.userData.h); });
  const child = makeDoll({ skin: C.skin, lower: C.turmeric, scale: 0.62 });
  const man = makeDoll({ skin: C.skin, lower: C.indigo, upper: C.ivory, scale: 1.05 });
  const old = makeDoll({ skin: C.skin, lower: 0xe8862b, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", scale: 1.0 });
  const orb = makeGlow(0xfff0b8, 2.4), core = ball(0.13, new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false }));
  core.castShadow = false;
  const flash = makeGlow(0xff5a3a, 12);
  const actors = [boy, dad, dadA, ...priests, ...cows, yama, buffalo, child, man, old];
  for (const a of actors) st.scene.add(a.root);
  st.scene.add(...offers, orb, core, flash);
  const everything = [...actors.map((a) => a.root), ...offers, orb, core, flash];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const sit = (d, u = 1) => { d.squash.scale.y = 1 - 0.2 * u; };

  // The murky days that pass at Death's door: p runs 0..1 over one day and night.
  const DAY = { ...LOOKS.dusk, top: 0xc98a5a, mid: 0xffc890, bot: 0x6a3a40, ground: 0x5a4048, fog: [0xc98a66, 30, 220], stars: 0 };
  function dayLook(p) {
    const s = Math.max(0, Math.sin(p * Math.PI * 2 - 0.5)) ** 0.7, a = p * Math.PI * 2 - 0.5;
    const L = mixLook(LOOKS.under, DAY, s);
    L.sun = [0xffc27a, s > 0.03 ? 1 : 0, [Math.cos(a) * 0.85, Math.max(0.05, Math.sin(a) * 0.8), -0.55], 0.7];
    if (s <= 0.03) L.sun = [0xdfe6ff, 0.9, [-Math.cos(a) * 0.6, 0.55, -0.6], 0.3];
    return L;
  }
  const BOY = [0, 3.4]; // where he stands before the door
  const WAIT = [4.5, 3.3]; // where he sits out the three nights, at the foot of a pillar
  const F = [-0.6, -0.5], PR = [-2.5, 0.3]; // father and the priest taking the cows
  const lineUp = (t) => cows.forEach((c, k) => { c.root.visible = true; const z = -1.6 - k * 2.3 + 0.5 * Math.sin(t * 0.5); place(c, 0.9 + 0.25 * (k % 2), z, -0.5); stepLegs(c, t * 2.2 + k, 0.12); c.head.rotation.x = 0.55 + 0.08 * Math.sin(t * 1.3 + k); c.head.rotation.y = 0.2 * Math.sin(t * 0.7 + k * 2); });

  const shots = [
    // 0 the hook: a boy sits at the door of Death while three days go by
    { t: 0, z: 1, look: LOOKS.under, cam: [[10.2, 1.0, 12.4], [9.4, 1.0, 11.2]], at: [[3.6, 4.4, 0.6], [3.7, 4.2, 0.8]], fov: 38,
      act: (t) => { show(boy); reset(boy); place(boy, WAIT[0], WAIT[1], 0.56); sit(boy); pray(boy, 0.7); boy.head.rotation.x = 0.1; },
      lookAt: (t) => dayLook(0.08 + t / 1.5) },
    // 1 the father gives away his old cows
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.day, cam: [[3.9, 3.5, 9.8], [3.3, 3.2, 8.8]], at: [[-0.3, 2.3, -0.8], [-0.3, 2.2, -0.8]], fov: 36,
      act: (t) => {
        lineUp(t);
        show(dad, priests[0], priests[1], boy); reset(dad); place(dad, F[0], F[1]); face(dad, PR[0], PR[1]); arms(dad, 0.2, 0.2, 1.2 + 0.15 * Math.sin(t * 2.2), 0.2);
        priests.slice(0, 2).forEach((p, k) => { reset(p); place(p, PR[0] - k * 1.3, PR[1] + k * 1.1); face(p, F[0], F[1]); pray(p, 0.9); bow(p, 0.25 + 0.1 * Math.sin(t * 1.4 + k)); });
        reset(boy); place(boy, 1.5, 3.9); face(boy, F[0], F[1]); boy.head.rotation.y = 0.5 * Math.sin(t * 0.9);
      } },
    // 2 the boy watches
    { t: B[1][0] + 3.3, z: 0, look: LOOKS.day, cam: [[0.6, 1.45, 1.2], [0.75, 1.42, 1.7]], at: [[1.5, 1.52, 3.9], [1.5, 1.5, 3.9]], fov: 34,
      act: (t) => { show(boy); reset(boy); place(boy, 1.5, 3.9); face(boy, F[0], F[1]); boy.head.rotation.y = 0.45 * Math.sin((t - B[1][0]) * 1.6); boy.head.rotation.z = 0.12 * ramp(t, B[1][0] + 4.4, B[1][0] + 5.0); setEyes(boy, 1.15); } },
    // 3 to whom will you give me?
    { t: B[2][0] - 0.4, z: 0, look: LOOKS.day, cam: [[-3.6, 1.7, 5.4], [-3.2, 1.65, 4.8]], at: [[-0.1, 2.0, 0.0], [-0.1, 1.95, 0.0]], fov: 36,
      act: (t) => {
        lineUp(t);
        const third = t > B[2][0] + 3.3;
        const d = third ? dadA : dad; show(d, boy); reset(d); place(d, F[0], F[1]); face(d, PR[0], PR[1]); d.root.rotation.y += 0.9 * ramp(t, B[2][0] + 3.3, B[2][0] + 3.7, E.out); arms(d, 0.2, 0.2, 1.1, 0.2);
        const tug = Math.max(win(t, B[2][0] + 0.1, B[2][0] + 1.0, 0.2), win(t, B[2][0] + 1.3, B[2][0] + 2.2, 0.2), win(t, B[2][0] + 2.9, B[2][0] + 3.6, 0.2));
        reset(boy); place(boy, 0.55, 0.45, 0, 0.12 * tug); face(boy, F[0], F[1]); arms(boy, 1.9 * tug, 0, 0.3, 0); boy.head.rotation.x = -0.35;
      } },
    // 4 to Death!
    { t: B[3][0] - 0.4, z: 0, look: LOOKS.day, cam: [[1.3, 0.9, 1.9], [1.1, 0.95, 1.5]], at: [[-0.5, 2.75, -0.5], [-0.5, 2.7, -0.5]], fov: 40,
      act: (t) => {
        const hit = B[3][0] + 0.75;
        show(dadA, flash); reset(dadA); place(dadA, F[0], F[1]); face(dadA, 0.9, 1.3); arms(dadA, 0.2, 0.1, 1.15 * ramp(t, hit - 0.25, hit, E.back), 0.15); dadA.tilt.rotation.x = 0.2 * ramp(t, hit - 0.25, hit, E.back);
        flash.position.set(0.2, 2.2, 0.4); flash.material.opacity = 0.5 * win(t, hit - 0.05, hit + 0.7, 0.1);
      },
      lookAt: (t) => mixLook(LOOKS.day, LOOKS.under, 0.55 * ramp(t, B[3][0] + 0.7, B[3][0] + 1.1)) },
    // 5 so the boy went
    { t: B[3][0] + 2.05, z: 1, look: LOOKS.under, cam: [[1.6, 3.0, 36], [1.2, 2.6, 33]], at: [[0, 4.6, 0], [0, 4.4, 0]], fov: 36,
      act: (t, u) => { show(boy); reset(boy); place(boy, 0, lerp(27, 22.5, u), Math.PI); walk(boy, t * 7, 1); },
      lookAt: () => dayLook(0.36) },
    // 6 at the door
    { t: B[4][0] - 0.4, z: 1, look: LOOKS.under, cam: [[1.6, 0.8, 12.6], [1.3, 0.8, 11.4]], at: [[0, 3.2, 0], [0, 3.0, 0]], fov: 38,
      act: (t) => { show(boy); reset(boy); place(boy, BOY[0], BOY[1], Math.PI); boy.head.rotation.x = -0.4; arms(boy, 1.6 * win(t, B[4][0] + 0.2, B[4][0] + 1.6, 0.25), 0, 0.2, 0); },
      lookAt: () => dayLook(0.42) },
    // 7 three nights
    { t: B[4][0] + 2.45, z: 1, look: LOOKS.under, cam: [[-1.2, 1.2, 5.6], [-0.6, 1.15, 5.2]], at: [[4.9, 2.5, 3.2], [4.9, 2.4, 3.2]], fov: 36,
      act: (t, u) => { show(boy); reset(boy); place(boy, WAIT[0], WAIT[1], -1.25); sit(boy); pray(boy, 0.6); boy.head.rotation.x = 0.1 + 0.35 * u; setEyes(boy, 1 - 0.55 * u); },
      lookAt: (t, u) => dayLook(0.55 + u * 2.95) },
    // 8 Yama returns
    { t: B[5][0] - 0.4, z: 1, look: LOOKS.under, cam: [[-3.9, 1.5, 10.4], [-3.3, 1.6, 9.4]], at: [[1.5, 3.35, 2.8], [1.5, 3.3, 2.8]], fov: 38,
      act: (t) => {
        const k = ramp(t, B[5][0] - 0.4, B[5][0] + 1.0, E.out2);
        show(boy, yama, buffalo); reset(boy); place(boy, BOY[0], BOY[1]); face(boy, 2.7, 2.6); boy.squash.scale.y = lerp(0.8, 1, ramp(t, B[5][0] + 0.2, B[5][0] + 0.9)); boy.head.rotation.x = -0.45;
        reset(yama); place(yama, lerp(7.5, 2.7, k), lerp(4.6, 2.6, k)); face(yama, BOY[0], BOY[1]); walk(yama, t * 5, 1 - k);
        bow(yama, 0.8 * win(t, B[5][0] + 1.0, B[5][0] + 2.3, 0.35)); if (k >= 1) arms(yama, 0.1, 0.15, 2.3 * ramp(t, B[5][0] + 2.3, B[5][0] + 2.9, E.back), 0.2);
        place(buffalo, lerp(11, 6.2, k), lerp(3.2, 1.0, k), -1.2); stepLegs(buffalo, t * 5, 0.3 * (1 - k));
      },
      lookAt: () => dayLook(0.12) },
    // 9 the third boon
    { t: B[6][0] - 0.4, z: 1, look: LOOKS.under, cam: [[2.4, 1.95, 1.5], [2.1, 1.85, 1.9]], at: [[0, 1.5, 3.4], [0, 1.48, 3.4]], fov: 34,
      act: (t) => { show(boy); reset(boy); place(boy, BOY[0], BOY[1]); face(boy, 2.7, 2.6); boy.head.rotation.x = -0.3; setEyes(boy, 1.2); pray(boy, ramp(t, B[6][0] + 0.2, B[6][0] + 0.9)); },
      lookAt: () => dayLook(0.12) },
    // 10 Death does not want to answer
    { t: B[6][0] + 2.3, z: 1, look: LOOKS.under, cam: [[-1.5, 2.9, 10.8], [-1.1, 3.0, 10.2]], at: [[2.7, 3.7, 2.6], [2.7, 3.65, 2.6]], fov: 34,
      act: (t) => { show(yama); reset(yama); place(yama, 2.7, 2.6); face(yama, BOY[0], BOY[1]); yama.head.rotation.x = 0.25; yama.head.rotation.y = 0.75 * ramp(t, B[6][0] + 3.2, B[6][0] + 3.9); arms(yama, 0.1, 0.15, 0.2, 0.1); },
      lookAt: () => dayLook(0.12) },
    // 11 gold, kingdoms, a long life
    { t: B[7][0] - 0.4, z: 1, look: LOOKS.under, cam: [[0.3, 4.4, 16.4], [0.5, 3.8, 14.8]], at: [[0.55, 2.5, 3.4], [0.55, 2.4, 3.4]], fov: 36,
      act: (t) => {
        const no = B[7][0] + 4.05;
        show(boy, yama); reset(boy); place(boy, 0, 3.8); face(boy, 1.7, 1.2); boy.head.rotation.x = -0.3;
        arms(boy, 0.2, 0, 1.5 * win(t, no - 0.2, no + 1.2, 0.25), 0.2); pray(boy, ramp(t, no + 1.5, no + 2.0)); if (t < no + 1.5 && t > no - 0.2) arms(boy, 0.2, 0, 1.5 * win(t, no - 0.2, no + 1.2, 0.25), 0.2);
        reset(yama); place(yama, 1.7, 1.2); face(yama, 0, 3.8); arms(yama, 1.2 * win(t, B[7][0] + 0.2, no, 0.3), 0.5, 0.2, 0.1);
        [[-1.15, 4.9], [1.2, 5.2], [0.05, 6.2]].forEach(([x, z], k) => {
          const o = offers[k], a = ramp(t, B[7][0] + 0.55 + k * 0.95, B[7][0] + 0.9 + k * 0.95, E.back) * (1 - ramp(t, no + 0.15 + k * 0.12, no + 0.6 + k * 0.12, E.in2));
          o.visible = a > 0.01; o.position.set(x, 0, z); o.scale.setScalar(Math.max(0.01, a)); o.userData.h.material.opacity = 0.55 * a;
        });
      },
      lookAt: () => dayLook(0.14) },
    // 12 never born, never dies
    { t: B[8][0] - 0.4, z: 2, noGround: true, look: { ...LOOKS.under, stars: 1, top: 0x05061a, mid: 0x1a1440, bot: 0x0a0818 }, cam: [[0, 2.0, 13.4], [0, 2.3, 10.6]], at: [[0, 3.1, 0], [0, 3.0, 0]], fov: 36,
      act: (t) => {
        const t0 = B[8][0] + 0.3, ages = [[child, -1.3, 0.82], [man, 0, 1.45], [old, 1.3, 1.4]];
        let ox = -1.3, oy = 0.82;
        ages.forEach(([d, x, cy], k) => {
          const gone = ramp(t, t0 + 0.9 + k * 1.15, t0 + 1.5 + k * 1.15, E.in2);
          d.root.visible = gone < 0.99; reset(d); place(d, x, 0, 0, -1.2 * gone); d.root.scale.setScalar(d.scale * (1 - 0.5 * gone));
          const mv = ramp(t, t0 + 0.75 + k * 1.15, t0 + 1.35 + k * 1.15, E.io);
          const nx = k < 2 ? ages[k + 1][1] : 0, ny = k < 2 ? ages[k + 1][2] : 2.6;
          ox = lerp(ox, nx, mv); oy = lerp(oy, ny, mv) + 0.9 * Math.sin(mv * Math.PI);
        });
        const end = ramp(t, t0 + 3.9, t0 + 5.2);
        show(orb, core); orb.position.set(ox, oy, 0.75); core.position.set(ox, oy, 0.75); orb.scale.setScalar(2.2 + 3.4 * end + 0.25 * Math.sin(t * 5)); orb.material.opacity = 0.9;
      } },
    // 13 tomorrow: the boy who did not know his father's name
    { t: B[9][0] - 0.45, z: 0, look: LOOKS.dawn, cam: [[2.9, 2.5, 9.2], [2.4, 2.3, 8.0]], at: [[0, 2.85, -0.4], [0, 2.75, -0.4]], fov: 36,
      act: (t) => {
        show(child, old, ...priests); child.root.scale.setScalar(0.8); reset(child); place(child, 0, 1.6, Math.PI); pray(child, 1); child.head.rotation.x = -0.2;
        old.root.scale.setScalar(1.1); reset(old); place(old, 0, -2.0); sit(old); arms(old, 0.5 * ramp(t, B[9][0] + 1.6, B[9][0] + 2.4), 0.1, 0.2, 0);
        [[-1.9, -0.2], [1.9, -0.2], [-1.5, -1.6], [1.5, -1.6]].forEach(([x, z], k) => { const p = priests[k]; reset(p); place(p, x, z); face(p, 0, 1.6); sit(p); p.head.rotation.y = 0.2 * Math.sin(t * 1.1 + k); });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    child.root.scale.setScalar(0.62); old.root.scale.setScalar(1.0); man.root.scale.setScalar(1.05);
    s.act(t, u, lt);
    altar.tick(t);
    bowls.forEach((f, k) => f.tick(t, k * 2));
    st.apply(s, u, s.lookAt ? s.lookAt(t, u) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
