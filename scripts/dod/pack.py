"""pack: prepare what goes into the Drive day folders, and print the upload plan.

For each reel: the script page and the Instagram caption page (HTML, they become Google Docs) and, with --video-copy,
a copy of the reel small enough for the Drive connector. Also copies the caption text into days/dayNNN/captions/.
"""
import hashlib
import html
import os
import subprocess

from . import core, hf


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def caption_text(n, code):
    """The Instagram caption: days/dayNNN/captions/<code>.txt if written tonight, else the calendar's."""
    own = core.src(n) / "captions" / f"{code}.txt"
    if own.exists():
        return own.read_text(encoding="utf-8").strip()
    return (core.row(n, code)["caption"] or "").strip()


def research_lines(n, code):
    f = core.src(n) / "research" / f"{code}.txt"
    return [l.strip() for l in f.read_text(encoding="utf-8").splitlines() if l.strip()] if f.exists() else []


def encode_copy(n, code, kbps):
    cfg = core.config()["drive_copy"]
    D = core.build(n)
    src, mix = hf.master(n, code), D / "audio" / f"{code}_mix.wav"
    dst, log = D / "drive" / f"{code}_video.mp4", str(D / "drive" / f"pl_{code}")
    v = ["-c:v", "libx264", "-preset", cfg["preset"], "-tune", cfg["tune"], "-b:v", f"{kbps}k", "-maxrate", f"{2 * kbps}k",
         "-bufsize", f"{4 * kbps}k", "-pix_fmt", "yuv420p"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-an", *v, "-pass", "1", "-passlogfile", log, "-f", "null", "/dev/null"], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-i", str(mix), "-map", "0:v", "-map", "1:a", *v, "-pass", "2", "-passlogfile", log,
                    "-c:a", "aac", "-b:a", f"{cfg['audio_kbps']}k", "-ar", "48000", "-t", "60", "-movflags", "+faststart", str(dst) + ".tmp.mp4"], check=True)
    os.replace(str(dst) + ".tmp.mp4", dst)
    for junk in (D / "drive").glob(f"pl_{code}*"):
        junk.unlink()
    return dst


