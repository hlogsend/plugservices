#!/usr/bin/env python3
"""Writes the control-centre data files from the production log and numbers.json.

  dashboard_data.py [--db DB] [--numbers FILE] [--out DIR]

Unknown numbers stay empty. They are never written as 0.
"""
import argparse, csv, json, sqlite3
from pathlib import Path

P = Path(__file__).resolve().parents[1] / "private"


def write(path, head, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(head)
        w.writerows([["" if v is None else v for v in r] for r in rows])


def build(db, numbers, out, series_dir):
    n = json.loads(Path(numbers).read_text(encoding="utf-8"))
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(db)
    one = lambda q: c.execute(q).fetchone()[0]
    write(out / "platforms.csv", ["platform", "followers", "goal", "route"], n["platforms"])
    write(out / "business.csv", ["measure", "value", "note"], n["business"])
    write(out / "unknown.csv", ["measure", "why"], n["unknown"])
    write(out / "decisions.csv", ["decision", "why"], n["decisions"])
    scripts = one("select count(*) from episodes")
    ok = lambda s: one(f"select count(distinct episode_id) from approvals where stage='{s}'")
    posts = dict(c.execute("select status, count(*) from posts group by status"))
    write(out / "pipeline.csv", ["stage", "count"], [
        ["Scripts written", scripts], ["Scripts you approved", ok("script")],
        ["Films finished", one("select count(distinct episode_id) from assets")], ["Films you approved", ok("film")],
        ["Posts scheduled", posts.get("queued", 0) + posts.get("retry_wait", 0)], ["Posts confirmed live", posts.get("published", 0)],
        ["Posts failed or needing a check", posts.get("failed", 0) + posts.get("needs_check", 0)]])
    rows = []
    for d in sorted(Path(series_dir).iterdir()):
        f = d / "episodes.json"
        if f.exists():
            a = n["audited"].get(d.name, [None, None])
            rows.append([d.name, len(json.loads(f.read_text(encoding="utf-8"))), *a])
    write(out / "series.csv", ["series", "scripts", "ready", "fix_first"], rows)
    write(out / "next.csv", ["date", "id", "title"], c.execute(
        "select substr(datetime(scheduled_at,'-6 hours'),1,10), id, title_en from episodes "
        "where scheduled_at is not null order by scheduled_at limit 7").fetchall())


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--db", default=P / "studio.db")
    a.add_argument("--numbers", default=P / "dashboard/numbers.json")
    a.add_argument("--series", default=P / "series")
    a.add_argument("--out", default=P / "dashboard")
    x = a.parse_args()
    build(x.db, x.numbers, x.out, x.series)
    print("written to", x.out)
