# Writing a reel: films.py and the story file

A reel has two source files in `days/dayNNN/`:

- `films.py`: what is **said** (`lines`) and what is **written on screen** (`caps`).
- `stories/<code>.js`: what is **seen**: sets, cast, a list of shots, and one function that poses everything at time `t`.

Every frame is a pure function of time. Nothing accumulates between frames, so any 10 s piece can be rendered alone.

## films.py

```python
DAY = 1
FILMS = {
 "mb": dict(
  title="Eight gods stole one cow", series="MAHABHARATA", bg="#0b1230", ready="day001-mb",
  out="Day 001 Mahabharata - Eight gods stole one cow.mp4",
  lines=["Eight gods stole one cow. One of them paid for it with a whole human life.",   # 0 the hook
         "The eight Vasus were gods of the sky.", ...,
         "Tomorrow: Ganga drowns her seven sons. Follow so you don't miss it."],          # last = CTA
  caps=[(0, 0, 1, ["DAY 1 OF 400 · MAHABHARATA", "8 GODS", "1 STOLEN COW"], "hook"),
        (1, 0, 1, ["THE EIGHT VASUS", "GODS OF THE SKY"], "line"),
        (2, 0, 0.58, ["A VASU'S WIFE WANTED", "THE SAGE'S MAGIC COW"], "line"),
        (2, 0.66, 1, ["SO THE EIGHT", "STOLE IT"], "stamp"),
        (7, 0.25, 1, ["BHISHMA", "THE EIGHTH VASU"], "name"),
        (8, 0, 1, ["TOMORROW", "GANGA DROWNS", "HER SEVEN SONS", "FOLLOW FOR DAY 2"], "end")]),
 "rm": dict(...), "hs": dict(...),
}
```

- `lines`: 9 or 10 spoken lines, 100 to 130 words in all. Line 0 is the voice hook. The last line is the CTA.
- `voice`: the same lines with ElevenLabs audio tags for emotion (`[sad] [softly] The sage died, ...`): the text sent
  for narration. Required from Day 9; see `references/audio.md`.
- `caps`: `(line index, u0, u1, rows, kind)`. `u0`/`u1` are fractions of that spoken line, so a long line can carry two
  captions. Every line needs at least one caption. Rows are upper case, 30 characters or fewer.
- kinds: `hook` (3 rows: tag, big, mid; on from 0.0 s), `line` (2 rows), `stamp` (2 rows, hits hard), `name`
  (2 rows: big name, small title; stays 1.9 s after the line), `end` (4 rows: TOMORROW, two topic rows, FOLLOW FOR DAY N+1; holds to 60 s).
- `bg`: colour behind the first shot while the page loads. `ready` must equal `READY` in the story file.
- `out`: file name, letters, digits, spaces, dots and dashes only.
- Optional, when the fact check or the staging moved away from the calendar row: `visual` (the first shot as filmed),
  `source`, `fact` and `fact_note`. `dod pack` puts these in the script document in place of the calendar's.

`./dod lint N` checks all of this before any audio or render time is spent.

## The story file

```js
import { THREE, C, clamp, lerp, E, ramp, win, lacquer, paint, metal, ball, cyl } from "./kit.js";
import { makeDoll, makeCrown } from "./dolls.js";
import { LOOKS, mixLook, makeStage, makeTree, makeRiver, place, face, arms, pray, bow, walk, setEyes, reset } from "./stage.js";
import { B } from "./beats.js";          // B[i] = [start, end] of spoken line i, seconds. Written by `dod project`.

export const DURATION = 60;
export const READY = "day002-mb";

export function createWorld({ aspect }) {
  const st = makeStage({ aspect });
  const zA = st.zone();                 // zone 0: a set. Add its meshes to the zone, not the scene.
  const zB = st.zone();                 // zone 1
  const king = makeDoll({ skin: 0xe9c9a0, lower: C.vermilion, upper: 0xf3e6c8, beard: 0x2a1a12, scale: 1.1 });
  king.crownSlot.add(makeCrown(1));
  st.scene.add(king.root);              // cast go on the scene and are hidden and shown per shot
  const everything = [king.root];
  const show = (...ds) => ds.forEach((d) => ((d.root || d).visible = true));

  const shots = [
    { t: 0, z: 0, look: LOOKS.dusk, cam: [[3, 2.2, 6], [2.4, 2.0, 5]], at: [0, 1.6, 0], fov: 36, ease: E.io,
      act: (t, u, lt) => { show(king); reset(king); place(king, 0, 0, 0.3); pray(king, ramp(t, 1, 2)); } },
    { t: B[1][0] - 0.4, z: 1, look: LOOKS.night, cam: [0, 3, 9], at: [0, 1.5, 0],
      act: (t) => { /* ... */ } },
  ];

  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    for (const o of everything) o.visible = false;      // hide all; each shot shows, resets and poses what it needs
    s.act(t, u, lt);
    st.apply(s, u, s.lookAt ? s.lookAt(t) : undefined);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
```

