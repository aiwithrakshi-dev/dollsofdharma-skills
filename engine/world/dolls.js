// The cast: lathe-turned dolls in the Channapatna and Dasara-gombe tradition, here as the
// warriors of Kurukshetra.
// Every doll faces +Z and stands on y = 0. Parts that act are returned by name.
import { THREE, C, dollCoat as lacquer, paint, metal, turned, ball, cyl, box, group } from "./kit.js";

const INK = lacquer(C.ink);
const WHITE = lacquer(0xfff6e6);
const GOLD = metal(C.gold);

const capGeo = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.42);
const armGeo = new THREE.CapsuleGeometry(0.085, 0.46, 4, 10);
const smileGeo = new THREE.TorusGeometry(0.1, 0.016, 6, 12, Math.PI * 0.62);

// ---- the face ---------------------------------------------------------------------------
// A doll's mouth is the same lacquered arc as before, with three more shapes it can turn into: a straight line, the
// arc turned down, and the set mouth a stern doll has always had. The brows, the open mouth and the width of the eyes
// are separate small parts. A face is a handful of numbers (a mood), and setFace() draws it; express() in stage.js
// blends from one mood to another.
const MOUTH_ARC = Math.PI * 0.62, MOUTH_TUBE = 6, MOUTH_SEG = 12;
const RZ_SMILE = Math.PI + (Math.PI - MOUTH_ARC) / 2, RZ_FROWN = (Math.PI - MOUTH_ARC) / 2;
const mouthGeo = (() => {
  const g = smileGeo.clone();
  const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
  const flatP = new Float32Array(n * 3), flatN = new Float32Array(n * 3), downP = new Float32Array(n * 3), downN = new Float32Array(n * 3), frownP = new Float32Array(n * 3), frownN = new Float32Array(n * 3);
  const smileM = new THREE.Matrix4().compose(new THREE.Vector3(0, -0.085, 0.395), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, RZ_SMILE)), new THREE.Vector3(1, 1, 1));
  const frownM = new THREE.Matrix4().compose(new THREE.Vector3(0, -0.235, 0.38), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0, RZ_FROWN)), new THREE.Vector3(1, 1, 1));
  const toFrown = smileM.clone().invert().multiply(frownM); // the stern mouth, seen from where the smile is mounted
  const unroll = new THREE.Matrix4().makeRotationZ(-RZ_SMILE);
  const v = new THREE.Vector3();
  for (let j = 0; j <= MOUTH_TUBE; j++) {
    for (let i = 0; i <= MOUTH_SEG; i++) {
      const k = j * (MOUTH_SEG + 1) + i;
      // straight: the same width, level, the tube's ring upright
      const a = RZ_SMILE + (i / MOUTH_SEG) * MOUTH_ARC, r = (j / MOUTH_TUBE) * Math.PI * 2;
      v.set(0.1 * Math.cos(a), -0.08 - 0.016 * Math.cos(r), 0.016 * Math.sin(r)).applyMatrix4(unroll).toArray(flatP, k * 3);
      v.set(0, -Math.cos(r), Math.sin(r)).transformDirection(unroll).toArray(flatN, k * 3);
      // turned down: the smile's own arc the other way up, in the same place on the face
      v.set(0.1 * Math.cos(a) - 0.016 * Math.cos(r) * Math.cos(a), -0.156 - 0.1 * Math.sin(a) + 0.016 * Math.cos(r) * Math.sin(a), 0.016 * Math.sin(r)).applyMatrix4(unroll).toArray(downP, k * 3);
      v.set(-Math.cos(r) * Math.cos(a), Math.cos(r) * Math.sin(a), Math.sin(r)).transformDirection(unroll).toArray(downN, k * 3);
      // stern: the old stern arc, vertex for vertex (left stays left, the outside of the tube stays outside)
      const q = (((3 - j) % MOUTH_TUBE) + MOUTH_TUBE) % MOUTH_TUBE * (MOUTH_SEG + 1) + (MOUTH_SEG - i);
      v.fromBufferAttribute(pos, q).applyMatrix4(toFrown).toArray(frownP, k * 3);
      v.fromBufferAttribute(nor, q).transformDirection(toFrown).toArray(frownN, k * 3);
    }
  }
  g.morphAttributes.position = [new THREE.BufferAttribute(flatP, 3), new THREE.BufferAttribute(downP, 3), new THREE.BufferAttribute(frownP, 3)];
  g.morphAttributes.normal = [new THREE.BufferAttribute(flatN, 3), new THREE.BufferAttribute(downN, 3), new THREE.BufferAttribute(frownN, 3)];
  return g;
})();
const gapeLowGeo = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
const gapeTopGeo = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const browGeo = new THREE.BoxGeometry(0.15, 0.035, 0.03);
const toothGeo = new THREE.BoxGeometry(1, 1, 1);
const BROW_Y = 0.135, BROW_X = 0.155, BROW_Z = 0.385 - Math.sqrt(0.42 * 0.42 - BROW_X * BROW_X - BROW_Y * BROW_Y);

// The moods. curve: the mouth, 1 a smile, 0 a straight line, -1 turned down. width: the mouth's width. open: how far
// the mouth is open (0 shut) and round: its shape (1 an O, 0 a wide laugh with teeth). brow: 0 no brows, 1 drawn in;
// tilt: their slope, plus = inner ends down (anger), minus = inner ends up (worry, grief); lift: how far they are
// raised. eyes: the eyes' height, 1 as built, more for wide eyes, less for narrowed ones. set: 1 = the old stern
// mouth, which sits low and half sunk into the face (only `stern` uses it).
// `stern` is the face a doll made with stern: true has always had, kept exactly. Its brows slope up in the middle and
// its mouth hardly shows, so it reads as troubled rather than fierce: for a fierce face use `anger`.
export const MOODS = {
  joy: { curve: 1, width: 1, open: 0, round: 1, brow: 0, tilt: 0, lift: 0, eyes: 1, set: 0 },
  calm: { curve: 0.2, width: 0.9, open: 0, round: 1, brow: 0, tilt: 0, lift: 0, eyes: 1, set: 0 },
  stern: { curve: -1, width: 1, open: 0, round: 1, brow: 1, tilt: -0.42, lift: 0, eyes: 1, set: 1 },
  anger: { curve: -1, width: 1, open: 0, round: 1, brow: 1, tilt: 0.46, lift: 0.012, eyes: 0.78, set: 0 },
  grief: { curve: -1.1, width: 0.9, open: 0, round: 1, brow: 1, tilt: -0.55, lift: 0.02, eyes: 0.5, set: 0 },
  fear: { curve: -0.6, width: 0.5, open: 0.55, round: 1, brow: 1, tilt: -0.36, lift: 0.045, eyes: 1.35, set: 0 },
  wonder: { curve: 0.1, width: 0.6, open: 0.8, round: 1, brow: 1, tilt: -0.1, lift: 0.065, eyes: 1.4, set: 0 },
  laugh: { curve: 1.2, width: 1.1, open: 1, round: 0, brow: 0, tilt: 0, lift: 0, eyes: 0.2, set: 0 },
};

