# The schedule, and setting a machine up from nothing

## How the nightly run is scheduled

- **One repeating scheduled task**, `Nightly reels run (400 Days Sanatan Stories)`, every day at about **01:00 IST**
  (it is set a few minutes before the hour so that it is running by 01:00). The owner asked on 3 Dec 2026 for a task
  that repeats every day, and for one task rather than three because one run makes all three reels.
- A repeating task **starts in a fresh workspace every night**. Nothing survives between nights except what is in this
  repository, Google Drive and ElevenLabs. That is why every run begins by cloning the repository and running
  `./dod doctor`, and ends by pushing the day's sources, `state/` and `learnings/`.
- The task's text is `references/night-message.txt` plus one private line naming the cloned voice id.
- A run **never creates or changes a scheduled task**. Only when Day 400 is done does the run turn the task off.
- The task has no automatic approval unless the owner turned it on in its settings: a step that asks for approval at
  night waits for the owner.

If the owner changes what the run must do: change `references/night-message.txt` and `references/runbook.md`, and
update the task's prompt to match.

Each night's run is its own chat: the three full-size reels and the audit report are sent there, and the files and the
report are also in Google Drive.

## A machine from nothing

```
git clone https://github.com/aiwithrakshi-dev/dollsofdharma-skills
cd dollsofdharma-skills
./dod doctor
```

`doctor` prints what is missing and the fix. In full, a run needs:

| Need | How |
|---|---|
| Python 3.10+ with numpy | `pip install numpy` |
| ffmpeg with libx264 and libmp3lame, ffprobe | system package |
| Node 20+ | system package |
| HyperFrames CLI 0.10.x | `npx --yes hyperframes@0.10.10 --version` installs it (and puppeteer-core) into the npx cache; or set `DOD_HF` |
| Google Chrome | system package, or set `DOD_CHROME` |
| Series themes | `engine/themes/{mb,rm,hs}.mp3`, fetched from ElevenLabs by generation id (`data/config.json`) |
| Connectors | ElevenLabs (narration), Google Drive (save), web search (research) |

Environment variables: `DOD_WORK` (build area, default `<repo>/work`), `DOD_HF` (HyperFrames command), `DOD_VENDOR`
(folder holding a `hyperframes` checkout), `DOD_CHROME`, `DOD_NODE_MODULES` (a `node_modules` with puppeteer-core).

Check the machine end to end before trusting a night to it:

```
./dod selftest
```

builds Day 1's Mahabharata reel with silent audio, takes a contact sheet and renders one 10-second piece. It spends no
credits, takes about five minutes, and writes `state/selftest.json`.
