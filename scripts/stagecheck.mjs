// Staging check of a reel's project, without a browser. It poses the story every half second, as the renderer would,
// and reports three kinds of fault before any contact sheet or render time is spent:
//   POSE     a pose that throws (a typo in a later shot that the sheet's sample times would miss),
//   ORDER    a frame that depends on what was drawn before it. A render is made in 10 s pieces by several workers,
//            each starting from a fresh page, so state that leaks from frame to frame shows as a pop where they join,
//   STAGING  no figure in frame, a head cut by the frame edge, a face hidden behind something, a head under the
//            caption. These are notes for the contact sheet, not failures: some are meant.
// Usage: node stagecheck.mjs <projectDir> [captions.json] [step seconds]     (normally run through `dod stage`)
// Exit code 1 when a pose throws or the order test fails, 0 otherwise.
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const [projectDir, capsFile, stepArg] = process.argv.slice(2);
if (!projectDir) { console.error("usage: node stagecheck.mjs <projectDir> [captions.json] [step]"); process.exit(2); }
const STEP = Number(stepArg || 0.5), W = 1080, H = 1920;

// The stage paints its ground and glow textures on a canvas; without a browser a stand-in is enough.
const ink = new Proxy(function () {}, { get: (t, k) => (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => ({})), set: () => true });
globalThis.document = globalThis.document || { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ink, addEventListener() {} }) };

const mod = (f) => import(pathToFileURL(path.resolve(projectDir, "assets/world", f)).href);
const { THREE } = await mod("kit.js");
const story = await mod("story.js");
const caps = capsFile && fs.existsSync(capsFile) ? JSON.parse(fs.readFileSync(capsFile, "utf8")) : [];

// The renderer seeds Math.random while the world is built (main.js); do the same, so this is the same world.
function build() {
  const native = Math.random;
  let s = 1;
  Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return story.createWorld({ aspect: W / H }); } finally { Math.random = native; }
}

const times = [0.2];
for (let t = STEP; t < (story.DURATION || 60) - 0.01; t += STEP) times.push(Math.round(t * 100) / 100);
const fmt = (x) => (Math.round(x * 100) / 100).toString();
const span = (a, b) => (a === b ? fmt(a) : fmt(a) + "-" + fmt(b));

// ---- what a frame is, as numbers: who is visible, where everything stands, colours, mouths, lights ----
function snapshot(world) {
  world.scene.updateMatrixWorld(true);
  world.camera.updateMatrixWorld(true);
  const out = [], where = [], at = new Map();
  const put = (o, what, ...v) => { for (const x of v) { out.push(x); where.push([o, what]); } };
  const walk = (o) => {
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    // what cannot be seen does not count: a hidden thing, a light that is off, a thing faded right out
    const unseen = !o.visible || (o.isLight && o.intensity === 0) || (m && m.transparent && m.opacity <= 0.001);
    put(o, "shown or hidden", unseen ? 0 : 1);
    if (unseen) return;
    at.set(o, out.length);
    put(o, "place", ...o.matrixWorld.elements);
    if (o.isLight) put(o, "light", o.intensity, o.color.getHex());
    if (o.morphTargetInfluences) put(o, "shape", ...o.morphTargetInfluences);
    if (m) {
      if (m.color) put(o, "colour", m.color.getHex());
      put(o, "opacity", m.opacity);
      if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (typeof v === "number") put(o, "uniform " + k, v); else if (v && v.isColor) put(o, "uniform " + k, v.getHex()); }
    }
    for (const c of o.children) walk(c);
  };
  walk(world.scene);
  put(world.camera, "camera", ...world.camera.matrixWorld.elements, world.camera.fov);
  return { out, where, at };
}
// The first thing that differs between two drawings of one frame, and by how much it has moved, turned or changed size.
function difference(a, b) {
  if (a.out.length !== b.out.length) return { o: null, what: "what is on stage", how: "" };
  let first = -1;
  for (let i = 0; i < a.out.length && first < 0; i++) if (Math.abs(a.out[i] - b.out[i]) > 1e-5 * (1 + Math.abs(a.out[i]))) first = i;
  if (first < 0) return null;
  const [o, what] = a.where[first];
  let how = "";
  if (what === "place") {
    const i = a.at.get(o), A = a.out, B = b.out;
    const move = Math.hypot(A[i + 12] - B[i + 12], A[i + 13] - B[i + 13], A[i + 14] - B[i + 14]);
    let turn = 0, size = 0;
    for (const k of [0, 4, 8]) {
      const la = Math.hypot(A[i + k], A[i + k + 1], A[i + k + 2]), lb = Math.hypot(B[i + k], B[i + k + 1], B[i + k + 2]);
      if (la > 1e-9 && lb > 1e-9) { turn = Math.max(turn, (Math.acos(Math.min(1, Math.max(-1, (A[i + k] * B[i + k] + A[i + k + 1] * B[i + k + 1] + A[i + k + 2] * B[i + k + 2]) / (la * lb)))) * 180) / Math.PI); size = Math.max(size, Math.abs(la - lb) / Math.max(la, lb)); }
    }
    how = move > 0.002 ? `moved ${move.toFixed(2)} units` : turn > 0.2 ? `turned ${turn.toFixed(0) === "0" ? turn.toFixed(1) : turn.toFixed(0)} degrees` : `${(size * 100).toFixed(0)} % larger or smaller`;
  }
  return { o, what, how, move: what === "place" ? how : "" };
}
const pathOf = (o) => { const p = []; for (let x = o; x && x.parent; x = x.parent) p.unshift(x.parent.children.indexOf(x)); return p.join("."); };

