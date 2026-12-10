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
4. Anticipation and settle on big gestures (a small opposite move before, an overshoot after). `E.antic` does this for any gesture driven by `ramp()` (8 Dec). Still to do: use it as the default in `bow` and `pray`, and a follow-through on the head.
5. ~~Breathing on idle figures.~~ Done on Day 4 (`idle`).
6. Cloth and hair secondary motion: sash, hem and bun lag behind turns. (Secondary motion on an elephant's trunk and ears: done on Day 8, `idle` on `makeGanesha`.)
7. Camera: slow push-ins and small handheld drift inside shots instead of locked frames; rack between two subjects.
8. Light: a rim light on the lead figure; ground contact shadows. (Dust, pollen and sparks: `makeMotes`, done on Day 7.)
9. Water, fire and sky: richer river surface, drifting clouds and a moving sun. (Embers and a fire with a bright core, rain, and a moon with phases: done on Day 4.)
10. ~~Faces: brows and mouth shapes for anger, grief, wonder (stern exists; add the rest).~~ Done on 8 Dec (`express`, `MOODS`). Still to do: a mouth that shows on a monkey, eye darts, moods for the nine extra heads of `addHeads` (a mouth on a bearded doll: done on Day 7).
11. ~~Automatic staging check in Node (no browser): import a story, call `poseAt(t)` every half second, and flag frames
    where no cast member is inside the camera frustum, where the lead's head is in the caption band, or where the camera
    is inside a prop. It would catch empty and badly framed shots before a contact sheet is even made.~~ Done on 8 Dec
    (`./dod stage`), with a test for state that leaks between frames. Still to do: a name for each doll in the report
    (`makeDoll({ name })`), and the width of the caption rows, so a head beside a short caption is not noted.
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

## 08 Dec 2026: Engine: faces that change (express, eight moods) and a gesture with anticipation (E.antic)

No day was built on 8 Dec (Days 5 and 6 were both in hand), so this was an engine night. Until now a face could not change: a doll smiled or was stern for the whole reel, and every change of heart needed a second, stern doll swapped in at a cut (dad and dadA, king and kingS, folk and folkSad: eleven times in six days). express(d, mood, k, from) in stage.js gives one doll eight faces: joy, calm, anger, grief, fear, wonder, laugh, and stern as it was. The mouth is the same lacquered arc with three more shapes it morphs into (a straight line, the arc turned down, the old stern mouth); two brows appear, slope and rise; an open mouth (a round O, or a wide laugh with teeth) sits on the skin, or on the beard when there is one; the eyes widen or narrow and still blink and close. k blends from the doll's own face or from another mood, so a face changes with the line that causes it, inside the shot. reset() puts the doll's own face back, so nothing carries over. makeDoll({ face }) names the face a doll rests in; a monkey's grin is now the doll's own mouth moved onto the muzzle. E.antic in kit.js is an easing with a small move the other way first and a small overshoot after, for bows and raised arms. Found on the way: stern has never looked stern. Its brows slope up in the middle and its mouth sits half sunk in the face, so Ravana, Yama and the demon brothers have looked troubled. stern is kept exactly as it was (the look that has been posted); anger is the fierce face and the reference now says which to use. Checked: 144 frames of Days 4 to 6 drawn before and after the change, 139 identical to the last bit and 5 differing by a few pixels (no doll that does not ask for a mood has changed); a chart of eight kinds of doll in every mood, looked at close up; ten seconds of faces changing rendered through HyperFrames; the self-test with a real 10 s piece; 15 new checks in tests/engine_check.mjs. Next: use it in Day 7 (Gandhari ties the blindfold: grief and calm on one doll; the gods become monkeys: wonder and joy on monkeys), give bearded dolls and monkeys a mouth that shows, and move the moods onto Ravana's nine extra heads.

## 08 Dec 2026: Stage: dod stage poses a story 120 times without a browser and finds crashes, leaking state and staging faults

./dod stage N code (scripts/stagecheck.mjs) rebuilds the project, poses the story every half second in plain node and prints three things in half a second. POSE: any time at which poseAt throws, which a contact sheet of a dozen moments can miss. ORDER: the same frames drawn again in a fresh world in a scrambled order; any difference is state that leaks from frame to frame. A render is made in 10 s pieces and HyperFrames splits each piece among its own workers, all starting from a fresh page, so a leak can pop where they join. STAGING: no figure in frame, a head cut by the frame edge, a face hidden behind another doll or a prop, a head in the caption band; dolls with their backs to the camera are left out. Run on all eighteen finished reels with stand-in beats: no crash; ten clean and eight with a leak. Day 1 mb: the cows' heads keep the nod of the last shot. Day 1 rm and hs: eyes (the fault Day 2 found by hand). Day 2 rm: a custom shape that one shot rescales. Day 3 mb: the way one doll faces, by a degree. Day 3 hs: the noose. Day 4 mb: garlands moved and not put back. Day 6 hs: gaze(ilvala, agastya's position) one line before agastya is placed, so the head turns to where he stood in the frame drawn before; in a sequential render that is one frame late and cannot be seen, at a fresh start it is one wrong frame. None of these was re-rendered: at worst each is a single popped frame where pieces join, and the real beats are gone with the work area. The rules it enforces are now in story-authoring.md: place() first; face() and gaze() at a doll only after it is placed; put back at the top of poseAt whatever a shot moves, hides or recolours; no Math.random or clock in poseAt. Dolls and their parts carry names in userData so the report can say 'doll 3 (its eye)'. Tests plant each fault in a small story and expect it to be named. Next: makeDoll({ name }) so the report says who; the caption's real width; the same check inside dod render before the first piece.

