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

## Backlog: movement and visual upgrades to make, one or two a night

1. Blink and eye darts on every doll (setEyes on a seeded timer), so held shots are alive.
2. Head turns that lead body turns by a few frames; heads track whoever is speaking.
3. Walk cycle: add a bob, a lean into the direction of travel and arm counter-swing with ease in and out.
4. Anticipation and settle on big gestures (a small opposite move before, an overshoot after).
5. Breathing: a slow chest and shoulder rise on idle figures.
6. Cloth and hair secondary motion: sash, hem and bun lag behind turns.
7. Camera: slow push-ins and small handheld drift inside shots instead of locked frames; rack between two subjects.
8. Light: a rim light on the lead figure; ground contact shadows; dust or pollen motes in shafts of light.
9. Water, fire and sky: richer river surface, embers from fires, drifting clouds and a moving sun or moon.
10. Faces: brows and mouth shapes for anger, grief, wonder (stern exists; add the rest).
11. Automatic staging check in Node (no browser): import a story, call `poseAt(t)` every half second, and flag frames
    where no cast member is inside the camera frustum, where the lead's head is in the caption band, or where the camera
    is inside a prop. It would catch empty and badly framed shots before a contact sheet is even made.
12. Captions in the contact sheets: `dod sheets` shows the 3D picture only; load the caption layer too so overlaps with
    faces are caught before rendering instead of in the audit.
13. Sound effects: a small set of generated effects (river, fire, wind, a bell) placed on the beats.