Imports may only come from `./kit.js`, `./dolls.js`, `./stage.js` and `./beats.js`: those are the files in the project.

### A shot

| Field | Meaning |
|---|---|
| `t` | start time in seconds. Hang it off the beats: `B[3][0] - 0.4` cuts just before line 3 starts. Hard cuts only. |
| `z` | zone index, or an array of indices, visible in this shot |
| `look` | a look from `LOOKS` or `mixLook(a, b, u)` |
| `cam`, `at` | camera position and target, `[x, y, z]`, or `[[from], [to]]` for a move across the shot |
| `fov` | number or `[from, to]`. Default 36 |
| `ease` | easing for the move, from `E` (`E.io`, `E.in2`, ...) |
| `top` | true for a straight-down shot. `roll` rolls the camera (radians) |
| `noGround` | hide the ground plane (sky and underwater sets) |
| `keyDir` | direction of the key light, when the look's sun direction is wrong for the shot |
| `act(t, u, lt)` | pose everything. `t` absolute seconds, `u` 0 to 1 through the shot, `lt` seconds into the shot |
| `lookAt(t)` | optional: a look that changes during the shot (a day passing, a flash) |

### What the engine gives you

- **Looks** (`LOOKS`): `night`, `dawn`, `day`, `dusk`, `heaven`, `under`, `gold`. A look is sky gradient, fog, key and
  hemisphere light, sun (colour, opacity, direction, size), stars and ground colour.