## 09 Dec 2026: Engine: motes of light, Indra's thunderbolt, and a mouth that shows on a beard

Day 7. makeMotes({ n, w, h, d, hex, size, rise, fall, sway }) in stage.js is a box of soft additive points that drift up or down, sway, twinkle and fade in and out along their path, all as a function of t (tick(t, amount), amount 0 hides them): dust turning in Gandhari's lamplight, the hundred sparks of her boon, sparks falling from a dusk sky that become monkeys, the gale on Hanuman's peak, the light that rises from Dadhichi, the sparks of the forge. Like every glow it reads on dusk, night and interiors and vanishes against a bright sky, so the shrine and the hermitage were given a look half way from dawn to night. makeVajra(s) in dolls.js is Indra's thunderbolt: a gold grip and four bowed prongs round a spike at each end; held at (0, -0.66, 0.06) with rotation.x = PI / 2 it stands upright when the arm is raised (along the arm it pointed at the camera and could not be seen). Faces: until now a bearded doll's mouth sat under its moustache and beard, so no sage or king could be seen to smile or frown. The mouth now sits out on the beard (lips group at (0, -0.035, 0.095)), maroon on a pale beard and pale on a dark one; two earlier tries at a smaller offset showed only the two ends of the smile as dots, because the middle of the arc sank into the curve of the beard. A doll without a beard is unchanged. Checked in the contact sheets of all three Day 7 reels (Dadhichi's smile, Brahma's frown, Shakuni's scowl, Dasharatha's wonder) and by four new checks in tests/engine_check.mjs (motes are a function of time and stay in their box, the vajra, the beard mouth and its colour, a beardless doll untouched). Staging lessons: a figure looking down at something on the ground shows the top of its head, so keep gaze() pitch small in a close shot; a hand close-up still wants the face below the caption band (aim at the chest from 5 units, not 3). Next: give the nine extra heads of addHeads a face that can change, eye darts, cloth that lags behind a turn.

## 10 Dec 2026: Engine: Ganesha with a trunk that lifts and sways, ears that fan and a tusk that breaks; a basket on the river; a sun disc for a god

