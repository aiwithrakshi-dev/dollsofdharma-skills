"""Word captions: tags in the take's word list are skipped, and words land on the line's place in the mix."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from dod import core, subs  # noqa: E402


class WordCaptions(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.work = Path(self.tmp.name)
        (self.work / "day999" / "audio").mkdir(parents=True)
        words = [{"text": "[dramatically]", "type": "word", "start": 0.0, "end": 0.1},
                 {"text": "[deep", "type": "word", "start": 0.1, "end": 0.12}, {"text": "voice]", "type": "word", "start": 0.12, "end": 0.14},
                 {"text": "Two", "type": "word", "start": 0.2, "end": 0.4}, {"text": "gods…", "type": "word", "start": 0.5, "end": 1.0},
                 {"text": "[sad]", "type": "word", "start": 1.5, "end": 1.6}, {"text": "One", "type": "word", "start": 1.7, "end": 1.9},
                 {"text": "cow.", "type": "word", "start": 2.0, "end": 2.4}]
        (self.work / "day999" / "audio" / "mb_take1_words.json").write_text(json.dumps({"words": words}))
        (self.work / "day999" / "audio" / "mb_mixinfo.json").write_text(json.dumps({"placed": [[0.25, 1.05], [3.0, 3.7]]}))

    def tearDown(self):
        self.tmp.cleanup()

    def test_tags_are_skipped(self):
        with mock.patch.object(core, "WORK", self.work):
            got = [w for w, _, _ in subs.take_words(999, "mb")]
        self.assertEqual(got, ["Two", "gods…", "One", "cow."])

    def test_words_follow_the_mix(self):
        films = {"mb": {"lines": ["Two gods,", "One cow."]}}
        with mock.patch.object(core, "WORK", self.work), mock.patch.object(core, "load_films", return_value=(999, films)):
            rows, from_words = subs.timed_lines(999, "mb")
        self.assertTrue(from_words)
        self.assertAlmostEqual(rows[0][0][1], 0.25, places=2)   # first word on the line's start
        self.assertAlmostEqual(rows[1][-1][2], 3.7, places=2)   # last word on the line's end
        self.assertEqual(rows[1][0][0], "One")


if __name__ == "__main__":
    unittest.main()
