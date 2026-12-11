# The nightly run

Deadlines (IST): **05:00** the day's three reels are finished and in Drive. **06:00** hard limit: if anything is missing,
the owner gets a message saying exactly what. **07:00** the audit report is with the owner.

Nobody is watching. **Never ask a question and never wait for an answer.** Take the reasonable call, carry on, and list
the calls you took in the report. Do not stop between stages: the run is one piece of work from research to report.

## 0. Start (ten minutes)

1. The run starts in a fresh workspace (`references/schedule.md`). Clone the repository, or `git pull --ff-only` if it
   is already there. Do not create or change any scheduled task: the task repeats by itself.
2. `./dod doctor`. Apply every fix it prints (numpy, the HyperFrames CLI, the three series themes from ElevenLabs by
   generation id) until it says Ready. On a machine that has never rendered, `./dod selftest` proves the renderer works.
3. `./dod tonight`: the due day (the one that posts at the next 05:00), what to build and in which order, hours left.
   Normally the due day was made last night and tonight builds the day after it.
   When the day after the due day is already made too (a day built by hand, or a night that built ahead), `tonight`
   lists the next one (two days in hand), so every run makes one day's three reels (12 Dec 2026).
   If it says a reel of a day is "already made and in Drive" (a reel made by hand in the owner's chat and recorded with
   `dod mark N reel --code C`), do not rebuild it: its `films.py` entry, story, research and Drive day folder are
   already in the repository. Build only the other reels (`dod lint N rm`, `dod pack N --video-copy --code rm`, ...),
   then audit all three together so the day's report covers them, and `dod mark N done` at the end.
4. ElevenLabs `account_get_usage`: a day needs about 1,950 credits. If there is not enough, tell the owner at once and
   build as far as the credits go.
5. If the due day's audit report has not been sent (`audit report sent: False`): when its build files are on this
   machine, audit it and send the report **now**, before building anything (`references/audit.md`). When they are not
   (a fresh workspace), list its three Drive day folders, confirm the script, caption and video are in each, and send
   that as the report.

## 1 to 9. For each day N in the build list

| Stage | Commands | Reference |
|---|---|---|
| 1 Content research | `./dod info N`; read each story in its source | `research-and-script.md` |
| 2 Fact checking | write `days/dayNNN/research/<code>.txt` | `research-and-script.md` |
| 3 Script, hooks, captions | `./dod new N`; edit `days/dayNNN/films.py`; `./dod lint N` | `research-and-script.md`, `story-authoring.md` |
| 3b Pre-production | `./dod project N <code>`; `./dod cast N <code>`; `./dod visuals N <code>`; look at both against the checklist; fix before any narration | `iconography.md` |
| 4 Audio generation | narration to `work/dayNNN/audio/<code>_take1.mp3` | `audio.md` |
| 5 Music and mix | `./dod audio N <code>` | `audio.md` |
| 6 Backgrounds | sets and looks in `days/dayNNN/stories/<code>.js` | `story-authoring.md` |
| 7 Video making | `./dod project N <code> --audio`; `./dod stage N <code>` (PHYSICS ok); `./dod storyboard N <code>`; look, fix; `./dod render N <code>`; `./dod storyboard N <code>` (now from the video); look; fix and re-render faulty pieces | `story-authoring.md`, `iconography.md` |
| 8 Save to Drive | `./dod pack N --video-copy` (six files from Day 11); create folders; upload; `./dod folder N <code> <id>`; send masters in chat | `drive.md` |
| 9 Audit and report | `./dod audit N` twice (see reference); upload report; message; `./dod mark N done` | `audit.md` |

Work the three reels in parallel where it saves time: write all three scripts, generate all three narrations, then
author the stories; start rendering the first reel in the background as soon as its contact sheet is clean and write
the next story while it renders. Never run two renders at once (2 cores).

## 10. Improve, log, commit

1. Make at least one concrete upgrade to the visuals or the character movement in `engine/world/*.js` (backlog in
   `learnings/LEARNINGS.md`). Use it in tonight's reels and check it in the contact sheets. If it misbehaves, drop it for
   tonight and log why: an upgrade never puts 05:00 at risk.
2. `./dod learn "<what changed>" "<what it fixed, how it was checked, what to try next>"`.
3. `./dod readme` (refreshes the progress section of the README), then `python3 -m unittest discover -s tests`.
4. Commit and push:
   - `engine: <what changed>` for the engine upgrade (one commit per upgrade),
   - `Day NNN: <mb title>; <rm title>; <hs title>` for `days/dayNNN/`, `state/`, `learnings/` and `README.md`.
   Never commit `work/`. Tomorrow's run starts from what is pushed, so a refused push is serious: try once more
   after `git pull --rebase`, and if it is still refused say so at the top of the report.

## Keeping to the clock

- `./dod tonight` again after each render to see the hours left.
- A reel due at the next 05:00 that is not rendered by 03:30: stop polishing, render what passes the contact sheet,
  ship it, and name the rough parts in the report.
- Still missing something at 06:00: message the owner at once with exactly what is missing and when it will be there.
- The audit report goes out as soon as the audit is done, and never later than 07:00, complete or not.

## If something is broken

- A connector is missing or refuses: do every stage that does not need it, mark the day `partial`, say what was not done.
- The work area is gone: `./dod new N` rebuilds it; themes come back from ElevenLabs by generation id; earlier days'
  renders are in Drive and in the owner's chat, they are not needed again.
- A piece fails at once with "capture aborted while a capture call was in flight (frame 0/...)" (seen on the first
  piece of the first render on a fresh machine, 11 Dec 2026): the other pieces carry on; render it again afterwards
  with `./dod render N <code> --segs "0" --force`, which also joins the reel.
- A render has to be stopped: `pkill -f "dod.py render"; pkill -f hyperframes; pkill -f chrome`, then delete
  `~/.cache/hyperframes/locks/render.lock` and the half-made `work/dayNNN/out/<code>/` pieces. Killing only the Python
  leaves its HyperFrames child running, and the next render waits on the lock behind it.
- To queue the next reel behind a running render:
  `while pgrep -f "dod.py render N <code>" >/dev/null; do sleep 5; done; ./dod render N <next>`.
- The repository is gone: clone it again and run `./dod doctor`. `references/schedule.md` covers a machine from nothing.
