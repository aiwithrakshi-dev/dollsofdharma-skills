# Audit and report

The audit answers two questions for every day: are the three reels right, and are they really saved where they belong.
Its report must be with the owner by 07:00 IST, in chat and as a Google Doc in "Daily audit reports".

## Steps

1. `./dod audit N` runs the file checks and writes `work/dayNNN/audit/<code>_sheet.jpg`: 12 frames of each finished reel.
2. **Look at the three sheets** (read the images). Write `work/dayNNN/audit/visual.json`:
   `{"mb": {"ok": true, "notes": "..."}, "rm": {"ok": true, "notes": "..."}, "hs": {"ok": false, "notes": "caption at 31 s covers the face"}}`
   Not ok means: an unreadable, missing or overlapping caption; a subject cut off, hidden or tiny; a blown-out or black
   frame; harm shown on screen; a wrong character, costume or prop for the story; a hook frame that does not read.
3. **List each Drive day folder** with the connector and write `work/dayNNN/audit/drive_check.json`:
   `{"mb": [{"title": "...", "mimeType": "...", "fileSize": "..."}, ...], "rm": [...], "hs": [...]}`
4. `./dod audit N --drive work/dayNNN/audit/drive_check.json` runs everything again with the visual and Drive results.
5. **Any FAIL: fix it and audit again** while time allows (re-render the piece, re-mix, re-upload). What cannot be fixed
   in time is reported as it is. Never edit a result by hand.
5a. Write `days/dayNNN/run_notes.txt` (one point per line, `# ` for a heading): the calls taken without asking, what
   could not be verified, the ElevenLabs credits used and left, the times. `dod audit` puts it at the end of the audit
   document as "Run notes", so the Drive document says everything the chat report says. Run the audit once more after
   writing it.
6. Upload `work/dayNNN/audit/Day NNN audit.html` to the Drive folder "Daily audit reports" (the command prints the
   reference, the title and the folder id) as a Google Doc.
7. Send the report to the owner in chat, then `./dod mark N done --doc <audit doc link>` (or `partial --note "..."`).

## What is checked, per reel

| Check | Pass when |
|---|---|
| Master video file | exists, over 5 MB |
| Picture format | H.264, 1080 x 1920, 30 fps, yuv420p |
| Length | 60.00 s, 1,800 frames |
| Audio format | AAC, 48 kHz |
| Loudness | -16 to -13 LUFS integrated |
| True peak | -0.3 dBTP or lower |
| No silent gap | no silence over 1.5 s |
| No black stretch | no black over 0.4 s |
| No frozen picture | no still picture over 3 s (note, not failure) |
| First frame readable | average brightness 25 of 255 or more at 0.2 s (note) |
| Narration placed | every line placed, first by 0.6 s, last ends by 59.2 s |
| On-screen captions | every spoken line has a caption; the last is the end card |
| Caption line length | rows of 30 characters or fewer (note) |
| Script length | 85 to 140 spoken words (note) |
| CTA in last line | contains "Follow" |
| Instagram caption | 5 lines, 5 lowercase hashtags, "Day N of 400", under 2,200 characters |
| Fact check | fact score and source recorded |
| Research notes | `days/dayNNN/research/<code>.txt` exists (note) |
| Drive copy file | under the size limit, 1080 x 1920, 1,800 frames, 60 s |
| Drive copy likeness | SSIM 0.975 or more against the master (note) |
| Visual check | `visual.json` says ok |
| Saved in Drive day folder | exactly one script Doc, one caption Doc, one video, video size equal to the local copy |

Result per reel and per day: `PASS`, `PASS with notes` (only notes), or `FAIL`.

## The report message

One message, in this order:
1. The result in one line: `Day N audit: PASS with notes (0 failed, 2 notes)`.
2. One line per reel: series, title, result, and its failures or notes.
3. Links: the three Drive day folders and the audit document.
4. Calls taken without asking (a cut line, a changed fact score, a second narration take, a shot shipped rough).
5. Anything unverified: narration pronunciation of unusual names, facts that rest on one source.
6. ElevenLabs credits used tonight and left.

## progress.json

`./dod mark N done` only when all three reels are in Drive and nothing failed; otherwise `partial` with a note of what is
missing. `./dod tonight` builds a partial day again. `days/dayNNN/audit.json` (written by the audit) is committed.
