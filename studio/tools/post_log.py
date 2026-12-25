#!/usr/bin/env python3
"""Production log for the short films. Every command prints JSON. It never contacts a platform.

  post_log.py import-calendar [CSV]          load or refresh episodes from the calendar
  post_log.py add ID --title-en .. --title-fr .. [--buffer] [--pilot] [--at TIME]
  post_log.py asset ID en FILE               register a finished film (a new file cancels old approvals)
  post_log.py approve ID en STAGE --by NAME  STAGE: script, film, publish
  post_log.py queue ID PLATFORM en [--at TIME]
  post_log.py due                            posts that may be attempted now
  post_log.py record-attempt POST            call BEFORE sending
  post_log.py confirm POST --url URL --read-back-at TIME --ai-label yes|no
  post_log.py fail POST --reason TEXT [--unknown]
  post_log.py not-live POST --by NAME        you checked: an "unknown" post is not on the platform
  post_log.py fallback POST | requeue POST | pause --reason .. | resume --by ..
  post_log.py metrics POST --views N ... | cost --item .. --amount ..
  post_log.py todo | buffer | attention | export [--out F] | weekly-report [--out F]

Three attempts, 5 then 20 minutes apart; then an approved buffer episode takes the slot.
--unknown means the send may have worked (a timeout). It blocks retries until someone looks.
Times without an offset are Calgary time. Unknown numbers stay null, never 0.
"""
import argparse, csv, datetime as dt, hashlib, json, pathlib, sqlite3, statistics, sys, zoneinfo
from urllib.parse import urlsplit

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from make_calendar import LANGS, PLATFORMS, PRIVATE, guard

TZ = zoneinfo.ZoneInfo("America/Edmonton")
STAGES = ["script", "film", "publish"]
GATE_FILE = PRIVATE / "pilot-gate.json"   # {"films","days","min_completion_pct","min_registrations_per_1000"}: business rule, kept private
MAX_ATTEMPTS, BACKOFF_MIN, STALE_MIN, TARGET_DAYS = 3, [5, 20], 30, 14
HOSTS = {"tiktok": ["tiktok.com"], "instagram": ["instagram.com"],
         "facebook": ["facebook.com", "fb.watch"], "youtube": ["youtube.com", "youtu.be"]}
METRICS = ["views", "completion_pct", "follows", "clicks", "registrations"]
SCHEMA = """
CREATE TABLE IF NOT EXISTS episodes(
  id TEXT PRIMARY KEY, series TEXT, title_en TEXT NOT NULL, title_fr TEXT NOT NULL, cta TEXT,
  scheduled_at TEXT, buffer INTEGER NOT NULL DEFAULT 0, pilot INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS assets(
  id INTEGER PRIMARY KEY, episode_id TEXT NOT NULL REFERENCES episodes(id), language TEXT NOT NULL CHECK(language IN('en','fr')),
  path TEXT NOT NULL, sha256 TEXT NOT NULL, added_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS approvals(
  id INTEGER PRIMARY KEY, episode_id TEXT NOT NULL REFERENCES episodes(id), language TEXT NOT NULL CHECK(language IN('en','fr')),
  stage TEXT NOT NULL CHECK(stage IN('script','film','publish')), asset_id INTEGER REFERENCES assets(id),
  approved_by TEXT NOT NULL, approved_at TEXT NOT NULL, CHECK(stage='script' OR asset_id IS NOT NULL));
CREATE TABLE IF NOT EXISTS posts(
  id INTEGER PRIMARY KEY, episode_id TEXT NOT NULL REFERENCES episodes(id),
  platform TEXT NOT NULL CHECK(platform IN('tiktok','instagram','facebook','youtube')),
  language TEXT NOT NULL CHECK(language IN('en','fr')),
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK(status IN('queued','in_flight','retry_wait','needs_check','published','failed')),
  scheduled_at TEXT NOT NULL, next_attempt_at TEXT, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT,
  url TEXT UNIQUE, read_back_at TEXT, ai_label_seen INTEGER, asset_id INTEGER REFERENCES assets(id),
  replaces_post_id INTEGER UNIQUE REFERENCES posts(id),
  UNIQUE(episode_id, platform, language),
  CHECK(status<>'published' OR (url IS NOT NULL AND read_back_at IS NOT NULL AND ai_label_seen IS NOT NULL)));
CREATE TABLE IF NOT EXISTS attempts(
  id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES posts(id), started_at TEXT NOT NULL,
  ended_at TEXT, outcome TEXT, detail TEXT);
CREATE TABLE IF NOT EXISTS metrics(
  id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES posts(id), captured_at TEXT NOT NULL,
  views INTEGER, completion_pct REAL, follows INTEGER, clicks INTEGER, registrations INTEGER);
CREATE TABLE IF NOT EXISTS costs(
  id INTEGER PRIMARY KEY, episode_id TEXT REFERENCES episodes(id), item TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount>=0), unit TEXT NOT NULL, at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
"""


