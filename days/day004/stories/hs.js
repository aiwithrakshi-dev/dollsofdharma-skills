// Day 4, Hidden stories: why the moon grows and shrinks (Mahabharata, Shalya Parva, section 35).
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, metal, glowMat, turned, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeCloud, makeMoon, place, face, arms, pray, bow, walk, setEyes, reset, idle } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day004-hs";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zS = st.zone(); // 0 the night sky: the moon and the ring of twenty-seven
  const zH = st.zone(); // 1 Daksha's court above the clouds
  const zE = st.zone(); // 2 a field on earth, at night
  const zW = st.zone(); // 3 Prabhasa: where the Sarasvati meets the sea
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the sky ----
  const RC = [0, -0.6, -40], RR = 7.6, NST = 27, ROH = 3; // ring centre, radius, stars, Rohini's place
  const ang = (k) => (-35 - (k - ROH) * (360 / NST)) * (Math.PI / 180);
  const ringPos = (k, out) => out.set(RC[0] + RR * Math.cos(ang(k)), RC[1] + RR * Math.sin(ang(k)), RC[2]);
  const stars = Array.from({ length: NST }, (_, k) => { const g = makeGlow(k === ROH ? 0xff7a5a : 0xeaf0ff, 2.1); zS.add(g); return g; });
  const moon = makeMoon(1);
  zS.add(moon.root);
  for (const [x, y, z, s] of [[-6.5, -14.5, -34, 4.2], [6.8, -15, -36, 4.6], [0.5, -16.5, -30, 4]]) { const c = makeCloud(s); c.position.set(x, y, z); zS.add(c); }

  // ---- the court: a gold dais on a floor of cloud ----
  zH.add(box(4.6, 0.7, 2.8, metal(C.gold, 0.4), 0, 0.35, -9.6), box(4.0, 4.2, 0.3, lacquer(0x2b3f9a), 0, 2.8, -10.9), box(4.4, 0.25, 0.4, metal(C.gold, 0.4), 0, 4.95, -10.9));
  for (const sx of [-1, 1]) {
    zH.add(turned([[0.5, 0], [0.54, 0.2], [0.34, 0.45], [0.3, 5.2], [0.46, 5.5], [0, 5.5]], lacquer(0xf4f1e4), 18).translateX(sx * 3.4).translateZ(-10.6));
    const orb = makeGlow(0xfff0c0, 2.2); orb.position.set(sx * 3.4, 5.9, -10.6); orb.material.opacity = 0.5; zH.add(orb);
  }
  for (const [x, y, z, s] of [[-6.5, 0.2, -6, 2.6], [6.6, 0.3, -8, 2.9], [-5.2, 0.1, -13, 3.2], [5.6, 0.2, -14, 3.4], [-7.5, 0.4, 0, 2.4], [7.6, 0.3, -1, 2.6], [0, 0.2, -17, 4]]) { const c = makeCloud(s); c.position.set(x, y, z); zH.add(c); }

  // ---- the field: plants that can wither (one shared leaf colour, so it can change) ----
  const leafM = new THREE.MeshPhysicalMaterial({ color: 0x3fa858, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const bloomM = new THREE.MeshPhysicalMaterial({ color: 0xf2b01e, roughness: 0.4, clearcoat: 0.6 });
  const GREEN = new THREE.Color(0x3fa858), BROWN = new THREE.Color(0xb09a5e), GOLDC = new THREE.Color(0xf7c948), DULL = new THREE.Color(0x8a7648);
  const plants = [[-2.6, 0.6], [-1.3, 0.2], [0, 0.7], [1.3, 0.1], [2.6, 0.6], [-2.0, -2.4], [-0.6, -2.8], [0.8, -2.4], [2.2, -2.9], [-3.2, -4.6], [3.4, -4.8]].map(([x, z], k) => {
    const g = new THREE.Group(), top = new THREE.Group();
    const mk = (r, m, px, py, pz) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); b.position.set(px, py, pz); b.castShadow = true; return b; };
    top.add(mk(0.36, leafM, 0, 0.5, 0), mk(0.27, leafM, 0.3, 0.26, 0.08), mk(0.27, leafM, -0.28, 0.3, -0.06), mk(0.13, bloomM, 0.1, 0.92, 0.12), mk(0.1, bloomM, -0.22, 0.66, 0.2));
    top.position.y = 0.55;
    g.add(cyl(0.05, 0.07, 0.6, lacquer(C.wood), 0, 0.3, 0, 6), top);
    g.position.set(x, 0, z);
    g.scale.setScalar(1.1 + 0.25 * hash(k));
    g.userData.top = top;
    zE.add(g);
    return g;
  });
  for (const [x, z, h] of [[-5.2, -9, 7], [6.4, -12, 8], [-7.5, -17, 9], [9.5, -6, 7]]) { const tr = makeTree(h, 0x1d5a3a); tr.position.set(x, 0, z); zE.add(tr); }
  const emoon = makeMoon(2.5);
  emoon.root.position.set(1.4, 4.4, -30);
  zE.add(emoon.root);

  // ---- Prabhasa: a river running away from us into the sea ----
  const river = makeRiver(7.5, 60, 0x1c3f7a, 0x7fb0e8);
  river.mesh.position.z = -10;
  const sea = makeRiver(260, 130, 0x163a72, 0x6fa6e0);
  sea.mesh.position.set(0, 0.04, -84);
  const seaNear = makeRiver(260, 130, 0x2f7fb8, 0x9fd4f0);
  zW.add(river.mesh, sea.mesh, seaNear.mesh);
  for (const [x, z, h] of [[-7, -3, 8], [7.5, -6, 9], [-9.5, -12, 10], [9, -14, 9]]) { const tr = makeTree(h, 0x1d5a3a); tr.position.set(x, 0, z); zW.add(tr); }
  const wmoon = makeMoon(3.2);
  wmoon.root.position.set(1.9, 7.2, -62);
  zW.add(wmoon.root);
  const shells = new THREE.Group();
  for (let i = 0; i < 14; i++) shells.add(ball(0.12 + 0.12 * hash(i), lacquer([0xfff6e6, 0xf7c9d8, 0xd8322a, 0x1fa3a3][i % 4]), (hash(i, 1) - 0.5) * 9, 0.08, -7.5 - hash(i, 2) * 14));
  zW.add(shells);

  // ---- the cast ----
  const SILVER = 0xe6ecff;
  const soma = makeDoll({ skin: SILVER, lower: 0xf4f7ff, upper: 0xd6e0ff, hem: 0x9fb4ff, band: 0x9fb4ff, sashAcross: 0x7f96e8, tilak: "dot", scale: 1.3 });
  soma.crownSlot.add(makeCrown(1));
  const cres = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 16, Math.PI), glowMat(0xffffff));
  cres.rotation.z = Math.PI;
  cres.position.set(0, 0.86, 0.36);
  soma.head.add(cres);
  soma.glow = makeGlow(0xdfe8ff, 4.4);
  soma.glow.position.y = 1.5;
  soma.root.add(soma.glow);
  const star = (d, hex, size = 0.8) => { d.star = makeGlow(hex, size); d.star.position.y = 2.85; d.root.add(d.star); return d; };
  const rohini = star(makeDoll({ skin: 0xf6d2a8, female: true, lower: C.vermilion, upper: 0xffd0c8, hem: C.gold, band: C.gold, tilak: "dot", scale: 1.05 }), 0xff8a6a, 1.1);
  const sisters = [[0x2b5fd0, 0xdfe8ff], [0x8a3fb0, 0xf7c9d8], [0x1fa3a3, 0xfff3c4], [0x4a6ad8, 0xfff6e6], [0x6a4ab8, 0xdfe8ff], [0x2f8a9a, 0xf7c9d8]].map(([lw, up]) => star(makeDoll({ skin: 0xf6d2a8, female: true, lower: lw, upper: up, hem: 0xdfe8ff, band: 0xdfe8ff, tilak: "dot", scale: 1.0 }), 0xdfe8ff));
  const dLook = { skin: C.skin, lower: C.turmeric, upper: 0xfff6e6, hem: C.maroon, sashAcross: C.maroon, hair: 0xf1ede4, beard: 0xf1ede4, tilak: "line", scale: 1.4 };
  const dak = makeDoll(dLook), dakS = makeDoll({ ...dLook, stern: true });
  dak.crownSlot.add(makeCrown(1)); dakS.crownSlot.add(makeCrown(1));
  const GOD = 0xf7d98c;
  const gods = [C.vermilion, C.indigo, C.leaf].map((lw) => { const d = makeDoll({ skin: GOD, lower: lw, tilak: "dot", scale: 1.1 }); d.crownSlot.add(makeCrown(0.95)); return d; });
  const agastya = makeDoll({ skin: 0xd9a070, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, beard: 0x2a1a12, bun: true, tilak: "line", scale: 0.9 });
  const flash = makeGlow(0xfff0c0, 10);
  const actors = [soma, rohini, ...sisters, dak, dakS, ...gods, agastya];
  add(...actors, flash);
  const everything = [...actors.map((a) => a.root), flash];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3();
  const at = (i, u) => lerp(B[i][0], B[i][1], u);
  const L = Math.PI / 2 - 0.55, R = -Math.PI / 2 + 0.5;
  const FRONT = [0.3, 0.62, 0.72];
  const NIGHT = { ...LOOKS.night, top: 0x0b1440, mid: 0x2a418c, bot: 0x18265a, sun: [0xf2f5ff, 0, LOOKS.night.sun[2], 0.42] }; // our own moon, not the look's
  const COURT = { ...LOOKS.heaven, sun: [0xfffbe0, 0, LOOKS.heaven.sun[2], 0.9] };
  const DARKCOURT = mixLook(COURT, NIGHT, 0.6);

  // The moon in the sky zone: centre (x, y), radius r, lit fraction p, lit side.
  const skyMoon = (x, y, r, p = 1, side = 1) => { moon.root.position.set(RC[0] + x, RC[1] + y, RC[2] + 0.5); moon.root.scale.setScalar(r); moon.setPhase(p, side); };
  // Every star of the ring at brightness f(k).
  const ring = (f, size = 2.1) => stars.forEach((s, k) => { ringPos(k, s.position); const b = f(k); s.material.opacity = b; s.scale.setScalar(size * (k === ROH ? 1.35 : 1) * (0.8 + 0.5 * b)); });
  // Soma: `health` 1 is his full self, 0 the wasted moon (thinner, smaller, his light almost out).
  function somaAt(x, z, yaw, health = 1, y = 0) {
    show(soma); reset(soma); place(soma, x, z, yaw, y);
    const s = soma.scale * lerp(0.8, 1, health);
    soma.root.scale.set(s * lerp(0.72, 1, health), s, s * lerp(0.72, 1, health));
    soma.glow.material.opacity = lerp(0.04, 0.34, health); cres.scale.setScalar(lerp(0.5, 1, health));
  }
  const girl = (d, x, z, yaw, glow = 0.55) => { show(d); reset(d); place(d, x, z, yaw); d.star.material.opacity = glow; };
  const wither = (w) => { leafM.color.copy(GREEN).lerp(BROWN, w); bloomM.color.copy(GOLDC).lerp(DULL, w); plants.forEach((g, k) => { g.rotation.z = (k % 2 ? 1 : -1) * 0.28 * w; g.userData.top.scale.set(1 - 0.22 * w, 1 - 0.42 * w, 1 - 0.22 * w); g.userData.top.rotation.z = (k % 2 ? 1 : -1) * 0.55 * w; }); };

  const shots = [
    // 0 the hook: a full moon in a ring of twenty-seven stars; one glows brighter, the moon leans to it and starts to fade
    { t: 0, z: 0, look: NIGHT, noGround: true, cam: [[0, 0, 15], [0, 0, 12]], at: [[0, 3.0, -40], [0, 2.8, -40]], fov: 36, ease: E.out2,
      act: (t) => {
        const lean = ramp(t, 1.0, 2.5), fade = ramp(t, 2.9, 4.8);
        ringPos(ROH, v1);
        skyMoon(0.6 * lean * (v1.x - RC[0]), 0.6 * lean * (v1.y - RC[1]), 3.2, 1 - 0.5 * fade, -1);
        ring((k) => (k === ROH ? 0.7 + 0.3 * lean + 0.08 * Math.sin(t * 5) : lerp(0.7, 0.28, lean) + 0.06 * Math.sin(t * 3 + k)));
      } },
    // 1 Daksha gives his twenty-seven daughters to Soma, the Moon god
    { t: B[1][0] - 0.4, z: 1, look: COURT, keyDir: FRONT, cam: [[0.4, 5.8, 11.6], [0.1, 5.0, 9.8]], at: [[0, 3.0, -5.4], [0, 3.0, -5.4]], fov: 36, ease: E.out2,
      act: (t) => {
        const give = ramp(t, B[1][0], B[1][0] + 1.4, E.out2);
        show(dak); reset(dak); place(dak, 0, -9.3, 0, 0.7); arms(dak, 1.5 * give, 0.6);
        somaAt(-1.25, -3.4, L); pray(soma, 1); bow(soma, 0.22 * win(t, B[1][0] + 1.0, B[1][0] + 2.6, 0.5));
        girl(rohini, 1.2, -3.3, R); pray(rohini, 1);
        [[2.25, -5.3], [0.75, -6.0], [-0.75, -6.0], [-2.25, -5.3], [1.55, -7.6], [-1.55, -7.6]].forEach(([x, z], k) => { const d = sisters[k]; girl(d, x, z, 0); pray(d, 1); bow(d, 0.12 + 0.1 * Math.sin(t * 1.6 + k)); });
      } },
    // 2 the twenty-seven constellations the moon passes through each month
    { t: B[2][0] - 0.4, z: 0, look: NIGHT, noGround: true, cam: [[0, 0, 13], [0, 0, 11]], at: [[0, 2.9, -40], [0, 2.8, -40]], fov: 36,
      act: (t) => {
        const u = ramp(t, B[2][0] - 0.2, B[2][1] + 0.9, E.lin), a = ang(0) - u * Math.PI * 2;
        skyMoon(RR * Math.cos(a), RR * Math.sin(a), 1.55, 1);
        ring((k) => { let d = Math.abs(((ang(k) - a) / (Math.PI * 2)) % 1); d = Math.min(d, 1 - d); return 0.45 + 0.5 * clamp(1 - d * 9); });
      } },
    // 3 but the Moon loved only Rohini, and stayed with her
    { t: B[3][0] - 0.4, z: 1, look: COURT, keyDir: FRONT, cam: [[0.3, 2.5, 10.4], [0.1, 2.5, 9.2]], at: [[-0.1, 3.5, -3], [-0.1, 3.45, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        const near = ramp(t, B[3][0] - 0.2, B[3][0] + 1.2, E.out2);
        somaAt(lerp(-1.6, -0.95, near), -3, L); arms(soma, 0.1, 0, 1.3 * near, 0.1);
        girl(rohini, 0.95, -3, R, 0.75); pray(rohini, 0.6); rohini.head.rotation.x = -0.1;
        [[-2.5, -8.2, 0.9], [2.6, -8.6, -0.9], [-1.6, -10.4, 0.6], [1.7, -10.8, -0.6]].forEach(([x, z, yw], k) => { const d = sisters[k]; girl(d, x, z, Math.PI + yw, 0.18); bow(d, 0.3); d.head.rotation.x = 0.2; });
      } },
    // 4 the other sisters complain to their father
    { t: B[4][0] - 0.4, z: 1, look: COURT, keyDir: FRONT, cam: [[0.3, 2.6, 11.6], [0.1, 2.6, 10.6]], at: [[-0.1, 3.85, -3.6], [-0.1, 3.8, -3.6]], fov: 36,
      act: (t) => {
        show(dakS); reset(dakS); place(dakS, 1.35, -3.3, R); dakS.head.rotation.x = 0.1; arms(dakS, 0.1, 0, 0.6 * ramp(t, at(4, 0.3), at(4, 0.5)), 0.2);
        [[-0.95, -3.0], [-1.95, -4.5], [-0.55, -5.4], [-1.75, -6.8]].forEach(([x, z], k) => { const d = sisters[k]; girl(d, x, z, L, 0.3); pray(d, 1); bow(d, 0.25 + 0.2 * Math.max(0, Math.sin(t * 2.4 - k * 0.7))); });
      } },
    // 5 Daksha warns the Moon twice
    { t: at(4, 0.57), z: 1, look: COURT, keyDir: FRONT, cam: [[0.2, 2.6, 11.4], [0, 2.6, 10.4]], at: [[-0.15, 3.85, -3.2], [-0.15, 3.8, -3.2]], fov: 36,
      act: (t) => {
        const j1 = win(t, at(4, 0.62), at(4, 0.8), 0.14), j2 = win(t, at(4, 0.84), B[4][1] + 0.5, 0.14);
        show(dakS); reset(dakS); place(dakS, 1.3, -3.2, R); arms(dakS, 0.1, 0, 1.2 + 0.55 * Math.max(j1, j2), 0.15); bow(dakS, 0.1 * Math.max(j1, j2));
        somaAt(-1.2, -3.2, L); soma.head.rotation.y = -0.75 * ramp(t, at(4, 0.7), at(4, 0.9)); arms(soma, 0.1, 0.1);
        girl(rohini, -2.3, -5.4, L + 0.3, 0.7);
      } },
    // 6 the third time, he cursed him: you will waste away (seen from high and far; light fills the frame)
    { t: B[5][0] - 0.4, z: 1, look: COURT, keyDir: FRONT, cam: [[0.6, 6.6, 10.8], [0.2, 5.6, 9.2]], at: [[0, 2.4, -3.6], [0, 2.4, -3.6]], fov: 36, ease: E.out2,
      act: (t) => {
        const hit = at(5, 0.5), up = ramp(t, B[5][0], hit - 0.1, E.in2), after = ramp(t, hit, hit + 0.9, E.out2);
        show(dakS); reset(dakS); place(dakS, 1.0, -5.4, R + 0.3); arms(dakS, 2.6 * up, 0.3, 2.6 * up, 0.3);
        somaAt(-0.9, -2.4, L - 0.2, 1 - 0.75 * after); bow(soma, 0.75 * after); soma.head.rotation.x = 0.2 * after;
        flash.visible = true; flash.position.set(0, 3.2, -1.5); flash.scale.setScalar(16); flash.material.opacity = 0.85 * win(t, hit - 0.25, hit + 0.6, 0.25);
      },
      lookAt: (t) => mixLook(COURT, DARKCOURT, ramp(t, at(5, 0.5), at(5, 0.5) + 1.2)) },
    // 7 the Moon began to fade, and plants on earth withered with him
    { t: B[6][0] - 0.4, z: 2, look: NIGHT, keyDir: FRONT, cam: [[0.5, 2.2, 10.4], [0.2, 2.3, 9.2]], at: [[0.2, 2.6, -6], [0.2, 2.6, -6]], fov: 36, ease: E.out2,
      act: (t) => {
        emoon.setPhase(1 - 0.9 * ramp(t, B[6][0] - 0.2, at(6, 0.5), E.io), -1);
        wither(ramp(t, at(6, 0.4), B[6][1] + 1.0));
      },
      lookAt: (t) => { const w = ramp(t, B[6][0], B[6][1] + 0.8); return { ...NIGHT, key: [0xa9bcff, lerp(2.5, 1.7, w)], hemi: [0x7c92d6, 0x1c1e34, lerp(1.0, 0.8, w)], ground: 0x2c4a3a }; } },
    // 8 the gods begged Daksha, and he softened the curse
    { t: B[7][0] - 0.4, z: 1, look: DARKCOURT, keyDir: FRONT, cam: [[0.3, 2.6, 11.6], [0.1, 2.6, 10.6]], at: [[-0.1, 3.85, -3.6], [-0.1, 3.8, -3.6]], fov: 36,
      act: (t) => {
        const soft = t > at(7, 0.58), d = soft ? dak : dakS;
        show(d); reset(d); place(d, 1.35, -3.3, R); arms(d, 0.1, 0, soft ? 1.5 * ramp(t, at(7, 0.58), at(7, 0.8), E.back) : 0.2, 0.2);
        [[-0.95, -3.0], [-2.0, -4.5], [-0.65, -5.6]].forEach(([x, z], k) => { const g = gods[k]; show(g); reset(g); place(g, x, z, L); pray(g, 1); bow(g, 0.3 + 0.25 * Math.max(0, Math.sin(t * 2.6 - k * 0.8))); });
      },
      lookAt: (t) => mixLook(DARKCOURT, COURT, ramp(t, at(7, 0.58), B[7][1] + 0.6)) },
    // 9 treat your wives alike
    { t: B[8][0] - 0.4, z: 1, look: COURT, keyDir: FRONT, cam: [[0.3, 5.0, 12.6], [0.1, 4.6, 11.2]], at: [[0, 2.9, -4.4], [0, 2.9, -4.4]], fov: 36, ease: E.out2,
      act: (t) => {
        somaAt(0, -3.2, 0, 0.45); pray(soma, 1); bow(soma, 0.2);
        [rohini, ...sisters].forEach((d, k) => { const a = -0.5 + k * (Math.PI + 1.0) / 6; girl(d, 2.45 * Math.cos(a), -4.9 - 2.0 * Math.sin(a), 0, 0.5); d.star.material.opacity = 0.5; pray(d, 0.6); });
      } },
    // 10 bathe where the river Sarasvati meets the sea
    { t: at(8, 0.23), z: 3, look: NIGHT, keyDir: FRONT, cam: [[0.7, 3.4, 9.4], [0.3, 3.0, 7.8]], at: [[0, 2.9, -6], [0, 2.9, -6]], fov: 36, ease: E.out2,
      act: (t) => {
        const go = ramp(t, at(8, 0.23), at(8, 0.4), E.out2), dip = win(t, at(8, 0.4), at(8, 0.52), 0.3), well = ramp(t, at(8, 0.48), at(8, 0.56));
        seaNear.mesh.visible = false; shells.visible = false;
        somaAt(0, lerp(1.5, -3.4, go), 0, 0.25 + 0.75 * well, lerp(0, -1.0, go) - 0.55 * dip); pray(soma, 1); walk(soma, t * 6, 1 - go);
        wmoon.setPhase(0.1 + 0.3 * well, 1);
      } },
    // 11 you will fade for half the month, and grow for the other half
    { t: at(8, 0.565), z: 0, look: NIGHT, noGround: true, cam: [[0, 0, 13], [0, 0, 11.5]], at: [[0, 3.0, -40], [0, 2.9, -40]], fov: 36,
      act: (t) => {
        const wane = ramp(t, at(8, 0.585), at(8, 0.78)), wax = ramp(t, at(8, 0.8), B[8][1] + 0.7);
        skyMoon(0, 0, 4.2, wane < 1 ? 1 - wane : wax, wane < 1 ? -1 : 1);
        ring((k) => 0.45 + 0.08 * Math.sin(t * 3 + k));
      } },
    // 12 tomorrow: the sage who drank the ocean
    { t: B[9][0] - 0.45, z: 3, look: LOOKS.dawn, cam: [[0.6, 2.2, 7.6], [0.3, 2.3, 6.4]], at: [[0.2, 2.7, -3], [0.2, 2.65, -3]], fov: 36, ease: E.out2,
      act: (t) => {
        const drink = ramp(t, B[9][0] + 1.0, B[9][0] + 4.6, E.io);
        river.mesh.visible = false; sea.mesh.visible = false; wmoon.root.visible = false;
        seaNear.mesh.position.set(0, 0.04, -71 - 46 * drink);
        show(agastya); reset(agastya); place(agastya, -0.6, -2.4, 0.5); arms(agastya, 1.75, -0.28); agastya.head.rotation.x = -0.12 * Math.sin(t * 3);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    soma.root.scale.setScalar(soma.scale); cres.scale.setScalar(1);
    river.mesh.visible = true; sea.mesh.visible = true; seaNear.mesh.visible = true; shells.visible = true; wmoon.root.visible = true;
    wither(0); emoon.setPhase(1, -1);
    s.act(t, u, lt);
    actors.forEach((a, k) => { if (a.root.visible) idle(a, t, k); });
    river.tick(t); sea.tick(t * 0.6); seaNear.tick(t * 0.6);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
