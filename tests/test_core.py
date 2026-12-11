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
            if r["script"] and r.get("format", "v1") == "v1":
                self.assertEqual(caption_problems(r["caption"], r["day"]), [], f"day {r['day']} {r['code']}")

    def test_v2_rows_from_day_9(self):
        rows = core.calendar_rows()
        self.assertTrue(all(r.get("format", "v1") == "v1" for r in rows if r["day"] < 9))
        v2 = [r for r in rows if r["day"] >= 9]
        self.assertTrue(all(r.get("format") == "v2" for r in v2))
        # v2 captions are drafts: the night fixes the few that break the v2 rules in days/dayNNN/captions/
        failing = [r for r in v2 if caption_problems(r["caption"], r["day"])]
        self.assertLess(len(failing), 15, [(r["day"], r["code"]) for r in failing])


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

    def test_a_night_is_never_idle(self):
        """12 Dec 2026: Days 9 and 10 were made, so the 01:00 run builds Day 11 (two days in hand)."""
        prog = {str(n): {"status": "done", "audit_sent": "x"} for n in range(1, 11)}
        p = plan.plan(at(2026, 12, 12, 1, 0), prog, START)
        self.assertEqual(p["due"], 9)
        self.assertEqual([n for n, _ in p["build"]], [11])
        prog["11"] = {"status": "done"}
        p = plan.plan(at(2026, 12, 12, 1, 0), prog, START)
        self.assertEqual(p["build"], [])

    def test_finished(self):
        prog = {str(n): {"status": "done"} for n in range(1, 401)}
        p = plan.plan(at(2028, 1, 7, 23, 38), prog, START)
        self.assertTrue(p["finished"])
        self.assertEqual(p["build"], [])


class ProvisionalBeats(unittest.TestCase):
    def test_lines_fill_the_reel_in_order(self):
        """Before narration (pre-production sheets) the beats come from word counts and fit 0.25 s to 58.4 s."""
        B = project.provisional_beats(["one two three", "four", "five six", "seven eight nine ten?"])
        self.assertEqual(len(B), 4)
        self.assertAlmostEqual(B[0][0], 0.25)
        self.assertAlmostEqual(B[-1][1], 58.4, places=2)
        for (a, b), (c, d) in zip(B, B[1:]):
            self.assertLess(a, b)
            self.assertLess(b, c)
        self.assertGreater(B[3][1] - B[3][0], B[1][1] - B[1][0])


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

    V2 = "Hook line.\nWhat happens.\nWould you?\n#dollsofdharma #sanatandharma #Mahabharata #A #B #C #D #E"

    def test_v2(self):
        self.assertEqual(caption_problems(self.V2, 9, "v2"), [])
        self.assertTrue(caption_problems(self.V2.replace(" #E", ""), 9, "v2"))
        self.assertTrue(caption_problems(self.V2.replace("Would you?", "Follow."), 9, "v2"))
        self.assertTrue(caption_problems(self.V2.replace("#dollsofdharma #sanatandharma", "#sanatandharma #dollsofdharma"), 9, "v2"))
        self.assertEqual(caption_problems(self.GOOD, 7, "v1"), [])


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


