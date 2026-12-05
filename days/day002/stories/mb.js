// Day 2, Mahabharata: Ganga drowns her seven sons.
// Every frame is a pure function of time. Shot times hang off the narration beats in beats.js.
// No child is shown in the water: each son is a swaddled bundle that becomes a light in her hands and climbs.
import { THREE, C, clamp, lerp, E, ramp, win, hash, lacquer, paint, ball, box } from "./kit.js";
import { makeDoll, makeCrown, makeBow } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeGlow, makeTree, makeRiver, makeFire, makeCloud, makePalace, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";

export const DURATION = 60;
export const READY = "day002-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zR = st.zone(); // 0 the riverbank
  const zP = st.zone(); // 1 the palace
  const zS = st.zone(); // 2 the sky
  const add = (...o) => o.forEach((x) => st.scene.add(x.root || x));

  // ---- the riverbank: the river runs left to right, its near edge at z = -8 ----
  const river = makeRiver(15, 220);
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
  for (const [x, z, h, lf] of [[-7.5, 1.5, 8, 0x2c8a4c], [7, -1, 7, 0x23743f], [-9, -5, 6.5, 0x358f52], [9.5, 4, 8.5, 0x2c8a4c], [-4.8, 5, 8, 0x23743f], [5.2, 8, 9, 0x358f52], [-6.5, 12, 9.5, 0x2c8a4c], [6.8, 14, 8, 0x23743f], [-2.2, 19, 11, 0x358f52], [2.8, 22, 10, 0x2c8a4c]]) {
    const tr = makeTree(h, lf);
    tr.position.set(x, 0, z);
    zR.add(tr);
  }
  for (let i = 0; i < 16; i++) zR.add(ball(0.22 + (i % 3) * 0.12, paint(0x8d8478), -9 + i * 1.25 + (i % 2) * 0.4, 0.05, -7.6 + (i % 4) * 0.22));

  // ---- the palace ----
  zP.add(makePalace());
  const altar = new THREE.Group();
  const vfire = makeFire(0.8);
  vfire.root.position.set(0, 0.4, -2.0);
  altar.add(vfire.root, box(1.3, 0.4, 1.3, paint(0xb5552f), 0, 0.2, -2.0));
  const vlight = new THREE.PointLight(0xff9a4a, 0, 12, 1.6);
  vlight.position.set(0, 1.5, -1.6);
  zP.add(altar, vlight);

  // ---- the sky: seven clouds with a god each, and one cloud left empty ----
  const STAND = [[0, 0, 2.5], [-1.25, 0.5, 1.0], [1.25, 0.5, 1.0], [-2.1, 1.15, -0.6], [2.1, 1.15, -0.6], [-1.15, 2.2, -2.4], [1.15, 2.2, -2.4]];
  for (const [x, y, z, s] of [...STAND.map(([x, y, z], k) => [x, y - 0.75, z, k ? 1.22 : 1.5]), [0, 0.8, -0.9, 1.2], [-6, -1.2, -6, 2.6], [6.5, -0.6, -8, 3], [0, -2.2, -3, 3.4], [-4, -2.4, 3, 2.6], [4.5, -2.6, 2, 2.8], [0, 3.2, -14, 4]]) {
    const c = makeCloud(s);
    c.position.set(x, y, z);
    zS.add(c);
  }

  // ---- the cast ----
  const kingLook = { skin: C.skin, lower: C.maroon, upper: C.turmeric, sashAcross: C.ivory, scale: 1.15 };
  const king = makeDoll(kingLook), kingS = makeDoll({ ...kingLook, stern: true });
  king.crownSlot.add(makeCrown(1));
  kingS.crownSlot.add(makeCrown(1));
  const ganga = makeDoll({ skin: 0xfbe6cf, female: true, lower: 0x4fb8e8, upper: 0xeaf7ff, hem: 0xffffff, band: 0xffffff, tilak: "dot", scale: 1.15 });
  ganga.glow = makeGlow(0xbfe6ff, 4.2);
  ganga.glow.position.y = 1.5;
  ganga.root.add(ganga.glow);
  function makeBundle(glowHex) {
    const g = new THREE.Group(), cloth = lacquer(0xfff6e6);
    const body = ball(1, cloth);
    body.scale.set(0.17, 0.16, 0.3);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.028, 6, 16), lacquer(C.vermilion));
    band.position.z = -0.04;
    const glow = makeGlow(glowHex, 0.95);
    g.add(body, ball(0.14, cloth, 0, 0.03, 0.26), band, glow);
    return { root: g, glow };
  }
  const bundle = makeBundle(0xfff3c4), eighth = makeBundle(0xffb347);
  const souls = Array.from({ length: 7 }, () => makeGlow(0xfff3c4, 1.9));
  const GOD = 0xf7d98c;
  const godMat = lacquer(GOD);
  godMat.emissive = new THREE.Color(0x8a5a10);
  const vas = [C.vermilion, C.indigo, C.leaf, 0x8a3fb0, 0x1fa3a3, 0xd86a9a, C.turmeric].map((lw, k) => {
    const d = makeDoll({ skin: GOD, lower: lw, tilak: "dot", scale: k === 0 ? 1.12 : 1 });
    d.crownSlot.add(makeCrown(k === 0 ? 1.1 : 0.95));
    d.glow = makeGlow(0xffd98a, 3.3);
    d.glow.position.y = 1.5;
    d.root.add(d.glow);
    return d;
  });
  const prince = makeDoll({ skin: C.skin, lower: C.indigo, upper: 0xdfe6ee, hem: C.gold, sashAcross: C.gold, tilak: "line", scale: 1.3 });
  prince.crownSlot.add(makeCrown(1.05));
  const bw = makeBow(1.2);
  bw.position.set(0, -0.62, 0.06);
  prince.armL.add(bw);
  const petals = Array.from({ length: 16 }, (_, k) => makeGlow(k % 2 ? 0xffc2d4 : 0xfff0b0, 0.42));
  const gone = makeGlow(0xbfe6ff, 3.2);
  const actors = [king, kingS, ganga, bundle, eighth, ...vas, prince];
  add(...actors, ...souls, ...petals, gone);
  const everything = [...actors.map((a) => a.root), ...souls, ...petals, gone];
  const show = (...a) => a.forEach((x) => ((x.root || x).visible = true));

  const W = { day: [0x2f7fb8, 0x9fd4f0], dusk: [0x5b3f78, 0xffb98a], night: [0x101c44, 0x3a5aa8], dawn: [0x2f7fb8, 0xffe2b8], gold: [0xb07a2a, 0xfff0b8] };
  // Put a bundle in a doll's arms; `a` is the forward angle of her arms.
  function hold(d, b, a, k = 1) {
    const s = d.root.scale.x, yaw = d.root.rotation.y;
    const ly = (1.38 - 0.62 * Math.cos(a) + 0.1) * s, lz = (0.62 * Math.sin(a) + 0.12) * s;
    b.root.position.set(d.root.position.x + Math.sin(yaw) * lz, d.root.position.y + ly, d.root.position.z + Math.cos(yaw) * lz);
    b.root.rotation.y = yaw + Math.PI / 2;
    b.root.scale.setScalar(s * k);
    b.root.visible = k > 0.03;
  }
  // The bundle rests in her arms until `tr`. Then it is a light, and the light climbs out of sight.
  function release(d, b, soul, a, t, tr, size = 1.9, rise = 2.6) {
    hold(d, b, a, 1 - ramp(t, tr, tr + 0.45));
    b.glow.material.opacity = 0.2 + 0.5 * ramp(t, tr - 1.2, tr);
    if (t < tr - 0.1) return;
    const u = clamp((t - tr) / rise);
    soul.visible = true;
    soul.position.copy(b.root.position);
    soul.position.y += 0.15 + E.in2(u) * 26 + 1.5 * u;
    soul.material.opacity = 0.9 * ramp(t, tr - 0.1, tr + 0.35);
    soul.scale.setScalar(size * (1 + 0.12 * Math.sin(t * 6)));
  }
  // Ganga at the water's edge, facing the river.
  function atEdge(a = 1.15) { show(ganga); reset(ganga); place(ganga, 0, -8.5, Math.PI); arms(ganga, a, -0.25); ganga.glow.material.opacity = 0.14; }

  const T3 = B[3][0] + 2.0; // she reaches the water
  const shots = [
    // 0 the hook: she lowers a swaddled bundle over the river; the king behind her cannot speak
    { t: 0, z: 0, look: LOOKS.dusk, cam: [[-0.9, 1.6, -15.8], [-0.7, 1.7, -14.9]], at: [[0.45, 2.75, -8.0], [0.45, 2.7, -8.0]], fov: 38,
      act: (t) => {
        river.tint(...W.dusk);
        const a = lerp(1.3, 0.85, ramp(t, 0.5, 3.0));
        atEdge(a); ganga.head.rotation.x = 0.22;
        release(ganga, bundle, souls[0], a, t, 3.25, 1.0);
        show(kingS); reset(kingS); place(kingS, 1.3, -5.2, Math.PI - 0.1);
        arms(kingS, 0, 0, 1.25 * win(t, 0.9, 2.9, 0.5), 0.1);
        kingS.head.rotation.x = 0.38 * ramp(t, 3.3, 4.3);
        setEyes(kingS, 1.15 - 1.0 * ramp(t, 3.5, 4.3));
      } },
    // 1 how it began: a king walking the bank sees a woman at the water
    { t: B[1][0] - 0.4, z: 0, look: LOOKS.day, cam: [[-2.8, 3.1, 6.8], [-2.2, 2.9, 5.4]], at: [[0.2, 2.95, -6.6], [0.2, 2.85, -6.6]], fov: 36,
      act: (t) => {
        show(ganga, king); reset(ganga); place(ganga, -0.9, -8.3, Math.PI * 0.85); ganga.glow.material.opacity = 0.14;
        const u = ramp(t, B[1][0] - 0.4, B[1][0] + 1.7, E.out2);
        reset(king); place(king, lerp(3.9, 1.0, u), lerp(-2.6, -4.6, u)); face(king, -0.9, -8.3);
        walk(king, t * 8.5, 1 - u);
      } },
    // 2 she turns
    { t: B[1][0] + 1.85, z: 0, look: LOOKS.day, cam: [[4.2, 2.1, -1.6], [3.8, 2.15, -2.4]], at: [[-0.8, 2.95, -8.3], [-0.8, 2.9, -8.3]], fov: 34,
      act: (t) => {
        const u = ramp(t, B[1][0] + 1.95, B[1][0] + 2.9, E.io);
        show(ganga); reset(ganga); place(ganga, -0.9, -8.3, lerp(Math.PI * 0.85, 0.66, u));
        ganga.head.rotation.z = 0.12 * u; ganga.glow.material.opacity = 0.14 + 0.16 * u;
        arms(ganga, 0.25 * u, 0.1 * u);
      } },
    // 3 one condition
    { t: B[2][0] - 0.4, z: 0, look: LOOKS.day, cam: [[0.5, 2.3, 3.6], [0.2, 2.3, 2.9]], at: [[0, 2.9, -6.5], [0, 2.85, -6.5]], fov: 36,
      act: (t) => {
        show(ganga, king); reset(ganga); place(ganga, -0.88, -6.5, Math.PI / 2 - 0.55); ganga.glow.material.opacity = 0.14;
        const p = ramp(t, B[2][0] + 1.7, B[2][0] + 2.2, E.back);
        arms(ganga, 0.1, 0, 2.2 * p, 0.05); ganga.head.rotation.x = -0.08 * p;
        reset(king); place(king, 0.88, -6.5, -Math.PI / 2 + 0.55);
        arms(king, 0.95 * ramp(t, B[2][0] - 0.2, B[2][0] + 0.5), -0.3, 0, 0);
        king.head.rotation.z = -0.1 * win(t, B[2][0] + 0.6, B[2][0] + 1.8, 0.3);
        king.head.rotation.x = 0.2 * win(t, B[2][0] + 2.7, B[2][0] + 3.6, 0.25);
      } },
    // 4 he agreed: the wedding fire
    { t: B[2][0] + 3.78, z: 1, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0, 2.5, 7.4], [0, 2.4, 6.0]], at: [[0, 3.05, -3.6], [0, 3.0, -3.6]], fov: 36, ease: E.out2,
      act: (t) => {
        show(ganga, king); vlight.intensity = 4.5 + 1.2 * Math.sin(t * 17);
        reset(ganga); place(ganga, -0.7, -3.6, 0.18); ganga.glow.material.opacity = 0.1; pray(ganga, 0.75);
        reset(king); place(king, 0.7, -3.6, -0.18);
        pray(king, ramp(t, B[2][0] + 3.9, B[2][0] + 4.5)); bow(king, 0.5 * win(t, B[2][0] + 4.3, B[2][0] + 5.7, 0.4));
      } },
    // 5 the first son
    { t: B[3][0] - 0.4, z: 1, look: LOOKS.gold, keyDir: [0.35, 0.6, 0.72], cam: [[0.9, 2.1, 3.5], [0.6, 2.1, 2.7]], at: [[0.15, 2.5, -3.4], [0.15, 2.45, -3.4]], fov: 36,
      act: (t) => {
        altar.visible = false; vlight.intensity = 3;
        show(ganga, king); reset(ganga); place(ganga, -0.3, -3.2, 0.12); ganga.glow.material.opacity = 0.1;
        arms(ganga, 1.15, -0.25); ganga.head.rotation.x = 0.25;
        hold(ganga, bundle, 1.15); bundle.glow.material.opacity = 0.3;
        reset(king); place(king, 0.85, -4.3, -0.35);
        king.root.position.y = 0.12 * Math.abs(Math.sin((t - B[3][0]) * 5.5)) * ramp(t, B[3][0], B[3][0] + 0.3);
        arms(king, 2.5, 0.35); king.head.rotation.x = 0.2;
      } },
    // 6 she carries him to the river, and he becomes a light
    { t: T3 - 0.1, z: 0, look: LOOKS.night, cam: [[0.6, 7.0, 5.0], [0.6, 7.4, 4.0]], at: [[0.3, 2.2, -8.5], [0.3, 3.7, -9.5]], fov: 36,
      act: (t) => {
        river.tint(...W.night);
        const u = ramp(t, T3 - 0.1, T3 + 1.55, E.out2), a = lerp(1.15, 0.85, ramp(t, T3 + 1.5, T3 + 2.1));
        atEdge(a); ganga.root.position.z = lerp(-4.8, -8.5, u);
        ganga.root.position.y = 0.05 * Math.abs(Math.sin(t * 8)) * (1 - u); ganga.glow.material.opacity = 0.22;
        release(ganga, bundle, souls[0], a, t, T3 + 2.15, 1.9, 5.4);
        show(kingS); reset(kingS); place(kingS, 1.5, lerp(-1.8, -4.6, ramp(t, T3 - 0.1, T3 + 1.3, E.out2)), Math.PI - 0.1);
        arms(kingS, 0, 0, 1.25 * win(t, T3 + 1.6, T3 + 3.1, 0.45), 0.1);
        kingS.head.rotation.x = 0.3 * ramp(t, T3 + 3.0, T3 + 3.8);
      } },
    // 7 then the second, then five more: the days go by and the lights keep climbing
    { t: B[4][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [-0.3, 1.5, 4.6], at: [[0.3, 3.5, -12.5], [0.3, 8.6, -12.5]], fov: 40, ease: E.io,
      act: (t) => {
        river.tint(...W.dawn);
        atEdge(0.9); ganga.glow.material.opacity = 0.2;
        show(kingS); reset(kingS); place(kingS, 1.75, -5.3, Math.PI - 0.08); kingS.head.rotation.x = 0.25;
        souls.forEach((s, k) => {
          if (!k) return;
          const tk = k === 1 ? B[4][0] + 0.1 : B[4][0] + 1.0 + (k - 2) * 0.27, u = clamp((t - tk) / 3.4);
          s.visible = t >= tk; s.scale.setScalar(1.9);
          s.position.set((k - 3.5) * 0.5 + 0.1, 1.5 + E.in2(u) * 24 + 1.2 * u, -9.4 - Math.abs(k - 3.5) * 0.3);
          s.material.opacity = 0.95 * ramp(t, tk, tk + 0.25);
        });
      },
      lookAt: (t) => { const u = clamp((t - B[4][0] + 0.4) / 2.75); return u < 0.5 ? mixLook(LOOKS.dawn, LOOKS.dusk, u * 2) : mixLook(LOOKS.dusk, LOOKS.night, u * 2 - 1); } },
    // 8 Shantanu said nothing
    { t: B[4][0] + 2.34, z: 0, look: LOOKS.night, cam: [[0.2, 2.0, -11.4], [0.5, 2.1, -10.4]], at: [[1.2, 3.25, -5.3], [1.2, 3.2, -5.3]], fov: 36,
      act: (t) => {
        river.tint(...W.night);
        const u = ramp(t, B[4][0] + 2.5, B[4][1] + 0.6);
        show(kingS); reset(kingS); place(kingS, 1.2, -5.3, Math.PI + 0.1);
        kingS.head.rotation.x = 0.36 * u; setEyes(kingS, 1 - 0.85 * u);
        arms(kingS, 0, 0, 1.2 * u, -0.5);
      } },
    // 9 the eighth: this time he follows her down
    { t: B[5][0] - 0.4, z: 0, look: LOOKS.dusk, cam: [[-1.0, 1.9, -12.8], [-0.9, 1.9, -14.6]], at: [[0.45, 2.85, -5.0], [0.45, 2.8, -7.2]], fov: 38,
      act: (t) => {
        river.tint(...W.dusk);
        const u = clamp((t - B[5][0] + 0.4) / 2.2);
        atEdge(1.15); ganga.root.position.z = lerp(-4.8, -7.7, u); ganga.root.position.y = 0.05 * Math.abs(Math.sin(t * 8));
        hold(ganga, eighth, 1.15); eighth.glow.material.opacity = 0.45;
        show(kingS); reset(kingS); place(kingS, 1.3, lerp(-1.6, -5.0, u), Math.PI - 0.12);
        walk(kingS, t * 10, 1); arms(kingS, 0.2, 0, 0.5 + 0.6 * u, 0.1); setEyes(kingS, 1.25);
      } },
    // 10 Stop!
    { t: B[5][0] + 1.82, z: 0, look: LOOKS.dusk, cam: [[0.2, 2.2, -13.0], [0.6, 2.1, -11.2]], at: [[1.15, 2.65, -5.2], [1.15, 2.6, -5.2]], fov: 36, ease: E.expo,
      act: (t) => {
        river.tint(...W.dusk);
        const p = ramp(t, B[5][0] + 1.9, B[5][0] + 2.15, E.back);
        show(kingS); reset(kingS); place(kingS, 1.15, -5.2, Math.PI - 0.12);
        arms(kingS, 0.15, 0, 1.8 * p, 0.25 * p); bow(kingS, 0.3 * p); setEyes(kingS, 1.4);
        kingS.tilt.rotation.z = 0.035 * Math.sin(t * 42) * (1 - ramp(t, B[5][0] + 2.15, B[5][0] + 2.9));
      } },
    // 11 she stops, turns, and is the river
    { t: B[5][1] + 0.45, z: 0, look: LOOKS.dusk, cam: [[-1.9, 2.3, -0.2], [-1.5, 2.9, -1.2]], at: [[0, 3.0, -8.5], [0, 3.9, -8.5]], fov: 36, ease: E.io,
      act: (t) => {
        const turn = ramp(t, B[6][0] - 0.25, B[6][0] + 0.65, E.io), g = ramp(t, B[6][0] + 0.6, B[6][0] + 1.9, E.out);
        show(ganga); reset(ganga); ganga.root.scale.setScalar(lerp(1.15, 1.6, g));
        place(ganga, 0, -8.5, lerp(Math.PI, 0, turn), 0.2 * g); arms(ganga, 1.15, -0.25);
        ganga.glow.material.opacity = 0.14 + 0.42 * g;
        hold(ganga, eighth, 1.15); eighth.glow.material.opacity = 0.45;
        river.tint(...W.dusk); if (g > 0) river.tint(new THREE.Color(W.dusk[0]).lerp(new THREE.Color(W.dawn[0]), g).getHex(), new THREE.Color(W.dusk[1]).lerp(new THREE.Color(W.dawn[1]), g).getHex());
      },
      lookAt: (t) => mixLook(LOOKS.dusk, LOOKS.dawn, ramp(t, B[6][0] + 0.5, B[6][0] + 1.9)) },
    // 12 those seven were cursed gods: the lights come home
    { t: B[6][0] + 2.08, z: 2, look: LOOKS.heaven, noGround: true, cam: [[-2.0, 2.6, 15.6], [1.2, 3.0, 14.2]], at: [[0, 3.6, -0.6], [0, 3.5, -0.6]], fov: 36,
      act: (t) => {
        const t0 = B[6][0] + 2.2;
        godMat.emissiveIntensity = 0.95;
        vas.forEach((d, k) => {
          const ta = t0 + k * 0.3, land = ramp(t, ta, ta + 0.9, E.out), pop = ramp(t, ta + 0.8, ta + 1.25, E.back);
          const [x, y, z] = STAND[k], s = souls[k];
          s.visible = t >= ta && pop < 1; s.scale.setScalar(1.9);
          s.position.set(x, lerp(-7, y + 1.5, land), z); s.material.opacity = 0.95 * (1 - ramp(t, ta + 0.95, ta + 1.3));
          d.root.visible = pop > 0.02; reset(d); d.root.scale.setScalar(d.scale * Math.max(0.02, pop));
          place(d, x, z, 0, y + 0.07 * Math.sin(t * 1.5 + k * 1.3)); d.glow.material.opacity = 0.3;
          pray(d, ramp(t, ta + 1.5, ta + 2.1)); d.head.rotation.y = 0.12 * Math.sin(t * 0.9 + k);
        });
      } },
    // 13 you broke your promise
    { t: B[7][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[0, 3.0, 0.9], [0, 3.0, 0.1]], at: [[-0.1, 3.55, -9.0], [-0.1, 3.5, -9.0]], fov: 36,
      act: (t) => {
        river.tint(...W.dawn);
        show(ganga); reset(ganga); ganga.root.scale.setScalar(1.6);
        place(ganga, -0.4, lerp(-8.9, -9.7, ramp(t, B[7][0], B[7][1] + 1.5)), 0.06, 0.2 + 0.05 * Math.sin(t * 1.4));
        arms(ganga, 1.15, -0.25); ganga.glow.material.opacity = 0.5; ganga.head.rotation.x = 0.12;
        hold(ganga, eighth, 1.15); eighth.glow.material.opacity = 0.45;
        show(kingS); reset(kingS); place(kingS, 0.8, -5.0, Math.PI + 0.12); bow(kingS, 0.55 * ramp(t, B[7][0] + 0.3, B[7][0] + 1.4));
      } },
    // 14 the king
    { t: B[7][1] + 0.1, z: 0, look: LOOKS.dawn, cam: [[-0.1, 2.1, -11.6], [0.1, 2.1, -10.9]], at: [[0.8, 2.95, -5.0], [0.8, 2.9, -5.0]], fov: 36,
      act: (t) => {
        river.tint(...W.dawn);
        show(kingS); reset(kingS); place(kingS, 0.8, -5.0, Math.PI + 0.12);
        const r = ramp(t, B[7][1] + 0.15, B[7][1] + 0.8, E.out);
        arms(kingS, 1.3 * r, 0.3 * r); kingS.head.rotation.x = -0.18 * r; setEyes(kingS, 1.25);
      } },
    // 15 she left, and took the eighth with her
    { t: B[8][0] - 0.4, z: 0, look: LOOKS.dawn, cam: [[0.2, 2.6, 1.4], [0.2, 4.0, 2.4]], at: [[0.2, 3.2, -12], [0.2, 4.2, -16]], fov: 36, ease: E.io,
      act: (t) => {
        river.tint(...W.dawn);
        const u = ramp(t, B[8][0] - 0.2, B[8][0] + 3.6, E.in2), fade = ramp(t, B[8][0] + 2.9, B[8][0] + 3.7);
        show(ganga); reset(ganga); ganga.root.scale.setScalar(1.6);
        place(ganga, -0.4, lerp(-9.7, -21.5, u), Math.PI * ramp(t, B[8][0] - 0.2, B[8][0] + 0.9), 0.2);
        arms(ganga, 1.15, -0.25); ganga.glow.material.opacity = 0.5 + 0.3 * u;
        hold(ganga, eighth, 1.15); eighth.glow.material.opacity = 0.5;
        ganga.root.visible = eighth.root.visible = fade < 0.5;
        gone.visible = fade > 0; gone.position.set(-0.4, 2.4 + 2.5 * ramp(t, B[8][0] + 3.3, B[8][0] + 4.7), -21.5);
        gone.material.opacity = 0.9 * fade * (1 - ramp(t, B[8][0] + 3.9, B[8][0] + 4.7));
        show(kingS); reset(kingS); place(kingS, 1.25, -6.4, Math.PI);
        arms(kingS, 0.1, 0, 1.35 * (1 - ramp(t, B[8][0] + 2.9, B[8][0] + 3.9)), 0.1);
        bow(kingS, 0.5 * ramp(t, B[8][0] + 3.3, B[8][0] + 4.3));
      } },
    // 16 tomorrow: the eighth, grown, raises his hand
    { t: B[9][0] - 0.45, z: 0, look: { ...LOOKS.gold, sun: [0xfff1c2, 1, [-0.1, 0.37, -0.93], 1.5] }, cam: [[1.3, 1.0, 12.4], [0.7, 1.2, 10.6]], at: [[0, 3.35, 2], [0, 3.3, 2]], fov: 36, ease: E.out2,
      act: (t) => {
        river.tint(...W.gold);
        const t0 = B[9][0];
        show(prince); reset(prince); place(prince, 0, 2, -0.1);
        arms(prince, 0.1, 0.5, 2.85 * ramp(t, t0 + 0.7, t0 + 1.4, E.back), 0.04); prince.head.rotation.x = -0.12 * ramp(t, t0 + 0.7, t0 + 1.4);
        petals.forEach((p, k) => {
          p.visible = t > t0 + 1.5;
          const y = 9 - (((t - t0) * 1.5 + hash(k, 2) * 9) % 9);
          p.position.set((hash(k) - 0.5) * 4.2 + 0.25 * Math.sin(t * 1.3 + k), y, 2 + (hash(k, 1) - 0.5) * 4);
          p.material.opacity = 0.7 * clamp(y / 2) * ramp(t, t0 + 1.5, t0 + 2.1);
        });
      } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;
    vlight.intensity = 0;
    altar.visible = true;
    ganga.root.scale.setScalar(1.15);
    vas.forEach((d) => d.root.scale.setScalar(d.scale));
    godMat.emissiveIntensity = 0.9;
    setEyes(kingS, 1);
    river.tint(...W.day);
    s.act(t, u, lt);
    river.tick(t);
    vfire.tick(t);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
