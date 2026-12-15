# Dolls of Dharma reels skill

A skill for Claude that **researches, writes, voices, animates, renders, files and audits three 60-second reels every
day for 400 days**: one story from the Mahabharata, one from the Ramayana and one lesser-known story from the wider
Sanatan tradition. Every reel is a small film of lathe-turned wooden dolls in 3D sets.

| 400 days | 3 reels a day | 60 seconds | 1080 x 1920, 30 fps | In Drive by 05:00 IST | Audited by 07:00 IST |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 4 Dec 2026 to 7 Jan 2028 | Mahabharata, Ramayana, Secret story | hook, story, CTA | narrated, scored, captioned | script, caption, video | 22 checks per reel |

**Contents:** [Reference reels](#reference-reels) · [How it works](#how-it-works) · [The ten stages](#the-ten-stages) ·
[Anatomy of a reel](#anatomy-of-a-reel) · [A night on the clock](#a-night-on-the-clock) ·
[Where every file goes](#where-every-file-goes) · [The audit](#the-audit) · [Commands](#commands) ·
[Getting started](#getting-started) · [How it gets better](#how-it-gets-better) · [Progress](#progress)

---

## Reference reels

Five finished 60-second reels made with this pipeline: the three Day 1 reels and the two pilot films that came before
them. The previews below are short silent loops. Click a preview to open the full 60-second reel with sound (a 720p
copy; the masters are 1080 x 1920).

<table>
<tr>
<td align="center" width="20%">
<a href="docs/media/day001-mahabharata.mp4"><img src="docs/media/day001-mahabharata.gif" width="170" alt="Eight gods stole one cow"></a><br>
<b>Eight gods stole one cow</b><br>
Day 1 · Mahabharata<br>
<sub>Adi Parva: the eight Vasus and Vasishtha's curse</sub><br>
<a href="docs/media/day001-mahabharata.mp4">video</a> · <a href="docs/media/day001-mahabharata-storyboard.jpg">storyboard</a>
</td>
<td align="center" width="20%">
<a href="docs/media/day001-ramayana.mp4"><img src="docs/media/day001-ramayana.gif" width="170" alt="The curse that became the first poem"></a><br>
<b>The curse that became the first poem</b><br>
Day 1 · Ramayana<br>
<sub>Bala Kanda 2: Valmiki and the krauncha birds</sub><br>
<a href="docs/media/day001-ramayana.mp4">video</a> · <a href="docs/media/day001-ramayana-storyboard.jpg">storyboard</a>
</td>
<td align="center" width="20%">
<a href="docs/media/day001-secret-story.mp4"><img src="docs/media/day001-secret-story.gif" width="170" alt="The boy who waited at Death's door"></a><br>
<b>The boy who waited at Death's door</b><br>
Day 1 · Secret story<br>
<sub>Katha Upanishad 1: Nachiketa and Yama</sub><br>
<a href="docs/media/day001-secret-story.mp4">video</a> · <a href="docs/media/day001-secret-story-storyboard.jpg">storyboard</a>
</td>
<td align="center" width="20%">
<a href="docs/media/pilot-abhimanyu.mp4"><img src="docs/media/pilot-abhimanyu.gif" width="170" alt="Abhimanyu in the Chakravyuha"></a><br>
<b>Abhimanyu in the Chakravyuha</b><br>
Pilot · Mahabharata<br>
<sub>Drona Parva: the boy inside the wheel formation</sub><br>
<a href="docs/media/pilot-abhimanyu.mp4">video</a> · <a href="docs/media/pilot-abhimanyu-storyboard.jpg">storyboard</a>
</td>
<td align="center" width="20%">
<a href="docs/media/pilot-ramayana.mp4"><img src="docs/media/pilot-ramayana.gif" width="170" alt="Ramayana in 60 seconds"></a><br>
<b>Ramayana in 60 seconds</b><br>
Pilot · Ramayana<br>
<sub>The whole epic in one minute</sub><br>
<a href="docs/media/pilot-ramayana.mp4">video</a> · <a href="docs/media/pilot-ramayana-storyboard.jpg">storyboard</a>
</td>
</tr>
</table>

> GitHub only plays a video inside a README when the file is dragged into the README editor on github.com.
> The previews here are GIFs so that they move on the page without that step.

---

## How it works

One run, every night, from an empty page to an audit report. Five phases, ten stages.

```mermaid
flowchart TB
  subgraph THINK["1 · THINK"]
    direction LR
    A["Content research<br/>read the story in its source"] --> B["Fact check<br/>line by line, fact score"] --> C["Script and hooks<br/>9 or 10 lines, CTA, caption"]
  end
  subgraph SOUND["2 · SOUND"]
    direction LR
    D["Narration<br/>cloned voice, one take"] --> E["Music and mix<br/>series theme, ducked, -14.5 LUFS"]
  end
  subgraph PICTURE["3 · PICTURE"]
    direction LR
    F["Backgrounds<br/>3D sets, sky, light, props"] --> G["Animation<br/>dolls posed shot by shot"] --> H["Contact sheets<br/>every shot looked at"] --> I["Render<br/>six 10 s pieces, joined"]
  end
  subgraph DELIVER["4 · DELIVER"]
    direction LR
    J["Google Drive<br/>script, caption, video"] --> K["Audit<br/>22 checks, sheets, Drive listing"] --> L["Report<br/>chat and Drive, by 07:00"]
  end
  subgraph LEARN["5 · LEARN"]
    direction LR
    M["Engine upgrade<br/>visuals or movement"] --> N["Log and commit<br/>to this repository"]
  end
  THINK --> SOUND --> PICTURE --> DELIVER --> LEARN
```

What turns into what:

```mermaid
flowchart TD
  CAL[("data/calendar.json<br/>1,200 topics")] --> NEW["dod info · dod new"]
  NEW --> FILMS["days/dayNNN/films.py<br/>spoken lines and captions"]
  RES["days/dayNNN/research<br/>sources and fact notes"] --> FILMS
  FILMS --> TTS["ElevenLabs narration"]
  TTS --> TAKE["take1.mp3"]
  THEME["series theme"] --> MIX["dod audio"]
  TAKE --> MIX
  MIX --> BEATS["mix.wav and beats<br/>start and end of every line"]
  ENGINE["engine/world<br/>kit, dolls, stage"] --> PROJ["dod project"]
  STORY["days/dayNNN/stories<br/>sets and shots"] --> PROJ
  BEATS --> PROJ
  FILMS --> PROJ
  PROJ --> SHEETS["dod sheets<br/>contact sheet"]
  SHEETS -. "fix the staging" .-> STORY
  PROJ --> RENDER["dod render"]
  RENDER --> MASTER["master reel<br/>1080 x 1920, 60 s"]
  MASTER --> PACK["dod pack"]
  PACK --> DRIVE[("Google Drive<br/>day folder")]
  MASTER --> AUDIT["dod audit"]
  DRIVE --> AUDIT
  AUDIT --> REPORT["audit report"]
  AUDIT --> STATE[("state/progress.json")]
```

---

## The stages

| # | Stage | What happens | Tool | What it leaves behind |
|:---:|---|---|---|---|
| 1 | **Content research** | Each story is read in its source text before a word is written | web search | notes: who, what, order, names |
| 2 | **Fact checking** | Every script line is checked; the reel gets a fact score from 30 to 95 | web search | `days/dayNNN/research/<code>.txt` |
| 3 | **Script and hooks** | 9 or 10 spoken lines, voice hook, text hook, visual hook, CTA, SEO caption | `dod new`, `dod lint` | `days/dayNNN/films.py`, `captions/` |
| 3b | **Pre-production** | Character sheet (every doll from four sides and the face, checked against its traditional form) and visual sheet (the sets with the dolls hidden), before any credit is spent | `dod cast`, `dod visuals` | `<code>_cast.jpg`, `<code>_visuals.jpg` |
| 4 | **Audio generation** | Narration in the owner's cloned voice, one take per reel | ElevenLabs | `<code>_take1.mp3` |
| 5 | **Music and mix** | Lines are found, placed across 60 s and mixed over the series theme | `dod audio` | `<code>_mix.wav`, beats |
| 6 | **Backgrounds** | Every shot gets a set: sky, light, ground, props, all built in code | `engine/world/stage.js` | zones in the story file |
| 7 | **Video making** | Dolls are posed shot by shot; the stage check fails any body passing into another (PHYSICS); a storyboard before and after the render; word captions burned in | `dod project`, `dod stage`, `dod storyboard`, `dod render` | master `.mp4`, `<code>_storyboard.jpg` |
| 8 | **Save to Drive** | A day folder per series with script, caption, video, character sheet, visual sheet and storyboard | `dod pack`, Drive connector | six files per folder (from Day 11) |
| 9 | **Audit and report** | 22 checks per reel, a look at each reel, a listing of each Drive folder | `dod audit`, `dod mark` | report in chat and Drive |
| 10 | **Improve and commit** | One upgrade to the visuals or the movement, logged and pushed | `dod learn`, `dod readme`, git | commits here |

Details for each stage are in [`references/`](references): [runbook](references/runbook.md) ·
[research and script](references/research-and-script.md) · [story authoring](references/story-authoring.md) ·
[audio](references/audio.md) · [Drive](references/drive.md) · [audit](references/audit.md) · [schedule](references/schedule.md)

---

## Anatomy of a reel

**Sixty seconds, three parts.**

| Seconds | Voice | On screen | Picture |
|:---:|---|---|---|
| 0 to 5 | **Voice hook**: the strangest true thing in the story | **Text hook**, three rows: series tag, big line, accent line | **Visual hook**: the first frame already shows it |
| 5 to 53 | Seven or eight story lines; rests grow longer towards the end | Two-row captions, hard "stamp" captions on turns, name cards for heroes | A hard cut on every line; at least three different settings |
| 53 to 60 | **CTA**: "Tomorrow: ... Follow so you don't miss it." | End card with tomorrow's topic, held to the last frame | A teaser shot of tomorrow's story |

Music runs under everything: low under the voice, rising in the rests.

**The vertical frame.** Captions own the top band, so the story is staged in the lower part of the picture and in
depth, not in width.

<table>
<tr>
<td width="30%" align="center"><img src="docs/media/frame-anatomy.jpg" width="250" alt="Caption band and subject zone on a real frame"></td>
<td>

| Rule | Why |
|---|---|
| Captions sit in the top band (about y 300 to 780 of 1920) | faces and action never fight the text |
| Subjects stay in the lower 55 to 60 % | the caption band stays clear |
| Groups are staged in depth and height | the frame is narrow: width is about 0.37 x distance |
| The first frame is lit and readable | it is the visual hook |
| Glow is small and faint | large additive glow burns out to white |
| Deaths and violence are never shown | cut away, light, silhouette, reaction |

</td>
</tr>
</table>

**A storyboard of a finished reel** (Day 1, Mahabharata: one frame every five seconds):

<img src="docs/media/day001-mahabharata-storyboard.jpg" alt="Twelve frames of the Day 1 Mahabharata reel">

**What a reel is made of in this repository:**

| File | Holds | Example |
|---|---|---|
| `days/dayNNN/films.py` | what is said and what is written on screen | [`days/day001/films.py`](days/day001/films.py) |
| `days/dayNNN/stories/<code>.js` | what is seen: sets, cast, shots | [`days/day001/stories/mb.js`](days/day001/stories/mb.js) |
| `days/dayNNN/captions/<code>.txt` | the Instagram caption | [`days/day001/captions/mb.txt`](days/day001/captions/mb.txt) |
| `days/dayNNN/audit.json` | the audit result | [`days/day001/audit.json`](days/day001/audit.json) |

---

## A night on the clock

The deadlines are fixed. The times between them are the plan, not a measurement.

| Time (IST) | What happens |
|:---:|---|
| **01:00** | The one daily scheduled run starts in a fresh workspace: clones this repository, `dod doctor`, `dod tonight`, credit check |
| 01:10 | This morning's reels (made last night) are audited and the report is sent if it has not gone yet |
| 01:15 | Research, fact check and scripts for the day being built; three narrations; three mixes |
| 02:15 | Sets and animation; contact sheets; renders one after another (about 20 minutes a reel) |
| 03:30 | Cut-off: anything due at 05:00 that is still being polished ships as it is, and the report says so |
| 04:15 | Drive folders and uploads; audit; report; engine upgrade; commit and push |
| **05:00** | **Deadline: the day's three reels are in Drive** |
| **06:00** | **Hard limit: if anything is missing, the owner is told exactly what** |
| **07:00** | **The audit report is with the owner** |

**One day in hand.** One run makes all three reels, and each run builds *tomorrow's* reels, not this morning's:
this morning's were made the night before. A bad night never empties the morning.

| Run at 01:00 on | Already in Drive for that morning | Builds | Which posts on |
|---|---|---|---|
| 4 Dec | Day 1 | Day 2 | 5 Dec |
| 5 Dec | Day 2 | Day 3 | 6 Dec |
| 6 Dec | Day 3 | Day 4 | 7 Dec |

If a day is missing, `dod tonight` puts it first and marks it urgent.

---

## Where every file goes

<table>
<tr>
<td valign="top" width="50%">

**This repository**

```
SKILL.md            the skill
CLAUDE.md           repository rules
dod                 ./dod <command>
scripts/dod/        the pipeline (Python)
scripts/shots.mjs   contact sheets (Node)
engine/world/       kit, dolls, stage, main
engine/templates/   page and captions
engine/vendor/      three.js
data/calendar.json  1,200 topics
data/config.json    every setting
days/dayNNN/        films.py, stories/,
                    research/, captions/,
                    audit.json
state/              progress, Drive ids
learnings/          lessons and backlog
references/         the seven guides
docs/media/         README previews
tests/              unit tests
```

</td>
<td valign="top" width="50%">

**Google Drive**

```
400 Days Sanatan Stories/
  Mahabharata/
    01 December 2026 (Days 001-028)/
      Day 001 - 04 Dec 2026/
        Day 001 Script - <title>
        Day 001 Instagram caption - <title>
        Day 001 Video - <title>.mp4
      Day 002 - 05 Dec 2026/
    02 January 2027 (Days 029-059)/
    ...
    14 January 2028 (Days 394-400)/
  Ramayana/          same 14 months
  Secret Stories/    same 14 months
  Daily audit reports/
    Day 001 audit - 04 Dec 2026
  400-Day Sanatan Stories Calendar.xlsx
```

</td>
</tr>
</table>

Not in the repository: the build area `work/` (audio, renders, Drive copies), the series music themes, the cloned
voice id, and the full-size masters. The Drive connector carries about 7.5 MB per file, so Drive holds a 7 MB copy of
each reel and the masters go to the owner in chat.

---

## The audit

Every reel is checked 22 ways, looked at, and found again in Drive before a day is called done.

| Picture | Sound | Words | Delivery |
|---|---|---|---|
| H.264, 1080 x 1920, 30 fps | AAC, 48 kHz | every line placed inside 60 s | master file present |
| exactly 60.00 s, 1,800 frames | -16 to -13 LUFS | every line has an on-screen caption | Drive copy under the size limit |
| no black stretch | true peak -0.3 dB or lower | caption rows of 30 characters or fewer | Drive copy matches the master (SSIM) |
| no frozen picture | no silent gap | 85 to 140 spoken words | script, caption and video in the day folder |
| first frame readable | | CTA in the last line | video size in Drive equals the local copy |
| contact sheet looked at | | Instagram caption: 5 lines, 5 lowercase hashtags | |
| | | fact score and research notes recorded | |

Result per reel and per day: **PASS**, **PASS with notes**, or **FAIL**. A failure is fixed and audited again while there
is time; what cannot be fixed is reported as it is. Example: [`days/day001/audit.json`](days/day001/audit.json).

---

## Commands

| Command | Does |
|---|---|
| `./dod doctor` | checks that this machine can run everything, and prints the fix for what is missing |
| `./dod selftest` | builds and renders a 10-second piece of Day 1 with silent audio: proves the renderer, costs nothing |
| `./dod tonight` | the due day, what to build tonight, hours left to each deadline |
| `./dod status` | which days are done |
| `./dod info N` | calendar rows and Drive folders of day N |
| `./dod new N` | creates `days/dayNNN/` and the build area |
| `./dod lint N` | checks script, captions and story files before any render time is spent |
| `./dod audio N <code>` | splits the narration, places it, mixes it with the theme |
| `./dod project N <code>` | builds the renderable project of one reel |
| `./dod sheets N <code>` | contact sheet of every caption moment, or of the times you give |
| `./dod render N <code>` | renders in 10 s pieces (resumable), joins, adds the mix |
| `./dod verify N` | quick format check of finished reels |
| `./dod pack N --video-copy` | Drive pages, Drive video copies, upload plan |
| `./dod folder N <code> <id>` | records a new Drive day folder |
| `./dod audit N` | the full audit and the report |
| `./dod mark N done` | records the outcome in `state/progress.json` |
| `./dod learn "title" "text"` | adds a dated entry to the learnings log |
| `./dod readme` | refreshes the progress section below |

Codes: `mb` Mahabharata, `rm` Ramayana, `hs` Secret story.

---

## Getting started

```
git clone https://github.com/aiwithrakshi-dev/dollsofdharma-skills
cd dollsofdharma-skills
./dod doctor
./dod selftest
./dod tonight
python3 -m unittest discover -s tests
```

| Needs | Used for |
|---|---|
| Python 3.10+ with numpy | the pipeline and the audio mixer |
| ffmpeg with libx264 and libmp3lame | audio, joining, Drive copies, audit |
| Node 20+, HyperFrames 0.10.x, Google Chrome | rendering the 3D picture |
| ElevenLabs connector | narration, series themes |
| Google Drive connector | day folders and uploads |
| Web search | research and fact checking |

Claude reads [`SKILL.md`](SKILL.md) first. [`days/day001/`](days/day001) is the worked example, and
[`references/schedule.md`](references/schedule.md) covers the nightly schedule and a machine from nothing.

---

## How it gets better

```mermaid
flowchart LR
  A["Tonight's three reels"] --> B["Audit and contact sheets<br/>show what was weak"]
  B --> C["One engine upgrade<br/>visuals or movement"]
  C --> D["Logged in<br/>learnings/LEARNINGS.md"]
  D --> E["Committed here"]
  E --> A
```

Every night adds at least one concrete upgrade to the stage or the dolls and writes down what it fixed. The backlog
(blinks, head turns that lead the body, walk cycles, breathing, cloth and hair, camera moves, rim light, richer water
and fire, faces, an automatic staging check) is in [`learnings/LEARNINGS.md`](learnings/LEARNINGS.md).

---

## Progress

<!-- progress:start -->
**15 of 400 days done** (45 of 1200 reels). Latest: Day 15, posting 18 Dec 2026.

| Day | Posts | Mahabharata | Ramayana | Secret story | Audit |
|---|---|---|---|---|---|
| 15 | 18 Dec 2026 | Drona and Drupada: a broken friendship | Sixty thousand princes turned to ash | The boon with no way in | PASS |
| 14 | 17 Dec 2026 | The stranger and the ball in the well | The place where Shiva burned the god of love | The five-year-old who became a star | PASS |
| 13 | 16 Dec 2026 | Bhima is poisoned | Maricha is thrown into the sea | The gatekeepers who became Vishnu's enemies | PASS |
| 12 | 15 Dec 2026 | The death of Pandu | The weapons that bowed to Rama | The elephant who called for help | PASS |
| 11 | 14 Dec 2026 | A hundred sons from a lump of flesh | Tataka: Rama's first battle | The feast that could not fill Ganesha | PASS |
| 10 | 13 Dec 2026 | Five sons from five gods | Two mantras against hunger and tiredness | The race around the world | PASS |
| 9 | 12 Dec 2026 | The curse on King Pandu | Give me Rama for ten nights | Did Ganesha really write the Mahabharata? | - |
<!-- progress:end -->

---

## Licence

MIT, see [`LICENSE`](LICENSE). `engine/vendor/three.module.min.js` is three.js, MIT licensed by its authors.
