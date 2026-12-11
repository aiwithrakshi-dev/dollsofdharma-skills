# Audio: narration, music, mix

## Narration (ElevenLabs)

- Voice: Rakshith's cloned voice. The id is not kept in this public repository: find it with `creative_list_voices`
  (name "rakshith") or read it from the scheduled task text. Model `eleven_v4`.
- One generation per reel, `generations_count` 1. The text is the reel's `lines`, **each line as its own paragraph**
  (blank line between them): the mixer finds the lines by the pauses between paragraphs.
- **Every take carries emotion (owner's rule, 10 Dec 2026).** A flat read is a real flaw. Before the call, write the
  reel's `voice` list in `films.py`: the same words as `lines`, with `eleven_v4` audio tags in square brackets placed
  where the feeling changes, and send that, one line per paragraph. Tags are free-form words that describe how a line is
  spoken: `[dramatically]` `[deep voice]` for the hook, `[warmly]` for the setting, `[cautiously]` `[intense]` as the
  tension builds, `[shocked]` `[sad]` `[trembling voice]` `[angry]` `[raspy]` for curses and grief, `[softly]` `[sighs]`
  for the meaning, `[curious]` for the closing question. A tag holds until the next one, so change it only where the
  delivery changes; one or two per line. Ellipses (…) give a held beat inside a line; CAPITALS stress one word, once
  or twice a reel. No `[slowly]`, no stage directions (`[standing]`), no hyphens in tags. Captions come from `lines`, so
  the tags never reach the screen. Day 9 Mahabharata is the first worked example.
- `creative_get_generations` returns a `preview_url`. Download it with curl to `work/dayNNN/audio/<code>_take1.mp3`.
- A speech call is paid when it starts. Never call again as a retry. A second take (`_take2.mp3`) only for a real flaw:
  a mispronounced name, a swallowed word, a wrong emphasis that changes the meaning.
- The narration is measured, not listened to. Name any unusual names in the report as unverified pronunciation.
- About 650 credits per reel, about 1,950 a day. Check `account_get_usage` at the start of a run.

## Word alignment (since 10 Dec 2026)

Splitting a take by its pauses fails on emotional reads: held beats (…) and gasps make pauses inside lines. After the
take is downloaded, run ElevenLabs `creative_transcribe_audio` (Scribe, free) with `connect_from` the speech node, then
download its `words_download_url` to `work/dayNNN/audio/<code>_take<N>_words.json`. `dod audio` then cuts each line from
its first word (or its opening gasp or sigh) to its last word, at the quietest point near each join, and `subs.py` times
the bottom word captions from the same words. Without the file both fall back to the pause method.

More emotion (owner, 10 Dec evening): two or three tags per line, sound tags where they fit ([gasps], [sighs],
[chuckles], [laughs softly]), [whispers] before a reveal, [shouting] or [furious] for anger, [voice breaking] for grief,
ellipses for held beats, one word in capitals per line at most.

## Word times and the bottom captions (v3.1, 11 Dec 2026)

Right after a take is made, transcribe it: `creative_transcribe_audio` with `connect_from` the speech node, on the same
flow (Scribe, no credits). Its `words_download_url` is the take's words with start and end times (audio tags appear in
square brackets and are skipped). Save it as `work/dayNNN/audio/<code>_take1_words.json`. `./dod audio` uses it to
cut the lines, and `./dod render` uses it to write `<code>_reel.ass` and burn Instagram-style captions into the reel
as it joins the pieces: two or three words at a time near the bottom, the spoken word in gold, none under the CTA.
Without the words file the captions follow each line's syllables (it says which).

## Music

Each series has one 60 s instrumental theme, reused every day so the series has a sound. `engine/themes/<code>.mp3`
are not committed; `dod new` copies them into the day's audio folder as `<code>_score_raw.mp3`.

If a theme file is missing: `creative_get_generations` on the generation id in `data/config.json`
(`series.<code>.theme_generation_id`), on the flow `PpQyq3UShj8WnoOMICOJ` ("Day 1 reels (4 Dec): narration and series
themes", the tool needs the flow), gives a download link at no cost. Generate a new track (music node,
`eleven_music_v2_5`, 60 s, instrumental, about 1,600 credits) only if that fails or the owner asked for new music.

## Mix

```
./dod audio N <code> [take]
```

- Splits the take into its lines: of all the pauses, it picks the set that makes seconds-per-syllable most even.
- Places the lines from 0.25 s to 58.4 s, rests shorter early and longer late (the pictures carry more at the end).
- Voice chain: high-pass 70 Hz, compressor, limiter. Theme: lifted where it is quieter than -27 dB so there is always
  a bed, ducked to 0.25 under each line and raised up to 0.80 in the rests, faded over the last 0.35 s.
- Output about -14.5 LUFS, true peak about -1 dBTP: `<code>_mix.wav`, `<code>_narration.wav`, `<code>_score.wav` and
  `<code>_mixinfo.json` (`placed`: start and end of every line, which become the beats `B` of the story file).

## Captions that split a line

```
./dod pauses N <code>
```

prints, for every spoken line, where the voice pauses inside it and where the text has a break, both as fractions of the
line. Use them for the `u0` and `u1` of a caption that covers part of a line, so a punchline is not on screen before it
is said: start the next caption at the end of the pause that belongs to the break.

If it stops with "too long for 60 s", cut words from `lines` and generate the narration again; do not speed the voice up.
If it stops with "found fewer pauses than lines", the text was not sent one paragraph per line.
