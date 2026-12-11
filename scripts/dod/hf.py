"""sheets, render, verify: everything that drives the browser renderer (HyperFrames) and checks its output."""
import json
import os
import shutil
import subprocess
from pathlib import Path

from . import core, project

SCRIPTS = Path(__file__).resolve().parents[1]


def hf_cmd():
    """The HyperFrames CLI. $DOD_HF, then a vendored checkout, then the pinned npm release."""
    if os.environ.get("DOD_HF"):
        return os.environ["DOD_HF"].split()
    for base in (os.environ.get("DOD_VENDOR"), "/home/claude/vendor", str(Path.home() / "vendor")):
        if base:
            cli = Path(base) / "hyperframes/skills/hyperframes/scripts/plugin-cli.mjs"
            if cli.exists():
                return ["node", str(cli)]
    return ["npx", "--yes", "hyperframes@" + core.config()["hyperframes"]["version"]]


def chrome():
    for c in (os.environ.get("DOD_CHROME"), "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if c and Path(c).exists():
            return c
    hits = sorted((Path.home() / ".cache").glob("**/chrome-linux*/chrome")) + sorted((Path.home() / ".cache").glob("**/chrome-headless-shell"))
    return str(hits[0]) if hits else None


def node_modules():
    """A node_modules folder that holds puppeteer-core (the HyperFrames CLI brings one)."""
    cands = [os.environ.get("DOD_NODE_MODULES"), str(SCRIPTS / "node_modules")]
    caches = [os.environ.get("NPM_CONFIG_CACHE"), str(Path.home() / ".npm"), "/home/claude/.npm"]
    try:
        caches.insert(1, subprocess.run(["npm", "config", "get", "cache"], capture_output=True, text=True, timeout=20).stdout.strip())
    except Exception:
        pass
    for cache in caches:
        if cache:
            cands += [str(p.parent) for p in sorted(Path(cache).glob("_npx/*/node_modules/puppeteer-core"))]
    for c in cands:
        if c and (Path(c) / "puppeteer-core").exists():
            return c
    return None


def default_times(n, code):
    """One frame early in every caption window, plus the first and last frames of the reel."""
    _, films = core.load_films(n)
    M = core.read_json(core.build(n) / "audio" / f"{code}_mixinfo.json")
    times = {0.2, 59.5}
    if M:
        for c in project.caption_times(films[code], M["placed"]):
            times.add(round(min(59.5, c["t0"] + 0.9), 2))
            if c["t1"] - c["t0"] > 4:
                times.add(round(min(59.5, (c["t0"] + c["t1"]) / 2), 2))
    return sorted(times)


def stage(n, code):
    """Pose the story every half second without a browser: a pose that throws, frames that depend on the order they
    are drawn in, and staging notes (no figure in frame, a head cut off, a face hidden, a head under the caption).
    Rebuilds the project from the current sources first. Returns False when a pose throws or the order test fails."""
    project.run(n, code)
    P = core.build(n) / code
    _, films = core.load_films(n)
    M = core.read_json(core.build(n) / "audio" / f"{code}_mixinfo.json")
    caps = project.caption_times(films[code], M["placed"]) if M else []
    f = core.build(n) / "audit" / f"{code}_captions.json"
    f.parent.mkdir(parents=True, exist_ok=True)
    core.write_json(f, caps)
    r = subprocess.run(["node", str(SCRIPTS / "stagecheck.mjs"), str(P), str(f)], env=dict(os.environ, DOD_STAGE_LABEL=f"{n} {code}"),
                       capture_output=True, text=True)
    print(r.stdout.rstrip()[-6000:])
    if r.returncode not in (0, 1) or not r.stdout.strip():
        print(r.stderr[-1500:])
        raise SystemExit("the stage check could not run")
    return r.returncode == 0


def cast(n, code):
    """Character sheet: every character of the reel alone, four views, before any narration or render is spent."""
    P = core.build(n) / code
    if not (P / "index.html").exists():
        raise SystemExit(f"{P} has no project: run `dod project {n} {code}` first")
    out = core.build(n) / "audit" / f"{code}_cast.jpg"
    out.parent.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, DOD_NODE_MODULES=node_modules(), DOD_CHROME=chrome())
    r = subprocess.run(["node", str(SCRIPTS / "castsheet.mjs"), str(P), str(out)], env=env, capture_output=True, text=True)
    print(r.stdout[-1500:])
    if r.returncode != 0:
        print(r.stderr[-1500:])
        raise SystemExit("character sheet failed")
    return out


