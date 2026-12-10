"""subs: Instagram-style word captions burned into the bottom of the reel (owner's rule, 10 Dec 2026).

Two or three words at a time, the word being spoken in gold, a small pop as each group arrives. Word times come from
each line's placed span in <code>_mixinfo.json; inside a line the words follow the voiced time only (the pauses that
`audio.pauses` finds are skipped), spread by syllables. Writes <work>/dayNNN/audio/<code>_reel.ass."""
import contextlib
import io
import re

from . import audio, core

HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Reel,Poppins,84,&H00FFFFFF,&H00FFFFFF,&H00141010,&H96000000,-1,0,0,0,100,100,1,0,1,6,3,2,80,80,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def _ts(t):
    t = max(0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def write(n, code):
    _, films = core.load_films(n)
    lines = films[code]["lines"]
    placed = core.read_json(core.build(n) / "audio" / f"{code}_mixinfo.json")["placed"]
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            P = audio.pauses(n, code)
        except Exception:
            P = None
    events = []
    M = core.read_json(core.build(n) / "audio" / f"{code}_mixinfo.json")
    take = int(M.get("take") or 1)
    G = audio.aligned(n, code, take)
    if G:
        # real word times from the alignment of the take, moved to where each line was placed
        import numpy as np
        _, segs, _, _ = audio.split_take(np, core.build(n) / "audio" / f"{code}_take{take}.mp3", [1] * len(lines), G)
        for k, line in enumerate(lines):
            words = line.split()
            al = G[k][1]
            off = placed[k][0] - segs[k][0]
            wt = []
            for j, w in enumerate(words):
                src = al[min(j, len(al) - 1)]
                wt.append((w, src[1] + off, src[2] + off))
            _chunks(wt, events)
    else:
        _syllable_timing(lines, placed, P, events)
    _finish(n, code, placed, events)
    return core.build(n) / "audio" / f"{code}_reel.ass"


def _chunks(wt, events):
    chunks, chunk = [], []
    for item in wt:
        chunk.append(item)
        if len(chunk) == 3 or re.search(r"[.,:;!?…—]$", item[0]):
            chunks.append(chunk)
            chunk = []
    if chunk:
        chunks.append(chunk)
    for ch in chunks:
        c0, c1 = ch[0][1], ch[-1][2] + 0.12
        for j, (w, a, b) in enumerate(ch):
            b2 = ch[j + 1][1] if j + 1 < len(ch) else c1
            parts = []
            for jj, (ww, _, _) in enumerate(ch):
                txt = re.sub(r"[.,:;]+$", "", ww.upper().replace("'", "’"))
                parts.append(("{\\c&H3AC8FF&}" if jj == j else "{\\c&HFFFFFF&}") + txt)
            pop = "{\\fscx108\\fscy108\\t(0,90,\\fscx100\\fscy100)}" if j == 0 else ""
            events.append((a if j else c0, b2, pop + " ".join(parts)))


def _syllable_timing(lines, placed, P, events):
    for k, line in enumerate(lines):
        s, e = placed[k]
        d = e - s
        gaps = [(a, b) for a, b in (P[k]["pauses"] if P else [])]
        voiced, cur = [], 0.0
        for a, b in gaps:
            voiced.append((cur, a))
            cur = b
        voiced.append((cur, 1.0))
        vlen = sum(b - a for a, b in voiced) or 1.0

        def vmap(u):
            acc = 0.0
            for a, b in voiced:
                if acc + (b - a) >= u * vlen:
                    return a + (u * vlen - acc)
                acc += b - a
            return 1.0

        words = line.split()
        syl = [max(1, audio.syllables(w)) for w in words]
        tot, c, wt = sum(syl), 0, []
        for w, m in zip(words, syl):
            wt.append((w, s + d * vmap(c / tot), s + d * vmap((c + m) / tot)))
            c += m
        _chunks(wt, events)


def _finish(n, code, placed, events):
    events.sort(key=lambda x: x[0])
    # the last line (the comment question) is on the end card already: no words under it
    last0 = placed[-1][0] - 0.05
    events = [ev for ev in events if ev[0] < last0]
    events = [(a, min(b, events[i + 1][0]) if i + 1 < len(events) else min(b, last0), t) for i, (a, b, t) in enumerate(events)]
    out = core.build(n) / "audio" / f"{code}_reel.ass"
    with open(out, "w", encoding="utf-8") as f:
        f.write(HEAD)
        for a, b, txt in events:
            f.write(f"Dialogue: 0,{_ts(a)},{_ts(b)},Reel,,0,0,0,,{txt}\n")
    print(code, len(events), "word captions:", out)
