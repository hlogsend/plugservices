import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import qa_film as q

GOOD = dict(width=1080, height=1920, vcodec="h264", acodec="aac", duration=30.0, shots=[1.7] + [2.0] * 13,
            black=[], freeze=[], lufs=-14.2, lra=5.4, peak=-1.4)


class Judge(unittest.TestCase):
    def bad(self, **change):
        return q.judge(dict(GOOD, **change))[0]

    def test_good_film_passes(self):
        self.assertEqual(q.judge(GOOD), ([], []))

    def test_each_fault_is_caught(self):
        for change in (dict(width=720), dict(duration=29.0), dict(shots=[4.0] * 7), dict(freeze=[(9.0, 1.2)]),
                       dict(black=[(3.0, 0.4)]), dict(lufs=-21.0), dict(lufs=None), dict(peak=0.2), dict(vcodec="vp9")):
            self.assertTrue(self.bad(**change), change)

    def test_still_end_card_is_only_a_warning(self):
        bad, warn = q.judge(dict(GOOD, freeze=[(27.0, 2.0)]))
        self.assertEqual(bad, [])
        self.assertTrue(warn)

    def test_close_cuts_count_once(self):
        self.assertEqual(q.shots_from([2.0, 2.1, 5.0], 10.0), ([2.0, 5.0], [2.0, 3.0, 5.0]))


if __name__ == "__main__":
    unittest.main()