// ---- the cast ----
function castOf(world) {
  const list = [];
  world.scene.traverse((o) => {
    if (!o.userData || !o.userData.doll) return;
    let head = null;
    o.traverse((c) => { if (!head && c.userData && c.userData.head) head = c; });
    if (!head) return;
    const own = new Set();
    o.traverse((c) => own.add(c));
    const skin = head.children.find((c) => c.isMesh && c.material && c.material.color);
    list.push({ root: o, head, own, n: list.length + 1, skin: skin ? "#" + skin.material.color.getHexString() : "?" });
  });
  return list;
}
const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const partOf = (o, cast) => { for (let p = o; p; p = p.parent) { const d = cast.find((x) => x.root === p); if (d) return d; } return null; };
const partName = (o) => (o.userData && o.userData.part) || null; // a part the doll was built with; anything else on a doll is worn or carried
// Say what an object is: a named part of a doll, or a prop by its shape and where it stands.
function describe(o, cast) {
  if (!o) return "the stage";
  const d = partOf(o, cast);
  if (d) {
    const part = partName(o);
    return o === d.root ? `doll ${d.n} (where it stands or which way it faces)` : `doll ${d.n} (${part ? "its " + part : "something it wears or carries"})`;
  }
  const p = new THREE.Vector3();
  o.getWorldPosition(p);
  return `a ${o.geometry ? o.geometry.type.replace("Geometry", "").toLowerCase() : o.type.toLowerCase()} at (${fmt(p.x)}, ${fmt(p.y)}, ${fmt(p.z)})`;
}
function hintFor(o, cast) {
  const d = partOf(o, cast);
  if (!d) return "a prop moved, shown or recoloured in one shot must be put back at the top of poseAt";
  const part = partName(o);
  if (part === "eye") return "open the eyes of every doll at the top of poseAt: setEyes(d, 1)";
  if (o === d.root) return "place(d, ...) first in every shot that shows it (walk() and stride() add to the height it set); face() another doll only after that doll has been placed in this frame";
  if (!part) return "a thing a doll wears or carries that one shot moves, hides or recolours must be put back at the top of poseAt";
  return "reset(d) in every shot that shows the doll; gaze() at another doll only after that doll has been placed in this frame";
}

