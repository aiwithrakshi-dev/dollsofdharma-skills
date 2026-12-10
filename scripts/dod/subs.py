"""Instagram-style word captions burned in at the bottom of a finished reel (the v3.1 look, 11 Dec 2026).

Word times come from the narration take itself: after the speech call, transcribe the speech node with the ElevenLabs
transcription tool (Scribe, free, connect_from the speech node) and save its words_download_url as
work/dayNNN/audio/<code>_take<k>_words.json. The words of each spoken line are found in that list in order (audio tags
in square brackets are skipped) and moved from the take onto the line's place in the mix (mixinfo "placed"): the
line's first word lands on its start and its last word on its end, so the captions follow the real voice, pauses and
held beats included. Without a words file the words of a line are spread over it by syllables.

On screen: two or three words at a time near the bottom (Poppins Bold, white with a dark outline), the word being spoken
in gold, a small pop when a new group comes in; a group ends at a comma or full stop so a pause clears the screen.

  dod subs N code [take]   burn the captions into work/dayNNN/out/<code>/final.mp4 and the named copy
The picture without captions is kept as out/<code>/final_nosubs.mp4, and burning always starts from it, so running it
again after a fix never burns the words in twice.
"""
import json
import re
import shutil
import subprocess

from . import audio, core

GOLD, WHITE = "&H3AC8FF&", "&HFFFFFF&"
STYLE = ("Style: Reel,Poppins,104,&H00FFFFFF,&H00FFFFFF,&H00101010,&H96000000,-1,0,0,0,100,100,1,0,1,8,3,2,70,70,360,1")
PUNCT = re.compile(r"[.,:;!?…]+$")


def _clean(w):
    return re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))


def take_words(n, code, take=1):
    """The spoken words of the take with their times, audio tags left out: [(text, start, end), ...] or None."""
    f = core.build(n) / "audio" / f"{code}_take{take}_words.json"
    if not f.exists():
        return None
    raw = json.loads(f.read_text(encoding="utf-8"))
    raw = raw.get("words", raw) if isinstance(raw, dict) else raw
    out, inside = [], False
    for w in raw:
        t = str(w.get("text", "")).strip()
        if not t or w.get("type", "word") != "word":
            continue
        if t.startswith("[") or inside:
            inside = not t.endswith("]")
            continue
        out.append((t, float(w["start"]), float(w["end"])))
    return out


def timed_lines(n, code, take=1):
    """For every spoken line, [(display word, start s, end s), ...] in reel time."""
    _, films = core.load_films(n)
    lines = films[code]["lines"]
    placed = core.read_json(core.build(n) / "audio" / f"{code}_mixinfo.json")["placed"]
    words = take_words(n, code, take)
    want = [l.split() for l in lines]
    ok = words is not None and len(words) == sum(len(w) for w in want)
    if ok:  # the transcript must say the same words in the same order, or fall back
        flat = [w for line in want for w in line]
        ok = sum(_clean(a) == _clean(b[0]) for a, b in zip(flat, words)) >= 0.8 * len(flat)
    res, i = [], 0
    for k, line in enumerate(want):
        t0, t1 = placed[k]
        if ok:
            seg = words[i:i + len(line)]
            i += len(line)
            a, b = seg[0][1], seg[-1][2]
            sc = (t1 - t0) / (b - a) if b > a else 1.0
            res.append([(w, t0 + (s - a) * sc, t0 + (e - a) * sc) for w, (_, s, e) in zip(line, seg)])
        else:
            syl = [max(1, audio.syllables(w)) for w in line]
            tot, c, row = sum(syl), 0, []
            for w, m in zip(line, syl):
                row.append((w, t0 + (t1 - t0) * c / tot, t0 + (t1 - t0) * (c + m) / tot))
                c += m
            res.append(row)
    return res, ok


def events(n, code, take=1):
    rows, from_words = timed_lines(n, code, take)
    ev = []
    for row in rows:
        chunks, cur = [], []
        for item in row:
            cur.append(item)
            if len(cur) == 3 or PUNCT.search(item[0]) or (len(cur) == 2 and len(cur[0][0]) + len(cur[1][0]) > 13):
                chunks.append(cur); cur = []
        if cur:
            chunks.append(cur)
        for ch in chunks:
            c0, c1 = ch[0][1], ch[-1][2] + 0.15
            for j, (w, a, b) in enumerate(ch):
                b2 = ch[j + 1][1] if j + 1 < len(ch) else c1
                parts = []
                for jj, (ww, _, _) in enumerate(ch):
                    txt = PUNCT.sub("", ww).upper().replace("'", "’")
                    parts.append("{\\c" + (GOLD if jj == j else WHITE) + "}" + txt)
                pop = "{\\fscx110\\fscy110\\t(0,90,\\fscx100\\fscy100)}" if j == 0 else ""
                ev.append((c0 if j == 0 else a, b2, pop + " ".join(parts)))
    ev.sort(key=lambda x: x[0])
    ev = [(a, min(b, ev[i + 1][0]) if i + 1 < len(ev) else b, t) for i, (a, b, t) in enumerate(ev)]
    return ev, from_words


def _ts(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def write_ass(n, code, take=1):
    ev, from_words = events(n, code, take)
    path = core.build(n) / "audit" / f"{code}_words.ass"
    path.parent.mkdir(parents=True, exist_ok=True)
    head = ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\n"
            "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, "
            "StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
            + STYLE + "\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
    path.write_text(head + "".join(f"Dialogue: 0,{_ts(a)},{_ts(b)},Reel,,0,0,0,,{t}\n" for a, b, t in ev), encoding="utf-8")
    return path, len(ev), from_words


def burn(n, code, take=1):
    _, films = core.load_films(n)
    OUT = core.build(n) / "out" / code
    final, clean = OUT / "final.mp4", OUT / "final_nosubs.mp4"
    if not clean.exists():
        if not final.exists():
            raise SystemExit(f"no finished reel at {final}: render it first")
        shutil.copy(final, clean)
    ass, k, from_words = write_ass(n, code, take)
    tmp = OUT / "final_subs_tmp.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(clean), "-vf", f"ass={ass}", "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "copy", "-t", "60", "-movflags", "+faststart", str(tmp)], check=True)
    tmp.replace(final)
    named = core.build(n) / "out" / films[code]["out"]
    shutil.copy(final, named)
    print(f"{code}: {k} caption events burned in ({'word times from the take' if from_words else 'spread by syllables'}) -> {named}")
    return named
