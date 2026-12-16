"""audit: check the three reels of a day and what was saved in Drive, and write the report.

Writes  <work>/dayNNN/audit/{report.json, report.txt, Day NNN audit.html, <code>_sheet.jpg}
        days/dayNNN/audit.json (committed)
Visual check: <work>/dayNNN/audit/visual.json, written by the agent after reading the three <code>_sheet.jpg:
  {"mb": {"ok": true, "notes": "..."}, "rm": {...}, "hs": {...}}
Drive check: a JSON the agent writes after listing each Drive day folder with the connector:
  {"mb": [{"title": "...", "mimeType": "...", "fileSize": "123"}], "rm": [...], "hs": [...]}
"""
import html
import re
import subprocess

from . import core, hf, pack


def _run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def _f(x, d=0.0):
    try:
        return float(x)
    except Exception:
        return d


def caption_problems(cap, n, fmt=None):
    """Format rules for the Instagram caption. Returns a list of problems (empty = fine).

    v1 (Days 1 to 8): 5 lines, 5 lowercase hashtags, 'Day N of 400'.
    v2 (from Day 9, the v2 content pack): hook line, story line(s), the comment question, then a last line of exactly
    8 hashtags starting #dollsofdharma #sanatandharma (topic tags may be CamelCase for reading)."""
    fmt = fmt or core.fmt(n)
    lines = [l for l in (cap or "").split("\n") if l.strip()]
    tags = re.findall(r"#\S+", lines[-1]) if lines else []
    bad = []
    if len(cap or "") > 2200:
        bad.append("over 2,200 characters")
    if fmt == "v2":
        if not 3 <= len(lines) <= 6:
            bad.append(f"{len(lines)} lines (want 3 to 6: hook, story, question, hashtags)")
        if len(tags) != 8:
            bad.append(f"{len(tags)} hashtags in the last line (want 8)")
        if [t.lower() for t in tags[:2]] != ["#dollsofdharma", "#sanatandharma"]:
            bad.append("hashtags must start #dollsofdharma #sanatandharma")
        if lines and len(lines[0]) > 125:
            bad.append(f"first line is {len(lines[0])} characters (want 125 or fewer, it shows before 'more')")
        if not any("?" in l for l in lines[1:-1]):
            bad.append("no question for the comments before the hashtags")
        return bad
    if len(lines) != 5:
        bad.append(f"{len(lines)} lines (want 5)")
    if len(tags) != 5:
        bad.append(f"{len(tags)} hashtags in the last line (want 5)")
    if any(t != t.lower() for t in tags):
        bad.append("hashtags must be lowercase")
    if f"Day {n} of 400" not in (cap or ""):
        bad.append(f"'Day {n} of 400' missing")
    return bad


def cta_ok(line, n):
    """v1 ends on 'Tomorrow: ... Follow so you don't miss it.'; v2 ends on a question the viewer answers in a comment."""
    return "?" in line if core.fmt(n) == "v2" else "follow" in line.lower()


