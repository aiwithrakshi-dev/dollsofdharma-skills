"""Run from the repository root:  python3 -m unittest discover -s tests -v"""
import datetime
import os
import shutil
import subprocess
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "scripts"))
from dod import core, plan, project  # noqa: E402
from dod.audit import caption_problems  # noqa: E402

IST = core.IST
START = datetime.date(2026, 12, 4)


def at(y, m, d, hh, mm):
    return datetime.datetime(y, m, d, hh, mm, tzinfo=IST)


class Calendar(unittest.TestCase):
    def test_rows(self):
        rows = core.calendar_rows()
        self.assertEqual(len(rows), 1200)
        for i, r in enumerate(rows):
            self.assertEqual(r["day"], i // 3 + 1)
            self.assertEqual(r["code"], core.CODES[i % 3])
            self.assertTrue(r["topic"] and r["source"], f"row {i} lacks topic or source")
            self.assertIsNotNone(r["fact"])

    def test_dates(self):
        self.assertEqual(core.post_date(1), START)
        self.assertEqual(core.post_date(400), datetime.date(2028, 1, 7))
        self.assertEqual(core.day_of(datetime.date(2027, 1, 1)), 29)

    def test_month_folders(self):
        self.assertEqual(core.month_folder(1, "mb")["name"], "01 December 2026 (Days 001-028)")
        self.assertEqual(core.month_folder(28, "rm")["name"], "01 December 2026 (Days 001-028)")
        self.assertEqual(core.month_folder(29, "hs")["name"], "02 January 2027 (Days 029-059)")
        self.assertEqual(core.month_folder(400, "mb")["name"], "14 January 2028 (Days 394-400)")
        for code in core.CODES:
            months = core.folders()["series"][core.series(code)["drive"]]["months"]
            self.assertEqual(len(months), 14)
            self.assertEqual(months[0]["first"], 1)
            self.assertEqual(months[-1]["last"], 400)
            for a, b in zip(months, months[1:]):
                self.assertEqual(a["last"] + 1, b["first"])

    def test_day_folder_name(self):
        self.assertEqual(core.day_folder_name(1), "Day 001 - 04 Dec 2026")
        self.assertEqual(core.day_folder_name(400), "Day 400 - 07 Jan 2028")

    def test_scripted_captions_follow_the_format(self):
        for r in core.calendar_rows():
            if r["script"]:
                self.assertEqual(caption_problems(r["caption"], r["day"]), [], f"day {r['day']} {r['code']}")


class Planner(unittest.TestCase):
    def test_one_day_in_hand(self):
        p = plan.plan(at(2026, 12, 3, 23, 38), {"1": {"status": "done", "audit_sent": "x"}}, START)
        self.assertEqual(p["due"], 1)
        self.assertTrue(p["due_done"])
        self.assertEqual([n for n, _ in p["build"]], [2])

    def test_one_am_run(self):
        p = plan.plan(at(2026, 12, 4, 1, 0), {"1": {"status": "done", "audit_sent": "x"}}, START)
        self.assertEqual(p["due"], 1)
        self.assertEqual([n for n, _ in p["build"]], [2])
        self.assertEqual(p["hours"]["drive"], 4.0)
        p = plan.plan(at(2026, 12, 5, 1, 0), {"1": {"status": "done"}, "2": {"status": "done"}}, START)
        self.assertEqual(p["due"], 2)
        self.assertEqual([n for n, _ in p["build"]], [3])

    def test_after_midnight_the_due_day_is_today(self):
        p = plan.plan(at(2026, 12, 4, 0, 20), {"1": {"status": "done"}}, START)
        self.assertEqual(p["due"], 1)
        self.assertAlmostEqual(p["hours"]["drive"], 4.67, places=1)

    def test_due_day_missing_is_urgent_and_first(self):
        p = plan.plan(at(2026, 12, 4, 23, 38), {"1": {"status": "done"}}, START)
        self.assertEqual(p["due"], 2)
        self.assertEqual([n for n, _ in p["build"]], [2, 3])
        self.assertIn("URGENT", p["build"][0][1])

    def test_missed_days_are_listed(self):
        p = plan.plan(at(2026, 12, 6, 23, 38), {"1": {"status": "done"}, "4": {"status": "done"}}, START)
        self.assertEqual(p["due"], 4)
        self.assertEqual([n for n, _ in p["build"]], [2, 3, 5])

    def test_partial_is_not_done(self):
        p = plan.plan(at(2026, 12, 4, 23, 38), {"1": {"status": "done"}, "2": {"status": "partial"}}, START)
        self.assertEqual([n for n, _ in p["build"]], [2, 3])

    def test_finished(self):
        prog = {str(n): {"status": "done"} for n in range(1, 401)}
        p = plan.plan(at(2028, 1, 7, 23, 38), prog, START)
        self.assertTrue(p["finished"])
        self.assertEqual(p["build"], [])


class Day1(unittest.TestCase):
    def test_films(self):
        day, films = core.load_films(1)
        self.assertEqual(day, 1)
        for code in core.CODES:
            F = films[code]
            self.assertIn(len(F["lines"]), (9, 10))
            self.assertEqual({c[0] for c in F["caps"]}, set(range(len(F["lines"]))))
            self.assertEqual(F["caps"][0][4], "hook")
            self.assertEqual(F["caps"][-1][4], "end")
            self.assertEqual(F["ready"], f"day001-{code}")

    def test_caption_windows_do_not_overlap(self):
        _, films = core.load_films(1)
        beats = [[0.25, 5.31], [7.34, 9.46], [11.74, 17.74], [20.27, 24.02], [26.79, 31.48], [34.5, 37.19], [40.45, 44.71], [48.22, 50.18], [53.94, 58.4]]
        caps = project.caption_times(films["mb"], beats)
        for a, b in zip(caps, caps[1:]):
            self.assertLessEqual(a["t1"], b["t0"])
        self.assertEqual(caps[0]["t0"], 0.0)
        self.assertEqual(caps[-1]["t1"], 60.0)

    def test_safe_name(self):
        self.assertEqual(plan.safe_name("The boy who did not know his father's name"), "The boy who did not know his fathers name")
        self.assertEqual(plan.safe_name("Is there a perfect man?"), "Is there a perfect man")


class CaptionRules(unittest.TestCase):
    GOOD = "Hook line.\nWhat happens.\nSource: X.\nDay 7 of 400, Ramayana series. Follow @x.\n#a #b #c #d #e"

    def test_good(self):
        self.assertEqual(caption_problems(self.GOOD, 7), [])

    def test_bad(self):
        self.assertTrue(caption_problems(self.GOOD.replace("#e", "#E"), 7))
        self.assertTrue(caption_problems(self.GOOD.replace(" #e", ""), 7))
        self.assertTrue(caption_problems(self.GOOD, 8))
        self.assertTrue(caption_problems(self.GOOD.replace("Source: X.\n", ""), 7))


class ReadmeProgress(unittest.TestCase):
    def test_block(self):
        from dod import tools
        block = tools.progress_block()
        self.assertIn("of 400 days done", block)
        self.assertIn("| Day | Posts | Mahabharata | Ramayana | Secret story | Audit |", block)

    def test_readme_has_markers_and_media(self):
        from dod import tools
        text = (core.REPO / "README.md").read_text(encoding="utf-8")
        self.assertEqual(text.count(tools.PROGRESS_START), 1)
        self.assertEqual(text.count(tools.PROGRESS_END), 1)
        import re
        for rel in set(re.findall(r'(?:src|href)="(docs/media/[^"]+)"', text)):
            self.assertTrue((core.REPO / rel).exists(), f"README points at a missing file: {rel}")
        for rel in set(re.findall(r"\]\(((?:days|references|learnings)/[^)#]+|SKILL\.md|LICENSE)\)", text)):
            self.assertTrue((core.REPO / rel).exists(), f"README links to a missing file: {rel}")


class Engine(unittest.TestCase):
    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_engine_without_a_browser(self):
        """The stage and the dolls import in plain node, export what the stories use, and pose as documented."""
        here = os.path.dirname(os.path.abspath(__file__))
        r = subprocess.run(["node", os.path.join(here, "engine_check.mjs")], capture_output=True, text=True, timeout=120)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn("engine ok", r.stdout)


class Pauses(unittest.TestCase):
    def test_syllables(self):
        from dod import audio
        # a rough count by vowel groups: it only has to be steady, because the mixer compares lines with one another
        self.assertEqual(audio.syllables("Rama"), 2)
        self.assertEqual(audio.syllables("The sea."), 2)
        self.assertEqual(audio.syllables("Vishnu, Rama"), audio.syllables("Vishnu") + audio.syllables("Rama"))


if __name__ == "__main__":
    unittest.main()
