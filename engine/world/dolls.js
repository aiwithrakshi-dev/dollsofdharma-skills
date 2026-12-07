// The cast: lathe-turned dolls in the Channapatna and Dasara-gombe tradition, here as the
// warriors of Kurukshetra.
// Every doll faces +Z and stands on y = 0. Parts that act are returned by name.
import { THREE, C, lacquer, paint, metal, turned, ball, cyl, box, group } from "./kit.js";

const INK = lacquer(C.ink);
const WHITE = lacquer(0xfff6e6);
const GOLD = metal(C.gold);

const capGeo = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.42);
const armGeo = new THREE.CapsuleGeometry(0.085, 0.46, 4, 10);
const smileGeo = new THREE.TorusGeometry(0.1, 0.016, 6, 12, Math.PI * 0.62);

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
  g.add(a, hand, bangle);
  g.rotation.z = side * 0.22;
  g.userData.rest = side * 0.22;
  return g;
}

export function makeCrown(s = 1) {
  const g = new THREE.Group();
  const body = turned(
    [
      [0.37, 0],
      [0.4, 0.07],
      [0.33, 0.16],
      [0.3, 0.36],
      [0.2, 0.58],
      [0.08, 0.72],
      [0.11, 0.79],
      [0, 0.86],
    ],
    GOLD,
    20,
  );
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
  head.add(ball(0.42, skin));
  const hairMat = o.hair ? lacquer(o.hair) : INK;
  const hair = new THREE.Mesh(capGeo, hairMat);
  hair.scale.setScalar(0.44);
  hair.rotation.x = -0.42;
  hair.castShadow = true;
  head.add(hair);
  for (const sx of [-1, 1]) {
    const eye = ball(1, INK, sx * 0.15, 0.03, 0.385);
    eye.scale.set(0.05, 0.066, 0.03);
    head.add(eye);
    head.add(ball(0.06, GOLD, sx * 0.42, -0.07, 0.04));
  }
  const smile = new THREE.Mesh(smileGeo, lacquer(C.maroon));
  smile.rotation.z = Math.PI + (Math.PI - Math.PI * 0.62) / 2;
  smile.position.set(0, -0.085, 0.395);
  smile.rotation.x = 0.25;
  if (o.stern) {
    // a set mouth and drawn brows, for the other side
    smile.rotation.z = (Math.PI - Math.PI * 0.62) / 2;
    smile.rotation.x = -0.25;
    smile.position.set(0, -0.235, 0.38);
    for (const sx of [-1, 1]) {
      const brow = box(0.15, 0.035, 0.03, INK, sx * 0.155, 0.135, 0.385);
      brow.rotation.z = -sx * 0.42;
      brow.castShadow = false;
      head.add(brow);
    }
  }
  head.add(smile);
  if (o.tilak === "line") {
    const t = ball(1, lacquer(C.vermilion), 0, 0.2, 0.37);
    t.scale.set(0.03, 0.085, 0.03);
    head.add(t);
  } else if (o.tilak === "dot") {
    head.add(ball(0.042, lacquer(C.vermilion), 0, 0.17, 0.385));
  }
  if (o.bun) head.add(ball(0.17, hairMat, 0, 0.47, -0.08));
  if (o.beard) {
    const b = ball(1, lacquer(o.beard), 0, -0.27, 0.25);
    b.scale.set(0.27, 0.3, 0.2);
    head.add(b);
    const m = ball(1, lacquer(o.beard), 0, -0.07, 0.4);
    m.scale.set(0.2, 0.045, 0.05);
    head.add(m);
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
  return { root, tilt, squash, neck, head, armL, armR, crownSlot, scale: s };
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
  const grin = new THREE.Mesh(smileGeo, lacquer(C.maroon));
  grin.rotation.z = Math.PI + (Math.PI - Math.PI * 0.62) / 2;
  grin.position.set(0, -0.14, 0.455);
  grin.rotation.x = 0.25;
  d.head.add(mz, grin, ball(0.035, INK, 0, -0.08, 0.46));
  for (const sx of [-1, 1]) d.head.add(ball(0.16, furM, sx * 0.43, 0.2, -0.02), ball(0.085, pale, sx * 0.45, 0.2, 0.07));
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 20, Math.PI * 1.25), furM);
  tail.position.set(0, 0.62, -0.6);
  tail.rotation.set(0, Math.PI / 2, -0.4);
  tail.castShadow = true;
  d.squash.add(tail);
  d.tail = tail;
  return d;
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