// ---- staging: one frame ----
const ray = new THREE.Raycaster(), v = new THREE.Vector3(), c = new THREE.Vector3(), right = new THREE.Vector3(), dir = new THREE.Vector3(), sc = new THREE.Vector3(), from = new THREE.Vector3();
function solids(world) {
  const list = [];
  const walk = (o) => {
    if (!o.visible) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.isMesh && !o.isInstancedMesh && m && m.visible !== false && !m.transparent && m.depthWrite !== false && m.opacity >= 0.99) list.push(o);
    for (const k of o.children) walk(k);
  };
  walk(world.scene);
  return list;
}
// Anything solid between a and b, looked for from both ends (a ray does not see the inside of a wall it starts in).
function blocked(a, b, margin, list, own) {
  for (const [p, q] of [[a, b], [b, a]]) {
    dir.copy(q).sub(p);
    const len = dir.length();
    ray.set(p, dir.normalize());
    ray.near = p === a ? 0.05 : margin;
    ray.far = p === a ? len - margin : len - 0.05;
    if (ray.far <= ray.near) continue;
    for (const h of ray.intersectObjects(list, false)) if (!own.has(h.object)) return h.object;
  }
  return null;
}
function look(world, cast, t) {
  const cam = world.camera, notes = [];
  const tan = Math.tan((cam.fov * Math.PI) / 360);
  const cap = caps.find((k) => t >= k.t0 && t < k.t1);
  const card = cap && (cap.kind === "hook" || cap.kind === "end");
  const bandLow = cap ? (card ? 0.2 : 0.44) : null; // the caption's lower edge: 40 % from the top for a card, 28 % for two rows
  const list = solids(world);
  right.setFromMatrixColumn(cam.matrixWorld, 0);
  let inFrame = 0;
  for (const d of cast) {
    if (!shown(d.head)) continue;
    d.head.getWorldPosition(c);
    d.head.getWorldScale(sc);
    const r = 0.42 * sc.x;
    const depth = -v.copy(c).applyMatrix4(cam.matrixWorldInverse).z;
    if (depth < cam.near) continue;
    v.copy(c).project(cam);
    const ry = r / (depth * tan), rx = ry / cam.aspect, px = ry * (H / 2);
    if (Math.abs(v.x) > 1 + rx || Math.abs(v.y) > 1 + ry) continue; // wholly out of frame
    const centred = Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
    if (centred && px >= 6) inFrame++;
    if (px < 20) continue; // too small to matter
    if (centred && bandLow !== null && v.y > bandLow - 0.25 * ry && v.y - ry < 0.7) notes.push({ kind: "CAPTION", who: d, detail: "", cap });
    // a figure with its back to the camera frames the shot (over the shoulder): its head may be cut or covered
    d.head.getWorldDirection(dir);
    if (dir.dot(from.copy(cam.position).sub(c).normalize()) < -0.15) continue;
    if (Math.abs(v.x) + 0.55 * rx > 1) notes.push({ kind: "CUT", who: d, detail: v.x < 0 ? "left edge" : "right edge" });
    else if (v.y - 0.55 * ry < -1) notes.push({ kind: "CUT", who: d, detail: "bottom" });
    else if (v.y + 0.55 * ry > 1) notes.push({ kind: "CUT", who: d, detail: "top" });
    if (!centred) continue;
    // the face: its middle and a point on each side; two of the three hidden counts as hidden
    let hid = 0, by = null;
    for (const k of [0, -0.45, 0.45]) {
      from.copy(c).addScaledVector(right, k * r);
      const o = blocked(cam.position, from, r * 1.1, list, d.own);
      if (o) { hid++; by = by || o; }
    }
    if (hid >= 2) { const other = partOf(by, cast); notes.push({ kind: "HIDDEN", who: d, detail: "behind " + (other ? "doll " + other.n : describe(by, cast)), other }); }
  }
  if (!inFrame) notes.push({ kind: "EMPTY", who: null, detail: "" });
  return notes;
}

// ---- run ----
const tag = story.READY || path.basename(projectDir);

