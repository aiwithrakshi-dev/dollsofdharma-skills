"""doctor, lint, status, learn: the small tools around the pipeline."""
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from . import core, hf, pack


def doctor():
    """Check that this machine can run the whole pipeline. Prints one line per check and the fix for each failure."""
    rows = []

    def add(name, ok, detail, fix=""):
        rows.append((name, ok, detail, fix))

    for tool in ("ffmpeg", "ffprobe", "node", "git"):
        p = shutil.which(tool)
        add(tool, bool(p), p or "not found", f"install {tool}")
    enc = subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout if shutil.which("ffmpeg") else ""
    add("ffmpeg encoders", "libx264" in enc and "libmp3lame" in enc, "libx264 and libmp3lame" if "libx264" in enc and "libmp3lame" in enc else "missing libx264 or libmp3lame",
        "install an ffmpeg build with libx264 and libmp3lame")
    try:
        import numpy
        add("python numpy", True, numpy.__version__)
    except Exception:
        add("python numpy", False, "not importable", "pip install numpy")
    cmd = hf.hf_cmd()
    add("HyperFrames CLI", True, " ".join(cmd), "")
    ch = hf.chrome()
    add("Chrome", bool(ch), ch or "not found", "install Google Chrome or set DOD_CHROME")
    nm = hf.node_modules()
    add("puppeteer-core (contact sheets)", bool(nm), nm or "not found",
        f"run once: npx --yes hyperframes@{core.config()['hyperframes']['version']} --version   (it installs puppeteer-core in the npx cache), or set DOD_NODE_MODULES")
    for f in ("world/kit.js", "world/dolls.js", "world/stage.js", "world/main.js", "templates/index.tpl.html", "templates/titles.tpl.html",
              "vendor/three.module.min.js", "hyperframes.json"):
        add("engine/" + f, (core.ENGINE / f).exists(), "ok" if (core.ENGINE / f).exists() else "missing", "restore it from git")
    for code in core.CODES:
        t = core.ENGINE / "themes" / f"{code}.mp3"
        gid = core.series(code)["theme_generation_id"]
        add(f"theme {code}", t.exists(), "ok" if t.exists() else "missing",
            f"ElevenLabs creative_get_generations for generation {gid}, then curl the preview_url to {t}")
    rows_ = core.calendar_rows()
    add("calendar", len(rows_) == 3 * core.total_days(), f"{len(rows_)} rows, {sum(1 for r in rows_ if r['script'])} scripted", "restore data/calendar.json from git")
    F = core.folders()
    add("Drive folder map", bool(F and F.get("root")), f"root {F['root']['id']}" if F else "missing", "restore state/drive_folders.json from git")
    try:
        core.WORK.mkdir(parents=True, exist_ok=True)
        add("work area", True, str(core.WORK))
    except Exception as e:
        add("work area", False, str(e), "set DOD_WORK to a writable folder")
    bad = 0
    for name, ok, detail, fix in rows:
        print(f"{'OK  ' if ok else 'FAIL'} {name}: {detail}" + (f"\n       fix: {fix}" if not ok and fix else ""))
        bad += 0 if ok else 1
    print(f"\n{'Ready.' if not bad else str(bad) + ' problem(s) to fix before a run.'}")
    return bad == 0