- **Props** (`stage.js`): `makeTree(h, leaf, lean)`, `makeHut(s)`, `makeCow({hex, horn, thin, bell})` + `stepLegs`,
  `makeCrane(hex)` (`setWings(fold, flap)`), `makeRiver(wid, len, cA, cB)` (`.mesh`, `.tick(t)`, `.tint`),
  `makeFire(s)` (`.root`, `.tick(t)`), `makeGate()`, `makeLotus(r, hex)`, `makeCloud(s)`, `makeGlow(hex, size)`, `makeLink(material, radius)`,
  `makeLamp(s)` (`.root`, `.set(on, t, k)`), `makePalace()` (pillared hall open to +Z, throne at z = -13.4),
  `makeChariot({body, rail})` (`.root`, `.wheels`, `.roll(t, speed)`; faces +Z, riders at y 1.15, horses at z 3.6),
  `makeRig({coat, coat2, banner})` (a chariot with its two horses: `.root`, `.car`, `.hs`, `.banner`, `.run(tau, amt)`),
  `makeLinga({hex, bands})` (1.7 high on its base), `makeBanner(hex, h)` (`.root`, `.wave(t, k)`; topple it by
  rotating `root` about Z), `makeRain({n, w, d, h})` (`.root`, `.tick(t, amount)`), `makeMoon(r)` (a disc facing +Z:
  `.root`, `.setPhase(p, side)`; with a look whose own sun is switched off), `makeSea({w, d, deep, light, far})` (the
  sea from a shore line at the root's z = 0 out to the horizon at -Z: `.root`, `.tick(t)`, `.dry(u)` pulls the water's
  edge back to the horizon, `.tint(deep, light, far)`), `makeVessel(s, {body, lidHex, fill})` (a round pot with a lid:
  `.root`, `.lid`), `makeKunda(s)` (a three-step brick fire altar, top at y 0.75), `makeCradle(skin, cloth)` (`.root`,
  `.rock`, `.baby`, `.head`), `makeRam()` (`.root`, `.legs` for `stepLegs`, `.head`), `makeGaruda()` (`.root`,
  `.flap(a)`; a rider stands at y 0.62), `makeMotes({n, w, h, d, hex, size, rise, fall, sway})` (motes of light in a box
  on the root's floor: dust in lamplight, sparks falling from the sky, a soul rising; `.root`, `.tick(t, amount)`, amount 0
  hides them; additive, so they read on dusk, night and interiors, not on a bright sky), `makeBasket({skin, cloth, armour})`
  (a woven basket that floats, a baby lying in it in a gold breastplate: `.root`, `.baby`, `.armour`, `.glow`; rock it
  about X and Z on water), `makeHalo({r, n, hex})` (a sun disc with rays for the back of a god's head: hang `.root` on
  `d.head` at (0, 0.1, -0.55); turn `.rays` slowly about Z), `makePeacock({s, body, neckHex, train, n})` (Kartikeya's
  mount, facing +Z: `.root`, `.fan(u)` 0 the train trails low, 1 a half-wheel of gold-eyed feathers behind the body;
  `.step(phase, amt)` walks; `.rest()`; `.seat` is the rider's height: a doll at y = seat - 0.78 sits astride. To fly
  him over a curve set `root.rotation.order = "ZYX"` and roll about Z, and reset the order in `poseAt`),
  `makeVel(s)` (Kartikeya's spear: in a hand at (0, -0.66, 0.06) with `rotation.x = PI / 2`). `makePlatter(s, {food})` (a gold plate heaped
  with sweets: `.root`, `.set(u)` 1 full to 0 an empty plate, emptying from the top of the heap, `.sparkle`; feasts and offerings). `makeElephant({s, hex, cloth, trim})` (Gajendra, a royal mount: faces +Z, 3.1 tall at the head at s 1; `.lift(u, curl)` 0 hangs the trunk, 1 raises it high in front of the forehead, the bend at its root so it never loops at the mouth; `.ears(u)`, `.step(phase, amt)`, `.sway(t, k)`, `.rest()`; `.tip` holds a lotus at the trunk's end; animals can go in the story's `cast` list: the character sheet calls their `rest()`), `makeCrocodile({s})` (a long, low, narrow snout; `.open(u)`, `.swish(t, amt)`, `.rest()`; for a crocodile in a lake set its root about `0.3 * s` under the water line so the back and eyes break the surface), `makeChakra(r, {hex, flame})` (a discus with a toothed rim and twelve spokes, facing +Z, `.spin(t, speed)`: Vishnu's Sudarshana, the discs among the celestial weapons; mark its meshes `userData.floats`). `makeSerpent({s, hex, belly, hood})` (v3.3: a Naga or cobra, faces +Z, about 3.3 long at s 1, thirty close-set beads and a head; every frame `.set(t, swim, rise, coil)`: swim sends a wave down the body, rise 0 to 1 lifts the front third into an upright column with the hood spread, coil winds it into a spiral; `.rest()` rears it, hood spread, for the character sheet; mark its meshes `userData.floats` so PHYSICS keeps it out of every doll; glide one round a doll with `root.rotation.y = -a` on a circle and it leads with its head), `makeHood({n, hex, belly})` (five cobra heads fanned above and behind a doll's head, hoods spread, pale faces forward: a Naga king; hang `.root` on `d.head` at (0, 0.18, -0.34)). `makeWell({r, h, stone, coping, frame})` (v3.4, Day 14: a round stone well about 0.95 high, an open wall with coping stones and a dark shaft that reads as deep from any angle; `.frame` is a pulley frame (off with `frame: false`), `.mouth` the centre of the opening, `.depth(u)` a faint glint far down; PHYSICS treats the wall as a standing cylinder of radius r + 0.08, so dolls stand 1.9 or more from its centre), `makeGrassChain({n, len, hex, glowHex})` (v3.4: blades of grass hanging tip to tip down -Y from `.root`; every frame `.set(count, sway, glow)` shows that many blades (a fraction grows the last one) and `.end` follows the tip of the last: hang a ball or a ring on it; marked as floating, so keep the root a little beyond the hand that draws it; Drona's chain of grass, any rope or chain of light). `makeLightForm({s, hex, glow, crown, halo, mane, maneHex, name})` (v3.5, Day 15: a deity shown as light, never a wrong doll: a solid translucent core (robe, shoulders, head, gold sash, tall crown), an aura, an optional ring of rays and an optional mane of gold-orange flame (Narasimha); `.set(u, t)` brings it in and flickers the flames; every mesh floats for PHYSICS; it faces +Z, about 2.8 tall at s 1), `makePillar({h, r, stone, band, light})` (v3.5: a turned column of two halves; `.crack(u)` lights glowing seams, `.split(u)` parts the halves and shows the light inside; push `.halves[i].position.x` wider in a shot where a name caption must read between them). `makeTorrent({len, r, n, cA, cB, name})` (v3.6, Day 16: a river falling out of the sky: short open tubes of streaked water hanging down -Y from `.root`, foam and spray at the head; `.set(u, t)` lets the water come down that fraction of `len` and streams it; each tube is a floating thing for PHYSICS, so end it a little above whatever it falls on; small `r` gives a thin pour of water from a hand into a dish), `makeChhatra(s, {cloth, trim, rod})` (v3.6: a parasol for a Brahmin boy or an attendant: in a hand at (0, -0.66, 0.06) with `rotation.x = PI / 2` it stands upright when the forearm points forward; with the arm hanging it points forward like a shield, so pose the arm). `makeFish({s, hex, belly, fin, scale, horn, glow})` (v3.7, Day 17: Matsya: a side-flattened gold lacquer fish with rows of scales, a forked tail, fins, round eyes and one ivory horn with a gold band; faces +Z, about 1.6 long at s 1, centred on y 0, so sink the root about 0.07 x s under the water line for the back to break the surface; `.swim(t, amt)`, `.rest()`, `.hornBase` (tie a rope there), `.hornTip`, `.glow` when `glow: hex`; mark its meshes floating; build one fish per size rather than rescaling between shots), `makeTortoise({s, shell, plate, skin, rim, glow})` (v3.7: Kurma: a domed shell with raised plates and a gold rim, head, paddle feet; faces +Z, about 2.9 long at s 1; `.top` is the top of the shell (set a mountain on it), `.paddle(t, amt)`, `.rest()`; an animal for the cast list), `makeBoat({s, hull, rail, sail, stripe, mast})` (v3.7: a round-bottomed ship with a gold rail, a prow and stern that lean out and curl up, a plank deck, mast and square sail; faces +Z, about 4.8 long, keel at y 0; a doll stands at y = `.deck` but at least 1 unit from the mast (PHYSICS sees the mast as a pillar); `.prow` for a rope, `.billow(u)`, `.rock(t, amt)`, `.rest()`), `makeMountain({h, r, rock, dark, snow, trees, seed, leaf, shoulders})` (v3.7: a broken rock peak with shoulders, ledges, an optional snow cap and trees up the lower slopes; a lathe, so PHYSICS ignores it: keep dolls off its slopes; a smooth cone read as a termite mound, the shoulders and stronger noise make it read as a mountain).
- **Dolls** (`dolls.js`): `makeDoll({skin, lower, upper, hem, band, sashAcross, hair, beard, bun, female, tilak: "line"|"dot", stern, face, blindfold, scale})`
  returns `{root, tilt, squash, neck, head, armL, armR, crownSlot, scale, face, blindfold}` (`blindfold: hex` ties a silk band over the eyes, knotted behind: Gandhari). `face: "anger"` (any mood below) is
  the face the doll rests in; `stern: true` is the old way to ask for `face: "stern"`. Also `makeCrown`, `makeBow`, `makeArrow`,
  `makeMace`, `makeAxe`, `makeTrident`, `makeVajra(s)` (Indra's thunderbolt, grip at the origin along Y: in a hand at
  `position (0, -0.66, 0.06)` with `rotation.x = PI / 2` it stands upright when the arm is raised), `makeWarrior`, `makeHorse`, `makeMonkey({fur, face, lower, hem, scale})` (a doll
  with a muzzle, ears and a `tail`), `makeShiva({scale, skin, lower, hair, face})` (v3.6, Day 16: Shiva as one doll: ash-blue, a high knot of matted locks with the crescent, the third eye (`eyeGlow`), ash lines, the serpent, a tiger-striped band on the ochre cloth, the trident in the left hand (`trident`; hide it and plant one in the set when his arms open); `jata.spread(u)` fans eleven wavy locks into a half wheel behind his head, `jata.water(u, t)` whirls rings and threads of water through them (Gangadhara); `reset()` puts the locks down and the water off), `makeGanesha({skin, lower, upper, hem, band, sashAcross, scale})` (an elephant's
  head on a doll with a pot belly: `.trunk` of eight segments, `.ears`, `.tusks`; pose with `poseTrunk(d, lift, curl,
  side)` (lift 1 raises it over the head), `fanEars(d, u)` and `breakTusk(d, broken)` (his left tusk, +X), all from
  `stage.js`; `reset()` puts them back and `idle()` sways the trunk and fans the ears; his mouth is hidden, so his
  moods are in the eyes and brows), and `addHeads(d, {skin, hair})`: nine more heads for a ten-headed king. `addArms(d, {skin, left, right})` (v3.3) gives a doll a second, raised pair of arms (`d.armL2`, `d.armR2`) whose hands rest beside the head below the crown, holding `left` and `right` upright (`makeConch(s)`, `makeChakra(r).root`): Vishnu's gatekeepers, later any four-armed deity; `raiseArms(d, u)` lowers (0) or raises (1) them and `reset()` raises them again; the extra hands are probed by PHYSICS. A mace held upright whatever the arm does: in `poseAt`, after the shot, `mace.rotation.set(-d.armR.rotation.x, 0, -d.armR.rotation.z)`.
- **Posing** (`stage.js`): `place(d, x, z, yaw, y)`, `face(d, x, z)`, `arms(d, lFwd, lOut, rFwd, rOut)`, `pray(d, u)`,
  `bow(d, u)`, `walk(d, phase, amt)`, `setEyes(d, open)`, `reset(d)` (since v3.3 it also clears idle's breath and head drift, so a doll a shot does not idle, lying or asleep, carries nothing over from another frame), and `idle(d, t, k)`: a breath, a seeded blink and
  a small drift of the head. Call it for every visible doll after the shot has posed it
  (`actors.forEach((a, k) => a.root.visible && idle(a, t, k))` in `poseAt`); it never accumulates.
  `gaze(d, x, y, z, k)` turns the head (not the body) towards a point in the world, so dolls look at whoever is
  speaking, at what they are handed, at the sky; call it after `place` and `bow`. `turnTo(d, x, z, k)` (v3.7) turns a doll part of the way towards a point (k 0.45 by default) so a doll talking to someone beside it is filmed in three-quarter view, not profile or from behind; use it for every two-shot and keep `gaze()` at the other doll at 0.3 or less. `stride(d, phase, amt, lean)` is a
  walk with weight (lean, sway, arm swing, level head) for where `walk` looks stiff.
- **Faces** (`stage.js`): `express(d, mood, k, from)` changes a doll's face. Moods: `joy` (the smile every doll is
  built with), `calm` (a level mouth), `anger` (brows drawn down in the middle, narrowed eyes, mouth turned down),
  `grief` (brows up in the middle, eyes half shut, mouth turned down), `fear` (wide eyes, raised worried brows, a small
  open mouth), `wonder` (wide eyes, high level brows, a round open mouth), `laugh` (eyes shut, an open smile with
  teeth) and `stern` (the face of a `stern: true` doll, kept as it always was). `k` 0 to 1 blends from the doll's own
  face, or from the mood named in `from`: `express(queen, "fear", ramp(t, B[6][0], B[6][0] + 0.5))`, then
  `express(queen, "grief", ramp(t, a, b), "fear")`. Call it after `reset()`: `reset()` puts the doll's own face back,
  so a mood lasts only for the shots that ask for it. `MOODS` holds the numbers; an object of the same numbers
  (`{ ...MOODS.joy, eyes: 1.3 }`) is a mood too. A bearded doll's mouth sits out on the beard (dark on a pale beard, pale on a dark
  one) since Day 7, so a sage's smile and a king's frown show; on a monkey the mouth line is faint, and there the brows,
  the eyes and the open mouth carry the mood.