// Draw a face from a mood's numbers. Stories call express() in stage.js; this is the part that moves the pieces.
export function setFace(d, p) {
  const f = d.face;
  if (!f) return;
  const c = Math.max(-1.3, Math.min(1.3, p.curve)), old = Math.max(0, Math.min(1, p.set || 0));
  f.mouth.morphTargetInfluences[0] = (1 - old) * (c >= 0 ? 1 - c : 1 + c); // straight
  f.mouth.morphTargetInfluences[1] = (1 - old) * (c >= 0 ? 0 : -c); // turned down
  f.mouth.morphTargetInfluences[2] = old; // the old stern mouth
  f.lips.scale.x = p.width;
  const o = Math.max(0, Math.min(1, p.open)), rd = Math.max(0, Math.min(1, p.round));
  f.gape.visible = o > 0.02;
  if (f.gape.visible) {
    const w = (0.086 - 0.036 * rd) * (0.55 + 0.45 * o), h = (0.056 + 0.004 * rd) * o;
    f.low.scale.set(w, h, 0.014);
    f.top.scale.set(w, Math.max(0.004, h * (0.12 + 0.88 * rd)), 0.014);
    f.inner.position.y = 0.024 * (1 - rd);
    f.teeth.visible = rd < 0.5 && o > 0.3;
    f.teeth.scale.set(w * 1.5, 0.02 * o, 0.012);
  }
  const show = Math.max(0, Math.min(1, p.brow));
  for (const b of f.brows) {
    b.visible = show > 0.02;
    const y = BROW_Y + p.lift;
    b.position.set(b.userData.side * BROW_X, y, Math.sqrt(Math.max(0.02, 0.42 * 0.42 - BROW_X * BROW_X - y * y)) + BROW_Z); // it rides the curve of the head
    b.rotation.z = b.userData.side * p.tilt;
    b.scale.set(1, show, 1);
  }
  d._wide = p.eyes;
  for (const e of f.eyes) e.scale.y = Math.max(0.006, 0.066 * (d._open ?? 1) * p.eyes);
  f.now = p;
}

function arm(side, skin, y) {
  const g = new THREE.Group();
  g.position.set(side * 0.53, y, 0);
  const a = new THREE.Mesh(armGeo, skin);
  a.position.y = -0.3;
  a.castShadow = true;
  const hand = ball(0.115, skin, 0, -0.62, 0);
  const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 6, 14), GOLD);
  bangle.rotation.x = Math.PI / 2;
  bangle.position.y = -0.5;
  hand.userData.part = "hand";
  a.userData.part = "arm";
  g.add(a, hand, bangle);
  g.rotation.z = side * 0.22;
  g.userData.rest = side * 0.22;
  return g;
}

export function makeCrown(s = 1) {
  const g = new THREE.Group();
  const body = turned(
    [
      // a stepped temple crown, tier on tier, as on the profile doll
      [0.37, 0], [0.405, 0.05], [0.39, 0.1], [0.345, 0.12], [0.335, 0.2], [0.3, 0.22], [0.29, 0.3], [0.25, 0.32],
      [0.24, 0.4], [0.2, 0.42], [0.19, 0.5], [0.15, 0.52], [0.14, 0.6], [0.1, 0.62], [0.09, 0.7], [0.075, 0.74],
      [0.1, 0.78], [0, 0.84],
    ],
    GOLD,
    40,
  );
  g.add(ball(0.085, INK, 0, 0.88, 0)); // the black lacquer knob on top
  const jewel = ball(0.07, lacquer(C.vermilion), 0, 0.2, 0.32);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.035, 6, 20), lacquer(C.maroon));
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.05;
  g.add(body, jewel, band);
  g.scale.setScalar(s);
  return g;
}

// A bow held upright; the grip is the origin, the string sits behind it on -Z.
export function makeBow(R = 1.0) {
  const g = new THREE.Group();
  const arc = (100 * Math.PI) / 180;
  const limb = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 8, 24, arc), lacquer(C.wood));
  limb.rotation.z = -arc / 2;
  limb.castShadow = true;
  const holder = new THREE.Group();
  holder.rotation.y = -Math.PI / 2;
  holder.position.z = -R;
  holder.add(limb);
  g.add(holder);
  const grip = cyl(0.05, 0.05, 0.22, lacquer(C.vermilion), 0, 0, 0, 10);
  g.add(grip);
  const tipY = R * Math.sin(arc / 2);
  const tipZ = R * Math.cos(arc / 2) - R;
  const strGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 6);
  const sMat = paint(0xfff1cf);
  const s1 = new THREE.Mesh(strGeo, sMat);
  const s2 = new THREE.Mesh(strGeo, sMat);
  g.add(s1, s2);
  const up = new THREE.Vector3(0, 1, 0);
  const v = new THREE.Vector3();
  const nock = new THREE.Vector3();
  // draw 0..1 pulls the string back; returns the nock point in bow space.
  g.userData.setDraw = (d) => {
    nock.set(0, 0, tipZ - d * 0.62);
    for (const [s, y] of [
      [s1, tipY],
      [s2, -tipY],
    ]) {
      v.set(0, y, tipZ).sub(nock);
      const len = v.length();
      s.scale.set(1, len, 1);
      s.position.copy(nock).addScaledVector(v, 0.5);
      s.quaternion.setFromUnitVectors(up, v.normalize());
    }
    holder.scale.set(1 + d * 0.12, 1 - d * 0.05, 1);
    return nock;
  };
  g.userData.setDraw(0);
  return g;
}