def lint(n, code=None):
    """Static checks on a day's sources before any audio or render time is spent."""
    n = int(n)
    _, films = core.load_films(n)
    problems = []
    for c in ([code] if code else core.CODES):
        F = films[c]

        def bad(msg):
            problems.append(f"{c}: {msg}")

        lines, caps = F["lines"], F.get("caps", [])
        words = sum(len(l.split()) for l in lines)
        if not 9 <= len(lines) <= 10:
            bad(f"{len(lines)} spoken lines (want 9 or 10)")
        if not 85 <= words <= 140:
            bad(f"{words} spoken words (want 85 to 140)")
        if "follow" not in lines[-1].lower():
            bad("the last line is not a CTA with 'Follow'")
        if not caps:
            bad("no on-screen captions (caps is empty)")
        else:
            if caps[0][4] != "hook" or caps[-1][4] != "end":
                bad("the first caption must be kind 'hook' and the last kind 'end'")
            if {x[0] for x in caps} != set(range(len(lines))):
                bad("every spoken line needs at least one caption")
            for i, u0, u1, rows, kind in caps:
                if not 0 <= u0 < u1 <= 1:
                    bad(f"caption on line {i}: u0/u1 must satisfy 0 <= u0 < u1 <= 1")
                if kind not in ("hook", "line", "stamp", "name", "end"):
                    bad(f"caption on line {i}: unknown kind {kind}")
                if any(len(x) > 30 for x in rows):
                    bad(f"caption on line {i}: a row is over 30 characters")
        if F["ready"] != f"{core.tag(n)}-{c}":
            bad(f"ready is {F['ready']}, want {core.tag(n)}-{c}")
        if re.search(r"[^\w .\-]", F["out"][:-4]):
            bad(f"file name has characters outside letters, digits, space, dot, dash: {F['out']}")
        cp = pack.caption_text(n, c)
        from .audit import caption_problems
        for p in caption_problems(cp, n):
            bad("Instagram caption: " + p)
        story = core.src(n) / "stories" / f"{c}.js"
        if not story.exists():
            bad(f"stories/{c}.js is missing")
            continue
        js = story.read_text(encoding="utf-8")
        for need in ("export const DURATION = 60", "export function createWorld"):
            if need not in js:
                bad(f"stories/{c}.js lacks `{need}`")
        if f'"{F["ready"]}"' not in js.replace("'", '"'):
            bad(f"stories/{c}.js: READY must be \"{F['ready']}\"")
        for imp in re.findall(r'from\s+["\']([^"\']+)["\']', js):
            if imp not in ("./stage.js", "./dolls.js", "./kit.js", "./beats.js"):
                bad(f"stories/{c}.js imports {imp}: only ./stage.js, ./dolls.js, ./kit.js, ./beats.js are in the project")
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td) / "story.mjs"
            tmp.write_text(js, encoding="utf-8")
            r = subprocess.run(["node", "--check", str(tmp)], capture_output=True, text=True)
            if r.returncode != 0:
                bad("stories/%s.js does not parse: %s" % (c, r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "syntax error"))
    for p in problems:
        print("PROBLEM", p)
    print("lint: " + ("clean" if not problems else f"{len(problems)} problem(s)"))
    return not problems


def status():
    p = core.progress()
    done = sorted(int(k) for k, v in p.items() if v.get("status") == "done")
    print(f"days done: {len(done)} of {core.total_days()}" + (f" (last: Day {done[-1]}, posts {core.post_date(done[-1])})" if done else ""))
    for k in sorted(p, key=int)[-7:]:
        v = p[k]
        print(f"  Day {int(k):3d}  posts {v.get('posts')}  {v.get('status'):8s} audit: {v.get('audit_verdict')}  {v.get('note', '')}")


def learn(title, text):
    """Add a dated entry to learnings/LEARNINGS.md (what changed in the engine, what it fixed, what to try next)."""
    f = core.LEARN / "LEARNINGS.md"
    stamp = core.now_ist().strftime("%d %b %Y")
    with open(f, "a", encoding="utf-8") as fh:
        fh.write(f"\n## {stamp}: {title.strip()}\n\n{text.strip()}\n")
    print("added to", f)


PROGRESS_START, PROGRESS_END = "<!-- progress:start -->", "<!-- progress:end -->"


def progress_block(last=7):
    """The README's progress section: how many days are done and the latest days in a table."""
    p = core.progress()
    done = sorted(int(k) for k, v in p.items() if v.get("status") == "done")
    total = core.total_days()
    out = [f"**{len(done)} of {total} days done** ({3 * len(done)} of {3 * total} reels)."
           + (f" Latest: Day {done[-1]}, posting {core.post_date(done[-1]).strftime('%d %b %Y')}." if done else ""), ""]
    if done:
        out += ["| Day | Posts | Mahabharata | Ramayana | Secret story | Audit |", "|---|---|---|---|---|---|"]
        for n in done[-last:][::-1]:
            try:
                _, films = core.load_films(n)
                titles = [films[c]["title"] for c in core.CODES]
            except SystemExit:
                titles = [core.row(n, c)["topic"] for c in core.CODES]
            out.append(f"| {n} | {core.post_date(n).strftime('%d %b %Y')} | " + " | ".join(titles) + f" | {p[str(n)].get('audit_verdict') or '-'} |")
    return "\n".join(out)


def readme():
    """Rewrite the progress section of README.md (between the two progress markers)."""
    f = core.REPO / "README.md"
    text = f.read_text(encoding="utf-8")
    if PROGRESS_START not in text or PROGRESS_END not in text:
        print("README.md has no progress markers; nothing changed")
        return False
    head, rest = text.split(PROGRESS_START, 1)
    _, tail = rest.split(PROGRESS_END, 1)
    new = head + PROGRESS_START + "\n" + progress_block() + "\n" + PROGRESS_END + tail
    if new != text:
        f.write_text(new, encoding="utf-8")
    print("README progress section is up to date")
    return True