- **Camera drift**: `makeStage({ aspect, drift: 0.004 })` and `st.apply(s, u, look, t)` give every shot a slow handheld
  sway that is a function of time. A shot with `still: true` stays locked.
- **Timing** (`kit.js`): `clamp`, `lerp`, `smooth`, `ramp(t, a, b, ease)` 0 to 1 between two times, `win(t, a, b, e)` up
  then down, `curve(keys)`, `track(keys)`, `colorTrack(keys)`, `E` easings, `mulberry(seed)` and `hash(i, k)` for repeatable randomness.
  `E.antic` is a gesture with anticipation and settle (a small move the other way first, a little past the mark, then
  rest): `bow(d, ramp(t, a, b, E.antic))`, `pray(d, ramp(t, a, b, E.antic))`.
- **Making new things** (`kit.js`): `turned(profile, material)` lathe shapes, `ball`, `box`, `cyl`, `group`, materials
  `lacquer(hex)`, `paint(hex, rough)`, `metal(hex, rough)`, `glowMat(hex)`, palette `C`.

A new prop that a second story could use belongs in `engine/world/stage.js`, not in the story file.

## The v3 look (10 Dec 2026, from the @dollsofdharma profile doll)

The owner's rule: no AI image or video generators for the pictures; every doll and set is built in code. The reference
is the account's profile picture and first post: a Channapatna lacquer doll with a stepped gold crown and a black knob,
round ears, glossy coat with fine turning grooves, in a red niche with a gold arch.