def run(n, video_copy=False, redo=False, codes=None):
    n = int(n)
    _, films = core.load_films(n)
    info = core.day(n)
    cfg = core.config()["drive_copy"]
    D = core.build(n) / "drive"
    D.mkdir(parents=True, exist_ok=True)
    e = html.escape
    plan = []
    for code, r in info["films"].items():
        if codes and code not in codes:
            continue
        F = films[code]
        label = r["series"]
        doc = (f"<h1>Day {n} · {label} · {e(F['title'])}</h1><p>Posting date: {info['weekday']} {info['date']}. "
               "Video: 60 seconds, 1080 x 1920, narrated in Rakshith's voice.</p>")
        # films.py may correct what the calendar says once the story has been read in its source: source, fact, fact_note, visual
        src_, fact_, note_ = F.get("source", r["source"]), F.get("fact", r["fact"]), F.get("fact_note", r["fact_note"])
        doc += f"<h2>Source and fact score</h2><p>{e(str(src_))}. Fact score: {fact_}%. {e(str(note_))} ({e(str(r['checked']))})</p>"
        rs = research_lines(n, code)
        if rs:
            doc += "<h2>Research and fact check</h2><ul>" + "".join(f"<li>{e(l)}</li>" for l in rs) + "</ul>"
        doc += (f"<h2>Voice hook (first 3 seconds)</h2><p>{e(F['lines'][0])}</p><h2>On-screen text hook</h2><p>{e(' / '.join(F['caps'][0][3]) if F['caps'] else str(r['text_hook']))}</p>"
                f"<h2>Visual hook (first shot)</h2><p>{e(str(F.get('visual', r['visual_hook'])))}</p>")
        doc += "<h2>Narration script (as recorded)</h2>" + "".join(f"<p>{e(l)}</p>" for l in F["lines"])
        if F.get("voice"):
            doc += "<h2>Narration with emotion tags (sent to ElevenLabs)</h2>" + "".join(f"<p>{e(l)}</p>" for l in F["voice"])
        if r.get("format") == "v2":
            sub = ", ".join(f"{k} {v}/20" for k, v in r["subscores"].items())
            doc += (f"<h2>Story score (v2 content pack)</h2><p>{r['story_score']}/100, {e(r['band'])} ({sub}). {e(r['score_note'])}</p>"
                    f"<p>Fact flag: {e(r['fact_flag'] or 'none')}</p>"
                    f"<h2>Cover text</h2><p>{e(r['cover_text'])}</p><h2>Facebook first line</h2><p>{e(r['facebook_line'])}</p>")
        doc += f"<h2>CTA (last line)</h2><p>{e(F['lines'][-1])}</p>"
        doc += "<h2>Captions on screen</h2><ul>" + "".join("<li>" + e(" / ".join(c[3])) + "</li>" for c in F["caps"]) + "</ul>"
        (D / f"{code}_script.html").write_text("<html><body>" + doc + "</body></html>", encoding="utf-8")
        cap = caption_text(n, code)
        if not cap:
            raise SystemExit(f"no Instagram caption for {code}: write {core.src(n) / 'captions' / (code + '.txt')}")
        (core.src(n) / "captions").mkdir(parents=True, exist_ok=True)
        (core.src(n) / "captions" / f"{code}.txt").write_text(cap + "\n", encoding="utf-8")
        (D / f"{code}_caption.html").write_text(
            "<html><body>" + "".join(f"<p>{e(l)}</p>" for l in cap.split("\n") if l.strip()) + "</body></html>", encoding="utf-8")
        items = [(f"Day {n:03d} Script - {F['title']}", "text/html", D / f"{code}_script.html"),
                 (f"Day {n:03d} Instagram caption - {F['title']}", "text/html", D / f"{code}_caption.html")]
        if video_copy:
            dst = D / f"{code}_video.mp4"
            if redo or not (dst.exists() and dst.stat().st_size < cfg["max_bytes"]):
                if not hf.master(n, code):
                    raise SystemExit(f"{code}: no finished video to copy. Run `dod render {n} {code}` first.")
                for kbps in cfg["video_kbps"]:
                    dst = encode_copy(n, code, kbps)
                    if dst.stat().st_size < cfg["max_bytes"]:
                        break
            if dst.stat().st_size >= cfg["max_bytes"]:
                raise SystemExit(f"{dst} is {dst.stat().st_size} bytes: over the Drive limit even at the lowest bitrate")
            items.append((f"Day {n:03d} Video - {F['title']}.mp4", "video/mp4 (disableConversionToGoogleType true)", dst))
        # pre-production pack (owner, 10-11 Dec 2026): the character sheet, the visual sheet (from Day 11) and the
        # storyboard go in the day folder too
        A = core.build(n) / "audit"
        sheets_ = [("cast", "Character sheet"), ("visuals", "Visual sheet"), ("storyboard", "Storyboard")]
        for kind, name in (sheets_ if n >= 11 else [sheets_[0], sheets_[2]]):
            src = A / f"{code}_{kind}.jpg"
            if not src.exists():
                raise SystemExit(f"{code}: {src.name} is missing: run `dod {kind} {n} {code}` and check it first")
            items.append((f"Day {n:03d} {name} - {F['title']}.jpg", "image/jpeg (disableConversionToGoogleType true)", src))
        plan.append(dict(code=code, series=label, month_folder=r["month_folder"], month_folder_id=r["month_folder_id"],
                         day_folder=r["day_folder"], day_folder_id=r["day_folder_id"],
                         files=[dict(title=t, mime=m, ref=f"sha256:{sha256(p)}:{p}", bytes=p.stat().st_size) for t, m, p in items]))
    core.write_json(D / "upload_plan.json", plan)
    for p in plan:
        print(f"\n{p['series']}: {p['month_folder']} [{p['month_folder_id']}] / {p['day_folder']} [{p['day_folder_id'] or 'create it'}]")
        for f in p["files"]:
            print(f"  {f['title']}\n    mime {f['mime']}  {f['bytes']} bytes\n    base64Content {f['ref']}")
    print("\nplan saved:", D / "upload_plan.json")
    return plan


def set_day_folder(n, code, folder_id):
    """Record a Drive day folder id after creating it."""
    F = core.folders()
    F["series"][core.series(code)["drive"]]["days"][str(int(n))] = folder_id
    core.write_json(core.STATE / "drive_folders.json", F)
    print("recorded", core.series(code)["drive"], "day", n, folder_id)