Day 8. makeGanesha in dolls.js puts an elephant's head on the basic doll: two domes over the brow, wide ears hinged at the head and pink inside, two ivory tusks, a pot belly, and a trunk of eight turned segments, each hinged at the end of the one before. poseTrunk(d, lift, curl, side) bends the chain (lift 1 raises it forward and over the head: Ganesha lifting and whirling Parashurama), fanEars(d, u) spreads the ears (when he is roused), breakTusk(d, broken) takes the tip off his left tusk and shows the scar. reset() puts the trunk, the ears and the tusk back, and idle() sways the trunk and now and then fans the ears from the pose the shot set, as a function of t, so a held shot of Ganesha is never still and nothing leaks between frames (the stage check's ORDER test was clean on all three reels). The doll's own mouth is hidden under the trunk, so his moods are in the eyes and brows. makeBasket (a woven basket with a baby in a gold breastplate, a glow over him) carried Kunti's son down the river; makeHalo (a gold ring, sixteen rays and a pale disc, hung on the back of the head) made Surya read as the Sun at a glance. Checked in the contact sheets of the hidden story (hook, the whirl, the broken tusk, the writing, the moon) and the Mahabharata (Surya, the river), and by new checks in tests/engine_check.mjs (the trunk rises with lift and returns on reset, the tusk and ears go back, idle is a function of time). Staging lessons: a doorway set the size of makeGate() at full scale fills every close shot with black, so the gate was scaled 0.75 and the establishing shot pulled back to 24 units to show the peaks; a figure on a river bank needs the camera on the water looking back at her, with the basket drifting past towards the camera; a basket lifted to the chest hides a small doll's face, hold it at waist height. Next: a mouth for Ganesha that shows beside the trunk, a mouse (his vahana), eye darts, cloth that lags behind a turn.

## 10 Dec 2026: Deer (makeDeer) and emotion-tagged narration; v2 calendar from Day 9

Engine: makeDeer in stage.js, a spotted chital (stag with antlers or doe), with a neck that lowers to graze, a turning head, a flicking tail and legs for stepLegs; spots are seeded. First used in Day 9 Mahabharata (Pandu and Kindama), checked in two contact sheets: the first sheet showed every spot as a full-size white sphere because ball() sets the radius through the scale, and a later scale.set() overwrote it; spots now set the scale with the radius folded in. Pipeline: the owner replaced the v1 calendar with the v2 content pack (merged from Day 9 by data/source/merge_v2.py) and asked for emotion in the narration: films.py now carries a voice list with eleven_v4 audio tags, lint requires it on v2 days (references/audio.md). Next: a lying-down rest pose for deer (legs folded under), and a kneel() helper so kneeling dolls do not need a grass mound to hide where they meet the ground.

## 10 Dec 2026 (evening): v3 look: Channapatna lacquer, a lens, words behind the dolls, word captions, aligned narration

The owner judged the reels cheap and asked for the doll body and set surfaces to be rebuilt from the @dollsofdharma profile doll, in code (no Magnific or other AI image tools), with more emotion in the voice, the title behind the doll and a professional edit. Engine: lacquer is a clear coat with hand-turned grooves (grooveMap, a normal map built from numbers), gold is gold leaf with the same rings, paint() has a world-position grain; the crown is a stepped temple crown with a black knob; dolls have round ears. main.js renders into an off-screen target and finishes with a lens pass: depth of field on the shot's aim point (s.focus, s.dof), grade, grain, vignette; the hook's title and the name captions are drawn behind the subject using the scene's depth. Pipeline: subs.py burns Instagram-style word captions at the bottom; top captions are smaller; dod audio cuts lines from a Scribe word alignment (<code>_take1_words.json) because emotional takes have pauses inside lines and the pause method misplaced three lines of Day 9 Mahabharata. Lessons from the sheets: the first build put the new ears at radius 1 (scale.set overwrote ball's radius again: fold the radius into the scale); sparkly white rings came from a 70 px bloom tap and were removed; close shots at 4 units fill the frame with a face, 8 units suits a scale-1.2 doll under a name; a lamp between camera and sage hid his face. Cost: a 10 s piece renders in about 5 minutes (was 3 to 4). Next: a red-niche studio set like the profile picture for hooks, cloth sashes with real folds, a kneel() helper.

## 10 Dec 2026 (night): v3.1 satin coat after the owner's review

The owner found the first v3 reels too oily, with lines and reflections everywhere and faces not clear. Fix: sets and props use a satin lacquer (roughness 0.5, light clear coat, no grooves); only the dolls get dollCoat, with faint turning rings (0.16); gold is soft metal without rings; the studio reflection is halved; depth of field is about half as strong so faces stay sharp; a soft fill light follows the camera. Day 9 Ramayana re-rendered with it.