export function makeArrow() {
  // Points along +Z, origin at the nock.
  const g = new THREE.Group();
  const shaft = cyl(0.022, 0.022, 1.3, lacquer(C.wood), 0, 0, 0.65, 8);
  shaft.rotation.x = Math.PI / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 10), GOLD);
  head.rotation.x = Math.PI / 2;
  head.position.z = 1.4;
  head.castShadow = true;
  const fl = lacquer(C.vermilion);
  const f1 = box(0.2, 0.012, 0.26, fl, 0, 0, 0.14);
  const f2 = box(0.012, 0.2, 0.26, fl, 0, 0, 0.14);
  g.add(shaft, head, f1, f2);
  return g;
}

// The basic royal doll. `o` picks colours and trim.
export function makeDoll(o) {
  const skin = lacquer(o.skin);
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  const squash = new THREE.Group();
  root.add(tilt);
  tilt.add(squash);

  const w = o.female ? 1.08 : 1;
  const lower = turned(
    [
      [0, 0],
      [0.6 * w, 0],
      [0.645 * w, 0.05],
      [0.62 * w, 0.15],
      [0.53, 0.5],
      [0.45, 0.82],
    ],
    lacquer(o.lower),
  );
  const hem = turned(
    [
      [0.62 * w, 0.15],
      [0.635 * w, 0.2],
      [0.6 * w, 0.27],
    ],
    o.hem ? lacquer(o.hem) : GOLD,
  );
  hem.scale.set(1.012, 1, 1.012);
  const sash = turned(
    [
      [0.45, 0.82],
      [0.495, 0.86],
      [0.495, 0.96],
      [0.44, 1.0],
    ],
    o.band ? lacquer(o.band) : GOLD,
  );
  const torso = turned(
    [
      [0.44, 1.0],
      [0.5, 1.16],
      [0.52, 1.3],
      [0.44, 1.46],
      [0.27, 1.55],
      [0.2, 1.6],
      [0, 1.6],
    ],
    o.upper ? lacquer(o.upper) : skin,
  );
  lower.userData.part = "skirt";
  torso.userData.part = "torso";
  squash.add(lower, hem, sash, torso);

  const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 8, 22), GOLD);
  necklace.rotation.x = Math.PI / 2 + 0.25;
  necklace.position.set(0, 1.47, 0.05);
  squash.add(necklace);
  if (o.sashAcross) {
    // The cloth worn across the chest.
    const s = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 24), lacquer(o.sashAcross));
    s.rotation.set(Math.PI / 2 - 0.2, 0.75, 0);
    s.scale.set(1, 1, 1.25);
    s.position.set(0, 1.2, 0);
    squash.add(s);
  }

  // Head
  // The neck carries the head: idle() turns the neck, stories turn the head, so the two never fight.
  const neck = new THREE.Group();
  neck.position.y = 1.98;
  squash.add(neck);
  const head = new THREE.Group();
  neck.add(head);
  const skull = ball(0.42, skin);
  skull.userData.part = "head";
  head.add(skull);
  const hairMat = o.hair ? lacquer(o.hair) : INK;
  const hair = new THREE.Mesh(capGeo, hairMat);
  hair.scale.setScalar(0.44);
  hair.rotation.x = -0.42;
  hair.castShadow = true;
  head.add(hair);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eye = ball(1, INK, sx * 0.15, 0.03, 0.385);
    eye.scale.set(0.05, 0.066, 0.03);
    head.add(eye);
    eyes.push(eye);
    const ear = ball(0.1, skin, sx * 0.4, -0.02, 0.0); // round turned ears, as on the profile doll
    ear.scale.set(0.062, 0.1, 0.09);
    head.add(ear);
    head.add(ball(0.05, GOLD, sx * 0.43, -0.15, 0.03));
  }
  // The face that can change: a mouth with four shapes, two brows, an open mouth with teeth. See MOODS and setFace.
  const lips = new THREE.Group();
  const mouth = new THREE.Mesh(mouthGeo, lacquer(C.maroon));
  mouth.rotation.set(0.25, 0, RZ_SMILE);
  mouth.position.set(0, -0.085, 0.395);
  lips.add(mouth);
  const brows = [-1, 1].map((sx) => {
    const brow = new THREE.Mesh(browGeo, INK);
    brow.receiveShadow = true;
    brow.userData.side = sx;
    head.add(brow);
    return brow;
  });
  // the open mouth sits on the skin, or on the beard when there is one (a beard covers the lips)
  const gape = new THREE.Group(), inner = new THREE.Group();
  if (o.beard) { gape.position.set(0, -0.2, 0.441); gape.rotation.x = -0.16; } else { gape.position.set(0, -0.165, 0.384); gape.rotation.x = 0.4; }
  const dark = paint(o.beard ? 0x9a2428 : 0x4a0c14, 0.9); // matt, so it reads as a hollow and not as a bead
  const low = new THREE.Mesh(gapeLowGeo, dark), top = new THREE.Mesh(gapeTopGeo, dark);
  const teeth = new THREE.Mesh(toothGeo, WHITE);
  teeth.position.set(0, -0.012, 0.01);
  inner.add(low, top, teeth);
  gape.add(inner);
  head.add(lips, gape);
  if (o.tilak === "line") {
    const t = ball(1, lacquer(C.vermilion), 0, 0.2, 0.37);
    t.scale.set(0.03, 0.085, 0.03);
    head.add(t);
  } else if (o.tilak === "dot") {
    head.add(ball(0.042, lacquer(C.vermilion), 0, 0.17, 0.385));
  }
  if (o.bun) head.add(ball(0.17, hairMat, 0, 0.47, -0.08));
  if (o.blindfold) {
    // Gandhari's blindfold (v3.2, 12 Dec 2026): a band of silk round the head over the eyes, knotted at the back with
    // two short tails. o.blindfold is its colour. The eyes stay under it, so setEyes() and moods do not show through.
    const silk = lacquer(o.blindfold);
    const bf = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.06, 8, 30), silk);
    band.rotation.x = Math.PI / 2; band.scale.set(1, 1, 1.7); band.position.y = 0.035;
    const knot = ball(0.07, silk, 0, 0.04, -0.43);
    bf.add(band, knot);
    for (const sx of [-1, 1]) { const tail = cyl(0.035, 0.02, 0.36, silk, sx * 0.06, -0.13, -0.45, 8); tail.rotation.set(0.15, 0, sx * 0.25); bf.add(tail); }
    bf.userData.part = "blindfold";
    head.add(bf);
    root.userData.blindfold = bf;
  }
  if (o.beard) {
    const b = ball(1, lacquer(o.beard), 0, -0.27, 0.25);
    b.scale.set(0.27, 0.3, 0.2);
    head.add(b);
    const m = ball(1, lacquer(o.beard), 0, -0.07, 0.4);
    m.scale.set(0.2, 0.045, 0.05);
    head.add(m);
    // The beard used to cover the lips, so a bearded doll's smile or frown never showed. The mouth now sits out on
    // the beard, just under the moustache, in a colour that stands off it (dark on a pale beard, pale on a dark one).
    lips.position.set(0, -0.035, 0.095);
    const bc = new THREE.Color(o.beard), lum = 0.3 * bc.r + 0.59 * bc.g + 0.11 * bc.b;
    mouth.material = lacquer(lum > 0.35 ? C.maroon : 0xe8a080);
  }
  if (o.female) {
    const braid = cyl(0.07, 0.12, 0.95, INK, 0, -0.5, -0.4, 10);
    braid.rotation.x = 0.12;
    head.add(braid);
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 6, 20, Math.PI), GOLD);
    tiara.rotation.set(-0.75, 0, 0);
    tiara.position.set(0, 0.2, 0.05);
    head.add(tiara, ball(0.06, GOLD, 0, 0.42, 0.2));
  }
  const crownSlot = new THREE.Object3D();
  crownSlot.position.y = 0.3;
  head.add(crownSlot);

  const armL = arm(1, skin, 1.38); // the doll's own left, on +X
  const armR = arm(-1, skin, 1.38);
  squash.add(armL, armR);

  const s = o.scale || 1;
  root.scale.setScalar(s);
  // face: the mood the doll wears at rest. stern: true is the old way to ask for MOODS.stern.
  const base = (typeof o.face === "string" ? MOODS[o.face] : o.face) || (o.stern ? MOODS.stern : MOODS.joy);
  // names for the parts, so a tool can find the cast in a scene and say which part it means (scripts/stagecheck.mjs)
  root.userData.doll = true;
  head.userData.head = true;
  for (const [part, name] of [[root, "where it stands"], [tilt, "lean"], [squash, "squash"], [neck, "neck"], [head, "head"], [armL, "left arm"], [armR, "right arm"], [mouth, "mouth"], [gape, "open mouth"], [eyes[0], "eye"], [eyes[1], "eye"], [brows[0], "brow"], [brows[1], "brow"]]) part.userData.part = name;
  const d = { root, tilt, squash, neck, head, armL, armR, crownSlot, scale: s, blindfold: root.userData.blindfold || null, face: { lips, mouth, gape, inner, low, top, teeth, brows, eyes, base, now: null } };
  setFace(d, base);
  return d;
}

