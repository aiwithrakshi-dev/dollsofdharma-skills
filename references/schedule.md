# The schedule, and setting a machine up from nothing

## How the nightly run is scheduled

- One run every night at **23:38 IST**, named `Nightly reels run (400 Days Sanatan Stories)`.
- It is a **chain of one-time scheduled tasks** that wake the chat holding the work area. A repeating task cannot be
  tied to an existing chat (tried 3 Dec 2026: a repeating schedule needs its own environment and starts in an empty one).
- Each run keeps the **next two nights** scheduled, so one failed night does not break the chain.

At the start of every run:

1. List the scheduled tasks (enabled, one-time).
2. For each of the next two nights there must be one task with that name at 23:38 IST. Create a missing one with
   `send_later`: `at: "<date>T23:38:00[Asia/Kolkata]"`, the same name, initiation `human_schedule`, and as message the
   full text of `work/NIGHT_MESSAGE.txt` if it exists (the owner's private copy, which also names the voice id), else
   `references/night-message.txt`.
3. Never create a second task for the same night. Stop adding nights once Day 400 is done.

If the owner changes what the run must do: change `references/night-message.txt`, `work/NIGHT_MESSAGE.txt`,
`references/runbook.md` and the prompts of the tasks already scheduled, together.

The tasks have no automatic approval unless the owner turned it on in their settings: a step that asks for approval at
night waits for the owner.

## A machine from nothing

```
git clone https://github.com/aiwithrakshi-dev/dollsofdharma-skill
cd dollsofdharma-skill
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

Check the machine end to end before trusting a night to it: `./dod project 1 mb --audio` needs Day 1's mix, so the
quickest real test is to build tomorrow's first reel by hand through `./dod render N mb --segs "0"`.