- `lacquer()` is a clear coat with turning grooves (a normal map made from numbers, `grooveMap()`), `metal()` is gold
  leaf with the same rings, `paint()` carries a world-position grain so sets read hand-made. Lathe, sphere and cylinder
  segments are finer (40 / 28).
- `main.js` films through a lens: depth of field focused on the shot's `at` point (`s.focus` units overrides it, `s.dof`
  scales the blur, 0 = none), a warm grade, film grain and a vignette.
- **Words behind the subject.** The hook's title rows and every `name` caption are drawn by `main.js` into the picture
  and show only where the set is further away than the focus point, so a doll's head and crown pass in front of the
  letters. The hook's small tag row stays on top. The rows sit from about y 390 to 720 px (names a little lower): frame
  the subject so its head and crown overlap the lower part of the words, not the middle of them. Rule of thumb for a
  name shot: camera 8 to 9 units from a scale-1.2 doll, `at.y` about 1.8.
- **Instagram word captions** are burned in at the bottom by `dod render` (`scripts/dod/subs.py`): two or three words,
  the spoken word in gold, timed from the take's word alignment. The top captions are smaller than before (72 px lines,
  150 px names) so they take less of the picture.
- Distance: a single scale-1.2 doll in a medium shot wants the camera about 8 units away; 4 to 5 units fills the frame
  with a face. Check every shot in a contact sheet.

