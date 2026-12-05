// Day 2, Hidden stories: The boy who did not know his father's name (Satyakama Jabala, Chandogya Upanishad 4.4).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// The other students are set dressing: they sit at their lesson and take no part, as the text names none.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, turned, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeFire, makeLink, makeLamp, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day002-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zM = st.zone(); // 0 his mother's hut
  const zA = st.zone(); // 1 Gautama's ashram
  const zW = st.zone(); // 2 the street of many houses
  const zF = st.zone(); // 3 the forest path
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));
  const trees = (zone, list) => list.forEach(([x, z, h, lf = 0x2c8a4c]) => { const tr = makeTree(h, lf); tr.position.set(x, 0, z); zone.add(tr); });
  const pot = (hex = 0xb5552f, s = 1) => { const p = turned([[0, 0], [0.22, 0.02], [0.36, 0.26], [0.3, 0.5], [0.16, 0.6], [0.2, 0.68], [0, 0.68]], paint(hex), 16); p.scale.setScalar(s); return p; };

  // ---- his mother's hut ----
  const hut = makeHut(1.1);
  hut.position.set(-2.9, 0, -5.2);
  hut.rotation.y = 0.45;
  zM.add(hut);
  trees(zM, [[3.8, -8, 8, 0x23743f], [-6.5, -9, 7.5], [6, -3, 7, 0x358f52], [-6, 0.5, 8], [0.5, -14, 9, 0x23743f], [-9, -15, 10], [8.5, -13, 9, 0x358f52], [5, 6, 8], [-4.5, 8, 9, 0x23743f]]);
  const p1 = pot(), p2 = pot(0x9a4a2a, 0.8);
  p1.position.set(-1.25, 0, -3.3);
  p2.position.set(-0.75, 0, -3.7);
  const doorLamp = makeLamp(1.3);
  doorLamp.root.position.set(-1.7, 0, -2.9);
  zM.add(p1, p2, doorLamp.root, cyl(0.5, 0.56, 0.22, paint(0x8d8478), 1.7, 0.11, -3.2, 16), ball(0.2, paint(0x7a7268), 1.7, 0.36, -3.2));

  // ---- the ashram ----
  zA.add(cyl(1.5, 1.7, 0.4, paint(0x9a9082), 0, 0.2, -6, 24));
  const banyan = makeTree(13, 0x23743f);
  banyan.position.set(1.6, 0, -10.5);
  const banyan2 = makeTree(11, 0x2c8a4c);
  banyan2.position.set(-3.2, 0, -12);
  zA.add(banyan, banyan2);
  for (const [x, z, s, r] of [[-5.4, -9, 1.1, 0.5], [5.8, -12.5, 1.15, -0.4]]) { const h = makeHut(s); h.position.set(x, 0, z); h.rotation.y = r; zA.add(h); }
  trees(zA, [[-7.5, -3, 8, 0x358f52], [7.2, -5, 9], [-8, 3.5, 8.5, 0x23743f], [8, 2.5, 8], [-4.2, 7, 9], [4.6, 9, 8, 0x358f52], [9, -16, 10, 0x23743f], [-9, -17, 10]]);
  const afire = makeFire(0.95);
  afire.root.position.set(-2.1, 0, -3.9);
  const afl = new THREE.PointLight(0xff9a4a, 0, 10, 1.6);
  afl.position.set(-2.0, 1.2, -3.6);
  zA.add(afire.root, afl, box(1.2, 0.3, 1.2, paint(0xb5552f), -2.1, 0.15, -3.9));

  // ---- the street of many houses ----
  const doors = [];
  for (let i = 0; i < 4; i++) {
    const sx = i % 2 ? 1 : -1, z = -1.5 - i * 3.6, g = new THREE.Group();
    g.add(box(3.2, 3.3, 3.2, paint([0xe9d2a6, 0xd9b98a, 0xe6c9a0, 0xcfae84][i]), sx * 3.0, 1.65, z), box(3.6, 0.3, 3.6, paint(0xb9853a), sx * 3.0, 3.45, z), box(0.1, 1.9, 1.0, paint(0x2a1a12), sx * 1.37, 0.95, z), box(0.5, 0.16, 1.3, paint(0x8d8478), sx * 1.2, 0.08, z));
    zW.add(g);
    doors.push([sx * 1.05, z]);
  }
  trees(zW, [[-6.5, -18, 9], [6, -20, 10, 0x23743f], [0, -24, 11, 0x358f52]]);

  // ---- the forest path ----
  trees(zF, Array.from({ length: 12 }, (_, i) => [(i % 2 ? 1 : -1) * (3.4 + (i % 3) * 1.0), 7 - i * 2.5, 8 + (i % 3), [0x2c8a4c, 0x23743f, 0x358f52][i % 3]]));
  const shrine = new THREE.Group();
  shrine.add(turned([[0.95, 0], [1.0, 0.14], [0.7, 0.3], [0.36, 0.42], [0.38, 1.35], [0.27, 1.62], [0, 1.7]], paint(0x3a3f4a, 0.6), 24));
  for (const y of [0.95, 1.07, 1.19]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.022, 6, 24), lacquer(0xfff6e6)); b.rotation.x = Math.PI / 2; b.position.y = y; shrine.add(b); }
  shrine.position.set(0, 0, -2);
  const ringLamps = Array.from({ length: 16 }, (_, i) => {
    const l = makeLamp(1.15), a = Math.PI / 2 - (i / 16) * Math.PI * 2;
    l.root.position.set(Math.cos(a) * 1.95, 0, -2 + Math.sin(a) * 1.95);
    l.root.rotation.y = -a;
    shrine.attach(l.root);
    return l;
  });
  zF.add(shrine);

  // ---- the cast ----
  const boy = makeDoll({ skin: C.skin, lower: 0xdccba6, hem: 0x8a5a36, band: 0x8a5a36, scale: 0.74 });
  const mom = makeDoll({ skin: 0xe9b98a, female: true, lower: 0x9a5a3c, upper: 0xd9a066, hem: 0x6b3a2a, band: 0x6b3a2a, tilak: "dot", scale: 1.05 });
  const headPot = pot(0xb5552f, 0.9);
  const guru = makeDoll({ skin: C.skin, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0xf1ede4, beard: 0xf1ede4, bun: true, tilak: "line", scale: 1.3 });
  const studs = [0xe8862b, C.leaf, C.indigo, C.vermilion, C.turmeric, 0x8a3fb0].map((hm) => makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: hm, band: 0xe8862b, sashAcross: 0xe8862b, bun: true, scale: 0.8 }));
  const SPIRIT = 0xdfe8ff;
  const spiritMat = lacquer(SPIRIT);
  spiritMat.emissive = new THREE.Color(0x4a5a8a);
  const fathers = [1.05, 1.18, 1.3].map((s, k) => {
    const d = makeDoll({ skin: SPIRIT, lower: SPIRIT, upper: SPIRIT, hem: 0xbfcaf0, band: 0xbfcaf0, hair: 0xbfcaf0, beard: k ? 0xbfcaf0 : undefined, bun: true, scale: s });
    d.glow = makeGlow(0xbfd4ff, 3.2);
    d.glow.position.y = 1.5;
    d.root.add(d.glow);
    return d;
  });
  const masters = [C.indigo, C.maroon, C.leaf].map((lw) => makeDoll({ skin: C.skin, lower: lw, upper: 0xf3e6c8, sashAcross: C.gold, stern: true, scale: 1.12 }));
  const wood = () => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) { const s = cyl(0.045, 0.055, 1.05 + hash(i) * 0.25, lacquer(i % 2 ? C.wood : 0x6e4426), (hash(i, 1) - 0.5) * 0.1, Math.floor(i / 3) * 0.1, ((i % 3) - 1) * 0.11, 6); s.rotation.z = Math.PI / 2; g.add(s); }
    for (const x of [-0.28, 0.28]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 5, 12), paint(0xd9c9a0)); b.rotation.y = Math.PI / 2; b.position.set(x, 0.05, 0); g.add(b); }
    return g;
  };
  const woods = [wood(), wood(), wood(), wood()];
  const swaddle = new THREE.Group();
  const sb = ball(1, lacquer(0xfff6e6));
  sb.scale.set(0.17, 0.16, 0.3);
  swaddle.add(sb, ball(0.14, lacquer(0xfff6e6), 0, 0.03, 0.26));
  swaddle.glow = makeGlow(0xffe2a0, 1.0);
  swaddle.add(swaddle.glow);
  const mark = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: C.turmeric, band: C.turmeric, sashAcross: 0xfff6e6, bun: true, tilak: "line", scale: 0.86 });
  const yama = makeDoll({ skin: 0x2f4a78, lower: C.maroon, hem: C.gold, band: C.gold, sashAcross: C.gold, beard: C.ink, stern: true, tilak: "line", scale: 1.75 });
  yama.crownSlot.add(makeCrown(1.1));
  const mace = makeMace(1.5, C.gold);
  mace.position.set(0, -0.62, 0.05);
  mace.rotation.x = Math.PI;
  yama.armL.add(mace);
  yama.glow = makeGlow(0xff3a1a, 5);
  yama.glow.position.y = 1.6;
  yama.root.add(yama.glow);
  const rope = makeLink(paint(0xd9c9a0), 0.03);
  const warm = makeGlow(0xffe2a0, 6);
  const actors = [boy, mom, guru, ...studs, ...fathers, ...masters, mark, yama];
  add(...actors, headPot, ...woods, swaddle, rope, warm);
  const everything = [...actors.map((a) => a.root), headPot, ...woods, swaddle, rope, warm];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const sit = (d, u = 1) => { d.squash.scale.y = 1 - 0.2 * u; };
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const onHead = (d, o, dy = 0.08) => { const s = d.root.scale.x; o.visible = true; o.position.set(d.root.position.x, d.root.position.y + 2.42 * s + dy, d.root.position.z); o.rotation.y = d.root.rotation.y; o.scale.setScalar(Math.max(0.75, s)); };

  const SEAT = [[-1.15, -0.8], [1.15, -0.8], [-1.25, 0.8], [1.25, 0.8], [-1.35, 2.4], [1.35, 2.4]];
  // The ashram at its lesson: the teacher on his stone, the students seated facing him.
  function ashram(t, lesson = true) {
    show(guru); reset(guru); place(guru, 0, -6, 0, 0.4);
    if (lesson) studs.forEach((d, k) => { show(d); reset(d); place(d, SEAT[k][0], SEAT[k][1], Math.PI); sit(d); pray(d, 0.5); d.head.rotation.x = 0.1 * Math.sin(t * 1.3 + k * 2); });
    afl.intensity = 2.5 + 0.6 * Math.sin(t * 17);
  }
  const BOY = [0, -3.2]; // where he stands before the teacher
  function before(t, look = -0.42) { show(boy); reset(boy); place(boy, BOY[0], BOY[1], Math.PI); pray(boy, 1); boy.head.rotation.x = look; }
  const POV = { cam: [[0, 4.5, -7.8], [0, 4.3, -7.2]], at: [[0, 1.55, -3.0], [0, 1.5, -3.0]], fov: 36 };
  const HOME = { mom: [-0.45, -2.7], boy: [0.7, -2.0] };
  function home(t, kneel = 0) {
    show(mom, boy); reset(mom); place(mom, HOME.mom[0], HOME.mom[1]); face(mom, HOME.boy[0], HOME.boy[1]); mom.squash.scale.y = 1 - 0.2 * kneel;
    reset(boy); place(boy, HOME.boy[0], HOME.boy[1]); face(boy, HOME.mom[0], HOME.mom[1]); boy.head.rotation.x = -0.32 * (1 - 0.5 * kneel);
  }
  const at = (i, u) => lerp(B[i][0], B[i][1], u);

  const shots = [
    // 0 the hook, as the teacher sees it: a small boy, hands folded, looking straight up
    { t: 0, z: 1, look: LOOKS.dawn, ...POV,
      act: (t) => { ashram(t); guru.root.visible = false; before(t); setEyes(boy, 1.15); boy.root.position.y = 0.012 * Math.sin(t * 2.2); } },
    // 1 and he was accepted for it
    { t: at(0, 0.62), z: 1, look: LOOKS.dawn, cam: [[1.1, 1.1, 2.0], [0.9, 1.2, 1.2]], at: [[0, 3.25, -6], [0, 3.2, -6]], fov: 38, ease: E.out2,
      act: (t) => { ashram(t, false); before(t); const g = ramp(t, at(0, 0.66), at(0, 0.8), E.back); arms(guru, 0.15, 0.1, 1.25 * g, 0.5 * g); guru.head.rotation.x = 0.22; } },
    // 2 a boy who wanted to study: he watches the students go by with their firewood
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.day, cam: [[-1.2, 2.2, 5.6], [-1.0, 2.2, 4.8]], at: [[0.2, 2.15, -5], [0.2, 2.1, -5]], fov: 36,
      act: (t) => {
        const u = (t - B[1][0] + 0.4) / 4.7;
        studs.slice(0, 3).forEach((d, k) => { show(d); reset(d); place(d, lerp(4.2, -3.6, u) + k * 1.25, -6.2 - 0.3 * k, -Math.PI / 2 + 0.25); walk(d, t * 8 + k * 2, 0.9); arms(d, 2.75, 0.1, d.armR.rotation.x * -1, 0); onHead(d, woods[k]); });
        show(boy); reset(boy); place(boy, 0.8, -2.6, Math.PI + 0.5 - 1.1 * u); boy.head.rotation.x = -0.1;
        const step = ramp(t, B[1][0] + 2.2, B[1][0] + 3.2);
        boy.root.position.z -= 0.7 * step; arms(boy, 0.9 * step, 0.1);
      } },
    // 3 to be accepted you name your family line: behind another boy, his fathers stand
    { t: B[2][0] - 0.4, z: 1, look: LOOKS.dawn, cam: [[0, 5.4, -9.0], [0, 5.2, -8.4]], at: [[0, 2.0, -2.0], [0, 1.95, -2.0]], fov: 36,
      act: (t) => {
        ashram(t, false); guru.root.visible = false;
        const d = studs[0]; show(d); reset(d); place(d, 0, -3.3, Math.PI); pray(d, 1); d.head.rotation.x = -0.4;
        fathers.forEach((f, k) => {
          const p = ramp(t, B[2][0] + 0.9 + k * 0.5, B[2][0] + 1.3 + k * 0.5, E.back);
          f.root.visible = p > 0.02; reset(f); f.root.scale.setScalar(f.scale * Math.max(0.02, p)); place(f, [-0.6, 0.6, 0][k], -1.5 + k * 1.7, Math.PI); arms(f, 0.9, 0); f.glow.material.opacity = 0.22;
        });
      } },
    // 4 so he asked his mother
    { t: at(2, 0.6), z: 0, look: LOOKS.dusk, cam: [[3.3, 2.1, 3.8], [2.9, 2.1, 3.2]], at: [[0.1, 2.35, -2.4], [0.1, 2.3, -2.4]], fov: 36,
      act: (t) => {
        home(t); doorLamp.set(1, t);
        const k = ramp(t, at(2, 0.66), at(2, 0.82));
        arms(boy, 1.5 * k, 0.1, 0, 0); mom.head.rotation.x = 0.3 * ramp(t, at(2, 0.8), at(2, 1));
        arms(mom, 0.9 * (1 - ramp(t, at(2, 0.85), B[2][1] + 0.4)), -0.2);
      } },
    // 5 I do not know, my child
    { t: B[3][0] - 0.4, z: 0, look: LOOKS.dusk, cam: [[2.3, 1.8, 1.6], [2.0, 1.8, 1.2]], at: [[-0.2, 2.15, -2.6], [-0.2, 2.1, -2.6]], fov: 36,
      act: (t) => {
        const kn = ramp(t, B[3][0] - 0.3, B[3][0] + 0.4);
        home(t, kn); doorLamp.set(1, t);
        arms(mom, 1.05 * kn, 0.05); mom.head.rotation.y = 0.2 * Math.sin((t - B[3][0]) * 4.2) * win(t, B[3][0] + 0.3, B[3][0] + 1.9, 0.3);
        mom.head.rotation.x = 0.12; setEyes(mom, 1 - 0.5 * win(t, B[3][0] + 0.4, B[3][0] + 1.8, 0.3));
      } },
    // 6 I served in many houses when I was young
    { t: at(3, 0.36), z: 2, look: mixLook(LOOKS.dusk, LOOKS.gold, 0.6), keyDir: [0.4, 0.6, 0.7], cam: [[0, 2.5, 6.4], [0, 2.4, 5.2]], at: [[0, 2.7, -6], [0, 2.65, -6]], fov: 36,
      act: (t) => {
        const u = clamp((t - at(3, 0.36)) / (at(3, 0.8) - at(3, 0.36)));
        show(mom); reset(mom); place(mom, 0.25 * Math.sin(u * 9), lerp(-11.5, -1.2, u)); walk(mom, t * 9, 0.8); arms(mom, 2.7, 0.15, mom.armR.rotation.x * -1, 0); onHead(mom, headPot, -0.05);
        masters.forEach((m, k) => { show(m); reset(m); place(m, doors[k + 1][0], doors[k + 1][1], doors[k + 1][0] > 0 ? -Math.PI / 2 + 0.5 : Math.PI / 2 - 0.5); const near = win(mom.root.position.z, doors[k + 1][1] - 2.2, doors[k + 1][1] + 1.6, 0.8); arms(m, 0.1, 0, 1.45 * near, 0.1); });
      } },
    // 7 and then I had you
    { t: at(3, 0.8), z: 0, look: LOOKS.night, cam: [[1.9, 1.9, 2.4], [1.6, 1.9, 1.8]], at: [[-0.35, 2.2, -2.7], [-0.35, 2.15, -2.7]], fov: 36,
      act: (t) => {
        doorLamp.set(1, t); show(mom, swaddle, warm); reset(mom); place(mom, -0.45, -2.7, 0.35); arms(mom, 1.15, -0.25); mom.head.rotation.x = 0.3;
        const s = 1.05, yaw = 0.35, lz = (0.62 * Math.sin(1.15) + 0.12) * s;
        swaddle.position.set(-0.45 + Math.sin(yaw) * lz, (1.38 - 0.62 * Math.cos(1.15) + 0.1) * s, -2.7 + Math.cos(yaw) * lz); swaddle.rotation.y = yaw + Math.PI / 2; swaddle.scale.setScalar(s);
        swaddle.glow.material.opacity = 0.35 + 0.08 * Math.sin(t * 3);
        warm.position.set(-0.3, 1.6, -2.2); warm.scale.setScalar(4.5); warm.material.opacity = 0.16;
      } },
    // 8 my name is Jabala; you are Satyakama; say that
    { t: B[4][0] - 0.4, z: 0, look: mixLook(LOOKS.dusk, LOOKS.night, 0.55), cam: [[3.0, 2.1, 3.6], [2.4, 2.1, 2.6]], at: [[0.1, 2.3, -2.4], [0.1, 2.25, -2.4]], fov: 36,
      act: (t) => {
        home(t, 1 - ramp(t, at(4, 0.72), at(4, 0.9))); doorLamp.set(1, t);
        const me = win(t, B[4][0] - 0.1, at(4, 0.36), 0.3), you = win(t, at(4, 0.36), at(4, 0.74), 0.3), go = ramp(t, at(4, 0.76), at(4, 0.96));
        arms(mom, 1.0 * me + 1.5 * you + 1.3 * go, -0.35 * me + 0.05, 0.2, 0);
        boy.head.rotation.x = -0.16 + 0.22 * win(t, at(4, 0.5), at(4, 0.72), 0.2);
        boy.root.rotation.y = lerp(boy.root.rotation.y, 0.9, go); pray(boy, go);
      } },
    // 9 he walked to the teacher Gautama
    { t: B[5][0] - 0.4, z: 3, look: LOOKS.dawn, cam: [[0.7, 4.4, 9.5], [0.5, 3.8, 8.0]], at: [[0, 1.3, -6], [0, 1.6, -6]], fov: 36,
      act: (t, u) => { shrine.visible = false; show(boy); reset(boy); place(boy, 0.15 * Math.sin(u * 5), lerp(1.5, -5, u), Math.PI); walk(boy, t * 9.5, 1); } },
    // 10 and repeated her words exactly
    { t: at(5, 0.5), z: 1, look: LOOKS.dawn, cam: [[3.7, 2.3, 1.8], [3.3, 2.3, 1.2]], at: [[0.1, 2.35, -4.6], [0.1, 2.3, -4.6]], fov: 36,
      act: (t) => {
        ashram(t, false); show(boy); reset(boy); place(boy, 0.45, -3.5); face(boy, 0, -6); pray(boy, 1); boy.head.rotation.x = -0.4 + 0.05 * Math.sin((t - B[5][0]) * 7);
        face(guru, 0.45, -3.5); guru.head.rotation.x = 0.25; guru.head.rotation.z = 0.08 * ramp(t, at(5, 0.6), at(5, 0.9));
      } },
    // 11 he could have invented a father; he did not
    { t: B[6][0] - 0.4, z: 1, look: LOOKS.dawn, ...POV,
      act: (t) => {
        ashram(t); guru.root.visible = false; before(t); setEyes(boy, 1.1);
        const f = fathers[2], p = ramp(t, B[6][0] - 0.2, B[6][0] + 0.5, E.back) * (1 - ramp(t, at(6, 0.62), at(6, 0.86), E.in2));
        f.root.visible = p > 0.02; reset(f); f.root.scale.setScalar(1.2 * Math.max(0.02, p)); place(f, 0, -1.2, Math.PI); arms(f, 0.9, 0); f.glow.material.opacity = 0.3 * p;
        boy.head.rotation.y = 0.28 * Math.sin((t - at(6, 0.62)) * 9) * win(t, at(6, 0.6), at(6, 0.95), 0.12);
      } },
    // 12 Gautama
    { t: B[7][0] - 0.4, z: 1, look: LOOKS.dawn, cam: [[1.7, 2.3, 0.8], [1.5, 2.4, 0.0]], at: [[0, 3.35, -6], [0, 3.3, -6]], fov: 36,
      act: (t) => {
        ashram(t, false);
        guru.head.rotation.x = 0.22 + 0.14 * win(t, B[7][0] + 0.9, B[7][0] + 1.9, 0.3); setEyes(guru, 1 - 0.7 * win(t, B[7][0] + 0.2, B[7][0] + 1.0, 0.25));
        const g = ramp(t, at(7, 0.3), at(7, 0.42), E.back); arms(guru, 0.15, 0.1, 1.5 * g, 0.55 * g);
      } },
    // 13 you have not left the truth: he comes down from his stone
    { t: at(7, 0.58), z: 1, look: LOOKS.dawn, cam: [[3.5, 2.6, 3.4], [3.1, 2.5, 2.6]], at: [[0.1, 2.4, -4.0], [0.1, 2.35, -4.0]], fov: 36,
      act: (t) => {
        const dn = ramp(t, at(7, 0.58), at(7, 0.8), E.io), bl = ramp(t, at(7, 0.82), at(7, 0.98), E.out);
        ashram(t); studs.forEach((d, k) => { d.squash.scale.y = 1; pray(d, 1); if (k % 2) d.root.visible = false; });
        place(guru, 0.1, lerp(-6, -4.4, dn), 0.12, 0.4 * (1 - dn)); arms(guru, 0.15, 0.1, 1.5 * bl, 0.12); guru.head.rotation.x = 0.3;
        show(boy, warm); reset(boy); place(boy, 0.35, -3.2, Math.PI - 0.15); pray(boy, 1); bow(boy, 0.6 * bl); boy.head.rotation.x = -0.3 * (1 - bl);
        warm.position.set(0.2, 2.2, -3.6); warm.scale.setScalar(6); warm.material.opacity = 0.28 * bl;
      },
      lookAt: (t) => mixLook(LOOKS.dawn, LOOKS.gold, 0.5 * ramp(t, at(7, 0.8), B[7][1] + 0.6)) },
    // 14 bring the firewood
    { t: B[8][0] - 0.4, z: 3, look: LOOKS.day, cam: [[0.5, 1.5, 3.4], [0.5, 1.5, 2.6]], at: [[0, 2.15, -5], [0, 2.1, -4]], fov: 36,
      act: (t, u) => { shrine.visible = false; show(boy); reset(boy); place(boy, 0.12 * Math.sin(u * 6), lerp(-7.5, -3.6, u)); walk(boy, t * 10, 1); arms(boy, 2.75, 0.1, boy.armR.rotation.x * -1, 0); onHead(boy, woods[3]); } },
    // 15 I will teach you
    { t: at(8, 0.55), z: 1, look: mixLook(LOOKS.day, LOOKS.gold, 0.4), cam: [[1.2, 2.7, 3.8], [1.0, 2.6, 3.0]], at: [[-1.45, 2.0, -4.4], [-1.45, 1.95, -4.4]], fov: 36,
      act: (t) => {
        ashram(t, false); afl.intensity = 1.1 + 0.3 * Math.sin(t * 17);
        place(guru, -2.2, -5.7, 0.18); sit(guru); arms(guru, 0.15, 0.1, 1.6 + 0.12 * Math.sin(t * 4), 0.15);
        show(boy); reset(boy); place(boy, -0.75, -3.1); face(boy, -2.2, -5.7); sit(boy); pray(boy, 0.9); boy.head.rotation.x = -0.3;
        woods[3].visible = true; woods[3].position.set(-1.2, 0.08, -4.3); woods[3].rotation.y = 0.5; woods[3].scale.setScalar(1);
      } },
    // 16 tomorrow: sixteen lamps, and the one who comes when they are out
    { t: B[9][0] - 0.45, z: 3, look: LOOKS.night, cam: [[1.6, 3.9, 7.2], [1.2, 3.6, 6.0]], at: [[0.1, 2.0, -3.0], [0.1, 1.95, -3.0]], fov: 36,
      act: (t) => {
        const t0 = B[9][0];
        ringLamps.forEach((l, i) => l.set(i === 0 ? 1 : 1 - ramp(t, t0 + 0.5 + i * 0.24, t0 + 0.7 + i * 0.24), t, i * 1.7));
        show(mark, yama, rope); reset(mark); place(mark, -0.72, -1.75, Math.PI / 2 - 0.35); arms(mark, 1.2, -0.3); mark.head.rotation.x = 0.15; setEyes(mark, 0.2);
        const near = ramp(t, t0 + 0.6, t0 + 4.4, E.io);
        reset(yama); place(yama, 0.9, lerp(-12, -7.2, near), -0.1); arms(yama, 0.1, 0, 1.5 * ramp(t, t0 + 1.6, t0 + 2.4), 0.1); yama.glow.material.opacity = 0.3;
        const r = ramp(t, t0 + 2.2, t0 + 4.2, E.out2) * 0.55, hz = yama.root.position.z + 1.3;
        rope.userData.set(v1.set(0.05, 2.4, hz), v2.set(lerp(0.05, -0.5, r), lerp(2.4, 1.7, r), lerp(hz, -1.9, r)));
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    shrine.visible = true; afl.intensity = 0; doorLamp.set(0, t);
    for (const d of [boy, mom, guru, mark]) setEyes(d, 1);
    for (const f of fathers) f.root.scale.setScalar(f.scale);
    for (const l of ringLamps) l.set(0, t);
    s.act(t, u, lt);
    afire.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
