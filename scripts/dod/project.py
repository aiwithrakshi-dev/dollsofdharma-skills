"""project: (re)build the HyperFrames project of one reel from the engine, the day's story and the mix.

Reads   engine/world/*.js, engine/templates/*.html, engine/vendor/three.module.min.js, engine/hyperframes.json
        days/dayNNN/stories/<code>.js, days/dayNNN/films.py, <work>/dayNNN/audio/<code>_mixinfo.json
Writes  <work>/dayNNN/<code>/  (index.html, compositions/titles.html, assets/world/*.js incl. story.js and beats.js)
"""
import html
import json
import shutil
import subprocess

from . import core


def provisional_beats(lines, start=0.25, end=58.4, rest=0.45):
    """Beats for a reel that has no narration yet: each line gets time in proportion to its words, with a rest after it."""
    words = [max(1, len(str(l).split())) for l in lines]
    span = end - start - rest * (len(lines) - 1)
    out, t = [], start
    for w in words:
        d = span * w / sum(words)
        out.append([round(t, 3), round(t + d, 3)])
        t += d + rest
    return out


def caption_times(F, B):
    """On-screen caption windows from the narration beats. Returns [{id, t0, t1, rows, kind}]."""
    caps = []
    for k, (i, u0, u1, rows, kind) in enumerate(F["caps"]):
        s, e = B[i]
        d = e - s
        if kind == "hook":
            t0, t1 = 0.0, e + 0.45
        elif kind == "end":
            t0, t1 = s - 0.15, 60.0
        elif kind == "name":
            t0, t1 = s + u0 * d, e + 1.9
        else:
            t0, t1 = s + u0 * d + 0.1, s + u1 * d + 0.55
        caps.append(dict(id="t%d" % k, t0=round(t0, 2), t1=round(t1, 2), rows=rows, kind=kind))
    for k in range(len(caps) - 1):
        caps[k]["t1"] = round(min(caps[k]["t1"], caps[k + 1]["t0"] - 0.22), 2)
    return caps


def _cls(kind, r, n):
    if kind == "hook":
        return ["w tag acc", "w big", "w mid acc"][r]
    if kind == "end":
        return ["w tag acc", "w", "w", "w follow"][r] if n == 4 else "w"
    if kind == "name":
        return ["w big acc", "w small"][r]
    if kind == "stamp":
        return ["w acc", "w"][r]
    return ["w", "w acc"][r]