class StageCheck(unittest.TestCase):
    """scripts/stagecheck.mjs on small made-up stories: it must pass a clean one and name each planted fault."""

    STORY = """
import { THREE, C, ramp, paint, box } from "./kit.js";
import { makeDoll } from "./dolls.js";
import { LOOKS, makeStage, place, arms, bow, setEyes, reset, idle, gaze, express } from "./stage.js";
import { B } from "./beats.js";
export const DURATION = 60;
export const READY = "day000-xx";
export function createWorld({ aspect }) {
  const st = makeStage({ aspect, drift: 0.004 });
  const z0 = st.zone(), z1 = st.zone();
  const wall = box(4, 6, 0.3, paint(0x888888), 0, 3, 4);
  wall.visible = false;
  z1.add(wall);
  const a = makeDoll({ skin: 0xf1c08a, lower: C.vermilion }), b = makeDoll({ skin: 0xd9a070, lower: C.indigo, stern: true });
  st.scene.add(a.root, b.root);
  const shots = [
    { t: 0, z: 0, look: LOOKS.day, cam: [0, 2.4, 11], at: [0, 2.0, 0], act: (t) => { a.root.visible = b.root.visible = true; reset(a); reset(b); place(a, -0.9, 0, 0.2); place(b, 0.9, 0, -0.2); gaze(a, 0.9, 2, 0); express(b, "anger", ramp(t, 2, 3)); SHOT0 } },
    { t: B[1][0], z: 1, look: LOOKS.dusk, cam: [[0, 2.4, 12], [0, 2.4, 10]], at: [0, 2.0, 0], act: (t) => { a.root.visible = true; reset(a); place(a, 0, 0, 0); bow(a, ramp(t, 22, 24)); SHOT1 } },
    { t: B[2][0], z: 0, look: LOOKS.night, cam: [0, 2.4, 11], at: [0, 2.0, 0], act: (t) => { a.root.visible = b.root.visible = true; reset(a); reset(b); place(a, -0.9, 0, 0.2); place(b, 0.9, 0, -0.2); SHOT2 } },
  ];
  function poseAt(t) {
    const { s, u, lt } = st.shotAt(shots, t);
    a.root.visible = b.root.visible = false; wall.visible = false;
    TOP
    s.act(t, u, lt);
    [a, b].forEach((d, k) => d.root.visible && idle(d, t, k));
    st.apply(s, u, undefined, t);
  }
  return { scene: st.scene, camera: st.camera, poseAt };
}
"""

    def run_story(self, top="setEyes(a, 1); setEyes(b, 1);", shot0="", shot1="", shot2=""):
        import json
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as td:
            P = Path(td)
            (P / "assets/world").mkdir(parents=True)
            (P / "assets/vendor").mkdir(parents=True)
            for f in ("kit.js", "dolls.js", "stage.js"):
                shutil.copy(core.ENGINE / "world" / f, P / "assets/world" / f)
            shutil.copy(core.ENGINE / "vendor/three.module.min.js", P / "assets/vendor/three.module.min.js")
            (P / "package.json").write_text('{"type": "module"}')
            (P / "assets/world/beats.js").write_text("export const B = [[0.25, 18], [20, 38], [40, 58]];\n")
            (P / "assets/world/story.js").write_text(self.STORY.replace("TOP", top).replace("SHOT0", shot0).replace("SHOT1", shot1).replace("SHOT2", shot2))
            caps = [dict(id="t0", t0=0.0, t1=18.0, rows=["DAY 0 OF 400", "A", "B"], kind="hook"), dict(id="t1", t0=20.0, t1=38.0, rows=["C", "D"], kind="line")]
            (P / "caps.json").write_text(json.dumps(caps))
            r = subprocess.run(["node", str(core.REPO / "scripts" / "stagecheck.mjs"), str(P), str(P / "caps.json")], capture_output=True, text=True, timeout=120)
            return r.returncode, r.stdout + r.stderr

    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_a_clean_story_passes(self):
        code, out = self.run_story()
        self.assertEqual(code, 0, out)
        self.assertIn("POSE    ok", out)
        self.assertIn("ORDER   ok", out)
        self.assertNotIn("HIDDEN", out)
        self.assertNotIn("EMPTY", out)

    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_a_pose_that_throws_late_is_found(self):
        code, out = self.run_story(shot2="if (t > 50) nobody.root.visible = true;")
        self.assertEqual(code, 1, out)
        self.assertIn("POSE    FAIL", out)
        self.assertIn("nobody is not defined", out)

    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_eyes_left_shut_are_found(self):
        code, out = self.run_story(top="", shot1="setEyes(a, 0.1);")
        self.assertEqual(code, 1, out)
        self.assertIn("ORDER   FAIL", out)
        self.assertIn("doll 1 (its eye)", out)
        self.assertIn("setEyes(d, 1)", out)

    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_a_face_left_on_is_found_and_reset_cures_it(self):
        # shot 2 shows the second doll without reset(): the anger of shot 0 would carry over, or not, by the order drawn
        story = self.STORY
        try:
            type(self).STORY = story.replace("reset(a); reset(b); place(a, -0.9, 0, 0.2); place(b, 0.9, 0, -0.2); SHOT2", "reset(a); place(a, -0.9, 0, 0.2); place(b, 0.9, 0, -0.2); SHOT2")
            code, out = self.run_story()
        finally:
            type(self).STORY = story
        self.assertEqual(code, 1, out)
        self.assertIn("ORDER   FAIL", out)
        self.assertIn("doll 2", out)

    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_staging_notes(self):
        code, out = self.run_story(shot1="wall.visible = true;", shot2="place(a, -30, 0, 0); place(b, 30, 0, 0);")
        self.assertEqual(code, 0, out)
        self.assertIn("HIDDEN   1 face hidden: doll 1 behind a box", out)
        self.assertIn("EMPTY    no figure in frame", out)
        code, out = self.run_story(shot0="place(a, -0.9, 0, 0.2, 2.2);")
        self.assertIn("CAPTION  1 head in the caption band (a card", out)
        code, out = self.run_story(shot0="place(a, -1.82, 0, 0.2);")
        self.assertIn("CUT      1 head cut by the frame: doll 1 (left edge)", out)


class Pauses(unittest.TestCase):
    def test_syllables(self):
        from dod import audio
        # a rough count by vowel groups: it only has to be steady, because the mixer compares lines with one another
        self.assertEqual(audio.syllables("Rama"), 2)
        self.assertEqual(audio.syllables("The sea."), 2)
        self.assertEqual(audio.syllables("Vishnu, Rama"), audio.syllables("Vishnu") + audio.syllables("Rama"))


if __name__ == "__main__":
    unittest.main()