def audit_film(n, code, F, r, ssim=True):
    rows = []
    cfgv = core.config()["video"]
    cfgd = core.config()["drive_copy"]

    def add(name, ok, detail, warn=False):
        rows.append(dict(check=name, status="PASS" if ok else ("WARN" if warn else "FAIL"), detail=detail))

    D = core.build(n)
    master = hf.master(n, code)
    if not master:
        add("Master video file", False, f"missing in {D / 'out'}")
        return rows, None
    v, a, fmt = hf.probe(master)
    size = master.stat().st_size
    dur = _f(fmt.get("duration"))
    frames = cfgv["fps"] * cfgv["seconds"]
    add("Master video file", size > 5_000_000, f"{master.name}, {size / 1e6:.1f} MB")
    add("Picture format", v.get("codec_name") == "h264" and v.get("width") == cfgv["width"] and v.get("height") == cfgv["height"]
        and v.get("r_frame_rate") == f"{cfgv['fps']}/1" and v.get("pix_fmt") == "yuv420p",
        f"{v.get('codec_name')} {v.get('width')}x{v.get('height')} {v.get('r_frame_rate')} fps {v.get('pix_fmt')}")
    add("Length", abs(dur - cfgv["seconds"]) <= 0.1 and str(v.get("nb_frames")) == str(frames),
        f"{dur:.2f} s, {v.get('nb_frames')} frames (want {cfgv['seconds']}.00 s, {frames})")
    add("Audio format", a.get("codec_name") == "aac" and a.get("sample_rate") == "48000", f"{a.get('codec_name')} {a.get('sample_rate')} Hz {a.get('channels')} ch")
    p = _run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(master), "-vf", "blackdetect=d=0.4:pix_th=0.10,freezedetect=n=-60dB:d=3",
              "-af", "ebur128=peak=true,silencedetect=noise=-45dB:d=1.5", "-f", "null", "-"]).stderr
    summ = p[p.rfind("Summary:"):] if "Summary:" in p else ""
    I = re.search(r"I:\s+(-?[\d.]+) LUFS", summ)
    TP = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ)
    I = _f(I.group(1), -99) if I else -99
    TP = _f(TP.group(1), 9) if TP else 9
    add("Loudness", -16.0 <= I <= -13.0, f"{I:.1f} LUFS integrated (want -16 to -13)")
    add("True peak", TP <= -0.3, f"{TP:.1f} dBTP (want -0.3 or lower)")
    sil = re.findall(r"silence_start: ([\d.]+)", p)
    add("No silent gap", not sil, "none over 1.5 s" if not sil else "silence at " + ", ".join(f"{float(s):.1f} s" for s in sil))
    blk = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", p)
    add("No black stretch", not blk, "none over 0.4 s" if not blk else "black at " + ", ".join(f"{float(s):.1f}-{float(e):.1f} s" for s, e in blk))
    frz = re.findall(r"freeze_start: ([\d.]+)", p)
    add("No frozen picture", not frz, "none over 3 s" if not frz else "still picture from " + ", ".join(f"{float(s):.1f} s" for s in frz), warn=True)
    y = _run(["ffmpeg", "-hide_banner", "-nostats", "-ss", "0.2", "-i", str(master), "-frames:v", "1", "-vf",
              "signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"]).stderr
    y = re.search(r"YAVG=([\d.]+)", y)
    y = _f(y.group(1), 0) if y else 0
    add("First frame readable (hook)", y >= 25, f"average brightness {y:.0f} of 255 at 0.2 s (want 25 or more)", warn=True)
    M = core.read_json(D / "audio" / f"{code}_mixinfo.json")
    if M:
        placed = M.get("placed", [])
        ok = len(placed) == len(F["lines"]) and placed and placed[0][0] <= 0.6 and placed[-1][1] <= 59.2
        add("Narration placed", bool(ok), f"{len(placed)} of {len(F['lines'])} lines, first at {placed[0][0]:.2f} s, last ends {placed[-1][1]:.2f} s" if placed else "no lines placed")
    else:
        add("Narration placed", False, "mixinfo.json missing")
    caps = F.get("caps", [])
    covered = {c[0] for c in caps}
    longest = max((len(x) for c in caps for x in c[3]), default=0)
    add("On-screen captions", len(caps) > 0 and covered == set(range(len(F["lines"]))) and caps[-1][4] == "end",
        f"{len(caps)} captions over {len(covered)} of {len(F['lines'])} lines, last is '{caps[-1][4] if caps else '-'}'")
    add("Caption line length", longest <= 30, f"longest row {longest} characters (want 30 or fewer)", warn=True)
    words = sum(len(l.split()) for l in F["lines"])
    add("Script length", 85 <= words <= 140, f"{words} spoken words (want 85 to 140), hook {len(F['lines'][0].split())} words", warn=True)
    add("CTA in last line", cta_ok(F["lines"][-1], n), F["lines"][-1][:80])
    cap = pack.caption_text(n, code)
    bad = caption_problems(cap, n)
    add("Instagram caption", not bad, ("v2 format, 8 hashtags, %d characters" if core.fmt(n) == "v2" else "5 lines, 5 lowercase hashtags, %d characters") % len(cap) if not bad else "; ".join(bad))
    add("Fact check", r["fact"] is not None and r["source"] is not None, f"score {r['fact']}%, source: {r['source']}, how checked: {r['checked']}")
    rs = pack.research_lines(n, code)
    add("Research notes for this day", bool(rs), f"{len(rs)} points saved with the script" if rs else "no research file for this day (not re-checked online)", warn=True)
    dc = D / "drive" / f"{code}_video.mp4"
    copy_size = None
    if dc.exists():
        cv, _, cf = hf.probe(dc)
        copy_size = dc.stat().st_size
        add("Drive copy file", copy_size < cfgd["max_bytes"] and cv.get("width") == cfgv["width"] and cv.get("height") == cfgv["height"]
            and str(cv.get("nb_frames")) == str(frames) and abs(_f(cf.get("duration")) - cfgv["seconds"]) <= 0.1,
            f"{copy_size / 1e6:.2f} MB, {cv.get('width')}x{cv.get('height')}, {cv.get('nb_frames')} frames, {_f(cf.get('duration')):.2f} s")
        if ssim:
            s = _run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(dc), "-i", str(master), "-lavfi", "[0:v][1:v]ssim", "-f", "null", "-"]).stderr
            s = re.search(r"All:([\d.]+)", s)
            s = _f(s.group(1), 0) if s else 0
            add("Drive copy likeness", s >= 0.975, f"SSIM {s:.3f} against the master (want 0.975 or more)", warn=True)
    else:
        add("Drive copy file", False, f"missing: {dc}")
    sheet = D / "audit" / f"{code}_sheet.jpg"
    _run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-vf", "fps=1/5:start_time=1,scale=270:480,tile=6x2", "-frames:v", "1", "-q:v", "3", str(sheet)])
    return rows, dict(master=str(master), copy_size=copy_size, sheet=str(sheet) if sheet.exists() else None)