def run(n, code, audio=False):
    day, films = core.load_films(n)
    F = films[code]
    P = core.build(n) / code
    A = str(core.build(n) / "audio" / f"{code}_")
    story = core.src(n) / "stories" / f"{code}.js"
    if not story.exists():
        raise SystemExit(f"{story} is missing")
    ready = f'READY = "{F["ready"]}"'
    if ready not in story.read_text(encoding="utf-8").replace("'", '"'):
        raise SystemExit(f"{story.name} must contain: export const {ready};")
    for d in ("assets/world", "assets/vendor", "assets/audio", "compositions"):
        (P / d).mkdir(parents=True, exist_ok=True)
    for f in ("kit.js", "dolls.js", "stage.js", "main.js"):
        shutil.copy(core.ENGINE / "world" / f, P / "assets/world" / f)
    shutil.copy(story, P / "assets/world/story.js")
    shutil.copy(core.ENGINE / "vendor/three.module.min.js", P / "assets/vendor/three.module.min.js")
    shutil.copy(core.ENGINE / "hyperframes.json", P / "hyperframes.json")
    name = "%s-%s" % (core.tag(day), code)
    ver = core.config()["hyperframes"]["version"]
    core.write_json(P / "package.json", {"name": name, "private": True, "type": "module", "scripts": {
        "dev": f"npx --yes hyperframes@{ver} preview", "check": f"npx --yes hyperframes@{ver} check", "render": f"npx --yes hyperframes@{ver} render"}})
    core.write_json(P / "meta.json", {"id": name, "name": name, "createdAt": core.post_date(day).isoformat() + "T00:00:00.000Z"})
    M = core.read_json(A + "mixinfo.json")
    if M is None and audio:
        raise SystemExit(f"{A}mixinfo.json is missing: run `dod audio {n} {code}` first")
    if M is None:
        # Pre-production (character sheet, visual sheet) comes before any narration (owner, 10-11 Dec 2026), so there
        # is no mix yet: lay the lines out by their word counts between 0.25 s and 58.4 s, with short rests. The real
        # beats replace these when `dod project N code --audio` runs after `dod audio`.
        B = provisional_beats(F["lines"])
        print(f"no mix yet: provisional beats from word counts (run `dod audio {n} {code}` and then `dod project {n} {code} --audio`)")
    else:
        B = M["placed"]
    if len(B) != len(F["lines"]):
        raise SystemExit(f"the mix has {len(B)} lines but films.py has {len(F['lines'])}: run `dod audio {n} {code}` again")
    caps = caption_times(F, B)
    # v3: the hook's title rows and a character's name are laid into the picture BEHIND the subject (main.js does it
    # with the depth of the scene); only the small tag row of the hook stays on top.
    behind = []
    for c in caps:
        if c["kind"] == "hook":
            behind.append({"t0": c["t0"], "t1": c["t1"], "rows": c["rows"][1:], "y": 330})
        elif c["kind"] == "name":
            behind.append({"t0": c["t0"], "t1": c["t1"], "rows": c["rows"], "sizes": [230, 96], "c0": "#ffc83a", "c1": "#fff4dc", "y": 360})
    (P / "assets/world/beats.js").write_text(
        "// Start and end of each narration line, in seconds. Written by `dod project` from the mix.\nexport const B = " + json.dumps(B) + ";\n"
        "// Title words drawn behind the subject (main.js).\nexport const BEHIND = " + json.dumps(behind) + ";\n", encoding="utf-8")
    (P / "assets/fonts").mkdir(parents=True, exist_ok=True)
    shutil.copy(core.ENGINE / "fonts/Anton-Regular.ttf", P / "assets/fonts/Anton-Regular.ttf")
    if M is not None and (audio or not (P / "assets/audio/score.mp3").exists()):
        for s_, d_ in (("score.wav", "score.mp3"), ("narration.wav", "narration.mp3")):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A + s_, "-c:a", "libmp3lame", "-b:a", "192k", str(P / "assets/audio" / d_)], check=True)
    blocks, vars_, calls, nline = [], [], [], 0
    for c in caps:
        if c["kind"] == "name":
            continue  # drawn behind the subject
        if c["kind"] == "hook":
            c = dict(c, rows=c["rows"][:1])
        rows = ""
        for r, txt in enumerate(c["rows"]):
            rid = c["id"] + "abcd"[r]
            vars_.append({"id": rid, "type": "string", "label": "%s row %d" % (c["id"], r + 1), "default": txt})
            mask = " mask" if c["kind"] == "line" and nline % 2 == 1 else ""
            rows += '      <div class="row%s"><span id="%s" class="%s" data-var-text="%s">%s</span></div>\n' % (
                mask, rid, _cls(c["kind"], r, len(c["rows"])), rid, html.escape(txt))
        title = " title" if c["kind"] in ("hook", "name", "end") else ""
        hold = " data-hold" if c["kind"] == "end" else ""
        blocks.append('    <div id="%s" class="clip line%s" data-start="%s" data-duration="%s" data-track-index="1"%s>\n%s    </div>' % (
            c["id"], title, c["t0"], round(c["t1"] - c["t0"], 2), hold, rows))
        if c["kind"] == "hook":
            calls.append('stamp("%s", 0.0); out("%s", %s);' % (c["id"], c["id"], c["t1"]))
        elif c["kind"] == "end":
            calls.append('rise("%s", %s);' % (c["id"], c["t0"] + 0.05))
        elif c["kind"] == "name":
            calls.append('curtain("%s", %s); out("%s", %s);' % (c["id"], c["t0"], c["id"], c["t1"]))
        elif c["kind"] == "stamp":
            calls.append('stamp("%s", %s); out("%s", %s);' % (c["id"], c["t0"], c["id"], c["t1"]))
        else:
            calls.append('%s("%s", %s); out("%s", %s);' % ("rise" if nline % 2 == 1 else "blurIn", c["id"], c["t0"], c["id"], c["t1"]))
            nline += 1
    vars_ += [{"id": "ink", "type": "color", "label": "Text", "default": "#FFF4DC"},
              {"id": "accent", "type": "color", "label": "Accent text", "default": "#FFC83A"},
              {"id": "outline", "type": "color", "label": "Text outline", "default": "#2A0D16"}]
    T = (core.ENGINE / "templates/titles.tpl.html").read_text(encoding="utf-8")
    (P / "compositions/titles.html").write_text(
        T.replace("__VARS__", json.dumps(vars_).replace("'", "&#39;")).replace("__BLOCKS__", "\n".join(blocks)).replace("__CALLS__", "\n      ".join(calls)),
        encoding="utf-8")
    pts = [{"t": t, "v": min(1.0, v)} for t, v in M["points"]] if M else [{"t": 0, "v": 0.5}, {"t": 60, "v": 0.5}]
    I = (core.ENGINE / "templates/index.tpl.html").read_text(encoding="utf-8")
    (P / "index.html").write_text(
        I.replace("__TITLE__", html.escape("Day %d: %s" % (day, F["title"]))).replace("__BG__", F["bg"]).replace(
            "__AUTO__", json.dumps({"version": 1, "lanes": [{"target": "volume", "points": pts}]}, separators=(",", ":"))),
        encoding="utf-8")
    print(code, "project written:", P)
    print(len(caps), "captions:", " ".join("%s@%.1f-%.1f" % (c["id"], c["t0"], c["t1"]) for c in caps))
    return P, caps