## Staging rules (each one was a mistake first)

- **Vertical frame.** Frame width at distance d is about 0.37 x d (fov 36). Stage groups in depth and height, not width.
  Two columns with a clear aisle read; a row of eight does not.
- **Captions own the top.** They sit at about y 304 to 780 px: keep subjects in the lower 55 to 60 % of the frame.
- **The first frame is the hook.** It must be lit and readable at t = 0.2 s. Never open on black or on an empty set.
- **Close-ups:** aim lower and stand further back than feels natural, and check which side of the face the camera is on.
- **Glow:** additive sprites small and about 0.3 opacity, or they blow out to white.
- **Fallen or lying figures:** roll about Z, land on clear ground, hide the legs; never behind a prop.
- **Birds and animals at rest** need a rest pose of their own (folded wings), not the action pose held still.
- **At least three different settings** per reel and one establishing shot; change the look when the story turns.
- **No harm on screen.** Cut away, use light, silhouette or the reaction of a witness.
- **Eyes are state:** `reset()` does not reopen eyes. In `poseAt`, call `setEyes(d, 1)` for every doll a shot may close.
- **Distance:** two figures side by side need the camera 9 to 10 units away, one figure with a prop 7. Small dolls
  (children) do not change this: aim lower, do not move closer.
- **Followers** stand 1.2 to 1.5 to one side of the leader, not behind: directly behind is hidden.
- **Arms are short:** a raised hand ends below the top of the head. Props are held in front, not overhead.
- **Point lights** beside a doll: intensity 1 to 5. More burns lacquer white.
- **Nothing between camera and subject.** A tree, a pillar or a second row of dolls on the camera's line hides the
  shot: move the prop, or hide the front row for that shot and show it again in the next.
