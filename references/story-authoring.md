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
- `caps`: `(line index, u0, u1, rows, kind)`. `u0`/`u1` are fractions of that spoken line, so a long line can carry two
  captions. Every line needs at least one caption. Rows are upper case, 30 characters or fewer.
- kinds: `hook` (3 rows: tag, big, mid; on from 0.0 s), `line` (2 rows), `stamp` (2 rows, hits hard), `name`
  (2 rows: big name, small title; stays 1.9 s after the line), `end` (4 rows: TOMORROW, two topic rows, FOLLOW FOR DAY N+1; holds to 60 s).
- `bg`: colour behind the first shot while the page loads. `ready` must equal `READY` in the story file.
- `out`: file name, letters, digits, spaces, dots and dashes only.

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
  `makeLinga({hex, bands})` (1.7 high on its base).
- **Dolls** (`dolls.js`): `makeDoll({skin, lower, upper, hem, band, sashAcross, hair, beard, bun, female, tilak: "line"|"dot", stern, scale})`
  returns `{root, tilt, squash, head, armL, armR, crownSlot, scale}`. Also `makeCrown`, `makeBow`, `makeArrow`, `makeMace`, `makeWarrior`, `makeHorse`.
- **Posing** (`stage.js`): `place(d, x, z, yaw, y)`, `face(d, x, z)`, `arms(d, lFwd, lOut, rFwd, rOut)`, `pray(d, u)`,
  `bow(d, u)`, `walk(d, phase, amt)`, `setEyes(d, open)`, `reset(d)`.
- **Timing** (`kit.js`): `clamp`, `lerp`, `smooth`, `ramp(t, a, b, ease)` 0 to 1 between two times, `win(t, a, b, e)` up
  then down, `curve(keys)`, `track(keys)`, `colorTrack(keys)`, `E` easings, `mulberry(seed)` and `hash(i, k)` for repeatable randomness.
- **Making new things** (`kit.js`): `turned(profile, material)` lathe shapes, `ball`, `box`, `cyl`, `group`, materials
  `lacquer(hex)`, `paint(hex, rough)`, `metal(hex, rough)`, `glowMat(hex)`, palette `C`.

A new prop that a second story could use belongs in `engine/world/stage.js`, not in the story file.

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
- **Contact sheet every shot** (`./dod sheets N <code>`; give times as `t1,t2,...` to look closer) before rendering.

## Build and render

```
./dod project N <code> --audio      # engine + story + mix -> work/dayNNN/<code>/
./dod sheets N <code>               # work/dayNNN/audit/<code>_shots/sheet.jpg  (look at it)
./dod render N <code>               # six 10 s pieces, about 3 to 4 min each on 2 cores; never two renders at once
./dod render N <code> --segs "20 30" --force     # redo single pieces after a fix
```

`render` joins the pieces, adds the mix and writes `work/dayNNN/out/<file name>.mp4`.
