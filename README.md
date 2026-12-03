# Dolls of Dharma reels skill

A skill for Claude that makes, files and audits **three 60-second reels a day for 400 days**: one from the Mahabharata,
one from the Ramayana and one lesser-known story from the wider Sanatan tradition. Day 1 is 4 December 2026 and Day 400
is 7 January 2028.

Every reel is a small film of lathe-turned wooden dolls in 3D sets, narrated in the owner's cloned voice over a series
theme, with on-screen captions, at 1080 x 1920 and 30 fps.

## What a night does

| Stage | Tool |
|---|---|
| Content research and fact checking against the source texts | web search, `days/dayNNN/research/` |
| Script, three hooks, CTA, SEO Instagram caption | `days/dayNNN/films.py`, `./dod lint` |
| Narration | ElevenLabs |
| Music and mix | `./dod audio` (Python, numpy, ffmpeg) |
| Backgrounds and animation | `days/dayNNN/stories/*.js` on the engine in `engine/world/` (JavaScript, Three.js) |
| Contact sheets and render | `./dod sheets`, `./dod render` (HyperFrames in headless Chrome) |
| Save to Google Drive: script, caption, video per day folder | `./dod pack`, Drive connector |
| Audit of every video and of what is in Drive, with a report | `./dod audit` |
| One engine upgrade a night, logged and committed | `learnings/LEARNINGS.md` |

Deadlines (IST): in Drive by 05:00, hard limit 06:00, audit report by 07:00.

## Use

```
./dod doctor      # is this machine ready?
./dod tonight     # what is due and what to build
./dod --help      # every command
python3 -m unittest discover -s tests
```

Claude reads `SKILL.md` first; the details are in `references/`. `days/day001/` is the worked example.

## Layout

```
SKILL.md, CLAUDE.md        the skill and the repository rules
scripts/dod/               the pipeline (Python): core, plan, audio, project, hf, pack, audit, tools, cli
scripts/shots.mjs          contact sheets (Node, puppeteer)
engine/world/              kit.js, dolls.js, stage.js, main.js: the 3D stage
engine/templates/          page and caption templates
engine/vendor/             three.js (MIT)
data/calendar.json         1,200 rows: topic, source, fact score; days 1 to 30 fully scripted
data/config.json           dates, deadlines, series, video, audio, Drive copy settings
days/dayNNN/               films.py, stories/, research/, captions/, audit.json
state/                     progress.json, drive_folders.json
learnings/LEARNINGS.md     what each day taught, and the upgrade backlog
references/                runbook, research and script, story authoring, audio, Drive, audit, schedule
tests/                     unit tests
```

Not in the repository: the build area `work/` (audio, renders, Drive copies), the series themes
(`engine/themes/*.mp3`, fetched from ElevenLabs by generation id), and the cloned voice id.

## Licence

MIT, see `LICENSE`. `engine/vendor/three.module.min.js` is three.js, MIT licensed by its authors.
