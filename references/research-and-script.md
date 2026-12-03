# Research, fact check, script, hooks, caption

`./dod info N` prints the three calendar rows of day N: topic, source, fact score and note, the three hooks, the script,
the CTA, the Instagram caption (days 1 to 30) and the Drive folders. Days 31 to 400 have topic, source and a provisional
fact score only: everything else is written on the night.

## 1. Content research

For each of the three stories, read it in its source **before** touching the script.

1. Find the passage named in the Source column (book, parva or kanda, chapter, verse range) in a reliable translation
   or a scholarly summary. Prefer the text itself over retellings; note which edition or recension when versions differ.
2. Write down: who does what, in what order; names and their spellings; numbers; what the text says against what later
   tradition adds; anything the calendar's one-line note gets wrong.
3. Hidden / secret stories come from the Upanishads, Puranas, regional and temple traditions and saints' lives. Say which
   layer the story belongs to. A temple legend is told as a temple legend.

## 2. Fact checking

Check every sentence of the script against the notes. Fix or cut what the source does not support.

Fact score (per reel, written into the script document):

| Score | Meaning |
|---|---|
| 95 | In the primary text as told |
| 85 to 90 | In the text, but details vary between versions, or it is from a later section |
| 70 to 80 | Later Purana or well-attested tradition |
| 50 to 65 | Regional, folk, temple or saint tradition |
| 30 to 45 | Popular belief with thin support |

Write `days/dayNNN/research/<code>.txt`, one point per line: each claim checked, the passage it rests on, the link, what
was changed in the script, the final score. `dod pack` puts these lines into the script document as "Research and fact check".

Rules:
- Never state as scripture what is tradition. Say "tradition says" or "in the temple's telling" in the narration itself.
- No invented dialogue presented as quotation. Paraphrase in plain speech.
- Leave out episodes that cannot be told in 60 seconds without distorting them, and say so in the report.
- Self-harm, sexual violence and humiliation are not staged or dwelt on. Keep the calendar's topic, tell the part of
  the story that can be told plainly, name the rest in one sober sentence, and say in the report what was left out.

## 3. Script

- 9 or 10 spoken lines, 100 to 130 words, about 55 seconds of speech and rests.
- **Line 0 is the voice hook**: one or two short sentences that state the strangest true thing in the story. 20 words at most.
- Plain words, short sentences, present or simple past. One idea per line. Names said once, clearly.
- **Last line is the CTA**: `Tomorrow: <tomorrow's topic>. Follow so you don't miss it.` (`next_topic` in `dod info`).
- Three hooks per reel:
  - **voice hook**: line 0.
  - **on-screen text hook**: 2 to 4 words in capitals, the big row of the first caption (`8 GODS / 1 STOLEN COW`).
  - **visual hook**: the first shot. One readable image that makes the hook literal.

## 4. Instagram caption (SEO)

Exactly five lines:

1. The hook sentence (it shows before "more": 125 characters or fewer).
2. Two sentences that say what happens, with the names people search for.
3. `Source: <book, section>. <fact note>`
4. `Day N of 400, <Series> series. Tomorrow: <next topic>. Follow <handle> so you don't miss it.`
5. Exactly five lowercase hashtags: two specific to the story, the series tag, `#sanatandharma`, `#sanatanstories`.

The handle comes from `data/config.json`. Save the caption as `days/dayNNN/captions/<code>.txt` when the calendar has none
or when the fact check changed it. `./dod lint N` checks the format.
