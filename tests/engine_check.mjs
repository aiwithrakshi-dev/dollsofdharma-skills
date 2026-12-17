// Checks on the 3D engine that need no browser: run by tests/test_core.py through node.
import * as stage from "../engine/world/stage.js";
import * as dolls from "../engine/world/dolls.js";
import { E } from "../engine/world/kit.js";

const fail = (m) => { console.log("FAIL " + m); process.exitCode = 1; };
const need = (mod, names, where) => names.forEach((n) => typeof mod[n] === "function" || fail(`${where} does not export ${n}`));
need(stage, ["makePlatter", "makeStage", "makeTree", "makeRiver", "makeSea", "makeMotes", "makeVessel", "makeKunda", "makeCradle", "makeRam", "makeGaruda", "makeBasket", "makeHalo", "makeElephant", "makeCrocodile", "makeChakra", "poseTrunk", "fanEars", "breakTusk", "place", "face", "arms", "pray", "bow", "walk", "stride", "gaze", "setEyes", "idle", "reset", "express"], "stage.js");
need(dolls, ["makeDoll", "makeCrown", "makeBow", "makeArrow", "makeMace", "makeAxe", "makeTrident", "makeVajra", "makeWarrior", "makeMonkey", "addHeads", "setFace", "makeGanesha", "poseTrunk", "fanEars", "breakTusk"], "dolls.js");

const d = dolls.makeDoll({ skin: 0xf1c08a, lower: 0xd8322a, scale: 1.2 });
stage.reset(d); stage.place(d, 0, 0, 0);
stage.gaze(d, 5, 2.4, 5);
if (!(Math.abs(d.head.rotation.y - Math.PI / 4) < 0.02)) fail("gaze: a point ahead and to the right should turn the head 45 degrees, got " + d.head.rotation.y);
stage.gaze(d, 0, 2.4, -5);
if (Math.abs(d.head.rotation.y) > 1.06) fail("gaze: the head must not turn past its limit, got " + d.head.rotation.y);
stage.gaze(d, 0, 30, 3);
if (!(d.head.rotation.x < 0 && d.head.rotation.x >= -0.451)) fail("gaze: looking up should tip the head back, within its limit, got " + d.head.rotation.x);
stage.gaze(d, 5, 2.4, 5, 0);
if (d.head.rotation.y !== 0) fail("gaze: k = 0 must leave the head at rest");
const y0 = d.root.position.y;
stage.reset(d); stage.stride(d, 1.0, 1);
if (!(d.tilt.rotation.x > 0 && d.armL.rotation.x === -d.armR.rotation.x && d.root.position.y > y0)) fail("stride: lean, opposed arms and a lift");
stage.reset(d); stage.place(d, 0, 0, 0); stage.stride(d, 1.0, 0);
if (d.tilt.rotation.x !== 0 || d.root.position.y !== 0) fail("stride: amt 0 must be the rest pose");
if (dolls.addHeads(d, { skin: 0x8a6f58 }).length !== 9) fail("addHeads: nine more heads");
if (!dolls.makeMonkey().tail) fail("makeMonkey: a tail to wag");
const sea = stage.makeSea();
sea.tick(3); sea.dry(2); sea.tint(0x112233, 0x445566, 0x778899);
if (sea.mesh.material.uniforms.uDry.value !== 1) fail("makeSea: dry() is clamped to 0..1");
const v = stage.makeVessel(1);
if (!(v.lid && v.lid.position.y > 0.5)) fail("makeVessel: the lid is its own part");
for (const f of [stage.makeKunda, stage.makeCradle, stage.makeRam, stage.makeGaruda, dolls.makeAxe, dolls.makeTrident]) { const o = f(); if (!(o.isObject3D || (o.root && o.root.isObject3D))) fail(f.name + " should return an object or { root }"); }
stage.makeGaruda().flap(0.3);