// ---- physics: nothing passes through anything (owner, 10 Dec 2026: Ganesha's trunk went into his belly) ----
// Solid volumes ("containers"): a doll's skirt, torso, head and belly, and every box or cylinder prop that stands up
// from the ground (furniture, pillars, walls, altars). Probes: hands, trunk segments, tusk tips, and points round each
// doll's head and hem. A probe whose centre is well inside a solid it does not belong to is a fault; for a doll's own
// body only the trunk, the tusks and the hands are probed (an arm resting on the body is contact, not overlap).
const BODY = new Set(["skirt", "torso", "head", "belly"]);
const lp = new THREE.Vector3(), wp = new THREE.Vector3();
function inside(mesh, p, shrink) {
  const g = mesh.geometry, q = mesh.worldToLocal(lp.copy(p)), P = g.parameters || {};
  if (g.type === "SphereGeometry") { if ((P.thetaLength ?? Math.PI) < Math.PI - 1e-3 || (P.phiLength ?? 2 * Math.PI) < 2 * Math.PI - 1e-3) return false; return q.length() < P.radius * shrink; }
  if (g.type === "BoxGeometry") return Math.abs(q.x) < (P.width / 2) * shrink && Math.abs(q.y) < (P.height / 2) * shrink && Math.abs(q.z) < (P.depth / 2) * shrink;
  if (g.type === "CylinderGeometry") { if (Math.abs(q.y) > (P.height / 2) * shrink) return false; const u = (q.y + P.height / 2) / P.height; return Math.hypot(q.x, q.z) < (P.radiusBottom + (P.radiusTop - P.radiusBottom) * u) * shrink; }
  if (g.type === "LatheGeometry") {
    const pts = P.points; const r = Math.hypot(q.x, q.z);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y); if (q.y >= lo && q.y <= hi && hi > lo) { const u = (q.y - a.y) / (b.y - a.y); return r < (a.x + (b.x - a.x) * u) * shrink && q.y > pts[0].y + 0.02 && q.y < pts[pts.length - 1].y - 0.02; } }
    return false;
  }
  return false;
}
function propSolids(world, cast) {
  const list = [];
  for (const o of solids(world)) {
    if (partOf(o, cast)) continue;
    const t = o.geometry && o.geometry.type;
    if (t !== "BoxGeometry" && t !== "CylinderGeometry") continue;
    const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3());
    if (sz.y < 0.15 || b.max.y < 0.2) continue; // the ground, rugs, carpets
    list.push(o);
  }
  return list;
}
function physics(world, cast) {
  const faults = [];
  const vis = cast.filter((d) => shown(d.root));
  const bodies = new Map(), probes = new Map();
  for (const d of vis) {
    const bod = [], pr = [];
    d.root.traverse((o) => {
      if (!shown(o)) return;
      const part = partName(o);
      if (o.isMesh && BODY.has(part)) bod.push(o);
      if (o.isMesh && part === "hand") pr.push({ p: o.getWorldPosition(new THREE.Vector3()), what: "a hand", own: true });
      if (part === "trunk") { // the joint and the middle of the segment: the trunk's surface, not only its line, must stay clear
        const a = o.getWorldPosition(new THREE.Vector3()), m = new THREE.Vector3(0, -0.037, 0); o.localToWorld(m);
        pr.push({ p: a, what: "the trunk", own: true }, { p: m, what: "the trunk", own: true }); }
      if (part === "tusk") { const tip = new THREE.Vector3(0, -0.2, 0); o.localToWorld(tip); pr.push({ p: tip, what: "a tusk", own: true }); }
    });
    // points round the head and the hem, for dolls walking into each other or into furniture
    const head = bod.find((m) => partName(m) === "head"), skirt = bod.find((m) => partName(m) === "skirt");
    if (head) { head.getWorldPosition(wp); pr.push({ p: wp.clone(), what: "its head", own: false }); }
    if (skirt) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, q = new THREE.Vector3(Math.cos(a) * 0.5, 0.3, Math.sin(a) * 0.5); skirt.localToWorld(q); pr.push({ p: q, what: "its body", own: false }); }
    bodies.set(d, bod); probes.set(d, pr);
  }
  const props = propSolids(world, cast);
  for (const d of vis) {
    for (const pr of probes.get(d)) {
      if (pr.own) for (const m of bodies.get(d)) if (!(pr.what === "the trunk" && partName(m) === "head") && inside(m, pr.p, pr.what === "the trunk" ? 1.15 : 0.88) && !(pr.what === "a hand" && partName(m) !== "belly" && partName(m) !== "head")) faults.push({ who: d, detail: `${pr.what} passes into its own ${partName(m)}` });
      for (const e of vis) if (e !== d) for (const m of bodies.get(e)) if (inside(m, pr.p, 0.85)) faults.push({ who: d, detail: `${pr.what} passes into doll ${e.n}'s ${partName(m)}` });
      for (const m of props) if (inside(m, pr.p, 0.9)) faults.push({ who: d, detail: `${pr.what} passes into ${describe(m, cast)}` });
    }
  }
  // floating things a story marks with userData.floats (a glowing verse, a thrown flower): their whole volume, not only
  // their centre, must stay clear of every doll, so test the centre and points over 80% of their bounding sphere
  const floaters = [];
  world.scene.traverse((o) => { if (o.isMesh && o.userData && o.userData.floats && shown(o)) floaters.push(o); });
  for (const f of floaters) {
    const sph = new THREE.Box3().setFromObject(f).getBoundingSphere(new THREE.Sphere()), pts = [sph.center.clone()];
    for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(sph.radius * 0.8).add(sph.center)); }
    const name = f.userData.floats === true ? (f.name || "a floating object") : f.userData.floats;
    for (const d of vis) for (const m of bodies.get(d)) if (pts.some((q) => inside(m, q, 1.0))) { faults.push({ who: d, detail: `${name} passes into its ${partName(m)}` }); }
  }
  return faults;
}