def run(n, drive_json=None, ssim=True):
    n = int(n)
    _, films = core.load_films(n)
    info = core.day(n)
    AUD = core.build(n) / "audit"
    AUD.mkdir(parents=True, exist_ok=True)
    visual = core.read_json(AUD / "visual.json", {})
    drive = core.read_json(drive_json) if drive_json else None
    report = dict(day=n, date=info["date"], weekday=info["weekday"], made_at=core.now_ist().isoformat(timespec="seconds"), films={})
    for code in core.CODES:
        F, r = films[code], info["films"][code]
        rows, meta = audit_film(n, code, F, r, ssim=ssim)
        v = visual.get(code)
        rows.append(dict(check="Visual check of contact sheet", status=("PASS" if v.get("ok") else "FAIL") if v else "WARN",
                         detail=(v.get("notes") or "looked at, fine") if v else "not recorded"))
        if drive is None:
            rows.append(dict(check="Saved in Drive day folder", status="WARN", detail="Drive not checked in this run"))
        else:
            t = lambda f: f.get("title", "")
            files = drive.get(code, [])
            sup = [f for f in files if "superseded" in t(f)]  # earlier versions the owner keeps (renamed, never trashed)
            files = [f for f in files if "superseded" not in t(f)]  # the checks below count only the current versions
            sc = [f for f in files if t(f).startswith(f"Day {n:03d} Script") and "document" in f.get("mimeType", "")]
            cp = [f for f in files if t(f).startswith(f"Day {n:03d} Instagram caption") and "document" in f.get("mimeType", "")]
            vd = [f for f in files if t(f).startswith(f"Day {n:03d} Video") and f.get("mimeType", "").startswith("video/")]
            size_ok = bool(vd) and meta and meta.get("copy_size") is not None and str(vd[0].get("fileSize")) == str(meta["copy_size"])
            img = lambda f: f.get("mimeType", "").startswith("image/")
            cs = [f for f in files if t(f).startswith(f"Day {n:03d} Character sheet") and img(f)]
            vs = [f for f in files if t(f).startswith(f"Day {n:03d} Visual sheet") and img(f)]
            sb = [f for f in files if t(f).startswith(f"Day {n:03d} Storyboard") and img(f)]
            # what a day folder holds (owner, 10-11 Dec 2026): Days 1-8 three files (script, caption, video); Days 9-10
            # five (plus the character sheet and the storyboard); from Day 11 six (plus the visual sheet)
            want = 3 if n <= 8 else 5 if n <= 10 else 6
            ok = (len(sc) == 1 and len(cp) == 1 and len(vd) == 1 and size_ok and len(files) == want
                  and (want == 3 or (len(cs) == 1 and len(sb) == 1)) and (want < 6 or len(vs) == 1))
            rows.append(dict(check="Saved in Drive day folder", status="PASS" if ok else "FAIL",
                             detail=f"{len(files)} of {want} files" + (f" (and {len(sup)} superseded)" if sup else "") + f": script {len(sc)}, caption {len(cp)}, video {len(vd)}"
                             + (f", character sheet {len(cs)}, storyboard {len(sb)}" if want > 3 else "")
                             + (f", visual sheet {len(vs)}" if want > 5 else "")
                             + (f", video {int(vd[0].get('fileSize', 0)) / 1e6:.2f} MB {'matches' if size_ok else 'does NOT match'} the local copy" if vd else "")))
        bad = [x for x in rows if x["status"] == "FAIL"]
        warn = [x for x in rows if x["status"] == "WARN"]
        report["films"][code] = dict(series=r["series"], title=F["title"], verdict="FAIL" if bad else ("PASS with notes" if warn else "PASS"),
                                     fails=len(bad), warns=len(warn), rows=rows, folder=r["day_folder"], folder_id=r["day_folder_id"],
                                     sheet=(meta or {}).get("sheet"))
    fails = sum(f["fails"] for f in report["films"].values())
    warns = sum(f["warns"] for f in report["films"].values())
    report.update(verdict="FAIL" if fails else ("PASS with notes" if warns else "PASS"), fails=fails, warns=warns)
    core.write_json(AUD / "report.json", report)
    slim = {k: v for k, v in report.items() if k != "films"}
    slim["films"] = {c: {k: v for k, v in f.items() if k != "sheet"} for c, f in report["films"].items()}
    core.write_json(core.src(n) / "audit.json", slim)
    T = [f"DAY {n} AUDIT ({info['weekday']} {info['date']}): {report['verdict']}  [{fails} failed, {warns} notes]"]
    for code, f in report["films"].items():
        T.append(f"\n{f['series']} - {f['title']}: {f['verdict']}")
        T += [f"  {x['status']}: {x['check']} - {x['detail']}" for x in f["rows"] if x["status"] != "PASS"]
        T.append(f"  passed {sum(1 for x in f['rows'] if x['status'] == 'PASS')} of {len(f['rows'])} checks")
    (AUD / "report.txt").write_text("\n".join(T) + "\n", encoding="utf-8")
    e = html.escape
    H = [f"<h1>Day {n} audit · {info['weekday']} {info['date']}</h1><p><b>Result: {report['verdict']}</b> ({fails} failed, {warns} notes). Checked at {report['made_at']}.</p>"]
    for code, f in report["films"].items():
        link = f"https://drive.google.com/drive/folders/{f['folder_id']}" if f["folder_id"] else ""
        H.append(f"<h2>{e(f['series'])}: {e(f['title'])} ({f['verdict']})</h2>" + (f'<p>Drive folder: <a href="{link}">{e(f["folder"])}</a></p>' if link else ""))
        H.append("<table border='1' cellpadding='4'><tr><th>Check</th><th>Result</th><th>Detail</th></tr>"
                 + "".join(f"<tr><td>{e(x['check'])}</td><td>{x['status']}</td><td>{e(str(x['detail']))}</td></tr>" for x in f["rows"]) + "</table>")
    # days/dayNNN/run_notes.txt: what the run decided on its own, what it could not verify, credits. One point per line;
    # a line that starts with "# " is a heading. It goes into the audit document as written.
    notes = core.src(n) / "run_notes.txt"
    if notes.exists():
        H.append("<h2>Run notes</h2>")
        items = []
        for line in notes.read_text(encoding="utf-8").splitlines() + ["# "]:
            line = line.strip()
            if line.startswith("#"):
                if items:
                    H.append("<ul>" + "".join(f"<li>{e(x)}</li>" for x in items) + "</ul>")
                    items = []
                if line.lstrip("# ").strip():
                    H.append(f"<h3>{e(line.lstrip('# ').strip())}</h3>")
            elif line:
                items.append(line.lstrip("- ").strip())
    doc = AUD / f"Day {n:03d} audit.html"
    doc.write_text("<html><body>" + "".join(H) + "</body></html>", encoding="utf-8")
    print("\n".join(T))
    print("\nreport:", AUD / "report.txt")
    print("upload:", f"sha256:{pack.sha256(doc)}:{doc}", "as", f"'Day {n:03d} audit - {core.post_date(n).strftime('%d %b %Y')}'",
          "to Drive folder", core.folders().get("audit_reports", {}).get("id"))
    print("sheets to look at:", ", ".join(str(f["sheet"]) for f in report["films"].values()))
    return report


