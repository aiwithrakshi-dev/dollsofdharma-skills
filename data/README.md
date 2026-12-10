# Data

- `calendar.json` is the calendar the pipeline reads: 1,200 rows in the order day 1 mb, rm, hs, day 2 mb, ... Days 1 to 30
  carry the full script, hooks, CTA and Instagram caption. Later days carry topic, source and a provisional fact score;
  their scripts are written on the night under `days/dayNNN/`.
- **v2 (10 Dec 2026):** the owner replaced the v1 calendar workbook with the v2 content pack. From Day 9 every row is
  `"format": "v2"` (v2 hooks, beats, comment CTA, 8-hashtag caption, story score, fact flag, cover text, Facebook line),
  merged by `source/merge_v2.py`; the 1,200 topics and their order did not change. Days 1 to 8 keep their v1 rows.
- `config.json` holds every setting: start date, deadlines, series names, video and audio targets, Drive copy settings.
- `400-Day Sanatan Stories Calendar.xlsx` is the owner's copy of the calendar (also in Google Drive): since 10 Dec 2026
  the v2 content pack (sheets Start here, Pack score, Calendar v2, Score board, Playbook v2).
- `source/` is how the first calendar was built (text files and the workbook builder). Kept for the record; its paths
  point at the machine it was written on.