def visuals(n, code, every=4.0):
    """Visual sheet: the sets, props, skies and divine light forms of the reel with every doll hidden, a frame every
    `every` seconds, each labelled with its time, tiled four across. Made before narration, from the project alone
    (`dod project N code`, no audio needed), so the look of each place is checked before any credit or render is spent.
    Writes <work>/dayNNN/audit/<code>_visuals.jpg."""
    import shutil
    P = core.build(n) / code
    if not (P / "index.html").exists():
        raise SystemExit(f"{P} has no project: run `dod project {n} {code}` first")
    times = [round(every / 2 + k * every, 2) for k in range(int(60 / every))]
    out = core.build(n) / "audit" / f"{code}_visual"
    shutil.rmtree(out, ignore_errors=True)
    old = {k: os.environ.get(k) for k in ("DOD_NOCAST", "DOD_SHEET_CAPTIONS")}
    os.environ.update(DOD_NOCAST="1", DOD_SHEET_CAPTIONS="0")
    try:
        sheets(n, code, times, cols=4, width=360, out=out)
    finally:
        for k, v in old.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
    tiles = sorted(out.glob("t*.jpg"))
    args, filt = [], []
    for i, (f, t) in enumerate(zip(tiles, times)):
        args += ["-i", str(f)]
        filt.append(f"[{i}:v]scale=360:-1,pad=360:680:0:0:color=0x140a0a,drawtext=text='{t:.0f} s  (dolls hidden)':x=10:y=648:fontsize=18:fontcolor=white[v{i}]")
    layout = "|".join(f"{(i % 4) * 360}_{(i // 4) * 680}" for i in range(len(tiles)))
    dest = core.build(n) / "audit" / f"{code}_visuals.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", ";".join(filt) + ";" + "".join(f"[v{i}]" for i in range(len(tiles))) +
                    f"xstack=inputs={len(tiles)}:layout={layout}:fill=0x140a0a", "-q:v", "3", str(dest)], check=True)
    print("visual sheet:", dest)
    return dest


def storyboard(n, code):
    """Storyboard: two frames for every spoken line (a third and four-fifths of the way through it), each labelled with
    its number and the words, tiled five across. Writes <work>/dayNNN/audit/<code>_storyboard.jpg."""
    import textwrap
    _, films = core.load_films(n)
    lines = films[code]["lines"]
    M = core.read_json(core.build(n) / "audio" / f"{code}_mixinfo.json")
    B = M["placed"]
    times, labels = [], []
    for k, (a, b) in enumerate(B):
        for u in (0.33, 0.8):
            times.append(round(a + (b - a) * u, 2))
            labels.append(f"{k + 1}{'a' if u < 0.5 else 'b'}  " + lines[k])
    out = core.build(n) / "audit" / f"{code}_board"
    final = core.build(n) / "out" / code / "final.mp4"
    if final.exists():  # after the render, audit what was actually made: frames from the finished video
        out.mkdir(parents=True, exist_ok=True)
        for f in out.glob("t*.jpg"):
            f.unlink()
        for i, t in enumerate(times):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(final), "-frames:v", "1", "-vf", "scale=360:640", "-q:v", "3", str(out / f"t{i:02d}.jpg")], check=True)
    else:
        sheets(n, code, times, cols=5, width=360, out=out)
    tiles = sorted(out.glob("t*.jpg"))
    args, filt = [], []
    for i, (f, lab) in enumerate(zip(tiles, labels)):
        txt = "\n".join(textwrap.wrap(lab.replace("'", "’").replace(":", "\\:").replace(",", "\\,"), 34)[:4])
        args += ["-i", str(f)]
        filt.append(f"[{i}:v]scale=360:-1,pad=360:760:0:0:color=0x140a0a,drawtext=text='{txt}':x=10:y=650:fontsize=17:line_spacing=4:fontcolor=white[v{i}]")
    layout = "|".join(f"{(i % 5) * 360}_{(i // 5) * 760}" for i in range(len(tiles)))
    dest = core.build(n) / "audit" / f"{code}_storyboard.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", ";".join(filt) + ";" + "".join(f"[v{i}]" for i in range(len(tiles))) +
                    f"xstack=inputs={len(tiles)}:layout={layout}:fill=0x140a0a", "-q:v", "3", str(dest)], check=True)
    print("storyboard:", dest)
    return dest


def sheets(n, code, times=None, cols=5, width=360, out=None):
    """Screenshot the project at the given times (seconds) and tile them into <out>/sheet.jpg."""
    P = core.build(n) / code
    if not (P / "index.html").exists():
        raise SystemExit(f"{P} has no project: run `dod project {n} {code}` first")
    times = times or default_times(n, code)
    out = Path(out) if out else core.build(n) / "audit" / f"{code}_shots"
    out.mkdir(parents=True, exist_ok=True)
    nm, ch = node_modules(), chrome()
    if not nm or not ch:
        raise SystemExit("puppeteer-core or Chrome not found: run `dod doctor`")
    env = dict(os.environ, DOD_NODE_MODULES=nm, DOD_CHROME=ch)
    r = subprocess.run(["node", str(SCRIPTS / "shots.mjs"), str(P), str(out), ",".join(str(t) for t in times), str(cols), str(width)],
                       env=env, capture_output=True, text=True)
    print(r.stdout[-1500:])
    if r.returncode != 0:
        print(r.stderr[-1500:])
        raise SystemExit("contact sheet failed")
    print("look at:", out / "sheet.jpg")
    return out / "sheet.jpg"


