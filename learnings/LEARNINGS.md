# Learnings log (visuals and character movement)

One dated entry per day: what changed in the engine, what it fixed, what to try next. These become the daily commits to
the skills repository once it exists.

## Day 1 (made 3 Dec 2026): baseline

Engine: `engine/world/stage.js` (looks, shot list with hard cuts, props, posing helpers), `dolls.js` (lathe-turned dolls),
`kit.js`, `main.js`. Three reels built on it: eight Vasus (mb), Valmiki and the krauncha birds (rm), Nachiketa (hs).

What had to be fixed by hand, and the rule each fix became:
- Glow sprites blew out to white: keep them small, about 0.3 opacity.
- Groups staged side by side fell out of the 9:16 frame: stage in depth and height; columns with a clear aisle.
- Hook shots that opened on an empty or black frame: the subject must be lit and readable in the first frame.
- Close-ups aimed too high and too tight: aim lower, pull back, leave the top of the frame for captions.
- Birds' wings read as hanging paddles: separate folded-rest wings from open wings; open only when spread.
- A fallen figure hidden behind a prop: roll about Z, land on clear ground, hide legs.
- Narration rests too long early, music too loud under voice: short rests early and long late; duck the theme to 0.25.

## Day 2 (5 Dec 2026): built by hand in the working chat after the first scheduled run failed at start

- **Eyes are state.** `setEyes` changes a scale that `reset()` does not put back, so a doll that closed its eyes in one
  shot kept them closed in the next, and a piece rendered on its own could differ from the same seconds in a full
  render. Every story's `poseAt` now opens the eyes of every doll that uses `setEyes` before the shot acts.
- **A vertical frame is 0.37 wide per unit of distance.** Day 2's first contact sheets had the same fault in all three
  reels: cameras 3 to 5 units from the subject, so one face filled the frame and the second figure was cut off. A
  two-figure shot needs 9 to 10 units; a figure with a prop in its hands needs 7. Children (scale 0.7 to 0.8) tempt the
  camera closer: resist it, and aim lower instead.
- **Staging in depth needs the far figure off the axis.** A follower directly behind the leader is hidden. Put the
  follower 1.2 to 1.5 to one side and 3 units back.
- **Short arms.** A doll's raised hand stops below the top of its own head: nothing can be "lifted overhead". Hold props
  in front (the great bow is planted and bent, not lifted).
- **Point lights blow out lacquer at close range.** A fire's light at intensity 14, two units from a turmeric torso,
  burned it white. 1 to 5 is enough beside a doll.
- **Caption fractions follow syllables, not words.** For a spoken list ("brave, truthful, grateful...") count syllables
  and commas to find where the list starts, and split the caption there.
- **Dramatic additions are checked against the text too.** The calendar script for Satyakama had other students waiting
  for him to be thrown out; the Upanishad names no other students, so the line was cut and the students on screen sit at
  their lesson and take no part.
- Engine: `makePalace()` (pillared hall with throne) and `makeLamp()` (clay lamp with `set(on, t, k)`) moved into
  `engine/world/stage.js` after two stories needed each on the same day.

## Backlog: movement and visual upgrades to make, one or two a night

1. ~~Blink on every doll, so held shots are alive.~~ Done on Day 4 (`idle`). Still to do: eye darts.
2. Head turns that lead body turns by a few frames; heads track whoever is speaking.
3. Walk cycle: add a bob, a lean into the direction of travel and arm counter-swing with ease in and out.
4. Anticipation and settle on big gestures (a small opposite move before, an overshoot after).
5. ~~Breathing on idle figures.~~ Done on Day 4 (`idle`).
6. Cloth and hair secondary motion: sash, hem and bun lag behind turns.
7. Camera: slow push-ins and small handheld drift inside shots instead of locked frames; rack between two subjects.
8. Light: a rim light on the lead figure; ground contact shadows; dust or pollen motes in shafts of light.
9. Water, fire and sky: richer river surface, drifting clouds and a moving sun. (Embers and a fire with a bright core, rain, and a moon with phases: done on Day 4.)
10. Faces: brows and mouth shapes for anger, grief, wonder (stern exists; add the rest).
11. Automatic staging check in Node (no browser): import a story, call `poseAt(t)` every half second, and flag frames
    where no cast member is inside the camera frustum, where the lead's head is in the caption band, or where the camera
    is inside a prop. It would catch empty and badly framed shots before a contact sheet is even made.
12. ~~Captions in the contact sheets.~~ Done on Day 4 (`scripts/shots.mjs`).
13. Sound effects: a small set of generated effects (river, fire, wind, a bell) placed on the beats.

## 05 Dec 2026: Engine: horse, lamp, palace

