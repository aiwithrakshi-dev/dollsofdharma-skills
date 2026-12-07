// Checks on the 3D engine that need no browser: run by tests/test_core.py through node.
import * as stage from "../engine/world/stage.js";
import * as dolls from "../engine/world/dolls.js";

const fail = (m) => { console.log("FAIL " + m); process.exitCode = 1; };
const need = (mod, names, where) => names.forEach((n) => typeof mod[n] === "function" || fail(`${where} does not export ${n}`));
need(stage, ["makeStage", "makeTree", "makeRiver", "makeSea", "makeVessel", "makeKunda", "makeCradle", "makeRam", "makeGaruda", "place", "face", "arms", "pray", "bow", "walk", "stride", "gaze", "setEyes", "idle", "reset"], "stage.js");
need(dolls, ["makeDoll", "makeCrown", "makeBow", "makeArrow", "makeMace", "makeAxe", "makeTrident", "makeWarrior", "makeMonkey", "addHeads"], "dolls.js");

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
console.log(process.exitCode ? "engine check failed" : "engine ok");