def probe(path):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                                  capture_output=True, text=True).stdout or "{}")
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), {})
    a = next((s for s in j.get("streams", []) if s.get("codec_type") == "audio"), {})
    return v, a, j.get("format", {})


def render(n, code, segs=None, force=False):
    """Render in 10 s pieces (each resumable), join them, add the mix. Writes out/<code>/final.mp4 and out/<file name>."""
    _, films = core.load_films(n)
    F = films[code]
    cfg = core.config()["video"]
    step, total = cfg["segment_seconds"], cfg["seconds"]
    P = core.build(n) / code
    OUT = core.build(n) / "out" / code
    OUT.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, HYPERFRAMES_NO_TELEMETRY="1", DO_NOT_TRACK="1")
    todo = [int(s) for s in segs] if segs else list(range(0, total, step))
    # The first piece of a render often fails at once ("capture aborted while a capture call was in flight (frame
    # 0/...)", 11 and 12 Dec 2026) and goes through when tried again, so a failed piece is tried once more at the end.
    failed = []
    for attempt in (1, 2):
        for s in (todo if attempt == 1 else failed[:]):
            if attempt == 2:
                failed.remove(s)
                print(f"=== {code} piece {s} second try", flush=True)
            if not _piece(code, s, step, P, OUT, env, force or attempt == 2):
                failed.append(s)
        if not failed:
            break
    want = [OUT / f"seg_{s:02d}.mp4" for s in range(0, total, step)]
    missing = [f.name for f in want if not f.exists()]
    if missing:
        print("not joined, pieces missing:", ", ".join(missing))
        return None
    (OUT / "list.txt").write_text("".join(f"file '{f}'\n" for f in want), encoding="utf-8")
    mix = core.build(n) / "audio" / f"{code}_mix.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(OUT / "list.txt"), "-an", "-c", "copy", str(OUT / "picture.mp4")], check=True)
    from . import subs
    ass = subs.write(n, code)
    vf = "ass=" + str(ass).replace(":", "\\:")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / "picture.mp4"), "-i", str(mix), "-map", "0:v", "-map", "1:a", "-vf", vf,
                    "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", str(total), "-movflags", "+faststart", str(OUT / "final_tmp.mp4")], check=True)
    os.replace(OUT / "final_tmp.mp4", OUT / "final.mp4")
    named = core.build(n) / "out" / F["out"]
    shutil.copy(OUT / "final.mp4", named)
    print("ALL DONE", code, named)
    verify(n, code)
    return named


def master(n, code):
    _, films = core.load_films(n)
    named = core.build(n) / "out" / films[code]["out"]
    if named.exists():
        return named
    f = core.build(n) / "out" / code / "final.mp4"
    return f if f.exists() else None


def verify(n, code):
    """Quick format check of the finished reel. The full check is `dod audit`."""
    m = master(n, code)
    if not m:
        print(code, "no finished video")
        return False
    cfg = core.config()["video"]
    v, a, fmt = probe(m)
    ok = (v.get("width") == cfg["width"] and v.get("height") == cfg["height"] and str(v.get("nb_frames")) == str(cfg["fps"] * cfg["seconds"])
          and abs(float(fmt.get("duration", 0)) - cfg["seconds"]) <= 0.1 and a.get("codec_name") == "aac")
    print(f"{code} {'OK' if ok else 'NOT OK'}: {m.name}, {v.get('width')}x{v.get('height')}, {v.get('nb_frames')} frames, "
          f"{float(fmt.get('duration', 0)):.2f} s, {a.get('codec_name')}, {m.stat().st_size / 1e6:.1f} MB")
    return ok


def _piece(code, s, step, P, OUT, env, force):
    """Render one 10 s piece to out/<code>/seg_SS.mp4. True when the piece is there."""
    f = OUT / f"seg_{s:02d}.mp4"
    if f.exists() and f.stat().st_size > 0 and not force:
        print("skip", f.name)
        return True
    tmp = OUT / f"tmp_{s}.mp4"
    print(f"=== {code} piece {s}-{s + step} s start {core.now_ist():%H:%M:%S}", flush=True)
    r = subprocess.run(hf_cmd() + ["render", "--browser-gpu", "--quality", "delivery", "--start", str(s), "--end", str(s + step), "-o", str(tmp)],
                       cwd=P, env=env, capture_output=True, text=True)
    for line in (r.stdout + r.stderr).splitlines():
        if any(k in line for k in ("rendered in", "✗", "Fix:", "rror")):
            print("   ", line.strip()[:300])
    if tmp.exists() and tmp.stat().st_size > 0:
        os.replace(tmp, f)
        print(f"=== {code} piece {s} done {core.now_ist():%H:%M:%S}", flush=True)
        return True
    print(f"=== {code} piece {s} FAILED", flush=True)
    return False
