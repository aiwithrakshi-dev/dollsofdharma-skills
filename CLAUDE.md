# dollsofdharma-skill

This repository is a skill: the pipeline that makes, files and audits three 60-second reels a day for the
400 Days Sanatan Stories challenge. Read `SKILL.md` before doing anything here, then the reference it points to for the
stage in hand. For an unattended nightly run, read `references/runbook.md` in full first.

- Run everything through `./dod` (see `./dod --help`). Start with `./dod doctor` and `./dod tonight`.
- Tests: `python3 -m unittest discover -s tests`. Run them before every commit.
- Commit only sources: `engine/`, `scripts/`, `days/`, `data/`, `state/`, `learnings/`, `references/`, docs. Never commit
  `work/`, audio, video, or anything with a credential. The repository is public: no voice ids, no email addresses.
- One commit per finished day (`Day NNN: <three topics>`) and one per engine upgrade (`engine: <what changed>`).
- Do not change `data/calendar.json` topics or order without the owner asking; add research and scripts under `days/`.