// Nine more heads for a ten-headed king: smaller heads fanned out on both sides of the doll's own, four on its right
// and five on its left, each a little higher and further back than the last, with the same skin, hair and brows.
// They sit on the neck, so they turn and nod with the doll's own head. Returns the nine groups, innermost first.
export function addHeads(d, { skin, hair = C.ink, stern = true, crown = true } = {}) {
  const sk = lacquer(skin), hm = lacquer(hair), out = [];
  for (const sx of [-1, 1]) {
    for (let i = 0; i < (sx < 0 ? 4 : 5); i++) {
      const g = new THREE.Group(), r = 0.3 - i * 0.022;
      g.add(ball(r, sk));
      const cap = new THREE.Mesh(capGeo, hm);
      cap.scale.setScalar(r * 1.05); cap.rotation.x = -0.42;
      g.add(cap);
      for (const ex of [-1, 1]) { const e = ball(1, INK, ex * r * 0.36, r * 0.07, r * 0.92); e.scale.set(r * 0.12, r * 0.16, r * 0.07); g.add(e); }
      if (stern) for (const ex of [-1, 1]) { const b = box(r * 0.36, r * 0.085, 0.02, INK, ex * r * 0.37, r * 0.32, r * 0.92); b.rotation.z = -ex * 0.42; b.castShadow = false; g.add(b); }
      if (crown) { const c = makeCrown(r * 1.9); c.position.y = r * 0.7; g.add(c); }
      g.position.set(sx * (0.6 + i * 0.4), 0.02 + i * 0.05, -0.1 - i * 0.12);
      g.rotation.y = sx * (0.1 + i * 0.07);
      d.head.add(g);
      out.push(g);
    }
  }
  return out;
}

// A second pair of arms for a four-armed figure (v3.3, 14 Dec 2026): Vishnu's gatekeepers Jaya and Vijaya, and later
// any deity whose images have four arms. The pair sits a little behind and above the doll's own arms and is raised out
// to the sides, so its two hands rest beside the head and below the crown, the way temple images hold the conch and the
// discus. Same skin and bangles as the doll; the hands carry part "hand", so the PHYSICS check probes them like any hand.
// `left` and `right` are objects to hold (makeConch, makeChakra(...).root): they are set upright in the raised hands.
// `raiseArms(d, u)` lowers them (0: hanging behind the first pair) or raises them (1, the rest); reset() puts them at 1.
export function addArms(d, { skin, left = null, right = null } = {}) {
  const sk = lacquer(skin);
  const pair = [];
  for (const sx of [1, -1]) {
    const a = arm(sx, sk, 1.46);
    a.position.set(sx * 0.47, 1.46, -0.16);
    a.userData.part = sx > 0 ? "upper left arm" : "upper right arm";
    const held = sx > 0 ? left : right;
    if (held) { const hold = new THREE.Group(); hold.position.set(0, -0.68, 0.04); hold.rotation.z = -sx * 2.3; hold.add(held); a.add(hold); }
    d.squash.add(a);
    pair.push(a);
  }
  [d.armL2, d.armR2] = pair;
  raiseArms(d, 1);
  return pair;
}
export function raiseArms(d, u = 1) {
  if (!d.armL2) return;
  d.armL2.rotation.set(-0.25 * u, 0, 0.3 + 2.0 * u);
  d.armR2.rotation.set(-0.25 * u, 0, -0.3 - 2.0 * u);
}
// A conch (shankha): a white spiral shell, its point up when held in a raised hand of addArms.
export function makeConch(s = 1) {
  const g = new THREE.Group();
  const shell = turned([[0, -0.22], [0.08, -0.18], [0.13, -0.06], [0.12, 0.06], [0.08, 0.16], [0.03, 0.24], [0, 0.26]], lacquer(0xfbf6ea), 24);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16), lacquer(0xf2c8b0));
  lip.position.y = -0.12; lip.rotation.x = Math.PI / 2;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.018, 6, 16), GOLD);
  band.rotation.x = Math.PI / 2;
  g.add(shell, lip, band);
  g.scale.setScalar(s);
  return g;
}

