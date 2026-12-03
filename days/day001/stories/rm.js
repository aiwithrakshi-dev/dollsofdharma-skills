// Day 1, Ramayana: The curse that became the first poem.
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
import { THREE, C, clamp, lerp, E, ramp, win, lacquer, paint, metal, ball, cyl, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow, makeArrow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeCrane, makeRiver, makeLotus, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day001-rm";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zR = st.zone(); // 0 the bank of the Tamasa
  const zV = st.zone(); // 1 the vision of Rama

  // ---- the river bank ----
  const river = makeRiver(15, 220, 0x2f86c0, 0xffe6bd);
  const rh = new THREE.Group();
  rh.rotation.y = Math.PI / 2;
  rh.position.z = -15.5;
  rh.add(river.mesh);
  zR.add(rh);
  for (let i = 0; i < 13; i++) {
    const tr = makeTree(7 + (i % 3) * 1.6, i % 2 ? 0x2c8a4c : 0x23743f);
    tr.position.set(-42 + i * 7 + (i % 2) * 2, 0, -27 - (i % 3) * 3);
    zR.add(tr);
  }
  for (const [x, z, h, lf] of [[-7.6, -4.6, 7.5, 0x23743f], [-9.4, -1.8, 8.5, 0x2c8a4c], [-6.6, 0.6, 7, 0x358f52], [-10.5, 2.8, 9, 0x23743f], [6.2, 2.6, 9.5, 0x2c8a4c], [9.2, -2.6, 8, 0x358f52], [10.5, 4.5, 9, 0x23743f], [-3, 9, 8, 0x2c8a4c]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zR.add(tr);
  }
  for (const [x, z, r] of [[-5.9, -4.5, 0.85], [-6.7, -3.0, 1.0], [-5.6, -1.9, 0.75], [-7.8, -2.2, 1.1], [7.6, 0.8, 0.9]]) zR.add(ball(r, lacquer(0x2c8a4c), x, r * 0.55, z));
  zR.add(cyl(1.35, 1.6, 0.36, paint(0x9a9082), 1.5, 0.18, -6.6, 16));
  for (let i = 0; i < 18; i++) zR.add(ball(0.2 + (i % 3) * 0.11, paint(0x8d8478), -10 + i * 1.25 + (i % 2) * 0.4, 0.05, -7.7 + (i % 4) * 0.2));
  for (let i = 0; i < 14; i++) { const r = cyl(0.025, 0.035, 1.1 + (i % 3) * 0.3, lacquer(0x5d8a3a), -1.4 + (i % 7) * 0.22 + (i > 6 ? 5.6 : 0), 0.6, -7.5 - (i % 2) * 0.25, 5); r.rotation.z = ((i % 5) - 2) * 0.06; zR.add(r); }
  // ---- the vision ----
  zV.add(cyl(2.2, 2.5, 0.3, lacquer(C.turmeric), 0, 0.15, 0, 28), cyl(1.6, 1.9, 0.26, lacquer(C.vermilion), 0, 0.42, 0, 28));

  // ---- the cast ----
  const sageLook = { skin: C.skin, lower: 0xe8862b, hem: 0xb5552f, band: 0xb5552f, sashAcross: 0xfff6e6, hair: 0x3a3035, beard: 0x3a3035, bun: true, tilak: "line", scale: 1.15 };
  const val = makeDoll(sageLook); // calm
  const valA = makeDoll({ ...sageLook, stern: true }); // in anger
  const pupil = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: 0xe8862b, band: 0xe8862b, sashAcross: 0xe8862b, bun: true, scale: 0.9 });
  const hunter = makeDoll({ skin: 0x8a5a3c, lower: 0x5a6e2a, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a2416, stern: true, scale: 1.05 });
  const hbow = makeBow(1.0);
  hbow.position.set(0.56, 1.42, 0.64);
  hunter.squash.add(hbow);
  const nocked = makeArrow();
  hbow.add(nocked);
  const male = makeCrane(), female = makeCrane(0xeeeae2);
  male.root.scale.setScalar(1.3);
  female.root.scale.setScalar(1.22);
  const stuck = makeArrow();
  stuck.scale.setScalar(0.62);
  stuck.position.set(0.05, 0.8, 0.02);
  stuck.rotation.set(0.3, -Math.PI / 2, 0);
  male.tilt.add(stuck);
  const arrow = makeArrow();
  const brahma = makeDoll({ skin: 0xf2b46a, lower: C.vermilion, hem: C.gold, upper: 0xfff1d6, beard: 0xf4f1ea, hair: 0xf4f1ea, tilak: "dot", scale: 1.7 });
  brahma.crownSlot.add(makeCrown(1));
  for (const yaw of [-Math.PI / 2, Math.PI / 2]) {
    const f = new THREE.Group();
    f.rotation.y = yaw;
    for (const sx of [-1, 1]) { const e = ball(1, lacquer(C.ink), sx * 0.15, 0.03, 0.385); e.scale.set(0.05, 0.066, 0.031); f.add(e); }
    const bd = ball(1, lacquer(0xf4f1ea), 0, -0.27, 0.25); bd.scale.set(0.27, 0.3, 0.2);
    f.add(bd, ball(0.042, lacquer(C.vermilion), 0, 0.17, 0.385));
    brahma.head.add(f);
  }
  const lotus = makeLotus(1.0);
  lotus.position.y = -0.12;
  brahma.root.add(lotus);
  brahma.glow = makeGlow(0xffe2a0, 5.2);
  brahma.glow.position.y = 1.5;
  brahma.root.add(brahma.glow);
  const rama = makeDoll({ skin: 0x3f78c8, lower: C.turmeric, hem: C.vermilion, band: C.vermilion, sashAcross: C.gold, tilak: "line", scale: 1.38 });
  rama.crownSlot.add(makeCrown(1.05));
  const rbow = makeBow(1.2);
  rbow.position.set(0, -0.62, 0.06);
  rama.armL.add(rbow);
  const narada = makeDoll({ skin: C.skin, lower: 0xfff6e6, hem: C.turmeric, band: C.turmeric, sashAcross: C.turmeric, bun: true, tilak: "line", scale: 1.05 });
  const veena = new THREE.Group();
  veena.add(cyl(0.035, 0.035, 1.5, lacquer(C.wood), 0, 0.3, 0, 8), ball(0.2, lacquer(C.turmeric), 0, -0.4, 0), ball(0.14, lacquer(C.turmeric), 0, 0.95, 0));
  veena.position.set(0, -0.55, 0.1);
  veena.rotation.x = 0.5;
  narada.armL.add(veena);
  const leaf = box(0.9, 0.03, 0.34, paint(0xe9d9a8), 0, 0, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, fog: false }));
  const flash = makeGlow(0xffc15a, 8);
  const beads = Array.from({ length: 32 }, () => {
    const g = new THREE.Group();
    const b = ball(0.1, metal(C.gold, 0.3));
    b.castShadow = false;
    const h = makeGlow(0xffc24a, 0.62);
    g.add(b, h);
    g.userData.h = h;
    return g;
  });
  const actors = [val, valA, pupil, hunter, male, female, brahma, rama, narada];
  for (const a of actors) st.scene.add(a.root);
  st.scene.add(arrow, leaf, ring, flash, ...beads);
  const everything = [...actors.map((a) => a.root), arrow, leaf, ring, flash, ...beads, nocked, stuck];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

  const V = [3.0, -1.0]; // where Valmiki stands
  const ROCK = [1.5, -6.6];
  const H = [-5.2, -3.5]; // the hunter, in the thicket
  const toBirds = Math.atan2(ROCK[0] - V[0], ROCK[1] - V[1]);
  const toHunter = Math.atan2(H[0] - V[0], H[1] - V[1]);
  const chest = [ROCK[0] + 0.5, 1.42, ROCK[1]];
  const DEAD = [ROCK[0] + 1.1, ROCK[1] + 2.2]; // where the male's body comes to rest, on the sand

  // The pair on their rock. Before `hit` they dance; after it the male lies on the sand.
  function birds(t, hit, mode = "stand") {
    show(male, female);
    const dead = ramp(t, hit, hit + 0.7, E.in2);
    const hop = Math.max(0, Math.sin(t * 5.2)) * 0.12 * (1 - dead);
    male.root.position.set(lerp(ROCK[0] + 0.5, DEAD[0], dead), lerp(0.36 + hop, 0.02, dead) + 0.35 * Math.sin(dead * Math.PI), lerp(ROCK[1], DEAD[1] - 1.3, dead));
    male.legs.visible = dead < 0.4;
    male.root.rotation.y = -Math.PI / 2;
    male.tilt.rotation.z = -1.5 * dead;
    male.neck.rotation.x = lerp(0.18 + 0.35 * Math.sin(t * 5.2), 0.9, dead);
    const dispM = Math.sin(t * 2.2) > 0.6 && dead === 0;
    male.setWings(dead > 0 ? lerp(0.7, 0.25, dead) : dispM ? 0.12 : 1, dispM ? 0.22 * Math.sin(t * 15) : 0);
    stuck.visible = t >= hit;
    female.tilt.rotation.set(0, 0, 0);
    female.neck.rotation.x = 0.18;
    if (mode === "circle") {
      const a = t * 2.3;
      female.root.position.set(DEAD[0] + Math.cos(a) * 0.85, 1.5 + 0.25 * Math.sin(t * 3.1), DEAD[1] + Math.sin(a) * 1.45);
      female.root.rotation.y = -a;
      female.tilt.rotation.z = -0.4;
      female.setWings(0.05, 0.55 * Math.sin(t * 15));
      female.legs.visible = false;
      return;
    }
    female.legs.visible = true;
    if (mode === "mourn") {
      female.root.position.set(DEAD[0] - 1.15, 0, DEAD[1] + 0.5);
      face(female, DEAD[0], DEAD[1]);
      female.neck.rotation.x = 1.15 + 0.12 * Math.sin(t * 2.2);
      female.setWings(0.85);
      return;
    }
    const jump = win(t, hit, hit + 1.6, 0.25);
    const hop2 = Math.max(0, Math.sin(t * 5.2 + 1.2)) * 0.12 * (1 - jump);
    female.root.position.set(ROCK[0] - 0.42 - 0.3 * jump, 0.36 + hop2 + 0.75 * jump, ROCK[1]);
    female.root.rotation.y = Math.PI / 2;
    female.neck.rotation.x = 0.18 + 0.35 * Math.sin(t * 5.2 + 0.6) * (1 - jump) - 0.3 * jump;
    const dispF = Math.sin(t * 2.2 + 1.9) > 0.6 && t < hit;
    female.setWings(jump > 0.05 ? 1 - 0.9 * jump : dispF ? 0.12 : 1, jump > 0.05 ? 0.5 * jump * Math.sin(t * 16) : dispF ? 0.22 * Math.sin(t * 15 + 1) : 0);
  }
  function fly(t, t0, t1, from) {
    if (t < t0 || t > t1) return;
    const u = (t - t0) / (t1 - t0);
    show(arrow);
    arrow.position.set(lerp(from[0], chest[0], u), lerp(from[1], chest[1], u), lerp(from[2], chest[2], u));
    arrow.lookAt(chest[0], chest[1], chest[2]);
  }
  function hunt(t, draw, out = 0) {
    show(hunter); reset(hunter); place(hunter, H[0] + out, H[1] - 0.2 * out); face(hunter, ROCK[0], ROCK[1]);
    hbow.visible = true;
    const nock = hbow.userData.setDraw(draw);
    nocked.visible = draw > 0.05;
    nocked.position.copy(nock);
    arms(hunter, 1.5, 0.05, 1.45, -0.42 - 0.2 * draw);
  }
  function sage(d, t, yaw) { show(d); reset(d); place(d, V[0], V[1], yaw); return d; }

  const hit1 = 1.2, hit2 = B[3][0] + 1.75, curse = B[5][0] + 3.8;
  const shots = [
    // 0 the hook: an arrow drops a bird beside its mate
    { t: 0, z: 0, look: LOOKS.dawn, cam: [[4.4, 1.3, 0.2], [4.0, 1.35, -0.3]], at: [[1.7, 2.75, -6.6], [1.8, 2.65, -6.6]], fov: 38,
      act: (t) => { birds(t, hit1); fly(t, 0.82, hit1, [-9, 2.4, -4.4]); } },
    // 1 the sage's hand flies up
    { t: 2.25, z: 0, look: LOOKS.dawn, cam: [[-2.3, 2.3, 3.5], [-1.7, 2.35, 3.0]], at: [[2.3, 3.05, -1.0], [2.3, 2.95, -1.0]], fov: 36, ease: E.out2,
      act: (t) => { const d = sage(valA, t, toHunter + 0.35); arms(d, 0.15, 0, 1.5 * ramp(t, 2.45, 2.8, E.back), 0.1); d.tilt.rotation.x = 0.12 * ramp(t, 2.45, 2.8); d.head.rotation.y = -0.3; } },
    // 2 walking by the river
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[-1.6, 1.9, 6.8], [-1.2, 2.0, 6.2]], at: [[3.4, 2.9, -2.6], [3.2, 2.85, -2.0]], fov: 36,
      act: (t, u) => {
        const d = sage(val, t, 0); const k = u; place(d, lerp(6.4, 3.6, k), lerp(-5.2, -0.4, k)); face(d, 0.5, 4.5); walk(d, t * 6.5, 0.9);
        show(pupil); reset(pupil); place(pupil, lerp(7.7, 4.9, k), lerp(-6.6, -1.8, k)); face(pupil, 0.5, 4.5); walk(pupil, t * 7 + 1.4, 0.9); birds(t, 99);
      } },
    // 3 a pair in love
    { t: B[2][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[4.4, 1.4, -1.0], [-0.8, 1.55, -1.4]], at: [[1.5, 2.15, -6.6], [1.5, 2.05, -6.6]], fov: 36,
      act: (t) => birds(t, 99) },
    // 4 the hunter in the thicket
    { t: B[2][1] + 0.35, z: 0, look: LOOKS.dawn, cam: [[-2.2, 1.7, -6.6], [-2.5, 1.75, -6.2]], at: [[-5.2, 2.5, -3.5], [-5.2, 2.45, -3.5]], fov: 36,
      act: (t) => hunt(t, ramp(t, B[2][1] + 0.5, B[2][1] + 1.6, E.out)) },
    // 5 the arrow
    { t: B[3][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[-3.4, 1.9, -1.2], [-3.2, 1.9, -1.6]], at: [[-5.0, 2.3, -3.6], [-4.4, 2.2, -3.9]], fov: 38,
      act: (t) => { const rel = B[3][0] + 0.95; hunt(t, t < rel ? 1 : 0); if (t >= rel) nocked.visible = false; fly(t, rel, hit2, [H[0] + 0.7, 1.55, H[1] - 0.3]); } },
    // 6 the male falls
    { t: B[3][0] + 1.45, z: 0, look: LOOKS.dawn, cam: [[4.6, 1.3, 0.4], [4.2, 1.3, 0.0]], at: [[2.2, 2.0, -5.8], [2.4, 1.5, -5.0]], fov: 38,
      act: (t) => { birds(t, hit2); fly(t, B[3][0] + 0.95, hit2, [H[0] + 0.7, 1.55, H[1] - 0.3]); } },
    // 7 she circles him
    { t: B[4][0] - 0.4, z: 0, look: LOOKS.dawn, top: true, cam: [[2.9, 8.0, -4.0], [2.9, 7.0, -4.0]], at: [2.9, 0, -4.4], fov: 36,
      act: (t) => birds(t, hit2, "circle") },
    // 8 grief turns to anger
    { t: B[5][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[1.8, 2.5, -6.0], [2.1, 2.55, -5.4]], at: [[3.0, 2.75, -1.0], [3.0, 2.72, -1.0]], fov: 34,
      act: (t) => {
        const angry = t > B[5][0] + 1.55;
        const d = sage(angry ? valA : val, t, toBirds + 0.1);
        if (!angry) { setEyes(d, 0.45); d.head.rotation.x = 0.22; d.head.rotation.y = 0.12 * Math.sin(t * 4); pray(d, 0.5); }
        else { setEyes(d, 1.1); d.tilt.rotation.z = 0.02 * Math.sin(t * 40) * (1 - ramp(t, B[5][0] + 1.55, B[5][0] + 2.3)); d.head.rotation.y = 0.3 * ramp(t, B[5][0] + 2.0, B[5][0] + 2.6); arms(d, 0.1, 0.1, 0.5 * ramp(t, B[5][0] + 2.2, B[5][0] + 3.0), 0.5 * ramp(t, B[5][0] + 2.2, B[5][0] + 3.0)); }
      } },
    // 9 the curse
    { t: B[5][0] + 3.45, z: 0, look: LOOKS.dawn, cam: [[6.0, 3.1, 1.6], [5.6, 2.9, 1.0]], at: [[-1.4, 2.3, -2.4], [-1.6, 2.2, -2.4]], fov: 38,
      act: (t) => {
        const d = sage(valA, t, toHunter); const p = ramp(t, curse - 0.25, curse + 0.1, E.back);
        arms(d, 0.15, 0, 1.5 * p, 0.05); d.tilt.rotation.x = 0.14 * p;
        hunt(t, 0, 1.6); const rc = ramp(t, curse + 0.45, curse + 0.9, E.out);
        hunter.tilt.rotation.x = -0.4 * rc; hbow.visible = rc < 0.5; arms(hunter, 2.3 * rc + 0.3, 0.5 * rc, 2.3 * rc + 0.3, 0.5 * rc);
        const w = clamp((t - curse) / 0.6);
        show(ring, flash); ring.position.set(lerp(V[0] - 0.9, H[0] + 1.6, w), 2.1, lerp(V[1] - 0.2, H[1], w)); ring.rotation.y = toHunter; ring.scale.setScalar(0.4 + 2.4 * w); ring.material.opacity = t < curse ? 0 : 0.9 * (1 - w * w);
        flash.position.set(V[0] - 0.9, 2.3, V[1] - 0.2); flash.scale.setScalar(5); flash.material.opacity = 0.4 * win(t, curse - 0.1, curse + 0.7, 0.12);
      } },
    // 10 one of a loving pair
    { t: B[5][0] + 6.2, z: 0, look: LOOKS.dawn, cam: [[5.6, 1.5, -0.4], [5.2, 1.5, -0.9]], at: [[2.2, 1.3, -4.3], [2.2, 1.2, -4.3]], fov: 36,
      act: (t) => birds(t, hit2, "mourn") },
    // 11 then he stopped
    { t: B[6][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[1.9, 2.5, -6.2], [2.2, 2.55, -5.6]], at: [[3.0, 2.75, -1.0], [3.0, 2.72, -1.0]], fov: 34,
      act: (t) => { const d = sage(val, t, toBirds + 0.1); setEyes(d, 1.15); d.head.rotation.x = 0.3 * ramp(t, B[6][0] + 0.9, B[6][0] + 1.5); d.head.rotation.z = 0.12 * ramp(t, B[6][0] + 1.2, B[6][0] + 1.8); arms(d, 0.1, 0, 1.1 * ramp(t, B[6][0] + 0.2, B[6][0] + 1.0), -0.35); } },
    // 12 the metre: four lines of eight
    { t: B[6][0] + 2.2, z: 0, look: LOOKS.dawn, cam: [[5.6, 3.2, -12.4], [5.2, 3.3, -11.6]], at: [[3.0, 3.7, -1.0], [3.0, 3.75, -1.0]], fov: 36,
      act: (t) => {
        const d = sage(val, t, Math.PI); setEyes(d, 1.15); d.head.rotation.x = -0.32; arms(d, 0.9, 0.5, 0.9, 0.5);
        const t0 = B[6][0] + 2.55;
        beads.forEach((b, k) => {
          const tk = t0 + k * 0.082 + Math.floor(k / 8) * 0.12, on = ramp(t, tk, tk + 0.12, E.out);
          b.visible = true; b.position.set(V[0] + 0.5 + 1.02 - (k % 8) * 0.29, 4.45 - Math.floor(k / 8) * 0.4 + 0.03 * Math.sin(t * 2 + k), V[1] - 2.6);
          b.scale.setScalar(0.5 + 0.6 * on + 0.5 * win(t, tk, tk + 0.3, 0.1)); b.userData.h.material.opacity = 0.1 + 0.3 * on;
        });
      },
      lookAt: (t) => mixLook(LOOKS.dawn, LOOKS.gold, 0.35 * ramp(t, B[6][0] + 2.6, B[6][0] + 5)) },
    // 13 Brahma appears
    { t: B[7][0] - 0.4, z: 0, look: mixLook(LOOKS.dawn, LOOKS.gold, 0.55), cam: [[5.2, 2.9, 4.4], [4.9, 2.8, 3.6]], at: [[2.1, 3.3, -9.5], [2.1, 3.4, -9.5]], fov: 36,
      act: (t) => {
        const d = sage(val, t, Math.atan2(1.5 - V[0], -10.5 - V[1])); pray(d, ramp(t, B[7][0] + 0.9, B[7][0] + 1.5)); bow(d, 0.6 * ramp(t, B[7][0] + 1.0, B[7][0] + 1.8));
        const a = ramp(t, B[7][0] - 0.2, B[7][0] + 0.7, E.back);
        show(brahma, flash); reset(brahma); place(brahma, 1.5, -10.5, 0.25, 1.1 + 0.12 * Math.sin(t * 1.6)); brahma.root.scale.setScalar(1.7 * Math.max(0.01, a)); arms(brahma, 0.1, 0.25, 1.35, 0.1);
        brahma.glow.material.opacity = 0.75; flash.position.set(1.5, 3.4, -10.4); flash.scale.setScalar(16); flash.material.opacity = 0.9 * win(t, B[7][0] - 0.3, B[7][0] + 0.9, 0.2);
        river.tint(0x8a7a3a, 0xfff0c0);
      } },
    // 14 tell the story of Rama
    { t: B[7][0] + 2.1, z: 1, look: { ...LOOKS.gold, sun: [0xfff1c2, 1, [-0.1, 0.37, -0.93], 1.5] }, cam: [[1.4, 1.0, 12.4], [0.8, 1.2, 10.4]], at: [[0, 2.9, 0], [0, 2.85, 0]], fov: 36, ease: E.out2,
      act: (t) => { show(rama); reset(rama); place(rama, 0, 0, -0.1, 0.55); arms(rama, 0.1, 0.55, 0.2, 0.05); rama.head.rotation.y = 0.12; } },
    // 15 tomorrow
    { t: B[8][0] - 0.45, z: 0, look: LOOKS.dawn, cam: [[2.0, 1.9, 10.4], [2.3, 1.9, 9.4]], at: [[3.4, 3.05, 0.75], [3.4, 2.95, 0.75]], fov: 36,
      act: (t) => {
        show(val, narada, leaf); reset(val); place(val, 4.4, 1.0, -0.9); val.squash.scale.y = 0.84; arms(val, 0.95, -0.2, 0.95 + 0.08 * Math.sin(t * 9), -0.2); val.head.rotation.x = 0.25 - 0.3 * ramp(t, B[8][0] + 1.0, B[8][0] + 1.5); val.head.rotation.y = -0.35 * ramp(t, B[8][0] + 1.0, B[8][0] + 1.5);
        leaf.position.set(3.85, 1.25, 1.42); leaf.rotation.y = -0.9;
        reset(narada); const k = ramp(t, B[8][0] - 0.45, B[8][0] + 1.6, E.out2); place(narada, lerp(-0.4, 2.45, k), lerp(-0.6, 0.5, k)); face(narada, 4.4, 1.0); walk(narada, t * 6.5, 1 - k); arms(narada, 0.6, 0.2, 0.9 * ramp(t, B[8][0] + 1.4, B[8][0] + 2.0), 0.1);
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    brahma.root.scale.setScalar(1.7);
    river.tint(0x2f86c0, 0xffe6bd);
    s.act(t, u, lt);
    river.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
