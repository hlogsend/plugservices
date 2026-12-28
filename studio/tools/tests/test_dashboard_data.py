import csv, json, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import dashboard_data, sqlite3


class Data(unittest.TestCase):
    def test_unknown_stays_blank_and_counts_come_from_log(self):
        with tempfile.TemporaryDirectory() as t:
            t = Path(t)
            c = sqlite3.connect(t / "s.db")
            c.executescript("""create table episodes(id,title_en,scheduled_at);create table approvals(episode_id,stage);
              create table assets(episode_id);create table posts(status);
              insert into episodes values('X-1','A','2027-01-12T00:00:00+00:00');
              insert into approvals values('X-1','script'),('X-1','script');
              insert into posts values('published'),('retry_wait'),('needs_check');""")
            c.commit()
            (t / "series/X").mkdir(parents=True)
            (t / "series/X/episodes.json").write_text("[{}]")
            (t / "n.json").write_text(json.dumps(dict(platforms=[["A", None, 5, "r"]], business=[], unknown=[], decisions=[], audited={})))
            dashboard_data.build(t / "s.db", t / "n.json", t / "o", t / "series")
            read = lambda n: list(csv.DictReader(open(t / "o" / n, encoding="utf-8")))
            self.assertEqual(read("platforms.csv")[0]["followers"], "")
            p = {r["stage"]: r["count"] for r in read("pipeline.csv")}
            self.assertEqual((p["Scripts you approved"], p["Posts scheduled"], p["Posts confirmed live"],
                              p["Posts failed or needing a check"]), ("1", "1", "1", "1"))
            self.assertEqual(read("next.csv")[0]["date"], "2027-01-11")


if __name__ == "__main__":
    unittest.main()
