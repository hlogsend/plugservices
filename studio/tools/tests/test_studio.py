"""python3 -m unittest discover -s studio/tools/tests -v    (temporary folders only; no network)"""
import contextlib, csv, datetime as dt, io, json, pathlib, sqlite3, subprocess, sys, tempfile, unittest

TOOLS = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TOOLS))
import make_calendar as cal
import post_log as pl

T0 = dt.datetime(2027, 1, 12, 0, 0, tzinfo=dt.timezone.utc)   # 18:00 in Calgary on 11 January

PAIRS = [["AAA", "BBB"], ["CCC", "DDD"], ["EEE", "FFF"]]   # made-up series
GATE = {"films": 5, "days": 10, "min_completion_pct": 60, "min_registrations_per_1000": 2}   # test values, not the real rule


class Tmp(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.dir = pathlib.Path(t.name)

    def fixture(self, codes=("AAA", "BBB", "CCC", "DDD", "EEE", "FFF"), n=30):
        (self.dir / "order.json").write_text(json.dumps(PAIRS))
        for c in codes:
            (self.dir / c).mkdir()
            (self.dir / c / "episodes.json").write_text(json.dumps([
                {"id": f"{c}-{i:03d}", "ep": i, "title_en": f"{c} test {i}", "title_fr": f"{c} essai é {i}", "cta": "none"}
                for i in range(1, n + 1)]), encoding="utf-8")


class Calendar(Tmp):
    def rows(self, **kw):
        return cal.build(cal.load_series(self.dir, PAIRS), PAIRS, dt.date(2027, 1, 11), **kw)

    def test_full_year_order_and_labels(self):
        self.fixture()
        r = self.rows()
        self.assertEqual((len(r), r[0]["date"], r[-1]["date"]), (365, "2027-01-11", "2028-01-10"))
        self.assertEqual([x["episode_id"] for x in r[:4]], ["AAA-001", "BBB-001", "AAA-002", "BBB-002"])
        for a, b, codes in ((0, 60, {"AAA", "BBB"}), (60, 120, {"CCC", "DDD"}), (120, 180, {"EEE", "FFF"})):
            self.assertEqual({x["series"] for x in r[a:b]}, codes)
        self.assertEqual(len({x["episode_id"] for x in r}), 365)
        after = r[180:]
        self.assertTrue(all(x["status"] == "concept" and x["title_en"].startswith("[") for x in after))
        self.assertEqual({x["episode_id"].split("-")[0] for x in after}, {"S2", "COMP", "CHAR", "POLL", "ORG", "BTS"})

    def test_utm_exact(self):
        self.assertEqual(cal.utm("tiktok", "AAA-001", "fr"),
                         "https://plugservices.ca/?utm_source=tiktok&utm_medium=video&utm_campaign=originals&utm_content=AAA-001-fr-calgary")

    def test_calgary_is_utc_minus_6_all_year(self):
        self.fixture()
        self.assertEqual({x["time_mountain"] for x in self.rows()}, {"18:00-06:00"})

    def test_pilot_hold_and_resume(self):
        self.fixture()
        self.assertEqual([x["status"] for x in self.rows()[4:6]], ["pilot", "held-for-pilot-result"])
        r = self.rows(resume=dt.date(2027, 2, 1))
        self.assertEqual((r[4]["date"], r[5]["date"], r[5]["status"]), ("2027-01-15", "2027-02-01", "planned"))
        with self.assertRaises(SystemExit):
            self.rows(resume=dt.date(2027, 1, 13))

    def test_two_a_day(self):
        self.fixture()
        r = self.rows(days=90, times=["12:00", "18:00"])
        self.assertEqual(len(r), 180)
        self.assertEqual({x["series"] for x in r if x["date"] == "2027-01-20"}, {"AAA", "BBB"})

    def test_missing_scripts_have_no_title(self):
        self.fixture(("AAA",), 3)
        r = self.rows()
        self.assertEqual((r[1]["title_en"], r[1]["status"]), ("", "awaiting-script"))

    def test_bad_input_and_public_path_refused(self):
        (self.dir / "AAA").mkdir()
        (self.dir / "AAA/episodes.json").write_text('[{"id":"AAA-002","ep":1}]')
        with self.assertRaises(SystemExit):
            self.rows()
        with self.assertRaises(SystemExit):
            cal.main(["--out", str(cal.REPO / "public" / "x.csv")])

    def test_cli_file(self):
        self.fixture()
        out = self.dir / "c.csv"
        with contextlib.redirect_stdout(io.StringIO()):
            cal.main(["--series", str(self.dir), "--order", str(self.dir / "order.json"), "--out", str(out)])
        with open(out, encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual((len(rows), rows[0]["title_fr"]), (365, "AAA essai é 1"))


class Posts(Tmp):
    def setUp(self):
        super().setUp()
        self.log = pl.Log(self.dir / "t.db", T0, GATE)
        self.addCleanup(self.log.close)

    def ready(self, eid, lang="en", **kw):
        self.log.add(eid, "T " + eid, "F " + eid, at="2027-01-11T18:00", **kw)
        f = self.dir / f"{eid}-{lang}.mp4"
        f.write_bytes(eid.encode())
        self.log.approve(eid, lang, "script", "Owner")
        self.log.asset(eid, lang, f)
        self.log.approve(eid, lang, "film", "Owner")
        self.log.approve(eid, lang, "publish", "Owner")
        return f

    def later(self, **kw):
        self.log.now += dt.timedelta(**kw)

    def live(self, eid, platform="tiktok", label=True):
        p = self.log.queue(eid, platform, "en", pl.iso(self.log.now))["id"]
        self.log.record_attempt(p)
        host = pl.HOSTS[platform][0]
        return self.log.confirm(p, f"https://www.{host}/v/{eid}", pl.iso(self.log.now), label)["id"]

    def refuse(self, text, fn, *a, **kw):
        with self.assertRaisesRegex(pl.Refused, text):
            fn(*a, **kw)

    def test_approval_gate(self):
        self.log.add("A", "a", "b", at="2027-01-11T18:00")
        self.refuse("first approve script", self.log.approve, "A", "en", "publish", "Owner")
        self.refuse("not ready", self.log.queue, "A", "tiktok", "en")
        self.ready("B")
        self.refuse("not ready", self.log.queue, "B", "tiktok", "fr")
        self.refuse("name of the person", self.log.approve, "A", "en", "script", " ")

    def test_new_or_changed_film_voids_approval(self):
        f = self.ready("A")
        p = self.log.queue("A", "tiktok", "en")["id"]
        f.write_bytes(b"changed")
        self.refuse("changed or is missing", self.log.record_attempt, p)
        self.log.asset("A", "en", f)
        self.assertEqual(self.log.due(), [])
        self.refuse("approve film", self.log.record_attempt, p)

    def test_duplicates_impossible(self):
        self.ready("A")
        self.log.queue("A", "tiktok", "en")
        self.refuse("duplicate", self.log.queue, "A", "tiktok", "en")
        with self.assertRaises(sqlite3.IntegrityError):
            self.log.db.execute("INSERT INTO posts(episode_id,platform,language,scheduled_at) VALUES('A','tiktok','en','x')")
        self.log.queue("A", "instagram", "en")

    def test_published_needs_url_and_read_back(self):
        self.ready("A")
        p = self.log.queue("A", "tiktok", "en")["id"]
        with self.assertRaises(sqlite3.IntegrityError):
            self.log.db.execute("UPDATE posts SET status='published' WHERE id=?", (p,))
        good = "https://www.tiktok.com/@x/video/1"
        self.refuse("need in_flight", self.log.confirm, p, good, pl.iso(T0), True)
        self.log.record_attempt(p)
        for bad in ("http://www.tiktok.com/v/1", "https://eviltiktok.com/v/1", "https://www.tiktok.com/", "https://youtu.be/1"):
            self.refuse("not a tiktok", self.log.confirm, p, bad, pl.iso(T0), True)
        for t in ("2027-01-11T17:59", "2027-01-11T18:01"):
            self.refuse("read-back time", self.log.confirm, p, good, t, True)
        self.assertEqual(self.log.confirm(p, good, pl.iso(T0), True)["status"], "published")
        self.refuse("need", self.log.record_attempt, p)

    def test_retry_backoff_then_fallback_without_cascade(self):
        self.ready("A"), self.ready("BUF-1", buffer=True), self.ready("BUF-2", buffer=True)
        self.log.add("BUF-0", "x", "y", buffer=True)   # not approved: must be skipped
        p = self.log.queue("A", "tiktok", "en")["id"]
        self.log.record_attempt(p)
        self.log.fail(p, "500")
        self.refuse("too early", self.log.record_attempt, p)
        self.later(minutes=5)
        self.assertEqual([d["id"] for d in self.log.due()], [p])
        self.log.record_attempt(p), self.log.fail(p, "500")
        self.later(minutes=5)
        self.assertEqual(self.log.due(), [])
        self.later(minutes=15)
        self.log.record_attempt(p)
        r = self.log.fail(p, "500")
        self.assertEqual((r["post"]["status"], r["post"]["attempts"], r["fallback"]["episode_id"]), ("failed", 3, "BUF-1"))
        self.refuse("already has", self.log.fallback, p)
        q = r["fallback"]["id"]
        for wait in (5, 20, 0):
            self.log.record_attempt(q)
            r = self.log.fail(q, "500")
            self.later(minutes=wait)
        self.assertIsNone(r["fallback"])
        self.assertIn("OWNER NEEDED", r["next"])
        self.assertEqual(self.log.requeue(p)["attempts"], 0)

    def test_no_buffer_calls_owner(self):
        self.ready("A")
        p = self.log.queue("A", "tiktok", "en")["id"]
        for wait in (5, 20, 0):
            self.log.record_attempt(p)
            r = self.log.fail(p, "x")
            self.later(minutes=wait)
        self.assertIn("no approved buffer", r["next"])

    def test_unknown_outcome_blocks_retry(self):
        self.ready("A")
        p = self.log.queue("A", "tiktok", "en")["id"]
        self.log.record_attempt(p)
        self.log.fail(p, "timeout", unknown=True)
        self.later(days=1)
        self.assertEqual(self.log.due(), [])
        self.refuse("needs_check", self.log.record_attempt, p)
        self.assertTrue(any("may be live" in a["what"] for a in self.log.attention()))
        self.log.not_live(p, "Owner")
        self.later(minutes=5)
        self.assertEqual(len(self.log.due()), 1)

    def test_pause(self):
        self.ready("A")
        p = self.log.queue("A", "tiktok", "en")["id"]
        self.log.pause("wrong price on card")
        self.assertEqual(self.log.due(), [])
        self.refuse("paused", self.log.record_attempt, p)
        self.log.resume("Owner")
        self.assertEqual(len(self.log.due()), 1)

    def test_buffer_is_the_weakest_channel(self):
        for i in range(14):
            self.ready(f"E{i}")
        self.assertEqual(self.log.buffer()["buffer_days"], 0)      # no French yet
        self.assertEqual(self.log.buffer()["by_channel"]["tiktok-en"]["days"], 14)
        for i in range(14):
            f = self.dir / f"E{i}-fr.mp4"
            f.write_bytes(b"fr")
            self.log.approve(f"E{i}", "fr", "script", "O"), self.log.asset(f"E{i}", "fr", f)
            self.log.approve(f"E{i}", "fr", "film", "O"), self.log.approve(f"E{i}", "fr", "publish", "O")
        self.assertTrue(self.log.buffer()["ok"])
        self.live("E0")
        self.assertEqual(self.log.buffer()["short_by"], 1)

    def test_pilot_gate_and_unknowns(self):
        ids = []
        for i in range(5):
            self.ready(f"P{i}", pilot=True)
            ids.append(self.live(f"P{i}"))
        self.assertEqual(self.log.latest(ids[0])["views"], None)
        self.later(days=10)
        for i, c in zip(ids, (30, 59, 60, 61, 80)):
            self.log.add_metrics(i, views=1000, completion_pct=c)
        self.assertIn("not yet", self.log.pilot_gate()["decision"])   # registrations unknown
        for i in ids:
            self.log.add_metrics(i, registrations=2)
        g = self.log.pilot_gate()
        self.assertEqual((g["decision"], g["median_completion_pct"], g["registrations_per_1000_views"]), ("go daily", 60, 2.0))
        self.log.add_metrics(ids[2], completion_pct=59.9)
        self.assertEqual(self.log.pilot_gate()["decision"], "do not go daily")

    def test_missing_ai_label_is_flagged_and_reported(self):
        self.ready("A")
        self.live("A", label=False)
        self.assertTrue(any("WITHOUT an AI label" in a["what"] for a in self.log.attention()))
        self.assertIn("Median completion: unknown", self.log.weekly_report())

    def test_cli_export_and_public_path(self):
        db, out = str(self.dir / "cli.db"), self.dir / "d.json"
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(pl.main(["--db", db, "add", "A", "--title-en", "a", "--title-fr", "é"]), 0)
            self.assertEqual(pl.main(["--db", db, "queue", "A", "tiktok", "en"]), 1)
            self.assertEqual(pl.main(["--db", db, "cost", "--item", "voice", "--amount", "0"]), 0)
            self.assertEqual(pl.main(["--db", db, "export", "--out", str(out)]), 0)
            with self.assertRaises(SystemExit):
                pl.main(["--db", str(cal.REPO / "studio" / "x.db"), "due"])
        d = json.loads(out.read_text(encoding="utf-8"))
        self.assertLessEqual({"episodes", "assets", "approvals", "posts", "metrics", "costs", "buffer"}, set(d))

    def test_two_processes_cannot_take_one_post(self):
        self.ready("A")
        p = self.log.queue("A", "tiktok", "en", "2020-01-01T00:00")["id"]
        cmd = [sys.executable, str(TOOLS / "post_log.py"), "--db", str(self.dir / "t.db"), "record-attempt", str(p)]
        runs = [subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) for _ in range(6)]
        self.assertEqual(sorted(r.wait() for r in runs), [0, 1, 1, 1, 1, 1])

    def test_calendar_import(self):
        self.fixture(("AAA",), 5)
        out = self.dir / "c.csv"
        with contextlib.redirect_stdout(io.StringIO()):
            cal.main(["--series", str(self.dir), "--order", str(self.dir / "order.json"), "--out", str(out)])
        self.assertEqual(self.log.import_calendar(out), {"imported": 5, "skipped_without_script": 360})
        self.assertEqual(self.log.episode("AAA-001")["scheduled_at"], "2027-01-12T00:00:00+00:00")
        self.log.now = T0 - dt.timedelta(days=1)
        self.assertEqual(self.log.todo()[0]["next"], "approve script")


if __name__ == "__main__":
    unittest.main()