- **A blow that must not land** is shot from high and wide: the striker's arm rises, light fills the frame, and the
  next shot shows the other figure already bowed. Never a close two-shot of the strike.
- **Vehicles and animals in front of riders** are shot level with the riders' chests (camera y about 3.4 for a
  chariot), or the team fills the frame and the riders are lost.
- **Riders in a vehicle:** the short ones stand in a row at the front (z +0.62), the tall driver behind them
  (z -0.55), camera at y 4.5 looking level. With the driver in front, everyone behind him is hidden.
- **Big dolls need distance.** A doll of scale 1.3 with a crown is 4 units tall and almost 2 wide. Count 1.6 units of
  frame width for each scale-1 doll standing shoulder to shoulder, and divide by 0.37 for the camera distance: two
  kings face to face need 13 to 14 units, not 10.
- **Aim point:** `at.y` = the top of the tallest head (crown included) minus 0.06 x the camera distance keeps crowns
  just under the caption band; for bare heads use the head centre plus 0.065 x the distance.
- **Small features are made big and pale:** a horn, a crescent, a plate of sweets is modelled half again as large as
  life and in a colour that stands off the hair or the cloth behind it.
- **Night sky shots** use a lifted gradient (top 0x0b1440, mid 0x2a418c) and bright star sprites (size 2, opacity
  0.5 to 0.7), or the first frame fails the brightness check and reads as a black screen on a phone.
- **A shared material for anything that changes colour** (leaves that wither): build those meshes on one material of
  their own, not on `lacquer()`, whose materials are shared across the whole stage.
- **A figure facing the sea is filmed from the sea**, and then the sea is only a strip at the bottom of the frame.
  Stand him on a rock in open water (the beach zone left out, the sea moved back behind him) and the sea is all round.
- **A glow cannot be seen against a bright sky or a cloud.** Additive sprites only read on dark. For something held up
  in daylight (a sea, a world, a vision) use a solid object.
- **Clouds and other big soft props go to the sides.** A cloud bank between the camera and the cast buries them to
  the neck. Keep the middle of a heaven set clear.
- **A row of ten heads is 6.5 units wide** at scale 1.25: the camera stands 17 units away, or the outer heads are cut
  on purpose in a closer shot.
- **Two rows of caption end 28 % from the top; a hook card and an end card reach 40 %.** A crown may rise into the band
  under a two-row caption, never under a card.
- **A caption row over about 20 characters is shrunk to fit and gets small.** Split the caption in two at a pause
  (`./dod pauses N <code>` gives the fractions) rather than letting it shrink.
- **One doll, many faces.** Until Day 6 a face could not change, so a change of heart needed a second, `stern` doll
  swapped in at a cut. Now use one doll and `express()`: the mood changes with the line that causes it, inside the
  shot, and the eyes, the head, the arms and the lean of the body still do half the work.
- **`stern` reads as troubled, not fierce.** Its brows slope up in the middle and its mouth hardly shows. That is right
  for a worried king or a mourner. A demon, a curse or a threat wants `express(d, "anger")` or `face: "anger"`.
- **A face needs a head 100 pixels wide.** In a wider shot only the brows and an open mouth survive. Put the change of
  face in a shot where the head is at least a tenth of the frame's width: camera within about 20 units of a scale-1
  doll, 15 of a child.
- **A thing that changes colour needs a colour of its own**: give it a hex no other doll uses (0xf6d2a9 beside
  0xf6d2a8), fetch that material with `lacquer(hex)`, change its `.color` in the shot and put it back in `poseAt`.
- **A sensitive beat is told by what is left behind**: an empty seat and a fallen staff, a light rising from a river
  bank, lamps going out one by one. The narration names it in one sober line and the picture looks away.
