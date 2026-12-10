"""Instagram-style word captions for the bottom of the reel: 2-3 words at a time, the spoken word in gold.
Word times: each line's placed span from mb_mixinfo.json; inside a line the words follow the voiced time only
(pauses found in the take are skipped), spread by syllables."""
import sys, re, json, io, contextlib
sys.path.insert(0, "/home/claude/dollsofdharma-skills/scripts")
from dod import core, audio
_, films = core.load_films(9)
lines = films["mb"]["lines"]
placed = core.read_json(core.build(9) / "audio" / "mb_mixinfo.json")["placed"]
with contextlib.redirect_stdout(io.StringIO()):
    P = audio.pauses(9, "mb")
def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"
events = []
for k, line in enumerate(lines):
    s, e = placed[k]; d = e - s
    gaps = [(a, b) for a, b in P[k]["pauses"]]
    voiced, cur = [], 0.0
    for a, b in gaps:
        voiced.append((cur, a)); cur = b
    voiced.append((cur, 1.0))
    vlen = sum(b - a for a, b in voiced)
    def vmap(u):            # fraction of voiced time -> fraction of the line
        acc = 0.0
        for a, b in voiced:
            if acc + (b - a) >= u * vlen: return a + (u * vlen - acc)
            acc += b - a
        return 1.0
    words = line.split()
    syl = [max(1, audio.syllables(w)) for w in words]
    tot = sum(syl); c = 0; wt = []
    for w, n in zip(words, syl):
        wt.append((w, s + d * vmap(c / tot), s + d * vmap((c + n) / tot))); c += n
    # chunks: up to 3 words, break after punctuation
    chunk = []
    chunks = []
    for item in wt:
        chunk.append(item)
        if len(chunk) == 3 or re.search(r"[.,:;!?]$", item[0]):
            chunks.append(chunk); chunk = []
    if chunk: chunks.append(chunk)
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
events.sort(key=lambda x: x[0])
events = [(a, min(b, events[i + 1][0]) if i + 1 < len(events) else b, t) for i, (a, b, t) in enumerate(events)]
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Reel,Poppins,106,&H00FFFFFF,&H00FFFFFF,&H00101010,&H96000000,-1,0,0,0,100,100,1,0,1,7,4,2,70,70,390,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open("/home/claude/real9/subs/reel.ass", "w") as f:
    f.write(head)
    for a, b, txt in events:
        f.write(f"Dialogue: 0,{ts(a)},{ts(b)},Reel,,0,0,0,,{txt}\n")
print(len(events), "events")