// A mace: grip at the origin, head up along +Y.
export function makeMace(len = 1.2, headHex = C.gold) {
  const mace = new THREE.Group();
  mace.add(cyl(0.045, 0.045, len, GOLD, 0, len / 2 - 0.1, 0, 10));
  const top = ball(0.3, metal(headHex), 0, len, 0);
  top.scale.set(0.3, 0.34, 0.3);
  mace.add(top, ball(0.09, lacquer(C.vermilion), 0, len + 0.38, 0), ball(0.08, GOLD, 0, -0.12, 0));
  return mace;
}

// A monkey (vanara) built on the basic doll: brown fur, a pale muzzle, round ears and a curling tail.
// Options: fur, face (the muzzle and inner ears), lower, hem, band, sashAcross, scale. `tail` is returned for wagging.
export function makeMonkey(o = {}) {
  const fur = o.fur || 0x9a6a3c;
  const d = makeDoll({ skin: fur, hair: o.hair || 0x6a4424, lower: o.lower || C.sindoor, hem: o.hem, band: o.band, sashAcross: o.sashAcross, scale: o.scale || 1 });
  const pale = lacquer(o.face || 0xf0cfa0), furM = lacquer(fur);
  const mz = ball(1, pale, 0, -0.17, 0.3);
  mz.scale.set(0.25, 0.15, 0.17);
  // the grin is the doll's own mouth moved out onto the muzzle, so a monkey's face can change like any other
  d.face.lips.position.set(0, -0.055, 0.06);
  d.face.gape.position.set(0, -0.215, 0.462);
  d.face.gape.rotation.x = 0.3;
  d.head.add(mz, ball(0.035, INK, 0, -0.08, 0.46));
  for (const sx of [-1, 1]) d.head.add(ball(0.16, furM, sx * 0.43, 0.2, -0.02), ball(0.085, pale, sx * 0.45, 0.2, 0.07));
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 20, Math.PI * 1.25), furM);
  tail.position.set(0, 0.62, -0.6);
  tail.rotation.set(0, Math.PI / 2, -0.4);
  tail.castShadow = true;
  d.squash.add(tail);
  d.tail = tail;
  return d;
}

// Ganesha: the basic doll with an elephant's head. Two domes over the brow, two wide ears that fan, two tusks, a pot
// belly, and a trunk of eight turned segments that hangs and curls and can be lifted. poseTrunk(g, lift, curl, side)
// bends it; breakTusk(g, broken) takes the tip off his left tusk (the doll's own left, +X); fanEars(g, u) spreads the
// ears. idle() in stage.js sways the trunk and fans the ears a little, from the pose the shot set, and reset() puts
// the trunk, the ears and the tusk back. The doll's own mouth is under the trunk, so it is put away: the eyes and
// brows carry his moods. Options: skin, lower, upper (bare skin if not given), hem, band, sashAcross, tusk, scale.
const TRUNK_N = 14, TRUNK_L = 0.074;
export function makeGanesha(o = {}) {
  const sk = o.skin || 0xf2a77a;
  const d = makeDoll({ skin: sk, hair: sk, lower: o.lower || C.vermilion, upper: o.upper || sk, hem: o.hem, band: o.band, sashAcross: o.sashAcross, tilak: "line", scale: o.scale || 1 });
  const S = lacquer(sk), IV = lacquer(o.tusk || 0xfbf3e2), PINK = lacquer(o.inner || 0xf2a0a0);
  // the brow: two domes over the eyes, as on an elephant's head
  for (const sx of [-1, 1]) { const b = ball(1, S, sx * 0.17, 0.27, 0.06); b.scale.set(0.23, 0.2, 0.22); d.head.add(b); }
  d.face.lips.visible = false;
  d.face.gape.position.set(0, -0.3, 0.3);
  // the ears: flat discs beside the head, hinged at the head, pink inside
  const ears = [-1, 1].map((sx) => {
    const hinge = new THREE.Group();
    hinge.position.set(sx * 0.3, 0.0, -0.06);
    const ear = ball(1, S, sx * 0.3, -0.04, 0); ear.scale.set(0.32, 0.4, 0.05);
    const inner = ball(1, PINK, sx * 0.3, -0.06, 0.025); inner.scale.set(0.24, 0.31, 0.03);
    hinge.add(ear, inner);
    hinge.userData.side = sx; hinge.userData.part = "ear";
    d.head.add(hinge);
    return hinge;
  });
  // The face of an elephant, as in temple images (owner, 10 Dec 2026: the first trunk read as something it must never
  // look like). The trunk grows out of a broad bridge between the eyes, hangs long and thick down over the chest, tapers
  // the whole way and curls to his left at the tip. Skin colour only: no coloured rings, no ball on the tip. Two small
  // curved ivory tusks come out at the sides of the trunk's root, pointing down and outward, never forward.
  const bridge = ball(1, S, 0, -0.04, 0.33); bridge.scale.set(0.2, 0.24, 0.14);
  d.head.add(bridge);
  const lip = ball(1, lacquer(o.lip || 0xe58a72), 0, -0.3, 0.27); lip.scale.set(0.1, 0.045, 0.07); // lower lip under the trunk
  d.head.add(lip);
  const tusks = {};
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(sx * 0.14, -0.19, 0.36);
    g.rotation.set(-1.05, 0, sx * 0.35); // forward and down, a little out: never sideways like horns, never into the chest
    const root = ball(0.042, IV, 0, 0, 0);
    const stub = cyl(0.04, 0.034, 0.08, IV, 0, -0.04, 0, 16);
    const tip = cyl(0.034, 0.006, 0.12, IV, 0, -0.14, 0, 16);
    const scar = ball(0.035, lacquer(0xe9dcc4), 0, -0.08, 0); scar.scale.y = 0.35; scar.visible = false;
    g.add(root, stub, tip, scar);
    g.userData.part = "tusk";
    d.head.add(g);
    if (sx > 0) { tusks.L = g; tusks.tipL = tip; tusks.scarL = scar; } else tusks.R = g;
  }
  // four arms, as in his images: the two raised behind hold the noose (pasha) and the goad (ankusha)
  const upper = [];
  for (const sx of [-1, 1]) {
    const a = arm(sx, S, 1.62);
    a.position.z = -0.12;
    a.rotation.set(-0.35, 0, sx * 1.05);
    a.userData.rest = sx * 1.05;
    if (sx > 0) {
      const noose = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 24), lacquer(0xc98a3a)); noose.position.set(0, -0.74, 0.02);
      a.add(noose);
    } else {
      const goad = new THREE.Group();
      goad.add(cyl(0.018, 0.018, 0.5, GOLD, 0, 0, 0, 8));
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 14, Math.PI * 1.2), GOLD); hook.position.set(0.07, 0.25, 0);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 10), GOLD); spike.position.y = 0.3;
      goad.add(hook, spike); goad.position.set(0, -0.7, 0.04);
      a.add(goad);
    }
    d.squash.add(a);
    upper.push(a);
  }
  // the trunk: a chain of tapering turned segments, each hinged at the end of the one before
  const trunk = [];
  let parent = d.head;
  const rad = (k) => 0.135 - 0.1 * Math.pow(k / TRUNK_N, 0.85);
  for (let i = 0; i < TRUNK_N; i++) {
    const r0 = rad(i), r1 = rad(i + 1);
    const j = new THREE.Group();
    j.position.set(0, i === 0 ? -0.1 : -TRUNK_L, i === 0 ? 0.37 : 0);
    j.add(ball(r0, S), cyl(r0, r1, TRUNK_L, S, 0, -TRUNK_L / 2, 0, 16));
    j.userData.part = "trunk";
    parent.add(j);
    trunk.push(j);
    parent = j;
  }
  parent.add(ball(rad(TRUNK_N) * 1.05, S, 0, -TRUNK_L, 0));
  // the pot belly
  const belly = ball(1, S, 0, 1.13, 0.15); belly.scale.set(0.48, 0.42, 0.4);
  belly.userData.part = "belly";
  d.squash.add(belly);
  Object.assign(d, { trunk, ears, tusks, belly, upperArms: upper, elephant: true });
  poseTrunk(d);
  fanEars(d, 0);
  return d;
}