- **`ball(r, ...)` is a unit sphere scaled by r.** Setting `.scale` afterwards replaces r: `ball(0.12, m).scale.set(1, 0.5, 1)`
  makes a ball of radius 1 (Day 10's toy globe grew green blobs the size of a head). Scale by r yourself.
- **A rider on a bird faces where the bird runs, and the bird's open train goes behind him.** Film a peacock running
  towards the camera's side, never away from it: from behind, the fanned train hides the rider entirely.
- **Two dolls face to face are both in profile.** Cheat them towards the camera: place each, then turn its yaw 0.4 to 0.5 towards the lens (Day 13: Bhima and Aryaka, Bhima and Duryodhana over the sweets). A doll that faces a figure behind it shows the camera the back of its head.
- **A shooter aims across the frame, never away from the lens**, or the hook is the back of his crown: put the target to the side and a little behind, the archer in profile cheated towards the camera, and let the target fly off into the distance on that side (Day 13 hook).
- **A doll in prayer lays its mace down**: hide a held mace when `pray()` is above about 0.3, or its head sits in front of the face.
- **Contact sheet every shot** (`./dod sheets N <code>`; give times as `t1,t2,...` to look closer) before rendering.
  The first frame of a sheet may show the captions in a fallback font: that is the sheet, not the reel.

## Build and render

```
./dod project N <code> --audio      # engine + story + mix -> work/dayNNN/<code>/
./dod stage N <code>                # half a second: poses every half second without a browser (see below)
./dod sheets N <code>               # work/dayNNN/audit/<code>_shots/sheet.jpg  (look at it)
./dod render N <code>               # six 10 s pieces, about 3 to 4 min each on 2 cores; never two renders at once
./dod render N <code> --segs "20 30" --force     # redo single pieces after a fix
```

`render` joins the pieces, adds the mix and writes `work/dayNNN/out/<file name>.mp4`.

The Instagram-style word captions are burned in as part of that join (see `references/audio.md`, word times).
Then `./dod storyboard N <code>` again: after a render it takes its frames from the finished video, and that is the
storyboard that is looked at and saved.

### The stage check

`./dod stage N <code>` rebuilds the project from the current story, poses it at 120 moments and prints three things:

- **POSE**: a pose that throws, with the time and the error. A contact sheet only looks at a dozen moments, so a typo
  in a shot between them used to surface twenty minutes into a render.
- **ORDER**: the same frames drawn again in a fresh world and in a scrambled order. Any difference means a frame
  depends on what was drawn before it, and a render is made in 10 s pieces that each start fresh, so the picture can
  pop where pieces join. The report names the doll and the part (or the prop) and the usual cure. Eight of the first
  eighteen reels had such a leak: eyes left shut (Day 1), a cow's head and a noose left where the last shot put them,
  a garland moved and not put back, `gaze()` at a doll that the same shot places one line later (Day 6).
- **STAGING**: notes, not failures: no figure in frame, a head cut by the frame edge, a face hidden behind another
  doll or a prop, a head in the caption band. Dolls with their backs to the camera are left out (over the shoulder is
  a framing, not a fault). Dolls are numbered in the order the story makes them, and the last line gives each one's
  skin colour and scale so it can be found in the story. The report ends with a `dod sheets` command for exactly
  those moments.

POSE and ORDER must be clean before a render (exit code 1 if not). If the clock says ship (03:30), an ORDER fault
that will not yield is shipped and named in the report: at worst it is one popped frame where two pieces join.

**Rules the ORDER test enforces**

- `place(d, ...)` comes first for every doll a shot shows: `walk()`, `stride()` and a laugh add to the height it set.
- `face()` and `gaze()` at another doll come after that doll has been placed in the same frame.
- Anything a shot moves, hides, recolours or scales that is not a doll (a prop, a light, a garland on a doll) is put
  back at the top of `poseAt`, next to the lines that hide the cast and open their eyes.
- No `Math.random()` and no clock inside `poseAt`: use `hash(i, k)` and `t`.

### PHYSICS: nothing passes through anything (10 Dec 2026)

`./dod stage` now also fails a reel when a probe passes into a solid it does not belong to: a doll's hands, trunk and
tusk tips into its own skirt, torso or belly; any doll's hands, head or hem into another doll's body; and any of them
into a standing prop (a box or cylinder that rises from the ground: desks, thrones, altars, pillars, walls); and any floating thing the story marks with `userData.floats = "<name>"` (a glowing verse, a flower, an orb) over its whole volume against every doll. Fix it in
the story (move the doll, the prop or the camera's subject) before a render. Ganesha's trunk hangs under gravity
(idle() turns its root forward by the head's pitch), so it never swings back into his belly when he looks down.
