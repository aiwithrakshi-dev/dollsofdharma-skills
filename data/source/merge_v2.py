#!/usr/bin/env python3
"""Merge the owner's v2 content pack into data/calendar.json.

    python3 data/source/merge_v2.py "DollsOfDharma_400Day_ContentPack_v2.xlsx" [--from-day 9]

The v2 pack has the same 1,200 topics in the same order as the v1 calendar (checked row by row; the script stops if
one differs). From --from-day on (default 9; Days 1 to 8 were already made from v1), each row takes the v2 hooks,
four beats, comment CTA, caption with eight hashtags, cover text, Facebook line, story score and fact flag, and is
marked "format": "v2". Earlier rows are left exactly as they were.
"""
import datetime
import json
import re
import sys
from pathlib import Path

import openpyxl

REPO = Path(__file__).resolve().parents[2]
SERIES = {"Mahabharata": "mb", "Ramayana": "rm", "Hidden stories": "hs"}


def text(x):
    return "" if x is None else str(x).strip()


def tidy_caption(cap):
    """Lay a v2 caption out as the v2 playbook asks: hook line, story line, question line, a line of hashtags.
    Some v2 rows hold the whole caption on one or two lines; the words are kept, only the line breaks change."""
    tags = re.findall(r"#\S+", cap)
    body = re.sub(r"#\S+", "", cap).strip()
    lines = [l.strip() for l in body.split("\n") if l.strip()]
    if len(lines) < 3:
        sents = [x.strip() for x in re.split(r"(?<=[.?!])\s+(?=[A-Z\u201c\"'])", " ".join(lines)) if x.strip()]
        if len(sents) >= 3:
            q = max((i for i, x in enumerate(sents) if x.endswith("?")), default=len(sents) - 1)
            q = q if q > 0 else len(sents) - 1
            lines = [sents[0], " ".join(sents[1:q]) or sents[1], " ".join(sents[q:])]
            lines = [l for l in lines if l]
    return "\n".join(lines + ([" ".join(tags)] if tags else []))


def main(argv):
    src = Path(argv[0])
    first = int(argv[argv.index("--from-day") + 1]) if "--from-day" in argv else 9
    ws = openpyxl.load_workbook(src, read_only=True)["Calendar v2"]
    it = ws.iter_rows(values_only=True)
    head = [text(h) for h in next(it)]
    pack = [dict(zip(head, r)) for r in it if r and r[0] is not None]
    path = REPO / "data" / "calendar.json"
    cal = json.loads(path.read_text(encoding="utf-8"))
    rows = cal["rows"]
    if len(pack) != len(rows):
        raise SystemExit(f"v2 has {len(pack)} rows, calendar has {len(rows)}")
    for i, (p, r) in enumerate(zip(pack, rows)):
        if int(p["Day"]) != r["day"] or SERIES[text(p["Series"])] != r["code"] or text(p["Topic"]) != r["topic"].strip():
            raise SystemExit(f"row {i}: v2 has day {p['Day']} {p['Series']} {p['Topic']!r}, calendar has {r['day']} {r['code']} {r['topic']!r}")
    changed = 0
    for p, r in zip(pack, rows):
        if r["day"] < first:
            continue
        beats = [text(p["Beat 2 (3-15s)"]), text(p["Beat 3 (15-45s)"]), text(p["Beat 4 (45-55s)"])]
        cta = text(p["Interactive CTA"])
        r.update(
            format="v2",
            voice_hook=text(p["Voice hook (0-3s)"]),
            text_hook=text(p["On-screen text hook"]),
            visual_hook=text(p["Visual hook - photoreal doll prompt"]),
            beats=beats,
            script="\n\n".join([text(p["Voice hook (0-3s)"]), "\n".join(beats), cta]),
            cta=cta,
            caption=tidy_caption(text(p["Instagram caption + hashtags"])),
            cover_text=text(p["Cover text"]),
            facebook_line=text(p["Facebook first line"]),
            fact_flag=text(p["Fact flag"]),
            story_score=int(p["Story score /100"]),
            grade=float(p["Grade /100"]),
            band=text(p["Band"]),
            subscores={k: int(p[f"{k.title()} /20"]) for k in ("hook", "stake", "visual", "share", "clarity")},
            score_note=text(p["Why this score"]),
            status=text(p["Status"]),
        )
        changed += 1
    cal["note"] = (cal.get("note", "") .split(" | v2:")[0] +
                   f" | v2: rows from Day {first} on merged from the v2 content pack on {datetime.date.today().isoformat()}"
                   " (format 'v2': comment CTA, 8 hashtags, story score, fact flag).")
    path.write_text(json.dumps(cal, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"{changed} rows set to v2 (Days {first} to {rows[-1]['day']}); {len(rows) - changed} left as v1.")


if __name__ == "__main__":
    main(sys.argv[1:])
