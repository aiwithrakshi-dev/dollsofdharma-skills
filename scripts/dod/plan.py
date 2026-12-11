"""tonight: what a nightly run has to do, and new: set up the sources and build area of a day."""
import datetime
import pprint
import re
import shutil

from . import core


def plan(now, prog, start, total=400):
    """Pure planner. now: aware datetime in IST. prog: progress dict. Returns a dict.

    due   = the day that posts at the next 05:00 IST. It must be finished and audited first.
    build = what to make tonight, in order: the due day if it is not done (urgent), then missed earlier days,
            then the day after the due day, so there is always one day in hand."""
    next5 = now.replace(hour=5, minute=0, second=0, microsecond=0)
    if now >= next5:
        next5 += datetime.timedelta(days=1)
    due = (next5.date() - start).days + 1

    def done(n):
        return prog.get(str(n), {}).get("status") == "done"

    def audited(n):
        return bool(prog.get(str(n), {}).get("audit_sent"))

    build = []
    if 1 <= due <= total and not done(due):
        build.append((due, "URGENT: posts at the next 05:00"))
    build += [(n, "missed earlier day") for n in range(1, max(1, min(due, total + 1))) if not done(n)]
    if 1 <= due + 1 <= total and not done(due + 1):
        build.append((due + 1, "build ahead (posts the day after)"))
    elif not build and 1 <= due + 2 <= total and not done(due + 2):
        # Every nightly run makes one day's three reels (owner's task text). When the day after the due day is already
        # made (a day built by hand, or a night that built ahead), build the next one, so a night is never idle.
        build.append((due + 2, "build ahead (two days in hand: the day after is already made)"))

    def left(hour):
        return round((next5.replace(hour=hour) - now).total_seconds() / 3600, 2)

    in_range = 1 <= due <= total
    return dict(now=now, next5=next5, due=due, due_done=done(due) if in_range else None,
                due_audited=audited(due) if in_range else None, build=build,
                hours=dict(drive=left(5), hard_limit=left(6), audit_report=left(7)), finished=due > total and not build)


def tonight():
    p = plan(core.now_ist(), core.progress(), core.start_date(), core.total_days())
    print(f"Now: {p['now']:%a %d %b %Y %H:%M} IST")
    if p["finished"]:
        print("All 400 days are done. Stop scheduling runs and tell the user.")
        return p
    print(f"Due day (posts {p['next5']:%a %d %b}): Day {p['due']}  finished: {p['due_done']}  audit report sent: {p['due_audited']}")
    h = p["hours"]
    print(f"Hours left: {h['drive']:.1f} h to 05:00 (files in Drive), {h['hard_limit']:.1f} h to 06:00 (hard limit), "
          f"{h['audit_report']:.1f} h to 07:00 (audit report with the user)")
    print("Build tonight, in this order:" if p["build"] else "Nothing to build tonight.")
    prog = core.progress()
    for n, why in p["build"]:
        made = prog.get(str(n), {}).get("reels_done", [])
        rest = [c for c in core.CODES if c not in made]
        extra = f"; already made and in Drive: {', '.join(made)}; build only {', '.join(rest)}" if made else ""
        print(f"  Day {n}: {why}{extra}   (dod info {n})")
    print(f"Audit and report: Day {p['due']} first if its report has not been sent, then every day built tonight.")
    return p


def info(n):
    d = core.day(n)
    print(f"DAY {d['day']}  post on {d['weekday']} {d['date']}")
    for code, r in d["films"].items():
        print(f"\n=== {code} | {r['series']} | {r['topic']}")
        for k in ("source", "fact", "fact_note", "checked", "voice_hook", "text_hook", "visual_hook", "script", "cta",
                  "caption", "next_topic", "status"):
            print(f"{k}: {r[k]}")
        if r.get("format") == "v2":
            sub = " ".join(f"{k} {v}" for k, v in r["subscores"].items())
            print(f"format: v2 | story score {r['story_score']}/100 ({r['band']}; {sub}) | cover: {r['cover_text']}")
            print(f"fact_flag: {r['fact_flag'] or '-'}")
            print(f"score_note: {r['score_note']}")
            print(f"facebook_line: {r['facebook_line']}")
        print(f"drive: {r['month_folder']} [{r['month_folder_id']}] / {r['day_folder']} [{r['day_folder_id']}]")
    return d


def safe_name(text):
    return re.sub(r"\s+", " ", re.sub(r"[^\w .\-]", "", (text or "").replace("'", ""))).strip()


def new_day(n):
    """Create days/dayNNN (films.py skeleton, stories/) and the build area with the series themes."""
    n = int(n)
    d = core.day(n)
    s, b = core.src(n), core.build(n)
    (s / "stories").mkdir(parents=True, exist_ok=True)
    for sub in ("audio", "out", "drive", "audit"):
        (b / sub).mkdir(parents=True, exist_ok=True)
    missing = []
    for code in core.CODES:
        theme = core.ENGINE / "themes" / f"{code}.mp3"
        dst = b / "audio" / f"{code}_score_raw.mp3"
        if theme.exists():
            if not dst.exists():
                shutil.copy(theme, dst)
        elif not dst.exists():
            missing.append(code)
    films = s / "films.py"
    if films.exists():
        print(f"{films} exists, left as it is")
    else:
        out = [f"# Day {n} (post {d['weekday']} {d['date']}). lines: merge the sentences below into 9 or 10 spoken lines (hook first, CTA last).",
               "# caps: (line index, u0, u1, rows, kind); u0/u1 are fractions of that line; kind: hook | line | stamp | name | end.",
               "# bg = colour behind the first shot. ready must match READY in stories/<code>.js.",
               f"DAY = {n}", "FILMS = {"]
        for code, r in d["films"].items():
            se = core.series(code)
            sents = [x.strip() for x in re.split(r"(?<=[.!?])\s+", re.sub(r"\s+", " ", r["script"] or "")) if x.strip()]
            out.append(' "%s": dict(\n  title=%r, series=%r, bg=%r, ready=%r,\n  out=%r,\n  lines=%s,\n  caps=[]),' % (
                code, r["topic"], se["screen"], se["bg"], f"{core.tag(n)}-{code}",
                f"Day {n:03d} {se['file']} - {safe_name(r['topic'])}.mp4", pprint.pformat(sents, width=150, indent=3)))
        out.append("}")
        films.write_text("\n".join(out) + "\n", encoding="utf-8")
        print("wrote", films)
    print(f"sources: {s}\nbuild area: {b}")
    if missing:
        print("MISSING series themes for: " + ", ".join(missing) + ". See data/config.json (themes) for how to fetch them.")
    print(f"next: edit {films.name}, write stories/<code>.js (export const READY = '{core.tag(n)}-<code>'), then: dod audio {n} <code>")