// Bend Ganesha's trunk. lift 0 hangs it over the belly, 1 raises it forward and up over the head (lifting, whirling);
// curl rolls the tip in and up (0.5 is the resting curl), side swings the tip to his left (+1) or right (-1), sway is
// a small swing added on top (idle() uses it). Every value is set, never added, so it does not accumulate.
export function poseTrunk(d, lift = 0, curl = 0.5, side = 1, sway = 0) {
  if (!d.trunk) return;
  d.trunkPose = { lift, curl, side };
  const N = d.trunk.length;
  d.trunk.forEach((j, i) => {
    // rest (owner, 10 Dec 2026: it must never pass into the belly): the root leans out and down at about 45 degrees
    // for six segments, turns straight down in front of the pot belly, and the last four segments curl out to his
    // left and up. The path clears the belly by the trunk's own thickness; the PHYSICS stage check proves it.
    let rx = i === 0 ? -1.0 : i === 6 ? 0.88 : 0;
    const tip = i >= N - 4 ? 1 : 0;
    rx -= tip * curl * 0.42;
    rx -= lift * (i === 0 ? 0.9 : i < 7 ? 0.18 : 0.12);
    const rz = tip * side * curl * 0.62 + sway * 0.05 * (i < 6 ? 0.3 : 1);
    j.rotation.set(rx, 0, rz);
  });
}
// Spread the ears (u 0 at rest, 1 wide, as when he is roused).
export function fanEars(d, u = 0) {
  if (!d.ears) return;
  d.earPose = u;
  for (const h of d.ears) h.rotation.set(0, -h.userData.side * (0.28 - 0.5 * u), 0);
}
// Ganesha's left tusk loses its tip (broken true) or has it back (false).
export function breakTusk(d, broken = true) {
  if (!d.tusks) return;
  d.tusks.tipL.visible = !broken;
  d.tusks.scarL.visible = broken;
}

// A battle axe (parashu): grip at the origin, head up along +Y, the blade curving out towards +X.
export function makeAxe(len = 1.5) {
  const g = new THREE.Group();
  g.add(cyl(0.04, 0.045, len, lacquer(C.wood), 0, len / 2 - 0.15, 0, 8), ball(0.06, GOLD, 0, len - 0.12, 0));
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 22, 1, false, 0, Math.PI), metal(0xdfe6ee, 0.25));
  blade.rotation.x = Math.PI / 2;
  blade.position.set(0.03, len - 0.42, 0);
  blade.castShadow = true;
  g.add(blade);
  return g;
}

// Indra's thunderbolt (vajra): a short gold grip at the origin along Y, and at each end a cluster of four prongs that
// bow out and meet at a point round a central spike. About 1.5 long at s 1. Hold it in a hand by its grip
// (hand at y -0.62 of an arm), or stand it in the air; give it a makeGlow() behind it for a halo.
export function makeVajra(s = 1) {
  const root = new THREE.Group(), G = metal(C.gold, 0.28);
  root.add(cyl(0.055, 0.055, 0.42, G, 0, 0, 0, 12), ball(0.08, lacquer(C.vermilion), 0, 0, 0));
  for (const sy of [-1, 1]) {
    const end = new THREE.Group();
    end.add(ball(0.11, G, 0, 0.27, 0));
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.46, 10), G);
    spike.position.y = 0.52;
    end.add(spike);
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 6, 14, Math.PI), G);
      const arm = new THREE.Group();
      p.rotation.z = Math.PI / 2; p.position.y = 0.5;
      arm.add(p); arm.rotation.y = (k * Math.PI) / 2 + Math.PI / 4;
      end.add(arm);
    }
    end.scale.y = sy;
    root.add(end);
  }
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  root.scale.setScalar(s);
  return { root };
}

