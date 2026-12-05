// Day 3, Hidden stories: The boy who was meant to die at sixteen (Markandeya; Puranic and temple tradition).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// Death is struck down by a burst of light: no blow lands on screen, and Yama ends the reel bowed, not harmed.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, turned, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeMace } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeHut, makeCloud, makeLink, makeLamp, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day003-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zF = st.zone(); // 0 the forest shrine
  const zV = st.zone(); // 1 the vision: Shiva and the choice
  const zM = st.zone(); // 2 the night sky (tomorrow)
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the forest shrine: the linga at (0, -2), sixteen lamps round it ----
  for (let i = 0; i < 12; i++) { const tr = makeTree(8 + (i % 3), [0x2c8a4c, 0x23743f, 0x358f52][i % 3]); tr.position.set((i % 2 ? 1 : -1) * (4.2 + (i % 3) * 1.0), 0, 7 - i * 2.5); zF.add(tr); }
  for (const [x, z] of [[-1.5, -17], [2.2, -19], [0.2, -24]]) { const tr = makeTree(11, 0x23743f); tr.position.set(x, 0, z); zF.add(tr); }
  const hut = makeHut(1.1);
  hut.position.set(-3.6, 0, -8.5);
  hut.rotation.y = 0.5;
  zF.add(hut);
  const L = [0, -2];
  const linga = new THREE.Group();
  linga.add(turned([[0.95, 0], [1.0, 0.14], [0.7, 0.3], [0.36, 0.42], [0.38, 1.35], [0.27, 1.62], [0, 1.7]], paint(0x3a3f4a, 0.6), 24));
  for (const y of [0.95, 1.07, 1.19]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.022, 6, 24), lacquer(0xfff6e6)); b.rotation.x = Math.PI / 2; b.position.y = y; linga.add(b); }
  linga.position.set(L[0], 0, L[1]);
  const lingaGlow = makeGlow(0xcfe6ff, 5);
  lingaGlow.position.set(L[0], 1.3, L[1]);
  zF.add(linga, lingaGlow);
  const lamps = Array.from({ length: 16 }, (_, i) => {
    const l = makeLamp(1.15), a = Math.PI / 2 - (i / 16) * Math.PI * 2;
    l.root.position.set(L[0] + Math.cos(a) * 1.95, 0, L[1] + Math.sin(a) * 1.95);
    l.root.rotation.y = -a;
    zF.add(l.root);
    return l;
  });

  // ---- the vision ----
  for (const [x, y, z, s] of [[0, -0.2, -3, 2.4], [-2.2, 0.3, -0.8, 1.5], [2.2, 0.3, -0.8, 1.5], [-6, -1.2, -8, 2.8], [6.5, -0.6, -9, 3], [0, -2.4, 3, 3.6], [-4, 2.4, -12, 3], [4.5, 3, -13, 3.2]]) { const c = makeCloud(s); c.position.set(x, y, z); zV.add(c); }

  // ---- the night sky ----
  for (const [x, y, z, s] of [[0, 0.5, -2, 1.7], [-3.5, -0.6, -5, 2.4], [3.8, -0.2, -6, 2.6], [0, -2.2, 2, 3.2]]) { const c = makeCloud(s); c.position.set(x, y, z); zM.add(c); }
  const flat = (hex) => new THREE.MeshBasicMaterial({ color: hex, fog: false, toneMapped: false });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.5, 48), flat(0xfff6dc));
  moon.position.set(0.2, 7.4, -10);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(2.56, 48), flat(0x0b1030));
  shade.position.set(6, 7.4, -9.9);
  const moonGlow = makeGlow(0xfff6dc, 9);
  moonGlow.position.set(0.2, 7.4, -10.2);
  zM.add(moon, shade, moonGlow);

  // ---- the cast ----
  const mri = makeDoll({ skin: C.skin, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x3a3035, beard: 0x3a3035, bun: true, tilak: "line", scale: 1.15 });
  const maru = makeDoll({ skin: 0xf0c8a0, female: true, lower: 0xb5552f, upper: 0xf2b01e, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.05 });
  const shiva = makeDoll({ skin: 0xbcd9f2, lower: 0xd98a2b, hem: 0x3a2416, band: 0x3a2416, hair: C.ink, bun: true, tilak: "line", scale: 1.9 });
  const snake = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20), lacquer(0x2c8a4c));
  snake.rotation.x = Math.PI / 2;
  snake.position.y = -0.43;
  const moonlet = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 14, Math.PI), lacquer(0xfff6e6));
  moonlet.position.set(0.2, 0.6, 0.12);
  moonlet.rotation.z = 0.5;
  shiva.head.add(snake, moonlet);
  const trident = new THREE.Group();
  trident.add(cyl(0.035, 0.035, 2.6, metal(C.gold), 0, 0, 0, 8), cyl(0.028, 0.028, 0.6, metal(C.gold), 0, 1.5, 0, 6), box(0.5, 0.05, 0.05, metal(C.gold), 0, 1.3, 0), cyl(0.024, 0.024, 0.42, metal(C.gold), -0.23, 1.5, 0, 6), cyl(0.024, 0.024, 0.42, metal(C.gold), 0.23, 1.5, 0, 6));
  trident.position.set(0, -0.3, 0.1);
  shiva.armR.add(trident);
  shiva.glow = makeGlow(0xcfe6ff, 5.5);
  shiva.glow.position.y = 1.6;
  shiva.root.add(shiva.glow);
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
  const GOD = 0xf7d98c;
  const godMat = lacquer(GOD);
  godMat.emissive = new THREE.Color(0x8a5a10);
  const wise = makeDoll({ skin: GOD, lower: 0xfff6e6, hem: C.gold, band: C.gold, bun: true, tilak: "line", scale: 0.66 });
  wise.glow = makeGlow(0xffe2a0, 3.6);
  wise.glow.position.y = 1.5;
  wise.root.add(wise.glow);
  const dull = makeDoll({ skin: 0xb8b0a8, lower: 0x8d8478, upper: 0xa39a90, hem: 0x6f675f, band: 0x6f675f, hair: 0xe6e2da, beard: 0xe6e2da, stern: true, scale: 1.05 });
  const bright = makeLamp(3.0), dim = makeLamp(3.0);
  const years = Array.from({ length: 16 }, () => makeGlow(0xffd76a, 0.4));
  const swaddle = new THREE.Group();
  const sb = ball(1, lacquer(0xfff6e6));
  sb.scale.set(0.17, 0.16, 0.3);
  swaddle.add(sb, ball(0.14, lacquer(0xfff6e6), 0, 0.03, 0.26));
  swaddle.glow = makeGlow(0xffe2a0, 1.1);
  swaddle.add(swaddle.glow);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 32), paint(0xd9c9a0));
  loop.rotation.x = Math.PI / 2;
  const rope = makeLink(paint(0xd9c9a0), 0.03);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 48), new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, toneMapped: false, fog: false }));
  ring.rotation.x = Math.PI / 2;
  const burst = makeGlow(0xeaf4ff, 9);
  const chandra = makeDoll({ skin: 0xf4f7ff, lower: 0xdfe6ee, upper: 0xf4f7ff, hem: 0xbfcaf0, sashAcross: 0xbfcaf0, tilak: "dot", stern: true, scale: 1.4 });
  chandra.crownSlot.add(makeCrown(1));
  chandra.glow = makeGlow(0xeaf0ff, 4.5);
  chandra.glow.position.y = 1.6;
  chandra.root.add(chandra.glow);
  const stars = Array.from({ length: 27 }, () => makeGlow(0xfff6dc, 0.5));
  const actors = [mri, maru, shiva, mark, yama, wise, dull, chandra];
  const loose = [bright, dim, ...years, swaddle, loop, rope, ring, burst, ...stars];
  add(...actors, ...loose);
  const everything = [...actors.map((a) => a.root), ...loose.map((x) => x.root || x)];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const lit = (n, t) => lamps.forEach((l, i) => l.set(typeof n === "function" ? n(i) : i < n ? 1 : 0, t, i * 1.7));
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const HUG = [-0.72, -1.75];
  function hug(t) { show(mark); reset(mark); place(mark, HUG[0], HUG[1], Math.PI / 2 - 0.35); arms(mark, 1.2, -0.3); mark.head.rotation.x = 0.15; setEyes(mark, 0.2); }
  // Shiva in the vision, a lamp in each hand: the bright one burns fast, the dim one burns long.
  function vision(t, a = 1, b = 0.35) {
    show(shiva, bright, dim); reset(shiva); place(shiva, 0, -3, 0, 0.6); arms(shiva, 1.2, 0.45); trident.visible = false; shiva.glow.material.opacity = 0.3;
    bright.root.position.set(-1.45, 2.95, -1.75); dim.root.position.set(1.2, 2.95, -1.75);
    bright.set(a * (1 + 0.1 * Math.sin(t * 9)), t, 0); dim.set(b, t * 0.3, 2);
  }
  function parents(t, z = 3.2) { show(mri, maru); reset(mri); place(mri, -0.8, z, Math.PI); pray(mri, 1); mri.head.rotation.x = -0.3; reset(maru); place(maru, 0.8, z + 0.2, Math.PI); pray(maru, 1); maru.head.rotation.x = -0.3; }
  const HIGH = { cam: [[1.6, 3.9, 7.2], [1.3, 3.7, 6.2]], at: [[0.1, 2.0, -3.0], [0.1, 1.95, -3.0]], fov: 36 };
  const T6a = at(6, 0.22), T6b = at(6, 0.5), T6c = at(6, 0.72); // the swing, the flight, the fall

  const shots = [
    // 0 the hook: two lamps in Shiva's hands, and two parents who must choose one
    { t: 0, z: 1, look: LOOKS.heaven, noGround: true, cam: [[0, 2.4, 10.6], [0, 2.6, 9.4]], at: [[0, 4.8, -3], [0, 4.75, -3]], fov: 36,
      act: (t) => {
        vision(t, 0.5 + 0.9 * win(t, at(0, 0.3), at(0, 0.66), 0.3), 0.2 + 0.3 * win(t, at(0, 0.66), B[0][1] + 0.8, 0.3)); parents(t);
        shiva.head.rotation.y = 0.25 * (ramp(t, at(0, 0.6), at(0, 0.72)) - ramp(t, at(0, 0.2), at(0, 0.32)));
      } },
    // 1 Mrikandu and his wife pray for a child
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.day, cam: [[0.7, 5.0, 10.4], [0.4, 3.6, 8.8]], at: [[0, 2.2, -2], [0, 2.1, -2]], fov: 36, ease: E.io,
      act: (t) => {
        show(mri, maru); reset(mri); place(mri, -1.5, -1.3, 1.0); pray(mri, 1); bow(mri, 0.4 * win(t, B[1][0] + 0.6, B[1][0] + 2.6, 0.5));
        reset(maru); place(maru, 1.5, -1.3, -1.0); pray(maru, 1); bow(maru, 0.4 * win(t, B[1][0] + 0.9, B[1][0] + 2.9, 0.5));
        lingaGlow.material.opacity = 0.35 * ramp(t, B[1][0] + 2.2, B[1][1] + 0.8);
      } },
    // 2 a wise son who will live only sixteen years
    { t: B[2][0] - 0.4, z: 1, look: LOOKS.heaven, noGround: true, cam: [[-1.3, 2.6, 7.8], [-1.0, 2.8, 6.9]], at: [[-0.9, 4.2, -2.0], [-0.9, 4.15, -2.0]], fov: 36,
      act: (t) => {
        vision(t, 1.3, 0.3); shiva.head.rotation.y = -0.3;
        const p = ramp(t, B[2][0] - 0.1, B[2][0] + 0.5, E.back);
        show(wise); reset(wise); wise.root.scale.setScalar(0.66 * Math.max(0.02, p)); place(wise, -1.75, -0.6, 0.25, 1.05); pray(wise, 1); wise.glow.material.opacity = 0.3;
        years.forEach((y, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.5, on = ramp(t, at(2, 0.24) + i * 0.07, at(2, 0.24) + 0.2 + i * 0.07); y.visible = true; y.position.set(-1.75 + Math.cos(a) * 0.95, 2.1 + 0.25 * Math.sin(a * 2), -0.6 + Math.sin(a) * 0.95); y.material.opacity = 0.85 * on; });
      } },
    // 3 or a foolish one who will live long
    { t: at(2, 0.53), z: 1, look: LOOKS.heaven, noGround: true, cam: [[1.3, 2.6, 7.8], [1.0, 2.8, 6.9]], at: [[0.9, 4.2, -2.0], [0.9, 4.15, -2.0]], fov: 36,
      act: (t) => {
        vision(t, 0.5, 0.45); shiva.head.rotation.y = 0.3;
        const p = ramp(t, at(2, 0.53), at(2, 0.53) + 0.5, E.back);
        show(dull); reset(dull); dull.root.scale.setScalar(1.05 * Math.max(0.02, p)); place(dull, 1.7, -0.6, -0.3, 1.05); bow(dull, 0.35); setEyes(dull, 0.35 + 0.2 * Math.sin(t * 1.2)); dull.head.rotation.z = 0.12 * Math.sin(t * 0.9);
      } },
    // 4 they chose the wise son
    { t: B[3][0] - 0.4, z: 0, look: LOOKS.day, cam: [[1.8, 2.0, 5.6], [1.5, 2.0, 4.8]], at: [[0.1, 2.3, -0.8], [0.1, 2.25, -0.8]], fov: 36,
      act: (t) => {
        show(mri, maru, swaddle); reset(maru); place(maru, -0.2, -0.6, 0.25); arms(maru, 1.15, -0.25); maru.head.rotation.x = 0.28;
        const s = 1.05, yaw = 0.25, lz = (0.62 * Math.sin(1.15) + 0.12) * s;
        swaddle.position.set(-0.2 + Math.sin(yaw) * lz, (1.38 - 0.62 * Math.cos(1.15) + 0.1) * s, -0.6 + Math.cos(yaw) * lz); swaddle.rotation.y = yaw + Math.PI / 2; swaddle.scale.setScalar(s); swaddle.glow.material.opacity = 0.4;
        reset(mri); place(mri, 1.0, -1.9, -0.35); arms(mri, 0.2, 0.1, 1.5 * ramp(t, B[3][0], B[3][0] + 0.5), 0.2); mri.head.rotation.x = 0.2;
      } },
    // 5 Markandeya grows, and a lamp is lit for every year
    { t: at(3, 0.5), z: 0, look: LOOKS.dawn, ...HIGH,
      act: (t) => {
        const u = clamp((t - at(3, 0.5)) / (B[4][0] - 0.4 - at(3, 0.5)));
        lit((i) => ramp(u, 0.04 + i * 0.058, 0.09 + i * 0.058, E.back), t);
        show(mark); reset(mark); mark.root.scale.setScalar(lerp(0.42, 0.86, E.io(u))); place(mark, 0, 0.4, Math.PI); pray(mark, 1);
      },
      lookAt: (t) => { const u = clamp((t - at(3, 0.5)) / (B[4][0] - 0.4 - at(3, 0.5))); return u < 0.5 ? mixLook(LOOKS.dawn, LOOKS.day, u * 2) : mixLook(LOOKS.day, LOOKS.dusk, u * 2 - 1); } },
    // 6 when his sixteen years ran out, Yama came
    { t: B[4][0] - 0.4, z: 0, look: LOOKS.night, ...HIGH,
      act: (t) => {
        const near = ramp(t, B[4][0] - 0.2, B[4][1] + 1.2, E.io);
        lit((i) => (i === 0 ? 1 : 1 - ramp(t, B[4][0] + 0.6 + i * 0.2, B[4][0] + 0.8 + i * 0.2)), t);
        show(mark, yama); reset(mark); place(mark, 0, 0.4, Math.PI); pray(mark, 1); mark.head.rotation.y = 0.5 * ramp(t, B[4][0] + 1.2, B[4][0] + 1.8);
        reset(yama); place(yama, 0.9, lerp(-15, -7.4, near), -0.1); walk(yama, t * 5, 0.5 * (1 - near)); yama.glow.material.opacity = 0.32;
      } },
    // 7 he wrapped his arms round the linga and held on
    { t: B[5][0] - 0.4, z: 0, look: LOOKS.night, cam: [[2.9, 1.7, 2.2], [2.5, 1.7, 1.6]], at: [[-0.35, 1.8, -1.9], [-0.35, 1.75, -1.9]], fov: 36,
      act: (t) => {
        lit((i) => (i === 0 ? 1 : 0), t);
        const run = ramp(t, B[5][0] - 0.4, B[5][0] + 0.5, E.out2);
        hug(t); place(mark, lerp(0.2, HUG[0], run), lerp(0.3, HUG[1], run), Math.PI / 2 - 0.35); arms(mark, 1.2 * run, -0.3 * run); setEyes(mark, 1 - 0.8 * ramp(t, B[5][0] + 0.5, B[5][0] + 1.0));
        show(yama); reset(yama); place(yama, 0.9, -7.2, -0.1); yama.glow.material.opacity = 0.32;
        lingaGlow.material.opacity = 0.12 + 0.08 * Math.sin(t * 3);
      } },
    // 8 the noose falls round the boy and the linga together
    { t: B[6][0] - 0.4, z: 0, look: LOOKS.night, ...HIGH,
      act: (t) => {
        lit((i) => (i === 0 ? 1 : 0), t); hug(t);
        const sw = ramp(t, T6a - 0.5, T6a, E.back), fly = ramp(t, T6a, T6b, E.out), fall = ramp(t, T6b, T6c, E.in2);
        show(yama, loop, rope); reset(yama); place(yama, 0.9, -7.0, -0.1); arms(yama, 0.1, 0, lerp(2.9 * sw, 1.5, fly), 0.1); yama.glow.material.opacity = 0.32;
        const cx = lerp(0.2, -0.33, fly), cz = lerp(-5.6, -1.9, fly), cy = lerp(3.2 + 1.6 * Math.sin(fly * Math.PI), 1.2, fall), r = lerp(0.5, 1.02, fly) * lerp(1, 0.8, fall);
        loop.position.set(cx, cy, cz); loop.scale.setScalar(r); loop.rotation.x = Math.PI / 2 + 0.5 * (1 - fall) * Math.sin(t * 7);
        rope.userData.set(v1.set(0.15, 3.1, -5.7), v2.set(cx, cy, cz - r));
        lingaGlow.material.opacity = 0.15 + 0.35 * fall;
      } },
    // 9 Shiva rises out of the linga
    { t: B[7][0] - 0.4, z: 0, look: mixLook(LOOKS.night, LOOKS.heaven, 0.45), cam: [[0.9, 1.4, 7.8], [0.7, 1.6, 6.8]], at: [[0, 4.3, -3], [0, 4.4, -3]], fov: 36,
      act: (t) => {
        lit(0, t); hug(t); show(loop); loop.position.set(-0.33, 1.2, -1.9); loop.scale.setScalar(0.82);
        const up = ramp(t, B[7][0] - 0.3, at(7, 0.36), E.back);
        show(shiva, burst); reset(shiva); shiva.root.scale.setScalar(1.9 * Math.max(0.03, up)); place(shiva, 0.15, -3.3, 0); trident.visible = true;
        arms(shiva, 0.3, 0.3, 2.3 * ramp(t, at(7, 0.3), at(7, 0.5), E.back), 0.2); shiva.glow.material.opacity = 0.4;
        burst.position.set(0, 2.2, -2.4); burst.scale.setScalar(9); burst.material.opacity = 0.55 * win(t, B[7][0] - 0.4, at(7, 0.3), 0.2);
        lingaGlow.material.opacity = 0.5;
      } },
    // 10 and Death is struck down: a wall of light, and Yama driven back
    { t: at(7, 0.55), z: 0, look: mixLook(LOOKS.night, LOOKS.heaven, 0.6), cam: [[1.7, 4.3, 8.0], [1.5, 4.1, 7.2]], at: [[0.2, 2.5, -3.6], [0.2, 2.45, -3.6]], fov: 36,
      act: (t) => {
        lit(0, t); hug(t); show(loop); loop.position.set(-0.33, 1.2, -1.9); loop.scale.setScalar(0.82);
        const t0 = at(7, 0.58), hit = ramp(t, t0, t0 + 0.5, E.out), down = ramp(t, t0 + 0.3, t0 + 1.3, E.io);
        show(shiva, ring, burst, yama); reset(shiva); place(shiva, -1.25, -3.5, 2.7); trident.visible = true; arms(shiva, 0.3, 0.3, 2.3 - 1.0 * hit, 0.2); shiva.glow.material.opacity = 0.45;
        ring.position.set(-0.6, 1.6, -3.6); ring.scale.setScalar(1 + 9 * hit); ring.material.opacity = 1 - hit;
        burst.position.set(-0.2, 2.6, -4.6); burst.scale.setScalar(6 + 5 * hit); burst.material.opacity = 0.55 * (1 - 0.7 * down);
        reset(yama); place(yama, lerp(0.9, 2.1, hit), lerp(-7.0, -10.0, hit), -0.15); yama.tilt.rotation.x = -0.5 * hit * (1 - down); pray(yama, down); bow(yama, 0.9 * down); yama.glow.material.opacity = 0.32 * (1 - down);
      } },
    // 11 he is under my protection
    { t: B[8][0] - 0.4, z: 0, look: mixLook(LOOKS.night, LOOKS.dawn, 0.5), cam: [[0.6, 2.2, 6.6], [0.4, 2.3, 5.8]], at: [[-0.1, 3.7, -2.6], [-0.1, 3.65, -2.6]], fov: 36,
      act: (t) => {
        lit(0, t);
        const look = ramp(t, B[8][0], B[8][0] + 0.8);
        hug(t); setEyes(mark, 0.2 + 0.9 * look); mark.head.rotation.x = 0.15 - 0.5 * look; arms(mark, 1.2 * (1 - look), -0.3); pray(mark, look);
        show(shiva); reset(shiva); place(shiva, 0.15, -3.3, 0); trident.visible = true; arms(shiva, 1.0 * ramp(t, B[8][0] - 0.2, B[8][0] + 0.6, E.out), 0.1, 0.25, 0.25); shiva.head.rotation.x = 0.25; shiva.glow.material.opacity = 0.35;
        show(yama); reset(yama); place(yama, 2.1, -10.0, -0.15); pray(yama, 1); bow(yama, 0.8); yama.glow.material.opacity = 0;
        lingaGlow.material.opacity = 0.3;
      } },
    // 12 sixteen for ever: every lamp burns again
    { t: at(8, 0.48), z: 0, look: LOOKS.dawn, ...HIGH,
      act: (t) => {
        const t0 = at(8, 0.5), run = ramp(t, t0 + 0.3, t0 + 1.6, E.out2);
        lit((i) => ramp(t, t0, t0 + 0.3, E.back) * (1 + 0.25 * win(t, t0 + 0.9 + i * 0.05, t0 + 1.3 + i * 0.05, 0.12)), t);
        show(mark, mri, maru); reset(mark); place(mark, 0, 0.5, 0.1); arms(mark, 2.4 * run, 0.5 * run); mark.root.position.y = 0.08 * Math.abs(Math.sin(t * 6)) * run;
        reset(mri); place(mri, lerp(-4.5, -1.2, run), lerp(2.5, 0.9, run), 1.2); walk(mri, t * 9, 1 - run); arms(mri, 1.2 * run, 0.3);
        reset(maru); place(maru, lerp(4.5, 1.2, run), lerp(2.8, 1.0, run), -1.2); walk(maru, t * 9, 1 - run); arms(maru, 1.2 * run, 0.3);
        lingaGlow.material.opacity = 0.3;
      } },
    // 13 tomorrow: why the moon grows and shrinks
    { t: B[9][0] - 0.45, z: 2, look: LOOKS.night, noGround: true, cam: [[0.7, 2.2, 9.4], [0.5, 2.6, 8.0]], at: [[0.1, 4.9, -3], [0.1, 4.8, -3]], fov: 36,
      act: (t) => {
        const t0 = B[9][0], w = ramp(t, t0 + 0.4, t0 + 5.2, E.io);
        shade.position.x = lerp(6, 1.25, w); moonGlow.material.opacity = 0.3 * (1 - 0.6 * w);
        show(chandra); reset(chandra); place(chandra, 0, -2, 0, 1.3 + 0.05 * Math.sin(t * 1.4)); chandra.head.rotation.x = -0.3; chandra.glow.material.opacity = 0.35 * (1 - 0.5 * w); arms(chandra, 0.2, 0.2, 1.6 * ramp(t, t0 + 1.5, t0 + 2.3), 0.3);
        stars.forEach((s, i) => { const a = (i / 27) * Math.PI * 2; s.visible = true; s.position.set(0.2 + Math.cos(a) * (4.2 + 0.5 * hash(i)), 7.4 + Math.sin(a) * (4.2 + 0.5 * hash(i, 1)), -9.5); s.scale.setScalar(i === 5 ? 1.1 : 0.5); s.material.opacity = (i === 5 ? 1 : 0.65) * (0.7 + 0.3 * Math.sin(t * 3 + i * 2)); });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    lit(0, t); lingaGlow.material.opacity = 0; trident.visible = true; godMat.emissiveIntensity = 1.0;
    shiva.root.scale.setScalar(1.9); mark.root.scale.setScalar(0.86); wise.root.scale.setScalar(0.66); dull.root.scale.setScalar(1.05);
    for (const d of [mark, dull]) setEyes(d, 1);
    shade.position.x = 6;
    s.act(t, u, lt);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