// v3.2: Gandhari's blindfold is part of the doll, and a platter empties and fills again from u alone
const gd = dolls.makeDoll({ skin: 0xf6d2a8, female: true, lower: 0x1fa3a3, blindfold: 0x3a2a4a });
if (!(gd.blindfold && gd.blindfold.parent === gd.head)) fail("makeDoll: blindfold puts a band on the head (d.blindfold)");
if (dolls.makeDoll({ skin: 0xf1c08a, lower: 0xd8322a }).blindfold !== null) fail("makeDoll: no blindfold unless asked");
// a canvas stand-in for the soft glow sprite (no browser here)
globalThis.document ??= { createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
const pl = stage.makePlatter(1);
pl.set(0);
if (pl.items.some((b) => b.visible)) fail("makePlatter: set(0) is an empty plate");
pl.set(1);
if (!pl.items.every((b) => b.visible && Math.abs(b.scale.x - 0.075) < 1e-9)) fail("makePlatter: set(1) is a full heap, whatever came before");
pl.set(0.5);
const top = pl.items[pl.items.length - 1], low = pl.items[0];
if (!(top.scale.x <= low.scale.x)) fail("makePlatter: the heap goes from the top first");

// faces: a doll rests in its own face, express() changes it, reset() puts it back, and nothing else carries over
const near = (x, y) => Math.abs(x - y) < 1e-9;
const inf = (x) => x.face.mouth.morphTargetInfluences;
const plain = dolls.makeDoll({ skin: 0xf1c08a, lower: 0xd8322a }), grim = dolls.makeDoll({ skin: 0xf1c08a, lower: 0xd8322a, stern: true });
if (!(inf(plain).every((v) => v === 0) && !plain.face.brows[0].visible && !plain.face.gape.visible && plain.face.eyes[0].scale.y === 0.066)) fail("faces: a plain doll must rest exactly as it was built (smile, no brows, mouth shut)");
if (!(inf(grim)[0] === 0 && inf(grim)[1] === 0 && inf(grim)[2] === 1 && grim.face.brows[1].visible && near(grim.face.brows[1].rotation.z, -0.42) && near(grim.face.brows[1].position.z, 0.385) && grim.face.brows[1].position.y === 0.135)) fail("faces: a stern doll must rest exactly as it was built (old mouth, brows at -0.42)");
for (const name of Object.keys(stage.MOODS)) { stage.express(plain, name); if (plain.face.now !== stage.MOODS[name]) fail("express: " + name + " at k = 1 is the mood itself"); }
stage.express(plain, "anger");
if (!(plain.face.brows[1].rotation.z > 0.3 && plain.face.brows[0].rotation.z < -0.3 && inf(plain)[1] > 0.9 && plain._wide < 1)) fail("express: anger draws the brows down in the middle, turns the mouth down and narrows the eyes");
stage.express(plain, "laugh");
if (!(plain.face.gape.visible && plain.face.teeth.visible && !plain.face.brows[0].visible && inf(plain)[0] < 0)) fail("express: laugh opens the mouth on its teeth and widens the smile");
stage.express(plain, "wonder", 0.5);
if (!(plain.face.gape.visible && plain.face.brows[0].visible && near(plain.face.brows[0].scale.y, 0.5) && near(plain.face.brows[0].rotation.z, 0.1) && plain._wide > 1 && plain._wide < 1.4)) fail("express: k = 0.5 is half way, with the brows already in the shape they are growing into");
stage.setEyes(plain, 0.5);
if (!near(plain.face.eyes[0].scale.y, 0.066 * 0.5 * plain._wide)) fail("express: wide eyes still close with setEyes");
stage.setEyes(plain, 1);
stage.express(plain, "grief", 0);
if (plain.face.now !== plain.face.base) fail("express: k = 0 is the doll's own face");
stage.express(plain, "fear"); stage.reset(plain);
if (!(plain.face.now === plain.face.base && inf(plain).every((v) => v === 0) && !plain.face.gape.visible && plain._wide === 1 && plain.face.eyes[0].scale.y === 0.066)) fail("reset: must put the doll's own face back");
stage.express(grim, "joy"); stage.reset(grim);
if (!(inf(grim)[2] === 1 && near(grim.face.brows[1].rotation.z, -0.42))) fail("reset: a stern doll goes back to stern");
if (dolls.makeDoll({ skin: 0xf1c08a, lower: 0xd8322a, face: "anger" }).face.base !== stage.MOODS.anger) fail("makeDoll: face names the mood a doll rests in");
let threw = false;
try { stage.express(plain, "no such mood"); } catch (e) { threw = true; }
if (!threw) fail("express: an unknown mood must say so");
const mk = dolls.makeMonkey();
if (!(mk.face && near(mk.face.lips.position.y, -0.055) && near(mk.face.lips.position.z, 0.06))) fail("makeMonkey: the grin is the doll's own mouth, on the muzzle");
// the mouth's shapes are whole tubes: no vertex may collapse onto its neighbour across the tube
{ const g = plain.face.mouth.geometry, ring = 13; for (const m of g.morphAttributes.position) for (let i = 0; i < ring; i++) { const dx = m.getX(i) - m.getX(3 * ring + i), dy = m.getY(i) - m.getY(3 * ring + i), dz = m.getZ(i) - m.getZ(3 * ring + i); if (Math.abs(Math.hypot(dx, dy, dz) - 0.032) > 1e-4) fail("mouth: a shape has lost its thickness"); } }
// E.antic: starts at 0, ends at 1, goes a little the other way first and a little past the mark after
{ let lo = 1, hi = 0; for (let i = 0; i <= 200; i++) { const v = E.antic(i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); } if (!(near(E.antic(0), 0) && near(E.antic(1), 1) && lo < -0.04 && lo > -0.12 && hi > 1.04 && hi < 1.12)) fail("E.antic: 0 to 1 with a small move back first and a small overshoot, got " + lo + " .. " + hi); }

// motes: a pure function of time, hidden at amount 0, each mote inside its box (their dot is painted on a canvas: a stand-in will do)
globalThis.document = globalThis.document || { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
{ const m = stage.makeMotes({ n: 40, w: 4, h: 3, d: 2, rise: 0.5 });
  m.tick(2.5, 1); const a = Array.from(m.root.geometry.attributes.position.array);
  m.tick(9.1, 0.3); m.tick(2.5, 1); const b = Array.from(m.root.geometry.attributes.position.array);
  if (a.some((v, i) => v !== b[i])) fail("makeMotes: the same time must give the same motes");
  if (!m.root.visible) fail("makeMotes: amount 1 shows them");
  for (let i = 0; i < 40; i++) if (a[i * 3 + 1] < 0 || a[i * 3 + 1] > 3 || Math.abs(a[i * 3]) > 2 + 0.25 + 1e-9) fail("makeMotes: a mote left its box");
  m.tick(2.5, 0); if (m.root.visible) fail("makeMotes: amount 0 hides them");
  const f = stage.makeMotes({ n: 10, h: 4, rise: 0, fall: 1 }); f.tick(1, 1); f.tick(1.2, 1); }
// the thunderbolt: one object, gripped at the origin
{ const v = dolls.makeVajra(0.8); if (!(v.root && v.root.isObject3D && Math.abs(v.root.scale.x - 0.8) < 1e-9)) fail("makeVajra: { root } at its scale"); }
// a bearded doll's mouth sits out on the beard and stands off its colour
{ const pale = dolls.makeDoll({ skin: 0xd9a070, lower: 0xd8322a, beard: 0xf1ede4 }), dark = dolls.makeDoll({ skin: 0xd9a070, lower: 0xd8322a, beard: 0x1a1216 });
  if (!(pale.face.lips.position.z > 0.08 && dark.face.lips.position.z > 0.08)) fail("beard: the mouth must sit out on the beard");
  if (pale.face.mouth.material === dark.face.mouth.material) fail("beard: a dark beard needs a pale mouth");
  if (dolls.makeDoll({ skin: 0xd9a070, lower: 0xd8322a }).face.lips.position.z !== 0) fail("beard: a doll without a beard keeps its mouth where it was"); }
// Ganesha: a trunk that bends and comes back, ears that fan, a tusk that breaks, all put back by reset(), and idle()
// a function of time only (Day 8)
{ const g = dolls.makeGanesha({ scale: 1.1 });
  if (!(g.trunk && g.trunk.length === 14 && g.ears.length === 2 && g.tusks.tipL && g.tusks.R && g.belly)) fail("makeGanesha: a trunk of fourteen segments, two ears, two tusks and a belly");
  if (g.face.lips.visible) fail("makeGanesha: the doll's own mouth is put away under the trunk");
  const tip = () => { g.root.updateMatrixWorld(true); const v = g.trunk[g.trunk.length - 1].getWorldPosition(new (g.root.position.constructor)()); return v; };
  stage.reset(g); const rest = tip();
  dolls.poseTrunk(g, 1, 0.2, 1); const up = tip();
  if (!(up.y > rest.y + 0.8)) fail("poseTrunk: lift 1 must raise the trunk well above its rest, got " + rest.y + " -> " + up.y);
  stage.reset(g); const back = tip();
  if (Math.hypot(back.x - rest.x, back.y - rest.y, back.z - rest.z) > 1e-9) fail("reset: the trunk goes back to rest");
  dolls.breakTusk(g, true);
  if (g.tusks.tipL.visible || !g.tusks.scarL.visible) fail("breakTusk: the left tusk loses its tip");
  dolls.fanEars(g, 1); const wide = g.ears[1].rotation.y;
  stage.reset(g);
  if (!g.tusks.tipL.visible || g.tusks.scarL.visible || g.ears[1].rotation.y === wide) fail("reset: the tusk and the ears go back");
  stage.reset(g); dolls.poseTrunk(g, 0.4, 0.6, -1); stage.idle(g, 3.3, 2); const a = g.trunk.map((j) => j.rotation.x + j.rotation.z).concat(g.ears.map((h) => h.rotation.y));
  stage.idle(g, 7.9, 2); stage.reset(g); dolls.poseTrunk(g, 0.4, 0.6, -1); stage.idle(g, 3.3, 2); const b = g.trunk.map((j) => j.rotation.x + j.rotation.z).concat(g.ears.map((h) => h.rotation.y));
  if (a.some((v, i) => Math.abs(v - b[i]) > 1e-12)) fail("idle: an elephant's trunk and ears must be a function of time, not of the frame before");
  if (g.trunkPose.lift !== 0.4) fail("idle: the sway is added to the shot's pose, it does not change it"); }
// a basket for a child on the water, and a sun disc for a god's head
{ const bk = stage.makeBasket({ skin: 0xe9b27a }); if (!(bk.root && bk.baby && bk.armour && bk.glow)) fail("makeBasket: { root, baby, armour, glow }");
  const h = stage.makeHalo({ r: 0.8, n: 12 }); if (!(h.root && h.rays && h.rays.children.length === 12)) fail("makeHalo: { root, rays } with n rays"); }

// the elephant (Day 12): the trunk hangs at rest, rises above the head when lifted, and rest() puts it back
{
  const THREE = (await import("../engine/world/kit.js")).THREE;
  const el = stage.makeElephant({ s: 1 });
  const tipY = () => { el.root.updateMatrixWorld(true); return el.tip.getWorldPosition(new THREE.Vector3()).y; };
  const headY = () => el.head.getWorldPosition(new THREE.Vector3()).y;
  const hang = tipY();
  if (!(hang < headY() - 1.2)) fail("makeElephant: at rest the trunk must hang well below the head, tip at " + hang.toFixed(2));
  el.lift(1);
  const up = tipY();
  if (!(up > headY() + 0.6)) fail("makeElephant: lift(1) must raise the trunk tip above the head, got " + up.toFixed(2) + " vs head " + headY().toFixed(2));
  // the raised trunk climbs in front of the face: no point of it may come back behind the forehead
  el.root.updateMatrixWorld(true);
  const headZ = el.head.getWorldPosition(new THREE.Vector3()).z;
  if (!el.trunk.every((j) => j.getWorldPosition(new THREE.Vector3()).z > headZ + 0.1)) fail("makeElephant: lift(1) curls the trunk back into the head");
  el.ears(1); el.step(1.0, 0.5); el.rest();
  if (Math.abs(tipY() - hang) > 1e-9 || el.legs.some((l) => l.rotation.x !== 0)) fail("makeElephant: rest() must put the trunk and legs back");
  const cr = stage.makeCrocodile({ s: 1 });
  cr.open(1); if (!(cr.jaw.rotation.x > 0.4)) fail("makeCrocodile: open(1) opens the jaw");
  cr.swish(2.0, 1); cr.rest(); if (cr.jaw.rotation.x !== 0 || cr.tail.some((j) => j.rotation.y !== 0)) fail("makeCrocodile: rest() shuts the jaw and straightens the tail");
}

// v3.3 (14 Dec 2026): four arms, a conch, a serpent that swims, rises and coils from t alone, a Naga's hood
{
  const fd = dolls.makeDoll({ skin: 0x3a5aa8, lower: 0xf2c84a });
  const pair = dolls.addArms(fd, { skin: 0x3a5aa8, left: dolls.makeConch(), right: stage.makeChakra(0.2).root });
  if (!(pair.length === 2 && fd.armL2 && fd.armR2)) fail("addArms: a second pair as d.armL2 and d.armR2");
  fd.armL2.rotation.set(0, 0, 0); stage.reset(fd);
  if (!(fd.armL2.rotation.z > 2 && fd.armR2.rotation.z < -2)) fail("addArms: reset() raises the second pair again");
  let hands = 0; fd.root.traverse((o) => { if (o.userData.part === "hand") hands++; });
  if (hands !== 4) fail("addArms: four hands for the PHYSICS check, got " + hands);
  const sp = stage.makeSerpent({ s: 1 });
  sp.set(2.0, 1, 0, 0); const a = sp.segs[5].position.clone();
  sp.set(9.0, 0, 0, 0); sp.set(2.0, 1, 0, 0);
  if (sp.segs[5].position.distanceTo(a) > 1e-9) fail("makeSerpent: set() must depend only on its arguments");
  sp.set(0, 0, 1, 0);
  if (!(sp.head.position.y > 1.2)) fail("makeSerpent: rise lifts the head, got " + sp.head.position.y);
  sp.set(0, 0, 0, 0);
  if (!(sp.head.position.y < 0.4)) fail("makeSerpent: set(t, 0, 0, 0) lies flat");
  sp.rest();
  if (!(sp.head.position.y > 1.0)) fail("makeSerpent: rest() rears");
  if (stage.makeHood({ n: 5 }).root.children.length !== 5) fail("makeHood: five heads");
}
{ // v3.4 (Day 14): the well and the chain of grass
  need(stage, ["makeWell", "makeGrassChain"], "stage.js");
  const w = stage.makeWell({ r: 1.1 });
  if (!(Math.abs(w.mouth.y - (w.h + 0.12)) < 1e-6)) fail("makeWell: the mouth sits just above the rim");
  if (!w.frame || w.frame.visible !== true) fail("makeWell: the pulley frame shows by default");
  if (stage.makeWell({ frame: false }).frame.visible !== false) fail("makeWell: frame: false hides the pulley");
  const g = stage.makeGrassChain({ n: 6, len: 0.5 });
  g.set(4, 0, 1);
  if (!(Math.abs(g.end.position.y + 2.0) < 1e-3)) fail("makeGrassChain: four blades of 0.5 put the end 2.0 below the root, got " + g.end.position.y);
  g.set(2.5, 0, 0);
  if (!(Math.abs(g.end.position.y + 1.25) < 1e-3)) fail("makeGrassChain: a half blade grows the chain by half its length, got " + g.end.position.y);
  let floats = 0; g.root.traverse((m) => { if (m.isMesh && m.userData.floats) floats++; });
  if (floats !== 6) fail("makeGrassChain: every blade is marked as floating for PHYSICS");
}
{ // v3.5 (Day 15): a deity as a form of light, and a pillar that splits
  need(stage, ["makeLightForm", "makePillar"], "stage.js");
  const lf = stage.makeLightForm({ mane: true, halo: false, name: "test light" });
  let meshes = 0, marked = 0; lf.root.traverse((m) => { if (m.isMesh) { meshes++; if (m.userData.floats === "test light") marked++; } });
  if (!(meshes > 20 && marked === meshes)) fail("makeLightForm: every mesh is marked floating (" + marked + " of " + meshes + ")");
  if (lf.flames.length !== 22) fail("makeLightForm: a mane of 22 flames, got " + lf.flames.length);
  lf.set(0, 0); if (lf.rig.visible !== false || lf.mat.opacity !== 0) fail("makeLightForm: set(0) hides it");
  lf.set(1, 3.3); const k = lf.flames[3].scale.y; lf.set(0.5, 9); lf.set(1, 3.3);
  if (Math.abs(lf.flames[3].scale.y - k) > 1e-9) fail("makeLightForm: set() depends only on its arguments");
  if (stage.makeLightForm({ halo: false }).halo !== null) fail("makeLightForm: halo: false leaves the rays out");
  const pl = stage.makePillar({ h: 6, r: 0.5 });
  pl.split(1); if (!(pl.halves[1].position.x > 0.6 && pl.halves[0].position.x < -0.6)) fail("makePillar: split(1) parts the halves");
  pl.split(0); pl.crack(0); if (pl.halves[1].position.x !== 0 || pl.inner.material.opacity !== 0) fail("makePillar: split(0) and crack(0) close it and put the light out");
  pl.crack(1); if (!(pl.inner.material.opacity > 0.5)) fail("makePillar: crack(1) lights it from inside");
}
{ // v3.6 (Day 16): Shiva with spreadable matted locks, a falling torrent, a parasol
  need(dolls, ["makeShiva"], "dolls.js");
  need(stage, ["makeTorrent", "makeChhatra"], "stage.js");
  const sh = dolls.makeShiva({ scale: 1.3 });
  if (!sh.trident || !sh.jata || sh.jata.locks.length !== 11) fail("makeShiva: a trident and eleven locks");
  sh.jata.spread(1); const fan = sh.jata.locks.map((p) => p.rotation.z);
  if (!(Math.min(...fan) < -1.3 && Math.max(...fan) > 1.3)) fail("makeShiva: spread(1) fans the locks into a half wheel");
  sh.jata.water(1, 2.0); const wet = sh.jata.locks.filter((p) => p.userData.drop.visible).length;
  if (wet !== 6) fail("makeShiva: water(1) shows a thread of water on every other lock, got " + wet);
  stage.reset(sh);
  if (!(Math.abs(sh.jata.locks[5].rotation.z - Math.PI) < 1e-6) || sh.jata.locks[0].userData.drop.visible) fail("makeShiva: reset() lets the locks down and turns the water off");
  const tr = stage.makeTorrent({ len: 10, r: 0.4, n: 10, name: "test water" });
  tr.set(0.5, 1); if (!(Math.abs(tr.end.position.y + 5 - 0.04) < 1e-6)) fail("makeTorrent: set(0.5) brings the water halfway down, end at " + tr.end.position.y);
  if (tr.segs.filter((m) => m.visible).length !== 5) fail("makeTorrent: set(0.5) shows half the tubes");
  let tf = 0; tr.root.traverse((m) => { if (m.isMesh && m.userData.floats === "test water") tf++; });
  if (tf < 10) fail("makeTorrent: every tube of water is marked floating for PHYSICS");
  tr.set(1, 7.7); const x7 = tr.segs[7].position.x; tr.set(0.3, 2); tr.set(1, 7.7);
  if (Math.abs(tr.segs[7].position.x - x7) > 1e-9) fail("makeTorrent: set() depends only on its arguments");
  const THREE = (await import("../engine/world/kit.js")).THREE;
  const ch = stage.makeChhatra(1); const bb = new THREE.Box3().setFromObject(ch.root);
  if (!(bb.max.y > 1.8 && bb.max.y < 2.1)) fail("makeChhatra: about 1.9 tall, got " + bb.max.y);
}
{ // v3.7 (Day 17): a horned fish, a tortoise that bears a mountain, a ship, a mountain peak
  need(stage, ["makeFish", "makeTortoise", "makeBoat", "makeMountain"], "stage.js");
  const THREE = (await import("../engine/world/kit.js")).THREE;
  const fi = stage.makeFish({ s: 1 }); const fb = new THREE.Box3().setFromObject(fi.root);
  if (!(fb.max.z > 0.6 && fb.max.z < 0.9 && fb.min.z < -0.7)) fail("makeFish: about 1.6 long, nose at +Z, got " + fb.min.z + ".." + fb.max.z);
  fi.root.updateMatrixWorld(true); const hb = fi.hornBase.getWorldPosition(new THREE.Vector3()), ht = fi.hornTip.getWorldPosition(new THREE.Vector3());
  if (!(ht.y > hb.y + 0.3 && hb.y > 0.2)) fail("makeFish: the horn rises from the crown of the head");
  fi.swim(1.3, 1); const ty = fi.tail.rotation.y; fi.swim(4, 0.2); fi.swim(1.3, 1);
  if (Math.abs(fi.tail.rotation.y - ty) > 1e-9 || ty === 0) fail("makeFish: swim() swings the tail and depends only on its arguments");
  fi.rest(); if (fi.tail.rotation.y !== 0 || fi.body.rotation.y !== 0) fail("makeFish: rest() holds it still");
  if (stage.makeFish({ horn: null }).hornTip.parent) fail("makeFish: horn: null leaves the horn out");
  const to = stage.makeTortoise({ s: 2 }); const tb = new THREE.Box3().setFromObject(to.root);
  if (!(Math.abs(tb.max.y - to.top) < 0.15)) fail("makeTortoise: .top is the top of the shell, got " + to.top + " vs " + tb.max.y);
  to.paddle(2.0, 1); if (to.legs[0].rotation.y === 0) fail("makeTortoise: paddle() rows the feet");
  to.rest(); if (to.legs.some((l) => l.rotation.y !== 0)) fail("makeTortoise: rest() holds it still");
  const bo = stage.makeBoat({ s: 1 }); const bb2 = new THREE.Box3().setFromObject(bo.root);
  if (!(bb2.max.z - bb2.min.z > 4.4 && bb2.min.y > -0.05)) fail("makeBoat: about 4.8 long, keel at y 0");
  bo.root.updateMatrixWorld(true); if (!(bo.prow.getWorldPosition(new THREE.Vector3()).z > 2.2)) fail("makeBoat: .prow is at the front (+Z)");
  bo.rock(1.7, 1); const rz = bo.rig.rotation.z; bo.rock(5, 0.3); bo.rock(1.7, 1);
  if (Math.abs(bo.rig.rotation.z - rz) > 1e-9) fail("makeBoat: rock() depends only on its arguments");
  bo.billow(1); const z1 = bo.sail.geometry.attributes.position.array[2 + 3 * 40]; bo.rest();
  if (!(z1 > 0.05) || bo.sail.geometry.attributes.position.array[2 + 3 * 40] !== 0) fail("makeBoat: billow(1) fills the sail and rest() flattens it");
  const mo = stage.makeMountain({ h: 9, r: 3, snow: 0xffffff, trees: 10, seed: 3 }); const mb2 = new THREE.Box3().setFromObject(mo.root);
  if (!(mb2.max.y > 8 && mb2.max.y < 10.5 && mb2.min.y > -0.5)) fail("makeMountain: about h tall from y 0, got " + mb2.min.y + ".." + mb2.max.y);
  if (!mo.cap) fail("makeMountain: snow: hex adds a cap of snow");
  const m2 = stage.makeMountain({ h: 9, r: 3, seed: 3 }); const p1 = mo.body.geometry.attributes.position.array, p2 = m2.body.geometry.attributes.position.array;
  if (p1.length !== p2.length || p1.some((v, i) => Math.abs(v - p2[i]) > 1e-9)) fail("makeMountain: the same seed gives the same mountain");
}
{ // v3.7: turnTo keeps a face towards the lens; makeRiver sits above a zone's ground box
  need(stage, ["turnTo"], "stage.js");
  const dd = (await import("../engine/world/dolls.js")).makeDoll({ skin: 0xe0b080, lower: 0xf2b01e, upper: 0xe0b080, hair: 0x2a1a12 });
  stage.place(dd, -2, 0); stage.turnTo(dd, 2, 0, 0.5); if (Math.abs(dd.root.rotation.y - Math.PI / 4) > 1e-9) fail("turnTo: half way from facing the lens to facing +X is PI/4");
  if (!(stage.makeRiver().mesh.position.y > 0.05)) fail("makeRiver: the water sits above the 0.045 top of a ground box");
}
console.log(process.exitCode ? "engine check failed" : "engine ok");