makeHorse() (gallop), makeLamp() (set on/flicker) and makePalace() added to engine/world/stage.js; stories reset eye state every frame.

## 05 Dec 2026: Engine: chariot and linga

makeChariot() (wheels, roll) and makeLinga() moved from the Day 3 stories into engine/world/stage.js so later stories reuse them. Three staging rules added from Day 3: nothing between camera and subject; a blow that must not land is shot high and wide; riders behind a team are shot at chest height.

## 06 Dec 2026: Engine: idle life, rain, a moon with phases, banners, a chariot rig, a fire with a heart

Day 4. idle(d, t, k) in stage.js gives every visible doll a slow breath, a blink on a seeded timer and a small drift of the head; it writes a new neck group (dolls.js), the tilt height and the eyelids as plain functions of t, so it never accumulates and never fights a shot's own head turns. All three Day 4 stories call it for every visible doll after the shot acts. makeRain (instanced streaks, amount 0 to 1) ended the drought in the Ramayana reel; makeMoon (a shader disc with a lit fraction and a lit side, soft maria, a halo) carried the hidden story; makeBanner (wave, topple) and makeRig (chariot and team with run(tau, amt)) came out of the Mahabharata chase and are used by two reels. makeFire was one opaque cone that read as a traffic cone: it is now five tongues drawn core last, with logs, a halo and embers. Checked in the contact sheets of all three reels. Next: head turns that lead body turns, a walk with a lean, a rim light on the lead figure.

## 06 Dec 2026: Sheets: the captions are in the contact sheet now

Day 4. dod sheets used to show the 3D picture alone, because the caption layer is a sub-composition that only the HyperFrames runtime loads. scripts/shots.mjs now loads compositions/titles.html into the page, loads the caption font, runs its timeline and shows each caption clip only inside its own window, so a caption that covers a face is caught before twenty minutes of rendering instead of in the audit. DOD_SHEET_CAPTIONS=0 gives the bare picture. Framing lessons from the first Day 4 sheets (all three reels made the same mistakes): a crowned doll of scale 1.3 is 4 units tall and 2 wide, so two of them need the camera 13 to 14 units away; riders stand short in front and tall behind; aim at the top of the tallest head minus 0.06 x distance; small features (a horn, a crescent) are modelled half again as large and pale. Render housekeeping: killing only the Python of a render leaves its HyperFrames child holding the render lock (runbook, If something is broken).

## 07 Dec 2026: Engine: heads that look, a walk with weight, a camera that breathes, the sea, and a shelf of new props

Days 5 and 6. gaze(d, x, y, z, k) in stage.js turns a doll's head (not its body) towards a point in the world, with limits of about 60 degrees of yaw and 26 of pitch, so listeners look at the speaker, a king looks into the cradle, a crowd looks up at what rises from the fire; it is used in all six stories. stride(d, phase, amt, lean) is a walk with a lean into the step, a sway, opposed arms and a level head, for entrances where walk() looked stiff. makeStage({ drift }) with st.apply(s, u, look, t) gives every shot a slow handheld sway that is a function of time (0.004 of the camera distance), so held shots no longer sit dead still. makeSea is a shader sea with swells, glints, a foam line and dry(u), which pulls the water's edge back to the horizon: it carried the sage who drank the ocean. New props, each used by a reel and kept for later ones: makeVessel (a gold pot with a silver lid), makeKunda (a brick fire altar), makeCradle (with a swaddled baby), makeRam, makeGaruda; in dolls.js addHeads (nine more heads for Ravana), makeMonkey, makeAxe, makeTrident. tests/engine_check.mjs imports the engine in plain node and checks the exports and the posing maths without a browser. Checked in the contact sheets of all six reels. Staging lessons (now in story-authoring.md): a figure facing the sea must stand on a rock in open water or the sea is a strip at the bottom of the frame; a glow cannot be seen against cloud or bright sky; clouds between camera and cast bury the cast; ten heads need the camera 17 units away; the faces never change, so fear and laughter are played with eyes, head and lean. Next: a staging check in node that flags empty or cropped frames before a sheet is made; brows and mouth shapes; cloth that lags behind a turn.

## 07 Dec 2026: Captions: the voice's own pauses set where a split caption changes

Days 5 and 6. A caption that covers part of a spoken line needs fractions of that line, and guessing them from the words put one punchline ('I have already digested it') on screen 0.7 s before it was said. dod pauses N code now prints, for every line, the pauses inside it and the text's breaks counted in syllables, both as fractions, so u0 and u1 are read off the audio. Captions were also split wherever a row ran past about 20 characters, because the template shrinks a long row until it fits and it becomes too small to read on a phone.