let world;
try { world = build(); } catch (e) { console.log(`stage check: ${tag}\nPOSE    FAIL: the world could not be built: ${(e && e.stack) || e}`); process.exit(1); }
const cast = castOf(world);
const crashes = [], frames = [], notes = [], phys = [];
for (const t of times) {
  try { world.poseAt(t); } catch (e) { crashes.push({ t, text: String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ") }); frames.push(null); continue; }
  frames.push(snapshot(world));
  for (const n of look(world, cast, t)) notes.push({ t, ...n });
  world.scene.updateMatrixWorld(true);
  for (const f of physics(world, cast)) phys.push({ t, ...f });
}

// The same frames again in a fresh world and in another order: any difference is state that leaks between frames.
const leaks = [];
if (!crashes.length) {
  const w2 = build(), cast2 = castOf(w2);
  w2.poseAt(0);
  const n = times.length, jump = [7, 11, 13, 17, 19, 23, 29, 31, 37].find((k) => n % k !== 0) || 1;
  let before = 0;
  for (let i = 0; i < n; i++) {
    const k = (i * jump + Math.floor(n / 2)) % n;
    try {
      w2.poseAt(times[k]);
      const diff = difference(snapshot(w2), frames[k]);
      if (diff) leaks.push({ t: times[k], before, what: diff.what, how: diff.how, key: pathOf(diff.o) + "|" + diff.what, name: describe(diff.o, cast2), hint: hintFor(diff.o, cast2), doll: partOf(diff.o, cast2) });
    } catch (e) { leaks.push({ t: times[k], before, what: "pose", how: "", key: "threw", name: "threw when drawn out of order: " + String(e && e.message), hint: "", doll: null }); }
    before = times[k];
  }
}

// ---- report ----
const used = new Set();
console.log(`stage check: ${tag}, ${times.length} frames (every ${STEP} s), ${cast.length} dolls, ${caps.length} captions`);
if (crashes.length) {
  console.log(`POSE    FAIL: the pose threw at ${crashes.length} of ${times.length} times`);
  const seen = new Set();
  for (const k of crashes) { if (seen.has(k.text)) continue; seen.add(k.text); console.log(`  ${fmt(k.t)} s  ${k.text}`); }
  console.log("ORDER   not run (fix the pose first)");
} else {
  console.log("POSE    ok: every frame poses");
  if (!leaks.length) console.log("ORDER   ok: every frame is a function of time alone");
  else {
    console.log(`ORDER   FAIL: ${leaks.length} of ${times.length} frames come out differently when they are not drawn in sequence. Pieces of a render start fresh, so these can pop where pieces join.`);
    const groups = new Map();
    for (const k of leaks) { if (!groups.has(k.key)) groups.set(k.key, []); groups.get(k.key).push(k); }
    let shownLines = 0;
    for (const ks of groups.values()) {
      if (shownLines++ >= 8) { console.log(`  ... and ${groups.size - 8} more`); break; }
      ks.sort((a, b) => a.t - b.t);
      if (ks[0].doll) used.add(ks[0].doll.n);
      const worst = ks.find((k) => k.how.startsWith("moved")) || ks.find((k) => k.how.startsWith("turned")) || ks[0];
      console.log(`  ${span(ks[0].t, ks[ks.length - 1].t)} s  ${ks[0].name}: ${ks[0].what === "place" ? "" : "its " + ks[0].what + " differs, "}${ks.length} frame${ks.length > 1 ? "s" : ""}${worst.how ? ", " + worst.how + " (for example at " + fmt(worst.t) + " s drawn after " + fmt(worst.before) + " s)" : ""}`);
      if (ks[0].hint) console.log(`      fix: ${ks[0].hint}`);
    }
  }
}
// One line per kind of note and stretch of time: first join each doll's consecutive samples, then join dolls that overlap.
const per = [];
for (const n of notes) {
  const key = n.kind + "|" + (n.who ? n.who.n : 0);
  const last = per.find((m) => m.key === key && n.t - m.t1 <= 1.6); // a note that flickers is one note
  if (last) last.t1 = n.t; else per.push({ key, t0: n.t, t1: n.t, ...n });
}
const lines = [];
for (const kind of ["EMPTY", "CUT", "HIDDEN", "CAPTION"]) {
  const mine = per.filter((m) => m.kind === kind).sort((a, b) => a.t0 - b.t0);
  let cur = null;
  for (const m of mine) {
    if (cur && m.t0 <= cur.t1 + 1) { cur.t1 = Math.max(cur.t1, m.t1); cur.items.push(m); } else { cur = { kind, t0: m.t0, t1: m.t1, items: [m] }; lines.push(cur); }
  }
}
lines.sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
{
  const g = new Map();
  for (const f of phys) { const k = f.who.n + "|" + f.detail; if (!g.has(k)) g.set(k, []); g.get(k).push(f.t); }
  if (!g.size) console.log("PHYSICS ok: nothing passes through anything");
  else {
    console.log(`PHYSICS FAIL: ${g.size} overlap${g.size > 1 ? "s" : ""} (a body, a trunk or a hand passing through another body or a prop)`);
    for (const [k, ts] of g) { const [n, detail] = k.split("|"); console.log(`  ${(span(ts[0], ts[ts.length - 1]) + " s").padEnd(13)} doll ${n}: ${detail} (${ts.length} frame${ts.length > 1 ? "s" : ""})`); used.add(Number(n)); }
  }
}
if (!lines.length) console.log("STAGING ok: nothing to note");
else {
  console.log(`STAGING ${lines.length} note${lines.length > 1 ? "s" : ""}: look at these moments in the contact sheet (some may be meant)`);
  for (const l of lines) {
    const who = [...new Map(l.items.map((m) => [m.who ? m.who.n : 0, m])).values()];
    who.forEach((m) => { if (m.who) used.add(m.who.n); if (m.other) used.add(m.other.n); });
    const n = who.length, s = n > 1 ? "s" : "";
    let text;
    if (l.kind === "EMPTY") text = "no figure in frame" + (l.t0 <= 0.2 ? " (from the first frame: check that the hook shows its subject)" : "");
    else if (l.kind === "CUT") text = `${n} head${s} cut by the frame: ` + who.map((m) => `doll ${m.who.n} (${m.detail})`).join(", ");
    else if (l.kind === "HIDDEN") text = `${n} face${s} hidden: ` + who.map((m) => `doll ${m.who.n} ${m.detail}`).join(", ");
    else { const cap = l.items[0].cap, card = cap.kind === "hook" || cap.kind === "end"; text = `${n} head${s} in the caption band (${card ? "a card: keep heads below 40 %" : "keep heads below 28 %"} from the top; "${cap.rows.slice(card ? 1 : 0, card ? 3 : 2).join(" / ")}"): doll${s} ` + who.map((m) => m.who.n).join(", "); }
    console.log(`  ${(span(l.t0, l.t1) + " s").padEnd(13)} ${l.kind.padEnd(8)} ${text}`);
  }
  const at = [...new Set(lines.map((l) => fmt(l.t1 <= 0.2 ? 0.2 : Math.max(0.5, Math.round(((l.t0 + l.t1) / 2) * 2) / 2))))].slice(0, 24).join(",");
  console.log(`  sheet of these moments: ./dod sheets ${process.env.DOD_STAGE_LABEL || "N <code>"} ${at}`);
}
if (used.size) console.log("  the dolls, numbered in the order the story makes them: " + cast.filter((d) => used.has(d.n)).map((d) => `${d.n} = skin ${d.skin}, scale ${fmt(d.root.scale.x)}`).join("; "));
process.exit(crashes.length || leaks.length || phys.length ? 1 : 0);