// A trident (trishula): grip at the origin, the three prongs up along +Y.
export function makeTrident(len = 2.4) {
  const g = new THREE.Group();
  g.add(cyl(0.035, 0.035, len, GOLD, 0, len / 2 - 0.5, 0, 8), cyl(0.03, 0.03, 0.62, GOLD, 0, len - 0.5, 0, 6).rotateZ(Math.PI / 2));
  for (const [x, h] of [[-0.3, 0.42], [0, 0.6], [0.3, 0.42]]) {
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.05, h, 8), GOLD);
    p.position.set(x, len - 0.5 + h / 2, 0);
    p.castShadow = true;
    g.add(p);
  }
  return g;
}

// A crowned fighter built on the basic doll. Options add what each one carries.
export function makeWarrior(o) {
  const d = makeDoll(o);
  if (o.crown) {
    const c = makeCrown(o.crown);
    d.crownSlot.add(c);
    d.crown = c;
    if (o.feather) {
      // A peacock feather, for Krishna.
      const f = new THREE.Group();
      const eye = ball(1, lacquer(0x1fa37a), 0, 0.52, 0);
      eye.scale.set(0.13, 0.2, 0.03);
      const pupil = ball(1, lacquer(C.indigo), 0, 0.54, 0.02);
      pupil.scale.set(0.06, 0.09, 0.03);
      f.add(cyl(0.012, 0.012, 0.5, GOLD, 0, 0.25, 0, 5), eye, pupil);
      f.position.set(0.12, 0.62, 0.0);
      f.rotation.z = -0.3;
      c.add(f);
    }
  }
  if (o.bow) {
    const bow = makeBow(o.bow);
    const bowHold = new THREE.Group();
    bowHold.position.y = -0.62;
    bowHold.add(bow);
    d.armL.add(bowHold);
    d.bow = bow;
    d.bowHold = bowHold;
  }
  if (o.mace) {
    const hold = new THREE.Group();
    hold.position.y = -0.62;
    hold.add(makeMace(o.mace, o.maceHead || C.gold));
    d.armR.add(hold);
    d.maceHold = hold;
  }
  if (o.quiver) {
    const q = cyl(0.11, 0.09, 0.7, lacquer(o.quiver), -0.18, 1.35, -0.5, 10);
    q.rotation.set(0.25, 0, 0.35);
    d.squash.add(q);
    for (let k = 0; k < 3; k++) d.squash.add(ball(0.05, lacquer(C.vermilion), -0.3 + k * 0.07, 1.74, -0.6 + k * 0.03));
  }
  if (o.gem) d.head.add(ball(0.07, new THREE.MeshBasicMaterial({ color: o.gem }), 0, 0.2, 0.39));
  return d;
}

// A toy horse: faces +Z, stands on y = 0. Legs swing from the shoulder.
export function makeHorse(hex = 0xfff6e6, clothHex = C.vermilion) {
  const coat = lacquer(hex);
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.31, 0.86, 6, 14), coat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.08;
  body.castShadow = true;
  const neck = cyl(0.15, 0.22, 0.8, coat, 0, 1.5, 0.6, 12);
  neck.rotation.x = 0.55;
  const headG = new THREE.Group();
  headG.position.set(0, 1.86, 0.86);
  const skull = ball(1, coat);
  skull.scale.set(0.17, 0.19, 0.36);
  skull.rotation.x = 0.5;
  skull.position.set(0, -0.06, 0.12);
  headG.add(skull, ball(0.035, INK, -0.13, 0.04, 0.08), ball(0.035, INK, 0.13, 0.04, 0.08));
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), coat);
    ear.position.set(sx * 0.09, 0.2, -0.06);
    headG.add(ear);
  }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 12), GOLD);
  band.position.set(0, -0.14, 0.26);
  band.rotation.x = 0.5;
  headG.add(band);
  const mane = box(0.06, 0.7, 0.16, INK, 0, 1.62, 0.44);
  mane.rotation.x = 0.55;
  const tail = cyl(0.03, 0.08, 0.7, INK, 0, 0.92, -0.86, 8);
  tail.rotation.x = -0.45;
  const cloth = box(0.66, 0.05, 0.56, lacquer(clothHex), 0, 1.4, -0.02);
  const trim = box(0.68, 0.04, 0.1, GOLD, 0, 1.41, -0.02);
  tilt.add(body, neck, headG, mane, tail, cloth, trim);
  const legs = [];
  for (const [sx, sz] of [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ]) {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.17, 0.9, sz * 0.4);
    pivot.add(cyl(0.05, 0.06, 0.86, coat, 0, -0.43, 0, 8), ball(0.07, INK, 0, -0.85, 0));
    tilt.add(pivot);
    legs.push(pivot);
  }
  return { root, tilt, legs, head: headG };
}

