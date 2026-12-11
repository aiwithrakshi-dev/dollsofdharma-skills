---
name: dollsofdharma-reels
description: Make, file and audit the three daily 60-second doll-animation reels of the 400 Days Sanatan Stories challenge (Mahabharata, Ramayana, Secret story), from research and fact check to narration, music, 3D sets, animation, render, Google Drive and an audit report. Use for the nightly reels run, "make the Day N reels", "audit Day N", fixing or re-rendering a reel, or improving the animation engine.
---

# Dolls of Dharma reels

Three reels a day for 400 days, from 4 Dec 2026: Mahabharata (`mb`), Ramayana (`rm`), Secret story (`hs`).
Each reel is 60 s, 1080 x 1920, 30 fps: lathe-turned wooden dolls in 3D sets, narrated in Rakshith's cloned voice over
the series theme, with on-screen captions. This repository is the whole pipeline and its memory.

One command runs every stage: `./dod <command>` (Python). The 3D engine is JavaScript (Three.js, rendered by HyperFrames
in headless Chrome); ffmpeg does audio and video. Start any session with:

```
./dod doctor     # can this machine run it? prints the fix for anything missing
./dod selftest   # on a new machine: build and render a 10 s piece of Day 1 with silent audio (no credits)
./dod tonight    # the due day, what to build, hours left to the deadlines
```

## Rules that do not bend

1. **Deadlines (IST):** files in Drive by 05:00, hard limit 06:00, audit report with the user by 07:00.
2. **Unattended runs never ask a question** and never stop between stages. Take the reasonable call and list it in the report.
   Every night starts in a fresh workspace: what is not pushed to this repository or saved in Drive is gone by morning.
3. **One day in hand:** the reels that post tomorrow were made last night; tonight builds the day after. `dod tonight` decides.
4. **Facts first:** read the story in its source before scripting; never state tradition as scripture. See `references/research-and-script.md`.
5. **No harm on screen:** deaths, drownings and violence are staged by cutting away, light, silhouette or reaction.
6. **Every shot is looked at** in a contact sheet before rendering, and every finished reel again in the audit.
7. **Six files per Drive day folder (from Day 11):** script, Instagram caption, video, character sheet, visual sheet, storyboard (Days 9 and 10 have five, without the visual sheet). Nothing is called done until the audit lists them there.
8. **Spend carefully:** one narration take per reel; reuse the series theme; never repeat a paid generation call as a retry.
9. **Respect first:** every character is checked in a character sheet against its traditional image before narration or render is spent; nothing may read as vulgar from any angle; a deity the engine cannot build faithfully is shown as light or symbol. See `references/iconography.md`.
11. **Physically correct:** no body, trunk, limb or prop passes into or squeezes through another, in any frame. `./dod stage` must say `PHYSICS ok`, and the storyboard from the finished video is looked at frame by frame before a reel is delivered.
10. **Leave it better:** each run makes at least one engine upgrade, logs it in `learnings/LEARNINGS.md`, and commits.

## The stages of a day N

| # | Stage | Do | Detail |
|---|---|---|---|
| 1 | Content research | `./dod info N`, then read each story in its source | `references/research-and-script.md` |
| 2 | Fact checking | check the script line by line; write `days/dayNNN/research/<code>.txt` | same |
| 3 | Script, hooks, captions | `./dod new N`; edit `days/dayNNN/films.py`; `./dod lint N` | same |
| 3b | Pre-production: character sheet and visual sheet | `./dod project N <code>`; `./dod cast N <code>` (every character alone, four views and the face); `./dod visuals N <code>` (the sets with the dolls hidden); check both against `references/iconography.md`, fix, make them again | `references/iconography.md` |
| 4 | Audio generation | ElevenLabs narration to `work/dayNNN/audio/<code>_take1.mp3` | `references/audio.md` |
| 5 | Music | `./dod audio N <code>` mixes voice and theme | same |
| 6 | Backgrounds | build each shot's set in `days/dayNNN/stories/<code>.js` | `references/story-authoring.md` |
| 7 | Video making | `./dod project N <code> --audio`; `./dod stage N <code>` (POSE, ORDER and PHYSICS ok); `./dod storyboard N <code>` (from the scene), look, fix; `./dod render N <code>` (word captions burned in); `./dod storyboard N <code>` again (from the finished video), look; any fault: fix and render the piece again | `references/story-authoring.md` |
| 8 | Save to Drive (last making stage) | `./dod pack N --video-copy`, create day folders, upload the six files, `./dod folder N <code> <id>` | `references/drive.md` |
| 9 | Audit and report | `./dod audit N`, list Drive folders, `./dod audit N --drive ...`, send the report with the three sheets of each reel, `./dod mark N done` | `references/audit.md` |
| 10 | Improve and commit | upgrade `engine/`, `./dod learn ...`, `./dod readme`, `python3 -m unittest discover -s tests`, commit, push | `references/runbook.md` |

The full order of a night, with the clock rules, is `references/runbook.md`. Read it before an unattended run.

## Where things are

- `engine/world/` the stage: `kit.js` (maths, colours, materials, primitives), `dolls.js` (dolls, crowns, bows, horses),
  `stage.js` (looks, shots, props, posing), `main.js` (frame loop for the renderer). `engine/templates/` page and captions.
- `days/dayNNN/` the sources of a day: `films.py` (spoken lines and captions), `stories/<code>.js` (sets and shots),
  `research/`, `captions/`, `audit.json`. `days/day001/` is the worked example.
- `data/calendar.json` 1,200 rows (topic, source, fact score; days 1 to 30 fully scripted). `data/config.json` every setting.
- `state/progress.json` which days are done. `state/drive_folders.json` the Drive folder ids.
- `learnings/LEARNINGS.md` what each day taught and the backlog of upgrades.
- `work/` (not committed) audio, HyperFrames projects, renders, Drive copies, audit sheets. Set `DOD_WORK` to move it.

## What needs a connector, not this repository

- **ElevenLabs** for narration (and for fetching the three series themes if `engine/themes/*.mp3` are missing).
- **Google Drive** to create day folders and upload. A call carries about 7.5 MB of file, so Drive gets a 7 MB copy
  of each reel and the full-size masters go to the user in chat.
- **Web search** for research and fact checking.
If one of them is missing, do every stage that does not need it, and say exactly what was not done.

## References

- `references/runbook.md` the nightly run from start to report, clock rules, what to commit.
- `references/research-and-script.md` research, fact score scale, script, hooks, CTA, Instagram caption format.
- `references/story-authoring.md` `films.py`, the stage API, how to write a story file, staging rules.
- `references/audio.md` narration, themes, the mix.
- `references/drive.md` folder layout, naming, upload limits.
- `references/audit.md` every check, the visual check, the Drive check, the report, `progress.json`.
- `references/schedule.md` the scheduled task text and how to set a machine up from nothing.