class Refused(Exception):
    pass


def iso(t):
    return t.astimezone(dt.timezone.utc).isoformat(timespec="seconds")


def when(text):
    try:
        t = dt.datetime.fromisoformat(text)
    except ValueError:
        raise Refused(f"not a date and time: {text}")
    return t if t.tzinfo else t.replace(tzinfo=TZ)


class Log:
    def __init__(self, path, now=None, gate=None):
        self.now = now or dt.datetime.now(dt.timezone.utc)
        self.gate = gate or (json.loads(GATE_FILE.read_text()) if GATE_FILE.exists() else None)
        self.db = sqlite3.connect(path, isolation_level=None, timeout=20)
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.executescript(SCHEMA)

    def close(self):
        self.db.close()

    def rows(self, sql, *args):
        return [dict(r) for r in self.db.execute(sql, args)]

    def one(self, sql, *args):
        r = self.db.execute(sql, args).fetchone()
        return dict(r) if r else None

    def episode(self, eid):
        e = self.one("SELECT * FROM episodes WHERE id=?", eid)
        if not e:
            raise Refused(f"no episode {eid}")
        return e

    def post(self, pid, *allowed):
        p = self.one("SELECT * FROM posts WHERE id=?", pid)
        if not p:
            raise Refused(f"no post {pid}")
        if allowed and p["status"] not in allowed:
            raise Refused(f"post {pid} is {p['status']}, need {' or '.join(allowed)}")
        return p

    # --- preparing ---
    def add(self, eid, title_en, title_fr, series=None, cta=None, at=None, buffer=False, pilot=False):
        if not title_en.strip() or not title_fr.strip():
            raise Refused("both titles are required")
        self.db.execute("INSERT INTO episodes VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET series=excluded.series,"
                        "title_en=excluded.title_en,title_fr=excluded.title_fr,cta=excluded.cta,scheduled_at=excluded.scheduled_at,"
                        "buffer=max(buffer,excluded.buffer),pilot=max(pilot,excluded.pilot)",
                        (eid, series, title_en, title_fr, cta, iso(when(at)) if at else None, int(buffer), int(pilot)))
        return self.episode(eid)

    def import_calendar(self, path):
        if not pathlib.Path(path).is_file():
            raise Refused(f"no calendar at {path}: run make_calendar.py first")
        done, skipped = 0, 0
        with open(path, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                if r["status"] in ("concept", "awaiting-script"):
                    skipped += 1
                    continue
                self.add(r["episode_id"], r["title_en"], r["title_fr"], r["series"], r["cta"],
                         f"{r['date']}T{r['time_mountain']}", pilot=r["status"] == "pilot")
                done += 1
        return {"imported": done, "skipped_without_script": skipped}

    def asset(self, eid, lang, path):
        self.episode(eid)
        path = pathlib.Path(path).resolve()
        if not path.is_file():
            raise Refused(f"no file {path}")
        with open(path, "rb") as f:
            sha = hashlib.file_digest(f, "sha256").hexdigest()
        cur = self.current_asset(eid, lang)
        if cur and cur["sha256"] == sha and cur["path"] == str(path):
            return cur
        self.db.execute("INSERT INTO assets(episode_id,language,path,sha256,added_at) VALUES(?,?,?,?,?)",
                        (eid, lang, str(path), sha, iso(self.now)))
        return self.current_asset(eid, lang)

    def current_asset(self, eid, lang):
        return self.one("SELECT * FROM assets WHERE episode_id=? AND language=? ORDER BY id DESC LIMIT 1", eid, lang)

    def missing(self, eid, lang):
        """Steps still open, in order. Film and publish approvals count only for the current file."""
        a = self.current_asset(eid, lang)
        got = {r["stage"] for r in self.rows(
            "SELECT stage FROM approvals WHERE episode_id=? AND language=? AND (stage='script' OR asset_id=?)",
            eid, lang, a["id"] if a else None)}
        steps = [("approve script", "script" in got), ("add film", bool(a)),
                 ("approve film", "film" in got), ("approve publish", "publish" in got)]
        return [name for name, ok in steps if not ok]

    def approve(self, eid, lang, stage, by):
        self.episode(eid)
        if not by.strip():
            raise Refused("an approval needs the name of the person who gave it")
        gaps = self.missing(eid, lang)
        if f"approve {stage}" not in gaps:
            raise Refused(f"{eid} {lang} already has {stage} approval for the current file")
        if gaps[0] != f"approve {stage}":
            raise Refused(f"{eid} {lang}: first {gaps[0]}")
        a = self.current_asset(eid, lang)
        self.db.execute("INSERT INTO approvals(episode_id,language,stage,asset_id,approved_by,approved_at) VALUES(?,?,?,?,?,?)",
                        (eid, lang, stage, a["id"] if a and stage != "script" else None, by.strip(), iso(self.now)))
        return {"approved": stage, "episode": eid, "language": lang, "still_open": self.missing(eid, lang)}

    # --- publishing ---
    def need_ready(self, eid, lang):
        gaps = self.missing(eid, lang)
        if gaps:
            raise Refused(f"{eid} {lang} is not ready: {', '.join(gaps)}")

    def queue(self, eid, platform, lang, at=None, replaces=None):
        e = self.episode(eid)
        self.need_ready(eid, lang)
        old = self.one("SELECT id,status FROM posts WHERE episode_id=? AND platform=? AND language=?", eid, platform, lang)
        if old:
            raise Refused(f"duplicate: {eid} {platform} {lang} is already post {old['id']} ({old['status']})")
        t = iso(when(at)) if at else e["scheduled_at"]
        if not t:
            raise Refused("no time: pass --at")
        cur = self.db.execute("INSERT INTO posts(episode_id,platform,language,scheduled_at,next_attempt_at,replaces_post_id) "
                              "VALUES(?,?,?,?,?,?)", (eid, platform, lang, t, t, replaces))
        return self.post(cur.lastrowid)

    def paused(self):
        r = self.one("SELECT value FROM settings WHERE key='paused'")
        return r["value"] if r else None

    def due(self):
        if self.paused():
            return []
        out = self.rows("SELECT p.*,e.title_en,e.title_fr FROM posts p JOIN episodes e ON e.id=p.episode_id "
                        "WHERE p.status IN('queued','retry_wait') AND p.next_attempt_at<=? ORDER BY p.next_attempt_at,p.id", iso(self.now))
        ready = []
        for p in out:
            if self.missing(p["episode_id"], p["language"]):
                continue
            a = self.current_asset(p["episode_id"], p["language"])
            by = self.one("SELECT approved_by FROM approvals WHERE asset_id=? AND stage='publish'", a["id"])["approved_by"]
            ready.append(dict(p, film=a["path"], publish_approved_by=by))
        return ready

    def record_attempt(self, pid):
        if self.paused():
            raise Refused(f"publishing is paused: {self.paused()}")
        p = self.post(pid, "queued", "retry_wait")
        self.need_ready(p["episode_id"], p["language"])
        if p["next_attempt_at"] > iso(self.now):
            raise Refused(f"too early: next attempt at {p['next_attempt_at']}")
        a = self.current_asset(p["episode_id"], p["language"])
        try:
            with open(a["path"], "rb") as f:
                same = hashlib.file_digest(f, "sha256").hexdigest() == a["sha256"]
        except OSError:
            same = False
        if not same:
            raise Refused(f"the film changed or is missing since approval: {a['path']}")
        self.db.execute("UPDATE posts SET status='in_flight',attempts=attempts+1,asset_id=? WHERE id=?", (a["id"], pid))
        self.db.execute("INSERT INTO attempts(post_id,started_at) VALUES(?,?)", (pid, iso(self.now)))
        return self.post(pid)

    def end_attempt(self, pid, outcome, detail):
        self.db.execute("UPDATE attempts SET ended_at=?,outcome=?,detail=? WHERE id=(SELECT max(id) FROM attempts WHERE post_id=?)",
                        (iso(self.now), outcome, detail, pid))

    def confirm(self, pid, url, read_back_at, ai_label):
        p = self.post(pid, "in_flight", "needs_check")
        u = urlsplit(url)
        host = (u.hostname or "").lower()
        if u.scheme != "https" or not any(host == h or host.endswith("." + h) for h in HOSTS[p["platform"]]) or len(u.path) < 2:
            raise Refused(f"not a {p['platform']} post URL: {url}")
        t = iso(when(read_back_at))
        started = self.one("SELECT max(started_at) s FROM attempts WHERE post_id=?", pid)["s"]
        if not started <= t <= iso(self.now):
            raise Refused(f"read-back time must fall between the attempt ({started}) and now")
        other = self.one("SELECT id FROM posts WHERE url=?", url)
        if other:
            raise Refused(f"that URL already belongs to post {other['id']}")
        self.db.execute("UPDATE posts SET status='published',url=?,read_back_at=?,ai_label_seen=?,next_attempt_at=NULL,last_error=NULL "
                        "WHERE id=?", (url, t, int(ai_label), pid))
        self.end_attempt(pid, "published", url)
        return self.post(pid)

    def fail(self, pid, reason, unknown=False):
        p = self.post(pid, "in_flight")
        if unknown:
            self.db.execute("UPDATE posts SET status='needs_check',next_attempt_at=NULL,last_error=? WHERE id=?", (reason, pid))
            self.end_attempt(pid, "unknown", reason)
            return {"post": self.post(pid), "next": "look on the platform, then run confirm or not-live"}
        return self.definite_failure(p, reason)

    def not_live(self, pid, by):
        p = self.post(pid, "needs_check")
        if not by.strip():
            raise Refused("say who checked")
        return self.definite_failure(p, f"{p['last_error']}; checked not live by {by.strip()}")

    def definite_failure(self, p, reason):
        pid = p["id"]
        self.end_attempt(pid, "failed", reason)
        if p["attempts"] < MAX_ATTEMPTS:
            t = iso(self.now + dt.timedelta(minutes=BACKOFF_MIN[p["attempts"] - 1]))
            self.db.execute("UPDATE posts SET status='retry_wait',next_attempt_at=?,last_error=? WHERE id=?", (t, reason, pid))
            return {"post": self.post(pid), "next": f"retry at {t}"}
        self.db.execute("UPDATE posts SET status='failed',next_attempt_at=NULL,last_error=? WHERE id=?", (reason, pid))
        try:
            sub = self.fallback(pid)
            return {"post": self.post(pid), "fallback": sub, "next": f"post {sub['id']} takes the slot"}
        except Refused as why:
            return {"post": self.post(pid), "fallback": None, "next": f"OWNER NEEDED: {why}"}

    def fallback(self, pid):
        p = self.post(pid, "failed")
        if p["replaces_post_id"]:
            raise Refused("a fallback failed too: the platform or account is the problem, so no more episodes are used up")
        if self.one("SELECT id FROM posts WHERE replaces_post_id=?", pid):
            raise Refused(f"post {pid} already has a fallback")
        for e in self.rows("SELECT id FROM episodes WHERE buffer=1 AND id NOT IN (SELECT episode_id FROM posts WHERE platform=? AND language=?) "
                           "ORDER BY id", p["platform"], p["language"]):
            if not self.missing(e["id"], p["language"]):
                return self.queue(e["id"], p["platform"], p["language"], iso(self.now), pid)
        raise Refused(f"no approved buffer episode left for {p['platform']} {p['language']}")

    def requeue(self, pid, at=None):
        p = self.post(pid, "failed")
        self.need_ready(p["episode_id"], p["language"])
        t = iso(when(at)) if at else iso(self.now)
        self.db.execute("UPDATE posts SET status='queued',attempts=0,scheduled_at=?,next_attempt_at=? WHERE id=?", (t, t, pid))
        return self.post(pid)

    def pause(self, reason):
        self.db.execute("INSERT INTO settings VALUES('paused',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", (reason,))
        return {"paused": reason}

    def resume(self, by):
        was = self.paused()
        self.db.execute("DELETE FROM settings WHERE key='paused'")
        return {"paused": None, "was": was, "resumed_by": by}

    # --- measuring ---
    def add_metrics(self, pid, at=None, **values):
        self.post(pid, "published")
        if all(values.get(k) is None for k in METRICS):
            raise Refused("no numbers given")
        if any(v is not None and v < 0 for v in values.values()) or (values.get("completion_pct") or 0) > 100:
            raise Refused("numbers must be 0 or more, completion 0 to 100")
        self.db.execute("INSERT INTO metrics(post_id,captured_at,views,completion_pct,follows,clicks,registrations) VALUES(?,?,?,?,?,?,?)",
                        (pid, iso(when(at)) if at else iso(self.now), *(values.get(k) for k in METRICS)))
        return self.latest(pid)

    def latest(self, pid):
        """Newest known value of each number; platforms do not report them all together."""
        out = {"captured_at": self.one("SELECT max(captured_at) t FROM metrics WHERE post_id=?", pid)["t"]}
        for k in METRICS:
            r = self.one(f"SELECT {k} v FROM metrics WHERE post_id=? AND {k} IS NOT NULL ORDER BY captured_at DESC,id DESC LIMIT 1", pid)
            out[k] = r["v"] if r else None
        return out

    def cost(self, item, amount, unit="CAD", episode=None):
        if episode:
            self.episode(episode)
        if amount < 0:
            raise Refused("amount must be 0 or more")
        self.db.execute("INSERT INTO costs(episode_id,item,amount,unit,at) VALUES(?,?,?,?,?)", (episode, item, amount, unit, iso(self.now)))
        return self.rows("SELECT unit,sum(amount) total FROM costs GROUP BY unit")

    # --- reports ---
    def buffer(self, per_day=1):
        cells = {}
        for p in PLATFORMS:
            for l in LANGS:
                used = {r["episode_id"] for r in self.rows(
                    "SELECT episode_id FROM posts WHERE platform=? AND language=? AND status NOT IN('queued','retry_wait')", p, l)}
                ready = [e for e in self.rows("SELECT id,buffer FROM episodes") if e["id"] not in used and not self.missing(e["id"], l)]
                cells[f"{p}-{l}"] = {"days": len(ready) // per_day, "standalone_for_emergencies": sum(e["buffer"] for e in ready)}
        days = min(c["days"] for c in cells.values())
        return {"buffer_days": days, "target_days": TARGET_DAYS, "ok": days >= TARGET_DAYS, "short_by": max(0, TARGET_DAYS - days), "by_channel": cells}

    def todo(self, days=TARGET_DAYS):
        end = iso(self.now + dt.timedelta(days=days))
        out = []
        for e in self.rows("SELECT * FROM episodes WHERE scheduled_at BETWEEN ? AND ? ORDER BY scheduled_at", iso(self.now), end):
            for l in LANGS:
                gaps = self.missing(e["id"], l)
                have = {r["platform"] for r in self.rows("SELECT platform FROM posts WHERE episode_id=? AND language=?", e["id"], l)}
                if not gaps and len(have) < len(PLATFORMS):
                    gaps = ["queue " + p for p in PLATFORMS if p not in have]
                if gaps:
                    out.append({"episode": e["id"], "language": l, "air": e["scheduled_at"], "next": gaps[0], "open": gaps})
        return out

    def attention(self):
        out = []
        if self.paused():
            out.append({"what": "publishing is paused", "detail": self.paused()})
        stale = iso(self.now - dt.timedelta(minutes=STALE_MIN))
        for p in self.rows("SELECT p.*,(SELECT max(started_at) FROM attempts a WHERE a.post_id=p.id) started FROM posts p"):
            name = f"post {p['id']}: {p['episode_id']} {p['platform']} {p['language']}"
            if p["status"] == "needs_check":
                out.append({"post": p["id"], "what": f"{name} may be live: look, then confirm or not-live", "detail": p["last_error"]})
            elif p["status"] == "in_flight" and p["started"] < stale:
                out.append({"post": p["id"], "what": f"{name} has been sending for over {STALE_MIN} minutes: look, then confirm or fail"})
            elif p["status"] == "failed":
                out.append({"post": p["id"], "what": f"{name} failed {p['attempts']} times", "detail": p["last_error"],
                            "fallback": (self.one("SELECT id FROM posts WHERE replaces_post_id=?", p["id"]) or {}).get("id")})
            elif p["status"] == "published" and not p["ai_label_seen"]:
                out.append({"post": p["id"], "what": f"{name} is live WITHOUT an AI label: fix the label or take it down", "detail": p["url"]})
            elif p["status"] in ("queued", "retry_wait") and p["next_attempt_at"] < stale:
                out.append({"post": p["id"], "what": f"{name} is overdue", "detail": ", ".join(self.missing(p["episode_id"], p["language"])) or None})
        b = self.buffer()
        if not b["ok"]:
            out.append({"what": f"buffer is {b['buffer_days']} days, target {TARGET_DAYS}"})
        return out

    def pilot_gate(self):
        """Median completion of all pilot posts, and pooled registrations per 1,000 views, against the private rule."""
        rule = self.gate
        if not rule:
            return {"decision": f"no rule: create {GATE_FILE.name} in studio/private"}
        films = self.rows("SELECT DISTINCT p.episode_id id FROM posts p JOIN episodes e ON e.id=p.episode_id WHERE e.pilot=1 AND p.status='published'")
        posts = self.rows("SELECT p.id,p.read_back_at FROM posts p JOIN episodes e ON e.id=p.episode_id WHERE e.pilot=1 AND p.status='published'")
        got = [dict(self.latest(p["id"]), live=p["read_back_at"]) for p in posts]
        old = bool(got) and all(m["captured_at"] and dt.datetime.fromisoformat(m["captured_at"]) - dt.datetime.fromisoformat(m["live"])
                                >= dt.timedelta(days=rule["days"]) for m in got)
        full = bool(got) and all(m[k] is not None for m in got for k in ("views", "completion_pct", "registrations"))
        views = sum(m["views"] for m in got) if full else None
        out = {"pilot_films_published": len(films), "all_measured_after_waiting_period": old, "all_numbers_known": full,
               "median_completion_pct": statistics.median(m["completion_pct"] for m in got) if full else None,
               "registrations_per_1000_views": round(1000 * sum(m["registrations"] for m in got) / views, 3) if views else None}
        if len(films) < rule["films"] or not old or out["registrations_per_1000_views"] is None:
            return dict(out, decision="not yet: evidence incomplete")
        go = (out["median_completion_pct"] >= rule["min_completion_pct"]
              and out["registrations_per_1000_views"] >= rule["min_registrations_per_1000"])
        return dict(out, decision="go daily" if go else "do not go daily")

    def export(self):
        return {"generated_at": iso(self.now), "paused": self.paused(), "buffer": self.buffer(), "pilot_gate": self.pilot_gate(),
                "episodes": [dict(e, open={l: self.missing(e["id"], l) for l in LANGS}) for e in self.rows("SELECT * FROM episodes ORDER BY scheduled_at,id")],
                "assets": self.rows("SELECT * FROM assets"), "approvals": self.rows("SELECT * FROM approvals"),
                "posts": [dict(p, latest=self.latest(p["id"])) for p in self.rows("SELECT * FROM posts ORDER BY scheduled_at,id")],
                "attempts": self.rows("SELECT * FROM attempts"), "metrics": self.rows("SELECT * FROM metrics"),
                "costs": self.rows("SELECT * FROM costs"), "attention": self.attention()}

    def weekly_report(self):
        since = iso(self.now - dt.timedelta(days=7))
        show = lambda v: "unknown" if v is None else v
        posts = [dict(p, **self.latest(p["id"])) for p in self.rows(
            "SELECT p.*,e.title_en FROM posts p JOIN episodes e ON e.id=p.episode_id WHERE p.status='published' AND p.read_back_at>=? ORDER BY p.read_back_at", since)]
        done = [p["completion_pct"] for p in posts if p["completion_pct"] is not None]
        both = [p for p in posts if p["views"] and p["registrations"] is not None]
        rate = round(1000 * sum(p["registrations"] for p in both) / sum(p["views"] for p in both), 2) if both else None
        ranked = sorted((p for p in posts if p["completion_pct"] is not None), key=lambda p: -p["completion_pct"])
        name = lambda p: f"{p['episode_id']} {p['platform']} {p['language']} ({p['completion_pct']}%)"
        g, b = self.pilot_gate(), self.buffer()
        out = [f"# Week to {self.now.astimezone(TZ):%Y-%m-%d}", "",
               f"- Published and read back: {len(posts)}",
               f"- Median completion: {show(statistics.median(done) if done else None)} (known for {len(done)} of {len(posts)} posts)",
               f"- Registrations per 1,000 views: {show(rate)} (known for {len(both)} of {len(posts)} posts)",
               f"- Best completion: {name(ranked[0]) if ranked else 'unknown'}", f"- Worst completion: {name(ranked[-1]) if ranked else 'unknown'}",
               f"- Buffer: {b['buffer_days']} of {TARGET_DAYS} days", f"- Pilot decision: {g['decision']}", "- One change to test next week: ", "",
               "| Post | Views | Completion % | Follows | Clicks | Registrations | Link |", "|---|---|---|---|---|---|---|"]
        out += [f"| {p['episode_id']} {p['platform']} {p['language']} | " + " | ".join(str(show(p[k])) for k in METRICS) + f" | {p['url']} |" for p in posts]
        out += ["", "## Needs a person", ""] + ([f"- {a['what']}" for a in self.attention()] or ["- Nothing"])
        return "\n".join(out) + "\n"


def parser():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--db", default=PRIVATE / "studio.db")
    sub = ap.add_subparsers(dest="cmd", required=True)

    def c(name, *args):
        p = sub.add_parser(name)
        for flags, kw in args:
            p.add_argument(*flags.split(), **kw)
    eid, lang, post, at = ("id", {}), ("language", {"choices": LANGS}), ("post", {"type": int}), ("--at", {})
    by, reason, out = ("--by", {"required": True}), ("--reason", {"required": True}), ("--out", {})
    c("import-calendar", ("csv", {"nargs": "?", "default": PRIVATE / "calendar-365.csv"}))
    c("add", eid, ("--title-en", {"required": True}), ("--title-fr", {"required": True}), ("--series", {}),
      ("--cta", {"choices": ["user", "organizer", "none"]}), at, ("--buffer", {"action": "store_true"}), ("--pilot", {"action": "store_true"}))
    c("asset", eid, lang, ("file", {}))
    c("approve", eid, lang, ("stage", {"choices": STAGES}), by)
    c("queue", eid, ("platform", {"choices": PLATFORMS}), lang, at)
    c("due"), c("attention"), c("record-attempt", post)
    c("confirm", post, ("--url", {"required": True}), ("--read-back-at", {"required": True}), ("--ai-label", {"required": True, "choices": ["yes", "no"]}))
    c("fail", post, reason, ("--unknown", {"action": "store_true"}))
    c("not-live", post, by), c("fallback", post), c("requeue", post, at), c("pause", reason), c("resume", by)
    c("metrics", post, at, *[(f"--{k.replace('_', '-')}", {"type": float if k == "completion_pct" else int}) for k in METRICS])
    c("cost", ("--item", {"required": True}), ("--amount", {"type": float, "required": True}), ("--unit", {"default": "CAD"}), ("--episode", {}))
    c("todo", ("--days", {"type": int, "default": TARGET_DAYS}))
    c("buffer", ("--per-day", {"type": int, "default": 1}))
    c("export", out), c("weekly-report", out)
    return ap


def run(log, a):
    match a.cmd:
        case "import-calendar": return log.import_calendar(a.csv)
        case "add": return log.add(a.id, a.title_en, a.title_fr, a.series, a.cta, a.at, a.buffer, a.pilot)
        case "asset": return log.asset(a.id, a.language, a.file)
        case "approve": return log.approve(a.id, a.language, a.stage, a.by)
        case "queue": return log.queue(a.id, a.platform, a.language, a.at)
        case "due": return log.due()
        case "attention": return log.attention()
        case "record-attempt": return log.record_attempt(a.post)
        case "confirm": return log.confirm(a.post, a.url, a.read_back_at, a.ai_label == "yes")
        case "fail": return log.fail(a.post, a.reason, a.unknown)
        case "not-live": return log.not_live(a.post, a.by)
        case "fallback": return log.fallback(a.post)
        case "requeue": return log.requeue(a.post, a.at)
        case "pause": return log.pause(a.reason)
        case "resume": return log.resume(a.by)
        case "metrics": return log.add_metrics(a.post, a.at, **{k: getattr(a, k) for k in METRICS})
        case "cost": return log.cost(a.item, a.amount, a.unit, a.episode)
        case "todo": return log.todo(a.days)
        case "buffer": return log.buffer(max(1, a.per_day))
        case "export": return log.export()
        case "weekly-report": return {"report": log.weekly_report()}


def main(argv=None, now=None):
    a = parser().parse_args(argv)
    log = Log(guard(a.db), now)
    try:
        log.db.execute("BEGIN IMMEDIATE")   # one writer at a time, so two runs cannot take the same post
        result = run(log, a)
        log.db.execute("COMMIT")
    except Refused as err:
        log.db.execute("ROLLBACK")
        print(json.dumps({"error": str(err)}, ensure_ascii=False), file=sys.stderr)
        return 1
    finally:
        log.close()
    if getattr(a, "out", None):
        path = guard(a.out)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(result["report"] if a.cmd == "weekly-report" else json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
        result = {"written": str(path)}
    print(json.dumps(result, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