// v3.6 (Day 16): Shiva as one reusable doll, as the iconography sheet has him: pale ash-blue skin, matted locks (jata)
// in a high knot, the crescent moon on the knot, a third eye on the brow (`eyeGlow` lights it), three lines of ash, a
// green serpent at the neck, an ochre lower cloth with a dark tiger-striped band, and the trident (`trident`, in the left
// hand; hide it or plant a second one in the set). `jata.spread(u)`: 0 the long locks hang down behind his shoulders,
// 1 they fan out in a half wheel behind his head (Gangadhara, the river caught in his hair). `jata.water(u, t)`: rings
// of white water whirl round the knot and through the spread locks (u 0 none, 1 full). Faces +Z like every doll. The
// locks and water are worn, not body: PHYSICS does not probe them, so keep other dolls a step away.
export function makeShiva({ scale = 1.3, skin = 0x9fb8e0, lower = 0xc98a3a, hair = 0x4a3a32, face = "calm", waterHex = 0xe8f6ff } = {}) {
  const d = makeDoll({ skin, lower, hem: 0x3a2416, band: 0x3a2416, sashAcross: 0x3a3035, hair, bun: true, face, scale });
  const HAIR = lacquer(hair), ASH = lacquer(0xf4f1e4);
  // the knot of matted locks, higher than a sage's bun
  const knot = new THREE.Group(); knot.position.set(0, 0.5, -0.04); d.head.add(knot);
  for (let k = 0; k < 4; k++) { const b = ball(1, HAIR, 0, k * 0.11, 0); b.scale.set(0.2 - k * 0.03, 0.1, 0.18 - k * 0.025); knot.add(b); }
  const coilT = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 18), HAIR); coilT.rotation.x = Math.PI / 2; coilT.position.y = 0.08; knot.add(coilT);
  const moon = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.036, 6, 16, Math.PI), ASH); moon.position.set(0.17, 0.12, 0.08); moon.rotation.z = -0.6; knot.add(moon);
  for (let k = 0; k < 3; k++) { const ln = box(0.3, 0.018, 0.02, ASH, 0, 0.235 + k * 0.045, 0.372 - k * 0.012); ln.rotation.x = -0.35 - 0.06 * k; d.head.add(ln); }
  const eye3 = new THREE.Group();
  const e3w = ball(1, lacquer(0xfff2dc), 0, 0, 0); e3w.scale.set(0.034, 0.068, 0.02); eye3.add(e3w);
  const e3p = ball(1, lacquer(0xb3202a), 0, 0, 0.012); e3p.scale.set(0.017, 0.036, 0.014); eye3.add(e3p);
  eye3.position.set(0, 0.2, 0.383); eye3.rotation.x = -0.3; d.head.add(eye3);
  const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const eyeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb050, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  eyeGlow.scale.setScalar(0.5); eyeGlow.position.set(0, 0.2, 0.46); d.head.add(eyeGlow);
  // the serpent at the neck
  const snake = new THREE.Group();
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 8, 26), lacquer(0x3a8a4a)); coil.rotation.x = Math.PI / 2 + 0.2; snake.add(coil);
  const hood = ball(1, lacquer(0x3a8a4a), 0.3, 0.14, 0.22); hood.scale.set(0.1, 0.13, 0.06); snake.add(hood);
  snake.position.set(0, 1.6, 0.03); d.squash.add(snake);
  // tiger-striped band over the ochre cloth
  const tiger = new THREE.Group();
  const band = turned([[0.6, 0.3], [0.58, 0.36], [0.56, 0.44], [0.58, 0.5]], lacquer(0xd8902a)); tiger.add(band);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; const st = box(0.05, 0.16, 0.02, lacquer(0x2a1a10), Math.sin(a) * 0.585, 0.4, Math.cos(a) * 0.585); st.rotation.y = a; st.rotation.z = 0.3; tiger.add(st); }
  d.squash.add(tiger);
  const trident = makeTrident(2.4); trident.position.set(0, -0.66, 0.06); d.armL.add(trident);
  // the long locks: hinged at the back of the knot; rest = hanging behind the shoulders, spread = a half wheel
  const locks = [], N = 11, waterM = new THREE.MeshStandardMaterial({ color: waterHex, emissive: 0x9fd8f0, emissiveIntensity: 0.35, roughness: 0.2, transparent: true, opacity: 0.85 });
  const lockRoot = new THREE.Group(); lockRoot.position.set(0, 0.42, -0.3); d.head.add(lockRoot);
  // each lock is a wavy tube (an S of matted hair, curling the other way on alternate locks); every other lock carries
  // a thinner wavy thread of water beside it, shown by water()
  const wavy = (len, side, amp, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((f) => new THREE.Vector3(side * amp * Math.sin(f * Math.PI * 1.6) * f, f * len, 0.02 * Math.sin(f * 7)))), 16, r, 6, false);
  for (let i = 0; i < N; i++) {
    const piv = new THREE.Group(), len = 0.85 + 0.3 * Math.sin(i * 1.7) ** 2, side = i % 2 ? 1 : -1;
    const strand = new THREE.Mesh(wavy(len, side, 0.12, 0.052), HAIR);
    const root2 = ball(1, HAIR, 0, 0.02, 0); root2.scale.set(0.07, 0.07, 0.07);
    const drop = new THREE.Mesh(wavy(len * 0.9, -side, 0.1, 0.026), waterM); drop.position.set(0.03 * side, 0.05, 0.07); drop.visible = i % 2 === 0;
    piv.add(strand, root2, drop); piv.userData.fan = -1.45 + (2.9 * i) / (N - 1); piv.userData.rest = Math.PI + (i - (N - 1) / 2) * 0.09; piv.userData.drop = drop; piv.userData.wet = i % 2 === 0;
    lockRoot.add(piv); locks.push(piv);
  }
  const rings = [0, 1, 2].map((k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.26 + k * 0.16, 0.035, 6, 28, Math.PI * 1.6), waterM); r.rotation.x = Math.PI / 2 - 0.25; r.position.set(0, 0.62 + k * 0.05, -0.12); d.head.add(r); return r; });
  const spread = (u = 0) => { for (const p of locks) { p.rotation.z = p.userData.rest + (p.userData.fan - p.userData.rest) * u; p.rotation.x = -0.25 * (1 - u) - 0.15 * u; } };
  const water = (u = 0, t = 0) => {
    waterM.opacity = 0.85 * Math.min(1, u * 1.5);
    rings.forEach((r, k) => { r.visible = u > 0.02; r.rotation.z = t * (2.2 - 0.5 * k) * (k % 2 ? -1 : 1); r.scale.setScalar(0.7 + 0.3 * u); });
    locks.forEach((p, i) => { p.userData.drop.visible = p.userData.wet && u > 0.02; p.userData.drop.scale.set(1, 0.4 + 0.6 * u * (0.85 + 0.15 * Math.sin(t * 5 + i)), 1); });
  };
  spread(0); water(0, 0);
  // reset() calls this through d.extraReset, so a story that calls reset(shiva) gets the locks down and the water off
  d.extraReset = () => { spread(0); water(0, 0); eyeGlow.material.opacity = 0; trident.visible = true; };
  Object.assign(d, { trident, eyeGlow, eye3, moon, snake, jata: { root: lockRoot, locks, knot, spread, water } });
  return d;
}