def mark_reel(n, code, note=None):
    """Record one reel of a day as made and in Drive (a reel built outside the nightly run). The day stays not done,
    so `dod tonight` still lists it, naming the reels already made so the run builds only the others."""
    n = int(n)
    p = core.progress()
    e = p.get(str(n), {})
    done = sorted(set(e.get("reels_done", [])) | {code}, key=core.CODES.index)
    e.update(status="done" if done == list(core.CODES) and e.get("audit_sent") else e.get("status", "partial"),
             posts=core.post_date(n).isoformat(), reels_done=done)
    e.setdefault("drive", {})[code] = core.day_folder_id(n, code)
    if note:
        e.setdefault("notes", {})[code] = note
    p[str(n)] = e
    core.save_progress(p)
    print("progress:", n, e)


def mark(n, status, audit_doc=None, note=None):
    """Record the outcome of a day in state/progress.json. status: done | partial."""
    n = int(n)
    rep = core.read_json(core.build(n) / "audit" / "report.json", {})
    p = core.progress()
    e = p.get(str(n), {})
    e.update(status=status, posts=core.post_date(n).isoformat(), made=e.get("made") or core.now_ist().date().isoformat(),
             audit_sent=core.now_ist().date().isoformat(), audit_verdict=rep.get("verdict"),
             drive={c: core.day_folder_id(n, c) for c in core.CODES})
    if audit_doc:
        e["audit_doc"] = audit_doc
    if note:
        e["note"] = note
    p[str(n)] = e
    core.save_progress(p)
    print("progress:", n, e)
