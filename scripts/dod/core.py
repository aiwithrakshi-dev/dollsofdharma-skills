"""Paths, config, calendar, Drive folder map and progress for the Dolls of Dharma reels pipeline.

Layout
  <repo>/engine   3D stage code, templates, vendor three.js, series themes (themes are not committed)
  <repo>/data     calendar.json (1,200 rows), config.json
  <repo>/days     dayNNN/films.py + stories/<code>.js + research, captions, audit: the sources of each day
  <repo>/state    progress.json, drive_folders.json
  <work>/dayNNN   build area, never committed: audio/, <code>/ (HyperFrames project), out/, drive/, audit/
<work> is $DOD_WORK, or <repo>/work.
"""
import datetime
import importlib.util
import json
import os
from pathlib import Path

REPO = Path(os.environ.get("DOD_REPO") or Path(__file__).resolve().parents[2])
WORK = Path(os.environ.get("DOD_WORK") or REPO / "work").resolve()
ENGINE, DATA, STATE, DAYS, LEARN = REPO / "engine", REPO / "data", REPO / "state", REPO / "days", REPO / "learnings"
CODES = ("mb", "rm", "hs")
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def tag(n):
    return f"day{int(n):03d}"


def src(n):
    """Committed sources of a day."""
    return DAYS / tag(n)


def build(n):
    """Build area of a day (audio, projects, renders, Drive copies, audit sheets)."""
    return WORK / tag(n)


def read_json(path, default=None):
    path = Path(path)
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(tmp, path)


_cache = {}


def config():
    if "config" not in _cache:
        _cache["config"] = read_json(DATA / "config.json")
    return _cache["config"]


def start_date():
    return datetime.date.fromisoformat(config()["start"])


def total_days():
    return int(config().get("days", 400))


def post_date(n):
    return start_date() + datetime.timedelta(days=int(n) - 1)


def day_of(date):
    return (date - start_date()).days + 1


def calendar_rows():
    if "rows" not in _cache:
        _cache["rows"] = read_json(DATA / "calendar.json")["rows"]
    return _cache["rows"]


def row(n, code):
    r = calendar_rows()[3 * (int(n) - 1) + CODES.index(code)]
    assert r["day"] == int(n) and r["code"] == code, (n, code, r["day"], r["code"])
    return r


def fmt(n):
    """'v2' for days merged from the v2 content pack (Day 9 on), else 'v1'. Same for all three reels of a day."""
    return row(n, "mb").get("format", "v1")


def folders():
    return read_json(STATE / "drive_folders.json")


def progress():
    return read_json(STATE / "progress.json", {})


def save_progress(p):
    write_json(STATE / "progress.json", p)


def series(code):
    return config()["series"][code]


def month_folder(n, code):
    name = series(code)["drive"]
    for m in folders()["series"][name]["months"]:
        if m["first"] <= int(n) <= m["last"]:
            return m
    raise KeyError(f"no month folder for day {n}")


def day_folder_name(n):
    return f"Day {int(n):03d} - {post_date(n).strftime('%d %b %Y')}"


def day_folder_id(n, code):
    return folders()["series"][series(code)["drive"]]["days"].get(str(int(n)))


def day(n):
    """Everything the calendar and the Drive map know about day n."""
    n = int(n)
    d = post_date(n)
    out = {}
    for code in CODES:
        r = dict(row(n, code))
        m = month_folder(n, code)
        nxt = row(n + 1, code)["topic"] if n < total_days() else None
        r.update(series=series(code)["drive"], next_topic=nxt, month_folder=m["name"], month_folder_id=m["id"],
                 day_folder=day_folder_name(n), day_folder_id=day_folder_id(n, code))
        out[code] = r
    return dict(day=n, date=d.isoformat(), weekday=d.strftime("%A"), films=out)


def load_films(n):
    """days/dayNNN/films.py -> (DAY, FILMS)."""
    path = src(n) / "films.py"
    if not path.exists():
        raise SystemExit(f"{path} is missing. Run: dod new {int(n)}")
    spec = importlib.util.spec_from_file_location(f"films_{tag(n)}", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.DAY, mod.FILMS


def now_ist():
    return datetime.datetime.now(IST)
